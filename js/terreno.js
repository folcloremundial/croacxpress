// Relevo do Vale do Brejo: altura(x, z) em metros de jogo (o sapo mede ~1 m de jogo). Sem three: usado também nos testes.
// Norte (z negativo) sobe até o Morro com patamares (o sapo sobe com o pulo alto); o riacho desce do topo, passa pelos
// patamares (vira cachoeira) e chega na lagoa do Brejo, no sul. Bordas do mapa sobem e fecham o vale.
import { aguaAnel, noFechado, BORDA_ANEL } from './anel-lugares.js';
import { alturaMata } from './mata-lugares.js';
export const MEIO = 120;         // o mapa vai de -120 a 120 em x e z
export const LADO = 240;
export const LIM = { x: 100, z: 104 };   // até onde se planta e se constrói (dali em diante é a encosta que fecha o vale)
export const NASCER = { x: -10.4, z: 63.4 };   // na porta do correio, na vila do brejo
export const NASCENTE = { x: -15, z: -97 };
export const POCO = { x: -62, z: -18 };   // o poço velho (vila.js): nenhuma pedra nasce dentro dele
export const LAGOA = { x: 15, z: 70, k: 1.8 };   // k: tamanho do buraco (1 = a lagoa pequena de antes)
export const REGIOES = ['Brejo', 'Campo', 'Bosque', 'Morro', 'Bosque dos Vaga-lumes'];
export function regiao(x, z) { if (x > 200) return 4; if (x < -200) return 1; return z > 32 ? 0 : z > -18 ? 1 : z > -65 ? 2 : 3; }

const sm = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
export const RIO = [[-15, -97], [-22, -78], [-8, -66], [-10, -56], [12, -32], [6, -20], [5, -8], [-12, 12], [-3, 34], [4, 46], [13, 60]];
export const LEITO = 2.1;   // meia largura do leito (m)
export function distRio(x, z) {
  let m = 1e9, m2 = Infinity;
  for (let i = 0; i < RIO.length - 1; i++) {
    const p = RIO[i], q = RIO[i + 1], ax = p[0], az = p[1], bx = q[0], bz = q[1];
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L));
    const ex = x - ax - dx * t, ez = z - az - dz * t, e2 = ex * ex + ez * ez;
    if (e2 > m2 * 1.000001) continue;   // trecho mais longe que o melhor: nem tira a raiz
    if (e2 < m2) m2 = e2; m = Math.min(m, Math.hypot(ex, ez));
  }
  return m;
}
/** Altura do morro antes dos patamares (0 longe, 22 no topo). */
function morroBruto(x, z) { const d = Math.hypot(x + 15, (z + 100) * 0.9); return 22 * Math.exp(-d * d / 1035); }
// colinas soltas pelo vale: mirantes para subir e ver o caminho [x, z, altura, raio]
export const COLINAS = [[-78, 44, 5.3, 15.6], [78, 26, 6.2, 18.0], [76, -26, 4.4, 13.2], [-82, -10, 4.8, 14.4], [-66, -78, 6.2, 18.0], [58, -82, 7.9, 20.4], [88, -62, 5.3, 14.4], [52, 84, 4.4, 13.2], [-58, 88, 3.5, 12.0], [22, -8, 2.6, 9.6]];
// a casa do sapo por dentro fica longe do vale (fora do mapa), num chão plano; as paredes são o barranco em volta
export const SALA = { x: 0, z: 150, y: 0, w: 8, d: 6.4 };
export function naSala(x, z) { return Math.abs(x - SALA.x) < SALA.w / 2 && Math.abs(z - SALA.z) < SALA.d / 2; }
// capítulo 2: o Bosque dos Vaga-lumes fica do outro lado do túnel do tronco, longe do vale (x > 200): uma bacia
// redonda de árvores gigantes, com uma clareira no meio e barrancos altos em volta
export const BOSQUE = { x: 400, z: 0, raio: 31, riacho: { nivel: -1.15, fundo: -2.05, meia: 1.5, margem: 1.5 } };
/** distância (com sinal) ao meio do riacho grande, que corre no fundo do Bosque, do lado oposto ao túnel */
export const noRiacho = (u, v) => v + 29.4 - 0.45 * Math.sin(u * 0.22);
export function alturaBosque(x, z) {
  const u = x - BOSQUE.x, v = z - BOSQUE.z, r = Math.hypot(u, v);
  let h = 0.55 * Math.sin(u * 0.17 + 0.4) * Math.cos(v * 0.13) + 0.3 * Math.sin(u * 0.37 + v * 0.29) + 0.25 * Math.cos(u * 0.23 - v * 0.31);
  h += 0.06 * Math.sin(u * 1.7 + v * 0.9) * Math.sin(v * 1.3 - u * 0.6) + 0.03 * Math.sin(u * 3.1 - v * 2.3);
  h -= 0.7 * Math.exp(-(r * r) / 70);                  // clareira um pouquinho funda
  if (r > BOSQUE.raio) h = alturaMata(u, v, r, h);   // barranco em volta, com as passagens para a Mata (mata-lugares.js)
  const R = BOSQUE.riacho, d = Math.abs(noRiacho(u, v)); if (Math.abs(u) < 26 && d < R.meia + R.margem) h += (Math.min(h, R.fundo) - h) * (1 - sm(R.meia, R.meia + R.margem, d)) * (1 - sm(19, 26, Math.abs(u)));
  return h;
}
// treino: o quintal fechado da escola do correio, longe do vale (x < -200). Plano e macio, com uma lagoinha para a
// lição de nado e um barranco com sebe em volta (nada do vale aparece antes do diploma)
export const PATIO = { x: -400, z: 0, raio: 15, lago: { u: -8, v: -2.5, r: 3.4 } };
export function alturaPatio(x, z) {
  const u = x - PATIO.x, v = z - PATIO.z, r = Math.hypot(u, v), L = PATIO.lago;
  let h = 0.12 * Math.sin(u * 0.41 + 0.3) * Math.cos(v * 0.37) + 0.08 * Math.sin(u * 0.9 - v * 0.7);
  const dl = Math.hypot(u - L.u, v - L.v); h -= 1.25 * (1 - sm(L.r - 1.6, L.r + 0.4, dl));
  const e = Math.max(0, r - PATIO.raio); h += Math.min(1.6, e * 0.25);   // barranco suave atrás da sebe (o céu fica livre)
  return h;
}
// capítulo 3: o Pântano, uma bacia redonda do tamanho do Bosque. (u, v) = metros a partir do centro, v + = sul (chegada).
// Lama: a faixa da chegada, o fosso da Concha (no meio) e o Lamaçal do Spa (leste). Água: o Canal dos Troncos (oeste).
// capítulo 4 em construção: a Serra grande só existe nos modos de teste (serra-forma.js entrega a altura). u0, v0: canto; lu, lv: tamanho em metros
export const SERRA = { x: 1200, z: 0, u0: -120, v0: -156, lu: 240, lv: 336 };
let daSerra = null; export const registrarSerra = (f) => { daSerra = f; };
export const NINHO = { x: 2000, z: 0, mar: -7 };   // capítulo 5: ilhas soltas sobre um mar de nuvens, que é o "chão" lá embaixo
export const PANTANO = { x: 800, z: 0, raio: 31, nivel: 0, faixa: [22.5, 13.5], fosso: [6.5, 10],
  spa: { u: 21.5, v: 0, ru: 8, rv: 11, ilhas: [[24.9, 0, 3.1], [18.5, -6.2, 1.3], [20.2, 6.6, 1.4]] },
  canal: { meia: 2.6, eixo: [[-11, -34], [-16, -22], [-20.5, -10], [-21, 2], [-25, 7], [-35, 9]] },
  juncal: { u0: -10.5, v0: -14, celula: 3.5, colunas: 6, linhas: 4 } };
const ondaP = (u, v) => 0.15 * Math.sin(u * 0.9 + v * 0.35 + 0.6) + 0.08 * Math.sin(u * 2.1 - v * 1.7);
/** metros até a lama: positivo fora dela, negativo dentro */
export function lamaPantano(u, v) {
  const P = PANTANO, r = Math.hypot(u, v), S = P.spa, a = P.faixa[0], b = P.faixa[1], f0 = P.fosso[0], f1 = P.fosso[1], I = S.ilhas;
  let d = Math.min(Math.max(v - a, b - v), Math.max(r - f1, f0 - r)), s = (Math.hypot((u - S.u) / S.ru, (v - S.v) / S.rv) - 1) * S.ru;
  for (let i = 0; i < I.length; i++) { const q = I[i]; s = Math.max(s, q[2] - Math.hypot(u - q[0], v - q[1])); }
  return Math.min(d, s) + ondaP(u, v);
}
/** ponto mais perto do meio do canal de água: { d: metros até a beira (negativo na água), s: metros desde a nascente, lado, dx, dz: para onde corre } */
export function canalPantano(u, v) {
  const { eixo, meia } = PANTANO.canal; let m = 1e9, s = 0, lado = 0, ox = 0, oz = 0, s0 = 0;
  for (let i = 0; i < eixo.length - 1; i++) {
    const ax = eixo[i][0], az = eixo[i][1], dx = eixo[i + 1][0] - ax, dz = eixo[i + 1][1] - az, L = Math.hypot(dx, dz), t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - az) * dz) / (L * L))), eu = u - ax - dx * t, ev = v - az - dz * t, e = Math.hypot(eu, ev);
    if (e < m) { m = e; s = s0 + L * t; lado = (eu * dz - ev * dx) / L; ox = dx / L; oz = dz / L; } s0 += L;
  }
  return { d: m - meia + ondaP(u, v), s, lado, dx: ox, dz: oz };
}
/** metros até a beira mais perto (lama ou água): positivo em terra firme */
export function beiraPantano(u, v) { const l = lamaPantano(u, v); return u < -5 ? Math.min(l, canalPantano(u, v).d) : l; }
export function alturaPantano(x, z) {
  const u = x - PANTANO.x, v = z - PANTANO.z, r = Math.hypot(u, v); if (r > PANTANO.raio) return alturaAnel(u, v, r);
  const l = lamaPantano(u, v), a = u < -5 ? canalPantano(u, v).d : 9, d = Math.min(l, a);
  let h = -0.8 + 1.15 * sm(-0.9, 0.5, d) + 0.12 * sm(0.5, 2, d) * (Math.sin(u * 0.7 + 1) * Math.cos(v * 0.6) + 0.4 * Math.sin(u * 1.7 - v * 1.1));
  if (a < -0.4) h -= 0.7 * sm(0.4, 1.6, -a);   // o canal é fundo: dá para nadar
  return h;
}
/** a água fora do miolo: os rios do anel e a ponta do canal antigo */
export function aguaDeFora(u, v) { const a = aguaAnel(u, v); if (u < -5 && u * u + v * v < 1600) { const c = canalPantano(u, v); if (c.d < a.d) return c; } return a; }
/** o anel em volta (anel-lugares.js): a mesma terra do miolo, com barranco de 6 m onde o mato é fechado */
function alturaAnel(u, v, r) {
  const a = aguaDeFora(u, v).d, l = r < 37 ? lamaPantano(u, v) + (r - PANTANO.raio) * 3 : 9, d = Math.min(l, a);
  let h = -0.8 + 1.15 * sm(-0.9, 0.5, d) + 0.12 * sm(0.5, 2, d) * (Math.sin(u * 0.7 + 1) * Math.cos(v * 0.6) + 0.4 * Math.sin(u * 1.7 - v * 1.1));
  if (a < -0.4) h -= 0.7 * sm(0.4, 1.6, -a);
  const e = Math.max(0, noFechado(u, v, a)); h += Math.min(6, e * e * 0.5) + (e > 5 ? 0.5 * Math.sin(u * 0.4) * Math.sin(v * 0.37) : 0);
  return r > BORDA_ANEL ? h + (r - BORDA_ANEL) ** 2 * 0.6 : h;
}
// Cache exato: o mesmo ponto (x, z) devolve o mesmo número sem refazer a conta (quem está parado pergunta sempre no mesmo
// lugar). Nada é interpolado: o valor é idêntico, bit a bit, ao da fórmula, e os pés do sapo não mudam.
const NC = 4096, cx = new Float64Array(NC).fill(NaN), cz = new Float64Array(NC), ch = new Float64Array(NC);
/** a mesma posição passou a ter outra altura (o sapo entrou debaixo da serra): joga fora o que estava guardado */
export const esquecerAlturas = () => { cx.fill(NaN); };
export function altura(x, z) {
  const i = (Math.imul((x * 4096) | 0, 73856093) ^ Math.imul((z * 4096) | 0, 19349663)) >>> 20;
  if (cx[i] === x && cz[i] === z) return ch[i];
  const h = calcularAltura(x, z);
  cx[i] = x; cz[i] = z; ch[i] = h;
  return h;
}
// grade de 2 m com os quadrados onde o leito do riacho (até 9 m do eixo) pode mexer na altura: no resto a conta é zero
const CR = 2, NR = LADO / CR, pertoRio = new Uint8Array(NR * NR);
for (let j = 0; j < NR; j++) for (let i = 0; i < NR; i++) pertoRio[j * NR + i] = distRio(-MEIO + (i + 0.5) * CR, -MEIO + (j + 0.5) * CR) < 9 + CR ? 1 : 0;
function semRio(x, z) { const i = Math.floor((x + MEIO) / CR), j = Math.floor((z + MEIO) / CR); return i >= 0 && j >= 0 && i < NR && j < NR && !pertoRio[j * NR + i]; }
// terrenos planos onde há construção [x, z, raio]: o chão inteiro fica na altura do centro e se junta ao relevo na volta
export const PLANOS = [[33, 34, 4.6], [-58, 12, 4.6], [55, -2, 5.4], [46, -50, 4.6], [-44, -44, 4], [-14, 62, 4.5], [-28, 77, 4], [84, 60, 4], [88, -34, 6], [-78, 44, 3.4], [58, -82, 5], [-58, -60, 4], [42, 86, 4], [-88, 66, 5], [-50, 97, 4], [-52, -92, 4]];
for (const p of PLANOS) p[3] = relevo(p[0], p[1]);
const NP = 8, NQ = LADO / NP, planoEm = Array.from({ length: NQ * NQ }, () => null);
for (const p of PLANOS) for (let j = 0; j < NQ; j++) for (let i = 0; i < NQ; i++) { const dx = Math.max(0, Math.abs(-MEIO + (i + 0.5) * NP - p[0]) - NP / 2), dz = Math.max(0, Math.abs(-MEIO + (j + 0.5) * NP - p[1]) - NP / 2); if (Math.hypot(dx, dz) < p[2] * 2 + 1) (planoEm[j * NQ + i] ??= []).push(p); }
/** capítulo 6: o Lago Real. O chão é o fundo do lago; as ilhas são sólidos (lago-mapa.js), menos a Poça do Pântano, que é barro de verdade: bacia, beirada e praia */
export const LAGO = { x: 2800, z: 0, nivel: 0, fundo: -2.6, poca: { x: -9, z: -5, r: 4.3, borda: 5.3, praia: 7.2, y: 0.7, lama: 0.5 } };
export function alturaLago(u, v) {
  const P = LAGO.poca, a = Math.atan2(u - P.x, v - P.z), d = Math.hypot(u - P.x, v - P.z) * (1 + 0.025 * Math.sin(a * 3 + 1) + 0.015 * Math.sin(a * 7)); if (d >= P.praia) return LAGO.fundo;
  const s = (p, q) => { const t = Math.max(0, Math.min(1, (d - p) / (q - p))); return t * t * (3 - 2 * t); };
  return d < P.borda ? -0.55 + (P.y + 0.55) * s(P.r - 0.7, P.r + 0.35) : P.y + (LAGO.fundo - P.y) * s(P.borda, P.praia);
}
function calcularAltura(x, z) {
  if (x > 2500) return alturaLago(x - LAGO.x, z - LAGO.z);
  if (x > 1700) return NINHO.mar - 6;   // o fundo fica bem abaixo das nuvens: quem cai é devolvido antes de encostar
  if (x > 1000 && daSerra) return daSerra(x, z);
  if (x > 600) return alturaPantano(x, z);
  if (x > 200) return alturaBosque(x, z);
  if (x < -200) return alturaPatio(x, z);
  if (z > 121) return naSala(x, z) ? SALA.y : 40;
  let h = relevo(x, z); const i = Math.floor((x + MEIO) / NP), j = Math.floor((z + MEIO) / NP), l = i >= 0 && j >= 0 && i < NQ && j < NQ ? planoEm[j * NQ + i] : null;
  if (l) for (const p of l) { const d = Math.hypot(x - p[0], z - p[1]); if (d < p[2] * 2 + 1) h = p[3] + (h - p[3]) * sm(p[2], p[2] * 2 + 1, d); }
  return h;
}
function relevo(x, z) {
  let h = 1.2 - z * 0.034, dr = 99;
  const seco = semRio(x, z); if (!seco) dr = distRio(x, z);
  // ondulação do terreno (perto do riacho ela baixa: a água precisa descer o vale todo sem empoçar)
  h += (0.8 * Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) + 0.45 * Math.sin(x * 0.31 + z * 0.23) + 0.25 * Math.cos(x * 0.53 - z * 0.41)) * (seco ? 1 : 0.25 + 0.75 * sm(2, 9, dr));
  for (let i = 0; i < COLINAS.length; i++) { const q = COLINAS[i], cx = q[0], cz = q[1], ch = q[2], cr = q[3], dx = x - cx, dz = z - cz, d2 = (dx * dx + dz * dz) / (cr * cr); if (d2 < 1) h += ch * (1 - d2) * (1 - d2) * (1 + 0.6 * d2); }
  // morro em patamares de 1,6 m: cada degrau sobe numa faixa curta (barranco) e fica plano em cima
  // (longe do morro, d² > 3100, o primeiro degrau nem começou: soma zero)
  const mx = x + 15, mz = (z + 100) * 0.9;
  if (mx * mx + mz * mz < 3100) { const m = morroBruto(x, z), st = 1.6, q = Math.floor(m / st), f = m / st - q; h += (q + sm(0.72, 1, f)) * st; }
  // relevo miúdo: o chão nunca fica liso (montinhos, sulcos)
  h += 0.05 * Math.sin(x * 1.7 + z * 0.9) * Math.sin(z * 1.3 - x * 0.6) + 0.03 * Math.sin(x * 3.1 - z * 2.3);
  // bordas altas fecham o vale: uma serra de topo redondo, em lombadas largas. (Antes os dois lados se somavam sem teto e cada canto do
  // mapa virava um espigão no horizonte: aqui vale o maior dos dois, a rampa assenta num teto e o canto fica da altura do resto)
  const ex = Math.max(0, Math.abs(x) - 107), ez = Math.max(0, Math.abs(z) - 111) * 1.35;
  if (ex + ez > 0) { const q = Math.pow(ex * ex * ex + ez * ez * ez, 1 / 3), teto = 13 + 2.6 * Math.sin(x * 0.047 + 0.6) * Math.cos(z * 0.052) + 1.4 * Math.sin((x - z) * 0.083 + 2); h += teto * (1 - Math.exp(-q * q * 0.2 / teto)); }
  // lagoa do brejo
  const dp = Math.hypot(x - LAGOA.x, (z - LAGOA.z) * 1.15);
  h -= 3 * Math.exp(-dp * dp / (55 * LAGOA.k * LAGOA.k));
  // leito do riacho
  if (dr < 3.6) h -= 1.15 * (1 - sm(1.2, 3.6, dr));
  return h;
}
/** Normal aproximada (para inclinação). */
export function normal(x, z, e = 0.35) {
  const hx = altura(x + e, z) - altura(x - e, z), hz = altura(x, z + e) - altura(x, z - e);
  const n = [-hx, 2 * e, -hz], l = Math.hypot(n[0], n[1], n[2]); return [n[0] / l, n[1] / l, n[2] / l];
}
// Chão como ele é DESENHADO: a malha é uma grade de triângulos, e entre os vértices ela é reta, enquanto altura() é curva
// (a diferença passa de 10 cm num barranco). As patas pisam nesta; o corpo e a física seguem em altura().
// [x0, z0, passo] têm que ser os mesmos da malha de cada área (mundo.js, bosque.js, patio.js); a diagonal alterna igual
export const GRADES = { vale: [-MEIO, -MEIO, 0.75], bosque: [BOSQUE.x - 38, BOSQUE.z - 38, 0.75], patio: [PATIO.x - 24, PATIO.z - 24, 0.5], pantano: [PANTANO.x - 116, PANTANO.z - 116, 0.5], serra: [SERRA.x + SERRA.u0, SERRA.z + SERRA.v0, 0.75] };
export function alturaMalha(x, z) {
  if (z > 121 && x < 200 && x > -200 || x > 1700) return altura(x, z);
  const [x0, z0, p] = x > 1000 ? GRADES.serra : x > 600 ? GRADES.pantano : x > 200 ? GRADES.bosque : x < -200 ? GRADES.patio : GRADES.vale;
  const ix = Math.floor((x - x0) / p), iz = Math.floor((z - z0) / p), xa = x0 + ix * p, za = z0 + iz * p, u = (x - xa) / p, v = (z - za) / p;
  const b = altura(xa + p, za), d = altura(xa, za + p);
  if ((ix + iz) % 2) { if (u + v < 1) { const a = altura(xa, za); return a + u * (b - a) + v * (d - a); } const c = altura(xa + p, za + p); return c + (1 - u) * (d - c) + (1 - v) * (b - c); }
  const a = altura(xa, za), c = altura(xa + p, za + p); return v > u ? a + v * (d - a) + u * (c - d) : a + u * (b - a) + v * (c - b);
}
