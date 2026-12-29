// Passe Completo (compra única, capítulos 3 a 6). O que o jogo precisa saber dela.
/** só o código: preço e descrição oficiais moram no servidor (sapo/api/_catalogo.js) */
export const PRODUTO = 'passe-completo';
export const MOEDAS = ['BRL', 'USD', 'EUR'];
/** o que a tela mostra até o servidor responder, em centavos. Quem manda no preço é ele */
export const PRECOS = { BRL: 1490, USD: 499, EUR: 299 };
/** true abre todos os capítulos sem passe. Fica false aqui; o link especial é outra branch e pode ligar isto se um dia receber este código */
export const PASSE_LIVRE = false;
