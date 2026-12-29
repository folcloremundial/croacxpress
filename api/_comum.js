// O que todas as rotas usam: resposta, erros, origem, corpo e freio de insistência.
import { createHash } from 'node:crypto';
import { DOMINIOS } from '../src/config/officialLinks.js';
import { contar } from './_registro.js';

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
export async function freio(req, rota, limite) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || '?', k = `${rota}:${createHash('sha256').update(ip).digest('hex').slice(0, 24)}`, longe = await contar(k, 60); if (longe !== null) { if (longe > limite) throw new Falha('calma', 429); return; }
  const agora = Date.now(), l = (vezes.get(k) ?? []).filter((t) => agora - t < 60000); if (l.length >= limite) throw new Falha('calma', 429); l.push(agora); if (vezes.size > 5000) vezes.clear(); vezes.set(k, l);
}
export const aparelhoDe = (v) => { if (typeof v !== 'string' || !/^[a-z0-9-]{16,64}$/i.test(v)) throw new Falha('aparelho', 400); return v; };
