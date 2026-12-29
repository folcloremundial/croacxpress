// O túnel entre o Vale e o Bosque. Fica fora de bosque.js para o Vale não puxar o código do Bosque junto.
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

// a boca do túnel do tronco no vale (borda oeste do bosque do vale): fechada por cipós até o capítulo 2 começar
export const TUNEL_VALE = { x: -85, z: -33, frente: Math.PI / 2 };
export function criarTunelVale(cena, col, altura, regiaoFn) {
  const mat = materialMundo(), { x, z } = TUNEL_VALE, y = altura(x, z), f = TUNEL_VALE.frente, rg = () => regiaoFn(x, z);
  const Pv = (g, m, a, b = a) => peca(g, m, a, b, rg);
  const L = [
    Pv(new THREE.CylinderGeometry(1.6, 1.7, 5, 10, 1, true), mat4(x - Math.sin(f) * 1.6, y + 0.9, z - Math.cos(f) * 1.6, f, 1, 1, 1, Math.PI / 2), R.tronco, R.tronco),
    Pv(new THREE.CircleGeometry(1.4, 10), mat4(x - Math.sin(f) * 1.2, y + 0.9, z - Math.cos(f) * 1.2, f), R.preto),
    Pv(new THREE.TorusGeometry(1.6, 0.2, 4, 10), mat4(x + Math.sin(f) * 0.9, y + 0.9, z + Math.cos(f) * 0.9, f), R.musgo, R.capimVivo),
    Pv(new THREE.BoxGeometry(0.12, 1.3, 0.12), mat4(x + Math.sin(f) * 1.6 + Math.cos(f) * 2.1, y + 0.65, z + Math.cos(f) * 1.6 - Math.sin(f) * 2.1), R.madeira),
    Pv(new THREE.BoxGeometry(1.0, 0.36, 0.06), mat4(x + Math.sin(f) * 1.6 + Math.cos(f) * 2.1, y + 1.25, z + Math.cos(f) * 1.6 - Math.sin(f) * 2.1, f), R.madeira),
    Pv(new THREE.BoxGeometry(0.6, 0.05, 0.07), mat4(x + Math.sin(f) * 1.6 + Math.cos(f) * 2.1, y + 1.28, z + Math.cos(f) * 1.6 - Math.sin(f) * 2.1, f), R.escuro),
    Pv(new THREE.ConeGeometry(0.1, 0.16, 4), mat4(x + Math.sin(f) * 1.6 + Math.cos(f) * 2.1, y + 1.44, z + Math.cos(f) * 1.6 - Math.sin(f) * 2.1), R.lanterna),
  ];
  cena.add(new THREE.Mesh(juntar(L), mat));
  // cipós trançados tapando a boca (somem quando o capítulo 2 começa)
  const C = [];
  for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.4; C.push(Pv(new THREE.BoxGeometry(0.09, 2.6, 0.09), mat4(x + Math.sin(f) * 0.95 + Math.cos(f) * a, y + 0.9, z + Math.cos(f) * 0.95 - Math.sin(f) * a, f, 1, 1, 1, 0, Math.sin(k * 1.7) * 0.5), R.musgo, R.capimVivo)); }
  for (let k = 0; k < 7; k++) C.push(Pv(new THREE.IcosahedronGeometry(0.22, 0), mat4(x + Math.sin(f) * 1.0 + Math.cos(f) * ((k / 6 - 0.5) * 2.2), y + 0.4 + (k % 3) * 0.6, z + Math.cos(f) * 1.0 - Math.sin(f) * ((k / 6 - 0.5) * 2.2)), R.musgo, R.capimVivo));
  const cipos = new THREE.Mesh(juntar(C), mat); cena.add(cipos);
  col.adicionar({ x: x - Math.sin(f) * 1.6, z: z - Math.cos(f) * 1.6, r: 1.7, base: y - 0.5, topo: y + 2.6, tipo: 'tronco' });
  return { x: x + Math.sin(f) * 1.9, z: z + Math.cos(f) * 1.9, cipos, placa: { x: x + Math.sin(f) * 1.6 + Math.cos(f) * 2.1, z: z + Math.cos(f) * 1.6 - Math.sin(f) * 2.1 } };
}
