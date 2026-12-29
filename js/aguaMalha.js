// Malha da água: cantos das células da simulação; altura = superfície média das células molhadas em volta; profundidade e
// velocidade vão para o shader (cor pela profundidade, espuma na correnteza).
// Cada linha de células guarda só o trecho molhado (com uma célula de folga). Os trechos vão um atrás do outro no mesmo
// buffer: o que se calcula, envia e desenha é o tamanho da água, não o do vale. Os triângulos só são refeitos quando um trecho muda.
import * as THREE from 'three';
import { materialAgua } from './material.js';

export function criarMalhaAgua(cena, ag) {
  const N = ag.N, V = N + 1, C = ag.celula, { b, d, vx, vz, li, hi } = ag;
  let cap = 0, pos, prof, vel, idx, attrs = [];
  const geo = new THREE.BufferGeometry(); geo.boundingSphere = new THREE.Sphere();
  const crescer = (n) => {
    cap = Math.ceil(n * 1.4) + 256; pos = new Float32Array(cap * 3); prof = new Float32Array(cap); vel = new Float32Array(cap); idx = new Uint32Array(cap * 6); geo.dispose();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aProf', new THREE.BufferAttribute(prof, 1)); geo.setAttribute('aVel', new THREE.BufferAttribute(vel, 1)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    attrs = Object.values(geo.attributes); for (const a of [...attrs, geo.index]) a.setUsage(THREE.DynamicDrawUsage); la.fill(-1);
  };
  const la = new Int32Array(N).fill(-1), lb = new Int32Array(N).fill(-1);   // trecho de cada linha: colunas la até lb
  const cy = new Float32Array(V * V), cp = new Float32Array(V * V), cv = new Float32Array(V * V), feito = new Uint32Array(V * V); let vez = 0;
  crescer(1024);
  const malha = new THREE.Mesh(geo, materialAgua()); malha.name = 'agua'; malha.renderOrder = 1; cena.add(malha);
  const canto = (i, j) => {
    const k = j * V + i; if (feito[k] === vez) return k; feito[k] = vez;
    let s = 0, n = 0, dd = 0, vv = 0, fundoMin = 1e9;
    for (let cj = j > 0 ? j - 1 : 0; cj <= j && cj < N; cj++) for (let ci = i > 0 ? i - 1 : 0; ci <= i && ci < N; ci++) {
      const c = cj * N + ci; if (b[c] < fundoMin) fundoMin = b[c];
      if (d[c] > 0.02) { s += b[c] + d[c]; dd += d[c]; vv += Math.sqrt(vx[c] * vx[c] + vz[c] * vz[c]); n++; }
    }
    cy[k] = n ? s / n : fundoMin - 0.3; cp[k] = n ? dd / 4 : 0; cv[k] = n ? vv / n : 0; return k;
  };
  function atualizar() {
    let tot = 0, mudou = false, c0 = N, c1 = -1, l0 = N, l1 = -1;
    for (let j = 0; j < N; j++) {
      // a linha vizinha molhada também conta: a beirada desce até o chão nas duas direções
      let a = N, z = -1; for (let k = Math.max(0, j - 1); k <= j + 1 && k < N; k++) if (hi[k] >= li[k]) { if (li[k] < a) a = li[k]; if (hi[k] > z) z = hi[k]; }
      if (z < 0) { a = -1; z = -2; } else { a = Math.max(0, a - 1); z = Math.min(N - 1, z + 1); tot += (z - a + 2) * 2; if (a < c0) c0 = a; if (z > c1) c1 = z; if (l0 === N) l0 = j; l1 = j; }
      if (la[j] !== a || lb[j] !== z) { mudou = true; la[j] = a; lb[j] = z; }
    }
    malha.visible = l1 >= 0; if (l1 < 0) return;
    if (tot > cap) { const A = la.slice(); crescer(tot); la.set(A); mudou = true; }
    vez++; let v = 0, q = 0, y0 = Infinity, y1 = -Infinity;
    for (let j = l0; j <= l1; j++) {
      const a = la[j], z = lb[j]; if (z < a) continue; const w = z - a + 2;
      for (let r = 0; r < 2; r++) for (let i = a; i <= z + 1; i++, v++) { const k = canto(i, j + r), y = cy[k]; pos[v * 3] = ag.x0 + i * C; pos[v * 3 + 1] = y; pos[v * 3 + 2] = ag.z0 + (j + r) * C; prof[v] = cp[k]; vel[v] = cv[k]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (mudou) for (let i = a; i <= z; i++) { const A = v - 2 * w + i - a, B = A + 1, D = A + w, E = D + 1; if ((i + j) % 2) { idx[q++] = A; idx[q++] = D; idx[q++] = B; idx[q++] = B; idx[q++] = D; idx[q++] = E; } else { idx[q++] = A; idx[q++] = D; idx[q++] = E; idx[q++] = A; idx[q++] = E; idx[q++] = B; } }
    }
    if (mudou) { geo.setDrawRange(0, q); geo.index.clearUpdateRanges(); geo.index.addUpdateRange(0, q); geo.index.needsUpdate = true; }
    const X0 = ag.x0 + c0 * C, X1 = ag.x0 + (c1 + 1) * C, Z0 = ag.z0 + l0 * C, Z1 = ag.z0 + (l1 + 1) * C;
    geo.boundingSphere.center.set((X0 + X1) / 2, (y0 + y1) / 2, (Z0 + Z1) / 2); geo.boundingSphere.radius = Math.hypot(X1 - X0, y1 - y0, Z1 - Z0) / 2;
    for (const a of attrs) { a.clearUpdateRanges(); a.addUpdateRange(0, v * a.itemSize); a.needsUpdate = true; }
  }
  atualizar();
  return { malha, atualizar };
}
