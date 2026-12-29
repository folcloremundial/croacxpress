// Coisas para cutucar com física: bolotas e pedrinhas que rolam morro abaixo, quicam, boiam (bolota) ou afundam
// (pedra) e são levadas pela correnteza; folhas secas que boiam e descem o riacho. O sapo empurra tudo ao encostar.
import * as THREE from 'three';
import { altura, normal, MEIO } from './terreno.js';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4, rng } from './geo.js';

export function criarObjetos(cena, ag, col = null) {
  const mat = materialMundo(), sorte = rng(99), lista = [];
  const forma = {
    bolota: () => juntar([peca(new THREE.IcosahedronGeometry(0.22, 0), mat4(0, 0, 0, 0, 1, 1.25, 1), R.tronco), peca(new THREE.CylinderGeometry(0.2, 0.17, 0.12, 6), mat4(0, 0.2, 0), R.madeira)]),
    pedra: () => peca(new THREE.DodecahedronGeometry(0.24, 0), mat4(0, 0, 0, 0, 1, 0.75, 1), R.pedra),
    folha: () => peca(new THREE.CircleGeometry(0.3, 5), mat4(0, 0, 0, 0, 1, 1, 1, -Math.PI / 2), R.folhaSeca),
  };
  const modelo = {}, add = (tipo, x, z) => {
    const m = new THREE.Mesh(modelo[tipo] ??= forma[tipo](), mat); m.position.set(x, altura(x, z) + (tipo === 'folha' ? 0.02 : 0.15), z); cena.add(m);   // já no lugar: paradas na origem do mundo, as 120 eram desenhadas todas juntas até o sapo passar perto
    lista.push({ tipo, m, x, z, y: altura(x, z) + 0.3, vx: 0, vy: 0, vz: 0, r: tipo === 'folha' ? 0.25 : 0.22, boia: tipo !== 'pedra', giro: sorte() * 6 });
  };
  for (let i = 0; i < 80; i++) add(i % 2 ? 'bolota' : 'pedra', -92 + sorte() * 184, -98 + sorte() * 196);
  for (let i = 0; i < 40; i++) add('folha', -60 + sorte() * 120, -80 + sorte() * 150);

  function atualizar(dt, sapo, ev) {
    for (const o of lista) {
      if (Math.abs(o.x - sapo.x) > 30 || Math.abs(o.z - sapo.z) > 30) continue;   // longe do sapo: dorme
      const ch = altura(o.x, o.z), sup = ag.superficie(o.x, o.z), prof = ag.profundidade(o.x, o.z);
      // empurrão do sapo
      const dx = o.x - sapo.x, dz = o.z - sapo.z, dd = Math.hypot(dx, dz);
      if (dd < 0.65 && Math.abs(o.y - sapo.y) < 0.8 && dd > 1e-3) {
        const f = (0.65 - dd) * 12 + Math.hypot(sapo.vx, sapo.vz) * 0.8;
        o.vx += (dx / dd) * f * dt * 8; o.vz += (dz / dd) * f * dt * 8; if (sapo.estado === 'ar') o.vy += 2 * dt * 8;
        if (!o.tocou) { o.tocou = true; ev.push({ tipo: 'toque', obj: o.tipo }); }
      } else if (dd > 1) o.tocou = false;
      if (prof > 0.08 && o.y <= sup + 0.02) {
        // na água: boia (bolota, folha) ou afunda devagar (pedra); a correnteza leva
        const v = ag.velocidade(o.x, o.z), k = 1 - Math.exp(-dt * (o.boia ? 2.5 : 1.0));
        o.vx += (v.x * (o.boia ? 1 : 0.3) - o.vx) * k; o.vz += (v.z * (o.boia ? 1 : 0.3) - o.vz) * k;
        if (o.boia) { o.vy += ((sup - 0.05) - o.y) * 30 * dt; o.vy *= Math.exp(-dt * 4); }
        else { o.vy -= 3 * dt; o.vy *= Math.exp(-dt * 3); }
      } else {
        o.vy -= 15 * dt;
      }
      o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt;
      const pe = o.y - (o.tipo === 'folha' ? 0.02 : o.r * 0.7);
      if (col) {
        // bate nas pedras, árvores, troncos e casas e volta quicando
        const r = col.empurrar(o.x, o.z, o.r, pe, 0.15, 0.4);
        if (r.bateu) { o.x = r.x; o.z = r.z; const vn = o.vx * r.nx + o.vz * r.nz; if (vn < 0) { o.vx -= 1.5 * vn * r.nx; o.vz -= 1.5 * vn * r.nz; } }
      }
      const ch2 = Math.max(altura(o.x, o.z), col ? col.apoio(o.x, o.z, pe, 0, 0.15) : -Infinity);
      if (o.y < ch2 + (o.tipo === 'folha' ? 0.02 : o.r * 0.7)) {
        o.y = ch2 + (o.tipo === 'folha' ? 0.02 : o.r * 0.7);
        const n = normal(o.x, o.z);
        if (o.vy < -2 && o.tipo !== 'folha') o.vy = -o.vy * 0.3; else o.vy = Math.max(0, o.vy);
        // rola pela encosta: a gravidade projetada no chão; atrito de rolamento
        if (o.tipo !== 'folha' && ch2 <= altura(o.x, o.z) + 0.01) { o.vx += n[0] * 15 * dt * 0.6; o.vz += n[2] * 15 * dt * 0.6; }
        const atr = o.tipo === 'folha' ? 8 : 1.6; o.vx *= Math.exp(-dt * atr); o.vz *= Math.exp(-dt * atr);
      }
      o.x = Math.max(-MEIO + 2, Math.min(MEIO - 2, o.x)); o.z = Math.max(-MEIO + 2, Math.min(MEIO - 2, o.z));
      const sp = Math.hypot(o.vx, o.vz); o.giro += sp * dt / Math.max(0.1, o.r);
      o.m.position.set(o.x, o.y, o.z);
      if (o.tipo === 'folha') o.m.rotation.set(0, o.giro * 0.2, 0); else o.m.rotation.set(o.giro, Math.atan2(o.vx, o.vz), 0, 'YXZ');
    }
  }
  return { lista, atualizar };
}
