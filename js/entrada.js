// Porta de entrada no celular (script comum, roda antes do resto da página). Quem abre croacxpress.com.br pelo celular vai para o site de verdade:
// as páginas de site/paginas.mjs (Sobre, História, Personagens, Guia, Novidades, Fale conosco), com o fundo da noite e o botão "Jogar agora" no alto.
// O site não carrega o deitado.js, então ninguém é jogado em tela cheia enquanto lê. O "Jogar agora" leva a /#jogar, que abre direto no jogo, e só
// ali, no primeiro toque, o jogo pede a tela cheia e deita a tela (deitado.js).
// Vão direto ao jogo: o computador, o pacote dos portais, quem já está jogando nesta aba (o jogo recarrega a página em alguns momentos), a volta do
// pagamento e os modos de teste (algo no endereço), o robô de testes (navigator.webdriver) e o ícone do app instalado, que abre o start_url ./#jogar.
// No Android o app instalado também abre quando a pessoa toca num link do croacxpress.com.br (busca do Google, WhatsApp...): sem #jogar, vai ao site.
// No iPhone o app da tela de início nunca abre por link, e quem instalou antes guarda o start_url antigo, então lá ele segue direto ao jogo.
// O texto que fica no index.html (#sobre) continua para quem não roda script e para o "Sobre" aberto de dentro do jogo.
(function () {
  var busca = location.search, teste = /(^\?|&)entrada=1(&|$)/.test(busca);
  var portal = typeof __PORTAL__ !== 'undefined' && __PORTAL__;
  var media = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var celular = media('(pointer: coarse)') && media('(hover: none)'), iphoneInstalado = navigator.standalone === true;
  var direto = location.hash === '#jogar' || (busca && !teste) || navigator.webdriver;
  if (location.hash === '#jogar') try { history.replaceState(null, '', location.pathname + busca); } catch (e) {}
  var jogando = false; try { if (direto) sessionStorage.setItem('croac-jogando', '1'); jogando = sessionStorage.getItem('croac-jogando') === '1'; } catch (e) {}
  if (portal || (!teste && (!celular || iphoneInstalado || jogando || direto))) return;
  window.__entrada = { espera: new Promise(function () {}) };   // o 3D não começa a montar enquanto a página troca
  document.documentElement.style.visibility = 'hidden';
  location.replace('sobre.html');
})();
