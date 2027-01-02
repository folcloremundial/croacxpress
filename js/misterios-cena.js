// As peças 3D da direção por pistas: placas das encruzilhadas, as pistas no chão, os seis mistérios novos e o vaga-lume que guia.
// Tudo na paleta do jogo (material do mundo: duas cores por face, xadrez só na passagem). Cada peça nasce com a base no zero e a frente para +z.
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

const PI = Math.PI, sen = Math.sin, cosn = Math.cos;
const B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n, aberto = false, de = 0, arco = PI * 2) => new THREE.CylinderGeometry(a, b, h, n, 1, aberto, de, arco), I = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), N = (r, h, n) => new THREE.ConeGeometry(r, h, n), T = (r, t, n, m, arc) => new THREE.TorusGeometry(r, t, n, m, arc), D = (r) => new THREE.DodecahedronGeometry(r, 0), E = (r, n, m) => new THREE.SphereGeometry(r, n, m);
const pilha = () => {
  const L = [], q = (g, m, c) => { L.push(peca(g, m, R[c], R[c], () => 4)); return q; }; q.feito = () => juntar(L);
  q.vara = (a, b, r0, r1, n, c) => { const A = new THREE.Vector3(...a), Z = new THREE.Vector3(...b), d = Z.clone().sub(A); return q(C(r1, r0, d.length(), n), new THREE.Matrix4().compose(A.clone().add(Z).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c); }; return q;
};
const capim = (q, x, z, s = 1, y = 0) => { for (let k = 0; k < 4; k++) q(N(0.035 * s, 0.3 * s, 3), mat4(x + 0.07 * s * sen(k * 1.7), y + 0.12 * s, z + 0.07 * s * cosn(k * 1.7), k, 1, 1, 1, 0.25 * cosn(k * 1.7), -0.25 * sen(k * 1.7)), k % 2 ? 'junco' : 'copaViva'); };
const cogu = (q, x, z, s = 1, y = 0, c = 'chapeu') => { q(C(0.045 * s, 0.06 * s, 0.16 * s, 6), mat4(x, y + 0.08 * s, z), 'flBranca')(new THREE.SphereGeometry(0.13 * s, 8, 3, 0, 7, 0, PI / 2), mat4(x, y + 0.14 * s, z, 0, 1, 0.85, 1), c); for (let k = 0; k < 4; k++) q(B(0.035 * s, 0.02 * s, 0.035 * s), mat4(x + 0.08 * s * sen(k * 1.6), y + 0.22 * s, z + 0.08 * s * cosn(k * 1.6), k * 1.6, 1, 1, 1, 0.5), 'flBranca'); };
/** rostinho: olhos fechados ou abertos, bochecha e boca. z = a frente */
const rosto = (q, y, z, s, dorme) => { for (const l of [-1, 1]) { if (dorme) q(B(0.08 * s, 0.022 * s, 0.02), mat4(l * 0.11 * s, y, z, 0, 1, 1, 1, 0, l * 0.3), 'escuro'); else q(B(0.055 * s, 0.085 * s, 0.02), mat4(l * 0.11 * s, y + 0.01 * s, z), 'escuro')(B(0.022 * s, 0.026 * s, 0.012), mat4(l * 0.11 * s - 0.01 * s, y + 0.032 * s, z + 0.012), 'flBranca'); q(B(0.055 * s, 0.03 * s, 0.014), mat4(l * 0.185 * s, y - 0.055 * s, z - 0.012), 'petala'); } q(B(0.06 * s, 0.02 * s, 0.018), mat4(0, y - 0.065 * s, z), 'flVermelha'); };

// ── placas: um emblema de 5×5 pixels por destino, recortado nas duas faces da tábua ──
const EMBLEMA = {
  lesma: ['petala', '.###. #...# #.### #.#.. .###.'], tatu: ['casco', '..... .###. ##### #.#.# #.#.#'], tartaruga: ['lirio', '.###. #.#.# ##### #.#.# .###.'], grilos: ['capimVivo', '..##. ..#.# ..#.. ###.. ###..'],
  coruja: ['flBranca', '#...# ##### #.#.# ##### .###.'], correio: ['flVermelha', '##### ##.## #.#.# #...# #####'], morro: ['pedra', '..#.. .##.. .###. ####. #####'], poco: ['gota', '..#.. .###. ##### ##### .###.'], moinho: ['flVermelha', '#...# .#.#. ..#.. .#.#. #...#'],
};
function placa(para) {
  const q = pilha(), alto = 1.15 + para.length * 0.32; q(C(0.065, 0.1, alto, 6), mat4(0, alto / 2, 0), 'tronco')(C(0.115, 0.13, 0.05, 6), mat4(0, alto + 0.01, 0), 'madeira')(N(0.14, 0.15, 6), mat4(0, alto + 0.1, 0), 'telhado');
  for (let k = 0; k < 5; k++) { const a = k * 1.3; q(D(0.1 + 0.03 * (k % 3)), mat4(sen(a) * 0.17, 0.04, cosn(a) * 0.17, a, 1, 0.75, 1), k % 2 ? 'pedra' : 'musgoPedra'); } capim(q, 0.26, 0.1, 0.9); capim(q, -0.22, -0.16, 0.7);
  para.forEach((p, i) => {
    const y = alto - 0.18 - i * 0.32, ry = Math.atan2(-p.dz, p.dx), M = mat4(0, y, 0, ry, 1, 1, 1, 0, (i % 2 ? -1 : 1) * 0.035), por = (g, m, c) => q(g, M.clone().multiply(m), c);
    por(B(0.94, 0.24, 0.055), mat4(0.36, 0, 0), 'madeira')(B(0.172, 0.172, 0.054), mat4(0.83, 0, 0, 0, 1, 1, 1, 0, PI / 4), 'madeira'); por(B(0.9, 0.022, 0.061), mat4(0.35, -0.065, 0), 'tronco'); por(B(0.14, 0.27, 0.085), mat4(0.01, 0, 0), 'tronco');
    for (const s of [-1, 1]) por(I(0.018), mat4(0.01, 0.06, s * 0.046), 'pedra')(I(0.018), mat4(0.01, -0.06, s * 0.046), 'pedra');
    const [cor, des] = EMBLEMA[p.id], e = 0.036; des.split(' ').forEach((l, j) => { for (let a = 0; a < 5;) { if (l[a] !== '#') { a++; continue; } let b = a; while (b < 5 && l[b] === '#') b++; por(B((b - a) * e, e, 0.07), mat4(0.5 + ((a + b) / 2 - 2.5) * e, (2 - j) * e, 0), cor); a = b; } });
  });
  return q.feito();
}

// ── pistas pequenas ──
const OBJ = {
  pregador: (q) => { for (const s of [-1, 1]) q(B(0.05, 0.34, 0.07), mat4(s * 0.045, 0.1, 0, 0, 1, 1, 1, 0, 1.15 + s * 0.09), 'madeira'); q(T(0.04, 0.016, 4, 8), mat4(0, 0.11, 0, 0, 1, 1, 1, 0, 0), 'pedra'); },
  rolha: (q) => { q(C(0.085, 0.07, 0.17, 8), mat4(0, 0.09, 0, 0.5, 1, 1, 1, 1.1), 'madeira')(C(0.088, 0.088, 0.03, 8), mat4(0, 0.125, 0.065, 0.5, 1, 1, 1, 1.1), 'tronco')(I(0.03), mat4(0.14, 0.03, 0.05), 'gota')(I(0.022), mat4(-0.12, 0.02, 0.1), 'gota'); },
  vidro: (q) => { q(N(0.11, 0.3, 4), mat4(0, 0.12, 0, 0.4, 1, 1, 0.35, 0.5, 0.35), 'lanterna')(N(0.07, 0.19, 3), mat4(0.14, 0.07, 0.06, 1, 1, 1, 0.4, -0.4, -0.5), 'flAmarela')(N(0.05, 0.12, 3), mat4(-0.13, 0.05, 0.09, 2, 1, 1, 0.5, 0.3, 0.9), 'lanterna'); },
  lenco: (q) => { q(B(0.34, 0.02, 0.3), mat4(0, 0.04, 0, 0.3, 1, 1, 1, 0.08), 'flBranca')(B(0.18, 0.02, 0.17), mat4(0.1, 0.085, -0.05, 0.9, 1, 1, 1, 0.35, 0.3), 'flBranca')(B(0.35, 0.012, 0.03), mat4(0.035, 0.052, 0.13, 0.3), 'petala')(B(0.03, 0.012, 0.3), mat4(-0.14, 0.05, 0.045, 0.3), 'petala')(I(0.035), mat4(-0.05, 0.075, 0.03), 'lirio'); },
  cristal: (q) => { for (const [x, z, h, a] of [[0, 0, 0.3, 0.1], [0.11, 0.05, 0.2, -0.35], [-0.1, 0.03, 0.17, 0.4], [0.02, -0.1, 0.14, 0]]) q(C(0.0, 0.05, h * 0.6, 5), mat4(x - a * 0.1, h * 0.7, z, 0, 1, 1, 1, 0, a), 'flAmarela')(C(0.05, 0.03, h * 0.4, 5), mat4(x, h * 0.2, z, 0, 1, 1, 1, 0, a), 'lanterna'); },
};
function bilhete() {
  const q = pilha(); q.vara([0, 0, 0], [0.03, 0.78, -0.03], 0.035, 0.026, 5, 'tronco'); q(B(0.4, 0.3, 0.022), mat4(0.02, 0.62, 0.03, 0, 1, 1, 1, -0.16, 0.07), 'flBranca')(B(0.09, 0.09, 0.03), mat4(0.2, 0.495, 0.055, 0, 1, 1, 1, -0.5, 0.8), 'pedra');
  for (const [y, l] of [[0.69, 0.27], [0.635, 0.3], [0.58, 0.2]]) q(B(l, 0.016, 0.012), mat4(0.01 - (0.3 - l) / 2, y, 0.052 - (y - 0.62) * 0.16, 0, 1, 1, 1, -0.16, 0.07), 'noiteTrilha'); q(I(0.03), mat4(0.03, 0.745, 0.035), 'flVermelha'); capim(q, 0.1, 0.06, 0.8); q(D(0.07), mat4(-0.09, 0.03, 0.05), 'pedra'); return q.feito();
}
/** pegadas: cada marca no seu chão, em duas fileiras, indo para o mistério. tipo: rato (miúda), sapo (três dedos) ou fio (lã que serpenteia) */
function rastro(tipo, x, z, ax, az, chao) {
  const q = pilha(), d = Math.hypot(ax - x, az - z) || 1, ux = (ax - x) / d, uz = (az - z) / d, ry = Math.atan2(ux, uz);
  if (tipo === 'fio') { let a = null; for (let k = 0; k <= 26; k++) { const t = -2.2 + k * 0.22, w = 0.42 * sen(k * 0.62) + 0.14 * sen(k * 1.9), px = x + ux * t + uz * w, pz = z + uz * t - ux * w, b = [px - x, chao(px, pz) + 0.035, pz - z]; if (a) q.vara(a, b, 0.026, 0.026, 4, k % 3 ? 'petala' : 'flRosa'); a = b; } return q.feito(); }
  const n = tipo === 'rato' ? 12 : 8, passo = tipo === 'rato' ? 0.34 : 0.55, lado = tipo === 'rato' ? 0.09 : 0.2, e = tipo === 'rato' ? 0.5 : 1;
  for (let k = 0; k < n; k++) { const t = (k - n / 2) * passo, s = k % 2 ? 1 : -1, px = x + ux * t + uz * s * lado, pz = z + uz * t - ux * s * lado, y = chao(px, pz) + 0.018, gx = (chao(px + 0.2, pz) - chao(px - 0.2, pz)) / 0.4, gz = (chao(px, pz + 0.2) - chao(px, pz - 0.2)) / 0.4;
    const M = new THREE.Matrix4().compose(new THREE.Vector3(px - x, y, pz - z), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-gx, 1, -gz).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry + s * 0.15)), new THREE.Vector3(e, e, e));
    q(C(0.085, 0.09, 0.018, 7), M.clone().multiply(mat4(0, 0, 0, 0, 0.9, 1, 1.15)), 'escuro'); for (const a of [-0.55, 0, 0.55]) q(B(0.045, 0.018, 0.13), M.clone().multiply(mat4(sen(a) * 0.14, 0, 0.02 + cosn(a) * 0.14, a)), 'escuro')(B(0.06, 0.018, 0.05), M.clone().multiply(mat4(sen(a) * 0.215, 0, 0.02 + cosn(a) * 0.215, a + 0.78)), 'escuro'); }
  return q.feito();
}

// ── os mistérios ──
/** o toco do ratinho: casca com raízes, porta redonda numa dobradiça, janela acesa, chaminé torta, capacho e caixa de correio do tamanho de um dedal */
function toco() {
  const q = pilha(); q(C(0.78, 0.95, 0.95, 10), mat4(0, 0.45, 0), 'tronco')(C(0.7, 0.78, 0.07, 10), mat4(0, 0.95, 0), 'madeira')(C(0.48, 0.48, 0.02, 10), mat4(0.03, 0.99, -0.02), 'palha')(C(0.27, 0.27, 0.02, 8), mat4(0.05, 1.003, -0.03), 'madeira')(C(0.1, 0.1, 0.02, 6), mat4(0.06, 1.015, -0.03), 'tronco');
  for (let k = 0; k < 7; k++) { const a = 0.55 + k * 0.84; q.vara([sen(a) * 0.72, 0.34, cosn(a) * 0.72], [sen(a) * (1.25 + 0.2 * (k % 2)), -0.06, cosn(a) * (1.25 + 0.2 * (k % 2))], 0.1, 0.19, 5, 'tronco'); }
  for (const [a, y, s] of [[1.5, 0.75, 0.24], [2.4, 0.55, 0.2], [3.5, 0.82, 0.28], [4.6, 0.6, 0.2], [5.2, 0.86, 0.2]]) q(I(s), mat4(sen(a) * 0.76, y, cosn(a) * 0.76, a, 1, 0.5, 0.35), 'musgo');
  q(T(0.29, 0.055, 5, 14), mat4(0, 0.36, 0.86, 0, 1, 1, 1, -0.17), 'madeira')(C(0.27, 0.27, 0.04, 14), mat4(0, 0.36, 0.84, 0, 1, 1, 1, PI / 2 - 0.17), 'escuro');
  q(C(0.1, 0.1, 0.05, 8), mat4(0.47, 0.64, 0.72, 0.6, 1, 1, 1, PI / 2 - 0.1), 'lanterna')(T(0.1, 0.022, 4, 8), mat4(0.475, 0.642, 0.735, 0.6, 1, 1, 1, -0.1), 'madeira')(B(0.17, 0.018, 0.02), mat4(0.48, 0.642, 0.752, 0.6), 'madeira')(B(0.018, 0.17, 0.02), mat4(0.48, 0.642, 0.752, 0.6), 'madeira');
  q.vara([-0.42, 0.9, -0.2], [-0.47, 1.28, -0.22], 0.09, 0.075, 6, 'pedra'); q(C(0.11, 0.11, 0.05, 6), mat4(-0.475, 1.3, -0.22, 0, 1, 1, 1, 0, 0.12), 'rochedo');
  q(B(0.46, 0.05, 0.26), mat4(0, 0.03, 1.13), 'pedra')(B(0.34, 0.02, 0.17), mat4(0, 0.065, 1.13), 'flVermelha')(B(0.03, 0.022, 0.17), mat4(-0.1, 0.067, 1.13), 'flAmarela')(B(0.03, 0.022, 0.17), mat4(0.1, 0.067, 1.13), 'flAmarela');
  q.vara([-0.62, 0, 1.12], [-0.62, 0.34, 1.12], 0.022, 0.022, 4, 'madeira'); q(B(0.16, 0.1, 0.11), mat4(-0.62, 0.38, 1.12, 0.3), 'caixa')(B(0.02, 0.09, 0.02), mat4(-0.55, 0.46, 1.1), 'bandeira');
  cogu(q, 0.98, 0.72, 1.1); cogu(q, 1.16, 0.5, 0.7); cogu(q, -0.2, 0.12, 0.6, 0.98, 'flAmarela'); capim(q, -1.0, 0.75); capim(q, 1.05, -0.5, 1.2); capim(q, -0.95, -0.7, 1.1); return q.feito();
}
const portinha = () => { const q = pilha(); q(C(0.262, 0.262, 0.05, 14), mat4(0.26, 0, 0, 0, 1, 1, 1, PI / 2), 'caixa'); for (const x of [0.13, 0.26, 0.39]) q(B(0.014, x === 0.26 ? 0.48 : 0.4, 0.012), mat4(x, 0, 0.03), 'telhado'); q(B(0.4, 0.035, 0.015), mat4(0.23, 0.11, 0.032), 'flAmarela')(B(0.4, 0.035, 0.015), mat4(0.23, -0.11, 0.032), 'flAmarela')(I(0.035), mat4(0.43, 0, 0.05), 'lanterna'); return q.feito(); };
function ratinho() {
  const q = pilha(); q(E(0.15, 8, 6), mat4(0, 0.16, 0, 0, 1, 1.05, 0.95), 'rochaAlta')(E(0.105, 8, 5), mat4(0, 0.14, 0.055, 0, 0.95, 1, 0.95), 'flBranca')(E(0.125, 8, 6), mat4(0, 0.37, 0.02), 'rochaAlta')(N(0.07, 0.13, 6), mat4(0, 0.345, 0.15, 0, 1, 1, 1, PI / 2), 'rochaAlta')(I(0.028), mat4(0, 0.35, 0.222), 'petala');
  for (const s of [-1, 1]) q(C(0.085, 0.085, 0.03, 9), mat4(s * 0.12, 0.49, -0.02, s * 0.35, 1, 1, 1, PI / 2), 'rochaAlta')(C(0.055, 0.055, 0.032, 8), mat4(s * 0.12, 0.49, -0.004, s * 0.35, 1, 1, 1, PI / 2), 'petala')(B(0.03, 0.045, 0.02), mat4(s * 0.05, 0.41, 0.13), 'escuro')(B(0.011, 0.013, 0.01), mat4(s * 0.05 - 0.006, 0.424, 0.142), 'flBranca')(E(0.045, 6, 4), mat4(s * 0.07, 0.03, 0.07, 0, 1, 0.6, 1.5), 'petala')(E(0.035, 6, 4), mat4(s * 0.12, 0.2, 0.1), 'petala');
  q(B(0.1, 0.05, 0.03), mat4(0, 0.265, 0.1), 'flVermelha')(I(0.022), mat4(0, 0.265, 0.12), 'flAmarela'); let a = [0, 0.08, -0.13]; for (let k = 1; k <= 6; k++) { const b = [0.06 * sen(k * 0.9), 0.06 + 0.035 * k, -0.13 - 0.055 * k]; q.vara(a, b, 0.018, 0.015, 4, 'petala'); a = b; } return q.feito();
}
/** o poste do lampião: madeira de naufrágio com corda, cracas e um remo encostado; o caixote ao lado é onde se pula */
function posteNavio() {
  const q = pilha(); q.vara([0, -0.3, 0], [0.05, 2.35, 0], 0.13, 0.095, 7, 'tronco'); q.vara([0.05, 2.2, 0], [0.86, 2.34, 0], 0.07, 0.05, 6, 'tronco'); q.vara([0.05, 1.7, 0], [0.5, 2.24, 0], 0.045, 0.04, 5, 'madeira'); q(C(0.13, 0.13, 0.06, 7), mat4(0.05, 2.38, 0), 'pedra');
  for (let k = 0; k < 4; k++) q(T(0.125 - k * 0.004, 0.026, 4, 9), mat4(0.022, 1.05 + k * 0.05, 0, k * 0.5, 1, 1, 1, PI / 2), 'palha'); q.vara([0.1, 1.05, 0.08], [0.16, 0.62, 0.14], 0.022, 0.02, 4, 'palha'); q(I(0.045), mat4(0.165, 0.6, 0.14), 'palha'); for (const [a, y] of [[0.4, 0.3], [1.6, 0.46], [2.9, 0.24], [4.4, 0.4], [5.3, 0.62]]) q(N(0.055, 0.07, 5), mat4(sen(a) * 0.13, y, cosn(a) * 0.13, a, 1, 1, 1, PI / 2), 'flBranca');
  q.vara([-0.42, 0, 0.3], [-0.06, 1.75, 0.09], 0.032, 0.03, 5, 'madeira'); q(B(0.15, 0.5, 0.035), mat4(-0.47, 0.06, 0.33, -0.5, 1, 1, 1, 0.1, -0.2), 'caixa')(B(0.155, 0.06, 0.038), mat4(-0.44, 0.2, 0.31, -0.5, 1, 1, 1, 0.1, -0.2), 'flBranca');
  for (let k = 0; k < 6; k++) { const a = k * 1.05; q(D(0.13 + 0.04 * (k % 3)), mat4(sen(a) * 0.3, 0.02, cosn(a) * 0.3, a, 1, 0.7, 1), k % 2 ? 'pedra' : 'musgoPedra'); } return q.feito();
}
function caixoteNavio() {
  const q = pilha(), L = 0.86, H = 0.66; q(B(L - 0.06, H - 0.06, L - 0.06), mat4(0, H / 2, 0), 'tabua'); for (const s of [-1, 1]) for (const r of [0, PI / 2]) { const por = (g, m, c) => q(g, mat4(0, 0, 0, r).multiply(m), c); por(B(L, 0.11, 0.06), mat4(0, 0.06, s * (L / 2 - 0.02)), 'madeira'); por(B(L, 0.11, 0.06), mat4(0, H - 0.06, s * (L / 2 - 0.02)), 'madeira'); por(B(0.1, H, 0.07), mat4(-L / 2 + 0.05, H / 2, s * (L / 2 - 0.015)), 'madeira'); por(B(0.1, H, 0.07), mat4(L / 2 - 0.05, H / 2, s * (L / 2 - 0.015)), 'madeira'); por(B(0.09, 0.72, 0.03), mat4(0, H / 2, s * (L / 2 - 0.012), 0, 1, 1, 1, 0, 0.95 * s), 'madeira'); }
  for (let k = 0; k < 4; k++) q(B(0.19, 0.04, L - 0.02), mat4(-0.315 + k * 0.21, H, 0), k % 2 ? 'madeira' : 'tabua'); for (const a of [-1, 1]) for (const b of [-1, 1]) q(I(0.025), mat4(a * 0.37, H + 0.02, b * 0.36), 'pedra');
  const estrela = (y, z) => { for (let k = 0; k < 5; k++) q(N(0.045, 0.13, 3), mat4(0.2 + sen(k * 1.257) * 0.06, y + cosn(k * 1.257) * 0.06, z, 0, 1, 1, 0.5, 0, -k * 1.257), 'flVermelha'); q(I(0.045), mat4(0.2, y, z + 0.01), 'flAmarela'); }; estrela(0.3, L / 2 + 0.03); return q.feito();
}
/** o lampião, pendurado pelo gancho (o giro é no topo) */
function lampiao(aceso) {
  const q = pilha(), c = aceso ? 'lanterna' : 'lanternaApagada'; q(T(0.05, 0.016, 4, 8), mat4(0, -0.05, 0), 'pedra')(N(0.19, 0.15, 6), mat4(0, -0.17, 0), 'telhado')(C(0.2, 0.2, 0.035, 6), mat4(0, -0.25, 0), 'flAmarela')(C(0.125, 0.14, 0.27, 6), mat4(0, -0.4, 0), c)(C(0.2, 0.2, 0.04, 6), mat4(0, -0.55, 0), 'flAmarela')(C(0.13, 0.08, 0.06, 6), mat4(0, -0.6, 0), 'telhado');
  for (let k = 0; k < 6; k++) { const a = k * PI / 3; q(B(0.022, 0.29, 0.022), mat4(sen(a) * 0.155, -0.4, cosn(a) * 0.155, a), 'flAmarela'); } if (aceso) q(N(0.05, 0.16, 5), mat4(0, -0.38, 0.1), 'flVermelha')(N(0.03, 0.1, 5), mat4(0, -0.4, 0.135), 'flBranca'); return q.feito();
}
function terraFofa() {
  const q = pilha(); q(C(0.55, 0.95, 0.2, 10), mat4(0, 0.06, 0), 'terra')(C(0.34, 0.5, 0.1, 9), mat4(0.04, 0.18, 0.02), 'barranco'); for (let k = 0; k < 11; k++) { const a = k * 1.9, r = 0.55 + 0.35 * (k % 4) / 3; q(D(0.07 + 0.03 * (k % 3)), mat4(sen(a) * r, 0.1, cosn(a) * r, a, 1, 0.8, 1), k % 3 ? 'terra' : 'pedra'); }
  q.vara([-0.86, -0.1, -0.35], [-0.72, 1.0, -0.42], 0.045, 0.035, 5, 'madeira'); q(B(0.3, 0.26, 0.05), mat4(-0.79, 0.1, -0.33, 0.35, 1, 1, 1, 0.5, 0.1), 'pedra')(B(0.22, 0.05, 0.05), mat4(-0.71, 1.02, -0.42, 0.35), 'tronco'); capim(q, 0.85, 0.5); capim(q, -0.5, 0.85, 1.1); capim(q, 0.6, -0.8, 1.2); return q.feito();   // a pá que alguém esqueceu
}
/** a mala do primeiro carteiro: couro, duas cintas de fivela, cantos gastos, alça e um selo. Separada da tampa, que abre */
function mala() {
  const q = pilha(); q(B(0.92, 0.42, 0.5), mat4(0, 0.21, 0), 'casco')(B(0.96, 0.05, 0.54), mat4(0, 0.03, 0), 'tronco'); for (const s of [-1, 1]) { q(B(0.1, 0.44, 0.53), mat4(s * 0.27, 0.215, 0), 'tronco')(B(0.12, 0.09, 0.03), mat4(s * 0.27, 0.31, 0.275), 'lanterna')(B(0.05, 0.035, 0.035), mat4(s * 0.27, 0.31, 0.28), 'tronco'); for (const z of [-1, 1]) q(B(0.13, 0.13, 0.13), mat4(s * 0.415, 0.06, z * 0.21), 'madeira'); }
  q(B(0.17, 0.13, 0.02), mat4(0, 0.22, 0.255, 0, 1, 1, 1, 0, 0.12), 'flBranca')(B(0.1, 0.08, 0.022), mat4(0, 0.22, 0.26, 0, 1, 1, 1, 0, 0.12), 'flVermelha')(B(0.84, 0.02, 0.42), mat4(0, 0.425, 0), 'escuro')(B(0.3, 0.02, 0.2), mat4(-0.18, 0.44, 0.06, 0.3), 'flBranca')(B(0.28, 0.02, 0.18), mat4(0.17, 0.445, -0.05, -0.4), 'papelAmar')(I(0.03), mat4(-0.18, 0.455, 0.06), 'flVermelha'); return q.feito();
}
const tampaMala = () => { const q = pilha(); q(B(0.92, 0.17, 0.5), mat4(0, 0.085, 0.25), 'casco')(B(0.96, 0.045, 0.54), mat4(0, 0.01, 0.25), 'tronco'); for (const s of [-1, 1]) { q(B(0.1, 0.19, 0.53), mat4(s * 0.27, 0.09, 0.25), 'tronco'); for (const z of [0.05, 0.45]) q(B(0.13, 0.1, 0.13), mat4(s * 0.415, 0.13, z), 'madeira'); } q(T(0.1, 0.022, 4, 8, PI), mat4(0, 0.18, 0.25), 'tronco'); return q.feito(); };
const quepeChao = () => { const q = pilha(); q(C(0.17, 0.175, 0.06, 12), mat4(0, 0.03, 0), 'tronco')(C(0.22, 0.175, 0.07, 12), mat4(0, 0.09, 0), 'taboa')(C(0.19, 0.22, 0.025, 12), mat4(0, 0.135, 0), 'madeira')(B(0.24, 0.018, 0.12), mat4(0, 0.02, 0.2, 0, 1, 1, 1, 0.25), 'escuro')(C(0.035, 0.035, 0.02, 6), mat4(0, 0.085, 0.195, 0, 1, 1, 1, PI / 2), 'lanterna'); return q.feito(); };
/** o cogumelo resfriado: pé com rosto, nariz vermelho, cachecol e chapéu de pintas. O chapéu é peça solta (incha no espirro) */
function cogumeloPe() {
  const q = pilha(); q(C(0.25, 0.34, 0.72, 10), mat4(0, 0.36, 0), 'flBranca')(C(0.36, 0.42, 0.09, 10), mat4(0, 0.04, 0), 'noiteMusgo'); rosto(q, 0.47, 0.272, 1.05, true); q(I(0.052, 1), mat4(0, 0.445, 0.3), 'flVermelha');
  q(T(0.27, 0.06, 6, 14), mat4(0, 0.27, 0, 0, 1, 1, 1, PI / 2), 'lilas')(B(0.13, 0.3, 0.05), mat4(0.14, 0.12, 0.29, 0.2, 1, 1, 1, -0.12, 0.08), 'lilas'); for (const y of [0.19, 0.08]) q(B(0.135, 0.035, 0.054), mat4(0.145, y, 0.3, 0.2, 1, 1, 1, -0.12, 0.08), 'flAmarela'); for (const x of [-0.045, 0, 0.045]) q(B(0.02, 0.05, 0.03), mat4(0.15 + x, -0.01 + 0.045, 0.315), 'lilas');
  cogu(q, 0.56, 0.16, 1.15); cogu(q, -0.52, 0.3, 0.9); cogu(q, -0.66, -0.1, 0.6, 0, 'lilas'); cogu(q, 0.38, -0.5, 0.8); for (let k = 0; k < 5; k++) q(D(0.09), mat4(sen(k * 1.3 + 0.5) * 0.5, 0.02, cosn(k * 1.3 + 0.5) * 0.5, k), 'noitePedra'); return q.feito();
}
const cogumeloChapeu = () => { const q = pilha(); q(new THREE.SphereGeometry(0.62, 14, 5, 0, 7, 0, PI / 2), mat4(0, 0, 0, 0, 1, 0.72, 1), 'chapeu')(C(0.62, 0.3, 0.1, 14), mat4(0, -0.045, 0), 'lamela'); for (const [a, b, s] of [[0.3, 0.5, 0.14], [1.5, 0.75, 0.12], [2.6, 0.45, 0.15], [3.7, 0.85, 0.11], [4.5, 0.4, 0.13], [5.5, 0.9, 0.13], [0.9, 1.1, 0.09], [3.1, 1.15, 0.1], [0, 0.03, 0.14]]) q(C(s, s * 1.1, 0.045, 7), new THREE.Matrix4().compose(new THREE.Vector3(sen(a) * sen(b) * 0.62, cosn(b) * 0.447, cosn(a) * sen(b) * 0.62), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(sen(a) * sen(b), cosn(b) * 1.35, cosn(a) * sen(b)).normalize()), new THREE.Vector3(1, 1, 1)), 'pinta'); return q.feito(); };
/** a estrela: cinco pontas em dois gomos por face, rostinho e touca de dormir */
function pontas(r0, r1, e, n = 5) { const P = [], v = (k) => { const a = k * PI / n, r = k % 2 ? r1 : r0; return [sen(a) * r, cosn(a) * r, 0]; }; for (let k = 0; k < n * 2; k++) { const a = v(k), b = v((k + 1) % (n * 2)); P.push(0, 0, e, ...b, ...a, 0, 0, -e, ...a, ...b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g; }
const estrela = (dorme) => { const q = pilha(); q(pontas(0.46, 0.23, 0.17), mat4(0, 0, 0), 'flAmarela'); rosto(q, 0.02, 0.15, 0.85, dorme); q(N(0.15, 0.3, 7), mat4(0.07, 0.42, 0, 0, 1, 1, 1, 0, -0.35), 'gota')(T(0.13, 0.04, 5, 9), mat4(0.02, 0.3, 0, 0, 1, 1, 1, PI / 2 + 0.05, 0.35), 'flBranca')(I(0.06, 1), mat4(0.14, 0.58, 0), 'flBranca'); return q.feito(); };
function cratera() { const q = pilha(); q(C(0.55, 0.3, 0.06, 11), mat4(0, 0.03, 0), 'noiteFolha'); for (let k = 0; k < 11; k++) { const a = k * 0.571, s = 0.15 + 0.05 * (k % 3); q(D(s), mat4(sen(a) * 0.72, 0.05 + 0.03 * (k % 2), cosn(a) * 0.72, a * 2, 1.1, 0.75, 0.9), k % 3 === 1 ? 'brilho' : 'noitePedra'); } for (let k = 0; k < 6; k++) q(N(0.03, 0.09, 4), mat4(sen(k * 1.1) * 0.36, 0.08, cosn(k * 1.1) * 0.36), 'flAmarela'); cogu(q, 0.98, 0.3, 0.9, 0, 'lilas'); return q.feito(); }
/** o novelo: bola de lã com as voltas de fio em três direções e duas agulhas espetadas */
function novelo() {
  const q = pilha(); q(I(0.27, 1), mat4(0, 0.3, 0), 'petala'); [[0, 0], [0.5, 0.4], [-0.5, 1.2], [1.2, 0.2], [1.5, 1.4], [0.9, 2.3], [-0.9, 2.0]].forEach(([a, b], k) => q(T(0.265 + 0.006 * (k % 3), 0.032, 4, 14), mat4(0, 0.3, 0, b, 1, 1, 1, a), k % 2 ? 'flRosa' : 'petala'));
  for (const s of [-1, 1]) { q.vara([s * 0.03, 0.3, 0], [s * 0.34, 0.78, -0.16], 0.02, 0.018, 5, 'madeira'); q(I(0.045, 1), mat4(s * 0.35, 0.8, -0.165), 'flAmarela'); } q.vara([0.1, 0.06, 0.24], [0.3, 0.03, 0.42], 0.022, 0.022, 4, 'flRosa'); q.vara([0.3, 0.03, 0.42], [0.55, 0.03, 0.36], 0.022, 0.022, 4, 'flRosa'); return q.feito();
}
// ── o vaga-lume que guia: corpo escuro de gomos, bumbum aceso, antenas, olhões, boné de carteiro; as asas são outra peça ──
function vagalume() {
  const q = pilha(); q(E(0.1, 8, 6), mat4(0, 0, 0.02, 0, 1, 0.95, 1.2), 'noiteFolha')(E(0.085, 8, 6), mat4(0, 0.03, 0.155), 'noiteTronco'); q(E(0.12, 8, 6), mat4(0, -0.03, -0.16, 0, 1, 1, 1.25), 'lanterna')(T(0.1, 0.018, 4, 9), mat4(0, -0.015, -0.075, 0, 1, 1, 1, 0.1), 'noiteTronco')(E(0.07, 7, 5), mat4(0, -0.035, -0.265), 'flBranca');
  for (const s of [-1, 1]) { q(E(0.046, 7, 5), mat4(s * 0.05, 0.055, 0.215), 'flBranca')(B(0.03, 0.04, 0.02), mat4(s * 0.052, 0.055, 0.258), 'escuro'); q.vara([s * 0.03, 0.1, 0.17], [s * 0.09, 0.21, 0.24], 0.009, 0.007, 4, 'noiteTronco'); q(I(0.02), mat4(s * 0.092, 0.215, 0.243), 'lanterna'); for (const z of [0.07, 0, -0.06]) q.vara([s * 0.06, -0.06, z], [s * 0.1, -0.14, z + 0.01], 0.008, 0.006, 3, 'noiteTronco'); }
  q(C(0.065, 0.06, 0.045, 9), mat4(0, 0.115, 0.145), 'janela')(B(0.09, 0.012, 0.055), mat4(0, 0.098, 0.215), 'escuro')(I(0.014), mat4(0, 0.12, 0.208), 'flAmarela'); return q.feito();
}
const asaVaga = () => { const q = pilha(); for (const s of [-1, 1]) { q(C(0.085, 0.085, 0.01, 8), mat4(s * 0.15, 0.1, -0.01, s * 0.35, 1.35, 1, 0.72, 0, s * 0.5), 'flBranca')(C(0.055, 0.055, 0.01, 7), mat4(s * 0.11, 0.085, -0.1, s * 0.8, 1.25, 1, 0.7, 0, s * 0.45), 'gota'); } return q.feito(); };

/** as peças viram malhas na cena: só quando o mapa existe. G: geometrias prontas, para o álbum de figuras mostrar a mesma peça */
export const G = {}; const g = (k, f) => (G[k] ??= f());
export const FIGURA = {
  interroga: () => { const q = pilha(); for (const [x, y, w, h] of [[-0.25, 1.0, 0.17, 0.2], [-0.12, 1.16, 0.3, 0.17], [0.14, 1.12, 0.26, 0.18], [0.25, 0.94, 0.17, 0.24], [0.13, 0.77, 0.24, 0.17], [0, 0.61, 0.18, 0.24], [0, 0.3, 0.19, 0.19]]) q(B(w, h, 0.2), mat4(x, y, 0), 'flAmarela'); for (const [x, z, r] of [[-0.45, 0.1, 0.1], [0.4, 0.16, 0.13], [0.3, -0.25, 0.09]]) q(I(r), mat4(x, r * 0.7, z), 'pedra'); return q.feito(); },
  meias: () => { const q = pilha(); [['flVermelha', -0.4], ['gota', 0], ['flAmarela', 0.4]].forEach(([c, x], k) => { q(B(0.17, 0.34, 0.13), mat4(x, 0.5, 0, 0, 1, 1, 1, 0, 0.06 * (k - 1)), c)(B(0.17, 0.14, 0.3), mat4(x, 0.3, 0.09), c)(B(0.19, 0.07, 0.15), mat4(x, 0.66, 0), 'flBranca')(B(0.18, 0.09, 0.1), mat4(x, 0.28, 0.21), 'flBranca')(B(0.04, 0.13, 0.05), mat4(x, 0.75, 0), 'madeira'); }); q.vara([-0.8, 0.78, 0], [0.8, 0.78, 0], 0.014, 0.014, 4, 'palha'); for (const s of [-1, 1]) q.vara([s * 0.8, 0, 0], [s * 0.8, 0.95, 0], 0.05, 0.035, 5, 'tronco'); return q.feito(); },
  garrafa: () => { const q = pilha(); q(C(0.2, 0.2, 0.5, 9), mat4(0, 0.3, 0), 'lirio')(C(0.08, 0.2, 0.15, 9), mat4(0, 0.62, 0), 'lirio')(C(0.075, 0.075, 0.18, 8), mat4(0, 0.77, 0), 'lirio')(C(0.07, 0.06, 0.12, 7), mat4(0, 0.9, 0), 'madeira')(B(0.28, 0.24, 0.02), mat4(0, 0.32, 0.2), 'flBranca')(I(0.035), mat4(0, 0.32, 0.215), 'flVermelha'); for (let k = 0; k < 9; k++) q(B(0.16, 0.05, 0.1), mat4(sen(k * 0.698) * 0.36, 0.05, cosn(k * 0.698) * 0.36, k * 0.698), k % 2 ? 'gota' : 'flBranca'); return q.feito(); },
  poco: () => { const q = pilha(); for (let j = 0; j < 3; j++) for (let k = 0; k < 9; k++) { const a = (k + j / 2) * 0.698; q(B(0.3, 0.17, 0.16), mat4(sen(a) * 0.42, 0.09 + j * 0.18, cosn(a) * 0.42, a), (k + j) % 3 ? 'pedra' : 'musgoPedra'); } q(C(0.35, 0.35, 0.02, 9), mat4(0, 0.4, 0), 'gota'); for (const s of [-1, 1]) q.vara([s * 0.42, 0.5, 0], [s * 0.42, 1.15, 0], 0.045, 0.045, 5, 'tronco'); q(N(0.72, 0.38, 4), mat4(0, 1.32, 0, PI / 4), 'telhado'); q.vara([-0.42, 1.02, 0], [0.42, 1.02, 0], 0.035, 0.035, 5, 'madeira'); return q.feito(); },
  porta: () => juntar([g('toco', toco), portinha().applyMatrix4(mat4(-0.26, 0.36, 0.875))]), farol: () => g('lampA', () => lampiao(true)), antigo: () => juntar([g('mala', mala).clone(), tampaMala().applyMatrix4(mat4(0, 0.43, -0.25, 0, 1, 1, 1, -1.9)), quepeChao().applyMatrix4(mat4(0, 0.45, 0))]),
  atchim: () => juntar([g('pe', cogumeloPe).clone(), cogumeloChapeu().applyMatrix4(mat4(0, 0.74, 0))]), estrela: () => estrela(false), novelo: () => g('novelo', novelo),
};
export const figura = (id) => g('fig-' + id, () => FIGURA[id]());
export function criarPecas({ cenas, altura, cols }) {
  const mat = materialMundo(), P = { placas: [], pistas: {}, m: {} };
  const malha = (z, geo, x, y, w, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, w); m.rotation.y = ry; cenas[z].add(m); return m; };
  P.placa = (p) => { const y = altura(p.x, p.z), m = malha('vale', placa(p.para.map((q) => ({ ...q, dx: q.x - p.x, dz: q.z - p.z }))), p.x, y, p.z); cols.vale.adicionar({ x: p.x, z: p.z, r: 0.14, base: y - 0.3, topo: y + 1.2 + p.para.length * 0.32, tipo: 'poste' }); P.placas.push({ ...p, y, m }); };
  /** a peça de uma pista (som e morador não têm) */
  P.pista = (z, p, ax, az) => { const y = altura(p.x, p.z); if (p.t === 'bilhete') return malha(z, g('bilhete', bilhete), p.x, y, p.z, Math.atan2(-14 - p.x, 62 - p.z) * (z === 'vale' ? 1 : 0)); if (p.t === 'brilho') return malha(z, g('o-' + p.obj, () => { const q = pilha(); OBJ[p.obj](q); return q.feito(); }), p.x, y, p.z, p.x); if (p.t === 'pegadas') { const q = rastro(p.obj ?? p.passo ?? 'rato', p.x, p.z, ax, az, altura); return malha(z, q, p.x, 0, p.z); } return null; };
  const col = (z, x, w, r, alto, tipo = 'pedra') => { const y = altura(x, w), c = { x, z: w, r, base: y - 0.4, topo: y + alto, tipo }; cols[z].adicionar(c); return c; };
  P.misterio = (M) => {
    const z = M.zona, x = M.x, w = M.z, y = M.y = altura(x, w), o = (P.m[M.id] = { y });
    if (M.id === 'porta') { const ry = 0.55; o.ry = ry; o.casa = malha(z, g('toco', toco), x, y, w, ry); const px = x + cosn(ry) * -0.26 + sen(ry) * 0.875, pz = w + sen(ry) * 0.26 + cosn(ry) * 0.875; o.porta = malha(z, portinha(), px, y + 0.36, pz, ry); o.rato = malha(z, ratinho(), x + sen(ry) * 0.72, y + 0.1, w + cosn(ry) * 0.72, ry); o.rato.visible = false; col(z, x, w, 0.92, 0.97, 'toco'); }
    else if (M.id === 'farol') { const ry = -0.7; o.ry = ry; malha(z, posteNavio(), x, y, w, ry); const lx = x + cosn(ry) * 0.84, lz = w - sen(ry) * 0.84; o.apagado = malha(z, lampiao(false), lx, y + 2.34, lz, ry); o.aceso = malha(z, g('lampA', () => lampiao(true)), lx, y + 2.34, lz, ry); const cx = x + cosn(ry) * 1.1 + sen(ry) * 0.5, cz = w - sen(ry) * 1.1 + cosn(ry) * 0.5, cy = altura(cx, cz); o.caixote = malha(z, caixoteNavio(), cx, cy, cz, ry + 0.2); o.cx = cx; o.cz = cz; o.topo = cy + 0.68; cols[z].adicionar({ x: cx, z: cz, r: 0.5, base: cy - 0.3, topo: o.topo, tipo: 'caixote' }); col(z, x, w, 0.16, 2.3, 'poste'); }
    else if (M.id === 'antigo') { malha(z, terraFofa(), x, y, w, 0.3); o.mala = malha(z, g('mala', mala), x, y - 0.5, w, 0.3); o.tampa = malha(z, tampaMala(), x, y, w, 0.3); o.quepe = malha(z, quepeChao(), x, y, w, 0.3); o.quepe.visible = false; }
    else if (M.id === 'atchim') { malha(z, g('pe', cogumeloPe), x, y, w, 0.7); o.chapeu = malha(z, cogumeloChapeu(), x, y + 0.74, w, 0.7); col(z, x, w, 0.3, 0.7, 'pedra'); }
    else if (M.id === 'estrela') { malha(z, cratera(), x, y, w); o.dorme = malha(z, estrela(true), x, y + 0.52, w, -0.9); o.acorda = malha(z, g('fig-estrela', () => estrela(false)), x, y + 0.52, w, -0.9); o.acorda.visible = false; }
    else if (M.id === 'novelo') o.bola = malha(z, g('novelo', novelo), x, y, w, 0.8);
    return o;
  };
  P.guia = {}; for (const z of Object.keys(cenas)) { P.guia[z] = { m: malha(z, g('vaga', vagalume), 0, -50, 0), a: malha(z, g('asa', asaVaga), 0, -50, 0) }; P.guia[z].m.visible = P.guia[z].a.visible = false; }
  return P;
}
