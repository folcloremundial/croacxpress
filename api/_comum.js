// O que todas as rotas usam: resposta, erros, origem, corpo e freio de insistência.
import { createHmac } from 'node:crypto';
import { DOMINIOS } from '../src/config/officialLinks.js';
import { contar, contarIp, mandar, nome, segredoDoCaderno } from './_registro.js';

export const emProducao = () => process.env.VERCEL_ENV === 'production';
export const responder = (corpo, status = 200, cache = 'no-store') => new Response(JSON.stringify(corpo), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache } });
export class Falha extends Error { constructor(codigo, status = 502) { super(codigo); this.codigo = codigo; this.status = status; } }
/** erro conhecido vira um código curto; o resto vira 500, sem contar nada de dentro */
export const comErros = (f) => async (req) => { try { return await f(req); } catch (e) { if (!(e instanceof Falha)) console.error('servidor:', e?.name ?? 'erro'); return responder({ erro: e instanceof Falha ? e.codigo : 'interno' }, e instanceof Falha ? e.status : 500); } };

/** só atende e só devolve o jogador para um endereço do próprio jogo */
export function origem(req) {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').toLowerCase(), nome = host.replace(/:\d+$/, '');
  if (!DOMINIOS.some((d) => d.test(nome)) || (emProducao() && /^(localhost|127\.0\.0\.1)$/.test(nome))) throw new Falha('endereco', 403);
  const base = `${/^(localhost|127\.0\.0\.1)$/.test(nome) ? 'http' : 'https'}://${host}`, de = req.headers.get('origin'); if ((de && de !== base) || req.headers.get('sec-fetch-site') === 'cross-site') throw new Falha('endereco', 403); return base;
}
export async function textoDe(req, limite) { if (Number(req.headers.get('content-length') ?? 0) > limite) throw new Falha('grande', 413); const t = await req.text(); if (t.length > limite) throw new Falha('grande', 413); return t; }
/** o corpo do pedido: JSON pequeno. Exigir o tipo certo impede que um formulário de outro site chegue aqui */
export async function corpoDe(req, limite = 8192) {
  if (!/^application\/json\b/i.test(req.headers.get('content-type') ?? '')) throw new Falha('formato', 415); const t = await textoDe(req, limite);
  try { const o = JSON.parse(t); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch {} throw new Falha('formato', 400);
}
/** freio por endereço de internet e por rota. Com o registro ligado, vale para todos os servidores; sem ele, para cada um */
const vezes = new Map();
/** o endereço de internet embaralhado com um segredo do servidor: serve para contar, não para saber de quem é */
export const ipDe = (req) => createHmac('sha256', segredoDoCaderno()).update((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || '?').digest('hex').slice(0, 24);
/** limite: pedidos por minuto (ou por `seg` segundos). pagou: rota que confere compra; ela só respeita o limite, nunca a armadilha, para ninguém
 *  ficar sem o que pagou porque outra pessoa da mesma rede (celular divide endereço) mexeu onde não devia */
export async function freio(req, rota, limite, { seg = 60, pagou = false } = {}) {
  const ip = ipDe(req), k = `${rota}:${ip}`, longe = pagou ? await contar(k, seg) : await contarIp(rota, ip, seg); if (longe !== null) { if (longe < 0 || longe > limite) throw new Falha('calma', 429); return; } if (seg > 60) return;
  const agora = Date.now(), l = (vezes.get(k) ?? []).filter((t) => agora - t < 60000); if (l.length >= limite) throw new Falha('calma', 429); l.push(agora); if (vezes.size > 5000) vezes.clear(); vezes.set(k, l);
}
/** palpite errado de código, chave ou sala: passou de `limite` no prazo, o endereço espera. Conferir ANTES de testar o palpite; anotar só quando errar */
export const MAX_ERROS = 10, PRAZO_ERROS = 1800;
export async function barrado(req, rota, limite = MAX_ERROS) { const r = await mandar('GET', nome(`freio:erro-${rota}:${ipDe(req)}`)); if (Number(r?.result ?? 0) >= limite) throw new Falha('calma_longa', 429); }
export const errou = (req, rota, seg = PRAZO_ERROS) => contar(`erro-${rota}:${ipDe(req)}`, seg);
/** para quem tenta de novo sozinho: o mesmo palpite errado, repetido, conta uma vez só (repetir não ajuda ninguém a adivinhar) */
export async function errouEste(req, rota, palpite, seg = PRAZO_ERROS) { if ((await mandar('SET', nome(`palpite:${rota}:${ipDe(req)}:${palpite}`), 1, 'EX', seg, 'NX'))?.result) await errou(req, rota, seg); }
/** chave do pedido de compra: o jogo manda o mesmo `pedido` se a pessoa tocar duas vezes. Com ela, a Stripe e o Mercado Pago devolvem a MESMA página de pagamento,
 *  em vez de abrir outra. Entra tudo o que define a compra: mudou o produto, o preço ou o e-mail, é outra compra. Sem `pedido` (jogo antigo): undefined */
export function chaveDoPedido(pedido, ...partes) { if (pedido === undefined) return undefined; if (typeof pedido !== 'string' || !/^[a-z0-9-]{16,64}$/i.test(pedido)) throw new Falha('pedido', 400); return createHmac('sha256', 'croacxpress|pedido').update(JSON.stringify([pedido, ...partes])).digest('hex').slice(0, 48); }
export const aparelhoDe = (v) => { if (typeof v !== 'string' || !/^[a-z0-9-]{16,64}$/i.test(v)) throw new Falha('aparelho', 400); return v; };
