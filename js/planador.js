// O voo com a folha, o mesmo do Ninho das Nuvens (ninho.js), para outros mapas: segurar o pulo no ar abre a folha, o vento sobe, o fôlego gasta. Os números vêm de VOO.
import { autorizarTeleporte } from '../src/security/fisica.js';
import { selar } from '../src/config/fisica.js';
import * as THREE from 'three';
import { criarFolha } from './folha.js';
import { criarBrisa } from './fitas.js';

export const VOO = { cai: 1.0, murcha: 2.6, anda: 4.7, solto: 1.6, vira: 2.7, pega: 2.4, folego: 6, volta: 34, espera: 0.1 }; selar(VOO);
const { clamp, smoothstep } = THREE.MathUtils;
/** vento(x, y, z) → { q: { topo }, k, sobe, x, z } ou null */
export function criarPlanador({ mat, vento, eventos, emitir, cena, colunas = null }) {
  const F = criarFolha(mat), { folha } = F, brisa = criarBrisa(cena, mat); let segT = 0, segura = false, abre = 0, abreV = 0, inclina = 0, bico = 0, t = 0;
  const P = {
    folha, aberta: false, murcha: 0, noVento: null, leva: null,   // leva(dt, sapo): quem manda no voo numa chegada guiada
    segurar(v) { segura = v; if (!v) segT = 0; },
    planar(dt, s, e) {
      if (P.leva) { autorizarTeleporte(); P.aberta = true; P.murcha = 0; s.yTopo = s.y; s.plana = { F, gira: inclina, v: 2.5, vento: 1 }; return P.leva(dt, s); }
      segT = segura && !s.grudado && !s.guiado ? segT + dt : 0;
      if (segT > VOO.espera && s.vy < 4.5 && !P.aberta) { P.aberta = true; P.murcha = s.stamina > 1 ? 0 : 1; t = 0; s.puloPendente = null; s.rola = 0; s.alto = true; s.miudo = null; abreV += 9; s.sqv -= 3; eventos.push({ tipo: 'abre' }); } else if (!segura && P.aberta) P.fechar();
      if (!P.aberta) return false;
      t += dt; const w = P.noVento = vento(s.x, s.y, s.z), k = w?.k ?? 0; if (w) s.stamina = Math.min(s.folegoMax, s.stamina + VOO.volta * k * dt); else s.stamina = Math.max(0, s.stamina - VOO.folego * dt); s.descanso = 0.5;
      const acabou = s.stamina <= 0 && !w; if (acabou && P.murcha < 0.05 && t > 0.3) eventos.push({ tipo: 'murchou' }); P.murcha += ((acabou ? 1 : 0) - P.murcha) * (1 - Math.exp(-dt * (acabou ? 1.1 : 5)));
      const v = Math.hypot(s.vx, s.vz); let r = v > 0.4 ? Math.atan2(s.vx, s.vz) : s.rumo, gira = 0, vel = VOO.solto;
      if (e.f > 0.05) { let d = Math.atan2(e.x, e.z) - r; d = Math.atan2(Math.sin(d), Math.cos(d)); gira = clamp(d * 4, -VOO.vira, VOO.vira); r += gira * dt; vel = VOO.solto + (VOO.anda - VOO.solto) * Math.min(1, e.f / 0.9) * (Math.abs(d) > 2 ? 0.35 : 1); }
      const segue = w ? 1 - 0.68 * k * smoothstep(w.q.topo - s.y, 0.7, 2.2) : 1, nv = v + (vel * (1 - 0.35 * P.murcha) * segue - v) * (1 - Math.exp(-dt * (segue < 0.9 ? 5 : VOO.pega))); s.vx = Math.sin(r) * nv; s.vz = Math.cos(r) * nv; if (w) { s.vx += w.x * k * dt * 3; s.vz += w.z * k * dt * 3; }
      const queda = -(VOO.cai + (VOO.murcha - VOO.cai) * P.murcha), vy = w ? queda + (w.sobe - queda) * k : queda; s.vy += (vy - s.vy) * (1 - Math.exp(-dt * (s.vy < queda - 0.5 ? 6.5 : w ? 3 : 2.6)));
      s.yTopo = s.y; inclina += (clamp(-gira * 0.16, -0.42, 0.42) - inclina) * (1 - Math.exp(-dt * 5)); bico += (clamp(nv * 0.05, 0, 0.3) - bico) * (1 - Math.exp(-dt * 4)); s.plana = { F, gira: inclina, v: nv, vento: k }; return true;
    },
    fechar() { if (!P.aberta) return; P.aberta = false; abreV -= 3; P.noVento = null; eventos.push({ tipo: 'fecha' }); },
    zerar(sapo) { P.aberta = false; P.murcha = 0; P.leva = P.noVento = null; segura = false; segT = abre = abreV = inclina = bico = 0; sapo.corpo.add(folha); folha.visible = false; brisa.zerar(); },
    passo(dt, sapo, rel) {
      if (sapo.estado !== 'ar') { if (P.aberta) P.fechar(); segT = 0; }
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { abreV += (((P.aberta ? 1 : 0) - abre) * 150 - abreV * 15) * h; abre += abreV * h; }
      folha.visible = P.aberta || abre > 0.06; const w = P.noVento?.k ?? 0; if (folha.visible) F.anima(Math.max(0.05, abre), P.murcha, P.noVento ? 1 : 0.35, rel, dt);
      if (folha.visible) F.voa(dt, { aberta: P.aberta, inclina, bico, vento: w, vy: sapo.vy, t: rel }); brisa.passo(dt, sapo, P.aberta, P.aberta ? F.pontas() : null, w, colunas); if (!P.aberta) { inclina *= Math.exp(-dt * 6); bico *= Math.exp(-dt * 6); return; }
      if (F.brilho && Math.random() < dt * 16) { const c = F.brilho, g = Math.random() * 6.283; emitir({ x: sapo.x + Math.sin(g) * 0.8, y: sapo.marcha.y + 1.05, z: sapo.z + Math.cos(g) * 0.8, vy: -0.4, grav: 0.4, vida: 0.9, cores: [c[Math.random() * c.length | 0], 10, 13], tam: 1 }); }
    },
  };
  return P;
}
