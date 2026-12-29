// O saco de cartas perdido (o mesmo em todos os mapas) e a pilha de peças com que ele é montado.
import * as THREE from 'three';
import { R } from './material.js';
import { juntar, mat4, peca } from './geo.js';

const PI = Math.PI, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), I = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
/** q(geometria, matriz, rampa) empilha e devolve q: dá para encadear. A lista fica em q.L */
export const pilha = (reg) => { const L = [], q = (g, m, c) => { L.push(peca(g, m, R[c], R[c], reg)); return q; }; q.L = L; return q; };
export const geoSaco = (fita, mastro) => { const q = pilha(() => 4); if (mastro) q(C(0.022, 0.03, 1.5, 5), mat4(-0.2, 0.75, -0.12), 'nuvemViva')(new THREE.ConeGeometry(0.2, 0.52, 3), mat4(0.07, 1.32, -0.12, 0, 1, 1, 0.12, 0, -PI / 2), 'flVermelha')(I(0.05), mat4(-0.2, 1.53, -0.12), 'lanterna'); q(I(0.25, 1), mat4(0, 0.2, 0, 0.3, 1, 0.86, 0.92), 'palha')(C(0.075, 0.15, 0.12, 7), mat4(0, 0.42, 0), 'palha')(C(0.15, 0.075, 0.1, 7), mat4(0, 0.52, 0), 'palha')(C(0.092, 0.092, 0.045, 7), mat4(0, 0.47, 0), fita)
  (B(0.19, 0.15, 0.02), mat4(0, 0.2, 0.225, 0, 1, 1, 1, -0.08), 'flBranca')(B(0.05, 0.05, 0.026), mat4(0, 0.2, 0.228, 0, 1, 1, 1, -0.08, 0.785), 'flVermelha')   // envelope costurado na frente, com lacre
  (B(0.17, 0.02, 0.12), mat4(0.03, 0.6, 0, 0.4, 1, 1, 1, 0, 1.2), 'flBranca')(B(0.15, 0.02, 0.1), mat4(-0.05, 0.6, 0.03, -0.5, 1, 1, 1, 0.3, 1.9), 'nuvemViva'); return juntar(q.L); };
