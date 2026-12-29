// Capítulo 3: o Pântano dos Sapos Mudos, numa cena própria: uma bacia redonda com 5 áreas. Aqui ficam o
// terreno, a lama, os troncos e a neblina; as peças de cada lugar estão em pantano-cenario.js. Cais da Neblina (sul, a chegada), Canal dos Troncos (oeste, água que
// corre), Lamaçal do Spa (leste), Pedregal (norte, um labirinto de rochas) e a Concha do Coral (meio), que aparece como um vulto de
// qualquer lugar. A neblina fecha em volta do sapo e abre em clareiras. Sem moradores nem missão (roteiro: cofre-sapo/Capítulos).
import { taboaParada } from './taboas.js';
import * as THREE from 'three';
import { alturaPantano as alt, beiraPantano, lamaPantano, canalPantano, aguaDeFora, PANTANO, GRADES } from './terreno.js';
import { RIOS, RAIO_ANEL, daTrilhaAnel, noFechado, noRio, compRio } from './anel-lugares.js';
import { criarAnel } from './pantano-anel.js';
import { coresFixas, materialMundo, brumaPantano, luzDoCeu, uniformes, pintar, rgb3, R } from './material.js';
import { peca, juntar, mat4, rng, pontasDaTora, versaoLonge } from './geo.js';
import { criarGente } from './pantano-gente.js';
import { criarColisao } from './colisao.js';
import { criarChao, campo, torta, PINTURA } from './chao.js';
import { pedraFacetada, touceira } from './natureza.js';
import { criarParticulas } from './particulas.js';
import { criarCenario } from './pantano-cenario.js';
import { malhaVitoria } from './vitoria.js';
import { criarCeuPantano } from './pantano-ceu.js';
import { criarMalhao, fatiado, comLonge, noNivel, gradeLarga } from './juntos.js';

const PX = PANTANO.x, PZ = PANTANO.z, NIVEL = PANTANO.nivel, REG = 4;
// árvores e pedras espalhadas: [u, v, tamanho]
const ARVORES = [[11.99, 26.49, 1.38], [-13.22, -18.5, 1.1], [22.67, -15.57, 1.43], [28.92, 12.6, 1.36], [-22.11, -22.06, 1.1], [14.34, -29.74, 1.18], [-24.89, -16.64, 1.26], [-28.67, -2.56, 1.18], [27.51, -14.56, 1.24], [18.14, -16.57, 1.25], [4.93, 28.26, 1.22], [-13.26, -14.75, 1.13], [32.96, -4.24, 1.32], [-16.47, 29.09, 1.18], [12.58, -7.79, 1.17], [29.39, 5.63, 1.24], [24.27, -11.67, 1.1], [16.57, -24.33, 1.19], [-8.08, 23.41, 1.4], [-2.68, 28.8, 1.15], [-32.5, -1.15, 1.16], [18.61, 25.65, 1.21], [12.69, -22.51, 1.25], [-25.98, 11.77, 1.25], [-23.41, 23.43, 1.12], [-10.65, 8.89, 1.27], [-8.72, 28.22, 1.17], [22.03, -22.67, 1.13], [-17.31, 11.75, 1.37], [-19.33, -26.55, 1.13], [-26.49, 1.18, 1.42], [31.32, 9.17, 1.22], [28.31, -7.89, 1.14], [-12.66, 12.69, 1.29], [15.77, -20.21, 1.14], [23.63, 12.54, 1.38], [6.8, 23.72, 1.31], [19.44, -27.15, 1.15], [-31.75, -9.06, 1.33], [31.4, -0.96, 1.33], [4.33, 32.28, 1.28], [27.63, 8.79, 1.23], [9.91, 11.78, 1.44], [14.51, 10.27, 1.34], [-12.35, -7.81, 1.4], [-3.01, 25.04, 1.37]];
const PEDRAS = [[-6.9, 11.92, 0.71], [-27.22, 3.02, 0.76], [-21.31, -19.2, 0.55], [-16.05, -3.4, 0.8], [19.5, -20.61, 0.8], [10.57, 23.86, 0.59], [13.61, -25.71, 0.77], [29.23, 7.27, 0.8], [-14.09, -9.17, 0.65], [26.4, 10.2, 0.69], [-8.79, -10.36, 0.64], [13.9, -20.85, 0.7], [14.68, 7.82, 0.78], [12.39, 24.26, 0.79], [4.96, 23.75, 0.8], [-13.11, 26.95, 0.7], [-16.61, 24.28, 0.66], [28.08, 10.4, 0.72], [-28.32, -11.32, 0.65], [15.48, -14.91, 0.64], [-14.59, 9.72, 0.54], [-5.09, 28.51, 0.53], [-13.02, 23.59, 0.75], [-13.55, -11.67, 0.59], [-28.78, 11.77, 0.63], [18.22, -21.33, 0.69], [29.29, -10.7, 0.63], [-18.37, 5.43, 0.56], [7.09, 30.45, 0.61], [25.79, 10.32, 0.78]];
const Y = (u, v) => alt(PX + u, PZ + v);
const PASSOS = 4, SAIDA = 0.75;    // lama: passos até atolar e carga do mega pulo que solta o sapo (0 a 1)
const PERTO = 1.3, CHEIA = 3.2, OPACA = 0.78;   // véu: começa e fica cheio a estas distâncias do sapo (m); cheio, cobre esta fração dos pontinhos
const LONGE = 4, FECHA = 7;     // mais longe o véu vira parede: daqui em diante nada aparece (nem é desenhado)
const ZONA = { r: 8, fica: 3.5 };  // no cais ou no tronco, o canal inteiro limpa; continua limpo este tempo (s) depois que o sapo sai
const MEIO_T = 1.25, TOPO_T = 0.2;   // tronco: meio comprimento e altura do topo acima da lama
const RIO = { leva: 2.3, max: 5.4, busca: 7 };   // tronco dos rios: a correnteza sozinha, o máximo soprando e a pressa de vir buscar o sapo (m/s)
const JATO = { impulso: 3.3, arrasto: 0.42, max: 4.2 };
// Rali do Ladislau: sai do cais (u0), vai até a bandeira (u1) num tronco e volta no outro até o portal
const RALI = { u0: 9.2, u1: 22, vCais: 21.95, chegada: 10.6, vChegada: 16.9, vBandeira: 19.4, vA: 15.3, vB: 18.5 };
// retalhos do cobertor: [u, v, rumo, onde está preso]
const PRESOS = [[-5.6, 24.4, 0.3, 'junco'], [5.6, 28.6, 2.7, 'galho'], [-15.2, -4.4, 1.2, 'junco'], [-23.4, 10.6, 0.7, 'galho'], [4.7, -10.9, 0.5, 'junco'], [15.4, 9.2, -0.4, 'galho'], [-1.9, -19.6, 0.4, 'junco'], [22.6, -10.6, -0.3, 'galho']];

// lama: relevo grosso que escorre devagar, bolhas que estufam e estouram, e um anel em volta de quem está atolado
const VERT_LAMA = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG_LAMA = `
#include <hash_seguro>
#include <ceu_luz>
  uniform float tempo; uniform vec3 pal[6]; uniform vec4 sapoL; uniform vec4 toras[2]; uniform vec2 rumoT[2]; uniform sampler2D mascara; uniform vec4 sombra; varying vec3 vW;
  void main(){
    vec2 p = gl_FragCoord.xy, q = floor(vW.xz * 8.0) / 8.0;
    vec2 e = q + 0.35 * vec2(sin(q.y * 1.1 + tempo * 0.22), sin(q.x * 0.9 - tempo * 0.18));
    float r = sin(e.x * 1.7 + 0.8 * sin(e.y * 1.3)) + sin(e.y * 2.3 + 0.9 * sin(e.x * 0.8 + 2.0)) * 0.8;
    float b = bac(vW.xz * 8.0);
    vec3 c = pal[0];                                                     // barro roxo
    if (r > 0.55 + b * 0.5) c = pal[1];                                  // costas das ondas, marrom
    else if (r < -0.75 - b * 0.5) c = pal[2];                            // fundo, azul-escuro
    if (abs(r - 1.32) < 0.045) c = pal[3];                               // fio de luz molhada
    // bolhas: cada célula estufa uma de vez em quando e estoura num anelzinho
    vec2 cel = floor(vW.xz / 1.3); float h = hs2(cel + 40.0), f = fract(tempo * (0.12 + 0.1 * h) + h * 7.0);
    if (h > 0.45) { vec2 m = (cel + 0.3 + 0.4 * vec2(hs2(cel + 7.0), hs2(cel + 19.0))) * 1.3; float d = length(q + 0.0625 - m), rr = 0.3 * smoothstep(0.55, 0.9, f);
      if (f < 0.9) { if (d < rr) c = d > rr - 0.13 ? pal[1] : (q.x < m.x && q.y < m.y ? pal[4] : pal[3]); }
      else if (abs(d - 0.2 - (f - 0.9) * 4.0) < 0.07) c = pal[3]; }
    // em volta de quem está na lama e dos troncos: beirinha amassada
    float ds = distance(q + 0.0625, sapoL.xy); if (sapoL.z > 0.0 && abs(ds - 0.42 - 0.06 * sin(tempo * 5.0)) < 0.08) c = pal[3];
    if (sapoL.z > 0.4 && abs(ds - 0.75 - 0.05 * sin(tempo * 4.0)) < 0.06) c = pal[1];
    for (int i = 0; i < 2; i++) { vec2 t0 = q + 0.0625 - toras[i].xy, t = vec2(dot(t0, vec2(rumoT[i].y, -rumoT[i].x)), dot(t0, rumoT[i])); t.y = max(abs(t.y) - toras[i].z, 0.0); float d = length(t); if (abs(d - 0.52) < 0.07 && bac(vW.xz * 8.0 + floor(tempo * 3.0)) < 0.45 + toras[i].w) c = pal[3]; else if (d < 0.5) c = pal[2]; }
    vec2 uvS = vec2(vW.x - sombra.x, -(vW.z - sombra.y)) / (2.0 * sombra.z) + 0.5;
    if (uvS.x > 0.0 && uvS.x < 1.0 && uvS.y > 0.0 && uvS.y < 1.0 && vW.y > sombra.w - 2.5 && texture2D(mascara, uvS).r > 0.5) c = pal[2];
    gl_FragColor = vec4(enevoarEm(c, vW, p), 1.0);
  }`;

// água do canal: fios que descem com a correnteza (vC = metros rio abaixo e de lado)
const VERT_CANAL = `attribute vec2 corre; varying vec3 vW; varying vec2 vC; void main(){ vC = corre; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG_CANAL = `
#include <hash_seguro>
#include <ceu_luz>
  uniform float tempo; uniform vec3 pal[5]; uniform sampler2D mascara; uniform vec4 sombra; varying vec3 vW; varying vec2 vC;
  void main(){
    vec2 p = gl_FragCoord.xy, c = vec2(floor((vC.x - tempo * 0.55) * 2.0), floor(vC.y * 8.0)); float lado = abs(vC.y), h = hs2(c + 60.0);
    float b = bac(vW.xz * 8.0); vec3 k = lado > 1.5 + b * 0.9 ? pal[1] : pal[0];             // fundo azul-escuro, beira de musgo
    float r = sin(vC.x * 1.1 - tempo * 0.7 + 1.4 * sin(vC.y * 1.6)); if (r > 0.72 + b * 0.25) k = pal[2];
    if (h > 0.955) k = h > 0.985 ? pal[4] : pal[3];                                          // fios claros correndo
    vec2 uvS = vec2(vW.x - sombra.x, -(vW.z - sombra.y)) / (2.0 * sombra.z) + 0.5;
    if (uvS.x > 0.0 && uvS.x < 1.0 && uvS.y > 0.0 && uvS.y < 1.0 && vW.y > sombra.w - 2.5 && texture2D(mascara, uvS).r > 0.5) k = pal[0];
    gl_FragColor = vec4(enevoarEm(k, vW, p), 1.0);
  }`;
// vulto da Concha: só nos pontinhos que a neblina cobriria, num tom mais escuro que ela; o pé some na névoa
const FRAG_VULTO = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 pal[2]; varying vec3 vW;
  void main(){ vec2 p = gl_FragCoord.xy; float nv = nevoeiro(vW); if (!(bac(p + vec2(2.0, 3.0)) < nv)) discard;
    if (bac(p + vec2(1.0, 2.0)) > smoothstep(0.1, 0.7, vW.y)) discard;
    gl_FragColor = vec4(bac(p) < 0.3 ? pal[1] : pal[0], 1.0); }`;

/** cena e col vêm de quem chama (sob-demanda.js): já existem antes do mapa */
export function criarPantano(cena = new THREE.Scene(), col = criarColisao()) {
  const sorte = rng(3103);
  const mat = materialMundo({ clareira: true });

  // ── céu: a própria neblina (o mesmo desenho do que está coberto, então o que some nela some sem recorte) ──
  // e, quando o coral inteiro canta, o céu de verdade que estava por trás dela
  const aberta = criarCeuPantano(cena), ceu = aberta.ceu;

  // ── tudo que é parado vai em setores de 8 m com 4 níveis de detalhe (juntos.js): chão e peças numa chamada, lama noutra, canal noutra.
  //    O setor inteiro coberto pela neblina nem é desenhado; com o céu aberto, o que está longe sai com menos triângulos ──
  const LB = 8, LADO = 232, MEIO = LADO / 2, NB = LADO / LB, listas = Array.from({ length: NB * NB }, () => []), NIVEIS = [13, 23, 35], malhoes = [], setores = []; let quartos = 0;
  const iB = (u, v) => { const c = (a) => Math.max(0, Math.min(NB - 1, Math.floor((a + LADO / 2) / LB))); return c(v) * NB + c(u); };
  const centro = (b) => [((b % NB) + 0.5) * LB - LADO / 2, (Math.floor(b / NB) + 0.5) * LB - LADO / 2];
  /** guarda os setores de uma malha. L: [setor, bloco do malhão]; folga: quanto as peças passam da beira do setor */
  const malhao = (material, L, folga = 0) => { const M = criarMalhao(cena, material, L.map((q) => q[1]), { nivel: NIVEIS, fatiar: () => quartos > 0, vista: 1e4 }); malhoes.push(M); L.forEach(([b], i) => { const [u, v] = centro(b); setores.push({ t: M.blocos[i], x: PX + u, z: PZ + v, r: LB * 0.71 + folga + (Math.hypot(u, v) > 34 && folga ? 3 : 0) }); }); return M; };
  const por = (g, m, seca, bal = 0) => { const p = peca(g, m, seca, seca, () => REG + bal); p.userData.letra = por.letra; listas[iB(m.elements[12] - PX, m.elements[14] - PZ)].push(p); };   // bal: quanto balança ao vento (0 a 0,9)
  const porV = (g, u, v) => listas[iB(u, v)].push(g);

  const solidos = [], luzes = [], colC = { adicionar: (o) => { solidos.push(o); return col.adicionar(o); }, telhado: (o) => col.telhado(o) }, livreDe = (u, v, f) => solidos.every((o) => Math.hypot(o.x - PX - u, o.z - PZ - v) > o.r + f);

  // caminhos: do cais à volta da Concha, e daí um braço para cada área
  const VOLTA = 11.8, trechos = [[0, 30, 0, 22.5], [0, 13.5, 0, VOLTA], [0, 12, 0, 10], [-VOLTA, 0, -18.4, 0], [-23.6, 0, -26.6, -3.6], [VOLTA, 0, 13.6, 0], [0.4, -VOLTA, 1.75, -14.5], [10.5, -19.25, 13, -13], [13, -13, 9, -8]];
  const dTrilha = (u, v) => { let m = Math.abs(Math.hypot(u, v) - VOLTA); for (const [a, b, c, d] of trechos) { const du = c - a, dv = d - b, q = Math.max(0, Math.min(1, ((u - a) * du + (v - b) * dv) / (du * du + dv * dv))); m = Math.min(m, Math.hypot(u - a - du * q, v - b - dv * q)); } return m; };

  // Pedregal: labirinto de 6 × 4 salas; muros = trechos de parede [ua, va, ub, vb]
  const muros = []; { const J = PANTANO.juncal, S = J.celula, livre = new Set('3,0-2,0 2,0-1,0 1,0-1,1 1,1-2,1 2,1-2,2 2,2-3,2 3,2-3,1 3,1-4,1 4,1-5,1 4,1-4,2 4,2-5,2 5,2-5,3 5,3-4,3 4,3-3,3 3,3-2,3 3,0-4,0 4,0-5,0 1,1-0,1 0,1-0,0 0,1-0,2 0,2-0,3 0,3-1,3 1,3-1,2'.split(' ').flatMap((p) => { const [a, b] = p.split('-'); return [`${a}-${b}`, `${b}-${a}`]; }));
    const fora = (c, l) => c < 0 || l < 0 || c >= J.colunas || l >= J.linhas;
    for (let l = 0; l <= J.linhas; l++) for (let c = 0; c <= J.colunas; c++) {
      const u = J.u0 + c * S, v = J.v0 - l * S;   // canto sudoeste da sala (c, l)
      if (c < J.colunas && !(l === 0 && c === 3) && !(!fora(c, l) && !fora(c, l - 1) && livre.has(`${c},${l}-${c},${l - 1}`))) muros.push([u, v, u + S, v]);
      if (l < J.linhas && !(c === J.colunas && l === 1) && !(!fora(c, l) && !fora(c - 1, l) && livre.has(`${c},${l}-${c - 1},${l}`))) muros.push([u, v, u, v - S]);
    } }
  const dMuro = (u, v) => { let m = 9; for (const [a, b, c, d] of muros) { const q = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / 12.25)); m = Math.min(m, Math.hypot(u - a - (c - a) * q, v - b - (d - b) * q)); } return m; };

  // água e lama do mapa inteiro: no miolo (31 m) as contas de sempre; no anel, os rios (anel-lugares.js)
  const MIOLO = PANTANO.raio, daAgua = (u, v) => (Math.hypot(u, v) > MIOLO ? aguaDeFora(u, v) : u < -5 ? canalPantano(u, v) : { d: 9 }), daLama = (u, v) => { const r = Math.hypot(u, v); return r > 37 ? 9 : lamaPantano(u, v) + Math.max(0, r - MIOLO) * 3; }, daBeira = (u, v) => (Math.hypot(u, v) > MIOLO ? Math.min(daLama(u, v), aguaDeFora(u, v).d) : beiraPantano(u, v));
  // chão
  const [x0, z0, PASSO] = GRADES.pantano, dB = campo(PX - MEIO, PZ - MEIO, LADO, (x, z) => daBeira(x - PX, z - PZ)), dT = campo(PX - MEIO, PZ - MEIO, LADO, (x, z) => { const u = x - PX, v = z - PZ; return Math.min(u * u + v * v < 1300 ? dTrilha(u, v) : 9, daTrilhaAnel(u, v)); }), dM = campo(PX - MEIO, PZ - MEIO, LADO, (x, z) => { const u = x - PX, v = z - PZ; return Math.abs(u) < 14 && v < 0 && v > -34 ? dMuro(u, v) : Math.max(0, Math.abs(Math.hypot(u - 13, v + 72) - 12.5) - 2.2); });
  const chao = criarChao(PX - MEIO, PZ - MEIO, LADO, (x, z, i, j) => { PINTURA.mato(x, z, i, j); PINTURA.pedregal(torta(dM(x, z), x, z, 0.9), i, j); const d = dT(x, z); if (d < 1.8) PINTURA.trilha(torta(d, x, z) * 1.05, i, j, false); PINTURA.barro(dB(x, z), i, j); }, (MEIO - 36) * 8);
  const matChao = materialMundo({ chao: chao.uniformes, clareira: true }), cabe = (x, z) => Math.hypot(x - PX, z - PZ) <= RAIO_ANEL && dB(x, z) >= -1.4;   // fundo: a lama e a água cobrem
  const doChao = (l) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.computeVertexNormals(); const N = g.attributes.normal.array; return pintar(g, (t) => { const r = Math.abs(N[t * 9 + 1]) < 0.62 ? R.barranco : R.chao; return [r, r]; }, () => REG); };
  const NV = LADO / PASSO + 1, ys = new Float32Array(NV * NV).fill(NaN), altG = (x, z) => { const i = Math.round((z - z0) / PASSO) * NV + Math.round((x - x0) / PASSO); return Number.isNaN(ys[i]) ? (ys[i] = alt(x, z)) : ys[i]; };   // só nos cantos da grade
  const grade = { altura: altG, passo: PASSO, n: LB / PASSO, pinta: doChao, cabe }, noMato = (u, v) => { for (let i = 0; i <= LB; i += 2) for (let j = 0; j <= LB; j += 2) if (noFechado(u + i, v + j) < 4) return false; return true; }, fina = gradeLarga({ ...grade, vezes: [1] }), larga = gradeLarga({ ...grade, vezes: [4, 2, 1] }), distante = gradeLarga({ ...grade, vezes: [8, 4, 2] }), solo = Array.from({ length: NB * NB }, (_, b) => {
    const xa = x0 + (b % NB) * LB, za = z0 + Math.floor(b / NB) * LB, g = (noMato(xa - PX, za - PZ) ? larga(xa, za, 0.06) : fina(xa, za, 1)); return g && (Math.hypot(xa + LB / 2 - PX, za + LB / 2 - PZ) > 40 ? comLonge(g, larga(xa, za, 0.1), distante(xa, za, 0.3), distante(xa, za, 0.8)) : comLonge(g, larga(xa, za, 0.05), larga(xa, za, 0.12))); });

  const cen = criarCenario({ PX, PZ, alt, col: colC, chao, sorte: rng(771), por, porPeca: porV, luzes, reserva: (x, z, r) => solidos.push({ x, z, r }), REG });

  // lama e água: quadrados de 1 m só onde elas existem (e um pouco por baixo da beira)
  const uL = { ...luzDoCeu, ...brumaPantano, tempo: uniformes.tempo, mascara: uniformes.mascara, sombra: uniformes.sombra, pal: { value: coresFixas([2, 4, 1, 15, 7, 5]) }, sapoL: { value: new THREE.Vector4() }, toras: { value: [new THREE.Vector4(), new THREE.Vector4()] }, rumoT: { value: [new THREE.Vector2(0, 1), new THREE.Vector2(0, 1)] } };
  const matLama = new THREE.ShaderMaterial({ uniforms: uL, vertexShader: VERT_LAMA, fragmentShader: FRAG_LAMA, defines: { CLAREIRA: '' } });
  const matCanal = new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, ...brumaPantano, tempo: uniformes.tempo, mascara: uniformes.mascara, sombra: uniformes.sombra, pal: { value: coresFixas([1, 3, 13, 12, 7]) } }, vertexShader: VERT_CANAL, fragmentShader: FRAG_CANAL, defines: { CLAREIRA: '' } });
  const poca = (dist, matP, y, corre, ate = 36) => {
    const L = Array.from({ length: NB * NB }, () => []);
    for (let v = -ate; v < ate; v++) for (let u = -ate; u < ate; u++) { if (Math.hypot(u + 0.5, v + 0.5) > ate || dist(u + 0.5, v + 0.5) > 1.3) continue; L[iB(u + 0.5, v + 0.5)].push([u, v], [u, v + 1], [u + 1, v + 1], [u, v], [u + 1, v + 1], [u + 1, v]); }
    malhao(matP, [...L.entries()].filter(([, q]) => q.length).map(([b, q]) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap(([u, v]) => [PX + u, y, PZ + v]), 3)); if (corre) g.setAttribute('corre', new THREE.Float32BufferAttribute(q.flatMap(([u, v]) => { const c = Math.hypot(u, v) > MIOLO ? aguaDeFora(u, v) : canalPantano(u, v); return [c.s, c.lado]; }), 2)); return [b, { niveis: [g, g, g, g], fino: null }]; }));
  };
  poca(daLama, matLama, NIVEL, false); poca((u, v) => daAgua(u, v).d, matCanal, NIVEL, true, RAIO_ANEL - 2);

  // cais: tábuas da terra até um pouco dentro da lama; os dois troncos encostam neles
  const CAIS = 0.42, DENTRO = 0.9;
  const cais = (u, v, du, dv, luz = true) => {   // (u, v) = beira; (du, dv) = para que lado fica a lama
    const ry = Math.atan2(du, dv), em = (frente, lado) => [PX + u + du * frente + dv * lado, PZ + v + dv * frente - du * lado], m4 = (f, l, y, a = 0) => { const [x, z] = em(f, l); return mat4(x, y, z, ry + a); };
    for (let k = 0; k < 6; k++) por(new THREE.BoxGeometry(1.7 + (k % 3) * 0.12, 0.09, 0.32), m4(-0.95 + k * 0.37, (sorte() - 0.5) * 0.1, CAIS - 0.05 + (k % 2) * 0.01, (sorte() - 0.5) * 0.08), k % 2 ? R.tabua : R.madeira);
    for (const s of [-1, 1]) for (const f of [0.15, DENTRO]) { por(new THREE.CylinderGeometry(0.08, 0.1, 1.5, 5), m4(f, s * 0.88, 0.05), R.tronco); por(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 5), m4(f, s * 0.88, 0.83), R.madeira); }
    for (let k = 0; k < 4; k++) for (const s of [-0.45, 0, 0.45]) { const [x, z] = em(-0.8 + k * 0.42, s); col.adicionar({ x, z, r: 0.5, base: -1, topo: CAIS, tipo: 'tabua' }); }
    const Lc = cen.lugar(u, v, ry, 0); for (const s of [-1, 1]) { cen.corda(Lc, [s * 0.88, 0.74, 0.15], [s * 0.88, 0.74, DENTRO], 0.1, 0.028); for (let k = 0; k < 2; k++) Lc(new THREE.TorusGeometry(0.115, 0.03, 3, 7), mat4(s * 0.88, 0.7 - k * 0.07, DENTRO, 0, 1, 1, 1, Math.PI / 2), R.palha); Lc(new THREE.ConeGeometry(0.05, 0.3, 4), mat4(s * 0.88, 0.05, DENTRO + 0.1, 0, 1, 1, 1, Math.PI), R.musgo); }
    if (luz) lampiao(...em(-0.6, -1.15));
  };
  const lampiao = (x, z, alto = 1.6) => cen.lampiao(x - PX, z - PZ, alto);
  const [F1, F0] = PANTANO.faixa, ILHA = PANTANO.spa.ilhas[0], SPA0 = PANTANO.spa.u - PANTANO.spa.ru, SPA1 = ILHA[0] - ILHA[2], [G0, G1] = PANTANO.fosso;
  cais(0, F1, 0, -1); cais(0, F0, 0, 1); cais(SPA0, 0, 1, 0); cais(SPA1, 0, -1, 0); cais(0, G1, 0, -1); cais(0, G0, 0, 1); cais(-18.35, 0, -1, 0); cais(-23.5, 0, 1, 0);
  por(new THREE.CylinderGeometry(0.78, 0.95, 0.9, 8), mat4(PX, CAIS - 0.45, PZ + (G0 + G1) / 2, 0.3), R.rochedoClaro); col.adicionar({ x: PX, z: PZ + (G0 + G1) / 2, r: 0.75, base: -1, topo: CAIS, tipo: 'pedra' });   // pedra do meio do fosso: a Concha se alcança andando
  for (const [u, v] of [[-VOLTA + 1.4, 1.6], [2.2, -13.2], [-1.7, -11.2], [12.6, -11.6], [-8.6, 9.6], [8.8, 9.6]]) if (beiraPantano(u, v) > 0.4) lampiao(PX + u, PZ + v, 1.9);

  // ── Concha do Coral: leque de gomos em pé, no meio do mapa, com um palco baixo na frente ──
  const pes = [[-2.1, 1.3], [0, 1.7], [2.1, 1.3]].map(([d, k]) => [d, k, mat4(PX + d, 0.5, PZ - 3.4, d)]);   // pedras do pé da concha
  const LEQUE = 5.2, FUNDO_V = -2.6; {
    const g = juntar(cen.concha({ LEQUE, FUNDO_V })); cena.add(new THREE.Mesh(g, mat));
    // o vulto leva junto o palco e as pedras do pé: sem eles a concha pareceria boiar na neblina
    const gV = juntar([g, peca(new THREE.CylinderGeometry(3.4, 4.2, 0.9, 14), mat4(PX, 0.35, PZ + 0.6), R.madeira, R.madeira, () => REG), ...pes.map(([, k, m]) => peca(new THREE.DodecahedronGeometry(k, 0), m, R.rochedoClaro, R.rochedoClaro, () => REG))]);
    const vulto = new THREE.Mesh(gV, new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, ...brumaPantano, pal: { value: coresFixas([13, 5]) } }, vertexShader: VERT_LAMA, fragmentShader: FRAG_VULTO, defines: { CLAREIRA: '' }, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); cena.add(vulto);
    for (const [d, k, m] of pes) { por(new THREE.DodecahedronGeometry(k, 0), m, R.rochedoClaro); col.adicionar({ x: PX + d, z: PZ - 3.4, r: k * 0.9, base: -1, topo: 0.5 + k * 0.85, tipo: 'pedra' }); }
    col.adicionar({ x: PX, z: PZ + 0.6, r: 3.45, rv: 3.4, base: -1, topo: 0.67, tipo: 'palco' }); for (let k = -4; k <= 4; k++) col.adicionar({ x: PX + k * 0.85, z: PZ + FUNDO_V + 0.35 * Math.abs(k) * 0.3, r: 0.55, base: 0, topo: 5, tipo: 'concha' });
  }

  // ── cais, canal, Spa e cruzamento (as peças estão em pantano-cenario.js) ──
  const chaoEm = (u, v) => [PX + u, Y(u, v), PZ + v];
  const rumo = (s, l) => { const { eixo } = PANTANO.canal; for (let i = 0; i < eixo.length - 1; i++) { const [ax, az] = eixo[i], dx = eixo[i + 1][0] - ax, dz = eixo[i + 1][1] - az, L = Math.hypot(dx, dz); if (s <= L || i === eixo.length - 2) return [ax + dx / L * s + l * dz / L, az + dz / L * s - l * dx / L]; s -= L; } };
  cen.caisDaNeblina(); const fumo = cen.casaCururu(); cen.canal(rumo); cen.spa(); cen.cruzamento(); lampiao(PX - 25.6, PZ - 5.4);

  // ── Pedregal: as paredes do labirinto são afloramentos de rocha (peças em pantano-cenario.js) ──
  cen.pedregal(muros, (c, l) => [PANTANO.juncal.u0 + (c + 0.5) * PANTANO.juncal.celula, PANTANO.juncal.v0 - (l + 0.5) * PANTANO.juncal.celula], (u, v) => beiraPantano(u, v) > 0.5 && Math.hypot(u, v) < PANTANO.raio + 0.5);

  // árvores tortas de raiz alta (mangue) no barranco e na ilha, pedras, juncos e taboas
  const noPedregal = (u, v, f = 0) => u > PANTANO.juncal.u0 - f && u < -PANTANO.juncal.u0 + f && v < PANTANO.juncal.v0 + f;
  /** de perto, o mangue de sempre; a mais de 28 m da câmera ele vira uma árvore leve e, a mais de 44 m, duas placas cruzadas com a silhueta */
  function mangueDaBacia(u, v, e) {
    const n0 = listas.map((l) => l.length); cen.mangue(u, v, e); const L = listas.flatMap((l, i) => l.slice(n0[i])), y = Y(u, v), P = (g, m, c) => peca(g, mat4(PX + u, y, PZ + v, u).multiply(m), c, c, () => REG), copa = (x, h, r, c) => P(new THREE.IcosahedronGeometry(r * e, 0), mat4(x * e, h * e, 0, u, 1, 0.5, 1), c);
    const leve = juntar([P(new THREE.CylinderGeometry(0.12 * e, 0.24 * e, 2.8 * e, 4, 1, true), mat4(0, 1.3 * e, 0), R.tronco), copa(0.3, 2.95, 1.1, R.copaViva), copa(-0.6, 2.75, 0.8, R.musgoPedra)]);
    const placa = juntar([0, Math.PI / 2].flatMap((g) => [P(new THREE.PlaneGeometry(0.34 * e, 2.7 * e), mat4(0, 1.3 * e, 0, g), R.tronco), P(new THREE.CircleGeometry(1.35 * e, 6), mat4(0, 2.9 * e, 0, g, 1, 0.42, 1), R.copaViva)]));
    for (const g of L) { comLonge(g, noNivel(g, 1), null); g.userData.miuda = true; } comLonge(L[0], L[0].userData.longe[0], leve, placa).userData.miuda = false;
  }
  for (const [u, v, e] of ARVORES) if (livreDe(u, v, 0.4 * e + 0.9)) mangueDaBacia(u, v, e);
  const COR = [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.liquen, R.liquen]];
  for (const [u, v, e] of PEDRAS) {
    if (!livreDe(u, v, e + 0.5)) continue;
    const y = Y(u, v); listas[iB(u, v)].push(pedraFacetada(e, e * 0.85, (u * 31 + v * 7 + 900) | 0, COR, mat4(PX + u, y, PZ + v, sorte() * 6), () => REG)); colC.adicionar({ x: PX + u, z: PZ + v, r: e * 0.85, base: y - 0.5, topo: y + e * 0.75, tipo: 'pedra' }); chao.contato(PX + u, PZ + v, e * 0.95, 0.35);
  }
  const comRegiao = (g, x, y, z) => { const n = g.attributes.position.count; g.translate(x, y, z); g.setAttribute('aRegiao', new THREE.BufferAttribute(new Float32Array(n).fill(REG), 1)); return g; };
  for (let k = 0; k < 1500; k++) {
    const a = sorte() * 6.283, r = 33 * Math.sqrt(sorte()), u = Math.cos(a) * r, v = Math.sin(a) * r, d = beiraPantano(u, v); if (d < -0.35 || dTrilha(u, v) < 1 || Math.hypot(u, v - 0.6) < 4 || [[0, F1], [0, F0], [SPA0, 0], [SPA1, 0], [0, G1], [0, G0], [-18.35, 0], [-23.5, 0]].some(([p, q]) => Math.hypot(p - u, q - v) < 1.7) || !livreDe(u, v, 0.12)) continue;
    const x = PX + u, z = PZ + v, y = alt(x, z) - 0.03;
    if (d < 0.9 && k % 2) {   // taboas na beira
      for (let j = 0; j < 4; j++) { const a = j * 1.7 + k, h = 0.9 + sorte() * 0.7, bx = x + Math.cos(a) * 0.17, bz = z + Math.sin(a) * 0.17, m = mat4(bx, y, bz, a, 1, 1, 1, 0.09); if (j < 2) taboaParada(por, m, h, { e: 0.9 }); else por(new THREE.CylinderGeometry(0.006, 0.03, h, 3), m.multiply(mat4(0, h / 2, 0)), R.junco); }
    } else { const L = []; for (let j = 0; j < 6; j++) L.push([j * 1.05 + k, 0.05, 0.28 + sorte() * 0.3, 0.05, 0.45, j % 2]); porV(comRegiao(touceira(L, [R.capimPe, R.capimPe], [R.capimPonta, R.capimPonta], [R.capimMeio, R.capimMeio]), x, y, z), u, v); }
  }
  // miudezas: samambaias, tocos e cogumelos fora dos caminhos
  for (let k = 0, n = 0; k < 900 && n < 170; k++) {
    const a = sorte() * 6.283, r = 8 + 23 * Math.sqrt(sorte()), u = Math.cos(a) * r, v = Math.sin(a) * r, q = n % 10; if (beiraPantano(u, v) < 0.6 || dTrilha(u, v) < 1.5 || noPedregal(u, v, 0.5) || !livreDe(u, v, q === 0 ? 1 : 0.35)) continue; n++;
    if (q === 0) cen.toco(u, v, 0.9 + sorte() * 0.4); else if (q < 4) { cen.cog(u, v, 0.35 + sorte() * 0.3, k % 3 ? 0 : 1, k % 3); cen.cog(u + 0.32, v + 0.2, 0.22, k % 3 ? 0 : 1, k % 3); } else cen.samambaia(u, v, 1 + sorte() * 0.6);
  }
  cen.toco(2.5, 28.9, 0.95);   // o banquinho do pote dos girinos
  // extras: por último, para não mudar o sorteio de nada que já existe
  const presos = PRESOS.map((p) => cen.preso(...p)), bacia = cen.bacia(24.05, -1.2); cen.pista(RALI, NIVEL); cais(RALI.u0, F1, 0, -1, false); cen.placa(-26.9, -11.4, 0.25, ['TRILHA', 'DA SERRA'], 0.045, 0.7);   // capítulo 4
  // o anel: as cinco regiões em volta (pantano-anel.js), com sorteio próprio
  const anel = criarAnel({ cena, cen, col: colC, chao, mat, alt, PX, PZ, por, porV, luzes, REG, daBeira });
  // no céu aberto, até quantos metros da câmera cada tamanho aparece (letra de placa vale de mais longe)
  const TAM = [[0.15, 7.5], [0.25, 12], [0.4, 20], [0.65, 33], [1e9, 1e9]], some = (g) => g.userData.longe && !g.userData.miuda ? 1e9 : TAM[Math.max(g.userData.letra ? 3 : 0, TAM.findIndex(([r]) => g.boundingSphere.radius < r))][1];
  malhao(matChao, listas.map((L, b) => [b, solo[b] ? [solo[b], ...L] : L]).filter(([, L]) => L.length).map(([b, L]) => [b, fatiado(L, { some, sempre: (g) => g.userData.letra, nivel: NIVEIS })]), 1);

  // clarão das luzes: pontos que furam a neblina de perto (um desenho só para todas)
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(luzes.flatMap(([x, y, z]) => [x, y, z]), 3)); g.setAttribute('raio', new THREE.Float32BufferAttribute(luzes.map((l) => l[3]), 1));
    const alturaTela = { value: 200 }, V4 = new THREE.Vector4(), m = new THREE.Points(g, new THREE.ShaderMaterial({ depthWrite: false, uniforms: { tempo: uniformes.tempo, bruma: brumaPantano.bruma, alturaTela, pal: { value: coresFixas([9, 10]) } },
      vertexShader: 'attribute float raio; uniform float alturaTela, tempo; uniform vec4 bruma; varying float f; varying float d; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float ds = distance(w.xz, bruma.xy); f = 1.0 - smoothstep(9.0, 15.0, ds); d = smoothstep(3.0, 7.0, ds); w.xyz += normalize(cameraPosition - w.xyz) * 0.3; gl_Position = projectionMatrix * viewMatrix * w; float t = raio * (3.4 + 0.25 * sin(tempo * 5.0 + w.x * 7.0)); gl_PointSize = f <= 0.0 ? 0.0 : clamp(t * alturaTela * projectionMatrix[1][1] / gl_Position.w, 3.0, 64.0); if (f <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: '#include <hash_seguro>\n#include <ceu_luz>\n uniform vec3 pal[2]; varying float f; varying float d; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, b = bac(gl_FragCoord.xy + vec2(1.0, 0.0)); if (b > f || r > 1.0) discard; if (r < 0.34 * d) { gl_FragColor = vec4(pal[1], 1.0); return; } if (b > (1.0 - r) * 0.55) discard; gl_FragColor = vec4(r < 0.5 ? pal[1] : pal[0], 1.0); }' }));
    m.frustumCulled = false; m.renderOrder = 2; m.onBeforeRender = (rd) => { alturaTela.value = rd.getCurrentViewport(V4).w; }; cena.add(m); }

  // ── troncos: três círculos de apoio cada um (o sapo pisa neles como nas vitórias-régias, que já sabem carregar) ──
  const lirios = [], troncos = [];
  const criarTronco = (ua, va, ub, vb, manso, naLama = true, rio = null) => {   // trilho reto de (ua, va) a (ub, vb); s = metros percorridos
    const fim = rio ? compRio(rio) : Math.hypot(ub - ua, vb - va), du = (ub - ua) / fim, dv = (vb - va) / fim;
    const q = [], c = (g, m, s) => q.push(peca(g, m, s, s, () => REG));
    c(new THREE.CylinderGeometry(0.44, 0.47, MEIO_T * 2, 9, 1, true), mat4(0, -0.26, 0, 0, 1, 1, 1, Math.PI / 2), R.tronco);
    q.push(...pontasDaTora(mat4(0, -0.26, 0, 0, 1, 1, 1, Math.PI / 2), MEIO_T * 2, 0.44, 0.47, { lados: 9, reg: () => REG, semente: ua }));
    c(new THREE.CylinderGeometry(0.09, 0.13, 0.5, 5), mat4(0.45, 0.02, 0.5, 0, 1, 1, 1, 0, -0.9), R.tronco); c(new THREE.DodecahedronGeometry(0.17, 0), mat4(0.68, 0.18, 0.5, 1, 1, 0.8, 1), R.copaViva);
    c(new THREE.BoxGeometry(0.5, 0.05, 0.8), mat4(-0.05, 0.17, -0.55, 0.2), R.musgo);
    if (!manso) { for (const s of [-0.85, 0.85]) c(new THREE.CylinderGeometry(0.5, 0.5, 0.17, 9), mat4(0, -0.26, s, 0, 1, 1, 1, Math.PI / 2), R.caixa); }   // o tronco a jato tem duas faixas vermelhas
    else c(new THREE.CylinderGeometry(0.5, 0.5, 0.17, 9), mat4(0, -0.26, 0.9, 0, 1, 1, 1, Math.PI / 2), R.lanterna);
    const m = new THREE.Mesh(juntar(q), mat); cena.add(m);
    m.rotation.order = 'YXZ';
    const T = { ua, va, du, dv, rio, u: ua, v: va, s: 0, fim, vv: 0, manso, naLama, m, espera: 1.5, sentido: 1, vazio: 0, empurrao: 0, pontos: [] };
    for (const k of [-0.82, 0, 0.82]) { const l = { x: PX + ua + du * k, z: PZ + va + dv * k, y: NIVEL + TOPO_T, r: 0.52, visivel: true, peso: 0, k, tronco: T, vx: 0, vz: 0 }; T.pontos.push(l); lirios.push(l); }
    troncos.push(T); return T;
  };
  const folhas = cen.vitorias.map(({ u, v, r, flor, giro }, i) => { const m = malhaVitoria(r, flor ? 1 : 0, i % 3, { reg: () => REG, clareira: true }), inteira = m.geometry, longe = inteira.userData.longe ??= versaoLonge(inteira, 0.09); m.rotation.y = giro; cena.add(m); const l = { x: PX + u, z: PZ + v, y: NIVEL + 0.03, r, visivel: true, peso: 0, malha: m, inteira, longe }; lirios.push(l); return l; });
  const enc = DENTRO + MEIO_T + 0.12;
  criarTronco(0, F1 - enc, 0, F0 + enc, true); criarTronco(SPA0 + enc, 0, SPA1 - enc, 0, false);
  criarTronco(-20.75, -4.6, -21, 3, true, false); criarTronco(-17.3, -18.6, -19.8, -11.8, true, false);
  const rali = { ...RALI, troncos: [criarTronco(RALI.u0, 20.55, RALI.u1, 20.55, false), criarTronco(RALI.u1, 18.35, RALI.u0, 16.7, false)] };

  const PONTA = 1.4, dosRios = RIOS.map((r) => { const a = noRio(r, PONTA), b = noRio(r, compRio(r) - PONTA), T = criarTronco(a[0], a[1], b[0], b[1], false, false, r); T.s = PONTA; return T; });

  const part = criarParticulas(cena, alt);
  const lama = { em: (x, z) => (Math.hypot(x - PX, z - PZ) > MIOLO ? daLama(x - PX, z - PZ) < aguaDeFora(x - PX, z - PZ).d : x - PX > -5 || lamaPantano(x - PX, z - PZ) < canalPantano(x - PX, z - PZ).d), nivel: NIVEL, passos: PASSOS, saida: SAIDA };
  const agua = {
    superficie: (x, z) => (lama.em(x, z) || Math.hypot(x - PX, z - PZ) > RAIO_ANEL ? -99 : NIVEL), profundidade: (x, z) => Math.max(0, agua.superficie(x, z) - alt(x, z)),
    velocidade: (x, z) => { const u = x - PX, v = z - PZ, r = Math.hypot(u, v), c = r > MIOLO ? aguaDeFora(u, v) : canalPantano(u, v), f = c.d < 0 && (r < 28 || r > MIOLO) ? 0.45 : 0; return { x: c.dx * f, z: c.dz * f }; }, perturbar() {},
  };

  // ── clareiras ──
  const clar = [0, 1, 2].map(() => ({ t: 9, dur: 0 })); let vez = 0;
  const abrir = (o) => { const livre = clar.findIndex((c) => c.t >= c.dur); const i = livre >= 0 ? livre : vez; vez = (i + 1) % 3; clar[i] = { t: 0, ...o }; };
  const comp = (c) => c.L * Math.min(1, c.t / 0.55), forca = (c) => (c.t >= c.dur ? 0 : Math.min(1, c.t / 0.25) * Math.min(1, (c.dur - c.t) / (c.fim ?? 2.2)));
  /** toque: clareira redonda em volta do sapo, aberta por 5 s; depois fecha em 0,9 s */
  const coaxo = (x, z, k = 0) => abrir({ x, z, dx: 0, dz: 0, L: 0, r: 9 + 2.5 * k, dur: 5.9 + 4 * k, fim: 0.9 });   // k = 1: garganta de menta
  /** sopro na direção (dx, dz), força 0 a 1: abre o corredor e empurra os troncos que alcança. Devolve o que fez */
  function sopro(x, z, dx, dz, f, sobre, alc = 1) {
    abrir({ x, z, dx, dz, L: (9 + 5 * f) * alc, r: 3.4, dur: 10 });
    let r = null;
    for (const T of troncos) {
      const zt = PZ + T.v, ex = PX + T.u - x, ez = zt - z, emCima = sobre?.tronco === T;
      const ao = dx * T.du + dz * T.dv, frente = ex * dx + ez * dz, lado = Math.abs(ex * dz - ez * dx);
      if (!emCima && !(frente > 0 && frente < 9.5 * alc && lado < 1.7)) continue;
      const imp = (emCima ? -ao : ao) * (0.55 + 0.45 * f);   // em cima do tronco o sopro empurra o sapo (e o tronco) para trás
      if (Math.abs(imp) < 0.25) continue;
      if (T.manso) { T.espera = 0; T.sentido = Math.sign(imp); T.empurrao = 1.6; } else { const max = T.rio ? RIO.max : JATO.max; T.vv = Math.max(-max, Math.min(max, T.vv + imp * JATO.impulso)); if (T.rio && Math.abs(T.vv) > 0.8) T.sentido = Math.sign(T.vv); }
      r = { tronco: T, emCima };
    }
    return r;
  }

  // travessia limpa: de um cais ao outro, enquanto o sapo está no cais, no tronco ou no ar entre eles
  const zonas = [[0, F1, 0, F0], [SPA0, 0, SPA1, 0], [-18.35, 0, -23.5, 0]].map(([ua, va, ub, vb], i) => ({ ua, va, ub, vb, i, resta: 0, f: 0 }));
  let raliAtivo = false;
  function limparCanal(z, dt, sapo) {
    if (raliAtivo && z.i === 0) { z.resta = 0; z.f = Math.min(1, z.f + dt / 0.6); brumaPantano.clarB.value[3].set(ZONA.r, z.f); brumaPantano.clarA.value[3].set(PX + RALI.u0, PZ + 18.6, PX + RALI.u1, PZ + 18.6); return; }   // no rali a pista inteira fica limpa
    const u = sapo.x - PX, v = sapo.z - PZ, noCais = sapo.y > CAIS - 0.12 && Math.min(Math.hypot(u - z.ua, v - z.va), Math.hypot(u - z.ub, v - z.vb)) < 1.6, i = troncos.indexOf(sapo.sobre?.tronco);
    if (noCais || i === z.i || (i === 3 && z.i === 2)) z.resta = ZONA.fica; else if (sapo.estado !== 'ar') z.resta = Math.max(0, z.resta - dt);
    z.f = z.resta > 0 ? Math.min(1, z.f + dt / 0.6) : Math.max(0, z.f - dt / 2);
    brumaPantano.clarB.value[3 + z.i].set(ZONA.r, z.f * z.f * (3 - 2 * z.f)); brumaPantano.clarA.value[3 + z.i].set(PX + z.ua, PZ + z.va, PX + z.ub, PZ + z.vb);
  }

  const eventos = [];
  // tronco dos rios: segue a curva da água. Parte sozinho quando o sapo sobe, o sopro apressa ou vira, e vazio ele vem buscar quem está na água ou no cais mais perto
  function noTrilho(T, dt) {
    const p = noRio(T.rio, T.s), a = noRio(T.rio, T.s - 0.82), b = noRio(T.rio, T.s + 0.82), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; T.u = p[0]; T.v = p[1]; T.du = (b[0] - a[0]) / L; T.dv = (b[1] - a[1]) / L;
    for (const l of T.pontos) { const x = PX + T.u + T.du * l.k, z = PZ + T.v + T.dv * l.k; if (dt > 0) { l.vx = (x - l.x) / dt; l.vz = (z - l.z) / dt; } l.x = x; l.z = z; }
  }
  function moverNoRio(T, dt, sapo) {
    const leva = sapo.sobre?.tronco === T, b = T.fim - PONTA, k = (q) => 1 - Math.exp(-dt * q);
    if (!leva) T.parado = false; if (T.preso) T.vv = 0;
    else if (leva) {
      if (!T.leva) { T.espera = 0.9; if (T.s < PONTA + 3) T.sentido = 1; else if (T.s > b - 3) T.sentido = -1; T.parado = false; } T.vazio = 0; T.espera -= dt;
      const quer = T.parado || T.espera > 0 ? 0 : RIO.leva * T.sentido; T.vv += (quer - T.vv) * k(Math.abs(T.vv) > RIO.leva ? 0.32 : 1.6);
    } else if (sapo.estado !== 'ar' && (T.vazio += dt) > 2) {
      const u = sapo.x - PX, v = sapo.z - PZ; let alvo = Math.hypot(u - T.ua, v - T.va) < Math.hypot(u - T.fu, v - T.fv) ? PONTA : b; if (sapo.nadando) { const a = aguaDeFora(u, v); if (a.dx && RIOS.indexOf(T.rio) === a.rio) alvo = Math.max(PONTA, Math.min(b, a.s)); }
      let d = alvo - T.s; if (Math.abs(d) > 60 && Math.hypot(T.u - u, T.v - v) > 45) { T.s = alvo - Math.sign(d) * 42; d = alvo - T.s; }   // longe da vista: encurta a espera
      T.vv += (Math.sign(d) * Math.min(RIO.busca, Math.abs(d) * 0.9) - T.vv) * k(3);
    } else T.vv *= Math.exp(-dt * 0.6);
    T.leva = leva; T.s += T.vv * dt;
    if (T.s > b || T.s < PONTA) { if (leva && !T.parado && T.espera < 0) { T.parado = true; eventos.push({ tipo: 'encosta' }); } T.s = Math.max(PONTA, Math.min(b, T.s)); T.vv = 0; }
    noTrilho(T, dt);
  }
  for (const T of dosRios) { const b = noRio(T.rio, T.fim - PONTA); T.fu = b[0]; T.fv = b[1]; noTrilho(T, 0); }
  function mover(T, dt, sapo) {
    if (T.rio) return moverNoRio(T, dt, sapo);
    const leva = sapo.sobre?.tronco === T, ant = T.s, b = T.fim;
    if (T.manso) {
      T.empurrao = Math.max(0, T.empurrao - dt);
      if (T.espera > 0) { T.espera -= dt; T.vv *= Math.exp(-dt * 6); if (T.espera <= 0) T.sentido = T.s < b / 2 ? 1 : -1; }
      else {
        const resta = T.sentido < 0 ? T.s : b - T.s, quer = Math.min(T.empurrao > 0 ? 2.2 : 1.05, 0.25 + resta * 1.3) * T.sentido;
        T.vv += (quer - T.vv) * (1 - Math.exp(-dt * 2.5)); if (resta < 0.03) { T.espera = T.chamado ? 7 : 2.6; if (T.chamado) { T.chamado = false; T.empurrao = 0; } if (leva) eventos.push({ tipo: 'encosta' }); }
      }
    } else {
      T.vv *= Math.exp(-dt * JATO.arrasto); if (Math.abs(T.vv) < 0.05) T.vv = 0;
      T.vazio = leva || sapo.estado === 'ar' ? 0 : T.vazio + dt;
      // sem ninguém em cima por um tempo, ele volta devagar para o cais mais perto do sapo: nunca fica preso no meio
      if (T.vazio > 6) { const ao = (sapo.x - PX - T.ua) * T.du + (sapo.z - PZ - T.va) * T.dv, d = (ao < b / 2 ? 0 : b) - T.s; if (Math.abs(d) > 0.05) T.vv += (Math.sign(d) * Math.min(1, 0.2 + Math.abs(d)) - T.vv) * (1 - Math.exp(-dt * 2)); }
    }
    T.s += T.vv * dt;
    if (T.s > b || T.s < 0) { if (Math.abs(T.vv) > 0.7) eventos.push({ tipo: 'bate', forca: Math.min(1, Math.abs(T.vv) / 3) }); T.s = Math.max(0, Math.min(b, T.s)); T.vv = Math.abs(T.vv) > 0.7 ? -T.vv * 0.12 : 0; }
    T.u = T.ua + T.du * T.s; T.v = T.va + T.dv * T.s;
    const vel = dt > 0 ? (T.s - ant) / dt : 0; for (const l of T.pontos) { l.x = PX + T.u + T.du * l.k; l.z = PZ + T.v + T.dv * l.k; l.vx = vel * T.du; l.vz = vel * T.dv; }
  }

  let t = 0;
  const deCapsula = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, q = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / Math.max(1e-4, dx * dx + dz * dz))); return Math.hypot(x - ax - dx * q, z - az - dz * q); };
  let fecha = FECHA, tVida = 0, claro = 0; const N = { vozes: 0 };   // vozes do coral que já voltaram: cada uma empurra a neblina para mais longe
  // vida em volta do sapo (só o que está perto): fumaça da casa, vapor das tinas, vaga-lumes e bolhas
  const ac = Math.random, perto = (o, sapo, r) => Math.hypot(o.x - sapo.x, o.z - sapo.z) < r;
  function vida(dt, sapo) {
    tVida += dt; if (tVida < 0.12) return; tVida = 0;
    if (perto(fumo, sapo, 7) && ac() < 0.6) part.emitir({ x: fumo.x, y: fumo.y, z: fumo.z, vx: 0.12 + ac() * 0.1, vy: 0.5, vz: (ac() - 0.5) * 0.1, vida: 2.2, tam: 3, cores: [7, 6, 13] });
    for (const q of cen.vapor) if (perto(q, sapo, 7) && ac() < 0.3) part.emitir({ x: q.x + (ac() - 0.5) * 0.9, y: q.y, z: q.z + (ac() - 0.5) * 0.9, vx: 0.05, vy: 0.35, vz: 0, vida: 1.4, tam: 2, cores: [7, 7, 6] });
    if (ac() < 0.45) { const a = ac() * 6.283, r = 1.8 + ac() * 4, x = sapo.x + Math.cos(a) * r, z = sapo.z + Math.sin(a) * r; if (beiraPantano(x - PX, z - PZ) > 0) part.emitir({ x, y: alt(x, z) + 0.4 + ac() * 1.4, z, vx: (ac() - 0.5) * 0.4, vy: 0.08, vz: (ac() - 0.5) * 0.4, vida: 2.4, tam: 2, cores: [9, 10, 11, 10, 10, 9, 3] }); }
  }
  const TUDO = 130, VISTA = 66;   // a onda passa da beira do mapa; além de VISTA metros do sapo a neblina de distância cobre tudo (material.js)
  const raios = brumaPantano.aberto.value, SETOR = [(u, v) => -u - Math.abs(v), (u, v) => u - Math.abs(v), (u, v) => -v - Math.abs(u), (u, v) => v - Math.abs(u)]; let ceuF = 0;
  /** quantos quartos do mapa já abriram (na ordem oeste, leste, norte, sul). ja = sem a onda */
  const abrirQuartos = (n, ja) => { quartos = n; if (ja) { for (let i = 0; i < 4; i++) raios.setComponent(i, i < n ? TUDO : 0); ceuF = n > 3 ? 1 : 0; } };
  const esconde = (x, z, r, sapo) => {   // tudo a até r metros de (x, z) está coberto? (com folga para a ondulação da neblina)
    { const d = Math.hypot(x - sapo.x, z - sapo.z) - r; if (d <= fecha + 1.6) return false; if (d > VISTA + 2) return true; }
    if (quartos) { const u = x - PX, v = z - PZ, l = Math.hypot(u, v) - r - 2; for (let i = 0; i < 4; i++) if (raios.getComponent(i) > Math.max(0, l) && SETOR[i](u, v) * 0.7 > -r - 2.5) return false; }
    for (let i = 0; i < clar.length; i++) { const c = clar[i]; if (forca(c) > 0 && deCapsula(x, z, c.x, c.z, c.x + c.dx * comp(c), c.z + c.dz * comp(c)) - r <= c.r + 1.8) return false; }
    for (let i = 0; i < zonas.length; i++) { const q = zonas[i]; if (q.f > 0 && (raliAtivo && q.i === 0 ? deCapsula(x, z, PX + RALI.u0, PZ + 18.6, PX + RALI.u1, PZ + 18.6) : deCapsula(x, z, PX + q.ua, PZ + q.va, PX + q.ub, PZ + q.vb)) - r <= ZONA.r + 1.8) return false; }
    if (noRioF > 0 && deCapsula(x, z, frenteRio.x, frenteRio.y, frenteRio.z, frenteRio.w) - r <= ZONA.r + 1.8) return false;
    return true;
  };
  let viX = 1e9, viZ = 1e9, viQ = -1, vezS = 0;
  let noRioF = 0; const frenteRio = new THREE.Vector4();   // navegando num rio: a neblina abre um corredor para a frente
  /** 0 fora do Pedregal, 1 dentro (muda ao longo de larg metros) */
  const noLabirinto = (sapo, larg = 2) => { const u = sapo.x - PX, v = sapo.z - PZ, J = PANTANO.juncal, k = Math.max(0, Math.min(1, 1 + Math.min(u - J.u0, -J.u0 - u, J.v0 - v) / larg)); return k * k * (3 - 2 * k); };
  // as 5 áreas: (u, v) = onde a seta aponta; r = a que distância conta como visitada
  const areas = [{ nome: 'CAIS DA NEBLINA', u: 0, v: 27.5, r: 4 }, { nome: 'CANAL DOS TRONCOS', u: -25.4, v: -3, r: 2.4 }, { nome: 'LAMAÇAL DO SPA', u: 23.6, v: 0, r: 2 }, { nome: 'PEDREGAL', u: -1.75, v: -26.2, r: 2 }, { nome: 'CONCHA DO CORAL', u: 0, v: 1.6, r: 3 }].map((a) => ({ ...a, x: PX + a.u, z: PZ + a.v, y: Y(a.u, a.v) }));
  /** Ladislau apita: o tronco manso do cais vem para cá e espera mais um pouco */
  const chamarTronco = () => { const T = troncos[0]; T.chamado = T.s > 0.3; if (T.s <= 0.3) { T.espera = Math.max(T.espera, 6); T.vv = 0; return 'ja'; } T.espera = 0; T.sentido = -1; T.empurrao = 12; return 'vem'; };
  return {
    gente: () => criarGente({ cena, col, alt, chao, esconde }).then((g) => { g.chamarTronco = chamarTronco; g.emitir = (o) => part.emitir(o); g.clareira = (x, z) => coaxo(x, z, 1); return g; }),
    anel, dosRios, presos, bacia, rali, set raliAtivo(v) { raliAtivo = v; }, get raliAtivo() { return raliAtivo; },
    cena, malhoes, ceu, col, part, agua, lama, lirios, troncos, areas, tinas: cen.tinas, passosLama: PASSOS, eventos, coaxo, sopro, clar, zonas, altoDaCamera: (sapo) => noLabirinto(sapo, 4.5),   // a câmera começa a subir antes da entrada
    
    esconde, soproEm: (x, z) => clar.some((c) => c.L > 0 && forca(c) > 0.3 && deCapsula(x, z, c.x, c.z, c.x + c.dx * comp(c), c.z + c.dz * comp(c)) <= c.r),   // só o sopro comprido; o toque não conta
    soprado: (x, z) => clar.some((c) => forca(c) > 0.3 && deCapsula(x, z, c.x, c.z, c.x + c.dx * comp(c), c.z + c.dz * comp(c)) <= c.r), arcos: cen.arcos, abrirQuartos, get quartos() { return quartos; }, get ceuAberto() { return ceuF; }, set vozes(n) { N.vozes = n; }, get vozes() { return N.vozes; }, assentar() { claro = N.vozes; },
    chegada: { x: PX, z: PZ + 27.5, rumo: Math.PI },
    /** antes do sapo: os troncos andam e levam quem está em cima no mesmo passo */
    antes(dt, sapo) { for (const T of troncos) mover(T, dt, sapo); },
    depois(dt, sapo) {
      t += dt; vida(dt, sapo); part.atualizar(dt);
      for (const [i, c] of clar.entries()) { c.t += dt; const f = c.dur ? forca(c) : 0; brumaPantano.clarB.value[i].set(c.r ?? 1, f); if (f > 0) brumaPantano.clarA.value[i].set(c.x + c.dx * 1.0, c.z + c.dz * 1.0, c.x + c.dx * comp(c), c.z + c.dz * comp(c)); }
      for (const z of zonas) limparCanal(z, dt, sapo);
      { const T = sapo.sobre?.tronco?.rio ? sapo.sobre.tronco : null; noRioF = T ? Math.min(1, noRioF + dt / 0.8) : Math.max(0, noRioF - dt / 1.5); if (T) { const f = T.sentido * 20; frenteRio.set(PX + T.u, PZ + T.v, PX + T.u + T.du * f, PZ + T.v + T.dv * f); } if (noRioF > 0) { brumaPantano.clarA.value[3].copy(frenteRio); brumaPantano.clarB.value[3].set(ZONA.r, noRioF); } }
      for (let i = 0; i < 4; i++) { const a = raios.getComponent(i); if (i < quartos && a < TUDO) raios.setComponent(i, Math.min(TUDO, Math.max(3, a) + dt * (6 + a * 0.75))); }   // a onda sai devagar da Concha e acelera
      if (quartos > 3) ceuF = Math.min(1, ceuF + dt / 4); aberta.passo(dt, ceuF);
      claro += (N.vozes - claro) * (1 - Math.exp(-dt * 0.8)); const kF = (1 + 0.2 * claro) * (1 - 0.2 * noLabirinto(sapo)) + 1.9 * Math.max(0, Math.min(1, (Math.hypot(sapo.x - PX, sapo.z - PZ) - MIOLO - 1) / 9));   // fora da bacia ela é bem mais rala
        // no Pedregal ela fecha mais
      fecha = FECHA * kF; brumaPantano.bruma.value.set(sapo.marcha.x, sapo.marcha.z, PERTO * kF, CHEIA * kF); brumaPantano.brumaL.value.set(OPACA - 0.06 * claro, LONGE * kF, fecha); brumaPantano.tempoB.value = t;
      uL.sapoL.value.set(sapo.x, sapo.z, sapo.naLama ? 0.1 + 0.9 * sapo.afundado : 0, 0);
      for (const l of folhas) { l.peso *= Math.exp(-dt * 3); l.y = NIVEL + 0.05 - l.peso * 0.045; l.malha.position.set(l.x, l.y - 0.015, l.z); l.malha.rotation.z = l.peso * 0.06 * Math.sin(t * 7 + l.x); { const d = Math.hypot(l.x - sapo.x, l.z - sapo.z), perto = l.malha.geometry === l.inteira; if (perto ? d > 21 : d < 19) l.malha.geometry = perto ? l.longe : l.inteira; } l.malha.visible = !esconde(l.x, l.z, l.r, sapo); }
      const marca = troncos.filter((T) => T.naLama).sort((a, b) => Math.hypot(a.u + PX - sapo.x, a.v + PZ - sapo.z) - Math.hypot(b.u + PX - sapo.x, b.v + PZ - sapo.z)).slice(0, 2);   // a lama desenha a beirinha dos dois troncos mais perto
      for (const [i, T] of troncos.entries()) {
        const peso = Math.max(...T.pontos.map((l) => l.peso)), onde = T.pontos.reduce((a, l) => a + l.peso * l.k, 0); for (const l of T.pontos) l.peso *= Math.exp(-dt * 3);
        T.afunda = (T.afunda ?? 0) + (peso * 0.05 - (T.afunda ?? 0)) * (1 - Math.exp(-dt * 6)); T.incl = (T.incl ?? 0) + (onde * 0.035 - (T.incl ?? 0)) * (1 - Math.exp(-dt * 5));
        T.m.position.set(PX + T.u, NIVEL + TOPO_T - 0.18 - T.afunda + 0.012 * Math.sin(t * 1.7 + i * 2), PZ + T.v); T.m.rotation.set(T.incl, Math.atan2(T.du, T.dv), 0.02 * Math.sin(t * 1.2 + i));
        T.m.visible = !esconde(PX + T.u, PZ + T.v, MEIO_T, sapo); const j = marca.indexOf(T); if (j >= 0) { uL.toras.value[j].set(PX + T.u, PZ + T.v, MEIO_T - 0.4, Math.min(0.5, Math.abs(T.vv) * 0.25)); uL.rumoT.value[j].set(T.du, T.dv); }
      }
      // coberto pela neblina ou não: um terço dos setores por quadro (a folga de esconde() cobre três passos). Mudou de lugar de repente: todos
      { const tudo = Math.abs(sapo.x - viX) + Math.abs(sapo.z - viZ) > 0.6 || quartos !== viQ; viX = sapo.x; viZ = sapo.z; viQ = quartos; vezS = (vezS + 1) % 3; for (let i = tudo ? 0 : vezS; i < setores.length; i += tudo ? 1 : 3) { const q = setores[i]; q.t.coberto = esconde(q.x, q.z, q.r, sapo); } } anel.passo(dt, t, sapo, esconde, part);
    },
    reiniciar() { for (const T of troncos) { T.s = T.rio ? PONTA : 0; T.vv = 0; T.preso = T.parado = T.leva = false; if (T.rio) noTrilho(T, 0); T.espera = 1.5; T.sentido = 1; T.vazio = 0; } for (const c of clar) c.t = c.dur = 0; for (const z of zonas) z.resta = z.f = 0; eventos.length = 0; },
  };
}
