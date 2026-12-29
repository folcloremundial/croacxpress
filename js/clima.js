// Céu, hora do dia e clima do Vale (e a neblina do Pântano). Um dia inteiro leva ~20 minutos; nascer e pôr do sol passam
// mais devagar. Sol e lua cruzam o céu em arcos inclinados que mudam a cada dia; a lua tem 8 fases, uma por noite.
// Tudo é da paleta: o céu e a troca de cor do mundo (tabela lutCor, lida em ceu_luz de material.js) misturam-se em pontilhado.
// Seis climas: limpo, nublado, garoa, chuva, neblina e pos (depois da chuva). Aqui nunca se usa Math.random: o acaso do
// sapo e dos bichos continua igual, com ou sem clima.
import * as THREE from 'three';
import { PICO8, rgb3, uniformes, LUZ_SOL } from './material.js';
import { rng } from './geo.js';

export const CLIMAS = ['limpo', 'nublado', 'garoa', 'chuva', 'neblina', 'pos'];
export const NOME_CLIMA = { limpo: 'CÉU LIMPO', nublado: 'NUBLADO', garoa: 'GAROA', chuva: 'CHUVA', neblina: 'NEBLINA', pos: 'DEPOIS DA CHUVA' };

// ── troca de cor do mundo: para cada cor da paleta, a cor nova na luz e na sombra ──
//          0  1  2  3  4  5  6   7   8  9  10  11  12  13  14  15
const LINHAS = [
  [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]],          // 0 dia
  [[0, 1, 2, 3, 4, 5, 15, 7, 8, 9, 10, 11, 12, 13, 14, 15], [0, 1, 2, 3, 4, 5, 13, 6, 8, 9, 10, 3, 12, 13, 14, 15]],          // 1 hora dourada
  [[0, 2, 2, 3, 4, 2, 14, 15, 8, 9, 10, 10, 14, 14, 14, 15], [0, 1, 2, 3, 2, 2, 13, 14, 2, 4, 9, 3, 13, 2, 2, 4]],            // 2 pôr do sol
  [[0, 1, 2, 3, 2, 1, 13, 15, 8, 4, 10, 3, 13, 13, 14, 13], [0, 1, 1, 1, 1, 1, 5, 13, 2, 2, 9, 1, 1, 1, 2, 2]],              // 3 crepúsculo
  [[0, 1, 1, 3, 2, 1, 13, 6, 2, 4, 10, 3, 13, 13, 13, 13], [0, 0, 1, 1, 1, 1, 5, 13, 2, 2, 9, 1, 1, 1, 2, 2]],              // 4 noite com lua
  [[0, 1, 1, 1, 2, 1, 5, 13, 2, 4, 10, 3, 1, 5, 2, 5], [0, 0, 0, 1, 1, 0, 1, 5, 1, 2, 9, 1, 1, 1, 1, 1]],                    // 5 noite escura
  [[0, 1, 2, 3, 4, 5, 13, 6, 8, 4, 9, 3, 13, 5, 13, 6], [0, 1, 1, 1, 2, 1, 5, 13, 2, 4, 4, 3, 1, 1, 2, 4]],                  // 6 tempo fechado
];
function tabela() {
  const L = 256, A = LINHAS.length * 32, d = new Uint8Array(L * A * 4), v = PICO8.map((_, i) => rgb3(i));
  for (let r = 0; r < 16; r++) for (let g = 0; g < 16; g++) for (let b = 0; b < 16; b++) {
    let m = 0, md = 9; v.forEach((c, i) => { const q = (c.x * 15 + 0.5 | 0) - r, w = (c.y * 15 + 0.5 | 0) - g, e = (c.z * 15 + 0.5 | 0) - b, k = (q * q + w * w + e * e) / 100; if (k < md) { md = k; m = i; } });
    LINHAS.forEach((par, li) => par.forEach((mapa, s) => { const h = PICO8[mapa[m]], k = (((li * 2 + s) * 16 + b) * L + r * 16 + g) * 4; d[k] = h >> 16; d[k + 1] = (h >> 8) & 255; d[k + 2] = h & 255; d[k + 3] = 255; }));
  }
  const t = new THREE.DataTexture(d, L, A, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}

// ── cenas do céu: 6 cores do horizonte ao alto, [luz, sombra] das nuvens, linha da tabela e cor do halo ──
const CENAS = {
  alvorada: { ceu: [10, 9, 15, 14, 13, 12], nuvem: [15, 14], linha: 1, halo: 10, bruma: [15, 9] },
  manha: { ceu: [10, 15, 7, 12, 12, 12], nuvem: [7, 15], linha: 1, halo: 7, bruma: [7, 12] },
  dia: { ceu: [15, 7, 12, 12, 12, 12], nuvem: [7, 6], linha: 0, halo: 7, bruma: [7, 12] },
  dourada: { ceu: [10, 15, 15, 12, 12, 12], nuvem: [7, 15], linha: 1, halo: 10, bruma: [15, 9] },
  por: { ceu: [10, 9, 9, 14, 2, 1], nuvem: [9, 2], linha: 2, halo: 9, bruma: [9, 14] },
  crepusculo: { ceu: [9, 14, 2, 2, 1, 1], nuvem: [14, 1], linha: 3, halo: 14, bruma: [2, 1] },
  aurora: { ceu: [14, 13, 2, 1, 1, 1], nuvem: [13, 1], linha: 3, halo: 14, bruma: [2, 13] },
  noite: { ceu: [13, 1, 1, 1, 1, 0], nuvem: [5, 1], linha: 4, halo: 13, bruma: [1, 13] },
  noiteEscura: { ceu: [1, 1, 1, 0, 0, 0], nuvem: [1, 0], linha: 5, halo: 5, bruma: [1, 0] },
};
// a que horas cada cena começa
const HORAS = [[4.7, 'aurora'], [5.6, 'alvorada'], [6.6, 'manha'], [7.8, 'dia'], [16.4, 'dourada'], [17.6, 'por'], [18.7, 'crepusculo'], [19.6, 'noite']];
const NASCE = 4.9, POE = 19.1;
const FECHADO = { ceu: [6, 6, 13, 13, 13, 5], nuvem: [6, 13] }, FECHADO_NOITE = { ceu: [5, 1, 1, 1, 0, 0], nuvem: [5, 1] };
const NEBLINA = { alvorada: [15, 14], manha: [7, 15], dia: [7, 6], dourada: [7, 15], por: [15, 14], crepusculo: [14, 13], aurora: [13, 2], noite: [13, 1], noiteEscura: [5, 1] };

// ── climas: nuvem (cobertura), fechado (tempo escuro), pingos, névoa [começa, fecha], neblina no céu, luz difusa, orvalho, arco ──
const C = {
  limpo: { nuvem: 0, fechado: 0, pingos: 0, n0: 42, n1: 95, bruma: 0, difusa: 0, orvalho: 0, vento: 0.25, dur: [150, 280] },
  nublado: { nuvem: 0.62, fechado: 0, pingos: 0, n0: 38, n1: 88, bruma: 0, difusa: 1, orvalho: 0, vento: 0.5, dur: [110, 190] },
  garoa: { nuvem: 0.95, fechado: 0, pingos: 0.25, n0: 28, n1: 70, bruma: 0.25, difusa: 1, orvalho: 0.4, vento: 0.35, dur: [70, 120] },
  chuva: { nuvem: 1.2, fechado: 1, pingos: 1, n0: 20, n1: 58, bruma: 0.4, difusa: 1, orvalho: 1, vento: 0.8, dur: [90, 150] },
  neblina: { nuvem: 0.2, fechado: 0, pingos: 0, n0: 7, n1: 27, bruma: 1, difusa: 0.8, orvalho: 0.25, vento: 0.12, dur: [90, 160] },
  pos: { nuvem: 0.42, fechado: 0, pingos: 0, n0: 40, n1: 92, bruma: 0, difusa: 0.2, orvalho: 1, vento: 0.2, dur: [55, 75] },
};
// para onde cada clima vai: [clima, peso]
const SEGUE = { limpo: [['nublado', 6], ['neblina', 2]], nublado: [['limpo', 4], ['garoa', 4], ['chuva', 2]], garoa: [['chuva', 4], ['pos', 4], ['nublado', 2]], chuva: [['pos', 7], ['garoa', 3]], neblina: [['limpo', 5], ['nublado', 4]], pos: [['limpo', 1]] };
const MOLHA = new Set(['garoa', 'chuva', 'pos']);
const MIX = 14;   // segundos do pontilhado entre duas cenas do céu
const MAX_PINGOS = 700;

const VERT_CEU = 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }';
const FRAG_CEU = `
#include <hash_seguro>
#include <ceu_luz>
varying vec3 vD; uniform float tempo; uniform vec3 pal[16]; uniform float ceuA[6]; uniform float ceuB[6]; uniform vec4 nuvemCor; uniform vec2 halo;
uniform vec3 sol; uniform vec3 lua; uniform float fase; uniform float estrelas; uniform float brasa; uniform vec4 tempoN; uniform vec3 arco;
float ru(vec2 x){ vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i), hs2(i + vec2(1.0, 0.0)), f.x), mix(hs2(i + vec2(0.0, 1.0)), hs2(i + vec2(1.0, 1.0)), f.x), f.y); }
float gordo(vec2 q){ return ru(q) * 0.6 + ru(q * 2.3 + 7.1) * 0.27 + ru(q * 5.1 + 3.7) * 0.13; }
vec3 cor(float i){ return pal[int(i + 0.5)]; }
const float ALT[6] = float[6](0.02, 0.14, 0.27, 0.41, 0.58, 0.82);
void main(){
  vec2 p = floor(gl_FragCoord.xy); vec3 d = normalize(vD); float b = bac(p), y = d.y; bool m = bac(p + vec2(3.0, 1.0)) < grade.z;
  // o horizonte perto do sol pega fogo: as faixas quentes sobem do lado dele e baixam do outro
  vec2 az = normalize(d.xz + 1e-5); float lado = 0.5 + 0.5 * dot(az, normalize(sol.xz + 1e-5)); lado *= lado;
  float h = y / (1.0 + brasa * (lado * 1.25 - 0.35)) + 0.012 * sin(az.x * 9.0 + az.y * 5.0);
  int i = 0; for (int k = 1; k < 6; k++) if (h > ALT[k]) i = k;
  float t = i == 5 ? 0.0 : clamp((h - ALT[i]) / (ALT[i + 1] - ALT[i]), 0.0, 1.0); int j = b < t ? i + 1 : i;
  vec3 c = cor(m ? ceuB[j] : ceuA[j]);
  // estrelas (presas ao céu, piscando devagar)
  if (estrelas > 0.0 && y > 0.1) { vec3 q = floor(d * 95.0); float s = hs3(q); if (s > 1.0 - 0.016 * estrelas * smoothstep(0.1, 0.35, y)) { float br = hs3(q + 9.0); if (sin(tempo * (0.6 + br) + br * 40.0) > -0.75) c = br > 0.75 ? pal[7] : (br > 0.4 ? pal[6] : pal[13]); } }
  // sol: disco, anel, halo pontilhado e raios largos quando está baixo
  { float r = distance(d, sol), R = 0.062 + 0.028 * brasa;
    if (r < 0.9 && sol.y > -0.12) {
      if (r < R) c = r < R * 0.8 ? (brasa > 0.5 && b < (sol.y + R - y) * 5.0 * brasa ? pal[10] : pal[7]) : pal[10];
      else {
        vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), sol)), f = cross(sol, e); float a = atan(dot(d, f), dot(d, e));
        float raio = 0.65 + 0.35 * sin(a * 7.0 + 0.6 * sin(a * 3.0 + tempo * 0.05)), W = mix(0.16, 0.62, brasa), k = 1.0 - clamp((r - R) / W, 0.0, 1.0);
        if (b < k * k * mix(1.0, raio * 1.15, brasa) * (0.55 + 0.35 * brasa)) c = cor(m ? halo.y : halo.x);
        if (b < (1.0 - clamp((r - R) / 0.07, 0.0, 1.0)) * 0.85) c = pal[10];
      }
    } }
  // lua: a parte acesa segue a fase; o resto do disco aparece de leve, com crateras
  { float r = distance(d, lua); const float R = 0.07;
    if (r < 0.3 && lua.y > -0.1) {
      vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), lua)), f = cross(lua, e); vec2 q = vec2(dot(d, e), dot(d, f)) / R; q = mat2(0.94, 0.34, -0.34, 0.94) * q;
      if (dot(q, q) < 1.0) {
        float borda = sqrt(1.0 - q.y * q.y) * cos(fase * 6.2831853); bool acesa = fase < 0.5 ? q.x > borda : q.x < -borda;
        bool cr = length(q - vec2(-0.35, 0.3)) < 0.24 || length(q - vec2(0.3, -0.35)) < 0.3 || length(q - vec2(0.42, 0.38)) < 0.15 || length(q - vec2(-0.3, -0.45)) < 0.14;
        c = acesa ? (cr ? pal[6] : pal[7]) : (cr ? pal[0] : pal[1]);
        if (!acesa && dot(q, q) > 0.8) c = pal[5];
      } else { float k = 1.0 - clamp((r - R) / 0.16, 0.0, 1.0); if (b < k * k * (1.0 - abs(fase - 0.5) * 2.0) * 0.6) c = pal[13]; }
    } }
  // arco-íris do lado oposto ao sol
  if (arco.z > 0.0) { vec3 a = normalize(vec3(arco.x, -0.22, arco.y)); float r = (distance(d, a) - 0.62) / 0.115;
    if (r > 0.0 && r < 1.0 && bac(p + vec2(0.0, 2.0)) < arco.z * (0.5 + 0.35 * smoothstep(0.3, 0.0, y))) { int f = int(r * 6.0); c = f == 5 ? pal[8] : f == 4 ? pal[9] : f == 3 ? pal[10] : f == 2 ? pal[11] : f == 1 ? pal[12] : pal[14]; } }
  // nuvens gordas: a parte de cima pega a luz, a barriga fica na sombra
  if (tempoN.x > 0.01 && y > 0.0) {
    vec2 q = d.xz / (y + 0.24) * 1.55 + tempoN.yz; float g = gordo(q), lim = 0.86 - 0.62 * tempoN.x + 0.12 * (1.0 - smoothstep(0.0, 0.12, y)) * step(tempoN.x, 0.9), x = (g - lim) * 9.0;
    if (x > b - 0.5) { vec3 s = sol.y > -0.05 ? sol : lua; float g2 = gordo(q + (s.xz / (abs(s.y) + 0.5)) * 0.2); bool luzN = g2 - g < (b - 0.5) * 0.07 + 0.03 - 0.05 * tempoN.x; c = cor(m ? (luzN ? nuvemCor.z : nuvemCor.w) : (luzN ? nuvemCor.x : nuvemCor.y)); }
  }
  // embaixo do horizonte e na neblina, a mesma cor da névoa do mundo: o que está encoberto some sem marca
  float nv = y < 0.0 ? 1.0 : tempoN.w * (1.0 - smoothstep(0.1 + 0.35 * tempoN.w, 0.24 + 0.6 * tempoN.w, y));
  if (nv > 0.0 && bac(p + vec2(2.0, 3.0)) < nv) c = corNevoa(nv, p);
  gl_FragColor = vec4(c, 1.0);
}`;

const v3 = (i) => rgb3(i), misto = (a, b, k) => a + (b - a) * k, suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function criarClima(cena, ceu) {
  uniformes.lutCor.value = tabela();
  const U = {
    ...uniformes, pal: uniformes.pico, ceuA: { value: [...CENAS.dia.ceu] }, ceuB: { value: [...CENAS.dia.ceu] }, nuvemCor: { value: new THREE.Vector4(7, 6, 7, 6) }, halo: { value: new THREE.Vector2(7, 7) },
    sol: { value: new THREE.Vector3(0, 1, 0) }, lua: { value: new THREE.Vector3(0, -1, 0) }, fase: { value: 0 }, estrelas: { value: 0 }, brasa: { value: 0 }, tempoN: { value: new THREE.Vector4() }, arco: { value: new THREE.Vector3() },
  };
  const material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: Object.fromEntries(['tempo', 'lutCor', 'grade', 'nevoaA', 'nevoaB', 'nevoaC', 'nevoaE', 'nevoaD', 'pal', 'ceuA', 'ceuB', 'nuvemCor', 'halo', 'sol', 'lua', 'fase', 'estrelas', 'brasa', 'tempoN', 'arco'].map((k) => [k, U[k]])), vertexShader: VERT_CEU, fragmentShader: FRAG_CEU });
  ceu.material.dispose(); ceu.material = material;

  // ── chuva: pontos que caem sozinhos na placa de vídeo, numa caixa que anda com a câmera (nada é enviado por quadro) ──
  const r0 = rng(77), P0 = new Float32Array(MAX_PINGOS * 3).map(() => r0()), gP = new THREE.BufferGeometry(); gP.setAttribute('position', new THREE.BufferAttribute(P0, 3));
  const uP = { tempo: uniformes.tempo, queda: { value: 14 }, risco: { value: 5 }, escPx: uniformes.escPx };
  const pingos = new THREE.Points(gP, new THREE.ShaderMaterial({
    uniforms: uP,
    vertexShader: `uniform float tempo; uniform float queda; uniform float risco; uniform float escPx; varying float vS;
      void main(){ const vec3 cx = vec3(22.0, 13.0, 22.0); vec3 q = position * cx; q.y -= mod(tempo * queda * (0.85 + 0.3 * position.x), 13.0); q.x += q.y * 0.08;
        vec3 o = cameraPosition - cx * 0.5; q = mod(q - o, cx) + o; vS = position.z; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); gl_PointSize = gl_Position.w < 0.9 ? 0.0 : floor((risco + (gl_Position.w < 6.0 ? 2.0 : 0.0)) * escPx + 0.5); }`,
    fragmentShader: `varying float vS; uniform float risco; void main(){ if (abs(gl_PointCoord.x - 0.5) > 0.5 / risco) discard; gl_FragColor = vec4(vS > 0.55 ? vec3(1.0, 0.945, 0.91) : (vS > 0.25 ? vec3(0.161, 0.678, 1.0) : vec3(0.514, 0.463, 0.612)), 1.0); }`,
  }));
  pingos.name = 'chuva'; pingos.frustumCulled = false; pingos.renderOrder = 4; pingos.visible = false; cena.add(pingos);

  const s = { hora: 9, dia: 2, nome: 'limpo', resta: 200, arcoTem: false, parado: false, ritmo: 1, chuvoso: false, agora: { ...C.limpo }, umido: 0, vento: new THREE.Vector2(0, 0), cenaCeu: 'dia' };
  let sorte = rng(s.dia * 977 + 5);
  const alvoP = () => C[s.nome], ehNoite = () => s.hora < 4.7 || s.hora >= 19.6;
  // arcos do dia: onde nasce, onde se põe e quanto o arco se inclina; mudam a cada dia
  const arcos = {};
  function sortearArcos() {
    const r = rng(s.dia * 7919 + 13); for (let k = 0; k < 5; k++) r();
    const arco = (leste) => { const a = leste + (r() - 0.5) * 1.5, b = leste + Math.PI + (r() - 0.5) * 1.5, inc = (0.35 + r() * 0.6) * (r() < 0.5 ? -1 : 1), m = leste + Math.PI / 2; return { a, b, alto: new THREE.Vector3(Math.cos(m) * Math.sin(inc), Math.cos(inc), Math.sin(m) * Math.sin(inc)) }; };
    arcos.sol = arco(-0.35); arcos.lua = arco(0.3);
  }
  function noArco(q, f, v) {   // f: 0 nasce, 1 se põe (fora disso, embaixo do horizonte)
    const t = f * Math.PI, c = Math.cos(t), k = c > 0 ? q.a : q.b, h = Math.abs(c);
    v.set(Math.cos(k) * h, 0, Math.sin(k) * h).addScaledVector(q.alto, Math.sin(t)); v.y += 0.2 * suave(0, 0.16, v.y);   // o vale é cercado de morros: perto do horizonte o astro anda mais alto, para o ocaso ser visto
    return v.normalize();
  }
  const fase = () => ((s.dia + 1) % 8) / 8, claridade = () => (1 - Math.cos(fase() * 2 * Math.PI)) / 2;
  sortearArcos();

  // ── cena do céu: a atual (A) e a próxima (C/E, B); o pontilhado anda de uma para a outra em MIX segundos ──
  const escolher = () => {
    let n = 'noite'; for (const [h, q] of HORAS) if (s.hora >= h) n = q;
    if (n === 'noite' && claridade() < 0.3) n = 'noiteEscura';
    const a = s.agora, noite = n.startsWith('noite') || n === 'aurora' || n === 'crepusculo', fechado = alvoP().fechado > 0, base = CENAS[n];
    const F = fechado ? (noite ? FECHADO_NOITE : FECHADO) : base;
    const bruma = s.nome === 'neblina' ? NEBLINA[n] : fechado ? (noite ? [5, 1] : [6, 13]) : base.bruma;
    return { n, chave: `${n}|${fechado}|${s.nome === 'neblina'}`, ceu: F.ceu, nuvem: s.nome === 'garoa' && !noite ? [6, 13] : F.nuvem, halo: base.halo, linha: fechado ? (noite ? 5 : 6) : base.linha, bruma };
  };
  let A = null, B = null, mix = 0;
  function porCena(q, lado) {
    U[lado ? 'ceuB' : 'ceuA'].value = [...q.ceu]; const n = U.nuvemCor.value, h = U.halo.value;
    if (lado) { n.z = q.nuvem[0]; n.w = q.nuvem[1]; h.y = q.halo; uniformes.nevoaC.value.copy(v3(q.bruma[0])); uniformes.nevoaE.value.copy(v3(q.bruma[1])); }
    else { n.x = q.nuvem[0]; n.y = q.nuvem[1]; h.x = q.halo; uniformes.nevoaA.value.copy(v3(q.bruma[0])); uniformes.nevoaB.value.copy(v3(q.bruma[1])); }
  }
  function trocarCeu(dt) {
    const q = escolher();
    if (!A) { A = q; B = null; mix = 0; }
    if (!B && q.chave !== A.chave) { B = q; mix = 0; }
    if (B) { mix += dt / MIX; if (mix >= 1) { A = B; B = null; mix = 0; } }
    porCena(A, 0); porCena(B ?? A, 1); s.cenaCeu = (B ?? A).n;
    uniformes.grade.value.set(A.linha, (B ?? A).linha, mix, 0);
  }

  function mudar(nome, resta = null) {
    if (nome === 'pos' && s.nome !== 'pos') s.arcoTem = sorte() < 0.65;
    s.nome = nome; const [a, b] = C[nome].dur; s.resta = resta ?? a + (b - a) * sorte();
  }
  function proximo() {
    let l = SEGUE[s.nome]; if (!s.chuvoso) l = l.filter(([n]) => !MOLHA.has(n));   // antes de a chuva voltar ao brejo (história), só limpo, nublado e neblina
    l = l.map(([n, p]) => [n, n === 'neblina' ? (s.hora > 4 && s.hora < 9 ? p * 4 : ehNoite() ? p * 1.5 : p * 0.4) : p]);
    let r = sorte() * l.reduce((q, [, p]) => q + p, 0); for (const [n, p] of l) if ((r -= p) <= 0) { mudar(n); return; }
    mudar(l[0]?.[0] ?? 'limpo');
  }
  /** passa o tempo: horas por segundo mudam ao longo do dia (nascer e pôr do sol demoram mais) */
  const passoHora = (h) => (h > 4.7 && h < 7.8 ? 0.0185 : h > 16.4 && h < 19.6 ? 0.0175 : h >= 7.8 && h <= 16.4 ? 0.0165 : 0.0235);
  function passarHora(dt) {
    const antes = s.hora; s.hora += passoHora(s.hora) * dt * s.ritmo;
    if (s.hora >= 24) s.hora -= 24;
    if (antes < 5 && s.hora >= 5) s.amanheceu = true;
    // o dia do céu vira ao meio-dia da lua, quando nenhum dos dois astros muda de lugar à vista: o arco do sol muda à noite, o da lua de dia
    const v = s.hora >= 12 && s.hora < 12.5; if (v && !s.virou) { s.dia++; const sol = arcos.sol; sortearArcos(); s.solNovo = arcos.sol; arcos.sol = sol; } s.virou = v || (s.virou && s.hora >= 12 && s.hora < 13);
    if (s.solNovo && s.hora < 4) { arcos.sol = s.solNovo; s.solNovo = null; }
  }
  function atualizar(dt, { chove = false } = {}) {
    if (!s.parado) passarHora(dt);
    // chuva da história (entregas): manda no clima enquanto durar e deixa o orvalho depois
    if (chove && s.nome !== 'chuva') { s.doVale = true; mudar('chuva', 999); }
    else if (!chove && s.doVale) { s.doVale = false; mudar('pos'); }
    else if (!s.preso && !chove && (s.resta -= dt * Math.min(4, s.ritmo)) <= 0) proximo();
    const a = s.agora, q = alvoP(), k = 1 - Math.exp(-dt / 4.5);
    for (const c of ['nuvem', 'fechado', 'n0', 'n1', 'bruma', 'difusa', 'vento']) a[c] += (q[c] - a[c]) * k;
    a.pingos += (q.pingos - a.pingos) * (1 - Math.exp(-dt / (q.pingos > a.pingos ? 3.5 : 2.2)));
    s.umido += (q.orvalho - s.umido) * (1 - Math.exp(-dt / (q.orvalho > s.umido ? 6 : 28)));
    s.vento.x += dt * (0.006 + 0.02 * a.vento); s.vento.y += dt * 0.006;
  }
  const _s = new THREE.Vector3(), _l = new THREE.Vector3();
  /** põe o céu, a luz e a névoa nas variáveis dos materiais (só na cena aberta em que o clima vale) */
  function aplicar(dt, camera) {
    trocarCeu(dt);
    const a = s.agora, sol = noArco(arcos.sol, (s.hora - NASCE) / (POE - NASCE), U.sol.value); let hl = s.hora - 18.2; if (hl < -6) hl += 24;
    const lua = noArco(arcos.lua, hl / 11.6, U.lua.value); if (hl < 0 || hl > 11.6) lua.set(0, -1, 0); if (s.hora < NASCE - 0.3 || s.hora > POE + 0.3) sol.set(0, -1, 0);
    U.fase.value = fase(); U.brasa.value = Math.max(suave(4.9, 5.6, s.hora) * (1 - suave(6.6, 7.9, s.hora)), suave(16.3, 17.7, s.hora) * (1 - suave(18.7, 19.4, s.hora))) * (1 - 0.8 * a.fechado);
    U.estrelas.value = ehNoite() ? 1 : s.hora >= 18.9 ? (s.hora - 18.9) / 0.7 : s.hora < 5.4 ? (5.4 - s.hora) / 0.7 : 0;
    U.tempoN.value.set(a.nuvem < 0.03 ? 0 : a.nuvem, s.vento.x, s.vento.y, a.bruma);
    const temArco = s.nome === 'pos' && s.arcoTem && sol.y > 0.05; s.arcoF = (s.arcoF ?? 0) + ((temArco ? 1 : 0) - (s.arcoF ?? 0)) * (1 - Math.exp(-dt / 7));
    { const L = Math.hypot(sol.x, sol.z) || 1; U.arco.value.set(-sol.x / L, -sol.z / L, s.arcoF < 0.03 ? 0 : s.arcoF); }
    // luz: vem do sol (ou da lua). Baixa, ela fica comprida, mas o chão plano nunca cai na sombra
    const deDia = sol.y > -0.02, astro = deDia ? sol : lua.y > 0 ? lua : _l.set(0.3, 1, 0.2).normalize(), hz = Math.hypot(astro.x, astro.z) || 1, y = Math.max(0.72, Math.min(0.9, astro.y)), h = Math.sqrt(1 - y * y);
    _s.set(astro.x / hz * h, y, astro.z / hz * h); uniformes.luz.value.lerp(_s, s.salto ? 1 : 1 - Math.exp(-dt / 5)).normalize(); s.salto = false;
    uniformes.lim.value.set(misto(0.55, 0.42, a.difusa), misto(0.2, -0.12, a.difusa));
    const nitida = (1 - a.difusa) * (deDia ? 1 : claridade());
    uniformes.sombraLuz.value.set(-astro.x / hz, -astro.z / hz, 1 + 1.7 * nitida * (1 - suave(0.1, 0.7, astro.y)));
    uniformes.luzCeu.value.set(astro.x, astro.y, astro.z, (1 - Math.min(1, a.nuvem)) * (deDia ? 1 - suave(0.15, 0.6, sol.y) : lua.y > 0 ? 0.25 + 0.6 * claridade() : 0));
    uniformes.corReflexo.value.copy(v3(deDia ? 10 : 7));
    { const q = 1 - 0.28 * U.brasa.value; uniformes.nevoaD.value.set(a.n0 * q, a.n1 * q); }   // hora dourada: os morros se dissolvem na luz
    uniformes.molhado.value.set(s.umido * (1 - a.pingos) < 0.04 ? 0 : s.umido * (1 - a.pingos), a.pingos < 0.03 ? 0 : a.pingos);
    uniformes.janelas.value = s.hora > 18.2 ? Math.min(1, (s.hora - 18.2) / 1.2) : s.hora < 5.8 ? 1 : 0;
    // o que a neblina cobre por inteiro nem é enviado à placa: o corte da câmera acompanha a névoa
    const longe = a.bruma > 0.96 ? a.n1 + 6 : 260; if (Math.abs(camera.far - longe) > 0.5) { camera.far = longe; camera.updateProjectionMatrix(); }
    const n = Math.round(MAX_PINGOS * a.pingos * uniformes.fracaoPart.value); pingos.visible = n > 4; gP.setDrawRange(0, n); uP.queda.value = 7 + 8 * a.pingos; uP.risco.value = a.pingos > 0.5 ? 6 : 3;
  }
  /** devolve a luz fixa das outras cenas (casa, treino, bosque, tela inicial) */
  function soltar(camera) {
    uniformes.luz.value.copy(LUZ_FIXA); uniformes.lim.value.set(0.55, 0.2); uniformes.grade.value.set(0, 0, 0, 0); uniformes.sombraLuz.value.set(0, 0, 1); uniformes.luzCeu.value.w = 0; uniformes.molhado.value.set(0, 0); uniformes.janelas.value = 0;
    if (camera.far !== 220) { camera.far = 220; camera.updateProjectionMatrix(); } s.salto = true;
  }
  return Object.assign(s, {
    atualizar, aplicar, soltar, mudar, material, U, claridade, fase, ehNoite,
    /** sem transição: ao carregar, dormir ou testar */
    saltar() { A = B = null; mix = 0; Object.assign(s.agora, alvoP()); s.umido = alvoP().orvalho; s.arcoF = 0; s.salto = true; },
    irParaHora(h, novoDia = false) { s.hora = h; if (novoDia) { s.dia++; } s.solNovo = null; sortearArcos(); s.saltar(); },
    /** acordou: seis da manhã, com um tempo novo */
    amanhecer() { const novo = s.hora >= 5 && s.hora < 12, x = sorte(); if (!s.preso) mudar(x < 0.5 ? 'limpo' : x < 0.75 ? 'neblina' : s.chuvoso && x < 0.88 ? 'pos' : 'nublado'); this.irParaHora(5.9, novo); },
    faseNome: () => ['LUA NOVA', 'LUA CRESCENTE', 'QUARTO CRESCENTE', 'LUA CRESCENTE', 'LUA CHEIA', 'LUA MINGUANTE', 'QUARTO MINGUANTE', 'LUA MINGUANTE'][Math.round(fase() * 8) % 8],
    estado: () => ({ h: +s.hora.toFixed(2), d: s.dia, c: s.doVale ? 'pos' : s.nome, r: Math.round(s.doVale ? 60 : s.resta) }),
    restaurar(e) { if (!e || typeof e !== 'object') return; if (e.h >= 0 && e.h < 24) s.hora = e.h; if (e.d > 0) s.dia = Math.floor(e.d); if (C[e.c]) { s.nome = e.c; s.resta = Math.max(20, Math.min(300, e.r || 60)); } sorte = rng(s.dia * 977 + Math.floor(s.hora * 10)); sortearArcos(); s.saltar(); },
  });
}
const LUZ_FIXA = LUZ_SOL.clone();
