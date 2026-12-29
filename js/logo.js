// O logotipo "CroacXpress", o mesmo do trailer: letra própria, desenhada por traços gordos de pincel (distância até o traço), pintada
// em pixel nas 16 cores. O "o" é um olho de sapo que pisca; o "X" é um carimbo postal com rastro. Desenhado uma vez por tamanho.
const { PAL } = window.__papel;
const arco = (cx, cy, rx, ry, a0, a1, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
// largura e traços (y para cima, a partir da linha de base)
const LETRAS = { C: [28, [arco(16, 18.5, 11, 14.5, 48, 312)]], r: [18, [[[5, 4.5], [5, 21.5]], [[5, 14], [7.5, 19], [13, 21.5]]]], o: [27, [arco(13.5, 13, 8.8, 8.8, 0, 360)]], a: [28, [arco(13, 13, 8.5, 8.8, 0, 360), [[22, 21.5], [22, 4.5]]]], c: [24, [arco(13.5, 13, 8.8, 8.8, 48, 312)]],
  X: [44, [[[2, -7], [16, 11], [27, 27], [41, 47]], [[6, 38], [20, 19], [37, -3]]]], p: [28, [arco(14, 13, 8.5, 8.8, 0, 360), [[5, 21.5], [5, -9]]]], e: [27, [[[5, 13], [21.6, 13]], arco(13.5, 13, 8.8, 8.8, 0, 306)]], s: [23, [[[17.5, 19], [12.5, 21.7], [7, 19.6], [7, 15.6], [12, 13], [17, 10.6], [17.2, 6.6], [12, 4.3], [5.8, 6.6]]]] };
const NOME = [...'CroacXpress'], LARGURA = NOME.reduce((t, l) => t + LETRAS[l][0] + 1.13, 0) + 10, CLARO = { 11: 10, 3: 11, 10: 7, 8: 14, 2: 8, 15: 7, 9: 10 };
const dist = (L, x, y) => { let m = 1e4; for (const l of L) for (let i = 0; i + 1 < l.length; i++) { const ax = l[i][0], ay = l[i][1], bx = l[i + 1][0] - ax, by = l[i + 1][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1))), u = x - ax - bx * t, v = y - ay - by * t; m = Math.min(m, u * u + v * v); } return Math.sqrt(m); };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(x & 3) + (y & 3) * 4] + 0.5) / 16;
const prontos = {};

/** o logo na largura pedida (px lógicos); y em desenhar = linha de base das letras */
export function criarLogo(larg) {
  if (prontos[larg]) return prontos[larg];
  const E = larg / LARGURA, k0 = Math.min(1, E), fora = Math.max(3, Math.round(4 * k0)), M = Math.ceil(7 * k0) + 4, base = Math.ceil(50 * E) + M, H = base + Math.ceil(16 * E) + M; let x = 5 * E;
  const G = NOME.map((l, i) => {
    const [w, T] = LETRAS[l], eX = l === 'X', R = eX ? 6.4 : 4.7, W = Math.ceil(w * E) + M * 2, camada = [0, 1, 2].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }), g = camada.map((c) => c.getContext('2d'));
    const calc = (px, py) => (dist(T, (px - M) / E, (base - py) / E) - R) * E, D = new Float32Array(W * (H + 4)); for (let py = 0; py < H + 4; py++) for (let px = 0; px < W; px++) D[px + py * W] = calc(px, py - 4);
    const d0 = (px, py) => D[px + (py + 4) * W], cor = (k, px, py, c) => { g[k].fillStyle = PAL[c]; g[k].fillRect(px, py, 1, 1); }, fundo = Math.max(2, Math.round(4 * k0));
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const d = d0(px, py), d3 = Math.min(d, d0(px, py - fundo), d0(px, py - (fundo >> 1))); if (d3 < fora) cor(0, px, py, d3 < fora - 1.3 ? 1 : 7); if (d3 < 1.1) cor(1, px, py, eX ? 2 : 1); else continue;
      if (d > 0) { if (d3 < 0) cor(1, px, py, eX ? 2 : 3); continue; }
      const luz = (calc(px - 1.5, py - 2) - d), u = (base - py) / E / (eX ? 40 : 24), b = bay(px, py); let c = eX ? 8 : 11;
      if (luz > 0.75 && d > -2.4) c = eX ? 15 : 10; else if (luz < -0.9 && d > -2.1) c = eX ? 2 : 3; else if (b > u * 1.7 + 0.35) c = eX ? 2 : 3; else if (eX && b < (u - 0.62) * 1.6) c = 9;
      cor(1, px, py, c); cor(2, px, py, CLARO[c]);
    }
    if (l === 'o') { const cx = M + 13.5 * E, cy = base - 13 * E, r0 = 7 * E; for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { const r = Math.hypot(px - cx, py - cy); if (r < r0) { cor(1, px, py, r > r0 - 1.1 ? 1 : py < cy - 2 * E ? 10 : 9); g[2].clearRect(px, py, 1, 1); } } }
    const q = { l, camada, W, x: Math.round(x - M), y: -Math.round(5 * E * Math.sin((i + 0.5) / 11 * Math.PI)) }; x += (w + 1.13) * E; return q;
  });
  /** cx = centro; sobe(i) = deslocamento da letra; f = segundos desde a batida do X (o carimbo abre atrás dele); pisca = pálpebra do "o" (0 a 1); luz = x da faixa de brilho */
  const desenhar = (g, cx, y, { sobe = () => 0, f = 9, pisca = 0, luz = -99 } = {}) => {
    const x0 = Math.round(cx - larg / 2), X = G[5], xc = x0 + X.x + M + 22 * E, yc = y + X.y - 21 * E, u = Math.max(0, Math.min(1, f / 0.32)), ret = (px, py, w, h) => g.fillRect(Math.round(px), Math.round(py), w, h);
    if (u > 0) {
      g.fillStyle = PAL[15]; for (const [r, w] of [[47 * E, 2], [42 * E, 1]]) for (let a = 0; a < 6.283 * Math.min(1, u * 1.2); a += 0.8 / r) if (Math.sin(a * 17) + Math.sin(a * 41) > -1.25) ret(xc + Math.cos(a - 2) * r, yc + Math.sin(a - 2) * r, w, w);
      for (let k = 0; k < 4; k++) for (let i = 0; i < 100 * E * u; i++) if ((i * 7 + k * 13) % 31 > 3) ret(xc + 46 * E + i, yc - 27 * E + k * 6 * E + 2.2 * Math.sin(i * 0.17 / E), 1, k0 > 0.7 ? 2 : 1);
    }
    for (const k of [0, 1]) for (const [i, q] of G.entries()) if (i !== 5) g.drawImage(q.camada[k], x0 + q.x, y - base + q.y + sobe(i));
    for (const k of [0, 1]) g.drawImage(X.camada[k], x0 + X.x, y - base + X.y + sobe(5));
    for (const [i, q] of G.entries()) { const a = Math.round(luz - q.x); if (a > -9 && a < q.W) { const s = Math.max(0, a), w = Math.min(q.W, a + 9) - s; if (w > 0) g.drawImage(q.camada[2], s, 0, w, H, x0 + q.x + s, y - base + q.y + sobe(i), w, H); } }
    const o = G[2], ox = Math.round(x0 + o.x + M + 13.5 * E), oy = Math.round(y - 13 * E + o.y + sobe(2)), r = Math.round(7 * E);
    if (pisca > 0.02) { for (let py = -r; py <= r; py++) for (let px = -r; px <= r; px++) if (Math.hypot(px, py) < r && py < -r + (2 * r + 1) * pisca) { g.fillStyle = PAL[Math.abs(py - 2 + px * px * 0.05) < 1 && pisca > 0.8 ? 1 : px + py < -4 ? 10 : 11]; g.fillRect(ox + px, oy + py, 1, 1); } }
    else { const a = Math.max(2, Math.round(4 * E)); g.fillStyle = PAL[0]; g.fillRect(ox - a, oy - 1, a * 2 + 1, 3); g.fillRect(ox - a + 1, oy - 2, a * 2 - 1, 5); g.fillStyle = PAL[7]; g.fillRect(ox - a + 1, oy - 2, 2, 2); }
    return { ox, oy };
  };
  return (prontos[larg] = { desenhar, E, topo: Math.round(50 * E) });
}
