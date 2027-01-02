// O save na nuvem dentro do caderno (Redis). O e-mail nunca é guardado aberto: vira o SHA-256 dele. Diferente do passe, aqui tudo falha FECHADO:
// sem caderno ninguém entra, ninguém lê e ninguém grava.
//   save:v1:<e-mail>        { v: versão, d: save e lacre }  24 meses desde a última gravação
//   codigo:<e-mail>:<apar.> { h: código cifrado, n: erros } 10 minutos, 5 tentativas, uso único, só no aparelho que pediu
//   sessao:<chave>          o e-mail de quem confirmou     180 dias; no aparelho fica só o cookie, que a página não lê
//   sessoes:<e-mail>        as sessões abertas: 3; a quarta derruba a mais antiga
import { createHash, createHmac, randomBytes, randomInt } from 'node:crypto';
import { Falha, barrado, errou, origem } from './_comum.js';
import { contar, mandar, nome, segredoDoCaderno, temRegistro } from './_registro.js';
import { lacrar, lacreBate } from './_selo.js';
import { emailLimpo } from '../src/nuvem/formato.js';
export const MINUTOS = 10, TENTATIVAS = 5, SESSOES = 3, DIAS_SESSAO = 180, MESES = 24;
const sha = (t) => createHash('sha256').update(t).digest('hex'), HEX = /^[0-9a-f]{64}$/;
export const contaDe = (email) => sha(email);
const caderno = async (...c) => { const r = temRegistro() ? await mandar(...c) : null; if (!r) throw new Falha('nuvem_fora', 503); return r.result; };
const lua = (codigo, chaves, ...v) => caderno('EVAL', codigo, chaves.length, ...chaves.map(nome), ...v.map(String));
/** conta e barra; sem caderno, fecha */
export async function teto(k, limite, seg) { const n = await contar(k, seg); if (n === null) throw new Falha('nuvem_fora', 503); if (n > limite) throw new Falha('calma', 429); }

// ── o código de seis números ──
const chaveCodigo = (conta, aparelho) => `codigo:${conta}:${sha(aparelho).slice(0, 32)}`, cifra = (conta, aparelho, codigo) => createHmac('sha256', segredoDoCaderno()).update(`${conta}|${aparelho}|${codigo}`).digest('hex');
export const CRIA = "--cria\nredis.call('DEL',KEYS[1]) redis.call('HSET',KEYS[1],'h',ARGV[1],'n','0') redis.call('EXPIRE',KEYS[1],ARGV[2]) return 1";
export const TENTA = "--tenta\nlocal h=redis.call('HGET',KEYS[1],'h') if not h then return 0 end local n=redis.call('HINCRBY',KEYS[1],'n',1) if h==ARGV[1] and n<=tonumber(ARGV[2]) then redis.call('DEL',KEYS[1]) return 1 end if n>=tonumber(ARGV[2]) then redis.call('DEL',KEYS[1]) end return -1";
export async function criarCodigo(conta, aparelho) { const c = String(randomInt(0, 1e6)).padStart(6, '0'); await lua(CRIA, [chaveCodigo(conta, aparelho)], cifra(conta, aparelho, c), MINUTOS * 60); return c; }
export const esquecerCodigo = (conta, aparelho) => mandar('DEL', nome(chaveCodigo(conta, aparelho)));
/** 1: certo (e gasto). -1: errado. 0: venceu, já foi usado ou acabaram as tentativas */
export const tentarCodigo = (conta, aparelho, codigo) => lua(TENTA, [chaveCodigo(conta, aparelho)], cifra(conta, aparelho, codigo), TENTATIVAS);

/** o palpite inteiro: 10 erros do mesmo endereço em 30 minutos, 30 palpites por e-mail no dia, 5 por código */
export async function usarCodigo(req, conta, aparelho, codigo) {
  await barrado(req, 'codigo'); await teto(`nuvem-tenta:${conta}`, TENTATIVAS * 6, 86400); const r = await tentarCodigo(conta, aparelho, codigo); if (r !== 1) { await errou(req, 'codigo'); throw new Falha(r === 0 ? 'vencido' : 'codigo', 403); }
}
// ── a sessão do aparelho ──
export const ABRE = "--abre\nredis.call('SET',KEYS[1],ARGV[1],'EX',ARGV[2]) redis.call('ZADD',KEYS[2],ARGV[3],ARGV[4]) redis.call('EXPIRE',KEYS[2],ARGV[2]) while redis.call('ZCARD',KEYS[2])>tonumber(ARGV[5]) do local v=redis.call('ZPOPMIN',KEYS[2]) redis.call('DEL',ARGV[6]..v[1]) end return 1";
export const FECHA = "--fecha\nfor _,s in ipairs(redis.call('ZRANGE',KEYS[1],0,-1)) do redis.call('DEL',ARGV[1]..s) end redis.call('DEL',KEYS[1],KEYS[2]) return 1";
const seguro = (req) => origem(req).startsWith('https:'), biscoito = (req) => (seguro(req) ? '__Host-croac-nuvem' : 'croac-nuvem');
const cabecalho = (req, valor, idade) => `${biscoito(req)}=${valor}; Path=/; Max-Age=${idade}; HttpOnly; SameSite=Strict${seguro(req) ? '; Secure' : ''}`;
const tokenDe = (req) => { const t = (req.headers.get('cookie') ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(`${biscoito(req)}=`))?.split('=')[1]; return t && /^[\w-]{43}$/.test(t) ? t : null; };
export async function abrirSessao(req, conta) { const t = randomBytes(32).toString('base64url'), s = sha(t), seg = DIAS_SESSAO * 86400; await lua(ABRE, [`sessao:${s}`, `sessoes:${conta}`], conta, seg, Date.now(), s, SESSOES, nome('sessao:')); return cabecalho(req, t, seg); }
/** a conta deste aparelho, ou null */
export async function sessaoDe(req) { const t = tokenDe(req); if (!t) return null; const c = await caderno('GET', nome(`sessao:${sha(t)}`)); return HEX.test(c ?? '') ? c : null; }
export async function fecharSessao(req, conta) { const t = tokenDe(req); if (t) { await caderno('DEL', nome(`sessao:${sha(t)}`)); if (conta) await caderno('ZREM', nome(`sessoes:${conta}`), sha(t)); } return semSessao(req); }
export const semSessao = (req) => cabecalho(req, '', 0);

// ── o save ──
export const GRAVA = "--grava\nif (redis.call('HGET',KEYS[1],'v') or '')~=ARGV[1] then return 0 end redis.call('HSET',KEYS[1],'v',ARGV[2],'d',ARGV[3]) redis.call('EXPIRE',KEYS[1],ARGV[4]) return 1";
const chaveSave = (conta) => `save:v1:${conta}`;
/** { versao, updatedAt, resumo, dados, lacre, ancora, recibos } ou null. rasgado: o conteúdo não bate com o lacre do servidor; ele não é entregue a ninguém */
export async function lerSave(conta) { const t = await caderno('HGET', nome(chaveSave(conta)), 'd'); if (!t) return null; let s; try { s = JSON.parse(t); } catch { throw new Falha('nuvem_fora', 503); } if (!lacreBate(s, conta)) s.rasgado = true; return s; }
/** só grava por cima da versão que a pessoa viu. Devolve o que ficou guardado, ou null se a nuvem mudou no meio */
export async function gravarSave(conta, vista, dados, resumo, mais = {}) { const agora = Date.now(), versao = `${agora.toString(36)}-${randomBytes(4).toString('hex')}`, s = { versao, updatedAt: agora, resumo, dados, lacre: lacrar(conta, versao, dados), ...mais }; return (await lua(GRAVA, [chaveSave(conta)], vista ?? '', s.versao, JSON.stringify(s), MESES * 30 * 86400)) === 1 ? s : null; }
/** apaga o save e encerra a sessão em todos os aparelhos */
export const apagarConta = (conta) => lua(FECHA, [`sessoes:${conta}`, chaveSave(conta)], nome('sessao:'));

// ── JÁ COMPREI: saber o e-mail não basta para trazer as compras. Vale o código de 6 números enviado àquele e-mail (o mesmo do save na nuvem,
// pedido com para: 'compras') ou a sessão da nuvem deste aparelho naquele e-mail. Com o código certo, este aparelho fica 10 minutos liberado
// para aquele e-mail: o passe pergunta à Stripe e ao Mercado Pago, e a loja, sem pedir outro código.
const chaveProva = (conta, aparelho) => `prova:${conta}:${sha(aparelho).slice(0, 32)}`;
export async function provarEmail(req, aparelho, texto, codigo) {
  const email = emailLimpo(texto); if (!email) throw new Falha('email', 400); const conta = contaDe(email);
  if ((await sessaoDe(req)) === conta || (await caderno('GET', nome(chaveProva(conta, aparelho)))) === '1') return email;
  if (codigo === undefined || codigo === null || codigo === '') throw new Falha('pede_codigo', 401);
  if (typeof codigo !== 'string' || !/^\d{6}$/.test(codigo)) throw new Falha('codigo', 400);
  await usarCodigo(req, conta, aparelho, codigo);
  await caderno('SET', nome(chaveProva(conta, aparelho)), '1', 'EX', MINUTOS * 60); return email;
}
