// A conversa com a Stripe. Sem biblioteca: chamadas simples por fetch. A chave só existe aqui, no servidor.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PASSE, PRODUTOS, SEM_ANUNCIOS, valorCerto } from './_catalogo.js';
import { Falha, emProducao } from './_comum.js';

function chave() { const k = process.env.STRIPE_SECRET_KEY?.trim(); if (!k) throw new Falha('sem_chave', 503); return k; }
export const modoReal = () => /^(sk|rk)_live_/.test(chave());
export async function stripe(caminho, { get, post, chave: repete } = {}) {
  let r; const url = `https://api.stripe.com/v1/${caminho}${get ? `?${new URLSearchParams(get)}` : ''}`;
  try { r = await fetch(url, { method: post ? 'POST' : 'GET', signal: AbortSignal.timeout(12000), headers: { authorization: `Bearer ${chave()}`, 'stripe-version': '2024-06-20', ...(post && { 'content-type': 'application/x-www-form-urlencoded', 'idempotency-key': repete ?? crypto.randomUUID() }) }, body: post && new URLSearchParams(post).toString() }); }
  catch (e) { if (e instanceof Falha) throw e; throw new Falha('stripe_fora'); }
  const d = await r.json().catch(() => null); if (r.ok && d) return d; if (r.status === 404) return null;
  console.error('stripe:', r.status, d?.error?.type ?? '', d?.error?.code ?? '', d?.error?.param ?? ''); throw new Falha('stripe_recusou');
}

export const SESSAO = /^cs_(test|live)_[A-Za-z0-9]{10,250}$/;
export const ABERTA = [['expand[]', 'line_items'], ['expand[]', 'payment_intent.latest_charge']];
/** o que foi comprado nesta sessão: { produto, cupom, conta }, ou null. O passe é reconhecido pelo produto da Stripe; o resto, pela etiqueta que só o servidor escreve */
function pedidoDa(s) {
  const itens = s?.line_items?.data ?? [], m = s?.metadata ?? {}; if (itens.length !== 1 || (itens[0].quantity ?? 1) !== 1) return null;
  const passe = (itens[0].price?.product?.id ?? itens[0].price?.product) === PRODUTOS[PASSE].stripe, produto = passe ? PASSE : m.loja === 'croac1' && Object.hasOwn(PRODUTOS, m.produto ?? '') && m.produto !== PASSE ? m.produto : null;
  return produto && { produto, cupom: m.cupom === '1' && produto !== SEM_ANUNCIOS, conta: m.conta ?? null };
}
/** { produto, cupom, conta, como }. como: 'pago', 'processando' (boleto e outros que demoram), 'aberta' (ainda dá para pagar), 'devolvido', 'valor' (pagou outra quantia) ou null (não é compra daqui) */
export async function situacao(s) {
  const p = pedidoDa(s), r = (como) => ({ ...(p ?? {}), como }); if (!p) return r(null);
  if (emProducao() && s.livemode !== true) return r(null);   // cartão de teste não abre o jogo de verdade
  if (s.payment_status !== 'paid') return r({ complete: 'processando', open: 'aberta' }[s.status] ?? null);
  const c = s.currency_conversion, ch = s.payment_intent?.latest_charge; if (!valorCerto(p.produto, c?.source_currency ?? s.currency, c?.amount_total ?? s.amount_total, p.cupom)) { console.error('stripe: valor diferente do catálogo'); return r('valor'); }
  if (ch?.refunded) return r('devolvido');
  if (ch?.disputed) { const l = await stripe('disputes', { get: { charge: ch.id, limit: '10' } }); if (l?.data?.some((d) => ['needs_response', 'under_review', 'lost', 'charge_refunded'].includes(d.status))) return r('devolvido'); }
  return r('pago');
}
export async function porSessao(id) { if (typeof id !== 'string' || !SESSAO.test(id)) throw new Falha('sessao', 400); return { id, ...(await situacao(await stripe(`checkout/sessions/${id}`, { get: ABERTA }))) }; }
/** fecha uma página de pagamento ainda não paga. true = ninguém mais paga por ela */
export async function cancelarSessao(id) { try { await stripe(`checkout/sessions/${id}/expire`, { post: {} }); return true; } catch (e) { if (e.codigo !== 'stripe_recusou') throw e; const s = await stripe(`checkout/sessions/${id}`, { get: ABERTA }); return !s || s.status === 'expired'; } }

/** a assinatura oficial dos avisos: "t=...,v1=..." sobre o texto cru; aviso com mais de 5 minutos não vale */
export function assinaturaCerta(cab, cru, segredo, agora = Date.now()) {
  const p = String(cab ?? '').split(',').map((x) => x.trim().split('=')), t = p.find(([k]) => k === 't')?.[1]; if (!/^\d+$/.test(t ?? '') || Math.abs(agora / 1000 - t) > 300) return false;
  const certo = createHmac('sha256', segredo).update(`${t}.${cru}`).digest(); return p.some(([k, v]) => { const b = k === 'v1' && /^[0-9a-f]{64}$/.test(v ?? '') ? Buffer.from(v, 'hex') : null; return b && timingSafeEqual(b, certo); });
}
