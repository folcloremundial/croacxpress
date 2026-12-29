// Capítulo 5: o mapa do Ninho das Nuvens. Quatro ilhas em volta e o Ninho no meio, no alto: subir é dar a volta (espiral, 25 m). Aqui mora o que é
// parado: as ilhas e o que há em cima delas. Ventos, nuvens e voo estão em ninho.js; os moradores, em ninho-gente.js; as sete ilhas novas, em ninho-terras.js.
// Tudo num malhão só, com menos detalhe de longe (juntos.js). Nada é transparente.
import * as THREE from 'three';
import { R } from './material.js';
import { criarCatavento } from './catavento.js';
import { banco, caixote, emLugar } from './quintal.js';
import { peca, mat4, rng } from './geo.js';
import { criarMalhao, fatiado } from './juntos.js';
import { VENTOS_NOVOS, enfeitarMiolo, montarTerras } from './ninho-terras.js';

const REG = () => 4, RODA = 26, volta = (g, d = RODA) => ({ x: Math.sin(g / 57.29578) * d, z: Math.cos(g / 57.29578) * d });
/** x, z em volta do meio do mapa, raio e altura do chão */
export const ILHAS = [
  { id: 'varanda', nome: 'MIRANTE DOS VENTOS', ...volta(0), r: 7, y: 0 },
  { id: 'varal', nome: 'VARAL DAS NUVENS', ...volta(75), r: 6.2, y: 6 },
  { id: 'redemoinho', nome: 'REDEMOINHO', ...volta(150), r: 5.6, y: 12 },
  { id: 'arquivo', nome: 'ARQUIVO DAS CARTAS', ...volta(225), r: 6.4, y: 18.6 },
  { id: 'ninho', nome: 'GRANDE NINHO', x: 0, z: 0, r: 7.5, y: 25 },
];
const [VAR, VRL, RED, ARQ, NIN] = ILHAS;
/** rumo de uma ilha para outra (0 = +z), e um ponto a d metros do meio de a no caminho de b, desviado de lado */
export const rumoDe = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const rumoA = (a, b, d, lado = 0) => { const r = rumoDe(a, b); return { x: a.x + Math.sin(r) * d + Math.cos(r) * lado, z: a.z + Math.cos(r) * d - Math.sin(r) * lado }; };

/** colunas de vento: a verde sobe sempre, a laranja respira. base: abaixo dela o vento não pega */
export const VENTOS = [
  { id: 'verde', tipo: 'sobe', ...rumoA(VAR, VRL, 14.6), r: 2.4, base: -7, topo: 9 },
  { id: 'laranja', tipo: 'respira', ...rumoA(RED, ARQ, 9.2), r: 2.6, base: 4, topo: 19.8 },
  { id: 'alto', tipo: 'sobe', ...rumoA(ARQ, NIN, 16.1), r: 2.2, base: 19.4, topo: 27.2 },
];
/** a fita azul: do Varal ao Redemoinho, fazendo a curva por fora */
export const FITA = [[13.4, 0, 8.3], [16.5, -2.6, 9.2], [19.6, -3.4, 10.9], [22.6, -2.4, 12.6], [25, -0.6, 13.6]].map(([d, l, y]) => { const p = rumoA(VRL, RED, d, l); return [p.x, y, p.z]; });
export const NUVEM = { ...rumoA(ARQ, RED, 9.3), y: 16.4, passo: 1.4, r: 0.92 };
/** a nuvem lavada da Teca, do lado de fora do Varal: a segunda nuvem moldável (só acorda na missão dos óculos), com o varalzinho dos óculos em cima */
export const LAVADA = { ...volta(75, RODA + 8.7), y: 6.1, passo: 1.4, r: 0.92 };
/** caixas de correio distantes, cada uma na sua nuvenzinha: só uma carta jogada chega lá. h = altura do poste; de = de onde se joga */
const longe = (i, g, d, dy) => { const p = volta(g, d); return { p: [i.x + p.x, i.z + p.z], y: i.y + dy, h: 1.1, de: [i.x + p.x * 0.35, i.z + p.z * 0.35] }; };
/** o Mar de Nuvens Moldáveis: a travessia do lado de lá, do Mirante ao Grande Ninho (as nuvens estão em ninho-nuvens.js). Pedras que flutuam: chão firme */
export const PEDRAS = [{ id: 'mar1', x: -11.9, z: 24.7, r: 2.3, y: 1.2 }, { id: 'mar2', x: -20.5, z: 16.5, r: 2.4, y: 4.6 }, { id: 'mar3', x: -26.8, z: -2.5, r: 2.5, y: 7 }, { id: 'mar4', x: -17, z: 4.5, r: 2.2, y: 11 }];
/** a = para onde a ponte dourada estica; n = gomos */
const [, , M3, M4] = PEDRAS;
export const FOFAS = [{ x: -18.8, z: 22.6, y: 2, r: 1.55 }, { x: -24.6, z: 12.4, y: 4.7, r: 1.8 }];
export const DOURADAS = [{ x: -27.6, z: 7.6, y: 5.7, para: M3, n: 6, passo: 1.22, sobe: 0.19 }, { x: M3.x - 3.05, z: M3.z - 1.9, y: 7.05, para: { x: M3.x - 30.5, z: M3.z - 19 }, n: 6, passo: 1.2, sobe: 0.1 }];
/** as cinzas, em zigue-zague da pedra 3 à 4 */
export const CINZAS = [[3.5, 0.9], [5.4, -1.1], [7.3, 1.1], [9.0, -0.9]].map(([d, l], k) => ({ ...rumoA(M3, M4, d, l), y: 7.8 + k * 0.8, r: 1.12 }));
/** as três penas da Prova dos Céus: em cima da fofa, na ponta da ponte dourada e girando no vento do alto */
export const PENAS = [{ x: FOFAS[1].x, z: FOFAS[1].z, y: 10.4 }, { ...rumoA(DOURADAS[1], DOURADAS[1].para, 5.9), y: 8.6 }, { x: -11.6, z: 6.9, y: 19, gira: 1.2 }];
VENTOS.push({ id: 'mirante', tipo: 'sobe', x: -15.4, z: 20.4, r: 1.9, base: -7, topo: 7 }, { id: 'altinho', tipo: 'sobe', x: -11.6, z: 6.9, r: 2.9, base: 9.4, topo: 27.6, tranca: true }, ...VENTOS_NOVOS);
/** o altar da Carta Real e a corrente que desce ao Lago Real (capítulo 6), na beira do lado para onde a gota aponta */
export const ALTAR = { x: Math.sin(1.45) * 5.3, z: Math.cos(1.45) * 5.3, y: 25, g: 1.45 }, PORTAL = { g: 1.95, x: Math.sin(1.95) * 6.7, z: Math.cos(1.95) * 6.7, y: 25 };
export const CAIXAS = [{ id: 'varanda', ...longe(VAR, 285, 15.5, 0.2) }, { id: 'varal', ...longe(VRL, 18, 15, 1.2) }, { id: 'redemoinho', ...longe(RED, 185, 15, 0.8) }, { id: 'arquivo', ...longe(ARQ, 318, 15.5, -0.6) }];
/** as quatro cestas do Arquivo (missão 4): em meia-lua, de frente para quem chega */
export const CESTAS = [['vale', 24], ['bosque', 71], ['pantano', 118], ['serra', 168]].map(([id, g]) => { const p = volta(g, 3.1); return { id, x: ARQ.x + p.x, z: ARQ.z + p.z, y: ARQ.y, g: g / 57.29578 }; });
/** pontes de nuvens pequenas: elas dormem encostadas na ilha e o sopro as leva até o posto (d = metros do meio da ilha, y = topo) */
export const PONTES = [
  { id: 'varal', de: VRL, para: RED, postos: [[7.9, 6.5], [10.6, 7.3]], dorme: [-0.42, 0.42] },
  { id: 'arquivo', de: ARQ, para: NIN, postos: [[8, 19.1], [10.6, 19.8], [13.1, 20.5]], dorme: [-0.4, 0, 0.4] },
];
/** o redemoinho que desce ao Cume, na beira de fora da Varanda */
export const DESCE = { x: VAR.x, z: VAR.z + 4.9, r: 1, y: VAR.y };

/** onde cada morador fica: x, z em volta do meio, altura e rumo */
const de = (i, para, d, lado, dy = 0) => ({ ...rumoA(i, para, d, lado), y: i.y + dy });
const olha = (p, q) => ({ ...p, rumo: Math.atan2(q.x - p.x, q.z - p.z) });
export const LUGAR = {
  urbano: olha(de(VAR, VRL, 2.9, 1.9, 0.07), { x: VAR.x - 0.6, z: VAR.z + 1.4 }),
  teca: olha(de(VRL, RED, 1.5, 0.4, 0.75), VAR), ventinho: olha(de(RED, ARQ, 0, 0, 0.25), VRL),
  zum: olha(de(RED, ARQ, 2.3, -2.6), VRL), cegonha: olha(de(NIN, ARQ, -1.4, 0.4), ARQ),
};

export function montarMapa({ cena, mat, col, X0, Z0 }) {
  const sorte = rng(55), areas = ILHAS.map((i) => ({ ...i, u: i.x, v: i.z, x: X0 + i.x, z: Z0 + i.z })); let L = [];
  const P = (g, m, c, v = c) => L.push(peca(g, m, c, v, REG)), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), S = (r, a = 6, b = 4) => new THREE.SphereGeometry(r, a, b), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);
  /** vara de um ponto a outro */
  const vara = (p, q, r, cor, n = 5) => { const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), d = b.clone().sub(a), l = d.length(); P(C(r * 0.9, r, l, n), new THREE.Matrix4().compose(a.add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), cor); };
  /** corpo que não se atravessa: baixo o bastante vira degrau */
  const solido = (x, z, r, base, topo, tipo) => col.adicionar({ x: X0 + x, z: Z0 + z, r, base, topo, tipo });
  const LACRE = [R.flVermelha, R.gota, R.flAmarela, R.flRosa];
  /** envelope: papel, aba e lacre. M = onde fica (deitado, virado para cima) */
  const envelope = (M, k = 1, lacre = 0) => { P(B(0.46 * k, 0.05 * k, 0.31 * k), M, R.nuvemViva); P(K(0.2 * k, 0.012, 3), M.clone().multiply(mat4(0, 0.03 * k, -0.035 * k, Math.PI, 1, 1, 0.62)), R.nuvemSeca); P(B(0.08 * k, 0.03 * k, 0.08 * k), M.clone().multiply(mat4(0, 0.035 * k, 0.02 * k)), LACRE[lacre % 4]); };
  const cataventos = areas.cataventos = [], catavento = (x, y, z, h, rumo, cor) => { cataventos.push(criarCatavento({ cena, mat, x: X0 + x, y, z: Z0 + z, h, rumo, k: 0.5, cores: cor, REG, base: false })); solido(x, z, 0.08, y, y + h, 'mastro'); };
  /** biruta: um mastro com um pano na beira de onde se decola, apontando para o próximo vento */
  const biruta = (i, alvo) => { const a = rumoDe(i, alvo), d = i.r * 0.84, x = i.x + Math.sin(a) * d + Math.cos(a) * 1.5, z = i.z + Math.cos(a) * d - Math.sin(a) * 1.5; P(C(0.045, 0.06, 1.9), mat4(x, i.y + 0.95, z), R.tabua); for (let k = 0; k < 3; k++) P(C(0.2 - k * 0.045, 0.16 - k * 0.045, 0.3, 7), mat4(x + Math.sin(a) * (0.2 + k * 0.29), i.y + 1.78 - k * 0.02, z + Math.cos(a) * (0.2 + k * 0.29), a, 1, 1, 1, -Math.PI / 2), k % 2 ? R.nuvemViva : R.caixa); solido(x, z, 0.1, i.y, i.y + 1.9, 'mastro'); };

  /** a ilha: chão em cima, torrão de terra e pedra afinando para baixo, com nuvem embolada em volta */
  const ilha = (i, k, chao) => {
    P(C(i.r, i.r * 1.02, 0.28, 20), mat4(i.x, i.y - 0.14, i.z), chao); P(C(i.r * 0.99, i.r * 0.72, 0.9, 12), mat4(i.x, i.y - 0.72, i.z, 0.3), R.barranco); P(C(i.r * 0.74, i.r * 0.1, i.r * 0.6, 8), mat4(i.x, i.y - 1.1 - i.r * 0.3, i.z, 0.8), R.rochedo);
    const n = Math.round(i.r * 1.9); for (let j = 0; j < n; j++) { const a = j / n * 6.283 + sorte() * 0.4, d = i.r * (0.8 + sorte() * 0.18), s = 0.75 + sorte() * 0.6; P(new THREE.IcosahedronGeometry(s, 1), mat4(i.x + Math.sin(a) * d, i.y - 1.45 - sorte() * 0.5, i.z + Math.cos(a) * d, a, 1.25, 0.7, 1.25), R.nuvemViva); }
    col.adicionar({ x: X0 + i.x, z: Z0 + i.z, r: i.r, base: i.y - 1.7, topo: i.y, tipo: 'ilha', ilha: areas[k] });
  };
  const TAM = 14, casas = new Map(), fecha = () => { for (const g of L) { g.computeBoundingSphere(); const c = g.boundingSphere.center, k = Math.floor(c.x / TAM) + ',' + Math.floor(c.z / TAM); g.translate(X0, 0, Z0); g.boundingSphere = null; (casas.get(k) ?? casas.set(k, []).get(k)).push(g); } L = []; };
  /** cerquinha na beira, com vãos (rumos livres e meia abertura de cada um) */
  const cerca = (i, d, vaos) => { const n = Math.round(d * 6.283 / 1.15), livre = (a) => vaos.some(([v, m]) => Math.abs(Math.atan2(Math.sin(a - v), Math.cos(a - v))) < m), pt = (a, y) => [i.x + Math.sin(a) * d, i.y + y, i.z + Math.cos(a) * d]; for (let k = 0; k < n; k++) { const a = k / n * 6.283, b = (k + 1) / n * 6.283; if (livre(a)) continue; P(C(0.07, 0.08, 0.78, 6), mat4(...pt(a, 0.39)), R.cerca); P(S(0.09, 6, 4), mat4(...pt(a, 0.8)), R.caixa); solido(...[0, 2].map((q) => pt(a, 0)[q]), 0.12, i.y, i.y + 0.8, 'cerca'); if (livre(b)) continue; for (const y of [0.32, 0.6]) vara(pt(a, y), pt(b, y), 0.035, R.cerca, 4); const m = pt((a + b) / 2, 0); solido(m[0], m[2], 0.3, i.y, i.y + 0.62, 'cerca'); } };

  // ── Varanda do Vento: um tablado de tábuas com vista, birutas e cataventos ──
  ilha(VAR, 0, R.copaViva); { const a = rumoDe(VAR, VRL); for (let k = -5; k <= 5; k++) { const w = 2 * Math.sqrt(4.7 * 4.7 - (k * 0.82) ** 2); P(B(0.78, 0.1, w), mat4(VAR.x + Math.cos(a) * k * 0.82, 0.02, VAR.z - Math.sin(a) * k * 0.82, a), k % 2 ? R.madeira : R.tetoEscuro); } solido(VAR.x, VAR.z, 4.6, -0.5, 0.07, 'tablado');
    cerca(VAR, 6.45, [[a, 0.62], [Math.PI, 0.5], [rumoDe(VAR, PEDRAS[0]), 0.3]]); biruta(VAR, PEDRAS[0]); biruta(VAR, VENTOS[0]);
    for (const [g, h, c] of [[2.2, 1.5, ['Verm', 'Amar']], [2.6, 1.1, ['Azul', 'Rosa']], [3.75, 1.35, ['Amar', 'Azul']], [4.02, 1.7, ['Rosa', 'Verm', 'Amar', 'Azul']]]) catavento(VAR.x + Math.sin(g) * 5.7, 0, VAR.z + Math.cos(g) * 5.7, h, a, c);
    const bx = VAR.x - 3.1, bz = VAR.z - 0.6; banco(emLugar(P, mat4(bx, 0.07, bz, Math.PI / 2)), 2.0, R.papelAzul); for (const s of [-0.6, 0, 0.6]) solido(bx, bz + s, 0.32, 0, 0.42, 'banco');
    for (const [x, z, s] of [[2.6, 3.1, 0.62], [3.2, 2.7, 0.5], [2.75, 3.0, 0.42]]) { const y = s < 0.45 ? 0.68 : 0.07; caixote(emLugar(P, mat4(VAR.x + x, y, VAR.z + z, x, s / 0.72, s / 0.55, s / 0.72))); if (y < 0.5) solido(VAR.x + x, VAR.z + z, s * 0.6, 0, y + s, 'caixote'); }
    fecha(); }

  // ── Varal das Nuvens: três cordas com nuvens lavadas, prendedores e a tina ──
  ilha(VRL, 1, R.copaViva); { const a = rumoDe(VRL, RED) + 1.5708, ax = Math.sin(a), az = Math.cos(a), px = -az, pz = ax, no = (u, w, y) => [VRL.x + ax * u + px * w, 6 + y, VRL.z + az * u + pz * w];
    for (const [w, m] of [[-3.1, 2.9], [0.4, 3.9]]) {
      for (const s of [-1, 1]) { const q = no(s * m, w, 0); P(C(0.07, 0.1, 2.5, 6), mat4(q[0], 7.25, q[2]), R.tronco); vara(no(s * m, w - 0.45, 2.36), no(s * m, w + 0.45, 2.36), 0.05, R.tronco); solido(q[0], q[2], 0.14, 6, 8.5, 'mastro'); }
      const corda = (u) => 2.3 - 0.3 * (1 - (u / m) ** 2); for (let k = 0; k < 6; k++) { const u0 = -m + k * m / 3, u1 = u0 + m / 3; vara(no(u0, w, corda(u0)), no(u1, w, corda(u1)), 0.02, R.nuvemViva, 3); }
      const n = Math.floor(m * 2 / 1.25); for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 1.25, y = corda(u), T = (k + (w > 0 ? 1 : 0)) % 3; for (const s of [-1, 1]) P(B(0.06, 0.16, 0.08), mat4(...no(u + s * 0.3, w, y), a), R.flAmarela);
        if (T < 2) { P(new THREE.IcosahedronGeometry(0.5, 1), mat4(...no(u, w, y - 0.42), a, 0.34, 0.78, 1), R.nuvemViva); for (const s of [-1, 1]) P(new THREE.IcosahedronGeometry(0.3, 1), mat4(...no(u + s * 0.28, w, y - 0.68 - 0.08 * s), a, 0.42, 0.9, 1), T ? R.conchaPele : R.nuvemViva); }
        else for (const s of [-1, 1]) { P(B(0.1, 0.4, 0.17), mat4(...no(u + s * 0.17, w, y - 0.22), a), s > 0 ? R.flRosa : R.gota); P(B(0.1, 0.14, 0.3), mat4(...no(u + s * 0.17 + 0.07, w, y - 0.45), a), s > 0 ? R.flRosa : R.gota); } }
    }
    const t = no(1.6, 3.6, 0); P(C(0.75, 0.6, 0.55, 12), mat4(t[0], 6.27, t[2]), R.madeira); P(C(0.77, 0.74, 0.08, 12), mat4(t[0], 6.44, t[2]), R.pedra); for (let k = 0; k < 9; k++) P(new THREE.IcosahedronGeometry(0.2 + (k % 3) * 0.06, 1), mat4(t[0] + Math.sin(k * 0.8) * (k ? 0.42 : 0), 6.6 + (k ? 0 : 0.14), t[2] + Math.cos(k * 0.8) * (k ? 0.42 : 0)), R.nuvemViva); solido(t[0], t[2], 0.78, 6, 6.72, 'tina');
    for (const [u, w] of [[-2.4, 2.5], [2.9, -1.5]]) { const c = no(u, w, 0); P(C(0.4, 0.3, 0.36, 8), mat4(c[0], 6.18, c[2]), R.palha); for (let k = 0; k < 5; k++) P(new THREE.IcosahedronGeometry(0.19, 1), mat4(c[0] + Math.sin(k * 1.26) * 0.17, 6.4, c[2] + Math.cos(k * 1.26) * 0.17), k % 2 ? R.conchaPele : R.nuvemViva); solido(c[0], c[2], 0.4, 6, 6.45, 'cesto'); }
    biruta(VRL, RED); fecha(); }

  // ── Redemoinho: a ilha que o vento varreu em espiral, com cataventos e o que ele trouxe ──
  ilha(RED, 2, R.copaViva); { const a = rumoDe(RED, ARQ);
    for (let k = 0; k < 34; k++) { const f = k / 34, g = a + f * 11, d = 0.5 + f * 4.4; P(new THREE.DodecahedronGeometry(0.13 + f * 0.09), mat4(RED.x + Math.sin(g) * d, 12.02, RED.z + Math.cos(g) * d, g, 1.2, 0.4, 0.9), k % 3 ? R.rochedoClaro : R.nuvemViva); }
    for (let k = 0; k < 6; k++) { const g = a + 0.95 + k * 0.82; catavento(RED.x + Math.sin(g) * 5, 12, RED.z + Math.cos(g) * 5, 1 + (k % 3) * 0.35, g + 2.6, [['Verm', 'Amar'], ['Azul', 'Amar'], ['Amar', 'Rosa'], ['Rosa', 'Azul']][k % 4]); }
    for (let k = 0; k < 7; k++) { const g = a + 2.4 + k * 0.33, d = 2.6 + (k % 3) * 0.7; envelope(mat4(RED.x + Math.sin(g) * d, 12.05, RED.z + Math.cos(g) * d, g * 3, 1, 1, 1, 0, k % 2 ? 0.06 : -0.05), 1, k); }
    for (const [g, s] of [[2.5, 0.75], [2.95, 0.5], [-1.2, 0.62]]) { const x = RED.x + Math.sin(a + g) * 4.1, z = RED.z + Math.cos(a + g) * 4.1; P(new THREE.DodecahedronGeometry(s), mat4(x, 12 + s * 0.35, z, g, 1, 0.8, 1), R.rochedo); solido(x, z, s * 0.85, 12, 12 + s * 0.95, 'pedra'); }
    biruta(RED, ARQ); fecha(); }

  // ── Arquivo das Cartas: prateleiras de galho em meia-lua e montes de envelopes que ninguém entregou ──
  ilha(ARQ, 3, R.copaViva); { const a = rumoDe(ARQ, NIN), b = rumoDe(ARQ, RED), fundo = Math.atan2(-(Math.sin(a) + Math.sin(b)), -(Math.cos(a) + Math.cos(b))), y0 = 18.6;
    for (let e = 0; e < 5; e++) {
      const g = fundo + (e - 2) * 0.56, cx = ARQ.x + Math.sin(g) * 5.2, cz = ARQ.z + Math.cos(g) * 5.2, lx = Math.cos(g), lz = -Math.sin(g), no = (u, y, f = 0) => [cx + lx * u - Math.sin(g) * f, y0 + y, cz + lz * u - Math.cos(g) * f];
      for (const s of [-1, 1]) { vara(no(s * 1.22, 0), no(s * 1.16, 2.35), 0.09, R.tronco, 6); vara(no(s * 1.16, 1.9), no(s * 1.5, 2.7), 0.045, R.tronco, 5); P(new THREE.IcosahedronGeometry(0.2, 0), mat4(...no(s * 1.52, 2.75), e, 1.2, 0.7, 1.2), R.sebe); }
      for (let p = 0; p < 3; p++) { const y = 0.42 + p * 0.68; vara(no(-1.32, y), no(1.32, y), 0.075, R.tabua, 5); P(B(2.4, 0.05, 0.42), mat4(...no(0, y + 0.06), g), R.madeira); for (let k = 0; k < 8; k++) { if ((e * 7 + p * 5 + k * 3) % 11 === 0) continue; const h = 0.34 + ((k * 7 + e + p) % 3) * 0.05; P(B(0.2, h, 0.32), mat4(...no(-1 + k * 0.285, y + 0.09 + h / 2), g, 1, 1, 1, 0, ((k * 5 + e) % 4 - 1.5) * 0.07), (k + p) % 5 === 2 ? R.conchaPele : k % 2 ? R.nuvemViva : R.pinta); P(B(0.09, 0.07, 0.02), mat4(...no(-1 + k * 0.285, y + 0.2 + h / 2, 0.17), g), LACRE[(k + e + p) % 4]); } }
      for (const u of [-0.95, -0.32, 0.32, 0.95]) { const q = no(u, 0); solido(q[0], q[2], 0.36, y0, y0 + 2.2, 'prateleira'); }
    }
    for (const [g, d, s] of [[fundo + 1.95, 4.6, 1.05], [fundo - 1.9, 4.7, 0.9], [fundo + 0.4, 2.5, 0.6]]) { const x = ARQ.x + Math.sin(g) * d, z = ARQ.z + Math.cos(g) * d; P(K(s, s * 0.8, 9), mat4(x, y0 + s * 0.4, z), R.nuvemSeca); for (let k = 0; k < 20; k++) { const f = (k + 0.5) / 20, r = s * Math.sqrt(1 - f) * 0.98, w = k * 2.4; envelope(mat4(x + Math.sin(w) * r, y0 + 0.06 + s * 0.8 * (1 - r / s), z + Math.cos(w) * r, w, 1, 1, 1, 0.55, ((k % 3) - 1) * 0.25), 0.95, k); } solido(x, z, s * 0.72, y0, y0 + s * 0.62, 'monte'); }
    // a mesa de separar: um toco largo com carimbo e almofada de tinta
    { const g = fundo - 0.5, x = ARQ.x + Math.sin(g) * 2.1, z = ARQ.z + Math.cos(g) * 2.1; P(C(0.62, 0.7, 0.55, 10), mat4(x, y0 + 0.27, z), R.tronco); P(C(0.6, 0.6, 0.05, 10), mat4(x, y0 + 0.57, z), R.palha); envelope(mat4(x - 0.15, y0 + 0.62, z + 0.12, 0.5), 0.9, 1); P(B(0.22, 0.06, 0.16), mat4(x + 0.28, y0 + 0.62, z - 0.12, 0.3), R.gota); P(C(0.05, 0.08, 0.2, 6), mat4(x + 0.28, y0 + 0.74, z - 0.12), R.caixa); solido(x, z, 0.64, y0, y0 + 0.6, 'mesa'); }
    biruta(ARQ, NIN); fecha(); }

  // ── O Ninho: gravetos trançados, barbante de encomenda e selos colados, com um vão para quem chega e outro para quem salta ──
  ilha(NIN, 4, R.palha); { const vaos = [[rumoDe(NIN, ARQ), 0.42], [rumoDe(NIN, VAR), 0.36], [PORTAL.g, 0.2]], livre = (g) => vaos.some(([v, m]) => Math.abs(Math.atan2(Math.sin(g - v), Math.cos(g - v))) < m), Y = 25, n = 40, CORES = [R.casco, R.bandeira, R.tabua, R.flAmarela, R.palha];
    for (let k = 0; k < n; k++) { const g = k / n * 6.283, d = 6.75; if (livre(g)) continue;
      for (let c = 0; c < 4; c++) { const e = d + [0.35, -0.12, 0.3, 0.02][c] + sorte() * 0.14, l = 1.5 + sorte() * 0.7, x = Math.sin(g) * e, z = Math.cos(g) * e; P(C(0.1, 0.13, l, 5), mat4(x, Y + 0.02 + c * 0.24, z, g + 1.5708 + (sorte() - 0.5) * 0.3, 1, 1, 1, 1.5708 + (sorte() - 0.5) * 0.28), CORES[(k + c * 2) % 5]); }
      if (k % 2) vara([Math.sin(g) * (d + 0.1), Y + 0.5, Math.cos(g) * (d + 0.1)], [Math.sin(g + 0.1) * (d + 0.75), Y + 1.15 + sorte() * 0.35, Math.cos(g + 0.1) * (d + 0.75)], 0.05, CORES[k % 5], 4);
      if (k % 4 === 1) for (const w of [-0.03, 0.03]) P(new THREE.TorusGeometry(0.52, 0.035, 4, 10), mat4(Math.sin(g + w) * (d + 0.08), Y + 0.38, Math.cos(g + w) * (d + 0.08), g + 1.5708), k % 8 === 1 ? R.flVermelha : R.nuvemViva);   // barbante de encomenda
      if (k % 4 === 3) { const M = mat4(Math.sin(g) * (d - 0.36), Y + 0.5, Math.cos(g) * (d - 0.36), g + Math.PI, 1, 1, 1, -0.25, 0.16); P(B(0.62, 0.5, 0.05), M, R.nuvemViva); P(B(0.5, 0.38, 0.06), M.clone().multiply(mat4(0, 0, 0.012)), LACRE[(k >> 2) % 4]); P(B(0.2, 0.2, 0.07), M.clone().multiply(mat4(0.04, 0, 0.02, 0, 1, 1, 1, 0, 0.6)), R.nuvemViva); }   // selos
      solido(Math.sin(g) * d, Math.cos(g) * d, 0.55, Y - 0.2, Y + 0.85, 'beira'); }
    for (let k = 0; k < 46; k++) { const g = k * 2.4, d = Math.sqrt((k + 0.5) / 46) * 5.9; P(B(0.05, 0.03, 0.8 + (k % 3) * 0.3), mat4(Math.sin(g) * d, Y + 0.015, Math.cos(g) * d, k * 1.7), k % 2 ? R.cerca : R.tufoSeco); }
    // a mesa dos recebidos: a caixa de correio grande, a pilha de cartas recebidas e a almofada de penas
    P(C(0.1, 0.13, 1.1, 7), mat4(-3.6, Y + 0.55, 2.3), R.tabua); P(B(0.9, 0.62, 1.1), mat4(-3.6, Y + 1.35, 2.3, 2.14), R.caixa); P(C(0.45, 0.45, 1.1, 10), mat4(-3.6, Y + 1.66, 2.3, 2.14, 1, 1, 1, 1.5708), R.caixa); P(B(0.6, 0.09, 0.04), mat4(-3.6, Y + 1.45, 2.3, 2.14).multiply(mat4(0, 0, 0.55)), R.preto); P(B(0.05, 0.5, 0.05), mat4(-3.6, Y + 1.9, 2.3, 2.14).multiply(mat4(0.48, 0, -0.2)), R.flAmarela); P(B(0.05, 0.2, 0.3), mat4(-3.6, Y + 2.1, 2.3, 2.14).multiply(mat4(0.48, 0, -0.05)), R.flAmarela); solido(-3.6, 2.3, 0.6, Y, Y + 2, 'caixa');
    for (let k = 0; k < 16; k++) envelope(mat4(2.7 + Math.sin(k * 2.1) * 0.1, Y + 0.05 + k * 0.062, -2.1 + Math.cos(k * 1.3) * 0.08, k * 0.5), 1.5, k); solido(2.7, -2.1, 0.42, Y, Y + 1.02, 'pilha');
    P(C(1.05, 1.15, 0.24, 12), mat4(0.2, Y + 0.12, -3.6), R.conchaPele); P(S(0.95, 10, 5), mat4(0.2, Y + 0.22, -3.6, 0, 1, 0.22, 1), R.nuvemViva); solido(0.2, -3.6, 1.05, Y, Y + 0.3, 'almofada');
    // penas presas nos galhos: brancas, com uma dourada de vez em quando
    for (let k = 0; k < 26; k++) { const g = k / 26 * 6.283 + 0.07; if (livre(g)) continue; const M = mat4(Math.sin(g) * 6.95, Y + 1.0, Math.cos(g) * 6.95, g + (sorte() - 0.5), 1, 1, 1, 0.55 + sorte() * 0.3, (sorte() - 0.5) * 0.7), c = k % 4 === 2 ? R.bandeira : R.nuvemViva; for (let q = 0; q < 4; q++) P(B([0.12, 0.2, 0.18, 0.08][q], 0.2, 0.025), M.clone().multiply(mat4(0, -0.24 + q * 0.18, 0)), q === 3 ? (k % 4 === 2 ? R.nuvemViva : R.escuro) : c); P(B(0.03, 0.8, 0.035), M, R.pedra); }
    // o altar da Carta Real: pedra antiga, almofada de lacre, coroa entalhada e três encaixes de pena
    { const A = mat4(ALTAR.x, Y, ALTAR.z, ALTAR.g + Math.PI), q = (g, m, c) => P(g, A.clone().multiply(m), c); q(C(0.95, 1.1, 0.2, 8), mat4(0, 0.1, 0), R.rochedoClaro); q(C(0.55, 0.72, 0.72, 8), mat4(0, 0.54, 0), R.rochedoClaro); q(C(0.82, 0.62, 0.18, 8), mat4(0, 0.98, 0), R.pedra); q(C(0.78, 0.78, 0.04, 8), mat4(0, 1.08, 0), R.flAmarela); q(B(0.95, 0.12, 0.62), mat4(0, 1.14, 0), R.flVermelha); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q(S(0.06, 6, 4), mat4(x * 0.47, 1.14, z * 0.31), R.flAmarela);
      for (const s of [-1, 1]) { q(C(0.09, 0.12, 2.2, 6), mat4(s * 0.86, 1.1, -0.35), R.casco); q(S(0.14, 7, 5), mat4(s * 0.86, 2.26, -0.35), R.flAmarela); } q(new THREE.TorusGeometry(0.86, 0.07, 5, 12, Math.PI), mat4(0, 2.2, -0.35), R.casco);   // o arco de galho dourado
      q(B(0.62, 0.12, 0.09), mat4(0, 2.72, -0.3), R.flAmarela); for (const [x, h] of [[-0.25, 0.26], [0, 0.36], [0.25, 0.26]]) { q(K(0.11, h, 4), mat4(x, 2.76 + h / 2, -0.3), R.flAmarela); q(S(0.05, 6, 4), mat4(x, 2.78 + h, -0.3), x ? R.flVermelha : R.gota); }
      for (const x of [-0.34, 0, 0.34]) q(B(0.13, 0.3, 0.05), mat4(x * 0.95, 0.56, 0.62 - Math.abs(x) * 0.25, x * 0.9, 1, 1, 1, -0.2), R.escuro); solido(ALTAR.x, ALTAR.z, 0.85, Y, Y + 1.2, 'altar'); }
    // o portão da corrente do Lago Real: dois galhos dourados, a placa da coroa sobre as ondas e a fita de encomenda lacrada
    { const A = mat4(PORTAL.x, Y, PORTAL.z, PORTAL.g), q = (g, m, c) => P(g, A.clone().multiply(m), c); for (const s of [-1, 1]) { q(C(0.12, 0.17, 2.7, 7), mat4(s * 1.15, 1.35, 0, 0, 1, 1, 1, 0, s * 0.05), R.casco); q(C(0.05, 0.07, 0.8, 5), mat4(s * 1.42, 2.0, 0, 0, 1, 1, 1, 0, -s * 0.7), R.casco); q(new THREE.IcosahedronGeometry(0.2, 0), mat4(s * 1.68, 2.32, 0, 0, 1.2, 0.7, 1.2), R.sebe); q(S(0.17, 8, 5), mat4(s * 1.08, 2.78, 0), R.gota); solido(PORTAL.x + Math.cos(PORTAL.g) * s * 1.15, PORTAL.z - Math.sin(PORTAL.g) * s * 1.15, 0.2, Y, Y + 2.7, 'mastro'); }
      q(B(2.5, 0.16, 0.18), mat4(0, 2.62, 0), R.casco); for (const f of [1, -1]) { const F = (g, m, c) => q(g, mat4(0, 3.02, 0, f > 0 ? 0 : Math.PI).multiply(m), c); if (f > 0) F(B(1.3, 0.78, 0.1), mat4(), R.janela); F(B(0.52, 0.09, 0.04), mat4(0, 0.03, 0.07), R.flAmarela); for (const x of [-0.2, 0, 0.2]) F(K(0.09, x ? 0.18 : 0.26, 4), mat4(x, 0.15 + (x ? 0 : 0.03), 0.07, 0, 1, 1, 0.4), R.flAmarela); for (const [y, o] of [[-0.14, 0], [-0.26, 0.12]]) for (let k = 0; k < 4; k++) F(B(0.17, 0.05, 0.03), mat4(-0.42 + o + k * 0.25, y + (k % 2) * 0.03, 0.065), y < -0.2 ? R.nuvemViva : R.gota); }
      for (const s of [-1, 1]) q(B(1.18, 0.07, 0.03), mat4(s * 0.56, 0.92, 0, 0, 1, 1, 1, 0, s * 0.16), R.flVermelha); q(C(0.17, 0.17, 0.07, 9), mat4(0, 0.84, -0.03, 0, 1, 1, 1, 1.5708), R.flVermelha); q(B(0.14, 0.05, 0.02), mat4(0, 0.82, -0.08), R.flAmarela); for (const s of [-0.7, 0, 0.7]) solido(PORTAL.x + Math.cos(PORTAL.g) * s, PORTAL.z - Math.sin(PORTAL.g) * s, 0.3, Y, Y + 1.0, 'fita'); }
    fecha(); }

  // ── as pedras do Mar de Nuvens: lajes antigas do Correio, com a rosa dos ventos entalhada, capim na beira e um lampião para achar o caminho ──
  areas.pedras = PEDRAS.map((i, n) => {
    const q = { ...i, u: i.x, v: i.z, x: X0 + i.x, z: Z0 + i.z }, prox = PEDRAS[n + 1] ?? NIN, a = rumoDe(i, prox); P(C(i.r, i.r * 0.96, 0.3, 9), mat4(i.x, i.y - 0.15, i.z, n), R.rochedoClaro); P(C(i.r * 0.93, i.r * 0.55, 1.0, 8), mat4(i.x, i.y - 0.78, i.z, n + 0.4), R.rochedo); P(K(i.r * 0.55, 1.5, 7), mat4(i.x, i.y - 2.0, i.z, n, 1, 1, 1, Math.PI), R.rochedo);
    P(new THREE.TorusGeometry(i.r * 0.6, 0.05, 4, 16), mat4(i.x, i.y + 0.005, i.z, 0, 1, 1, 1, 1.5708), R.pedra); for (let k = 0; k < 4; k++) P(K(0.16, i.r * 0.52, 3), mat4(i.x + Math.sin(a + k * 1.571) * i.r * 0.27, i.y + 0.01, i.z + Math.cos(a + k * 1.571) * i.r * 0.27, a + k * 1.571, 1, 1, 0.12, 1.5708), k ? R.pedra : R.flAmarela);   // a ponta amarela diz para onde seguir
    for (let k = 0; k < 9; k++) { const g = a + 0.9 + k * 0.52, d = i.r * 0.88; P(K(0.09 + sorte() * 0.05, 0.28 + sorte() * 0.2, 4), mat4(i.x + Math.sin(g) * d, i.y + 0.12, i.z + Math.cos(g) * d, g, 1, 1, 1, 0.2), k % 3 ? R.copaViva : R.sebe); }
    for (let k = 0; k < 7; k++) { const g = k * 0.9 + n, s = 0.5 + sorte() * 0.4; P(new THREE.IcosahedronGeometry(s, 1), mat4(i.x + Math.sin(g) * i.r * 0.85, i.y - 1.35 - sorte() * 0.4, i.z + Math.cos(g) * i.r * 0.85, g, 1.25, 0.7, 1.25), k % 3 ? R.nuvemViva : R.nuvemSeca); }
    { const g = a + 2.2, x = i.x + Math.sin(g) * i.r * 0.74, z = i.z + Math.cos(g) * i.r * 0.74; P(C(0.05, 0.07, 1.3, 6), mat4(x, i.y + 0.65, z), R.casco); vara([x, i.y + 1.24, z], [x + Math.sin(a) * 0.42, i.y + 1.34, z + Math.cos(a) * 0.42], 0.035, R.casco); const lx = x + Math.sin(a) * 0.4, lz = z + Math.cos(a) * 0.4; P(B(0.2, 0.25, 0.2), mat4(lx, i.y + 1.08, lz, a), R.lanterna); P(K(0.2, 0.14, 4), mat4(lx, i.y + 1.28, lz, a + 0.785), R.caixa); P(B(0.22, 0.05, 0.22), mat4(lx, i.y + 0.95, lz, a), R.caixa); solido(x, z, 0.1, i.y, i.y + 1.3, 'mastro'); }
    if (n % 2) envelope(mat4(i.x - Math.sin(a) * i.r * 0.55, i.y + 0.05, i.z - Math.cos(a) * i.r * 0.55, a * 2), 1, n); col.adicionar({ x: q.x, z: q.z, r: i.r, base: i.y - 1.6, topo: i.y, tipo: 'ilha' }); return q; });
  fecha();
  const T = { P, B, C, S, K, vara, solido, envelope, L: () => L, col, X0, Z0, sorte: rng(77) }; areas.novas = montarTerras(T); fecha();
  enfeitarMiolo({ ...T, ILHAS, evita: [...Object.values(LUGAR), ...CESTAS, ALTAR, PORTAL, DESCE, ...rotas()] }); fecha();
  const NIVEIS = [12, 26, 44], some = (g) => Math.max(14, Math.min(400, g.boundingSphere.radius * 100)); areas.malhao = criarMalhao(cena, mat, [...casas.values()].map((l) => fatiado(l, { some, nivel: NIVEIS })), { nivel: NIVEIS });
  return areas;
}
/** as passagens das ilhas antigas (de onde se chega até onde se decola): o enfeite novo não nasce no meio delas */
function rotas() { const l = []; for (const [i, para] of [[VAR, VRL], [VRL, RED], [RED, ARQ], [ARQ, NIN], [NIN, VAR]]) for (let d = 1; d < i.r; d += 0.9) l.push({ ...rumoA(i, para, d), y: i.y }); return l; }
