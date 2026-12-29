// O capim amassado: um campo de 64 x 64 quadrinhos de 20 cm em volta do sapo, que guarda para que lado o mato está deitado em cada ponto.
// Pisar empurra (para fora do corpo e para a frente do passo); quando o sapo sai, uma mola traz o mato de volta devagar, passando um
// pouquinho do ponto e balançando. A placa de vídeo lê o campo como uma imagem (uniforms `mato`, em material.js): cada planta consulta
// um ponto só e se curva inteira da raiz à ponta, sem encolher. O caminho do sapo fica desenhado no capim.
import * as THREE from 'three';
import { uniformes } from './material.js';

export const N_MATO = 64, CEL_MATO = 0.2;
const RAIO = 0.8;
export function criarMato() {
  const n = N_MATO * N_MATO, dono = new Int32Array(n * 2).fill(1 << 30), P = new Float32Array(n * 2), O = new Float32Array(n * 2), V = new Float32Array(n * 2), vivo = new Uint8Array(n), img = new Uint8Array(n * 4).fill(128), FX = new Int32Array(N_MATO), FZ = new Int32Array(N_MATO);
  const tex = new THREE.DataTexture(img, N_MATO, N_MATO, THREE.RGBAFormat, THREE.UnsignedByteType); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
  uniformes.mato.value = tex; let ax = 0, az = 0, mx = 0, mz = 0, quieto = false;
  const zera = (k) => { P[k * 2] = P[k * 2 + 1] = O[k * 2] = O[k * 2 + 1] = V[k * 2] = V[k * 2 + 1] = 0; vivo[k] = 0; };
  return {
    tex,
    /** x, z: o sapo · noChao: pisa mesmo (no ar, só o vento da passagem) */
    atualizar(dt, x, z, noChao = true) {
      dt = Math.min(dt, 0.05); if (dt <= 0) return;
      const dx = x - ax, dz = z - az, salto = Math.hypot(dx, dz); ax = x; az = z;
      if (salto > 3) { for (let k = 0; k < n; k++) zera(k); mx = mz = 0; } else { const f = 1 - Math.exp(-dt * 12); mx += (dx / dt - mx) * f; mz += (dz / dt - mz) * f; }
      const vel = Math.hypot(mx, mz), anda = Math.min(1, vel / 2.5), ux = vel > 0.05 ? mx / vel : 0, uz = vel > 0.05 ? mz / vel : 0;
      const fx = Math.floor(x / CEL_MATO), fz = Math.floor(z / CEL_MATO), H = N_MATO / 2, solta = Math.exp(-dt * 0.8), segue = 1 - Math.exp(-dt * 16); let mexeu = false; for (let i = 0; i < N_MATO; i++) { FX[i] = i + N_MATO * Math.round((fx - i) / N_MATO); FZ[i] = i + N_MATO * Math.round((fz - i) / N_MATO); }
      for (let j = 0; j < N_MATO; j++) {
        const cz = FZ[j], wz = (cz + 0.5) * CEL_MATO - z, perto = Math.abs(wz) < RAIO;
        for (let i = 0; i < N_MATO; i++) {
          const k = j * N_MATO + i, cx = FX[i], a = k * 2, b = a + 1;
          if (dono[a] !== cx || dono[b] !== cz) { dono[a] = cx; dono[b] = cz; if (vivo[k]) { zera(k); mexeu = true; img[k * 4] = img[k * 4 + 1] = 128; } }   // este quadrinho agora é outro pedaço de chão
          const wx = (cx + 0.5) * CEL_MATO - x; let forca = 0;
          if (perto && Math.abs(wx) < RAIO) {
            const d = Math.hypot(wx, wz), u = Math.max(0, Math.min(1, (RAIO - d) / (RAIO - 0.12))); forca = u * u * (3 - 2 * u) * (noChao ? 1 : 0.35);
            if (forca > 0.02) { let gx = wx / Math.max(d, 0.06) + ux * anda * 0.7, gz = wz / Math.max(d, 0.06) + uz * anda * 0.7; const l = Math.hypot(gx, gz) || 1; gx = gx / l * forca; gz = gz / l * forca;
              if (forca >= Math.hypot(P[a], P[b]) * 0.8) { P[a] += (gx - P[a]) * segue; P[b] += (gz - P[b]) * segue; } vivo[k] = 1; } }
          if (!vivo[k]) continue;
          if (forca <= 0.02) { P[a] *= solta; P[b] *= solta; }
          V[a] += ((P[a] - O[a]) * 62 - V[a] * 5.4) * dt; V[b] += ((P[b] - O[b]) * 62 - V[b] * 5.4) * dt; O[a] += V[a] * dt; O[b] += V[b] * dt;
          if (forca <= 0.02 && Math.abs(P[a]) + Math.abs(P[b]) + Math.abs(O[a]) + Math.abs(O[b]) < 0.02 && Math.abs(V[a]) + Math.abs(V[b]) < 0.05) zera(k);
          img[k * 4] = Math.max(0, Math.min(255, Math.round(128 + O[a] * 96))); img[k * 4 + 1] = Math.max(0, Math.min(255, Math.round(128 + O[b] * 96))); mexeu = true;
        }
      }
      if (mexeu || !quieto) tex.needsUpdate = true; quieto = !mexeu;
    },
    /** quanto o mato está deitado neste ponto (para testes) */
    em(x, z) { const w = (q) => ((Math.floor(q / CEL_MATO) % N_MATO) + N_MATO) % N_MATO, k = w(z) * N_MATO + w(x); return [O[k * 2], O[k * 2 + 1]]; },
  };
}
