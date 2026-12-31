// O que se vende em reais na Loja do Brejo, como a TELA mostra. O preço que vale é o do servidor (sapo/api/_catalogo.js), que nunca lê nada daqui:
// tools/sapo/testar-pagamentos.mjs compara os dois. Valores em centavos.
import { PRECOS } from './passe.js';
export const PACOTES = [
  { id: 'coins_650', nome: 'PUNHADO', moedas: 650, centavos: 290 },
  { id: 'coins_1400', nome: 'SACO DO BREJO', moedas: 1400, centavos: 590, bonus: 6 },
  { id: 'coins_2200', nome: 'BAÚ DO BREJO', moedas: 2200, centavos: 790, bonus: 24 },
];
export const SEM_ANUNCIOS = 'no_ads_bundle', PASSE_LOJA = 'pass_complete';
export const ESPECIAIS = [{ id: SEM_ANUNCIOS, nome: 'SEM ANÚNCIOS', centavos: 290 }, { id: PASSE_LOJA, nome: 'PASSE COMPLETO', centavos: PRECOS.BRL }];
/** as moedas que vêm no Passe Completo e o código do recibo delas (não é produto à venda). O valor que vale é o do servidor */
export const MOEDAS_DO_PASSE = 1400, PASSE_MOEDAS = 'passe_moedas';
/** compra direta de skin, pela faixa dela */
export const REAIS = { simples: 290, elaborada: 390, completa: 490, mitica: 790 };
export const PISO = 200;
/** metade do preço, nunca menos que o piso */
export const comCupom = (centavos) => Math.max(PISO, Math.ceil(centavos / 2));
export const REGRA_CUPOM = 'USO ÚNICO NA PRÓXIMA COMPRA; APÓS O USO NÃO HAVERÁ OUTRAS PROMOÇÕES.';
