// O retrato de cada peixe: uma figura de lado pintada pixel a pixel (W × H, cores PICO-8), feita do perfil real da espécie com
// escamas, guelra, raios de nadadeira e luz pontilhada. A mesma figura serve à vitrine, ao álbum, ao cartão da pescaria e, enrolada
// num corpo de poucos lados, ao peixe que sai da água (ver geoPeixe em pesca.js). Aqui não entra three.js: dá para testar no Node.
export const W = 124, H = 76;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const ale = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** curva suave por pontos [s, valor] */
function curva(P) { return (s) => {
  let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1], d = x1 - x0, t = Math.max(0, Math.min(1, (s - x0) / d)), inc = (k) => (k <= 0 || k >= P.length - 1 ? (k <= 0 ? (P[1][1] - P[0][1]) / (P[1][0] - P[0][0]) * 1.6 : 0) : (P[k + 1][1] - P[k - 1][1]) / (P[k + 1][0] - P[k - 1][0]));
  const m0 = inc(i) * d, m1 = inc(i + 1) * d, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1; }; }

// Medidas em comprimentos do corpo (focinho s=0, começo do rabo s=1), y para cima. L: pixels do corpo; x0: onde fica o focinho.
// rampas do escuro ao claro: costas, lado, barriga, cabeca; nads: [pontos do contorno], [origem dos raios], rampa, faixas
const FORQUILHA = (a, f = 0.07) => [[0.97, 0.05], [1.1, a * 0.75], [1.27, a], [1.24, a * 0.55], [1.1 + f, 0], [1.24, -a * 0.55], [1.27, -a], [1.1, -a * 0.75], [0.97, -0.05]];
const LEQUE = (a, c = 1.2) => [[0.96, 0.06], [1.05, a * 0.85], [1.13, a], [c - 0.01, a * 0.7], [c + 0.01, 0], [c - 0.01, -a * 0.7], [1.13, -a], [1.05, -a * 0.85], [0.96, -0.06]];
const LAMBARI = { L: 84, topo: [[0, 0.01], [0.1, 0.085], [0.25, 0.145], [0.45, 0.17], [0.7, 0.12], [0.9, 0.055], [1, 0.05]], base: [[0, -0.02], [0.1, -0.09], [0.28, -0.165], [0.5, -0.175], [0.72, -0.11], [0.9, -0.05], [1, -0.05]], olho: [0.115, 0.022, 5.4], guelra: 0.235, escama: 5 };
export const ARTE = {
  lambari: { ...LAMBARI, costas: [1, 3, 13, 6], lado: [13, 6, 7, 7], barriga: [6, 7, 7, 7], cabeca: [13, 6, 6, 7],
    nads: [[FORQUILHA(0.17), [0.94, 0], [4, 9, 10], 0], [[[0.4, 0.15], [0.46, 0.3], [0.53, 0.29], [0.6, 0.14]], [0.52, 0.05], [9, 10, 7], 0], [[[0.62, -0.12], [0.63, -0.24], [0.72, -0.2], [0.86, -0.12], [0.88, -0.05]], [0.7, 0.05], [2, 8, 9], 0], [[[0.42, -0.16], [0.47, -0.27], [0.53, -0.24], [0.52, -0.16]], [0.44, -0.1], [2, 8, 9], 0], [[[0.84, 0.07], [0.87, 0.11], [0.9, 0.06]], [0.84, 0], [4, 9, 10], 0]],
    marcas: [[0.95, 0, 0.09, 0.028, 0], [0.32, 0.05, 0.018, 0.05, 1]], faixa: [0.25, 1, 0.06, 0.018, 6], boca: 'banguela' },
  carpa: { grosso: 0.66, L: 88, topo: [[0, -0.03], [0.09, 0.06], [0.2, 0.125], [0.35, 0.185], [0.55, 0.165], [0.8, 0.09], [1, 0.062]], base: [[0, -0.06], [0.1, -0.115], [0.3, -0.175], [0.5, -0.18], [0.75, -0.11], [0.9, -0.07], [1, -0.06]], olho: [0.115, 0.012, 5], guelra: 0.25, escama: 7,
    costas: [2, 4, 9, 10], lado: [4, 9, 10, 7], barriga: [9, 10, 7, 7], cabeca: [4, 9, 9, 10],
    nads: [[FORQUILHA(0.18, 0.05), [0.92, 0], [2, 8, 9], 0], [[[0.36, 0.17], [0.38, 0.3], [0.45, 0.25], [0.62, 0.235], [0.76, 0.205], [0.8, 0.09]], [0.58, -0.25], [2, 4, 9], 0], [[[0.76, -0.1], [0.82, -0.23], [0.88, -0.2], [0.87, -0.07]], [0.78, -0.02], [2, 8, 9], 0], [[[0.45, -0.17], [0.52, -0.29], [0.58, -0.26], [0.55, -0.17]], [0.47, -0.1], [2, 8, 9], 0]], boca: 'labios', bigode: [[0.01, -0.055, 0.1, -0.13], [0.03, -0.075, 0.13, -0.17]] },
  traira: { grosso: 0.8, L: 92, topo: [[0, 0.0], [0.08, 0.055], [0.2, 0.09], [0.4, 0.115], [0.7, 0.1], [0.9, 0.075], [1, 0.07]], base: [[0, -0.045], [0.1, -0.09], [0.25, -0.12], [0.5, -0.12], [0.75, -0.09], [0.9, -0.07], [1, -0.065]], olho: [0.12, 0.035, 4.8], guelra: 0.25, escama: 5,
    costas: [0, 2, 4, 15], lado: [2, 4, 15, 7], barriga: [4, 15, 7, 7], cabeca: [2, 4, 4, 15], nublado: 1,
    nads: [[LEQUE(0.15, 1.17), [0.9, 0], [2, 4, 15], 7], [[[0.45, 0.11], [0.48, 0.24], [0.56, 0.255], [0.64, 0.2], [0.63, 0.1]], [0.5, 0], [2, 4, 15], 6], [[[0.78, -0.08], [0.8, -0.18], [0.87, -0.18], [0.9, -0.07]], [0.8, 0], [2, 4, 15], 6], [[[0.48, -0.12], [0.52, -0.22], [0.58, -0.22], [0.58, -0.11]], [0.5, -0.05], [2, 4, 15], 6]], boca: 'fofoca' },
  dourado: { L: 88, topo: [[0, 0.035], [0.1, 0.085], [0.25, 0.135], [0.42, 0.16], [0.65, 0.13], [0.88, 0.065], [1, 0.05]], base: [[0, -0.02], [0.1, -0.085], [0.28, -0.14], [0.48, -0.15], [0.7, -0.105], [0.9, -0.055], [1, -0.05]], olho: [0.13, 0.04, 5], guelra: 0.27, escama: 4,
    costas: [4, 4, 9, 10], lado: [4, 9, 10, 7], barriga: [9, 10, 10, 7], cabeca: [4, 9, 10, 7], fios: 1,
    nads: [[FORQUILHA(0.2, 0.05), [0.92, 0], [4, 9, 10], 0], [[[0.46, 0.15], [0.52, 0.28], [0.6, 0.25], [0.61, 0.13]], [0.5, 0.03], [4, 9, 10], 0], [[[0.7, -0.1], [0.75, -0.22], [0.8, -0.16], [0.9, -0.055]], [0.75, 0], [4, 8, 9], 0], [[[0.48, -0.14], [0.54, -0.24], [0.59, -0.22], [0.57, -0.13]], [0.5, -0.06], [4, 8, 9], 0], [[[0.83, 0.08], [0.87, 0.13], [0.9, 0.06]], [0.83, 0], [4, 9, 10], 0]],
    marcas: [[1.08, 0, 0.13, 0.03, 0]], boca: 'vaidoso', brilhos: 1 },
  bagre: { grosso: 0.95, L: 90, topo: [[0, 0.02], [0.06, 0.08], [0.18, 0.13], [0.35, 0.165], [0.6, 0.12], [0.85, 0.075], [1, 0.06]], base: [[0, -0.07], [0.08, -0.125], [0.25, -0.16], [0.45, -0.15], [0.7, -0.09], [0.88, -0.06], [1, -0.05]], olho: [0.17, 0.05, 4.4], guelra: 0.3, escama: 0,
    costas: [0, 1, 5, 13], lado: [1, 5, 13, 6], barriga: [6, 7, 7, 7], cabeca: [0, 1, 5, 13], corte: -0.12, pintas: [0, 0.05, 0.4],
    nads: [[FORQUILHA(0.17, 0.05), [0.92, 0], [2, 8, 9], 0], [[[0.4, 0.15], [0.43, 0.3], [0.5, 0.27], [0.56, 0.12]], [0.46, 0], [1, 5, 9], 0], [[[0.72, -0.08], [0.78, -0.2], [0.86, -0.17], [0.88, -0.05]], [0.76, 0], [2, 8, 9], 0], [[[0.5, -0.14], [0.55, -0.24], [0.61, -0.21], [0.6, -0.11]], [0.52, -0.05], [2, 8, 9], 0], [[[0.76, 0.09], [0.82, 0.15], [0.9, 0.13], [0.92, 0.06]], [0.8, 0], [2, 8, 9], 0]], boca: 'vovo', oculos: 1 },
  piaba: { L: 90, topo: [[0, 0.01], [0.1, 0.06], [0.25, 0.095], [0.45, 0.105], [0.7, 0.085], [0.9, 0.045], [1, 0.04]], base: [[0, -0.015], [0.1, -0.065], [0.28, -0.115], [0.5, -0.12], [0.72, -0.08], [0.9, -0.042], [1, -0.04]], olho: [0.105, 0.012, 5], guelra: 0.21, escama: 4,
    costas: [1, 1, 3, 12], lado: [13, 12, 12, 7], barriga: [6, 7, 7, 7], cabeca: [1, 13, 6, 7],
    nads: [[FORQUILHA(0.15, 0.06), [0.94, 0], [1, 12, 7], 0], [[[0.44, 0.1], [0.55, 0.22], [0.6, 0.19], [0.6, 0.09]], [0.48, 0], [1, 12, 7], 0], [[[0.66, -0.09], [0.76, -0.19], [0.8, -0.14], [0.85, -0.05]], [0.68, 0], [1, 12, 7], 0], [[[0.45, -0.11], [0.54, -0.2], [0.58, -0.17], [0.55, -0.11]], [0.46, -0.05], [1, 12, 7], 0]],
    faixa: [0.2, 1.02, 0.1, 0.03, 0], fio: 11, boca: 'aflita', vento: 1 },
  cascudo: { grosso: 1.15, L: 88, topo: [[0, -0.02], [0.08, 0.05], [0.2, 0.115], [0.34, 0.14], [0.6, 0.085], [0.85, 0.045], [1, 0.04]], base: [[0, -0.075], [0.08, -0.105], [0.3, -0.115], [0.55, -0.1], [0.8, -0.06], [1, -0.04]], olho: [0.17, 0.06, 4.6], guelra: 0.28, escama: 0,
    costas: [0, 2, 4, 9], lado: [2, 4, 9, 15], barriga: [4, 15, 15, 7], cabeca: [2, 4, 4, 9], placas: 1, pintas: [0.02, 1, 0.5],
    nads: [[[[0.97, 0.04], [1.14, 0.17], [1.26, 0.2], [1.21, 0.08], [1.18, -0.02], [1.24, -0.12], [1.3, -0.2], [1.16, -0.15], [0.97, -0.04]], [0.93, 0], [2, 4, 9], 5], [[[0.32, 0.13], [0.33, 0.36], [0.43, 0.38], [0.55, 0.33], [0.62, 0.22], [0.62, 0.08]], [0.4, 0.02], [2, 4, 9], 5], [[[0.42, -0.1], [0.5, -0.2], [0.58, -0.18], [0.56, -0.09]], [0.44, -0.05], [2, 4, 9], 5], [[[0.8, 0.05], [0.86, 0.12], [0.9, 0.045]], [0.82, 0], [2, 4, 9], 0]], boca: 'ventosa', bravo: 1 },
  truta: { L: 90, topo: [[0, 0.01], [0.08, 0.055], [0.22, 0.1], [0.42, 0.125], [0.68, 0.1], [0.88, 0.055], [1, 0.052]], base: [[0, -0.035], [0.1, -0.08], [0.28, -0.12], [0.5, -0.125], [0.72, -0.09], [0.9, -0.052], [1, -0.05]], olho: [0.115, 0.022, 4.8], guelra: 0.225, escama: 0,
    costas: [1, 3, 3, 13], lado: [13, 6, 6, 7], barriga: [6, 7, 7, 7], cabeca: [3, 13, 6, 7], faixa: [0.12, 1, -0.05, 0.034, 14], pintas: [-0.35, 1, 0.62], bochecha: 14,
    nads: [[[[0.97, 0.05], [1.1, 0.13], [1.2, 0.16], [1.17, 0], [1.2, -0.16], [1.1, -0.13], [0.97, -0.05]], [0.93, 0], [1, 13, 6], 4], [[[0.42, 0.12], [0.46, 0.225], [0.53, 0.21], [0.6, 0.1]], [0.48, 0], [1, 13, 6], 4], [[[0.72, -0.09], [0.76, -0.19], [0.82, -0.16], [0.86, -0.055]], [0.74, 0], [2, 14, 7], 0], [[[0.5, -0.12], [0.56, -0.2], [0.6, -0.18], [0.59, -0.11]], [0.52, -0.05], [2, 14, 7], 0], [[[0.8, 0.07], [0.86, 0.115], [0.88, 0.055]], [0.81, 0], [1, 13, 6], 0]], boca: 'sorriso', topete: 1 },
  mudo: { ...LAMBARI, costas: [0, 1, 2, 13], lado: [1, 2, 13, 14], barriga: [2, 13, 14, 15], cabeca: [1, 2, 13, 14],
    nads: [[FORQUILHA(0.17), [0.94, 0], [1, 2, 13], 0], [[[0.4, 0.15], [0.46, 0.3], [0.53, 0.29], [0.6, 0.14]], [0.52, 0.05], [1, 2, 13], 0], [[[0.62, -0.12], [0.63, -0.24], [0.72, -0.2], [0.86, -0.12], [0.88, -0.05]], [0.7, 0.05], [1, 2, 13], 0], [[[0.42, -0.16], [0.47, -0.27], [0.53, -0.24], [0.52, -0.16]], [0.44, -0.1], [1, 2, 13], 0]],
    marcas: [[0.95, 0, 0.09, 0.028, 0]], vagalumes: 1, boca: 'costurada' },
  piranha: { grosso: 0.42, L: 78, topo: [[0, 0.0], [0.07, 0.12], [0.2, 0.22], [0.4, 0.27], [0.65, 0.2], [0.88, 0.07], [1, 0.055]], base: [[0, -0.075], [0.08, -0.16], [0.25, -0.25], [0.45, -0.265], [0.7, -0.17], [0.9, -0.06], [1, -0.05]], olho: [0.15, 0.045, 6], guelra: 0.3, escama: 4,
    costas: [0, 1, 5, 13], lado: [1, 5, 13, 6], barriga: [2, 8, 8, 9], cabeca: [1, 5, 13, 6], corte: -0.1, pintas: [-0.05, 1, 0.3], brilhos: 1,
    nads: [[[[0.97, 0.05], [1.12, 0.17], [1.22, 0.21], [1.19, 0.06], [1.17, 0], [1.19, -0.06], [1.22, -0.21], [1.12, -0.17], [0.97, -0.05]], [0.92, 0], [0, 1, 5], 0], [[[0.46, 0.255], [0.5, 0.38], [0.6, 0.36], [0.72, 0.17]], [0.56, 0.08], [0, 1, 5], 0], [[[0.62, -0.21], [0.66, -0.36], [0.76, -0.25], [0.9, -0.06]], [0.7, 0], [2, 8, 9], 0], [[[0.42, -0.26], [0.46, -0.35], [0.51, -0.33], [0.51, -0.25]], [0.43, -0.18], [2, 8, 9], 0]], boca: 'queixo', bravo: 1 },
  mucum: { L: 100, enrolado: 1, olho: [0.035, 0.3, 4.4], costas: [0, 1, 3, 11], lado: [1, 3, 3, 11], barriga: [4, 9, 10, 15], cabeca: [1, 3, 3, 11], pintas: [-0.3, 1, 0.45], nads: [], boca: 'sorriso' },
  pirarucu: { grosso: 0.85, L: 98, topo: [[0, 0.02], [0.08, 0.05], [0.2, 0.09], [0.4, 0.125], [0.65, 0.12], [0.88, 0.07], [1, 0.045]], base: [[0, -0.03], [0.08, -0.07], [0.25, -0.115], [0.5, -0.13], [0.7, -0.11], [0.9, -0.06], [1, -0.045]], olho: [0.1, 0.022, 4.6], guelra: 0.2, escama: 6,
    costas: [1, 1, 13, 12], lado: [1, 12, 12, 7], barriga: [13, 12, 7, 7], cabeca: [1, 5, 13, 6], pijama: 1,
    nads: [[LEQUE(0.085, 1.12), [0.93, 0], [2, 8, 9], 4], [[[0.62, 0.12], [0.7, 0.19], [0.85, 0.165], [0.97, 0.1], [0.95, 0.05]], [0.7, -0.1], [2, 8, 9], 5], [[[0.64, -0.115], [0.72, -0.195], [0.86, -0.17], [0.97, -0.1], [0.95, -0.05]], [0.7, 0.1], [2, 8, 9], 5], [[[0.54, -0.125], [0.58, -0.19], [0.63, -0.18], [0.63, -0.12]], [0.55, -0.06], [2, 8, 9], 0]], boca: 'sono', touca: 1 },
};
/** caminho do muçum: um nó frouxo, a cabeça à direita e a metade da frente passando por cima */
const NO = [[108, 27], [92, 25], [74, 27], [56, 34], [38, 47], [23, 54], [12, 45], [16, 30], [31, 25], [49, 33], [66, 48], [84, 58], [102, 56], [114, 46]];
const cx = curva(NO.map((p, i) => [i / 13, p[0]])), cy = curva(NO.map((p, i) => [i / 13, p[1]]));
export const lacoMucum = (s) => [cx(s), cy(s)], raioMucum = (s) => 7 * Math.min(1, 0.68 + s * 5) * (1 - Math.pow(Math.max(0, s - 0.4) / 0.6, 2) * 0.86);
const prontos = {};
/** pinta o peixe: { px: Uint8Array(W·H) com cor+1 (0 = vazio), x: pixel de s, y: pixel de h, topo, base, X0, L } */
export function pintarPeixe(id) {
  if (prontos[id]) return prontos[id];
  const A = ARTE[id], L = A.L, cauda = Math.max(1, ...A.nads.flatMap((n) => n[0].map((p) => p[0]))), X0 = Math.round(W / 2 + cauda * L / 2), alto = Math.max(0.15, ...A.nads.flatMap((n) => n[0].map((p) => p[1]))) + (A.touca || A.topete ? 0.05 : 0), baixo = Math.min(-0.12, ...A.nads.flatMap((n) => n[0].map((p) => p[1]))), Y0 = Math.round(H / 2 + (alto + baixo) / 2 * L);
  const px = new Uint8Array(W * H), corpo = new Uint8Array(W * H), topo = A.topo && curva(A.topo), base = A.base && curva(A.base);
  const X = (s) => X0 - s * L, Y = (h) => Y0 - h * L, poe = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) px[y * W + x] = c + 1; };
  const tom = (r, l, x, y, duro = 0.9) => r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length + (bay(x, y) - 0.5) * duro)))];
  const disco = (cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (Math.hypot(x - cx, y - cy) <= r) poe(x, y, c); };
  const risco = (P, c, g = 0) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [d, e] = P[i + 1], n = Math.ceil(Math.max(Math.abs(d - a), Math.abs(e - b))) || 1; for (let k = 0; k <= n; k++) { poe(a + (d - a) * k / n, b + (e - b) * k / n, c); if (g) poe(a + (d - a) * k / n, b + (e - b) * k / n + 1, c); } } };
  // ── nadadeiras: membrana com raios saindo da base, borda recortada e, em algumas, faixas ──
  const nadadeira = ([pts, [os, oh], R, faixas]) => {
    const P = pts.map(([s, h]) => [X(s), Y(h)]), ox = X(os), oy = Y(oh), n = Math.max(6, Math.round(pts.length * 2.6)); let a0 = 9, a1 = -9, dm = 0; const ref = Math.atan2(P[Math.floor(P.length / 2)][1] - oy, P[Math.floor(P.length / 2)][0] - ox), ang = (x, y) => { let a = Math.atan2(y - oy, x - ox) - ref; return Math.atan2(Math.sin(a), Math.cos(a)); };
    for (const [x, y] of P) { const a = ang(x, y); a0 = Math.min(a0, a); a1 = Math.max(a1, a); dm = Math.max(dm, Math.hypot(x - ox, y - oy)); }
    const dentro = (x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) d = !d; return d; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = (ang(x, y) - a0) / (a1 - a0) * n, f = k - Math.floor(k), rec = 1.5 * Math.abs(f - 0.5) * 2, d = Math.hypot(x - ox, y - oy), ux = (x - ox) / (d || 1), uy = (y - oy) / (d || 1); if (!dentro(x + 0.01 + ux * rec, y + 0.01 + uy * rec)) continue;
      const q = d / dm, raio = f < 0.34; let c = raio ? tom(R, 0.12 + 0.3 * q, x, y) : tom(R, 0.38 + 0.62 * q, x, y); if (!dentro(x + ux * (rec + 1.6), y + uy * (rec + 1.6)) && d > dm * 0.55) c = R[2];
      if (faixas && Math.floor(d / faixas * 1.7) % 2 && !(raio && ale(x, y) < 0.3)) c = R[0]; poe(x, y, c);
    }
  };
  for (const n of A.nads) nadadeira(n);
  // ── corpo ──
  const laco = []; if (A.enrolado) for (let i = 0; i <= 400; i++) laco.push([...lacoMucum(i / 400), raioMucum(i / 400)]);
  const local = (x, y) => {   // → [s, v]: v = -1 na barriga, 1 nas costas; null fora
    if (!A.enrolado) { const s = (X0 - x) / L; if (s < -0.004 || s > 1) return null; const t = Y(topo(Math.max(0, s))), b = Y(base(Math.max(0, s))), m = (t + b) / 2, r = (b - t) / 2; const v = (m - y) / r; return Math.abs(v) > 1 ? null : [Math.max(0, s), v, r]; }
    for (let faixa = 0; faixa < 2; faixa++) { let m = 9, k = -1; for (let i = faixa ? 181 : 0; i < (faixa ? 401 : 181); i++) { const [a, b, r] = laco[i], d = Math.hypot(x - a, y - b) / r; if (d < m) { m = d; k = i; } } if (m <= 1) { const [a, b, r] = laco[k], n = laco[Math.min(400, k + 2)], p = laco[Math.max(0, k - 2)], dx = n[0] - p[0], dy = n[1] - p[1], l = Math.hypot(dx, dy) || 1; return [k / 400, ((x - a) * dy - (y - b) * dx) / l / r * -1, r, y < b ? 1 : -1]; } } return null; };
  const guelra = A.guelra ?? 0.09;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = local(x, y); if (!q) continue; const [s, v, r] = q, cab = guelra + 0.035 * Math.cos(v * 1.5) - 0.02, naCab = s < cab, corte = A.corte ?? -0.42, borda = v - corte + (bay(x, y) - 0.5) * 0.24;
    const vl = A.enrolado ? (y - lacoMucum(s)[1]) / r * -1 : v;   // luz sempre de cima
    let l = 0.66 + 0.3 * Math.cos((vl - 0.42) * 2.1) - 0.16 - Math.max(0, -vl - 0.55) * 0.7 - Math.max(0, vl - 0.86) * 1.2; l -= Math.max(0, s - 0.75) * 0.25;
    let R = naCab && borda > 0 ? A.cabeca : borda < 0 ? A.barriga : v > 0.5 + (bay(x, y) - 0.5) * 0.3 ? A.costas : A.lado, c;
    if (A.nublado && !naCab && v > -0.35 && ale(Math.floor((X0 - x) / 13 + v * 0.8), 3) < 0.45 && bay(x, y) < 0.75) l -= 0.2;
    if (!naCab && A.escama && s < 0.985) {   // escamas em telha: a borda solta aponta para o rabo
      const e = A.escama, lin = Math.asin(Math.max(-1, Math.min(1, v))) * r / (e * 0.74) + 40, i = Math.floor(lin), w = lin - i - 0.5, col = (X0 - x) / e + (i & 1) * 0.5, u = col - Math.floor(col), d = Math.hypot(u, w * 1.25);
      if (d > 0.86) l -= 0.3; else if (d > 0.6) l += 0.02; else if (u < 0.35) l -= 0.07; else l += 0.13; if (A.fios && u < 0.42 && Math.abs(w) < 0.2 && v > -0.5) { poe(x, y, v > 0.5 ? 2 : 4); corpo[y * W + x] = 1; continue; }
    }
    if (A.pijama && !naCab) { const k = (X0 - x) / 7.5 + 0.25 * v * v; if (Math.floor(k) % 2) R = v > 0.55 ? [13, 6, 7, 7] : [6, 7, 7, 7]; }
    if (A.placas && !naCab) { const k = (X0 - x) / 7 - 0.35 * Math.abs(v), fl = Math.abs(v * 2.5 - Math.round(v * 2.5)); if (k - Math.floor(k) < 0.17 || fl < 0.07 * 11 / r) l -= 0.34; else if (k - Math.floor(k) < 0.4) l += 0.14; }
    if (A.faixa) { const [a, b, m, g, cor] = A.faixa, d = Math.abs(v * r / L - m) / g; if (s > a && s < b && d < 1 - 0.35 * bay(x, y)) { if (cor === 0) R = [0, 1, 1, 12]; else if (bay(x, y) < 0.8) R = cor === 14 ? [2, 14, 14, 7] : R; } if (A.fio && s > a && s < b && Math.abs(v * r / L - m - g * 0.9) * L < 0.6) { poe(x, y, A.fio); corpo[y * W + x] = 1; continue; } }
    if (naCab) { if (s > cab - 1.6 / L) l -= 0.42; else if (s > cab - 3.2 / L) l += 0.16; else if (s > cab - 9 / L && s < cab - 7.6 / L && v < 0.45 && v > -0.6) l -= 0.2; } else if (s < cab + 2.6 / L) l -= 0.18;
    if (!naCab && !A.enrolado && !A.pijama && !A.placas && Math.abs(v * r - 0.04 * r - 2 * Math.cos(s * 4)) < 0.55 && ((X0 - x) % 4) < 2 && s < 0.97) l -= 0.2;   // linha lateral
    c = tom(R, l, x, y, A.escama && !naCab ? 0.45 : 0.9);
    if (A.pintas) { const [vm, vM, q2] = A.pintas, gx = Math.floor(x / 4), gy = Math.floor((y + (gx & 1) * 2) / 4), h = ale(gx + 3, gy + id.length * 7), cx = gx * 4 + 1 + Math.floor(ale(gy, gx) * 2), cy = gy * 4 - (gx & 1) * 2 + 1; if (v > vm && v < vM && h < q2 && Math.abs(x - cx) + Math.abs(y - cy) < (h < q2 * 0.4 ? 1.5 : 1)) c = R[0]; }
    poe(x, y, c); corpo[y * W + x] = 1;
  }
  for (const [s, h, a, b, c] of A.marcas ?? []) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = Math.hypot((x - X(s)) / (a * L), (y - Y(h)) / (b * L)); if (d < 0.8 || (d < 1 && (x + y) & 1)) if (px[y * W + x]) poe(x, y, c); }
  // ── contorno: escuro embaixo e atrás, some onde a luz bate ──
  { const cop = px.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!corpo[y * W + x]) continue; const v = (i, j) => corpo[(y + j) * W + x + i]; if (!v(0, 1) || (!v(0, -1) && !cop[(y - 1) * W + x]) || !v(-1, 0) || !v(1, 0)) px[y * W + x] = (!v(0, -1) ? A.costas[1] : A.lado[0]) + 1; } }
  // nadadeira do peito por cima do corpo
  if (!A.enrolado) { const s = guelra + 0.035, h = base(s) * 0.45, g = A.placas ? 1.35 : 1, R = (A.nads[A.nads.length > 3 ? 3 : 0])[2]; const p = [[s, h + 0.03], [s + 0.1 * g, h + 0.015], [s + 0.17 * g, h - 0.03 * g], [s + 0.13 * g, h - 0.075 * g], [s + 0.05, h - 0.055], [s, h - 0.025]]; for (let k = 0; k < 7; k++) poe(X(s) + 1, Y(h + 0.03) + k * 0.8, A.lado[0]); risco([[X(s + 0.03), Y(h - 0.075)], [X(s + 0.13 * g), Y(h - 0.095 * g)]], A.lado[0]); nadadeira([p, [s - 0.05, h + 0.02], R, A.placas || A.nublado ? 5 : 0]); }
  // ── cabeça ──
  let ex, ey; if (A.enrolado) { ex = X(0); [ex, ey] = lacoMucum(0.045); ey -= 3; } else { ex = X(A.olho[0]); ey = Y(A.olho[1]); } ex = Math.round(ex); ey = Math.round(ey); const r = A.olho[2], esc = A.lado[0], F = X(0), yb = A.enrolado ? ey + 4 : Y((topo(0) + base(0)) / 2);
  if (A.bochecha || ['sorriso', 'banguela', 'fofoca', 'labios', 'vaidoso'].includes(A.boca)) for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (Math.hypot(x / 3.2, y / 2.2) < 1 && (x + y) & 1) { const i = (ey + 7 + y) * W + ex - 5 + x; if (corpo[i] && !A.enrolado) px[i] = 15; }
  disco(ex, ey, r, esc === 0 ? 0 : 1); disco(ex, ey, r - 0.9, 7); for (let x = -5; x <= 5; x++) for (let y = 1; y < 6; y++) if (Math.hypot(x, y) <= r - 0.9 && y > 2.2 && (x + y) & 1) poe(ex + x, ey + y, 6);
  const olha = A.boca === 'fofoca' ? -1 : A.boca === 'aflita' ? 1.4 : 0.9, rp = (r - 0.9) * 0.62;
  if (A.boca !== 'sono') { disco(ex + olha, ey + 0.2, rp + 0.35, A.boca === 'vaidoso' ? 4 : A.boca === 'queixo' ? 8 : A.boca === 'costurada' ? 12 : 9); disco(ex + olha, ey + 0.2, rp - 0.45, 0); poe(ex + olha + 1, ey - 1, 7); if (r > 4.7) poe(ex + olha, ey - 1, 7); }
  const palpebra = (alt, cor, inc = 0) => { for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) if (Math.hypot(x, y) <= r - 0.4) { const lim = alt + inc * x; if (y < lim) poe(ex + x, ey + y, cor); else if (y < lim + 1) poe(ex + x, ey + y, 0); } };
  if (A.bravo) { palpebra(-1.3, A.cabeca[2], 0.45); risco([[ex - 5, ey - 6], [ex + 5, ey - 2.2]], 0, 1); }
  if (A.boca === 'vovo') { palpebra(-0.8, A.cabeca[2], -0.12); }
  if (A.boca === 'fofoca') { palpebra(-1.4, A.cabeca[1], -0.2); }
  if (A.boca === 'vaidoso') { palpebra(-1.2, A.cabeca[1], 0); for (const k of [-1, 0, 1]) risco([[ex + 3 + k * 1.6, ey - 4 + Math.abs(k) * 0.6], [ex + 5 + k * 1.8, ey - 7 + Math.abs(k)]], 0); }
  if (A.boca === 'sono') { palpebra(1.4, A.cabeca[2], 0); risco([[ex - 3, ey + 2], [ex, ey + 3], [ex + 3, ey + 2]], 0); }
  const by = Math.round(yb + 1);
  ({
    banguela() { risco([[F - 1, by + 1], [F - 4, by + 3], [F - 9, by + 3], [F - 13, by]], 0); risco([[F - 4, by + 4], [F - 8, by + 4]], 14); risco([[F - 5, by + 5], [F - 7, by + 5]], 2); },
    sorriso() { risco(A.enrolado ? [[ex + 9, ey + 4], [ex + 4, ey + 7], [ex - 4, ey + 6], [ex - 6, ey + 4]] : [[F - 1, by + 1], [F - 6, by + 3], [F - 11, by + 2], [F - 13, by]], 0); },
    labios() { disco(F - 1, by - 1, 1.7, 14); disco(F - 2, by + 2, 1.7, 14); risco([[F, by + 0.5], [F - 5, by + 1]], 2); poe(F, by - 2, 7); },
    fofoca() { for (let x = 1; x < 17; x++) { const a = by - 1 + x * 0.06, h = 1 + 4.4 * Math.sin(Math.min(1, x / 15) * 2.6); for (let y = 0; y < h; y++) poe(F - x, a + y, y > h - 1.6 && x > 5 && x < 14 ? 8 : 2); if (x % 3 === 1 && x < 15) { poe(F - x, a, 7); poe(F - x, a + 1, 7); } if (x % 3 === 2 && x < 14) poe(F - x, a + h - 1, 7); } },
    vaidoso() { for (let x = 0; x < 16; x++) { poe(F - x, by + x * 0.28 - 0.5, 0); poe(F - x, by + 1 + x * 0.28 + (x > 2 && x < 12 ? 0 : -0.5), x > 1 && x < 13 ? 7 : 0); poe(F - x, by + 2 + x * 0.3, 4); } },
    vovo() { risco([[F - 1, by], [F - 5, by + 2], [F - 14, by + 3], [F - 18, by + 1]], 0); for (let k = 0; k < 11; k++) { const h = 3 + 6 * Math.sin((k + 1) / 12 * Math.PI) + (k % 2) * 2; for (let y = 0; y < h; y++) poe(F - 5 - k, by + 4 + y + k * 0.1, (y + k) % 3 ? 7 : 6); } },
    aflita() { disco(F - 3, by + 1, 1.9, 0); poe(F - 3, by + 1, 8); risco([[ex - 4, ey - 7], [ex + 2, ey - 8]], 1); for (const [x, y] of [[8, -9], [11, -6]]) { poe(ex - x, ey + y, 7); poe(ex - x, ey + y + 1, 12); } },
    ventosa() { for (let x = 0; x < 9; x++) for (let y = 0; y < 4; y++) if (Math.hypot(x - 4, (y - 1.5) * 1.8) < 4.4) poe(F - 2 - x, Y(-0.09) + y, y === 0 ? 2 : (x + y) & 1 ? 14 : 15); risco([[F - 2, Y(-0.075)], [F - 10, Y(-0.095)]], 0); for (const k of [0, 3]) risco([[F - 9 - k, Y(-0.1)], [F - 7 - k, Y(-0.15)], [F - 9 - k, Y(-0.18)]], 4); },
    costurada() { risco([[F - 2, by + 2], [F - 13, by + 2]], 0); for (let k = 0; k < 4; k++) risco([[F - 3 - k * 3, by], [F - 3 - k * 3, by + 4]], 7); },
    queixo() { for (let x = 0; x < 14; x++) { const h = 3.4 * Math.sin(Math.min(1, (x + 1) / 13) * Math.PI); for (let y = 0; y < h; y++) poe(F - x, by - 1 - x * 0.1 + y, y < 1 ? 14 : 2); poe(F - x, by - 2 - x * 0.1, 0); poe(F - x, by - 1 + h - x * 0.1, 0); } poe(F - 8, by, 7); poe(F - 8, by + 1, 7); },
    sono() { risco([[F - 1, by + 1], [F - 5, by + 2], [F - 11, by + 1]], 0); disco(F - 4, by + 3, 1.1, 14); },
  })[A.boca]?.();
  if (A.touca) { const x0 = X(0.2), t = (x) => Y(topo((X0 - x) / L)); for (let x = Math.round(X(0.27)); x <= X(0.1); x++) { const k = (x - X(0.27)) / (X(0.1) - X(0.27)), h = 13 * Math.pow(Math.sin(Math.min(1, k * 0.72 + 0.28) * Math.PI), 0.8), b = t(x) + 1; for (let y = 0; y < h; y++) poe(x, b - y, y < 3 ? ((x + y) & 1 && y === 0 ? 6 : 7) : Math.floor((x * 0.5 + y) / 4) % 2 ? (k < 0.35 ? 2 : 8) : (k < 0.35 ? 6 : 7)); } for (let i = 0; i < 17; i++) { const g = 5 - i * 0.22, cx = X(0.2) - i * 0.9, cy = t(x0) - 11 + i * i * 0.028; for (let y = -g; y <= g; y++) poe(cx, cy + y, Math.floor(i / 4) % 2 ? 7 : y > g * 0.3 ? 2 : 8); } const bx = X(0.2) - 17, bY = t(x0) - 2; disco(bx, bY, 3.2, 6); disco(bx + 0.5, bY - 0.7, 2.4, 7); }
  if (A.topete) for (let k = 0; k < 9; k++) { const s = 0.24 - k * 0.013, a = [X(s), Y(topo(s)) + 1]; risco([a, [a[0] - 1 + k * 0.2, a[1] - 4 - k * 0.5], [a[0] + 2 + k * 0.4, a[1] - 7 - k * 0.55], [a[0] + 7 + k * 0.1, a[1] - 7 - k * 0.35], [a[0] + 9 - k * 0.1, a[1] - 5 - k * 0.3]], k < 2 ? 4 : k % 3 === 0 ? 7 : k % 2 ? 9 : 10, 1); }
  if (A.oculos) { for (let a = 0; a < 40; a++) poe(ex + 0.5 + 6.4 * Math.cos(a * 0.157), ey + 6 * Math.sin(a * 0.157), 10); risco([[ex - 6, ey - 1], [ex - 14, ey - 3], [ex - 17, ey]], 9); risco([[ex + 7, ey], [ex + 10, ey - 1]], 9); poe(ex + 4, ey - 4, 7); risco([[ex - 4, ey - 8], [ex, ey - 9], [ex + 5, ey - 8]], 7, 1); }
  for (const [s, h, q, z] of A.bigode ?? []) { const P = []; for (let k = 0; k <= 8; k++) { const u = k / 8; P.push([X(s + (q - s) * u * u) + 3 * Math.sin(u * 3), Y(h + (z - h) * u)]); } risco(P, 2); }
  if (id === 'bagre') for (const [dx, dy, o] of [[-22, 24, 0], [7, 17, 2]]) { const P = []; for (let k = 0; k <= 10; k++) { const u = k / 10; P.push([F - 4 - o + (dx * u) * 0.8 + 6 * Math.sin(u * 3.1), by + 1 + dy * u * u]); } risco(P, 13); }
  if (A.vagalumes) for (const s of [0.36, 0.48, 0.6, 0.72, 0.83]) { const x = X(s), y = Y(-0.02 - 0.02 * Math.sin(s * 9)); disco(x, y, 1.3, 12); poe(x, y, 7); }
  if (A.brilhos) for (const [s, h] of [[0.33, 0.09], [0.55, 0.06], [0.45, -0.03], [0.72, 0.03]]) { const x = X(s), y = Y(h); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) poe(x + a, y + b, 7); }
  return (prontos[id] = { px, X0, Y0, L, topo, base, olho: [ex, ey] });
}

// ── no navegador: figura pronta e o aquário da vitrine ──
const CORES = ['#000000', '#1D2B53', '#7E2553', '#008751', '#AB5236', '#5F574F', '#C2C3C7', '#FFF1E8', '#FF004D', '#FFA300', '#FFEC27', '#00E436', '#29ADFF', '#83769C', '#FF77A8', '#FFCCAA'];
const RGB = CORES.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
/** RGBA da figura (para a textura do peixe em 3D e para a tela) */
export function rgbaPeixe(id, sombra = null) { const { px } = pintarPeixe(id), o = new Uint8ClampedArray(W * H * 4); for (let i = 0; i < px.length; i++) if (px[i]) { const c = RGB[sombra ?? px[i] - 1]; o[i * 4] = c[0]; o[i * 4 + 1] = c[1]; o[i * 4 + 2] = c[2]; o[i * 4 + 3] = 255; } return o; }
const figuras = {}, novaTela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function figuraPeixe(id, sombra = null) { const k = id + (sombra ?? ''); if (!figuras[k]) { const [c, q] = novaTela(W, H); q.putImageData(new ImageData(rgbaPeixe(id, sombra), W, H), 0, 0); figuras[k] = c; } return figuras[k]; }
const AGUA = {   // cores de cima para baixo, raio de luz, chão [luz, meio, sombra], pedras, plantas
  lagoa: { fundo: [12, 12, 13, 1, 1], raio: 12, chao: [15, 4, 2], pedra: [6, 13, 5], planta: [11, 3], folhas: 1 },
  riacho: { fundo: [7, 12, 12, 13, 13], raio: 7, chao: [6, 13, 5], pedra: [7, 6, 13], planta: [11, 3], seixos: 1 },
  pantano: { fundo: [3, 3, 1, 1, 0], raio: 11, chao: [4, 2, 0], pedra: [5, 1, 0], planta: [13, 2], raizes: 1 } };
const fundos = {};
function fundo(agua, w, h) {
  const k = `${agua}${w}x${h}`; if (fundos[k]) return fundos[k]; const A = AGUA[agua], [c, q] = novaTela(w, h), p = (x, y, i) => { q.fillStyle = CORES[i]; q.fillRect(x, y, 1, 1); }, n = A.fundo.length - 1, chao = (x) => h - 13 - 2.5 * Math.sin(x * 0.055 + 1) - 1.5 * Math.sin(x * 0.17);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = Math.pow(y / h, 0.85) * n + 0.18 * Math.sin(x * 0.07 + y * 0.03), i = Math.min(n, Math.floor(f) + (f - Math.floor(f) > bay(x, y) ? 1 : 0)); p(x, y, A.fundo[Math.max(0, i)]); }
  for (let x = 0; x < w; x++) { const y = Math.round(1.5 + Math.sin(x * 0.21) + Math.sin(x * 0.09 + 2)); for (let j = 0; j < y; j++) p(x, j, 7); if (x % 3) p(x, y + 2, 7); }   // a pele da água vista por baixo
  // ao fundo: silhuetas de plantas (ou raízes, no Pântano) pontilhadas
  for (let k2 = 0; k2 < 9; k2++) { const x0 = ale(k2, 4) * w, a = h * (0.25 + 0.35 * ale(k2, 9)); if (A.raizes) { for (let y = 0; y < h - 10; y++) { const x = x0 + 7 * Math.sin(y * 0.045 + k2) + y * 0.12, g = 1 + 3 * (1 - y / h); if (k2 < 4) for (let i = -g; i < g; i++) if ((Math.round(x + i) + y) & 1) p(Math.round(x + i), y, 0); } } else for (let y = 0; y < a; y++) for (let i = -1; i < 2; i++) { const x = Math.round(x0 + 3 * Math.sin(y * 0.11 + k2) + i); if ((x + y) & 1) p(x, h - 10 - y, A.fundo[2] === 13 ? 13 : 3); } }
  for (let x = 0; x < w; x++) { const y0 = Math.round(chao(x)); for (let y = y0; y < h; y++) { const l = (y - y0) / 14 + ale(x, y) * 0.35; p(x, y, y === y0 ? A.chao[0] : A.chao[l < 0.42 ? (bay(x, y) > 0.55 ? 0 : 1) : l < 0.85 ? 1 : bay(x, y) > 0.4 ? 2 : 1]); } }
  const pedra = (cx, cy, r, e = 0.65) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y / e) <= r) { const l = -(x * 0.4 + y / e) / r + (bay(cx + x + 99, cy + y + 99) - 0.5) * 0.6; p(Math.round(cx + x), Math.round(cy + y), A.pedra[l > 0.35 ? 0 : l > -0.3 ? 1 : 2]); } };
  for (let i = 0; i < (A.seixos ? 26 : 8); i++) { const x = Math.round(ale(i, 1) * w), r = A.seixos ? 2 + Math.floor(ale(i, 2) * 4) : 2 + Math.floor(ale(i, 2) * 6); pedra(x, Math.round(chao(x)) + 1 + Math.floor(ale(i, 5) * (A.seixos ? 10 : 4)), r); }
  // um caramujo passeando no fundo
  { const x = Math.round(w * 0.24), y = Math.round(chao(x)) - 1; for (const [a, b, i] of [[0, 0, 15], [1, 0, 15], [2, 0, 15], [3, 0, 15], [4, 0, 15], [5, 0, 15], [5, -1, 15], [6, -2, 15], [6, -3, 0], [1, -1, 8], [2, -1, 8], [3, -1, 2], [1, -2, 9], [2, -2, 8], [3, -2, 8], [2, -3, 9], [1, -3, 8]]) p(x + a, y + b, i); }
  return (fundos[k] = c);
}
/** aquário vivo com o peixe nadando. sombra: peixe ainda não pescado, só o vulto */
export function desenharAquario(g, id, agua, x, y, w, h, t, sombra = false) {
  const A = AGUA[agua], p = (a, b, i, l = 1, c = 1) => { g.fillStyle = CORES[i]; g.fillRect(Math.round(a), Math.round(b), l, c); };
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(fundo(agua, w, h), x, y);
  for (let k = 0; k < 3; k++) { const x0 = x + w * (0.2 + 0.33 * k) + 5 * Math.sin(t * 0.35 + k * 2), lar = 5 + 3 * Math.sin(t * 0.5 + k); for (let j = 4; j < h * 0.72; j += 2) for (let i = (j >> 1) & 1; i < lar + j * 0.06; i += 2 + (j > h * 0.4 ? 2 : 0)) p(x0 - j * 0.38 + i, y + j, A.raio); }
  const planta = (px, n, a, f) => { for (let j = 0; j < a; j++) { const k = j / a, b = px + 5 * k * k * Math.sin(t * 1.1 + f + k * 2), l = k > 0.85 ? 1 : 2; p(b, y + h - 9 - j, A.planta[(j + n) % 7 < 2 ? 1 : 0], l); p(b + l, y + h - 9 - j, A.planta[1]); if (A.folhas && j % 6 === 3 && k < 0.85) { p(b - 3, y + h - 10 - j, A.planta[0], 3); p(b + 3, y + h - 12 - j, A.planta[1], 3); } } };
  for (const [u, a, f] of [[0.05, 0.42, 0], [0.09, 0.3, 1], [0.13, 0.36, 2], [0.88, 0.34, 3], [0.93, 0.5, 4], [0.97, 0.28, 5]]) planta(x + u * w, f, a * h, f);
  // o peixe: cada coluna da figura sobe e desce um pouco, mais perto do rabo
  const im = figuraPeixe(id, sombra ? 0 : null), D = pintarPeixe(id), fx = x + Math.round((w - W) / 2 + 2 * Math.sin(t * 0.6)), fy = y + Math.round((h - 12 - H) / 2 + 2 + 2.2 * Math.sin(t * 1.3)), bate = ARTE[id].boca === 'sono' ? 2.2 : 4.6;
  for (let i = 0; i < W; i++) { const k = Math.max(0, (D.X0 - i) / 115); g.drawImage(im, i, 0, 1, H, fx + i, fy + Math.round(2.7 * k * k * Math.sin(t * bate - k * 3.4)), 1, H); }
  const [ox, oy] = D.olho; if (!sombra && t % 3.7 < 0.13 && ARTE[id].boca !== 'sono') { const r = ARTE[id].olho[2] - 1; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) < r) p(fx + ox + i, fy + oy + j, Math.abs(j) < 0.7 ? 0 : ARTE[id].cabeca[2]); }   // pisca
  for (let k = 0; k < 4; k++) { const c = (t * 0.28 + k * 0.27) % 1, bx = Math.min(x + w - 5, fx + D.X0 + 1) + 3 * Math.sin(c * 14 + k), b = fy + oy + 4 - c * (fy + oy - y + 2); if (k === 3 || c > 0.03) { const r = 1 + (k % 3); p(bx, b, 7, r, 1); p(bx, b + r, 12, r, 1); if (r > 1) { p(bx - 1, b + 1, 7, 1, r - 1); p(bx + r, b + 1, 12, 1, r - 1); } } }
  if (sombra) { g.fillStyle = CORES[10]; const cx = x + (w >> 1), cy = y + (h >> 1) - 6; for (const [a, b, l, c] of [[-4, -7, 8, 2], [-6, -5, 3, 3], [3, -5, 3, 5], [0, 0, 4, 2], [-2, 1, 3, 4], [-2, 7, 3, 3]]) g.fillRect(cx + a, cy + b, l, c); }
  g.restore();
}
