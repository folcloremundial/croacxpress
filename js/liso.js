// Curvas macias sem um triângulo a mais: cada canto da malha ganha a direção média das faces vizinhas, e a luz (os mesmos 2 tons com
// xadrez) passa a fazer a volta na forma em vez de parar em cada face. Quina de verdade (mais fechada que `graus`) continua quina.
import * as THREE from 'three';

/** no shader: lisa(n) devolve a direção macia (se a malha tem) ou a da própria face. Usar só na conta da luz */
export const LISA = `varying vec3 vN; vec3 lisa(vec3 n){ float k = dot(vN, vN); if (k < 0.1) return n; vec3 m = vN / sqrt(k); return dot(m, n) < 0.0 ? -m : m; }`;

/** calcula as direções macias da malha (e devolve a própria). Malha com índice: média de tudo o que se toca, sem quina */
export function alisar(g, graus = 62) {
  const P = g.attributes.position, A = P.array, I = g.index?.array, n = P.count, nf = (I ? I.length : n) / 3, F = new Float32Array(nf * 3), L = new Float32Array(nf), lim = Math.cos(graus * Math.PI / 180);
  if (P.isInterleavedBufferAttribute || P.itemSize !== 3) return g;
  let m = 0; for (let i = 0; i < A.length; i++) { const v = Math.abs(A[i]); if (v > m) m = v; } const q = 1 / (Math.max(m, 1e-6) * 2e-5);
  for (let t = 0; t < nf; t++) { const a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, c = (I ? I[t * 3 + 2] : t * 3 + 2) * 3, ux = A[b] - A[a], uy = A[b + 1] - A[a + 1], uz = A[b + 2] - A[a + 2], vx = A[c] - A[a], vy = A[c + 1] - A[a + 1], vz = A[c + 2] - A[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; F[t * 3] = x; F[t * 3 + 1] = y; F[t * 3 + 2] = z; L[t] = Math.hypot(x, y, z) || 1e-20; }
  // cantos no mesmo lugar, encadeados
  const nc = nf * 3, B = 1 << Math.max(4, Math.ceil(Math.log2(nc + 1))), cab = new Int32Array(B).fill(-1), prox = new Int32Array(nc), K = new Int32Array(nc * 3), v = (c) => (I ? I[c] : c) * 3;
  const casa = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (B - 1);
  for (let c = 0; c < nc; c++) { const i = v(c), x = K[c * 3] = Math.round(A[i] * q), y = K[c * 3 + 1] = Math.round(A[i + 1] * q), z = K[c * 3 + 2] = Math.round(A[i + 2] * q), h = casa(x, y, z); prox[c] = cab[h]; cab[h] = c; }
  const N = new Int8Array(n * 4), feito = I ? new Uint8Array(n) : null;
  for (let c = 0; c < nc; c++) { const i = I ? I[c] : c; if (feito) { if (feito[i]) continue; feito[i] = 1; } const t = (c / 3) | 0, x = K[c * 3], y = K[c * 3 + 1], z = K[c * 3 + 2]; let sx = 0, sy = 0, sz = 0;
    for (let d = cab[casa(x, y, z)]; d >= 0; d = prox[d]) { if (K[d * 3] !== x || K[d * 3 + 1] !== y || K[d * 3 + 2] !== z) continue; const o = (d / 3) | 0; if (!I && o !== t && (F[t * 3] * F[o * 3] + F[t * 3 + 1] * F[o * 3 + 1] + F[t * 3 + 2] * F[o * 3 + 2]) / (L[t] * L[o]) < lim) continue; sx += F[o * 3]; sy += F[o * 3 + 1]; sz += F[o * 3 + 2]; }
    const l = Math.hypot(sx, sy, sz) || 1; N[i * 4] = Math.round(sx / l * 127); N[i * 4 + 1] = Math.round(sy / l * 127); N[i * 4 + 2] = Math.round(sz / l * 127); }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); return g;
}

/** facetas de picoCAD: as faces que olham quase para o mesmo lado viram um plano só, com UMA direção para a luz. A forma não muda, nenhum triângulo entra
 *  ou sai: muda só quem divide a mesma cor. Corpo (graus = 0): planos grandes, nas direções de PLANOS, iguais dos dois lados. Peça reta (graus > 0): cada lado dela.
 *  Troca a malha com índice por uma sem (cada face com os cantos dela) */
const PLANOS = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) PLANOS.push(new THREE.Vector3(x, y, z).normalize());
export function facetas(g, graus = 24) {
  if (g.index) { const s = g.toNonIndexed(); g.setIndex(null); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); }
  const P = g.attributes.position, nf = P.count / 3, F = [], L = [], D = [], N = new Int8Array(P.count * 4), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let m = 0;
  for (let i = 0; i < P.count; i++) m = Math.max(m, Math.abs(P.getX(i)), Math.abs(P.getY(i)), Math.abs(P.getZ(i))); const q = 1 / (Math.max(m, 1e-9) * 2e-5), lados = new Map(), canto = (i) => `${Math.round(P.getX(i) * q)},${Math.round(P.getY(i) * q)},${Math.round(P.getZ(i) * q)}`;
  for (let t = 0; t < nf; t++) { a.fromBufferAttribute(P, t * 3); b.fromBufferAttribute(P, t * 3 + 1).sub(a); c.fromBufferAttribute(P, t * 3 + 2).sub(a); const n = b.cross(c).clone(); L[t] = n.length(); F[t] = n.normalize();
    const k = [0, 1, 2].map((i) => canto(t * 3 + i)); for (let i = 0; i < 3; i++) { const e = [k[i], k[(i + 1) % 3]].sort().join('|'); (lados.get(e) ?? lados.set(e, []).get(e)).push(t); } }
  const viz = Array.from({ length: nf }, () => []); for (const l of lados.values()) for (const t of l) for (const o of l) if (o !== t) viz[t].push(o);
  if (graus) { const lim = Math.cos(graus * Math.PI / 180);
    for (const s of [...L.keys()].sort((x, y) => L[y] - L[x])) { if (D[s]) continue; const grupo = [s], soma = (D[s] = new THREE.Vector3());   // as faces maiores puxam as pequenas
      for (let i = 0; i < grupo.length; i++) { const t = grupo[i]; soma.addScaledVector(F[t], L[t]); for (const o of viz[t]) if (!D[o] && F[o].dot(F[s]) > lim) { D[o] = soma; grupo.push(o); } } soma.normalize(); } }
  else {   // o calombinho da malha some na média dos vizinhos; face sozinha no meio de outro plano entra nele
    let M = F.map((n) => n.clone()); for (let k = 0; k < 2; k++) M = M.map((n, t) => { const s = n.clone().multiplyScalar(L[t]); for (const o of viz[t]) s.addScaledVector(M[o], L[o]); return s.normalize(); });
    M.forEach((n, t) => { let r = -2; for (const p of PLANOS) { const d = p.dot(n); if (d > r) { r = d; D[t] = p; } } });
    for (let k = 0; k < 4; k++) { const novo = D.map((d, t) => { const v = viz[t]; for (const o of v) if (D[o] !== d && v.filter((u) => D[u] === D[o]).length >= 2) return D[o]; return d; }); novo.forEach((d, t) => { D[t] = d; }); } }
  for (let t = 0; t < nf; t++) for (let i = t * 3; i < t * 3 + 3; i++) { N[i * 4] = Math.round(D[t].x * 127); N[i * 4 + 1] = Math.round(D[t].y * 127); N[i * 4 + 2] = Math.round(D[t].z * 127); }
  g.setAttribute('aFaceta', new THREE.BufferAttribute(N, 4, true)); return g;
}

/** caixa de quinas chanfradas, já no tamanho (44 triângulos): lisa, parece arredondada */
export function caixaMacia(x, y, z, r = 0.3) {
  const h = [x / 2, y / 2, z / 2], b = Math.min(x, y, z) * r, V = [], quad = (a, c, d, e) => V.push(...a, ...c, ...d, ...a, ...d, ...e), s2 = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const pt = (e, s) => s.map((k, i) => k * (h[i] - (i === e ? 0 : b)));   // canto s, puxado para a face do eixo e
  for (let e = 0; e < 3; e++) for (const s of [1, -1]) { const q = s2.map(([a, c]) => { const r3 = [0, 0, 0]; r3[e] = s; r3[(e + 1) % 3] = a; r3[(e + 2) % 3] = c; return pt(e, r3); }); if (s > 0) quad(...q); else quad(q[3], q[2], q[1], q[0]); }
  for (let e = 0; e < 3; e++) { const f = (e + 1) % 3, k = (e + 2) % 3; for (const [a, c] of s2) { const s1 = [0, 0, 0], s0 = [0, 0, 0]; s1[f] = s0[f] = a; s1[k] = s0[k] = c; s0[e] = -1; s1[e] = 1; const q = [pt(f, s0), pt(f, s1), pt(k, s1), pt(k, s0)]; if (a * c > 0) quad(q[3], q[2], q[1], q[0]); else quad(...q); } }
  for (const a of [-1, 1]) for (const c of [-1, 1]) for (const d of [-1, 1]) { const s = [a, c, d], t = [pt(0, s), pt(1, s), pt(2, s)]; if (a * c * d > 0) V.push(...t[0], ...t[1], ...t[2]); else V.push(...t[2], ...t[1], ...t[0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); return g;
}
