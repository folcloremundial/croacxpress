// A asa de ouro do Selo Completo, a mesma do Rei Carteiro: baixinha, com o braço em curva macia, penas que se dobram para fora e estrelinhas que cintilam nas curvas.
import * as THREE from 'three';
import { uniformes } from './material.js';
const arco = (u) => [0.84 * u, 0.4 * u * (1 - u) + 0.02 * u];   // sai do ombro, sobe só um pouco e desce suave
const angulo = (u) => 0.12 + 1.12 * u ** 1.5;
/** ponto t da pena que nasce em u: ela vai se curvando para fora */
function naPena(u, l, t) { let [x, y] = arco(u); const n = 6; for (let i = 0; i < n * t; i++) { const f = Math.min(1, n * t - i), a = angulo(u) + 0.5 * ((i + 0.5) / n) ** 1.4; x += Math.sin(a) * l * f / n; y -= Math.cos(a) * l * f / n; } return [x, y]; }
const comp = (u) => 0.36 + 0.17 * u;
/** pedaços de uma asa aberta para o lado s (1 direita, -1 esquerda), com a raiz em 0,0,0. nv: 0 perto, 1 meio, 2 longe */
export function asaReal(s, nv = 0) {
  const P = [], pena = (u, l, w, z, cor) => {
    const m = [6, 4, 2][nv], aneis = []; for (let j = 0; j <= m; j++) { const t = j / m, [x, y] = naPena(u, l, t), a = angulo(u) + 0.5 * t ** 1.4, k = w * (j === m ? 0.06 : 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (t > 0.7 ? 1 - (t - 0.7) * 1.6 : 1), cx = Math.cos(a) * k, cy = Math.sin(a) * k, zz = z - 0.12 * u - 0.03 * t; aneis.push([[s * (x + cx), y + cy, zz], [s * x, y, zz + 0.02], [s * (x - cx), y - cy, zz], [s * x, y, zz - 0.02]]); }
    const pos = [], tri = (a, b, c) => (s > 0 ? pos.push(...a, ...b, ...c) : pos.push(...a, ...c, ...b)); for (let j = 0; j < m; j++) for (let k = 0; k < 4; k++) { const A = aneis[j][k], B = aneis[j][(k + 1) % 4], C = aneis[j + 1][(k + 1) % 4], D = aneis[j + 1][k]; tri(A, B, C); tri(A, C, D); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); P.push({ g, cor });
  };
  const n = [9, 7, 4][nv], larg = [0.058, 0.074, 0.125][nv]; for (let k = 0; k < n; k++) { const u = k / (n - 1); pena(u, comp(u), larg, -0.02, k % 2 ? 'casco' : 'bandeira'); if (nv < 2) pena(u, comp(u) * 0.56, larg * 0.9, 0.022, k % 2 ? 'nuvemViva' : 'papelAmar'); }
  const linha = new THREE.CatmullRomCurve3([0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => { const [x, y] = arco(u); return new THREE.Vector3(s * x, y + 0.012, 0.02 - 0.12 * u); }));
  P.push({ g: new THREE.TubeGeometry(linha, [16, 10, 5][nv], 0.036, [7, 5, 4][nv]), cor: 'bandeira' }); if (nv < 2) P.push({ g: new THREE.SphereGeometry(0.05, 8, 6).translate(s * 0.86, 0.02, -0.1), cor: 'papelAmar' }); return P;
}
/** as estrelinhas que piscam, cada uma na sua hora, ao longo do braço e nas pontas das penas. lugar: matriz de cada asa ([direita, esquerda]) */
export function brilhosDaAsa(lugares) {
  const c = [], q = [], f = [], v = new THREE.Vector3(); let i = 0;
  lugares.forEach((M, k) => { const s = k ? -1 : 1, pts = []; for (const u of [0.12, 0.34, 0.55, 0.76, 0.98]) { const [x, y] = arco(u); pts.push([x, y + 0.02, 0.07 - 0.12 * u, 1]); } for (const u of [0.1, 0.35, 0.6, 0.85, 1]) { const [x, y] = naPena(u, comp(u), 0.93); pts.push([x, y, 0.03 - 0.12 * u, 0.8]); }
    for (const [x, y, z, t] of pts) for (const lado of [0, 1]) { v.set(s * x, y, lado ? z - 0.12 : z).applyMatrix4(M); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { c.push(v.x, v.y, v.z); q.push(a, b); f.push((i * 0.618) % 1, t); } i++; } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('canto', new THREE.Float32BufferAttribute(q, 2)); g.setAttribute('fase', new THREE.Float32BufferAttribute(f, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tempo: uniformes.tempo },
    vertexShader: 'attribute vec2 canto; attribute vec2 fase; uniform float tempo; varying vec2 vC; void main(){ vC = canto; float k = pow(max(0.0, sin(tempo * 1.9 + fase.x * 6.283)), 5.0); vec4 p = modelViewMatrix * vec4(position, 1.0); float e = length(modelViewMatrix[0].xyz); p.xy += canto * 0.105 * e * fase.y * k; p.z += 0.03 * e; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec2 vC; void main(){ vec2 a = abs(vC); if (sqrt(a.x) + sqrt(a.y) > 1.0) discard; gl_FragColor = vec4(a.x + a.y < 0.5 ? vec3(1.0, 0.945, 0.91) : vec3(1.0, 0.925, 0.153), 1.0); }' }));
  m.frustumCulled = false; m.name = 'brilhos'; return m;
}
