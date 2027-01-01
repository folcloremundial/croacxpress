// Os primeiros vizinhos do jogo: Chefe do Correio, Luminho, Vovó Mariposa, Dona Aranha e Seu Preguiça, nas mesmas ferramentas e nos mesmos três níveis
// de detalhe dos moradores novos (moldes.js). faz(nível, região). O que fica no chão (banquinho, novelo) usa o osso 'chao': não gira nem pula com o dono.
import * as THREE from 'three';
import { mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { Q, q3, S, B, C, K, T, gr, V, suave, vara, corpo, fio, riso, olho, nivel, sobrancelha } from './moldes.js';

const LADOS = [[-1, 'bracoE', 'asaE'], [1, 'bracoD', 'asaD']];
/** quem muda de cor quando o bosque acorda: M = { rampa da noite: rampa viva } */
const tons = (b, M) => { const t = { p: (o, g, m, r, v = r, e) => { b.p(o, g, m, r, v === r ? M[r] ?? r : v, e); return t; }, pele: (p, o, w, r) => { b.pele(p, o, w, r, M[r] ?? r); return t; } }; return t; };
/** asa aberta em faixas, da raiz para a beirada. raiz: ponto; fora: pontos da beirada; faixas: [até onde (0 a 1), cor] */
function asa(b, osso, raiz, fora, faixas) {
  const R = V(...raiz), P = fora.map((p) => V(...p)); let de = 0;
  for (const [ate, cor] of faixas) { const l = [], em = (p, u) => R.clone().lerp(p, u); for (let i = 0; i < P.length - 1; i++) { const a = em(P[i], de), c = em(P[i + 1], de), d = em(P[i + 1], ate), e = em(P[i], ate); l.push(...a, ...d, ...e); if (de) l.push(...a, ...c, ...d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); b.p(osso, g, new THREE.Matrix4(), cor); de = ate; }
}
/** mechas de pelo em volta de um eixo em pé: [altura, raio x, raio z, quantas, comprimento, grossura] */
const mechas = (b, osso, [y, rx, rz, n, l, e], cor, { z = 0, cai = 0.75, de = 0, ate = 6.283 } = {}) => { n = q3(n, Math.ceil(n * 0.6), Math.ceil(n * 0.4)); for (let k = 0; k < n; k++) { const a = de + (k + 0.5) / n * (ate - de), x = Math.sin(a), w = Math.cos(a); vara(b, osso, [x * rx, y, z + w * rz], [x * (rx + l * 0.45), y - l * cai, z + w * (rz + l * 0.45)], e * gr(1.2, 1.6), 0.004, cor, 4); } };

/** Chefe do Correio: sapo-boi velhinho de farda, bigode branco, óculos e quepe, com a prancheta do treino. ossos: asaE (papo), bracoE (lápis), bracoD (prancheta) */
export const chefe = nivel(() => criarBicho({ cabeca: [0, 0.86, 0.02], boca: [0, 0.87, 0.36], bracoE: [-0.33, 0.77, 0.04], bracoD: [0.33, 0.77, 0.04], asaE: [0, 0.86, 0.2] }, (b) => {
  // banquinho redondo, com travessa
  b.p('chao', C(0.27, 0.25, 0.055, 12), mat4(0, 0.262, 0), 'madeira').p('chao', C(0.245, 0.2, 0.03, 10), mat4(0, 0.222, 0), 'tronco');
  for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785, x = Math.sin(a), z = Math.cos(a); vara(b, 'chao', [x * 0.26, 0, z * 0.26], [x * 0.17, 0.23, z * 0.17], 0.03 * gr(1, 1.3), 0.036, 'tronco', 6); if (Q < 2) vara(b, 'chao', [x * 0.22, 0.1, z * 0.22], [z * 0.22, 0.1, -x * 0.22], 0.014, 0.014, 'madeira', 4); }
  // corpo de farda aberta no peito
  corpo(b, (t) => ['corpo', 1], [[0, 0.285, -0.02, 0.27, 0.25], [0, 0.4, 0, 0.375, 0.345], [0, 0.56, 0.02, 0.385, 0.35], [0, 0.72, 0.03, 0.325, 0.295], [0, 0.85, 0.04, 0.24, 0.22]], (t, a) => (Math.sin(a) > 0.74 ? 'papo' : t < 0.14 ? 'casco' : 'uniforme'), { n: 14, sub: 2, n1: 10, cima: [0, 0, 1] });
  b.p('asaE', S(0.19, 9, 7), mat4(0, 0.8, 0.22, 0, 1.25, 0.95, 1), 'papo');   // o papo incha na fala
  b.p('corpo', T(0.25, 0.042, 13), mat4(0, 0.83, 0.05, 0, 1.02, 0.96, 1, 1.5), 'escuro');
  if (Q < 2) { for (const s of [-1, 1]) { b.p('corpo', K(0.07, 0.13, 4), mat4(s * 0.075, 0.795, 0.325, 0, 1, 1, 0.5, 0, s * 1.57), 'bandeira'); for (const y of [0.46, 0.57, 0.68]) b.p('corpo', S(0.022, 6, 4), mat4(s * 0.245, y, 0.3 - Math.abs(y - 0.55) * 0.35, 0, 1, 1, 0.7), 'bandeira'); b.p('corpo', B(0.13, 0.03, 0.15), mat4(s * 0.27, 0.815, 0.04, 0, 1, 1, 1, 0, s * -0.42), 'bandeira'); } b.p('corpo', S(0.03, 6, 4), mat4(0, 0.795, 0.345), 'flVermelha'); }   // gravatinha, botões e dragonas
  // costas da farda: a costura do meio, o cinto e os dois botões
  if (!Q) { vara(b, 'corpo', [0, 0.5, -0.335], [0, 0.8, -0.215], 0.01, 0.01, 'escuro', 4); for (const s of [-1, 1]) b.p('corpo', S(0.024, 6, 4), mat4(s * 0.11, 0.49, -0.325), 'bandeira'); }
  corpo(b, 'corpo', [[0, 0.455, 0.008, 0.392, 0.358], [0, 0.5, 0.012, 0.396, 0.362]], (t, a) => (Math.sin(a) > 0.74 ? 'papo' : 'cinto'), { n: 14, sub: 1, n1: 10, cima: [0, 0, 1] });
  // cabeça larga de sapo-boi
  corpo(b, 'cabeca', [[0, 1.0, -0.25, 0.1, 0.085], [0, 1.03, -0.13, 0.285, 0.235], [0, 1.01, 0.05, 0.355, 0.255], [0, 0.965, 0.23, 0.315, 0.165], [0, 0.945, 0.35, 0.2, 0.095], [0, 0.94, 0.405, 0.06, 0.035]], (t, a) => (Math.sin(a) < -0.12 ? 'papo' : 'casco'), { n: 14, sub: 2, n1: 10 });
  for (const [s, br] of LADOS) {
    const g = 0.36, ex = s * 0.165, ey = 1.165, ez = 0.185;
    olho(b, ex, ey, ez, 0.112, 'casco', { giro: g, iris: 'iris', pupila: 0.5, tamIris: 0.86, sup: 0.5, inf: -0.56, inclina: -0.12, borda: 'pelo', baixo: 'papo', olheira: 'tronco' });
    const F = (d, x = 0, y = 0) => [ex + s * Math.sin(g) * d + Math.cos(g) * x, ey + y, ez + Math.cos(g) * d - s * Math.sin(g) * x];
    b.p('cabeca', T(0.122, 0.015 * gr(1.1, 1.5), 13), mat4(...F(0.122), s * g), 'bandeira'); if (Q < 2) vara(b, 'cabeca', F(0.122, s * 0.122), [s * 0.34, 1.13, 0.0], 0.01, 0.01, 'bandeira', 4);
    if (Q < 2) sobrancelha(b, s, [ex, ey, ez], 0.118, [-0.45, 0.85], [1.0, 0.72], 0.032, 'nuvemViva', { n: 4 });
    // bigodão: nasce no nariz, engorda, cai e enrola na ponta
    corpo(b, 'cabeca', [[s * 0.01, 0.985, 0.405, 0.03, 0.03], [s * 0.1, 0.965, 0.405, 0.04, 0.056], [s * 0.21, 0.915, 0.355, 0.038, 0.052], [s * 0.31, 0.875, 0.27, 0.028, 0.034], [s * 0.375, 0.915, 0.215, 0.01, 0.012]], (t, a) => (Math.sin(a) < -0.5 ? 'pelugem' : 'nuvemViva'), { n: 7, sub: 2 });
    if (!Q) b.p('cabeca', S(0.016, 6, 4), mat4(s * 0.045, 1.03, 0.36, 0, 1.3, 0.7, 0.6), 'cinto'); if (Q < 2) b.p('cabeca', S(0.05, 7, 4), mat4(s * 0.285, 0.985, 0.215, s * 0.95, 1, 0.75, 0.4), 'bochecha');
    // braço de manga, punho dourado e mão de quatro dedos
    const M = s < 0 ? [-0.3, 0.53, 0.43] : [0.27, 0.46, 0.43], L = s < 0 ? [-0.475, 0.56, 0.16] : [0.475, 0.55, 0.15]; fio(b, br, [[s * 0.3, 0.77, 0.04], L], 0.095, 'uniforme', 8); const W = [L[0] + (M[0] - L[0]) * 0.55, L[1] + (M[1] - L[1]) * 0.55, L[2] + (M[2] - L[2]) * 0.55]; vara(b, br, L, W, 0.088, 0.08, 'uniforme', 8); if (Q) b.p(br, S(0.09, 6, 4), mat4(...L), 'uniforme'); vara(b, br, W, [W[0] + (M[0] - W[0]) * 0.2, W[1] + (M[1] - W[1]) * 0.2, W[2] + (M[2] - W[2]) * 0.2], 0.09, 0.09, 'bandeira', 8); vara(b, br, W, M, 0.055, 0.05, 'casco', 6);
    b.p(br, S(0.062, 7, 5), mat4(...M), 'casco'); if (Q < 2) for (let k = 0; k < q3(4, 3, 0); k++) { const u = k / q3(3, 2, 1) - 0.5; vara(b, br, [M[0] + u * 0.07, M[1] + 0.005, M[2] + 0.03], [M[0] + u * 0.13 - s * 0.05, M[1] + 0.03 + u * 0.02, M[2] + 0.115], 0.02, 0.014, 'casco', 5); }
    // pernas: coxa gorda sobre o banquinho, canela até o chão e pé espalhado
    corpo(b, 'corpo', [[s * 0.17, 0.36, 0.06, 0.12, 0.1], [s * 0.27, 0.37, 0.22, 0.125, 0.11], [s * 0.34, 0.375, 0.37, 0.085, 0.08], [s * 0.35, 0.36, 0.425, 0.02, 0.02]], 'casco', { n: 8, sub: 2 }); fio(b, 'corpo', [[s * 0.34, 0.36, 0.37], [s * 0.33, 0.06, 0.34]], 0.062, 'casco', 7);
    corpo(b, 'corpo', [[s * 0.325, 0.04, 0.28, 0.05, 0.035], [s * 0.345, 0.04, 0.4, 0.07, 0.038], [s * 0.365, 0.025, 0.5, 0.07, 0.02]], 'casco', { n: 6, sub: 1 }); if (Q < 2) for (const k of [-1, 0, 1]) { vara(b, 'corpo', [s * 0.35 + k * 0.03, 0.03, 0.46], [s * 0.37 + k * 0.085, 0.022, 0.6 - Math.abs(k) * 0.03], 0.026, 0.018, 'papo', 5); if (!Q) b.p('corpo', S(0.028, 6, 4), mat4(s * 0.37 + k * 0.088, 0.026, 0.605 - Math.abs(k) * 0.03, 0, 1, 0.8, 1), 'papo'); }
  }
  if (Q < 2) { riso(b, 0.888, 0.352, 0.15, 0.011, 'cinto', 0.012, 'cabeca', 0.07); b.p('boca', S(0.085, 8, 4), mat4(0, 0.868, 0.3, 0, 1.25, 0.6, 0.75), 'boca').p('boca', S(0.045, 6, 4), mat4(0, 0.848, 0.33, 0, 1.2, 0.5, 0.8), 'bochecha'); vara(b, 'cabeca', [-0.085, 1.185, 0.335], [0.085, 1.185, 0.335], 0.011, 0.011, 'bandeira', 4); }
  // quepe: faixa, copa que abre para a frente, friso, aba e distintivo de carta
  const H = (x, y, z, ...r) => mat4(0, 1.275, 0.01, 0, 1, 1, 1, -0.07).multiply(mat4(x, y, z, ...r)); b.p('cabeca', C(0.258, 0.272, 0.1, 14), H(0, 0.03, 0), 'escuro').p('cabeca', C(0.34, 0.255, 0.1, 14), H(0, 0.125, 0.012), 'uniforme').p('cabeca', C(0.25, 0.34, 0.05, 14), H(0, 0.2, 0.012), 'uniforme').p('cabeca', C(0.268, 0.268, 0.022, 14), H(0, 0.078, 0), 'bandeira');
  if (Q < 2) b.p('cabeca', T(0.34, 0.011, 14), H(0, 0.175, 0.012, 0, 1, 1, 1, 1.571), 'escuro'); b.p('cabeca', new THREE.CylinderGeometry(0.265, 0.36, 0.05, q3(12, 8, 5), 1, true, -1.15, 2.3), H(0, -0.02, 0.01), 'escuro');
  b.p('cabeca', B(0.11, 0.078, 0.025), H(0, 0.125, 0.305, 0, 1, 1, 1, 0.55), 'bandeira'); if (Q < 2) for (const s of [-1, 1]) b.p('cabeca', B(0.06, 0.01, 0.006), H(s * 0.022, 0.132, 0.321, 0, 1, 1, 1, 0.55).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0, s * 0.6)), 'caixa');
  // a prancheta vai na mão direita dele e o lápis na outra
  const P = (x, y, z) => mat4(0.07, 0.525, 0.5, 0, 1, 1, 1, -0.5).multiply(mat4(x, y, z)); b.p('bracoD', B(0.37, 0.3, 0.025), P(0, 0, 0), 'madeira').p('bracoD', B(0.31, 0.24, 0.02), P(0, -0.012, 0.014), 'nuvemViva').p('bracoD', B(0.12, 0.04, 0.04), P(0, 0.135, 0.02), 'bandeira');
  if (Q < 2) for (const k of [0, 1, 2]) b.p('bracoD', B(0.17, 0.016, 0.008), P(0.035, 0.06 - k * 0.07, 0.027), 'escuro').p('bracoD', B(0.036, 0.036, 0.008), P(-0.1, 0.06 - k * 0.07, 0.027), k < 2 ? 'capimMeio' : 'caixa');
  if (Q < 2) { vara(b, 'bracoE', [-0.24, 0.47, 0.5], [-0.35, 0.68, 0.52], 0.014, 0.014, 'flAmarela', 5); vara(b, 'bracoE', [-0.24, 0.47, 0.5], [-0.222, 0.436, 0.497], 0.014, 0.002, 'preto', 5); b.p('bracoE', S(0.018, 5, 4), mat4(-0.353, 0.686, 0.52), 'bochecha'); }
}));

/** Luminho: o vaga-lume chefe; o bumbum acende junto com o bosque. ossos: asaE e asaD (casca e asa de vidro), bracoE, bracoD */
export const luminho = nivel((reg) => criarBicho({ corpo: [0, 0.2, 0], cabeca: [0, 0.24, 0.02], boca: [0, 0.18, 0.3], bracoE: [-0.13, 0.17, 0.06], bracoD: [0.13, 0.17, 0.06], asaE: [-0.06, 0.33, -0.06], asaD: [0.06, 0.33, -0.06] }, (b0) => {
  const b = tons(b0, { bumbumNoite: 'bumbum', noitePedra: 'caixa', tricoNoite: 'trico' });
  // lanterna em gomos, da cintura à pontinha
  corpo(b, 'corpo', [[0, 0.2, 0.02, 0.1, 0.1], [0, 0.18, -0.08, 0.145, 0.14], [0, 0.16, -0.2, 0.175, 0.165], [0, 0.145, -0.32, 0.145, 0.135], [0, 0.15, -0.42, 0.075, 0.07], [0, 0.165, -0.475, 0.008, 0.008]], (t) => (t < 0.2 ? 'vagalume' : 'bumbumNoite'), { n: 11, sub: 2 });
  if (Q < 2) for (const [z, r, y] of [[-0.14, 0.166, 0.17], [-0.26, 0.168, 0.152], [-0.36, 0.122, 0.147]]) b.p('corpo', T(r, 0.009, 12), mat4(0, y, z), 'vagalume');
  // cabeça redonda com o rosto claro e o escudo vermelho de vaga-lume por cima
  corpo(b, 'cabeca', [[0, 0.27, -0.06, 0.07, 0.07], [0, 0.275, 0.02, 0.18, 0.17], [0, 0.27, 0.13, 0.205, 0.185], [0, 0.25, 0.24, 0.165, 0.145], [0, 0.235, 0.305, 0.07, 0.06]], (t, a) => (t > 0.5 && Math.sin(a) < 0.45 ? 'conchaPele' : 'vagalume'), { n: 12, sub: 2 });
  b.p('cabeca', new THREE.SphereGeometry(0.2, q3(10, 7, 5), q3(3, 2, 2), 0, 6.2832, 0, 1.25), mat4(0, 0.285, 0.01, 0, 1.08, 1.02, 0.98, -0.42), 'noitePedra'); if (!Q) for (const s of [-1, 1]) b.p('cabeca', S(0.032, 6, 4), mat4(s * 0.1, 0.45, -0.045, 0, 1, 0.4, 1, -0.6, s * -0.5), 'escuro');
  for (const [s, br, as] of LADOS) {
    olho(b, s * 0.088, 0.315, 0.215, 0.082, 'vagalume', { giro: 0.34, iris: 'bandeira', pupila: 0.52, tamIris: 0.86, sup: 1.05, inf: -0.8, inclina: -0.08, borda: 'escuro', baixo: 'conchaPele' });
    if (Q < 2) { b.p('cabeca', S(0.034, 7, 4), mat4(s * 0.14, 0.215, 0.235, s * 0.7, 1, 0.75, 0.4), 'bochecha'); }
    fio(b, 'cabeca', [[s * 0.06, 0.44, 0.1], [s * 0.085, 0.56, 0.1], [s * 0.15, 0.645, 0.16]], 0.013 * gr(1.2, 1.7), 'escuro', 5); b.p('cabeca', S(0.044, 8, 5), mat4(s * 0.158, 0.66, 0.17), 'lanterna');
    fio(b, br, [[s * 0.12, 0.17, 0.06], [s * 0.21, 0.12, 0.09], [s * 0.235, 0.07, 0.15]], 0.022 * gr(1.1, 1.5), 'vagalume', 5); b.p(br, S(0.038, 7, 5), mat4(s * 0.238, 0.06, 0.165), 'nuvemViva');
    for (const z of Q > 1 ? [0] : [0.03, -0.07]) { fio(b, 'corpo', [[s * 0.06, 0.11, z], [s * 0.085, 0.02, z + 0.01]], 0.019 * gr(1.1, 1.6), 'vagalume', 5); b.p('corpo', S(0.032, 7, 4), mat4(s * 0.088, 0.005, z + 0.025, 0, 0.9, 0.7, 1.35), 'caixa'); }
    // casca vermelha erguida e a asa de vidro por baixo
    corpo(b, as, [[s * 0.06, 0.345, -0.05, 0.03, 0.015], [s * 0.14, 0.385, -0.13, 0.085, 0.028], [s * 0.2, 0.4, -0.25, 0.085, 0.026], [s * 0.235, 0.395, -0.37, 0.012, 0.008]], 'noitePedra', { n: 7, sub: 2 });
    asa(b, as, [s * 0.06, 0.335, -0.06], [[0.12, 0.345, 0.03], [0.26, 0.385, 0.06], [0.38, 0.415, 0.02], [0.43, 0.42, -0.07], [0.39, 0.4, -0.16], [0.26, 0.365, -0.2], [0.13, 0.34, -0.17]].map(([x, y, z]) => [s * x, y, z]), Q ? [[1, 'teia']] : [[0.45, 'lilas'], [0.92, 'teia'], [1, 'lilas']]);
  }
  // cachecol de tricô com a ponta ao vento
  b.p('corpo', T(0.135, 0.035, 11), mat4(0, 0.17, 0.03, 0, 1, 1, 1, 1.25), 'tricoNoite'); if (Q < 2) { corpo(b, 'corpo', [[0.08, 0.15, 0.13, 0.035, 0.014], [0.11, 0.08, 0.15, 0.04, 0.014], [0.13, 0.0, 0.13, 0.036, 0.012]], (t) => (t > 0.75 ? 'nuvemViva' : 'tricoNoite'), { n: 5, sub: 2, cima: [0, 0, 1] });
    riso(b, 0.196, 0.335, 0.07, 0.01, 'cinto', 0.016, 'cabeca', 0.02); b.p('boca', S(0.04, 6, 4), mat4(0, 0.184, 0.277, 0, 1.15, 0.85, 0.7), 'boca'); }
}, reg));

/** Vovó Mariposa: cadeira de balanço, xale rosa de tricô, óculos e antenas de pluma. A cadeira balança com ela, de propósito */
export const mariposa = nivel((reg) => criarBicho({ cabeca: [0, 1.0, 0.02], boca: [0, 1.03, 0.25], bracoE: [-0.24, 0.86, 0.08], bracoD: [0.24, 0.86, 0.08], asaE: [-0.1, 0.95, -0.14], asaD: [0.1, 0.95, -0.14] }, (b0) => {
  const b = tons(b0, { noiteTronco: 'madeira', tricoNoite: 'trico', pelugemNoite: 'pelugem', asaMarNoite: 'asaMar', rosto: 'rosto' }), m = 'noiteTronco';
  // cadeira: assento, almofada, encosto de cinco ripas entre duas travessas, braços e balancim
  b.p('corpo', B(0.68, 0.06, 0.58), mat4(0, 0.4, 0), m).p('corpo', B(0.56, 0.08, 0.46), mat4(0, 0.465, 0.02), 'tricoNoite').p('corpo', B(0.7, 0.07, 0.06), mat4(0, 1.13, -0.34), m); for (let k = -2; k <= 2; k += q3(1, 1, 2)) vara(b, 'corpo', [k * 0.13, 0.42, -0.27], [k * 0.13, 1.12, -0.34], 0.026, 0.026, m, 4);
  for (const s of [-1, 1]) { const n = q3(7, 5, 3), R = (k) => { const a = -0.95 + 1.9 * k / n; return [s * 0.3, 0.5 - Math.cos(a) * 0.47, Math.sin(a) * 0.5]; }; for (let k = 0; k < n; k++) vara(b, 'corpo', R(k), R(k + 1), 0.03, 0.03, m, 5);
    vara(b, 'corpo', [s * 0.3, 0.07, -0.22], [s * 0.33, 1.2, -0.345], 0.032, 0.03, m, 6); vara(b, 'corpo', [s * 0.3, 0.07, 0.22], [s * 0.34, 0.68, 0.26], 0.032, 0.03, m, 6); vara(b, 'corpo', [s * 0.33, 0.7, -0.3], [s * 0.35, 0.69, 0.3], 0.036, 0.04, m, 6); b.p('corpo', S(0.045, 7, 5), mat4(s * 0.332, 1.22, -0.348), m); }
  // corpo de pelúcia e barriga em gomos
  corpo(b, 'corpo', [[0, 0.48, 0.02, 0.2, 0.19], [0, 0.6, 0.03, 0.275, 0.26], [0, 0.76, 0.02, 0.25, 0.24], [0, 0.92, 0.02, 0.17, 0.165], [0, 1.0, 0.03, 0.12, 0.12]], (t, a) => (t < 0.55 && Math.floor(t * 12) % 3 === 2 ? 'lilas' : 'pelugemNoite'), { n: 11, sub: 3, n1: 9, cima: [0, 0, 1] });
  corpo(b, 'cabeca', [[0, 1.14, -0.15, 0.07, 0.07], [0, 1.15, -0.06, 0.2, 0.185], [0, 1.135, 0.07, 0.23, 0.205], [0, 1.1, 0.19, 0.17, 0.145], [0, 1.08, 0.26, 0.07, 0.055]], (t, a) => (t > 0.72 && Math.sin(a) < 0.3 ? 'rosto' : 'pelugemNoite'), { n: 12, sub: 2 });
  for (let k = 0; k < q3(7, 5, 3); k++) { const u = k / (q3(7, 5, 3) - 1) - 0.5; vara(b, 'cabeca', [u * 0.24, 1.3 - Math.abs(u) * 0.05, 0.08], [u * 0.36, 1.43 - Math.abs(u) * 0.14, 0.13], 0.045 * gr(1.1, 1.3), 0.005, 'pelugemNoite', 4); }   // topete
  // xale: duas voltas que caem do pescoço, com bico de crochê e broche
  corpo(b, 'corpo', [[0, 0.71, 0.03, 0.365, 0.34], [0, 0.8, 0.03, 0.335, 0.31], [0, 0.91, 0.03, 0.25, 0.23], [0, 1.0, 0.03, 0.15, 0.145]], (t) => (t < 0.14 ? 'nuvemViva' : 'tricoNoite'), { n: 13, sub: 2, n1: 10, cima: [0, 0, 1] });
  for (let k = 0, n = q3(16, 9, 0); k < n; k++) { const a = (k + 0.5) / n * 6.283; b.p('corpo', K(0.035, 0.07, 3), mat4(Math.sin(a) * 0.36, 0.685, 0.03 + Math.cos(a) * 0.335, a, 1, 1, 0.4, Math.PI), 'nuvemViva'); } b.p('corpo', S(0.04, 7, 5), mat4(0, 0.915, 0.262, 0, 1, 1, 0.6), 'lanterna');
  for (const [s, br, as] of LADOS) {
    const g = 0.3, ex = s * 0.1, ey = 1.165, ez = 0.18, F = (d, x = 0) => [ex + s * Math.sin(g) * d + Math.cos(g) * x, ey, ez + Math.cos(g) * d - s * Math.sin(g) * x]; olho(b, ex, ey, ez, 0.072, 'pelugemNoite', { giro: g, iris: 'petala', pupila: 0.5, tamIris: 0.86, sup: 0.56, inf: -0.6, inclina: -0.1, borda: 'cinto', baixo: 'rosto', cilios: 3 });
    b.p('cabeca', T(0.09, 0.013 * gr(1.1, 1.5), 13), mat4(...F(0.085), s * g), 'bandeira'); if (Q < 2) { vara(b, 'cabeca', F(0.085, s * 0.09), [s * 0.225, 1.15, 0.03], 0.008, 0.008, 'bandeira', 4); b.p('cabeca', S(0.038, 7, 4), mat4(s * 0.15, 1.07, 0.2, s * 0.75, 1, 0.75, 0.4), 'bochecha'); }
    // antena de pluma: haste curva e barbas que diminuem na ponta
    const H = (u) => [s * (0.07 + u * 0.19), 1.3 + Math.sin(u * 1.5) * 0.27, 0.1 - u * 0.02 + u * u * 0.1]; for (let k = 0, n = q3(5, 3, 2); k < n; k++) vara(b, 'cabeca', H(k / n), H((k + 1) / n), 0.011 * gr(1.2, 1.8), 0.009 * gr(1.2, 1.8), 'rosto', 4);
    if (Q < 2) for (let k = 1; k <= q3(7, 4, 0); k++) { const u = k / q3(7, 4, 1), p = H(u), w = 0.085 * Math.sin(0.35 + u * 2.5); for (const d of [-1, 1]) vara(b, 'cabeca', p, [p[0] + s * 0.25 * w + d * w * 0.8, p[1] + w * 0.75 - d * s * w * 0.35, p[2]], 0.01, 0.003, 'rosto', 3); }
    fio(b, br, [[s * 0.24, 0.84, 0.1], [s * 0.31, 0.7, 0.19], [s * 0.2, 0.63, 0.31]], 0.046, 'pelugemNoite', 6); b.p(br, S(0.05, 7, 5), mat4(s * 0.185, 0.625, 0.33), 'lilas');
    // pés de pantufa
    fio(b, 'corpo', [[s * 0.12, 0.48, 0.24], [s * 0.13, 0.3, 0.32]], 0.045, 'pelugemNoite', 6); b.p('corpo', S(0.07, 8, 5), mat4(s * 0.13, 0.255, 0.365, 0, 0.85, 0.7, 1.35), 'petala');
    // asas de cima e de baixo: faixas, beirada recortada e olho-de-pavão
    const cima = [[0.1, 1.06, -0.17], [0.34, 1.42, -0.24], [0.58, 1.6, -0.32], [0.76, 1.58, -0.37], [0.84, 1.42, -0.38], [0.8, 1.27, -0.36], [0.82, 1.13, -0.35], [0.7, 1.0, -0.31], [0.5, 0.9, -0.25], [0.12, 0.9, -0.17]], baixo = [[0.14, 0.94, -0.19], [0.5, 0.92, -0.27], [0.62, 0.8, -0.3], [0.58, 0.66, -0.3], [0.62, 0.54, -0.3], [0.5, 0.42, -0.28], [0.38, 0.44, -0.25], [0.22, 0.6, -0.21], [0.1, 0.84, -0.18]], X = (l) => l.map(([x, y, z]) => [s * x, y, z]);
    asa(b, as, [s * 0.08, 0.96, -0.16], X(cima), Q > 1 ? [[0.86, 'asaMarNoite'], [1, 'petala']] : [[0.34, 'lilas'], [0.74, 'asaMarNoite'], [0.9, 'flRosa'], [1, 'petala']]); asa(b, as, [s * 0.08, 0.9, -0.17], X(baixo), Q > 1 ? [[1, 'asaMarNoite']] : [[0.4, 'lilas'], [0.86, 'asaMarNoite'], [1, 'petala']]);
    if (Q < 2) for (const [x, y, z, r, rx, c] of [[0.56, 1.31, -0.285, 0.115, 0.3, 'flBranca'], [0.56, 1.31, -0.272, 0.07, 0.3, 'cinto'], [0.545, 1.325, -0.259, 0.028, 0.3, 'bandeira'], [0.44, 0.66, -0.235, 0.065, 0.2, 'flBranca'], [0.44, 0.66, -0.222, 0.034, 0.2, 'cinto']]) b.p(as, new THREE.CircleGeometry(r, q3(10, 7, 5)), mat4(s * x, y, z, s * rx), c);
  }
  if (Q < 2) { riso(b, 1.052, 0.262, 0.045, 0.007, 'petala', 0.014, 'cabeca', 0.02); b.p('boca', S(0.036, 6, 4), mat4(0, 1.036, 0.235, 0, 1.15, 0.8, 0.7), 'boca'); vara(b, 'cabeca', [-0.045, 1.175, 0.268], [0.045, 1.175, 0.268], 0.009, 0.009, 'bandeira', 4); }
}, reg));

/** Dona Aranha: redondinha, oito perninhas de meia colorida, tricotando sem parar. ossos: bracoE (agulha e tricô), bracoD (agulha), asaE e asaD (pernas de cada lado) */
export const aranha = nivel((reg) => criarBicho({ corpo: [0, 0.3, 0], cabeca: [0, 0.58, 0.12], boca: [0, 0.475, 0.535], bracoE: [-0.2, 0.46, 0.4], bracoD: [0.2, 0.46, 0.4], asaE: [-0.24, 0.42, 0.05], asaD: [0.24, 0.42, 0.05] }, (b0) => {
  const b = tons(b0, { corpoAranhaNoite: 'corpoAranha', noiteTronco: 'lilas', flVermelha: 'caixa', tricoNoite: 'trico', pelugemNoite: 'pelugem' }), c = 'corpoAranhaNoite', p = 'noiteTronco';
  corpo(b, 'corpo', [[0, 0.52, 0.14, 0.12, 0.11], [0, 0.56, 0.05, 0.24, 0.22], [0, 0.6, -0.12, 0.385, 0.34], [0, 0.61, -0.3, 0.4, 0.355], [0, 0.57, -0.48, 0.28, 0.25], [0, 0.52, -0.6, 0.1, 0.09], [0, 0.505, -0.67, 0.02, 0.02]], (t, a) => (Math.sin(a) < -0.45 ? 'pelugemNoite' : c), { n: 14, sub: 2, n1: 10 });
  corpo(b, 'cabeca', [[0, 0.6, 0.05, 0.1, 0.1], [0, 0.615, 0.14, 0.235, 0.215], [0, 0.61, 0.28, 0.275, 0.245], [0, 0.585, 0.42, 0.22, 0.19], [0, 0.555, 0.51, 0.1, 0.085]], (t, a) => (t > 0.45 && Math.sin(a) < -0.1 ? 'pelugemNoite' : c), { n: 13, sub: 2, n1: 9 });
  // o coração nas costas é a marca dela
  for (const s of [-1, 1]) b.p('corpo', S(0.1, 8, 5), mat4(s * 0.07, 0.945, -0.22, 0, 1, 0.45, 1, 0.1), 'flVermelha'); b.p('corpo', K(0.15, 0.22, 7), mat4(0, 0.925, -0.38, 0, 1, 1, 0.3, -1.5), 'flVermelha');
  // coque preso com a agulha
  b.p('cabeca', S(0.115, 9, 6), mat4(0, 0.89, 0.18, 0, 1, 0.9, 1), p); if (Q < 2) b.p('cabeca', T(0.085, 0.02, 9), mat4(0, 0.835, 0.19, 0, 1, 1, 1, 1.5), 'flRosa'); vara(b, 'cabeca', [-0.17, 0.96, 0.18], [0.15, 0.84, 0.18], 0.012 * gr(1, 1.5), 0.008 * gr(1, 1.5), 'madeira', 4); b.p('cabeca', S(0.026, 6, 4), mat4(-0.175, 0.962, 0.18), 'bandeira');
  for (const [s, br, pr] of LADOS) {
    olho(b, s * 0.108, 0.685, 0.4, 0.1, c, { giro: 0.3, iris: 'gota', pupila: 0.5, tamIris: 0.86, sup: 0.9, inf: -0.66, inclina: 0.02, borda: 'cinto', baixo: c, cilios: 3 });
    if (Q < 2) { b.p('cabeca', S(0.03, 7, 5), mat4(s * 0.215, 0.755, 0.33), 'escuro').p('cabeca', S(0.022, 6, 4), mat4(s * 0.252, 0.685, 0.305), 'escuro'); for (const [x, y, z] of [[0.222, 0.766, 0.356], [0.262, 0.693, 0.323]]) if (!Q) b.p('cabeca', B(0.011, 0.011, 0.008), mat4(s * x, y, z), 'lustro'); b.p('cabeca', S(0.042, 7, 4), mat4(s * 0.165, 0.565, 0.43, s * 0.6, 1, 0.75, 0.4), 'bochecha'); sobrancelha(b, s, [s * 0.108, 0.685, 0.395], 0.094, [-0.25, 1.12], [0.8, 1.05], 0.015, 'cinto', { n: 3, lisa: true }); }
    // três pares de pernas que sobem, dobram no joelho e descem até a meia
    for (let k = 0; k < 3; k++) { const a = -0.8 + k * 0.66, dx = s * Math.cos(a), dz = Math.sin(a) * 0.95, P = (r, y) => [dx * r, y, 0.02 + dz * r], J = P(0.5, 0.72), E = P(0.68, 0.02), N = P(0.64, 0.24), meia = k % 2 ? 'flVermelha' : 'tricoNoite', g = gr(1.1, 1.35);
      vara(b, pr, P(0.17, 0.46), J, 0.05 * g, 0.036 * g, p, 7); b.p(pr, S(0.045 * g, 7, 5), mat4(...J), p); vara(b, pr, J, N, 0.036 * g, 0.03 * g, p, 6); vara(b, pr, N, E, 0.05 * g, 0.042 * g, meia, 7); if (Q < 2) vara(b, pr, P(0.642, 0.255), P(0.648, 0.215), 0.057, 0.057, 'nuvemViva', 7); b.p(pr, S(0.052 * g, 7, 5), mat4(E[0] + dx * 0.03, 0.035, E[2] + dz * 0.03, 0, 1, 0.75, 1.1), meia); }
    fio(b, br, [[s * 0.2, 0.46, 0.38], [s * 0.3, 0.37, 0.48], [s * 0.2, 0.34, 0.61]], 0.034 * gr(1.05, 1.3), p, 6); b.p(br, S(0.044, 7, 5), mat4(s * 0.19, 0.34, 0.625), p);
    vara(b, br, [s * 0.25, 0.27, 0.63], [s * -0.07, 0.46, 0.665 + s * 0.012], 0.013 * gr(1, 1.4), 0.007 * gr(1, 1.4), 'madeira', 5); b.p(br, S(0.022, 6, 4), mat4(s * 0.255, 0.267, 0.63), 'bandeira');
  }
  // o tricô pende da agulha; o novelo fica no chão, com a ponta do fio ao lado
  for (let k = 0; k < q3(5, 3, 2); k++) { const n = q3(5, 3, 2), h = 0.3 / n; b.p('bracoE', B(0.19 + 0.01 * (k % 2), h * 1.02, 0.022), mat4(0, 0.385 - (k + 0.5) * h, 0.668 + Math.sin(k * 1.3) * 0.006, 0, 1, 1, 1, 0.04), k % 2 ? 'nuvemViva' : 'tricoNoite'); }
  b.p('chao', S(0.115, 10, 7), mat4(0.42, 0.112, 0.74), 'flVermelha'); if (Q < 2) { for (const [ry, rx] of [[0.5, 0.6], [-0.7, 1.2], [1.3, 0.2]]) b.p('chao', T(0.116, 0.011, 11), mat4(0.42, 0.112, 0.74, ry, 1, 1, 1, rx), 'petala'); fio(b, 'chao', [[0.32, 0.03, 0.78], [0.2, 0.012, 0.86], [0.08, 0.012, 0.8], [0.02, 0.012, 0.7]], 0.009, 'petala', 4); }
  if (Q < 2) { riso(b, 0.528, 0.535, 0.065, 0.009, 'cinto', 0.02, 'cabeca', 0.03); b.p('boca', S(0.05, 7, 4), mat4(0, 0.502, 0.475, 0, 1.15, 0.8, 0.7), 'boca'); }
}, reg));

/** Seu Preguiça: pendurado de cabeça para baixo, máscara clara, olheiras e muito, muito sono. Pivô do corpo no galho. ossos: bracoE, bracoD */
export const preguica = nivel((reg) => criarBicho({ cabeca: [0, -0.92, 0.02], boca: [0, -1.265, 0.37], bracoE: [-0.24, -0.1, 0.05], bracoD: [0.24, -0.1, 0.05] }, (b0) => {
  const b = tons(b0, { peloNoite: 'pelo', noiteMusgo: 'musgo', pelugemNoite: 'pelugem' }), pe = 'peloNoite';
  // a rede que ele faz com o próprio corpo: costas largas para fora, barriga clara para quem olha
  corpo(b, 'corpo', [[0, -0.17, -0.05, 0.05, 0.04], [0, -0.22, -0.05, 0.2, 0.17], [0, -0.34, -0.05, 0.31, 0.27], [0, -0.6, -0.03, 0.385, 0.33], [0, -0.82, 0.0, 0.32, 0.28], [0, -0.98, 0.04, 0.2, 0.19]], (t, a) => (Math.sin(a) < -0.72 && t > 0.25 && t < 0.86 ? 'rosto' : pe), { n: 14, sub: 2, n1: 10, cima: [0, 0, -1] });
  corpo(b, 'cabeca', [[0, -1.08, -0.1, 0.1, 0.1], [0, -1.12, 0, 0.25, 0.235], [0, -1.145, 0.13, 0.275, 0.25], [0, -1.165, 0.26, 0.215, 0.19], [0, -1.19, 0.345, 0.13, 0.105], [0, -1.2, 0.395, 0.05, 0.04]], (t) => (t > 0.5 ? 'rosto' : pe), { n: 13, sub: 2, n1: 9 });
  // pelo comprido: escorre para o chão, porque ele vive ao contrário
  if (Q < 2) mechas(b, 'corpo', [-0.36, 0.27, 0.235, 6, 0.17, 0.055], pe, { z: -0.04, cai: 0.9, de: -0.9, ate: 0.9 });   // a franja do peito
  mechas(b, 'corpo', [-0.52, 0.36, 0.3, 11, 0.2, 0.06], pe, { z: -0.03, de: 1.1, ate: 5.18 }); mechas(b, 'corpo', [-0.76, 0.32, 0.27, 11, 0.21, 0.065], pe, { z: 0, de: 0.95, ate: 5.33 }); mechas(b, 'cabeca', [-1.3, 0.17, 0.13, 9, 0.17, 0.05], pe, { z: 0.06, cai: 0.95, de: 1.0, ate: 5.28 });
  for (const [x, y, z, r] of [[0.2, -0.46, -0.27, 0.1], [-0.16, -0.66, -0.31, 0.085], [0.06, -0.82, -0.25, 0.06]]) b.p('corpo', S(r, 7, 4), mat4(x, y, z, 0, 1.3, 0.75, 0.5), 'noiteMusgo');   // musgo nas costas (preguiça de verdade tem)
  if (!Q) { b.p('corpo', S(0.022, 6, 4), mat4(0.24, -0.43, -0.33), 'flAmarela'); for (let k = 0; k < 5; k++) b.p('corpo', S(0.02, 5, 3), mat4(0.24 + Math.sin(k * 1.257) * 0.033, -0.43 + Math.cos(k * 1.257) * 0.033, -0.325), 'nuvemViva'); }
  b.p('cabeca', S(0.055, 8, 5), mat4(0, -1.19, 0.395, 0, 1.3, 0.85, 0.75), 'preto'); if (Q < 2) b.p('cabeca', B(0.022, 0.014, 0.01), mat4(0.02, -1.165, 0.434), 'lustro');
  for (const [s, br] of LADOS) {
    b.p('cabeca', S(0.088, 8, 5), mat4(s * 0.128, -1.14, 0.302, s * 0.35, 1.25, 0.85, 0.5, 0, s * 0.5), 'cinto');   // olheira que desce para o lado
    olho(b, s * 0.104, -1.128, 0.322, 0.062, 'rosto', { giro: 0.3, iris: 'iris', pupila: 0.56, tamIris: 0.88, sup: 0.5, inf: -0.56, inclina: -0.1, borda: 'cinto', baixo: 'cinto' });
    // braço e perna compridos, com três garras curvas em volta do galho
    for (const [o, L, x] of [[br, [[s * 0.24, -0.34, 0.06], [s * 0.26, -0.15, 0.1], [s * 0.17, 0.03, 0.07]], 0.17], ['corpo', [[s * 0.2, -0.36, -0.12], [s * 0.27, -0.16, -0.15], [s * 0.3, 0.03, -0.08]], 0.3]]) {
      corpo(b, o, L.map((q, k) => [...q, [0.115, 0.085, 0.06][k], [0.11, 0.08, 0.055][k]]), pe, { n: 8, sub: 2, cima: [0, 0, 1] }); const z = L[2][2]; for (const k of q3([-1, 0, 1], [-1, 0, 1], [0])) fio(b, o, [[s * x + k * 0.04, 0.03, z * 0.9], [s * x + k * 0.045, 0.16, z * 1.6], [s * x + k * 0.045, 0.185, 0], [s * x + k * 0.045, 0.11, -z * 1.7]], 0.017 * gr(1.2, 3), 'pelugemNoite', 4);
    }
  }
  if (Q < 2) { riso(b, -1.255, 0.392, 0.07, 0.009, 'cinto', 0.026, 'cabeca', 0.05); b.p('boca', S(0.045, 7, 4), mat4(0, -1.272, 0.325, 0, 1.3, 0.8, 0.7), 'boca'); }
}, reg));
