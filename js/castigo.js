// O castigo do carteiro atrapalhado (src/security/trato.js): a nuvem de chuva que segue o sapo. O quepe torto está em chapeus.js. Serve ao meu sapo e ao do
// amigo no co-op, em qualquer mapa. Nenhuma palavra aparece para os outros: só a nuvem e o quepe.
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { criarNuvenzinha } from './nuvenzinha.js';
const ALTO = 1.75, FORCA = 0.55;
export function criarNuvemDoCastigo(emitir) {
  const malha = new THREE.Mesh(juntar([[0.36, 0, 0.02, 0, 1], [0.27, 0.4, -0.04, 0.06, 1], [0.25, -0.38, -0.05, -0.04, 1], [0.27, 0.16, 0.2, -0.04, 1], [0.23, -0.18, 0.17, 0.05, 1], [0.24, 0.1, -0.06, 0.24, 1], [0.24, -0.12, -0.05, -0.24, 1], [0.3, 0, -0.13, 0, 0]].map(([r, x, y, z, claro], k) => peca(new THREE.IcosahedronGeometry(r, 1), mat4(x, y, z, k, 1.1, 0.82, 1), claro ? R.nuvemSeca : R.noitePedra, claro ? R.nuvemSeca : R.noitePedra))), materialMundo());
  const berco = new THREE.Group(), N = criarNuvenzinha(berco, malha, emitir), e = { x: 0, y: 0, z: 0 }; let cena = null, t = 0; malha.visible = false; malha.frustumCulled = false; berco.add(malha);
  return {
    get visivel() { return malha.visible; }, objetos: () => [malha, N.chuva],
    /** s: o sapo; na: a cena em que ele está; molha: falso quando é o sapo do amigo ou quando ele está debaixo d'água */
    passo(dt, s, na, molha = true) {
      const p = s.marcha ?? s; if (cena !== na) { cena = na; na.add(malha, N.chuva); e.x = p.x; e.z = p.z; e.y = s.y + ALTO; N.some(); } t += dt;
      const k = 1 - Math.exp(-dt * 3.2); e.x += (p.x - e.x) * k; e.z += (p.z - e.z) * k; e.y += (s.y + ALTO - e.y) * (1 - Math.exp(-dt * 4)); const d = Math.hypot(e.x - p.x, e.z - p.z), max = 0.55; if (d > max) { e.x = p.x + (e.x - p.x) * max / d; e.z = p.z + (e.z - p.z) * max / d; } if (Math.abs(e.y - s.y - ALTO) > 1.2) e.y = s.y + ALTO + Math.sign(e.y - s.y - ALTO) * 1.2;
      N.passo(dt, e, s, Math.min(s.y + 0.02, s.chaoY ?? s.y), molha ? FORCA : FORCA * 0.8); const q = 1 + Math.sin(t * 2.2) * 0.035; malha.rotation.y = t * 0.2; malha.scale.set(q, 1 / q, q);
    },
    some() { N.some(); cena = null; },
  };
}
