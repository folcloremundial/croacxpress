// Tela cheia: a cena 3D é desenhada numa resolução lógica baixa (pixel grande, sem antialiasing) que cobre a tela
// inteira, sempre DEITADA (ver #game-container em estilo.css), e o navegador amplia com vizinho mais próximo por um fator INTEIRO de pixels do aparelho.
// O lado menor fica com ~200 a 270 pixels lógicos: pixel visível do picoCAD e terreno com bastante detalhe.
// A interface (botões, textos) é um canvas 2D do mesmo tamanho lógico por cima.
export function criarTela(canvas3d, canvasUi) {
  const ui = canvasUi.getContext('2d'); ui.prontas = true;   // textos repetidos saem de figurinhas (papel.js)
  const tela = { canvas: canvas3d, ui, fator: 1, dpr: 1, larg: 320, alt: 180, nitidez: 1, larg3: 320, alt3: 180, aoMudar: null };   // larg3, alt3: a grade do 3D (graficos.js); larg, alt: a da interface, sempre a mesma
  // margens seguras (entalhe, cantos redondos e barra de gestos), lidas do CSS e convertidas em pixels lógicos
  const sonda = document.createElement('div');
  sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  document.body.appendChild(sonda);
  // celular em pé: o CSS gira o #game-container (estilo.css); as medidas saem dele, já deitadas, e o toque é girado em paraLogico
  const caixa = window.__deitado.caixa;
  function margens(dpr, fator) {
    const cs = getComputedStyle(sonda), px = (v) => Math.ceil((parseFloat(v) || 0) * dpr / fator);
    const m = tela.girada ? { e: px(cs.paddingTop), d: px(cs.paddingBottom), c: px(cs.paddingRight), b: px(cs.paddingLeft) } : { e: px(cs.paddingLeft), d: px(cs.paddingRight), c: px(cs.paddingTop), b: px(cs.paddingBottom) };
    if (tela.margemTeste) Object.assign(m, tela.margemTeste);
    // num celular deitado, os cantos são arredondados: um respiro mínimo dos dois lados e embaixo
    m.e = Math.max(m.e, 2); m.d = Math.max(m.d, 3); m.b = Math.max(m.b, 2);
    return m;
  }
  let vista = [0, 0, 1];   // o tamanho em que a tela foi montada
  function ajustar() {
    const dpr = window.devicePixelRatio || 1;
    tela.girada = window.__deitado.girado(); const cw = caixa.clientWidth, ch = caixa.clientHeight; vista = [cw, ch, window.devicePixelRatio];
    const w = cw * dpr, h = ch * dpr, menor = Math.min(w, h);
    const fator = Math.max(1, Math.round(menor / 230));
    const larg = Math.ceil(w / fator), alt = Math.ceil(h / fator);
    const f3 = Math.min(fator, Math.max(1, Math.ceil(fator / tela.nitidez - 1e-6))), larg3 = Math.ceil(w / f3), alt3 = Math.ceil(h / f3);   // teto: a nitidez pedida nunca é passada
    for (const [c, l, a, f] of [[canvas3d, larg3, alt3, f3], [canvasUi, larg, alt, fator]]) { c.style.width = `${(l * f) / dpr}px`; c.style.height = `${(a * f) / dpr}px`; }
    canvasUi.width = larg; canvasUi.height = alt; ui.imageSmoothingEnabled = false;
    Object.assign(tela, { fator, dpr, larg, alt, f3, larg3, alt3, retrato: alt > larg * 1.05, margem: margens(dpr, fator) });
    tela.aoMudar?.(larg3, alt3);
  }
  ajustar();
  tela.ajustar = ajustar;
  // a barra do sistema entrando por cima rouba um pedaço da altura por um instante: refazer a tela inteira a cada vaivém dela era o "pisca-pisca".
  // Encolheu só um pouco, na mesma largura: espera assentar. Qualquer outra mudança (girar, crescer de volta) vale na hora
  let assenta = 0;
  const mudou = () => {
    if (window.__deitado.escrevendo) return;   // o teclado do celular abriu (src/passe/teclado.js): o jogo está escondido e volta do mesmo tamanho
    const w = caixa.clientWidth, h = caixa.clientHeight, [w0, h0, d0] = vista, pouco = (a, a0, b, b0) => Math.abs(a - a0) < 1 && b < b0 && b > b0 * 0.84; clearTimeout(assenta);
    if (Math.abs(w - w0) < 1 && Math.abs(h - h0) < 1 && d0 === window.devicePixelRatio) return;
    if (pouco(w, w0, h, h0) || pouco(h, h0, w, w0)) assenta = setTimeout(ajustar, 900); else ajustar();
  };
  window.addEventListener('resize', mudou);
  window.visualViewport?.addEventListener('resize', mudou);
  window.addEventListener('orientationchange', () => setTimeout(ajustar, 150));
  tela.paraLogico = (cx, cy) => { const r = canvasUi.getBoundingClientRect(); if (tela.girada) return { x: ((cy - r.top) / r.height) * tela.larg, y: ((r.right - cx) / r.width) * tela.alt }; return { x: ((cx - r.left) / r.width) * tela.larg, y: ((cy - r.top) / r.height) * tela.alt }; };
  /** pede a tela cheia deitada, em silêncio; recusou, o jogo segue */
  tela.cheia = () => window.__deitado.pedir();
  return tela;
}
