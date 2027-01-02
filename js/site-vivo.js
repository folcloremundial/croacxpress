// O movimento das páginas do site (nunca do jogo nem do pacote dos portais). Sem este arquivo, ou com "reduzir movimento" ligado, tudo continua no lugar, parado.
// Regras: só transform e opacity; um requestAnimationFrame que dorme quando nada se mexe; ouvintes passivos; nada anda por cima, por baixo nem dentro dos anúncios (.anuncio).
// Quem chama é o js/em-pe.js, depois que a página abriu, para não atrasar a abertura.
(() => {
  const D = document, H = D.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)'), largo = matchMedia('(min-width: 46rem)'), passivo = { passive: true };
  const todos = (q, e = D) => [...e.querySelectorAll(q)], novo = (tag, classe, pai) => { const e = D.createElement(tag); e.className = classe; pai?.append(e); return e; };
  const entre = (a, b, v) => Math.max(a, Math.min(b, v)), ouve = (e, n, f, o = passivo) => e.addEventListener(n, f, o), figura = (n) => `imagens/${n}.webp`;
  /** o ponto está num anúncio, ou a menos de m pixels de um? */
  const noAnuncio = (x, y, m = 0) => todos('.anuncio').some((a) => { const r = a.getBoundingClientRect(); return r.width && x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; });

  // um relógio só: cada tarefa devolve true enquanto ainda tem o que mexer
  const tarefas = new Set(); let id = 0;
  const bate = (t) => { id = 0; for (const f of tarefas) if (!f(t)) tarefas.delete(f); if (tarefas.size) id = requestAnimationFrame(bate); };
  const pede = (f) => { if (calmo.matches) return; tarefas.add(f); id ||= requestAnimationFrame(bate); };

  // ── carrosséis: setas e arrastar com o mouse (no celular o dedo já arrasta) ──
  for (const c of todos('.carrossel')) {
    const s = c.nextElementSibling, b = s?.matches('.setas') ? todos('button', s) : [], passo = () => (c.children[1]?.offsetLeft - c.children[0].offsetLeft) || c.clientWidth;
    const pontas = () => { if (b[0]) { b[0].disabled = c.scrollLeft < 4; b[1].disabled = c.scrollLeft > c.scrollWidth - c.clientWidth - 4; } };
    b.forEach((e, i) => ouve(e, 'click', () => c.scrollBy({ left: (i ? 1 : -1) * passo() * Math.max(1, Math.floor(c.clientWidth / passo()) - 1), behavior: calmo.matches ? 'auto' : 'smooth' })));
    ouve(c, 'scroll', pontas); ouve(window, 'resize', pontas); pontas();
    let x0 = null, s0, andou = 0;
    ouve(c, 'dragstart', (e) => e.preventDefault(), false);
    ouve(c, 'pointerdown', (e) => { andou = 0; if (e.pointerType === 'mouse' && !e.button) { x0 = e.clientX; s0 = c.scrollLeft; } });
    ouve(window, 'pointermove', (e) => { if (x0 === null) return; andou = Math.max(andou, Math.abs(e.clientX - x0)); if (andou > 6) { c.classList.add('puxando'); c.scrollLeft = s0 + x0 - e.clientX; } });
    for (const n of ['pointerup', 'pointercancel']) ouve(window, n, () => { x0 = null; c.classList.remove('puxando'); });
    ouve(c, 'click', (e) => { if (andou > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  }

  // ── a cena em tamanho grande: fecha no botão, no Esc ou tocando fora ──
  const cenas = todos('a.ampliar');
  if (cenas.length && window.HTMLDialogElement) {
    let d, i = 0, img, leg;   // nasce no primeiro toque
    const cria = () => { d = novo('dialog', 'foto', D.body); img = novo('img', '', d); leg = novo('p', '', d); const pe = novo('div', 'botoes', d);
    for (const [n, f] of [['Anterior', () => mostra(i - 1)], ['Próxima', () => mostra(i + 1)], ['Fechar', () => d.close()]]) { const b = novo('button', `botao botao-${n === 'Fechar' ? 'jogar' : 'claro'}`, pe); b.type = 'button'; b.textContent = n; ouve(b, 'click', f); if (n === 'Fechar') b.autofocus = true; }
    ouve(d, 'click', (e) => { if (e.target === d) d.close(); }); ouve(d, 'keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) mostra(i + k); }); };
    const mostra = (k) => { i = (k + cenas.length) % cenas.length; const q = cenas[i].firstElementChild, w = q.getAttribute('width'), h = q.getAttribute('height'), z = devicePixelRatio || 1, cabe = Math.min((innerWidth - 40) / w, (innerHeight - 190) / h);
      img.width = w; img.height = h; img.style.width = `${w * (Math.floor(cabe * z) / z || cabe)}px`; img.src = cenas[i].href; img.alt = leg.textContent = cenas[i].getAttribute('aria-label').replace('Ampliar: ', ''); };
    cenas.forEach((a, k) => ouve(a, 'click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (!d) cria(); mostra(k); d.showModal(); }, false));
  }

  // ── "Copiado!" ──
  for (const b of todos('.copiar')) { const antes = b.textContent, aviso = novo('span', 'so-leitor', b.parentNode); aviso.setAttribute('role', 'status');
    ouve(b, 'click', async () => { let t = 'Copiado!'; try { await navigator.clipboard.writeText(b.dataset.copia); } catch { t = 'Não deu para copiar'; } b.style.minWidth = `${b.offsetWidth}px`; b.textContent = aviso.textContent = t; setTimeout(() => { b.textContent = antes; aviso.textContent = ''; }, 1800); }); }

  const tr = D.querySelector('.trailer video'); if (tr) tr.poster = 'imagens/trailer-capa.webp';
  if (calmo.matches) return;
  /** toca uma fila de quadros: pinta(k) a cada quadro novo, n quadros em ms */
  const toca = (n, ms, pinta, fim) => { let t0 = 0, k = -1; pede((t) => { t0 ||= t; const q = Math.floor((t - t0) / ms * n); if (q >= n) { fim?.(); return false; } if (q > k) pinta(k = q); return true; }); };
  const traz = async (n) => { const i = new Image(); i.src = figura(n); await i.decode(); return i; };
  // a troca de página: indo para o jogo (que não tem a transição) ela é dispensada; cancelada no meio, a página só troca, sem reclamar
  const quieta = (e, pula) => { const v = e.viewTransition; if (!v) return; for (const p of [v.ready, v.finished, v.updateCallbackDone]) p?.catch(() => {}); if (pula) v.skipTransition(); };
  ouve(window, 'pageswap', (e) => quieta(e, !/\.html$/.test(new URL(e.activation?.entry?.url ?? location).pathname))); ouve(window, 'pagereveal', (e) => quieta(e));
  ouve(calmo, 'change', () => location.reload());

  // ── a abertura em camadas: a imagem pronta aparece primeiro; quando as camadas chegam, tomam o lugar dela sem nada sair do lugar ──
  const cena = D.querySelector('.cena');
  if (cena) {
    const FUNDO = { ceu: 1, morros: 6, cartas: 10, sapo: 13, frente: 19 }; let camadas = [], tela, fila = {}, ocupado, x = 0, y = 0, ax = 0, ay = 0, dedo = null;
    const monta = async () => { const n = largo.matches ? 'largo' : 'celular', l = Object.keys(FUNDO).map((c) => { const i = new Image(); i.src = figura(`abre-${n}-${c}`); i.alt = ''; i.className = `camada c-${c}`; return i; });
      try { await Promise.all(l.map((i) => i.decode())); } catch { return; } camadas.forEach((i) => i.remove());
      // a camada do sapo vira uma telinha: os gestos trocam só o pedaço dela que se mexe (JANELA), no mesmo lugar
      const s = l[3]; tela = D.createElement('canvas'); tela.className = s.className; tela.width = s.naturalWidth; tela.height = s.naturalHeight; tela.getContext('2d').drawImage(s, 0, 0); l[3] = tela; fila = {}; ocupado = false;
      camadas = l; cena.append(...l); Promise.all(['quepe', 'coaxo'].map(async (g) => { fila[g] = await traz(`abre-${n}-${g}`); })).then(() => setTimeout(gesto, 500, 'quepe'), () => {}); if (!cena.querySelector('.lumes')) novo('div', 'lumes', cena).innerHTML = '<i></i>'.repeat(7); cena.classList.add('montada'); pede(anda); };
    const JANELA = { 200: [59, 71, 80, 70], 580: [87, 131, 151, 133] };   // quem dá estes números é tools/sapo/gravar-abertura-site.mjs
    const gesto = (g) => { const f = fila[g], c = tela, [x, y, w, h] = JANELA[c.width], q = c.getContext('2d'), n = f && f.naturalWidth / w; if (!f || ocupado) return; ocupado = true;
      const pinta = (k) => { q.clearRect(x, y, w, h); q.drawImage(f, k * w, 0, w, h, x, y, w, h); }; toca(n, g === 'quepe' ? 1500 : 850, pinta, () => { pinta(0); ocupado = false; }); };
    const coaxa = (e) => { if (!tela) return; const r = tela.getBoundingClientRect(), [x, y, w, h] = JANELA[tela.width], a = (e.clientX - r.left) / r.width * tela.width - x, b = (e.clientY - r.top) / r.height * tela.height - y; if (a > 0 && a < w && b > 0 && b < h) { if (!dentro) gesto('coaxo'); dentro = e.pointerType === 'mouse'; } else dentro = false; }; let dentro = false;
    ouve(cena, 'pointermove', (e) => e.pointerType === 'mouse' && coaxa(e)); ouve(cena, 'pointerdown', (e) => { dentro = false; coaxa(e); });
    const anda = () => { x += (ax - x) * 0.09; y += (ay - y) * 0.16; const p = devicePixelRatio || 1, fim = Math.abs(ax - x) + Math.abs(ay - y) < 0.004; if (fim) { x = ax; y = ay; }
      for (const i of camadas) { const f = FUNDO[i.className.slice(9)]; i.style.transform = `translate3d(${Math.round(-x * f * p) / p}px,${Math.round(y * (19 - f) * p) / p}px,0)`; } return !fim; };
    ouve(window, 'scroll', () => { const r = cena.getBoundingClientRect(); if (r.bottom > 0) { ay = entre(0, 1, (70 - r.top) / r.height); pede(anda); } });
    ouve(cena.parentNode, 'pointermove', (e) => { if (e.pointerType === 'mouse') { ax = entre(-1, 1, e.clientX / innerWidth * 2 - 1); pede(anda); } });
    ouve(cena, 'touchstart', (e) => { dedo = e.touches[0].clientX; }); ouve(cena, 'touchmove', (e) => { ax = entre(-1, 1, (dedo - e.touches[0].clientX) / 110); pede(anda); });
    for (const n of ['touchend', 'touchcancel']) ouve(cena, n, () => { ax = 0; pede(anda); });
    if (D.readyState === 'complete') monta(); else ouve(window, 'load', monta); ouve(largo, 'change', monta);
  }

  // ── a barra de leitura no alto, com o sapinho pulando em cima ──
  const topo = D.querySelector('.topo');
  if (topo) {
    const t = novo('span', 'trilho', topo), barra = novo('i', '', t), sapo = novo('b', '', t); t.setAttribute('aria-hidden', 'true'); let alvo = 0, bx = 0, px = 0, de = 0, ate = 0, t0 = 0, L = 0, A = 1;
    const mede = () => { L = innerWidth - 42; A = H.scrollHeight - innerHeight; t.hidden = A < 200; rola(); };
    const rola = () => { alvo = entre(0, 1, scrollY / A) * L; pede(corre); };
    // a barra acompanha a leitura; o sapinho espera juntar um trecho e dá um pulo até lá (se você rolou muito de uma vez, o pulo é maior)
    const corre = (q) => { const d = alvo - px, falta = alvo - bx; bx = Math.abs(falta) < 0.4 ? alvo : bx + falta * 0.2; barra.style.transform = `scaleX(${bx / L})`;
      if (!t0 && Math.abs(d) >= (alvo < 1 || alvo > L - 1 ? 1 : Math.max(26, L / 14))) { t0 = q; de = px; ate = alvo; sapo.style.scale = d < 0 ? '-1 1' : ''; }
      if (t0) { const u = entre(0, 1, (q - t0) / 420), v = entre(0, 1, (u - 0.2) / 0.62); px = de + (ate - de) * v; if (u === 1) { t0 = 0; px = ate; } sapo.style.backgroundPositionX = `${-42 * (u === 1 ? 0 : Math.floor(u * 14))}px`; sapo.style.transform = `translate3d(${Math.round(px)}px,${-Math.round(Math.sin(Math.PI * v) * entre(8, 16, Math.abs(ate - de) / 6))}px,0)`; if (u === 1) pede(corre); return true; }
      return bx !== alvo; };
    ouve(window, 'scroll', rola); new ResizeObserver(mede).observe(D.body);
  }

  // ── o sapo do rodapé acena com a carta; com o mouse em cima (ou um toque), coaxa. E o da cortina já fica guardado para a próxima página ──
  const pe = D.querySelector('.rodape'); if (pe) { const s = novo('span', 'acena', pe); s.setAttribute('aria-hidden', 'true'); const c = () => s.classList.add('coaxa'); ouve(s, 'pointerenter', c); ouve(s, 'pointerdown', c); ouve(s, 'animationend', () => s.classList.remove('coaxa')); }
  for (const n of ['sapo-cortina', 'sapo-coaxo']) traz(n).catch(() => {});

  // ── a vitrine: o trailer só é baixado quando aparece, toca mudo e para quando sai da tela. Com menos movimento, fica o botão de tocar do navegador ──
  if (tr) { tr.controls = false; const b = novo('p', 'mandos', tr.closest('.trailer')); let quis = true; const bt = (f) => { const e = novo('button', 'botao botao-claro', b); e.type = 'button'; ouve(e, 'click', f); return e; };
    const nomes = () => { pausa.textContent = tr.paused ? 'Tocar' : 'Pausar'; som.textContent = tr.muted ? 'Ligar o som' : 'Desligar o som'; }, pausa = bt(() => { quis = tr.paused; quis ? tr.play().catch(() => {}) : tr.pause(); }), som = bt(() => { tr.muted = !tr.muted; if (!tr.muted) { quis = true; tr.play().catch(() => {}); } });
    for (const e of ['play', 'pause', 'volumechange']) ouve(tr, e, nomes); nomes(); new IntersectionObserver(([e]) => { if (!e.isIntersecting) tr.pause(); else if (quis) tr.play().catch(() => {}); }, { threshold: 0.35 }).observe(tr); }

  // ── o que entra na tela: o bloco se abre em xadrez e os cartões chegam em fila, uma vez só. Primeiro se esconde fora da tela, depois aparece ──
  if (window.IntersectionObserver) {
    const blocos = todos('.oque, .mural, .chamada, .miolo .lado').filter((e) => !e.querySelector('.anuncio')), itens = todos('.grade > *, .carrossel > li, .vitrine > li, .fichas > li').filter((e) => !e.closest('.mural') && !e.querySelector('.anuncio'));
    const perto = new IntersectionObserver((l) => { for (const { target: e, isIntersecting: v, boundingClientRect: r } of l) if (v) { perto.unobserve(e); if (r.top < innerHeight) { if (!e.closest('.carrossel')) chega.unobserve(e); } else if (blocos.includes(e)) novo('span', 'veu', e).innerHTML = '<i></i><i></i><i></i><i></i>'; else e.classList.add('espera'); } }, { rootMargin: '0px 0px 320px' });
    const chega = new IntersectionObserver((l) => { let k = 0; for (const { target: e, isIntersecting: v } of l) if (v) { chega.unobserve(e); perto.unobserve(e); const veu = e.querySelector(':scope > .veu');
      if (veu) { veu.classList.add('abriu'); setTimeout(() => veu.remove(), 700); } else if (e.classList.contains('espera')) { e.style.animationDelay = `${Math.min(k++, 7) * 55}ms`; e.classList.replace('espera', 'chega'); ouve(e, 'animationend', (q) => { if (q.target === e) { e.classList.remove('chega'); e.style.animationDelay = ''; } }); } } }, { rootMargin: '0px 0px -7%' });
    for (const e of [...blocos, ...itens]) { perto.observe(e); chega.observe(e); }
    // os números da wiki contam até o valor (só depois que a letra carregou, senão a linha muda de lugar); o lugar deles já fica guardado, e quem usa leitor de tela ouve o número certo
    const conta = new IntersectionObserver((l) => { for (const { target: e, isIntersecting: v } of l) if (v) { conta.unobserve(e); const fim = +e.dataset.n, t0 = performance.now(), f = (t) => { const u = entre(0, 1, (t - t0) / 650); e.dataset.ve = Math.round(fim * (1 - (1 - u) ** 3)); return u < 1; }; pede(f); } });
    D.fonts.ready.then(() => { for (const c of todos('.atalho .conta')) { c.innerHTML = c.innerHTML.replace(/\d+/g, (n) => `<b class="num" data-n="${n}" data-ve="${n}">${n}</b>`); todos('.num', c).forEach((n) => conta.observe(n)); } });
  }

  // ── o vaga-lume segue o mouse com atraso; no toque, um anel de água e um vaga-lume que sobe ──
  const LUZ = '.cartao, .postal, .envelope, .pacote, .selos li, .vitrine li, .fichas li'; let aceso = null;
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const v = novo('span', 'vagalume', D.body); let x = 0, y = 0, ax = 0, ay = 0, dentro = false;
    const voa = (t) => { x += (ax - x) * 0.11; y += (ay - y) * 0.11; v.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; if (dentro && noAnuncio(x, y, 24)) v.style.opacity = 0; return Math.abs(ax - x) + Math.abs(ay - y) > 0.6; };
    ouve(window, 'pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (!dentro) { x = e.clientX; y = e.clientY; } dentro = !noAnuncio(e.clientX, e.clientY, 24); v.style.opacity = dentro ? 1 : 0; ax = e.clientX + 16; ay = e.clientY + 18; pede(voa); });
    ouve(H, 'pointerleave', () => { dentro = false; v.style.opacity = 0; });
  }
  ouve(window, 'pointerdown', (e) => { if (e.pointerType === 'mouse' || noAnuncio(e.clientX, e.clientY, 60) || e.target.closest('dialog, .gaveta')) return;
    const a = novo('span', 'anel', D.body); a.style.left = `${e.clientX}px`; a.style.top = `${e.clientY}px`; a.innerHTML = '<i></i><i></i><b></b>'; setTimeout(() => a.remove(), 900); aceso = e.target.closest(LUZ); aceso?.classList.add('aceso'); });
  for (const n of ['pointerup', 'pointercancel']) ouve(window, n, () => { aceso?.classList.remove('aceso'); aceso = null; });
})();
