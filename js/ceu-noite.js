// O céu do Lago Real e do Correio Noturno: faixas pontilhadas do horizonte ao alto, serras ao longe com casinhas acesas, lua grande com crateras, estrelas e estrelas cadentes.
// Um desenho só (a função GLSL ceuDe), usado pela abóbada e pelo espelho d'água do lago. noite: 0 = crepúsculo, 1 = noite estrelada.
import * as THREE from 'three';
import { uniformes } from './material.js';

export const GLSL_CEU = `
uniform vec3 pal[16]; uniform float noite; uniform vec3 lua; uniform float morros;
float hc(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
const int BC[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
float bc(vec2 p){ ivec2 q = ivec2(p) & 3; return (float(BC[q.x + q.y * 4]) + 0.5) / 16.0; }
const float AL[6] = float[6](0.0, 0.09, 0.2, 0.36, 0.56, 0.8);
const int TARDE[6] = int[6](9, 14, 14, 2, 2, 1); const int NOITE[6] = int[6](13, 2, 1, 1, 1, 0);
vec3 ceuDe(vec3 d, vec2 p, float t, float detalhe){
  float b = bc(p), y = max(d.y, 0.0), az = atan(d.z, d.x); y += 0.01 * sin(az * 7.0);
  int i = 0; for (int k = 1; k < 6; k++) if (y > AL[k]) i = k; float f = i == 5 ? 0.0 : (y - AL[i]) / (AL[i + 1] - AL[i]); int j = b < f ? i + 1 : i;
  vec3 c = pal[bc(p + vec2(1.0, 2.0)) < noite ? NOITE[j] : TARDE[j]];
  // via láctea: uma faixa inclinada, só pontilhado
  { float v = abs(dot(d, normalize(vec3(0.55, 0.5, -0.67)))); if (d.y > 0.12 && v < 0.16 && b < (0.16 - v) * (1.1 + noite * 1.4)) c = pal[noite > 0.5 ? 13 : 14]; }
  if (d.y > 0.1) { vec3 q = floor(d * 90.0); float s = hc(q); if (s > 1.0 - (0.01 + 0.014 * noite) * smoothstep(0.1, 0.4, d.y)) { float br = hc(q + 9.0); if (sin(t * (0.6 + br) + br * 40.0) > -0.7) c = pal[br > 0.8 ? 10 : br > 0.3 ? 7 : 12]; } }
  // estrela cadente: uma a cada 9 s, num lugar novo
  { float n = floor(t / 9.0), u = fract(t / 9.0) * 9.0; if (u < 0.8 && detalhe > 0.5) { float a = hc(vec3(n, 3.0, 7.0)) * 6.283, h = 0.45 + 0.3 * hc(vec3(n, 1.0, 2.0)); vec3 o = normalize(vec3(cos(a), h, sin(a))), w = normalize(vec3(-sin(a), -0.45, cos(a))); vec3 r = d - o - w * u * 0.55; float l = dot(r, w); if (l < 0.0 && l > -0.17 && length(r - w * l) < 0.004 * (1.0 + l * 5.0)) c = pal[l > -0.06 ? 7 : 10]; } }
  { float r = distance(d, lua); const float R = 0.1; if (r < 0.34) { vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), lua)), g = cross(lua, e); vec2 q = vec2(dot(d, e), dot(d, g)) / R;
      if (r < R) { bool cr = length(q - vec2(-0.3, 0.25)) < 0.26 || length(q - vec2(0.35, -0.1)) < 0.18 || length(q - vec2(-0.05, -0.5)) < 0.15; c = cr ? pal[15] : length(q - vec2(0.2, 0.2)) > 0.86 && b < 0.5 ? pal[15] : pal[7]; }
      else if (b < 0.5 * pow(1.0 - (r - R) / 0.24, 2.0)) c = pal[noite > 0.5 ? 13 : 15]; } }
  if (morros > 0.5) { float h1 = 0.052 + 0.022 * sin(az * 3.0 + 1.0) + 0.012 * sin(az * 8.0) + 0.006 * sin(az * 21.0), h2 = 0.024 + 0.012 * sin(az * 5.0 + 2.0) + 0.006 * sin(az * 17.0);
    if (d.y < h2) { c = pal[1]; vec2 q = floor(vec2(az * 60.0, d.y * 170.0)); if (detalhe > 0.5 && hc(vec3(q, 5.0)) > 0.965 && d.y > 0.004) c = pal[sin(t * 0.7 + q.x) > -0.8 ? 10 : 9]; } else if (d.y < h1) c = pal[d.y > h1 - 0.006 && b < 0.4 ? 13 : 2]; }
  return c;
}`;
export const uCeu = { pal: uniformes.pico, noite: { value: 0 }, lua: { value: new THREE.Vector3(0.42, 0.4, -0.81).normalize() }, tempo: uniformes.tempo };
export function criarCeuNoite({ noite = null, morros = 1 } = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(150, 16, 10), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...uCeu, ...(noite === null ? {} : { noite: { value: noite } }), morros: { value: morros } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',
    fragmentShader: `varying vec3 vD; uniform float tempo; ${GLSL_CEU} void main(){ gl_FragColor = vec4(ceuDe(normalize(vD), floor(gl_FragCoord.xy), tempo, 1.0), 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = -1; m.name = 'ceuNoite'; return m;
}
