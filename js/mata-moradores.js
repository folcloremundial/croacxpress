// Moradores da Mata do Bosque: Luana (lebre das estrelas), Mestre Toupeira, Seu Martim (martim-pescador) e Seu Mico (mico-leão-dourado).
// Mesmas ferramentas e mesmos três níveis de detalhe dos moradores dos outros mapas (moldes.js). Rosto livre: nada passa na frente dos olhos.
import * as THREE from 'three';
import { mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { Q, q3, S, B, C, K, T, gr, suave, vara, corpo, fio, carta, riso, olho, nivel, sobrancelha } from './moldes.js';

/** Luana: lebre comprida de orelhas altas, xale de noite com estrelas. ossos: asaE e asaD (orelhas), bracoE (carta), bracoD */
export const luana = nivel(() => criarBicho({ cabeca: [0, 0.86, 0.03], palpebra: [0, 1.06, 0.2], boca: [0, 0.945, 0.24], bracoE: [-0.16, 0.7, 0.08], bracoD: [0.16, 0.7, 0.08], asaE: [-0.06, 1.18, -0.02], asaD: [0.06, 1.18, -0.02] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.88, 1, t)], [[0, 0.1, -0.03, 0.17, 0.17], [0, 0.22, -0.03, 0.225, 0.22], [0, 0.4, 0, 0.195, 0.185], [0, 0.6, 0.02, 0.165, 0.15], [0, 0.76, 0.03, 0.13, 0.12], [0, 0.88, 0.03, 0.09, 0.09]], (t, a) => (Math.sin(a) > 0.55 && t < 0.75 ? 'nuvemViva' : 'papo'), { n: 11, sub: 2, cima: [0, 0, 1] });
  corpo(b, 'cabeca', [[0, 1.02, -0.17, 0.06, 0.06], [0, 1.04, -0.08, 0.15, 0.145], [0, 1.03, 0.05, 0.17, 0.155], [0, 0.99, 0.17, 0.12, 0.105], [0, 0.965, 0.245, 0.06, 0.055]], (t, a) => (t > 0.5 && Math.sin(a) < 0.1 ? 'nuvemViva' : 'papo'), { n: 12, sub: 2 });
  for (const s of [-1, 1]) {
    const o = s < 0 ? 'asaE' : 'asaD';   // a orelha: concha comprida, rosa por dentro e pontinha escura
    corpo(b, o, [[s * 0.06, 1.13, -0.02, 0.035, 0.03], [s * 0.085, 1.28, -0.03, 0.07, 0.032], [s * 0.115, 1.46, -0.055, 0.075, 0.03], [s * 0.14, 1.62, -0.09, 0.05, 0.022], [s * 0.15, 1.71, -0.115, 0.008, 0.008]], (t, a) => (t > 0.78 ? 'pelo' : Math.sin(a) > 0.2 && t > 0.12 ? 'bochecha' : 'papo'), { n: 8, sub: 2, cima: [0, 0, 1] });
    olho(b, s * 0.1, 1.065, 0.125, 0.066, 'papo', { giro: 0.62, iris: 'brilho', pupila: 0.46, tamIris: 0.86, sup: 0.72, inf: -0.66, inclina: 0.06, borda: 'pelo', baixo: 'papo', cilios: 3 });
    if (!Q) sobrancelha(b, s, [s * 0.1, 1.065, 0.125], 0.066, [0.1, 0.95], [0.98, 1.12], 0.012, 'pelo', { n: 3, lisa: true });
    if (Q < 2) { b.p('cabeca', S(0.036, 6, 4), mat4(s * 0.115, 0.985, 0.165, s * 0.8, 1, 0.65, 0.4), 'bochecha'); for (const k of [-1, 0, 1]) vara(b, 'cabeca', [s * 0.045, 0.97 + k * 0.008, 0.262], [s * 0.2, 0.975 + k * 0.03, 0.225], 0.0045, 0.002, 'nuvemViva', 3); }
    // patas: coxa redonda e pé comprido
    b.p('corpo', S(0.13, 9, 6), mat4(s * 0.145, 0.17, 0.03, 0, 0.85, 1.05, 1.2), 'papo'); corpo(b, 'corpo', [[s * 0.15, 0.05, -0.06, 0.045, 0.04], [s * 0.155, 0.05, 0.1, 0.055, 0.045], [s * 0.165, 0.04, 0.27, 0.05, 0.036], [s * 0.168, 0.035, 0.33, 0.012, 0.012]], 'nuvemViva', { n: 7, sub: 1 });
  }
  b.p('corpo', S(0.085, 8, 5), mat4(0, 0.2, -0.27), 'nuvemViva'); b.p('cabeca', S(0.026, 6, 4), mat4(0, 0.99, 0.292, 0, 1.25, 0.8, 0.7), 'petala');
  if (Q < 2) { riso(b, 0.942, 0.268, 0.032, 0.006, 'pelo', 0.014, 'cabeca', 0.02); for (const s of [-1, 1]) b.p('cabeca', B(0.02, 0.034, 0.012), mat4(s * 0.0115, 0.925, 0.262), 'nuvemViva'); b.p('boca', S(0.034, 6, 4), mat4(0, 0.93, 0.24, 0, 1, 0.9, 0.7), 'boca'); }
  // o xale de noite: meia capa dos ombros até a cintura, com barra clara e estrelas costuradas
  corpo(b, 'corpo', [[0, 0.45, -0.005, 0.235, 0.215], [0, 0.6, 0.01, 0.2, 0.185], [0, 0.73, 0.025, 0.155, 0.145], [0, 0.82, 0.03, 0.105, 0.1]], (t) => (t < 0.12 ? 'lanterna' : 'asaMar'), { n: 11, sub: 2, cima: [0, 0, 1] }); b.p('corpo', S(0.036, 7, 5), mat4(0, 0.765, 0.17, 0, 1, 1, 0.6), 'lanterna');
  if (!Q) for (const [a, y] of [[0.7, 0.58], [-0.6, 0.66], [2.4, 0.6], [-2.2, 0.57], [3.3, 0.7]]) { const r = 0.245 - (y - 0.45) * 0.32; for (const g of [0, 0.785]) b.p('corpo', B(0.036, 0.036, 0.01), mat4(Math.sin(a) * r, y, Math.cos(a) * r, a, 1, 1, 1, 0, g), 'lanterna'); }
  fio(b, 'bracoE', [[-0.17, 0.68, 0.08], [-0.25, 0.53, 0.14], [-0.17, 0.47, 0.27]], 0.042, 'papo', 6); fio(b, 'bracoD', [[0.17, 0.68, 0.08], [0.26, 0.54, 0.12], [0.2, 0.44, 0.24]], 0.042, 'papo', 6); for (const [o, x, y, z] of [['bracoE', -0.16, 0.465, 0.285], ['bracoD', 0.195, 0.435, 0.255]]) b.p(o, S(0.05, 7, 5), mat4(x, y, z), 'nuvemViva');
  carta(b, 'bracoE', mat4(-0.13, 0.52, 0.32, 0.1, 1, 1, 1, -0.3, 0.15), 1.1);
  // luazinha prendendo a franja, entre as orelhas
  if (Q < 2) b.p('cabeca', T(0.045, 0.013, 9, 4.1), mat4(0.0, 1.21, 0.07, 0, 1, 1, 1, -0.35, 1.1), 'lanterna');
}));

/** Mestre Toupeira: redondo, mãos de pá, capacete de lata com lampião. ossos: bracoE, bracoD (picareta) */
export const toupeira = nivel(() => criarBicho({ cabeca: [0, 0.56, 0.05], palpebra: [0, 0.72, 0.28], boca: [0, 0.585, 0.3], bracoE: [-0.27, 0.46, 0.1], bracoD: [0.27, 0.46, 0.1] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.55, 0.85, t)], [[0, 0.05, 0, 0.2, 0.2], [0, 0.16, 0, 0.31, 0.29], [0, 0.34, 0.01, 0.335, 0.31], [0, 0.52, 0.03, 0.29, 0.275], [0, 0.68, 0.05, 0.225, 0.22], [0, 0.8, 0.05, 0.1, 0.1]], (t, a) => (Math.sin(a) > 0.62 && t < 0.52 ? 'bochecha' : 'peloNoite'), { n: 13, sub: 2, cima: [0, 0, 1] });
  // focinho comprido que termina na estrelinha rosa do nariz
  corpo(b, 'cabeca', [[0, 0.65, 0.16, 0.13, 0.12], [0, 0.645, 0.3, 0.095, 0.085], [0, 0.65, 0.42, 0.05, 0.046]], (t, a) => (Math.sin(a) < -0.1 ? 'bochecha' : 'peloNoite'), { n: 9, sub: 2 }); b.p('cabeca', S(0.052, 8, 5), mat4(0, 0.655, 0.465, 0, 1.1, 0.9, 0.7), 'petala'); if (Q < 2) for (let k = 0; k < q3(9, 6, 0); k++) { const a = k / q3(9, 6, 1) * 6.283; vara(b, 'cabeca', [Math.cos(a) * 0.035, 0.655 + Math.sin(a) * 0.03, 0.475], [Math.cos(a) * 0.078, 0.655 + Math.sin(a) * 0.068, 0.492], 0.014, 0.008, 'petala', 4); }
  for (const s of [-1, 1]) {
    olho(b, s * 0.115, 0.735, 0.235, 0.04, 'peloNoite', { giro: 0.45, iris: 'casco', pupila: 0.6, tamIris: 0.9, sup: 0.5, inf: -0.5, inclina: -0.08, borda: 'escuro', baixo: 'peloNoite', olheira: 'bochecha' }); if (!Q) sobrancelha(b, s, [s * 0.115, 0.735, 0.235], 0.05, [-0.4, 1.05], [1.0, 0.9], 0.018, 'nuvemSeca', { n: 4 });
    if (!Q) for (const k of [-1, 1]) vara(b, 'cabeca', [s * 0.06, 0.63, 0.37], [s * 0.22, 0.62 + k * 0.03, 0.35], 0.005, 0.002, 'nuvemSeca', 3);
    // mãos de pá, com unhas claras
    const o = s < 0 ? 'bracoE' : 'bracoD'; fio(b, o, [[s * 0.28, 0.46, 0.08], [s * 0.37, 0.36, 0.17]], 0.07, 'peloNoite', 6); b.p(o, S(0.11, 9, 6), mat4(s * 0.38, 0.33, 0.23, s * -0.3, 1, 0.62, 1.05, 0.4), 'bochecha'); for (let k = 0; k < q3(5, 4, 3); k++) { const u = k / (q3(5, 4, 3) - 1) - 0.5; vara(b, o, [s * 0.38 + u * 0.15, 0.315, 0.3], [s * 0.37 + u * 0.24, 0.27, 0.39 - Math.abs(u) * 0.07], 0.021 * gr(1.1, 1.3), 0.005, 'nuvemViva', 4); }
    corpo(b, 'corpo', [[s * 0.13, 0.05, -0.02, 0.07, 0.05], [s * 0.15, 0.045, 0.14, 0.085, 0.05], [s * 0.16, 0.035, 0.29, 0.05, 0.032]], 'bochecha', { n: 7, sub: 1 }); vara(b, 'corpo', [s * 0.15, 0.62, -0.13], [s * 0.21, 0.24, 0.24], 0.022, 0.022, 'madeira', 4);   // suspensório
  }
  // calça de brim com bolso
  corpo(b, 'corpo', [[0, 0.055, 0, 0.225, 0.22], [0, 0.17, 0, 0.325, 0.303], [0, 0.29, 0.01, 0.345, 0.32]], (t) => (t > 0.86 ? 'madeira' : 'uniforme'), { n: 13, sub: 2, cima: [0, 0, 1] }); if (Q < 2) { b.p('corpo', B(0.16, 0.11, 0.02), mat4(0, 0.2, 0.313, 0, 1, 1, 1, -0.08), 'gota'); carta(b, 'corpo', mat4(0.01, 0.255, 0.322, 0, 1, 1, 1, -0.05, 0.12), 0.8); }
  // capacete de lata com lampião
  b.p('cabeca', new THREE.SphereGeometry(0.225, q3(11, 8, 6), 4, 0, 6.2832, 0, 1.45), mat4(0, 0.805, 0.01, 0, 1, 0.86, 1, -0.22), 'lanterna').p('cabeca', C(0.265, 0.265, 0.022, 13), mat4(0, 0.825, 0.0, 0, 1, 1, 1, -0.22), 'bandeira'); b.p('cabeca', C(0.06, 0.07, 0.07, 8), mat4(0, 0.945, 0.17, 0, 1, 1, 1, 1.1), 'pedra').p('cabeca', S(0.05, 7, 4), mat4(0, 0.965, 0.205, 0, 1, 1, 0.5), 'lustro');
  // picareta no ombro
  vara(b, 'bracoD', [0.4, 0.1, 0.32], [0.46, 0.92, 0.12], 0.022 * gr(1.1, 1.5), 0.02 * gr(1.1, 1.5), 'madeira', 5); vara(b, 'bracoD', [0.455, 0.88, 0.13], [0.45, 0.8, 0.36], 0.034, 0.008, 'pedra', 5); vara(b, 'bracoD', [0.455, 0.88, 0.13], [0.47, 0.84, -0.12], 0.034, 0.008, 'pedra', 5);
  if (Q < 2) { riso(b, 0.578, 0.345, 0.05, 0.007, 'escuro', 0.016); b.p('boca', S(0.04, 6, 4), mat4(0, 0.565, 0.31, 0, 1.1, 0.8, 0.7), 'boca'); for (const s of [-1, 1]) b.p('cabeca', B(0.022, 0.034, 0.012), mat4(s * 0.012, 0.558, 0.352), 'nuvemViva'); }
}));

/** Seu Martim: martim-pescador de topete e bico enorme, colete e vara de pescar. ossos: asaE e asaD, boca (bico de baixo), bracoE (vara de pescar) */
export const martim = nivel(() => criarBicho({ corpo: [0, 0.02, 0], cabeca: [0, 0.62, 0.05], palpebra: [0, 0.8, 0.12], boca: [0, 0.7, 0.2], asaE: [-0.15, 0.5, 0.02], asaD: [0.15, 0.5, 0.02], bracoE: [-0.2, 0.36, 0.12] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.8, 1, t)], [[0, 0.08, -0.14, 0.06, 0.05], [0, 0.17, -0.06, 0.16, 0.15], [0, 0.32, 0, 0.19, 0.185], [0, 0.48, 0.03, 0.165, 0.16], [0, 0.6, 0.05, 0.13, 0.13]], (t, a) => (Math.sin(a) > 0.15 ? 'papo' : 'gota'), { n: 11, sub: 2, cima: [0, 0, 1] });
  corpo(b, 'cabeca', [[0, 0.75, -0.17, 0.05, 0.05], [0, 0.775, -0.08, 0.155, 0.145], [0, 0.77, 0.05, 0.17, 0.155], [0, 0.745, 0.16, 0.11, 0.1], [0, 0.735, 0.215, 0.07, 0.062]], (t, a) => (Math.sin(a) < -0.5 ? 'nuvemViva' : t > 0.55 && Math.sin(a) < 0.35 ? 'papo' : 'gota'), { n: 11, sub: 2 });
  corpo(b, 'cabeca', [[0, 0.75, 0.18, 0.066, 0.05], [0, 0.745, 0.36, 0.045, 0.038], [0, 0.735, 0.55, 0.026, 0.024], [0, 0.72, 0.7, 0.005, 0.005]], 'escuro', { n: 6, sub: q3(2, 1, 1) }); corpo(b, 'boca', [[0, 0.7, 0.17, 0.058, 0.036], [0, 0.7, 0.36, 0.036, 0.026], [0, 0.705, 0.62, 0.005, 0.006]], 'casco', { n: 6, sub: 1 });
  b.p('cabeca', T(0.125, 0.042, 12), mat4(0, 0.645, 0.05, 0, 1.05, 1, 1, 1.45), 'nuvemViva');   // gola branca
  for (let k = 0; k < q3(6, 4, 3); k++) { const u = k / (q3(6, 4, 3) - 1); vara(b, 'cabeca', [0, 0.9 - u * 0.05, 0.04 - u * 0.16], [(k % 2 - 0.5) * 0.05, 1.03 - u * 0.12, -0.1 - u * 0.21], 0.034 * gr(1.1, 1.4), 0.005, k % 2 ? 'agua' : 'gota', 4); }   // topete para trás
  for (const s of [-1, 1]) {
    olho(b, s * 0.108, 0.81, 0.12, 0.062, 'gota', { giro: 0.68, iris: 'casco', pupila: 0.56, tamIris: 0.84, sup: 0.7, inf: -0.7, inclina: -0.1, borda: 'escuro', baixo: 'papo' }); if (Q < 2) b.p('cabeca', S(0.03, 6, 4), mat4(s * 0.075, 0.795, 0.205, s * 0.5, 1, 0.8, 0.45), 'nuvemViva');
    corpo(b, s < 0 ? 'asaE' : 'asaD', [[s * 0.15, 0.52, 0.03, 0.03, 0.05], [s * 0.21, 0.42, 0, 0.04, 0.13], [s * 0.195, 0.29, -0.11, 0.036, 0.12], [s * 0.1, 0.15, -0.26, 0.006, 0.02]], (t, a) => (t > 0.55 ? 'uniforme' : Math.sin(a) < -0.2 ? 'agua' : 'gota'), { n: 7, sub: 2 });
    vara(b, 'corpo', [s * 0.07, 0.17, 0.0], [s * 0.075, 0.02, 0.02], 0.02 * gr(1.2, 1.7), 0.017 * gr(1.2, 1.7), 'flVermelha', 5); for (const [a, l] of Q > 1 ? [[0, 0.12]] : [[-0.5, 0.11], [0, 0.13], [0.5, 0.11], [3.14, 0.07]]) vara(b, 'corpo', [s * 0.075, 0.015, 0.02], [s * 0.075 + Math.sin(a) * l, 0.01, 0.02 + Math.cos(a) * l], 0.015 * gr(), 0.008 * gr(), 'flVermelha', 4);
    corpo(b, 'corpo', [[s * 0.03, 0.12, -0.16, 0.035, 0.02], [s * 0.035, 0.07, -0.28, 0.04, 0.014], [s * 0.04, 0.035, -0.37, 0.02, 0.006]], 'uniforme', { n: 5, sub: 1 });
    // colete aberto, de bolso com carta
    corpo(b, 'corpo', [[s * 0.115, 0.19, 0.055, 0.075, 0.125], [s * 0.118, 0.34, 0.075, 0.075, 0.13], [s * 0.095, 0.5, 0.075, 0.06, 0.105]], (t) => (t < 0.14 ? 'cinto' : 'madeira'), { n: 7, sub: 1, cima: [0, 0, 1] });
  }
  if (Q < 2) { b.p('corpo', B(0.075, 0.07, 0.02), mat4(0.115, 0.29, 0.208), 'cinto'); carta(b, 'corpo', mat4(0.115, 0.335, 0.206, 0, 1, 1, 1, -0.05, 0.15), 0.5); for (const y of [0.24, 0.32, 0.4]) b.p('corpo', S(0.014, 5, 3), mat4(-0.045, y, y < 0.3 ? 0.15 : 0.187), 'lanterna'); }
  // vara de pescar com linha e boia, presa nas penas da ponta da asa
  corpo(b, 'bracoE', [[-0.13, 0.36, 0.08, 0.035, 0.045], [-0.2, 0.31, 0.13, 0.034, 0.05], [-0.255, 0.255, 0.18, 0.03, 0.036]], 'gota', { n: 6, sub: 1 });
  vara(b, 'bracoE', [-0.24, 0.12, 0.12], [-0.36, 1.25, 0.62], 0.02 * gr(1.1, 1.6), 0.007 * gr(1.1, 1.6), 'madeira', 5); if (Q < 2) { fio(b, 'bracoE', [[-0.36, 1.25, 0.62], [-0.37, 0.95, 0.72], [-0.37, 0.66, 0.72]], 0.005, 'nuvemViva', 3); b.p('bracoE', S(0.034, 7, 5), mat4(-0.37, 0.64, 0.72), 'flVermelha').p('bracoE', C(0.02, 0.02, 0.03, 6), mat4(-0.245, 0.27, 0.19, 0, 1, 1, 1, 0, 1.57), 'pedra'); }
}));

/** Seu Mico: mico-leão-dourado, prefeito da Vila. Juba redonda em mechas, faixa de prefeito e o rabo comprido. ossos: asaE (rabo), bracoE, bracoD, boca */
export const mico = nivel(() => criarBicho({ cabeca: [0, 0.6, 0.05], palpebra: [0, 0.82, 0.22], boca: [0, 0.675, 0.23], bracoE: [-0.15, 0.52, 0.05], bracoD: [0.15, 0.52, 0.05], asaE: [0, 0.16, -0.14] }, (b) => {
  corpo(b, (t) => ['cabeca', suave(0.85, 1, t)], [[0, 0.09, -0.03, 0.13, 0.13], [0, 0.2, -0.02, 0.175, 0.165], [0, 0.36, 0.01, 0.16, 0.15], [0, 0.5, 0.03, 0.135, 0.13], [0, 0.62, 0.04, 0.1, 0.1]], (t, a) => (Math.sin(a) > 0.6 && t < 0.7 ? 'tatuPalha' : 'casco'), { n: 11, sub: 2, cima: [0, 0, 1] });
  // a juba: três voltas de mechas em torno do rosto, da mais escura (atrás) à mais clara
  b.p('cabeca', S(0.2, 11, 7), mat4(0, 0.79, -0.02, 0, 1.08, 1.02, 0.9), 'casco'); for (const [n, r, l, z, c, e] of Q > 1 ? [[9, 0.16, 0.15, 0.04, 'casco', 0.08]] : [[q3(15, 10), 0.17, 0.17, -0.03, 'pelo', 0.052], [q3(14, 10), 0.165, 0.145, 0.05, 'casco', 0.05], [q3(12, 8), 0.145, 0.1, 0.12, 'tatuPalha', 0.04]]) for (let k = 0; k < n; k++) { const a = (k + (z > 0.1 ? 0.5 : 0)) / n * 6.283, x = Math.cos(a), y = Math.sin(a), q = l * (y < -0.4 ? 1.2 : 1); vara(b, 'cabeca', [x * r * 0.86, 0.79 + y * r * 0.86, z], [x * (r + q), 0.785 + y * (r + q) - 0.02, z - 0.1], e, 0.006, c, 4); }
  // rosto nu, cinza-rosado, focinho curto
  corpo(b, 'cabeca', [[0, 0.79, 0.08, 0.13, 0.135], [0, 0.785, 0.17, 0.122, 0.12], [0, 0.755, 0.215, 0.085, 0.075], [0, 0.73, 0.25, 0.05, 0.04]], (t) => (t > 0.55 ? 'conchaPele' : 'rosto'), { n: 11, sub: 2 }); b.p('cabeca', S(0.021, 6, 4), mat4(0, 0.752, 0.268, 0, 1.3, 0.8, 0.6), 'pelo');
  for (const s of [-1, 1]) {
    olho(b, s * 0.06, 0.83, 0.175, 0.046, 'rosto', { giro: 0.25, iris: 'pelo', pupila: 0.52, tamIris: 0.9, sup: 0.68, inf: -0.7, inclina: 0.05, borda: 'pelo', baixo: 'rosto' }); if (!Q) sobrancelha(b, s, [s * 0.06, 0.83, 0.175], 0.05, [-0.3, 0.9], [1.05, 1.05], 0.015, 'nuvemViva', { n: 3 });
    fio(b, s < 0 ? 'bracoE' : 'bracoD', s < 0 ? [[-0.15, 0.52, 0.05], [-0.27, 0.4, 0.09], [-0.2, 0.31, 0.22]] : [[0.15, 0.52, 0.05], [0.28, 0.42, 0.08], [0.31, 0.29, 0.17]], 0.04, 'casco', 6); b.p(s < 0 ? 'bracoE' : 'bracoD', S(0.044, 7, 5), mat4(s < 0 ? -0.195 : 0.315, s < 0 ? 0.3 : 0.27, s < 0 ? 0.24 : 0.185), 'rosto');
    b.p('corpo', S(0.1, 8, 5), mat4(s * 0.12, 0.14, 0.05, 0, 0.8, 1, 1.25), 'casco'); fio(b, 'corpo', [[s * 0.14, 0.09, 0.11], [s * 0.14, 0.035, 0.04]], 0.036, 'casco', 5); corpo(b, 'corpo', [[s * 0.14, 0.03, 0.02, 0.034, 0.026], [s * 0.15, 0.03, 0.12, 0.044, 0.028], [s * 0.16, 0.022, 0.2, 0.026, 0.018]], 'rosto', { n: 6, sub: 1 });
  }
  // rabo comprido que sobe em gancho, com o tufo dourado na ponta
  fio(b, 'asaE', [[0, 0.16, -0.14], [0.04, 0.1, -0.34], [0.1, 0.24, -0.5], [0.13, 0.48, -0.55], [0.11, 0.66, -0.46], [0.06, 0.7, -0.35]], 0.036, 'casco', 6); b.p('asaE', S(0.06, 7, 5), mat4(0.05, 0.695, -0.32), 'tatuPalha');
  // faixa de prefeito, atravessada, com medalha, e o apito de abrir a feira
  const L = []; for (let k = 0; k <= q3(12, 8, 6); k++) { const a = k / q3(12, 8, 6) * 6.283, x = Math.sin(a), z = Math.cos(a); L.push([x * 0.18, 0.36 + x * 0.13, 0.01 + z * 0.172]); } for (let k = 0; k < L.length - 1; k++) vara(b, 'corpo', L[k], L[k + 1], 0.027 * gr(1, 1.3), 0.027 * gr(1, 1.3), 'flVermelha', 4); b.p('corpo', C(0.045, 0.045, 0.02, 9), mat4(-0.06, 0.315, 0.195, 0, 1, 1, 1, 1.5), 'lanterna'); if (Q < 2) b.p('corpo', S(0.02, 6, 4), mat4(-0.06, 0.315, 0.207), 'gota');
  if (Q < 2) { riso(b, 0.708, 0.25, 0.042, 0.006, 'pelo', 0.016); b.p('boca', S(0.032, 6, 4), mat4(0, 0.695, 0.228, 0, 1.1, 0.8, 0.7), 'boca'); fio(b, 'corpo', [[0.05, 0.56, 0.14], [0.04, 0.44, 0.185]], 0.007, 'bandeira', 4); b.p('corpo', C(0.02, 0.02, 0.055, 6), mat4(0.04, 0.42, 0.19, 0, 1, 1, 1, 0, 1.3), 'pedra'); }
}));
