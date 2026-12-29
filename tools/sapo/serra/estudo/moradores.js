// Esboço em volumes dos moradores da Serra, para a folha de aprovação. NÃO é o modelo do jogo: serve para combinar silhueta, pose, cores e objetos.
import * as THREE from 'three';
import { mat4 } from 'JS/geo.js';
import { criarBicho } from 'JS/bichos.js';
import { S, B, C, K, T, olho, vara, malha, forma, pele, pontoOlho, ponto, pivos, juntas, sorriso, cola, toca, narina, sobrancelha, carregarBases } from 'JS/pantano-aberto.js';
export { carregarBases };

const V = (...a) => new THREE.Vector3(...a), cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
/** corpo por seções: L = [x, y, z, meia largura, meia altura] ao longo da espinha; cor(t, ângulo, ponto) → rampa. cima: para onde aponta a "altura" */
function corpo(b, osso, L, cor, { n = 10, sub = 3, cima = [0, 1, 0] } = {}) {
  const A = [], m = (L.length - 1) * sub, up = V(...cima); let lado0 = null;
  for (let i = 0; i <= m; i++) { const k = Math.min(L.length - 2, Math.floor(i / sub)), f = i / sub - k, P = [L[Math.max(0, k - 1)], L[k], L[k + 1], L[Math.min(L.length - 1, k + 2)]]; A.push(L[0].map((_, j) => { const v = cat(P[0][j], P[1][j], P[2][j], P[3][j], f); return j > 2 ? Math.max(0.003, v) : v; })); }
  const an = A.map((q, i) => { const c = V(...q), t = V(...A[Math.min(m, i + 1)]).sub(V(...A[Math.max(0, i - 1)])).normalize(), s = up.clone().cross(t); if (s.length() < 0.12 && lado0) s.copy(lado0); s.normalize(); lado0 = s; const u = t.clone().cross(s); return { c, p: Array.from({ length: n }, (_, j) => { const a = j / n * 6.28318; return c.clone().addScaledVector(s, Math.cos(a) * q[3]).addScaledVector(u, Math.sin(a) * q[4]); }) }; });
  const G = new Map(), tri = (a, c, d, r, o) => { const nn = c.clone().sub(a).cross(d.clone().sub(a)); if (nn.dot(a.clone().add(c).add(d).divideScalar(3).sub(o)) < 0) [c, d] = [d, c]; if (!G.has(r)) G.set(r, []); G.get(r).push(...a, ...c, ...d); };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, a = an[i].p[j], c = an[i].p[j1], d = an[i + 1].p[j1], e = an[i + 1].p[j], o = an[i].c.clone().lerp(an[i + 1].c, 0.5), r = typeof cor === 'function' ? cor((i + 0.5) / m, (j + 0.5) / n * 6.28318, a.clone().lerp(d, 0.5)) : cor; if (!r) continue; tri(a, c, d, r, o); tri(a, d, e, r, o); }
  for (const [i, r] of [[0, 0.01], [m, 0.99]]) for (let j = 0; j < n; j++) tri(an[i].c, an[i].p[j], an[i].p[(j + 1) % n], typeof cor === 'function' ? cor(r, (j + 0.5) / n * 6.28, an[i].c) ?? 'escuro' : cor, an[i ? i - 1 : 1].c);
  for (const [r, l] of G) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); b.p(osso, g, new THREE.Matrix4(), r); }
}
const fio = (b, o, pts, r, cor, n = 5) => { for (let i = 0; i < pts.length - 1; i++) { vara(b, o, pts[i], pts[i + 1], r, r * 0.92, cor, n); if (i) b.p(o, S(r * 1.25, 6, 4), mat4(...pts[i]), cor); } };
/** chapa fina dos dois lados */
const chapa = (b, osso, P, cor) => { const l = []; for (const [p, q, r, s] of P) for (const t of [[p, q, r], [p, r, s], [p, r, q], [p, s, r]]) for (const v of t) l.push(...v); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); b.p(osso, g, new THREE.Matrix4(), cor); };
const carta = (b, o, M, k = 1) => { b.p(o, B(0.2 * k, 0.13 * k, 0.012), M, 'nuvemViva'); for (const s of [-1, 1]) b.p(o, B(0.115 * k, 0.012 * k, 0.006), M.clone().multiply(mat4(s * 0.046 * k, 0.024 * k, 0.008, 0, 1, 1, 1, 0, s * 0.6)), 'gota'); b.p(o, S(0.017 * k, 6, 4), M.clone().multiply(mat4(0, -0.008 * k, 0.008, 0, 1, 1, 0.5)), 'flVermelha'); };
const riso = (b, y, z, w, e, cor, ri = 0.02, osso = 'cabeca', fundo = 0.03) => { let a = null; for (let k = 0; k <= 8; k++) { const u = k / 4 - 1, p = [u * w, y + ri * u * u, z - fundo * u * u]; if (a) vara(b, osso, a, p, e, e, cor, 4); a = p; } };

/** Dona Alva: garça-branca-grande. Um pé trabalha, o outro está de folga (de pantufa) */
export const alva = () => criarBicho({ cabeca: [0, 1.62, 0.12], palpebra: [0, 1.76, 0.3], boca: [0, 1.7, 0.5] }, (b) => {
  corpo(b, 'corpo', [[0, 0.7, -0.6, 0.05, 0.02], [0, 0.76, -0.44, 0.12, 0.07], [0, 0.87, -0.2, 0.2, 0.18], [0, 0.97, 0.03, 0.205, 0.215], [0, 1.05, 0.17, 0.14, 0.16], [0, 1.13, 0.25, 0.08, 0.09]], 'pelugem', { n: 12 });
  corpo(b, 'corpo', [[0, 1.05, 0.14, 0.1, 0.12], [0, 1.16, 0.27, 0.078, 0.085], [0, 1.29, 0.27, 0.062, 0.066], [0, 1.4, 0.16, 0.056, 0.06], [0, 1.5, 0.09, 0.054, 0.058], [0, 1.62, 0.1, 0.058, 0.062], [0, 1.72, 0.18, 0.07, 0.07]], 'nuvemViva', { cima: [0, 0.3, 1] });
  corpo(b, 'cabeca', [[0, 1.73, 0.03, 0.03, 0.03], [0, 1.755, 0.1, 0.1, 0.09], [0, 1.755, 0.22, 0.125, 0.11], [0, 1.735, 0.33, 0.085, 0.076], [0, 1.72, 0.41, 0.046, 0.044]], (t, a) => (t > 0.62 && t < 0.9 && Math.abs(Math.cos(a)) > 0.62 && Math.sin(a) > -0.3 ? 'lirio' : 'nuvemViva'));   // a pele verde na frente do olho é da época de namoro
  corpo(b, 'cabeca', [[0, 1.725, 0.39, 0.043, 0.04], [0, 1.705, 0.56, 0.029, 0.027], [0, 1.68, 0.74, 0.016, 0.016], [0, 1.655, 0.9, 0.004, 0.004]], (t, a) => (Math.abs(Math.sin(a)) < 0.35 ? 'casco' : 'flAmarela'), { n: 8, sub: 2 });
  for (const s of [-1, 1]) {
    olho(b, s * 0.093, 1.79, 0.25, 0.068, 'nuvemViva', { giro: 0.6, iris: 'bandeira', pupila: 0.36, sup: 0.22, inf: -0.62, inclina: -0.1, borda: 'escuro', olheira: 'nuvemSeca', cilios: 2 });
    corpo(b, 'corpo', [[s * 0.13, 1.08, 0.13, 0.03, 0.05], [s * 0.2, 0.99, 0.02, 0.045, 0.15], [s * 0.19, 0.88, -0.22, 0.04, 0.14], [s * 0.1, 0.77, -0.5, 0.02, 0.06], [s * 0.05, 0.7, -0.68, 0.01, 0.01]], (t, a, p) => (t > 0.45 && Math.sin(a) < -0.3 ? 'nuvemSeca' : 'nuvemViva'), { n: 8 });
    b.p('cabeca', T(0.062, 0.009, 12), mat4(s * 0.062, 1.715, 0.56, 0, 1, 1, 1, -0.1), 'flVermelha');   // óculos na ponta do nariz
  }
  for (let k = 0; k < 7; k++) { const u = (k - 3) / 3; vara(b, 'corpo', [u * 0.09, 1.02 - Math.abs(u) * 0.03, -0.08], [u * 0.2, 0.68 - (k % 2) * 0.05, -0.78 + Math.abs(u) * 0.1], 0.013, 0.003, 'lustro', 4); }   // as plumas compridas das costas
  // perna que trabalha e perna de folga
  fio(b, 'corpo', [[0.05, 0.84, 0.0], [0.05, 0.44, -0.05], [0.03, 0.03, 0.01]], 0.02, 'escuro'); b.p('corpo', S(0.034, 6, 5), mat4(0.05, 0.44, -0.05), 'escuro'); for (const [a, l] of [[-0.5, 0.17], [0, 0.2], [0.5, 0.17], [3.14, 0.12]]) vara(b, 'corpo', [0.03, 0.02, 0.01], [0.03 + Math.sin(a) * l, 0.012, 0.01 + Math.cos(a) * l], 0.017, 0.009, 'escuro', 5);
  fio(b, 'bracoE', [[-0.09, 0.84, 0.03], [-0.13, 0.6, -0.1], [-0.13, 0.47, 0.18]], 0.02, 'escuro'); b.p('bracoE', S(0.075, 8, 6), mat4(-0.13, 0.43, 0.26, 0, 0.85, 0.72, 1.55, 0.3), 'petala').p('bracoE', T(0.045, 0.024, 9), mat4(-0.13, 0.475, 0.19, 0, 1, 1, 1, 1.35), 'laClara').p('bracoE', S(0.03, 6, 5), mat4(-0.13, 0.49, 0.33), 'laClara');
  // quepe e bolsa do posto
  const q = (x, y, z) => mat4(0.0, 1.88, 0.15, 0, 1, 1, 1, -0.12, 0.1).multiply(mat4(x, y, z)); b.p('cabeca', C(0.135, 0.108, 0.075, 12), q(0, 0.03, 0), 'uniforme').p('cabeca', C(0.112, 0.112, 0.03, 12), q(0, -0.012, 0), 'bandeira').p('cabeca', C(0.11, 0.115, 0.016, 12), q(0, -0.02, 0.055), 'escuro').p('cabeca', B(0.05, 0.034, 0.012), q(0, 0.03, 0.122), 'nuvemViva');
  fio(b, 'corpo', [[-0.07, 1.14, 0.12], [0.05, 1.1, 0.29], [0.18, 0.98, 0.2], [0.245, 0.8, 0.06]], 0.014, 'madeira', 4); b.p('corpo', B(0.07, 0.17, 0.23), mat4(0.265, 0.74, 0.03, 0, 1, 1, 1, 0.05), 'pelo').p('corpo', B(0.078, 0.08, 0.24), mat4(0.268, 0.8, 0.03), 'madeira').p('corpo', B(0.012, 0.035, 0.035), mat4(0.312, 0.765, 0.03), 'bandeira'); carta(b, 'corpo', mat4(0.262, 0.85, 0.04, 1.57, 1, 1, 1, 0, 0.12), 0.8);
});

/** Lalá: lontra em pé, medalha antes da corrida e bandeira de CHEGADA na largada */
export const lala = () => criarBicho({ cabeca: [0, 0.78, 0.03], palpebra: [0, 0.95, 0.2], boca: [0, 0.8, 0.28], bracoD: [0.14, 0.62, 0.04] }, (b) => {
  corpo(b, 'corpo', [[0, 0.03, -0.02, 0.1, 0.1], [0, 0.12, -0.01, 0.19, 0.18], [0, 0.3, 0, 0.195, 0.19], [0, 0.48, 0.0, 0.165, 0.16], [0, 0.64, 0.02, 0.145, 0.138], [0, 0.76, 0.03, 0.13, 0.125], [0, 0.86, 0.02, 0.12, 0.11]], (t, a, p) => (p.z > 0.085 && Math.abs(p.x) < 0.13 && p.y > 0.12 ? 'pelugemNoite' : 'pelo'), { n: 14, cima: [0, 0, 1] });
  corpo(b, 'corpo', [[0, 0.12, -0.08, 0.14, 0.11], [0.03, 0.08, -0.26, 0.115, 0.08], [0.14, 0.06, -0.48, 0.08, 0.055], [0.32, 0.055, -0.62, 0.048, 0.036], [0.52, 0.05, -0.64, 0.01, 0.01]], 'pelo', { n: 8 });
  corpo(b, 'cabeca', [[0, 0.9, -0.17, 0.05, 0.05], [0, 0.915, -0.08, 0.16, 0.125], [0, 0.905, 0.05, 0.18, 0.135], [0, 0.87, 0.17, 0.14, 0.1], [0, 0.845, 0.26, 0.095, 0.07], [0, 0.845, 0.3, 0.05, 0.04]], (t, a) => (Math.sin(a) < -0.25 ? 'pelugemNoite' : 'pelo'), { n: 14 });
  for (const s of [-1, 1]) {
    olho(b, s * 0.088, 0.965, 0.135, 0.062, 'pelo', { giro: 0.32, iris: 'casco', pupila: 0.54, tamIris: 0.86, sup: 0.95, inf: -0.5, inclina: -0.06, borda: 'escuro', baixo: 'pelugemNoite' });
    b.p('cabeca', S(0.052, 8, 6), mat4(s * 0.043, 0.838, 0.283, 0, 1, 0.85, 0.85), 'pelugemNoite').p('cabeca', S(0.04, 7, 5), mat4(s * 0.165, 0.985, -0.05, 0, 1, 1, 0.5), 'pelo').p('cabeca', S(0.024, 6, 4), mat4(s * 0.168, 0.985, -0.034, 0, 1, 1, 0.5), 'peloNoite');
    for (const k of [-1, 0, 1]) vara(b, 'cabeca', [s * 0.07, 0.84 + k * 0.012, 0.3], [s * 0.2, 0.835 + k * 0.045, 0.29], 0.0045, 0.002, 'lustro', 3);
    b.p('corpo', S(0.09, 8, 6), mat4(s * 0.145, 0.035, 0.13, s * 0.35, 0.95, 0.38, 1.45), 'pelo'); for (const k of [-1, 0, 1]) b.p('corpo', S(0.026, 5, 4), mat4(s * 0.145 + Math.sin(s * 0.35 + k * 0.32) * 0.135, 0.028, 0.13 + Math.cos(s * 0.35 + k * 0.32) * 0.135), 'peloNoite');   // pés com membrana
    b.p('cabeca', T(0.052, 0.014, 11), mat4(s * 0.062, 1.045, 0.055, s * 0.2, 1, 1, 1, -0.85), 'flVermelha').p('cabeca', C(0.045, 0.045, 0.012, 10), mat4(s * 0.062, 1.043, 0.053, s * 0.2, 1, 1, 1, 0.72), 'agua');
  }
  b.p('cabeca', S(0.035, 8, 6), mat4(0, 0.875, 0.322, 0, 1.15, 0.8, 0.7), 'preto').p('cabeca', B(0.03, 0.03, 0.012), mat4(0, 0.795, 0.305), 'lustro'); riso(b, 0.805, 0.318, 0.07, 0.007, 'cinto', 0.022, 'cabeca', 0.04); b.p('cabeca', T(0.165, 0.015, 14), mat4(0, 0.985, -0.03, 0, 1.03, 1, 0.8, 1.0), 'flVermelha');
  corpo(b, 'bracoD', [[0.12, 0.66, 0.03, 0.06, 0.06], [0.24, 0.6, 0.09, 0.05, 0.05], [0.32, 0.7, 0.16, 0.042, 0.042], [0.34, 0.77, 0.18, 0.045, 0.045]], 'pelo', { n: 8 }); vara(b, 'bracoD', [0.33, 0.55, 0.17], [0.38, 1.36, 0.2], 0.014, 0.014, 'madeira', 6); b.p('bracoD', S(0.022, 6, 5), mat4(0.38, 1.375, 0.2), 'bandeira');
  { const o = (i, j) => [0.38 + i * 0.075, 1.33 - j * 0.07 + Math.sin(i * 1.1) * 0.018 - i * 0.008, 0.2 + Math.sin(i * 1.4) * 0.03], br = [], pr = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) ((i + j) % 2 ? pr : br).push([o(i, j), o(i, j + 1), o(i + 1, j + 1), o(i + 1, j)]); chapa(b, 'bracoD', br, 'lustro'); chapa(b, 'bracoD', pr, 'preto'); }
  corpo(b, 'bracoE', [[-0.12, 0.66, 0.03, 0.06, 0.06], [-0.27, 0.54, 0.02, 0.05, 0.05], [-0.25, 0.42, 0.1, 0.044, 0.044], [-0.17, 0.39, 0.15, 0.045, 0.04]], 'pelo', { n: 8 });
  for (const s of [-1, 1]) chapa(b, 'corpo', [[[s * 0.1, 0.76, 0.12], [s * 0.065, 0.76, 0.14], [0.012 * s - 0.018, 0.55, 0.186], [0.012 * s + 0.018, 0.55, 0.186]]], s > 0 ? 'gota' : 'flVermelha'); b.p('corpo', C(0.062, 0.062, 0.02, 12), mat4(0, 0.5, 0.192, 0, 1, 1, 1, 1.5), 'flAmarela').p('corpo', B(0.014, 0.055, 0.01), mat4(0.004, 0.5, 0.207), 'cinto').p('corpo', B(0.02, 0.012, 0.01), mat4(-0.008, 0.52, 0.207), 'cinto');
});

/** Capitão Zum: andorinhão-de-coleira. No chão, só se segura (pés minúsculos); a encomenda é o pedestal dele */
export const zum = (aberto = false) => criarBicho({ cabeca: [0, 0.86, 0.07], palpebra: [0, 1.0, 0.25], boca: [0, 0.93, 0.28] }, (b) => {
  const cx = aberto ? 0 : 1; if (cx) { b.p('corpo', B(0.5, 0.3, 0.42), mat4(0, 0.15, 0.02, 0.12), 'trilha').p('corpo', B(0.07, 0.305, 0.426), mat4(0, 0.151, 0.02, 0.12), 'flVermelha').p('corpo', B(0.506, 0.06, 0.426), mat4(0, 0.151, 0.02, 0.12), 'flVermelha'); carta(b, 'corpo', mat4(-0.15, 0.225, 0.246, 0.12), 0.75); }
  corpo(b, 'corpo', [[0, 0.36, -0.2, 0.05, 0.04], [0, 0.44, -0.12, 0.11, 0.1], [0, 0.57, -0.01, 0.155, 0.155], [0, 0.71, 0.05, 0.17, 0.17], [0, 0.82, 0.07, 0.152, 0.145], [0, 0.9, 0.07, 0.14, 0.13]], (t, a, p) => (p.y > 0.735 && p.y < 0.825 ? 'nuvemViva' : p.y < 0.72 && Math.sin(a) > 0.5 ? 'noitePedra' : 'escuro'), { n: 14, cima: [0, 0.2, 1] });
  corpo(b, 'cabeca', [[0, 0.98, -0.12, 0.06, 0.06], [0, 0.995, -0.03, 0.17, 0.15], [0, 0.98, 0.1, 0.185, 0.155], [0, 0.95, 0.21, 0.13, 0.1], [0, 0.93, 0.27, 0.07, 0.05]], 'escuro', { n: 14 });
  corpo(b, 'cabeca', [[0, 0.928, 0.23, 0.085, 0.036], [0, 0.918, 0.285, 0.05, 0.022], [0, 0.9, 0.315, 0.008, 0.01]], (t, a) => (Math.abs(Math.sin(a)) < 0.4 ? 'preto' : 'noitePedra'), { n: 8, sub: 2 });
  for (const s of [-1, 1]) {
    olho(b, s * 0.1, 1.0, 0.185, 0.07, 'noitePedra', { giro: 0.42, iris: 'casco', pupila: 0.42, sup: 0.36, inf: -0.62, inclina: 0.3, borda: 'preto', olheira: 'noitePedra' }); sobrancelha(b, s, [s * 0.1, 1.0, 0.185], 0.07, [-0.7, 0.62], [0.9, 1.0], 0.022, 'nuvemViva', { n: 4, lisa: true });
    if (aberto) corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.12, 0.78, 0.02, 0.04, 0.14], [s * 0.42, 0.93, 0.03, 0.026, 0.13], [s * 0.72, 0.96, -0.05, 0.018, 0.1], [s * 1.02, 0.9, -0.22, 0.012, 0.06], [s * 1.25, 0.8, -0.42, 0.005, 0.008]], (t, a) => (Math.sin(a) < 0 && t > 0.2 ? 'noitePedra' : 'escuro'), { n: 8, cima: [0, 0, 1] });
    else corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.135, 0.8, 0.05, 0.03, 0.05], [s * 0.21, 0.69, -0.02, 0.032, 0.125], [s * 0.2, 0.53, -0.2, 0.024, 0.105], [s * 0.04, 0.42, -0.52, 0.014, 0.07], [-s * 0.24, 0.46, -0.9, 0.005, 0.01]], (t, a) => (Math.sin(a) < -0.2 && t > 0.3 ? 'noitePedra' : 'escuro'), { n: 8 });
    chapa(b, 'corpo', [[[0, 0.42, -0.16], [s * 0.08, 0.41, -0.16], [s * 0.1, 0.26, -0.42], [s * 0.01, 0.31, -0.33]]], 'escuro');
    b.p('corpo', S(0.03, 6, 5), mat4(s * 0.07, 0.335, 0.1), 'noitePedra'); for (const k of [-1, 0, 1]) vara(b, 'corpo', [s * 0.07, 0.33, 0.12], [s * 0.07 + k * 0.03, 0.302, 0.19], 0.011, 0.006, 'preto', 4);
    b.p('cabeca', S(0.07, 7, 5), mat4(s * 0.17, 0.95, 0.03, 0, 0.35, 1.25, 0.85), 'pelo').p('cabeca', T(0.056, 0.016, 11), mat4(s * 0.068, 1.12, 0.12, s * 0.2, 1, 1, 1, -0.75), 'bandeira').p('cabeca', C(0.048, 0.048, 0.012, 10), mat4(s * 0.068, 1.118, 0.118, s * 0.2, 1, 1, 1, 0.82), 'agua');
  }
  b.p('cabeca', new THREE.SphereGeometry(0.192, 12, 5, 0, 6.2832, 0, 1.4), mat4(0, 0.995, 0.02, 0, 1, 0.92, 1, -0.32), 'pelo').p('cabeca', T(0.186, 0.018, 14), mat4(0, 1.03, 0.012, 0, 1, 1, 1, 1.25), 'madeira');   // touca de aviador
  b.p('corpo', T(0.155, 0.042, 13), mat4(0, 0.845, 0.075, 0, 1.05, 1, 1, 1.45), 'flAmarela'); chapa(b, 'corpo', [[[0.06, 0.87, -0.08], [0.1, 0.8, -0.08], [0.26, 0.84, -0.3], [0.2, 0.93, -0.3]], [[0.2, 0.93, -0.3], [0.26, 0.84, -0.3], [0.42, 0.9, -0.46], [0.34, 0.99, -0.48]]], 'flAmarela');
  b.p('corpo', C(0.03, 0.03, 0.014, 9), mat4(0.075, 0.67, 0.232, 0.3, 1, 1, 1, 1.45), 'bandeira'); for (const s of [-1, 1]) b.p('corpo', K(0.02, 0.07, 4), mat4(0.075 + s * 0.052, 0.678, 0.228 - s * 0.012, 0.3, 1, 1, 0.4, 0, -s * 1.45), 'lustro');
});

/** Nina: perereca-de-vidro. Coração à mostra, e uma folha pequena demais para esconder */
export const nina = () => {
  const F = forma({ esc: 0.18, gordo: 0.32, sobe: 0.52, cab: 1.42, curto: 0.24 }), E = pontoOlho(F, 1), ey = E.y + 0.027;
  return criarBicho(pivos(F, E, { papo: 0.16 }), (b) => {
    const l = malha(b, 'sapo', F, pele({ dorso: 'lirio', barriga: 'vidro', dentro: 'vidro', listra: 'lirio', dedos: 'flAmarela', teia: 'vidro', ventosa: 'flAmarela' }), juntas(F)), y = ponto(F, 0, 1.19, 1.6).y;
    sorriso(b, l, y, 0.094, { arco: 0.55, ri: -0.006, e: 0.008, n: 7, cor: 'musgo' });
    for (const s of [-1, 1]) { olho(b, s * E.x * 0.9, ey, E.z + 0.023, 0.077, 'lirio', { giro: 0.2, iris: 'bandeira', forma: [1.35, 0.75], pupila: 0.42, sup: 0.78, inf: -0.78, inclina: -0.16, borda: 'musgo' }); sobrancelha(b, s, [s * E.x * 0.9, ey, E.z + 0.023], 0.077, [-0.1, 1.28], [0.8, 0.98], 0.011, 'musgo', { n: 4, lisa: true }); narina(b, l, s, 0.017, y + 0.04, 0.006, 'capimMeio'); cola(b, l, [s * 0.7, y + 0.028, 0.8], [0, y + 0.016, 0.094], new THREE.CircleGeometry(0.024, 7), 'bochecha', 'cabeca', -0.006); }
    for (const [x, z, r] of [[0.05, -0.1, 0.02], [-0.07, -0.02, 0.016], [0.02, -0.22, 0.017], [-0.05, -0.18, 0.013], [0.1, -0.02, 0.013], [-0.11, -0.13, 0.014]]) cola(b, l, [x, 3, z], [x, 0, z], S(r, 6, 3), 'flAmarela');
    const h = 0.15, q = toca(l, 0.02, h, 3, 0, 0, -1), z = (q?.[0].z ?? 0.2), M = (x, y, k) => mat4(0.02, h, z, 0, 0.85, 0.85, 0.85, -0.25, -0.12).multiply(mat4(x, y, k));
    b.p('corpo', S(0.034, 8, 6), M(-0.023, 0.014, 0.005), 'flVermelha').p('corpo', S(0.034, 8, 6), M(0.023, 0.014, 0.005), 'flVermelha').p('corpo', K(0.052, 0.075, 8), M(0, -0.027, 0.003).multiply(mat4(0, 0, 0, 0, 1, 1, 0.65, Math.PI)), 'flVermelha').p('corpo', B(0.013, 0.013, 0.008), M(-0.028, 0.026, 0.036), 'lustro');   // o coração, na malha final, vai DENTRO da barriga
    for (const [a, c] of [[-0.09, 0.06], [0.1, 0.055], [0.09, -0.03]]) vara(b, 'corpo', [0.025, h, z - 0.002], [0.025 + a, h + c, z - 0.018 - Math.abs(a) * 0.35], 0.006, 0.003, 'bochecha', 4);
    // a folha que não tapa nada
    const m = ponto(F, -0.93, 0.05, 1.0, [0, 255, 0]), Q = (x, y, k) => mat4(-0.09, 0.105, z + 0.055, 0.35, 0.82, 0.82, 0.82, -0.2, 0.55).multiply(mat4(x, y, k)); b.p('corpo', S(0.072, 8, 5), Q(0, 0, 0).multiply(mat4(0, 0, 0, 0, 0.72, 1.25, 0.14)), 'musgo').p('corpo', B(0.007, 0.17, 0.006), Q(0, 0, 0.011), 'lirio').p('corpo', C(0.006, 0.008, 0.06, 4), Q(0, -0.11, 0), 'lirio'); vara(b, 'corpo', [m.x, 0.02, m.z], [-0.11, 0.055, z + 0.05], 0.014, 0.011, 'lirio', 5);
  });
};

/** Seu Bento: morcego velhinho de folha no nariz. Montado em pé; no jogo a malha inteira fica de ponta-cabeça */
export const bento = () => criarBicho({ cabeca: [0, 0.6, 0.03], palpebra: [0, 0.77, 0.17], boca: [0, 0.66, 0.2] }, (b) => {
  b.p('corpo', C(0.12, 0.3, 0.2, 7), mat4(0, -0.1, 0, 0.4), 'rochedo').p('corpo', C(0.3, 0.42, 0.1, 7), mat4(0, -0.25, 0, 0.2), 'rochedoClaro').p('corpo', C(0.035, 0.035, 0.34, 6), mat4(0, 0.04, 0.02, 0, 1, 1, 1, 0, 1.57), 'madeira');
  corpo(b, 'corpo', [[0, 0.13, 0, 0.06, 0.06], [0, 0.21, 0, 0.13, 0.12], [0, 0.35, 0.01, 0.165, 0.155], [0, 0.48, 0.02, 0.155, 0.145], [0, 0.58, 0.03, 0.125, 0.12], [0, 0.65, 0.03, 0.11, 0.1]], (t, a) => (Math.sin(a) > 0.45 ? 'pelugemNoite' : 'pelo'), { n: 12, cima: [0, 0, 1] });
  corpo(b, 'cabeca', [[0, 0.74, -0.12, 0.05, 0.05], [0, 0.755, -0.04, 0.145, 0.135], [0, 0.75, 0.06, 0.155, 0.14], [0, 0.715, 0.15, 0.105, 0.09], [0, 0.7, 0.215, 0.06, 0.05]], (t, a) => (t > 0.6 && Math.sin(a) < 0.55 ? 'pelugemNoite' : 'pelo'), { n: 13 });
  for (const s of [-1, 1]) {
    fio(b, 'corpo', [[s * 0.06, 0.18, 0], [s * 0.075, 0.075, 0.02]], 0.02, 'peloNoite'); for (const k of [-1, 0, 1]) vara(b, 'corpo', [s * 0.075 + k * 0.012, 0.08, 0.05], [s * 0.075 + k * 0.016, 0.03, 0.07], 0.009, 0.005, 'peloNoite', 4);
    // orelhas grandes, com dentro rosado
    const o = [[s * 0.09, 0.83, -0.01], [s * 0.05, 0.98, -0.02], [s * 0.17, 1.12, -0.03], [s * 0.235, 0.98, -0.02], [s * 0.165, 0.8, 0]], c = [s * 0.14, 0.94, -0.045]; for (let k = 0; k < 5; k++) { chapa(b, 'cabeca', [[c, o[k], o[(k + 1) % 5], c]], 'pelo'); const d = (p) => [c[0] + (p[0] - c[0]) * 0.66, c[1] + (p[1] - c[1]) * 0.7, p[2] * 0.5 + 0.0]; chapa(b, 'cabeca', [[[c[0], c[1], -0.022], d(o[k]), d(o[(k + 1) % 5]), [c[0], c[1], -0.022]]], 'botao'); }
    olho(b, s * 0.073, 0.785, 0.15, 0.047, 'pelo', { giro: 0.25, iris: 'casco', pupila: 0.5, sup: 0.55, inf: -0.62, inclina: 0.12, borda: 'peloNoite', olheira: 'peloNoite' }); b.p('cabeca', T(0.066, 0.009, 13), mat4(s * 0.076, 0.782, 0.212, s * 0.2), 'bandeira'); sobrancelha(b, s, [s * 0.073, 0.785, 0.15], 0.056, [-0.2, 1.05], [1.1, 0.85], 0.022, 'nuvemViva', { n: 4 });
    // asa dobrada em volta do corpo, feito casaco: gomos entre os dedos
    const P = (a, y, r) => [s * Math.sin(a) * r, y, Math.cos(a) * r * 0.95 - 0.01], N = 5, G = [], G2 = []; for (let k = 0; k < N; k++) { const a = 0.36 + k * 0.54, a1 = a + 0.54, am = a + 0.27, y0 = 0.6 - k * 0.012, y1 = 0.17 + k * 0.012; (k % 2 ? G2 : G).push([P(a, y0, 0.16), P(a, y1, 0.235), P(am, y1 + 0.055, 0.225), P(am, y0, 0.165)], [P(am, y0, 0.165), P(am, y1 + 0.055, 0.225), P(a1, y1 + 0.01, 0.235), P(a1, y0 - 0.01, 0.16)]); vara(b, 'corpo', P(a, y0, 0.168), P(a, y1, 0.242), 0.011, 0.006, 'peloNoite', 4); }
    chapa(b, 'corpo', G, 'girinoPele'); chapa(b, 'corpo', G2, 'noitePedra'); b.p('corpo', S(0.04, 7, 5), mat4(...P(0.75, 0.6, 0.17)), 'peloNoite');
    fio(b, 'corpo', [P(0.7, 0.58, 0.18), [s * 0.17, 0.42, 0.22], [s * 0.1, 0.4, 0.27]], 0.018, 'peloNoite');
    b.p('cabeca', S(0.03, 6, 4), mat4(s * 0.125, 0.71, 0.1), 'bochecha');
  }
  b.p('cabeca', T(0.018, 0.006, 7, 3.14), mat4(0, 0.787, 0.222), 'bandeira').p('cabeca', K(0.038, 0.105, 5), mat4(0, 0.765, 0.225, 0, 1, 1, 0.35, -0.12), 'bochecha').p('cabeca', S(0.034, 7, 5), mat4(0, 0.715, 0.24, 0, 1.2, 0.8, 0.6), 'bochecha'); for (const s of [-1, 1]) b.p('cabeca', S(0.009, 5, 3), mat4(s * 0.015, 0.715, 0.262), 'preto'); riso(b, 0.668, 0.225, 0.05, 0.006, 'cinto', 0.014);
  // almofada amarrada na testa: a parede pode vir
  b.p('cabeca', S(0.105, 10, 7), mat4(0, 0.925, 0.05, 0, 1.3, 0.72, 0.95, -0.2), 'nuvemViva').p('cabeca', S(0.02, 6, 4), mat4(0, 0.985, 0.075), 'gota').p('cabeca', T(0.128, 0.011, 14), mat4(0, 0.925, 0.05, 0, 1.06, 0.8, 1, 1.37), 'gota'); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.p('cabeca', K(0.03, 0.06, 5), mat4(0, 0.925, 0.05, 0, 1, 1, 1, -0.2).multiply(mat4(x * 0.108, 0, z * 0.072, 0, 1, 1, 1, z * 1.1, -x * 1.2)), 'gota'); b.p('cabeca', T(0.16, 0.014, 14), mat4(0, 0.8, 0.0, 0, 1, 1.15, 1, 0.12), 'gota');
  carta(b, 'corpo', mat4(0, 0.4, 0.3, 0, 1, 1, 1, -0.35, Math.PI), 1.15);
});

/** O Eco: luz dentro dos cristais, com a cara do coaxo do carteiro. modo 0 calado, 1 respondendo, 2 com vergonha */
export const eco = (modo = 1) => criarBicho({ cabeca: [0, 0.5, 0.1], palpebra: [0, 0.6, 0.2], boca: [0, 0.4, 0.2] }, (b) => {
  const L = [[0, 0, 0, 0.23, 0.92, 0, 0], [-0.32, 0, 0.02, 0.15, 0.56, 0.05, 0.3], [0.31, 0, 0.0, 0.16, 0.64, 0, -0.27], [-0.17, 0, -0.2, 0.15, 0.78, -0.18, 0.12], [0.18, 0, -0.18, 0.14, 0.7, -0.2, -0.12], [0.5, 0, 0.1, 0.09, 0.3, 0.1, -0.5], [-0.5, 0, 0.12, 0.08, 0.26, 0.1, 0.55], [0.17, 0, 0.27, 0.075, 0.24, 0.4, -0.2]];
  L.forEach(([x, y, z, r, h, rx, rz], i) => { const acesa = modo === 1 ? i < 5 : modo === 2 ? i === 1 : false, M = mat4(x, y, z, 0, 1, 1, 1, rx, rz).multiply(mat4(0, 0, 0, i === 0 ? Math.PI / 6 : 0.5 + i)), c = acesa ? 'brilho' : i % 2 ? 'girinoPele' : 'pedra', topo = 0.72 - (i % 3) * 0.05;
    b.p('corpo', C(r, r * 0.74, h * topo, 6), M.clone().multiply(mat4(0, h * topo / 2, 0)), c);
    const A = Array.from({ length: 6 }, (_, k) => V(Math.sin(k * Math.PI / 3) * r, h * topo + (k % 2 ? 0.02 : -0.015), Math.cos(k * Math.PI / 3) * r).applyMatrix4(M).toArray()), P = V(r * 0.22, h, r * 0.1).applyMatrix4(M).toArray(); for (let k = 0; k < 6; k++) { chapa(b, 'corpo', [[A[k], A[(k + 1) % 6], P, P]], acesa ? (k % 2 ? 'agua' : 'gota') : k % 2 ? 'rochedoClaro' : c); if (acesa) { vara(b, 'corpo', A[k], P, 0.007, 0.005, 'lustro', 3); if (i === 0) vara(b, 'corpo', V(Math.sin(k * Math.PI / 3) * r * 0.75, 0.02, Math.cos(k * Math.PI / 3) * r * 0.75).applyMatrix4(M).toArray(), A[k], 0.006, 0.007, 'lustro', 3); } } });
  for (let k = 0; k < 9; k++) { const a = k * 0.7; b.p('corpo', new THREE.DodecahedronGeometry(0.13 + (k % 3) * 0.03), mat4(Math.cos(a) * 0.48, 0.0, Math.sin(a) * 0.36, a, 1, 0.55, 1), k % 2 ? 'rochedo' : 'rochedoClaro'); }
  if (modo === 1) { for (const s of [-1, 1]) b.p('cabeca', C(0.062, 0.062, 0.02, 14), mat4(s * 0.082, 0.55, 0.196, 0, 1, 1, 1, 1.52), 'lustro').p('cabeca', C(0.034, 0.034, 0.02, 10), mat4(s * 0.076, 0.545, 0.206, 0, 1, 1, 1, 1.52), 'escuro').p('cabeca', B(0.016, 0.016, 0.012), mat4(s * 0.076 + 0.012, 0.56, 0.216), 'lustro'); riso(b, 0.425, 0.196, 0.118, 0.012, 'lustro', 0.03, 'cabeca', 0.004);
    for (const r of [0.66, 0.8]) for (const s of [-1, 1]) b.p('corpo', T(r, 0.02, 8, 0.7), mat4(0, 0.62, 0.05, 0, 1, 1, 1, 0, s > 0 ? -0.1 : Math.PI - 0.6), r < 0.7 ? 'lustro' : 'agua'); }
  if (modo === 2) { for (const x of [-0.41, -0.315]) b.p('cabeca', C(0.04, 0.04, 0.02, 12), mat4(x, 0.31, 0.165, -0.1, 1, 1, 1, 1.52), 'lustro').p('cabeca', C(0.021, 0.021, 0.02, 9), mat4(x - 0.012, 0.298, 0.175, -0.1, 1, 1, 1, 1.52), 'escuro'); riso(b, 0.232, 0.168, 0.03, 0.007, 'lustro', -0.008, 'cabeca', 0); b.p('cabeca', S(0.02, 6, 4), mat4(-0.455, 0.25, 0.14), 'bochecha').p('cabeca', S(0.02, 6, 4), mat4(-0.285, 0.25, 0.15), 'bochecha'); }
});
export const zumVoa = () => zum(true), ecoCalado = () => eco(0), ecoTimido = () => eco(2);
