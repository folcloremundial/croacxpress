// O caderno do servidor (Upstash Redis, pela API REST): avisos já tratados, compras já registradas, aparelhos de cada compra e o freio.
// Na Vercel: Storage, Upstash for Redis, Connect. Ela mesma cria as variáveis; neste projeto, com o prefixo STORAGE_ (STORAGE_KV_REST_API_URL e _TOKEN).
// Sem o caderno, ou com ele fora do ar, quem pagou nunca fica trancado: a Stripe e o Mercado Pago continuam sendo consultados em toda conferência.
import { createHash } from 'node:crypto';
const E = process.env, url = () => (E.KV_REST_API_URL || E.STORAGE_KV_REST_API_URL || E.UPSTASH_REDIS_REST_URL)?.trim(), token = () => (E.KV_REST_API_TOKEN || E.STORAGE_KV_REST_API_TOKEN || E.UPSTASH_REDIS_REST_TOKEN)?.trim();
export const temRegistro = () => !!(url() && token());
export const segredoDoCaderno = () => createHash('sha256').update(`croacxpress|codigo|${token()}`).digest();   // só o servidor conhece
export const APARELHOS = 3, DIAS = 45;   // aparelhos por compra; um que fica 45 dias sem abrir o jogo libera a vaga
export const nome = (k) => `croac:${process.env.VERCEL_ENV ?? 'local'}:${k}`;
/** um comando ao caderno: { result }, ou null se ele não respondeu */
export async function mandar(...c) {
  if (!temRegistro()) return null;
  try { const r = await fetch(url(), { method: 'POST', signal: AbortSignal.timeout(2500), headers: { authorization: `Bearer ${token()}`, 'content-type': 'application/json' }, body: JSON.stringify(c) }), d = await r.json(); if (!r.ok || d.error) throw new Error('registro'); return d; } catch { console.error('registro: fora do ar'); return null; }
}
const CONTA = "local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n";
/** conta uma insistência de um endereço. Quem caiu na armadilha (api/armadilha.js) recebe -1. Um comando só no caderno */
const CONTA_IP = "if redis.call('EXISTS',KEYS[2])==1 then return -1 end local n=redis.call('INCR',KEYS[1]) if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end return n";
export const contarIp = async (k, ip, seg) => (await mandar('EVAL', CONTA_IP, 2, nome(`freio:${k}:${ip}`), nome(`preso:${ip}`), seg))?.result ?? null;
export const prender = (ip, seg) => mandar('SET', nome(`preso:${ip}`), 1, 'EX', seg);
export const contar = async (k, seg) => (await mandar('EVAL', CONTA, 1, nome(`freio:${k}`), seg))?.result ?? null;

/** um aviso só é tratado uma vez. jaTratado antes, tratar, e só então marcar: se falhar no meio, a loja manda de novo */
export const jaTratado = async (loja, id) => !!(await mandar('EXISTS', nome(`aviso:${loja}:${id}`)))?.result;
export const marcarTratado = (loja, id) => mandar('SET', nome(`aviso:${loja}:${id}`), 1, 'EX', 30 * 86400);
/** a situação da transação; devolve true na primeira vez que ela aparece paga */
export async function registrarCompra(loja, id, como) { const novo = como === 'pago' && (await mandar('SET', nome(`paga:${loja}:${id}`), new Date().toISOString(), 'NX'))?.result === 'OK'; await mandar('SET', nome(`compra:${loja}:${id}`), como); return novo; }

const VAGA = "redis.call('ZREMRANGEBYSCORE',KEYS[1],0,ARGV[2]) if not redis.call('ZSCORE',KEYS[1],ARGV[3]) and redis.call('ZCARD',KEYS[1])>=tonumber(ARGV[4]) then return 0 end redis.call('ZADD',KEYS[1],ARGV[1],ARGV[3]) redis.call('EXPIRE',KEYS[1],ARGV[5]) return 1";
/** a mesma compra não abre aparelhos sem fim: true se este cabe (ou já estava lá) */
export async function cabeAparelho(loja, id, aparelho) { const t = Date.now(), r = await mandar('EVAL', VAGA, 1, nome(`aparelhos:${loja}:${id}`), t, t - DIAS * 864e5, createHash('sha256').update(aparelho).digest('hex').slice(0, 32), APARELHOS, DIAS * 86400); return r ? r.result === 1 : true; }
