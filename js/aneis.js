// Anéis e esteira do sapo na água: só números (centro, raio, força e direção) que o shader da água desenha em pixel.
// Anel inteiro: tchibum, braçada e sapo boiando. Com direção: só os dois lados do anel, que em fila viram o V da esteira.
import { uniformes, N_ANEIS } from './material.js';

export function criarAneis() {
  const A = Array.from({ length: N_ANEIS }, () => ({ vida: 0, dur: 0, tam: 1, x: 0, z: 0 }));
  const U = uniformes.aneis.value, D = uniformes.aneisDir.value, C = uniformes.aneisCaixa.value;
  let prox = 0, tV = 0, tB = 0;
  function anel(x, z, tam = 1, dur = 1.6, dx = 0, dz = 0) {
    const i = prox++ % N_ANEIS; Object.assign(A[i], { vida: 0, dur, tam, x, z }); D[i].set(dx, dz);
  }
  function atualizar(dt, sapo) {
    if (sapo?.nadando) {
      const v = Math.hypot(sapo.vx, sapo.vz);
      if (v > 0.3) {
        tV -= dt; tB = 0.25;
        if (tV <= 0) { tV = Math.max(0.17, 0.34 - v * 0.06); const dx = sapo.vx / v, dz = sapo.vz / v; anel(sapo.x + dx * 0.12, sapo.z + dz * 0.12, 0.8 + v * 0.28, 1.9, dx, dz); }
      } else { tB -= dt; if (tB <= 0) { tB = 0.95; anel(sapo.x, sapo.z, 1.15, 2.1); } }
    }
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, n = 0;
    for (let i = 0; i < N_ANEIS; i++) {
      const a = A[i]; if (a.vida >= a.dur) { U[i].w = 0; continue; }
      a.vida += dt; const k = Math.min(1, a.vida / a.dur), r = 0.16 + a.tam * (1 - (1 - k) * (1 - k));   // abre rápido e vai parando
      U[i].set(a.x, a.z, r, 1 - k); n++;
      x0 = Math.min(x0, a.x - r); x1 = Math.max(x1, a.x + r); z0 = Math.min(z0, a.z - r); z1 = Math.max(z1, a.z + r);
    }
    // caixa em volta de todos: longe dela o shader nem olha os anéis
    if (n) C.set((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + 0.15, (z1 - z0) / 2 + 0.15); else C.set(0, 0, -1, -1);
  }
  return { anel, atualizar };
}
