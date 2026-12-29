// Os sete vizinhos dos pedidos: Dona Nena (capivara), Seu Tonico (martim-pescador), Tia Zuzu (quati), Mestre Sapão (sapo-de-chifre), Pipoca (patinho),
// Capitã Lara (cabra-montês) e Tio Otto (peixe-boi). Mesmas ferramentas e mesmos três níveis de detalhe de serra-moradores.js (0 perto, 1 meio, 2 longe).
import * as THREE from 'three';
import { mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { malha, sorriso, bocao, cola, risco, arcada, narina, sobrancelha, forma, pele, pontoOlho, ponto, pivos, juntas } from './pantano-moradores.js';
import { Q, q3, lad, S, B, C, K, T, gr, suave, vara, corpo, fio, chapa, riso, olho, nivel } from './serra-moradores.js';

const LADOS = [-1, 1], perto = () => Q === 0, meio = () => Q < 2;
const cupula = (r, n = 11, m = 5, a = Math.PI / 2) => new THREE.SphereGeometry(r, lad(n, 6), q3(m, 3, 2), 0, 6.2832, 0, a);

/** Dona Nena: capivara de xale e bule na mão, que procura a xícara pela casa toda: está na cabeça dela. ossos: bracoE e bracoD (o bule), asaE (a xícara) */
export const nena = nivel(() => criarBicho({ cabeca: [0, 0.76, 0.06], palpebra: [0, 0.99, 0.15], boca: [0, 0.765, 0.36], bracoE: [-0.22, 0.6, 0.12], bracoD: [0.22, 0.6, 0.12], asaE: [0.02, 1.08, -0.02], pai: { asaE: 'cabeca' } }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.8, 1, t)], [[0, 0.03, -0.08, 0.2, 0.2], [0, 0.15, -0.06, 0.31, 0.3], [0, 0.34, -0.02, 0.32, 0.29], [0, 0.52, 0.03, 0.27, 0.235], [0, 0.68, 0.05, 0.215, 0.19], [0, 0.8, 0.05, 0.185, 0.16]], (t, a, p) => (p.z > 0.13 && Math.abs(p.x) < 0.17 ? 'pelugemNoite' : 'pelo'), { n: 13, sub: 2, cima: [0, 0, 1], n2: 7 });
  // cabeça de capivara: comprida, alta e de focinho reto, quase um tijolinho
  corpo(b, 'cabeca', [[0, 0.91, -0.19, 0.08, 0.08], [0, 0.925, -0.1, 0.175, 0.15], [0, 0.915, 0.04, 0.195, 0.165], [0, 0.88, 0.18, 0.165, 0.155], [0, 0.855, 0.31, 0.15, 0.142], [0, 0.85, 0.385, 0.138, 0.13], [0, 0.85, 0.41, 0.1, 0.095]], (t, a) => (t > 0.86 ? 'peloNoite' : Math.sin(a) < -0.45 ? 'pelugemNoite' : 'pelo'), { n: 12, sub: 2, n2: 7 });
  b.p('cabeca', S(0.07, 8, 5), mat4(0, 0.915, 0.4, 0, 1.25, 0.62, 0.55), 'cinto'); if (perto()) for (const s of LADOS) b.p('cabeca', S(0.017, 6, 4), mat4(s * 0.045, 0.915, 0.434, 0, 1, 1.3, 0.6), 'preto');
  if (meio()) { vara(b, 'cabeca', [0, 0.885, 0.425], [0, 0.805, 0.424], 0.008, 0.008, 'cinto', 4); riso(b, 0.8, 0.424, 0.085, 0.009, 'cinto', 0.035); b.p('boca', S(0.055, 7, 4), mat4(0, 0.775, 0.385, 0, 1.1, 0.7, 0.8), 'boca'); }
  if (perto()) for (const s of LADOS) b.p('cabeca', B(0.028, 0.034, 0.012), mat4(s * 0.015, 0.778, 0.425), 'lustro');
  for (const s of LADOS) {
    olho(b, s * 0.13, 0.985, 0.135, 0.066, 'pelo', { giro: 0.62, iris: 'casco', pupila: 0.56, tamIris: 0.88, sup: 0.66, inf: -0.5, inclina: -0.16, borda: 'escuro', baixo: 'pelo', cilios: 2 });
    if (perto()) sobrancelha(b, s, [s * 0.13, 0.985, 0.135], 0.066, [-0.4, 1.0], [0.8, 0.95], 0.016, 'peloNoite', { n: 3, lisa: true });
    if (meio()) b.p('cabeca', T(0.082, 0.009, 14), mat4(s * 0.158, 0.968, 0.21, s * 0.55), 'flAmarela');   // óculos redondos
    corpo(b, 'cabeca', [[s * 0.12, 1.03, -0.07, 0.05, 0.03], [s * 0.155, 1.09, -0.075, 0.056, 0.03], [s * 0.165, 1.135, -0.07, 0.03, 0.018]], 'pelo', { n: 6, sub: q3(2, 1, 1), cima: [0, 0, 1] }); if (perto()) b.p('cabeca', S(0.032, 6, 4), mat4(s * 0.153, 1.085, -0.044, 0, 1, 1.1, 0.4), 'peloNoite');
    if (meio()) b.p('cabeca', S(0.04, 7, 4), mat4(s * 0.142, 0.862, 0.27, s * 1.2, 1, 0.75, 0.35), 'bochecha');
    b.p('corpo', S(0.125, 8, 5), mat4(s * 0.235, 0.12, 0.12, s * 0.2, 0.9, 0.95, 1.15), 'pelo').p('corpo', S(0.085, 7, 5), mat4(s * 0.215, 0.045, 0.28, s * 0.25, 0.95, 0.52, 1.35), 'peloNoite');   // coxa e pé
    if (perto()) for (const k of [-1, 0, 1]) b.p('corpo', S(0.022, 5, 3), mat4(s * 0.24 + k * 0.045, 0.03, 0.385 - Math.abs(k) * 0.015), 'cinto');
    const o = s < 0 ? 'bracoE' : 'bracoD'; corpo(b, o, s < 0 ? [[-0.2, 0.62, 0.1, 0.09, 0.09], [-0.275, 0.48, 0.2, 0.072, 0.072], [-0.2, 0.4, 0.33, 0.056, 0.056], [-0.11, 0.39, 0.375, 0.05, 0.046]] : [[0.2, 0.62, 0.1, 0.09, 0.09], [0.3, 0.5, 0.18, 0.072, 0.072], [0.27, 0.45, 0.33, 0.056, 0.056], [0.2, 0.46, 0.38, 0.05, 0.05]], 'pelo', { n: 8, sub: 2 });
  }
  // xale de tricô com franja e broche de flor
  corpo(b, 'corpo', [[0, 0.76, 0.055, 0.215, 0.19], [0, 0.66, 0.05, 0.272, 0.245], [0, 0.53, 0.03, 0.325, 0.285], [0, 0.47, 0.02, 0.338, 0.3]], (t, a) => (t > 0.45 && t < 0.72 ? 'laClara' : 'trico'), { n: 14, sub: 2, cima: [0, 0, 1], n2: 8 });
  for (let k = 0; k < q3(18, 9, 0); k++) { const a = k / q3(18, 9, 1) * 6.2832; b.p('corpo', K(0.024, 0.07, 4), mat4(Math.sin(a) * 0.325, 0.445, 0.02 + Math.cos(a) * 0.288, a, 1, 1, 1, Math.PI), k % 2 ? 'laClara' : 'trico'); }
  if (meio()) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; b.p('corpo', S(0.026, 6, 4), mat4(Math.sin(a) * 0.035, 0.64 + Math.cos(a) * 0.035, 0.285, 0, 1, 1, 0.6), 'flBranca'); } b.p('corpo', S(0.022, 6, 4), mat4(0, 0.64, 0.302), 'flAmarela'); }
  // o bule de ágata
  b.p('bracoD', S(0.115, 10, 7), mat4(0.03, 0.4, 0.46, 0, 1.08, 0.92, 1), 'agua').p('bracoD', C(0.06, 0.075, 0.03, 9), mat4(0.03, 0.505, 0.46), 'gota').p('bracoD', S(0.024, 6, 4), mat4(0.03, 0.535, 0.46), 'flVermelha').p('bracoD', C(0.075, 0.085, 0.03, 9), mat4(0.03, 0.3, 0.46), 'gota');
  fio(b, 'bracoD', [[-0.06, 0.375, 0.47], [-0.14, 0.41, 0.49], [-0.175, 0.5, 0.505]], 0.026, 'agua', 6); if (meio()) { const M = mat4(0.155, 0.42, 0.455, 0, 1, 1.1, 1, 0, -1.57); b.p('bracoD', T(0.062, 0.014, 10, Math.PI), M, 'gota'); for (const [x, y] of [[-0.03, 0.42], [0.05, 0.37], [0.08, 0.44]]) b.p('bracoD', S(0.02, 6, 4), mat4(x, y, 0.565, 0, 1, 1, 0.4), 'flBranca'); }
  // a xícara perdida
  b.p('asaE', C(0.12, 0.085, 0.018, 11), mat4(0.02, 1.095, -0.02, 0, 1, 1, 1, 0, 0.05), 'flBranca').p('asaE', C(0.078, 0.05, 0.085, 10), mat4(0.02, 1.145, -0.02, 0, 1, 1, 1, 0, 0.05), 'nuvemViva').p('asaE', C(0.066, 0.066, 0.008, 9), mat4(0.018, 1.186, -0.02, 0, 1, 1, 1, 0, 0.05), 'pelo'); if (meio()) b.p('asaE', T(0.028, 0.009, 9), mat4(-0.072, 1.15, -0.02, 0, 1, 1.15, 1), 'nuvemViva').p('asaE', C(0.074, 0.069, 0.016, 10), mat4(0.02, 1.155, -0.02, 0, 1.02, 1, 1.02, 0, 0.05), 'flRosa');
}));

/** Seu Tonico: martim-pescador ranzinza, de topete, chapéu de palha e vara. ossos: asaD (a vara), asaE, bracoE (a linha com a boia) */
export const tonico = nivel(() => criarBicho({ corpo: [0, 0.3, 0], cabeca: [0, 0.84, 0.05], palpebra: [0, 1.0, 0.18], boca: [0, 0.925, 0.2], asaE: [-0.15, 0.78, 0.03], asaD: [0.15, 0.78, 0.03], bracoE: [0.62, 1.5, 0.5], pai: { bracoE: 'asaD' } }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.86, 1, t)], [[0, 0.34, -0.2, 0.05, 0.05], [0, 0.41, -0.12, 0.125, 0.115], [0, 0.53, -0.01, 0.175, 0.17], [0, 0.67, 0.04, 0.182, 0.175], [0, 0.79, 0.06, 0.16, 0.15], [0, 0.87, 0.06, 0.15, 0.135]], (t, a, p) => (p.y > 0.76 ? 'nuvemViva' : p.y > 0.47 && (p.z < 0.05 || Math.abs(p.x) > 0.062) ? 'musgo' : p.z > 0.0 ? 'casco' : 'gota'), { n: 12, sub: 2, cima: [0, 0.2, 1], n2: 7 });
  corpo(b, 'cabeca', [[0, 0.985, -0.17, 0.06, 0.06], [0, 1.0, -0.07, 0.175, 0.155], [0, 0.985, 0.07, 0.19, 0.16], [0, 0.955, 0.18, 0.13, 0.11], [0, 0.945, 0.24, 0.08, 0.068]], (t, a) => (Math.sin(a) < -0.3 ? 'nuvemViva' : 'gota'), { n: 12, sub: 2, n2: 7 });
  // bico de arpão, comprido e pesado
  corpo(b, 'cabeca', [[0, 0.965, 0.18, 0.078, 0.05], [0, 0.955, 0.34, 0.056, 0.038], [0, 0.94, 0.52, 0.036, 0.026], [0, 0.925, 0.7, 0.005, 0.006]].map((q) => [q[0], q[1], q[2], q[3] * gr(1.15, 1.4), q[4] * gr(1.15, 1.5)]), 'escuro', { n: 7, sub: q3(2, 1, 1) });
  corpo(b, 'boca', [[0, 0.915, 0.18, 0.07, 0.036], [0, 0.905, 0.34, 0.05, 0.03], [0, 0.903, 0.5, 0.03, 0.02], [0, 0.908, 0.65, 0.005, 0.006]].map((q) => [q[0], q[1], q[2], q[3] * gr(1.15, 1.4), q[4] * gr(1.15, 1.5)]), 'casco', { n: 7, sub: 1 });
  for (const s of LADOS) {
    olho(b, s * 0.112, 1.01, 0.15, 0.066, 'gota', { giro: 0.55, iris: 'casco', pupila: 0.46, sup: 0.3, inf: -0.48, inclina: 0.3, borda: 'escuro', olheira: 'escuro', baixo: 'nuvemViva' });
    if (meio()) sobrancelha(b, s, [s * 0.112, 1.01, 0.15], 0.066, [-0.75, 0.5], [0.95, 1.0], 0.026, 'nuvemViva', { n: 4 });   // sobrancelha franzida: ele reclama até dormindo
    b.p('cabeca', S(0.032, 6, 4), mat4(s * 0.075, 0.975, 0.225, 0, 0.8, 0.8, 0.7), 'nuvemViva');
    corpo(b, s < 0 ? 'asaE' : 'asaD', s < 0 ? [[-0.15, 0.79, 0.03, 0.03, 0.06], [-0.215, 0.67, 0.0, 0.034, 0.125], [-0.2, 0.51, -0.12, 0.028, 0.105], [-0.12, 0.38, -0.34, 0.006, 0.012]] : [[0.15, 0.78, 0.04, 0.035, 0.06], [0.26, 0.68, 0.08, 0.034, 0.1], [0.32, 0.62, 0.2, 0.028, 0.085], [0.33, 0.66, 0.3, 0.016, 0.03]], (t, a) => (Math.sin(a) < -0.5 && t > 0.2 ? 'escuro' : 'agua'), { n: 8, sub: 2, n2: 5 });
    if (meio()) { vara(b, 'corpo', [s * 0.07, 0.4, 0.03], [s * 0.075, 0.28, 0.06], 0.016, 0.014, 'flVermelha', 5); for (const k of [-1, 0, 1]) vara(b, 'corpo', [s * 0.075, 0.275, 0.05], [s * 0.075 + k * 0.04, 0.262, 0.14], 0.013, 0.007, 'flVermelha', 4); }
  }
  for (const [y, z, h, r] of [[1.08, -0.13, 0.24, 0.05], [1.02, -0.17, 0.22, 0.05], [0.95, -0.18, 0.17, 0.045]]) b.p('cabeca', K(r, h, 5), mat4(0, y, z - h * 0.3, 0, 1, 1, 1, -1.05 - (1.08 - y) * 3), 'gota');   // topete arrepiado para trás
  chapa(b, 'corpo', [[[-0.05, 0.42, -0.17], [0.05, 0.42, -0.17], [0.065, 0.28, -0.4], [-0.065, 0.28, -0.4]]], 'agua');
  // chapéu de palha furado, com isca no lugar de fita
  { const M = (x, y, z, ...r) => mat4(0, 1.125, 0.0, 0, 1, 1, 1, -0.1, 0.07).multiply(mat4(x, y, z, ...r)); b.p('cabeca', C(0.255, 0.285, 0.022, 14), M(0, 0, 0), 'palha').p('cabeca', C(0.125, 0.165, 0.12, 12), M(0, 0.065, 0), 'palha').p('cabeca', C(0.163, 0.172, 0.036, 12), M(0, 0.03, 0), 'flVermelha');
    if (meio()) for (let k = 0; k < 9; k++) { const a = k * 0.7 + 0.2; b.p('cabeca', K(0.018, 0.075, 4), M(Math.sin(a) * 0.285, -0.004, Math.cos(a) * 0.285).multiply(mat4(0, 0, 0, a, 1, 1, 1, 1.75)), 'palha'); } if (perto()) b.p('cabeca', S(0.026, 6, 4), M(0.1, 0.045, 0.145, 0, 1, 0.7, 1), 'lirio').p('cabeca', K(0.024, 0.05, 4), M(0.145, 0.05, 0.128, 0.6, 1, 1, 0.5, 0, 1.57), 'lirio'); }
  // colete de bolsos
  if (perto()) for (const s of LADOS) b.p('corpo', B(0.06, 0.06, 0.02), mat4(s * 0.118, 0.565, 0.145, s * 0.7), 'sebe').p('corpo', B(0.062, 0.02, 0.026), mat4(s * 0.119, 0.596, 0.148, s * 0.7), 'bandeira');
  // a vara, a linha e a boia
  vara(b, 'asaD', [0.31, 0.46, 0.18], [0.45, 1.0, 0.36], 0.02 * gr(), 0.015 * gr(), 'madeira', 6); vara(b, 'asaD', [0.45, 1.0, 0.36], [0.62, 1.5, 0.5], 0.015 * gr(), 0.007 * gr(), 'madeira', 5); if (meio()) b.p('asaD', C(0.045, 0.045, 0.04, 9), mat4(0.352, 0.6, 0.255, 0, 1, 1, 1, 0, 1.4), 'rochaAlta').p('asaD', C(0.026, 0.026, 0.16, 7), mat4(0.325, 0.51, 0.205, 0, 1, 1, 1, 0.3, -0.25), 'taboa');
  vara(b, 'bracoE', [0.62, 1.5, 0.5], [0.64, 0.92, 0.52], 0.0055 * gr(1.5, 2), 0.0055 * gr(1.5, 2), 'lustro', 3); b.p('bracoE', S(0.045, 7, 5), mat4(0.64, 0.895, 0.52), 'flVermelha').p('bracoE', cupula(0.047, 8, 3), mat4(0.64, 0.897, 0.52), 'lustro').p('bracoE', C(0.007, 0.007, 0.05, 4), mat4(0.64, 0.96, 0.52), 'cinto');
}));
/** o toco do Seu Tonico, com o balde do peixe que ele diz que pescou (fica parado quando ele se mexe) */
export const toco = nivel(() => criarBicho({}, (b) => {
  b.p('corpo', C(0.21, 0.27, 0.26, 11), mat4(0, 0.13, 0), 'tronco').p('corpo', C(0.195, 0.205, 0.02, 11), mat4(0, 0.262, 0), 'madeira'); if (meio()) { b.p('corpo', T(0.12, 0.008, 12), mat4(0, 0.273, 0, 0, 1, 1, 1, 1.57), 'tronco'); for (const a of [0.5, 2.3, 4.1]) b.p('corpo', K(0.085, 0.24, 5), mat4(Math.sin(a) * 0.27, 0.045, Math.cos(a) * 0.27, a, 1, 1, 0.7, 1.35), 'tronco'); b.p('corpo', S(0.07, 6, 4), mat4(-0.17, 0.2, 0.15, 0, 1.2, 0.5, 0.8), 'musgo'); }
  const M = (x, y, z, ...r) => mat4(-0.48, 0, 0.16, 0.2).multiply(mat4(x, y, z, ...r)); b.p('corpo', C(0.135, 0.105, 0.22, 11), M(0, 0.11, 0), 'rochaAlta').p('corpo', T(0.133, 0.013 * gr(), 13), M(0, 0.22, 0, 0, 1, 1, 1, 1.57), 'pedra').p('corpo', C(0.12, 0.12, 0.01, 10), M(0, 0.196, 0), 'gota'); if (meio()) b.p('corpo', T(0.137, 0.008, 12, Math.PI), M(0, 0.215, 0, 0, 1, 1, 1, 0.75), 'pedra');
  corpo(b, 'corpo', [[-0.5, 0.2, 0.17, 0.02, 0.035], [-0.5, 0.29, 0.18, 0.028, 0.055], [-0.5, 0.36, 0.17, 0.012, 0.02]], 'lilas', { n: 6, sub: 1, cima: [0, 0, 1] }); chapa(b, 'corpo', [[[-0.5, 0.345, 0.17], [-0.5, 0.45, 0.09], [-0.5, 0.41, 0.17]], [[-0.5, 0.345, 0.17], [-0.5, 0.45, 0.25], [-0.5, 0.41, 0.17]]], 'lilas');
}));

/** Tia Zuzu: quati quituteira. Fala com o corpo todo: o rabo de argolas não para. ossos: asaE (rabo), bracoE e bracoD, asaD (o laço do turbante) */
export const zuzu = nivel(() => criarBicho({ cabeca: [0, 0.84, 0.03], palpebra: [0, 1.0, 0.14], boca: [0, 0.895, 0.24], bracoD: [0.15, 0.7, 0.05], bracoE: [-0.15, 0.7, 0.05], asaE: [0, 0.14, -0.14], asaD: [0.08, 1.15, 0.02], pai: { asaD: 'cabeca' } }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.82, 1, t)], [[0, 0.05, -0.02, 0.12, 0.12], [0, 0.14, -0.01, 0.21, 0.195], [0, 0.33, 0, 0.205, 0.195], [0, 0.52, 0.01, 0.17, 0.16], [0, 0.69, 0.03, 0.15, 0.14], [0, 0.82, 0.03, 0.125, 0.12], [0, 0.9, 0.02, 0.11, 0.1]], (t, a, p) => (p.z > 0.075 && Math.abs(p.x) < 0.13 ? 'pelugemNoite' : 'cascoLodo'), { n: 12, sub: 2, cima: [0, 0, 1], n2: 7 });
  corpo(b, (t) => ['asaE', suave(0.05, 0.3, t)], [[0, 0.14, -0.1, 0.1, 0.1], [0.04, 0.12, -0.3, 0.085, 0.08], [0.12, 0.26, -0.48, 0.08, 0.075], [0.2, 0.56, -0.54, 0.078, 0.072], [0.21, 0.88, -0.48, 0.068, 0.064], [0.13, 1.14, -0.38, 0.05, 0.048], [0.06, 1.26, -0.32, 0.008, 0.008]], (t) => (Math.floor(t * 10.5) % 2 ? 'peloNoite' : 'cascoLodo'), { n: 9, sub: q3(3, 2, 2), n2: 5 });
  corpo(b, 'cabeca', [[0, 0.99, -0.15, 0.05, 0.05], [0, 1.0, -0.06, 0.155, 0.13], [0, 0.99, 0.06, 0.165, 0.135], [0, 0.955, 0.16, 0.105, 0.085], [0, 0.94, 0.27, 0.062, 0.054], [0, 0.955, 0.38, 0.045, 0.042], [0, 0.985, 0.46, 0.036, 0.034]], (t, a) => (t > 0.5 ? (Math.sin(a) < -0.25 ? 'pelugemNoite' : 'peloNoite') : Math.sin(a) < -0.4 ? 'pelugemNoite' : 'cascoLodo'), { n: 12, sub: 2, n2: 7 });   // focinho comprido e arrebitado
  b.p('cabeca', S(0.042, 7, 5), mat4(0, 0.995, 0.475, 0, 1.05, 0.95, 0.75), 'preto'); if (perto()) b.p('cabeca', B(0.02, 0.012, 0.01), mat4(-0.01, 1.022, 0.498), 'lustro');
  if (meio()) for (const s of LADOS) fio(b, 'cabeca', [[s * 0.02, 0.925, 0.41], [s * 0.05, 0.905, 0.3], [s * 0.082, 0.92, 0.2]], 0.0075, 'cinto', 4); corpo(b, 'boca', [[0, 0.895, 0.16, 0.07, 0.03], [0, 0.885, 0.28, 0.046, 0.026], [0, 0.905, 0.38, 0.025, 0.018]], 'pelugemNoite', { n: 6, sub: 1 });
  for (const s of LADOS) {
    if (meio()) b.p('cabeca', S(0.05, 7, 4), mat4(s * 0.09, 1.075, 0.115, s * 0.5, 1.1, 0.55, 0.5), 'pelugem').p('cabeca', S(0.045, 7, 4), mat4(s * 0.122, 0.945, 0.12, s * 0.8, 1, 0.55, 0.5), 'pelugem');   // as manchas claras em cima e embaixo do olho
    olho(b, s * 0.09, 1.008, 0.115, 0.058, 'peloNoite', { giro: 0.5, iris: 'casco', pupila: 0.48, tamIris: 0.8, sup: 1.0, inf: -0.74, inclina: 0.06, borda: 'escuro', cilios: 3 });
    b.p('cabeca', S(0.055, 7, 5), mat4(s * 0.15, 1.07, -0.045, 0, 1, 1, 0.5), 'peloNoite'); if (perto()) b.p('cabeca', S(0.032, 6, 4), mat4(s * 0.153, 1.07, -0.022, 0, 1, 1, 0.4), 'pelugemNoite');
    b.p('cabeca', T(0.038, 0.011 * gr(), 11), mat4(s * 0.172, 0.985, -0.02, 0.25), 'flAmarela');   // argolas
    b.p('corpo', S(0.088, 7, 5), mat4(s * 0.14, 0.04, 0.12, s * 0.3, 0.85, 0.42, 1.5), 'peloNoite'); if (perto()) for (const k of [-1, 0, 1]) b.p('corpo', K(0.012, 0.045, 4), mat4(s * 0.17 + k * 0.03, 0.025, 0.255, 0, 1, 1, 1, 1.6), 'lustro');
    corpo(b, s < 0 ? 'bracoE' : 'bracoD', [[s * 0.13, 0.72, 0.04, 0.062, 0.062], [s * 0.25, 0.58, 0.1, 0.052, 0.052], [s * 0.285, 0.52, 0.24, 0.044, 0.044], [s * 0.27, 0.525, 0.32, 0.046, 0.042]], (t) => (t > 0.62 ? 'peloNoite' : 'cascoLodo'), { n: 7, sub: 2 });
    if (meio()) fio(b, 'corpo', [[s * 0.1, 0.84, -0.02], [s * 0.15, 0.75, 0.13], [s * 0.2, 0.53, 0.25]], 0.014, 'flVermelha', 4);
  }
  // avental, turbante amarrado com laço e o tabuleiro de quitutes
  chapa(b, 'corpo', [[[-0.13, 0.47, 0.175], [0.13, 0.47, 0.175], [0.175, 0.13, 0.215], [-0.175, 0.13, 0.215]]], 'flBranca'); if (perto()) for (let k = 0; k < 6; k++) b.p('corpo', S(0.03, 6, 4), mat4(-0.15 + k * 0.06, 0.13, 0.215, 0, 1, 1, 0.4), 'petala');
  b.p('cabeca', cupula(0.172, 12, 5, 1.45), mat4(0, 1.04, -0.02, 0, 1, 0.85, 1, -0.3), 'bandeira').p('cabeca', T(0.16, 0.034 * gr(1.1, 1.3), 14), mat4(0, 1.065, -0.005, 0, 1, 1, 0.9, 1.2), 'flVermelha'); for (const s of LADOS) b.p('asaD', K(0.055, 0.14, 5), mat4(0.08 + s * 0.07, 1.185, 0.06, 0, 1, 1, 0.55, 0, s * 1.15), 'flVermelha'); b.p('asaD', S(0.034, 6, 4), mat4(0.08, 1.165, 0.065), 'flVermelha'); if (perto()) for (const [x, y, z] of [[-0.09, 1.155, 0.045], [-0.03, 1.18, -0.08], [0.1, 1.14, -0.06], [-0.12, 1.11, -0.07]]) b.p('cabeca', S(0.018, 5, 3), mat4(x, y, z), 'flBranca');
  b.p('corpo', B(0.56, 0.035, 0.28), mat4(0, 0.49, 0.33), 'tabua'); for (const [x, z, w, d] of [[0, 0.46, 0.58, 0.025], [0, 0.2, 0.58, 0.025], [-0.28, 0.33, 0.025, 0.28], [0.28, 0.33, 0.025, 0.28]]) b.p('corpo', B(w, 0.06, d), mat4(x, 0.505, z), 'cerca');
  for (const [x, z] of q3([[-0.21, 0.39], [-0.13, 0.4], [-0.17, 0.29], [-0.17, 0.35]], [[-0.2, 0.38], [-0.13, 0.33]], [[-0.17, 0.35]])) b.p('corpo', S(0.05, 7, 5), mat4(x, x === -0.17 && z === 0.35 ? 0.59 : 0.535, z, 0, 1, 0.85, 1), 'casco');   // bolinhos de chuva
  b.p('corpo', C(0.05, 0.044, 0.1, 9), mat4(0.0, 0.56, 0.37), 'flRosa').p('corpo', C(0.054, 0.054, 0.02, 9), mat4(0.0, 0.615, 0.37), 'flAmarela'); for (const k of q3([-1, 0, 1], [-1, 1], [0])) corpo(b, 'corpo', [[0.17 + k * 0.035, 0.52, 0.34, 0.012, 0.012], [0.17 + k * 0.05, 0.62, 0.34 + k * 0.02, 0.038, 0.014], [0.17 + k * 0.085, 0.71, 0.35, 0.004, 0.004]], k ? 'lirio' : 'musgo', { n: 5, sub: q3(2, 1, 1), cima: [0, 0, 1] });   // geleia e maço de ervas
}));

/** Mestre Sapão: sapo-de-chifre enorme e zen, de olhos quase fechados, bigode branco e três pedras equilibradas na cabeça. ossos: asaE (as pedras), asaD (bigode) */
export const sapao = nivel(() => {
  const F = forma({ esc: 0.5, gordo: 1.05, sobe: 0.3, cab: 1.34, curto: 0.2, barriga: 0.24 }), E = pontoOlho(F, 1), ey = E.y + 0.035, yb = 0.62, P = pivos(F, E, { papo: 0.42, yBoca: yb }), alto = E.y + 0.06; P.asaE = [0, alto, 0.1]; P.asaD = [0, yb + 0.06, 0.62]; P.pai = { asaE: 'cabeca', asaD: 'cabeca' };
  return criarBicho(P, (b) => {
    const PM = pele({ dorso: 'boiPapo', barriga: 'cururuBarriga', dentro: 'cururuBarriga', listra: 'pelo', dedos: 'boiPapo', teia: 'boiPele', ventosa: 'cururuBarriga' });
    const l = malha(b, Q ? 'nina' + Q : 'sapo', F, (o, n, es, w) => { const c = PM(o, n, es); if (c === 'boiPapo' && es[0][3] === 0 && w.z < 0.35) { const m = Math.sin(o.x * 5.5 + 0.7) * Math.sin(o.z * 4.2 + o.x * 1.5); if (m > 0.42) return 'pelo'; } return c; }, juntas(F));   // manchas de folha seca nas costas
    const Z = 0.22; if (meio()) sorriso(b, l, yb, Z, { arco: 1.25, ri: 0.045, e: 0.02, n: q3(14, 8, 0), cor: 'cinto' }); if (perto()) { bocao(b, l, yb, Z, { arco: 0.6, h: 0.12 }); risco(b, l, arcada(-0.7, 0.7, yb + 0.055, 0.015, 8), Z, 0.013, 'boiPele'); }
    for (const s of LADOS) {
      olho(b, s * E.x, ey, E.z, 0.135, 'boiPapo', { giro: 0.4, iris: 'casco', forma: [1.4, 0.7], pupila: 0.42, sup: 0.16, inf: -0.5, inclina: -0.05, borda: 'pelo', baixo: 'cururuBarriga', olheira: 'boiPele' });
      corpo(b, 'cabeca', [[s * E.x, ey + 0.09, E.z - 0.04, 0.1, 0.085], [s * (E.x + 0.025), ey + 0.19, E.z - 0.03, 0.062, 0.055], [s * (E.x + 0.065), ey + 0.31, E.z - 0.05, 0.006, 0.006]], (t) => (t > 0.55 ? 'pelo' : 'boiPapo'), { n: 7, sub: q3(2, 1, 1), cima: [0, 0, 1] });   // o chifrinho mole em cima do olho, a marca da espécie
      if (meio()) sobrancelha(b, s, [s * E.x, ey, E.z], 0.135, [-0.35, 0.72], [1.0, 0.42], 0.034, 'cabelo', { n: 5 });
      if (perto()) { narina(b, l, s, 0.055, yb + 0.15, 0.017, 'boiPele'); cola(b, l, [s * 1.6, yb + 0.04, 1.5], [0, yb, Z], new THREE.CircleGeometry(0.05, 8), 'bochecha', 'cabeca', -0.008); }
      // bigode comprido, que cai até o peito
      corpo(b, 'asaD', [[0.03, 0.095, 0.024, 0.026], [0.15, 0.105, 0.036, 0.036], [0.3, 0.05, 0.034, 0.032], [0.43, 0.03, 0.024, 0.022], [0.51, 0.11, 0.013, 0.013], [0.5, 0.17, 0.004, 0.004]].map(([x, y, w, h], k) => [s * x, yb + y, bz(l, Math.min(x, 0.33), yb + Math.min(y, 0.08)) + [0.012, 0.03, 0.03, -0.05, -0.12, -0.12][k], w, h]), 'cabelo', { n: 6, sub: q3(3, 2, 1) });
    }
    // barbicha e o colar de contas
    if (meio()) for (const k of q3([-1, 0, 1], [0], [])) b.p('boca', K(0.03, 0.15, 5), mat4(k * 0.04, yb - 0.13 + Math.abs(k) * 0.03, bz(l, 0, yb - 0.06) + 0.005, 0, 1, 1, 0.7, Math.PI - 0.12, k * 0.15), 'cabelo');
    for (let k = 0, n = q3(15, 9, 5); k <= n; k++) { const a = -1.15 + 2.3 * k / n, y = 0.44 - 0.2 * Math.cos(a * 1.25), x = Math.sin(a) * 0.4, c = k === Math.round(n / 2); b.p('corpo', S(c ? 0.055 : 0.036 * gr(1.2, 1.7), 7, 5), mat4(x, y, bz(l, x, y) + (c ? 0.035 : 0.022)), c ? 'flVermelha' : 'madeira'); }
    // três pedras de rio, uma em cima da outra
    { const y0 = topoDe(l, 0, 0.12); b.p('asaE', S(0.15, 9, 6), mat4(0, y0 + 0.055, 0.12, 0.3, 1.1, 0.48, 0.95), 'rochaAlta').p('asaE', S(0.11, 8, 5), mat4(0.02, y0 + 0.165, 0.12, 1, 1.08, 0.5, 0.95), 'pedra').p('asaE', S(0.075, 8, 5), mat4(-0.01, y0 + 0.25, 0.125, 0.5, 1.05, 0.58, 0.95), 'rochaAlta'); if (meio()) { b.p('asaE', S(0.03, 6, 4), mat4(-0.01, y0 + 0.305, 0.125, 0, 1.4, 0.4, 1), 'lirio'); for (let k = 0; k < 5; k++) { const a = k * 1.2566; b.p('asaE', S(0.02, 5, 3), mat4(-0.01 + Math.sin(a) * 0.025, y0 + 0.327, 0.125 + Math.cos(a) * 0.025, a, 0.8, 0.8, 1.3, -0.4), 'petala'); } } }
  });
});
const _R = new THREE.Ray(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _h = new THREE.Vector3();
/** até onde a pele vem para a frente em (x, y), e até onde ela sobe em (x, z) */
function raio(l, o, d, i) { _R.origin.set(...o); _R.direction.set(...d); let m = -1e9; for (let k = 0; k < l.length; k += 9) { _a.fromArray(l, k); _b.fromArray(l, k + 3); _c.fromArray(l, k + 6); if (_R.intersectTriangle(_a, _b, _c, false, _h)) m = Math.max(m, i ? _h.y : _h.z); } return m; }
function bz(l, x, y) { const z = raio(l, [x, y, 5], [0, 0, -1], 0); return z < -9 ? 0.4 : z; }
function topoDe(l, x, z) { const y = raio(l, [x, 5, z], [0, -1, 0], 1); return y < -9 ? 0.8 : y; }

/** Pipoca: patinho explorador, de topete estourado feito pipoca, lupa e uma mochila maior que ele. ossos: asaD (a lupa), asaE */
export const pipoca = nivel(() => criarBicho({ corpo: [0, 0.08, 0], cabeca: [0, 0.38, 0.04], palpebra: [0, 0.54, 0.13], boca: [0, 0.465, 0.17], asaE: [-0.16, 0.31, 0.02], asaD: [0.16, 0.31, 0.02] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.86, 1, t)], [[0, 0.24, -0.27, 0.03, 0.03], [0, 0.18, -0.2, 0.11, 0.09], [0, 0.17, -0.06, 0.18, 0.13], [0, 0.22, 0.06, 0.18, 0.15], [0, 0.32, 0.09, 0.14, 0.13], [0, 0.4, 0.07, 0.115, 0.11]], (t, a, p) => (p.y < 0.13 ? 'papo' : 'bandeira'), { n: 12, sub: 2, cima: [0, 0.7, 0.7], n2: 7 });
  corpo(b, 'cabeca', [[0, 0.52, -0.14, 0.06, 0.06], [0, 0.53, -0.06, 0.165, 0.155], [0, 0.525, 0.06, 0.18, 0.165], [0, 0.5, 0.15, 0.13, 0.115], [0, 0.49, 0.19, 0.07, 0.06]], 'bandeira', { n: 12, sub: 2, n2: 7 });
  corpo(b, 'cabeca', [[0, 0.5, 0.15, 0.07, 0.04], [0, 0.485, 0.24, 0.078, 0.028], [0, 0.488, 0.32, 0.066, 0.02], [0, 0.488, 0.345, 0.03, 0.012]], 'casco', { n: 8, sub: q3(2, 2, 1) }); corpo(b, 'boca', [[0, 0.462, 0.15, 0.06, 0.028], [0, 0.45, 0.24, 0.064, 0.02], [0, 0.455, 0.31, 0.04, 0.012]], 'flVermelha', { n: 7, sub: 1 });
  if (perto()) for (const s of LADOS) b.p('cabeca', S(0.009, 5, 3), mat4(s * 0.025, 0.51, 0.265), 'cinto');
  for (const s of LADOS) {
    olho(b, s * 0.095, 0.55, 0.115, 0.066, 'bandeira', { giro: 0.45, iris: 'uniforme', pupila: 0.56, tamIris: 0.92, sup: 1.05, inf: -0.72, inclina: 0.04, borda: 'pelo', baixo: 'papo' }); if (perto()) sobrancelha(b, s, [s * 0.095, 0.55, 0.115], 0.066, [-0.3, 1.18], [0.8, 1.1], 0.014, 'casco', { n: 3, lisa: true });
    if (meio()) b.p('cabeca', S(0.03, 6, 4), mat4(s * 0.138, 0.475, 0.115, s * 1.0, 1, 0.75, 0.4), 'bochecha');
    vara(b, 'corpo', [s * 0.075, 0.11, 0.0], [s * 0.08, 0.02, 0.02], 0.018 * gr(1.2, 1.5), 0.016 * gr(1.2, 1.5), 'casco', 5); chapa(b, 'corpo', [[[s * 0.08 - 0.022, 0.016, -0.02], [s * 0.08 + 0.022, 0.016, -0.02], [s * 0.08 + 0.065, 0.012, 0.13], [s * 0.08 - 0.065, 0.012, 0.13]]], 'casco'); if (meio()) for (const k of [-1, 0, 1]) vara(b, 'corpo', [s * 0.08, 0.026, -0.01], [s * 0.08 + k * 0.055, 0.016, 0.14], 0.013, 0.01, 'casco', 4);
    corpo(b, s < 0 ? 'asaE' : 'asaD', s < 0 ? [[-0.15, 0.32, 0.04, 0.03, 0.05], [-0.225, 0.25, 0.01, 0.03, 0.085], [-0.255, 0.18, -0.06, 0.02, 0.06], [-0.26, 0.15, -0.14, 0.005, 0.008]] : [[0.15, 0.32, 0.05, 0.03, 0.05], [0.24, 0.3, 0.11, 0.03, 0.065], [0.28, 0.34, 0.2, 0.022, 0.045], [0.28, 0.38, 0.24, 0.01, 0.02]], (t) => (t > 0.6 ? 'casco' : 'bandeira'), { n: 7, sub: 2, n2: 5 });
  }
  // topete de pipoca: grãos estourados, com o miolo amarelo aparecendo
  for (const [x, y, z, r, c] of q3([[0, 0.72, -0.01, 0.062, 0], [0.065, 0.695, 0.01, 0.05, 0], [-0.065, 0.695, 0.0, 0.052, 0], [0.025, 0.695, 0.065, 0.045, 0], [-0.03, 0.7, -0.065, 0.048, 0], [0.035, 0.775, -0.01, 0.043, 0], [-0.03, 0.78, 0.015, 0.045, 0], [0.0, 0.745, 0.052, 0.026, 1], [0.062, 0.745, 0.028, 0.022, 1], [-0.07, 0.74, 0.03, 0.022, 1]], [[0, 0.72, -0.01, 0.075, 0], [0.065, 0.7, 0.01, 0.055, 0], [-0.065, 0.7, 0.0, 0.055, 0], [0, 0.78, 0, 0.055, 0]], [[0, 0.72, 0, 0.1, 0]])) b.p('cabeca', S(r, 7, 5), mat4(x, y, z), c ? 'casco' : 'nuvemViva');
  // mochila com cobertor enrolado, panelinha e mapa
  b.p('corpo', B(0.27, 0.29, 0.16), mat4(0, 0.32, -0.2, 0, 1, 1, 1, -0.12), 'musgo').p('corpo', B(0.285, 0.09, 0.175), mat4(0, 0.455, -0.215, 0, 1, 1, 1, -0.12), 'sebe').p('corpo', C(0.058, 0.058, 0.33, 9), mat4(0, 0.545, -0.225, 0, 1, 1, 1, 0, 1.57), 'flVermelha'); if (meio()) { for (const s of LADOS) b.p('corpo', C(0.062, 0.062, 0.025, 9), mat4(s * 0.09, 0.545, -0.225, 0, 1, 1, 1, 0, 1.57), 'madeira').p('corpo', C(0.03, 0.03, 0.012, 7), mat4(s * 0.166, 0.545, -0.225, 0, 1, 1, 1, 0, 1.57), 'flBranca'); b.p('corpo', B(0.17, 0.12, 0.05), mat4(0, 0.27, -0.295, 0, 1, 1, 1, -0.12), 'sebe').p('corpo', B(0.04, 0.03, 0.015), mat4(0, 0.31, -0.322), 'bandeira').p('corpo', C(0.026, 0.026, 0.26, 7), mat4(0.165, 0.42, -0.22, 0, 1, 1, 1, 0.1, -0.1), 'palha').p('corpo', C(0.06, 0.05, 0.05, 9), mat4(-0.17, 0.3, -0.21, 0, 1, 1, 1, 0, 1.57), 'rochaAlta');
    for (const s of LADOS) fio(b, 'corpo', [[s * 0.11, 0.43, -0.12], [s * 0.125, 0.41, 0.06], [s * 0.13, 0.31, 0.16], [s * 0.165, 0.2, 0.06]], 0.016, 'madeira', 4); }
  // colar com a concha preferida
  if (meio()) { chapa(b, 'corpo', [-2, -1, 0, 1].map((k) => [[0, 0.2, 0.225], [k * 0.026, 0.275 - Math.abs(k) * 0.012, 0.232], [(k + 1) * 0.026, 0.275 - Math.abs(k + 1) * 0.012, 0.232]]), 'conchaPele'); for (const k of [-1, 0, 1]) vara(b, 'corpo', [0, 0.2, 0.232], [k * 0.026, 0.27 - Math.abs(k) * 0.012, 0.24], 0.005, 0.007, 'flRosa', 3); fio(b, 'corpo', [[-0.1, 0.38, 0.13], [0, 0.285, 0.23], [0.1, 0.38, 0.13]], 0.007, 'lustro', 4); }
  // a lupa
  vara(b, 'asaD', [0.28, 0.3, 0.24], [0.285, 0.44, 0.25], 0.016 * gr(), 0.013 * gr(), 'taboa', 6); b.p('asaD', T(0.075, 0.014 * gr(), 14), mat4(0.29, 0.52, 0.255, 0.15), 'flAmarela').p('asaD', C(0.07, 0.07, 0.01, 12), mat4(0.29, 0.52, 0.253, 0.15, 1, 1, 1, 1.57), 'agua'); if (perto()) b.p('asaD', B(0.012, 0.05, 0.006), mat4(0.268, 0.535, 0.264, 0.15, 1, 1, 1, 0, -0.6), 'lustro');
}));

/** Capitã Lara: cabra-montês de capacete com lanterna, corda no ombro e piqueta. Queixo sempre para cima. ossos: bracoD (piqueta), bracoE (mão na cintura), asaE e asaD (orelhas) */
export const lara = nivel(() => criarBicho({ cabeca: [0, 0.98, 0.03], palpebra: [0, 1.17, 0.12], boca: [0, 1.03, 0.24], bracoD: [0.16, 0.85, 0.04], bracoE: [-0.16, 0.85, 0.04], asaE: [-0.11, 1.17, -0.02], asaD: [0.11, 1.17, -0.02], pai: { asaE: 'cabeca', asaD: 'cabeca' } }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.74, 1, t)], [[0, 0.38, -0.02, 0.13, 0.13], [0, 0.46, -0.01, 0.185, 0.175], [0, 0.62, 0.01, 0.185, 0.175], [0, 0.78, 0.03, 0.175, 0.16], [0, 0.91, 0.03, 0.13, 0.125], [0, 1.02, 0.02, 0.1, 0.105], [0, 1.12, 0.0, 0.095, 0.1]], (t, a, p) => (p.y < 0.56 ? 'uniforme' : 'pelugem'), { n: 12, sub: 2, cima: [0, 0, 1], n2: 7 });
  corpo(b, 'cabeca', [[0, 1.16, -0.14, 0.05, 0.05], [0, 1.175, -0.05, 0.125, 0.12], [0, 1.16, 0.06, 0.13, 0.12], [0, 1.115, 0.17, 0.096, 0.088], [0, 1.075, 0.27, 0.076, 0.068], [0, 1.06, 0.325, 0.056, 0.052], [0, 1.058, 0.34, 0.035, 0.032]], (t, a) => (t > 0.62 && Math.sin(a) > -0.4 ? 'pelugemNoite' : 'pelugem'), { n: 12, sub: 2, n2: 7 });
  if (meio()) { for (const s of LADOS) b.p('cabeca', S(0.013, 6, 4), mat4(s * 0.03, 1.08, 0.338, s * 0.4, 1.4, 0.7, 0.6), 'cinto'); vara(b, 'cabeca', [0, 1.075, 0.345], [0, 1.04, 0.34], 0.006, 0.006, 'cinto', 3); riso(b, 1.035, 0.335, 0.058, 0.0075, 'cinto', 0.022, 'cabeca', 0.05); b.p('boca', S(0.035, 6, 4), mat4(0, 1.02, 0.29, 0, 1.1, 0.7, 0.9), 'boca'); }
  corpo(b, 'boca', [[0, 1.02, 0.25, 0.03, 0.03], [0, 0.95, 0.265, 0.034, 0.028], [0, 0.88, 0.25, 0.004, 0.004]], 'cabelo', { n: 6, sub: q3(2, 1, 1), cima: [0, 0, 1] });   // cavanhaque
  for (const s of LADOS) {
    olho(b, s * 0.082, 1.182, 0.1, 0.057, 'pelugem', { giro: 0.6, iris: 'bandeira', pupila: 0.42, forma: [1.45, 0.66], sup: 0.6, inf: -0.6, inclina: 0.16, borda: 'escuro', cilios: 2 }); if (meio()) sobrancelha(b, s, [s * 0.082, 1.182, 0.1], 0.057, [-0.6, 0.72], [0.9, 1.08], 0.018, 'pedra', { n: 3, lisa: true });
    if (perto()) b.p('cabeca', S(0.026, 6, 4), mat4(s * 0.1, 1.105, 0.125, s * 0.9, 1, 0.75, 0.4), 'bochecha');
    // chifres curvos para trás, com anéis
    corpo(b, 'cabeca', [[s * 0.065, 1.27, 0.0, 0.036, 0.042], [s * 0.085, 1.42, -0.04, 0.033, 0.038], [s * 0.12, 1.52, -0.16, 0.026, 0.03], [s * 0.15, 1.5, -0.3, 0.017, 0.02], [s * 0.16, 1.41, -0.38, 0.004, 0.004]].map((q) => [q[0], q[1], q[2], q[3] * gr(1.1, 1.35), q[4] * gr(1.1, 1.35)]), (t) => (Math.floor(t * 12) % 3 === 2 && !Q ? 'pelo' : 'palha'), { n: 7, sub: q3(3, 2, 1), n2: 5 });
    corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.1, 1.17, -0.03, 0.03, 0.025], [s * 0.19, 1.165, -0.04, 0.045, 0.018], [s * 0.27, 1.11, -0.03, 0.03, 0.012], [s * 0.3, 1.075, -0.02, 0.004, 0.004]], (t, a) => (Math.sin(a) < 0 ? 'bochecha' : 'pelugem'), { n: 6, sub: q3(2, 1, 1), cima: [0, 1, 0.3] });
    // pernas de escalar: coxa forte, canela fina, casco preto
    corpo(b, 'corpo', [[s * 0.09, 0.46, 0.0, 0.1, 0.11], [s * 0.105, 0.33, 0.02, 0.085, 0.095], [s * 0.105, 0.2, -0.03, 0.05, 0.055], [s * 0.105, 0.07, 0.01, 0.042, 0.045]], (t) => (t < 0.4 ? 'uniforme' : 'pelugem'), { n: 8, sub: 2, cima: [0, 0, 1], n2: 5 }); b.p('corpo', C(0.047, 0.066, 0.085, 8), mat4(s * 0.105, 0.043, 0.02, 0, 1, 1, 1.15), 'escuro'); if (perto()) b.p('corpo', B(0.012, 0.075, 0.02), mat4(s * 0.105, 0.043, 0.088), 'preto').p('corpo', T(0.085, 0.014, 10), mat4(s * 0.105, 0.31, 0.015, 0, 1, 1, 1, 1.45), 'flVermelha');
  }
  corpo(b, 'bracoD', [[0.14, 0.86, 0.03, 0.07, 0.07], [0.27, 0.78, 0.06, 0.055, 0.055], [0.33, 0.86, 0.16, 0.042, 0.042], [0.335, 0.94, 0.2, 0.04, 0.04]], (t) => (t > 0.8 ? 'escuro' : 'pelugem'), { n: 7, sub: 2 }); corpo(b, 'bracoE', [[-0.14, 0.86, 0.03, 0.07, 0.07], [-0.3, 0.74, 0.0, 0.055, 0.055], [-0.26, 0.61, 0.06, 0.042, 0.042], [-0.18, 0.57, 0.1, 0.04, 0.04]], (t) => (t > 0.8 ? 'escuro' : 'pelugem'), { n: 7, sub: 2 });
  corpo(b, 'corpo', [[0, 0.5, -0.17, 0.045, 0.045], [0, 0.6, -0.23, 0.05, 0.05], [0, 0.67, -0.22, 0.005, 0.005]], 'cabelo', { n: 6, sub: 1, cima: [1, 0, 0] });   // rabinho em pé
  // capacete, lanterna, corda e cinto de mosquetões
  b.p('cabeca', cupula(0.15, 12, 5, 1.5), mat4(0, 1.205, -0.01, 0, 1, 0.98, 1.08, -0.12), 'flVermelha').p('cabeca', C(0.158, 0.168, 0.02, 13), mat4(0, 1.222, -0.005, 0, 1, 1, 1.12, -0.1), 'flVermelha').p('cabeca', C(0.034, 0.042, 0.045, 9), mat4(0, 1.275, 0.14, 0, 1, 1, 1, 1.35), 'rochaAlta').p('cabeca', C(0.03, 0.03, 0.012, 8), mat4(0, 1.281, 0.166, 0, 1, 1, 1, 1.35), 'lanterna'); if (meio()) b.p('cabeca', B(0.05, 0.012, 0.25), mat4(0, 1.352, -0.03, 0, 1, 1, 1, -0.12), 'lustro');
  for (const k of q3([0, 1, 2], [0, 1], [0])) b.p('corpo', T(0.235 - k * 0.012, 0.02 * gr(1.2, 1.8), 16), mat4(0.0, 0.73 + k * 0.034, 0.02, 0, 0.98, 0.82, 1, 1.5, 0.0).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0, 0)).premultiply(new THREE.Matrix4().makeTranslation(0, 0.72, 0).multiply(new THREE.Matrix4().makeRotationZ(-0.72)).multiply(new THREE.Matrix4().makeTranslation(0, -0.72, 0))), k % 2 ? 'casco' : 'bandeira');
  b.p('corpo', T(0.185, 0.02 * gr(), 14), mat4(0, 0.565, 0.0, 0, 1, 0.95, 1, 1.57), 'cinto'); if (perto()) for (const [a, c] of [[-0.75, 'flAmarela'], [0.15, 'rochaAlta'], [0.7, 'gota']]) b.p('corpo', T(0.032, 0.009, 10), mat4(Math.sin(a) * 0.2, 0.52, Math.cos(a) * 0.19, a, 0.8, 1.25, 1), c);
  // piqueta: cabo de madeira, pico de um lado, enxó do outro
  vara(b, 'bracoD', [0.335, 0.72, 0.18], [0.345, 1.3, 0.24], 0.02 * gr(), 0.017 * gr(), 'madeira', 6); if (meio()) b.p('bracoD', C(0.024, 0.024, 0.06, 7), mat4(0.336, 0.755, 0.183), 'gota'); corpo(b, 'bracoD', [[0.345, 1.29, 0.42, 0.006, 0.006], [0.345, 1.325, 0.33, 0.02, 0.02], [0.345, 1.33, 0.24, 0.026, 0.028], [0.345, 1.31, 0.15, 0.032, 0.018], [0.345, 1.275, 0.08, 0.042, 0.008]], 'rochaAlta', { n: 6, sub: q3(2, 1, 1) });
}));

/** Tio Otto: peixe-boi mergulhador, calmo de dar sono, de máscara na testa e snorkel. ossos: asaE (cauda), bracoE e bracoD (nadadeiras) */
export const otto = nivel(() => criarBicho({ cabeca: [0, 0.78, 0.08], palpebra: [0, 0.97, 0.16], boca: [0, 0.775, 0.34], asaE: [0, 0.14, -0.25], bracoE: [-0.27, 0.6, 0.12], bracoD: [0.27, 0.6, 0.12] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.78, 1, t)], [[0, 0.02, -0.05, 0.23, 0.24], [0, 0.14, -0.04, 0.35, 0.33], [0, 0.36, 0, 0.365, 0.325], [0, 0.58, 0.05, 0.305, 0.265], [0, 0.76, 0.08, 0.235, 0.2], [0, 0.88, 0.07, 0.2, 0.17]], (t, a, p) => (p.z > 0.12 && Math.hypot(p.x * 1.25, (p.y - 0.4) * 0.95) < 0.235 ? 'flBranca' : 'girinoPele'), { n: 14, sub: 3, cima: [0, 0, 1], n1: 11, n2: 7 });   // a mancha clara do peito: só o peixe-boi da Amazônia tem
  corpo(b, (t) => ['asaE', suave(0, 0.35, t)], [[0, 0.18, -0.16, 0.27, 0.16], [0, 0.11, -0.44, 0.17, 0.085], [0, 0.075, -0.6, 0.14, 0.05], [0, 0.07, -0.76, 0.25, 0.038], [0, 0.07, -0.94, 0.265, 0.032], [0, 0.07, -1.08, 0.13, 0.02]], 'girinoPele', { n: 10, sub: 2, n2: 6 });   // cauda de remo
  corpo(b, 'cabeca', [[0, 0.93, -0.15, 0.09, 0.09], [0, 0.945, -0.04, 0.2, 0.17], [0, 0.93, 0.1, 0.215, 0.178], [0, 0.88, 0.24, 0.19, 0.155], [0, 0.84, 0.35, 0.175, 0.13], [0, 0.83, 0.41, 0.15, 0.108], [0, 0.83, 0.43, 0.1, 0.07]], 'girinoPele', { n: 13, sub: 2, n2: 7 });
  // beiçola em duas almofadas, com bigodinho de cerdas
  for (const s of LADOS) {
    b.p('cabeca', S(0.082, 8, 6), mat4(s * 0.07, 0.815, 0.395, 0, 1.05, 0.85, 0.72), 'nuvemSeca'); if (perto()) { b.p('cabeca', S(0.018, 6, 4), mat4(s * 0.04, 0.925, 0.418, 0, 1.2, 0.8, 0.6), 'cinto'); for (const [x, y] of [[0.05, 0.84], [0.1, 0.845], [0.075, 0.8], [0.12, 0.805], [0.045, 0.79]]) vara(b, 'cabeca', [s * x, y, 0.45], [s * (x * 1.35 + 0.01), y - 0.035, 0.5], 0.004, 0.002, 'lustro', 3); }
    olho(b, s * 0.13, 1.0, 0.2, 0.066, 'girinoPele', { giro: 0.5, iris: 'casco', pupila: 0.56, tamIris: 0.92, sup: 0.42, inf: -0.5, inclina: -0.18, borda: 'escuro', olheira: 'escuro' });
    if (meio()) { if (perto()) sobrancelha(b, s, [s * 0.13, 1.0, 0.2], 0.066, [-0.4, 0.95], [0.9, 0.72], 0.018, 'escuro', { n: 3, lisa: true }); b.p('cabeca', S(0.036, 6, 4), mat4(s * 0.19, 0.865, 0.24, s * 1.1, 1, 0.75, 0.4), 'bochecha'); }
    corpo(b, s < 0 ? 'bracoE' : 'bracoD', [[s * 0.25, 0.62, 0.1, 0.09, 0.07], [s * 0.4, 0.5, 0.18, 0.1, 0.05], [s * 0.47, 0.34, 0.26, 0.1, 0.042], [s * 0.46, 0.22, 0.31, 0.06, 0.03], [s * 0.44, 0.17, 0.33, 0.01, 0.01]], 'girinoPele', { n: 8, sub: 2, n2: 5 }); if (perto()) for (const k of [-1, 0, 1]) b.p(s < 0 ? 'bracoE' : 'bracoD', S(0.016, 5, 3), mat4(s * 0.465 + k * 0.035, 0.205 + Math.abs(k) * 0.01, 0.345), 'nuvemViva');   // unhas
  }
  if (meio()) { riso(b, 0.752, 0.43, 0.115, 0.01, 'cinto', 0.03, 'cabeca', 0.06); b.p('boca', S(0.075, 7, 4), mat4(0, 0.748, 0.36, 0, 1.15, 0.5, 0.85), 'boca'); }
  // máscara levantada na testa: tira de borracha, aro amarelo, vidro com brilho; snorkel do lado
  { const M = (x, y, z, ...r) => mat4(0, 1.13, 0.06, 0, 1, 1, 1, -0.5).multiply(mat4(x, y, z, ...r)); b.p('cabeca', B(0.31, 0.15, 0.06), M(0, 0, 0.02), 'flAmarela').p('cabeca', B(0.25, 0.095, 0.02), M(0, 0.004, 0.05), 'agua'); if (meio()) b.p('cabeca', B(0.05, 0.05, 0.04), M(0, -0.055, 0.05), 'flAmarela'); if (perto()) b.p('cabeca', B(0.02, 0.07, 0.006), M(-0.08, 0.005, 0.062, 0, 1, 1, 1, 0, -0.5), 'lustro').p('cabeca', B(0.01, 0.05, 0.006), M(-0.05, 0.005, 0.062, 0, 1, 1, 1, 0, -0.5), 'lustro');
    b.p('cabeca', T(0.198, 0.017 * gr(), 15), mat4(0, 1.02, -0.005, 0, 1, 0.92, 1, 1.15), 'escuro'); fio(b, 'cabeca', [[0.19, 0.9, 0.24], [0.255, 0.92, 0.12], [0.255, 1.08, 0.02], [0.245, 1.34, -0.03]], 0.024 * gr(), 'flVermelha', 7); if (meio()) b.p('cabeca', C(0.028, 0.028, 0.05, 7), mat4(0.245, 1.35, -0.032), 'bandeira'); }
  // cinto de chumbos e a bolsinha de achados, com uma moeda antiga aparecendo
  b.p('corpo', T(0.365, 0.026 * gr(), 18), mat4(0, 0.21, -0.025, 0, 1, 0.94, 1, 1.57), 'escuro'); for (const a of q3([-0.75, -0.3, 0.75, 1.2], [-0.6, 0.8], [])) b.p('corpo', B(0.075, 0.07, 0.04), mat4(Math.sin(a) * 0.385, 0.21, -0.025 + Math.cos(a) * 0.365, a), 'rochaAlta');
  b.p('corpo', S(0.085, 8, 6), mat4(0.09, 0.16, 0.36, 0.2, 1, 1.05, 0.7), 'madeira'); if (meio()) b.p('corpo', T(0.05, 0.012, 10), mat4(0.09, 0.235, 0.36, 0, 1, 1, 0.8, 1.57), 'flVermelha').p('corpo', C(0.042, 0.042, 0.014, 10), mat4(0.105, 0.262, 0.365, 0.2, 1, 1, 1, 1.45), 'flAmarela');
}));
