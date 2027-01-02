// O anti-trapaça do servidor: o que é trapaça confirmada, os três degraus e o que o dono vê no painel. As contas estão em src/security/julgamento.js.
// Só vale para quem está na conta da nuvem. Guarda o mínimo: a conta (o resumo do e-mail), o tipo e a data. Nada de e-mail, endereço de internet ou save.
//   trapaca:<conta>:1, :2, :3   cada confirmação: "quando|tipo|app". Cada uma some sozinha 90 dias depois
//   trapaca:<conta>             { pend: aviso que a pessoa ainda não viu, visto, castigo: desde quando, solto: o dono liberou }   90 dias; com castigo, fica até ser liberado
//   trapacas:avisos, trapacas:castigos   listas para o painel
// Degraus: 1ª e 2ª vez, o Croac aparece, confisca e avisa. 3ª vez, castigo na conta. Uma vez só conta depois que a pessoa viu o aviso da anterior (ou 3 dias depois dele, para quem foge do aviso).
import { createHash } from 'node:crypto';
import { Falha } from './_comum.js';
import { mandar, nome, temRegistro } from './_registro.js';
import { seloNosso, compraDoSelo } from './_selo.js';
import { comprasDe, contaDe as contaDaLoja } from './_loja.js';
import { vipDoEmail } from './_vip.js';
import { MOEDAS_DO_PASSE, PACOTES, PASSE_MOEDAS } from '../src/config/loja.js';
export const DIAS = 90, DEGRAUS = 3, ESPERA = 600;   // segundos depois do aviso em que nada novo é contado
const SEG = DIAS * 86400, caderno = async (...c) => { const r = temRegistro() ? await mandar(...c) : null; if (!r) throw new Falha('nuvem_fora', 503); return r.result; };
const K = (conta) => nome(`trapaca:${conta}`), AVISOS = () => nome('trapacas:avisos'), CASTIGOS = () => nome('trapacas:castigos'), CONTA = /^[0-9a-f]{64}$/, sha = (t) => createHash('sha256').update(t).digest('hex');
export const TIPOS = { moedas: 'moedas impossíveis', velocidade: 'velocidade', voo: 'pulo ou voo sem fim', hitbox: 'alcance impossível', passe: 'capítulo pago sem compra' };

// tudo num comando: dois pedidos juntos nunca contam duas vezes
const ANOTA = `--anota
local o=redis.call('GET',KEYS[1]) o=o and cjson.decode(o) or {} local agora=tonumber(ARGV[1])
if o.castigo or (o.pend and agora-(o.pend.t or 0)<259200000) or (o.visto and agora-o.visto<tonumber(ARGV[4])*1000) then return 0 end
local vaga,n=0,1 for i=2,4 do if redis.call('EXISTS',KEYS[i])==1 then n=n+1 elseif vaga==0 then vaga=i end end
if vaga==0 then vaga=2 n=3 end redis.call('SET',KEYS[vaga],ARGV[2],'EX',ARGV[3])
o.pend=cjson.decode(ARGV[5]) o.pend.n=n o.pend.t=agora
if n>=3 then o.castigo=agora redis.call('SET',KEYS[1],cjson.encode(o)) redis.call('ZREM',KEYS[5],ARGV[6]) redis.call('ZADD',KEYS[6],agora,ARGV[6])
else redis.call('SET',KEYS[1],cjson.encode(o),'EX',ARGV[3]) redis.call('ZADD',KEYS[5],agora,ARGV[6]) end
redis.call('ZREMRANGEBYSCORE',KEYS[5],0,agora-tonumber(ARGV[3])*1000) return n`;
const VIU = `--viu
local o=redis.call('GET',KEYS[1]) if not o then return 0 end o=cjson.decode(o) if not o.pend then return 0 end o.pend=nil o.visto=tonumber(ARGV[1])
redis.call('SET',KEYS[1],cjson.encode(o)) if not o.castigo then redis.call('EXPIRE',KEYS[1],ARGV[2]) end return 1`;
const SOLTA = `--solta
local o=redis.call('GET',KEYS[1]) if not o then return 0 end o=cjson.decode(o) if not o.castigo then return 0 end o.solto=tonumber(ARGV[1]) redis.call('SET',KEYS[1],cjson.encode(o)) return 1`;

/** anota uma trapaça confirmada. mais: { levou, tirar: o que o Croac diz que levou; app: é o jogo oficial? } */
export function anotar(conta, tipo, { aparelho, levou = 0, tirar = {}, app = null }) {
  const agora = Date.now(), k = K(conta), pend = { a: marcaDe(aparelho), tipo, levou, ...(Object.keys(tirar).length && { tirar }) };
  return caderno('EVAL', ANOTA, 6, k, `${k}:1`, `${k}:2`, `${k}:3`, AVISOS(), CASTIGOS(), agora, `${agora}|${tipo}|${app === true ? 'oficial' : app === false ? 'outro' : '?'}`, SEG, ESPERA, JSON.stringify(pend), conta);
}
export const marcaDe = (aparelho) => sha(String(aparelho)).slice(0, 24);
/** o que o jogo precisa saber: { c: a conta, curta; pend: o aviso deste aparelho; castigo; solto } */
export async function situacao(conta, aparelho) {
  const t = await caderno('GET', K(conta)), o = t ? JSON.parse(t) : {}, p = o.pend, daqui = p && p.a === marcaDe(aparelho);
  return { c: conta.slice(0, 16), pend: daqui ? { n: p.n, tipo: p.tipo, levou: p.levou, tirar: p.tirar ?? {} } : null, castigo: !!o.castigo, solto: !!o.solto };
}
export const viu = (conta) => caderno('EVAL', VIU, 1, K(conta), Date.now(), SEG);
export const perdoar = async (conta) => { const k = K(conta); await caderno('DEL', k, `${k}:1`, `${k}:2`, `${k}:3`); await caderno('ZREM', AVISOS(), conta); await caderno('ZREM', CASTIGOS(), conta); };
/** o dono liberou: o castigo sai quando a pessoa abrir o jogo oficial */
export const soltar = (conta) => caderno('EVAL', SOLTA, 1, K(conta), Date.now());

/** para o painel: castigados primeiro, depois os avisados dos últimos 90 dias */
export async function suspeitas(n = 60) {
  await caderno('ZREMRANGEBYSCORE', AVISOS(), 0, Date.now() - SEG * 1000); const contas = [...await caderno('ZREVRANGE', CASTIGOS(), 0, n - 1), ...await caderno('ZREVRANGE', AVISOS(), 0, n - 1)]; return Promise.all(contas.filter((c) => CONTA.test(c)).slice(0, n).map(ficha));
}
export async function ficha(conta) {
  const k = K(conta), [t, ...v] = await caderno('MGET', k, `${k}:1`, `${k}:2`, `${k}:3`), o = t ? JSON.parse(t) : {};
  return { conta, castigo: o.castigo ?? null, liberado: !!o.solto, avisoVisto: !o.pend, vezes: v.filter(Boolean).map((q) => { const [quando, tipo, app] = q.split('|'); return { quando: Number(quando), tipo, app }; }).sort((a, b) => a.quando - b.quando) };
}

// ── o que foi pago de verdade ──
/** as compras de moedas deste aparelho: [{ id, m }]. Vale o recibo com a nossa assinatura ou o que o caderno de compras já conhece */
export async function moedasCompradas(recibos) {
  const r = []; for (const t of Array.isArray(recibos) ? recibos.slice(0, 40) : []) {
    if (typeof t !== 'string') continue; const o = seloNosso(t, 'L1'), id = compraDoSelo(t); if (!id) continue; let p = o?.p, loja = o?.l;
    if (!o) { try { ({ p, l: loja } = JSON.parse(Buffer.from(t.split('.')[1], 'base64url'))); } catch { continue; } if (!['stripe', 'mp'].includes(loja) || !(await caderno('EXISTS', nome(`redeemed:tx:${loja}:${id}`)))) continue; }   // a chave mudou: vale o registro da entrega
    const m = p === PASSE_MOEDAS ? MOEDAS_DO_PASSE : PACOTES.find((q) => q.id === p)?.moedas; if (m) r.push({ id: sha(id).slice(0, 12), m });
  } return r;
}
/** esta conta tem direito aos capítulos pagos, pelo que o servidor sabe? Selo bom, qualquer compra neste e-mail ou e-mail de presente. Na dúvida, sim */
export async function temPasse(token, email) { return !!(typeof token === 'string' && seloNosso(token, 'P2')) || !!vipDoEmail(email) || (await comprasDe(contaDaLoja(email))).length > 0; }
