// Interface em pixel: fonte própria 3×5 (com acentos), contadores, bússola da próxima carta, botões, falas e menu de
// chapéus. Desenhada num canvas 2D na mesma resolução lógica da cena; só cores do PICO-8.
import { desenharBussola, larguraBussola, semBussola, ALTO } from './bussola.js';
import { ICONES9, icone9, iconeNhac } from './icones.js';
import { css } from './material.js';
import { desenharAquario, figuraPeixe, W as W_PEIXE, H as H_PEIXE } from './peixes-arte.js';
import { criarCartoes } from './cartoes.js';
import { VERMELHO } from './pesca.js';   // onde a barra da linha fica vermelha: soltando aí, ela não arrebenta

/** a letra 3×5 (papel.js): linhas de cima para baixo, 3 bits cada */
export const G = window.__papel.G;
const ACENTO = { 'Á': ['A', 'agudo'], 'À': ['A', 'crase'], 'Â': ['A', 'circ'], 'Ã': ['A', 'til'], 'É': ['E', 'agudo'], 'Ê': ['E', 'circ'],
  'Í': ['I', 'agudo'], 'Ó': ['O', 'agudo'], 'Ô': ['O', 'circ'], 'Õ': ['O', 'til'], 'Ú': ['U', 'agudo'], 'Ç': ['C', 'cedilha'] };

/** acima desta linha (pixels da interface) ficam a missão, a vida e o cartão do destino: a cartinha do alvo não sobe até lá */
export const SETA_TOPO = 48;

export function criarUi(tela) {
  const g = tela.ui, ui = {}, papel = window.__papel, { tr } = window.__idioma;
  const px = (x, y, c, w = 1) => { g.fillStyle = css(c); g.fillRect(x | 0, y | 0, w, 1); };
  // desenho pequeno vira riscos deitados, calculados uma vez só: [x, y, comprimento]. É o mesmo pixel com um quinto das chamadas
  const RISCOS = new Map(), riscos = (chave, tem, x0, x1, y0, y1) => { let L = RISCOS.get(chave); if (!L) { L = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (tem(x, y)) { let n = 1; while (x + n <= x1 && tem(x + n, y)) n++; L.push(x, y, n); x += n; } RISCOS.set(chave, L); } return L; };
  const riscosDe = (gl) => riscos(gl, (x, y) => gl[y * 3 + x] === '1', 0, 2, 0, 4);
  function letra(ch, x, y, c) {
    let base = ch, ac = null; if (ACENTO[ch]) [base, ac] = ACENTO[ch];
    const gl = G[base] ?? G['?'];
    g.fillStyle = css(c);
    const L = riscosDe(gl); for (let i = 0; i < L.length; i += 3) g.fillRect(x + L[i], y + L[i + 1], L[i + 2], 1);
    if (ac === 'agudo') g.fillRect(x + 2, y - 2, 1, 1);
    if (ac === 'crase') g.fillRect(x, y - 2, 1, 1);
    if (ac === 'circ') { g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x + 2, y - 1, 1, 1); }
    if (ac === 'til') { g.fillRect(x, y - 1, 1, 1); g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x + 2, y - 1, 1, 1); }
    if (ac === 'cedilha') { g.fillRect(x + 1, y + 5, 1, 1); g.fillRect(x, y + 6, 1, 1); }
  }
  const largura = (s) => tr(s).length * 4 - 1;
  function texto(s, x, y, c = 7, sombra = 0) {
    s = tr(s).toUpperCase();
    if (sombra !== null) for (let i = 0; i < s.length; i++) letra(s[i], x + i * 4 + 1, y + 1, sombra);
    for (let i = 0; i < s.length; i++) letra(s[i], x + i * 4, y, c);
  }
  function quebrar(s, max) {
    const pal = tr(s).toUpperCase().split(' '), linhas = []; let l = '';
    for (const p of pal) { if ((l + ' ' + p).trim().length * 4 > max) { linhas.push(l.trim()); l = p; } else l += ' ' + p; }
    if (l.trim()) linhas.push(l.trim()); linhas.forEach(window.__idioma.pronto); return linhas;
  }
  // ícones 7×7
  const ICONES = {
    fala: ['0111110', '1111111', '1010101', '1111111', '0111110', '0011000', '0010000'],
    festa: ['0111100', '1101110', '1011110', '1111110', '0111100', '0011000', '0010000'],
    carta: ['1111111', '1100011', '1010101', '1001001', '1000001', '1111111', '0000000'],
    gota: ['0001000', '0011100', '0011100', '0111110', '0111010', '0111110', '0011100'],
    nota: ['0001111', '0001001', '0001001', '0001001', '0111011', '1111111', '0110110'],
    pulo: ['0001000', '0011100', '0111110', '0001000', '0001000', '0011100', '0000000'],
    lingua: ['0000000', '0111110', '1000001', '0011100', '0001000', '0001000', '0000110'],
    mosca: ['1001001', '0101010', '0011100', '0111110', '0011100', '0000000', '0000000'],
    chama: ['0001000', '0011000', '0011010', '0111110', '1110111', '1100011', '0111110'], planeta: ['0011100', '0111110', '0111011', '1111110', '1101110', '0111110', '0011100'], cereja: ['0001110', '0011100', '0101000', '1100110', '1101111', '1101111', '0000110'],
    coroa: ['1010101', '1111111', '1111111', '0111110', '0111110', '0000000', '0000000'],
    moeda: ['0011100', '0111110', '1101011', '1101011', '1101011', '0111110', '0011100'],
    pausa: ['0110110', '0110110', '0110110', '0110110', '0110110', '0110110', '0000000'],
    casa: ['0001000', '0011100', '0111110', '1111111', '0110110', '0110110', '0111110'],
    panela: ['0000000', '0101010', '0000000', '1111111', '0111110', '0111110', '0011100'],
    mao: ['0010100', '0110110', '0111110', '0111110', '0111110', '0011100', '0011100'],
    lua: ['0011100', '0110000', '1100000', '1100000', '1100000', '0110010', '0011100'],
    seta: ['0011100', '0100010', '1000001', '1000111', '1000000', '0100010', '0011100'],
    estrela: ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '0100010'],
    coracao: ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000', '0000000'],
  };
  function icone(n, x, y, c, c2 = null) {
    const m = ICONES[n];
    const L = riscos(m, (i, j) => m[j][i] === '1', 0, 6, 0, 6); g.fillStyle = css(c); x |= 0; y |= 0; for (let k = 0; k < L.length; k += 3) g.fillRect(x + L[k], y + L[k + 1], L[k + 2], 1);
  }
  /** ícone de botão e de menu: 9×9 (icones.js), no lugar do pequeno de 7×7 */
  const simbolo = (n, x, y, c, c2) => (ICONES9[n] ? icone9(px, n, x - 1, y - 1, c, c2) : icone(n, x, y, c));
  function triangulo(x1, y1, x2, y2, x3, y3, c) {
    const lado = (ax, ay, bx, by, px_, py_) => (bx - ax) * (py_ - ay) - (by - ay) * (px_ - ax);
    for (let y = Math.floor(Math.min(y1, y2, y3)); y <= Math.ceil(Math.max(y1, y2, y3)); y++)
      for (let x = Math.floor(Math.min(x1, x2, x3)); x <= Math.ceil(Math.max(x1, x2, x3)); x++) {
        const a = lado(x1, y1, x2, y2, x + 0.5, y + 0.5), b = lado(x2, y2, x3, y3, x + 0.5, y + 0.5), d = lado(x3, y3, x1, y1, x + 0.5, y + 0.5);
        if ((a >= 0 && b >= 0 && d >= 0) || (a <= 0 && b <= 0 && d <= 0)) px(x, y, c);
      }
  }
  function circulo(cx, cy, r, c, cheio = false) {
    const L = riscos(r * 4 + (cheio ? 1 : 0), (x, y) => { const d = Math.hypot(x, y); return cheio ? d <= r : Math.abs(d - r) < 0.6; }, -Math.ceil(r), Math.ceil(r), -Math.ceil(r), Math.ceil(r));
    g.fillStyle = css(c); cx |= 0; cy |= 0; for (let i = 0; i < L.length; i += 3) g.fillRect(cx + L[i], cy + L[i + 1], L[i + 2], 1);
  }
  function caixa(x, y, w, h, fundo = 1, borda = 7) {
    if (fundo === 1) { papel.painel(g, x, y, w, h, 1, [5, 7, 9].includes(borda) ? undefined : borda); return; }   // quadro do jogo: sempre o do treino (contorno preto, fio lilás)
    g.fillStyle = css(fundo); g.fillRect(x, y, w, h);
    g.fillStyle = css(borda); g.fillRect(x + 1, y, w - 2, 1); g.fillRect(x + 1, y + h - 1, w - 2, 1); g.fillRect(x, y + 1, 1, h - 2); g.fillRect(x + w - 1, y + 1, 1, h - 2);
  }
  // botões: posição pela resolução atual
  const botoes = () => {
    const M = tela.margem ?? { e: 0, d: 0, c: 0, b: 0 }, W = tela.larg - M.d, H = tela.alt - M.b, e = (ui.escalaBotoes ?? 1) * 1.1, r = Math.round(13 * e), alto = (k) => ({ x: W - 15 - 24 * k, y: 15 + M.c, r: 10 });
    return {
      pulo: { x: W - Math.round(22 * e), y: H - Math.round(24 * e), r }, canto: { x: W - Math.round(50 * e), y: H - Math.round(16 * e), r: Math.round(11 * e) }, lingua: { x: W - Math.round(26 * e), y: H - Math.round(54 * e), r: Math.round(11 * e) }, ...(ui.comCarta ? { carta: { x: W - Math.round(54 * e), y: H - Math.round(46 * e), r: Math.round(11 * e) } } : {}), chapeu: alto(0), som: alto(1), ...(ui.comBolsa ? { bolsa: alto(2) } : {}), ...(ui.comDecorar ? { decorar: alto(ui.comBolsa ? 3 : 2) } : {}), ...(ui.comAmigo ? { amigo: alto(2 + !!ui.comBolsa + !!ui.comDecorar) } : {}),
    };
  };
  // no computador (ui.toque = false) os botões de toque não aparecem nem contam clique: quem manda é o teclado
  const DE_TOQUE = ['pulo', 'canto', 'lingua', 'carta'], some = (k) => ui.toque === false && DE_TOQUE.includes(k);
  function noBotao(p) {
    for (const [k, b] of Object.entries(botoes())) if (!some(k) && Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 3) return k;
    return null;
  }
  let ultimaFala = null;
  /** jogando com um amigo: o nome em cima do sapo dele; fora da tela, uma seta azul na beirada com o nome e a distância; em outro mapa, só onde ele está */
  function nomeDoAmigo(a, W, H, MG, t) {
    const etiqueta = (s, x, y, ry) => { const w = largura(s) + 8, v = C.vaga(Math.round(x), Math.round(y), w, 11, ry) ?? { x: Math.max(2, Math.min(W - w - 2, Math.round(x))), y: Math.round(y) }; C.ocupa('amigo', v.x, v.y, w, 11); caixa(v.x, v.y, w, 11, 1, 12); texto(s, v.x + 4, v.y + 3, 7, null); return { ...v, w }; };
    if (a.sx === undefined) { const s = a.onde ? `${a.nome} ${a.onde}` : `${a.nome} PAROU UM POUCO`; etiqueta(s, 5, H - 30 - (MG.b ?? 0)); return; }
    const fora = a.sx < 10 || a.sx > W - 10 || a.sy < 14 || a.sy > H - 12;
    if (!fora) { const w = largura(a.nome) + 8, x = Math.round(a.sx - w / 2), y = Math.round(a.sy - 11); C.ocupa('amigo', x, y, w, 13); caixa(x, y, w, 11, 1, 12); texto(a.nome, x + 4, y + 3, 7, null); for (let k = 0; k < 3; k++) for (let i = -2 + k; i <= 2 - k; i++) px(Math.round(a.sx) + i, y + 11 + k, 12); return; }
    const mx = 12, my = 44, cx = W / 2, cy = H / 2, dx0 = a.sx - cx, dy0 = a.sy - cy, d = Math.hypot(dx0, dy0) || 1, dx = dx0 / d, dy = dy0 / d, k = Math.min(dx ? ((dx > 0 ? W - mx : mx) - cx) / dx : 1e9, dy ? ((dy > 0 ? H - 40 : my) - cy) / dy : 1e9), ex = cx + dx * k, ey = cy + dy * k, nx = -dy, ny = dx, v = Math.sin(t * 5) * 1.5, s = `${a.nome} ${a.dist}M`, w = largura(s) + 8;
    for (const [q, c] of [[0, 1], [2, 12]]) triangulo(ex + dx * (8 - q + v), ey + dy * (8 - q + v), ex - dx * (4 - q * 0.6) + nx * (8 - q * 1.5), ey - dy * (4 - q * 0.6) + ny * (8 - q * 1.5), ex - dx * (4 - q * 0.6) - nx * (8 - q * 1.5), ey - dy * (4 - q * 0.6) - ny * (8 - q * 1.5), c);
    C.ocupa('amigo', Math.round(ex) - 9, Math.round(ey) - 9, 19, 19); etiqueta(s, ex - dx * 12 - (dx > 0.3 ? w : dx < -0.3 ? 0 : w / 2), ey - dy * 14 - 5);
  }
  // ── transições: uma só para o jogo inteiro. O azul-noite fecha num círculo com uma FAIXA pontilhada larga na beirada (Bayer 4×4 em blocos de
  // 4 pixels, o mesmo desenho do cartão de capítulo), nunca com risco seco; fechado, é o mesmo azul da tela de montar o mapa ──
  const FAIXA = 72, TONS = 9;
  const iris = (cx, cy, r) => {   // r: de -FAIXA (tudo fechado) ao tamanho da tela (tudo aberto)
    const W = tela.larg, H = tela.alt, X = [];
    for (let y = 0; y < H; y += 4) {
      const dy = y + 2 - cy; for (let k = 0; k <= TONS; k++) { const q = r + FAIXA * k / TONS; X[k] = q > Math.abs(dy) ? Math.round(Math.sqrt(q * q - dy * dy) / 4) * 4 : 0; }   // meia largura livre de cada tom
      const c = Math.round(cx / 4) * 4;
      for (let k = 0; k <= TONS; k++) {   // tom k: do quase nada, por dentro, ao fechado, por fora
        const de = X[k], ate = k < TONS ? X[k + 1] : W + 4 + Math.abs(c); if (ate <= de) continue; g.fillStyle = C.ponto(Math.round(16 * (k + 1) / (TONS + 1)));
        if (!de) g.fillRect(c - ate, y, ate * 2, 4); else { g.fillRect(c - ate, y, ate - de, 4); g.fillRect(c + de, y, ate - de, 4); }
      }
    }
  };
  /** mapa grande sendo montado: noite estrelada, o nome do que está acontecendo e a barra */
  function espera(f, rot, t, idade = 9) {   // idade: há quanto tempo a tela fechou; as estrelas e a barra vêm em pontilhado sobre o mesmo azul
    const W = tela.larg, H = tela.alt, w = Math.min(140, W - 40), x = Math.round((W - w) / 2), y = Math.round(H / 2);
    g.clearRect(0, 0, W, H); g.fillStyle = css(1); g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) if (Math.sin(t * 2 + i) > -0.2) px((i * 97) % W, (i * 61) % H, i % 3 ? 6 : 7);
    texto(rot, Math.round((W - largura(rot)) / 2), y - 16, 7); g.fillStyle = css(0); g.fillRect(x - 2, y - 2, w + 4, 10); g.fillStyle = css(5); g.fillRect(x, y, w, 6); g.fillStyle = css(11); g.fillRect(x, y, Math.round(w * Math.min(1, f)), 6); C.xadrez(W, H, Math.round(16 * (1 - Math.min(1, idade / 0.35))));
  }
  // ── treino: faixa da lição, painel com o gesto desenhado e o botão certo piscando com uma mãozinha ──
  const MAO = ['0011000', '0011000', '0011000', '0011110', '0111111', '1111111', '1111111', '0111110', '0011110'];
  function mao(x, y) {
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) if (MAO[j][i] === '1') for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(x + i + a, y + j + b, 1);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) if (MAO[j][i] === '1') px(x + i, y + j, j < 3 ? 7 : 15);
  }
  function desenharLicao(est) {
    const L = est.licao;
    C.licao(est, (est.missao ? 38 : 26) + (tela.margem?.c ?? 0));
    if (!L) return;
    // o botão da lição pisca e a mãozinha aponta
    if (L.botao && !est.perigo && !some(L.botao)) { const b = botoes()[L.botao]; if (b) { circulo(b.x, b.y, b.r + 3 + Math.round(Math.abs(Math.sin(est.t * 4)) * 2), 10); mao(b.x - b.r - 9, b.y - b.r - 10 + Math.round(Math.sin(est.t * 6) * 2)); } }
  }
  function texto2(str, x, y, c, sombra = 1) {
    str = tr(str).toUpperCase();
    for (const [dx, dy, cor] of sombra === null ? [[0, 0, c]] : [[1, 1, sombra], [0, 0, c]]) for (let i = 0; i < str.length; i++) {
      let ch = str[i], ac = null; if (ACENTO[ch]) [ch, ac] = ACENTO[ch];
      const gl = G[ch] ?? G['?']; g.fillStyle = css(cor);
      for (let j = 0; j < 15; j++) if (gl[j] === '1') g.fillRect(x + i * 8 + (j % 3) * 2 + dx, y + ((j / 3) | 0) * 2 + dy, 2, 2);
      if (ac === 'agudo') g.fillRect(x + i * 8 + 4 + dx, y - 4 + dy, 2, 2);
      if (ac === 'til' || ac === 'circ') { g.fillRect(x + i * 8 + dx, y - 3 + dy, 2, 1); g.fillRect(x + i * 8 + 2 + dx, y - 4 + dy, 2, 1); g.fillRect(x + i * 8 + 4 + dx, y - 3 + dy, 2, 1); }
      if (ac === 'cedilha') g.fillRect(x + i * 8 + 2 + dx, y + 10 + dy, 2, 2);
    }
  }
  const largura2 = (str) => tr(str).length * 8 - 2;
  // ── botão de ação do lugar (pílula de papel embaixo, no meio): ENTRAR, CATÁLOGO, COZINHAR, DORMIR, SOLTAR… ──
  let pilulas = [];
  /** onde ficam as pílulas do lugar: só no vão entre o analógico e os botões; se não couber, sobe uma fileira */
  function arranjo(est, W, H) {
    const lista = (est.acoes ?? []).map((a, i) => ({ a, i }));
    if (!lista.length) return lista;
    const B = botoes(), fim = ui.toque === false ? W - 4 - largTeclas(est) : Math.min(...['pulo', 'canto', 'lingua', ...(B.carta ? ['carta'] : [])].map((k) => B[k].x - B[k].r)) - 5, ini = est.anel ? Math.round(est.anel.cx + est.anel.r) + 5 : 4, base = H - 27 - (tela.margem?.b ?? 0);
    const filas = [[]]; let l = 0; for (const q of lista) { q.w = C.largPilula(q.a); q.h = 19; if (l && l + q.w > fim - ini) { filas.push([]); l = 0; } filas[filas.length - 1].push(q); l += q.w + 6; }
    filas.reverse().forEach((f, k) => { const tot = f.reduce((s, q) => s + q.w + 6, -6); let x = Math.round(Math.max(Math.min(W / 2 - tot / 2, fim - tot), Math.min(ini, fim - tot))); for (const q of f) { q.x = x; q.y = base - k * 23; x += q.w + 6; } });
    return lista;
  }
  function desenharAcoes(est, W, H) {
    pilulas = arranjo(est, W, H); const dy = Math.round(Math.sin(est.t * 4));
    for (const q of pilulas) { q.y += dy; C.pilula(q.a, q.x, q.y, q.w, q.h); }
  }
  function noAcao(p) { for (const r of pilulas) if (p.x >= r.x - 3 && p.x <= r.x + r.w + 3 && p.y >= r.y - 4 && p.y <= r.y + r.h + 4) return r; return null; }
  // ── painel (catálogo do correio, horta do Seu Tatu, cozinha, guardados, despensa): prévia 3D girando à esquerda
  // (o 3D é desenhado por baixo, num recorte que a interface deixa vazio), lista paginada à direita, botões embaixo ──
  let xadrezEscuro = null;
  function escurecer(W, H) {
    if (!xadrezEscuro) { const c = document.createElement('canvas'); c.width = c.height = 2; const q = c.getContext('2d'); q.fillStyle = css(1); q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); xadrezEscuro = g.createPattern(c, 'repeat'); }
    g.fillStyle = xadrezEscuro; g.fillRect(0, 0, W, H);
  }
  let painelZonas = [];
  function desenharPainel(est, W, H) {
    const P = est.painel; painelZonas = []; if (!P) return;
    escurecer(W, H); if (P.desenha) { P.desenha(g, W, H, painelZonas, { icone, css }); return; }
    const x0 = 6, y0 = 6, w = W - 12, h = H - 12, T = (s, x, y, c) => papel.texto(g, s, x, y, c);
    papel.cartao(g, x0, y0, w, h, P.titulo, P.moedas !== undefined ? { moedas: [[P.moedas, 10]] } : {});
    // à esquerda, a cena (o 3D é desenhado por baixo, num recorte transparente) e, depois do risco, o que ela é; à direita, a lista
    const ab = P.niveis ? 19 : 0, it = P.itens[P.sel], ps = Math.min(h - (P.niveis ? 58 : 50), Math.round(w * 0.36)), pa = it?.arte ? Math.max(76, Math.round(ps * 0.6)) : ps, px0 = x0 + 5, py0 = y0 + 14, cw = ps + 9;
    papel.coluna(g, x0 + cw, y0 + 14, h - 15); papel.risco(g, x0 + 1, py0 + pa + 1, cw - 1);
    if (it && !it.arte && !it.desenho) g.clearRect(px0, py0, ps, ps);
    P.recorte = { x: px0, y: py0, w: ps, h: ps };
    if (it?.arte) {
      desenharAquario(g, it.arte, it.agua, px0, py0, ps, pa, est.t, it.vulto); const y1 = py0 + pa + 6; let y = y1 + 20;
      T(it.nome, px0 + 1, y1, 10); T(it.detalhe, px0 + 1, y1 + 9, it.vulto ? 13 : 7);
      if (it.cm && y + 22 < y0 + h - 4) {   // régua: o peixe no tamanho dele, perto de uma carta de 20 cm
        const e = (ps - 34) / 300, l = Math.max(4, Math.round(it.cm * e)), a = Math.max(3, Math.round(l * H_PEIXE / W_PEIXE)), yb = y + 14 + Math.round(a * 0.45); g.imageSmoothingEnabled = false; g.fillStyle = css(7); g.fillRect(px0, yb - 9, Math.round(20 * e), 7); g.fillStyle = css(8); g.fillRect(px0 + Math.round(20 * e / 2) - 1, yb - 7, 2, 2);
        g.drawImage(figuraPeixe(it.arte), px0 + 28, Math.round(yb - 3 - a * 0.78), l, a); g.fillStyle = css(13); g.fillRect(px0, yb, ps, 1); for (let c = 0; c <= 290; c += 10) g.fillRect(px0 + 28 + Math.round(c * e), yb, 1, c % 50 ? 2 : 4); texto(`${it.cm} CM`, px0 + 28, yb + 6, 6, null); y = yb + 17;
      }
      if (it.frase) quebrar(`"${tr(it.frase)}"`, ps).slice(0, Math.max(0, Math.floor((y0 + h - 4 - y) / 8))).forEach((l, i) => T(l, px0 + 1, y + i * 8, 6));
    } else if (it) {
      if (it.desenho) { g.save(); g.beginPath(); g.rect(x0 + 1, py0 - 1, cw - 1, ps + 2); g.clip(); it.desenho(g, px0 + 6, py0 + 6, ps - 12, ps - 12, est.t); g.restore(); }
      T(it.nome, px0 + 1, py0 + ps + 6, 10); if (it.detalhe) papel.quebrar(it.detalhe, ps).slice(0, ab ? 3 : 2).forEach((l, i) => T(l, px0 + 1, py0 + ps + 14 + i * 7, it.ok === false ? 14 : 7));
    } else { papel.quadro(g, 'campo', px0 + ps / 2, py0 + ps * 0.68); papel.quadro(g, 'lado0', px0 + ps / 2, py0 + ps * 0.68); papel.quebrar(P.vazio ?? 'NADA AQUI AINDA', ps).forEach((l, i) => T(l, px0 + 1, py0 + ps + 6 + i * 8, 7)); }
    // lista
    const lx = x0 + cw + 7, lw = x0 + w - 7 - lx, passo = 13, porPag = Math.max(3, Math.floor((h - (ab ? 50 + ab : 58)) / passo)), pags = Math.max(1, Math.ceil(P.itens.length / porPag));
    P.pag = Math.min(P.pag ?? 0, pags - 1); P.porPag = porPag;
    const i0 = P.pag * porPag;
    for (let k = 0; k < porPag && i0 + k < P.itens.length; k++) {
      const i = i0 + k, q = P.itens[i], yy = y0 + (ab ? 15 + ab : 17) + k * passo, sel = i === P.sel, cor = sel ? 1 : q.ok === false ? 13 : 7;
      papel.linha(g, lx, yy, lw, passo, sel); const qn = tr(q.nome); T(qn.length * 4 > lw - 44 ? window.__idioma.pronto(qn.slice(0, Math.floor((lw - 50) / 4)) + '.') : qn, lx + 4, yy + 3, cor);
      if (q.lado) T(q.lado, lx + lw - largura(q.lado) - 4, yy + 3, sel ? 2 : q.ok === false ? 13 : 10);
      painelZonas.push({ tipo: 'item', i, x: lx, y: yy, w: lw, h: passo - 1 });
    }
    { const y = y0 + (ab ? 15 + ab : 17) + Math.min(porPag, P.itens.length - i0) * passo + 4; P.sobra?.(g, lx, y, lw, y0 + h - 28 - y); }   // o espaço livre embaixo da lista
    if (ab) { const nab = P.niveis.length, bw = Math.floor((lw - 3 * (nab - 1)) / nab); const cabe = P.niveis.every((a) => largura(`${a.nome} ${a.n}/${a.de}`) <= bw - 4); P.niveis.forEach((a, i) => { const ax = lx + i * (bw + 3), on = i === P.aba ? 1 : 0, s3 = cabe ? `${a.nome} ${a.n}/${a.de}` : P.niveis.every((q) => largura(`${q.nome} ${q.n}`) <= bw - 2) ? `${a.nome} ${a.n}` : a.nome; papel.bloco(g, ax, y0 + 14 + on, bw, 14, on ? a.cor : 5); T(s3, Math.round(ax + bw / 2 - largura(s3) / 2), y0 + 18 + on, on ? 1 : 6); painelZonas.push({ tipo: 'nivel', i, x: ax - 1, y: y0 + 11, w: bw + 2, h: 20 }); }); }   // troféus: um nível por aba
    // depois do risco: páginas e botões
    const yr = y0 + h - 24, yb = yr + 5; papel.risco(g, x0 + cw + 1, yr, w - cw - 2);
    const bts = [...(P.acao ? [{ rot: P.acao, tipo: 'acao', ativo: it && it.ok !== false }] : []), ...(P.extra ? [{ rot: P.extra.rot, tipo: 'f', f: P.extra.f, ativo: true, cor: 14 }] : []), { rot: 'FECHAR', tipo: 'fechar', ativo: true }];
    let bx = lx; for (const b of bts) { const bw = largura(b.rot) + 16; papel.bloco(g, bx, yb, bw, 15, b.tipo === 'acao' ? (b.ativo ? 11 : 5) : b.cor ?? 6); T(b.rot, bx + 8, yb + 4, b.tipo === 'acao' && !b.ativo ? 6 : 1); painelZonas.push({ tipo: b.tipo, f: b.f, x: bx - 2, y: yb - 3, w: bw + 4, h: 20 }); bx += bw + 6; }
    let xf = lx + lw; if (pags > 1) {
      const sp = `${P.pag + 1}/${pags}`, wp = largura(sp) + 48; xf -= wp; T(sp, xf + 24, yb + 5, 13);
      for (const [d, xx] of [[-1, xf], [1, xf + wp - 18]]) { papel.bloco(g, xx, yb, 18, 15, 6); T(d < 0 ? '<' : '>', xx + 8, yb + 4, 1); painelZonas.push({ tipo: 'pag', d, x: xx - 2, y: yb - 3, w: 22, h: 20 }); }
    }
    if (P.rodape && bx + 4 + largura(P.rodape) < xf - 4) T(P.rodape, bx + 4, yb + 5, 6);
  }
  function noPainel(p) {
    for (const z of painelZonas) if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) return z;
    return { tipo: 'nada' };
  }
  const lugarBuff = (est) => { const b = est.buff, s2 = `${b.rot} ${Math.floor(b.resta / 60)}:${String(Math.floor(b.resta % 60)).padStart(2, '0')}`; return { s2, x: 48 + (tela.margem?.e ?? 0), y: (est.missao ? 16 : 3) + (tela.margem?.c ?? 0), w: largura(s2) + 12 }; };
  function desenharBuff(est) {
    if (!est.buff) return; const { s2, x, y, w } = lugarBuff(est);
    caixa(x, y, w, 9, 1, 14); icone('coracao', x + 2, y + 1, 14); texto(s2, x + 10, y + 2, 7, null);
  }
  /** botão redondo. Com uma skin mítica vestida, a cor é a dela e a forma também: pétalas, línguas de fogo ou lua com estrelas */
  function redondo(b, aceso, corAcesa = 10, corSolta = 7, pinta = true) {
    const T = pinta && papel.temaAtual(), r = b.r; if (!T) { circulo(b.x, b.y, r, 1, true); circulo(b.x, b.y, r, aceso ? corAcesa : corSolta); return aceso ? corAcesa : corSolta; }
    const c = aceso ? T.aceso : T.solto;
    if (T.forma === 'flor') { const n = 6, k = r * 0.86, m = Math.round(r * 0.42); for (const [d, cor] of [[1, 1], [0, T.fio]]) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 6.283 / n; circulo(Math.round(b.x + Math.cos(a) * k), Math.round(b.y + Math.sin(a) * k), m + d, cor, true); } }
    else if (T.forma === 'chama') for (let i = -3; i <= 3; i++) { const h = Math.round(r * (0.5 - Math.abs(i) * 0.09) + 1.5 * Math.sin(performance.now() / 130 + i * 2)), x = Math.round(b.x + i * r * 0.27), y = Math.round(b.y - Math.sqrt(Math.max(0, 1 - (i * 0.27) ** 2)) * r); for (let j = -1; j <= h; j++) { const w = j > h * 0.6 ? 0 : 1; g.fillStyle = css(1); g.fillRect(x - w - 1, y - j - 1, w * 2 + 3, 1); g.fillStyle = css(j > h * 0.55 ? 8 : j > h * 0.2 ? 9 : 10); g.fillRect(x - w, y - j, w * 2 + 1, 1); } }
    else { circulo(b.x, b.y, r + 2, 1); for (let k = 0; k < 40; k++) { const a = 1.9 + k / 40 * 3.1, e = Math.sin(k / 39 * Math.PI) * 2.6; for (let q = 0; q <= e; q++) px(Math.round(b.x + Math.cos(a) * (r + 1 + q)), Math.round(b.y + Math.sin(a) * (r + 1 + q)), 10); } const s = Math.floor(performance.now() / 420) % 2; px(b.x + r, b.y - r + 1, 7); if (s) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px(b.x + r + i, b.y - r + 1 + j, 12); }
    circulo(b.x, b.y, r, T.fundo, true); circulo(b.x, b.y, r, c); if (r > 8) circulo(b.x, b.y, r - 2, T.fio); return c;
  }
  /** analógico: miolo pontilhado = ANDAR, faixa de fora = PULAR. A zona em que o dedo está acende */
  function desenharAnalogico(est) {
    const a = est.anel, cx = a.cx | 0, cy = a.cy | 0, T = papel.temaAtual(), LIGA = T ? T.aceso : 10, SOLTA = T ? T.fio : 6, corA = a.solto ? SOLTA : a.pula ? SOLTA : LIGA, corP = a.pula ? LIGA : SOLTA;
    if (a.solto) {   // travado e sem dedo: só o contorno pontilhado e a bolinha, para não pesar na paisagem
      for (let k = 0; k < 72; k++) { const g2 = k / 72 * 6.2832; if (k % 3) { px(Math.round(cx + Math.cos(g2) * a.r), Math.round(cy + Math.sin(g2) * a.r) + 1, 1); px(Math.round(cx + Math.cos(g2) * a.r), Math.round(cy + Math.sin(g2) * a.r), SOLTA); } }
      circulo(cx, cy, 10, 1, true); circulo(cx, cy, 9, SOLTA); for (let k = 0; k < 4; k++) { const g2 = k * Math.PI / 2, x = Math.cos(g2), y = Math.sin(g2); for (const e of [-1, 0, 1]) px(Math.round(cx + x * (6 - Math.abs(e)) + y * e), Math.round(cy + y * (6 - Math.abs(e)) + x * e), 7); }
      return;
    }
    for (let y = -a.anda; y <= a.anda; y += 2) for (let x = -a.anda; x <= a.anda; x += 2) if (x * x + y * y < a.anda * a.anda && ((x + y) >> 1) % 2 === 0) px(cx + x, cy + y, 1);
    circulo(cx, cy, a.anda + 1, 1); circulo(cx, cy, a.anda, corA); circulo(cx, cy, a.r + 1, 1); circulo(cx, cy, a.r, corP);
    for (let k = 0; k < 4; k++) { const g2 = k * Math.PI / 2, x = Math.cos(g2), y = Math.sin(g2), m = (a.anda + a.r) / 2; for (const e of [-1, 0, 1]) px(Math.round(cx + x * (m + 2 - Math.abs(e) * 2) + y * e * 2), Math.round(cy + y * (m + 2 - Math.abs(e) * 2) + x * e * 2), corP); }   // setinhas: para fora é pulo
    if (T) { redondo({ x: a.bx | 0, y: a.by | 0, r: 7 }, a.pula); papel.enfeite(g, T.forma, (a.bx | 0) - 3, (a.by | 0) - 3); }
    else { circulo(a.bx | 0, a.by | 0, 7, 1, true); circulo(a.bx | 0, a.by | 0, 6, a.pula ? 10 : 7, true); circulo((a.bx | 0) - 1, (a.by | 0) - 1, 2, 7, true); }
    if (est.ensinando && a.mexe) { const s2 = a.pula ? 'PULA' : 'ANDA'; texto(s2, cx - (largura(s2) >> 1), Math.max(24, cy - a.r - 9), 10, 0); }
  }
  /** até onde o pulo vai: pontinhos que correm pelo arco e um alvo no fim (vermelho: falta fôlego) */
  function desenharPrevia(est) {
    const p = est.previa; if (!p || !p.fim) return;
    const c = p.cor ?? (p.pode ? 10 : 8), anda = Math.floor(est.t * 9) % 3;
    p.pts.forEach((q, i) => { const forte = i % 3 === anda, x = Math.round(q.x), y = Math.round(q.y); const t2 = forte ? 3 : 2; g.fillStyle = css(1); g.fillRect(x - 2, y - 2, t2 + 2, t2 + 2); g.fillStyle = css(forte ? c : 7); g.fillRect(x - 1, y - 1, t2, t2); });
    const x = Math.round(p.fim.x), y = Math.round(p.fim.y), r = 5 + Math.round(Math.abs(Math.sin(est.t * 5)) * 1.5);
    if (p.parede) { circulo(x, y, r + 1, 1); circulo(x, y, r, c); circulo(x, y, 1, c, true); }
    else for (let k = 0; k < 20; k++) { const a = k / 20 * 6.283; px(Math.round(x + Math.cos(a) * (r + 3)), Math.round(y + Math.sin(a) * (r * 0.45 + 1)) + 1, 1); px(Math.round(x + Math.cos(a) * (r + 3)), Math.round(y + Math.sin(a) * (r * 0.45 + 1)), c); }
  }
  /** fôlego ao lado do sapo: aparece sempre que está em jogo; baixo, fica vermelho e pisca */
  let folV = 0;
  function desenharFolego(est) {
    const s = est.sapoTela, fm = est.folegoMax ?? 100, usa = est.grudado || est.carga != null || est.folego < fm - 1; folV = Math.max(0, Math.min(1, folV + (usa ? 0.2 : -0.05))); if (!s || folV < 0.3) return;
    const n = Math.round(fm / 25), h = n * 7 + 1, x = Math.round(Math.min(tela.larg - 10, s.x + 20)), y = Math.round(Math.max(26, Math.min(tela.alt - h - 4, s.y - h / 2))), baixo = est.folego < 30, pis = Math.floor(est.t * 8) % 2;
    caixa(x, y, 6, h + 2, 1, baixo && pis ? 8 : 7);
    const gasto = est.grudado ? 15 : est.carga != null ? 25 + 75 * Math.max(0, (est.carga - 0.22) / 0.78) : 0;
    for (let j = 0; j < h; j++) { const v = (h - j - 0.5) / h * fm, tem = v < est.folego, risco = (h - j) % 7 === 0; if (risco && !tem) continue; g.fillStyle = css(risco ? 1 : tem ? (v > est.folego - gasto ? (pis ? 7 : 12) : baixo ? 8 : 12) : 0); g.fillRect(x + 1, y + 1 + j, 4, 1); }
    if (est.ensinando && est.grudado) texto('FÔLEGO', Math.min(tela.larg - 26, x - 8), y - 8, baixo ? 8 : 12, 0);
  }
  // ── computador: o que dá para fazer agora, com a tecla do lado (embaixo à direita, no lugar dos botões de toque) ──
  /** a tecla: bloco claro com a borda de baixo mais grossa; apertada, desce um pontinho */
  function tecla(s, x, y, on) { const w = largura(s) + 6; g.fillStyle = css(0); g.fillRect(x, y, w, 11); g.fillStyle = css(on ? 9 : 6); g.fillRect(x + 1, y + 1, w - 2, 9); g.fillStyle = css(on ? 10 : 7); g.fillRect(x + 1, y + (on ? 2 : 1), w - 2, 7); texto(s, x + 3, y + (on ? 3 : 2), 1, null); return w; }
  function teclaGrande(x, y, w, on) { g.fillStyle = css(0); g.fillRect(x, y, w, 20); g.fillStyle = css(on ? 9 : 6); g.fillRect(x + 1, y + 1, w - 2, 18); g.fillStyle = css(on ? 10 : 7); g.fillRect(x + 1, y + (on ? 3 : 1), w - 2, 14); texto2('ESPAÇO', x + 8, y + (on ? 6 : 4), 1, null); }
  function teclas(est) {
    if (ui.toque !== false || est.titulo) return []; const l = [], a = est.arremesso;
    if (est.sopro != null) l.push(['C', est.sopro < 0.3 ? 'SEGURE...' : 'SOLTE PARA SOPRAR', est.sopro, est.sopro >= 1 ? 10 : 7]);
    if (a) l.push(['V', a.k === null ? 'ARREMESSAR' : a.certo ? 'SOLTE!' : 'SEGURE...', a.k, a.certo ? 11 : 7]);
    if (est.planar) l.push(['ESPAÇO', 'PLANAR', est.planar === 2 ? 1 : null, est.planar === 2 ? 11 : 7]);
    return l;
  }
  const largTecla = ([k, s]) => largura(k) + largura(s) + 18, largTeclas = (est) => Math.max(0, ...teclas(est).map((q) => largTecla(q) + 6));
  function desenharTeclas(est, W, H) {
    teclas(est).forEach((q, i) => { const [k, s, forca, cor] = q, w = largTecla(q), x = W - w - 5, y = H - (tela.margem?.b ?? 0) - 24 - i * 21, on = forca !== null;
      papel.painel(g, x, y, w, 18, 1, on ? 10 : undefined); const lt = tecla(k, x + 4, y + 3, on); texto(s, x + lt + 8, y + 6, cor, null); C.ocupa('botao', x, y, w, 18);
      if (on) { g.fillStyle = css(0); g.fillRect(x + 3, y + 15, w - 6, 1); g.fillStyle = css(cor === 7 ? 10 : cor); g.fillRect(x + 3, y + 15, Math.round((w - 6) * Math.min(1, forca)), 1); } });
  }
  /** caindo de alto: um botão enorme no lugar da seta, com o tempo que falta fechando em volta */
  function desenharRolar(est, W, H) {
    const b = botoes().pulo, r = 30, x = Math.round(Math.min(b.x, W - r - 8)), y = Math.round(Math.min(b.y, H - r - 8)), pis = Math.floor(est.t * 10) % 2;
    if (ui.toque === false) {   // teclado: a tecla grande embaixo do sapo, com o tempo que falta fechando na barra
      const s = 'ROLAR', lt = largura2('ESPAÇO') + 16, w = lt + largura2(s) + 22, X = (W - w) >> 1, Y = Math.round(H * 0.68), f = Math.round((w - 6) * est.quedaF);
      papel.painel(g, X, Y, w, 34, 1, pis ? 10 : 8); teclaGrande(X + 6, Y + 6, lt, pis); texto2(s, X + lt + 14, Y + 11, pis ? 10 : 7, null); g.fillStyle = css(8); g.fillRect(X + 3, Y + 29, w - 6, 2); g.fillStyle = css(10); g.fillRect(X + 3, Y + 29, f, 2);
      if (est.ensinando) { const q = 'TOQUE AGORA!', lm = largura2(q) + 12, ym = Math.round(H * 0.3); caixa(((W - lm) / 2) | 0, ym - 4, lm, 17, 1, pis ? 10 : 8); texto2(q, ((W - largura2(q)) / 2) | 0, ym, pis ? 10 : 7, null); }
      return;
    }
    circulo(x, y, r + 4, 1, true); circulo(x, y, r + 3, pis ? 7 : 10); circulo(x, y, r - 2, 8, true); circulo(x, y, r - 2, 7);
    for (let k = 0; k < 150; k++) if (k / 150 < est.quedaF) { const a = -Math.PI / 2 - k / 150 * 6.283; for (const e of [0, 1]) px(Math.round(x + Math.cos(a) * (r + e)), Math.round(y + Math.sin(a) * (r + e)), 10); }
    // sapinho virando bola: a seta gira em volta dele
    circulo(x, y - 7, 6, 11, true); const g2 = est.t * 9; for (const s of [-0.5, 0.5]) { const X = Math.round(x + Math.cos(g2 + s) * 6), Y = Math.round(y - 7 + Math.sin(g2 + s) * 6); g.fillStyle = css(7); g.fillRect(X - 1, Y - 1, 3, 3); px(X, Y, 0); }
    for (let k = 0; k < 9; k++) { const a = g2 + 1.6 + k * 0.3; px(Math.round(x + Math.cos(a) * 10), Math.round(y - 7 + Math.sin(a) * 10), 7); }
    const m = 'ROLAR'; texto2(m, x - (largura2(m) >> 1), y + 6, 7, 1);
    if (est.ensinando) { const q = 'TOQUE AGORA!', lm = largura2(q) + 12, ym = Math.round(H * 0.3); caixa(((W - lm) / 2) | 0, ym - 4, lm, 17, 1, pis ? 10 : 8); texto2(q, ((W - largura2(q)) / 2) | 0, ym, pis ? 10 : 7, null); }
  }
  function desenhar(est) {
    const W = tela.larg, H = tela.alt;
    g.clearRect(0, 0, W, H);
    desenharBase(est, W, H);
    if (!est.titulo) { desenharLicao(est); desenharBuff(est); desenharAcoes(est, W, H); desenharPainel(est, W, H); }
    if (est.iris) iris(est.iris.x, est.iris.y, est.iris.r);
    if (est.cartao) C.capitulo(est.cartao);
  }
  /** o cartão de capítulo com o mapa ainda sendo montado por trás */
  function cartao(c) { g.clearRect(0, 0, tela.larg, tela.alt); C.capitulo(c); }
  /** pescando: o que fazer agora e, na briga, a linha (não deixe ficar vermelha) e o peixe chegando perto */
  function desenharPesca(p, t, W, H) {
    const meio = Math.round(W / 2), fala = (s2, c, y) => { const w = largura(s2) + 12; caixa(meio - (w >> 1), y, w, 13, 1, c); texto(s2, meio - (w >> 1) + 6, y + 4, c, null); };
    if (p.fase === 'espera') fala('ESPERE A BOIA AFUNDAR', 7, H - 44);
    if (p.fase === 'fisgou') { const w = 74, y = 44 + (Math.floor(t * 12) % 2) * 2; papel.bloco(g, meio - w / 2, y, w, 21, 10); texto2('TOQUE!', meio - (largura2('TOQUE!') >> 1), y + 3, 1, null); }
    if (p.fase !== 'briga') return;
    const w = 150, x = meio - w / 2, y = H - 40, perigo = p.tensao > VERMELHO, pis = Math.floor(t * 10) % 2; papel.cartao(g, x - 5, y - 27, w + 10, 56, 'FISGOU!', { cor: perigo && pis ? 8 : 9, letra: perigo && pis ? 7 : 1 }); papel.risco(g, x - 4, y - 14, w + 8);
    texto(p.corre ? 'ELE ESTÁ CORRENDO! SOLTE' : perigo ? 'SOLTE UM POUCO!' : p.segura ? 'PUXANDO...' : 'SEGURE A TELA PARA PUXAR', x, y - 9, p.corre || perigo ? 10 : 7, null);
    for (let i = 0; i < w; i += 5) { const k = i / w; g.fillStyle = css(k < p.tensao ? (k > VERMELHO ? 8 : k > 0.38 ? 10 : 11) : k > VERMELHO ? 2 : 0); g.fillRect(x + i, y, 4, 7); }
    const xp = x + 8 + Math.round((w - 22) * p.dist), yp = y + 13; for (let i = 0; i < w; i += 4) px(x + i, yp + 5, 13);
    texto('EU', x, yp + 3, 11, 1); { const c = p.corre ? 9 : 12, s2 = p.forca > 0.6 ? 2 : p.forca > 0.35 ? 1 : 0; g.fillStyle = css(c); g.fillRect(xp, yp + 2 - s2, 8 + s2, 5 + s2 * 2); g.fillRect(xp + 9 + s2, yp + 1 - s2, 2, 7 + s2 * 2); px(xp + 2, yp + 3, 0); }
  }
  /** cartão da pescaria: um selo com o retrato do peixe no aquário dele, entrando pela esquerda */
  function cartaoPeixe(est, H) {
    const q = est.pescou, u = Math.min(1, (est.t - q.t - 0.35) / 0.3); if (u < 0) return; const w = 138, hi = 80, h = hi + 47, x = Math.round(6 - (1 - u) * (1 - u) * (w + 20)), y = Math.max(38, Math.round(H / 2 - h / 2 + 4)), selo = q.novo ? 'NOVO!' : q.recorde ? 'RECORDE!' : 'PESCOU!', T = (s, a, b, c) => papel.texto(g, s, a, b, c);
    papel.cartao(g, x, y, w, h, selo, { cor: q.novo ? 11 : q.recorde ? 10 : 9, canto: q.raro }); desenharAquario(g, q.id, q.agua, x + 3, y + 14, w - 6, hi, est.t); papel.risco(g, x + 1, y + hi + 16, w - 2);
    T(q.nome, x + 5, y + hi + 21, q.cor); T(`${q.cm} CM`, x + 5, y + hi + 32, 7); if (q.solto) T('SOLTO', x + w - 24, y + hi + 32, 12); else { const p = String(q.preco); T(p, x + w - 5 - largura(p), y + hi + 32, 7); papel.moeda(g, x + w - 14 - largura(p), y + hi + 31, 10); }
  }
  /** relógio do Rali: o tempo grande e as três marcas; as que já passaram apagam */
  function cronometro({ t, metas, melhor, fim, nome = 'RALI', desce = 0 }) {
    const s = t.toFixed(1).replace('.', ','), w = 84, x = 3, y = 37 + desce, pisca = fim && Math.floor(t * 10 + performance.now() / 160) % 2; papel.cartao(g, x, y, w, 28, nome); papel.texto(g, s, x + w - 5 - largura(s), y + 4, pisca ? 10 : 7); papel.risco(g, x + 1, y + 14, w - 2);
    metas.forEach(([m, , cor], i) => { const bx = x + 7 + (2 - i) * 26, vale = t <= m; papel.disco(g, bx + 2, y + 21, 3, vale ? cor : 5); if (vale) px(bx + 1, y + 20, 7); papel.texto(g, String(m), bx + 8, y + 19, vale ? 7 : 13); if (melhor && melhor <= m) px(bx + 2, y + 21, 8); });
  }
  /** Entrega Especial: bolinhas (inteiro ou carimbos) ou, na urgente, a barra do tempo */
  function cartaoEntrega({ nome, cor, n, total, resta, tempo }) {
    const w = 84, x = 3, y = 48, h = 24, corre = resta !== undefined, pouco = corre ? resta < 8 : cor === 14 && n === 1, pis = pouco && Math.floor(performance.now() / 160) % 2; papel.cartao(g, x, y, w, h, nome, { cor, letra: 1 });
    if (corre) { const s = resta.toFixed(1).replace('.', ','), b = w - 10, c = Math.round(b * resta / tempo); papel.texto(g, s, x + w - 5 - largura(s), y + 4, pis ? 8 : 7); papel.ret(g, x + 5, y + 16, b, 5, 0); papel.ret(g, x + 5, y + 16, c, 5, pouco ? 8 : 12); }
    else for (let k = 0; k < total; k++) { papel.disco(g, x + 9 + k * 11, y + 18, 3, k < n ? (pis ? 8 : cor) : 5); if (k < n) px(x + 8 + k * 11, y + 17, 7); }
    return [w, h];
  }
  /** brincadeira em andamento, no cartão do treino: quantas já foram, em bolinhas, e o tempo que resta, numa barra que encolhe. Na
   *  fuga, o Pindaíba correndo com o saco; se o dedo estiver ali, a cena se recolhe e fica só a barra */
  function placar({ nome, cor, n, total, resta, tempo, malandro }, est) {
    const w = Math.max(malandro ? 96 : 84, largura(nome) + 24), x = 3, y = 48, pouco = resta < 10 && !malandro || resta < 4, pisca = pouco && Math.floor(resta * 4) % 2, s = String(Math.ceil(resta)), dedo = est.anel && est.anel.cx - est.anel.r < x + w + 4 && est.anel.cy - est.anel.r < y + 70, meio = malandro ? (dedo ? 0 : 41) : 12, h = 24 + meio;
    papel.cartao(g, x, y, w, h, nome, { cor: malandro ? 8 : cor, letra: malandro ? 7 : 1 }); papel.texto(g, s, x + w - 5 - largura(s), y + 4, pisca ? 8 : 7);
    if (malandro && meio) { const t = est.t, k = Math.floor(t * 8) % 2, chao = y + 49; g.save(); g.beginPath(); g.rect(x + 1, y + 12, w - 2, 42); g.clip(); for (const d of [0, 122]) papel.quadro(g, 'campo', x + 61 + d - Math.round(t * 46) % 122, chao); papel.quadro(g, 'foge' + k, x + 50, chao - k * 2); papel.quadro(g, 'saco', x + 24, chao - 5 + k); for (let i = 0; i < 4; i++) { const u = (t * 2.2 + i / 4) % 1; papel.ret(g, x + 22 - u * 20, chao - 2 - u * 5, 3 - Math.round(u * 2), 2, i % 2 ? 7 : 6); } g.restore(); }
    for (let k = 0; k < (malandro ? 0 : total); k++) { papel.disco(g, x + 8 + k * 9, y + 18, 3, k < n ? cor : 5); if (k < n) px(x + 7 + k * 9, y + 17, 7); }
    papel.risco(g, x + 1, y + 13 + meio, w - 2); const b = w - 10, c = Math.round(b * Math.max(0, resta / tempo)); papel.ret(g, x + 5, y + 16 + meio, b, 5, 0); papel.ret(g, x + 5, y + 16 + meio, c, 5, pouco ? 8 : 10); papel.ret(g, x + 5, y + 20 + meio, c, 1, pouco ? 2 : 9); return [w, h];
  }
  /** pedido de um vizinho: o nome, o que ele quer (ícone e quantos já tem) e um X pequeno para largar. Com o dedo no analógico ali embaixo, fica só a linha do nome */
  let zonaPedido = null; const COR_PEDIDO = { inseto: 11, coco: 9, sacola: 15, caixote: 9, pulo: 11, gota: 12 };
  function cartaoPedido({ nome, cor, itens, pronto, volta, certeza }, est) {
    const ln = largura(nome), larguras = itens.map(([, t, n]) => 13 + largura(`${t}/${n}`) + 5), w = Math.max(72, ln + 27, larguras.reduce((a, b) => a + b, 0) + 6, certeza ? largura('LARGAR?') + 27 : 0, pronto || volta ? largura(volta ? 'VOLTE AO MESTRE' : 'PRONTO! VOLTE LÁ') + 10 : 0), x = 3, y = 48, dedo = est.anel && est.anel.cx - est.anel.r < x + w + 6 && est.anel.cy - est.anel.r < y + 32, h = dedo ? 13 : 28, pis = Math.floor(est.t * 3) % 2;
    papel.cartao(g, x, y, w, h, certeza ? 'LARGAR?' : nome, { cor: certeza ? 8 : cor, letra: [8, 13, 12].includes(certeza ? 8 : cor) ? 7 : 1 });
    const bx = x + w - 12; papel.ret(g, bx, y + 2, 10, 9, certeza ? 8 : 2); papel.ret(g, bx + 1, y + 3, 8, 7, certeza ? (pis ? 9 : 8) : 5); for (let k = 0; k < 4; k++) { px(bx + 3 + k, y + 5 + k, 7); px(bx + 6 - k, y + 5 + k, 7); }
    if (!dedo) { if (pronto || volta) papel.texto(g, volta ? 'VOLTE AO MESTRE' : 'PRONTO! VOLTE LÁ', x + 5, y + 17, pis ? 10 : 11); else { let ix = x + 5; itens.forEach(([ic, t, n], i) => { const ok = t >= n; icone9(px, ic, ix, y + 15, ok ? 6 : COR_PEDIDO[ic] ?? 10, ok ? 5 : undefined); papel.texto(g, `${t}/${n}`, ix + 12, y + 17, ok ? 11 : 7); ix += larguras[i]; }); } }
    return [w, h, bx];
  }
  /** o dedo caiu no X do pedido? a área é maior que o desenho */
  const noPedido = (p) => !!zonaPedido && p.x >= zonaPedido.x - 6 && p.x <= zonaPedido.x + 16 && p.y >= zonaPedido.y - 6 && p.y <= zonaPedido.y + 15;
  /** créditos do final: só a letra subindo devagar, com sombra, por cima da festa. O título é o maior e o resto alterna branco e ouro */
  function creditos({ t, linhas }, W, H) {
    const y0 = H - t * 13, meio = Math.floor(W / 2); linhas.forEach((l, i) => { if (!l) return; const e = i === 0 && W > 170 ? 2 : 1, y = Math.round(y0 + i * 14 - (i ? 0 : 12)); if (y < -16 || y > H) return; const w = largura(l) * e, x = Math.round(meio - w / 2); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) papel.texto(g, l, x + dx * e, y + dy * e, 0, { e }); papel.texto(g, l, x, y, i === 0 ? 10 : i < 8 ? 7 : i > 15 ? 10 : 15, { e }); });
    if (t > 2.5) { const s = 'TOQUE PARA PULAR', w = largura(s); papel.ret(g, W - w - 10, H - 14, w + 7, 11, 1); papel.texto(g, s, W - w - 6, H - 11, 6); }
  }
  function desenharBase(est, W, H) {
    zonaPedido = null;
    if (est.titulo) return est.painel?.daPausa ? desenharPainel(est, W, H) : C.menu(est);
    if (est.filme) return creditos(est.filme, W, H);
    if (est.cenaReal) {   // cena da coroação: só duas tarjas e a fala, sem botões
      const h = Math.round(Math.min(H * 0.07, 22) * Math.min(1, est.cenaReal * 2)); papel.ret(g, 0, 0, W, h, 0); papel.ret(g, 0, H - h, W, h, 0); C.comeca(est.t, W, H); ultimaFala = null; if (est.fala !== null && est.fala !== undefined) { ultimaFala = C.fala(est, W, H); C.ocupa('fala', ultimaFala.x, ultimaFala.y, ultimaFala.w, ultimaFala.h); } return;
    }
    // contadores
    // missão atual (canto de cima) e barra de fome (fica laranja abaixo de 25: os pulos encurtam)
    const MG = tela.margem ?? { e: 0, d: 0, c: 0, b: 0 };
    g.save(); g.translate(MG.e, MG.c);
    const m = est.missao ?? '', wm = Math.max(52, largura(m) + 8), oc = (tipo, x, y, w, h) => C.ocupa(tipo, x + MG.e, y + MG.c, w, h); C.comeca(est.t, W, H);
    if (m) oc('missao', 3, 3, wm, 11);
    if (m) { caixa(3, 3, wm, 11, 1, 5); texto(m, 7, 6, 7, null); }
    if (est.cronos) { cronometro(est.cronos); oc('cartao', 3, 37 + (est.cronos.desce ?? 0), 84, 28); } else if (est.entrega) oc('cartao', 3, 48, ...cartaoEntrega(est.entrega)); else if (est.brinca) { const [cw, ch] = placar(est.brinca, est); oc('cartao', 3, 48, cw, ch); } else if (est.pedido && !est.pescou && !est.pesca && !est.naRede) { const [cw, ch, bx] = cartaoPedido(est.pedido, est); oc('cartao', 3, 48, cw, ch); zonaPedido = { x: bx + MG.e, y: 50 + MG.c }; }
    const yf = m ? 16 : 3; caixa(3, yf, 42, 9, 1, 5); oc('fome', 3, yf, 42, 9); icone(papel.temaAtual()?.fome ?? 'mosca', 5, yf + 1, est.fome < 25 ? 9 : 11);
    { const n = Math.max(0, Math.min(28, Math.round(est.fome / 100 * 28))); papel.ret(g, 14, yf + 3, 28, 3, 0); if (n) papel.ret(g, 14, yf + 3, n, 3, est.fome < 25 ? 9 : 11); }
    // mira: quando há inseto ao alcance, um alvo rosa pisca em volta dele
    // fôlego (azul): some quando está cheio
    // corações (vida): perde um só em queda muito alta sem cambalhota; voltam sozinhos com a barriga cheia
    const yv = yf + 10, nv = est.vidaMax ?? 3, piscaV = est.t - (est.vidaT ?? -9) < 1 && Math.floor(est.t * 8) % 2; oc('vida', 3, yv - 1, nv * 8, 8);
    for (let i = 0; i < nv; i++) { const cheio = i < (est.vida ?? nv); icone('coracao', 4 + i * 8, yv, 1); icone('coracao', 3 + i * 8, yv - 1, cheio ? (piscaV && i === est.vida ? 7 : 8) : 5); if (cheio) px(4 + i * 8, yv, 14); }
    // fôlego em gomos de 25 (azul): o mega pulo carregado mostra quantos gomos vai gastar, piscando
    const fm = est.folegoMax ?? 100, gomos = Math.round(fm / 25);
    if (est.folego < fm - 0.5 || est.carga !== null && est.carga !== undefined || est.sopro != null || est.cargaMin) {
      const yb = yv + 9, wg = 8, gasto = est.sopro != null ? est.soproCusto : est.carga != null ? 25 + 75 * Math.max(0, (est.carga - 0.22) / 0.78) : 0;
      caixa(3, yb, 14 + gomos * (wg + 1) + 2, 8, 1, 5); oc('folego', 3, yb, 14 + gomos * (wg + 1) + (est.carga > 0.22 ? 74 : 2), est.cargaMin ? 17 : 8); texto('F', 6, yb + 2, 12, null);
      for (let k = 0; k < gomos; k++) for (let i = 0; i < wg; i++) {
        const v = k * 25 + (i + 0.5) / wg * 25, tem = v < est.folego, vai = tem && v > est.folego - gasto;
        for (let j = 0; j < 2; j++) px(14 + k * (wg + 1) + i, yb + 3 + j, tem ? (vai ? (Math.floor(est.t * 10) % 2 ? 7 : 10) : 12) : 0);
      }
      if (est.carga != null && est.carga > 0.22) { const falta = est.carga < est.cargaMin, s2 = falta ? 'SEGURE MAIS...' : est.cargaMin ? 'SOLTE PARA SAIR!' : est.carga > 0.95 ? 'MEGA PULO!' : 'SOLTE PARA PULAR'; texto(s2, 14 + gomos * 9 + 8, yb + 1, falta ? 8 : est.cargaMin || est.carga > 0.95 ? 10 : 7, 0); }
      // atolado: a barra da carga, com o risco dos 3/4 que soltam o sapo da lama
      if (est.cargaMin) {
        const c = est.carga ?? 0, wb = 48, m = Math.round(wb * est.cargaMin), chega = c >= est.cargaMin; caixa(3, yb + 9, wb + 4, 8, 1, chega ? 10 : 5);
        for (let i = 0; i < wb; i++) for (let j = 0; j < 4; j++) px(5 + i, yb + 11 + j, i === m ? 7 : i < c * wb ? (chega ? 11 : 9) : 0);
      }
    }
    g.restore(); g.save(); g.translate(MG.e, -MG.b);
    if (est.moedas > 0) { const ym = H - 14, pulso = est.t - (est.moedaT ?? -9) < 0.6, s2 = String(est.moedas), wm2 = largura(s2) + 16; caixa(3, ym, wm2, 11, 1, pulso ? 10 : 9); papel.moeda(g, 5, ym + 2, 10); texto(s2, 14, ym + 3, pulso ? 10 : 7, null); }
    g.restore();
    if (est.mira) { const r = 5 + (Math.floor(est.t * 6) % 2); circulo(est.mira.sx | 0, est.mira.sy | 0, r, 14); }
    if (est.arremesso?.alvo && est.arremesso.k === null) { const q = est.arremesso.alvo, r = 7 + (Math.floor(est.t * 4) % 2); circulo(q.sx | 0, q.sy | 0, r + 1, 1); circulo(q.sx | 0, q.sy | 0, r, 10); icone('carta', (q.sx | 0) - 3, (q.sy | 0) - 3, 10); if (q.acima) for (let k = 0; k < 4; k++) for (let i = -k; i <= k; i++) px((q.sx | 0) + i, (q.sy | 0) - r - 7 + k, 10); }   // a caixa distante que dá para acertar daqui
    // destaque do que dá para usar: longe, um losango pequeno; ao alcance, abre num balãozinho com o ícone da ação
    if (est.dica) {
      const d = est.dica, xb = Math.round(d.sx), pop = Math.min(1, d.idade / 0.16), yb = Math.round(d.sy + Math.sin(est.t * 3.2) * 1.5);
      if (!d.perto) {
        // de longe: losango com contorno preto e aro branco (nenhum verde do cenário tem os dois juntos) e a cor no miolo
        const R = Math.round(2 + 3 * pop), miolo = d.cor === 7 ? 8 : d.cor;
        for (let k = -R; k <= R; k++) for (let i = -(R - Math.abs(k)); i <= R - Math.abs(k); i++) { const q = R - Math.abs(i) - Math.abs(k); px(xb + i, yb - 5 + k, q === 0 ? 0 : q <= 2 ? 7 : miolo); }
      }
      else {
        const r = pop < 1 ? Math.round(5 + 3 * pop) : 6 + (d.idade < 0.26 ? 1 : 0), cy = yb - 10;
        g.fillStyle = css(1); g.fillRect(xb - r + 1, cy - r, r * 2 - 1, r * 2 + 1); g.fillRect(xb - r, cy - r + 1, r * 2 + 1, r * 2 - 1);
        g.fillStyle = css(d.cor); g.fillRect(xb - r + 1, cy - r + 1, r * 2 - 1, r * 2 - 1); g.fillStyle = css({ 10: 9, 11: 3, 9: 4, 7: 6 }[d.cor] ?? 5); g.fillRect(xb - r + 1, cy + r - 1, r * 2 - 1, 1);
        for (let k = 0; k < 4; k++) for (let i = -3 + k; i <= 3 - k; i++) px(xb + i, cy + r + k, Math.abs(i) === 3 - k ? 1 : d.cor);
        if (pop >= 1) icone(d.icone, xb - 3, cy - 3, 1);
      }
    }
    // o resto do que já tem lugar certo na tela: botões, cartões e a caixa de fala. Os textos soltos (daqui em diante) desviam deles
    const b = botoes(), pescando = est.pesca || est.naRede;
    for (const [k, q] of Object.entries(b)) if (!some(k) && (!pescando || k === 'som')) C.ocupa('botao', q.x - q.r - 1, q.y - q.r - 1, q.r * 2 + 3, q.r * 2 + 3);
    if (est.buff) { const q = lugarBuff(est); C.ocupa('buff', q.x, q.y, q.w, 9); }
    if (est.licao) oc('cartao', 5, est.missao ? 39 : 27, C.largLicao, 98);
    if (est.pescou) oc('cartao', 6 - MG.e, Math.max(38, Math.round(H / 2 - 59)) - MG.c, 138, 127);
    if (est.menuChapeu) C.ocupa('cartao', W - 96, 26, 92, est.menuChapeu.length * 10 + 17);
    { const A = arranjo(est, W, H); if (A.length) { const x0 = Math.min(...A.map((q) => q.x)), y0 = Math.min(...A.map((q) => q.y)); C.ocupa('acao', x0, y0 - 1, Math.max(...A.map((q) => q.x + q.w)) - x0, H - (tela.margem?.b ?? 0) - 7 - y0); } }
    if (est.dica?.perto) C.ocupa('dica', Math.round(est.dica.sx) - 8, Math.round(est.dica.sy) - 19, 17, 21);
    let teto = 2 + MG.c;   // daqui para cima os balões não sobem: é a linha da missão e do indicador
    if (m) teto = 3 + MG.c + 11 + 3;
    // direção por pistas: a bússola no alto, no meio; se não couber entre a missão e os botões, desce uma linha
    if (est.bussola && !est.pesca && !est.naRede && !est.painel) {
      const w = larguraBussola(W), meio = ((W - w) / 2) | 0, L1 = 3 + MG.c, v = C.vaga(meio, L1, w, ALTO, { y0: L1, y1: L1 + ALTO }) ?? C.vaga(meio, L1, w, ALTO, { y0: L1, y1: H * 0.4 }) ?? { x: meio, y: L1 + 28 };
      C.ocupa('bussola', v.x, v.y, w, ALTO); teto = Math.max(teto, v.y + ALTO + 3); desenharBussola(g, est.bussola, v.x, v.y, w, est.t, icone);
    } else semBussola();
    // guia da próxima entrega (só no MODO FÁCIL): nome e distância no alto; na tela, uma cartinha pulando em cima da caixa de correio
    // (embaixo dela, a luz amarela no mundo); fora da tela, uma ponta de seta na borda apontando o caminho
    if (est.alvo) {
      const a = est.alvo, s1 = a.nome, s2 = `${a.dist}M`, w = largura(s1) + largura(s2) + 24, meio = ((W - w) / 2) | 0, L1 = 3 + MG.c;
      const { x: x0, y: yA } = C.vaga(meio, L1, w, 13, { y0: L1, y1: L1 + 13 }) ?? C.vaga(meio, L1, w, 13, { y0: L1 }) ?? { x: meio, y: L1 };   // no meio; se a missão for comprida, chega para o lado; se não couber, desce uma linha
      C.ocupa('destino', x0, yA, w, 13); teto = Math.max(teto, yA + 16); caixa(x0, yA, w, 13, 1, 10);
      icone(a.icone ?? 'carta', x0 + 3, yA + 3, 7); texto(s1, x0 + 13, yA + 4, 7, null); texto(s2, x0 + w - largura(s2) - 4, yA + 4, 10, null);
      const MX = 14, MY = SETA_TOPO, dentro = a.sx >= MX && a.sx <= W - MX && a.sy >= MY && a.sy <= H - MX;
      if (est.pesca || est.naRede) { /* descansando: nada de seta apressando */ }
      else if (dentro) {
        const yb = Math.round(a.sy - 12 + Math.sin(est.t * 5) * 2), xb = Math.round(a.sx); C.ocupa('seta', xb - 5, Math.round(a.sy) - 15, 11, 17);
        caixa(xb - 5, yb - 1, 11, 9, 10, 1); icone(a.icone ?? 'carta', xb - 3, yb, 1);
        for (let k = 0; k < 3; k++) for (let i = -2 + k; i <= 2 - k; i++) px(xb + i, yb + 8 + k, 10);
      } else {
        const cx = W / 2, cy = H / 2; let dx = a.sx - cx, dy = a.sy - cy; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const kx = dx ? ((dx > 0 ? W - MX : MX) - cx) / dx : 1e9, ky = dy ? ((dy > 0 ? H - MX : MY) - cy) / dy : 1e9, k = Math.min(kx, ky);
        const nx = -dy, ny = dx; let ex = cx + dx * k, ey = cy + dy * k;
        { const A = [ex + dx * 6, ex - dx * 3 + nx * 6, ex - dx * 3 - nx * 6, ex - dx * 12 - 5, ex - dx * 12 + 6], B = [ey + dy * 6, ey - dy * 3 + ny * 6, ey - dy * 3 - ny * 6, ey - dy * 12 - 4, ey - dy * 12 + 5], ax = Math.floor(Math.min(...A)), ay = Math.floor(Math.min(...B)), aw = Math.ceil(Math.max(...A)) - ax + 1, ah = Math.ceil(Math.max(...B)) - ay + 1, v = C.vaga(ax, ay, aw, ah, { y0: teto }); if (v) { ex += v.x - ax; ey += v.y - ay; C.ocupa('seta', v.x, v.y, aw, ah); } else C.ocupa('seta', ax, ay, aw, ah); }   // a seta também desvia dos cartões
        triangulo(ex + dx * 6, ey + dy * 6, ex - dx * 3 + nx * 6, ey - dy * 3 + ny * 6, ex - dx * 3 - nx * 6, ey - dy * 3 - ny * 6, 1);
        triangulo(ex + dx * 4, ey + dy * 4, ex - dx * 2 + nx * 4, ey - dy * 2 + ny * 4, ex - dx * 2 - nx * 4, ey - dy * 2 - ny * 4, 10);
        const ix = Math.round(ex - dx * 12), iy = Math.round(ey - dy * 12);
        caixa(ix - 5, iy - 4, 11, 9, 10, 1); icone(a.icone ?? 'carta', ix - 3, iy - 3, 1);
      }
    }
    if (est.amigo?.nome && !est.pesca && !est.naRede) nomeDoAmigo(est.amigo, W, H, MG, est.t);
    if (est.pescou) cartaoPeixe(est, H);
    if (est.pesca || est.naRede) { circulo(b.som.x, b.som.y, b.som.r, 1, true); circulo(b.som.x, b.som.y, b.som.r, 7); for (let k = -3; k <= 3; k++) { px(b.som.x - 2, b.som.y + k, 7); px(b.som.x + 2, b.som.y + k, 7); } if (est.pesca) desenharPesca(est.pesca, est.t, W, H); if (est.aviso) C.aviso(est.aviso, W); return; }
    if (ui.toque === false) desenharTeclas(est, W, H); else {
    if (est.planar) {   // no ar, no Ninho: o mesmo botão abre a folha. Folha no lugar da seta e o nome em cima; planando, fica aceso
      const on = est.planar === 2, s = 'PLANAR'; simbolo('planar', b.pulo.x - 3, b.pulo.y - 4, redondo(b.pulo, on, 11)); if (!on) circulo(b.pulo.x, b.pulo.y, b.pulo.r + 2 + Math.floor(est.t * 5) % 2, 11);
      texto(s, Math.min(W - largura(s) - 3, b.pulo.x - (largura(s) >> 1)), Math.min(H - 7, b.pulo.y + b.pulo.r - 6), 7, 0);
    } else simbolo('pulo', b.pulo.x - 3, b.pulo.y - 3, redondo(b.pulo, est.puloAceso));
    simbolo('nota', b.canto.x - 3, b.canto.y - 3, redondo(b.canto, est.cantando, 14));
    if (est.sopro != null) {   // papo enchendo: o anel fecha em volta da nota; cheio, pisca e pede para soltar
      const cheio = est.sopro >= 1, r = b.canto.r + 3, N = Math.round(r * 6.3), pis = Math.floor(est.t * 10) % 2;
      for (let k = 0; k < N; k++) { const a = -Math.PI / 2 + k / N * Math.PI * 2, tem = k / N <= est.sopro; for (const e of tem ? [0, 1] : [0]) px(Math.round(b.canto.x + Math.cos(a) * (r + e)), Math.round(b.canto.y + Math.sin(a) * (r + e)), tem ? (cheio && pis ? 7 : 10) : 1); }
      const s2 = est.sopro < 0.3 ? 'SEGURE...' : 'SOLTE PARA SOPRAR'; texto(s2, Math.min(W - largura(s2) - 4, b.canto.x - (largura(s2) >> 1)), b.lingua.y - b.lingua.r - 12, cheio ? 10 : 7, 0);
    }
    redondo(b.lingua, est.mira, 14); iconeNhac(px, b.lingua.x - 6, b.lingua.y - 6);
    if (b.carta) {   // arremesso: o anel é a força (cheia, volta a diminuir); verde = solta que cai na caixa
      const a = est.arremesso, q = b.carta, pis = Math.floor(est.t * 4) % 2; simbolo('carta', q.x - 3, q.y - 2, redondo(q, a.k !== null || pis, a.certo ? 11 : 10));
      if (a.k !== null) { const r = q.r + 3, N = Math.round(r * 6.3); for (let k = 0; k < N; k++) { const g2 = -Math.PI / 2 + k / N * Math.PI * 2, tem = k / N <= a.k; for (const e of tem ? [0, 1] : [0]) px(Math.round(q.x + Math.cos(g2) * (r + e)), Math.round(q.y + Math.sin(g2) * (r + e)), tem ? (a.certo ? 11 : 10) : 1); }
        const s2 = a.certo ? 'SOLTE!' : 'SEGURE...'; texto(s2, Math.min(W - largura(s2) - 4, q.x - (largura(s2) >> 1)), b.lingua.y - b.lingua.r - 12, a.certo ? 10 : 7, 0); }
    }
    }
    circulo(b.chapeu.x, b.chapeu.y, b.chapeu.r, 1, true); circulo(b.chapeu.x, b.chapeu.y, b.chapeu.r, 10); simbolo('coroa', b.chapeu.x - 3, b.chapeu.y - 3, 10);
    if (b.bolsa) { const novo = est.bolsaNova && Math.floor(est.t * 3) % 2; circulo(b.bolsa.x, b.bolsa.y, b.bolsa.r, novo ? 9 : 1, true); circulo(b.bolsa.x, b.bolsa.y, b.bolsa.r, novo ? 7 : 9); simbolo('bolsa', b.bolsa.x - 3, b.bolsa.y - 3, novo ? 1 : 9); }
    if (b.decorar) { circulo(b.decorar.x, b.decorar.y, b.decorar.r, est.decorando ? 10 : 1, true); circulo(b.decorar.x, b.decorar.y, b.decorar.r, est.decorando ? 1 : 15); simbolo('casa', b.decorar.x - 3, b.decorar.y - 3, est.decorando ? 1 : 15); }
    if (b.amigo) { circulo(b.amigo.x, b.amigo.y, b.amigo.r, 1, true); circulo(b.amigo.x, b.amigo.y, b.amigo.r, 12); simbolo('amigo', b.amigo.x - 3, b.amigo.y - 3, 12); }
    circulo(b.som.x, b.som.y, b.som.r, 1, true); circulo(b.som.x, b.som.y, b.som.r, 7); for (let k = -3; k <= 3; k++) { px(b.som.x - 2, b.som.y + k, 7); px(b.som.x + 2, b.som.y + k, 7); }
    if (!est.titulo) { desenharPrevia(est); desenharFolego(est); if (est.grudado && ui.toque !== false) { const pis = Math.floor(est.t * 5) % 2; circulo(b.pulo.x, b.pulo.y, b.pulo.r + 3 + pis, est.previa?.pode === false ? 8 : 10); } }
    // joystick
    if (est.anel && !(est.anel.solto && (est.painel || est.pesca || est.naRede || est.titulo))) desenharAnalogico(est);
    // fala
    ultimaFala = null;
    if (est.fala !== null && est.fala !== undefined) {
      // só no vão entre o miolo do analógico e os botões: em tela estreita a caixa afina, em vez de cobrir o que se toca
      const lado = ['pulo', 'canto', 'lingua', 'carta'].map((k) => b[k]).filter((q) => q && ui.toque !== false && q.y - q.r < H - 32 - (tela.margem?.b ?? 0)).map((q) => q.x - q.r - 4); est.vaoFala = [est.anel ? Math.round(est.anel.cx) + 14 : 8, Math.min(W - 8 - largTeclas(est), ...lado)];
      ultimaFala = C.fala(est, W, H); est.vaoFala = null; C.ocupa('fala', ultimaFala.x, ultimaFala.y, ultimaFala.w, ultimaFala.h);
    }
    if (est.perigo && ui.toque !== false) C.ocupa('botao', Math.min(b.pulo.x, W - 38) - 34, Math.min(b.pulo.y, H - 38) - 34, 69, 69);
    if (est.trofeu) C.trofeu(est.trofeu, W);
    if (est.aviso) C.aviso(est.aviso, W);   // antes dos balões: o aviso escolhe primeiro
    for (const b of est.baloes ?? []) if (b.m) { const l = Math.min(64, b.m * 0.8); C.rosto(b.sx - l / 2, b.sy + b.m * 0.1, l, Math.min(56, b.m * 0.65)); }   // m = quantos pontos da tela mede um metro ali
    // balões dos moradores: caixa branca com rabinho apontando para quem fala
    for (const b of est.baloes ?? []) {
      if (b.coaxo) {   // balão do coaxo: amarelo, pula ao aparecer e treme um pouquinho
        const t = b.idade ?? 0, pop = t < 0.12 ? t / 0.12 : 1, ls = largura2(b.texto) + 12 > W * 0.62 ? papel.quebrar(b.texto, W * 0.27) : [b.texto], w = Math.max(...ls.map((l) => largura2(l))) + 12, h = 5 + ls.length * 12;   // comprido demais: quebra em linhas
        const v = C.lugarCoaxo(b, w, h, teto); if (!v) continue; const x = v.x + (t < 0.4 ? Math.round(Math.sin(t * 60) * 1.5) : 0), y = v.y + Math.round((1 - pop) * 2);
        if (t > 0.04) { caixa(x, y, w, h, 10, 1); ls.forEach((l, i) => texto2(l, x + 6, y + 3 + i * 12, 1, null));
          const tx = Math.max(x + 4, Math.min(x + w - 5, Math.round(b.sx))); if (b.sy > y + h) for (let k = 0; k < 3; k++) for (let i = -2 + k; i <= 2 - k; i++) px(tx + i, y + h - 1 + k, Math.abs(i) === 2 - k ? 1 : 10); }
        continue;
      }
      C.balao(b, W, teto);
    }
    if (est.perigo) desenharRolar(est, W, H);
    if (est.menuChapeu) {
      const ops = est.menuChapeu, w = 92, h = ops.length * 10 + 17, x = W - w - 4, y = 26;
      papel.cartao(g, x, y, w, h, 'GUARDA-ROUPA');
      ops.forEach((o, i) => { const sel = o.id === est.chapeu; texto((sel ? '> ' : '  ') + o.nome, x + 5, y + 16 + i * 10, o.tem ? (sel ? 10 : 7) : 5, null); });
    }
  }
  const C = criarCartoes(tela, { simbolo, icone, circulo });   // menu, treino, capítulos e falas, em 2D
  C.noPC = () => ui.toque === false;
  return Object.assign(ui, { botoes, itens: C.itens, desenhar, noBotao, noMenu: C.noMenu, noAcao, noPedido, noPainel, texto, espera, cartao, cartoes: C, caixaFala: () => ultimaFala, quadros: C.quadros });
}
