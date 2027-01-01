// Porta de entrada (script comum, roda antes do resto da página). Quem abre croacxpress.com.br, no celular ou no computador, vai para o site de
// verdade: a página inicial e as outras de site/paginas.mjs, com o fundo da noite e o botão "Jogar agora" no alto.
// O site não carrega o deitado.js, então ninguém é jogado em tela cheia enquanto lê. O "Jogar agora" leva a /#jogar, que abre direto no jogo, e só
// ali, no primeiro toque, o jogo pede a tela cheia e deita a tela (deitado.js).
// Vão direto ao jogo: o pacote dos portais, quem já está jogando nesta aba (o jogo recarrega a página em alguns momentos), a volta do
// pagamento e os modos de teste (algo no endereço), o robô de testes (navigator.webdriver) e o ícone do app instalado, que abre o start_url ./#jogar.
// No Android o app instalado também abre quando a pessoa toca num link do croacxpress.com.br (busca do Google, WhatsApp...): sem #jogar, vai ao site.
// No iPhone o app da tela de início nunca abre por link, e quem instalou antes guarda o start_url antigo, então lá ele segue direto ao jogo.
// O texto que fica no index.html (#sobre) continua para quem não roda script e para o "Sobre" aberto de dentro do jogo.
// Com o endereço separado ligado (JOGO_ENDERECO em construir.mjs), o jogo mora em jogar.croacxpress.com.br: aqui, no endereço antigo, tudo o que
// ia abrir o jogo segue para lá, e lá a primeira abertura busca o progresso antigo (js/mudanca.js), uma vez só.
(function () {
  // iPhone e iPad leem daqui o nome, o endereço e a versão do ícone (construir.mjs). Só eles: ver lá
  if (typeof __PRODUCAO__ !== 'undefined' && !(typeof __PORTAL__ !== 'undefined' && __PORTAL__) && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1))) { var m = document.createElement('link'); m.rel = 'manifest'; m.href = 'manifest.webmanifest'; document.head.appendChild(m); }
  var casa = typeof __JOGO__ !== 'undefined' ? __JOGO__ : '', SITE = 'https://croacxpress.com.br';
  function espera(u) { window.__entrada = { espera: new Promise(function () {}) }; document.documentElement.style.visibility = 'hidden'; location.replace(u); }   // o 3D não começa a montar enquanto a página troca
  if (casa && location.origin === casa) {
    var MUDOU = 'croacxpress-mudou', PEDIDO = 'croac-mudanca', aqui = location.pathname, veio = /^#veio=([a-f0-9]{32})\.(.*)$/.exec(location.hash);
    try {
      var guardado = JSON.parse(sessionStorage.getItem(PEDIDO) || 'null');
      if (veio) {   // só vale a entrega que este aparelho pediu agora, e só onde ainda não há progresso: um link de fora não troca o save de ninguém
        if (guardado && guardado.n === veio[1] && !localStorage.getItem(MUDOU)) { var d = JSON.parse(decodeURIComponent(veio[2])); for (var k in d) if (/^(correio-|croacxpress-)/.test(k) && k !== MUDOU && typeof d[k] === 'string' && localStorage.getItem(k) === null) localStorage.setItem(k, d[k]); localStorage.setItem(MUDOU, '1'); }
        history.replaceState(null, '', aqui + (guardado && guardado.n === veio[1] ? guardado.b : ''));
      } else if (!guardado && !localStorage.getItem(MUDOU) && navigator.onLine !== false) {
        if (localStorage.getItem('correio-do-brejo-v3') || localStorage.getItem('croacxpress-passe')) localStorage.setItem(MUDOU, '1');   // já joga aqui
        else { var n = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); sessionStorage.setItem(PEDIDO, JSON.stringify({ n: n, b: location.search })); espera(SITE + '/mudanca.html#' + n); return; }
      } else if (location.hash === '#jogar') history.replaceState(null, '', aqui + location.search);
    } catch (e) { if (location.hash) try { history.replaceState(null, '', aqui + location.search); } catch (x) {} }
    return;
  }
  var busca = location.search, teste = /(^\?|&)entrada=1(&|$)/.test(busca);
  var portal = typeof __PORTAL__ !== 'undefined' && __PORTAL__;
  var iphoneInstalado = navigator.standalone === true;
  var mudou = casa && location.origin === SITE;
  var direto = location.hash === '#jogar' || (busca && !teste) || navigator.webdriver;
  if (mudou && (direto || iphoneInstalado)) { espera(casa + '/' + busca + '#jogar'); return; }   // link antigo do jogo, volta de pagamento, ícone antigo
  if (location.hash === '#jogar') try { history.replaceState(null, '', location.pathname + busca); } catch (e) {}
  var jogando = false; try { if (direto) sessionStorage.setItem('croac-jogando', '1'); jogando = sessionStorage.getItem('croac-jogando') === '1'; } catch (e) {}
  if (portal || (!teste && (iphoneInstalado || jogando || direto))) return;
  espera('inicio.html');
})();
