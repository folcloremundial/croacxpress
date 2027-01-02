// Casa do sapo: por fora, uma casinha redonda de pedra e madeira perto do correio (telhado de folha, porta verde,
// chaminé, caixa de correio com coração); por dentro, um quarto com piso de tábuas, papel de parede de bolinhas e
// janela para o vale, onde ficam os móveis comprados com o dinheiro das entregas (folha aprovada em 21/12).
// Móveis e comidas vêm de assets/casa.bin (tools/sapo/casa/exportar_casa.py): posição e cores por vértice; a textura
// (veio, pintas, xadrez, anéis, raios) é calculada aqui no shader com as mesmas fórmulas da folha.
import { buscar } from './rede-segura.js';
import { alisar, LISA } from './liso.js';
import * as THREE from 'three';
import { altura, SALA } from './terreno.js';
import { coresFixas, PICO8, luzDoCeu, uniformes, rgb3, css, materialMundo, R, FUNDO_COR, BRILHO_COR } from './material.js';
import { peca, juntar, mat4, rng } from './geo.js';
import { criarColisao } from './colisao.js';
import { criarParticulas } from './particulas.js';
import { MORADIAS } from './catalogo.js';
import { FORA, DENTRO, ferramentas } from './moradia.js';

const corCrua = (i) => { const v = rgb3(i); return new THREE.Color().setRGB(v.x, v.y, v.z, THREE.LinearSRGBColorSpace); };
export const CASA_SAPO = { x: -28, z: 77 };   // clareira atrás do correio, porta para ele (longe das toras do treino)
export const ESC_MOVEL = 0.5;            // móveis da folha em metade: a cama tem 1,5 m (o sapo tem ~1 m)
export const GRADE = 0.5;

// ── material: 2 tons por face + xadrez (picoCAD) e padrão pintado por pixel na posição local ──
let MAT = null;
export function materialCasa() {
  if (MAT) return MAT;
  const pal = coresFixas(PICO8.map((_, i) => i));
  MAT = new THREE.ShaderMaterial({
    uniforms: { ...luzDoCeu, luz: uniformes.luz, lim: uniformes.lim, pal: { value: pal }, fundo: { value: coresFixas(FUNDO_COR) }, claroCor: { value: coresFixas(BRILHO_COR) }, fantasma: { value: 0 } },
    vertexShader: `attribute vec4 aCor; attribute float aTipo; attribute vec4 aPad;
      varying vec3 vN; varying vec3 vW; varying vec3 vP; flat varying vec4 vC; flat varying float vT; flat varying vec4 vD;
      void main(){ vP = position; vC = aCor; vT = aTipo; vD = aPad; vec4 w = modelMatrix * vec4(position, 1.0); vec3 nn = mat3(modelMatrix) * normal; vN = dot(nn, nn) > 1e-14 ? normalize(nn) : vec3(0.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
#include <hash_seguro>
#include <ceu_luz>
uniform vec3 luz; uniform vec2 lim; uniform vec3 pal[16]; uniform vec3 fundo[16]; uniform vec3 claroCor[16]; uniform float fantasma;
      const int BAY[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
      ${LISA}
      varying vec3 vW; varying vec3 vP; flat varying vec4 vC; flat varying float vT; flat varying vec4 vD;
      float campo(vec3 P, float forma, float eixo){
        if (forma < 0.5) return 9.0;
        if (forma < 1.5) { float a = eixo < 0.5 ? P.x : eixo < 1.5 ? P.y : P.z, b = eixo < 0.5 ? P.z : eixo < 1.5 ? P.x : P.y, c = eixo < 0.5 ? P.y : eixo < 1.5 ? P.z : P.x;
          return abs(fract((a + vD.z * sin(b * 7.0 + c * 5.0)) * vD.x) - 0.5) / vD.y; }
        if (forma < 2.5) { vec3 g = floor(P / vD.x); float h = hs3(g + vec3(vD.z));
          vec3 c = (g + 0.25 + 0.5 * h) * vD.x; return length(P - c) / vD.y * (h > vD.w ? 1.0 : 9.0); }
        if (forma < 3.5) return mod(floor(P.x / vD.x) + floor(P.z / vD.x) + floor(P.y / vD.x), 2.0) < 0.5 ? 0.0 : 9.0;
        if (forma < 4.5) return abs(fract(length(P.xz - vD.xy) * vD.z) - 0.5) / vD.w;
        return abs(fract(atan(P.z - vD.y, P.x - vD.x) / 6.2831853 * vD.z) - 0.5) / vD.w;
      }
      void main(){
        vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5;
        if (fantasma > 0.5 && mod(p.x + p.y, 2.0) > 0.5) discard;   // móvel sendo carregado: meio transparente
        ivec2 bq = ivec2(p) & 3; float b = (float(BAY[bq.x + bq.y * 4]) + 0.5) / 16.0;
        if (mod(vT, 16.0) > 5.5) {   // sombra de contato: pontilhado que rareia para fora
          vec2 q = abs(vP.xz - vD.xy); float d = vC.y < 0.5 ? (length(q / vD.zw) - 0.45) / 0.55 : length(max(q - (vD.zw - 0.34), 0.0)) / 0.34; if (fantasma > 0.5 || b > 0.85 - d) discard;
          gl_FragColor = vec4(pal[int(vC.x + 0.5)], 1.0); return; }
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n;
        float forma = mod(vT, 16.0), eixo = mod(floor(vT / 16.0), 4.0), tom = floor(vT / 64.0);
        float vb = dot(lisa(n), luz), v = vb + (tom > 0.5 && tom < 1.5 ? 0.35 : 0.0);
        bool claro = v > lim.x || tom > 1.5, meio = v > lim.y && !claro;
        bool usaLuz = claro || (meio && !xz);
        float i = usaLuz ? vC.x : vC.y;
        if (vC.z < 254.5) { float d = campo(vP, forma, eixo); if (d < 1.0 || (d < 1.2 && xz)) i = usaLuz ? vC.z : vC.w; }
        // volume: fundo da sombra e brilho em mais um tom pontilhado; o pé do móvel (e o canto da parede) escurece perto do chão
        int k = int(i + 0.5); vec3 c = pal[k];
        if (tom < 1.5) {
          float pe = abs(n.y) < 0.5 ? clamp(0.42 - vP.y * 1.5, 0.0, 0.42) : 0.0;
          if (b < max(pe, min(0.5, (-0.1 - v) * 0.9))) c = fundo[k]; else if (vb > 0.9 && n.y < 0.98 && b < (vb - 0.9) * 4.0) c = claroCor[k]; }
        c = enevoar(graduar(c, usaLuz, p), length(cameraPosition - vW), p);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  return MAT;
}
/** o mesmo material para móveis e pratos, com as duas faces: as malhas prontas têm face virada para dentro (mesa, pufe, vaso e baú ficavam com buracos). As paredes seguem com uma só, para a câmera ver o quarto */
let MOVEL = null;
export function materialMovel() { if (!MOVEL) { const m = materialCasa(); MOVEL = new THREE.ShaderMaterial({ uniforms: m.uniforms, vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, side: THREE.DoubleSide }); } return MOVEL; }

// ── construtor de malhas no mesmo formato (para o quarto e a casa por fora) ──
const ROT = { x: (a) => new THREE.Matrix4().makeRotationX(a), y: (a) => new THREE.Matrix4().makeRotationY(a), z: (a) => new THREE.Matrix4().makeRotationZ(a) };
const P_LISTRAS = (eixo, freq, larg, onda = 0) => [1 + 16 * eixo, freq, larg, onda, 0];
const P_PINTAS = (passo, raio, sem = 0, dens = 0.45) => [2, passo, raio, sem, dens];
const P_XADREZ = (p) => [3, p, 0, 0, 0];
const P_ANEIS = (cx, cz, f, l) => [4, cx, cz, f, l];
const P_RAIOS = (cx, cz, n, l) => [5, cx, cz, n, l];
function construtor() {
  const pos = [], cor = [], tipo = [], pad = [];
  const tri = (a, b, c, luz, som, alt, padrao, tom) => {
    for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); cor.push(luz, som, alt ? alt[0] : 255, alt ? alt[1] : 255); tipo.push((padrao ? padrao[0] : 0) + 64 * tom); pad.push(...(padrao ? padrao.slice(1) : [0, 0, 0, 0])); }
  };
  const TOM = { normal: 0, claro: 1, chapado: 2 };
  const o = {
    /** caixa centrada em c, tamanho s, matriz extra M (rotação) */
    caixa(c, s, luz, som, alt = null, padrao = null, tom = 'normal', M = null) {
      const v = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const p = new THREE.Vector3(x * s[0] / 2, y * s[1] / 2, z * s[2] / 2); if (M) p.applyMatrix4(M); v.push(p.add(new THREE.Vector3(...c))); }
      for (const [a, b, cc, d] of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) { tri(v[a], v[b], v[cc], luz, som, alt, padrao, TOM[tom]); tri(v[a], v[cc], v[d], luz, som, alt, padrao, TOM[tom]); }
      return o;
    },
    /** cilindro/cone de pé com base em c */
    cil(c, r, h, n, luz, som, alt = null, padrao = null, r2 = null, tom = 'normal', M = null, a0 = 0, arco = Math.PI * 2, tampa = true) {
      r2 ??= r; const C = new THREE.Vector3(...c), P = (a, rr, y) => { const p = new THREE.Vector3(Math.cos(a) * rr, y, Math.sin(a) * rr); if (M) p.applyMatrix4(M); return p.add(C); };
      for (let k = 0; k < n; k++) {
        const a = a0 + arco * k / n, b = a0 + arco * (k + 1) / n, A = P(a, r, 0), B = P(b, r, 0), D = P(b, r2, h), E = P(a, r2, h);
        tri(A, D, B, luz, som, alt, padrao, TOM[tom]); tri(A, E, D, luz, som, alt, padrao, TOM[tom]);   // a face olha para fora
        if (tampa) { tri(P(0, 0, 0), A, B, luz, som, alt, padrao, TOM[tom]); tri(P(0, 0, h), D, E, luz, som, alt, padrao, TOM[tom]); }
      }
      return o;
    },
    esfera(c, r, nu, nv, esc, luz, som, alt = null, padrao = null, meia = false, tom = 'normal') {
      const C = new THREE.Vector3(...c), P = (a, b) => new THREE.Vector3(Math.cos(a) * Math.cos(b) * r * esc[0], Math.sin(a) * r * esc[1], Math.cos(a) * Math.sin(b) * r * esc[2]).add(C);
      for (let i = 0; i < nv; i++) {
        const a0 = meia ? Math.PI / 2 * i / nv : Math.PI * i / nv - Math.PI / 2, a1 = meia ? Math.PI / 2 * (i + 1) / nv : Math.PI * (i + 1) / nv - Math.PI / 2;
        for (let j = 0; j < nu; j++) { const b0 = Math.PI * 2 * j / nu, b1 = Math.PI * 2 * (j + 1) / nu; tri(P(a0, b0), P(a1, b0), P(a1, b1), luz, som, alt, padrao, TOM[tom]); tri(P(a0, b0), P(a1, b1), P(a0, b1), luz, som, alt, padrao, TOM[tom]); }
      }
      return o;
    },
    geometria() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('aCor', new THREE.Float32BufferAttribute(cor, 4));
      g.setAttribute('aTipo', new THREE.Float32BufferAttribute(tipo, 1));
      g.setAttribute('aPad', new THREE.Float32BufferAttribute(pad, 4));
      alisar(g); g.computeBoundingSphere(); return g;
    },
  };
  return o;
}

/** baú de cartas: caixa de tábuas, tampa abaulada, cintas de latão que acompanham a curva, cantoneiras, fechadura, alças e uma carta escapando */
function bauDeCartas() {
  const b = construtor(), W = 1.46, F = 0.86, Y = 0.8, K = 0.44, deita = ROT.z(Math.PI / 2), arco = (x, r, h, l, s, alt = null, pad = null) => b.cil([x + h / 2, Y, 0], r, h, 10, l, s, alt, pad, null, 'normal', deita, -Math.PI / 2, Math.PI);
  b.caixa([0, 0.42, 0], [W, 0.72, F], 4, 2, [2, 1], P_LISTRAS(1, 5.5, 0.07, 0.03)); b.caixa([0, 0.06, 0], [W + 0.08, 0.12, F + 0.08], 2, 1); for (const x of [-0.6, 0.6]) for (const z of [-0.32, 0.32]) b.caixa([x, 0.02, z], [0.2, 0.09, 0.2], 2, 0);
  arco(0, K, W, 4, 2, [2, 1], P_LISTRAS(1, 7, 0.08, 0.03)); b.caixa([0, Y - 0.03, 0], [W + 0.05, 0.08, F + 0.06], 9, 4); b.caixa([0, Y + 0.025, 0], [W + 0.03, 0.05, F + 0.04], 2, 1);   // beirada de latão e a fresta da tampa
  for (const x of [-0.47, 0.47]) { arco(x, K + 0.035, 0.13, 10, 9); for (const s of [-1, 1]) b.caixa([x, 0.4, s * (F / 2 + 0.012)], [0.13, 0.76, 0.035], 10, 9); for (const a of [-1.25, -0.6, 0, 0.6, 1.25]) b.esfera([x, Y + Math.cos(a) * (K + 0.035), Math.sin(a) * (K + 0.035)], 0.03, 6, 4, [1, 1, 1], 7, 9); for (const y of [0.18, 0.4, 0.62]) b.esfera([x, y, F / 2 + 0.03], 0.03, 6, 4, [1, 1, 1], 7, 9); }
  for (const s of [-1, 1]) { for (const z of [-1, 1]) for (const y of [0.18, 0.68]) b.caixa([s * (W / 2 - 0.03), y, z * (F / 2 - 0.03)], [0.1, 0.16, 0.1], 10, 9);   // cantoneiras
    const x = s * (W / 2 + 0.02); for (const z of [-0.14, 0.14]) b.caixa([x, 0.5, z], [0.05, 0.1, 0.06], 9, 4); b.cil([x + s * 0.035, 0.45, -0.14], 0.022, 0.28, 6, 13, 5, null, null, null, 'normal', ROT.x(Math.PI / 2)); }
  b.caixa([0, 0.7, F / 2 + 0.03], [0.26, 0.3, 0.05], 10, 9); b.caixa([0, 0.7, F / 2 + 0.057], [0.2, 0.24, 0.02], 9, 4); b.esfera([0, 0.73, F / 2 + 0.07], 0.035, 8, 5, [1, 1, 0.4], 0, 0); b.caixa([0, 0.67, F / 2 + 0.07], [0.028, 0.09, 0.02], 0, 0); b.caixa([0, 0.89, F / 2 + 0.02], [0.14, 0.12, 0.05], 10, 9);
  const M = ROT.z(-0.16).multiply(ROT.x(0.12)); b.caixa([0.27, 0.72, F / 2 + 0.05], [0.24, 0.2, 0.014], 7, 6, null, null, 'normal', M); for (const s of [-1, 1]) b.caixa([0.27 + s * 0.055, 0.74 - s * 0.009, F / 2 + 0.062], [0.13, 0.012, 0.008], 6, 13, null, null, 'normal', ROT.z(-0.16 + s * 0.6)); b.esfera([0.27, 0.71, F / 2 + 0.064], 0.026, 6, 4, [1, 1, 0.5], 8, 2);   // a carta que escapou da tampa
  return b.geometria();
}
// ── os três móveis dos mistérios (misterios.js): não se vendem, só se ganham ──
const PREMIOS_CASA = {
  lampiao: { nome: 'LAMPIÃO DE NAVIO', min: [-0.62, 0, -0.5], max: [0.72, 2.62, 0.5], funcao: 'luz', geo() {
    const b = construtor(); b.cil([0, 0, 0], 0.5, 0.12, 12, 4, 2, [2, 1], P_ANEIS(0, 0, 6, 0.1)); for (let k = 0; k < 4; k++) b.cil([0, 0.12 + k * 0.085, 0], 0.4 - k * 0.055, 0.085, 11, k % 2 ? 15 : 9, 4, [4, 2], P_LISTRAS(1, 12, 0.18, 0.1));   // a base e o rolo de corda
    b.cil([0, 0.1, 0], 0.095, 2.35, 7, 4, 2, [2, 1], P_LISTRAS(1, 5, 0.09, 0.05), 0.075); b.cil([0, 2.44, 0], 0.11, 0.07, 7, 10, 9); b.esfera([0, 2.55, 0], 0.075, 7, 5, [1, 1, 1], 10, 9); for (const y of [0.9, 1.7]) b.cil([0, y, 0], 0.1, 0.05, 7, 10, 9);
    b.cil([0, 2.28, 0], 0.05, 0.55, 6, 4, 2, null, null, 0.04, 'normal', ROT.z(-Math.PI / 2)); b.cil([0.03, 1.95, 0], 0.035, 0.46, 5, 9, 4, null, null, null, 'normal', ROT.z(-0.9)); b.cil([0.46, 2.16, 0], 0.016, 0.12, 5, 6, 5);
    const x = 0.46, y = 1.42; b.cil([x, y + 0.62, 0], 0.2, 0.14, 8, 8, 2, null, null, 0.04); b.cil([x, y + 0.57, 0], 0.22, 0.05, 8, 10, 9); b.cil([x, y + 0.14, 0], 0.15, 0.43, 8, 10, 9, [7, 10], P_PINTAS(0.16, 0.05, 3, 0.5), 0.135, 'chapado'); b.cil([x, y + 0.08, 0], 0.22, 0.06, 8, 10, 9); b.cil([x, y, 0], 0.1, 0.08, 8, 9, 4, null, null, 0.16);
    b.cil([x, y + 0.16, 0.0], 0.05, 0.22, 6, 9, 8, null, null, 0.01, 'chapado'); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; b.caixa([x + Math.cos(a) * 0.175, y + 0.35, Math.sin(a) * 0.175], [0.026, 0.44, 0.026], 9, 4); } for (const s of [-1, 1]) b.esfera([x, y + 0.36, s * 0.165], 0.03, 5, 4, [1, 1, 0.5], 7, 10, null, null, false, 'chapado');
    b.caixa([-0.36, 0.44, 0.24], [0.16, 0.72, 0.035], 15, 4, [4, 2], P_LISTRAS(0, 9, 0.1, 0.04), 'normal', ROT.z(0.22)); b.caixa([-0.295, 0.2, 0.27], [0.18, 0.08, 0.04], 8, 2, null, null, 'normal', ROT.z(0.22)); return b.geometria(); } },   // a pá de remo encostada
  abajur: { nome: 'COGUMELO-ABAJUR', min: [-0.72, 0, -0.72], max: [0.72, 1.72, 0.72], funcao: 'luz', geo() {
    const b = construtor(); b.cil([0, 0, 0], 0.55, 0.09, 12, 3, 1, [1, 0], P_PINTAS(0.2, 0.07, 2)); for (let k = 0; k < 7; k++) b.esfera([Math.cos(k * 0.9) * 0.44, 0.08, Math.sin(k * 0.9) * 0.44], 0.1, 6, 4, [1.2, 0.7, 1], k % 2 ? 11 : 3, k % 2 ? 3 : 1);
    b.cil([0, 0.06, 0], 0.27, 0.92, 10, 7, 15, [15, 14], P_LISTRAS(1, 4, 0.08, 0.12), 0.2); b.cil([0, 0.34, 0], 0.285, 0.13, 10, 14, 2, [10, 9], P_LISTRAS(0, 6, 0.2)); b.caixa([0.15, 0.2, 0.27], [0.13, 0.32, 0.05], 14, 2, [10, 9], P_LISTRAS(1, 5, 0.18), 'normal', ROT.x(-0.1));   // o cachecol
    for (const s of [-1, 1]) { b.caixa([s * 0.085, 0.66, 0.222], [0.07, 0.022, 0.02], 0, 0, null, null, 'chapado', ROT.z(s * 0.3)); b.caixa([s * 0.15, 0.6, 0.2], [0.05, 0.028, 0.02], 14, 14, null, null, 'chapado'); } b.esfera([0, 0.63, 0.245], 0.045, 7, 5, [1, 1, 1], 8, 2); b.caixa([0, 0.555, 0.228], [0.06, 0.018, 0.02], 8, 2, null, null, 'chapado');
    b.cil([0, 0.95, 0], 0.26, 0.09, 12, 15, 4, [4, 2], P_RAIOS(0, 0, 14, 0.1), 0.7); b.esfera([0, 1.02, 0], 0.7, 14, 5, [1, 0.92, 1], 10, 9, [7, 10], P_PINTAS(0.42, 0.13, 5, 0.75), true, 'claro');
    for (const [x, z, h, r] of [[0.48, 0.28, 0.24, 0.13], [-0.5, 0.2, 0.17, 0.1]]) { b.cil([x, 0.05, z], 0.05, h, 6, 7, 15); b.esfera([x, 0.04 + h, z], r, 8, 3, [1, 0.8, 1], 10, 9, [7, 10], P_PINTAS(0.12, 0.035, 1), true, 'claro'); } return b.geometria(); } },
  pufe: { nome: 'PUFE DE TRICÔ', min: [-0.86, 0, -0.86], max: [0.86, 0.86, 0.86], funcao: 'sentar', geo() {
    const b = construtor(), N = 14; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2; for (let j = 0; j < 5; j++) { const e = -0.95 + j * 0.44, r = 0.5 + Math.cos(e) * 0.27, y = 0.4 + Math.sin(e) * 0.36; b.esfera([Math.cos(a + j * 0.1) * r, y, Math.sin(a + j * 0.1) * r], 0.175, 6, 4, [1, 0.72, 1], k % 7 === 3 ? 10 : 14, k % 7 === 3 ? 9 : 2, k % 7 === 3 ? null : [14, 8], k % 7 === 3 ? null : P_LISTRAS(1, 9, 0.14, 0.08)); } }   // gomos de ponto trançado
    b.cil([0, 0.05, 0], 0.62, 0.64, 14, 14, 2); b.cil([0, 0.62, 0], 0.6, 0.12, 14, 14, 8, [7, 15], P_ANEIS(0, 0, 5, 0.16), 0.42); b.esfera([0, 0.75, 0], 0.11, 8, 5, [1, 0.6, 1], 10, 9);
    for (const s of [-1, 1]) { b.cil([0.3, 0.6, -0.2], 0.022, 0.62, 5, 4, 2, null, null, null, 'normal', ROT.z(s * 0.5).multiply(ROT.x(-0.3))); } for (let k = 0; k < 5; k++) b.cil([0.5 + k * 0.045, 0.012, 0.62 + 0.05 * Math.sin(k * 2)], 0.02, 0.09, 4, 14, 8, null, null, null, 'normal', ROT.x(Math.PI / 2).multiply(ROT.z(0.8 * Math.cos(k * 2)))); return b.geometria(); } },
};
// ── relevo dos móveis: peças pequenas coladas na superfície de cada um (acha o ponto por raio na própria malha), na mesma
// malha e dentro da pegada de sempre (nem preço, nem encaixe, nem colisão mudam) ──
function criarAdorno(pos, d) {
  const b = construtor(), n = pos.length / 9, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), alvo = new THREE.Vector3(), ray = new THREE.Ray();
  const bate = (o, dir) => { ray.origin.set(...o); ray.direction.set(...dir); let m = null, dm = 1e9; for (let t = 0; t < n; t++) { const k = t * 9; A.set(pos[k], pos[k + 1], pos[k + 2]); B.set(pos[k + 3], pos[k + 4], pos[k + 5]); C.set(pos[k + 6], pos[k + 7], pos[k + 8]); if (ray.intersectTriangle(A, B, C, false, alvo)) { const q = alvo.distanceTo(ray.origin); if (q < dm) { dm = q; m = [alvo.x, alvo.y, alvo.z]; } } } return m; };
  const topo = (x, z) => bate([x, 9, z], [0, -1, 0])?.[1] ?? null, frente = (x, y) => bate([x, y, 9], [0, 0, -1])?.[2] ?? null;
  const o = { b, topo, frente, d,
    /** peça pousada em cima / presa na frente (só se ali houver móvel) */
    em(x, z, s, l, m, alt = null, pad = null) { const y = topo(x, z); if (y !== null) b.caixa([x, y + s[1] / 2 - 0.01, z], s, l, m, alt, pad); return y; },
    na(x, y, s, l, m, alt = null, pad = null, M = null) { const z = frente(x, y); if (z !== null) b.caixa([x, y, z + s[2] / 2 - 0.01], s, l, m, alt, pad, 'normal', M); return z; },
    botao(x, y, r, l, m) { const z = frente(x, y); if (z !== null) b.esfera([x, y, z], r, 6, 4, [1, 1, 0.7], l, m); },
    /** moldura em relevo na frente */
    quadro(x, y, w, h, e, l, m) { const z = frente(x, y); if (z === null) return; for (const s of [-1, 1]) { b.caixa([x, y + s * h / 2, z + 0.015], [w + e, e, 0.05], l, m); b.caixa([x + s * w / 2, y, z + 0.015], [e, h, 0.05], l, m); } },
    pes(l, m, h = 0.09) { for (const x of [d.min[0], d.max[0]]) for (const z of [d.min[2], d.max[2]]) b.caixa([x - Math.sign(x) * 0.1, h / 2, z - Math.sign(z) * 0.1], [0.17, h, 0.17], l, m); },
  };
  return o;
}
const ADORNO = {
  cama(o) {   // colcha de retalhos, almofadinha de sapo, manta dobrada e pontas torneadas
    const c = [[15, 9], [12, 1], [10, 9], [7, 6], [8, 2], [11, 3]];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) o.em(-0.66 + i * 0.44, 0.0 + j * 0.44, [0.34, 0.03, 0.34], ...c[(i * 2 + j) % 6], [7, 7], P_PINTAS(0.12, 0.03, i + j));
    const y = o.em(0, -0.42, [1.9, 0.07, 0.2], 7, 6, [12, 1], P_LISTRAS(0, 5, 0.2)); if (y !== null) for (const s of [-1, 1]) o.b.esfera([s * 0.07, y + 0.16, -0.52], 0.05, 6, 4, [1, 1, 1], 7, 6);
    if (y !== null) o.b.esfera([0, y + 0.08, -0.55], 0.14, 7, 4, [1.1, 0.8, 0.9], 11, 3);
    for (const x of [-1.06, 1.06]) { const t = o.topo(x, 1.55); if (t) o.b.esfera([x, t + 0.05, 1.55], 0.1, 6, 4, [1, 1, 1], 10, 9); }
  },
  poltrona(o) { for (const [x, y] of [[-0.35, 1.0], [0.35, 1.0], [0, 1.18]]) o.botao(x, y, 0.06, 10, 9); for (let k = 0; k < 9; k++) { const a = 0.35 + k * 0.305; o.botao(Math.cos(a) * 0.95, 0.62 + Math.sin(a) * 0.5, 0.035, 7, 6); } },
  mesa(o) {
    const y = o.topo(-0.1, 0.55); if (y === null) return; o.b.cil([-0.1, y, 0.5], 0.3, 0.02, 10, 7, 6, [14, 8], P_ANEIS(-0.1, 0.5, 5, 0.12)); o.b.cil([-0.1, y + 0.02, 0.5], 0.1, 0.22, 7, 12, 1, [7, 7], P_LISTRAS(1, 7, 0.14), 0.07);   // paninho e vasinho com flor
    o.b.cil([-0.1, y + 0.22, 0.5], 0.014, 0.18, 4, 11, 3); for (let k = 0; k < 5; k++) o.b.esfera([-0.1 + Math.cos(k * 1.257) * 0.07, y + 0.42, 0.5 + Math.sin(k * 1.257) * 0.07], 0.05, 5, 3, [1, 0.7, 1], 14, 8); o.b.esfera([-0.1, y + 0.44, 0.5], 0.04, 5, 3, [1, 1, 1], 10, 9);
    for (let k = 0; k < 14; k++) { const a = k * 0.449; o.b.caixa([Math.cos(a) * 0.985, y - 0.08, Math.sin(a) * 0.96], [0.06, 0.12, 0.06], k % 3 ? 4 : 2, 2, null, null, 'normal', ROT.y(-a)); }   // casca do toco
  },
  banco(o) { for (const [x, z] of [[0, 0], [-0.24, 0], [0.24, 0], [0, 0.24], [0, -0.24]]) { const y = o.topo(x, z); if (y !== null) o.b.esfera([x, y, z], 0.045, 6, 3, [1, 0.6, 1], 8, 2); } for (let k = 0; k < 12; k++) { const a = k * 0.5236; o.b.caixa([Math.cos(a) * 0.515, 0.74, Math.sin(a) * 0.49], [0.045, 0.045, 0.045], 10, 9); } },
  fogao(o) {
    for (let k = 0; k < 4; k++) o.botao(-0.6 + k * 0.4, 1.36, 0.075, k === 1 ? 8 : 10, k === 1 ? 2 : 9);
    const z = o.frente(-0.45, 1.16); if (z !== null) { o.b.caixa([-0.45, 1.13, z + 0.06], [0.66, 0.05, 0.05], 10, 9); }   // barra do forno
    o.quadro(-0.45, 0.72, 0.78, 0.56, 0.06, 6, 13); for (let k = 0; k < 6; k++) { const x = -0.95 + k * 0.38; o.na(x, 0.13, [0.33, 0.14, 0.05], k % 2 ? 6 : 13, 5); }
    for (const s of [-1, 1]) o.b.caixa([s * 0.92, 0.05, 0.5], [0.2, 0.12, 0.22], 0, 0); const y = o.topo(0.35, 0.35); if (y !== null) for (let k = 0; k < 6; k++) o.b.caixa([0.45 + Math.cos(k * 1.05) * 0.24, y + 0.015, 0.05 + Math.sin(k * 1.05) * 0.24], [0.08, 0.03, 0.03], 6, 5, null, null, 'normal', ROT.y(-k * 1.05));
  },
  armario(o) { for (const s of [-1, 1]) { o.quadro(s * 0.42, 1.0, 0.56, 1.3, 0.055, 4, 2); for (const y of [0.5, 1.5]) o.na(s * 0.8, y, [0.12, 0.09, 0.05], 10, 9); o.botao(s * 0.1, 1.0, 0.06, 10, 9); } o.na(0, 1.74, [1.8, 0.07, 0.05], 15, 4); o.pes(2, 1); for (let k = 0; k < 7; k++) o.na(-0.75 + k * 0.25, 0.14, [0.1, 0.1, 0.05], 9, 4); },
  estante(o) {
    for (const y of [2.42, 1.62, 0.86, 0.07]) o.na(0, y, [1.98, 0.06, 0.05], 15, 4);   // filete de cada prateleira
    for (let k = 0; k < 9; k++) for (const y of [2.18, 1.4, 0.62]) if ((k + Math.round(y * 5)) % 2) { const z = o.frente(-0.8 + k * 0.2, y); if (z !== null) o.b.caixa([-0.8 + k * 0.2, y, z], [0.1, 0.035, 0.03], 10, 9); }   // letras douradas nas lombadas
    const t = o.topo(0.6, 0); if (t !== null) { o.b.cil([0.6, t, 0], 0.13, 0.2, 7, 9, 4, null, null, 0.17); for (let k = 0; k < 7; k++) o.b.cil([0.6, t + 0.18, 0], 0.045, 0.34, 4, k % 2 ? 11 : 3, k % 2 ? 3 : 1, null, null, 0, 'normal', ROT.y(k * 0.9).multiply(ROT.z(0.55))); }   // plantinha caindo da estante
    const u = o.topo(-0.55, 0); if (u !== null) { o.b.caixa([-0.55, u + 0.05, 0], [0.5, 0.1, 0.34], 8, 2); o.b.caixa([-0.52, u + 0.14, 0.01], [0.42, 0.08, 0.3], 12, 1); }
  },
  luminaria(o) { o.b.cil([0, 0, 0], 0.34, 0.07, 9, 9, 4, [10, 9], P_ANEIS(0, 0, 8, 0.12), 0.26); o.b.cil([0, 1.4, 0], 0.5, 0.05, 9, 7, 15, null, null, 0.6, 'chapado'); o.b.cil([0.32, 1.12, 0.1], 0.012, 0.32, 4, 6, 5); o.b.esfera([0.32, 1.1, 0.1], 0.05, 6, 4, [1, 1, 1], 8, 2); for (let k = 0; k < 12; k++) { const a = k * 0.5236; o.b.caixa([Math.cos(a) * 0.72, 1.36, Math.sin(a) * 0.63], [0.05, 0.11, 0.05], 9, 4); } },
  tapete(o) { for (let k = 0; k < 10; k++) { const a = k * 0.628; o.em(Math.cos(a) * 1.12, Math.sin(a) * 1.12, [0.14, 0.02, 0.14], k % 2 ? 7 : 10, k % 2 ? 6 : 9); } },
  samambaia(o) { o.b.cil([0, 0, 0], 0.5, 0.06, 10, 15, 4, null, null, 0.54); o.b.cil([0, 0.52, 0], 0.47, 0.08, 10, 15, 9, [4, 2], P_LISTRAS(1, 6, 0.1), 0.49); for (let k = -1; k <= 1; k++) o.botao(k * 0.17, 0.34, 0.05, 7, 6); o.b.esfera([0.2, 0.62, 0.18], 0.07, 6, 4, [1, 1.2, 1], 8, 2); },
  relogio(o) {
    const y = 2.05, z = o.frente(0, y); if (z !== null) for (let k = 0; k < 12; k++) { const a = k * 0.5236, x = Math.sin(a) * 0.27, yy = y + Math.cos(a) * 0.27, q = o.frente(x, yy); if (q !== null) o.b.caixa([x, yy, q + 0.01], k % 3 ? [0.02, 0.02, 0.03] : [0.045, 0.045, 0.03], k % 3 ? 5 : 8, k % 3 ? 5 : 2); }
    o.quadro(0, 1.05, 0.5, 1.0, 0.05, 10, 9); o.b.caixa([0, 0.09, 0.02], [0.79, 0.18, 0.5], 4, 2, [2, 0], P_LISTRAS(1, 9, 0.12)); o.na(0, 1.66, [0.74, 0.05, 0.05], 10, 9); const t = o.topo(0, 0); if (t !== null) for (const s of [-1, 1]) o.b.esfera([s * 0.3, 2.42, 0.05], 0.075, 6, 4, [1, 1.3, 1], 10, 9);
  },
  guardaroupa(o) { for (const s of [-1, 1]) { o.quadro(s * 0.4, 1.6, 0.42, 0.62, 0.05, 10, 9); o.quadro(s * 0.4, 0.65, 0.52, 0.62, 0.045, 7, 6); for (const y of [0.4, 1.35, 2.2]) o.na(s * 0.76, y, [0.1, 0.08, 0.05], 10, 9); const z = o.frente(s * 0.4, 1.6); if (z !== null) for (const k of [0, 1]) o.b.caixa([s * 0.4 - 0.05 + k * 0.09, 1.62 + k * 0.05, z + 0.005], [0.035, 0.34 - k * 0.14, 0.02], 12, 12, null, null, 'normal', ROT.z(-0.6)); } o.na(0, 2.46, [1.72, 0.08, 0.05], 15, 4); o.pes(2, 1); },
  banheira(o) { for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.3, r = 0.35 + 0.3 * ((k * 7) % 3) / 2, x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r * 0.85, y = o.topo(x, z); if (y !== null && y < 1.0) o.b.esfera([x, y + 0.02, z], 0.07 + 0.03 * (k % 3), 6, 4, [1, 0.8, 1], 7, 6); } for (let k = 0; k < 16; k++) { const a = k * 0.3927, x = Math.cos(a) * 1.09, z = Math.sin(a) * 0.79, y = o.topo(x, z); if (y !== null && y < 1.05) o.b.caixa([x, y + 0.01, z], [0.07, 0.03, 0.07], 7, 15); } },
  vitrola(o) { o.quadro(0, 0.42, 0.9, 0.46, 0.05, 10, 9); for (const s of [-1, 1]) o.botao(s * 0.52, 0.72, 0.045, 10, 9); o.pes(2, 1, 0.07); o.b.cil([0.6, 0.45, 0.1], 0.02, 0.05, 5, 6, 5); const y = o.topo(-0.5, 0.42); if (y !== null) { o.b.caixa([-0.52, y + 0.02, 0.4], [0.3, 0.03, 0.22], 14, 2); o.b.caixa([-0.52, y + 0.045, 0.4], [0.1, 0.02, 0.1], 7, 6); } },
  sofa(o) { for (const x of [-0.6, 0, 0.6]) o.botao(x, 1.12, 0.05, 10, 9); o.na(0, 0.38, [2.2, 0.05, 0.05], 15, 4); for (const s of [-1, 1]) { o.botao(s * 1.08, 0.82, 0.1, 11, 3); o.botao(s * 1.08, 0.82, 0.05, 10, 9); } o.pes(15, 4, 0.08); for (let k = 0; k < 9; k++) o.na(-1 + k * 0.25, 0.27, [0.05, 0.1, 0.04], 9, 4); },
  quadro(o) { for (const x of [-0.72, 0.72]) for (const y of [0.32, 1.52]) o.botao(x, y, 0.075, 8, 2); const z = o.frente(0.1, 0.27); if (z !== null) { o.b.caixa([0.1, 0.2, z + 0.04], [0.9, 0.05, 0.1], 4, 2); for (let k = 0; k < 4; k++) o.b.caixa([-0.18 + k * 0.17, 0.25, z + 0.04], [0.09, 0.06, 0.07], [8, 10, 12, 11][k], [2, 9, 1, 3][k]); } },
  rede(o) { for (let k = 0; k < 9; k++) { const x = -1.1 + k * 0.275; for (const s of [-1, 1]) { const y = o.topo(x, s * 0.4); if (y !== null) o.b.caixa([x, y - 0.1, s * 0.44], [0.035, 0.18, 0.03], 7, 6); } } for (const s of [-1, 1]) for (const y of [0.35, 1.45]) o.b.caixa([s * 1.53, y, 0], [0.17, 0.05, 0.17], 10, 9); },
};
const REDONDO = new Set(['poltrona', 'mesa', 'banco', 'luminaria', 'samambaia', 'banheira', 'vitrola']);   // sombra oval
function enriquecer(id, g, d) {
  const o = criarAdorno(g.attributes.position.array, d); ADORNO[id]?.(o);
  // sombra de contato: mancha pontilhada no chão em volta do móvel, mais fechada perto dele
  const cx = (d.min[0] + d.max[0]) / 2, cz = (d.min[2] + d.max[2]) / 2, hx = (d.max[0] - d.min[0]) / 2 + 0.34, hz = (d.max[2] - d.min[2]) / 2 + 0.34;
  if (id !== 'tapete') o.b.caixa([cx, 0.022, cz], [hx * 2, 0.002, hz * 2], 2, REDONDO.has(id) ? 0 : 1, null, [6, cx, cz, hx, hz]);
  const e = o.b.geometria();
  for (const [nome, it] of [['position', 3], ['aCor', 4], ['aTipo', 1], ['aPad', 4]]) { const a = g.attributes[nome].array, b = e.attributes[nome].array, s = new Float32Array(a.length + b.length); s.set(a); s.set(b, a.length); g.setAttribute(nome, new THREE.BufferAttribute(s, it)); }
  return g;
}

// ── casa por fora (no vale) ── a de pedra é a de sempre; as outras fachadas estão em moradia.js. Colisão e porta não mudam
const TOOLS = { ROT, LISTRAS: P_LISTRAS, PINTAS: P_PINTAS, XADREZ: P_XADREZ, ANEIS: P_ANEIS, RAIOS: P_RAIOS };
function casaDeFora(cena, col) {
  const { x, z } = CASA_SAPO, y = altura(x, z), fr = Math.atan2(-12 - x, 23.5 - z), M = ROT.y(fr);   // porta virada para o correio
  const F = (fx, fy, fz) => { const v = new THREE.Vector3(fx, fy, fz).applyMatrix4(M); return [v.x, v.y, v.z]; }, prontas = {};
  /** a fachada: { pedras (no mundo, só a de pedra tem), casa (em volta do centro) } */
  const fachada = (id) => { if (prontas[id]) return prontas[id]; const b = construtor(); let pedras = null; if (id === 'pedra') pedras = casinhaDePedra(b); else FORA[id](b, F, M, ferramentas(TOOLS, fr)); quintal(b); return (prontas[id] = { pedras, casa: b.geometria() }); };
  function casinhaDePedra(b) {
  // paredes redondas de pedra (anéis de pedras) com barra de madeira
  // (pedra por pedra, em fiadas desencontradas, com reboco claro por trás: parede grossa e fechada de qualquer ângulo)
  const pcs = [], sorte = rng(77), RP = 2.2, NF = 7, HF = 2.3 / NF;
  pcs.push(peca(new THREE.CylinderGeometry(RP - 0.12, RP - 0.12, 2.5, 20), mat4(x, y + 1.0, z), R.nuvemSeca, R.nuvemSeca));   // reboco (miolo)
  for (let f = 0; f < NF; f++) {
    const n = 18, off = (f % 2) * Math.PI / n;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + off + (sorte() - 0.5) * 0.04, w = 2 * Math.PI * RP / n * (0.86 + sorte() * 0.1);
      const hh = HF * (0.82 + sorte() * 0.12), px = x + Math.sin(a) * RP, pz = z + Math.cos(a) * RP;
      { let dd = a - fr; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); if (Math.abs(dd) < 0.3 && f < 6) continue; }   // vão da porta
      pcs.push(peca(new THREE.BoxGeometry(w, hh, 0.26 + sorte() * 0.06), mat4(px, y - 0.2 + (f + 0.5) * HF, pz, a + (sorte() - 0.5) * 0.06, 1, 1, 1, (sorte() - 0.5) * 0.06, 0), (k + f) % 4 === 0 ? R.rocha : R.pedra, (k + f) % 4 === 0 ? R.rocha : R.pedra));
      if (sorte() < 0.12) pcs.push(peca(new THREE.BoxGeometry(w * 0.6, 0.05, 0.3), mat4(px, y - 0.2 + (f + 1) * HF - 0.02, pz, a), R.musgo, R.musgo));
    }
  }
  // cinta de madeira no alto da parede
  for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; pcs.push(peca(new THREE.BoxGeometry(2 * Math.PI * (RP + 0.04) / 20 + 0.02, 0.2, 0.3), mat4(x + Math.sin(a) * (RP + 0.04), y + 2.15, z + Math.cos(a) * (RP + 0.04), a), R.tabua, R.tabua)); }
  // janelas: moldura, vidro com cortina e floreira, assentadas reto na parede (de frente para fora)
  for (const sj of [-1, 1]) {
    const a = fr + sj * 0.62, rr = RP + 0.17, px = x + Math.sin(a) * rr, pz = z + Math.cos(a) * rr, J = (dx, dy, dz) => {
      const c = Math.cos(a), s2 = Math.sin(a); return [px + dx * c + dz * s2, y + dy, pz - dx * s2 + dz * c]; };
    const B = (w, h, d, [qx, qy, qz], r) => pcs.push(peca(new THREE.BoxGeometry(w, h, d), mat4(qx, qy, qz, a), r, r));
    B(0.72, 0.62, 0.08, J(0, 1.35, 0), R.janela);
    B(0.84, 0.09, 0.12, J(0, 1.7, 0.03), R.tronco); B(0.84, 0.09, 0.12, J(0, 1.0, 0.03), R.tronco);
    B(0.09, 0.7, 0.12, J(-0.4, 1.35, 0.03), R.tronco); B(0.09, 0.7, 0.12, J(0.4, 1.35, 0.03), R.tronco); B(0.05, 0.62, 0.1, J(0, 1.35, 0.04), R.tronco);
    B(0.26, 0.5, 0.04, J(-0.2, 1.4, 0.06), R.flRosa); B(0.26, 0.5, 0.04, J(0.2, 1.4, 0.06), R.flRosa);   // cortininhas
    B(0.8, 0.16, 0.2, J(0, 0.88, 0.1), R.madeira);
    for (let k = 0; k < 4; k++) B(0.12, 0.12, 0.12, J(-0.27 + k * 0.18, 1.02, 0.1), [R.flVermelha, R.flAmarela, R.flBranca, R.flRosa][k]);
  }
  // telhado de folha (cone largo) com veias, e um cabinho torto no topo
  b.cil([0, 2.3, 0], 2.9, 1.9, 12, 11, 3, [3, 1], P_RAIOS(0, 0, 12, 0.07), 0.15);
  b.cil([0, 4.1, 0], 0.12, 0.55, 5, 4, 2, null, null, 0.06, 'normal', ROT.z(0.4));
  // chaminé de pedra
  b.caixa([1.1, 3.0, -0.8], [0.5, 1.6, 0.5], 6, 5, [13, 5], P_PINTAS(0.2, 0.08, 5, 0.3));
  b.caixa([1.1, 3.85, -0.8], [0.62, 0.12, 0.62], 5, 0);
  // porta verde redonda em cima, com maçaneta, degrau e janelas de vidro com cortina
  b.caixa(F(0, 0.75, 2.12), [0.95, 1.5, 0.12], 11, 3, [3, 1], P_LISTRAS(0, 7, 0.08), 'normal', M);
  b.cil(F(0, 1.5, 2.06), 0.475, 0.12, 8, 11, 3, null, null, null, 'normal', new THREE.Matrix4().multiplyMatrices(M, ROT.x(Math.PI / 2)), 0, Math.PI);
  b.esfera(F(0.3, 0.75, 2.2), 0.06, 5, 3, [1, 1, 1], 10, 9);
  b.caixa(F(0, 0.06, 2.45), [1.3, 0.12, 0.6], 6, 5, [7, 6], P_XADREZ(0.15), 'normal', M);
  for (const k of [-1, 0, 1]) b.caixa(F(k * 0.3, 0.72, 2.185), [0.04, 1.3, 0.02], 3, 1, null, null, 'normal', M); for (const yy of [0.35, 1.2]) b.caixa(F(-0.27, yy, 2.2), [0.38, 0.07, 0.03], 10, 9, null, null, 'normal', M);   // tábuas e dobradiças da porta
  return juntar(pcs);
  }
  function quintal(b) {   // o que toda casa tem na frente
  // caixa de correio do sapo com coração e bandeirinha, e uma placa "CASA DO CARTEIRO"
  b.cil(F(1.9, 0, 3.0), 0.06, 1.0, 5, 4, 2);
  b.caixa(F(1.9, 1.1, 3.0), [0.36, 0.32, 0.55], 8, 2, [7, 14], P_PINTAS(0.12, 0.04, 1), 'normal', M);
  b.cil(F(1.9, 1.26, 2.725), 0.18, 0.55, 8, 8, 2, [14, 2], P_PINTAS(0.12, 0.04, 1), null, 'normal', new THREE.Matrix4().multiplyMatrices(M, ROT.x(Math.PI / 2)), Math.PI, Math.PI);   // tampa redonda
  b.caixa(F(1.9, 1.18, 3.285), [0.22, 0.05, 0.03], 1, 0, null, null, 'normal', M); for (const s of [-1, 1]) b.caixa(F(1.9 + s * 0.035, 1.08, 3.285), [0.09, 0.09, 0.03], 14, 14, null, null, 'normal', new THREE.Matrix4().multiplyMatrices(M, ROT.z(0.78))); b.caixa(F(1.9, 1.045, 3.285), [0.09, 0.09, 0.03], 14, 14, null, null, 'normal', new THREE.Matrix4().multiplyMatrices(M, ROT.z(0.78)));   // fenda e coração
  for (const s of [-1, 1]) { b.caixa(F(-2.1, 0.95 + s * 0.175, 2.7), [0.8, 0.045, 0.1], 4, 2, null, null, 'normal', M); b.caixa(F(-2.1 + s * 0.375, 0.95, 2.7), [0.045, 0.39, 0.1], 4, 2, null, null, 'normal', M); }   // moldura da placa
  for (const [yy, ll] of [[1.02, 0.42], [0.94, 0.3], [0.86, 0.36]]) b.caixa(F(-2.1, yy, 2.735), [ll, 0.03, 0.02], 2, 1, null, null, 'normal', M);
  b.caixa(F(2.1, 1.25, 3.05), [0.04, 0.3, 0.14], 10, 9, null, null, 'normal', M);
  b.cil(F(-2.1, 0, 2.7), 0.05, 0.9, 5, 4, 2);
  b.caixa(F(-2.1, 0.95, 2.7), [0.75, 0.35, 0.06], 15, 9, [4, 2], P_LISTRAS(1, 14, 0.15), 'normal', M);
  // vasinhos de flor na porta e uma moita redonda
  for (const s of [-1, 1]) { b.cil(F(s * 0.85, 0, 2.55), 0.18, 0.3, 6, 9, 4, null, null, 0.22); b.esfera(F(s * 0.85, 0.42, 2.55), 0.2, 6, 3, [1, 1, 1], s > 0 ? 14 : 10, 2, [7, 15], P_PINTAS(0.08, 0.03, s)); }
  }
  const p0 = fachada('pedra'), mp = new THREE.Mesh(p0.pedras, materialMundo()), m = new THREE.Mesh(p0.casa, materialCasa()); m.position.set(x, y, z); cena.add(mp); cena.add(m);
  // o telhado de cada fachada, pela distância do centro: cone de folha, chapéu de cogumelo, bule com tampa e cúpula
  const cupula = (c, r, h) => (d) => (d < r ? c + h * Math.sqrt(1 - (d / r) ** 2) : -Infinity), tampa = cupula(2.66, 1.28, 0.74), louca = cupula(1.32, 2.3, 1.54), TETO = { pedra: (d) => (d < 2.9 ? 4.2 - 1.9 * Math.max(0, d - 0.15) / 2.75 : -Infinity), cogumelo: cupula(2.4, 3.05, 2.01), bule: (d) => Math.max(tampa(d), louca(d)), observatorio: cupula(2.62, 2.2, 2.02) };
  const chamine = col.adicionar({ x: x + 1.1, z: z - 0.8, r: 0.36, base: y + 2.2, topo: y + 3.9, tipo: 'chamine' });   // só a casa de pedra tem
  let teto = TETO.pedra; col.telhado({ x, z, r: 3.05, base: y + 2.2, sup: (px, pz) => y + teto(Math.hypot(px - x, pz - z)) }); col.adicionar({ x, z, r: 2.25, base: y - 0.5, topo: y + 2.2, tipo: 'casa' }); col.adicionar({ x, z, r: 1.1, base: y + 2, topo: y + 2.75, tipo: 'miolo' });
  const porta = { x: x + Math.sin(fr) * 2.9, z: z + Math.cos(fr) * 2.9 }, cx = F(1.9, 0, 3.0);
  col.adicionar({ x: x + cx[0], z: z + cx[2], r: 0.2, base: y, topo: y + 1.3, tipo: 'caixa' });
  return { porta, frente: fr, y, fachada, usar(id) { teto = TETO[id] ?? TETO.pedra; chamine.topo = teto === TETO.pedra ? y + 3.9 : -99; const f = fachada(id); mp.visible = !!f.pedras; m.geometry = f.casa; } };
}

// ── quarto por dentro (cena própria, chão plano em SALA) ──
/** o quarto de cada casa: mesmas medidas, com as cores e o desenho do papel do catálogo */
function paredes(id) {
  const { w, d } = SALA, H = 3.0, b = construtor(), Q = MORADIAS[id].dentro, noite = Q.janela === 'noite', [l0, l1, l2, l3] = Q.lambri, [p0, p1, p2, p3] = Q.papel, [c0, c1, c2, c3] = Q.cortina, papel = Q.desenho === 'xadrez' ? P_XADREZ(0.3) : Q.desenho === 'estrelas' ? P_PINTAS(0.42, 0.045, 5, 0.42) : P_PINTAS(0.35, 0.07, 2, 0.15);
  // piso de tábuas (veio ao longo de x, emendas a cada 0,5 m)
  b.caixa([0, -0.1, 0], [w, 0.2, d], Q.piso[0], Q.piso[1], [Q.piso[2], Q.piso[3]], P_LISTRAS(2, 6, 0.045, 0.03));   // veio discreto: quem aparece são os móveis
  for (let zz = -d / 2 + 0.5; zz < d / 2; zz += 0.5) b.caixa([0, 0.002, zz], [w, 0.004, 0.03], Q.piso[1], Q.piso[1]);
  // paredes: rodapé de madeira, lambri listrado e papel de parede pêssego de bolinhas rosa
  const parede = (c, s) => {
    b.caixa([c[0], 0.6, c[2]], [s[0], 1.2, s[2]], l0, l1, [l2, l3], P_LISTRAS(s[0] > s[2] ? 0 : 2, 5, 0.06));
    b.caixa([c[0], 1.2 + (H - 1.2) / 2, c[2]], [s[0], H - 1.2, s[2]], p0, p1, [p2, p3], papel);
    b.caixa([c[0], 1.22, c[2]], [s[0] + 0.04, 0.08, s[2] + 0.12], ...Q.friso);
    b.caixa([c[0], H + 0.05, c[2]], [s[0] + 0.1, 0.12, s[2] + 0.16], l0, l1);
  };
  parede([0, 0, -d / 2 - 0.1], [w + 0.4, H, 0.2]);
  parede([-w / 2 - 0.1, 0, 0], [0.2, H, d]);
  parede([w / 2 + 0.1, 0, 0], [0.2, H, d]);
  // janela redonda no fundo: céu e o morro do vale lá fora, com cortininhas
  b.cil([0.9, 1.8, -d / 2 + 0.01], 0.55, 0.04, 10, noite ? 1 : 12, noite ? 1 : 12, noite ? [10, 10] : [7, 7], noite ? P_PINTAS(0.16, 0.03, 7, 0.4) : P_PINTAS(0.25, 0.08, 7, 0.6), null, 'chapado', ROT.x(Math.PI / 2));
  if (noite) b.cil([1.05, 1.95, -d / 2 + 0.045], 0.17, 0.02, 10, 7, 7, null, null, null, 'chapado', ROT.x(Math.PI / 2));
  b.cil([0.9, 1.6, -d / 2 + 0.03], 0.5, 0.03, 10, noite ? 3 : 11, noite ? 3 : 11, null, null, null, 'chapado', ROT.x(Math.PI / 2), Math.PI, Math.PI);
  b.cil([0.9, 1.8, -d / 2 + 0.02], 0.62, 0.06, 10, 4, 2, null, null, 0.62, 'normal', ROT.x(Math.PI / 2), 0, Math.PI * 2, false);
  for (const s of [-1, 1]) b.caixa([0.9 + s * 0.55, 1.95, -d / 2 + 0.08], [0.32, 0.75, 0.04], c0, c1, [c2, c3], P_PINTAS(0.1, 0.03, s));
  // quadro de cortiça com cartas presas na parede esquerda
  b.caixa([-w / 2 + 0.02, 1.85, -1.4], [0.06, 0.7, 1.1], 9, 4, [4, 2], P_PINTAS(0.06, 0.02, 4, 0.2));
  for (const [zz, yy, c] of [[-1.7, 1.95, 7], [-1.3, 1.75, 15], [-1.05, 2.0, 7]]) b.caixa([-w / 2 + 0.06, yy, zz], [0.02, 0.22, 0.3], c, 6);
  // vigas do teto que aparecem na beira
  for (const xx of [-2.5, 0, 2.5]) b.caixa([xx, H - 0.1, -d / 2 + 0.6], [0.18, 0.18, 1.2], l0, l1, [l2, l3], P_LISTRAS(2, 6, 0.06));
  DENTRO[Q.extra]?.(b, TOOLS, w, -d / 2, H); return b.geometria();
}
function quarto(cena) {
  const { d } = SALA, prontos = {}, geo = (id) => (prontos[id] ??= paredes(id)), m = new THREE.Mesh(geo('pedra'), materialCasa()); m.position.set(SALA.x, SALA.y, SALA.z); cena.add(m);
  // capacho na porta (frente, no meio): é por ali que o sapo sai
  const c = construtor(); c.caixa([0, 0.01, 0], [1.2, 0.02, 0.6], 8, 2, [10, 9], P_LISTRAS(0, 8, 0.15));
  const cap = new THREE.Mesh(c.geometria(), materialCasa()); cap.position.set(SALA.x, SALA.y, SALA.z + d / 2 - 0.35); cena.add(cap);
  return { geo, usar(id) { m.geometry = geo(id); } };
}

export async function criarCasa(cena, col) {
  const idx = await buscar('assets/casa.json');
  const buf = await buscar('assets/casa.bin', 'arrayBuffer');
  const N = idx._.vertices;
  const P = new Float32Array(buf, idx._.pos, N * 3), D = new Float32Array(buf, idx._.pad, N * 4);
  const A = new Uint8Array(buf, idx._.cor, N * 4), T = new Uint8Array(buf, idx._.tipo, N);
  const info = {};
  for (const it of idx.moveis) info[it.id] = { ...it, grupo: 'movel' };
  for (const it of idx.comidas) info[it.id] = { ...it, grupo: 'comida' };
  for (const [id, { geo: _, ...d }] of Object.entries(PREMIOS_CASA)) info[id] = { id, ...d, preco: 0, grupo: 'movel', premio: true };
  const geos = {}; let servindo = null, cardapio = null;
  // prato das míticas (comidas.js): a mesma malha com outra tinta e o enfeite do tema espetado em cima, na altura certa de cada prato
  const TOPOS = {
    chama: (b, x, y, z) => { b.cil([x, y - 0.04, z], 0.075, 0.09, 8, 8, 2, null, null, 0.1).cil([x, y + 0.05, z], 0.1, 0.24, 8, 9, 8, null, null, 0, 'claro').cil([x, y + 0.02, z + 0.045], 0.06, 0.16, 6, 10, 9, null, null, 0, 'chapado'); },
    planeta: (b, x, y, z) => { b.cil([x, y - 0.05, z], 0.014, 0.24, 5, 6, 13).esfera([x, y + 0.25, z], 0.1, 12, 8, [1, 1, 1], 9, 4, [10, 9], P_LISTRAS(1, 9, 0.3)).cil([x, y + 0.24, z], 0.19, 0.016, 18, 14, 13, null, null, null, 'normal', ROT.x(0.35)); },
    estrela: (b, x, y, z) => { b.cil([x, y - 0.05, z], 0.012, 0.16, 5, 6, 13); for (let k = 0; k < 5; k++) b.cil([x, y + 0.17, z], 0.05, 0.12, 4, 10, 9, null, null, 0, 'claro', ROT.z(k * 1.2566)); },
    cereja: (b, x, y, z) => { for (const s of [-1, 1]) b.esfera([x + s * 0.07, y + 0.05, z], 0.08, 10, 7, [1, 1, 1], 8, 2).cil([x + s * 0.06, y + 0.11, z], 0.01, 0.17, 5, 11, 3, null, null, null, 'normal', ROT.z(s * 0.36)); b.esfera([x + 0.05, y + 0.27, z], 0.08, 8, 5, [1, 0.25, 0.55], 11, 3); },
    flor: (b, x, y, z) => { for (let k = 0; k < 5; k++) { const a = k * 1.2566; b.esfera([x + Math.cos(a) * 0.06, y + 0.02, z + Math.sin(a) * 0.06], 0.05, 8, 5, [1, 0.45, 1], 14, 8); } b.esfera([x, y + 0.035, z], 0.035, 8, 5, [1, 0.8, 1], 10, 9); },
  };
  function pratoMitico(id) {
    const k = `${servindo}-${id}`; if (geos[k]) return geos[k]; const s = servindo; servindo = null; const base = geo(id); servindo = s; const p = base.attributes.position, d = info[id], extra = [];
    // altura do prato debaixo de cada enfeite: o triângulo mais alto naquele ponto
    const alto = (x, z) => { let m = null; for (let i = 0; i < p.count; i += 3) { const ax = p.getX(i), az = p.getZ(i), bx = p.getX(i + 1), bz = p.getZ(i + 1), cx = p.getX(i + 2), cz = p.getZ(i + 2), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue; const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / D, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = u * p.getY(i) + v * p.getY(i + 1) + (1 - u - v) * p.getY(i + 2); if (m === null || y > m) m = y; } return m; };
    const X = (d.min[0] + d.max[0]) / 2, Z = (d.min[2] + d.max[2]) / 2, L = Math.min(d.max[0] - d.min[0], d.max[2] - d.min[2]);
    for (const [q, u, v] of cardapio.topo) { const x = X + u * L, z = Z + v * L, y = alto(x, z); if (y === null) continue; const b = construtor(); TOPOS[q](b, 0, 0, 0); const e = b.geometria(), k = u || v ? 1.25 : 1.9; e.scale(k, k, k).translate(x, y, z); extra.push(e); }
    const g = new THREE.BufferGeometry(), cor = base.attributes.aCor.array.map((c) => cardapio.tinta[c] ?? c);
    for (const [n, it] of [['position', 3], ['aCor', 4], ['aTipo', 1], ['aPad', 4]]) { const a = n === 'aCor' ? cor : base.attributes[n].array, l = extra.map((e) => e.attributes[n].array), t = new Float32Array(l.reduce((s, c) => s + c.length, a.length)); let o = a.length; t.set(a); for (const c of l) { t.set(c, o); o += c.length; } g.setAttribute(n, new THREE.BufferAttribute(t, it)); }
    alisar(g); g.computeBoundingSphere(); return (geos[k] = g);
  }
  /** liga (ou desliga, com null) o cardápio de uma mítica: desenho e nome dos pratos */
  function servir(id, C) { servindo = id; cardapio = C; previa.id = null; for (const d of Object.values(info)) if (d.grupo === 'comida') { d.nomeDeSempre ??= d.nome; d.nome = C?.pratos[d.id] ?? d.nomeDeSempre; } }
  function geo(id) {
    if (servindo && info[id].grupo === 'comida') return pratoMitico(id);
    if (geos[id]) return geos[id];
    const d = info[id], g = id === 'bau' ? bauDeCartas() : d.premio ? PREMIOS_CASA[id].geo() : new THREE.BufferGeometry(), a = d.off, n = d.n;
    if (id !== 'bau' && !d.premio) {
    g.setAttribute('position', new THREE.BufferAttribute(P.slice(a * 3, (a + n) * 3), 3));
    g.setAttribute('aCor', new THREE.BufferAttribute(Float32Array.from(A.subarray(a * 4, (a + n) * 4)), 4));
    g.setAttribute('aTipo', new THREE.BufferAttribute(Float32Array.from(T.subarray(a, a + n)), 1));
    g.setAttribute('aPad', new THREE.BufferAttribute(D.slice(a * 4, (a + n) * 4), 4));
    }
    if (d.grupo === 'movel') enriquecer(id, g, d);
    alisar(g); g.computeBoundingSphere(); return (geos[id] = g);
  }
  const fora = casaDeFora(cena, col);
  // quarto: cena separada (o sapo é levado para ela ao entrar)
  const sala = new THREE.Scene(); sala.background = corCrua(0);
  const dentro = quarto(sala);
  const partSala = criarParticulas(sala, (x, z) => altura(x, z));
  // sombra redonda do sapo no quarto (pontilhada)
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.42, 10), new THREE.MeshBasicMaterial({ color: corCrua(0), transparent: true, opacity: 0.45, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sala.add(sombra);

  // ── móveis no quarto: lista [{ id, x, z, r }] em coordenadas do quarto (centro 0,0), r em quartos de volta ──
  let colSala = criarColisao(), malhas = [];
  const grupo = new THREE.Group(); sala.add(grupo);
  /** pegada do móvel (largura em x, fundo em z) já girado, em metros */
  function pegada(id, r = 0) {
    const d = info[id], sx = (d.max[0] - d.min[0]) * ESC_MOVEL, sz = (d.max[2] - d.min[2]) * ESC_MOVEL;
    return r % 2 ? [sz, sx] : [sx, sz];
  }
  const centro = (id) => { const d = info[id]; return [(d.max[0] + d.min[0]) / 2 * ESC_MOVEL, (d.max[2] + d.min[2]) / 2 * ESC_MOVEL]; };
  /** malha de um móvel no lugar (x, z do quarto, r giros de 90°) */
  function malhaMovel(id, x, z, r) {
    const m = new THREE.Mesh(geo(id), materialMovel());
    m.scale.setScalar(ESC_MOVEL); m.rotation.y = -r * Math.PI / 2;
    const [cx, cz] = centro(id), a = -r * Math.PI / 2, ox = cx * Math.cos(a) + cz * Math.sin(a), oz = -cx * Math.sin(a) + cz * Math.cos(a);
    m.position.set(SALA.x + x - ox, SALA.y, SALA.z + z - oz); return m;
  }
  const PLANOS = new Set(['tapete']);
  function colisores(it) {
    if (PLANOS.has(it.id)) return [];
    const [sx, sz] = pegada(it.id, it.r), d = info[it.id], topo = SALA.y + d.max[1] * ESC_MOVEL, lista = [];
    const longo = Math.max(sx, sz), curto = Math.max(0.25, Math.min(sx, sz)), n = Math.max(1, Math.round(longo / curto));
    for (let k = 0; k < n; k++) {
      const f = n === 1 ? 0 : (k / (n - 1) - 0.5) * (longo - curto);
      lista.push({ x: SALA.x + it.x + (sx >= sz ? f : 0), z: SALA.z + it.z + (sx >= sz ? 0 : f), r: curto / 2 * 0.92, base: SALA.y - 0.2, topo, tipo: 'movel', movel: it });
    }
    return lista;
  }
  function montar(lista) {
    for (const m of malhas) grupo.remove(m); malhas = [];
    colSala = criarColisao();
    for (const it of lista) { const m = malhaMovel(it.id, it.x, it.z, it.r); m.userData.it = it; grupo.add(m); malhas.push(m); for (const c of colisores(it)) colSala.adicionar(c); }
  }
  /** cabe ali? dentro do quarto, longe do capacho da porta e sem sobrepor outro (tapete aceita coisas por cima) */
  function cabe(lista, it, ignorar = null) {
    const [sx, sz] = pegada(it.id, it.r), hw = SALA.w / 2, hd = SALA.d / 2;
    if (Math.abs(it.x) + sx / 2 > hw + 0.01 || Math.abs(it.z) + sz / 2 > hd + 0.01) return false;
    if (!PLANOS.has(it.id) && Math.abs(it.x) < 0.6 + sx / 2 && it.z + sz / 2 > hd - 0.7) return false;   // não tapa a porta
    for (const o of lista) {
      if (o === ignorar || PLANOS.has(o.id) !== PLANOS.has(it.id)) continue;
      const [ox, oz] = pegada(o.id, o.r);
      if (Math.abs(o.x - it.x) < (ox + sx) / 2 - 0.02 && Math.abs(o.z - it.z) < (oz + sz) / 2 - 0.02) return false;
    }
    return true;
  }
  /** encaixa (x, z) na grade de 0,5 m pela borda do móvel */
  function encaixar(id, r, x, z) {
    const [sx, sz] = pegada(id, r), q = (v, s) => Math.round((v - s / 2) / GRADE) * GRADE + s / 2;
    return [q(x, sx), q(z, sz)];
  }
  // fantasma do móvel carregado
  const fantasma = new THREE.Mesh(new THREE.BufferGeometry(), materialMovel().clone()); fantasma.material.uniforms.fantasma = { value: 1 }; fantasma.visible = false; sala.add(fantasma);
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
  marca.rotation.x = -Math.PI / 2; marca.visible = false; sala.add(marca);
  function mostrarFantasma(it, ok) {
    if (!it) { fantasma.visible = marca.visible = false; return; }
    const m = malhaMovel(it.id, it.x, it.z, it.r); fantasma.geometry = geo(it.id); fantasma.position.copy(m.position); fantasma.rotation.copy(m.rotation); fantasma.scale.copy(m.scale); fantasma.position.y += 0.08;
    fantasma.visible = true;
    const [sx, sz] = pegada(it.id, it.r); marca.scale.set(sx, sz, 1); marca.position.set(SALA.x + it.x, SALA.y + 0.012, SALA.z + it.z); marca.material.color.copy(corCrua(ok ? 11 : 8)); marca.visible = true;
  }
  // prévia 3D (cartão do catálogo, da cozinha): cena própria com a peça girando
  const previa = { cena: new THREE.Scene(), camera: new THREE.PerspectiveCamera(30, 1, 0.1, 50), malha: new THREE.Mesh(new THREE.BufferGeometry(), materialMovel()), id: null };
  previa.cena.background = corCrua(1); previa.cena.add(previa.malha);
  // o bloquinho de terra e capim das lições: tudo o que aparece numa vitrine fica em cima de um
  const q0 = (g, m, r) => peca(g, m, r), bloq = (L, tufos) => { const l = [q0(new THREE.BoxGeometry(L, 0.3, L), mat4(0, -0.24, 0), R.terra), q0(new THREE.BoxGeometry(L * 0.86, 0.14, L * 0.86), mat4(0, -0.44, 0), R.terra), q0(new THREE.BoxGeometry(L + 0.04, 0.09, L + 0.04), mat4(0, -0.045, 0), R.capimVivo)]; for (let k = 0; k < tufos; k++) { const a = k % 4, u = ((k * 37) % 10 / 10 - 0.45) * L * 0.8, v = L * 0.45; for (const j of [0, 1, 2]) l.push(q0(new THREE.ConeGeometry(0.03 * L, (0.1 + 0.04 * j) * L, 3), mat4((a < 2 ? (a ? v : -v) : u) + (j - 1) * 0.04 * L, 0.04 * L, (a < 2 ? u : a === 2 ? v : -v) + (j % 2) * 0.03 * L, k + j), j === 1 ? R.capimPonta : R.capimMeio)); } const m = new THREE.Mesh(juntar(l), materialMundo()); m.visible = false; m.frustumCulled = false; previa.cena.add(m); return m; };
  previa.base = null; previa.basePe = null; const chao = (y, a) => { const b = previa.base ??= bloq(2, 9); b.visible = true; b.position.set(0, y, 0); b.rotation.y = a; if (previa.basePe) previa.basePe.visible = false; };
  /** o bloquinho debaixo do sapo da vitrine, nos pés dele */
  previa.sobBicho = (x, y, z) => { const b = previa.basePe ??= bloq(1.1, 9); b.visible = true; b.position.set(x, y, z); if (previa.base) previa.base.visible = false; };
  previa.mostrar = (id, t) => {
    previa.malha.material = matCasa;
    if (id !== previa.id) {
      previa.id = id; previa.malha.geometry = geo(id); const d = info[id];
      const tam = Math.max(d.max[0] - d.min[0], d.max[1] - d.min[1], d.max[2] - d.min[2]);
      previa.malha.scale.setScalar(1.75 / tam); previa.cy = (d.max[1] + d.min[1]) / 2 * 1.75 / tam; previa.cx = (d.max[0] + d.min[0]) / 2 * 1.75 / tam; previa.cz = (d.max[2] + d.min[2]) / 2 * 1.75 / tam; previa.pe = -(d.max[1] - d.min[1]) / 2 * 1.75 / tam;
    }
    const a = t * 0.8; previa.malha.rotation.y = a;
    previa.malha.position.set(-(previa.cx * Math.cos(a) + previa.cz * Math.sin(a)), -previa.cy, -(-previa.cx * Math.sin(a) + previa.cz * Math.cos(a)));
    chao(previa.pe, a); previa.camera.position.set(0, 2.1, 5.0); previa.camera.lookAt(0, -0.2, 0);
  };
  /** o mesmo giro para uma geometria de fora do catálogo (peixes) */
  const matCasa = previa.malha.material; let matSolto = null;
  // uma casa inteira na vitrine, por fora ou por dentro: as mesmas malhas do vale e do quarto, em miniatura
  let maquete = null; previa.mostrarCasa = (id, porDentro, t) => {
    const E = 0.36, { x, z } = CASA_SAPO; if (!maquete) { maquete = { g: new THREE.Group(), pedras: new THREE.Mesh(new THREE.BufferGeometry(), materialMundo()) }; maquete.pedras.position.set(-x, -fora.y, -z); maquete.g.add(maquete.pedras); maquete.g.scale.setScalar(E); previa.cena.add(maquete.g); }
    const f = fora.fachada(id), a = porDentro ? 0.42 * Math.sin(t * 0.5) : -fora.frente + 0.35 + 0.55 * Math.sin(t * 0.45), y = porDentro ? -0.62 : -0.95; previa.malha.material = matCasa; previa.id = 'casa'; previa.malha.geometry = porDentro ? dentro.geo(id) : f.casa; previa.malha.scale.setScalar(E); previa.malha.rotation.y = a; previa.malha.position.set(0, y, 0);
    maquete.g.visible = !porDentro && !!f.pedras; if (maquete.g.visible) maquete.pedras.geometry = f.pedras; maquete.g.position.set(0, y, 0); maquete.g.rotation.y = a; if (previa.base) previa.base.visible = false; if (previa.basePe) previa.basePe.visible = false;
    if (!porDentro) { chao(y, a); } previa.camera.position.set(0, porDentro ? 3.2 : 1.5, porDentro ? 7.2 : 6.0); previa.camera.lookAt(0, porDentro ? -0.25 : -0.02, 0);
  };
  previa.limpar = () => { if (maquete) maquete.g.visible = false; };
  previa.mostrarGeo = (id, fazer, t) => { previa.malha.material = matSolto ??= materialMundo(); if (previa.id !== 'g-' + id) { previa.id = 'g-' + id; const g = fazer(); previa.malha.geometry = g; g.computeBoundingBox(); const b = g.boundingBox, v = b.getSize(new THREE.Vector3()), e = 2.2 / Math.max(v.x, v.y, v.z); previa.malha.scale.setScalar(e); b.getCenter(v); previa.c = v.multiplyScalar(e); } const a = t * 0.8; previa.malha.rotation.y = a; previa.malha.position.set(-(previa.c.x * Math.cos(a) + previa.c.z * Math.sin(a)), -previa.c.y, -(-previa.c.x * Math.sin(a) + previa.c.z * Math.cos(a))); previa.camera.position.set(0, 1.0, 4.6); previa.camera.lookAt(0, 0, 0); };
  // comida no fogão (aparece pronta, flutuando, antes do sapo comer)
  const prato = new THREE.Mesh(new THREE.BufferGeometry(), materialMovel()); prato.visible = false; prato.scale.setScalar(0.32); sala.add(prato);

  return {
    usar(id) { fora.usar(id); dentro.usar(id); }, info, geo, fora, sala, partSala, sombra, previa, prato,
    get col() { return colSala; },
    servir, montar, cabe, encaixar, pegada, mostrarFantasma, malhas: () => malhas,
  };
}
