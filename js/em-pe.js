// Páginas do site (Sobre, História, Guia, Suporte...). O app instalado abre em tela cheia e deitado, para o jogo (manifest). Quando ele abre por
// um link do site (busca do Google, WhatsApp), o entrada.js manda para estas páginas, e aqui a tela fica em pé, como no navegador do celular.
// Tocar em "Jogar agora" abre /#jogar, e o deitado.js deita a tela de novo. Fora do app (navegador) não faz nada: o site nunca pede tela cheia.
(function () {
  if (!window.matchMedia || !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  try { var p = screen.orientation.lock('portrait-primary'); if (p && p.catch) p.catch(function () {}); } catch (e) {}
})();
