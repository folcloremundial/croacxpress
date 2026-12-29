// O anel do Pântano: as cinco regiões novas em volta das cinco antigas, os caminhos, os três rios e os lagos. O miolo (31 m) continua como sempre foi.
// Só contas e medidas, em metros (u, v) em volta da Concha, v + = sul (a chegada): o terreno (terreno.js) precisa delas antes de o mapa existir.
export const COMPRIDO = { id: 'comprido', nome: 'RIO COMPRIDO', u: -58, v: 40, r: 17 };
export const MANGUE = { id: 'mangue', nome: 'MANGUE DAS RAÍZES', u: -62, v: -40, r: 19 };
export const PALAFITA = { id: 'palafita', nome: 'VILA PALAFITA', u: 61, v: 43, r: 20 };
export const RUINAS = { id: 'ruinas', nome: 'RUÍNAS DO CORAL', u: 13, v: -72, r: 19 };
export const LANTERNAS = { id: 'lanternas', nome: 'LAGO DAS LANTERNAS', u: 71, v: -23, r: 20 };
export const REGIOES = [COMPRIDO, MANGUE, PALAFITA, RUINAS, LANTERNAS];
export const RAIO_ANEL = 107, BORDA_ANEL = 102, MEIO_RIO = 2.5;

/** curva suave pelos pontos dados, em trechos curtos */
const curva = (P, n = 5) => { const L = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; L.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } L.push(P.at(-1)); return L; };
/** os três rios navegáveis: o tronco desce do primeiro ao último ponto */
export const RIOS = [
  { id: 'comprido', nome: 'RIO COMPRIDO', eixo: curva([[-68, -30], [-75, -14], [-70, 2], [-76, 18], [-70, 34], [-60, 46], [-46, 53], [-34, 66], [-16, 64], [2, 72], [20, 66], [34, 57], [48, 49]]) },
  { id: 'coral', nome: 'RIO DO CORAL', eixo: curva([[1, -68], [-11, -60], [-24, -66], [-38, -58], [-52, -50]]) },
  { id: 'lanternas', nome: 'RIO DAS LANTERNAS', eixo: curva([[78, -13], [84, 0], [76, 11], [80, 23], [70, 33]]) },
];
/** braços d'água que ligam o canal antigo aos rios (não têm tronco) */
const BRACOS = [curva([[-35, 9], [-46, 6], [-58, 10], [-72, 8]]), curva([[-13, -60], [-9, -48], [-11, -34]])];
/** lagos: elipses com margem ondulada */
export const LAGOS = [{ u: 63, v: 45, a: 14.5, b: 12 }, { u: 72, v: -24, a: 14, b: 13.5 }, { u: -58, v: 43, a: 8, b: 6 }];
/** a ilhota do Lago das Lanternas */
export const ILHOTA = { u: 72, v: -25, r: 4.2, y: 0.4 };
/** caminhos a pé: [meia largura, ...pontos]. Os cinco primeiros saem do miolo */
export const TRILHAS_ANEL = [
  [1.9, [-23, 12.7], [-26.4, 13.2], [-29.6, 13.5], [-35, 17.5], [-42, 25], [-47, 34], [-52, 38]],
  [1.9, [11.4, -26.6], [9, -31], [6, -38], [3, -46], [7, -57], [13, -68]],
  [1.9, [20, -13.6], [24.5, -13.5], [28.3, -12.4], [34, -13], [44, -20], [55, -20]],
  [1.9, [15.5, 23.9], [20.8, 23.6], [28, 30], [36, 36], [45, 38]],
  [1.9, [6, -38], [-4, -39.2], [-18, -41], [-32, -38], [-46, -38], [-60, -40]],
  [1.9, [20, -66], [34, -60], [46, -48], [58, -36], [62, -34]],
];
/** a pinguela por cima do braço d'água, no caminho do Mangue: [de, até] */
export const PINGUELA = [[-5.2, -39.1], [-14.6, -40.5]];

const passos = (P, extra) => { let s0 = 0; return P.slice(1).map((b, i) => { const a = P[i], du = b[0] - a[0], dv = b[1] - a[1], L = Math.hypot(du, dv), q = { a: a[0], b: a[1], du, dv, L, k: 1 / (L * L), s: s0, ...extra }; s0 += L; return q; }); };
const CEL = 8, NC = 30, OR = -120;
/** só os trechos perto de cada quadrado de 8 m: a conta é feita centenas de milhares de vezes ao montar o mapa */
const indice = (S, alcance) => { const G = Array.from({ length: NC * NC }, () => []); for (const q of S) { const f = alcance + CEL * 0.71, c = (x) => Math.max(0, Math.min(NC - 1, Math.floor((x - OR) / CEL))); for (let j = c(Math.min(q.b, q.b + q.dv) - f); j <= c(Math.max(q.b, q.b + q.dv) + f); j++) for (let i = c(Math.min(q.a, q.a + q.du) - f); i <= c(Math.max(q.a, q.a + q.du) + f); i++) G[j * NC + i].push(q); } return (u, v) => { const i = Math.floor((u - OR) / CEL), j = Math.floor((v - OR) / CEL); return i < 0 || j < 0 || i >= NC || j >= NC ? [] : G[j * NC + i]; }; };
const AGUAS = indice([...RIOS.flatMap((r, i) => passos(r.eixo, { rio: i, meia: MEIO_RIO })), ...BRACOS.flatMap((e) => passos(e, { rio: -1, meia: 2.1 }))], 12), PASSEIOS = indice(TRILHAS_ANEL.flatMap(([w, ...p]) => passos(p, { w })), 10);
const onda = (u, v) => 0.18 * Math.sin(u * 0.9 + v * 0.35 + 0.6) + 0.09 * Math.sin(u * 2.1 - v * 1.7);
const daElipse = (q, u, v) => { const g = Math.atan2(v - q.v, u - q.u); return (Math.hypot((u - q.u) / q.a, (v - q.v) / q.b) - 1 - 0.05 * Math.sin(g * 3 + q.u) - 0.04 * Math.sin(g * 5)) * Math.min(q.a, q.b); };
/** a água do anel (rio: qual dos três, -1 = braço ou lago): { d: metros até a beira (negativo na água), s: metros rio abaixo, lado, dx, dz: para onde corre (0 nos lagos) } */
export function aguaAnel(u, v) {
  let m = 9, s = 0, lado = 0, dx = 0, dz = 0, rio = -1;
  for (const q of AGUAS(u, v)) { const eu = u - q.a, ev = v - q.b, t = Math.max(0, Math.min(1, (eu * q.du + ev * q.dv) * q.k)), x = eu - q.du * t, y = ev - q.dv * t, e = Math.sqrt(x * x + y * y) - q.meia; if (e < m) { m = e; rio = q.rio; s = q.s + q.L * t; lado = (x * q.dv - y * q.du) / q.L; dx = q.du / q.L; dz = q.dv / q.L; } }
  for (const q of LAGOS) { if (Math.abs(u - q.u) > q.a + 9 || Math.abs(v - q.v) > q.b + 9) continue; const e = daElipse(q, u, v); if (e < m) { m = e; rio = -1; s = u * 0.4; lado = Math.max(0, 2.4 + e); dx = dz = 0; } }
  if (u > 60 && v < -12) { const e = ILHOTA.r - Math.hypot(u - ILHOTA.u, v - ILHOTA.v); m = Math.max(m, e); }
  return { d: m + (m < 9 ? onda(u, v) : 0), s, lado, dx, dz, rio };
}
/** metros até o meio do caminho mais perto (9 = longe) */
export const daTrilhaAnel = (u, v) => { let m = 81; for (const q of PASSEIOS(u, v)) { const eu = u - q.a, ev = v - q.b, t = Math.max(0, Math.min(1, (eu * q.du + ev * q.dv) * q.k)), x = eu - q.du * t, y = ev - q.dv * t; m = Math.min(m, x * x + y * y); } return Math.sqrt(m); };
/** metros para dentro do mato fechado (negativo = lugar aberto). d: metros até a água, se quem chama já sabe */
export function noFechado(u, v, d = aguaAnel(u, v).d) {
  let m = Math.min(Math.sqrt(u * u + v * v) - 31, d - 1.5, daTrilhaAnel(u, v) - 2.1 - 0.3 * Math.sin(u * 0.61 + v * 0.23));
  for (const a of REGIOES) { const du = u - a.u, dv = v - a.v, l = m + a.r * 1.1; if (l < 0 || du * du + dv * dv > l * l) continue; const g = Math.atan2(dv, du); m = Math.min(m, Math.sqrt(du * du + dv * dv) - a.r * (1 + 0.05 * Math.sin(g * 3 + a.u) + 0.04 * Math.sin(g * 5 + a.v))); }
  return m;
}
/** ponto do rio a s metros da nascente: [u, v, du, dv] */
export function noRio(rio, s) { const L = rio.passos ??= passos(rio.eixo, {}); let q = L[0]; for (const p of L) { q = p; if (s <= p.s + p.L) break; } const t = (s - q.s) / q.L; return [q.a + q.du * t, q.b + q.dv * t, q.du / q.L, q.dv / q.L]; }
export const compRio = (rio) => { const q = (rio.passos ??= passos(rio.eixo, {})).at(-1); return q.s + q.L; };
