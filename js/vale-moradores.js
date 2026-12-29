// Os moradores do Vale refeitos à mão: Seu Tatu, Dona Tartaruga, Dona Coruja e os três Grilos (cada um com o seu instrumento da festa).
// Mesmas ferramentas, material e olhos do Vovô Vagar e da Serra: uma malha por bicho, três níveis (0 perto, 1 meio, 2 longe) e membros que se mexem.
// Medidas em metros, de frente para +z, pés em y = 0. Nada atravessa o rosto: aros e chapéus ficam na frente ou acima dos olhos, com folga.
// O osso `palpebra` está livre (os olhos daqui piscam no shader): vira o rabo do tatu, os penachos da coruja e as antenas dos grilos.
import * as THREE from 'three';
import { mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { Q, q3, lad, S, B, C, K, T, gr, suave, vara, corpo, fio, riso, olho, nivel } from './serra-moradores.js';

const { sin: sen, cos, PI } = Math;
/** malha solta a partir de uma lista de números */
const solta = (b, osso, v, cor) => { if (!v.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.p(osso, g, new THREE.Matrix4(), cor); };
/** casca aberta embaixo: anéis [z, y, meia largura, altura] ligados em volta das costas; cor(anel, gomo, de quantos gomos) → rampa */
function casca(b, osso, A, n, a0, a1, cor) {
  const P = A.map(([z, y, w, h]) => Array.from({ length: n + 1 }, (_, j) => { const a = a0 + (a1 - a0) * j / n; return [cos(a) * w, y + sen(a) * h, z]; })), G = {};
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) (G[cor(i, j, n)] ??= []).push(...P[i][j], ...P[i][j + 1], ...P[i + 1][j + 1], ...P[i][j], ...P[i + 1][j + 1], ...P[i + 1][j]);
  for (const c in G) solta(b, osso, G[c], c);
}
/** unha ou garra curva, da raiz à ponta */
const garra = (b, osso, p, dir, l, r, cor, desce = 0.35) => { const [x, y, z] = p, m = [x + sen(dir) * l * 0.55, y + l * 0.1, z + cos(dir) * l * 0.55], f = [x + sen(dir) * l, y - l * desce, z + cos(dir) * l]; if (Q > 0) return vara(b, osso, p, f, r * gr(), r * 0.35, cor, 4); vara(b, osso, p, m, r, r * 0.8, cor, 4); vara(b, osso, m, f, r * 0.8, r * 0.12, cor, 4); };
/** linha de bastões sem as bolinhas das juntas (mais leve que `fio`) */
const linha = (b, osso, L, r, cor, n = 4) => { for (let i = 0; i + 1 < L.length; i++) vara(b, osso, L[i], L[i + 1], r, r, cor, n); };
/** chapéu ou aro na cabeça: devolve quem põe a peça no lugar */
const lugar = (x, y, z, rx = 0, rz = 0, ry = 0) => (X = 0, Y = 0, Z = 0, ...m) => mat4(x, y, z, ry, 1, 1, 1, rx, rz).multiply(mat4(X, Y, Z, ...m));

/** Seu Tatu: carapaça de cinco cintas, garras de cavador, chapéu de palha e a pazinha na cinta. ossos: bracoE e bracoD (patas da frente), asaE e asaD (de trás), palpebra (o rabo) */
export const tatu = nivel(() => criarBicho({ pai: { palpebra: 'corpo' }, corpo: [0, 0.02, -0.1], cabeca: [0, 0.38, 0.36], palpebra: [0, 0.3, -0.5], boca: [0, 0.318, 0.6], bracoE: [-0.18, 0.3, 0.24], bracoD: [0.18, 0.3, 0.24], asaE: [-0.19, 0.27, -0.26], asaD: [0.19, 0.27, -0.26] }, (b) => {
  const PL = 'tatuPlaca', CL = 'tatuClara', JU = 'penaFunda', PELE = 'tatuPele';
  corpo(b, 'corpo', [[0, 0.3, -0.5, 0.06, 0.06], [0, 0.3, -0.36, 0.2, 0.14], [0, 0.3, -0.05, 0.24, 0.17], [0, 0.31, 0.22, 0.2, 0.15], [0, 0.35, 0.4, 0.1, 0.1]], PELE, { n: 10, sub: 1 });
  // carapaça: escudo dos ombros, cinco cintas que se encaixam (cada uma sai por cima da outra) e o escudo da garupa
  const perfil = (z) => { const u = (z + 0.1) / 0.5, k = Math.sqrt(Math.max(0, 1 - u * u * 0.86)); return [z, 0.27 + 0.02 * k, 0.29 * k + 0.02, 0.3 * k + 0.03]; }, cresce = (q, e) => [q[0], q[1], q[2] + e, q[3] + e], A = [], tipo = [];
  const poe = (z, e, t) => { A.push(cresce(perfil(z), e)); tipo.push(t); };
  poe(0.365, -0.03, 'junta'); poe(0.375, 0.012, 'escudo'); poe(0.3, 0.014, 'escudo'); poe(0.225, 0.016, 'escudo'); if (!Q) poe(0.19, 0.018, 'beira');
  const N = q3(5, 5, 3), Z0 = 0.15, dz = 0.35 / N; for (let k = 0; k < N; k++) { const z = Z0 - k * dz; poe(z + 0.004, k ? 0.006 : 0.004, 'junta'); poe(z, 0.024, 'cinta'); if (!Q) poe(z - dz * 0.62, 0.012, 'beira'); }
  poe(-0.2, -0.004, 'junta'); poe(-0.204, 0.024, 'escudo'); poe(-0.29, 0.02, 'escudo'); if (Q < 2) poe(-0.37, 0.016, 'escudo'); poe(-0.45, 0.012, 'escudo'); if (Q < 2) poe(-0.525, 0.004, 'beira'); poe(-0.56, -0.02, 'beira');
  casca(b, 'corpo', A, q3(15, 9, 6), -0.3, PI + 0.3, (i, j, n) => { const t = tipo[i], borda = j === 0 || j === n - 1; return t === 'junta' ? JU : borda && Q < 2 ? CL : t === 'beira' ? (Q ? PL : CL) : t === 'escudo' ? ((i + j) % 2 ? PL : 'tatuFunda') : j % 3 === 1 ? 'tatuFunda' : PL; });
  if (Q < 2) {   // botões em relevo nos dois escudos e dentinhos na barra das cintas
    for (const [z, m, d] of Q ? [[0.29, 5, 0], [-0.33, 5, 0]] : [[0.335, 6, 0], [0.26, 7, 0.5], [-0.25, 7, 0], [-0.33, 6, 0.5], [-0.41, 5, 0]]) for (let k = 0; k < m; k++) { const a = 0.35 + (k + 0.5 + (d - 0.25) * 0.4) / m * 2.45, [, y, w, h] = cresce(perfil(z), 0.014); b.p('corpo', new THREE.ConeGeometry(0.03, 0.022, 6, 1, true), mat4(cos(a) * w, y + sen(a) * h, z, 0, 1, 1, 1, 0, a - PI / 2), CL); }
    if (!Q) for (let k = 0; k < N; k++) for (const s of [-1, 1]) { const z = Z0 - (k + 0.42) * dz, [, y, w] = perfil(z); b.p('corpo', K(0.028, 0.06, 4), mat4(s * (w + 0.006), y - 0.095, z, 0, 0.6, 1, 1.1, PI, s * 0.12), CL); }
  }
  // cinta de couro com a pazinha de jardim pendurada do lado
  if (Q < 2) { const [z, y, w, h] = cresce(perfil(0.17), 0.034), L = []; for (let k = 0; k <= 8; k++) { const a = -0.25 + k / 8 * (PI + 0.5); L.push([cos(a) * w, y + sen(a) * h, z]); } linha(b, 'corpo', L, 0.015, JU); b.p('corpo', B(0.03, 0.05, 0.05), mat4(-w - 0.004, y + 0.03, z), 'bandeira');
    const p = lugar(w + 0.03, y + 0.05, z - 0.03, 0.35, 0.1); b.p('corpo', C(0.016, 0.016, 0.13, 6), p(0, 0.06, 0), 'flVermelha').p('corpo', C(0.009, 0.009, 0.06, 5), p(0, -0.03, 0), 'pedra').p('corpo', K(0.05, 0.14, 4), p(0, -0.12, 0, PI / 4, 1, 1, 0.3, PI), 'nuvemSeca').p('corpo', S(0.02, 6, 4), p(0, 0.13, 0), 'flVermelha'); }
  // patas de cavador: antebraço grosso com anéis de escama e quatro garras compridas (a do meio é a maior)
  for (const s of [-1, 1]) {
    const o = s < 0 ? 'bracoE' : 'bracoD', t = s < 0 ? 'asaE' : 'asaD', anel = (u) => (u > 0.3 && (u * 9) % 1 < 0.4 ? CL : PELE);
    corpo(b, o, [[s * 0.17, 0.32, 0.22, 0.09, 0.09], [s * 0.225, 0.2, 0.29, 0.078, 0.075], [s * 0.22, 0.09, 0.32, 0.066, 0.06], [s * 0.215, 0.045, 0.37, 0.07, 0.04]], anel, { n: 8, sub: 3, cima: [0, 0, 1] });
    for (const [x, d, l] of Q > 1 ? [[0, 0, 0.15]] : [[-0.05, -0.35, 0.1], [-0.018, -0.1, 0.15], [0.018, 0.12, 0.14], [0.05, 0.38, 0.09]]) garra(b, o, [s * 0.215 + x, 0.05, 0.4], d, l, 0.019, 'conchaCreme');
    corpo(b, t, [[s * 0.17, 0.3, -0.25, 0.1, 0.12], [s * 0.225, 0.16, -0.23, 0.08, 0.085], [s * 0.215, 0.05, -0.25, 0.055, 0.05], [s * 0.215, 0.035, -0.17, 0.06, 0.032]], anel, { n: 8, sub: 2, cima: [0, 0, 1] });
    for (const d of Q > 1 ? [] : [-0.35, 0, 0.35]) b.p(t, K(0.017, 0.08, 4), mat4(s * 0.215 + d * 0.16, 0.03, -0.1 - Math.abs(d) * 0.03, d, 1, 1, 1, PI / 2 + 0.2), 'conchaCreme');
  }
  corpo(b, 'palpebra', [[0, 0.3, -0.48, 0.085, 0.085], [0.01, 0.23, -0.63, 0.062, 0.062], [0.05, 0.15, -0.78, 0.042, 0.042], [0.13, 0.13, -0.91, 0.024, 0.024], [0.22, 0.2, -0.97, 0.007, 0.007]], (t) => ((t * q3(10, 6, 3)) % 1 < 0.45 ? CL : PL), { n: 6, sub: 4, n1: 5, n2: 4 });
  // cabeça comprida, com o escudo de placas na testa e o focinho claro
  corpo(b, (t) => ['cabeca', suave(0, 0.25, t)], [[0, 0.37, 0.32, 0.1, 0.1], [0, 0.41, 0.42, 0.14, 0.13], [0, 0.41, 0.52, 0.138, 0.118], [0, 0.375, 0.63, 0.085, 0.072], [0, 0.345, 0.73, 0.053, 0.045], [0, 0.338, 0.785, 0.036, 0.034]], (t, a) => (sen(a) > 0.5 && t < 0.62 ? (Q ? PL : (Math.floor(t * 15) + Math.floor(a * 4)) % 2 ? PL : 'tatuFunda') : sen(a) < -0.2 ? 'rosto' : PELE), { n: 12, sub: 3 });
  corpo(b, 'boca', [[0, 0.325, 0.5, 0.07, 0.03], [0, 0.306, 0.62, 0.05, 0.03], [0, 0.305, 0.71, 0.03, 0.02]], 'rosto', { n: 7, sub: 1 }); if (Q < 2) b.p('boca', B(0.05, 0.03, 0.11), mat4(0, 0.316, 0.64), 'boca');
  b.p('cabeca', S(0.034, 8, 6), mat4(0, 0.352, 0.805, 0, 1.15, 0.9, 0.85), 'flRosa'); if (Q < 2) { for (const s of [-1, 1]) { b.p('cabeca', S(0.008, 4, 3), mat4(s * 0.014, 0.35, 0.833), 'preto'); riso2(b, s); } b.p('cabeca', B(0.014, 0.012, 0.008), mat4(0.008, 0.372, 0.824), 'lustro'); }
  for (const s of [-1, 1]) {
    olho(b, s * 0.098, 0.445, 0.545, 0.052, PELE, { giro: 0.62, iris: 'iris', pupila: 0.55, tamIris: 0.85, sup: 0.55, inf: -0.62, inclina: -0.1, borda: 'escuro', baixo: 'rosto' });
    if (Q < 2) { vara(b, 'cabeca', [s * 0.06, 0.52, 0.575], [s * 0.145, 0.512, 0.515], 0.013, 0.008, JU, 4); b.p('cabeca', S(0.026, 6, 4), mat4(s * 0.108, 0.378, 0.575, s * 0.9, 1, 0.7, 0.4), 'flRosa'); }
    // orelhas de canudo, em pé, com o rosado por dentro
    corpo(b, 'cabeca', [[s * 0.085, 0.49, 0.4, 0.034, 0.026], [s * 0.125, 0.56, 0.375, 0.052, 0.03], [s * 0.15, 0.64, 0.35, 0.04, 0.02], [s * 0.158, 0.69, 0.335, 0.008, 0.006]], (t, a) => (sen(a) > 0.2 && t > 0.15 ? 'flRosa' : PELE), { n: 7, sub: 2, cima: [0, 0, 1] });
    if (!Q) for (const k of [-1, 0, 1]) vara(b, 'cabeca', [s * 0.04, 0.34 + k * 0.01, 0.745], [s * 0.15, 0.33 + k * 0.035, 0.75], 0.004, 0.0015, 'lustro', 3);
  }
  // chapéu de palha entre as orelhas, com fita vermelha e uma florzinha espetada
  { const p = lugar(0, 0.535, 0.43, -0.12, 0.08); b.p('cabeca', C(0.128, 0.135, 0.016, q3(16, 10, 7)), p(), 'tatuPalha').p('cabeca', C(0.058, 0.084, 0.085, 9), p(0, 0.048, 0), 'tatuPalha').p('cabeca', C(0.08, 0.087, 0.026, 9), p(0, 0.021, 0), 'flVermelha');
    if (Q < 2) { vara(b, 'cabeca', [0.075, 0.55, 0.45], [0.1, 0.66, 0.455], 0.006, 0.005, 'musgo', 3); for (let k = 0; k < q3(5, 3, 0); k++) { const a = k * 6.283 / q3(5, 3, 1); b.p('cabeca', S(0.017 * gr(1.4), 5, 3), mat4(0.1 + cos(a) * 0.022, 0.665 + sen(a) * 0.022, 0.462, 0, 1, 1, 0.6), 'nuvemViva'); } b.p('cabeca', S(0.015, 5, 4), mat4(0.1, 0.665, 0.472), 'bandeira'); } }
  // lenço vermelho de bolinha, com o nó e as duas pontas no peito
  b.p('corpo', T(0.128, 0.028, 14), mat4(0, 0.362, 0.365, 0, 1.06, 1, 1, 0.12), 'flVermelha'); if (Q < 2) { b.p('corpo', S(0.03, 6, 4), mat4(0, 0.24, 0.385), 'flVermelha'); for (const s of [-1, 1]) b.p('corpo', K(0.045, 0.13, 4), mat4(s * 0.04, 0.185, 0.392, 0.78, 1, 1, 0.35, 0.12, s * 0.45), 'flVermelha'); } if (!Q) for (let k = 0; k < 9; k++) { const a = -2.6 + k * 0.55 + PI / 2; b.p('corpo', B(0.014, 0.014, 0.008), mat4(cos(a) * 0.14, 0.362 + sen(a) * 0.132, 0.39), 'lustro'); }
}, 4));
/** o canto do sorriso do tatu, rente ao focinho */
const riso2 = (b, s) => linha(b, 'cabeca', [[s * 0.03, 0.322, 0.775], [s * 0.052, 0.325, 0.7], [s * 0.078, 0.342, 0.625], [s * 0.096, 0.366, 0.585]], 0.005 * gr(1.5), 'escuro', 3);

// ── o casco da Dona Tartaruga: a cúpula em função de (u, v), com u e v de -1 a 1
const CX = 0.5, CZ = 0.62, CZ0 = -0.12, CY = 0.2, CH = 0.4, cupula = (u, v, h = 0) => { const r = Math.min(0.999, u * u + v * v), k = Math.sqrt(1 - r); return [u * (CX + h), CY + (CH + h) * k ** 0.86, CZ0 + v * (CZ + h)]; };
/** um escudo do casco: três degraus (a beirada funda, o anel vivo e o miolo dourado), como os anéis de crescimento */
function escudo(b, poli, cores) {
  const n = poli.length, m = poli.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]), anel = (k, h) => poli.map((p) => cupula(m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k, h)), L = Q > 1 ? [[0.95, 0], [0.8, 0.04]] : Q ? [[0.95, -0.01], [0.84, 0.036], [0.45, 0.05]] : [[0.96, -0.01], [0.86, 0.034], [0.6, 0.044], [0.52, 0.062], [0.26, 0.066]], R = L.map(([k, h]) => anel(k, h));
  for (let i = 0; i + 1 < R.length; i++) { const v = []; for (let j = 0; j < n; j++) { const q = (j + 1) % n; v.push(...R[i][j], ...R[i][q], ...R[i + 1][q], ...R[i][j], ...R[i + 1][q], ...R[i + 1][j]); } solta(b, 'corpo', v, cores[Math.min(i, cores.length - 1)]); }
  const u = R[R.length - 1], c = cupula(m[0], m[1], L[L.length - 1][1] + 0.006), v = []; for (let j = 0; j < n; j++) v.push(...u[j], ...u[(j + 1) % n], ...c); solta(b, 'corpo', v, cores[cores.length - 1]);
}
/** Dona Tartaruga: casco de escudos em degraus, xale de tricô, colar, flor na cabeça e o bule de chá que ela leva nas costas. ossos: as quatro patas (bracoE, bracoD, asaE, asaD), palpebra (o rabinho) */
export const tartaruga = nivel(() => criarBicho({ pai: { palpebra: 'corpo' }, corpo: [0, 0.02, -0.1], cabeca: [0, 0.27, 0.42], palpebra: [0, 0.2, -0.7], boca: [0, 0.548, 0.78], bracoE: [-0.33, 0.2, 0.3], bracoD: [0.33, 0.2, 0.3], asaE: [-0.33, 0.18, -0.48], asaD: [0.33, 0.18, -0.48] }, (b) => {
  const PELE = 'tartaPele', n = q3(16, 12, 8), m = q3(3, 2, 2), v = [], P = (i, j) => { const r = i / m * 0.985, a = j / n * 6.2832; return cupula(sen(a) * r, cos(a) * r); };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { v.push(...P(i, j), ...P(i + 1, j), ...P(i + 1, j + 1)); if (i) v.push(...P(i, j), ...P(i + 1, j + 1), ...P(i, j + 1)); } solta(b, 'corpo', v, 'escuro');
  // cinco escudos na linha das costas e quatro de cada lado
  const w = 0.25, W = 0.35, V = [-0.93, -0.555, -0.185, 0.185, 0.555, 0.93], M = [-0.74, -0.37, 0, 0.37, 0.74], cor = ['placaFunda', 'placaFunda', 'placaViva', 'placaViva', 'casco'], fora = (z) => Math.sqrt(0.93 - z * z);
  for (let k = 0; k < 5; k++) { const p = (k === 0 ? 0.62 : 1), q = (k === 4 ? 0.62 : 1); escudo(b, [[-w * p, V[k]], [w * p, V[k]], [W, M[k]], [w * q, V[k + 1]], [-w * q, V[k + 1]], [-W, M[k]]], Q > 1 ? ['placaFunda', 'placaViva'] : Q ? ['placaFunda', 'placaViva', 'casco'] : cor); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) escudo(b, [[s * W, M[k]], [s * w, V[k + 1]], [s * W, M[k + 1]], [s * fora(M[k + 1]), M[k + 1]], [s * fora((M[k] + M[k + 1]) / 2), (M[k] + M[k + 1]) / 2], [s * fora(M[k]), M[k]]], Q > 1 ? ['placaFunda', 'placaViva'] : Q ? ['placaFunda', 'placaViva', 'casco'] : cor);
  // a beirada: placas marginais viradas para fora, em dois tons, e o plastrão claro por baixo
  { const N = q3(18, 12, 8); for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * 6.2832; b.p('corpo', B(3.62 / N, 0.075, 0.13), mat4(sen(a) * CX * 1.02, 0.195, CZ0 + cos(a) * CZ * 1.02, Math.atan2(sen(a) / CX, cos(a) / CZ), 1, 1, 1, 0.5), k % 2 ? 'casco' : 'placaViva'); } }
  b.p('corpo', C(0.92, 0.8, 0.09, q3(16, 10, 7)), mat4(0, 0.145, CZ0, 0, CX, 1, CZ), 'palha');
  // patas largas de nadadeira: escamas na frente, membrana e unhas
  for (const s of [-1, 1]) {
    const o = s < 0 ? 'bracoE' : 'bracoD', t = s < 0 ? 'asaE' : 'asaD';
    corpo(b, o, [[s * 0.3, 0.22, 0.26, 0.11, 0.1], [s * 0.43, 0.19, 0.4, 0.1, 0.09], [s * 0.52, 0.1, 0.5, 0.095, 0.06], [s * 0.57, 0.045, 0.6, 0.115, 0.035], [s * 0.59, 0.03, 0.67, 0.09, 0.02]], (u, a) => (sen(a) > 0.1 && (u * 11 + Math.floor(a * 2) * 0.5) % 1 < 0.36 ? 'placaFunda' : PELE), { n: 8, sub: 3 });
    corpo(b, t, [[s * 0.3, 0.2, -0.46, 0.1, 0.09], [s * 0.42, 0.14, -0.58, 0.09, 0.075], [s * 0.48, 0.05, -0.66, 0.095, 0.04], [s * 0.5, 0.03, -0.7, 0.08, 0.02]], (u, a) => (sen(a) > 0.1 && (u * 8) % 1 < 0.36 ? 'placaFunda' : PELE), { n: 8, sub: 2 });
    for (const k of Q ? [] : [-1.5, -0.5, 0.5, 1.5]) { b.p(o, K(0.017, 0.055, 5), mat4(s * 0.59 + k * 0.042, 0.03, 0.695 - Math.abs(k) * 0.012, 0, 1, 1, 1, PI / 2 + 0.15), 'conchaCreme'); if (!Q) b.p(t, K(0.014, 0.045, 4), mat4(s * 0.5 + k * 0.036, 0.028, -0.735 + Math.abs(k) * 0.01, 0, 1, 1, 1, -PI / 2), 'conchaCreme'); }
  }
  corpo(b, 'palpebra', [[0, 0.2, -0.66, 0.05, 0.04], [0, 0.16, -0.78, 0.03, 0.026], [0.02, 0.13, -0.87, 0.006, 0.006]], PELE, { n: 6, sub: 1 });
  // pescoço com dobras e papo dourado; cabeça larga, bem redonda
  corpo(b, (t) => ['cabeca', suave(0.05, 0.75, t)], [[0, 0.25, 0.32, 0.15, 0.13], [0, 0.3, 0.5, 0.125, 0.12], [0, 0.42, 0.62, 0.105, 0.105], [0, 0.54, 0.655, 0.1, 0.1]], (t, a) => (sen(a) < -0.55 ? 'casco' : (t * q3(5, 4, 2)) % 1 < 0.25 ? 'placaFunda' : PELE), { n: 10, sub: 3 });
  corpo(b, 'cabeca', [[0, 0.62, 0.5, 0.07, 0.07], [0, 0.645, 0.57, 0.15, 0.135], [0, 0.645, 0.68, 0.172, 0.148], [0, 0.615, 0.79, 0.14, 0.11], [0, 0.6, 0.86, 0.088, 0.072], [0, 0.6, 0.895, 0.03, 0.03]], (t, a) => (sen(a) < -0.45 ? 'casco' : !Q && sen(a) > 0.82 && t < 0.5 ? 'placaFunda' : PELE), { n: 13, sub: 2 });
  corpo(b, 'boca', [[0, 0.525, 0.66, 0.1, 0.05], [0, 0.516, 0.77, 0.1, 0.05], [0, 0.526, 0.85, 0.05, 0.036]], 'casco', { n: 8, sub: 2 }); if (Q < 2) b.p('boca', S(0.075, 8, 4), mat4(0, 0.547, 0.785, 0, 1, 0.35, 1), 'boca');
  riso(b, 0.572, 0.893, 0.115, 0.007 * gr(), 'escuro', 0.032, 'cabeca', 0.075);
  for (const s of [-1, 1]) {
    olho(b, s * 0.105, 0.69, 0.765, 0.066, PELE, { giro: 0.5, iris: 'tartaIris', pupila: 0.48, tamIris: 0.82, sup: 0.5, inf: -0.7, inclina: -0.12, borda: 'escuro', baixo: 'placaViva', cilios: 3 });
    if (Q < 2) { b.p('cabeca', S(0.034, 7, 4), mat4(s * 0.125, 0.602, 0.805, s * 0.85, 1, 0.7, 0.4), 'flRosa'); b.p('cabeca', S(0.007, 4, 3), mat4(s * 0.018, 0.63, 0.888), 'escuro'); }
    if (!Q) for (const [y, z] of [[0.63, 0.62], [0.66, 0.59], [0.6, 0.66]]) b.p('cabeca', S(0.016, 5, 3), mat4(s * 0.158, y, z, 0, 0.4, 1, 1), 'casco');
  }
  // flor de lótus presa do lado, com duas folhas
  { const p = lugar(-0.1, 0.79, 0.665, 0.35, 0.5); if (Q < 2) for (const a of [0.9, 2.9]) b.p('cabeca', S(0.05, 6, 4), p(sen(a) * 0.075, -0.004, cos(a) * 0.075, a, 0.5, 0.16, 1.1), 'musgo'); for (const [N, r, inc, c] of Q > 1 ? [[5, 0.045, 0.5, 'petala']] : [[7, 0.052, 0.3, 'petala'], [5, 0.028, 0.95, 'toalha']]) for (let k = 0; k < N; k++) { const a = k / N * 6.283 + r * 20; b.p('cabeca', S(0.04, 5, 3), p(sen(a) * r, 0.014 + inc * 0.02, cos(a) * r, a, 0.52, 0.2, 1, -inc), c); } b.p('cabeca', S(0.02, 6, 4), p(0, 0.036, 0), 'bandeira'); }
  // cachecol de tricô, com o nó de lado, as duas pontas no peito e os pompons
  { const n = q3(12, 8, 6), G = mat4(0, 0.352, 0.565, 0, 1, 1, 1, -0.75); for (let k = 0; k < n; k++) { const a = k / n * 6.283; b.p('cabeca', B(0.92 / n, 0.062, 0.075), G.clone().multiply(mat4(sen(a) * 0.128, cos(a) * 0.126, 0, 0, 1, 1, 1, 0, -a)), k % 2 ? 'trico' : 'toalha'); }
    if (Q < 2) { b.p('cabeca', S(0.045, 7, 5), mat4(0.07, 0.29, 0.69, 0, 1, 1, 0.8), 'trico'); for (const [x, l, rz] of [[0.05, 0.13, -0.12], [0.1, 0.1, 0.22]]) { b.p('cabeca', B(0.055, l, 0.022), mat4(x, 0.27 - l / 2, 0.71, 0, 1, 1, 1, -0.12, rz), 'toalha').p('cabeca', B(0.057, 0.022, 0.026), mat4(x + rz * 0.06, 0.262 - l * 0.8, 0.712, 0, 1, 1, 1, -0.12, rz), 'trico'); b.p('cabeca', S(0.022, 6, 4), mat4(x + rz * 0.1, 0.25 - l, 0.715), 'nuvemViva'); } } }
  // o chá vai junto: toalhinha de renda, bule de bolinha e xícara no alto do casco
  { const y = cupula(0, -0.18, 0.062)[1], z = CZ0 - 0.13; b.p('corpo', C(0.17, 0.185, 0.02, q3(14, 9, 6)), mat4(0, y - 0.002, z), 'nuvemViva'); if (!Q) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; b.p('corpo', new THREE.ConeGeometry(0.036, 0.05, 3, 1, true), mat4(sen(a) * 0.19, y - 0.012, z + cos(a) * 0.19, a, 1, 1, 0.35, PI / 2 + 0.25), k % 2 ? 'petala' : 'nuvemViva'); }
    const p = lugar(-0.03, y + 0.075, z - 0.02); b.p('corpo', S(0.082, 9, 6), p(0, 0, 0, 0, 1, 0.88, 1), 'gota').p('corpo', C(0.045, 0.055, 0.02, 9), p(0, 0.07, 0), 'nuvemViva'); if (Q < 2) { b.p('corpo', S(0.016, 6, 4), p(0, 0.092, 0), 'bandeira').p('corpo', C(0.05, 0.045, 0.015, 9), p(0, -0.066, 0), 'nuvemViva').p('corpo', T(0.04, 0.011, 9), p(-0.092, 0.004, 0), 'nuvemViva'); vara(b, 'corpo', [0.03, y + 0.06, z - 0.02], [0.095, y + 0.125, z - 0.02], 0.022, 0.012, 'gota', 6); }
    if (!Q) for (let k = 0; k < 7; k++) { const a = k * 0.9; b.p('corpo', B(0.016, 0.016, 0.016), p(sen(a) * 0.076, (k % 3 - 1) * 0.026, cos(a) * 0.076, a), 'lustro'); }
    if (Q < 2) { const c = lugar(0.11, y + 0.032, z + 0.075); b.p('corpo', C(0.034, 0.02, 0.042, 9), c(), 'petala').p('corpo', C(0.03, 0.03, 0.006, 8), c(0, 0.02, 0), 'tronco').p('corpo', C(0.046, 0.04, 0.01, 9), c(0, -0.022, 0), 'nuvemViva'); if (!Q) b.p('corpo', T(0.016, 0.005, 7), c(0.04, 0, 0), 'petala'); } }
}, 4));

/** Dona Coruja: redonda e sem pescoço, rosto claro em coração, barriga creme com penas em meia-lua, óculos vermelhos e gravatinha. ossos: asaE e asaD (asas), bracoE (rabo), palpebra (penachos) */
export const coruja = nivel(() => criarBicho({ corpo: [0, 0.04, 0], cabeca: [0, 0.82, 0.0], palpebra: [0, 1.24, 0.0], boca: [0, 0.965, 0.3], asaE: [-0.3, 0.8, -0.02], asaD: [0.3, 0.8, -0.02], bracoE: [0, 0.24, -0.24] }, (b) => {
  const PE = 'pena', CL = 'penaClara', CR = 'conchaCreme', bola = (o, cor, x, y, z, sx, sy, sz, n = 12, m = 8, ry = 0, rx = 0, rz = 0) => b.p(o, S(1, q3(n, Math.ceil(n * 0.7), n > 13 ? 10 : 5), q3(m, Math.ceil(m * 0.7), n > 13 ? 6 : 4)), mat4(x, y, z, ry, sx, sy, sz, rx, rz), cor);
  // corpo de ovo, que entra na cabeça sem pescoço
  corpo(b, 'corpo', [[0, 0.09, 0.0, 0.13, 0.12], [0, 0.18, 0.0, 0.265, 0.235], [0, 0.4, 0.0, 0.35, 0.305], [0, 0.62, 0.0, 0.355, 0.3], [0, 0.86, 0.0, 0.3, 0.25]], PE, { n: 14, sub: 2, cima: [0, 0, 1] });
  bola('corpo', CR, 0, 0.42, 0.165, 0.262, 0.335, 0.175, 14, 9);
  // pena em escama: meia-lua escura com a clara por cima, deitada na pele (a de cima cobre a raiz da de baixo)
  const escama = (o, x, y, z, a, cai, w, h, beira, miolo) => { const L = (f, k, cor) => b.p(o, new THREE.CircleGeometry(w * f, q3(6, 4, 3), PI, PI), mat4(x + sen(a) * k, y, z + cos(a) * k, a, 1, h / w, 1, cai), cor); L(1, 0, beira); if (Q < 2) L(0.74, 0.005, miolo); };
  if (Q < 2) for (let i = 0, N = q3(6, 3); i < N; i++) { const y = 0.25 + i * q3(0.078, 0.15), m = q3([3, 4, 5, 4, 5, 4][i], 3 - (i % 2)); for (let k = 0; k < m; k++) { const x = (k - (m - 1) / 2) * q3(0.094, 0.14), u = (y - 0.42) / 0.335, z = 0.165 + 0.175 * Math.sqrt(Math.max(0.05, 1 - u * u - (x / 0.262) ** 2)); escama('corpo', x, y, z + 0.007 + i * 0.001, x * 2.2, -u * 0.55 - 0.1, 0.05 * gr(1.35), 0.062 * gr(1.35), 'casco', i % 2 ? CL : CR); } }
  // o resto do corpo e a nuca, em fileiras desencontradas
  if (Q < 2) {
    for (const [y, w, d, c, m] of Q ? [[0.31, 0.32, 0.28, 0.35, 7], [0.5, 0.35, 0.3, 0, 8], [0.67, 0.335, 0.285, -0.2, 7]] : [[0.27, 0.315, 0.275, 0.45, 11], [0.38, 0.347, 0.303, 0.15, 12], [0.49, 0.36, 0.31, 0, 11], [0.6, 0.358, 0.303, -0.1, 12], [0.7, 0.342, 0.288, -0.25, 11]]) for (let k = 0; k < m; k++) { const a = 0.98 + (k + 0.5) / m * (2 * PI - 1.96); escama('corpo', sen(a) * (w + 0.006), y, cos(a) * (d + 0.006), a, c * 0.6 - 0.08, 0.062 * gr(1.5), 0.085 * gr(1.5), cos(a) < 0.1 ? 'casco' : 'penaFunda', PE); }
    for (const [y, w, d, c, m] of Q ? [[0.98, 0.365, 0.295, 0, 6]] : [[0.93, 0.374, 0.302, 0.12, 9], [1.04, 0.374, 0.3, -0.2, 8], [1.14, 0.335, 0.27, -0.55, 7]]) for (let k = 0; k < m; k++) { const a = 1.25 + (k + 0.5) / m * (2 * PI - 2.5); escama('cabeca', sen(a) * (w + 0.004), y, cos(a) * (d + 0.004), a, c - 0.08, 0.06 * gr(1.5), 0.075 * gr(1.5), cos(a) < 0.1 ? 'casco' : 'penaFunda', PE); }
  }
  // gola: babado de penas compridas debaixo do queixo, atrás da gravata
  if (Q < 2) for (const [y, m, l, c, R] of Q ? [[0.75, 8, 0.13, CL, 0.012]] : [[0.715, 10, 0.125, 'casco', 0.0], [0.755, 11, 0.115, CL, 0.012], [0.79, 10, 0.09, CR, 0.022]]) for (let k = 0; k < m; k++) { const a = ((k + 0.5) / m - 0.5) * 2.5; bola('corpo', c, sen(a) * (0.318 + R), y - 0.02, cos(a) * (0.268 + R), 0.056 * gr(1.2), l * 0.72, 0.02, 5, 4, a, -0.16); }
  // cabeça larga e baixa
  corpo(b, 'cabeca', [[0, 0.74, 0.0, 0.27, 0.22], [0, 0.86, 0.0, 0.355, 0.285], [0, 1.02, 0.0, 0.375, 0.3], [0, 1.17, -0.01, 0.31, 0.25], [0, 1.27, -0.02, 0.14, 0.12]], PE, { n: 16, sub: 2, cima: [0, 0, 1] });
  for (const s of [-1, 1]) {
    // rosto em coração: um prato claro para cada olho, com beirada
    if (!Q) bola('cabeca', 'penaFunda', s * 0.15, 0.992, 0.188, 0.208, 0.214, 0.108, 14, 5, s * 0.3);
    bola('cabeca', 'casco', s * 0.146, 0.99, 0.205, 0.196, 0.2, 0.105, 16, 6, s * 0.3); bola('cabeca', CR, s * 0.143, 0.985, 0.225, 0.174, 0.178, 0.105, 16, 6, s * 0.3);
    olho(b, s * 0.15, 1.0, 0.25, 0.108, CR, { giro: 0.16, iris: 'bandeira', pupila: 0.6, tamIris: 1.0, sup: 0.95, inf: -1.35, inclina: 0, borda: 'escuro', baixo: CR });
    // raios do disco (penas finas que apontam para o olho) e a sobrancelha de penas, macia e caída para fora
    if (!Q) for (let k = 0; k < 13; k++) { const a = s * (-0.5 + k / 12 * 3.9), R = 0.158, X0 = sen(a) * R, Y0 = cos(a) * R * 1.02, z = 0.285 - s * X0 * 0.28; b.p('cabeca', K(0.012, k % 2 ? 0.05 : 0.036, 3), mat4(s * 0.143 + X0, 0.985 + Y0, z, 0, 1, 1, 0.5, -0.5 * cos(a), PI - a), k % 2 ? 'casco' : PE); }
    for (const [x, y, z, l, t, c] of Q ? [[0.13, 1.2, 0.245, 0.1, 1.25, CR]] : [[0.07, 1.185, 0.272, 0.062, 0.85, CR], [0.135, 1.213, 0.25, 0.07, 1.25, CR], [0.205, 1.205, 0.215, 0.06, 1.65, CL]]) bola('cabeca', c, s * x, y, z, 0.018, l, 0.018, 5, 4, s * 0.35, -0.35, -s * t);
    // correntinha dourada dos óculos, da haste até a nuca
    if (!Q) { const P = [[0.366, 1.035, 0.13], [0.39, 0.93, 0.11], [0.385, 0.83, 0.05], [0.352, 0.77, -0.05]]; for (let k = 0; k < 9; k++) { const t = k / 8 * 3, i = Math.min(2, Math.floor(t)), f = t - i, q = P[i].map((v, n) => v + (P[i + 1][n] - v) * f); b.p('cabeca', new THREE.OctahedronGeometry(0.0115), mat4(s * q[0], q[1], q[2]), 'bandeira'); } }
    // penachos curtos e macios, continuação da testa
for (const [x, y, z, h, w, t, c] of Q > 1 ? [[0.23, 1.17, 0.0, 0.25, 0.09, 0.62, PE]] : [[0.225, 1.15, 0.0, 0.25, 0.09, 0.62, PE], [0.2, 1.16, 0.04, 0.19, 0.062, 0.6, 'casco']]) b.p('palpebra', K(w, h, 5), mat4(s * (x + sen(t) * h / 2), y + cos(t) * h / 2, z, 0, 1, 1, 0.62, -0.05, -s * t), c);
    // asa dobrada, lisa, com três ordens de penas arredondadas
    const o = s < 0 ? 'asaE' : 'asaD', X = (y) => s * (0.375 - Math.abs(y - 0.55) * 0.12);
    bola(o, PE, X(0.62), 0.6, -0.02, 0.05, 0.25, 0.2, 10, 7);
    for (const [y, m, l, w, c] of Q > 1 ? [[0.38, 1, 0.2, 0.15, 'casco']] : Q ? [[0.34, 3, 0.17, 0.062, 'casco'], [0.55, 3, 0.12, 0.07, PE]] : [[0.32, 4, 0.18, 0.05, 'casco'], [0.45, 4, 0.14, 0.055, CL], [0.58, 4, 0.12, 0.06, PE]]) for (let k = 0; k < m; k++) { const u = m > 1 ? k / (m - 1) * 2 - 1 : 0; bola(o, c, X(y) + s * (0.02 + (y > 0.5 ? 0.028 : y > 0.4 ? 0.014 : 0) - Math.abs(u) * 0.012), y + Math.abs(u) * 0.02, -0.04 - u * 0.115, 0.022, l, w, 6, 5, 0, 0.1 + u * 0.16); }
    if (!Q) for (const [y, z, k] of [[0.72, 0.03, 0], [0.7, -0.08, 0], [0.625, 0.08, 0], [0.6, -0.02, 0], [0.6, -0.12, 0]]) b.p(o, new THREE.CircleGeometry(0.02, 6), mat4(X(y) + s * (y > 0.65 ? 0.048 : 0.072), y, z, s * PI / 2, 1, 1.25, 1, -0.12), CR);
    // pés gordinhos: calça de pena e três dedos
    bola('corpo', CL, s * 0.13, 0.1, 0.075 + 0.03 * Math.min(Q, 1), 0.1, 0.09, 0.12, 8, 5); for (const a of Q > 1 ? [0] : [-0.5, 0, 0.5]) { const x = s * 0.13 + sen(a) * 0.12, z = 0.09 + cos(a) * 0.12; bola('corpo', 'flAmarela', x, 0.03, z, Q > 1 ? 0.09 : 0.034, 0.03, 0.068, 5, 4, a); if (!Q) b.p('corpo', K(0.014, 0.04, 4), mat4(x + sen(a) * 0.065, 0.024, z + cos(a) * 0.065, a, 1, 1, 1, PI / 2 + 0.2), 'escuro'); }
    // óculos: aro vermelho fino na beira do prato, na frente do olho
    b.p('cabeca', T(0.12, 0.0095 * gr(1.3, 1.6), q3(18, 12, 12)), mat4(s * 0.164, 1.012, 0.378, s * 0.16), 'flVermelha');
    if (Q < 2) vara(b, 'cabeca', [s * 0.282, 1.03, 0.358], [s * 0.372, 1.04, 0.1], 0.009 * gr(), 0.008 * gr(), 'flVermelha', 4);
    // gravatinha
    b.p('corpo', K(0.066, 0.13, 4), mat4(s * 0.062, 0.735, 0.338, 0, 1, 1, 0.45, 0, s * PI / 2), 'flVermelha');
  }
  b.p('cabeca', T(0.046, 0.009 * gr(1.3, 1.6), 7, PI), mat4(0, 1.022, 0.397, 0, 1, 0.6, 1), 'flVermelha');
  if (!Q) for (const s of [-1, 1]) { b.p('corpo', K(0.036, 0.1, 4), mat4(s * 0.032, 0.67, 0.35, 0, 1, 1, 0.3, 0.1, s * 0.3), 'flVermelha'); for (const [x, y] of [[0.075, 0.757], [0.09, 0.722], [0.055, 0.728]]) b.p('corpo', B(0.013, 0.013, 0.01), mat4(s * x, y, 0.366), 'lustro'); }
  bola('corpo', 'bandeira', 0, 0.735, 0.358, 0.028, 0.028, 0.024, 7, 5);
  // bico curto e gordinho, bem à mostra entre os pratos do rosto
  corpo(b, 'cabeca', [[0, 0.985, 0.31, 0.03, 0.03], [0, 0.94, 0.365, 0.05, 0.04], [0, 0.885, 0.375, 0.032, 0.028], [0, 0.845, 0.36, 0.005, 0.006]], 'flAmarela', { n: 8, sub: 2, cima: [0, 0, 1] }); b.p('boca', K(0.036, 0.06, 5), mat4(0, 0.885, 0.325, 0, 1, 1, 0.8, PI - 0.15), 'papo');
  // pinta escura da testa e a pena de escrever atrás do penacho
  if (Q < 2) { b.p('cabeca', K(0.05, 0.15, 4), mat4(0, 1.14, 0.262, 0, 1, 1, 0.3, PI + 0.45), 'penaFunda'); vara(b, 'cabeca', [0.3, 1.09, 0.13], [0.345, 1.36, -0.12], 0.007 * gr(), 0.005 * gr(), 'bandeira', 4); bola('cabeca', 'nuvemViva', 0.343, 1.33, -0.09, 0.036, 0.11, 0.014, 7, 5, 0.9, -0.62, -0.15); }
  // rabo curto em leque
  for (let k = 0; k < q3(5, 3, 1); k++) { const u = Q > 1 ? 0 : k / (q3(5, 3, 1) - 1) * 2 - 1; bola('bracoE', k % 2 ? 'casco' : PE, u * 0.12, 0.19 + Math.abs(u) * 0.02, -0.31, Q > 1 ? 0.15 : 0.06, 0.15, 0.022, 6, 5, 0, 0.5, u * 0.35); }
}, 4));

/** Os Grilos da festa: qual 0 toca viola, 1 toca sanfona, 2 bate o pandeiro. ossos: bracoE e bracoD (com o instrumento), asaE e asaD (as asas), palpebra (as antenas) */
export const grilo = nivel((qual = 0) => criarBicho({ corpo: [0, 0.02, -0.02], cabeca: [0, 0.42, 0.05], palpebra: [0, 0.6, 0.12], boca: [0, 0.455, 0.17], bracoE: [-0.085, 0.38, 0.06], bracoD: [0.085, 0.38, 0.06], asaE: [-0.04, 0.4, -0.05], asaD: [0.04, 0.4, -0.05] }, (b) => {
  const PELE = 'griloPele', LI = 'placaFunda', BA = 'papo', COL = ['flVermelha', 'uniforme', 'lilas'][qual], ENF = ['bandeira', 'flVermelha', 'flAmarela'][qual];
  // barriga em gomos caindo para trás, peito e colete da festa
  corpo(b, 'corpo', [[0, 0.1, -0.3, 0.02, 0.02], [0, 0.15, -0.22, 0.06, 0.055], [0, 0.23, -0.12, 0.09, 0.085], [0, 0.31, -0.02, 0.098, 0.092], [0, 0.39, 0.03, 0.085, 0.08], [0, 0.45, 0.05, 0.05, 0.05]], (t, a) => (sen(a) < -0.35 ? BA : t < 0.58 ? ((t * q3(9, 5, 3)) % 1 < 0.35 ? LI : PELE) : COL), { n: 10, sub: q3(3, 2, 1) });
  if (Q < 2) for (const y of q3([0.3, 0.345, 0.39], [0.345], [])) b.p('corpo', S(0.011 * gr(), 5, 4), mat4(0, y, 0.105 - Math.abs(y - 0.34) * 0.3), ENF);
  // pernas: o par do meio apoia na frente; o de trás é o do pulo, coxa gorda e canela serrilhada
  for (const s of [-1, 1]) {
    linha(b, 'corpo', [[s * 0.06, 0.27, 0.03], [s * 0.14, 0.2, 0.08], [s * 0.125, 0.02, 0.1]], 0.015 * gr(1.3, 1.8), PELE, 5); if (Q < 2) vara(b, 'corpo', [s * 0.125, 0.018, 0.09], [s * 0.14, 0.012, 0.165], 0.018 * gr(), 0.011 * gr(), 'escuro', 5);
    corpo(b, 'corpo', [[s * 0.08, 0.24, -0.08, 0.03, 0.035], [s * 0.15, 0.3, -0.16, 0.036, 0.052], [s * 0.19, 0.37, -0.26, 0.022, 0.03], [s * 0.2, 0.4, -0.31, 0.014, 0.016]], (t, a) => (sen(a) > 0.6 && Q < 2 ? LI : PELE), { n: 7, sub: 2 });
    vara(b, 'corpo', [s * 0.2, 0.4, -0.31], [s * 0.185, 0.02, -0.18], 0.015 * gr(1.3, 1.7), 0.01 * gr(1.3, 1.7), LI, 5); if (Q < 2) vara(b, 'corpo', [s * 0.185, 0.018, -0.19], [s * 0.2, 0.012, -0.09], 0.016 * gr(), 0.01 * gr(), 'escuro', 5); if (!Q) for (let k = 0; k < 4; k++) { const u = 0.2 + k * 0.18; b.p('corpo', K(0.007, 0.028, 3), mat4(s * (0.2 - 0.015 * u), 0.4 - 0.38 * u, -0.325 + 0.13 * u, 0, 1, 1, 1, -1.3), 'flAmarela'); }
    // asas dobradas em telhado, de vidro com nervura; tremem quando ele canta
    const o = s < 0 ? 'asaE' : 'asaD'; corpo(b, o, [[s * 0.03, 0.425, -0.03, 0.014, 0.02], [s * 0.075, 0.385, -0.13, 0.01, 0.062], [s * 0.075, 0.29, -0.27, 0.007, 0.06], [s * 0.05, 0.19, -0.39, 0.004, 0.012]], (t, a) => (sen(a) > 0.55 ? 'capimPonta' : 'vidro'), { n: 6, sub: 2, n1: 5, n2: 4 }); if (!Q) for (const k of [-1, 1]) vara(b, o, [s * 0.05, 0.41, -0.06], [s * 0.084, 0.27 + k * 0.02, -0.3], 0.004, 0.003, LI, 3);
  }
  // cabeçona com olhos grandes de lado, bochecha e sorriso
  corpo(b, 'cabeca', [[0, 0.5, -0.06, 0.04, 0.05], [0, 0.515, 0.0, 0.112, 0.105], [0, 0.505, 0.08, 0.128, 0.115], [0, 0.48, 0.145, 0.095, 0.085], [0, 0.465, 0.175, 0.04, 0.04]], (t, a) => (sen(a) < -0.42 ? BA : PELE), { n: 12, sub: 2 }); corpo(b, 'boca', [[0, 0.435, 0.09, 0.05, 0.03], [0, 0.432, 0.15, 0.045, 0.028], [0, 0.442, 0.18, 0.015, 0.014]], BA, { n: 6, sub: 1 }); if (Q < 2) b.p('boca', S(0.036, 7, 4), mat4(0, 0.453, 0.16, 0, 1, 0.5, 0.7), 'boca'); riso(b, 0.467, 0.182, 0.066, 0.0055 * gr(1.4, 2), 'escuro', 0.024, 'cabeca', 0.03);
  for (const s of [-1, 1]) {
    olho(b, s * 0.082, 0.545, 0.105, 0.054, PELE, { giro: 0.45, iris: 'iris', pupila: 0.58, tamIris: 0.88, lados: 8, sup: 0.75, inf: -0.75, inclina: -0.05, borda: LI, baixo: PELE }); if (Q < 2) b.p('cabeca', S(0.02, 6, 4), mat4(s * 0.098, 0.482, 0.142, s * 0.7, 1, 0.7, 0.4), 'flRosa');
    linha(b, 'palpebra', Q > 1 ? [[s * 0.04, 0.59, 0.1], [s * 0.14, 0.8, 0.08]] : [[s * 0.035, 0.59, 0.12], [s * 0.065, 0.7, 0.15], [s * 0.12, 0.79, 0.12], [s * 0.19, 0.82, 0.04]], 0.0075 * gr(1.3, 1.9), LI, 4); if (Q < 2) b.p('palpebra', S(0.017 * gr(), 6, 4), mat4(s * (Q > 1 ? 0.14 : 0.195), Q > 1 ? 0.81 : 0.82, Q > 1 ? 0.08 : 0.03), ENF);
  }
  // cada um com o seu chapéu de festa
  if (qual === 0) { const p = lugar(0.0, 0.612, 0.015, -0.16, 0.1); b.p('cabeca', C(0.115, 0.122, 0.013, q3(14, 9, 6)), p(), 'tatuPalha').p('cabeca', C(0.048, 0.07, 0.07, 9), p(0, 0.038, 0), 'tatuPalha').p('cabeca', C(0.067, 0.073, 0.02, 9), p(0, 0.016, 0), 'flVermelha'); if (!Q) for (let k = 0; k < 7; k++) b.p('cabeca', K(0.01, 0.045, 3), p(sen(k * 0.9) * 0.12, -0.004, cos(k * 0.9) * 0.12, k * 0.9, 1, 1, 0.5, 1.7), 'casco'); }
  if (qual === 1) { const p = lugar(0.0, 0.615, 0.01, -0.15, -0.12); b.p('cabeca', S(0.092, 10, 5), p(0, 0.006, 0, 0, 1.12, 0.42, 1.05), 'uniforme').p('cabeca', C(0.075, 0.078, 0.022, 10), p(0, -0.012, 0), 'bandeira').p('cabeca', S(0.02 * gr(), 6, 4), p(0, 0.05, 0), 'flVermelha'); }
  if (qual === 2) { const p = lugar(0, 0.606, 0.0, -0.1, 0); b.p('cabeca', T(0.085, 0.012 * gr(), q3(14, 9, 7)), p(0, 0, 0, 0, 1, 1, 1, PI / 2), 'musgo'); for (let k = 0; k < q3(8, 5, 3); k++) { const N = q3(8, 5, 3), a = k / N * 6.283 + 0.39, c = ['flRosa', 'flAmarela', 'nuvemViva'][k % 3]; b.p('cabeca', S(0.027 * gr(1.2, 1.4), 6, 4), p(sen(a) * 0.086, 0.012, cos(a) * 0.086, 0, 1, 0.75, 1), c); if (!Q) b.p('cabeca', S(0.011, 4, 3), p(sen(a) * 0.1, 0.022, cos(a) * 0.1), 'bandeira'); } }
  // lenço de bandeirinha no pescoço
  if (Q < 2) b.p('corpo', T(0.062, 0.016, 10), mat4(0, 0.425, 0.055, 0, 1, 1, 1, PI / 2 - 0.35), ENF); if (Q < 2) for (const u of [-1, 0, 1]) b.p('corpo', K(0.022, 0.05, 3), mat4(u * 0.045, 0.396, 0.115 - Math.abs(u) * 0.02, 0, 1, 1, 0.3, PI), [COL, 'nuvemViva', ENF][u + 1]);
  const braco = (s, m) => { const o = s < 0 ? 'bracoE' : 'bracoD', a = [s * 0.08, 0.375, 0.05], c = [s * 0.16, 0.3, 0.1]; linha(b, o, Q > 1 ? [a, m] : [a, c, m], 0.016 * gr(1.3, 1.8), PELE, 5); b.p(o, S(0.024 * gr(), 6, 4), mat4(...m), PELE); if (!Q) b.p(o, T(0.02, 0.008, 7), mat4(m[0] + (c[0] - m[0]) * 0.25, m[1] + (c[1] - m[1]) * 0.25, m[2] + (c[2] - m[2]) * 0.25, 0.4), COL); };
  if (qual === 0) {   // viola caipira atravessada no peito; a outra mão puxa as cordas
    braco(-1, [-0.19, 0.4, 0.2]); braco(1, [0.075, 0.275, 0.215]);
    const p = lugar(0.03, 0.285, 0.165, 0, 1.06); b.p('bracoE', C(0.075, 0.075, 0.04, q3(13, 8, 6)), p(0, -0.045, 0, 0, 1, 1, 1, PI / 2), 'casco').p('bracoE', C(0.056, 0.056, 0.04, q3(12, 8, 6)), p(0, 0.04, 0, 0, 1, 1, 1, PI / 2), 'casco'); b.p('bracoE', B(0.026, 0.2, 0.018), p(0, 0.17, 0.012), 'tronco').p('bracoE', B(0.042, 0.055, 0.018), p(0, 0.29, 0.008), 'cinto');
    if (Q < 2) { b.p('bracoE', C(0.071, 0.071, 0.006, 13), p(0, -0.045, 0.021, 0, 1, 1, 1, PI / 2), 'palha').p('bracoE', C(0.025, 0.025, 0.008, 9), p(0, 0.0, 0.022, 0, 1, 1, 1, PI / 2), 'preto').p('bracoE', B(0.05, 0.012, 0.012), p(0, -0.075, 0.026), 'cinto'); for (const x of q3([-0.008, 0, 0.008], [0], [])) b.p('bracoE', B(0.0025 * gr(2), 0.34, 0.003), p(x, 0.1, 0.028), 'lustro'); } if (!Q) for (const s of [-1, 1]) for (const y of [0.275, 0.3]) b.p('bracoE', S(0.008, 4, 3), p(s * 0.027, y, 0.008), 'bandeira');
  } else if (qual === 1) {   // sanfona: cada mão leva uma caixa e meio fole; abrindo os braços ela respira
    braco(-1, [-0.155, 0.28, 0.19]); braco(1, [0.155, 0.28, 0.19]);
    for (const s of [-1, 1]) { const o = s < 0 ? 'bracoE' : 'bracoD'; b.p(o, B(0.045, 0.17, 0.09), mat4(s * 0.12, 0.275, 0.16), 'flVermelha'); if (Q < 2) { b.p(o, B(0.048, 0.02, 0.094), mat4(s * 0.12, 0.35, 0.16), 'bandeira'); for (let k = 0; k < q3(5, 3, 0); k++) b.p(o, B(0.012, 0.018 * gr(1.3), 0.012), mat4(s * 0.12, 0.215 + k * q3(0.026, 0.045, 0), 0.208), s < 0 ? 'lustro' : 'preto'); } for (let k = 0; k < q3(4, 2, 1); k++) b.p(o, B(q3(0.02, 0.036, 0.09), 0.145 + (k % 2) * 0.016, 0.075 + (k % 2) * 0.01), mat4(s * (0.088 - k * q3(0.022, 0.036, 0)) - (Q > 1 ? s * 0.035 : 0), 0.275, 0.16), k % 2 ? 'nuvemViva' : 'uniforme'); }
  } else {   // pandeiro de fita, com as platinelas; a outra mão bate no couro
    braco(-1, [-0.155, 0.345, 0.2]); braco(1, [0.09, 0.33, 0.24]);
    const p = lugar(-0.075, 0.33, 0.21, -0.25, 0, 0.5); b.p('bracoE', C(0.09, 0.09, 0.034, q3(15, 10, 7)), p(0, 0, 0, 0, 1, 1, 1, PI / 2), 'flVermelha').p('bracoE', C(0.08, 0.08, 0.038, q3(14, 9, 7)), p(0, 0, 0, 0, 1, 1, 1, PI / 2), 'conchaCreme'); if (Q < 2) for (let k = 0; k < q3(6, 4, 0); k++) { const a = k / q3(6, 4, 1) * 6.283 + 0.3; b.p('bracoE', C(0.017, 0.017, 0.014, 7), p(sen(a) * 0.091, cos(a) * 0.091, 0, 0, 1, 1, 1, PI / 2), 'bandeira'); } if (Q < 2) for (const [x, c] of [[-0.02, 'flAmarela'], [0.0, 'gota'], [0.02, 'flRosa']]) b.p('bracoE', B(0.013 * gr(1.2), 0.11, 0.005), p(x, -0.14, 0, 0, 1, 1, 1, 0.1, x * 8), c);
  }
}, 4));
