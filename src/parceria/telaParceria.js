// JOGAR COM AMIGO: o cartão do menu. Os momentos: escolher (criar ou entrar), a sala com o código, digitar o código e a partida em andamento.
// O código se digita num teclado de 24 letras desenhado aqui mesmo: nada de teclado do celular, e ninguém escreve texto livre para ninguém.
import { meuNome, trocarNome } from './parceria.js';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const DIZ = {
  ligar: 'OS DOIS APARELHOS NÃO SE ACHARAM. TENTEM NO MESMO WI-FI, OU TROQUEM DADOS MÓVEIS POR WI-FI.', ausente: 'O ANFITRIÃO NÃO RESPONDEU. PEÇA PARA ELE ABRIR O JOGO COM O CÓDIGO NA TELA.', sala: 'NÃO ACHEI ESTA PARTIDA. CONFIRA O CÓDIGO COM O SEU AMIGO.', codigo: 'NÃO ACHEI ESTA PARTIDA. CONFIRA O CÓDIGO COM O SEU AMIGO.', cheia: 'ESTA PARTIDA JÁ TEM DOIS SAPOS.',
  calma_longa: 'MUITOS CÓDIGOS ERRADOS. ESPERE MEIA HORA E TENTE DE NOVO.', calma: 'MUITAS TENTATIVAS. ESPERE UM POUCO E TENTE DE NOVO.', fora: 'O ENCONTRO ESTÁ FORA DO AR. O SEU JOGO CONTINUA NORMAL.', rede: 'SEM INTERNET. CONFIRA A CONEXÃO E TENTE DE NOVO.', espera: 'A SALA DORMIU DE TANTO ESPERAR. TOQUE EM CHAMAR DE NOVO.', versao: 'OS DOIS PRECISAM DA MESMA VERSÃO DO JOGO. FECHEM E ABRAM DE NOVO.', memoria: 'ESTE NAVEGADOR NÃO DEIXOU GUARDAR A PARTIDA.',
};

/** K: { parceria, tela, som, pode, treino, jogar(), aoFechar() } */
export function abrirTelaParceria(K) {
  const { parceria: A, tela, som } = K, P = window.__papel, X = { aberta: true, modo: A.codigo ? 'sala' : 'inicio' }, host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), botoes = new Map(); let W = 0, H = 0, aviso = '', ocupado = false, letras = '', copiou = 0; const t0 = performance.now();
  const por = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } };
  host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', window.__idioma.rotulo('Jogar com amigo')); por(host, 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:50;overflow:hidden;background:#1d2b53;touch-action:manipulation'); por(cv, 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated'); host.append(cv); window.__deitado.caixa.append(host);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu', 'selectstart', 'dblclick']) host.addEventListener(n, (e) => e.stopPropagation());
  const tecla = (e) => { if (e.key === 'Escape') voltar(); else if (X.modo === 'digitar' && !ocupado && e.key === 'Backspace') apaga(); else if (X.modo === 'digitar' && !ocupado && e.key === 'Enter') entrar(); else if (X.modo === 'digitar' && !ocupado && !e.ctrlKey && !e.metaKey && e.key.length === 1) letra(e.key.toUpperCase()); else if (host.contains(e.target)) { e.stopPropagation(); return; } e.stopPropagation(); }; window.addEventListener('keydown', tecla, true);
  const cola = (e) => { if (X.modo !== 'digitar') return; for (const c of (e.clipboardData?.getData('text') ?? '').toUpperCase().slice(0, 40)) letra(c); }; window.addEventListener('paste', cola);
  X.fechar = () => { if (!X.aberta) return; X.aberta = false; A.aoMudar = null; window.removeEventListener('keydown', tecla, true); window.removeEventListener('paste', cola); host.remove(); K.aoFechar(); };
  const voltar = () => { som.toque(); if (X.modo === 'digitar') { if (A.estado() !== 'fora') A.sair(); ocupado = false; aviso = ''; X.modo = 'inicio'; } else X.fechar(); };
  const letra = (c) => { if (letras.length < 6 && LETRAS.includes(c)) { letras += c; aviso = ''; som.toque(); } }, apaga = () => { letras = letras.slice(0, -1); aviso = ''; som.toque(); };
  const entrar = () => { if (letras.length !== 6) { aviso = 'O CÓDIGO TEM 6 LETRAS.'; return; } som.toque(); ocupado = true; aviso = 'BATENDO NA PORTA DO SEU AMIGO...'; A.entrarEm(letras); };
  const criar = async () => { if (ocupado) return; som.toque(); if (K.treino) { aviso = 'TERMINE O TREINO PRIMEIRO: É RAPIDINHO. ENTRAR NA PARTIDA DE UM AMIGO JÁ PODE.'; return; } ocupado = true; aviso = 'ABRINDO A PARTIDA...'; try { await A.criar(); X.modo = 'sala'; aviso = ''; } catch (e) { aviso = DIZ[e.message] ?? DIZ.rede; } ocupado = false; };
  const mandar = async () => {
    const url = `${location.origin}/#jogar`, en = window.__idioma.lang === 'en', texto = en ? `Play CroacXpress with me! Open ${url}, choose PLAY WITH A FRIEND and type the code ${A.codigo}` : `Vem jogar CroacXpress comigo! Abra ${url}, toque em JOGAR COM AMIGO e digite o código ${A.codigo}`; som.toque();
    try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text: texto }); else { await navigator.clipboard.writeText(texto); copiou = performance.now(); } } catch (e) { if (e?.name !== 'AbortError') aviso = 'NÃO CONSEGUI COPIAR. DITE AS 6 LETRAS PARA O SEU AMIGO.'; }
  };
  A.aoMudar = () => {
    if (X.modo === 'digitar') { if (A.entrando) aviso = 'ACHEI! ENTRANDO NO MUNDO DO SEU AMIGO...'; else if (A.erro) { aviso = DIZ[A.erro] ?? DIZ.ligar; if (A.desistiu || A.estado() === 'fora') ocupado = false; } else if (A.estado() === 'entrando') aviso = 'ACHEI! ENTRANDO NO MUNDO DO SEU AMIGO...'; }
  };

  function botao(id, rot, x, y, w, h, cor, f, diz = rot) {
    P.bloco(g, x, y, w, h, cor); P.centro(g, rot, x + w / 2, y + Math.round((h - 8) / 2) + 1, 1);
    let b = botoes.get(id); if (!b) { b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', () => b.f()); por(b, 'position:absolute;margin:0;padding:0;border:0;background:transparent;opacity:0;cursor:pointer'); botoes.set(id, b); host.append(b); }
    b.f = f; b.usado = true; const q = `${x},${y},${w},${h},${W},${H}`; if (b.q !== q) { b.q = q; por(b, `left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`); } if (b.rot !== diz) { b.rot = diz; b.setAttribute('aria-label', window.__idioma.rotulo(diz)); }
  }
  const grandes = new Map(), grande = (c) => { let q = grandes.get(c); if (!q) { q = document.createElement('canvas'); q.width = P.medir(c); q.height = 8; P.texto(q.getContext('2d'), c, 0, 1, 1); grandes.set(c, q); } return q; };
  /** as 6 casas do código, com letra em dobro: dá para ler do outro lado da sala */
  const casas = (s, cx, y, cor) => { for (let k = 0; k < 6; k++) { const x = Math.round(cx - 6 * 11 + 1 + k * 22), c = s[k] ?? ''; P.ret(g, x - 1, y - 1, 22, 22, 0); P.ret(g, x, y, 20, 20, 7); P.ret(g, x, y + 18, 20, 2, 6); if (c) { const q = grande(c); g.drawImage(q, x + Math.round((20 - q.width * 2) / 2), y + 2, q.width * 2, 16); } else if (k === s.length && Math.floor((performance.now() - t0) / 400) % 2) P.ret(g, x + 6, y + 13, 8, 2, cor); } };
  function pintar() {
    const M = tela.margem ?? { e: 0, d: 0, b: 0 }, cx = M.e + (W - M.e - M.d) / 2, w = Math.min(W - M.e - M.d - 16, 268), x = Math.round(cx - w / 2), i = x + 9, li = w - 18, nl = (t) => (t ? P.quebrar(t, li).length : 0), linhas = (t, y, cor, meio) => { for (const l of P.quebrar(t, li)) { if (meio) P.centro(g, l, cx, y, cor); else P.texto(g, l, i, y, cor); y += 8; } return y; };
    const cartao = (h, titulo) => { const y = Math.max(8, Math.round((H - M.b - h) / 2) + 4); P.cartao(g, x, y, w, h, titulo); return y; }, meia = Math.floor((li - 5) / 2);
    if (!K.pode) { const t = 'ESTE NAVEGADOR NÃO CONSEGUE LIGAR DOIS APARELHOS. TENTE NO CHROME, NO SAFARI OU NO EDGE ATUALIZADO.', y = cartao(19 + nl(t) * 8 + 28, 'JOGAR COM AMIGO'); linhas(t, y + 19, 7); botao('voltar', 'VOLTAR', i, y + 19 + nl(t) * 8 + 4, li, 17, 9, X.fechar); return; }
    if (X.modo === 'inicio') {
      const t = 'DOIS SAPOS NO MESMO BREJO. QUEM CRIA A PARTIDA É O DONO DO MUNDO; O AMIGO ENTRA COMO CARTEIRO AJUDANTE E LEVA AS MOEDAS PARA O JOGO DELE.', h = 19 + nl(t) * 8 + 5 + 21 + 23 + 23 + nl(aviso) * 8 + (aviso ? 3 : 0) + 21, y = cartao(h, 'JOGAR COM AMIGO'); let ly = linhas(t, y + 19, 7) + 5;
      P.texto(g, 'MEU NOME:', i, ly + 6, 13); const nx = i + 52, nw = li - 52; P.ret(g, nx, ly, nw, 17, 0); P.centro(g, meuNome(), nx + nw / 2, ly + 6, 10); botao('antes', '<', nx, ly, 20, 17, 6, () => { som.toque(); trocarNome(-1); }, 'NOME ANTERIOR'); botao('depois', '>', nx + nw - 20, ly, 20, 17, 6, () => { som.toque(); trocarNome(1); }, 'PRÓXIMO NOME'); ly += 23;
      botao('criar', 'CRIAR PARTIDA', i, ly, li, 19, ocupado ? 13 : 11, criar); ly += 23; botao('tenho', 'TENHO UM CÓDIGO', i, ly, li, 19, ocupado ? 13 : 12, () => { if (ocupado) return; som.toque(); aviso = ''; X.modo = 'digitar'; }); ly += 23; if (aviso) ly = linhas(aviso, ly, 10) + 3; botao('voltar', 'VOLTAR', i, ly, li, 16, 9, voltar); return;
    }
    if (X.modo === 'digitar') {
      const av = aviso || 'AS 6 LETRAS QUE O SEU AMIGO MANDOU.', hb = Math.min(19, Math.floor((H - M.b - 16 - 15 - 27 - 18 - 24) / 3) - 2), h = 15 + 27 + Math.max(2, nl(av)) * 8 + 2 + 3 * (hb + 2) + 22, y = cartao(h, 'CÓDIGO DA PARTIDA'); let ly = y + 15; casas(letras, cx, ly + 1, 1); ly += 27; linhas(av, ly, aviso ? 10 : 6, true); ly += Math.max(2, nl(av)) * 8 + 2; const wl = Math.floor((li - 14) / 8);
      for (let k = 0; k < 24; k++) { const c = LETRAS[k]; botao('l' + c, c, i + (k % 8) * (wl + 2), ly + Math.floor(k / 8) * (hb + 2), wl, hb, ocupado ? 13 : 6, () => { if (!ocupado) letra(c); }, `LETRA ${c}`); } ly += 3 * (hb + 2) + 2; const a = Math.floor((li - 10) * 0.28);
      botao('voltar', ocupado ? 'PARAR' : 'VOLTAR', i, ly, a, 17, 9, () => { if (A.entrando) return; if (ocupado) { A.sair(); ocupado = false; aviso = ''; som.toque(); } else voltar(); }); botao('apaga', 'APAGAR', i + a + 5, ly, a, 17, 14, () => { if (!ocupado) apaga(); }); botao('entrar', 'ENTRAR', i + 2 * a + 10, ly, li - 2 * a - 10, 17, ocupado || letras.length < 6 ? 13 : 11, () => { if (!ocupado) entrar(); }); return;
    }
    const e = A.estado(), junto = e === 'jogando', erro = A.erro ? DIZ[A.erro] ?? '' : '', s = junto ? `${A.nomeDele()} ESTÁ NA PARTIDA${A.onde() ? `, ${A.onde()}` : ''}.` : A.dormindo() ? DIZ.espera : erro && (A.visita || A.erro !== 'ausente') ? erro : A.visita ? 'PROCURANDO O ANFITRIÃO...' : 'ESPERANDO O AMIGO... ELE TOCA EM JOGAR COM AMIGO E DIGITA ESTE CÓDIGO. VOCÊ PODE JOGAR ENQUANTO ESPERA.';
    const ms = Math.round(A.atraso()), lig = junto ? (ms < 150 ? 'LIGAÇÃO BOA' : ms < 400 ? 'LIGAÇÃO MÉDIA' : 'LIGAÇÃO FRACA') : '', topo = aviso || s, h = 15 + 27 + nl(topo) * 8 + (lig ? 9 : 0) + 4 + 23 + 22, y = cartao(h, 'JOGAR COM AMIGO'); let ly = y + 15; casas(A.codigo ?? '', cx, ly + 1, 11); ly += 27; ly = linhas(topo, ly, aviso || (erro && !junto) ? 10 : 7, true); if (lig) { P.centro(g, lig, cx, ly + 1, ms < 150 ? 11 : ms < 400 ? 10 : 9); ly += 9; } ly += 4;
    botao('jogar', A.visita || junto ? 'JOGAR' : 'JOGAR ENQUANTO ESPERO', i, ly, li, 19, 11, () => { som.toque(); X.fechar(); K.jogar(); }); ly += 23; const b3 = Math.floor((li - 10) / 3), chama = !junto && (A.dormindo() || e === 'parada');
    botao('sair', A.visita ? 'SAIR' : 'ENCERRAR', i, ly, b3, 16, 14, () => { som.toque(); if (A.visita) { A.sair(); X.fechar(); } else { A.sair(); aviso = ''; X.modo = 'inicio'; } }); botao('voltar', 'VOLTAR', i + b3 + 5, ly, b3, 16, 9, voltar);
    if (chama) botao('mandar', 'CHAMAR DE NOVO', i + 2 * b3 + 10, ly, li - 2 * b3 - 10, 16, 10, () => { som.toque(); aviso = ''; A.tentar(); }); else botao('mandar', performance.now() - copiou < 2500 && copiou ? 'COPIADO!' : 'MANDAR', i + 2 * b3 + 10, ly, li - 2 * b3 - 10, 16, 12, mandar, 'MANDAR O CÓDIGO');
  }
  function laco() {
    if (!X.aberta) return; requestAnimationFrame(laco); if (W !== tela.larg || H !== tela.alt) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    P.ret(g, 0, 0, W, H, 1); P.pontilhado(g, 0, Math.round(H * 0.72), W, H, 2, 0); for (const b of botoes.values()) b.usado = false; pintar(); for (const [id, b] of botoes) if (!b.usado) { b.remove(); botoes.delete(id); }
  }
  laco(); return X;
}
