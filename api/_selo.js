// O selo do passe: "P2.<dados>.<assinatura>", preso à compra e ao aparelho. Não leva e-mail nem nome.
// Assinado (ECDSA P-256) com uma chave privada que só existe no servidor. O jogo publicado leva a pública (construir.mjs) e confere sozinho:
// trocar a resposta da rede ou o texto guardado no aparelho não cria passe. A chave privada nasce de PASSE_SEGREDO ou, sem ele, da chave da Stripe.
import { createECDH, createHmac, createPrivateKey, sign } from 'node:crypto';
import { PASSE } from './_catalogo.js';
import { Falha, responder } from './_comum.js';
import { aoConferir } from './_loja.js';
import { cabeAparelho, registrarCompra } from './_registro.js';

const b64 = (b) => Buffer.from(b).toString('base64url');
function par() {
  const s = (process.env.PASSE_SEGREDO || process.env.STRIPE_SECRET_KEY)?.trim(); if (!s) return null;
  const e = createECDH('prime256v1'); e.setPrivateKey(createHmac('sha256', s).update('croacxpress|selo|P2').digest()); const p = e.getPublicKey(); return { d: e.getPrivateKey(), pub: { kty: 'EC', crv: 'P-256', x: b64(p.subarray(1, 33)), y: b64(p.subarray(33)) } };
}
export const chavePublica = () => par()?.pub ?? null;
/** v: 'P2' (o passe) ou 'L1' (recibo da loja). O tipo entra na assinatura: um nunca vale pelo outro */
function carimbar(loja, compra, aparelho, v = 'P2', p = PASSE, mais = {}) {
  const k = par(); if (!k) throw new Falha('sem_chave', 503); const d = b64(Buffer.concat([Buffer.alloc(32 - k.d.length), k.d])), dados = b64(JSON.stringify({ p, l: loja, s: compra, a: aparelho, t: Math.floor(Date.now() / 1000), ...mais }));
  return `${v}.${dados}.${b64(sign('sha256', Buffer.from(`${v}.${dados}`), { key: createPrivateKey({ key: { ...k.pub, d }, format: 'jwk' }), dsaEncoding: 'ieee-p1363' }))}`;
}
export const recibo = (loja, compra, aparelho, produto, mais) => carimbar(loja, compra, aparelho, 'L1', produto, mais);
/** só o código da compra escrito no selo: ele nunca vale como prova, a loja é consultada de novo toda vez */
export function compraDoSelo(token) { try { const [v, d, m, ...mais] = token.split('.'); if (!/^(P[12]|L1)$/.test(v) || !m || mais.length || token.length > 1200) return null; const o = JSON.parse(Buffer.from(d, 'base64url')); return o.s ?? o.o ?? null; } catch { return null; } }
/** a resposta final das duas lojas para o passe: r já conferido na API oficial. O limite de aparelhos é de compra: o presente (VIP) não tem, porque só o
 *  dono do e-mail recebe o código, e o navegador, o app instalado e cada limpeza de dados contam como aparelhos diferentes */
export async function decidir(loja, r, aparelho) {
  if (r.produto && r.produto !== PASSE) return responder({ pago: false, motivo: 'nao_achei' });   // compra da loja não abre capítulo
  r = await aoConferir(loja, r); if (r.como !== 'pago') return responder({ pago: false, motivo: r.como ?? 'nao_achei' });
  if (loja !== 'vip' && !(await cabeAparelho(loja, r.id, aparelho))) return responder({ pago: false, motivo: 'limite' });
  const token = carimbar(loja, r.id, aparelho); await registrarCompra(loja, r.id, 'pago'); return responder({ pago: true, fullGameUnlocked: true, token });
}
