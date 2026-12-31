// As aparições das skins míticas: o que faz cada uma ser um acontecimento. Dragão: asas de membrana que se abrem em brasa. Luar:
// pedras do espaço que chegam, giram em volta e vão embora. Cerejeira: flores que brotam no ar e uma flor enorme no chão do salto. E as três
// deixam um rastro por onde passam no pulo (fogo, nebulosa, névoa de pétalas), que fica no mundo e se desfaz. Só desenho: a física não lê nada daqui.
// Peso: duas malhas por mítica (a aparição e o rastro), só enquanto têm o que mostrar. O movimento do rastro é conta do shader.
import * as THREE from 'three';
import { rgb3, uniformes } from './material.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), suave = (u) => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
let sorte = 77; const acaso = () => { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; };   // sorteio próprio: não mexe no do jogo
const COMUM = `
  const int BY[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  float bay(){ ivec2 q = ivec2(gl_FragCoord.xy) & 3; return (float(BY[q.x + q.y * 4]) + 0.5) / 16.0; }
  float hh(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + 1.0), f.x), f.y); }`;

/** o que muda de uma para a outra. rampa: do frio (borda) ao quente (miolo) · ciclo: [segundos, parte dele em que a aparição fica, parado]
 *  fica: sem ciclo; a aparição é do salto alto e dura estes segundos depois do pouso · aura: acesa sempre
 *  asas: abriram no ar, ficam abertas até o chão, planando ou caindo (rolando, só se encolhem). No pouso dobram nas costas e somem em DOBRA segundos: parado ou
 *  andando nunca há asa aberta tapando a visão. Na água, na pedra ou sem espaço, recolhem mais depressa */
const DOBRA = 0.3;
const FICHA = {
  dragao: { tipo: 'asas', aura: [2, 8, 9, 10, 7, 7], rampa: [5, 2, 8, 9, 10, 7], brilho: [10, 9, 7], miudo: 'faisca', sobe: 0.55, nuvem: 0.42, vida: 0.95 },
  luar: { tipo: 'pedras', fica: 0.9, aura: [1, 2, 13, 12, 6, 7], rampa: [1, 2, 13, 14, 12, 7], brilho: [7, 12, 10], miudo: 'estrela', sobe: 0.06, nuvem: 0.62, vida: 1.9 },
  cerejeira: { tipo: 'flores', aura: [2, 4, 8, 14, 7, 10], ciclo: [10, 0.55], rampa: [2, 14, 14, 15, 7, 7], brilho: [14, 7, 15], miudo: 'petala', sobe: -0.12, nuvem: 0.4, vida: 1.3 },
  // completas: só o rastro, menor e mais ralo (sem aparição nem onda no chão)
  astronauta: { rampa: [5, 13, 12, 6, 7, 7], brilho: [7, 12, 10], miudo: 'estrela', sobe: -0.3, nuvem: 0.26, vida: 0.7 },
  pavao: { rampa: [1, 3, 3, 12, 11, 10], brilho: [11, 10, 12], miudo: 'petala', sobe: -0.1, nuvem: 0.28, vida: 0.9 },
  dinossauro: { rampa: [5, 5, 4, 9, 10, 10], brilho: [9, 10, 8], miudo: 'faisca', sobe: 0.25, nuvem: 0.32, vida: 0.7 },
  vampiro: { rampa: [0, 1, 2, 2, 13, 8], brilho: [8, 2, 13], miudo: 'faisca', sobe: 0.1, nuvem: 0.32, vida: 1.0 },
};

// ── asas: ossos por conta, a membrana é esticada entre eles ──
// pontos de um lado (x para fora), nas medidas do corpo parado: ombro, cotovelo, punho, quatro dedos, raiz de trás
const FECHADA = [[0.13, 0.46, -0.06], [0.25, 0.62, -0.2], [0.27, 0.56, -0.02], [0.33, 0.4, -0.52], [0.31, 0.34, -0.54], [0.29, 0.29, -0.52], [0.26, 0.26, -0.47], [0.13, 0.33, -0.3]];
const ABERTA = [[0.13, 0.46, -0.06], [0.43, 0.86, -0.16], [0.86, 1.02, 0.02], [1.62, 1.12, -0.2], [1.42, 0.62, -0.42], [1.02, 0.36, -0.58], [0.6, 0.26, -0.62], [0.13, 0.33, -0.3]];
function malhaAsas() {
  const I = [], W = [], R = [], U = [], v = (i, w, r, u) => { I.push(...i); W.push(...w); R.push(...r); U.push(...u); };
  for (const L of [0, 8]) {
    // ossos: de um ponto ao outro, em prisma que afina. r: ângulo, grossura
    for (const [a, b, g0, g1] of [[0, 1, 0.034, 0.028], [1, 2, 0.028, 0.024], [2, 3, 0.021, 0.005], [2, 4, 0.017, 0.005], [2, 5, 0.017, 0.005], [2, 6, 0.017, 0.005]]) for (let k = 0; k < 4; k++) {
      const q = [[0, k], [1, k], [1, k + 1], [0, k], [1, k + 1], [0, k + 1]]; for (const [t, j] of q) v([a + L, b + L, 0, 0], [1 - t, t, 0, 0], [j * Math.PI / 2, t ? g1 : g0], [a === 0 ? t * 0.2 : a === 1 ? 0.2 + t * 0.2 : 0.4 + t * 0.6, -1]);
    }
    // garra no punho
    for (let k = 0; k < 3; k++) { v([1 + L, 2 + L, 0, 0], [0, 1, 0, 0], [k * 2.094, 0.03], [0.4, -2]); v([1 + L, 2 + L, 0, 0], [0, 1, 0, 0], [k * 2.094 + 2.094, 0.03], [0.4, -2]); v([1 + L, 2 + L, 0, 0], [-0.24, 1.24, 0, 0], [0, 0], [0.4, -2]); }
    const pano = (nu, nv, f) => { for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) f((a + x) / nu, (b + y) / nv); };
    // entre os dedos: leque a partir do punho, com a beirada recortada em arco
    for (const d of [3, 4, 5]) pano(3, 4, (r, s) => { const q = r * (1 - 0.24 * Math.sin(Math.PI * s) * r); v([2 + L, d + L, d + 1 + L, 0], [1 - q, q * (1 - s), q * s, 0], [0, 0], [0.4 + 0.6 * r, s]); });
    // do braço até o último dedo e o corpo
    pano(3, 4, (r, s) => { const m = s < 0.5, k = m ? s * 2 : s * 2 - 1, q = r * (1 - 0.2 * Math.sin(Math.PI * s) * r); v([(m ? 0 : 1) + L, (m ? 1 : 2) + L, 7 + L, 6 + L], [(1 - q) * (1 - k), (1 - q) * k, q * (1 - s), q * s], [0, 0], [0.1 + 0.25 * s + 0.6 * r * (0.3 + 0.7 * s), s]); });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(I.length / 4 * 3), 3)); for (const [n, l, k] of [['aI', I, 4], ['aW', W, 4], ['aR', R, 2], ['aU', U, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); return g;
}
function criarAsas(u) {
  const pt = Array.from({ length: 16 }, () => new THREE.Vector3()), un = { ...u, pt: { value: pt }, frente: { value: 0 }, some: { value: 0 }, calor: { value: 0 }, pal: { value: [0, 2, 8, 9, 10, 7].map((i) => rgb3(i)) } };
  const m = new THREE.Mesh(malhaAsas(), new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aI; attribute vec4 aW; attribute vec2 aR; attribute vec2 aU; uniform vec3 pt[16]; uniform mat4 osso; varying vec2 vU; varying vec3 vW;
      void main(){ vec3 A = pt[int(aI.x + 0.5)], B = pt[int(aI.y + 0.5)], p = A * aW.x + B * aW.y + pt[int(aI.z + 0.5)] * aW.z + pt[int(aI.w + 0.5)] * aW.w; vU = aU;
        if (aU.y < -0.5) { vec3 d = normalize(B - A + 1e-5), x = normalize(cross(d, vec3(0.1, 0.2, 1.0))), y = cross(d, x); p += (x * cos(aR.x) + y * sin(aR.x)) * aR.y; }
        vec4 w = osso * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 luz; uniform float t; uniform float frente; uniform float some; uniform float calor; uniform vec3 pal[6]; varying vec2 vU; varying vec3 vW; ${COMUM}
      void main(){ vec2 g = vec2(floor(vU.x * 26.0) / 26.0, floor(vU.y * 9.0) / 9.0); float b = bay();
        float chega = frente * 1.25 - vU.x - 0.1 * ru(vec2(vU.x * 9.0, vU.y * 6.0)); if (chega < 0.0) discard;   // nasce do ombro para a ponta, queimando a beirada
        // vai embora queimando: o fogo come das pontas para o ombro, com furos no meio, e deixa a beira em carvão
        float resta = 9.0; if (some > 0.0) { vec2 z = floor(vec2(vU.x * 40.0, vU.y * 16.0)); resta = (1.0 - vU.x) * 0.62 + 0.38 * ru(z * 0.21 + 3.0) - some * 1.12 + 0.04; if (resta < 0.0) discard; }
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n; float v = dot(n, luz) * 0.5 + 0.5, q;
        if (vU.y < -1.5) q = 4.0 + v; else if (vU.y < -0.5) q = 0.6 + 1.5 * v;
        else {   // membrana: escura junto do osso, acesa na beirada; veias de lava correndo do braço para a ponta
          float dedo = abs(vU.y - 0.5) * 2.0, veia = abs(ru(vec2(vU.x * 7.0 - t * 0.35, vU.y * 5.0)) - 0.5); q = 1.0 + 1.5 * vU.x + 0.7 * v - 0.5 * dedo * dedo + calor * 0.7;
          if (veia < 0.045 + 0.03 * calor) q = 3.3 + sin(t * 5.0 - vU.x * 9.0) * 0.8; if (vU.x > 0.93) q = max(q, 3.6 + ru(vec2(g.y * 20.0, t * 7.0))); }
        if (chega < 0.16) q = max(q, 5.2 - chega * 14.0);
        if (resta < 0.05) q = 5.0; else if (resta < 0.1) q = 3.4 + ru(vec2(vU.x * 30.0, t * 9.0)); else if (resta < 0.2) q = 0.2 + 0.8 * b;
        gl_FragColor = vec4(pal[int(clamp(floor(q + b), 0.0, 5.0))], 1.0); }` }));
  m.frustumCulled = false;
  /** abre: 0 fechada, 1 aberta · bate: ângulo da batida (rad), a ponta chega depois */
  const pose = (abre, bate, ponta) => { const k = suave(abre); for (let i = 0; i < 8; i++) { const F = FECHADA[i], A = ABERTA[i]; let x = A[0], y = A[1]; const o = i && i < 7 ? 1 : 0, a = o * (bate + (i > 2 ? ponta * 0.5 : 0) - (1 - k) * 0.5), c = Math.cos(a), s = Math.sin(a), dx = x - 0.13, dy = y - 0.46; x = 0.13 + dx * c - dy * s * 0.9; y = 0.46 + dx * s * 0.9 + dy * c; for (const L of [0, 8]) pt[i + L].set((L ? -1 : 1) * (F[0] + (x - F[0]) * k), F[1] + (y - F[1]) * k, F[2] + (A[2] - F[2]) * k); } };
  return { m, un, pt, pose };
}

// ── peças soltas em volta (pedras ou flores): uma malha só, repetida ──
const N_PECA = [3, 5, 7, 8];
function malhaPedra() { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const h = Math.sin(v.x * 7.1 + v.y * 3.3) * Math.cos(v.z * 5.7 - v.y * 2.1); v.multiplyScalar(0.86 + 0.24 * h); P.setXYZ(i, v.x, v.y * 0.86, v.z); } return g; }
/** flor de cinco pétalas: x = pétala (0 a 5, 5 = miolo), y = do centro para a ponta, z = de lado a lado. Quem abre e fecha é o shader */
function malhaFlor() { const V = [], q = (k, ...l) => l.forEach(([y, z]) => V.push(k, y, z)); for (let k = 0; k < 5; k++) for (const s of [1, -1]) { q(k, [0.1, 0], [0.6, s * 0.36], [0.62, 0]); q(k, [0.62, 0], [0.6, s * 0.36], [1, s * 0.2]); q(k, [0.62, 0], [1, s * 0.2], [0.87, 0]); } for (let i = 0; i < 5; i++) q(5, [0, 0], [1, i], [1, i + 1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); return g; }
function criarPecas(u, flor) {
  const base = flor ? malhaFlor() : malhaPedra(), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', base.attributes.position); const MAXP = 10, a0 = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4), a1 = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4); for (const a of [a0, a1]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', a0); g.setAttribute('aG', a1); g.instanceCount = 0;
  const un = { ...u, pal: { value: (flor ? [8, 14, 15, 7, 10, 9] : [0, 5, 13, 6, 7, 12]).map((i) => rgb3(i)) } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: flor ? { FLOR: '' } : {}, uniforms: un, side: THREE.DoubleSide,
    // aP: lugar no mundo e tamanho · aG: giro, inclinação, semente, quanto abriu (flor) ou se é a luazinha (pedra)
    vertexShader: `attribute vec4 aP; attribute vec4 aG; uniform vec3 cara; varying vec3 vW; varying vec3 vL; flat varying vec4 vG;
      void main(){ vec3 p = position; vG = aG; vL = position;
        #ifdef FLOR
        if (position.x > 4.5) { float a = position.z * 1.2566; p = vec3(cos(a) * 0.2, 0.1, sin(a) * 0.2) * vec3(position.y, 1.0, position.y); }
        else { float a = position.x * 1.2566, f = mix(1.35, 0.22, aG.w) + 0.18 * position.y * (1.0 - aG.w), r = position.y, l = position.z; vec3 d = vec3(cos(a) * cos(f), sin(f), sin(a) * cos(f)); p = d * r + vec3(-sin(a), 0.0, cos(a)) * l; p.y -= 0.16 * r * r * aG.w; }
        #endif
        float c = cos(aG.x), s = sin(aG.x); p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c); c = cos(aG.y); s = sin(aG.y); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
        vec3 z = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]), d = aP.xyz - cara; float k = dot(d, z), tam = aP.w; if (k > -0.1) tam *= smoothstep(0.14, 0.4, length(d - z * k) - aP.w * 0.6);   // o rosto fica sempre livre
        vec4 w = vec4(aP.xyz + p * tam, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 luz; uniform float t; uniform vec3 pal[6]; varying vec3 vW; varying vec3 vL; flat varying vec4 vG; ${COMUM}
      void main(){ float b = bay(); vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), e = normalize(cameraPosition - vW); if (dot(n, e) < 0.0) n = -n; float v = dot(n, luz) * 0.5 + 0.5;
        #ifdef FLOR
        if (vL.x > 4.5) { gl_FragColor = vec4(b < 0.55 ? pal[4] : pal[5], 1.0); return; }
        float q = 0.7 + 1.9 * vL.y + 0.8 * v - 0.6; if (abs(vL.z) < 0.03 && vL.y < 0.75) q -= 1.0; gl_FragColor = vec4(pal[int(clamp(floor(q + b), 0.0, 3.0))], 1.0);
        #else
        float q = 0.4 + 3.2 * v * v; vec3 c = vL * 2.3 + vG.z * 9.0; float cr = length(fract(c) - 0.5 + 0.2 * sin(floor(c.zxy) * 3.1)); if (cr < 0.3) q -= 1.1; else if (cr < 0.4) q += 0.7;   // crateras com beirada
        if (vG.w > 0.5) q = 2.4 + 2.0 * v - (cr < 0.3 ? 1.0 : 0.0);
        vec3 k = pal[int(clamp(floor(q + b), 0.0, 4.0))]; if (dot(n, e) < 0.42 && b < 0.7) k = pal[5];   // a luz da lua pega a beirada
        gl_FragColor = vec4(k, 1.0);
        #endif
      }` }));
  m.frustumCulled = false; return { m, un, g, a0, a1 };
}

// ── rastro: fica no mundo. Cada pedaço nasce num ponto e o shader cuida do resto ──
const N_RASTRO = [26, 60, 96, 128], NUVEM = 0, MIUDO = 1, ANEL = 2;
function criarRastro(u, F) {
  const quad = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
  const N = N_RASTRO[3], at = ['aA', 'aB', 'aC'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }); at[0].array.fill(-99); g.instanceCount = N;
  const un = { ...u, forma: { value: ['faisca', 'estrela', 'petala'].indexOf(F.miudo) }, pal: { value: F.rampa.map((i) => rgb3(i)) }, br: { value: F.brilho.map((i) => rgb3(i)) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aA; attribute vec4 aB; attribute vec4 aC; uniform float t; uniform vec3 corpo; varying vec2 vU; varying float vI; flat varying vec3 vF; varying float vPerto;
      void main(){ float i = (t - aA.w) / aB.w; vI = i; vF = vec3(aC.z, aC.w, aC.y); vU = uv; vPerto = 1.0; if (i < 0.0 || i > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float s = i * aB.w; vec3 p = aA.xyz + aB.xyz * (s - 0.35 * s * i); float tam = mix(aC.x, aC.y, aC.z > 1.5 ? 1.0 - (1.0 - i) * (1.0 - i) : sqrt(i));
        if (aC.z > 1.5) { gl_Position = projectionMatrix * viewMatrix * vec4(p + vec3(position.x, 0.0, position.y) * tam, 1.0); gl_Position.z -= 0.0008 * gl_Position.w; return; }
        if (aC.z > 0.5) { p.x += 0.09 * sin(s * 5.0 + aC.w * 40.0); p.z += 0.09 * cos(s * 4.0 + aC.w * 31.0); tam *= sin(3.1416 * min(1.0, i * 1.15 + 0.08)); }
        vec4 v = viewMatrix * vec4(p, 1.0), s0 = viewMatrix * vec4(corpo, 1.0); vPerto = smoothstep(1.3, 2.8, -v.z);
        // entre a câmera e o sapo a nuvem se abre: o rastro fica atrás e dos lados, e a mítica nunca some dentro dele
        if (aC.z < 0.5 && v.z > s0.z - 0.15) tam *= smoothstep(0.32, 0.85, length(v.xy * (s0.z / v.z) - s0.xy) - tam * 0.12); float a = aC.z > 0.5 ? 0.0 : aC.w * 6.283 + s * 0.5 * (aC.w - 0.5), c = cos(a), n = sin(a); v.xy += mat2(c, n, -n, c) * position.xy * tam; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform float t; uniform int forma; uniform vec3 pal[6]; uniform vec3 br[3]; varying vec2 vU; varying float vI; flat varying vec3 vF; varying float vPerto; ${COMUM}
      void main(){ float b = bay();
        if (vF.x > 1.5) {   // onda no chão, do tamanho do salto
          vec2 q = (floor((vU - 0.5) * 52.0) + 0.5) / 26.0; float r = length(q), a = atan(q.y, q.x), fino = 1.0 - vI, c = -1.0; if (b < vI * vI * 1.05) discard;
          if (forma == 0) {   // coroa de labaredas: línguas para fora, miolo vazio
            float l = abs(fract(a * 2.2282 + vF.y) - 0.5) * 2.0, ponta = 0.7 + 0.28 * (1.0 - l) * (1.0 - l) + 0.04 * sin(t * 9.0 + a * 3.0), d = ponta - r; if (d < 0.0 || d > 0.05 + 0.26 * fino) discard; c = 1.2 + (1.0 - d / (0.05 + 0.26 * fino)) * 1.2 + 2.6 * fino * step(0.05, d); }
          else if (forma == 1) {   // duas órbitas finas e oito estrelas que correm nelas
            float d1 = abs(r - 0.9), d2 = abs(r - 0.62); if (d1 < 0.03) c = 4.6; else if (d2 < 0.022) c = 3.0; else if (d1 < 0.09 * fino && b < 0.4) c = 2.0;
            for (int i = 0; i < 8; i++) { float g = float(i) * 0.7854 + vI * (i % 2 == 0 ? 0.9 : -0.9) + vF.y * 6.0; vec2 p = abs(q - vec2(cos(g), sin(g)) * (i % 2 == 0 ? 0.88 : 0.62)); if (min(p.x, p.y) < 0.024 && max(p.x, p.y) < 0.12 * (0.5 + 0.5 * fino)) c = 5.0; } if (c < 0.0) discard; }
          else {   // flor aberta: oito pétalas por fora, oito por dentro
            float f = abs(cos(a * 2.5 + vF.y)), d = 0.5 + 0.44 * sqrt(f) - r, w = 0.09 + 0.26 * fino; if (d > 0.0 && d < w) c = d < 0.05 ? 1.0 : 1.8 + 2.6 * d / w; else discard; }
          gl_FragColor = vec4(pal[int(clamp(floor(c + b), 0.0, 5.0))], 1.0); return; }
        if (vF.x > 0.5) {   // miudeza: 8 x 8 pixels
          vec2 q = floor(vU * 8.0) - vec2(4.0, 3.0); float x = abs(q.x), y = abs(q.y);
          if (forma == 1) { if (min(x, y) > 0.5 || max(x, y) > 3.0 - 2.0 * vI) discard; gl_FragColor = vec4(x + y < 1.5 ? br[0] : vF.y > 0.5 ? br[1] : br[2], 1.0); return; }
          if (forma == 0) { if (x + y > 2.2 - 1.6 * vI) discard; gl_FragColor = vec4(vI < 0.35 ? br[2] : vI < 0.7 ? br[0] : br[1], 1.0); return; }
          float g = floor(vF.y * 4.0 + vI * 6.0); bool deita = mod(g, 2.0) > 0.5; vec2 k = deita ? q.yx : q; if (abs(k.x) > 2.5 - abs(k.y - 0.5) * 0.7 || abs(k.y) > 2.5 || (k.y > 1.5 && abs(k.x) < 0.5)) discard;
          gl_FragColor = vec4(k.x + k.y > 0.5 ? br[0] : vF.y > 0.4 ? br[1] : br[2], 1.0); return; }
        // nuvem: grãos grandes, buracos de verdade e a cor muda de lugar para lugar (é isso que faz parecer nebulosa, e não fumaça)
        vec2 q = floor(vU * 22.0) / 22.0, c = q - 0.48; float r = length(c) * 2.0, s = vF.y * 57.0, n = ru(q * 4.0 + s + vI * 0.8) * 0.62 + ru(q * 9.0 - s) * 0.38;
        float d = (1.0 - r) * 0.95 + (n - 0.5) * 1.25 - vI * 0.75; if (vI < 0.12) d *= 0.4 + vI * 5.0; if (d * vPerto * 1.5 < b * 0.55 + 0.03) discard;
        float k = ru(q * 3.0 + s * 1.7) * 3.4 + d * 2.6 - vI * 2.4;
        if (forma == 1) { k = ru(q * 2.6 + s * 1.3 + t * 0.12) * 4.6 - 0.2 + d * 0.9; vec2 e = floor(vU * 22.0); if (hh(e + s) > 0.965 && sin(t * 6.0 + s + e.x) > -0.3) k = 5.4; }
        if (forma == 2) k += 1.1;
        gl_FragColor = vec4(pal[int(clamp(floor(k + b - 0.3), 0.0, 5.0))], 1.0); }` }));
  m.frustumCulled = false; let vez = 0, ultimo = -99;
  return { m, un, vivo: () => u.t.value - ultimo < 3,
    solta(x, y, z, vx, vy, vz, vida, t0, t1, tipo) { const n = N_RASTRO[uniformes.nivelEfeito.value], i = vez % n; vez = i + 1; at[0].setXYZW(i, x, y, z, u.t.value); at[1].setXYZW(i, vx, vy, vz, vida); at[2].setXYZW(i, t0, t1, tipo, acaso()); for (const a of at) a.needsUpdate = true; ultimo = u.t.value; },
    limpar() { at[0].array.fill(-99); at[0].needsUpdate = true; ultimo = -99; } };
}

// ── aura: o que cada mítica tem de maior, atrás do corpo: a lua cheia do Guardião na nebulosa, a labareda do Dragão, a coroa de flores da
// Cerejeira. Uma placa só (2 triângulos), desenhada em pixels grandes e sempre atrás do sapo: nunca tapa nada dele ──
const AURA = {
  // forma: a cor sai de `c` (0 a 5 na paleta) e o recorte de discard. q: o ponto em pixels grandes, de -1 a 1 · b: pontilhado
  pedras: { tam: [1.12, 1.12, 0.12], desenho: `
        vec2 m = q - vec2(0.0, 0.2); float r = length(m), R = 0.5 + 0.05 * forca;
        if (r < R) {   // a lua: borda acesa, crateras com beirada e a sombra da fase passando devagar
          vec2 s = m / R; float cr = min(min(length(s - vec2(0.42, 0.42)) / 0.24, length(s - vec2(-0.5, 0.2)) / 0.2), min(length(s - vec2(-0.12, 0.68)) / 0.15, length(s - vec2(0.62, -0.2)) / 0.17));
          c = 4.3 + 0.9 * dot(s, vec2(-0.45, 0.6)) - (cr < 0.75 ? 1.3 : cr < 1.0 ? -0.5 : 0.0) - 0.7 * (ru(s * 3.0 + 4.0) - 0.4) - 1.6 * smoothstep(0.5, 1.0, dot(s, vec2(0.75, -0.65)) + 0.12 * sin(t * 0.35)); if (r > R - 0.05) c = max(c, 4.8); c = floor(clamp(c, 2.6, 5.0) + b); gl_FragColor = vec4(c < 3.5 ? pal[2] : c < 4.5 ? pal[4] : pal[5], 1.0); return; }
        else {
          float a = atan(q.x, q.y), d = length(q * vec2(1.0, q.y > 0.0 ? 0.95 : 1.2)), n = ru(vec2(a * 2.2 + 7.0, d * 3.2 - t * 0.9)) * 0.65 + ru(vec2(a * 5.0 - 3.0, d * 6.0 - t * 1.5)) * 0.35;
          // em volta: anel de luz, raios finos que respiram e a nebulosa
          float k = 1.0 - d + (n - 0.5) * (0.42 + 0.5 * max(0.0, q.y)) + 0.1 * forca, anel = (r - R) * 9.0; if (k < 0.08 + b * 0.42 && anel > 0.55 + b * 0.4) discard;
          c = min(3.4, k * 4.2 + (n - 0.5) * 1.6 - 0.5); if (anel < 0.5 + b * 0.6) c = 3.6; float raio = abs(fract(a * 1.9099 + t * 0.03) - 0.5) * r; if (raio < 0.022 && r < R + 0.2 + 0.12 * sin(t * 1.6 + floor(a * 1.9099) * 2.0) && b < 0.75) c = 4.4;
          if (hh(e + floor(t * 0.7)) > 0.985 && k > 0.15) c = 5.0; }` },
  asas: { tam: [1.05, 1.2, 0.34], desenho: `
        float dentro = -1.0, y0 = q.y + 0.86;
        // sete labaredas em gota, a do meio a maior: cada uma cresce, encolhe e dobra a ponta no seu tempo. Cada ponto só olha as três mais perto
        if (y0 < 0.0) discard; float perto = floor(q.x / (0.2 + 0.057 * y0) + 0.5);
        for (int i = -1; i < 2; i++) { float f = perto + float(i), l = abs(f); if (l > 3.5) continue; float alto = (1.62 - 0.27 * l) * (0.86 + 0.14 * sin(t * (1.9 + 0.23 * l) + f * 2.1)) * (1.0 + 0.1 * forca), v = (y0 - 0.05 * l * l) / alto; if (v < 0.0 || v > 1.0) continue;
          float x = q.x - f * 0.2 * (1.0 + 0.4 * v) - 0.13 * v * v * sin(t * 2.3 + f * 1.7 + v * 3.0), larg = (0.215 - 0.014 * l) * 2.3 * sqrt(v + 0.05) * (1.0 - v) + 0.012; dentro = max(dentro, (1.0 - abs(x) / larg) * (1.0 - 0.45 * v)); }
        if (dentro < 0.0) discard; float n = ru(vec2(q.x * 7.0, q.y * 5.0 - t * 2.4)); c = dentro * 3.0 + (n - 0.5) * 1.3 + 0.35 - 0.8 * max(0.0, q.y); c = clamp(c, 0.0, 2.9);` },
  flores: { tam: [1.16, 1.16, 0.16], desenho: `
        vec2 m = q - vec2(0.0, 0.04); float r = length(m), a = atan(m.y, m.x), R = 0.72 + 0.04 * forca + 0.012 * sin(t * 1.3); c = -1.0;
        // o galho em arco, aberto embaixo, com brotos
        float baixo = smoothstep(-0.5, -0.8, m.y), gx = abs(r - R + 0.03 * sin(a * 6.0)); if (gx < 0.032 && baixo < 0.5) c = m.x + m.y > 0.0 ? 0.6 : 0.0;
        // onze flores de cinco pétalas: abrem uma depois da outra e escancaram no salto. Cada ponto só olha as duas mais perto
        if (abs(r - R) > 0.34) discard; float perto = floor((a < -1.8 ? a + 6.2832 : a) / 0.458 + 1.572);
        for (int i = 0; i < 2; i++) { float f = perto + float(i); if (f < 0.0 || f > 10.0) continue; float g = -0.72 + f * 0.458, abre = 0.72 + 0.28 * sin(t * 0.9 - f * 0.75) + 0.3 * forca, T = (0.145 + 0.05 * mod(f, 2.0) + 0.05 * (1.0 - abs(f - 5.0) / 5.0)) * abre;
          vec2 p = m - vec2(cos(g), sin(g)) * R; float w = length(p) / T; if (w > 1.05) continue; float h = atan(p.y, p.x) + f + t * 0.12, l = 0.6 + 0.42 * abs(cos(h * 2.5)); if (w > l) continue;
          c = w < 0.24 ? 5.0 : w > l - 0.2 ? 2.0 : (mod(f, 3.0) < 0.5 ? 4.0 : 3.0) - (abs(cos(h * 2.5)) < 0.35 ? 1.0 : 0.0) + 0.45 * (p.y / T); }
        if (c < -0.5) discard;` },
};
function criarAura(u, tipo, cores) {
  const A = AURA[tipo], un = { ...u, pos: { value: new THREE.Vector3() }, forca: { value: 0 }, anda: { value: 0 }, pal: { value: cores.map((i) => rgb3(i)) } }, m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: un, depthWrite: false,
    vertexShader: `uniform vec3 pos; uniform float forca; uniform float anda; varying vec2 vU; void main(){ vU = position.xy; vec4 v = viewMatrix * vec4(pos, 1.0); v.xy += (position.xy * vec2(${A.tam[0].toFixed(3)}, ${A.tam[1].toFixed(3)}) + vec2(0.0, ${A.tam[2].toFixed(3)})) * max(0.0, 1.0 + 0.14 * forca - 0.3 * anda); vec4 a = projectionMatrix * v; v.xyz *= 1.0 + 0.55 / max(0.6, -v.z); vec4 l = projectionMatrix * v; gl_Position = vec4(a.xy, l.z / l.w * a.w, a.w); }`,
    fragmentShader: `uniform float t; uniform float forca; uniform vec3 pal[6]; varying vec2 vU; ${COMUM}
      void main(){ vec2 e = floor(vU * 34.0), q = (e + 0.5) / 34.0; float b = bay(), c = 0.0; if (dot(vU, vU) > 1.0) discard;
        ${A.desenho}
        gl_FragColor = vec4(pal[int(clamp(floor(c + b), 0.0, 5.0))], 1.0); }` }));
  m.frustumCulled = false; m.renderOrder = 3; m.userData.semSombra = true; return { m, un };
}

/** R: receitas (medidas do corpo parado). Uma aparição por mítica, montada na primeira vez que ela é vista */
export function criarEspeciais(sapo, R) {
  const feitas = {}, tronco = sapo.osso('Torso'), cabeca = sapo.osso('Head'), v = new THREE.Vector3(), M = new THREE.Matrix4(); let visto = null;
  function montar(id) {
    const F = FICHA[id], u = { t: { value: 10 }, luz: uniformes.luz, osso: { value: new THREE.Matrix4() }, cara: { value: new THREE.Vector3() }, corpo: { value: new THREE.Vector3() } }, S = { id, F, u, abre: 0, relogio: (F.ciclo?.[0] ?? 0) * 0.62, giro: 0, fase: 0, bate: 0, ponta: 0, fio: 0, resta: 0, some: 0, poeira: 0, ar: false, x: null, y: 0, z: 0, mega: 0, chao: null, vy: 0 };
    S.rastro = criarRastro(u, F); S.asas = F.tipo === 'asas' ? criarAsas(u) : null; S.pecas = S.asas || !F.tipo ? null : criarPecas(u, F.tipo === 'flores');
    S.malhas = [S.rastro.m, ...(F.tipo ? [(S.asas ?? S.pecas).m] : [])]; if (F.aura) { S.aura = criarAura(u, F.tipo, F.aura); S.malhas.push(S.aura.m); } S.malhas.forEach((m, i) => { m.name = `aparicao-${id}-${i}`; m.visible = false; sapo.corpo.add(m); });
    if (F.tipo) S.malhas[1].onBeforeRender = (r, c, cam, g, mat) => { u.osso.value.multiplyMatrices(tronco.matrixWorld, R.deRepouso[1]); u.cara.value.set(0, 0.42, 0.26).applyMatrix4(M.multiplyMatrices(cabeca.matrixWorld, R.deRepouso[0])); mat.uniformsNeedUpdate = true; };
    return S;
  }
  const mostrar = (S) => { if (!S) return; S.malhas[0].visible = S.rastro.vivo(); if (S.malhas[1]) S.malhas[1].visible = S.abre > 0.01 || !!S.chao; if (S.aura) S.aura.m.visible = !sapo.miudo; };
  const E = {
    /** troca de roupa (ou de skin na vitrine): chamado várias vezes por quadro, só liga e desliga */
    vestir(id) { id = FICHA[id] ? id : null; if (visto === id) return; if (visto) for (const m of feitas[visto].malhas) m.visible = false; visto = id; if (id) mostrar(feitas[id] ??= montar(id)); },
    evento(ev, id) { const S = feitas[id]; if (S && (ev.tipo === 'mega' || ev.mega)) S.mega = 1; },
    /** id: a skin à mostra · ensaio: o pulo da vitrine (null no jogo) */
    passo(dt, id, ensaio, aperto = false) {
      if (!FICHA[id] || dt <= 0) return; const S = feitas[id] ??= montar(id), { F, u } = S, nv = uniformes.nivelEfeito.value, T = S.rastro; u.t.value += dt; const t = u.t.value; u.corpo.value.set(sapo.x, sapo.y + (ensaio?.alto ?? 0) + 0.36, sapo.z);
      const x = sapo.x, y = sapo.y + (ensaio?.alto ?? 0), z = sapo.z, seco = !sapo.nadando, noAr = ensaio ? ensaio.estado === 'ar' : sapo.estado === 'ar' && seco && !sapo.grudado, alto = noAr && (ensaio ? true : !!sapo.alto && !(sapo.rola > 0)), vy = ensaio ? ensaio.vy : sapo.vy ?? 0;
      if (S.x === null || Math.hypot(x - S.x, z - S.z) > 3) { T.limpar(); S.chao = null; S.x = x; S.y = y; S.z = z; }   // mudou de lugar de uma vez (porta, túnel): nada atravessa o mapa
      // a aparição: no salto alto sempre; parado ou andando, de tempos em tempos
      S.relogio += dt; if (alto && F.ciclo) S.relogio = F.ciclo[0] * F.ciclo[1] * 0.45; // sem lugar para abrir (casa, conversa, rede, banho, agarrado na pedra): recolhe depressa em vez de atravessar
      const cabe = !!ensaio || (seco && !aperto && !sapo.grudado && sapo.estado !== 'escala' && sapo.estado !== 'banho'), cr = Math.cos(sapo.rumo), sr = Math.sin(sapo.rumo), anda = Math.hypot(x - S.x, z - S.z) / dt;
      if (F.fica) { if (alto) S.resta = F.fica; else if (!noAr) S.resta = Math.max(0, S.resta - dt); }
      S.noAr = noAr ? (S.noAr ?? 0) + dt : 0;   // há quanto tempo no ar. Sem ser pulo alto, só começam a abrir com mais de 1 m até o chão: degrau baixo não pisca asa
      const rola = !ensaio && sapo.rola > 0, voa = !!S.asas && noAr && cabe && (S.voo || alto || (!sapo.miudo && !rola && sapo.y - sapo.chaoY > 1 && (vy < -4.5 || S.noAr > 0.7))); S.voo = voa; const quer = !!F.tipo && cabe && (alto || voa || (F.ciclo ? (S.relogio % F.ciclo[0]) / F.ciclo[0] < F.ciclo[1] : S.resta > 0)), antes = S.abre, pousou = !!S.asas && !noAr && S.abre > 0, queima = !!S.asas && !quer && cabe && !pousou && S.abre > 0;
      if (S.asas) { const d = pousou || !cabe ? 0 : rola ? 0.2 : 1, v0 = S.dobra ?? 1; S.dobra = d < v0 ? Math.max(d, v0 - dt / (cabe ? DOBRA * 0.8 : DOBRA * 0.4)) : Math.min(d, v0 + dt * 5); }
      if (pousou && S.dobra > 0.45) S.some = 0;   // primeiro dobram nas costas
      else if (pousou && (S.abre -= dt / (DOBRA * 0.45)) > 0) S.some = 0;   // depois encolhem da ponta para o ombro
      else if (pousou) {   // sumiram: um punhado de brasas no lugar delas, e mais nada
        for (let k = 0; k < 6 + nv * 3; k++) { const p = v.copy(S.asas.pt[k % 2 * 8 + 3 + (acaso() * 4 | 0)]).multiplyScalar(0.3 + 0.5 * acaso()).applyMatrix4(M.multiplyMatrices(tronco.matrixWorld, R.deRepouso[1])); T.solta(p.x, p.y, p.z, (acaso() - 0.5) * 0.6, 0.4 + acaso() * 0.6, (acaso() - 0.5) * 0.6, 0.35 + acaso() * 0.25, 0.12, 0.05, MIUDO); }
        S.abre = S.some = S.bate = S.ponta = 0; S.fase = 0; S.dobra = 1;
      } else if (queima) { S.some += dt / 0.95; if (S.some >= 1) S.abre = S.some = 0; } else { S.some = Math.max(0, S.some - dt * 7); S.abre = lim(S.abre + (quer ? dt * (alto ? 5.5 : 1.5) : -dt * (cabe ? 1.6 : 6)), 0, 1); if (!S.abre) S.some = 0; }
      if (S.asas) {
        // batida: forte na subida, planando na queda, bem devagar parado
        const sobe = alto && vy > 0.3, plana = alto || S.voo, freq = sobe ? 17 : plana ? 5 : 2.2, amp = sobe ? 0.62 : plana ? 0.16 : 0.1; S.fase += dt * freq; const alvo = (plana && !sobe ? 0.16 : sobe ? 0.05 : 0.02) + amp * Math.sin(S.fase); S.bate += (alvo - S.bate) * (1 - Math.exp(-dt * 26)); S.ponta += (alvo - S.ponta) * (1 - Math.exp(-dt * 10));
        S.asas.pose(S.abre * suave(S.dobra), S.bate * S.dobra, (S.ponta - S.bate) * 1.3); S.asas.un.frente.value = lim(S.abre * 1.25, 0, 1); S.asas.un.some.value = S.some;
        if (queima) { S.poeira += dt * [26, 40, 55, 70][nv]; while (S.poeira >= 1) { S.poeira--; const l = acaso() < 0.5 ? 0 : 8, k = lim(1 - S.some + (acaso() - 0.5) * 0.3, 0, 1), a = S.asas.pt[l], b = S.asas.pt[l + 3 + (acaso() * 4 | 0)], p = v.copy(a).lerp(b, k).applyMatrix4(M.multiplyMatrices(tronco.matrixWorld, R.deRepouso[1])); T.solta(p.x, p.y, p.z, (acaso() - 0.5) * 0.5, 0.5 + acaso() * 0.9, (acaso() - 0.5) * 0.5, 0.6 + acaso() * 0.7, 0.14, 0.05, MIUDO); } } S.asas.un.calor.value += ((plana ? 1 : 0) - S.asas.un.calor.value) * (1 - Math.exp(-dt * 6));
        // faíscas: da ponta das asas, e um punhado quando elas nascem
        const n = antes < 0.12 && S.abre >= 0.12 && quer ? 14 : S.abre > 0.5 && (S.fio2 = (S.fio2 ?? 0) + dt * (alto ? 40 : 7) * (0.4 + nv * 0.3)) > 1 ? (S.fio2 = 0, 1) : 0;
        for (let k = 0; k < n; k++) { const p = v.copy(S.asas.pt[(k + (t * 60 | 0)) % 2 * 8 + 3 + (acaso() * 4 | 0)]).applyMatrix4(M.multiplyMatrices(tronco.matrixWorld, R.deRepouso[1])); T.solta(p.x, p.y, p.z, (acaso() - 0.5) * 0.9, 0.3 + acaso() * 0.9, (acaso() - 0.5) * 0.9, 0.5 + acaso() * 0.6, 0.13, 0.07, MIUDO); }
      } else if (S.pecas) {
        const n = N_PECA[nv], P = S.pecas, flor = F.tipo === 'flores'; let q = 0; S.giro += dt * (alto ? 3.4 : flor ? 0.8 : 0.95); const k0 = suave(S.abre);
        if (S.abre > 0.01) for (let k = 0; k < n; k++) {   // chegam de longe em espiral e vão embora do mesmo jeito; cada uma no seu tempo
          const f = suave(S.abre * 1.6 - 0.6 * k / n), lua = !flor && k === 0, a = S.giro * (flor && k % 2 ? -0.7 : 1) + k * 6.283 / n + (1 - f) * 2.2, r = (flor ? 0.74 + 0.16 * (k % 3) : 0.82 + 0.17 * (k % 3)) + (1 - f) * (flor ? 0.25 : 1.3), h = 0.52 + (flor ? 0.34 * Math.sin(k * 2.4 + t * 0.9) + 0.22 : 0.26 * Math.sin(a + 0.6) + 0.1 * (k % 3));
          P.a0.setXYZW(q, x + Math.cos(a) * r, y + h, z + Math.sin(a) * r, f * (lua ? 0.13 : flor ? 0.13 + 0.035 * (k % 3) : 0.055 + 0.028 * ((k * 5) % 4))); P.a1.setXYZW(q, t * (flor ? 1.2 : 0.9 + k * 0.23) + k, flor ? 0.7 + 0.4 * Math.sin(t + k * 2) : t * 0.6 + k * 2, (k * 0.37) % 1, flor ? f : lua ? 1 : 0); q++;
        }
        // a flor enorme do salto: abre no chão de onde ele saiu e se desfaz em pétalas
        if (S.chao) { const c = S.chao; c.t += dt; const abre = suave(c.t / 0.35), some = 1 - suave((c.t - 0.55) / 0.3); if (c.t > 0.86) S.chao = null; else { P.a0.setXYZW(q, c.x, c.y + 0.03, c.z, c.tam * (0.25 + 0.75 * abre) * some); P.a1.setXYZW(q, c.t * 1.1, 0, 0.5, abre); q++; if (c.t > 0.55 && !c.fez) { c.fez = 1; for (let k = 0; k < 6 + nv * 4; k++) { const a = acaso() * 6.283, r = c.tam * (0.3 + 0.6 * acaso()); T.solta(c.x + Math.cos(a) * r, c.y + 0.1, c.z + Math.sin(a) * r, Math.cos(a) * 0.4, 0.5 + acaso() * 0.7, Math.sin(a) * 0.4, 1 + acaso() * 0.6, 0.12, 0.1, MIUDO); } } } }
        P.g.instanceCount = q; P.a0.needsUpdate = P.a1.needsUpdate = true;
      }
      if (S.aura) { S.aura.un.pos.value.set(x, y + 0.42, z); const f = S.aura.un.forca; f.value += ((alto ? 1 : 0) - f.value) * (1 - Math.exp(-dt * 5)); const w = S.aura.un.anda; w.value += ((S.asas && !seco && !ensaio ? 3.4 : aperto && !ensaio ? 1.4 : S.asas && S.abre > 0.1 && noAr ? 1.3 : !ensaio && !alto && anda > 0.8 ? 1 : 0) - w.value) * (1 - Math.exp(-dt * (S.asas && noAr ? 9 : 3)));   // andando ela encolhe, para o caminho à frente ficar à vista. Com as asas abertas também: no ar, quem manda são elas. Em conversa ou em casa, encolhida; o fogo se apaga na água
        if (F.tipo === 'pedras' && (S.brisa = (S.brisa ?? 0) + dt * (1.6 + nv)) > 1) { S.brisa = 0; const a = acaso() * 6.283; T.solta(x + Math.cos(a) * 0.55, y + 0.1 + acaso() * 0.4, z + Math.sin(a) * 0.55, 0, 0.28 + acaso() * 0.25, 0, 1.3, 0.12, 0.09, MIUDO); } }
      // andando: um fio de brasas, estrelas ou pétalas sai de trás das patas
      if (F.tipo && !noAr && seco && anda > 0.8 && nv) { S.passada = (S.passada ?? 0) + dt * (4 + nv * 4); while (S.passada >= 1) { S.passada--; const l = (acaso() - 0.5) * 0.5; T.solta(x - sr * 0.35 + cr * l, y + 0.08 + acaso() * 0.14, z - cr * 0.35 - sr * l, (acaso() - 0.5) * 0.3, F.miudo === 'petala' ? 0.35 : 0.25 + acaso() * 0.4, (acaso() - 0.5) * 0.3, 0.7 + acaso() * 0.6, 0.15, 0.08, MIUDO); } }
      // saiu do chão e chegou nele
      T.m.geometry.instanceCount = N_RASTRO[nv];
      if (F.tipo && alto && !S.ar) { const c = y - (ensaio?.alto ?? 0); S.saiu = 1; if (F.tipo === 'flores') S.chao = { x, y: sapo.chaoY ?? c, z, t: 0, tam: S.mega ? 1.25 : 0.95 }; else T.solta(x, (sapo.chaoY ?? c) + 0.04, z, 0, 0, 0, 0.55, 0.3, S.mega ? 2.6 : 1.7, ANEL); for (let k = 0; k < 2 + nv; k++) { const a = k * 6.283 / (2 + nv); T.solta(x + Math.cos(a) * 0.3, c + 0.15, z + Math.sin(a) * 0.3, Math.cos(a) * 0.9, 0.15, Math.sin(a) * 0.9, F.vida * 0.8, 0.2, F.nuvem * 1.2, NUVEM); } }
      if (!noAr && S.ar) { if (S.saiu && seco) { T.solta(x, y + 0.04, z, 0, 0, 0, 0.6, 0.3, S.mega ? 3.2 : 1.9, ANEL); for (let k = 0; k < 4 + nv * 3; k++) { const a = acaso() * 6.283; T.solta(x, y + 0.12, z, Math.cos(a) * 1.5, 0.5 + acaso(), Math.sin(a) * 1.5, 0.6 + acaso() * 0.5, 0.13, 0.08, MIUDO); } } S.saiu = S.mega = 0; }
      S.ar = noAr ? alto || S.ar : false;
      // por onde passa: denso no salto alto, um fiapo no pulinho de viagem
      if (noAr && (alto || anda > 1.2)) { S.fio += dt * ((alto ? [9, 16, 24, 30][nv] : [0, 5, 7, 9][nv]) * (F.tipo ? 1 : 0.6)); while (S.fio >= 1) { S.fio--; const l = (acaso() - 0.5) * 0.4, a = 0.18 + acaso() * 0.3, px = x - sr * 0.3 + cr * l, pz = z - cr * 0.3 - sr * l, g = alto ? 1 : 0.6; T.solta(px, y + a, pz, (acaso() - 0.5) * 0.25, F.sobe * (0.6 + acaso() * 0.8), (acaso() - 0.5) * 0.25, F.vida * (0.75 + acaso() * 0.5) * (alto ? 1 : 0.7), F.nuvem * 0.45 * g, F.nuvem * (1.1 + acaso() * 0.7) * g * (S.mega ? 1.3 : 1), NUVEM); if (acaso() < 0.75) T.solta(px + (acaso() - 0.5) * 0.5, y + a + (acaso() - 0.3) * 0.4, pz + (acaso() - 0.5) * 0.5, (acaso() - 0.5) * 0.4, F.sobe * 0.8 + (acaso() - 0.4) * 0.4, (acaso() - 0.5) * 0.4, F.vida * (0.9 + acaso() * 0.6), 0.13, 0.09, MIUDO); } }
      S.x = x; S.y = y; S.z = z; if (visto === id) mostrar(S);
    },
    estado: (id) => { const S = feitas[id]; return S ? { abre: S.abre * (1 - S.some), some: S.some, visiveis: S.malhas.filter((m) => m.visible).length, rastro: S.rastro.vivo(), pecas: S.pecas?.g.instanceCount ?? 0 } : null; },
  };
  return E;
}
