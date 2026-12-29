// A Loja do Brejo no caderno (Redis): o cupom único, as moedas que só se entregam uma vez e a lista de compras de cada e-mail.
// O e-mail nunca é escrito: vira a "conta", um pedaço do SHA-256 dele.
//   coupon50:<conta>          available, used ou revoked (a compra que deu o cupom foi devolvida antes do uso)
//   coupon50:de:<conta>       a compra que gastou o cupom
//   coupon50:aberto:<conta>   o pagamento com desconto que está aberto agora (só cabe um)
//   redeemed:tx:<compra>      quem recebeu as moedas dessa compra: SET NX, antes de creditar
//   compras:<conta>           as compras deste e-mail, para o JÁ COMPREI
// Moedas e cupom falham FECHADO: sem caderno nada é creditado e nenhum desconto é dado.
import { createHash } from 'node:crypto';
import { SEM_ANUNCIOS } from './_catalogo.js';
import { Falha } from './_comum.js';
import { mandar, nome, registrarCompra, temRegistro } from './_registro.js';

const sha = (t) => createHash('sha256').update(t).digest('hex');
export const contaDe = (email) => sha(`croacxpress-loja|${email.trim().toLowerCase()}`).slice(0, 32), CONTA = /^[0-9a-f]{32}$/;
const caderno = async (...c) => { const r = temRegistro() ? await mandar(...c) : null; if (!r) throw new Falha('loja_fora', 503); return r.result; };
export const exigirCaderno = () => caderno('EXISTS', nome('coupon50:x'));

// ── cupom ──
const LIBERA = "--libera\nlocal v=redis.call('GET',KEYS[1]) if not v or v=='revoked' then redis.call('SET',KEYS[1],'available') return 1 end return 0";
const GASTA = "--gasta\nlocal d=redis.call('GET',KEYS[2]) if d then if d==ARGV[1] then return 1 end return 0 end if redis.call('GET',KEYS[1])~='available' then return 0 end redis.call('SET',KEYS[1],'used') redis.call('SET',KEYS[2],ARGV[1]) redis.call('DEL',KEYS[3]) return 1";
const REVOGA = "--revoga\nif redis.call('GET',KEYS[1])=='available' then redis.call('SET',KEYS[1],'revoked') return 1 end return 0";
export const cupomDe = (conta) => caderno('GET', nome(`coupon50:${conta}`));
/**
 * Separa o cupom para um pagamento e abre a página dele. Só existe UM pagamento com desconto aberto por vez: o anterior é cancelado na loja antes.
 * abrir(): { id }. cancelar('loja:id'): true se aquele pagamento não pode mais ser pago
 */
export async function abrirComCupom(conta, loja, abrir, cancelar) {
  const trava = nome(`coupon50:trava:${conta}`), aberto = nome(`coupon50:aberto:${conta}`);
  if ((await caderno('SET', trava, '1', 'NX', 'EX', '60')) !== 'OK') throw new Falha('cupom_em_uso', 409);
  try {
    if ((await cupomDe(conta)) !== 'available') throw new Falha('cupom', 409);
    const antes = await caderno('GET', aberto); if (antes && !(await cancelar(antes))) throw new Falha('cupom_em_uso', 409);
    const r = await abrir(); await caderno('SET', aberto, `${loja}:${r.id}`); return r;
  } finally { await mandar('DEL', trava); }
}

// ── o que acontece quando a loja oficial confirma ──
/** r = { id, como, produto, cupom, conta } lido na API oficial. Repetir não muda nada. Devolve r, com como = 'cupom' se o cupom já foi gasto em outra compra */
export async function aoConferir(loja, r) {
  const { conta, produto, id } = r, compra = `${loja}:${id}`; if (!CONTA.test(conta ?? '')) return r;
  if (r.como === 'pago') {
    if (r.cupom) { const v = await mandar('EVAL', GASTA, 3, nome(`coupon50:${conta}`), nome(`coupon50:de:${conta}`), nome(`coupon50:aberto:${conta}`), compra); if (!v) throw new Falha('loja_fora', 503); if (v.result !== 1) { console.error('loja: cupom já gasto em outra compra'); return { ...r, como: 'cupom' }; } }
    await mandar('SADD', nome(`compras:${conta}`), compra); if (produto === SEM_ANUNCIOS) await mandar('EVAL', LIBERA, 1, nome(`coupon50:${conta}`));
  } else if (r.como === 'devolvido' && produto === SEM_ANUNCIOS) await mandar('EVAL', REVOGA, 1, nome(`coupon50:${conta}`));
  return r;
}
/** o que os avisos oficiais fazem com a compra */
export async function registrar(loja, r) { const q = await aoConferir(loja, r); await registrarCompra(loja, q.id, q.como); return q; }
/** as compras deste e-mail: ['stripe:cs_...', 'mp:ORD...'] */
export const comprasDe = async (conta) => { const l = (await mandar('SMEMBERS', nome(`compras:${conta}`)))?.result; return Array.isArray(l) ? l.slice(0, 60) : []; };

/** as moedas desta compra são deste aparelho? A primeira chamada leva; outra, de outro aparelho, nunca. O mesmo aparelho pode pedir o recibo de novo
 *  (a resposta pode ter se perdido no caminho): é o mesmo recibo, e o jogo só soma cada compra uma vez */
export async function levarMoedas(loja, id, aparelho) {
  const k = nome(`redeemed:tx:${loja}:${id}`), dono = sha(aparelho).slice(0, 32); if ((await caderno('SET', k, dono, 'NX')) === 'OK') return true; return (await caderno('GET', k)) === dono;
}
