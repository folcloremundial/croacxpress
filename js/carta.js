// A carta que o sapo arremessa: envelope de papel com as abas dobradas em relevo, beirada listrada de correio aéreo, lacre de cera e selo;
// e a fita de papel que ela deixa no ar. Só desenho: o voo está em serra-arremesso.js.
import * as THREE from 'three';
import { peca, juntar, mat4 } from './geo.js';
import { R } from './material.js';

const L = 0.72, A = 0.48, H = 0.05, N = 14, PASSO = 0.024;   // largura, altura e grossura do envelope; pedaços da fita e segundos entre eles
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
/** aba triangular com grossura: a, b na dobra (rente), c na ponta (levantada) */
function aba(a, b, c, sob = 0.012, ponta = 0.035) {
  const v = [[a[0], sob, a[1]], [b[0], sob, b[1]], [c[0], ponta, c[1]]], p = [], t = (x, y, z) => p.push(...x, ...y, ...z), k = v.map(([x, , z]) => [x, 0, z]);
  const h = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; t(v[0], v[h ? 1 : 2], v[h ? 2 : 1]);
  for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, [m, n] = h ? [i, j] : [j, i]; t(k[m], k[n], v[n]); t(k[m], v[n], v[m]); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
}
export function criarCarta(cena, mat, REG) {
  const l = [], q = (g, m, c) => l.push(peca(g, m, c, c, REG)), x = L / 2, z = A / 2, y = H / 2;
  q(B(L, H, A), mat4(), R.pinta);
  for (const s of [-1, 1]) {   // beirada listrada nos quatro lados, nas duas faces
    for (let k = 0; k < 9; k++) q(B(L / 18, H + 0.012, 0.035), mat4((k - 4) * L / 9, 0, s * (z - 0.012), 0, 1, 1, 1), k % 2 ? R.janela : R.flVermelha);
    for (let k = 0; k < 5; k++) q(B(0.035, H + 0.012, A / 11), mat4(s * (x - 0.012), 0, (k - 2) * A / 5.6), k % 2 ? R.flVermelha : R.janela);
  }
  const f = 0.03, X = x - f, Z = z - f, frente = mat4(0, y, 0), verso = mat4(0, -y, 0, 0, 1, 1, 1, Math.PI);
  for (const s of [-1, 1]) q(aba([s * X, -Z], [s * X, Z], [s * 0.05, 0.02], 0.004, 0.012), frente, R.nuvemSeca);   // abas dos lados, na sombra
  q(aba([-X, Z], [X, Z], [0, -0.02], 0.008, 0.02), frente, R.pinta); q(aba([-X, -Z], [X, -Z], [0, 0.07], 0.02, 0.042), frente, R.nuvemViva);   // de baixo e a de fechar, por cima
  for (const s of [-1, 1]) { const c = Math.hypot(X, 0.07 + Z); q(B(c, 0.012, 0.014), mat4(s * X / 2, y + 0.036, (0.07 - Z) / 2, s * Math.atan2(0.07 + Z, X), 1, 1, 1), R.pedra); }   // vinco da aba
  const lz = 0.055; q(new THREE.CylinderGeometry(0.085, 0.098, 0.035, 9), mat4(0, y + 0.05, lz), R.telhado); for (const [a, r] of [[0.5, 0.034], [2.3, 0.028], [4.2, 0.038]]) q(new THREE.CylinderGeometry(r * 0.8, r, 0.028, 6), mat4(Math.cos(a) * 0.092, y + 0.046, lz + Math.sin(a) * 0.092), R.telhado);   // lacre de cera, com os pingos
  q(new THREE.CylinderGeometry(0.06, 0.06, 0.014, 9), mat4(0, y + 0.07, lz), R.flVermelha); q(new THREE.SphereGeometry(0.026, 6, 4), mat4(0, y + 0.078, lz + 0.014, 0, 1.25, 0.6, 1), R.flRosa); for (const s of [-1, 1]) q(new THREE.SphereGeometry(0.015, 5, 3), mat4(s * 0.022, y + 0.08, lz - 0.014, 0, 1, 0.7, 1), R.flRosa);   // carimbo do sapinho
  q(B(0.11, 0.012, 0.13), mat4(X - 0.075, 0.006, -Z + 0.085).premultiply(verso), R.caixa); q(B(0.075, 0.016, 0.09), mat4(X - 0.075, 0.008, -Z + 0.085).premultiply(verso), R.bandeira);   // no verso: selo e endereço
  for (let k = 0; k < 3; k++) q(B(0.3 - k * 0.06, 0.01, 0.018), mat4(-0.08 - k * 0.03, 0.005, -0.01 + k * 0.055).premultiply(verso), R.pedra);
  const carta = new THREE.Mesh(juntar(l), mat); carta.visible = false; carta.userData.carta = true; cena.add(carta);

  // ── a fita ── N pedaços que afinam até sumir; frente e verso. As posições são refeitas só enquanto a carta voa
  const cru = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 36), 3)), fita = new THREE.Mesh(peca(cru, null, R.nuvemViva, R.nuvemViva, REG), mat); fita.visible = false; fita.userData.carta = true; fita.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 14); cena.add(fita);
  const pos = fita.geometry.attributes.position, P = Array.from({ length: N + 1 }, () => new THREE.Vector3()), W = Array.from({ length: (N + 1) * 2 }, () => new THREE.Vector3()); let tem = 0, seg = 0, t = 0;
  pos.setUsage(THREE.DynamicDrawUsage);
  const refaz = (c) => {
    fita.position.copy(c); const m = pos.array; let i = 0; const v = (w) => { m[i++] = w.x; m[i++] = w.y; m[i++] = w.z; };
    for (let k = 0; k <= N; k++) { const p = P[Math.min(k, tem)], n = P[Math.min(k + 1, tem)], a = P[Math.max(0, Math.min(k, tem) - 1)], dx = a.x - n.x, dz = a.z - n.z, d = Math.hypot(dx, dz) || 1, f = k / N, w = 0.13 * (1 - f) * Math.min(1, 0.35 + k * 0.4), g = Math.sin(t * 7 - k * 0.75), o = 0.1 * f * g;
      for (const s of [0, 1]) { const e = (s ? w : -w); W[k * 2 + s].set(p.x - c.x - dz / d * e * Math.cos(g * 0.7), p.y - c.y + o + e * Math.sin(g * 0.7), p.z - c.z + dx / d * e * Math.cos(g * 0.7)); } }
    for (let k = 0; k < N; k++) { const [a, b, c2, d] = [W[k * 2], W[k * 2 + 1], W[k * 2 + 2], W[k * 2 + 3]]; for (const w of [a, b, c2, b, d, c2, a, c2, b, b, c2, d]) v(w); }
    pos.needsUpdate = true;
  };
  return {
    carta, fita,
    /** solta: a carta está voando (a fita cresce atrás); senão a fita se recolhe e some */
    rastro(dt, solta) {
      if (!solta && !tem) { fita.visible = false; return; } t += dt; seg += dt; if (solta) { P[0].copy(carta.position); if (tem) { const d = P[0].distanceTo(P[1]); P[0].lerp(P[1], Math.min(0.9, 0.38 / (d + 0.01))); } }   // sai da beirada, não do meio do envelope
      while (seg >= PASSO) { seg -= PASSO; if (solta) { tem = Math.min(N, tem + 1); for (let k = tem; k > 0; k--) P[k].copy(P[k - 1]); } else tem--; if (tem <= 0) { tem = 0; break; } }
      fita.visible = tem > 1; if (fita.visible) refaz(P[0]);
    },
    limpar() { tem = 0; fita.visible = false; carta.visible = false; },
  };
}
