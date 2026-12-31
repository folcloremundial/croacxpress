// O catálogo oficial: o que se vende e por quanto. Só o servidor lê isto; o jogo manda apenas o código do produto.
// Preço em centavos. Mudou o preço? O antigo vai para "antigos": quem já pagou por ele continua com a compra.
import { SKINS } from '../js/catalogo.js';
import { Falha } from './_comum.js';
const congelar = (o) => { for (const v of Object.values(o)) if (v && typeof v === 'object') congelar(v); return Object.freeze(o); };
const moedas = (n, nome, BRL, antigos = []) => ({ tipo: 'moedas', moedas: n, nome: `CroacXpress: ${nome}`, descricao: `${n} moedas do jogo CroacXpress. Pagamento único.`, precos: { BRL }, antigos });
const DIRETO = { simples: 290, elaborada: 390, completa: 490, mitica: 790 };   // compra direta de skin, pela faixa. Prêmio de missão não se vende
export const PASSE = 'passe-completo', SEM_ANUNCIOS = 'no_ads_bundle';
export const PASSE_MOEDAS = 'passe_moedas';   // o recibo das moedas que vêm no passe. Não é produto à venda: não entra em PRODUTOS
export const PRODUTOS = congelar({
  [PASSE]: { tipo: 'passe', moedas: 1400, nome: 'CroacXpress: Passe Completo', descricao: 'Capítulos 3 a 6 do CroacXpress. Pagamento único.', stripe: 'prod_VsggidVdFhCJNs', precos: { BRL: 1490, USD: 499, EUR: 299 }, antigos: [] },
  [SEM_ANUNCIOS]: { tipo: 'anuncios', nome: 'CroacXpress: Sem Anúncios', descricao: 'Nenhum anúncio nos menus, para sempre, e um cupom único de 50% para a próxima compra. Pagamento único.', precos: { BRL: 290 }, antigos: [] },
  coins_650: moedas(650, 'Punhado de Moedas', 290), coins_1400: moedas(1400, 'Saco do Brejo', 590), coins_2200: moedas(2200, 'Baú do Brejo', 790, [{ BRL: 990 }]),
  ...Object.fromEntries(Object.entries(SKINS).filter(([, o]) => !o.missao).map(([id, o]) => [`skin_${id}`, { tipo: 'skin', skin: id, nome: `CroacXpress: roupa ${id}`, descricao: 'Roupa do sapo carteiro. Pagamento único.', precos: { BRL: DIRETO[o.faixa] }, antigos: [] }])),
});
/** o nome oficial de um código vindo de fora. "pass_complete" é outro nome do passe: as compras de antes usam "passe-completo" */
export function codigoDe(id) { const c = id === 'pass_complete' ? PASSE : id; if (typeof c !== 'string' || !Object.hasOwn(PRODUTOS, c)) throw new Falha('produto', 400); return c; }
export const produtoDe = (id) => PRODUTOS[codigoDe(id)];
export const PISO = 200;   // R$ 2,00: nenhum desconto cobra menos que isto
export const comCupom = (centavos) => Math.max(PISO, Math.ceil(centavos / 2));
/** o valor pago é o oficial, nessa moeda? antigos: [{ BRL: 990 }, ...]. Com cupom: só em reais, metade respeitando o piso */
export function valorCerto(id, moeda, centavos, cupom = false) {
  const p = PRODUTOS[id], m = String(moeda ?? '').toUpperCase(); if (!Number.isInteger(centavos) || centavos <= 0 || (cupom && m !== 'BRL')) return false;
  return [p.precos, ...p.antigos].some((q) => Object.hasOwn(q, m) && (cupom ? comCupom(q[m]) : q[m]) === centavos);
}
/** o pedido de compra traz só isto. Preço, quantidade ou qualquer outro campo: recusado, em vez de ignorado */
export function soCampos(c, ...pode) { if (Object.keys(c).some((k) => !pode.includes(k))) throw new Falha('campo', 400); if (c.useCoupon !== undefined && typeof c.useCoupon !== 'boolean') throw new Falha('campo', 400); return c; }
