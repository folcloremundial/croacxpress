// Vitória-régia. A face de cima é pintada pixel a pixel (pintarFolha): nervuras que saem do cabo e se bifurcam em arco até a
// beirada, redinha entre elas, gomos com luz de um lado, furinhos de inseto, manchas de folha velha e poças d'água.
// A malha é um prato ondulado com a beirada virada, verde por dentro e vermelha com costelas por fora. O corte aponta para +Z.
import * as THREE from 'three';
import { R, materialMundo } from './material.js';
import { peca, juntar, mat4, rng } from './geo.js';

export const TOPO_V = 0.045;   // altura do prato acima da água: é onde o sapo pisa
const RB = 0.75, CORTE = 0.13, N = 88, MEIA = 0.84;   // raio de base, meio ângulo do corte, pixels da textura e meia largura que ela cobre (m)
/** pinta uma folha. Devolve RGBA: R = par de cores (luz × 16 + sombra) de perto, G = de longe, B = 255 onde há furo */
export function pintarFolha(tipo) {
  const r = rng(900 + tipo * 37), px = new Uint8Array(N * N * 4), veia = new Float32Array(N * N), lado = new Int8Array(N * N), T = Math.PI * 2;
  const paraPix = (v) => (v / MEIA * 0.5 + 0.5) * N, marca = (x, z, w, f) => { const cx = paraPix(x), cz = paraPix(z); for (let j = Math.floor(cz - w); j <= cz + w; j++) for (let i = Math.floor(cx - w); i <= cx + w; i++) if (i >= 0 && j >= 0 && i < N && j < N && Math.hypot(i + 0.5 - cx, j + 0.5 - cz) <= w) veia[j * N + i] = Math.max(veia[j * N + i], f); };
  // nervuras: cada uma anda para fora curvando de leve e se divide em duas; quanto mais longe do cabo, mais fina
  const anda = (a, d, abre, nivel, curva) => {
    const fim = nivel === 0 ? 0.36 + r() * 0.07 : nivel === 1 ? 0.62 + r() * 0.08 : 0.98; let q = a;
    for (; d < fim; d += 0.006) { q += curva * 0.006 + 0.0022 * Math.sin(d * 37 + a * 5); if (Math.min(q, T - q) < CORTE + 0.03) return; marca(Math.sin(q) * d * RB, Math.cos(q) * d * RB, [1.02, 0.78, 0.6][nivel], [1, 0.8, 0.6][nivel]); }
    if (nivel < 2) for (const s of [-1, 1]) anda(q, d, abre / 2, nivel + 1, s * abre * (nivel ? 0.62 : 0.95) * (0.85 + r() * 0.3));
  };
  const V = 11, passo = (T - 2 * CORTE) / V; for (let k = 0; k < V; k++) anda(CORTE + (k + 0.5) * passo + (r() - 0.5) * 0.1, 0.04, passo, 0, (r() - 0.5) * 0.25);
  // redinha: arcos curtos ligando uma nervura à outra
  for (let k = 0; k < 64; k++) { const d = 0.3 + Math.sqrt(r()) * 0.62, a = CORTE + 0.1 + r() * (T - 2 * CORTE - 0.2), l = 0.09 + r() * 0.08; for (let u = 0; u <= 1; u += 0.06) { const q = a + (u - 0.5) * l / d, e = d + 0.03 * Math.sin(u * Math.PI); marca(Math.sin(q) * e * RB, Math.cos(q) * e * RB, 0.42, 0.35); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (const [a, b, f] of [[1, 1, 1], [1, 0, 0.6], [0, 1, 0.6], [-1, -1, -1], [-1, 0, -0.6], [0, -1, -0.6]]) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < N && J < N && veia[J * N + I] >= 0.55) s += f; } lado[j * N + i] = Math.sign(s); }
  const velha = tipo === 2, furos = [], manchas = [];
  for (let k = 0; k < (velha ? 9 : 4); k++) furos.push([r() * T, 0.4 + r() * 0.45, 0.012 + r() * 0.022]);
  for (let k = 0; k < (velha ? 7 : 2); k++) manchas.push([r() * T, 0.55 + r() * 0.4, 0.05 + r() * 0.08]);
  const perto = (l, x, z) => { let m = 9; for (const [a, d, e] of l) m = Math.min(m, Math.hypot(x - Math.sin(a) * d * RB, z - Math.cos(a) * d * RB) / e); return m; }, par = (l, s) => l * 16 + s;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = (j * N + i) * 4, x = ((i + 0.5) / N * 2 - 1) * MEIA, z = ((j + 0.5) / N * 2 - 1) * MEIA, d = Math.hypot(x, z) / RB, xad = (i + j) % 2, v = veia[j * N + i], L = lado[j * N + i], h = r();
    // gomo: lado da luz mais claro, lado da sombra pontilhado; perto da beirada a folha amarela ou avermelha
    let c = par(11, 3), longe = par(11, 3);
    if (v >= 0.75) { c = par(3, 1); longe = par(3, 1); } else if (v >= 0.55) { c = par(3, 1); longe = d > 0.62 && xad ? par(11, 3) : par(3, 1); } else if (v > 0) c = xad ? par(3, 3) : par(11, 3);
    else if (L < 0 && h < 0.24) c = par(10, 11); else if (L > 0 && xad) c = par(3, 1);
    else if (h < 0.035) c = par(3, 3); else if (h > 0.975) c = par(10, 11);
    if (d < 0.17 && v < 0.75) c = longe = xad ? par(10, 11) : par(11, 3); if (d < 0.05) c = longe = par(15, 4);
    if (d > 0.9 && v < 0.55) { const t = (d - 0.9) / 0.1; if (h < t * (velha ? 1 : 0.6)) c = velha ? par(9, 4) : par(3, 1); if (velha && h < t * 0.6) longe = par(9, 4); }
    const m = perto(manchas, x, z) + (h - 0.5) * 0.5, f = perto(furos, x, z);
    if (m < 0.55) c = longe = velha ? par(4, 2) : par(9, 4); else if (m < 1) c = velha ? par(9, 4) : xad ? par(10, 9) : c;
    if (f < 1.75 && f >= 1) c = par(9, 4);
    px[o] = c; px[o + 1] = longe; px[o + 2] = f < 1 && d > 0.2 ? 255 : 0; px[o + 3] = 255;
  }
  return px;
}
export const N_FOLHA = N, MEIA_FOLHA = MEIA, TIPOS_FOLHA = 3;
const mapas = [], mats = {};
function mapa(tipo) { if (!mapas[tipo]) { const t = mapas[tipo] = new THREE.DataTexture(pintarFolha(tipo), N, N); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; t.deTodos = true; } return mapas[tipo]; }
/** material da folha pintada. clareira: no Pântano */
export const materialFolha = (tipo = 0, clareira = false) => (mats[tipo + (clareira ? 'p' : '')] ??= materialMundo({ clareira, folha: { mapa: mapa(tipo), meia: MEIA } }));

/** superfície de anéis: pts(k, a) → [raio, y] do anel k no ângulo a */
function aneis(n, k0, k1, pts, a0, a1) {
  const P = [], v = (k, i) => { const a = a0 + (a1 - a0) * i / n, [d, y] = pts(k, a); return [Math.sin(a) * d, y, Math.cos(a) * d]; };
  for (let k = k0; k < k1; k++) for (let i = 0; i < n; i++) { const A = v(k, i), B = v(k, i + 1), C = v(k + 1, i), D = v(k + 1, i + 1); P.push(...A, ...C, ...B, ...B, ...C, ...D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g;
}
/** pétala: folhinha pontuda de quatro faces, em calha, saindo de (0, y) inclinada para fora */
function petala(comp, larg, abre) {
  const V = [[0, 0, 0], [larg * 0.8, comp * 0.35, 0.02], [larg, comp * 0.62, 0.035], [0, comp, 0], [-larg, comp * 0.62, 0.035], [-larg * 0.8, comp * 0.35, 0.02], [0, comp * 0.5, -0.012]], F = [[0, 1, 6], [1, 2, 6], [2, 3, 6], [3, 4, 6], [4, 5, 6], [5, 0, 6]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(F.flatMap((f) => f.flatMap((i) => { const [x, y, z] = V[i], k = y / comp, a = abre * (0.55 + 0.45 * k); return [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; })), 3)); return g;
}
/** malha no raio RB (0,75): para outro raio, escale (ver malhaVitoria). flor: 0 sem, 1 aberta, 2 botão */
export function pecasVitoria(flor = 0, reg = null, tipo = 0) {
  const L = [], q = (g, m, a, b = a) => L.push(peca(g, m, a, b, reg)), PI = Math.PI, a0 = CORTE, a1 = 2 * PI - CORTE, I = mat4();
  const onda = (a) => 1 + 0.018 * Math.sin(a * 5 + tipo * 2) + 0.012 * Math.sin(a * 11 + tipo), alto = (a) => { const f = Math.min(1, (a - a0) / 0.3, (a1 - a) / 0.3); return (0.085 + 0.02 * Math.sin(a * 3 + tipo * 1.7) + 0.009 * Math.sin(a * 17)) * (0.55 + 0.45 * f); };
  // prato: quase plano, subindo um tico no meio; o pé da beirada dobra para cima
  const D = [0.02, 0.3, 0.62, 0.95]; q(aneis(24, 0, 3, (k, a) => [RB * D[k] * (k === 3 ? onda(a) : 1), k === 3 ? 0.038 : TOPO_V - 0.002 * k], a0, a1), I, R.lirio);
  const dentro = (k, a) => (k ? [RB * (1.035 * onda(a)), 0.038 + alto(a)] : [RB * 0.95 * onda(a), 0.038]);
  q(aneis(32, 0, 1, dentro, a0, a1), I, R.junco);
  q(aneis(32, 0, 1, (k, a) => (k ? [RB * 1.035 * onda(a) + 0.004, 0.04 + alto(a)] : [RB * 0.985 * onda(a), -0.03]), a0, a1), I, R.caixa);
  q(aneis(32, 0, 1, (k, a) => [RB * 1.035 * onda(a) + (k ? 0.009 : -0.004), 0.043 + alto(a)], a0, a1), I, R.flRosa);   // fio claro da borda
  for (let k = 0; k < 26; k++) { const a = a0 + (k + 0.5) / 26 * (a1 - a0), h = alto(a); q(new THREE.BoxGeometry(0.012, h * 0.95, 0.012), mat4(Math.sin(a) * RB * 1.018 * onda(a), 0.01 + h * 0.5, Math.cos(a) * RB * 1.018 * onda(a), a, 1, 1, 1, 0.42), R.flVermelha); }   // costelas por fora
  for (const [d, a, e] of [[0.5, 1.4, 0.04], [0.62, 1.7, 0.024], [0.4, 4.4, 0.03], [0.78, 3.3, 0.022]]) q(new THREE.IcosahedronGeometry(e, 1), mat4(Math.sin(a + tipo) * RB * d, TOPO_V + 0.004, Math.cos(a + tipo) * RB * d, a, 1, 0.5, 1), R.gota);
  const fz = RB * 1.0;
  if (flor === 1) {   // do lado do corte, já fora do prato: não atrapalha quem pisa
    for (const [n, comp, larg, abre, y, g0, cor] of [[4, 0.2, 0.05, 1.5, 0.03, 0.4, R.capimMeio], [11, 0.25, 0.042, 1.3, 0.045, 0, R.nuvemViva], [10, 0.23, 0.038, 0.98, 0.055, 0.3, R.nuvemViva], [9, 0.2, 0.034, 0.66, 0.065, 0.1, R.flRosa], [7, 0.16, 0.028, 0.36, 0.07, 0.5, R.flRosa]]) for (let k = 0; k < n; k++) q(petala(comp, larg, abre), mat4(0, y, fz, g0 + k / n * 2 * PI), cor);
    q(new THREE.IcosahedronGeometry(0.036, 0), mat4(0, 0.13, fz), R.flAmarela); for (let k = 0; k < 6; k++) q(new THREE.ConeGeometry(0.009, 0.07, 3), mat4(Math.sin(k * 1.05) * 0.03, 0.16, fz + Math.cos(k * 1.05) * 0.03, k * 1.05, 1, 1, 1, 0.35), R.flAmarela);
  } else if (flor === 2) {
    q(new THREE.CylinderGeometry(0.016, 0.022, 0.2, 5), mat4(0, 0.07, fz), R.capimMeio); for (let k = 0; k < 4; k++) { q(petala(0.19, 0.045, 0.16), mat4(0, 0.15, fz, k * PI / 2), R.capimVivo); q(petala(0.23, 0.036, 0.08), mat4(0, 0.15, fz, k * PI / 2 + 0.78), R.flRosa); }
  }
  return juntar(L);
}
const geos = {};
/** a vitória-régia pronta para pôr na cena */
export function malhaVitoria(r = RB, flor = 0, tipo = 0, { reg = null, clareira = false } = {}) {
  const k = `${flor}-${tipo}-${reg ? 'r' : ''}`, m = new THREE.Mesh(geos[k] ??= Object.assign(pecasVitoria(flor, reg, tipo), { deTodos: true }), materialFolha(tipo, clareira)); m.scale.setScalar(r / RB); return m;
}
