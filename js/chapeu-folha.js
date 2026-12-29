// Chapéu de Folha: o prêmio do Capítulo 5. Uma folha de embaúba pequena, de copinha para cima, com o cabo espetado e o selo da Dona Cegonha
// na frente. Só enfeite: não plana, não dá força nem moeda. O cabo e as pontas balançam com o passo.
import * as THREE from 'three';
import { alisar } from './liso.js';
import { materialSapo } from './material.js';

export const NOME_FOLHA = ['CHAPÉU DE FOLHA', 'JÁ FOI SALADA. JÁ FOI ASA'];
export function chapeuFolha(sapo) {
  const L = {}, por = (geo, cor, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { (L[cor] ??= []).push((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1))).attributes.position.array); };
  const juntas = () => { const g = new THREE.Group(); for (const c in L) { const v = new Float32Array(L[c].reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of L[c]) { v.set(a, o); o += a.length; } delete L[c]; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const m = new THREE.Mesh(q, materialSapo(c)); m.frustumCulled = false; g.add(m); } return g; };
  // a copa: a meia bola do miolo e nove dedos caindo em aba, cada um com a nervura clara
  por(new THREE.SphereGeometry(0.2, 12, 5, 0, 7, 0, Math.PI / 2), 'BordaV', 0, 0.03, 0);
  for (let i = 0; i < 9; i++) {
    const a = (i + 0.5) / 9 * 6.283, s = Math.sin(a), c = Math.cos(a), k = 1 - 0.14 * Math.abs(Math.cos(a / 2)), pt = (r, da, y) => [Math.sin(a + da) * r * k, y, Math.cos(a + da) * r * k], O = pt(0.1, 0, 0.2), e = pt(0.24, -0.3, 0.075), d = pt(0.24, 0.3, 0.075), m = pt(0.25, 0, 0.1), q = pt(0.39, 0, 0.005), P = [];
    for (const [u, v, w] of [[O, m, e], [O, d, m], [e, m, q], [m, d, q]]) { P.push(...u, ...w, ...v, ...u.map((n, j) => (j === 1 ? n - 0.014 : n)), ...v.map((n, j) => (j === 1 ? n - 0.014 : n)), ...w.map((n, j) => (j === 1 ? n - 0.014 : n))); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); por(g, 'FolhaV');
    por(new THREE.BoxGeometry(0.014, 0.012, 0.2), 'Ret2', s * 0.2 * k, 0.135, c * 0.2 * k, 0.55, a);
  }
  por(new THREE.BoxGeometry(0.1, 0.082, 0.014), 'Ret5', 0.012, 0.085, 0.262 * 0.86, -0.42, 0, 0.12); por(new THREE.BoxGeometry(0.062, 0.05, 0.018), 'Ret0', 0.012, 0.086, 0.264 * 0.86, -0.42, 0, 0.12);   // o selo
  const g = juntas(), cabo = new THREE.Group(); por(new THREE.CylinderGeometry(0.011, 0.017, 0.15, 5), 'FolhaV', 0, 0.075, 0); por(new THREE.CylinderGeometry(0.009, 0.011, 0.09, 5), 'FolhaV', 0.032, 0.175, 0, 0, 0, -0.8); cabo.add(juntas()); cabo.position.set(0, 0.215, 0); g.add(cabo); g.rotation.set(-0.08, 0, 0.04);
  const casa = new THREE.Group(); casa.add(g); sapo.naCabeca(casa, 0, 0, -0.01); casa.visible = sapo.chapeu === 'folha'; sapo.chapeusFeitos.folha = casa;
  let ax = 0, az = 0, wx = 0, wz = 0, vf = 0, vy = 0, rum = 0;
  return { g, passo(dt) {
    if (!casa.visible || dt <= 0) return; const v = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); wx += -(v - vf) * 0.7 - (alt - vy) * 0.12; wz += dr * 1.8; vf = v; vy = alt; rum = r;
    const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { wx += (-ax * 150 - wx * 8) * p; ax += wx * p; wz += (-az * 150 - wz * 8) * p; az += wz * p; } cabo.rotation.set(Math.max(-0.6, Math.min(0.6, ax)), 0, Math.max(-0.6, Math.min(0.6, az))); const y = 1 + Math.max(-0.08, Math.min(0.12, -alt * 0.012)); g.scale.y += (y - g.scale.y) * (1 - Math.exp(-dt * 12));   // caindo, as pontas levantam
  } };
}
