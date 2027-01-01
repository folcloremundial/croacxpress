// Só no teste do iPhone: a página conta ao robô como está e obedece a algumas ordens. O servidor de mentira a põe na página; o jogo publicado não tem isto.
(function () {
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, erros = [];
  if (AC) { var Novo = function () { ctx = new AC(); return ctx; }; Novo.prototype = AC.prototype; window.AudioContext = window.webkitAudioContext = Novo; }
  addEventListener('error', function (e) { erros.push(String(e.message)); }); addEventListener('unhandledrejection', function (e) { erros.push(String(e.reason && e.reason.message || e.reason)); });
  // o simulador não tem placa de vídeo: com o jogo já aberto, desenha 2 vezes por segundo. Sem isto, fotos e menus do iPhone travam
  var calmo = false, raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = function (f) { return calmo ? setTimeout(function () { raf(f); }, 500) : raf(f); };
  var jaFez = {}, baixada = false;
  setInterval(function () { if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { baixada = !!(r && r.waiting); }).catch(function () {}); }, 2000);
  function aviso() { var b = document.querySelector('#nova-versao'); if (!b) return null; var r = b.getBoundingClientRect(); return [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight]; }
  function principal() { var m = document.querySelector('script[type=module]'); return m ? m.getAttribute('src') : ''; }
  function conta() {
    if (document.hidden) return;   // a aba do Safari que ficou por trás do app não fala por ele
    var botoes = [].map.call(document.querySelectorAll('[role=dialog] button'), function (b) { return b.getAttribute('aria-label') || ''; }), loja = location.hostname === 'checkout.stripe.com';
    var d = { onde: location.href, passos: (function (e) { return e ? Math.round(e.getBoundingClientRect().top) : null; })(document.querySelector('#instalar-iphone')), instalado: navigator.standalone === true, principal: principal(), baixada: baixada, pagina: document.readyState, estilo: document.styleSheets.length, desde: Math.round(performance.now() / 1000), tentou: sessionStorage.getItem('croacxpress-troquei'), aviso: aviso(), manifesto: !!document.querySelector('link[rel=manifest]'), pronto: !loja && !document.querySelector('#carregando') && !!document.querySelector('canvas'), som: ctx ? ctx.state : 'nenhum', larg: innerWidth, alt: innerHeight, telaMenor: Math.min(screen.width, screen.height), marca: localStorage.getItem('prova-do-app'), guardouPasse: !!localStorage.getItem('croacxpress-passe'), passe: botoes.some(function (b) { return /VAMOS ENTREGAR|LET'S DELIVER/i.test(b); }), botoes: botoes.slice(0, 6), erros: erros.slice(0, 4) };
    if (d.pronto && !calmo) setTimeout(function () { calmo = true; }, 3000);
    fetch('/__teste/estado', { method: 'POST', body: JSON.stringify(d) }).then(function (r) { return r.json(); }).then(function (o) {
      if (!o.ordem || jaFez[o.n]) return; jaFez[o.n] = 1;
      if (o.ordem === 'guardar') localStorage.setItem('prova-do-app', 'fica');
      if (o.ordem === 'procurar') navigator.serviceWorker.getRegistration().then(function (r) { return r.update(); });
      if (o.ordem === 'pagar' && loja) document.querySelector('#pagar').click();
      if (o.ordem === 'comprar') fetch('/api/create-checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId: 'passe-completo', moeda: 'BRL', aparelho: 'aparelho-doiphone000000' }) }).then(function (r) { return r.json(); }).then(function (r) { location.assign(r.url); });
    }).catch(function () {});
  }
  setInterval(conta, 1000);
})();
