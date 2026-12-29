// Peças de relevo repetidas pelo mundo: caixa de correio, vidro de lanterna, tábua de placa. Só geometria pintada: entram
// na malha do lugar (nenhum desenho a mais por quadro) e não têm colisão (a de sempre continua valendo).
import * as THREE from 'three';
import { mat4, fino } from './geo.js';
import { R } from './material.js';

const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
/** põe(g, m, seca, viva): desenha no sistema local de M (posição do pé, virado para a frente em +z) */
export const local = (por, x, y, z, ry, s = 1) => { const M = mat4(x, y, z, ry, s); return (g, m, seca, viva = seca) => por(g, M.clone().multiply(m), seca, viva); };

/** cabeça da caixa de correio, frente em +z, centro da caixa na origem. l, h, f: largura, altura e fundo da caixa */
export function caixaDeCorreio(q, l, h, f, madeira = R.madeira, madeiraV = madeira) {
  const r = l / 2, ry = h / 2;
  q(B(l + 0.06, 0.05, f + 0.06), mat4(0, -ry - 0.01, 0), madeira, madeiraV);                                             // tábua de baixo
  q(new THREE.CylinderGeometry(r, r, f, 8, 1, false, -Math.PI / 2, Math.PI), mat4(0, ry, 0, 0, 1, 1, 1, -Math.PI / 2), R.caixa);   // tampa arredondada
  for (const k of [-1, 1]) q(fino(new THREE.CylinderGeometry(r + 0.025, r + 0.025, 0.05, 8, 1, false, -Math.PI / 2, Math.PI)), mat4(0, ry, k * (f / 2 - 0.035), 0, 1, 1, 1, -Math.PI / 2), R.nuvemViva);   // friso branco nas duas pontas
  for (const s of [-1, 1]) for (const k of [-1, 1]) q(fino(B(0.03, h, 0.05)), mat4(s * (r + 0.01), 0, k * (f / 2 - 0.035)), R.nuvemViva);
  const z = f / 2;
  q(B(l * 0.8, h * 0.84, 0.03), mat4(0, -0.01, z + 0.01), R.flVermelha); q(fino(B(l * 0.6, h * 0.13, 0.03)), mat4(0, h * 0.27, z + 0.025), R.escuro);   // porta e fenda
  q(fino(B(l * 0.68, h * 0.05, 0.05)), mat4(0, h * 0.37, z + 0.03), R.bandeira); q(fino(B(l * 0.12, h * 0.12, 0.05)), mat4(0, -h * 0.3, z + 0.03), R.bandeira);   // aba da fenda e puxador
  q(fino(new THREE.SphereGeometry(l * 0.1, 6, 4)), mat4(0, ry + r * 0.45, z + 0.01, 0, 1, 1, 0.4), R.bandeira);                                          // botão de latão
  for (const s of [-1, 1]) {   // envelope em relevo dos dois lados
    const w = f * 0.5, a = h * 0.56, x = s * (r + 0.012);
    q(B(0.025, a, w), mat4(x, 0, 0), R.nuvemViva); for (const k of [-1, 1]) q(fino(B(0.012, 0.025, w * 0.58)), mat4(x + s * 0.014, a * 0.2, k * w * 0.24, 0, 1, 1, 1, k * 0.5), R.pedra); q(fino(B(0.02, a * 0.26, a * 0.26)), mat4(x + s * 0.016, -a * 0.02, 0, 0, 1, 1, 1, 0.78), R.caixa);
  }
}
/** armação de lanterna em volta de um vidro (raio r, altura h, centro na origem): barras, aros, alça e a chama dentro */
export function armacao(q, r, h, n = 6, ferro = R.escuro, chama = null, ferroV = ferro) {
  for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI * 2; q(fino(B(r * 0.13, h, r * 0.13)), mat4(Math.sin(a) * r * 1.06, 0, Math.cos(a) * r * 1.06, a), ferro, ferroV); }
  for (const s of [-1, 1]) q(fino(C(r * 1.16, r * 1.16, h * 0.07, n * 2)), mat4(0, s * h * 0.47, 0), ferro, ferroV);
  q(fino(new THREE.TorusGeometry(r * 0.3, r * 0.08, 4, 7)), mat4(0, h * 0.5 + r * 1.0, 0), ferro, ferroV);
  if (chama !== null) for (let k = 0; k < 3; k++) { const a = k * 2.09 + 0.4; q(fino(B(r * 0.5, h * 0.42, r * 0.05)), mat4(Math.sin(a) * r * 0.97, -h * 0.05, Math.cos(a) * r * 0.97, a), chama); }   // brilho claro no vidro
}
/** moldura, pregos e risquinhos de uma placa de w × h (frente em +z, na origem) */
export function moldura(q, w, h, d, cor = R.tronco, pregos = true) {
  for (const s of [-1, 1]) { q(B(w + 0.05, 0.05, d), mat4(0, s * h / 2, 0), cor); q(B(0.05, h + 0.05, d), mat4(s * w / 2, 0, 0), cor); }
  if (pregos) for (const s of [-1, 1]) for (const k of [-1, 1]) q(B(0.035, 0.035, d + 0.03), mat4(s * (w / 2 - 0.0), k * h / 2, 0), R.bandeira);
}
/** pedras e capim no pé de um poste */
export function pe(q, r = 0.14, semente = 0, capim = true) {
  for (let k = 0; k < 4; k++) { const a = k * 1.7 + semente; q(fino(new THREE.DodecahedronGeometry(r * (0.5 + 0.18 * (k % 3)), 0)), mat4(Math.sin(a) * r * 1.25, r * 0.15, Math.cos(a) * r * 1.25, a, 1, 0.7, 1), k % 2 ? R.pedra : R.rochaAlta); }
  if (capim) for (let k = 0; k < 5; k++) { const a = k * 1.26 + semente + 0.6; q(fino(new THREE.ConeGeometry(0.025, 0.2 + 0.05 * (k % 3), 3)), mat4(Math.sin(a) * r * 1.5, 0.08, Math.cos(a) * r * 1.5, a, 1, 1, 1, 0.3), R.capimPe, R.capimVivo); }
}
