// Capítulo 4: a forma da Serra grande (240 × 336 m). Só contas, sem desenho. (u, v) = metros a partir do centro; v + = sul.
// A altura é calculada UMA vez por montarForma() e guardada numa grade de 0,75 m (a mesma da malha): o que é largo e caro sai numa grade
// grossa e é lido com mistura; o que é pequeno (trilha, poça, degrau, rio) só mexe nos quadrados em volta dele. Depois, altura() só lê.
import { registrarSerra, esquecerAlturas, SERRA } from './terreno.js';

export { SERRA };
const { u0: U0, v0: V0, lu: LU, lv: LV } = SERRA, P = 0.75, NU = LU / P + 1, NV = LV / P + 1;
// Math.hypot é bem mais lenta que a conta direta, e aqui ela roda milhões de vezes na montagem
export const raiz = (x, y, z = 0) => Math.sqrt(x * x + y * y + z * z);
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** distância ao trecho a-b e quanto dele já passou (0 a 1) */
const trecho = (u, v, a, b) => { const du = b[0] - a[0], dv = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * du + (v - a[1]) * dv) / (du * du + dv * dv || 1))); return [raiz(u - a[0] - du * t, v - a[1] - dv * t), t]; };
/** curva lisa que passa por todos os pontos (Catmull-Rom): { u, v, y, s, du, dv, dy }, k pedaços por trecho */
const curva = (T, k) => {
  const L = [], q = (i) => T[Math.max(0, Math.min(T.length - 1, i))];
  for (let i = 0; i < T.length - 1; i++) for (let j = 0; j < k; j++) { const t = j / k, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], f = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); L.push({ u: f(0), v: f(1), y: f(2) }); }
  const f = T.at(-1); L.push({ u: f[0], v: f[1], y: f[2] }); let s = 0;
  L.forEach((p, i) => { if (i) s += raiz(p.u - L[i - 1].u, p.v - L[i - 1].v, p.y - L[i - 1].y); p.s = s; });
  L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = raiz(b.u - a.u, b.v - a.v, b.y - a.y) || 1; p.du = (b.u - a.u) / l; p.dv = (b.v - a.v) / l; p.dy = (b.y - a.y) / l; });
  return L;
};

// ── os lugares: [u, v, altura, raio] ──
export const LUGARES = {
  boca: [-34, 138, 1, 22], vale: [8, 88, 2, 36], mata: [-62, 66, 6, 23], poco: [36, 26, 4.8, 25], escada: [72, 4, 9, 17], paredao: [70, -44, 15, 19],
  campo: [4, -62, 20, 31], mirante: [-62, -44, 23, 17], nascente: [26, -130, 30, 28], lagoa: [-86, 10, 13, 16], cantantes: [84, 72, 7, 14], pico: [-34, -112, 27, 13],
};
const CASCO = ['boca', 'cantantes', 'escada', 'paredao', 'nascente', 'pico', 'mirante', 'lagoa', 'mata'].map((k) => LUGARES[k]);
// trilhas [u, v, altura]: a da missão em duas partes (no meio há a Escadaria e o Paredão), a do oeste e as duas dos segredos
export const TRILHAS = [
  [[-34, 138, 1], [-22, 120, 1.3], [-4, 104, 1.8], [8, 88, 2], [16, 66, 2.8], [21, 46, 3.6], [29, 27, 4.7], [40, 14, 5.2], [47, 5, 5.6]],
  [[69, -52, 18.6], [60, -57, 18.9], [46, -62, 19.6], [24, -66, 20], [4, -62, 20], [6, -80, 22.5], [12, -98, 26], [21, -114, 29.6]],
  [[8, 88, 2], [-14, 80, 3], [-38, 74, 4.6], [-62, 66, 6], [-74, 50, 8], [-76, 30, 11], [-73, 12, 13], [-76, -8, 15.5], [-72, -26, 20], [-62, -44, 23], [-40, -52, 21.5], [-18, -58, 20.3], [4, -62, 20]],
  [[8, 88, 2], [34, 84, 2.6], [60, 80, 5], [84, 72, 7], [92, 50, 7.6], [90, 28, 8.2], [84, 12, 9.2], [77.5, 3, 9.6]],
  [[-62, -44, 23], [-58, -70, 25], [-46, -94, 26.5], [-34, -112, 27], [-12, -121, 28.5], [10, -124, 29.8], [21, -120, 30]],
].map((T) => curva(T, 6));
export const TRILHA_COMP = TRILHAS.map((T) => Math.round(T.at(-1).s));
// degraus da Escadaria [u, v, altura, raio]: cada um tem uma poça no meio
export const DEGRAUS = [[47, 4, 5.6], [53, 7.4, 6.4], [59, 8.8, 7.2], [65, 8.4, 8], [71, 6.4, 8.8], [76.4, 2.8, 9.6], [79.4, -2.6, 10.4], [80, -8.8, 11.2], [79.2, -15, 12], [77, -21, 12.8], [73.6, -26.4, 13.6]].map((d) => [...d, 3.4]);
export const GRUTA = { u: 33, v: -25, ru: 10.5, rv: 7.2, chao: 5, teto: 9.4, topo: 19.35 };
export const PAREDAO = { u: 70, v: -42.4, r: 5.6, chao: 14.6, topo: 18.6 };
export const NASCENTE_S = { u: 26, v: -127, r: 11, y: 30 };
/** o cume: a pedra mais alta da Serra, atrás da lagoa. A água brota lá em cima (olho), pula da beirada e enche a Nascente.
 *  Sobe-se pela saliência: o cogumelo joga nela e o mega pulo faz o resto */
export const CUME = { u: 27, v: -143.6, r: 4.6, topo: 36.9, beico: -138.9, alcance: 3.3, saliencia: [19.4, -139.6, 33.7, 1.8], cogumelo: [16.9, -137.1] };
/** o degrau da mata: a oeste a trilha acaba numa parede de ponta a ponta. A fenda tem uma pedra redonda na boca (sopro) e um tronco no fundo (ventosas) */
export const FENDA = { u: -74.4, v: -16, w: 1.75, fundo: -22.6, pe: 15.3, topo: 20, pedra: [-74.4, -16.5, 1.95], tronco: [-74.4, -21.1] };
/** onde passa a parede do oeste (v), e quanto ela existe neste u (0 a 1) */
const paredeOeste = (u) => { const k = sm(-70, -61, u); return [(-16 + 0.7 * Math.sin(u * 0.45) * (1 - sm(5, 2, Math.abs(u - FENDA.u)))) * (1 - k) + falesia(u) * k, (1 - sm(-60, -52, u)) * sm(-98, -87, u)]; };
/** o pé da parede do oeste fica sem árvore: senão qualquer uma vira escada */
export const peDaParede = (u, v) => { if (u > -52 || v < -26 || v > 0) return false; const d = v - paredeOeste(u)[0]; return d > -3 && d < 7; };
export const QUEDA = { u: 33, v: -16.6, topo: 19.5, alcance: 6.4 };
/** as lagoas: [u, v, raio em u, raio em v, nível, fundo] */
export const POCAS = [
  { u: 33, v: -4, ru: 12.5, rv: 9.5, nivel: 4.3, fundo: 2.4, baixo: true },
  ...DEGRAUS.map(([u, v, y]) => ({ u, v, ru: 1.75, rv: 1.75, nivel: y - 0.08, fundo: y - 0.75 })),
  { u: 26, v: -128, ru: 9.4, rv: 8, nivel: 29.7, fundo: 27.6, calma: true },
  { u: -88, v: 12, ru: 9.5, rv: 8, nivel: 12.5, fundo: 10.9, calma: true },
  { u: 27, v: -143.8, ru: 2.5, rv: 2.3, nivel: 36.72, fundo: 35.9, calma: true, olho: true },   // o olho d'água, no cume
];
// o rio [u, v, nível da água]: da Nascente até a beirada da queda, e do Poço até sair pelo sul
export const RIOS = [[[27, -121, 29.6], [34, -110, 27.6], [35, -92, 23.8], [31, -70, 19.7], [33, -48, 19.55], [33, -32, 19.45]], [[34, 3, 4.3], [37, 18, 4.2], [38, 34, 3.7], [35, 50, 2.9], [30, 64, 2.2], [33, 82, 1.7], [37, 102, 1.2], [24, 122, 0.8], [4, 142, 0.4], [-2, 176, 0]]].map((T) => curva(T, 12));
export const RIO_W = 2.7;
/** a boca do rio: quanto ele abre ao sair da lagoa (1 na saída, 0 uns 8 pontos adiante). A mesma conta no leito e na água */
export const bocaDoRio = (i) => { const x = 1 - Math.min(1, Math.max(0, i / 8)); return x * x * (3 - 2 * x); };
/** onde a trilha cruza o rio: pedras para pular [u, v, nível da água, rumo da travessia] */
export const PASSAGENS = (() => { const L = []; for (const T of TRILHAS) for (let i = 0; i < T.length - 1; i++) for (const R of RIOS) for (let j = 0; j < R.length - 1; j++) { const a = T[i], b = T[i + 1], c = R[j], d = R[j + 1], D = (b.u - a.u) * (d.v - c.v) - (b.v - a.v) * (d.u - c.u); if (!D) continue; const t = ((c.u - a.u) * (d.v - c.v) - (c.v - a.v) * (d.u - c.u)) / D, k = ((c.u - a.u) * (b.v - a.v) - (c.v - a.v) * (b.u - a.u)) / D; if (t >= 0 && t < 1 && k >= 0 && k < 1) L.push({ u: a.u + (b.u - a.u) * t, v: a.v + (b.v - a.v) * t, y: c.y, rumo: Math.atan2(b.u - a.u, b.v - a.v) }); } return L; })();

// patamares, na ordem: cada um cobre os de antes. p = pontos [u, v, altura], w = meia largura, e = quanto leva para se juntar ao resto
const O = [90, -39, 9.6];   // o Paredão dos Ecos é uma sala de medidas exatas (o eco depende delas): fica inteira neste deslocamento
const sala = (p) => p.map(([u, v, y]) => [u + O[0], v + O[1], y + O[2]]);
const PATAMARES = [
  { p: [[52, 13, 5.7], [66, 15.4, 8.3], [75, 9, 9.4]], w: 1.5, e: 1.6 },              // rampa molhada: o atalho da Escadaria
  { p: [[70, -46, 18.6]], w: 14.5, e: 1.7 },                                              // o morro em volta do Paredão
  ...DEGRAUS.map(([u, v, y, r]) => ({ p: [[u, v, y]], w: r - 0.2, e: 0.8 })),
  { p: [[73.6, -26.4, 13.6], [70.6, -30.4, 14.2], [69, -34, 14.6], [69, -39, 14.6]], w: 2.1, e: 0.75 },
  { p: [[PAREDAO.u, PAREDAO.v, PAREDAO.chao]], w: PAREDAO.r, e: 0.75 },
  { p: sala([[-23, -12.8, 9], [-17.6, -12.8, 9]]), w: 3.4, e: 0.7 },                   // a prateleira no alto
  { p: [[-20, -27, 20.7]], w: 4.5, e: 4 },                                             // a largada do tobogã
  { p: [[NASCENTE_S.u, NASCENTE_S.v, NASCENTE_S.y]], w: NASCENTE_S.r, e: 5 },
];
// tobogã: larga na beirada do Campo Alto, desce pela crista de pedra no meio da mata e termina no Vale Aberto
const T0 = [[-20, -26.5, 20.75], [-21, -20, 20.2], [-24, -13, 18.9], [-31, -5, 17.2], [-34, 7, 15.2], [-27, 18, 13.2], [-14, 23, 11.2], [-3, 30, 9.2], [-4, 41, 7.4], [-15, 48, 6], [-19, 58, 4.9], [-12, 68, 3.9], [-4, 76, 3], [0, 83, 2.35]];
export const TOBOGA = curva(T0, 30), TOBOGA_COMP = TOBOGA.at(-1).s;
export function noToboga(s) {
  let a = 0, b = TOBOGA.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (TOBOGA[m].s <= s) a = m; else b = m; }
  const A = TOBOGA[a], B = TOBOGA[b], t = Math.max(0, Math.min(1, (s - A.s) / (B.s - A.s || 1))), f = (n) => A[n] + (B[n] - A[n]) * t; return { u: f('u'), v: f('v'), y: f('y'), du: f('du'), dv: f('dv'), dy: f('dy') };
}
/** quanto dentro da Gruta (0 na parede, 1 no meio; negativo fora) */
export const naGruta = (u, v) => 1 - raiz((u - GRUTA.u) / GRUTA.ru, (v - GRUTA.v) / GRUTA.rv);
/** a laje do teto da Gruta neste ponto, ou null */
export const tetoEm = (u, v) => { if (naGruta(u, v) > -0.13) return GRUTA; if (!porBaixo) return null; const d = naGaleria(u, v); return d < 1.5 && alturaChao(u, v) > 9 ? { chao: GAL_CHAO, teto: tetoGaleria(d), topo: 17.5 } : null; };

// ── a Galeria dos Vaga-lumes: um túnel da Gruta até o pé da falésia, por baixo do Campo Alto ──
// O relevo não muda: quem anda em cima não sente nada. Só quando o sapo está embaixo (porBaixo) a altura do lugar passa a ser a do chão do túnel.
export const GAL_CHAO = 5.02;
/** por onde ela passa: [u, v, meia largura] */
const GAL_P = [[27, -23.7, 1.9], [22, -23.8, 1.9], [17, -26.4, 2], [12, -25.6, 2.9], [8, -21.5, 2.1], [4, -20, 2], [-0.8, -22, 4], [-5, -19.3, 2.3], [-5.5, -14.5, 2], [-5.5, -11.4, 1.9]];
/** um ponto a cada 0,75 m: { u, v, w, s, du, dv } */
export const GALERIA = (() => { const fino = []; for (let i = 0; i < GAL_P.length - 1; i++) { const q = [GAL_P[Math.max(0, i - 1)], GAL_P[i], GAL_P[i + 1], GAL_P[Math.min(GAL_P.length - 1, i + 2)]]; for (let k = 0; k < 40; k++) { const t = k / 40; fino.push([0, 1, 2].map((e) => 0.5 * (2 * q[1][e] + (q[2][e] - q[0][e]) * t + (2 * q[0][e] - 5 * q[1][e] + 4 * q[2][e] - q[3][e]) * t * t + (3 * q[1][e] - q[0][e] - 3 * q[2][e] + q[3][e]) * t * t * t))); } } fino.push(GAL_P.at(-1));
  const L = []; let s = 0, prox = 0; fino.forEach(([u, v, w], i) => { if (i) s += Math.hypot(u - fino[i - 1][0], v - fino[i - 1][1]); if (s >= prox || i === fino.length - 1) { L.push({ u, v, w, s }); prox += 0.75; } }); L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.u - a.u, b.v - a.v); p.du = (b.u - a.u) / l; p.dv = (b.v - a.v) / l; }); return L; })();
/** as duas bocas: a da Gruta (abre para o leste) e a do Vale (abre para o sul) */
export const GAL_BOCAS = [{ u: 23, v: -23.75, w: 1.95 }, { u: -5.5, v: -13.6, w: 1.95 }];
/** metros até a parede da galeria: negativo = dentro dela */
export function naGaleria(u, v) { if (u < -10 || u > 31 || v < -32 || v > -7) return 9; let d = 9; for (const p of GALERIA) { const e = Math.hypot(u - p.u, v - p.v) - p.w; if (e < d) d = e; } return d; }
/** o ponto do caminho mais perto */
export function noCaminhoGal(u, v) { let m = GALERIA[0], md = 1e9; for (const p of GALERIA) { const e = (u - p.u) ** 2 + (v - p.v) ** 2; if (e < md) { md = e; m = p; } } return m; }
export const tetoGaleria = (d) => 7.3 + 1.8 * Math.sqrt(Math.max(0, Math.min(1, -d / 1.9)));
let porBaixo = false;
/** o sapo está embaixo da serra, perto da galeria? */
export const passarPorBaixo = (sim) => { if (sim !== porBaixo) { porBaixo = sim; esquecerAlturas(); } };
/** a linha da falésia: ao norte dela é o Campo Alto, ao sul é a mata */
const falesia = (u) => { const g = sm(15, 21, u) * (1 - sm(45, 51, u)); return (-14 + 6 * Math.sin(u * 0.09 + 1) + 2.5 * Math.sin(u * 0.31)) * (1 - g) - 14.6 * g; };   // reta na frente da Gruta: a boca dela fica no meio da rocha
/** tabela de sen e cos de k·x + f ao longo de um eixo: a onda inclinada sen(a·u + b·v) sai de duas contas, sem seno por ponto da grade */
const eixo = (n, x0, k, f = 0) => { const S = new Float64Array(n), C = new Float64Array(n); for (let i = 0; i < n; i++) { S[i] = Math.sin((x0 + i * P) * k + f); C[i] = Math.cos((x0 + i * P) * k + f); } return [S, C]; };

// ── a grade ──
let iFio = null, H = null, dTri = null, iRio = null, borda = null, iPoca = null;   // altura; decímetros até a trilha; trecho do rio mais perto (−1: nenhum); metros até sair do mapa
const G = 4, GU = LU / G + 1, GV = LV / G + 1;            // grade grossa
/** calcula tudo uma vez só. Devolve os milissegundos gastos (0 se já estava pronto) */
export function montarForma() {
  if (H) return 0; const t0 = performance.now(), base = new Float32Array(GU * GV), mio = new Float32Array(GU * GV), fora = new Float32Array(GU * GV), Z = Object.values(LUGARES).map((z) => [...z, 0.1 * Math.sin(z[0])]);
  // 1) o que é largo, de 4 em 4 m: a mistura das alturas dos lugares e das trilhas, e a beira do mapa
  const S = TRILHAS.flatMap((T, i) => T.filter((_, k) => k % 3 === 0 || k === T.length - 1).map((p, k, L) => [p, L[k + 1], i < 2 ? 7 : i < 3 ? 5 : 4]).filter((q) => q[1]).map(([a, b, w]) => { const du = b.u - a.u, dv = b.v - a.v; return { a, b, w, du, dv, l: 1 / (du * du + dv * dv), mu: a.u + du / 2, mv: a.v + dv / 2 }; }));
  for (let j = 0; j < GV; j++) for (let i = 0; i < GU; i++) {
    const u = U0 + i * G, v = V0 + j * G, k = j * GU + i; let sw = 0, sh = 0, d = -1e9;
    const pesa = (e, h, r) => { let w = Math.max(0, e - r * 0.55) / r; w *= w; w = 1 / (0.04 + w * w); sw += w; sh += w * h; };
    for (const [a, b, h, r, sa] of Z) { const e = raiz(u - a, v - b); pesa(e, h, r); d = Math.max(d, r - raiz((u - a) * (0.86 + sa), v - b)); }
    for (const { a, b, w, du, dv, l, mu, mv } of S) { if ((u - mu) * (u - mu) + (v - mv) * (v - mv) > 3600) continue; const t = Math.max(0, Math.min(1, ((u - a.u) * du + (v - a.v) * dv) * l)), e = raiz(u - a.u - du * t, v - a.v - dv * t); pesa(e, a.y + (b.y - a.y) * t, w + 4); d = Math.max(d, w - e); }
    base[k] = sh / sw; fora[k] = d;
    let c = false, m = 1e9; for (let a = 0, b = CASCO.length - 1; a < CASCO.length; b = a++) { const A = CASCO[a], B = CASCO[b]; if ((A[1] > v) !== (B[1] > v) && u < (B[0] - A[0]) * (v - A[1]) / (B[1] - A[1]) + A[0]) c = !c; m = Math.min(m, trecho(u, v, A, B)[0]); }
    mio[k] = sm(-9, 3, c ? m : -m);   // 1 no miolo do mapa, 0 para fora
  }
  const ler = (A, u, v) => { const a = (u - U0) / G, b = (v - V0) / G, i = Math.min(GU - 2, a | 0), j = Math.min(GV - 2, b | 0), x = a - i, y = b - j, k = j * GU + i; return (A[k] * (1 - x) + A[k + 1] * x) * (1 - y) + (A[k + GU] * (1 - x) + A[k + GU + 1] * x) * y; };
  H = new Float32Array(NU * NV); dTri = new Uint8Array(NU * NV).fill(255); iRio = new Int16Array(NU * NV).fill(-1); borda = new Int8Array(NU * NV); iPoca = new Uint8Array(NU * NV);
  const [u1, u2, u3, u4, u5, u6] = [[0.13, 1], [0.31], [0.53], [0.16], [-0.11], [0.47]].map(([k, f]) => eixo(NU, U0, k, f)), [v1, v2, v3, v4, v5, v6] = [0.11, 0.23, -0.41, 0.07, 0.23, 0.39].map((k) => eixo(NV, V0, k)), fal = Float64Array.from({ length: NU }, (_, i) => falesia(U0 + i * P)), kU = Float64Array.from({ length: NU }, (_, i) => { const u = U0 + i * P; return sm(-66, -52, u) * (1 - sm(44, 58, u)); });
  // 2) cada ponto da grade fina: mistura lisa, ondas, falésia e a beira (encosta que fecha ou despenhadeiro para o mar de nuvens)
  for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) {
    const u = U0 + i * P, v = V0 + j * P, den = ler(fora, u, v) + 3.2 * (u4[0][i] * v4[1][j] + u4[1][i] * v4[0][j]) + 2.2 * (u5[0][i] * v5[1][j] + u5[1][i] * v5[0][j]) + 1.2 * (u6[0][i] * v6[1][j] + u6[1][i] * v6[0][j]), o = 0.4 * u1[0][i] * v1[1][j] + 0.22 * (u2[0][i] * v2[1][j] + u2[1][i] * v2[0][j]) + 0.12 * (u3[1][i] * v3[1][j] - u3[0][i] * v3[0][j]); let h = ler(base, u, v) + o;
    const kf = kU[i] && kU[i] * sm(-40, -30, v) * (1 - sm(22, 46, v)); if (kf > 0) h += kf * (5 + o * 0.7 + 15 * sm(1.6, -1.6, v - fal[i]) - h);
    const m = ler(mio, u, v), f = Math.max(0, -den) * (1 - m); borda[k] = Math.max(-100, Math.min(100, Math.round((den + (den < 0 ? m * 60 : 0)) * 2)));   // buraco no miolo não é fora do mapa
    if (f > 0) { const ab = Math.max(sm(25, 65, u) * sm(-55, -85, v), sm(-70, -95, u) * sm(-30, -60, v), sm(-10, 8, u) * sm(-126, -138, v)); h += (1 - ab) * (6.5 * sm(0, 3.6, f) + Math.min(13, Math.max(0, f - 3.6) * 0.55)) - ab * 17 * sm(0, 7, f); }
    H[k] = h;
  }
  /** mexe só nos pontos a até r metros da caixa */
  const pinta = (a, b, c, d, f) => { const i0 = Math.max(0, Math.ceil((a - U0) / P)), i1 = Math.min(NU - 1, Math.floor((c - U0) / P)), j0 = Math.max(0, Math.ceil((b - V0) / P)), j1 = Math.min(NV - 1, Math.floor((d - V0) / P)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * NU + i, U0 + i * P, V0 + j * P); };
  /** uma faixa: acha, para cada ponto, o trecho mais perto e a altura dele */
  const faixa = (L, r, f) => { let a0 = 1e9, b0 = 1e9, a1 = -1e9, b1 = -1e9; for (const [u, v] of L) { a0 = Math.min(a0, u - r); a1 = Math.max(a1, u + r); b0 = Math.min(b0, v - r); b1 = Math.max(b1, v + r); }
    if (L.length === 1) { pinta(a0, b0, a1, b1, (k, u, v) => { const d = raiz(u - L[0][0], v - L[0][1]); if (d < r) f(k, d, L[0][2], 0); }); return; }
    const perto = new Map(); for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]]; pinta(Math.min(a[0], b[0]) - r, Math.min(a[1], b[1]) - r, Math.max(a[0], b[0]) + r, Math.max(a[1], b[1]) + r, (k, u, v) => { const [d, t] = trecho(u, v, a, b); if (d < r) { const p = perto.get(k); if (!p || d < p[0]) perto.set(k, [d, a[2] + (b[2] - a[2]) * t, i]); } }); }
    for (const [k, [d, y, i]] of perto) f(k, d, y, i); };
  // 3) a crista de pedra que segura o tobogã: nunca há trilho no ar
  faixa(TOBOGA.filter((_, i) => i % 6 === 0 || i === TOBOGA.length - 1).map((p) => [p.u, p.v, p.y]), 12, (k, d, y) => { H[k] = Math.max(H[k], y - 0.4 - Math.max(0, d - 1.3) * 2.1); if (d < 2) H[k] += (Math.min(H[k], y - 0.4) - H[k]) * (1 - sm(1.3, 2, d)); });
  // a margem das lagoas grandes: baixa e pisável em toda a volta
  for (const q of POCAS) if (q.ru > 3) pinta(q.u - q.ru * 1.6, q.v - q.rv * 1.6, q.u + q.ru * 1.6, q.v + q.rv * 1.6, (k, u, v) => { const d = raiz((u - q.u) / q.ru, (v - q.v) / q.rv); if (d < 1.6) H[k] += (Math.max(q.nivel + 0.3, Math.min(H[k], q.nivel + 0.7)) - H[k]) * (1 - sm(1.12, 1.6, d)) * (q.baixo ? sm(0.6, 2.4, v - falesia(u)) : 1); });
  // 4) trilhas, patamares, rio, poças e Gruta, nesta ordem
  for (const T of TRILHAS) faixa(T.map((p) => [p.u, p.v, p.y]), 7, (k, d, y) => { H[k] += (y + (H[k] - y) * 0.12 - H[k]) * (1 - sm(1.8, 6, d)); dTri[k] = Math.min(dTri[k], Math.round(d * 10)); });
  // 4b) a parede do oeste, com a fenda, e o cume da Nascente
  pinta(-112, -44, -50, 6, (k, u, v) => { const [p, forte] = paredeOeste(u); if (!forte) return; const d = v - p, f = FENDA, naFenda = Math.abs(u - f.u), cava = v > f.fundo - 0.4 ? 1 - sm(f.w, f.w + 0.8, naFenda) : 0;
    const baixo = f.pe + (H[k] < f.pe ? H[k] - f.pe : 0) * sm(2, 9, Math.abs(u - f.u)), alto = Math.max(H[k], f.topo - 0.03 * Math.max(0, -d)); let h = H[k];
    if (d > 0) h = Math.min(h, baixo + Math.max(0, d - 8) * 0.2); else { h = alto + (H[k] - alto) * sm(-8, -20, d); h += (f.pe - h) * cava * sm(f.fundo - 0.4, f.fundo + 0.5, v); }
    const beira = sm(-0.5, 0.5, d); if (Math.abs(d) < 0.5 && !cava) h = (alto * (1 - beira) + Math.min(H[k], baixo) * beira); H[k] += (h - H[k]) * forte; });
  for (const T of PATAMARES) faixa(T.p, T.w + T.e, (k, d, y) => { H[k] += (y - H[k]) * (1 - sm(T.w, T.w + T.e, d)); });
  RIOS.forEach((R, n) => faixa(R.map((p) => [p.u, p.v, p.y]), 8, (k, d, y, i) => { if (POCAS.some((q) => q.baixo && raiz((U0 + (k % NU) * P - q.u) / q.ru, (V0 + ((k / NU) | 0) * P - q.v) / q.rv) < 1)) return; const raso = n === 0 && i > R.length - 5, w = RIO_W * (1 + 0.43 * bocaDoRio(i)); if (d < w) H[k] = y + (raso ? -0.05 : -1.15 + 1.2 * (d / w) ** 3); else { const beira = Math.max(H[k], y + 0.2); H[k] = d < w + 1.5 ? y + 0.05 + (Math.min(beira, y + 0.6) - y - 0.05) * (d - w) / 1.5 : Math.min(beira, y + 0.6) + (beira - Math.min(beira, y + 0.6)) * sm(w + 1.5, 8, d); } if (d < w + 0.4) iRio[k] = n * 1000 + i; }));
  for (const q of POCAS) pinta(q.u - q.ru * 1.6, q.v - q.rv * 1.6, q.u + q.ru * 1.6, q.v + q.rv * 1.6, (k, u, v) => { const d = raiz((u - q.u) / q.ru, (v - q.v) / q.rv); if (iRio[k] >= 0 && d > 0.9) return; if (d < 1.12) H[k] += (Math.min(H[k], q.fundo) - H[k]) * (1 - sm(0.62, 1.12, d)); });
  { const c = CUME, [su, sv, sy, sr] = c.saliencia; pinta(c.u - 14, c.v - 12, c.u + 12, c.v + 12, (k, u, v) => {
      const d = raiz(u - c.u, (v - c.v) * 0.95), a = Math.atan2(v - c.v, u - c.u), r = c.r + 0.55 * Math.sin(a * 3 + 1) + 0.35 * Math.sin(a * 7), y = c.topo + 0.25 * Math.sin(u * 1.3) * Math.sin(v * 1.1 + 2) * sm(2.4, 3.6, d);
      H[k] = Math.max(H[k], y - Math.max(0, d - r) * 3.6); const e = raiz(u - su, v - sv); H[k] = Math.max(H[k], sy - Math.max(0, e - sr) * 3.8); if (e < sr) H[k] = Math.max(Math.min(H[k], sy), sy);
      if (raiz((u - c.u) / 2.5, (v + 143.8) / 2.3) < 1.12) H[k] = Math.min(H[k], 35.9 + (c.topo - 0.05 - 35.9) * sm(0.62, 1.12, raiz((u - c.u) / 2.5, (v + 143.8) / 2.3)));
      if (Math.abs(u - c.u) < 1.5 && v > -142.4 && v < c.beico + 0.3) H[k] = Math.min(H[k], 36.45 + 0.35 * sm(0.7, 1.5, Math.abs(u - c.u))); }); }
  // o fio que liga um degrau ao outro molha a pedra: nada nasce dentro dele
  iFio = new Uint8Array(NU * NV); DEGRAUS.forEach((d, i) => { const e = DEGRAUS[i - 1] ?? [44.4, 0.6, 0]; faixa([[d[0], d[1], 0], [e[0], e[1], 0]], 1.25, (k) => { iFio[k] = 1; }); });
  pinta(GRUTA.u - 14, GRUTA.v - 10, GRUTA.u + 14, -9, (k, u, v) => { const g = naGruta(u, v), boca = v > GRUTA.v ? 1 - sm(7.4, 8.4, Math.abs(u - GRUTA.u)) : 0; if (g > -0.09) H[k] += (GRUTA.chao - H[k]) * sm(-0.09, 0, g); if (boca) H[k] += ((v < -14.6 ? GRUTA.chao : Math.min(H[k], GRUTA.chao)) - H[k]) * boca; });
  POCAS.forEach((q, i) => pinta(q.u - q.ru * 1.1 - 1, q.v - q.rv * 1.1 - 1, q.u + q.ru * 1.1 + 1, q.v + q.rv * 1.1 + 1, (k) => { iPoca[k] = i + 1; }));
  return performance.now() - t0;
}
/** dois mapas do chão (um ponto a cada 0,75 m) para o material pintar igual a qualquer distância.
 *  a: metros até a trilha × 60; leito de água; pedra molhada (128 = beira); quanto importa a forma ali.  b: normal x e z, inclinação × 80 */
export function mapasDoChao() {
  const a = new Uint8Array(NU * NV * 4), b = new Uint8Array(NU * NV * 4), sx = new Float32Array(NU * NV), sz = new Float32Array(NU * NV), lim = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) { sx[k] = (H[j * NU + Math.min(NU - 1, i + 1)] - H[j * NU + Math.max(0, i - 1)]) / (2 * P); sz[k] = (H[Math.min(NV - 1, j + 1) * NU + i] - H[Math.max(0, j - 1) * NU + i]) / (2 * P);
    a[k * 4] = lim(dTri[k] * 6); const q = iPoca[k] && POCAS[iPoca[k] - 1]; a[k * 4 + 1] = iRio[k] >= 0 || iFio[k] || (q && raiz((U0 + i * P - q.u) / q.ru, (V0 + j * P - q.v) / q.rv) < 1.1 && q.nivel > H[k]) ? 255 : 0; }
  for (const [u0, v0, u1, v1, w] of MOLHADAS) for (let j = Math.floor((Math.min(v0, v1) - w - 3 - V0) / P); j <= (Math.max(v0, v1) + w + 3 - V0) / P; j++) for (let i = Math.floor((Math.min(u0, u1) - w - 3 - U0) / P); i <= (Math.max(u0, u1) + w + 3 - U0) / P; i++) { const k = (j * NU + i) * 4 + 2; a[k] = Math.max(a[k], lim(128 + (w - trecho(U0 + i * P, V0 + j * P, [u0, v0], [u1, v1])[0]) * 60)); }
  // média dos vizinhos (3 × 3, o meio vale 2): sem ponto de rocha solto no meio do capim. Soma em linha e depois em coluna, que é a metade do custo
  const T = NU * NV, linha = new Float32Array(T), sg = new Float32Array(T), sa = new Float32Array(T); for (let k = 0; k < T; k++) { sg[k] = Math.sqrt(sx[k] * sx[k] + sz[k] * sz[k]); sa[k] = a[k * 4 + 1] ? 1 : 0; }
  const soma = (A) => { const R = new Float32Array(T); for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) linha[k] = A[k] + (i ? A[k - 1] : 0) + (i < NU - 1 ? A[k + 1] : 0); for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) R[k] = A[k] + linha[k] + (j ? linha[k - NU] : 0) + (j < NV - 1 ? linha[k + NU] : 0); return R; };
  const mx = soma(sx), mz = soma(sz), mg = soma(sg), ma = soma(sa);
  for (let j = 0, k = 0; j < NV; j++) for (let i = 0; i < NU; i++, k++) {
    const n = 1 + (3 - (i === 0) - (i === NU - 1)) * (3 - (j === 0) - (j === NV - 1)), x = mx[k] / n, z = mz[k] / n, g = mg[k], agua = ma[k] > 0, l = 1 / Math.sqrt(1 + x * x + z * z); b[k * 4] = lim(127.5 - x * l * 127); b[k * 4 + 1] = lim(127.5 - z * l * 127); b[k * 4 + 2] = lim(g / n * 80); b[k * 4 + 3] = 255;
    a[k * 4 + 3] = agua ? 255 : dTri[k] < 30 ? 170 : borda[k] < -16 ? 40 : 100;
  }
  return { a, b, nu: NU, nv: NV, passo: P };
}
export const soltarForma = () => { H = dTri = iRio = borda = iPoca = null; };
const no = (u, v) => Math.max(0, Math.min(NV - 1, Math.round((v - V0) / P))) * NU + Math.max(0, Math.min(NU - 1, Math.round((u - U0) / P)));
/** onde o sapo e a câmera pisam: o relevo ou, para quem está embaixo dele, o chão da galeria */
export function alturaUV(u, v) { const h = alturaChao(u, v); if (!porBaixo || h <= GAL_CHAO) return h; return Math.min(h, GAL_CHAO + Math.max(0, naGaleria(u, v) + 0.35) * 14); }
/** altura guardada do relevo, lida com mistura entre os quatro pontos em volta: a malha e o cenário leem daqui */
export function alturaChao(u, v) {
  const a = Math.max(0, Math.min(NU - 1.001, (u - U0) / P)), b = Math.max(0, Math.min(NV - 1.001, (v - V0) / P)), i = a | 0, j = b | 0, x = a - i, y = b - j, k = j * NU + i;
  return (H[k] * (1 - x) + H[k + 1] * x) * (1 - y) + (H[k + NU] * (1 - x) + H[k + NU + 1] * x) * y;
}
export const alturaSerra = (x, z) => alturaUV(x - SERRA.x, z - SERRA.z);
registrarSerra(alturaSerra);
/** metros até a trilha mais perto (no máximo 25) */
export const ateTrilha = (u, v) => dTri[no(u, v)] / 10;
/** metros para dentro da área de andar; negativo = já saiu do mapa */
export const dentro = (u, v) => borda[no(u, v)] / 2;
/** o rio neste ponto: { y: nível, du, dv, dy }, ou null */
export function rioEm(u, v) { const n = iRio[no(u, v)]; return n < 0 ? null : RIOS[(n / 1000) | 0][n % 1000]; }

/** trechos de pedra molhada: [u, v, u, v, meia largura]. Ali o pé não segura e a ladeira puxa */
export const MOLHADAS = [[52, 13, 66, 15.4, 1.7], [66, 15.4, 75, 9, 1.7], [-17.4 + O[0], -5.4 + O[1], -16.4 + O[0], -2.2 + O[1], 1.3]];
export const molhada = (u, v) => { for (const [a, b, c, d, w] of MOLHADAS) if (trecho(u, v, [a, b], [c, d])[0] < w) return 1; return 0; };
/** até onde o sapo sobe: 60 graus dentro do mapa. Nas beiras do mapa e em volta do Paredão (que pede o Coaxo de Eco) é menos, 50 */
const SOBE = 1.75, SOBE_BEIRA = 1.2;
/** rocha íngreme demais: ninguém sobe por ela, e quem tenta escorrega. Devolve para onde ela desce, ou null */
export function ladeira(u, v, alt = alturaUV) {
  if (pocaEm(u, v) || rioEm(u, v) || (porBaixo && alt === alturaUV && naGaleria(u, v) < 1.2)) return null; const e = 0.3, gu = (alt(u + e, v) - alt(u - e, v)) / (2 * e), gv = (alt(u, v + e) - alt(u, v - e)) / (2 * e), g = raiz(gu, gv); if (g <= SOBE_BEIRA) return null;
  const beira = dentro(u, v) < 2.5 || raiz(u - 70, v + 46) < 20; return beira || g > SOBE ? { u: -gu / g, v: -gv / g, g, beira: dentro(u + gu / g * 3.5, v + gv / g * 3.5) < 0 } : null;
}
export function pocaEm(u, v) { const i = iPoca[no(u, v)]; if (!i) return null; const q = POCAS[i - 1]; return raiz((u - q.u) / q.ru, (v - q.v) / q.rv) < 1.1 ? q : null; }
/** a sala do Paredão: converte as medidas dela para o mapa */
export const daSala = (u, v, y = 0) => [u + O[0], v + O[1], y + O[2]];
