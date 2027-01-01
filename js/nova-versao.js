// O aviso de versão nova, no alto da tela, com a letra e o botão do jogo. Um toque atualiza; sem toque, some sozinho e volta quando a pessoa volta ao jogo.
const FRASE = 'NOVA VERSÃO DISPONÍVEL,', FRASE2 = 'TOQUE PARA ATUALIZAR', TEMPO = 25000;
let botao = null, some = 0;
export function avisarVersao(trocar) {
  const P = window.__papel, caixa = window.__deitado.caixa; clearTimeout(some); some = setTimeout(() => { botao?.remove(); botao = null; }, TEMPO); if (botao) return;
  const tr = window.__idioma.tr; botao = document.createElement('button'); botao.type = 'button'; botao.id = 'nova-versao'; botao.setAttribute('aria-label', `${tr(FRASE)} ${tr(FRASE2)}`);
  const cv = document.createElement('canvas'), pinta = (a) => { const w = cv.width = Math.max(P.medir(a), P.medir(FRASE2)) + 14, h = cv.height = 23, g = cv.getContext('2d'); P.bloco(g, 0, 0, w, h - 1, 10); P.centro(g, a, w / 2, 4, 1); if (a === FRASE) P.centro(g, FRASE2, w / 2, 11, 2); cv.style.width = `${w * 2}px`; };
  pinta(FRASE); botao.append(cv);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown']) botao.addEventListener(n, (e) => e.stopPropagation());   // o toque daqui não vira pulo
  botao.addEventListener('click', (e) => { e.stopPropagation(); clearTimeout(some); botao.disabled = true; pinta('ATUALIZANDO...'); trocar(); });
  caixa.append(botao);
}
