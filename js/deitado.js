// O jogo é sempre deitado e nunca pede nada a ninguém (script comum, roda antes de tudo). Com o celular em pé, o CSS gira o #game-container
// 90 graus (estilo.css) e o toque é convertido em tela.js. Num toque ou tecla, em silêncio, pede também a tela cheia e a orientação
// deitada: se o aparelho aceitar, ele mesmo gira e o CSS desfaz o giro sozinho; se recusar, o jogo segue e outro toque tenta de novo.
// A barra de notificações é do celular: o dedo que começa na borda (T.naBorda) não é do jogo e nunca pede a tela cheia; e, quando o sistema
// aparece por cima (saiu da tela cheia, o jogo perdeu a vez, a tela encolheu), o jogo espera FOLGA antes de pedir de novo. Sem isso, o
// próprio gesto de puxar a barra terminava pedindo a tela cheia outra vez, e a barra nunca descia.
(function () {
  var D = document, el = D.documentElement, pedindo = false, foi = false, T = { caixa: D.getElementById('game-container') }, BORDA = 22, FOLGA = 6000, espera = 0, dedos = {};
  var emPe = matchMedia('screen and (orientation: portrait) and (pointer: coarse)');   // a mesma regra de estilo.css
  var instalado = matchMedia('(display-mode: fullscreen)'), deDedo = matchMedia('(pointer: coarse)');
  function cheia() { return !!(D.fullscreenElement || D.webkitFullscreenElement); }
  function deitar() { try { var r = screen.orientation.lock('landscape'); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
  function sistema() { espera = Math.max(espera, performance.now() + FOLGA); }   // o sistema tomou a frente: não disputa a tela com ele
  T.girado = function () { return emPe.matches; };
  /** no celular em tela cheia a barra de status está escondida e pode descer por cima do jogo (tela.js guarda a borda de cima para ela) */
  T.semBarra = function () { return deDedo.matches && (cheia() || instalado.matches); };
  /** este ponto (do aparelho, não do jogo) é da borda de onde se puxam as notificações e os gestos do sistema? Só vale no toque */
  T.naBorda = function (x, y) { return y < BORDA || y > innerHeight - BORDA * 0.6; };
  T.pedir = function () {
    if (T.escrevendo) return;   // pedir a tela cheia agora derrubaria o teclado
    if (cheia() || pedindo || performance.now() < espera) return; if (foi && !deDedo.matches) return;   // no computador, quem saiu com Esc quis sair
    if (instalado.matches) return deitar();   // aberto pelo ícone já ocupa a tela toda: pedir de novo só faria a tela piscar
    var r; pedindo = true; try { r = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen && el.webkitRequestFullscreen(); } catch (e) {}
    Promise.resolve(r).then(function () { foi = foi || cheia(); }, function () {}).then(function () { pedindo = false; deitar(); });   // a orientação só é aceita depois da tela cheia
  };
  function ouvir(n, f) { window.addEventListener(n, f, { capture: true, passive: true }); }
  ouvir('pointerdown', function (e) { dedos[e.pointerId] = { x: e.clientX, y: e.clientY, t: performance.now(), borda: e.pointerType !== 'mouse' && T.naBorda(e.clientX, e.clientY) }; });
  ouvir('pointercancel', function (e) { var d = dedos[e.pointerId]; delete dedos[e.pointerId]; if (d && d.borda) sistema(); });   // o sistema tomou o dedo
  // só um toque de verdade pede: curto, parado e longe da borda (arrastar é andar, girar a câmera ou puxar a barra)
  ouvir('pointerup', function (e) {
    var d = dedos[e.pointerId]; delete dedos[e.pointerId]; if (!d) return; if (d.borda) return sistema();
    if (Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 14 && performance.now() - d.t < 600) T.pedir();
  });
  ouvir('keydown', function () { T.pedir(); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { D.addEventListener(n, function () { if (cheia()) foi = true; else sistema(); if (T.aoMudarBarra) T.aoMudarBarra(); }); });
  window.addEventListener('blur', function () { dedos = {}; sistema(); }); D.addEventListener('visibilitychange', sistema);
  window.__deitado = T;
})();
