// Digitar no celular: o teclado cobre mais da metade da tela deitada, e o navegador empurrava a página para cima, cortando o cartão e o sapo.
// Aqui, tocou no campo, abre um painel só para escrever, desenhado no pedaço que sobra acima do teclado: uma faixa (deitado) ou um cartão (em pé, já
// virado para quem lê). Fica fora do #game-container, que gira, e segue o visualViewport. Fechou o teclado, volta o cartão com o que foi escrito.
const POR = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } };
export const CAMPO = 'position:absolute;box-sizing:border-box;margin:0;padding:0 8px;border:0;border-radius:0;outline:none;background:#fff1e8;color:#1d2b53;font-family:monospace;font-size:16px;text-align:left;-webkit-user-select:text;user-select:text;touch-action:auto';
export const usaTeclado = () => matchMedia('(pointer: coarse)').matches;

/** campo: o <input>. textos(): { titulo, pede, dica, aviso, enviar, curto }. enviar(): o botão verde. aoFechar(): voltou ao cartão */
export function criarTeclado({ campo, tela, textos, enviar, aoFechar }) {
  const P = window.__papel, D = window.__deitado, V = window.visualViewport, T = { aberto: false }, raiz = document.createElement('div'), miolo = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), sonda = document.createElement('div'); let maior = 0, larg = 0, encolheu = false, q = '';
  raiz.setAttribute('role', 'dialog'); raiz.setAttribute('aria-modal', 'true'); raiz.dataset.teclado = ''; raiz.hidden = true;
  POR(raiz, 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:60;overflow:hidden;background:#1d2b53;touch-action:manipulation'); POR(miolo, 'position:absolute;left:0;top:0'); POR(cv, 'position:absolute;left:0;top:0;image-rendering:pixelated'); POR(campo, CAMPO);
  POR(sonda, 'position:absolute;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)');
  const botao = (f) => { const b = document.createElement('button'); b.type = 'button'; POR(b, 'position:absolute;margin:0;padding:0;border:0;background:transparent;opacity:0'); b.addEventListener('click', f); for (const n of ['pointerdown', 'mousedown']) b.addEventListener(n, (e) => e.preventDefault()); return b; };   // tocar no botão não tira o teclado do campo
  const volta = botao(() => T.fechar()), vai = botao(() => enviar()); volta.setAttribute('aria-label', window.__idioma.rotulo('VOLTAR')); miolo.append(cv, campo, volta, vai); raiz.append(sonda, miolo); document.body.append(raiz);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'selectstart', 'dblclick']) raiz.addEventListener(n, (e) => e.stopPropagation());

  function desenhar() {
    if (!T.aberto) return; const u = tela.fator / tela.dpr, cs = getComputedStyle(sonda), m = (k) => Math.ceil((parseFloat(cs[k]) || 0) / u), topo = V?.offsetTop ?? 0, W = Math.floor((V?.width ?? innerWidth) / u), H = Math.floor((V?.height ?? innerHeight) / u), x = textos(), nova = [W, H, topo, u, encolheu, x.titulo, x.aviso, cs.paddingLeft, cs.paddingTop].join(); if (nova === q) return; q = nova;
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false; POR(miolo, `transform:translate(${V?.offsetLeft ?? 0}px,${topo}px);width:${W * u}px;height:${H * u}px`); POR(cv, `width:${W * u}px;height:${H * u}px`); P.ret(g, 0, 0, W, H, 1);
    const e = m('paddingLeft') + 6, d = W - m('paddingRight') - 6, poe = (b, X, Y, w, h) => POR(b, `left:${X * u}px;top:${Y * u}px;width:${w * u}px;height:${h * u}px`), tecla = (b, rot, X, Y, w, h, cor) => { P.bloco(g, X, Y, w, h, cor); P.centro(g, rot, X + w / 2, Y + Math.round((h - 8) / 2) + 1, 1); poe(b, X, Y, w, h); }, caixa = (X, Y, w, h) => { P.ret(g, X - 1, Y - 1, w + 2, h + 2, 0); poe(campo, X, Y, w, h); };
    vai.setAttribute('aria-label', window.__idioma.rotulo(x.enviar));
    if (innerHeight / u < 230 || H < 112) {   // faixa: uma linha de texto, e o campo entre os dois botões
      const wv = 38, wr = P.medir(x.curto) + 14, linha = H >= 33, livre = d - e, s = x.aviso || x.pede, txt = P.medir(s) <= livre ? s : P.quebrar(s, livre)[0], y0 = (linha ? 11 : 0) + Math.max(linha ? 0 : 2, Math.min(encolheu ? 10 : 0, Math.floor((H - 33) / 2))), y = y0 + (linha ? 1 : 0);
      if (linha) P.texto(g, txt, e, y - 9, x.aviso ? 10 : 7); tecla(volta, 'VOLTAR', e, y, wv, 20, 6); caixa(e + wv + 5, y, livre - wv - wr - 10, 20); tecla(vai, x.curto, d - wr, y, wr, 20, 11);
    } else {   // cartão: em pé sobra altura, e o carteiro espera em cima dele
      const w = Math.min(d - e, 250), X = Math.round((e + d - w) / 2), li = w - 18, a = P.quebrar(x.pede, li), b = P.quebrar(x.aviso || x.dica, li), h = 19 + a.length * 8 + 3 + 20 + 6 + b.length * 8 + 4 + 18 + 9, sapo = H - m('paddingTop') > h + 46, y = m('paddingTop') + (sapo ? Math.min(60, Math.round((H - h) / 2) + 8) : Math.max(6, Math.round((H - h) / 2))), i = X + 9; let ly = y + 19;
      if (sapo) P.quadro(g, 'lado0', X + 34, y + 1); P.cartao(g, X, y, w, h, x.titulo); a.forEach((l) => { P.texto(g, l, i, ly, 7); ly += 8; }); ly += 3; caixa(i, ly, li, 20); ly += 26; b.forEach((l) => { P.texto(g, l, i, ly, x.aviso ? 10 : 6); ly += 8; });
      const wb = Math.floor((li - 5) / 3); tecla(volta, 'VOLTAR', i, y + h - 27, wb, 18, 6); tecla(vai, x.enviar, i + wb + 5, y + h - 27, li - wb - 5, 18, 11);
    }
  }
  /** o teclado subiu e desceu: quem escreve acabou */
  function mediu() { if (!T.aberto) return; const w = V?.width ?? innerWidth, h = V?.height ?? innerHeight; if (Math.abs(w - larg) > 1) { larg = w; maior = h; encolheu = false; } maior = Math.max(maior, h); if (h < maior * 0.8) encolheu = true; else if (encolheu && h > maior * 0.92) return T.fechar(); desenhar(); }
  const saiu = () => setTimeout(() => { if (T.aberto && document.activeElement !== campo) T.fechar(); }, 150);
  const ouve = (n) => { V?.[n]('resize', mediu); V?.[n]('scroll', mediu); window[n]('resize', mediu); campo[n]('blur', saiu); };
  T.desenhar = desenhar;
  /** tem de ser chamado dentro do toque: só assim o aparelho sobe o teclado */
  T.abrir = () => { if (T.aberto) return; T.aberto = D.escrevendo = true; larg = V?.width ?? innerWidth; maior = V?.height ?? innerHeight; encolheu = false; q = ''; raiz.setAttribute('aria-label', window.__idioma.rotulo(textos().titulo)); raiz.hidden = false; desenhar(); ouve('addEventListener'); campo.focus({ preventScroll: true }); };
  T.fechar = () => { if (!T.aberto) return; T.aberto = false; ouve('removeEventListener'); campo.blur(); raiz.hidden = true; window.scrollTo(0, 0); aoFechar?.(); setTimeout(() => { if (T.aberto) return; D.escrevendo = false; window.dispatchEvent(new Event('resize')); }, 400); };   // a tela do jogo só se mede de novo com o teclado já recolhido
  T.sumir = () => { T.fechar(); raiz.remove(); };
  return T;
}
