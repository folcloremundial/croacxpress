// Moradores do Ninho das Nuvens: Dona Cegonha, Seu Urbano (urubu), Teca (beija-flor) e o Ventinho (uma brisa: não tem corpo, tem o que ele carrega).
// O Capitão Zum é o da Serra. Mesmas ferramentas e mesmos três níveis de detalhe de serra-moradores.js (0 perto, 1 meio, 2 longe).
import { mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { sobrancelha } from './pantano-moradores.js';
import { Q, q3, lad, S, B, C, K, T, gr, suave, vara, corpo, fio, chapa, carta, riso, olho, nivel } from './serra-moradores.js';

/** o visual de Guardiã dos Céus (lenço de aviadora, óculos de voo na testa e a bolsa de couro com a coroa), aprovado pelo Caio em 26/12/2026 */
export const CEGONHA_NOVA = true;
/** Dona Cegonha: carimba tudo e não enxerga nada. A cordinha dos óculos está no pescoço, sem os óculos (modo 1: com eles). Um selo colado na testa,
 *  que ela ainda não achou. ossos: cabeca (pescoço junto), asaD (a asa do carimbo), asaE, boca */
export const cegonha = nivel((oculos = 0, nova = CEGONHA_NOVA) => criarBicho({ corpo: [0, 0.02, 0], cabeca: [0, 1.3, 0.2], palpebra: [0, 1.76, 0.24], boca: [0, 1.69, 0.36], asaE: [-0.2, 1.12, 0.1], asaD: [0.2, 1.12, 0.1] }, (b) => {
  corpo(b, 'corpo', [[0, 0.78, -0.56, 0.05, 0.03], [0, 0.82, -0.4, 0.15, 0.11], [0, 0.92, -0.18, 0.24, 0.22], [0, 1.0, 0.04, 0.25, 0.25], [0, 1.1, 0.18, 0.18, 0.2], [0, 1.18, 0.24, 0.11, 0.12]], (t, a) => (Math.sin(a) < -0.5 ? 'nuvemSeca' : 'nuvemViva'), { n: 11, sub: 2 });
  corpo(b, (t) => ['cabeca', suave(0.3, 0.8, t)], [[0, 1.1, 0.14, 0.13, 0.14], [0, 1.22, 0.24, 0.1, 0.11], [0, 1.36, 0.23, 0.083, 0.088], [0, 1.5, 0.15, 0.077, 0.08], [0, 1.62, 0.13, 0.08, 0.084], [0, 1.72, 0.17, 0.09, 0.09]], 'nuvemViva', { cima: [0, 0.3, 1], n: 9, sub: 2 });
  corpo(b, 'cabeca', [[0, 1.74, -0.04, 0.05, 0.05], [0, 1.765, 0.05, 0.13, 0.125], [0, 1.765, 0.18, 0.155, 0.145], [0, 1.735, 0.31, 0.105, 0.1], [0, 1.715, 0.39, 0.062, 0.058]], 'nuvemViva', { n: 11, sub: 2 });
  corpo(b, 'cabeca', [[0, 1.725, 0.35, 0.066, 0.045], [0, 1.705, 0.54, 0.05, 0.036], [0, 1.67, 0.78, 0.032, 0.025], [0, 1.625, 1.02, 0.007, 0.007]], 'flVermelha', { n: 6, sub: q3(2, 2, 1) });
  corpo(b, 'boca', [[0, 1.665, 0.34, 0.062, 0.045], [0, 1.635, 0.54, 0.045, 0.036], [0, 1.6, 0.78, 0.026, 0.024], [0, 1.575, 0.97, 0.006, 0.006]], 'casco', { n: 6, sub: 1 });
  for (const s of [-1, 1]) {
    // míope: aperta os olhos, e a testa ajuda
    olho(b, s * 0.112, 1.8, 0.235, 0.072, 'nuvemViva', { giro: 0.52, iris: 'casco', pupila: 0.46, sup: oculos ? 0.7 : -0.02, inf: oculos ? -0.6 : -0.3, inclina: oculos ? -0.1 : 0.08, borda: 'escuro', baixo: 'nuvemSeca', cilios: 2 });
    if (!Q) sobrancelha(b, s, [s * 0.112, 1.8, 0.235], 0.072, [-0.7, 0.6], oculos ? [1.05, 1.2] : [0.72, 1.0], 0.016, 'nuvemSeca', { n: 3, lisa: true });
    if (Q < 2) b.p('cabeca', S(0.032, 6, 4), mat4(s * 0.142, 1.705, 0.245, s * 0.9, 1, 0.7, 0.4), 'petala');
    // óculos de leitura: na frente dos olhos e acima do bico, sem encostar em nenhum dos dois (o aro fica a uns 2 cm da pele); a haste passa por fora do olho
    if (oculos) { b.p('cabeca', T(0.088, 0.013 * gr(1.1, 1.3), q3(16, 12, 10)), mat4(s * 0.124, 1.83, 0.35, s * 0.4, 1, 1, 1, -0.25), 'bandeira'); if (Q < 2) fio(b, 'cabeca', [[s * 0.206, 1.835, 0.316], [s * 0.21, 1.832, 0.2], [s * 0.15, 1.81, 0.04]], 0.009, 'bandeira', 4); }
    // asa: branca em cima, preta do meio para trás, que é o que diz "cegonha" de longe
    corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.2, 1.14, 0.12, 0.035, 0.06], [s * 0.28, 1.03, 0.02, 0.05, 0.19], [s * 0.265, 0.92, -0.22, 0.045, 0.19], [s * 0.17, 0.8, -0.5, 0.03, 0.11], [s * 0.08, 0.72, -0.74, 0.006, 0.01]], (t, a) => (t > 0.5 || Math.sin(a) < -0.45 ? 'escuro' : 'nuvemViva'), { n: 8, sub: 2 });
    fio(b, 'corpo', [[s * 0.1, 0.84, 0], [s * 0.1, 0.44, -0.05], [s * 0.09, 0.03, 0.01]], 0.024 * gr(1.4, 2.1), 'flVermelha'); if (!Q) b.p('corpo', S(0.037, 6, 4), mat4(s * 0.1, 0.44, -0.05), 'flVermelha');
    for (const [a, l] of Q > 1 ? [[0, 0.2]] : [[-0.5, 0.17], [0, 0.2], [0.5, 0.17], [3.14, 0.1]]) vara(b, 'corpo', [s * 0.09, 0.02, 0.01], [s * 0.09 + Math.sin(a) * l, 0.012, 0.01 + Math.cos(a) * l], 0.018 * gr(), 0.01 * gr(), 'flVermelha', 4);
  }
  if (oculos) b.p('cabeca', B(0.09, 0.016, 0.016), mat4(0, 1.842, 0.383), 'bandeira');
  // a cordinha dos óculos: dá a volta no pescoço e cai em V no peito. Sem óculos, as pontas ficam no ar
  if (Q < 2) for (const s of [-1, 1]) { fio(b, 'corpo', oculos ? [[s * 0.11, 1.3, 0.17], [s * 0.13, 1.17, 0.34], [s * 0.04, 1.03, 0.36]] : [[s * 0.11, 1.3, 0.17], [s * 0.13, 1.18, 0.34], [s * 0.06, 1.02, 0.38], [s * 0.045, 0.9, 0.37]], 0.013, 'bandeira', 4); if (!oculos) b.p('corpo', B(0.04, 0.05, 0.02), mat4(s * 0.045, 0.875, 0.37), 'flAmarela'); }
  for (let k = 0; k < q3(5, 3, 0); k++) { const u = k / (q3(5, 3, 1) - 1) * 2 - 1; vara(b, 'corpo', [u * 0.07, 1.14, 0.28], [u * 0.1, 0.96 - (1 - u * u) * 0.06, 0.33], 0.018, 0.004, 'nuvemSeca', 3); }   // babado do peito
  // o carimbo, seguro na ponta da asa, e a almofadinha de tinta na sacola
  b.p('asaD', C(0.032, 0.032, 0.14, 7), mat4(0.37, 0.93, 0.14), 'madeira').p('asaD', S(0.05, 7, 5), mat4(0.37, 1.02, 0.14), 'madeira').p('asaD', B(0.15, 0.05, 0.11), mat4(0.37, 0.85, 0.14), 'uniforme'); vara(b, 'asaD', [0.29, 1.02, 0.08], [0.36, 0.95, 0.13], 0.045, 0.03, 'nuvemViva', 6);
  if (nova) guardia(b); else {b.p('cabeca', B(0.12, 0.1, 0.012), mat4(0.03, 1.915, 0.19, 0.15, 1, 1, 1, -0.95, 0.35), 'nuvemSeca').p('cabeca', B(0.09, 0.07, 0.016), mat4(0.03, 1.917, 0.192, 0.15, 1, 1, 1, -0.95, 0.35), 'flAmarela'); }   // o selo que grudou na testa
  if (!Q) for (const [x, l] of [[-0.05, 0.12], [0, 0.16], [0.05, 0.12]]) vara(b, 'cabeca', [x * 0.5, 1.86, 0.02], [x * 1.6, 1.88 + l * 0.4, -0.02 - l], 0.014, 0.003, 'nuvemViva', 3);
}));

/** o que a Guardiã dos Céus veste: carteira antiga, das alturas */
function guardia(b) {
  // correia: como `fio`, com emendas mais simples (ficam escondidas na dobra)
  const cinta = (o, pts, r, cor) => { for (let i = 0; i < pts.length - 1; i++) { vara(b, o, pts[i], pts[i + 1], r, r * 0.95, cor, 4); if (i && !Q) b.p(o, S(r * 1.2, 4, 3), mat4(...pts[i]), cor); } };
  // óculos de voo no alto da testa, longe dos de ler, com a correia dando a volta na cabeça e o selo colado na lente
  const O = mat4(0, 1.915, 0.125, 0, 1, 1, 1, -1.0), oc = (g, m, c) => b.p('cabeca', g, O.clone().multiply(m), c);
  for (const s of [-1, 1]) { oc(C(0.092, 0.1, 0.055, q3(9, 8, 7)), mat4(s * 0.092, 0, 0.02, s * 0.2, 1, 1, 1, 1.571), 'tronco'); oc(T(0.082, 0.018 * gr(1.2, 1.6), q3(9, 8, 7)), mat4(s * 0.095, 0, 0.052, s * 0.2), 'bandeira'); oc(C(0.074, 0.074, 0.02, q3(9, 8, 7)), mat4(s * 0.095, 0, 0.05, s * 0.2, 1, 1, 1, 1.571), 'gota'); if (Q < 2) oc(B(0.05, 0.016, 0.01), mat4(s * 0.095 - 0.02, 0.026, 0.064, s * 0.2, 1, 1, 1, 0, 0.7), 'lustro'); }
  oc(B(0.05, 0.03, 0.03), mat4(0, 0, 0.05), 'bandeira'); if (!Q) { oc(B(0.07, 0.055, 0.008), mat4(0.115, -0.02, 0.068, 0.2, 1, 1, 1, 0, 0.35), 'nuvemSeca'); oc(B(0.05, 0.036, 0.011), mat4(0.115, -0.02, 0.069, 0.2, 1, 1, 1, 0, 0.35), 'flAmarela'); }
  cinta('cabeca', [[-0.18, 1.9, 0.13], [-0.172, 1.84, 0.04], [-0.1, 1.79, -0.05], [0, 1.775, -0.075], [0.1, 1.79, -0.05], [0.172, 1.84, 0.04], [0.18, 1.9, 0.13]], 0.021 * gr(1.2, 1.6), 'tronco');
  // lenço de aviadora: duas voltas fofas no pescoço, o broche de asas e as pontas ao vento
  b.p('cabeca', T(0.118, 0.05, q3(9, 8, 7)), mat4(0, 1.235, 0.235, 0, 1.06, 1, 1, 1.15), 'gota').p('cabeca', T(0.104, 0.04, q3(9, 8, 7)), mat4(0, 1.3, 0.232, 0.3, 1.04, 1, 1, 1.35), 'gota');
  for (const [x, dy, l] of [[0.07, 0, 1], [-0.03, 0.1, 0.8]]) corpo(b, 'corpo', [[x, 1.25, 0.12, 0.045, 0.03], [x * 1.6, 1.26 + dy * 0.4, 0.0, 0.055, 0.02], [x * 2.1, 1.2 + dy, -0.17 * l, 0.065, 0.016], [x * 2.0, 1.23 + dy * 1.3, -0.36 * l, 0.072, 0.014], [x * 2.6, 1.15 + dy * 1.4, -0.54 * l, 0.07, 0.01]], (t) => (t > 0.72 && t < 0.87 ? 'flAmarela' : 'gota'), { n: 6, sub: 1 });
  b.p('corpo', S(0.036, 8, 5), mat4(0, 1.165, 0.345, 0, 1, 1, 0.7), 'flVermelha'); for (const s of [-1, 1]) for (const [k, l] of Q ? [[0, 0.13]] : [[0, 0.12], [1, 0.1], [2, 0.07]]) b.p('corpo', K(0.02 * gr(1.3, 2), l, 4), mat4(s * (0.03 + l / 2), 1.17 - k * 0.022, 0.342 - k * 0.006, 0, 1, 1, 0.6, 0, -s * (1.45 + k * 0.16)), 'bandeira');
  // bolsa de couro da coroa, atravessada: alça do ombro direito ao quadril esquerdo, por cima do peito e pelas costas
  const A = mat4(-0.23, 0.69, 0.27, -0.5, 1, 1, 1, 0.06), bo = (g, m, c) => b.p('corpo', g, A.clone().multiply(m), c);
  bo(B(0.33, 0.26, 0.13), mat4(), 'tronco'); bo(B(0.35, 0.17, 0.145), mat4(0, 0.055, 0.008), 'casco'); bo(B(0.35, 0.02, 0.15), mat4(0, -0.03, 0.008), 'tronco'); if (Q < 2) { for (const s of [-1, 1]) bo(B(0.03, 0.2, 0.012), mat4(s * 0.125, 0.0, 0.083), 'tronco'); bo(B(0.2, 0.05, 0.05), mat4(0.03, 0.142, -0.02, 0.1), 'nuvemViva'); }
  bo(B(0.15, 0.035, 0.016), mat4(0, 0.012, 0.085), 'bandeira'); for (const [x, h] of [[-0.055, 0.07], [0, 0.095], [0.055, 0.07]]) { bo(K(0.03, h, 4), mat4(x, 0.03 + h / 2, 0.085, 0, 1, 1, 0.5), 'bandeira'); if (!Q) bo(S(0.012, 4, 3), mat4(x, 0.036 + h, 0.087), x ? 'bandeira' : 'flVermelha'); } if (!Q) for (const x of [-0.05, 0, 0.05]) bo(B(0.02, 0.018, 0.008), mat4(x, 0.012, 0.096), x ? 'gota' : 'flVermelha');
  if (Q < 2) { cinta('corpo', [[0.16, 1.15, 0.2], [0.09, 1.06, 0.34], [-0.06, 0.92, 0.315], [-0.17, 0.82, 0.3]], 0.024, 'tronco'); cinta('corpo', [[0.16, 1.15, 0.2], [0.17, 1.17, 0.02], [0.05, 1.12, -0.2], [-0.18, 1.0, -0.2], [-0.31, 0.84, 0.05], [-0.32, 0.8, 0.2]], 0.024, 'tronco'); b.p('corpo', B(0.055, 0.055, 0.02), mat4(0.03, 1.01, 0.352, 0.1, 1, 1, 1, -0.4, 0.75), 'bandeira'); }
}

/** Seu Urbano: urubu de chapéu-coco e gravata-borboleta. Não gasta uma batida de asa à toa. ossos: asaE, asaD (as asas, dobradas), cabeca, boca */
export const urbano = nivel(() => criarBicho({ corpo: [0, 0.04, 0], cabeca: [0, 0.86, 0.14], palpebra: [0, 1.06, 0.3], boca: [0, 0.965, 0.38], asaE: [-0.24, 0.8, 0.06], asaD: [0.24, 0.8, 0.06] }, (b) => {
  corpo(b, 'corpo', [[0, 0.3, -0.42, 0.06, 0.03], [0, 0.34, -0.28, 0.16, 0.13], [0, 0.48, -0.1, 0.27, 0.25], [0, 0.64, 0.02, 0.285, 0.26], [0, 0.78, 0.08, 0.22, 0.2], [0, 0.86, 0.11, 0.14, 0.13]], (t, a, p) => (p.z > 0.1 && Math.abs(p.x) < 0.14 && t < 0.85 ? 'noitePedra' : 'escuro'), { n: 12, sub: 2, cima: [0, 0.3, 1] });
  // a gola de penas, larga e fofa, de onde sai o pescoço pelado
  b.p('corpo', T(0.165, 0.062, 12), mat4(0, 0.85, 0.11, 0, 1.05, 1, 1, 1.35), Q > 1 ? 'pedra' : 'noitePedra'); if (Q < 2) for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283; b.p('corpo', K(0.05, 0.12, 4), mat4(Math.sin(a) * 0.2, 0.82 - Math.cos(a) * 0.035, 0.11 + Math.cos(a) * 0.19, a, 1, 1, 0.6, 2.2), k % 2 ? 'noitePedra' : 'pedra'); }
  corpo(b, (t) => ['cabeca', suave(0.1, 0.6, t)], [[0, 0.82, 0.1, 0.11, 0.11], [0, 0.91, 0.15, 0.088, 0.088], [0, 1.0, 0.18, 0.085, 0.085]], 'conchaPele', { cima: [0, 0.3, 1], n: 9, sub: 2 });
  corpo(b, 'cabeca', [[0, 1.03, 0.03, 0.05, 0.05], [0, 1.05, 0.1, 0.13, 0.12], [0, 1.045, 0.21, 0.145, 0.13], [0, 1.02, 0.31, 0.1, 0.095], [0, 1.0, 0.38, 0.068, 0.062]], (t, a) => (Math.sin(a) < -0.5 ? 'petala' : 'conchaPele'), { n: 11, sub: 2 });
  corpo(b, 'cabeca', [[0, 1.0, 0.36, 0.064, 0.055], [0, 0.995, 0.46, 0.052, 0.05], [0, 0.965, 0.545, 0.036, 0.04], [0, 0.91, 0.57, 0.008, 0.014]], 'nuvemSeca', { n: 7, sub: 2 }); corpo(b, 'boca', [[0, 0.95, 0.35, 0.055, 0.035], [0, 0.93, 0.45, 0.04, 0.028], [0, 0.918, 0.52, 0.008, 0.01]], 'pedra', { n: 6, sub: 1 });
  for (const s of [-1, 1]) {
    olho(b, s * 0.1, 1.075, 0.255, 0.066, 'conchaPele', { giro: 0.45, iris: 'casco', pupila: 0.44, sup: 0.2, inf: -0.62, inclina: -0.16, borda: 'escuro', baixo: 'petala' }); if (!Q) sobrancelha(b, s, [s * 0.1, 1.075, 0.255], 0.066, [-0.7, 0.7], [1.15, 0.9], 0.02, 'pedra', { n: 3, lisa: true });
    if (!Q) for (const k of [0, 1]) vara(b, 'cabeca', [s * 0.03, 0.9 + k * 0.035, 0.235 + k * 0.012], [s * 0.075, 0.905 + k * 0.035, 0.205 + k * 0.012], 0.007, 0.004, 'petala', 3);   // dobrinhas do pescoço
    corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.22, 0.82, 0.1, 0.04, 0.07], [s * 0.33, 0.7, 0.04, 0.055, 0.2], [s * 0.325, 0.54, -0.12, 0.05, 0.21], [s * 0.24, 0.36, -0.34, 0.035, 0.14], [s * 0.13, 0.24, -0.58, 0.008, 0.02]], (t, a) => (t > 0.62 ? 'pedra' : Math.sin(a) < -0.4 && t > 0.2 ? 'noitePedra' : 'escuro'), { n: 8, sub: 2 });
    if (Q < 2) { vara(b, 'corpo', [s * 0.11, 0.34, 0.0], [s * 0.12, 0.05, 0.05], 0.036, 0.026, 'nuvemSeca', 5); for (const a of [-0.5, 0, 0.5]) vara(b, 'corpo', [s * 0.12, 0.03, 0.05], [s * 0.12 + Math.sin(a) * 0.14, 0.015, 0.05 + Math.cos(a) * 0.14], 0.02, 0.011, 'nuvemSeca', 4); } else vara(b, 'corpo', [s * 0.11, 0.34, 0], [s * 0.12, 0.02, 0.06], 0.05, 0.05, 'nuvemSeca', 4);
    b.p('corpo', K(0.075, 0.15, 5), mat4(s * 0.085, 0.8, 0.325, 0, 1, 1, 0.55, 0, s * 1.571), 'flVermelha');   // gravata-borboleta
  }
  b.p('corpo', S(0.038, 7, 5), mat4(0, 0.8, 0.335), 'flAmarela');
  { const M = (x, y, z) => mat4(0, 1.155, 0.12, 0, 1, 1, 1, -0.1, -0.08).multiply(mat4(x, y, z)); b.p('cabeca', C(0.225, 0.225, 0.024, 14), M(0, 0, 0), 'preto').p('cabeca', C(0.142, 0.152, 0.07, 12), M(0, 0.04, 0), 'flVermelha').p('cabeca', S(0.15, 11, 6), M(0, 0.085, 0).multiply(mat4(0, 0, 0, 0, 1, 0.95, 1)), 'escuro'); if (Q < 2) b.p('cabeca', B(0.03, 0.16, 0.012), M(0.12, 0.12, 0.075).multiply(mat4(0, 0, 0, 0.9, 1, 1, 1, 0, -0.3)), 'nuvemViva'); }   // chapéu-coco, com uma peninha
}));

/** Teca: beija-flor. Cuida do varal, com o cinto de prendedores. Paira: as asas vão num osso cada uma. ossos: asaE, asaD, bracoE (rabo), cabeca, boca */
export const teca = nivel(() => criarBicho({ corpo: [0, 0.3, 0], cabeca: [0, 0.46, 0.05], palpebra: [0, 0.57, 0.14], boca: [0, 0.505, 0.2], asaE: [-0.11, 0.4, -0.01], asaD: [0.11, 0.4, -0.01], bracoE: [0, 0.14, -0.08] }, (b) => {
  corpo(b, 'corpo', [[0, 0.06, -0.12, 0.03, 0.03], [0, 0.13, -0.07, 0.085, 0.08], [0, 0.23, 0, 0.125, 0.12], [0, 0.34, 0.03, 0.13, 0.125], [0, 0.44, 0.04, 0.1, 0.1]], (t, a, p) => (p.z > 0.05 && Math.abs(p.x) < 0.1 ? 'nuvemViva' : 'lirio'), { n: 11, sub: 2, cima: [0, 0.3, 1] });
  corpo(b, 'cabeca', [[0, 0.55, -0.12, 0.04, 0.04], [0, 0.56, -0.05, 0.125, 0.115], [0, 0.555, 0.05, 0.14, 0.13], [0, 0.54, 0.14, 0.1, 0.09], [0, 0.53, 0.2, 0.045, 0.045]], (t, a) => (Math.sin(a) < -0.35 ? 'flRosa' : 'lirio'), { n: 11, sub: 2 });
  vara(b, 'cabeca', [0, 0.53, 0.19], [0, 0.545, 0.36], 0.024 * gr(), 0.015 * gr(), 'escuro', 6); vara(b, 'cabeca', [0, 0.545, 0.36], [0, 0.53, 0.54], 0.015 * gr(), 0.004 * gr(), 'escuro', 5); if (Q < 2) vara(b, 'boca', [0, 0.505, 0.19], [0, 0.515, 0.42], 0.013, 0.004, 'pedra', 4);
  b.p('corpo', S(0.1, 9, 5), mat4(0, 0.45, 0.075, 0, 1.05, 0.62, 0.95), 'flRosa');   // o papo que brilha
  for (const s of [-1, 1]) {
    olho(b, s * 0.078, 0.585, 0.115, 0.055, 'lirio', { giro: 0.5, iris: 'casco', pupila: 0.56, tamIris: 0.86, sup: 0.95, inf: -0.62, inclina: 0.02, borda: 'escuro', baixo: 'flRosa', cilios: 2 });
    const w = s < 0 ? 'asaE' : 'asaD'; corpo(b, w, [[s * 0.1, 0.41, 0, 0.012, 0.045], [s * 0.24, 0.45, -0.01, 0.014, 0.085], [s * 0.42, 0.47, -0.05, 0.01, 0.075], [s * 0.6, 0.46, -0.12, 0.003, 0.012]], (t) => (t > 0.45 ? 'gota' : 'lirio'), { n: 6, sub: 2, cima: [0, 0, 1] });
    corpo(b, 'bracoE', [[s * 0.02, 0.13, -0.09, 0.03, 0.02], [s * 0.05, 0.03, -0.16, 0.035, 0.014], [s * 0.1, -0.08, -0.24, 0.004, 0.006]], 'gota', { n: 5, sub: q3(2, 1, 1) });
    if (!Q) vara(b, 'corpo', [s * 0.04, 0.1, 0.02], [s * 0.045, 0.04, 0.05], 0.011, 0.007, 'escuro', 4);
  }
  // cinto de prendedores, atravessado no peito, e o lencinho
  b.p('corpo', T(0.128, 0.017 * gr(), 14), mat4(0, 0.25, 0.012, 0, 1, 1.0, 1, 1.35, 0.16), 'madeira'); for (let k = 0; k < q3(6, 4, 0); k++) { const a = (k / (q3(6, 4, 1) - 1) - 0.5) * 2.5, x = Math.sin(a) * 0.142, z = 0.012 + Math.cos(a) * 0.142; for (const s of [-1, 1]) b.p('corpo', B(0.013, 0.085, 0.02), mat4(x, 0.215 + x * 0.16, z, a).multiply(mat4(s * 0.011, 0, 0, 0, 1, 1, 1, 0, s * 0.1)), k % 2 ? 'flAmarela' : 'flVermelha'); }
  { const M = mat4(0, 0.64, 0.0, 0, 1, 1, 1, -0.35); b.p('cabeca', T(0.118, 0.024 * gr(), 12), M.clone().multiply(mat4(0, -0.015, 0, 0, 1, 1, 1, 1.57)), 'flVermelha'); if (Q < 2) for (const s of [-1, 1]) b.p('cabeca', K(0.035, 0.09, 4), M.clone().multiply(mat4(s * 0.045, 0.03, 0.09, 0, 1, 1, 0.5, 0, s * 1.2)), 'flVermelha'); }
}));

/** Ventinho: brisa criança. Só aparece pelo que carrega: duas folhas viram olhos, uma fita vira sorriso. ossos: cabeca (a cara), asaE e asaD (rodas de folhas
 *  que giram ao contrário uma da outra), bracoE (as fitas), boca (o sorriso) */
export const ventinho = nivel(() => criarBicho({ corpo: [0, 0.6, 0], cabeca: [0, 0.72, 0], palpebra: [0, 0.82, 0.3], boca: [0, 0.62, 0.36], asaE: [0, 0.6, 0], asaD: [0, 0.6, 0], bracoE: [0, 0.6, 0] }, (b) => {
  const FOLHA = ['lirio', 'flAmarela', 'casco', 'capimPonta'];
  /** folha solta: losango dobrado no meio */
  const folha = (o, x, y, z, a, k, cor) => { const c = Math.cos(a), s = Math.sin(a), P = (u, h, w) => [x + c * u * k + s * w * k, y + h * k, z - s * u * k + c * w * k]; chapa(b, o, [[P(-0.13, 0, 0), P(0, 0.05, 0.05), P(0.13, 0, 0)], [P(-0.13, 0, 0), P(0, -0.05, -0.05), P(0.13, 0, 0)]], cor); };
  for (const s of [-1, 1]) {
    // olho: uma folha redonda de pé, com um botão escuro que brilha
    b.p('cabeca', S(0.115, 9, 6), mat4(s * 0.15, 0.82, 0.3, s * 0.3, 0.92, 1.1, 0.28), 'lirio'); b.p('cabeca', S(0.062, 8, 5), mat4(s * 0.156, 0.815, 0.33, s * 0.3, 1, 1.2, 0.35), 'preto'); if (Q < 2) b.p('cabeca', B(0.028, 0.028, 0.01), mat4(s * 0.135, 0.85, 0.356, s * 0.3), 'lustro'); if (!Q) vara(b, 'cabeca', [s * 0.15, 0.94, 0.3], [s * 0.19, 1.02, 0.28], 0.012, 0.007, 'capimPonta', 4);
    if (Q < 2) b.p('cabeca', S(0.05, 6, 4), mat4(s * 0.27, 0.69, 0.27, s * 0.6, 1, 0.65, 0.3), 'flRosa');
  }
  riso(b, 0.62, 0.36, 0.13, 0.021 * gr(1.2, 1.6), 'flVermelha', 0.07, 'cabeca', 0.05); if (Q < 2) for (const s of [-1, 1]) chapa(b, 'cabeca', [[[s * 0.13, 0.7, 0.31], [s * 0.2, 0.75, 0.27], [s * 0.21, 0.69, 0.27]]], 'flVermelha');
  for (const [o, n, r, y, h] of [['asaE', q3(12, 9, 6), 0.52, 0.42, 0.5], ['asaD', q3(9, 7, 5), 0.4, 0.86, 0.36]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283, d = r * (0.85 + 0.25 * ((k * 5) % 3) / 2); folha(o, Math.sin(a) * d, y + h * (((k * 7) % n) / n - 0.5), Math.cos(a) * d, a + (o === 'asaE' ? 0 : 3.14), gr(1.2, 1.7), FOLHA[k % 4]); }
  // fitas: duas espirais que sobem em volta dele
  for (const [f, cor] of [[0, 'gota'], [3.14, 'flRosa']]) { const n = q3(18, 12, 8), F = (i) => { const u = i / n, a = f + u * 7.2, r = 0.2 + 0.34 * Math.sin(u * 2.8), y = 0.06 + u * 1.12; return [[Math.sin(a) * r, y - 0.035, Math.cos(a) * r], [Math.sin(a) * (r + 0.015), y + 0.035, Math.cos(a) * (r + 0.015)]]; }, L = []; for (let i = 0; i < n; i++) { const [p, q] = F(i), [u, v] = F(i + 1); L.push([p, q, v, u]); } chapa(b, 'bracoE', L, cor); }
  if (Q < 2) carta(b, 'asaE', mat4(-0.42, 0.36, 0.3, -0.9, 1, 1, 1, 0.3, 0.3), 1.05);
}));
