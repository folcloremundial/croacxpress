// Coroa Real de Ouro: o prêmio do Capítulo 6, o chapéu definitivo. Cinco pontas, uma pedra para cada província, o forro azul do quepe e a gota do Lago presa numa mola
// em cima da flor de lótus, que balança com o passo. Só enfeite. (A 'coroa' da loja é outra e continua valendo.)
import * as THREE from 'three';
import { alisar } from './liso.js';
import { materialSapo } from './material.js';

export const NOME_REAL = ['COROA REAL DE OURO', 'O LAGO ESCOLHEU QUEM ENTREGA'];
export function chapeuReal(sapo) {
  const L = {}, por = (geo, cor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { (L[cor] ??= []).push((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz))).attributes.position.array); };
  const juntas = () => { const g = new THREE.Group(); for (const c in L) { const v = new Float32Array(L[c].reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of L[c]) { v.set(a, o); o += a.length; } delete L[c]; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const m = new THREE.Mesh(q, materialSapo(c)); m.frustumCulled = false; g.add(m); } return g; };
  const ouro = 'Ret2', bola = (r) => new THREE.SphereGeometry(r, 7, 5), pedra = ['Ret0', 'Ret2', 'BordaV', 'CorpoV', 'Ret5'];
  por(new THREE.CylinderGeometry(0.192, 0.176, 0.085, 18), ouro, 0, 0.05, 0); por(new THREE.TorusGeometry(0.186, 0.017, 5, 20), ouro, 0, 0.012, 0, Math.PI / 2); por(new THREE.TorusGeometry(0.196, 0.015, 5, 20), ouro, 0, 0.094, 0, Math.PI / 2); por(new THREE.SphereGeometry(0.158, 14, 6), 'Boina', 0, 0.09, 0, 0, 0, 0, 1, 0.62, 1);
  for (let k = 0; k < 5; k++) {
    const a = k * 1.2566, s = Math.sin(a), c = Math.cos(a), h = k ? 0.175 : 0.24; por(new THREE.ConeGeometry(0.056, h, 4), ouro, s * 0.182, 0.095 + h / 2, c * 0.182, 0.14, a, 0, 1, 1, 0.5); por(new THREE.OctahedronGeometry(0.03), pedra[k], s * 0.207, 0.115 + h, c * 0.207, 0, a, 0, 0.8, 1.25, 0.8); por(bola(0.025), pedra[(k + 2) % 5], s * 0.193, 0.052, c * 0.193);
    const m = a + 0.628; por(new THREE.ConeGeometry(0.036, 0.1, 4), 'Metal', Math.sin(m) * 0.184, 0.14, Math.cos(m) * 0.184, 0.1, m, 0, 1, 1, 0.5); por(bola(0.016), 'Ret5', Math.sin(m) * 0.192, 0.2, Math.cos(m) * 0.192);
  }
  for (const [n, r, inc, h] of [[7, 0.075, 0.95, 0.12], [5, 0.035, 0.5, 0.13]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r * 9; por(new THREE.ConeGeometry(0.036, h, 4), r > 0.05 ? 'Ret0' : 'Ret5', Math.sin(a) * r, 0.215, Math.cos(a) * r, inc, a, 0, 1, 1, 0.45); }
  const g = juntas(), gota = new THREE.Group(); por(new THREE.CylinderGeometry(0.008, 0.01, 0.1, 5), ouro, 0, 0.05, 0); por(bola(0.036), 'CorpoV', 0, 0.115, 0); por(new THREE.ConeGeometry(0.028, 0.07, 7), 'CorpoV', 0, 0.158, 0); por(bola(0.01), 'Ret5', 0.014, 0.128, 0.03); gota.add(juntas()); gota.position.set(0, 0.215, 0); g.add(gota); g.rotation.set(-0.1, 0, 0.03); g.scale.setScalar(0.78); g.position.set(0, 0.035, -0.045);
  const casa = new THREE.Group(); casa.add(g); sapo.naCabeca(casa, 0, 0, -0.01); casa.visible = sapo.chapeu === 'real'; sapo.chapeusFeitos.real = casa;
  let ax = 0, az = 0, wx = 0, wz = 0, vf = 0, vy = 0, rum = 0;
  return { g, passo(dt) {
    if (!casa.visible || dt <= 0) return; const v = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); wx += -(v - vf) * 0.9 - (alt - vy) * 0.14; wz += dr * 2; vf = v; vy = alt; rum = r;
    const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { wx += (-ax * 170 - wx * 6) * p; ax += wx * p; wz += (-az * 170 - wz * 6) * p; az += wz * p; } const lim = (q) => Math.max(-0.6, Math.min(0.6, q)); gota.rotation.set(lim(ax), 0, lim(az));
  } };
}
