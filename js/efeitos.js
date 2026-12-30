// Efeitos que ficam sempre ligados nas skins mais caras (fogo, água, choque...). Só dados em catalogo.js (EFEITOS); aqui, uma malha
// única para todos: um desenho na placa e, no máximo, 192 quadradinhos virados para a câmera (no Básico, até 64). O movimento inteiro é conta do shader.
import * as THREE from 'three';
import { rgb3, uniformes } from './material.js';
import { EFEITOS, SKINS } from './catalogo.js';

const MAX = 192, OSSO = { c: 0, h: 0, t: 1, q: 2 }, NOMES = ['Head', 'Torso', 'Hips'];
// desenhos de 8×8 pixels. 1, 2 e 3 são as cores da camada. Vários quadros: um atrás do outro, conforme a idade (ou o relógio)
const D = {
  chama: ['...2.... ..22.... ..212..2 .22122.2 .211122. .2111223 32111123 .321123.', '........ ...2.... ..22.... ..2122.. .321123. .321123. ..3223.. ...33...', '........ ........ ...3.... ...33... ..3233.. ..3323.. ...33... ........', '........ ........ ........ ....3... ...33... ...3.... ........ ........'],
  fogueira: ['....2... ....22.. ..2212.. .221122. .211112. 3211123. .32123.. ..333...', '...2.... ..22.... ..2122.. .221122. 22111122 .3211123 ..32123. ...33...', '..2..... ...2..2. ..2122.. .211122. .2111122 3211112. .321123. ..333...'],
  gota: ['...2.... ...2.... ..222... ..212... .22122.. .21222.. ..222... ........'],
  bolha: ['..3333.. .3....3. 3.11...3 3.1....3 3......3 3.....23 .3...23. ..3333..', '........ ..333... .3...3.. .3.1.3.. .3...3.. ..333... ........ ........', '...2.... .2...2.. ........ 2.....2. ........ .2...2.. ...2.... ........'],
  faisca: ['........ ...1.... ...1.... .11211.. ...1.... ...1.... ........ ........', '........ ........ ...2.... ..212... ...2.... ........ ........ ........'],
  estrela: ['...1.... ...1.... ..121... 1122211. ..121... ...1.... ...1.... ........', '........ ...1.... ...2.... .12221.. ...2.... ...1.... ........ ........', '........ ........ ...2.... ..222... ...2.... ........ ........ ........'],
  petala: ['........ ..11.... .1112... .11122.. ..1122.. ...122.. ....2... ........', '........ ........ .1111... 1111122. .112222. ........ ........ ........', '........ ....1... ...112.. ..1112.. .11122.. .1122... ..2..... ........'],
  morcego: ['1..1.1.. 11.111.1 11121211 11111111 .111111. ..1.11.. ....1... ........', '........ ...1.1.. ...111.. .1121211 11111111 1.1111.1 1...1..1 ........'],
  pena: ['...111.. ..12221. .1233321 .1233321 ..12221. ...111.. ...1.... ..1.....'],
  meteoro: ['3....... .33..... .3223... ..322211 ...21111 ...21131 ....1111 .....11.', '........ 3.3..... .3323... ..322211 ..321111 ...21131 ....1111 .....11.'],
  planeta: ['........ ..111... .11112.. 3111123. .333333. .11222.. ..222... ........'],
  luinha: ['..111... .11..... 11...... 11...... 11...... .11..1.. ..111... ........'],
  papel: ['........ .11111.. .13311.. .11111.. .13331.. .11111.. ....2... ........', '........ ........ 1111111. .222222. ........ ........ ........ ........'],
  floco: ['1..1..1. .1.1.1.. ..111... 1112111. ..111... .1.1.1.. 1..1..1. ........'],
  fumaca: ['........ ..11.... .1111... .11112.. 1111122. .111222. ..2222.. ........', '........ ........ ..11.... .1112... .11122.. ..222... ........ ........', '........ ........ ........ ..12.... ...2.... ........ ........ ........'],
  mosca: ['........ .2...2.. .22.22.. ..212... ...1.... ..1.1... ........ ........', '........ ........ 22...22. .22122.. ...1.... ..1.1... ........ ........'],
};
const QUADRO = {}, LISTA = []; for (const [k, l] of Object.entries(D)) { QUADRO[k] = [LISTA.length, l.length]; for (const q of l) LISTA.push(q.split(' ')); }
// jeitos de se mexer
const JEITO = { sobe: 0, cai: 1, orbita: 2, arco: 3, preso: 4, espiral: 5, salta: 6, risca: 7, pisca: 8 };
// quanto mais alto o nível gráfico, mais partículas (e um pouco menores: enche de brilho sem virar borrão)
const QUANTAS = [0.6, 1, 1.5, 2.1], TAMANHO = [1, 1, 0.92, 0.84];

const VERT = `
  attribute vec4 aA; attribute vec4 aB; attribute vec4 aQ; attribute vec4 aR; attribute vec2 aN;
  uniform mat4 osso[3]; uniform float t; uniform vec3 vel; uniform vec3 pe; uniform float agua;
  varying vec2 vU; flat varying vec2 vF;
  float H(float x){ return fract(sin(x * 91.731 + 3.17) * 43758.547); }
  vec3 ponto(vec4 a){ return (osso[int(a.w)] * vec4(a.xyz, 1.0)).xyz; }
  void main(){
    vU = uv; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), Z = vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
    int j = int(aQ.z + 0.5); vec2 q = position.xy; float s = aQ.x; vF = vec2(aQ.y, aQ.w); vec3 p;
    if (j == 3) {   // raio: um pedaço da linha quebrada entre dois pontos. Troca de desenho depressa, acende e apaga devagar
      float k = aR.x, n = aR.z, g = floor(t * 13.0 + s * 7.0), ligado = step(0.3, H(s * 5.3 + floor(t * 1.7 + s * 9.0))); vec3 A = ponto(aA), B = ponto(aB), P[2];
      for (int i = 0; i < 2; i++) { float x = (k + float(i)) / n, z = s * 40.0 + (k + float(i)) * 7.0 + g * 3.0; P[i] = mix(A, B, x) + ((vec3(H(z), H(z + 1.0), H(z + 2.0)) - 0.5) + vec3(0.0, 0.7, 0.0)) * aR.w * sin(3.1416 * x); }
      vec3 d = normalize(P[1] - P[0]), l = normalize(cross(d, Z)); p = mix(P[0], P[1], uv.y) + d * (uv.y - 0.5) * aR.y * 0.6 + l * q.x * aR.y * 2.0 * ligado; vF.y = -1.0;
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); return;
    }
    float r0 = t / aR.x + s, i = fract(r0), c = floor(r0), h1 = H(s * 13.0 + c), h2 = H(s * 29.0 + c * 1.7), tam = aR.y; vec3 rumo = vec3(cos(h1 * 6.283), 0.0, sin(h1 * 6.283));
    if (j == 0) { p = ponto(aA) + rumo * aR.z * (0.3 + 0.7 * h2) * (0.4 + 0.6 * i) + U * 0.0; p.y += aR.w * i; p -= vel * i * aR.x * 0.45; tam *= min(1.0, i * 8.0) * (1.0 - 0.35 * i); }
    else if (j == 1) { p = ponto(aA) + rumo * aR.z * i; p.y -= aR.w * i * i; p -= vel * i * aR.x * 0.3; tam *= min(1.0, i * 6.0); }
    else if (j == 2) { float a = s * 6.283 + t * 6.283 / aR.x; vec3 o = vec3(cos(a), 0.0, sin(a)); p = pe + o * aR.z - vel * 0.07; p.y += aR.w + 0.09 * sin(a * 2.0 + s * 20.0); if (dot(vec3(-o.z, 0.0, o.x) * sign(aR.x), R) < 0.0) vU.x = 1.0 - vU.x; tam *= 1.0 + aB.x * 0.0; }
    else if (j == 4) { p = ponto(aA) - vel * 0.03 + U * tam * 0.42; tam *= 0.92 + 0.08 * sin(t * 9.0 + s * 40.0); }
    else if (j == 5) { float a = i * 9.4 + s * 57.0; p = pe + vec3(cos(a), 0.0, sin(a)) * aR.z * (0.72 + 0.28 * cos(i * 6.283)) - vel * i * 0.35; p.y += 0.1 + aR.w * i; tam *= min(1.0, min(i, 1.0 - i) * 7.0); }
    else if (j == 6) { p = ponto(aA) + rumo * aR.z * i; p.y += aR.w * 4.0 * i * (1.0 - i) - aB.x * i * i; p -= vel * i * aR.x * 0.3; tam *= min(1.0, i * 6.0); }
    else if (j == 8) { float h3 = H(s * 71.0 + c * 2.3); p = pe + rumo * (0.16 + 0.16 * h2) + vec3(0.0, 0.14 + 0.46 * h3, 0.0) + Z * 0.12; tam *= sin(3.1416 * i); }   // brilhinho que acende e apaga em cima da roupa
    else { p = pe + R * ((i - 0.5) * aR.z + (h2 - 0.5) * 0.7) + Z * (h1 - 0.75) * 1.1; p.y += 0.12 + aR.w * (1.0 - i); tam *= min(1.0, min(i, 1.0 - i) * 9.0); }
    // o rosto fica sempre livre: o que passaria na frente dele encolhe até sumir
    if (j == 2 || j == 5 || j >= 7) { vec3 d = p - (osso[0] * vec4(0.0, 0.42, 0.26, 1.0)).xyz; float z = dot(d, Z); if (z > -0.1) tam *= smoothstep(0.17, 0.36, length(d - Z * z)); }
    float f = aN.y > 0.5 ? floor(mod(t * aN.y + s * 11.0, aN.x)) : min(aN.x - 1.0, floor(i * aN.x)); vF.y = aQ.w + f;
    if (agua > 0.5 && aB.y > 0.5) vF = vec2(12.0, aB.y + min(2.0, floor(i * 3.0)));   // fogo dentro d'água vira vapor
    gl_Position = projectionMatrix * viewMatrix * vec4(p + (R * q.x + U * q.y) * tam, 1.0);
  }`;
const FRAG = `
  uniform sampler2D desenho; uniform vec3 pal[12]; varying vec2 vU; flat varying vec2 vF;
  void main(){ int k = int(vF.x + 0.5) * 3;
    if (vF.y < -0.5) { gl_FragColor = vec4(abs(vU.x - 0.5) < 0.2 ? pal[k] : pal[k + 1], 1.0); return; }
    int c = int(texelFetch(desenho, ivec2(int(vF.y + 0.5) * 8 + int(clamp(vU.x * 8.0, 0.0, 7.0)), int(clamp(vU.y * 8.0, 0.0, 7.0))), 0).r * 255.0 + 0.5); if (c < 1) discard;
    gl_FragColor = vec4(k > 11 ? (c == 1 ? vec3(1.0, 0.945, 0.91) : vec3(0.761, 0.765, 0.78)) : pal[k + c - 1], 1.0); }`;

/** uma malha só, reescrita quando a roupa muda. R: receitas (para as medidas do corpo parado) */
export function criarEfeitos(sapo, R) {
  const N = LISTA.length, px = new Uint8Array(N * 64); LISTA.forEach((q, f) => q.forEach((l, y) => { for (let x = 0; x < 8; x++) px[(7 - y) * N * 8 + f * 8 + x] = +l[x] || 0; }));
  const tex = new THREE.DataTexture(px, N * 8, 8, THREE.RedFormat); tex.unpackAlignment = 1; tex.needsUpdate = true;
  // uma malha pronta por skin e nível gráfico: a vitrine da loja troca entre a skin à mostra e a vestida duas vezes por quadro, e reescrever e reenviar
  // os pontos à placa a cada troca custava ~14 KB por vez. Agora a troca só aponta para a malha guardada (cada uma tem 192 pontos, ~14 KB, feita uma vez)
  const quad = new THREE.PlaneGeometry(1, 1), prontas = {};
  const nova = () => { const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv); g.instanceCount = 0;
    const A = Object.fromEntries([['aA', 4], ['aB', 4], ['aQ', 4], ['aR', 4], ['aN', 2]].map(([n, k]) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * k), k); g.setAttribute(n, a); return [n, a]; })); return { g, A, pal: null }; };
  let { g, A } = nova();
  const u = { osso: { value: NOMES.map(() => new THREE.Matrix4()) }, t: { value: 0 }, vel: { value: new THREE.Vector3() }, pe: { value: new THREE.Vector3() }, agua: { value: 0 }, desenho: { value: tex }, pal: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }), m = new THREE.Mesh(g, mat), ossos = NOMES.map((n) => sapo.osso(n)); m.frustumCulled = false; m.visible = false; m.name = 'efeito'; sapo.corpo.add(m);
  m.onBeforeRender = () => { ossos.forEach((o, i) => u.osso.value[i].multiplyMatrices(o.matrixWorld, R.deRepouso[i])); u.pe.value.setFromMatrixPosition(sapo.corpo.matrixWorld); mat.uniformsNeedUpdate = true; };
  const v = new THREE.Vector3(), ancora = ([onde, x, y, z]) => { v.set(x, y, z); if (onde === 'c') { v.x += R.base[0]; v.y += R.base[1]; v.z += R.base[2]; v.applyMatrix4(R.paraParado); } return [v.x, v.y, v.z, OSSO[onde]]; };
  let quem = null, cheio = 0, feito = -1;
  return {
    malha: m, estado: () => ({ id: quem, n: g.instanceCount, visivel: m.visible }),
    vestir(id) {
      const e = EFEITOS[id]; m.visible = !!e; const nv = uniformes.nivelEfeito.value, mit = SKINS[id]?.faixa === 'mitica', brilhos = e ? (mit ? [0, 0, 4, 7] : [0, 0, 0, 5])[nv] : 0; if (!e || (quem === id && feito === nv)) return; quem = id; feito = nv; cheio = 0;
      const chave = `${id}:${nv}`, pronta = prontas[chave]; if (pronta) { m.geometry = g = pronta.g; A = pronta.A; pronta.pal.forEach((c, i) => u.pal.value[i].copy(c)); return; }
      ({ g, A } = prontas[chave] = nova()); m.geometry = g;
      const camadas = brilhos ? [...e.camadas, { forma: 'estrela', jeito: 'pisca', cores: [7, 7, e.camadas[0].cores[1]], n: brilhos, vida: 1.1, tam: 0.09, fixo: 1 }] : e.camadas;
      camadas.forEach((c0, k) => { const cresce = !c0.fixo && c0.jeito !== 'preso' && !(c0.jeito === 'orbita' && c0.n < 9), c = cresce && c0.n && c0.jeito !== 'arco' ? { ...c0, n: Math.max(3, Math.round(c0.n * QUANTAS[nv])), tam: c0.tam * TAMANHO[nv] } : c0;
        c.cores.forEach((i, q) => u.pal.value[k * 3 + q].copy(rgb3(i))); const j = JEITO[c.jeito], [f0, nf] = QUADRO[c.forma] ?? [0, 1];
        const um = (a, b, q, r, n) => { if (cheio >= MAX) return; a.length && A.aA.set(a, cheio * 4); A.aB.set(b, cheio * 4); A.aQ.set(q, cheio * 4); A.aR.set(r, cheio * 4); A.aN.set(n, cheio * 2); cheio++; };
        if (j === 3) c.liga.forEach(([a, b], n) => { for (let i = 0; i < c.n; i++) um(ancora(a), ancora(b), [(n * 0.37 + k * 0.19) % 1, k, j, 0], [i, c.tam, c.n, c.solto], [1, 0]); });
        else for (let i = 0; i < c.n; i++) um(c.de ? ancora(c.de[i % c.de.length]) : [0, 0, 0, 0], [c.desce ?? 0, c.fogo ? QUADRO.fumaca[0] : 0, 0, 0], [c.jeito === 'orbita' ? i / c.n + (c.fase ?? 0) : (i * 0.618 + k * 0.23) % 1, k, j, f0], [c.vida, c.tam * (c.some ? 1 - c.some * i / c.n : 1), c.raio ?? 0, c.alto ?? 0], [nf, c.bate ?? 0]);
      });
      g.instanceCount = cheio; for (const a of Object.values(A)) a.needsUpdate = true; prontas[chave].pal = u.pal.value.map((c) => c.clone());
    },
    passo(dt) { if (feito !== uniformes.nivelEfeito.value && quem && m.visible) this.vestir(quem); if (!m.visible || dt <= 0) return; u.t.value = (u.t.value + dt) % 3600; const k = 1 - Math.exp(-dt * 7), V = u.vel.value; V.x += ((sapo.vx ?? 0) - V.x) * k; V.z += ((sapo.vz ?? 0) - V.z) * k; V.y += ((sapo.estado === 'ar' ? sapo.vy ?? 0 : 0) - V.y) * k; u.agua.value = sapo.nadando ? 1 : 0; },
  };
}
