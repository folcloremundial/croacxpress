// Páginas do site (Sobre, História, Guia, Suporte...). O app (e o ícone de quem instalou antes) abre em tela cheia e deitado, para o jogo. Quando ele chega
// a uma página do site (busca do Google, WhatsApp), o entrada.js manda para estas páginas, e aqui a tela fica em pé, como no navegador do celular.
// Tocar em "Jogar agora" abre /#jogar, e o deitado.js deita a tela de novo. Fora do app (navegador) não faz nada: o site nunca pede tela cheia.
// No iPhone e no iPad (o iPad se apresenta como Mac, mas tem tela de toque) a página troca "Baixar para Android" por "Instalar no iPhone" (site.css).
(function () {
  // o movimento do site (js/site-vivo.js) só é baixado depois que a página abriu: a abertura não espera por ele
  var vivo = document.currentScript && document.currentScript.dataset.vivo;
  if (vivo) addEventListener('load', function () { var s = document.createElement('script'); s.src = vivo; document.body.appendChild(s); });
  var n = navigator, apple = /iPhone|iPad|iPod/.test(n.userAgent) || (/Macintosh/.test(n.userAgent) && n.maxTouchPoints > 1);
  if (apple) document.documentElement.classList.add('iphone');
  // ícone criado a partir da página inicial, e não do jogo: abre o jogo do mesmo jeito
  if (n.standalone === true && history.length === 1 && /\/inicio\.html$/.test(location.pathname)) { location.replace('/#jogar'); return; }
  if (!window.matchMedia || !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  try { var p = screen.orientation.lock('portrait-primary'); if (p && p.catch) p.catch(function () {}); } catch (e) {}
})();
