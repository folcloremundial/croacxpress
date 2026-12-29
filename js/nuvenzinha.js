// A chuva da nuvem particular (eventos.js): risquinhos que caem só dentro de uma coluna, da barriga da nuvem até o chão. A placa de vídeo faz
// a queda sozinha, como na chuva do céu (clima.js); respingos no sapo e no chão são as partículas de sempre.
import * as THREE from 'three';
import { uniformes } from './material.js';

const N = 90, RAIO = 0.62;
export function criarNuvenzinha(cena, malha, emitir) {
  const P = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) P[i] = (Math.sin(i * 127.1 + 11.7) * 43758.5453 % 1 + 1) % 1;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const U = { nuvem: { value: new THREE.Vector3() }, chao: { value: 0 }, vento: { value: new THREE.Vector2() }, forca: { value: 0 }, tempo: { value: 0 }, escPx: uniformes.escPx };
  const chuva = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `uniform vec3 nuvem; uniform float chao, forca, tempo, escPx; uniform vec2 vento; varying float vS;
      void main(){ float f = fract(tempo * (1.7 + 0.7 * position.x) + position.z), a = position.x * 57.0 + position.y * 6.283, r = ${RAIO.toFixed(2)} * sqrt(position.y);
        vec3 q = vec3(nuvem.x + cos(a) * r * 1.15, mix(nuvem.y - 0.2, chao + 0.04, f), nuvem.z + sin(a) * r); q.xz -= vento * f * 0.45; vS = position.z;
        gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); gl_PointSize = fract(position.x * 7.0 + position.y * 3.0) > forca ? 0.0 : floor(5.0 * escPx + 0.5); }`,
    fragmentShader: `varying float vS; void main(){ if (abs(gl_PointCoord.x - 0.5) > 0.1) discard; gl_FragColor = vec4(vS > 0.6 ? vec3(1.0, 0.945, 0.91) : vec3(0.161, 0.678, 1.0), 1.0); }` }));
  chuva.name = 'nuvenzinha'; chuva.frustumCulled = false; chuva.renderOrder = 4; chuva.visible = false; cena.add(chuva);
  const v = new THREE.Vector3(); let pinga = 0, ax = null, az = 0;
  return {
    chuva,
    /** e: { x, y, z } da nuvem; forca de 0 a 1 */
    passo(dt, e, s, chao, forca) {
      malha.visible = true; malha.position.set(e.x, e.y, e.z); if (ax === null) { ax = e.x; az = e.z; }
      const k = dt > 0 ? 1 - Math.exp(-dt * 6) : 0; U.vento.value.x += ((dt > 0 ? (e.x - ax) / dt : 0) - U.vento.value.x) * k; U.vento.value.y += ((dt > 0 ? (e.z - az) / dt : 0) - U.vento.value.y) * k; ax = e.x; az = e.z;
      U.nuvem.value.set(e.x, e.y, e.z); U.chao.value = chao; U.forca.value = forca; U.tempo.value = (U.tempo.value + dt) % 1000; chuva.visible = forca > 0.01;
      s.chovendo = forca > 0.3 ? 0.35 : 0;   // a bolha de sabão fecha em volta da bolsa: as cartas não molham (sapo.js)
      pinga += dt * 34 * forca; while (pinga >= 1) {
        pinga--; const a = Math.random() * 6.283;
        if (Math.random() < 0.45 && Math.hypot(e.x - s.x, e.z - s.z) < RAIO) { s.topo(v); emitir({ x: v.x + Math.cos(a) * 0.12, y: v.y, z: v.z + Math.sin(a) * 0.12, vx: Math.cos(a) * 0.9, vy: 1 + Math.random() * 0.5, vz: Math.sin(a) * 0.9, grav: 7, vida: 0.4, cores: [7, 12, 12], tam: 1 }); }   // quica na cabeça ou no chapéu
        else { const r = RAIO * Math.sqrt(Math.random()); emitir({ x: e.x + Math.cos(a) * r, y: chao + 0.05, z: e.z + Math.sin(a) * r, vx: Math.cos(a) * 0.35, vy: 0.9, vz: Math.sin(a) * 0.35, grav: 7, vida: 0.26, cores: [12, 12, 7], tam: 1 }); }
      }
    },
    some() { malha.visible = chuva.visible = false; U.forca.value = 0; U.vento.value.set(0, 0); ax = null; pinga = 0; },
    /** ele se sacode inteiro e a água voa para os lados */
    sacode(s) { s.sqv += 2.4; s.ladoV += 3; s.topo(v); for (let q = 0; q < 26; q++) { const a = q * 2.4, f = 1.3 + (q % 4) * 0.35; emitir({ x: s.x + Math.cos(a) * 0.2, y: s.y + 0.25 + (q % 5) * 0.09, z: s.z + Math.sin(a) * 0.2, vx: Math.cos(a) * f, vy: 1.1 + (q % 3) * 0.4, vz: Math.sin(a) * f, grav: 6, vida: 0.7, cores: [7, 12, 12], tam: 1 + (q % 2) }); } },
  };
}
