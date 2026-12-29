// O pote de vaga-lumes: um modelo só para o jogo inteiro (potes do Bosque do Vale, lanternas das trilhas, treino, Bosque dos Vaga-lumes e
// Galeria da Serra). Vidro meio translúcido (pontilhado, como toda transparência do jogo), rolha, laço, vaga-lumes em triângulos pequenos
// que voam lá dentro e, aceso, um contorno de neon com a luz se espalhando em volta. Apagado, eles dormem no fundo.
// Todos os potes de uma cena são UM desenho instanciado; quem voa é a placa de vídeo (nada por quadro no processador).
import * as THREE from 'three';
import { uniformes, luzDoCeu } from './material.js';
import { solta, mat4 } from './geo.js';
import { aoDesenhar } from './juntos.js';

const BICHOS = 9, FORA = 2;   // vaga-lumes por pote e quantos deles passeiam do lado de fora
const PERFIL = [[0.62, -1.02], [0.94, -0.94], [1.02, -0.6], [1.0, 0.42], [0.84, 0.72], [0.66, 0.84]];   // raio e altura do vidro (1 = raio do pote)
// a silhueta que a aura contorna: o vidro, o aro, a rolha e a tampinha (meia largura e altura)
const CONTORNO = [[0, -1.05], [0.66, -1.05], [0.94, -0.94], [1.02, -0.6], [1.0, 0.42], [0.76, 0.92], [0.64, 1.22], [0, 1.26]];
/** quanto um vaga-lume neste ponto responde ao último coaxo (0 a 1): a onda chega, ele dá quatro piscadas fortes e sossega. A mesma conta de `resposta`, no desenho */
export function respostaAoCanto(x, y, z, t, b = 0) { const c = uniformes.canto.value, h = t - c.w - Math.hypot(x - c.x, y - c.y, z - c.z) / 11 - b * 0.02; return h < 0 || h > 1.6 ? 0 : (1 - h / 2.4) * Math.sin(h * 7.854) ** 2; }
const RESPOSTA = `uniform vec4 canto;
  float resposta(vec3 p, float b){ float h = tempo - canto.w - distance(p, canto.xyz) / 11.0 - b * 0.02, s = sin(h * 7.854); return h < 0.0 || h > 1.6 ? 0.0 : (1.0 - h / 2.4) * s * s; }`;
let geoPote = null;
function geometria() {
  if (geoPote) return geoPote;
  const pos = [], nor = [], inf = [];   // info: tipo (0 cheio, 1 vidro, 2 vaga-lume, 3 clarão), cor na luz, cor na sombra
  const cheio = (g, m, l, s) => { const a = solta(g, m).attributes.position.array; for (let i = 0; i < a.length; i += 3) { pos.push(a[i], a[i + 1], a[i + 2]); nor.push(0, 1, 0); inf.push(0, l, s); } };
  { const N = 10, P = (k, i) => { const a = i / N * Math.PI * 2; return [Math.sin(a) * PERFIL[k][0], PERFIL[k][1], Math.cos(a) * PERFIL[k][0]]; }, Q = (k, i) => { const a = i / N * Math.PI * 2, [r0, y0] = PERFIL[Math.max(0, k - 1)], [r1, y1] = PERFIL[Math.min(PERFIL.length - 1, k + 1)], l = Math.hypot(r1 - r0, y1 - y0); return [Math.sin(a) * (y1 - y0) / l, -(r1 - r0) / l, Math.cos(a) * (y1 - y0) / l]; };
    for (let k = 0; k + 1 < PERFIL.length; k++) for (let i = 0; i < N; i++) for (const [a, b] of [[k, i], [k, i + 1], [k + 1, i + 1], [k, i], [k + 1, i + 1], [k + 1, i]]) { pos.push(...P(a, b)); nor.push(...Q(a, b)); inf.push(1, 0, 0); } }
  cheio(new THREE.CylinderGeometry(0.6, 0.66, 0.1, 8), mat4(0, -1.02, 0), 6, 13);                     // fundo grosso
  cheio(new THREE.CylinderGeometry(0.76, 0.76, 0.12, 10), mat4(0, 0.86, 0), 10, 9);                   // aro de latão
  cheio(new THREE.CylinderGeometry(0.66, 0.6, 0.3, 8), mat4(0, 1.05, 0), 15, 4);                      // rolha
  cheio(new THREE.CylinderGeometry(0.42, 0.5, 0.07, 8), mat4(0, 1.22, 0), 4, 2);
  for (const s of [-1, 1]) cheio(new THREE.ConeGeometry(0.17, 0.34, 3), mat4(s * 0.2, 0.72, 0.8, 0, 1, 1, 0.45, 0, s * 1.57), 8, 2);   // laço de fita
  cheio(new THREE.BoxGeometry(0.14, 0.14, 0.12), mat4(0, 0.72, 0.84), 8, 2);
  // vaga-lume: corpo e duas asinhas, um triângulo cada (a posição é o canto, no plano da tela)
  for (let b = 0; b < BICHOS; b++) for (const [parte, T] of [[0, [[-0.6, -0.55], [0.6, -0.55], [0, 0.75]]], [1, [[-0.1, 0.1], [-1.25, 0.25], [-0.75, 1.05]]], [1, [[0.1, 0.1], [0.75, 1.05], [1.25, 0.25]]]]) for (const [x, y] of T) { pos.push(x, y, 0); nor.push(0, 0, 1); inf.push(2, b, parte); }
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, 0); nor.push(0, 0, 1); inf.push(3, 0, 0); }
  geoPote = { position: new Float32Array(pos), normal: new Float32Array(nor), info: new Float32Array(inf) }; return geoPote;
}
const VERT = `attribute vec3 info; attribute vec3 estado; uniform float tempo;
  ${RESPOSTA}
  varying vec3 vW; varying vec3 vN; varying vec2 vQ; flat varying vec3 vI; varying float vA; flat varying float vC; flat varying vec3 vMeio; flat varying vec3 vEixo; flat varying float vRaio;
  void main(){
    vI = info; vC = estado.x > 0.35 ? resposta((modelMatrix * instanceMatrix[3]).xyz, info.x > 1.5 && info.x < 2.5 ? info.y : 0.0) : 0.0; vMeio = (modelMatrix * instanceMatrix[3]).xyz; vEixo = mat3(modelMatrix) * instanceMatrix[1].xyz; vRaio = length(vEixo); vEixo /= max(vRaio, 1e-4); vA = estado.x; vQ = position.xy; float s = estado.y, r = length(instanceMatrix[0].xyz), t = tempo + s * 37.0;
    vec4 w;
    if (info.x < 1.5) w = instanceMatrix * vec4(position, 1.0);
    else {
      vec3 dir = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cima = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      if (info.x < 2.5) {
        // cada um voa num laço seu; apagado, pousa no fundo e só se ajeita. Os últimos dão a volta por fora
        float b = info.y, h = fract(b * 0.618 + s), v = 0.7 + h * 0.8, fora = step(${(BICHOS - FORA - 0.5).toFixed(1)}, b);
        vec3 voo = vec3(sin(t * v + b * 2.1), sin(t * v * 1.37 + b * 1.3) * 0.62 - 0.08, cos(t * v * 0.83 + b * 2.7)) * mix(vec3(0.6, 1.0, 0.6), vec3(1.55, 1.1, 1.55), fora);
        if (fora > 0.5) { float l = length(voo.xz); voo.xz *= max(1.0, 1.4 / max(l, 0.05)); }
        vec3 sono = vec3(sin(b * 2.4 + s * 6.0) * 0.52, -0.84, cos(b * 2.4 + s * 6.0) * 0.52);
        vec3 c = mix(sono, voo, smoothstep(0.0, 1.0, estado.x)); float bate = info.z > 0.5 ? mix(0.8, 0.45 + 0.75 * abs(sin(t * 17.0 + b)), estado.x) : 1.0;
        float tam = (r < 0.5 ? r * 0.2 : 0.13) * (1.0 - fora * (1.0 - estado.x)) * (0.9 + 0.35 * h) * (1.0 + 0.9 * vC);
        w = instanceMatrix * vec4(c, 1.0); w.xyz += (dir * position.x * bate + cima * position.y) * tam;
      } else w = instanceMatrix[3] + vec4((dir * position.x * 3.2 + cima * position.y * 3.4) * r * step(0.01, estado.x), 0.0);
    }
    vec4 m = modelMatrix * w; vW = m.xyz; vN = mat3(modelMatrix) * mat3(instanceMatrix) * normal / max(r, 1e-4);
    gl_Position = projectionMatrix * viewMatrix * m;
  }`;
const FRAG = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 pico[16]; uniform vec3 luz; uniform vec2 lim; uniform float tempo;
  varying vec3 vW; varying vec3 vN; varying vec2 vQ; flat varying vec3 vI; varying float vA; flat varying float vC; flat varying vec3 vMeio; flat varying vec3 vEixo; flat varying float vRaio;
  /** distância de um ponto até o pote (negativa por dentro). p: em raios do pote, a partir do meio dele */
  float distPote(vec3 p){
    const vec2 K[${CONTORNO.length}] = vec2[${CONTORNO.length}](${CONTORNO.map(([x, y]) => `vec2(${x.toFixed(2)}, ${y.toFixed(2)})`).join(', ')});
    float y = dot(p, vEixo); vec2 q = vec2(length(p - vEixo * y), y);
    float d = 1e9, s = 1.0;
    for (int i = 0, j = ${CONTORNO.length - 1}; i < ${CONTORNO.length}; j = i, i++) { vec2 e = K[j] - K[i], w = q - K[i], b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0); d = min(d, dot(b, b)); bvec3 c = bvec3(q.y >= K[i].y, q.y < K[j].y, e.x * w.y > e.y * w.x); if (all(c) || !any(c)) s = -s; }
    return s * sqrt(d);
  }
  /** quanto o olhar, por este pixel, passa longe do pote: a menor distância no caminho (o pote é convexo: a seção áurea acha). Vale de qualquer ângulo */
  float contorno(){
    vec3 o = (cameraPosition - vMeio) / vRaio, v = normalize(vW - cameraPosition); float m = -dot(o, v), a = m - 1.6, b = m + 1.6, x = b - 1.978, y = a + 1.978, fx = distPote(o + v * x), fy = distPote(o + v * y); int n = m > 26.0 ? 2 : 6;
    for (int i = 0; i < n; i++) if (fx < fy) { b = y; y = x; fy = fx; x = b - 0.618 * (b - a); fx = distPote(o + v * x); } else { a = x; x = y; fx = fy; y = a + 0.618 * (b - a); fy = distPote(o + v * y); }
    return min(fx, fy);
  }
  void main(){
    vec2 p = floor(gl_FragCoord.xy); float b = bac(p), dc = length(cameraPosition - vW); int c; bool brilha = false, naLuz = true;
    if (vI.x < 0.5) {
      vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n;
      float v = dot(n, luz); naLuz = v > lim.x || (v > lim.y && b < 0.5); c = int((naLuz ? vI.y : vI.z) + 0.5);
    } else if (vI.x < 1.5) {
      if (!gl_FrontFacing) discard;
      vec3 n = normalize(vN), o = normalize(cameraPosition - vW), nv = mat3(viewMatrix) * n; float quina = 1.0 - max(0.0, dot(n, o)), aceso = step(0.35, vA);
      brilha = aceso > 0.5;
      if (nv.x < -0.38 && nv.x > -0.62 && nv.y > -0.25 && nv.y < 0.5) c = 7;                                  // reflexo comprido do vidro
      else if (nv.x > 0.55 && nv.x < 0.68 && abs(nv.y) < 0.12 && b < 0.6) c = 7;
      else if (quina > 0.72) c = aceso > 0.5 ? (quina > 0.86 ? 11 : 10) : (quina > 0.86 ? 6 : 12);             // a borda fica cheia: aceso, é o tubo de neon
      else if (b < (aceso > 0.5 ? 0.16 + 0.05 * sin(tempo * 2.3) : 0.2) + 0.22 * smoothstep(0.35, 0.72, quina)) c = aceso > 0.5 ? 10 : 12;
      else discard;
    } else if (vI.x < 2.5) {
      float pisca = sin(tempo * (2.0 + fract(vI.y * 0.37) * 2.0) + vI.y * 1.9); brilha = vA > 0.35;
      c = vI.z > 0.5 ? (brilha ? 7 : 6) : (brilha ? (vC > 0.45 || pisca > 0.35 ? 7 : pisca > -0.55 ? 10 : 9) : (pisca > 0.93 ? 9 : 4));
    } else {
      // luz neon: um fio cheio colado no contorno do pote e a claridade que se desfaz em pontilhado
      float d = contorno(), pulso = 0.92 + 0.08 * sin(tempo * 2.3);
      if (d < 0.0) discard; brilha = true;
      float f = 1.0 - d / ((1.6 + 0.45 * vC) * pulso * vA + 0.01); if (f <= 0.0) discard;
      if (d < 0.08) c = vC > 0.45 ? 10 : 11; else if (b < f * f * (0.62 + 0.3 * vC)) c = d < 0.7 + 0.4 * vC ? 10 : 11; else discard;
    }
    vec3 cor = pico[c]; if (!brilha) cor = graduar(cor, naLuz, p);
    gl_FragColor = vec4(vI.x > 2.5 && dc > nevoaD.y ? cor : enevoar(cor, dc, p), 1.0);
  }`;
/** os potes de uma cena. por({ x, y, z, r, ry, aceso }) põe um (x, y, z = meio do vidro; r = raio) e devolve { aceso } (é só trocar).
 *  fonte: em vez disso, uma função que diz se está aceso */
export function criarPotes(cena, max = 64) {
  const base = geometria(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(base.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(base.normal, 3)); g.setAttribute('info', new THREE.BufferAttribute(base.info, 3));
  const estado = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); g.setAttribute('estado', estado);
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, pico: uniformes.pico, luz: uniformes.luz, lim: uniformes.lim, tempo: uniformes.tempo, canto: uniformes.canto }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }), max);
  m.count = 0; m.frustumCulled = false; m.userData.semSombra = true; m.name = 'potes'; cena.add(m);
  const lista = [], D = new THREE.Object3D();
  const guarda = (k, h) => { const M = m.instanceMatrix.array, E = estado.array; if (E[k * 3] === h.k && E[k * 3 + 1] === Math.fround(h.acaso) && M[k * 16 + 12] === Math.fround(h.c.x)) return; M.set(h.m, k * 16); E[k * 3] = h.k; E[k * 3 + 1] = h.acaso; m.instanceMatrix.needsUpdate = estado.needsUpdate = true; };
  const por = ({ x, y, z, r = 0.2, ry = 0, aceso = false, fonte = null }) => {
    const i = lista.length; if (i >= max) throw new Error('potes demais nesta cena'); D.position.set(x, y, z); D.rotation.set(0, ry, 0); D.scale.setScalar(r); D.updateMatrix(); m.count = i + 1;
    const h = { aceso, fonte, k: aceso ? 1 : 0, m: D.matrix.toArray(), c: new THREE.Vector3(x, y, z), r, acaso: (i * 0.618 + 0.13) % 1 }; lista.push(h); guarda(i, h); return h;
  };
  /** acende e apaga devagar (os vaga-lumes acordam e sobem) */
  const atualizar = (dt) => { for (let i = 0; i < lista.length; i++) { const h = lista[i], a = (h.fonte ? h.fonte() : h.aceso) ? 1 : 0; if (h.k === a) continue; h.k = a > h.k ? Math.min(1, h.k + dt * 1.6) : 0; if (!cena.isScene) guarda(i, h); } };
  // só os que a câmera vê vão para a placa; apagado e longe, um pote teria menos de 3 pixels
  const frusto = new THREE.Frustum(), M4 = new THREE.Matrix4(), esf = new THREE.Sphere(); if (cena.isScene) aoDesenhar(cena, (cam) => {
    if (cam.isOrthographicCamera) return; frusto.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let k = 0;
    for (const h of lista) { esf.center.copy(h.c); esf.radius = h.r * 3.4; if (h.c.distanceTo(cam.position) < (h.k ? 100 : 20 + 150 * h.r) && frusto.intersectsSphere(esf)) guarda(k++, h); } m.count = k; m.visible = k > 0; });
  return { por, atualizar, malha: m };
}
