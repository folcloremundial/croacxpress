// O céu que a neblina escondia: manhã clara com sol baixo, nuvens gordas, serra, a linha das árvores e, a oeste, a cachoeira
// de onde vem o eco. E as garças-brancas: um bando que passa longe e três pescando na lama. Só aparece depois do Grande Ensaio.
import * as THREE from 'three';
import { alturaPantano as alt, PANTANO } from './terreno.js';
import { coresFixas, luzDoCeu, uniformes, materialMundo, rgb3, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

const PX = PANTANO.x, PZ = PANTANO.z;
const FRAG = `
#include <hash_seguro>
#include <ceu_luz>
  uniform float tempo, abre; uniform vec3 pico[16]; varying vec3 vD;
  // nuvem gorda: bolas encostadas numa base reta. q = (rumo, altura) a partir do meio dela
  float nuvem(vec2 q, float e){ q /= e; if (q.y < -0.02) return 0.0; float m = 0.0;
    m = max(m, 1.0 - length((q - vec2(0.0, 0.05)) * vec2(1.0, 1.25)) / 0.34); m = max(m, 1.0 - length((q - vec2(0.3, 0.02)) * vec2(1.0, 1.3)) / 0.24); m = max(m, 1.0 - length((q - vec2(-0.32, 0.0)) * vec2(1.0, 1.3)) / 0.26); m = max(m, 1.0 - length((q - vec2(0.55, 0.0)) * vec2(1.0, 1.5)) / 0.16); return m; }
  void main(){
    vec2 p = floor(gl_FragCoord.xy); if (bac(p + vec2(1.0, 2.0)) >= abre) { gl_FragColor = vec4(corNevoa(1.0, p), 1.0); return; }
    vec3 d = normalize(vD); float y = d.y, az = atan(d.x, -d.z), b = bac(p);                // az: 0 = norte, positivo = leste
    // faixas do céu: amarelo no horizonte, creme, e azul lá em cima
    float f = clamp(y * 9.0, 0.0, 3.99) + (b - 0.5) * 0.9; vec3 c = f < 0.7 ? pico[10] : f < 1.5 ? pico[15] : f < 2.3 ? pico[7] : pico[12];
    // sol
    { vec3 s = normalize(vec3(0.6, 0.27, -0.82)); float r = distance(d, s); if (r < 0.085) c = r < 0.068 ? pico[7] : pico[10]; else if (r < 0.34 && b < (1.0 - (r - 0.085) / 0.255) * 0.6) c = r < 0.17 ? pico[10] : pico[15]; }
    // nuvens que andam devagar
    for (int i = 0; i < 7; i++) { float k = float(i), a = -2.9 + k * 0.92 + 0.3 * sin(k * 5.1) + tempo * 0.0025; a = mod(a + 3.14159, 6.28318) - 3.14159; vec2 q = vec2(mod(az - a + 3.14159, 6.28318) - 3.14159, y - 0.36 - 0.13 * sin(k * 2.3)); float e = 0.42 + 0.16 * sin(k * 3.7), n = nuvem(q, e);
      if (n > 0.0) { float n2 = nuvem(q + vec2(0.05, 0.06), e); c = q.y < e * 0.05 + b * 0.03 ? pico[13] : (n2 > n + 0.05 + b * 0.05 ? pico[6] : pico[7]); } }
    // serra em dois planos
    float h1 = 0.17 + 0.05 * sin(az * 2.0 + 1.0) + 0.025 * sin(az * 5.0 + 0.4) + 0.008 * sin(az * 17.0); if (y < h1) c = y > h1 - 0.012 ? pico[6] : (b < 0.25 + (h1 - y) * 2.0 ? pico[12] : pico[13]);
    // paredão da cachoeira (oeste)
    float w = az + 1.5708, hc = 0.29 + 0.012 * sin(az * 31.0) + 0.018 * floor(1.5 + 1.5 * sin(az * 9.0)) - 0.09 * smoothstep(0.2, 0.42, abs(w));
    if (abs(w) < 0.46 && y < hc) { float ca = hs2(floor(vec2(az * 34.0, y * 46.0))); c = y > hc - 0.022 - 0.012 * sin(az * 57.0) ? (b < 0.4 ? pico[11] : pico[3]) : (ca > 0.72 ? pico[13] : ca > 0.25 ? pico[5] : pico[1]);
      float l = 0.055 + 0.03 * (hc - y); if (abs(w) < l && y < hc - 0.01) { float s = hs2(vec2(floor(w * 210.0), floor(y * 26.0 + tempo * 5.0 + hs2(vec2(floor(w * 210.0), 3.0)) * 9.0))); c = abs(w) > l - 0.008 ? pico[13] : s > 0.62 ? pico[12] : s > 0.5 ? pico[6] : pico[7]; }
      if (y < 0.15 && b < (0.15 - y) * 9.0 * (1.0 - smoothstep(0.08, 0.24, abs(w)))) c = b < 0.2 ? pico[6] : pico[7]; }   // nuvem de respingo no pé
    // linha das árvores
    float h2 = 0.085 + 0.022 * abs(sin(az * 11.0 + 0.7)) + 0.014 * abs(sin(az * 27.0)) + 0.006 * abs(sin(az * 61.0)); if (y < h2) c = y > h2 - 0.014 && b < 0.55 ? pico[11] : b < (h2 - y) * 9.0 ? pico[1] : pico[3];
    gl_FragColor = vec4(c, 1.0);
  }`;

/** garça-branca: pernas finas e pretas, corpo em gota, pescoço em S e bico amarelo. baixa = pescando */
function garca(L, x, y, z, ry, baixa) {
  const M = mat4(x, y, z, ry), p = (g, m, c) => L.push(peca(g, M.clone().multiply(m), c, c, () => 4)), liga = (a, b, r0, r1, c) => { const A = new THREE.Vector3(...a), V = new THREE.Vector3(...b).sub(A), l = V.length(), m = new THREE.Matrix4().compose(A.addScaledVector(V, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.normalize()), new THREE.Vector3(1, 1, 1)); p(new THREE.CylinderGeometry(r1, r0, l, 5), m, c); };
  for (const s of [-1, 1]) { liga([s * 0.05, -0.5, 0.02], [s * 0.06, 0.34, 0.06 + s * 0.03], 0.014, 0.014, R.escuro); liga([s * 0.06, 0.34, 0.06 + s * 0.03], [s * 0.05, 0.74, -0.02], 0.016, 0.022, R.escuro); }
  p(new THREE.SphereGeometry(0.17, 8, 6), mat4(0, 0.86, -0.04, 0, 0.8, 0.85, 1.6, 0.18), R.nuvemViva); p(new THREE.ConeGeometry(0.1, 0.34, 5), mat4(0, 0.8, -0.38, 0, 1, 1, 0.5, -1.35), R.nuvem ?? R.nuvemViva);
  const S = baixa ? [[0, 0.93, 0.2], [0, 1.08, 0.36], [0, 0.98, 0.56], [0, 0.74, 0.66], [0, 0.6, 0.72]] : [[0, 0.93, 0.18], [0, 1.08, 0.3], [0, 1.24, 0.22], [0, 1.44, 0.2], [0, 1.56, 0.28]];
  for (let k = 0; k < 4; k++) liga(S[k], S[k + 1], 0.055 - k * 0.008, 0.047 - k * 0.008, R.nuvemViva); const c = S[4], d = baixa ? 1.0 : 0.12; p(new THREE.SphereGeometry(0.05, 6, 5), mat4(...c, 0, 0.9, 0.9, 1.4, d), R.nuvemViva);
  p(new THREE.ConeGeometry(0.02, 0.24, 4), mat4(0, c[1] - Math.sin(d) * 0.17, c[2] + Math.cos(d) * 0.17, 0, 1, 1, 1, Math.PI / 2 + d), R.flAmarela);
}
export function criarCeuPantano(cena) {
  const abre = { value: 0 }, ceu = new THREE.Mesh(new THREE.SphereGeometry(60, 20, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...luzDoCeu, tempo: uniformes.tempo, pico: uniformes.pico, abre },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }', fragmentShader: FRAG }));
  ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);
  // as que pescam: dentro da lama, longe dos caminhos
  const L = []; for (const [u, v, r, b] of [[-7.6, 18.6, 1.1, 1], [8.6, 17.2, -2.2, 0], [18.8, 9.2, 2.6, 0], [-15.2, 4.6, 0.6, 1]]) garca(L, PX + u, Math.max(-0.05, alt(PX + u, PZ + v)), PZ + v, r, b);
  const paradas = new THREE.Mesh(juntar(L), materialMundo()); cena.add(paradas);
  // o bando: cada garça são dois triângulos de asa, corpo e pernas esticadas para trás; a asa bate no vértice
  const P = [], A = [], F = [], tri = (a, b, c, i, fase) => { P.push(...a, ...b, ...c); A.push(Math.abs(a[0]) > 0.3 ? 1 : 0, Math.abs(b[0]) > 0.3 ? 1 : 0, Math.abs(c[0]) > 0.3 ? 1 : 0); F.push(fase, fase, fase); };
  const onde = []; for (let i = 0; i < 7; i++) { const l = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) : 0; onde.push([l * 1.9, 0.3 * Math.sin(i * 2.1), -Math.abs(l) * 1.7]); }
  const gB = new THREE.BufferGeometry(), O = []; onde.forEach((o, i) => { const n = P.length / 3; tri([0, 0, 0.35], [1.25, 0, 0], [0, 0, -0.3], i, i * 0.7); tri([0, 0, 0.35], [0, 0, -0.3], [-1.25, 0, 0], i, i * 0.7); tri([0, 0.09, 0.75], [0.1, 0, 0], [-0.1, 0, 0], i, i * 0.7); tri([0.08, 0, 0], [0, 0.02, -0.95], [-0.08, 0, 0], i, i * 0.7); for (let k = n; k < P.length / 3; k++) O.push(...o); });
  gB.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gB.setAttribute('ponta', new THREE.Float32BufferAttribute(A, 1)); gB.setAttribute('fase', new THREE.Float32BufferAttribute(F, 1)); gB.setAttribute('onde', new THREE.Float32BufferAttribute(O, 3));
  const bando = new THREE.Mesh(gB, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tempo: uniformes.tempo, pal: { value: coresFixas([7, 6]) } },
    vertexShader: 'attribute float ponta, fase; attribute vec3 onde; uniform float tempo; varying float s; void main(){ float a = sin(tempo * 4.2 + fase); vec3 q = position; q.y += ponta * (0.25 + 0.6 * a); q.x *= 1.0 - 0.12 * ponta * abs(a); s = ponta * a; gl_Position = projectionMatrix * modelViewMatrix * vec4(q + onde + vec3(0.0, 0.12 * sin(tempo * 0.9 + fase), 0.0), 1.0); }',
    fragmentShader: 'uniform vec3 pal[2]; varying float s; void main(){ gl_FragColor = vec4(s < -0.25 ? pal[1] : pal[0], 1.0); }' })); bando.frustumCulled = false; cena.add(bando);
  let t = 0; paradas.visible = bando.visible = false;
  return { ceu, passo(dt, f) { abre.value = f; paradas.visible = bando.visible = f > 0.5; if (!bando.visible) return; t += dt; const a = -1.9 + t * 0.045; bando.position.set(PX + Math.sin(a) * 34, 12 + 1.5 * Math.sin(t * 0.2), PZ - Math.cos(a) * 34); bando.rotation.set(0, Math.PI / 2 - a, 0); } };
}
