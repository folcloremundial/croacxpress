// A Mata em volta do Bosque: onde ficam as quatro áreas novas, os caminhos, as doze árvores gigantes e a lagoa. O miolo (a bacia de 31 m) continua como sempre foi.
// Só contas e medidas, em metros (u, v) em volta do centro do Bosque, v + = sul (o túnel): o terreno (terreno.js) precisa delas antes de o mapa existir.
export const LUA = { id: 'lua', nome: 'CLAREIRA DA LUA', u: -57, v: -35, r: 19.5 };
export const RAIZES = { id: 'raizes', nome: 'BOSQUE DAS RAÍZES', u: -53, v: 48, r: 20 };
export const REFLEXOS = { id: 'reflexos', nome: 'LAGOA DOS REFLEXOS', u: 60, v: -35, r: 22 };
export const VILA = { id: 'vila', nome: 'VILA DAS COPAS', u: 57, v: 38, r: 20 };
export const LUGARES = [LUA, RAIZES, REFLEXOS, VILA];
/** recantos escondidos atrás das samambaias dos caminhos de fora */
export const CLUBE = { u: -73, v: -1, r: 4.6 }, TOCA = { u: 75, v: 2, r: 4.6 };
/** a lagoa: nível, fundo e a ilhota do meio */
export const AGUA = { u: 61, v: -36, a: 14.2, b: 12.4, nivel: -0.7, fundo: -2.7, ilha: { u: 63, v: -38, r: 3.6, y: 0.35 } };
/** caminhos: [meia largura, ...pontos]. Todos fazem curva: de uma clareira não se vê a outra */
export const CAMINHOS = [
  [2.5, [-19, -11], [-27, -17], [-35, -27], [-46, -27], [-57, -35]],
  [2.5, [-15, 13], [-22, 20], [-31, 22], [-35, 38], [-53, 48]],
  [2.5, [16, -13], [27, -17], [37, -13], [45, -24], [60, -35]],
  [2.5, [15, 17], [21, 21], [31, 27], [38, 40], [57, 38]],
  [2.4, [-57, -35], [-62, -16], [-58.5, 0], [-57.5, 14], [-52, 28], [-53, 48]],
  [2.4, [60, -35], [66, -16], [60, 0], [62.5, 13], [59, 24], [57, 38]],
  [1.15, [-60, -1], [-73, -1]], [1.15, [62, 2], [75, 2]],
];
/** as doze árvores gigantes, em duas voltas de pontes ligadas às copas antigas. y = altura do chão da copa; R = raio da copa; escada = orelhas-de-pau no tronco */
export const GIGANTES = [
  { id: 'w1', u: -37, v: 4, y: 11.6, r: 1.15, R: 3.3 }, { id: 'w2', u: -53, v: -4, y: 12.2, r: 1.2, R: 3.6, escada: true }, { id: 'w3', u: -64, v: 11, y: 12.8, r: 1.35, R: 4.0 },
  { id: 'w4', u: -59, v: 27, y: 12.0, r: 1.2, R: 3.4 }, { id: 'w5', u: -42, v: 34, y: 11.0, r: 1.15, R: 3.4, escada: true }, { id: 'w6', u: -23, v: 30, y: 10.0, r: 1.1, R: 3.3 },
  { id: 'e1', u: 30, v: 16.5, y: 10.1, r: 1.1, R: 3.3 }, { id: 'e2', u: 41, v: 31, y: 10.8, r: 1.2, R: 4.2, escada: true }, { id: 'e3', u: 56, v: 42, y: 11.8, r: 1.4, R: 4.8, escada: true },
  { id: 'e4', u: 66, v: 28, y: 12.2, r: 1.25, R: 4.3 }, { id: 'e5', u: 56, v: 13, y: 11.4, r: 1.2, R: 3.8, escada: true }, { id: 'e6', u: 38, v: 1, y: 10.6, r: 1.1, R: 3.4 },
];
export const PONTES_MATA = [['anciã', 'w1'], ['w1', 'w2'], ['w2', 'w3'], ['w3', 'w4'], ['w4', 'w5'], ['w5', 'w6'], ['w6', 'l4'], ['preguica', 'e1'], ['e1', 'e2'], ['e2', 'e3'], ['e3', 'e4'], ['e4', 'e5'], ['e5', 'e6'], ['e6', 'l2']];
export const RAIO_MATA = 101, BORDA = 96;

export const noSegmento = (u, v, a, b) => { const du = b[0] - a[0], dv = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * du + (v - a[1]) * dv) / (du * du + dv * dv))); return Math.hypot(u - a[0] - du * t, v - a[1] - dv * t); };
const TRECHOS = CAMINHOS.flatMap(([m, ...p]) => p.slice(1).map((b, i) => [p[i], b, m]));
/** distância ao meio do caminho mais perto (para pintar a trilha e não plantar nela) */
export const doCaminho = (u, v) => { let m = 9801; for (const [a, b, du, dv, k] of SEG) { const x = u - a, y = v - b, f = Math.max(0, Math.min(1, (x * du + y * dv) * k)), p = x - du * f, q = y - dv * f; m = Math.min(m, p * p + q * q); } return Math.sqrt(m); };
/** metros para dentro da mata fechada (negativo = em chão aberto). Fora do miolo é o que levanta o barranco */
// a conta é feita dezenas de milhares de vezes ao montar o mapa: só tira raiz do que ainda pode ganhar
const SEG = TRECHOS.map(([a, b, w]) => { const du = b[0] - a[0], dv = b[1] - a[1]; return [a[0], a[1], du, dv, 1 / (du * du + dv * dv), w]; }), PES = [...GIGANTES.map((a) => [a.u, a.v, 5]), ...[CLUBE, TOCA].map((a) => [a.u, a.v, a.r])];
export function naMata(u, v, miolo = true) {
  let m = miolo ? Math.sqrt(u * u + v * v) - 31 : 99;
  for (const a of LUGARES) { const du = u - a.u, dv = v - a.v, d2 = du * du + dv * dv, l = m + a.r * 1.2; if (l < 0 || d2 > l * l) continue; const d = Math.sqrt(d2), g = Math.atan2(dv, du); m = Math.min(m, d - a.r * (1 + 0.05 * Math.sin(g * 3 + a.u) + 0.04 * Math.sin(g * 5 + a.v))); }
  for (const [a, b, r] of PES) { const du = u - a, dv = v - b, d2 = du * du + dv * dv, l = m + r; if (l > 0 && d2 < l * l) m = Math.sqrt(d2) - r; }
  let t = null;
  for (const [a, b, du, dv, k, w] of SEG) { const x = u - a, y = v - b, f = Math.max(0, Math.min(1, (x * du + y * dv) * k)), p = x - du * f, q = y - dv * f, d2 = p * p + q * q, l = m + w + 0.6; if (l < 0 || d2 > l * l) continue; if (w > 2 && t === null) t = 0.35 * Math.sin(u * 0.61 + v * 0.23) + 0.25 * Math.sin(v * 0.83 - u * 0.37); m = Math.min(m, Math.sqrt(d2) - w - (w > 2 ? t : 0)); }
  return m;
}
/** metros para fora da água da lagoa (negativo = dentro) */
export const daLagoa = (u, v) => { const du = u - AGUA.u, dv = v - AGUA.v, g = Math.atan2(dv, du), k = 1 + 0.07 * Math.sin(g * 2 + 0.6) + 0.06 * Math.sin(g * 3 - 1), d = Math.hypot(du / AGUA.a, dv / AGUA.b); return (d - k) * 13; };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** a altura fora do miolo, a partir da ondulação comum do Bosque (h) */
export function alturaMata(u, v, r, h) {
  for (const a of LUGARES) { const d = Math.hypot(u - a.u, v - a.v); if (d < a.r + 4) h = h * (0.35 + 0.65 * sm(a.r - 6, a.r + 4, d)) + 0.05; }   // as clareiras são mais planas
  const e = Math.max(0, naMata(u, v)), q = e * e * 0.35; h += q < 5 ? q : 5 + 2.4 * (1 - Math.exp(-(q - 5) / 2.4));   // o mesmo barranco do miolo, com o topo coberto de mata
  if (r > BORDA) h += (r - BORDA) ** 2 * 0.9;
  if (u > 40 && v < -15) { const d = daLagoa(u, v); if (d < 1.6) h += (AGUA.fundo - h) * (1 - sm(-3.4, 1.6, d)); const I = AGUA.ilha, k = Math.hypot(u - I.u, v - I.v); if (k < I.r + 2.2) h += (I.y + 0.12 * Math.sin(u * 1.3) - h) * (1 - sm(I.r - 0.6, I.r + 2.2, k)); }
  return h;
}
