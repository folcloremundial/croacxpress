// Rastro do sapo nadando: setas em V feitas de quadradinhos (pixel), que nascem no focinho, ficam paradas na água
// e abrem para trás enquanto somem em degraus. Referência: cofre/Referências/Sapo/submerso-ondas.jpg.
import * as THREE from 'three';
import { PICO8 } from './material.js';

const PX = 0.055;   // tamanho de um "pixel" do rastro
function geoSeta() {
  const g = new THREE.PlaneGeometry(PX, PX).rotateX(-Math.PI / 2), partes = [];
  // dois braços em escada saindo da ponta (frente) para trás; a ponta fica no (0, 0)
  for (let i = 0; i < 9; i++) for (const lado of i === 0 ? [0] : [-1, 1]) partes.push(g.clone().translate(lado * i * PX, 0, -i * PX * 1.15));
  const pos = [], idx = []; let n = 0;
  for (const p of partes) { const a = p.attributes.position.array; pos.push(...a); for (const k of p.index.array) idx.push(k + n); n += a.length / 3; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  return geo;
}

export function criarEsteira() {
  const geo = geoSeta();
  const SETAS = Array.from({ length: 10 }, () => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: PICO8[7], transparent: true, opacity: 0, depthWrite: false }));
    m.renderOrder = 4; m.visible = false; m.userData = { vida: 0 }; return m;
  });
  let i = 0, t = 0;
  return {
    /** chama todo passo; cena = onde o sapo está agora */
    atualizar(dt, sapo, cena) {
      for (const m of SETAS) if (m.visible) {
        const u = m.userData; u.vida += dt; const k = u.vida / 1.3;
        if (k >= 1) { m.visible = false; continue; }
        const e = 0.7 + 1.1 * (1 - (1 - k) * (1 - k));   // abre rápido no começo, depois devagar
        m.scale.set(e, 1, 0.8 + 0.5 * k);
        m.material.opacity = Math.ceil((1 - k) * 4) / 4 * 0.8;   // some em degraus (pixel), não em degradê
        m.material.color.setHex(k < 0.35 ? PICO8[7] : PICO8[6]);
      }
      const v = sapo?.nadando ? Math.hypot(sapo.vx, sapo.vz) : 0;
      if (v < 0.25) { t = 0; return; }
      t -= dt;
      if (t > 0) return;
      t = Math.max(0.16, 0.42 - v * 0.08);
      const m = SETAS[i++ % SETAS.length]; if (m.parent !== cena) cena.add(m);
      const r = Math.atan2(sapo.vx, sapo.vz);
      m.position.set(sapo.x + Math.sin(r) * 0.3, (sapo.nivelAgua ?? sapo.y) + 0.025, sapo.z + Math.cos(r) * 0.3);
      m.rotation.y = r; m.visible = true; m.userData.vida = 0; m.scale.set(0.7, 1, 0.8);
    },
  };
}
