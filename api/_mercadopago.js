// O que as rotas de sapo/api/mercadopago usam para falar com o Mercado Pago (Checkout Pro pela API de Orders). Mesmo jeito da Stripe: fetch puro, e o token só existe aqui, no servidor.
// Formato conferido na documentação oficial: developers/pt/reference/online-payments/checkout-pro/create-order/post
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { PASSE, PRODUTOS, SEM_ANUNCIOS, valorCerto } from './_catalogo.js';
import { Falha, emProducao } from './_comum.js';

export const ORDEM = /^ORD[A-Z0-9]{10,60}$/, TESTE = /^ORDTST/, EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;
function chave() { const k = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim(); if (!k) throw new Falha('mp_desligado', 503); return k; }
/** post cria (com chave de repetição própria); get consulta. 404 vira null; outro erro vira código curto, sem contar nada de dentro */
export async function mercadoPago(caminho, { get, post, chave: repete } = {}) {
  let r; const url = `https://api.mercadopago.com/v1/${caminho}${get ? `?${new URLSearchParams(get)}` : ''}`;
  try { r = await fetch(url, { method: post ? 'POST' : 'GET', signal: AbortSignal.timeout(12000), headers: { Authorization: `Bearer ${chave()}`, ...(post && { 'Content-Type': 'application/json', 'X-Idempotency-Key': repete ?? crypto.randomUUID() }) }, body: post && JSON.stringify(post) }); }
  catch (e) { if (e instanceof Falha) throw e; throw new Falha('mp_fora'); }
  const d = await r.json().catch(() => null); if (r.ok && d) return d; if (r.status === 404 && !post) return null;
  console.error('mercadopago:', r.status, String(d?.errors?.[0]?.code ?? d?.error ?? '').slice(0, 60)); throw new Falha('mp_recusou');
}

export function emailDe(v) { const e = typeof v === 'string' ? v.trim().toLowerCase() : ''; if (e.length > 128 || !EMAIL.test(e)) throw new Falha('email', 400); return e; }
/** a referência da compra: diz que é o passe e permite achá-la pelo e-mail, sem escrever o e-mail nela (até 64 letras, números, - e _) */
const MARCA = 'croacxpress-passe_';
export const referencia = (email) => MARCA + createHash('sha256').update(`${PRODUTOS[PASSE].stripe}|${email}`).digest('hex').slice(0, 40);

/** as compras da loja (e o passe com cupom) levam escrito o produto, o cupom e a conta: "cxl_<0|1>_<produto>_<conta>" */
const LOJA = /^cxl_([01])_([a-z0-9_-]{3,24})_([0-9a-f]{32})$/;
export const referenciaDaLoja = (produto, cupom, conta) => `cxl_${cupom ? 1 : 0}_${produto}_${conta}`;
function pedidoDa(o) {
  const ref = o?.external_reference ?? ''; if (o?.type !== 'online') return null; if (ref.startsWith(MARCA)) return { produto: PASSE, cupom: false, conta: null };
  const m = ref.match(LOJA); return m && Object.hasOwn(PRODUTOS, m[2]) ? { produto: m[2], cupom: m[1] === '1' && m[2] !== SEM_ANUNCIOS, conta: m[3] } : null;
}
const centavos = (t) => (/^\d+(\.\d{1,2})?$/.test(String(t ?? '')) ? Math.round(Number(t) * 100) : 0);
/** { produto, cupom, conta, como }. como: 'pago', 'valor' (pagou outra quantia), 'processando' (Pix e boleto que ainda não caíram), 'devolvido', 'recusado', 'aberta', 'cancelado' ou null (não é compra daqui) */
export function situacao(o) {
  const p = pedidoDa(o), r = (como) => ({ ...(p ?? {}), como }); if (!p) return r(null);
  if (emProducao() && TESTE.test(o.id)) return r(null);   // compra de teste não abre o jogo de verdade
  if (o.status === 'processed') {
    if (o.status_detail === 'refunded') return r('devolvido'); if (!['accredited', 'partially_refunded'].includes(o.status_detail)) return r('processando');
    const total = centavos(o.total_amount), pago = centavos(o.total_paid_amount); if (valorCerto(p.produto, o.currency ?? 'BRL', total, p.cupom) && (pago >= total || o.status_detail === 'partially_refunded')) return r('pago'); console.error('mercadopago: valor diferente do catálogo'); return r('valor');   // parcelado com juros, a pessoa paga mais que o total
  }
  return r({ refunded: 'devolvido', charged_back: 'devolvido', processing: 'processando', action_required: 'processando', failed: 'recusado', created: 'aberta', canceled: 'cancelado', expired: 'cancelado' }[o.status] ?? null);
}

export async function porOrdem(id) { if (typeof id !== 'string' || !ORDEM.test(id)) throw new Falha('ordem', 400); return { id, ...situacao(await mercadoPago(`orders/${id}`)) }; }
/** cancela uma compra ainda não paga (a API só aceita "created" e "action_required"). true = ninguém mais paga por ela */
export async function cancelarOrdem(id) { try { await mercadoPago(`orders/${id}/cancel`, { post: {} }); return true; } catch (e) { if (e.codigo !== 'mp_recusou') throw e; const o = await mercadoPago(`orders/${id}`); return !o || ['canceled', 'expired', 'failed'].includes(o.status); } }

/** a assinatura oficial dos avisos: x-signature "ts=...,v1=..." sobre "id:...;request-id:...;ts:...;" (o que não vier fica de fora) */
export function assinaturaCerta(cab, id, pedido, segredo, agora = Date.now()) {
  const p = Object.fromEntries(String(cab ?? '').split(',').map((x) => x.trim().split('='))), ts = p.ts ?? ''; if (!/^\d{10,16}$/.test(ts) || !/^[0-9a-f]{64}$/.test(p.v1 ?? '')) return false; if (Math.abs(agora - (ts.length < 13 ? ts * 1000 : ts)) > 3 * 864e5) return false;
  const texto = `${id ? `id:${id.toLowerCase()};` : ''}${pedido ? `request-id:${pedido};` : ''}ts:${ts};`; return timingSafeEqual(Buffer.from(p.v1, 'hex'), createHmac('sha256', segredo).update(texto).digest());
}
