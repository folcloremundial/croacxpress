// A mudança de casa: o jogo saiu de croacxpress.com.br e foi para um endereço só dele. O navegador guarda o progresso por endereço, então esta página,
// que só existe no endereço antigo, entrega ao jogo o que ficou aqui: save, compras, opções e idioma. Nada passa pelo servidor: vai depois do # do
// endereço, que o navegador não envia, e só para o endereço oficial do jogo. O que está aqui não é apagado. Quem recebe é js/entrada.js.
(function () {
  var casa = typeof __JOGO__ !== 'undefined' ? __JOGO__ : '', pedido = /^#([a-f0-9]{32})$/.exec(location.hash);
  if (!casa || location.origin === casa) { location.replace('./'); return; }
  if (!pedido) { location.replace(casa + '/#jogar'); return; }
  var LEVA = /^(correio-do-brejo-(v2|v3|v3-reserva|opcoes)|correio-menu-faixa|croacxpress-(passe|loja|email|nuvem|idioma|apagado))$/, d = {};
  try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (LEVA.test(k)) d[k] = localStorage.getItem(k); } } catch (e) {}
  location.replace(casa + '/#veio=' + pedido[1] + '.' + encodeURIComponent(JSON.stringify(d)));
})();
