// Ferramentas de modelar morador: corpo por seções, varas, fios, chapas, olhos com pálpebra e os três níveis de detalhe (0 perto, 1 meio, 2 longe).
// Usadas pelos moradores do Pântano, da Serra, do Ninho, do Lago e da Mata do Bosque; ficam à parte para um capítulo não carregar os bichos do outro.
import * as THREE from 'three';
import { mat4 } from './geo.js';

export function varaFina(b, osso, p, q, r0, r1, cor, n = 5) { const A = new THREE.Vector3(...p), D = new THREE.Vector3(...q).sub(A), h = D.length(); b.p(osso, new THREE.CylinderGeometry(r1, r0, h, n), new THREE.Matrix4().compose(A.addScaledVector(D, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()), new THREE.Vector3(1, 1, 1)), cor); }

/** código 1,25 etc. em `eh` = detalhe miúdo, que some na versão de longe.
 *  olho de verdade: globo, íris com aro escuro e pupila rentes à esfera, brilhos, e duas pálpebras (meias cascas) que giram em volta do
 *  próprio olho, no rumo em que ele olha. Aberto, sobra só a fresta da frente; fechado, as beiradas se encontram e nada aparece.
 *  sup e inf: altura de cada beirada, em radianos (0 = meio do olho); une: onde elas se fecham; inclina: canto de fora caído (-) ou erguido (+) */
export function olhoFino(b, x, y, z, r, pele, { osso = 'cabeca', lado = 0, giro = 0.42, inclina = 0, iris = 'iris', aro = 'escuro', pupila = 0.42, forma = [1, 1], tamIris = 0.74, sup = 0.62, inf = -0.62, une = -0.28, baixo = pele, borda = 'escuro', bordaBaixo = borda, dobra = borda, olheira = null, cilios = 0, cilinhos = 0, grossa = 0.07, lados = 12 } = {}) {
  const s = lado || Math.sign(x) || 1, g = typeof giro === 'number' ? s * giro : giro.fixo, t = s * inclina, base = mat4(x, y, z, g).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0, t)), M = (rx = 0, rz = 0) => base.clone().multiply(mat4(0, 0, 0, 0, 1, 1, 1, rx, rz));
  const R = r * 1.17, eh = (tipo, fecha = 0) => ({ o: [x, y, z, tipo], v: [g, fecha, t] }), p = (geo, m, cor, e) => b.p(osso, geo, m, cor, cor, e);
  const calota = (k, a, sx = 1, sy = 1) => { const c = new THREE.SphereGeometry(r * k, lados, 2, 0, Math.PI * 2, 0, a).scale(sx, 1, sy), P = c.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) P.setXYZ(i, ...v.fromBufferAttribute(P, i).setLength(r * k)); return c.rotateX(Math.PI / 2); };   // esticada, mas sempre rente ao globo
  p(new THREE.SphereGeometry(r, lados, 4, 0, Math.PI * 2, 0, 1.75).rotateX(Math.PI / 2), M(), 'olho', eh(3)); p(calota(1.012, tamIris + 0.13), M(), aro, eh(2.25)); p(calota(1.032, tamIris), M(), iris, eh(2)); p(calota(1.054, pupila, forma[0], forma[1]), M(), 'preto', eh(2));
  for (const [ax, ay, k] of [[-0.3, 0.3, 0.27], [0.3, -0.22, 0.13]]) p(new THREE.BoxGeometry(r * k, r * k, r * 0.03), M().multiply(mat4(0, 0, 0, ax, 1, 1, 1, -ay)).multiply(mat4(0, 0, r * 1.05)), 'lustro', eh(3.25));
  const casca = () => new THREE.SphereGeometry(R, lados, 3, 0, Math.PI * 2, 0, Math.PI / 2), arco = (k, e) => new THREE.TorusGeometry(r * k, r * e, 3, lados - 2, Math.PI).rotateX(Math.PI / 2), cima = eh(1, sup - une + 0.09), embaixo = eh(1, inf - une), miudo = (q) => ({ ...q, o: [x, y, z, 1.25] });
  p(casca(), M(-sup), pele, cima); p(casca(), M(-inf).multiply(mat4(0, 0, 0, 0, 1, 1, 1, Math.PI)), baixo, embaixo);
  p(arco(1.165, grossa), M(-sup), borda, cima); p(arco(1.165, grossa * 0.8), M(-inf), bordaBaixo, miudo(embaixo));
  if (dobra) p(arco(1.16, grossa * 0.55), M(-sup - 0.42), dobra, miudo(cima));   // o vinco de cima acompanha a pálpebra
  p(new THREE.SphereGeometry(r * 1.11, lados - 2, 2, 0, Math.PI * 2, 0, 1.53).rotateX(-Math.PI / 2), M(), pele, eh(4));   // pele atrás do olho: tapa o encontro das duas cascas
  for (const c of [-1, 1]) p(new THREE.SphereGeometry(r * 0.17, 5, 3), M().multiply(mat4(c * r * 1.1, 0, -r * 0.03)), pele, eh(4));   // cantinhos do olho, em cima da dobradiça
  if (olheira) p(arco(1.16, grossa * 0.6), M(-inf + 0.4), olheira, eh(4.25));
  for (let k = 0; k < cilinhos; k++) { const a = s * (0.35 + k * 0.4); p(new THREE.ConeGeometry(r * 0.045, r * 0.3, 4), M(-inf).multiply(mat4(Math.sin(a) * r * 1.27, -r * 0.08, Math.cos(a) * r * 1.27, a, 1, 1, 1, 1.9)), 'preto', miudo(embaixo)); }
  for (let k = 0; k < cilios; k++) { const a = s * (0.25 + k * 0.36); p(new THREE.ConeGeometry(r * 0.07, r * 0.62, 4), M(-sup).multiply(mat4(Math.sin(a) * r * 1.4, r * 0.12, Math.cos(a) * r * 1.4, a, 1, 1, 1, 1.1)), 'preto', cima); }
}

export function sobrancelha(b, s, [x, y, z], r, [a0, h0], [a1, h1], g, cor, { n = 4, lisa = false, osso = 'cabeca' } = {}) {
  const P = (t) => { const a = a0 + (a1 - a0) * t, h = h0 + (h1 - h0) * t; return new THREE.Vector3(s * Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)); }, cima = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < n; k++) { const t = k / (n - 1), d = P(t), v = P(t + 0.05).sub(P(t - 0.05)).normalize(), w = g * (0.7 + 0.5 * Math.sin(Math.PI * (0.2 + t * 0.7))); if (!lisa) v.addScaledVector(d, 0.32).normalize();
    b.p(osso, lisa ? new THREE.SphereGeometry(w, 6, 4).scale(0.8, 1.9, 0.8) : new THREE.ConeGeometry(w, w * 3, 5), new THREE.Matrix4().compose(d.multiplyScalar(r * (lisa ? 1.19 : 1.2)).add(new THREE.Vector3(x, y, z)), new THREE.Quaternion().setFromUnitVectors(cima, v), new THREE.Vector3(1, 1, 1)), cor); }
}

let Q = 0;   // nível que está sendo montado
const q3 = (a, b, c) => [a, b, c][Q], lad = (n, m = 3) => Math.max(m, Math.round(n * q3(1, 0.66, 0.45)));
const S = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, lad(a, 4), lad(b, 3)), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, lad(n, 4)), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, lad(n, 3)), T = (r, e, n = 10, arco) => new THREE.TorusGeometry(r, e, q3(4, 3, 3), lad(n, 5), arco);
const gr = (a = 1.35, b = 2) => q3(1, a, b), grossa = (L, k) => (k === 1 ? L : L.map((q) => [q[0], q[1], q[2], q[3] * k, q[4] * k]));   // de longe, o que é fino engrossa para não sumir entre os pontos da tela
const V = (...a) => new THREE.Vector3(...a), cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3), suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const vara = (b, o, p, q, r0, r1, c, n = 5) => varaFina(b, o, p, q, r0, r1, c, Q ? 3 : n);
/** corpo por seções: L = [x, y, z, meia largura, meia altura] ao longo da espinha; cor(t, ângulo, ponto) → rampa; osso: nome ou (t) → [osso, peso] */
function corpo(b, osso, L, cor, { n = 10, sub = 3, cima = [0, 1, 0], n1 = 0, n2 = 0 } = {}) {
  n = q3(n, n1 || lad(n, 5), n2 || lad(n, 4)); sub = q3(sub, Math.max(1, sub - 1), 1); const A = [], m = (L.length - 1) * sub, up = V(...cima); let lado0 = null;
  for (let i = 0; i <= m; i++) { const k = Math.min(L.length - 2, Math.floor(i / sub)), f = i / sub - k, P = [L[Math.max(0, k - 1)], L[k], L[k + 1], L[Math.min(L.length - 1, k + 2)]]; A.push(L[0].map((_, j) => { const v = cat(P[0][j], P[1][j], P[2][j], P[3][j], f); return j > 2 ? Math.max(0.003, v) : v; })); }
  const an = A.map((q, i) => { const c = V(...q), t = V(...A[Math.min(m, i + 1)]).sub(V(...A[Math.max(0, i - 1)])).normalize(), s = up.clone().cross(t); if (s.length() < 0.12 && lado0) s.copy(lado0); s.normalize(); lado0 = s; const u = t.clone().cross(s); return { c, t: i / m, p: Array.from({ length: n }, (_, j) => { const a = j / n * 6.28318; return c.clone().addScaledVector(s, Math.cos(a) * q[3]).addScaledVector(u, Math.sin(a) * q[4]); }) }; });
  const G = new Map(), W = typeof osso === 'function' ? osso : () => [osso, 1], tri = (P, T, r, o) => { const [a, c, d] = P; if (c.clone().sub(a).cross(d.clone().sub(a)).dot(a.clone().add(c).add(d).divideScalar(3).sub(o)) < 0) { P = [a, d, c]; T = [T[0], T[2], T[1]]; } if (!G.has(r)) G.set(r, { p: [], o: [], w: [] }); const g = G.get(r); P.forEach((v, k) => { const [q, w] = W(T[k], v); g.p.push(...v); g.o.push(q); g.w.push(w); }); };
  const pinta = (t, a, p) => (typeof cor === 'function' ? cor(t, a, p) : cor);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const j1 = (j + 1) % n, X = an[i], Y = an[i + 1], a = X.p[j], c = X.p[j1], d = Y.p[j1], e = Y.p[j], o = X.c.clone().lerp(Y.c, 0.5), r = pinta((i + 0.5) / m, (j + 0.5) / n * 6.28318, a.clone().lerp(d, 0.5)); tri([a, c, d], [X.t, X.t, Y.t], r, o); tri([a, d, e], [X.t, Y.t, Y.t], r, o); }
  for (const i of [0, m]) { if (Math.max(A[i][3], A[i][4]) < 0.012) continue; const X = an[i], o = an[i ? i - 1 : 1].c; for (let j = 1; j < n - 1; j++) tri([X.p[0], X.p[j], X.p[j + 1]], [X.t, X.t, X.t], pinta(i ? 0.99 : 0.01, j / n * 6.28, X.c), o); }
  for (const [r, g] of G) b.pele(g.p, g.o, g.w, r);
}
const fio = (b, o, pts, r, cor, n = 5) => { for (let i = 0; i < pts.length - 1; i++) { vara(b, o, pts[i], pts[i + 1], r, r * 0.92, cor, n); if (i && !Q) b.p(o, S(r * 1.25, 6, 4), mat4(...pts[i]), cor); } };
/** chapa fina dos dois lados: P = lista de quadros [a, b, c, d] ou triângulos [a, b, c] */
const chapa = (b, osso, P, cor) => { const l = []; for (const [p, q, r, s] of P) for (const t of s ? [[p, q, r], [p, r, s], [p, r, q], [p, s, r]] : [[p, q, r], [p, r, q]]) for (const v of t) l.push(...v); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); b.p(osso, g, new THREE.Matrix4(), cor); };
const carta = (b, o, M, k = 1) => { b.p(o, B(0.2 * k, 0.13 * k, 0.012), M, 'nuvemViva'); if (Q > 1) return; for (const s of [-1, 1]) b.p(o, B(0.115 * k, 0.012 * k, 0.006), M.clone().multiply(mat4(s * 0.046 * k, 0.024 * k, 0.008, 0, 1, 1, 1, 0, s * 0.6)), 'gota'); if (!Q) b.p(o, S(0.017 * k, 6, 4), M.clone().multiply(mat4(0, -0.008 * k, 0.008, 0, 1, 1, 0.5)), 'flVermelha'); };
const riso = (b, y, z, w, e, cor, ri = 0.02, osso = 'cabeca', fundo = 0.03) => { const n = q3(6, 4, 2); let a = null; for (let k = 0; k <= n; k++) { const u = k / n * 2 - 1, p = [u * w, y + ri * u * u, z - fundo * u * u]; if (a) vara(b, osso, a, p, e, e, cor, 4); a = p; } };
/** o mesmo olho do Pântano, com menos lados; no meio, globo, íris e pálpebra; de longe, só o branco e a pupila */
function olho(b, x, y, z, r, cor, o = {}) {
  if (!Q) return olhoFino(b, x, y, z, r, cor, { lados: 9, ...o });
  const { osso = 'cabeca', giro = 0.42, iris = 'iris', pupila = 0.42, tamIris = 0.74, sup = 0.62, inclina = 0, borda = 'escuro', une = -0.28 } = o, s = Math.sign(x) || 1, g = s * giro, t = s * inclina, M = (rx = 0) => mat4(x, y, z, g).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0, t)).multiply(mat4(0, 0, 0, 0, 1, 1, 1, rx)), eh = (tipo, fecha = 0) => ({ o: [x, y, z, tipo], v: [g, fecha, t] }), p = (geo, m, c, e) => b.p(osso, geo, m, c, c, e);
  const n = q3(0, 7, 5), disco = (k, h) => new THREE.CircleGeometry(r * k, n).translate(0, 0, r * h);
  p(new THREE.SphereGeometry(r, n, 3, 0, 6.2832, 0, 1.75).rotateX(Math.PI / 2), M(), 'olho', eh(3));
  if (Q === 1) p(disco(Math.sin(tamIris) * 1.06, 0.92), M(), iris, eh(2)); p(disco(Q > 1 ? 0.62 : Math.sin(pupila) * 1.15, 1.0), M(), 'preto', eh(2)); if (Q > 1) return;
  p(B(r * 0.26, r * 0.26, r * 0.03), M().multiply(mat4(-r * 0.28, r * 0.3, r * 1.0)), 'lustro', eh(3)); p(new THREE.SphereGeometry(r * 1.17, n, 2, 0, 6.2832, 0, Math.PI / 2), M(-sup), cor, eh(1, sup - une + 0.5)); p(new THREE.TorusGeometry(r * 1.165, r * 0.08, 3, 6, Math.PI).rotateX(Math.PI / 2), M(-sup), borda, eh(1, sup - une + 0.5));
}
const nivel = (f) => (q = 0, ...a) => { Q = q; try { return f(...a); } finally { Q = 0; } };
export { Q, q3, lad, S, B, C, K, T, gr, V, suave, vara, corpo, fio, chapa, carta, riso, olho, nivel, grossa };
