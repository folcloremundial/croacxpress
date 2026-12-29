// Taboas: haste, folhas em arco e a espiga de veludo, redonda, com o pendãozinho em cima. São de mexer: o sapo encosta, a haste verga com
// mola e a espiga solta paina, que sai voando no vento; de tanto esbarrar ela descasca de cima para baixo até ficar peladinha (só o miolo).
// Deixada em paz, a paina cresce de volta. Um desenho só por distância (de longe, um modelo com um terço dos triângulos).
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { solta, mat4 } from './geo.js';
import { touceira } from './natureza.js';

const ESPIGA = [[0.02, 0], [0.068, 0.045], [0.074, 0.25], [0.022, 0.33]];
export const geoEspiga = (e = 1, lados = 6, perfil = ESPIGA) => new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r * e, y * e)), lados);
/** taboa parada, para cenário fundido: por(geometria, matriz, rampa). m: o pé dela; h: altura da haste até a espiga */
export function taboaParada(por, m, h, { haste = R.junco, espiga = R.taboa, ponta = R.palhaPonta, e = 1 } = {}) {
  const em = (y) => m.clone().multiply(mat4(0, y, 0)); por(new THREE.CylinderGeometry(0.018, 0.028, h, 3, 1, true), em(h / 2), haste); por(geoEspiga(e, 5), em(h - 0.02), espiga); por(new THREE.ConeGeometry(0.016, 0.2 * e, 3), em(h + 0.4 * e), ponta);
}

/** junta as peças numa geometria só: [geometria, matriz, seca, viva, tipo (0 folha, 1 haste, 2 veludo), eixo x, eixo z, y0 e altura da espiga] */
function montar(pecas) {
  const pos = [], ra = [], rv = [], tb = [], nor = [];
  for (const [g, m, seca, viva, tipo, ex = 0, ez = 0, y0 = 0, alto = 1] of pecas) {
    const s = solta(g, m), P = s.attributes.position.array, A = g.attributes.aRampa?.array, B = g.attributes.aRampaViva?.array; s.computeVertexNormals(); const N = s.attributes.normal.array;
    for (let t = 0; t < P.length; t += 9) { const u = tipo === 2 ? ((P[t + 1] + P[t + 4] + P[t + 7]) / 3 - y0) / alto : 0;
      for (let k = 0; k < 3; k++) { const i = t + k * 3; pos.push(P[i], P[i + 1], P[i + 2]); nor.push(N[i], N[i + 1], N[i + 2]); ra.push(A ? A[i / 3] : seca); rv.push(B ? B[i / 3] : viva); tb.push(tipo, u, ex, ez); } }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, t] of [['position', pos, 3], ['normal', nor, 3], ['aRampa', ra, 1], ['aRampaViva', rv, 1], ['aTaboa', tb, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, t)); return g;
}
const ALTO = 1.3;
function modelo(perto) {
  const l = [], folhas = [[0.4, 0.05, 1.25, 0.04, 0.34], [2.3, 0.06, 1.0, 0.04, 0.5, 1], [4.0, 0.05, 1.12, 0.038, 0.42], [5.4, 0.06, 0.78, 0.036, 0.62, 1]], seco = [R.palhaPe, R.capimPe], claro = [R.palhaPonta, R.capimPonta], escuro = [R.palhaPe, R.capimMeio];
  const pe = (x, z, h, e) => {
    l.push([new THREE.CylinderGeometry(0.014 * e, 0.026 * e, h + (perto ? 0.36 * e : 0), 3, 1, true), mat4(x, (h + (perto ? 0.36 * e : 0)) / 2, z), R.palha, R.junco, 1]);
    l.push([geoEspiga(e, perto ? 6 : 4, perto ? ESPIGA : [[0.05, 0], [0.074, 0.17], [0.03, 0.33]]), mat4(x, h, z), R.taboa, R.taboa, 2, x, z, h, 0.33 * e]);
    if (perto) { l.push([new THREE.CylinderGeometry(0.026 * e, 0.026 * e, 0.27 * e, 4, 1, true), mat4(x, h + 0.16 * e, z), R.palhaPe, R.palhaPonta, 1]); l.push([new THREE.ConeGeometry(0.017 * e, 0.19 * e, 3), mat4(x, h + 0.42 * e, z), R.palhaPonta, R.flAmarela, 1]); } };
  pe(0, 0, ALTO - 0.14, 1); if (perto) pe(0.17, -0.1, 0.88, 0.8);
  l.push([touceira(perto ? folhas : folhas.slice(0, 2), seco, claro, escuro), mat4(0, 0, 0), 0, 0, 0]);
  return montar(l);
}

/** lista: [{ x, y, z, s (tamanho), giro, reg }]. longe: até onde aparecem (m) */
export function criarTaboas(cena, lista, { longe = 55, vento = [0.75, 0.5] } = {}) {
  const LODS = [0, 1].map((k) => {
    const g = modelo(!k), n = lista.length, m = new THREE.InstancedMesh(g, materialMundo({ taboa: true, longe }), n);
    g.setAttribute('aJeito', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage));
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.name = 'taboas'; cena.add(m); return m; });
  const D = new THREE.Object3D(), T = lista.map((q, i) => { D.position.set(q.x, q.y, q.z); D.rotation.set(0, q.giro ?? i * 2.4, 0); D.scale.setScalar(q.s ?? 1); D.updateMatrix(); return { ...q, s: q.s ?? 1, m: D.matrix.toArray(), bx: 0, bz: 0, vx: 0, vz: 0, pelo: 1, toque: false, paz: 0, resto: 0, i }; });
  const esfera = new THREE.Sphere(), frusto = new THREE.Frustum(), M4 = new THREE.Matrix4(), ac = Math.random; let sx = 0, sz = 0;
  /** solta `n` fiapos de paina da parte que está se desfazendo agora */
  const paina = (q, emitir, n, dx = 0, dz = 0) => { const topo = (1.18 + 0.33 * Math.max(0.1, q.pelo)) * q.s; for (let k = 0; k < n; k++) { const v = 0.35 + ac() * 0.75; emitir({ x: q.x + q.bx * topo * 0.8 + (ac() - 0.5) * 0.14, y: q.y + topo + (ac() - 0.6) * 0.12, z: q.z + q.bz * topo * 0.8 + (ac() - 0.5) * 0.14, vx: vento[0] * v + dx + (ac() - 0.5) * 0.5, vy: 0.35 + ac() * 0.6, vz: vento[1] * v + dz + (ac() - 0.5) * 0.5, grav: 0.1, vida: 2.2 + ac() * 1.8, cores: [7, 15, 7, 15, 6], tam: ac() < 0.7 ? 2 : 2.4 }); } };
  const descasca = (q, quanto, emitir, dx, dz) => { if (q.pelo <= 0) return; const antes = q.pelo; q.pelo = Math.max(0, q.pelo - quanto); q.resto += (antes - q.pelo) * 70; const n = Math.floor(q.resto); q.resto -= n; paina(q, emitir, n, dx, dz); };
  return {
    lista: T,
    atualizar(dt, sapo, emitir, camera) {
      dt = Math.min(dt, 0.05); const vx = dt > 0 ? Math.max(-6, Math.min(6, (sapo.x - sx) / dt)) : 0, vz = dt > 0 ? Math.max(-6, Math.min(6, (sapo.z - sz) / dt)) : 0, vel = Math.hypot(vx, vz); sx = sapo.x; sz = sapo.z;
      if (dt > 0) for (const q of T) {
        const dx = q.x - sapo.x, dz = q.z - sapo.z, d = Math.hypot(dx, dz), alc = 0.34 + 0.16 * q.s, h = sapo.y - q.y, dentro = d < alc && h > -0.8 && h < 1.5 * q.s; let ax = 0, az = 0;
        if (dentro) {
          // a haste sai da frente do corpo: verga para fora e para onde ele vai
          const f = 1 - d / alc; ax = (dx / Math.max(d, 0.05) + vx * 0.12) * f * 0.85; az = (dz / Math.max(d, 0.05) + vz * 0.12) * f * 0.85; q.paz = 0;
          if (!q.toque) { q.toque = true; if (vel > 0.4) descasca(q, 0.2, emitir, vx * 0.12, vz * 0.12); } else if (vel > 0.3) descasca(q, dt * 0.55 * Math.min(1.4, 0.4 + vel / 3), emitir, vx * 0.12, vz * 0.12);
        } else { q.toque = false; if (q.pelo < 1) { q.paz += dt; if (q.paz > 45) q.pelo = Math.min(1, q.pelo + dt * 0.05); } if (!q.bx && !q.bz && !q.vx && !q.vz) continue; }
        q.vx += ((ax - q.bx) * 85 - q.vx * 4.2) * dt; q.vz += ((az - q.bz) * 85 - q.vz * 4.2) * dt; q.bx += q.vx * dt; q.bz += q.vz * dt; const l = Math.hypot(q.bx, q.bz); if (l > 1) { q.bx /= l; q.bz /= l; }
        if (!dentro && Math.abs(q.bx) + Math.abs(q.bz) + Math.abs(q.vx) * 0.1 + Math.abs(q.vz) * 0.1 < 0.004) q.bx = q.bz = q.vx = q.vz = 0;
      }
      // só as que a câmera vê vão para a placa; as de longe com o modelo simples
      frusto.setFromProjectionMatrix(M4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const n = [0, 0], c = camera.position;
      for (const q of T) { const d = Math.hypot(q.x - c.x, q.z - c.z); if (d > longe) continue; esfera.center.set(q.x, q.y + 0.8, q.z); esfera.radius = 1.6; if (!frusto.intersectsSphere(esfera)) continue;
        const L = d < 17 ? 0 : 1, k = n[L]++, g = LODS[L].geometry; LODS[L].instanceMatrix.array.set(q.m, k * 16); g.attributes.aJeito.setXYZW(k, q.bx, q.bz, q.pelo, (q.i * 0.618) % 1); g.attributes.aRegiao.array[k] = Math.floor(q.reg ?? 0) + 0.01; }
      LODS.forEach((m, L) => { m.count = n[L]; m.visible = n[L] > 0; if (!n[L]) return; for (const [a, t] of [[m.instanceMatrix, 16], [m.geometry.attributes.aJeito, 4], [m.geometry.attributes.aRegiao, 1]]) { a.clearUpdateRanges(); a.addUpdateRange(0, n[L] * t); a.needsUpdate = true; } });
    },
    /** o coaxo faz as espigas de perto tremerem e soltarem um pouco de paina */
    sacudir(x, z, r, emitir) { for (const q of T) { const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d > r) continue; const f = 1 - d / r; q.vx += dx / Math.max(d, 0.1) * 5 * f; q.vz += dz / Math.max(d, 0.1) * 5 * f; descasca(q, 0.12 * f, emitir, 0, 0); } },
  };
}
