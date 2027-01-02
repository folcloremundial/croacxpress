// Esculpir por volumes que se fundem (bolas e ossos) e tirar a malha por rede de superfície. Só conta: roda no Node, sem navegador.
import * as THREE from '../../../vendor/three/build/three.module.js';
const { sin, cos, abs, min, max, hypot } = Math;
export const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
export class Forma {
  constructor() { this.l = []; }
  bola(x, y, z, a, b, c, k = 0.25, g = 0) { const cg = cos(g), sg = sin(g), r = min(a, b, c); this.l.push([k, (X, Y, Z) => { let u = X - x, v = Y - y; const w = Z - z; if (g) { const t = u * cg + v * sg; v = -u * sg + v * cg; u = t; } const q = hypot(u / a, v / b, w / c), h = hypot(u / a / a, v / b / b, w / c / c); return h < 1e-6 ? -r : q * (q - 1) / h; }]); return this; }
  osso(p, q, r1, r2, k = 0.18) { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; this.l.push([k, (X, Y, Z) => { const a = X - p[0], b = Y - p[1], c = Z - p[2], t = max(0, min(1, (a * d[0] + b * d[1] + c * d[2]) / L)); return hypot(a - d[0] * t, b - d[1] * t, c - d[2] * t) - (r1 + (r2 - r1) * t); }]); return this; }
  par(f) { for (const s of [-1, 1]) f(s); return this; }
  d(x, y, z) { let m = 1e9; for (const [k, f] of this.l) { const v = f(x, y, z); if (m > 1e8) { m = v; continue; } const h = max(k - abs(m - v), 0) / k; m = min(m, v) - h * h * k * 0.25; } return max(m, -y); }
  n(x, y, z) { const e = 0.02, v = new THREE.Vector3(this.d(x + e, y, z) - this.d(x - e, y, z), this.d(x, y + e, z) - this.d(x, y - e, z), this.d(x, y, z + e) - this.d(x, y, z - e)); return v.normalize(); }
  /** ponto da pele onde o raio bate */
  pele(o, dir) { const u = dir.clone().normalize(), p = o.clone(); for (let i = 0; i < 90; i++) { const d = this.d(p.x, p.y, p.z); if (d < 0.004) return p; p.addScaledVector(u, max(0.006, d * 0.7)); } return null; }
  frente(x, y) { return this.pele(new THREE.Vector3(x, y, 6), new THREE.Vector3(0, 0, -1)); }
  malha(c = 0.15, B = [-3.9, -0.15, -3.4, 3.9, 5.6, 3.9]) {
    const nx = ((B[3] - B[0]) / c | 0) + 1, ny = ((B[4] - B[1]) / c | 0) + 1, nz = ((B[5] - B[2]) / c | 0) + 1, V = new Float32Array(nx * ny * nz), I = (i, j, k) => i + nx * (j + ny * k); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[I(i, j, k)] = this.d(B[0] + i * c, B[1] + j * c, B[2] + k * c);
    const vt = new Map(), P = (i, j, k) => { const id = I(i, j, k); if (vt.has(id)) return vt.get(id); let n = 0, x = 0, y = 0, z = 0; for (const [a, b, e, f, g, h] of [[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]]) { const u = V[I(i + a, j + b, k + e)], v = V[I(i + f, j + g, k + h)]; if ((u < 0) !== (v < 0)) { const t = u / (u - v); x += a + (f - a) * t; y += b + (g - b) * t; z += e + (h - e) * t; n++; } } const p = [B[0] + (i + x / n) * c, B[1] + (j + y / n) * c, B[2] + (k + z / n) * c]; vt.set(id, p); return p; };
    const t = [], Q = (a, b, c2, d, f) => f ? t.push(...a, ...b, ...c2, ...a, ...c2, ...d) : t.push(...a, ...c2, ...b, ...a, ...d, ...c2);
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = V[I(i, j, k)] < 0; if (a !== V[I(i + 1, j, k)] < 0) Q(P(i, j - 1, k - 1), P(i, j, k - 1), P(i, j, k), P(i, j - 1, k), a); if (a !== V[I(i, j + 1, k)] < 0) Q(P(i - 1, j, k - 1), P(i - 1, j, k), P(i, j, k), P(i, j, k - 1), a); if (a !== V[I(i, j, k + 1)] < 0) Q(P(i - 1, j - 1, k), P(i, j - 1, k), P(i, j, k), P(i - 1, j, k), a); }
    const A = new THREE.Vector3(), B2 = A.clone(), C2 = A.clone(); for (let i = 0; i < t.length; i += 9) { A.fromArray(t, i); B2.fromArray(t, i + 3); C2.fromArray(t, i + 6); const m = A.clone().add(B2).add(C2).divideScalar(3), q = this.n(m.x, m.y, m.z); if (B2.clone().sub(A).cross(C2.clone().sub(A)).dot(q) < 0) for (let k = 0; k < 3; k++) { const h = t[i + 3 + k]; t[i + 3 + k] = t[i + 6 + k]; t[i + 6 + k] = h; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); return g;
  }
}
