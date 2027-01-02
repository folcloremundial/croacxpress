// O que se vê da direção por pistas: a bússola no alto (faixa fina, só N, L, S e O, o envelope e os "?"), a carta com o desenho do lugar, o mapa do
// carteiro com a névoa e as figuras dos mistérios. Tudo em pixel, só com a paleta do jogo. As contas vêm prontas de pistas.js.
import { MAPAS, MEIA_VISTA, naFaixa, azimute, lado } from './pistas-dados.js';
import { altura, distRio, LAGOA, BOSQUE } from './terreno.js';

const P = window.__papel, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (B4[(x & 3) + (y & 3) * 4] + 0.5) / 16;
const VENTO = [['N', 0], ['L', Math.PI / 2], ['S', Math.PI], ['O', -Math.PI / 2]], R = Math.round, lim = (v, a, b) => Math.max(a, Math.min(b, v));
const CRUZ = { N: 'N', L: 'E', S: 'S', O: 'W' }, letra = (l) => (window.__idioma?.lang === 'en' ? CRUZ[l] : l);
export const ALTO = 13;
let zonaDica = null;
/** largura da faixa nesta tela */
export const larguraBussola = (W) => { const w = Math.min(126, Math.max(84, R(W * 0.42))); return w - (w % 2 === 0 ? 1 : 0); };
/** o dedo caiu no vaga-lume da dica? a área é maior que o desenho */
export const naDica = (p) => !!zonaDica && p.x >= zonaDica.x - 4 && p.x <= zonaDica.x + 17 && p.y >= zonaDica.y - 5 && p.y <= zonaDica.y + 18;
export const semBussola = () => { zonaDica = null; };
const VAGA = ['..1.1..', '...1...', '.77177.', '7771777', '..222..', '..333..', '...3...'], ponto = (g, x, y, c) => P.ret(g, x, y, 1, 1, c);
/** b: { olhar, alvo: { az, icone, carta, alto }, mist: [{ az, larg, fixo }], dica, guia, chama }. Devolve a caixa ocupada */
export function desenharBussola(g, b, x, y, w, t, icone) {
  const h = ALTO, wb = b.dica ? w - 15 : w, meio = x + (wb >> 1), meia = (wb - 13) / 2, em = (k) => meio + R(k * meia), css = P.PAL;
  g.globalAlpha = 0.72; P.ret(g, x + 1, y, wb - 2, h, 1); P.ret(g, x, y + 1, wb, h - 2, 1); g.globalAlpha = 1; P.ret(g, x + 1, y + h - 1, wb - 2, 1, 13);
  // tracinhos de 15 em 15 graus, menores nas beiradas; as quatro letras
  for (let k = 0; k < 24; k++) { if (k % 6 === 0) continue; const q = naFaixa(k * Math.PI / 12, b.olhar); if (!q.fora) P.ret(g, em(q.k), y + h - (k % 3 === 0 ? 4 : 3), 1, k % 3 === 0 ? 3 : 2, Math.abs(q.k) > 0.8 ? 13 : 6); }
  for (const [l, az] of VENTO) { const q = naFaixa(az, b.olhar); if (q.fora) continue; const s = letra(l), cx = em(q.k); P.texto(g, s, cx - 1, y + h - 7, 0, { cru: true }); P.texto(g, s, cx - 1, y + h - 8, l === 'N' ? 10 : Math.abs(q.k) > 0.9 ? 13 : 7, { cru: true }); }
  P.ret(g, meio, y, 1, 2, 7);
  // mistérios: uma mancha pontilhada que aperta com as pistas; bem perto, só o "?"
  for (const m of b.mist) {
    const q = naFaixa(m.az, b.olhar), cx = em(q.k), l = m.larg / MEIA_VISTA * meia; if (l > 1) for (let i = Math.max(x + 1, R(cx - l)); i <= Math.min(x + wb - 2, R(cx + l)); i++) { const f = 1 - Math.abs(i - cx) / (l + 1); for (let j = 0; j < 4; j++) if (bayer(i, j) < f * 0.75) ponto(g, i, y + 1 + j, m.fixo ? 14 : 13); }
    const c = m.fixo || l <= 1 ? 14 : 6, yy = y + 1 + (l > 1 ? 0 : R(Math.sin(t * 4))); P.texto(g, '?', cx - 1, yy + 1, 0, { cru: true }); P.texto(g, '?', cx - 1, yy, c, { cru: true });
  }
  // o destino: um envelopinho que desliza; atrás do sapo, encosta na borda
  if (b.alvo) {
    const q = naFaixa(b.alvo.az, b.olhar), cx = em(q.k), yy = y + 2 + (q.fora ? 0 : Math.abs(q.k) < 0.08 ? R(Math.sin(t * 5) * 0.6) : 0);
    if (b.alvo.icone) { P.ret(g, cx - 5, yy - 1, 11, 9, 0); icone(b.alvo.icone, cx - 3, yy, 10); }
    else { P.ret(g, cx - 5, yy - 1, 11, 8, 0); P.ret(g, cx - 4, yy, 9, 6, q.fora ? 15 : 7); for (let k = 0; k < 4; k++) { ponto(g, cx - 4 + k, yy + R(k * 0.8), q.fora ? 4 : 13); ponto(g, cx + 4 - k, yy + R(k * 0.8), q.fora ? 4 : 13); } P.ret(g, cx - 1, yy + 2, 3, 2, b.alvo.carta ? 8 : 9); ponto(g, cx, yy + 2, b.alvo.carta ? 14 : 10); }
    if (b.alvo.alto) { const s = b.alvo.alto, by = s > 0 ? yy - 3 : yy + 8; P.ret(g, cx - 1, by + (s > 0 ? 1 : 0), 3, 1, 10); ponto(g, cx, by + (s > 0 ? 0 : 1), 10); }
  }
  // o vaga-lume da dica, colado na ponta: pisca quando a pessoa parece perdida
  zonaDica = null; if (b.dica) { const bx = x + w - 13, acesa = b.guia || b.chama && Math.floor(t * 3) % 2; P.ret(g, bx, y, 13, h, 1); P.ret(g, bx, y + h - 1, 13, 1, acesa ? 10 : 13); VAGA.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && ponto(g, bx + 3 + i, y + 3 + j, c === '1' ? 13 : c === '7' ? (acesa ? 7 : 6) : c === '2' ? (acesa ? 10 : 9) : acesa ? 7 : 10))); zonaDica = { x: bx, y }; }
  return { x, y, w, h };
}

// ── o desenho do lugar na carta: uma foto do próprio jogo, reduzida a quatro lápis ──
const PAPEL = [255, 241, 232], TINTA = [126, 37, 83], CORES = P.PAL.map((q) => [1, 3, 5].map((a) => parseInt(q.slice(a, a + 2), 16)));
/** px: Uint8Array RGBA (de baixo para cima), w×h, tirada E vezes maior → canvas pronto para colar no papel: cada bloco vira um ponto na cor da paleta mais perto,
 *  com contorno de tinta onde a forma muda e a beirada sumindo no papel, como lápis de cor */
export function rabisco(px, w, h, E) {
  const W = w / E, H = h / E, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), m = new Float32Array(W * H * 3); let a = 255, b = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 3; for (let v = 0; v < E; v++) for (let u = 0; u < E; u++) { const k = ((h - 1 - j * E - v) * w + i * E + u) * 4; for (let q = 0; q < 3; q++) m[o + q] += px[k + q] / (E * E); } const l = m[o] * 0.3 + m[o + 1] * 0.59 + m[o + 2] * 0.11; a = Math.min(a, l); b = Math.max(b, l); }
  const ganho = lim(205 / (b - a + 1), 1, 3), L = (i, j) => { const o = (lim(j, 0, H - 1) * W + lim(i, 0, W - 1)) * 3; return ((m[o] * 0.3 + m[o + 1] * 0.59 + m[o + 2] * 0.11) - a) * ganho; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const o = (j * W + i) * 3, k = (j * W + i) * 4, q = [0, 1, 2].map((v) => (m[o + v] - a) * ganho * 0.86 + 44 + (bayer(i, j) - 0.5) * 20); let bom = 7, nota = 1e9; CORES.forEach((v, n) => { const d = (v[0] - q[0]) ** 2 * 0.3 + (v[1] - q[1]) ** 2 * 0.59 + (v[2] - q[2]) ** 2 * 0.11 + (n === 0 ? 9e3 : 0); if (d < nota) { nota = d; bom = n; } });
    const traco = Math.abs(L(i + 1, j) - L(i - 1, j)) + Math.abs(L(i, j + 1) - L(i, j - 1)) > 128, borda = Math.min(i, j, W - 1 - i, H - 1 - j); im.data.set(borda < 4 && bayer(i + 1, j) > (borda + 0.5) / 4 ? PAPEL : traco ? TINTA : CORES[bom], k); im.data[k + 3] = 255;
  } g.putImageData(im, 0, 0); return c;
}
const botao = (g, z, s, x, y, w, f, cor = 10) => { P.bloco(g, x, y, w, 14, cor); P.centro(g, s, x + w / 2, y + 4, 1); z.push({ tipo: 'f', f, x: x - 2, y: y - 2, w: w + 4, h: 18 }); };
const fechar = (g, z, W, x, y, w) => { P.bloco(g, x + w - 14, y + 1, 12, 12, 8); P.texto(g, 'X', x + w - 9, y + 4, 7); z.push({ tipo: 'fechar', x: x + w - 18, y: y - 4, w: 24, h: 22 }); };
/** a carta aberta: o desenho, para quem é e o endereço dito com graça. d: { nome, texto, foto, outras, longe, trocar(), mapa() } */
export function telaCarta(dados) {
  return { titulo: 'A CARTA', semMoedas: true, montar: () => [], desenha(g, W, H, Z) {
    const d = dados(), w = Math.min(W - 16, 256), deita = W > H, txt = P.quebrar(d.texto, deita ? w - 122 : w - 24), fw = d.foto?.width ?? 0, fh = d.foto?.height ?? 0, h = deita ? Math.max(fh + 38, txt.length * 8 + 58) : 38 + fh + txt.length * 8 + 26, x = (W - w) >> 1, y = Math.max(6, (H - h - 22) >> 1);
    P.ret(g, x - 1, y - 1, w + 2, h + 2, 0); P.ret(g, x, y, w, h, 7); P.ret(g, x, y + h - 2, w, 2, 15); for (let i = 0; i < w; i += 4) P.ret(g, x + i, y, Math.min(4, w - i), 3, i % 8 ? 12 : 8); P.pontilhado(g, x + w - 5, y + 4, 4, h - 8, 15); P.pontilhado(g, x + 1, y + 4, 3, h - 8, 15);   // a borda de correio aéreo
    fechar(g, Z, W, x, y + 4, w); P.texto(g, 'PARA:', x + 10, y + 10, 4); P.texto(g, d.nome, x + 10, y + 18, 2); let fx = x + 10, fy = y + 29; if (d.foto) { if (!deita) fx = x + ((w - fw) >> 1); P.ret(g, fx - 2, fy - 2, fw + 4, fh + 4, 4); P.ret(g, fx - 1, fy - 1, fw + 2, fh + 2, 7); g.drawImage(d.foto, fx, fy); for (const [a, b] of [[-3, -3], [fw - 2, -3]]) { P.ret(g, fx + a, fy + b, 5, 4, 10); P.ret(g, fx + a, fy + b + 3, 5, 1, 9); } }
    const tx = deita && d.foto ? fx + fw + 8 : x + 12, ty = deita ? y + 29 : fy + fh + 9; txt.forEach((l, i) => P.texto(g, l, tx, ty + i * 8, 1)); P.texto(g, d.lado, tx, ty + txt.length * 8 + 3, 4);
    const bs = [['VER O MAPA', d.mapa, 12], ...(d.outras > 1 ? [['OUTRA CARTA', d.trocar, 10]] : [])], bw = Math.min(84, (w - 8) / bs.length - 4); bs.forEach(([s, f, c], i) => botao(g, Z, s, R(x + w / 2 + (i - bs.length / 2) * (bw + 6) + 3), y + h + 5, bw, f, c));
  } };
}

// ── o mapa do carteiro ──
/** ruído macio, para a névoa não repetir desenho */
const pingo = (i, j) => { const h = Math.imul(i * 374761393 + j * 668265263 ^ 0x5bd1, 1274126177); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const novelo = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return (pingo(a, b) * (1 - s) + pingo(a + 1, b) * s) * (1 - t) + (pingo(a, b + 1) * (1 - s) + pingo(a + 1, b + 1) * s) * t; };
const chao = {};   // por zona e tamanho: o terreno pintado uma vez só
function terreno(zona, n, trilhas) {
  const k = zona + n; if (chao[k]) return chao[k]; const M = MAPAS[zona], e = M.lado / n, v = new Uint8Array(n * n), bosque = zona === 'bosque';
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = M.x0 + (i + 0.5) * e, z = M.z0 + (j + 0.5) * e, y = altura(x, z), luz = y - altura(x - e, z - e), b = bayer(i, j); let c;
    if (bosque) { const d = Math.hypot(x - BOSQUE.x, z - BOSQUE.z); c = d > 34 ? 0 : y < -1 ? 12 : d > 30 ? (b < 0.5 ? 1 : 3) : luz > 0.35 ? 11 : b < 0.16 ? 1 : 3; }
    else if (distRio(x, z) < 1.9) c = 12; else if (Math.hypot(x - LAGOA.x, z - LAGOA.z) < 21 && y < -1.1) c = Math.hypot(x - LAGOA.x, z - LAGOA.z) < 15 && b < 0.5 ? 1 : 12;
    else { const alto = y > 15 ? 6 : y > 9 ? 5 : z > 32 ? 11 : z > -18 ? 11 : 3, sombra = { 6: 13, 5: 1, 11: 3, 3: 1 }[alto]; c = luz < -0.45 * e ? sombra : luz < -0.12 * e ? (b < 0.5 ? sombra : alto) : alto; if (alto === 11 && b < 0.07) c = 3; }
    v[j * n + i] = c;
  }
  for (const [ax, az, bx, bz] of trilhas ?? []) { const p = Math.ceil(Math.hypot(bx - ax, bz - az) / e * 1.5) + 1; for (let q = 0; q <= p; q++) { const i = Math.floor((ax + (bx - ax) * q / p - M.x0) / e), j = Math.floor((az + (bz - az) * q / p - M.z0) / e); if (i >= 0 && j >= 0 && i < n && j < n && v[j * n + i] !== 12) v[j * n + i] = 15; } }
  return (chao[k] = v);
}
const CASINHA = ['..8..', '.888.', '88888', '.747.', '.747.'], FLAG = ['.88', '.88', '.5.', '.5.'], CARTA5 = ['77777', '7d7d7', '77877', '77777'], ESTRELA = ['..a..', 'aaaaa', '.aaa.', '.a.a.'];
const selo = (g, D, x, y) => { const w = D[0].length, h = D.length; P.ret(g, x - 1 - (w >> 1), y - 1 - (h >> 1), w + 2, h + 2, 0); D.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && ponto(g, x - (w >> 1) + i, y - (h >> 1) + j, parseInt(c, 16)))); };
/** d(): { zona, visto, sapo: {x, z, rumo}, alvo, nomeAlvo, casas, lugares, placas, trilhas, correio, lista, feitos, total, fixar(id), figuras(), carta() | null, t } */
export function telaMapa(dados) {
  let neve = null, chave = '';
  return { titulo: 'MAPA DO CARTEIRO', semMoedas: true, montar: () => [], desenha(g, W, H, Z) {
    const d = dados(), x0 = 6, y0 = 6, w = W - 12, h = H - 12, deita = W > H * 1.05; P.cartao(g, x0, y0, w, h, 'MAPA DO CARTEIRO'); fechar(g, Z, W, x0, y0, w);
    const n = Math.max(60, Math.min(deita ? h - 24 : w - 10, deita ? Math.round(w * 0.56) : Math.round(h * 0.56))), mx = deita ? x0 + 5 : x0 + ((w - n) >> 1), my = y0 + 18, M = MAPAS[d.zona];
    const C = d.zona && d.visto ? 1 : 0; if (C) {
      const k = d.zona + n + '|' + d.visto.reduce((a, v, i) => (a * 31 + v * (i + 1)) % 1000003, 7); if (k !== chave) {
        chave = k; const V = terreno(d.zona, n, d.trilhas), c = (neve ??= document.createElement('canvas')); c.width = c.height = n; const q = c.getContext('2d'), im = q.createImageData(n, n), cor = P.PAL.map((s) => [1, 3, 5].map((a) => parseInt(s.slice(a, a + 2), 16))), ve = (i, j) => (i < 0 || j < 0 || i >= M.n || j >= M.n ? 0 : d.visto[j * M.n + i]);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * M.n - 0.5, v = (j + 0.5) / n * M.n - 0.5, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, s = (ve(a, b) * (1 - fu) + ve(a + 1, b) * fu) * (1 - fv) + (ve(a, b + 1) * (1 - fu) + ve(a + 1, b + 1) * fu) * fv, nuvem = novelo(i * 0.055, j * 0.085) * 0.65 + novelo(i * 0.13 + 40, j * 0.2) * 0.35, c2 = s > 0.28 + bayer(i, j) * 0.34 ? V[j * n + i] : nuvem > 0.53 + bayer(i, j) * 0.14 ? 6 : 13; im.data.set(cor[c2], (j * n + i) * 4); im.data[(j * n + i) * 4 + 3] = 255; } q.putImageData(im, 0, 0);
      }
      P.ret(g, mx - 2, my - 2, n + 4, n + 4, 0); P.ret(g, mx - 1, my - 1, n + 2, n + 2, 15); g.drawImage(neve, mx, my); const px = (x) => mx + R((x - M.x0) / M.lado * n), py = (z) => my + R((z - M.z0) / M.lado * n), ve = (x, z) => { const i = Math.floor((x - M.x0) / M.lado * M.n), j = Math.floor((z - M.z0) / M.lado * M.n); return d.visto[j * M.n + i]; };
      g.save(); g.beginPath(); g.rect(mx, my, n, n); g.clip();
      const mancha = (x, z, r, c, s) => { const a = px(x), b = py(z), q = r / M.lado * n; for (let j = -Math.ceil(q); j <= q; j++) for (let i = -Math.ceil(q); i <= q; i++) { const e = Math.hypot(i, j) / q; if (e < 1 && (e > 0.84 || bayer(a + i, b + j) < 0.34)) ponto(g, a + i, b + j, c); } if (s) { P.ret(g, a - 3, b - 4, 7, 9, 0); P.texto(g, s, a - 1, b - 2, 7); } };
      for (const p of d.placas ?? []) if (ve(p.x, p.z)) { P.ret(g, px(p.x), py(p.z) - 2, 1, 4, 4); P.ret(g, px(p.x), py(p.z) - 2, 3, 2, 9); }
      for (const l of d.lugares ?? []) selo(g, FLAG, px(l.x), py(l.z)); for (const c of d.casas ?? []) if (ve(c.x, c.z)) selo(g, CASINHA, px(c.x), py(c.z)); if (d.correio && ve(d.correio.x, d.correio.z)) selo(g, CARTA5, px(d.correio.x), py(d.correio.z));
      for (const m of d.lista) { if (m.zona !== d.zona) continue; if (m.feito) selo(g, ESTRELA, px(m.x), py(m.z)); else { const r = [22, 15, 9][Math.min(2, m.n - 1 + (m.n >= m.de ? 1 : 0))] * (d.zona === 'bosque' ? 0.45 : 1), e = m.nome.length * 1.7; mancha(m.x + Math.sin(e) * r * 0.5, m.z + Math.cos(e) * r * 0.5, r, m.fixo ? 14 : 2, '?'); } }
      if (d.alvo) { const e = d.nomeAlvo.length * 2.3, r = d.zona === 'bosque' ? 6 : 15, a = d.alvo.x + Math.sin(e) * r * 0.45, b = d.alvo.z + Math.cos(e) * r * 0.45; mancha(a, b, r, 8, null); selo(g, CARTA5, px(a), py(b) + R(Math.sin(d.t * 3) * 0.7)); }
      const sx = lim(px(d.sapo.x), mx + 3, mx + n - 4), sy = lim(py(d.sapo.z), my + 3, my + n - 4), dx = Math.sin(d.sapo.rumo), dz = Math.cos(d.sapo.rumo); P.ret(g, sx - 2, sy - 2, 5, 5, 0); P.ret(g, sx - 1, sy - 1, 3, 3, Math.floor(d.t * 3) % 2 ? 11 : 7); for (let k = 2; k < 5; k++) ponto(g, sx + R(dx * k), sy + R(dz * k), 7); g.restore();
      P.texto(g, letra('N'), mx + (n >> 1) - 1, my + 3, 0, { cru: true }); P.texto(g, letra('N'), mx + (n >> 1) - 1, my + 2, 10, { cru: true });
    } else { P.painel(g, mx, my, n, n, 1); P.quebrar('AQUI O MAPA É SÓ NEBLINA. O CAMINHO ESTÁ NA BÚSSOLA.', n - 20).forEach((l, i) => P.centro(g, l, mx + n / 2, my + (n >> 1) - 10 + i * 9, 6)); }
    // à direita (ou embaixo): os mistérios que já deram pista
    const lx = deita ? mx + n + 8 : x0 + 6, lw = x0 + w - lx - 6; let ly = deita ? my : my + n + 8; const fim = y0 + h - 22; P.texto(g, `MISTÉRIOS ${d.feitos}/${d.total}`, lx, ly, 10); ly += 10;
    if (!d.lista.length) P.quebrar('NENHUMA PISTA AINDA. REPARE EM BRILHOS, PEGADAS, BILHETES E BARULHOS ESTRANHOS.', lw).forEach((l, i) => ly + i * 8 < fim && P.texto(g, l, lx, ly + i * 8, 6));
    const L = [...d.lista].sort((a, b) => a.feito - b.feito); for (const m of L) { if (ly + 14 > fim) break; const s = P.quebrar(m.nome, lw - 26)[0]; if (m.feito) { selo(g, ESTRELA, lx + 3, ly + 5); P.texto(g, s, lx + 10, ly + 3, 6); } else { P.texto(g, '?', lx + 2, ly + 3, m.fixo ? 14 : 13); P.texto(g, s, lx + 10, ly + 3, 7); for (let k = 0; k < m.de; k++) P.ret(g, lx + 10 + k * 5, ly + 10, 3, 2, k < m.n ? 10 : 5); P.bloco(g, lx + lw - 15, ly, 15, 11, m.fixo ? 14 : 13); P.texto(g, m.fixo ? 'X' : '+', lx + lw - 9, ly + 2, 1); Z.push({ tipo: 'f', f: () => d.fixar(m.id), x: lx - 2, y: ly - 1, w: lw + 4, h: 14 }); } ly += 15; }
    const bs = [...(d.carta ? [['A CARTA', d.carta, 10]] : []), ['FIGURAS', d.figuras, 14]], bw = Math.min(64, (lw - 4) / bs.length - 3); bs.forEach(([s, f, c], i) => botao(g, Z, s, R(lx + i * (bw + 5)), y0 + h - 19, R(bw), f, c));
  } };
}
export const ladoDe = (a, sapo) => lado(a.x - sapo.x, a.z - sapo.z); export { azimute };
