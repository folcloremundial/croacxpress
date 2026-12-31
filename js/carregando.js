// Tela de abertura (script comum, roda antes do 3D). O desenho e as animações são só HTML e CSS (index.html e estilo.css), então já estão na
// tela antes deste arquivo. Aqui ficam o progresso, a porcentagem e as frases, com a letra do jogo (papel.js).
// O jogo chama window.__carregando.progresso(0..1) quando COMEÇA cada etapa, espera respira() (o aparelho pinta antes da conta pesada) e, com o
// menu desenhado, fim(). Montar um mapa trava a página por alguns segundos: por isso a barra corre sozinha, em CSS, até quase o fim da etapa
// em andamento, no ritmo deste aparelho, e nunca passa dela. O tempo da última abertura fica em localStorage só para acertar esse ritmo.
(function () {
  var P = window.__papel, raiz = document.getElementById('carregando'); if (!raiz) return;
  var acha = function (c) { return raiz.querySelector(c); }, cheio = acha('.ab-cheio'), anda = acha('.ab-anda'), conta = acha('.ab-conta'), frases = acha('.ab-frases');
  var ETAPAS = [0, 0.1, 0.4, 0.42, 0.46, 0.5, 0.74, 0.78, 0.84, 1], CHAVE = 'correio-abertura', LINHA = 9;
  var FRASES = ['SEPARANDO AS CARTAS...', 'ESTICANDO A LÍNGUA...', 'CONFERINDO O MAPA DO BREJO...', 'ACORDANDO OS VIZINHOS...', 'AJEITANDO O QUEPE...', 'CONTANDO OS VAGA-LUMES...', 'CHEGOU!'];
  var t0 = performance.now(), total = 7000, de = 0, ate = 0, quando = t0, dura = 1, acabou = false;
  try { total = Math.max(600, Math.min(40000, +localStorage.getItem(CHAVE) || total)); } catch (e) {}
  function folha(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.style.width = 'calc(var(--u) * ' + w + ')'; c.style.height = 'calc(var(--u) * ' + h + ')'; return c; }
  FRASES.forEach(function (s, i) { var c = folha(150, LINHA); P.texto(c.getContext('2d'), s, 0, 3, i === 6 ? 10 : 6); c.style.animationDelay = 'calc(var(--p) * ' + i + ')'; frases.appendChild(c); });
  // a porcentagem é uma tira de 0 a 100 que sobe aos degraus: também corre em CSS
  var tira = folha(16, 101 * LINHA); for (var n = 0; n <= 100; n++) P.texto(tira.getContext('2d'), n + '%', 16 - P.medir(n + '%'), n * LINHA + 3, 10); conta.appendChild(tira);
  function poe(v, ms) {
    var q = Math.round(v * 100), a = Math.round(agora() * 100), d = ms ? 'transform ' + Math.round(ms) + 'ms ' : 'none';
    cheio.style.transition = anda.style.transition = ms ? d + 'linear' : d; tira.style.transition = ms ? d + 'steps(' + Math.max(1, q - a) + ',end)' : d;
    cheio.style.transform = 'translateX(' + (v * 100 - 100) + '%)'; anda.style.transform = 'translateX(' + v * 100 + '%)'; tira.style.transform = 'translateY(' + (-q / 1.01) + '%)';
  }
  function agora() { return de + (ate - de) * Math.min(1, (performance.now() - quando) / dura); }
  function corre(v, ms) { var a = Math.max(0, agora()); v = Math.max(a, v); de = ate = a; poe(a, 0); void raiz.offsetWidth; poe(v, ms); de = a; ate = v; quando = performance.now(); dura = Math.max(1, ms); raiz.setAttribute('aria-valuenow', Math.round(a * 100)); }
  function etapa(f) {
    var i = 0; while (i < ETAPAS.length - 1 && ETAPAS[i + 1] <= f + 1e-6) i++; var fim = ETAPAS[Math.min(i + 1, ETAPAS.length - 1)];
    if (f >= 0.4) total = (performance.now() - t0) / f;   // a primeira etapa pesada já mostrou o ritmo de hoje
    if (f > agora()) { de = ate = f; } corre(fim - 0.01, Math.max(120, (fim - Math.max(f, agora())) * total));
  }
  window.__carregando = {
    progresso: function (f) { if (!acabou) etapa(Math.min(0.99, f)); },
    /** deixa o aparelho pintar um quadro antes de a página travar de novo (com a aba escondida não há quadro: segue pelo relógio) */
    respira: function () { return new Promise(function (r) { var c = new MessageChannel(); c.port1.onmessage = r; requestAnimationFrame(function () { c.port2.postMessage(0); }); setTimeout(r, 120); }); },
    /** o menu já está desenhado: o sapo chega à caixa e a tela some, em 0,6 s ao todo */
    fim: function () {
      if (acabou) return; acabou = true; try { localStorage.setItem(CHAVE, String(Math.round(performance.now() - t0))); } catch (e) {}
      corre(1, 220); raiz.classList.add('ab-chegou'); raiz.setAttribute('aria-valuenow', 100);
      setTimeout(function () { raiz.classList.add('ab-sai'); }, 250); setTimeout(function () { raiz.remove(); }, 610);
    },
  };
  // no celular, o site vem antes (entrada.js): a abertura só conta o tempo a partir do toque em JOGAR AGORA
  if (window.__entrada) window.__entrada.espera.then(function () { t0 = quando = performance.now(); etapa(0); }); else etapa(0);
})();
