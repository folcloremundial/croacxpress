// Mistérios da Volta: lampiões que dormem, rachaduras que cantam, bolhas que batem na porta, brasões sem dono e nós de vento. Estão nos mapas
// desde o primeiro dia; cada família só acorda com um poder de um capítulo bem mais adiante. Os lugares e as falas ficam em retorno-dados.js.
// Os poderes saem da própria história (nada novo para perder no save): Lanterna do Brejo = festa do Bosque (cap. 2), Mergulho = pedido do Tio Otto,
// Coaxo de Eco = degraus da Serra (cap. 4), Pena de Rajada = fim do Ninho (cap. 5), Selo Real = coroação (cap. 6).
// Peso: cada mistério tem duas malhas (dormindo e acordado) com o material do mundo, juntas no espelho de juntos.js: nenhum desenho a mais.
// K: est, sapo, som, vibrar, avisar, falar, salvar, ganharMoedas, ganharSelos, emitir, altura, cenas {…}, cols {…}, agua(zona), casas, pantano, raioCoaxo(), livre(), vidaMax()
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { autorizarImpulso } from '../src/security/fisica.js';
import { TIPOS, ORDEM, PONTOS, DORMIDAS, GANHOU, FIM, PREMIO_CARTA, PREMIO_FIM } from './retorno-dados.js';

let semente = 7; const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;   // sorteio próprio: não mexe no acaso do resto do jogo
const PI = Math.PI, sen = Math.sin, cosn = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (t) => t * t * (3 - 2 * t);
const IDS = PONTOS.map((p) => p.id), DO_TIPO = (t) => PONTOS.filter((p) => p.tipo === t), ONDE = ['vale', 'bosque', 'pantano'];

// ── o jogo salvo ──
const nomes = (v, pode) => (Array.isArray(v) ? [...new Set(v.filter((q) => pode.includes(q)))] : []);
/** lê a parte deste arquivo do save. Save antigo não tem nada disto: começa vazio, e o que a história já deu continua valendo */
export function carregarRetorno(est, d) {
  const r = d?.retorno && typeof d.retorno === 'object' && !Array.isArray(d.retorno) ? d.retorno : {}, cartas = {};
  for (const t of ORDEM) if (['bolsa', 'entregue'].includes(r.cartas?.[t])) cartas[t] = r.cartas[t];
  est.ret = { feitos: nomes(r.feitos, IDS), vistos: nomes(r.vistos, IDS), familias: nomes(r.familias, ORDEM), soube: nomes(r.soube, [...ORDEM, 'lanterna']), cartas, tudo: r.tudo === true, apagada: r.apagada === true,
    deve: (Array.isArray(r.deve) ? r.deve : []).filter((q) => Array.isArray(q) && ['m', 's'].includes(q[0]) && Number.isInteger(q[1]) && q[1] > 0 && q[1] <= 200).slice(0, 12).map((q) => [q[0], q[1], String(q[2] ?? '').slice(0, 40)]) };
  // carta de uma família que já acordou nunca some, mesmo num save pela metade
  for (const t of ORDEM) if (!cartas[t] && est.ret.feitos.some((id) => PONTOS.find((p) => p.id === id).tipo === t)) cartas[t] = 'bolsa';
}
export const salvarRetorno = (est) => ({ retorno: est.ret });
/** o que a história já deu ao sapo */
export const poderes = (est) => ({ luz: est.c2?.fase === 'fim', eco: est.c4?.eco === true || est.c4?.fase === 'fim', bolha: !!est.viz?.feitos?.otto, vento: est.c5?.etapa === 'fim' || !!est.c6?.coroado, selo: est.c6?.coroado === true });

// ── modelos ──
const B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n, aberto = false) => new THREE.CylinderGeometry(a, b, h, n, 1, aberto), I = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), N = (r, h, n) => new THREE.ConeGeometry(r, h, n), T = (r, t, n, m, arc) => new THREE.TorusGeometry(r, t, n, m, arc), D = (r) => new THREE.DodecahedronGeometry(r, 0);
const pilha = () => { const L = [], q = (g, m, c) => { L.push(peca(g, m, R[c], R[c], () => 4)); return q; }; q.L = L; q.vara = (a, b, r0, r1, n, c) => { const A = new THREE.Vector3(...a), Z = new THREE.Vector3(...b), d = Z.clone().sub(A), M = new THREE.Matrix4().compose(A.clone().add(Z).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1)); return q(C(r1, r0, d.length(), n), M, c); }; return q; };
const flor = (q, x, y, z, c, s = 1) => { q(C(0.012 * s, 0.016 * s, 0.2 * s, 4), mat4(x, y + 0.1 * s, z), 'junco'); for (let k = 0; k < 5; k++) { const a = k * 1.257; q(B(0.075 * s, 0.03 * s, 0.075 * s), mat4(x + sen(a) * 0.06 * s, y + 0.21 * s, z + cosn(a) * 0.06 * s, a), c); } q(I(0.035 * s), mat4(x, y + 0.225 * s, z), 'lanterna'); };
const capim = (q, x, z, s = 1) => { for (let k = 0; k < 4; k++) q(N(0.035 * s, 0.3 * s, 3), mat4(x + 0.07 * s * sen(k * 1.7), 0.12 * s, z + 0.07 * s * cosn(k * 1.7), k, 1, 1, 1, 0.25 * cosn(k * 1.7), -0.25 * sen(k * 1.7)), k % 2 ? 'junco' : 'copaViva'); };
/** rostinho: olhos fechados (dorme) ou abertos, bochecha rosada e um sorriso. z = a frente */
const rosto = (q, y, z, s, dorme, abre = 0.095) => {
  for (const l of [-1, 1]) {
    if (dorme) q(B(0.075 * s, 0.02 * s, 0.02), mat4(l * abre * s, y, z, 0, 1, 1, 1, 0, l * 0.28), 'escuro')(B(0.03 * s, 0.018 * s, 0.02), mat4(l * (abre + 0.045) * s, y + 0.017 * s, z, 0, 1, 1, 1, 0, l * 0.9), 'escuro');
    else q(I(0.042 * s, 1), mat4(l * abre * s, y + 0.01 * s, z, 0, 0.85, 1.15, 0.45), 'preto')(I(0.014 * s), mat4(l * abre * s + 0.012 * s, y + 0.028 * s, z + 0.018 * s), 'papelBranco');
    q(B(0.05 * s, 0.028 * s, 0.014), mat4(l * (abre + 0.06) * s, y - 0.055 * s, z - 0.006), 'flRosa');
  }
  if (dorme) q(I(0.02 * s), mat4(0, y - 0.07 * s, z, 0, 1, 1, 0.5), 'escuro'); else for (const l of [-1, 0, 1]) q(B(0.036 * s, 0.018 * s, 0.018), mat4(l * 0.028 * s, y - (l ? 0.062 : 0.072) * s, z, 0, 1, 1, 1, 0, l * 0.5), 'escuro');
};
const MODELO = {
  /** lampião de haste torta com um rosto no vidro. Dormindo, a touca listrada tapa o telhadinho */
  luz(acordado) {
    const q = pilha(); q(C(0.3, 0.42, 0.2, 7), mat4(0, 0.06, 0), 'rochedo')(C(0.2, 0.3, 0.12, 7), mat4(0, 0.2, 0, 0.4), 'rochedoClaro')(I(0.15), mat4(-0.26, 0.12, 0.12, 0, 1.3, 0.5, 1), 'musgoPedra')(I(0.11), mat4(0.22, 0.14, -0.2, 1, 1.3, 0.5, 1), 'musgoPedra');
    q.vara([0, 0.2, 0], [0.03, 1.1, -0.04], 0.085, 0.065, 6, 'tronco').vara([0.03, 1.08, -0.04], [0, 1.82, 0], 0.068, 0.055, 6, 'tronco').vara([0, 1.8, -0.02], [0, 2.06, 0.22], 0.055, 0.05, 5, 'tronco').vara([0, 2.05, 0.2], [0, 1.99, 0.52], 0.05, 0.035, 5, 'tronco');
    q(C(0.09, 0.09, 0.05, 7), mat4(0.03, 1.09, -0.04), 'bandeira')(T(0.05, 0.014, 4, 7), mat4(0, 1.91, 0.52), 'bandeira');
    for (const [x, y, r] of [[-0.07, 0.75, -0.7], [0.1, 1.42, 0.7]]) q(I(0.075), mat4(x, y, 0.03, r, 1.3, 0.35, 0.8, 0, r), 'copaViva');
    const y = 1.52, z = 0.52; q(C(0.2, 0.17, 0.36, 8), mat4(0, y, z), acordado ? 'papelAmar' : 'lanternaApagada')(C(0.19, 0.13, 0.08, 8), mat4(0, y - 0.21, z), 'madeira')(C(0.05, 0.02, 0.07, 5), mat4(0, y - 0.28, z), 'bandeira')(C(0.24, 0.215, 0.045, 8), mat4(0, y + 0.2, z), 'madeira');
    for (let k = 0; k < 4; k++) { const a = PI / 4 + k * PI / 2; q(B(0.025, 0.36, 0.025), mat4(sen(a) * 0.195, y, z + cosn(a) * 0.195, a), 'madeira'); } rosto(q, y + 0.03, z + 0.2, 1.05, !acordado);
    const touca = (x, ty, tz, s, rz) => { const p = (a, b) => [x + a * s, ty + b * s, tz]; q(C(0.225 * s, 0.24 * s, 0.09 * s, 8), mat4(x, ty, tz, 0, 1, 1, 1, 0, rz), 'papelBranco')(C(0.15 * s, 0.215 * s, 0.17 * s, 8), mat4(...p(0.02, 0.12), 0, 1, 1, 1, 0, rz - 0.12), 'papelAzul')(C(0.085 * s, 0.15 * s, 0.14 * s, 7), mat4(...p(0.075, 0.25), 0, 1, 1, 1, 0, rz - 0.5), 'papelBranco')(N(0.085 * s, 0.24 * s, 6), mat4(...p(0.2, 0.31), 0, 1, 1, 1, 0, rz - 1.35), 'papelAzul')(I(0.07 * s, 1), mat4(...p(0.32, 0.29)), 'papelBranco'); };
    if (!acordado) touca(0, y + 0.25, z, 1, 0);
    else {
      q(N(0.27, 0.2, 8), mat4(0, y + 0.32, z), 'telhado')(I(0.045), mat4(0, y + 0.44, z), 'bandeira'); touca(0.02, 1.3, -0.1, 0.62, 2.7);   // a touca ficou pendurada na haste
      for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.3; q(N(0.028, 0.13, 4), mat4(sen(a) * 0.36, y + cosn(a) * 0.36, z - 0.02, 0, 1, 1, 0.6, 0, -a), 'papelAmar'); }   // raios de luz
      for (let k = 0; k < 9; k++) { const a = k * PI * 2 / 9; q(B(0.2, 0.02, 0.09), mat4(sen(a) * 0.85, 0.035, 0.3 + cosn(a) * 0.85, a), k % 2 ? 'lanterna' : 'papelAmar'); } flor(q, -0.42, 0, 0.28, 'papelRosa', 1.1); flor(q, 0.45, 0, 0.12, 'papelBranco');
    }
    capim(q, 0.36, -0.12); capim(q, -0.38, -0.16, 0.8); return juntar(q.L);
  },
  /** pedra partida ao meio por uma fenda acesa: cada metade tem um olho, e a fenda é o nariz da cantoria */
  eco(acordado) {
    const q = pilha(), afasta = acordado ? 0.46 : 0, gira = acordado ? 0.26 : 0;
    for (const s of [-1, 1]) { const cx = s * (0.5 + afasta), rz = -s * gira, m = (x, y, z, ...o) => { const X = x * cosn(rz) - y * sen(rz), Y = x * sen(rz) + y * cosn(rz); return mat4(cx + X, 0.02 + Y, z, o[0] ?? 0, o[1] ?? 1, o[2] ?? 1, o[3] ?? 1, 0, (o[4] ?? 0) + rz); };
      q(D(0.62), m(s * 0.04, 0.62, 0, s * 0.35, 0.86, 1.28, 0.92), 'rochedo')(D(0.4), m(s * 0.2, 0.26, 0.24, s, 1, 0.8, 0.9), 'rochedoClaro')(I(0.3), m(s * 0.04, 1.32, -0.06, s, 1.25, 0.32, 1.1), 'musgoPedra')(I(0.16), m(s * 0.36, 0.95, 0.2, s, 1, 0.5, 1), 'musgoPedra');
      const z = 0.58; if (!acordado) q(B(0.15, 0.035, 0.03), m(s * -0.08, 0.86, z, 0, 1, 1, 1, s * 0.25), 'escuro')(B(0.05, 0.03, 0.03), m(s * 0.02, 0.885, z - 0.01, 0, 1, 1, 1, s * 0.9), 'escuro'); else q(I(0.085, 1), m(s * -0.06, 0.88, z - 0.01, 0, 0.85, 1.2, 0.45), 'preto')(I(0.028), m(s * -0.06 + 0.02, 0.92, z + 0.03), 'papelBranco');
      q(B(0.11, 0.06, 0.02), m(s * 0.06, 0.72, z - 0.03), 'flRosa'); }
    if (!acordado) { const zig = [[0.02, 0.1], [-0.07, 0.3], [0.06, 0.5], [-0.06, 0.7], [0.07, 0.92], [-0.02, 1.14]]; for (let k = 0; k < 5; k++) { const [a, b] = zig[k], [c, d] = zig[k + 1]; for (const [w, z, cor] of [[0.1, 0.4, 'escuro'], [0.045, 0.43, 'papelAzul']]) q(B(w, Math.hypot(c - a, d - b) + 0.04, 0.3), mat4((a + c) / 2, (b + d) / 2, z, 0, 1, 1, 1, 0, -Math.atan2(c - a, d - b)), cor); }
      for (const [x, y, s] of [[-0.28, 1.62, 1], [0.3, 1.78, 0.85]]) q(I(0.055 * s, 1), mat4(x, y, 0.1, 0, 1.2, 0.9, 1), 'papelAzul')(B(0.022 * s, 0.2 * s, 0.022), mat4(x + 0.05 * s, y + 0.1 * s, 0.1), 'papelAzul')(B(0.09 * s, 0.035 * s, 0.022), mat4(x + 0.09 * s, y + 0.185 * s, 0.1, 0, 1, 1, 1, 0, -0.4), 'papelAzul'); }
    else { q(C(0.42, 0.5, 0.1, 9), mat4(0, 0.05, 0), 'palha'); for (let k = 0; k < 9; k++) { const a = k * 0.7; q(B(0.3, 0.04, 0.05), mat4(sen(a) * 0.42, 0.12, cosn(a) * 0.42, a, 1, 1, 1, 0.1, 0.15 * sen(k * 3)), k % 2 ? 'palhaPonta' : 'palha'); }
      for (const [x, z, h, r, c] of [[0, -0.05, 0.85, 0.12, 'papelAzul'], [-0.2, 0.05, 0.55, 0.09, 'lilas'], [0.2, 0.02, 0.62, 0.1, 'papelAzul'], [0.08, 0.2, 0.36, 0.07, 'lilas'], [-0.08, -0.24, 0.5, 0.08, 'lilas']]) q(C(r * 0.8, r, h * 0.7, 6), mat4(x, 0.08 + h * 0.35, z, x * 3, 1, 1, 1, z, -x), c)(N(r * 0.8, h * 0.3, 6), mat4(x * (1 + h * 0.75), 0.08 + h * 0.82, z * (1 + h * 0.4), x * 3, 1, 1, 1, z, -x), 'papelBranco');
      flor(q, -0.35, 0.05, 0.4, 'papelRosa'); flor(q, 0.32, 0.05, 0.45, 'lilas'); }
    capim(q, 1.0 + afasta, 0.3); capim(q, -1.0 - afasta, 0.2, 1.2); q(D(0.16), mat4(-0.75 - afasta, 0.05, 0.55, 1), 'rochedoClaro')(D(0.12), mat4(0.8 + afasta, 0.04, 0.6, 2), 'rochedo'); return juntar(q.L);
  },
  /** portinha redonda em cima de uma folha de vitória-régia. y = 0 na superfície da água */
  bolha(acordado) {
    const q = pilha(); q(C(0.86, 0.8, 0.06, 12), mat4(0, 0.03, 0), 'junco')(C(0.66, 0.66, 0.02, 12), mat4(0, 0.068, 0), 'copaViva'); for (let k = 0; k < 12; k++) { const a = k * PI / 6; q(B(0.46, 0.13, 0.05), mat4(sen(a) * 0.84, 0.09, cosn(a) * 0.84, a, 1, 1, 1, 0.2), k % 2 ? 'junco' : 'copaViva'); }
    for (const s of [-1, 1]) q(D(0.13), mat4(s * 0.42, 0.12, -0.02, s), 'rochedoClaro'); q(T(0.46, 0.085, 5, 12), mat4(0, 0.6, 0), 'madeira'); for (let k = 0; k < 6; k++) { const a = k * PI / 3 + 0.5; q(I(0.035), mat4(sen(a) * 0.46, 0.6 + cosn(a) * 0.46, 0.085), 'bandeira'); }
    q(B(0.5, 0.07, 0.3), mat4(0, 0.1, 0.14), 'tabua'); const g = acordado ? -1.9 : 0, px = (x) => -0.4 + (x + 0.4) * cosn(g), pz = (x, z = 0) => -(x + 0.4) * sen(g) + z * cosn(g), P = (x, y, z, rx = 0, s = 1) => mat4(px(x) + z * sen(g), 0.6 + y, pz(x, z), g, s, s, s, rx);
    q(C(0.41, 0.41, 0.07, 12), P(0, 0, 0, PI / 2), 'papelVerm'); for (const x of [-0.2, 0, 0.2]) q(B(0.025, 0.74 - Math.abs(x) * 0.9, 0.02), P(x, 0, 0.04), 'flVermelha'); q(C(0.13, 0.13, 0.03, 9), P(0, 0.13, 0.045, PI / 2), 'papelAzul')(T(0.13, 0.025, 4, 9), P(0, 0.13, 0.055), 'bandeira')(I(0.05, 1), P(0.27, -0.03, 0.08), 'lanterna')(T(0.06, 0.016, 4, 8), P(0, -0.15, 0.075), 'bandeira');
    const bolha = (x, y, z, r) => q(I(r, 1), mat4(x, y, z), 'papelAzul')(I(r * 0.3), mat4(x - r * 0.4, y + r * 0.45, z + r * 0.72), 'papelBranco');
    if (!acordado) { bolha(0.62, 0.24, 0.25, 0.12); bolha(-0.64, 0.2, 0.2, 0.09); bolha(0.5, 0.46, -0.1, 0.07); bolha(-0.52, 0.34, -0.3, 0.12); }
    else { q(C(0.4, 0.4, 0.03, 12), mat4(0, 0.6, -0.05, 0, 1, 1, 1, PI / 2), 'papelAmar')(C(0.3, 0.3, 0.03, 10), mat4(0, 0.6, -0.03, 0, 1, 1, 1, PI / 2), 'papelBranco'); for (let k = 0; k < 7; k++) { const a = k * 0.9; q(N(0.1, 0.32, 4), mat4(0.1 + sen(a) * 0.12, 0.2, 0.42 + cosn(a) * 0.12, a, 1, 1, 0.5, 0.7), k % 2 ? 'papelRosa' : 'papelBranco'); } q(I(0.08, 1), mat4(0.1, 0.24, 0.42), 'lanterna'); bolha(0.46, 1.12, 0, 0.1); bolha(-0.3, 1.22, 0.1, 0.07); bolha(0.1, 1.36, 0.05, 0.12); }
    return juntar(q.L);
  },
  /** estela de pedra com um escudo. Em branco até ver o Selo Real; depois, coroa, envelope e bandeiras */
  selo(acordado) {
    const q = pilha(); q(B(1.5, 0.2, 0.86), mat4(0, 0.08, 0), 'rochedo')(B(1.2, 0.18, 0.62), mat4(0, 0.26, 0), 'rochedoClaro')(B(0.94, 1.3, 0.28), mat4(0, 0.98, 0), 'matacaoLuz')(C(0.47, 0.47, 0.28, 12), mat4(0, 1.62, 0, 0, 1, 1, 1, PI / 2), 'matacaoLuz')(T(0.47, 0.05, 4, 10, PI), mat4(0, 1.62, 0.13), 'rochedo');
    for (const s of [-1, 1]) q(B(0.09, 1.34, 0.34), mat4(s * 0.47, 0.98, 0), 'rochedo')(D(0.12), mat4(s * 0.6, 0.42, 0.22, s), 'rochedoClaro'); q(I(0.2), mat4(-0.4, 1.95, 0, 0, 1.3, 0.4, 0.9), 'musgoPedra')(I(0.15), mat4(0.46, 0.38, 0.12, 0, 1.3, 0.5, 0.9), 'musgoPedra');
    const z = 0.16, y = 1.32, cor = acordado ? 'papelAzul' : 'nuvemSeca', beira = acordado ? 'bandeira' : 'rochedo';
    { const f = (s, zz, c) => { const w = 0.31 * s, h = 0.31 * s, b = 0.42 * s, F = [[-w, h], [w, h], [w, -0.06 * s], [0, -b], [-w, -0.06 * s]], p = []; const t = (...i) => { for (const k of i) p.push(F[k][0], F[k][1], 0.03); }; t(0, 4, 3); t(0, 3, 2); t(0, 2, 1); for (let k = 0; k < 5; k++) { const [a, b2] = [F[k], F[(k + 1) % 5]]; p.push(a[0], a[1], -0.03, a[0], a[1], 0.03, b2[0], b2[1], 0.03, a[0], a[1], -0.03, b2[0], b2[1], 0.03, b2[0], b2[1], -0.03); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q(g, mat4(0, y, zz), c); }; f(1.12, z, beira); f(0.94, z + 0.03, cor); }
    q(B(0.62, 0.15, 0.03), mat4(0, 0.6, z), 'rochedoClaro'); for (const x of [-0.2, -0.07, 0.06, 0.2]) q(B(0.08, 0.025, 0.02), mat4(x, 0.6, z + 0.02), 'escuro');
    if (!acordado) { q(B(0.2, 0.03, 0.02), mat4(-0.1, y + 0.1, z + 0.065, 0, 1, 1, 1, 0, 0.5), 'rochedo')(B(0.14, 0.03, 0.02), mat4(0.1, y - 0.1, z + 0.065, 0, 1, 1, 1, 0, -0.6), 'rochedo'); for (const s of [-1, 1]) q.vara([s * 0.86, 0, 0.02], [s * 0.86, 1.72, 0.02], 0.045, 0.035, 5, 'tronco'), q(C(0.07, 0.07, 0.5, 6), mat4(s * 0.86, 1.6, 0.02, 0, 1, 1, 1, 0, PI / 2), 'nuvemSeca'); for (const a of [0.2, 0.8, 1.4]) q(B(0.4, 0.012, 0.012), mat4(0.5 + cosn(a) * 0.2, 1.72 + sen(a) * 0.12, 0.1, 0, 1, 1, 1, 0, a), 'teia'); }
    else {
      const k = z + 0.07; q(B(0.3, 0.06, 0.03), mat4(0, y + 0.09, k), 'papelAmar'); for (const x of [-0.12, 0, 0.12]) q(N(0.05, x ? 0.12 : 0.16, 4), mat4(x, y + 0.17 + (x ? 0 : 0.02), k, 0, 1, 1, 0.5), 'papelAmar')(I(0.024), mat4(x, y + 0.25 + (x ? 0 : 0.03), k), 'papelVerm'); q(B(0.3, 0.19, 0.03), mat4(0, y - 0.09, k), 'papelBranco'); for (const s of [-1, 1]) q(B(0.17, 0.018, 0.012), mat4(s * 0.07, y - 0.055, k + 0.02, 0, 1, 1, 1, 0, s * 0.6), 'nuvemSeca'); q(I(0.036), mat4(0, y - 0.11, k + 0.02, 0, 1, 1, 0.5), 'papelVerm');
      for (const s of [-1, 1]) { q.vara([s * 0.86, 0, 0.02], [s * 0.86, 2.1, 0.02], 0.045, 0.035, 5, 'madeira'); q(B(0.52, 0.045, 0.045), mat4(s * 0.86, 1.98, 0.06), 'madeira')(I(0.07, 1), mat4(s * 0.86, 2.16, 0.02), 'papelAmar')(B(0.42, 0.72, 0.03), mat4(s * 0.86, 1.6, 0.09), 'papelVerm')(B(0.42, 0.07, 0.035), mat4(s * 0.86, 1.34, 0.092), 'papelAmar'); for (const x of [-0.13, 0, 0.13]) q(N(0.075, 0.16, 3), mat4(s * 0.86 + x, 1.17, 0.09, 0, 1, 1, 0.3, PI), 'papelVerm'); q(B(0.16, 0.05, 0.02), mat4(s * 0.86, 1.62, 0.115), 'papelAmar'); for (const x of [-0.06, 0, 0.06]) q(N(0.028, 0.08, 4), mat4(s * 0.86 + x, 1.68, 0.115, 0, 1, 1, 0.4), 'papelAmar'); }
      flor(q, -0.5, 0.34, 0.26, 'papelRosa'); flor(q, 0.5, 0.34, 0.26, 'papelBranco');
    }
    capim(q, -0.82, 0.34); capim(q, 0.84, 0.3, 0.8); return juntar(q.L);
  },
  /** mastro com o vento amarrado num laço; solto, as fitas voam e o cata-vento gira (o giro é a malha `helice`) */
  vento(acordado) {
    const q = pilha(); for (let k = 0; k < 5; k++) { const a = k * 1.257; q(D(0.17), mat4(sen(a) * 0.24, 0.05, cosn(a) * 0.24, a), k % 2 ? 'rochedo' : 'rochedoClaro'); } q.vara([0, 0, 0], [0.02, 1.3, 0], 0.075, 0.062, 6, 'madeira').vara([0.02, 1.28, 0], [0, 2.5, 0], 0.062, 0.05, 6, 'madeira'); for (const y of [0.55, 1.9]) q(C(0.082, 0.082, 0.06, 6), mat4(0.01, y, 0), 'bandeira'); q(I(0.08, 1), mat4(0, 2.55, 0), 'bandeira');
    const CORES = ['papelAzul', 'papelBranco', 'junco'];
    if (!acordado) {   // o redemoinho gordinho preso no laço, com cara de sono contrariado
      q(I(0.36, 1), mat4(0.02, 1.28, 0.1, 0, 1, 0.92, 0.95), 'papelBranco')(I(0.22, 1), mat4(-0.26, 1.42, 0.02), 'nuvemViva')(I(0.2, 1), mat4(0.3, 1.38, 0.0), 'nuvemViva')(N(0.2, 0.46, 7), mat4(0.03, 0.86, 0.08, 0, 1, 1, 1, PI), 'nuvemViva')(T(0.1, 0.03, 4, 8, 4.6), mat4(0.02, 1.68, 0.06, 0, 1, 1, 1, 0, 0.6), 'papelBranco'); rosto(q, 1.36, 0.43, 1.5, true);
      q(T(0.35, 0.05, 5, 12), mat4(0.02, 1.16, 0.08, 0, 1, 1, 1, PI / 2 - 0.12), 'papelVerm')(T(0.33, 0.045, 5, 12), mat4(0.02, 1.2, 0.09, 0.4, 1, 1, 1, PI / 2 + 0.2), 'flVermelha'); for (const s of [-1, 1]) q(T(0.12, 0.04, 4, 8), mat4(0.02 + s * 0.13, 1.12, 0.46, 0, 1, 0.7, 1, 0, s * 0.3), 'papelVerm')(B(0.08, 0.3, 0.025), mat4(0.02 + s * 0.09, 0.93, 0.46, 0, 1, 1, 1, 0, s * 0.3), 'flVermelha'); q(I(0.065), mat4(0.02, 1.12, 0.49), 'papelVerm');
    } else {
      for (let f = 0; f < 3; f++) for (let k = 0; k < 7; k++) { const y = 2.3 - f * 0.34, w = 0.13 - k * 0.008, a = 0.5 * sen(k * 1.05 + f * 1.4); q(B(0.25, w, 0.02), mat4(-0.13 - k * 0.225, y - k * 0.035 + 0.1 * sen(k * 1.05 + f), 0.02 + 0.09 * sen(k * 0.9 + f * 2), 0.35 * cosn(k * 0.9 + f * 2), 1, 1, 1, 0, a * 0.5), CORES[f]); }
      for (let k = 0; k < 11; k++) { const a = k * PI * 2 / 11; q(B(0.24, 0.02, 0.07), mat4(sen(a) * (0.95 + 0.12 * (k % 2)), 0.04, cosn(a) * (0.95 + 0.12 * (k % 2)), a + 0.35), k % 2 ? 'papelBranco' : 'papelAzul'); } q(T(0.12, 0.04, 4, 8), mat4(0.3, 0.09, 0.3, 0.6, 1, 0.8, 1, PI / 2), 'papelVerm')(B(0.3, 0.02, 0.07), mat4(0.45, 0.05, 0.14, 0.9), 'flVermelha');
    }
    capim(q, 0.3, -0.22, 0.9); return juntar(q.L);
  },
};
const helice = () => { const q = pilha(); for (let k = 0; k < 4; k++) { const a = k * PI / 2; q(N(0.15, 0.42, 3), mat4(sen(a) * 0.24, cosn(a) * 0.24, 0, 0, 1, 1, 0.3, 0, -a + 0.35), k % 2 ? 'papelVerm' : 'papelAmar'); } q(I(0.065, 1), mat4(0, 0, 0.05), 'papelBranco'); return juntar(q.L); };
/** a Lanterna do Brejo: um vaga-lume que carrega um potinho aceso e voa atrás do ombro do sapo */
const lanterna = () => { const q = pilha(); q(C(0.075, 0.065, 0.12, 7), mat4(0, 0, 0), 'papelAmar')(C(0.082, 0.082, 0.025, 7), mat4(0, 0.07, 0), 'madeira')(C(0.07, 0.05, 0.03, 7), mat4(0, -0.07, 0), 'madeira')(T(0.05, 0.01, 4, 8, PI), mat4(0, 0.08, 0), 'bandeira')(I(0.075, 1), mat4(0, 0.215, 0.01, 0, 1, 0.9, 1.1), 'escuro')(I(0.06, 1), mat4(0, 0.2, -0.085, 0, 1, 0.9, 1.2), 'papelAmar'); for (const s of [-1, 1]) q(I(0.022), mat4(s * 0.034, 0.235, 0.075), 'papelBranco')(I(0.011), mat4(s * 0.034, 0.236, 0.094), 'preto')(B(0.008, 0.07, 0.008), mat4(s * 0.03, 0.3, 0.05, 0, 1, 1, 1, 0.4, -s * 0.3), 'escuro')(I(0.012), mat4(s * 0.042, 0.335, 0.064), 'papelAmar'); return juntar(q.L); };
const asa = () => { const q = pilha(); for (const s of [-1, 1]) q(I(0.075), mat4(s * 0.09, 0.29, -0.03, 0, 1.25, 0.16, 0.7, 0, s * 0.5), 'papelBranco'); return juntar(q.L); };

export function criarRetorno(K) {
  const { est, sapo, som, avisar } = K, X = { total: PONTOS.length }, alt = K.altura;
  const mats = { vale: materialMundo(), bosque: null, pantano: materialMundo({ clareira: true }) }; mats.bosque = mats.vale;
  const S = () => est.ret, tem = (id) => S().feitos.includes(id), pode = (t) => poderes(est)[t], dist = (q) => Math.hypot(q.x - sapo.x, q.z - sapo.z), zona = () => (est.dentro ? null : est.zona);
  const malha = (z, g, x, y, w, ry) => { const m = new THREE.Mesh(g, mats[z]); m.position.set(x, y, w); m.rotation.y = ry; m.visible = false; K.cenas[z].add(m); return m; };
  const G = {}, geo = (t, v) => (G[t + v] ??= MODELO[t](!!v)); let H = null;
  const solido = (z, x, w, r, base, topo) => K.cols[z].adicionar({ x, z: w, r, base, topo, tipo: 'pedra', y0: base, y1: topo });
  const troca = (l, on) => { for (const s of l) { s.base = on ? s.y0 : -999; s.topo = on ? s.y1 : -999; } };

  // ── monta: cada lugar, com as duas malhas e a colisão no formato de cada uma ──
  const lista = PONTOS.map((p, i) => {
    const pontas = [{ x: p.x, z: p.z, ry: p.ry }, ...(p.outra ? [p.outra] : [])].map((e) => {
      const y = alt(e.x, e.z), dorme = malha(p.zona, geo(p.tipo, 0), e.x, y, e.z, e.ry), vivo = malha(p.zona, geo(p.tipo, 1), e.x, y, e.z, e.ry), em = (u, v) => [e.x + cosn(e.ry) * u + sen(e.ry) * v, e.z - sen(e.ry) * u + cosn(e.ry) * v], sd = [], sv = [];
      if (p.tipo === 'luz') solido(p.zona, e.x, e.z, 0.24, y - 0.4, y + 1.9);
      else if (p.tipo === 'vento') solido(p.zona, e.x, e.z, 0.2, y - 0.4, y + 2.5);
      else if (p.tipo === 'selo') for (const u of [-0.42, 0, 0.42]) solido(p.zona, ...em(u, 0), 0.3, y - 0.4, y + 1.95);
      else if (p.tipo === 'eco') { for (const s of [-1, 1]) { sd.push(solido(p.zona, ...em(s * 0.52, 0), 0.56, y - 0.4, y + 1.35)); sv.push(solido(p.zona, ...em(s * 1.02, 0), 0.54, y - 0.4, y + 1.3)); } sv.push(solido(p.zona, ...em(0, -0.05), 0.3, y - 0.4, y + 0.6)); }
      const h = p.tipo === 'vento' ? malha(p.zona, H ??= helice(), e.x + sen(e.ry) * 0.14, y + 2.34, e.z + cosn(e.ry) * 0.14, e.ry) : null;
      return { x: e.x, z: e.z, ry: e.ry, y, dorme, vivo, sd, sv, h, em };
    });
    return { ...p, i, y: pontas[0].y, pontas, acorda: 9, visto: false, prox: 1 + i % 4, diz: null, fala: p.diz };
  });
  const guia = {}; for (const z of ONDE) guia[z] = { m: malha(z, G.lan ??= lanterna(), 0, 0, 0, 0), a: malha(z, G.asa ??= asa(), 0, 0, 0, 0) };
  const arruma = (p) => { const v = tem(p.id); for (const e of p.pontas) { troca(e.sd, !v); troca(e.sv, v); } p.ok = v; }; for (const p of lista) arruma(p);
  const ondeCarta = (t) => { const c = DORMIDAS[t], casa = c.casa && K.casas.find((q) => q.id === c.casa); return casa ? { zona: 'vale', x: (casa.caixa ?? casa).x, z: (casa.caixa ?? casa).z } : c; };

  const brilhos = (x, y, z, cores, n = 24, v = 1.8, grav = 3) => { for (let k = 0; k < n; k++) { const a = k * 2.4, r = v * (0.6 + 0.4 * ((k * 0.618) % 1)); K.emitir({ x, y, z, vx: cosn(a) * r, vy: 1 + (k % 5) * 0.55, vz: sen(a) * r, grav, vida: 1 + (k % 3) * 0.25, cores, tam: 1 + (k % 3) }); } };
  const fila = [], depois = (t, f) => fila.push({ t, f });
  let merg = null, voo = null, canto = null, pagaT = 0, zAnt = null, calmo = 0, guiaP = null, piscaT = 1, descansa = 0;

  // ── contagens (pausa) ──
  X.feitos = () => S().feitos.length; X.daFamilia = (t) => DO_TIPO(t).filter((p) => tem(p.id)).length; X.cartas = () => ORDEM.filter((t) => S().cartas[t] === 'entregue').length;
  X.linhas = () => [...ORDEM.map((t) => { const L = DO_TIPO(t); return L.some((p) => S().vistos.includes(p.id) || tem(p.id)) ? `${TIPOS[t].nome} ${X.daFamilia(t)}/${L.length}` : '? ? ? ? ?'; }), `CARTAS DORMIDAS ENTREGUES ${X.cartas()}/${ORDEM.length}`,
    ...ORDEM.filter((t) => S().cartas[t] === 'bolsa').map((t) => `NA BOLSA: PARA ${DORMIDAS[t].para}, ${DORMIDAS[t].onde}`)];

  // ── acordar um mistério ──
  function acordar(p) {
    if (tem(p.id)) return; const s = S(), t = TIPOS[p.tipo]; s.feitos.push(p.id); if (!s.vistos.includes(p.id)) s.vistos.push(p.id); s.deve.push(['m', t.moedas, '']); arruma(p); p.acorda = 0; p.vira = true;
    const primeira = !s.cartas[p.tipo]; if (primeira) s.cartas[p.tipo] = 'bolsa'; const todos = X.daFamilia(p.tipo) === DO_TIPO(p.tipo).length;
    if (todos && !s.familias.includes(p.tipo)) { s.familias.push(p.tipo); s.deve.push(['s', t.selos, t.nome]); }
    const fim = s.feitos.length === PONTOS.length && !s.tudo; if (fim) { s.tudo = true; s.deve.push(['m', PREMIO_FIM[0], ''], ['s', PREMIO_FIM[1], 'MISTÉRIOS DA VOLTA']); } K.salvar(); pagaT = 1.4;
    for (const e of p.pontas) {
      const y = p.tipo === 'bolha' ? nivel(p, e) : e.y;
      if (p.tipo === 'luz') brilhos(e.x + sen(e.ry) * 0.6, y + 1.6, e.z + cosn(e.ry) * 0.6, [10, 9, 7, 15], 34, 2.2, 1.5); else if (p.tipo === 'eco') { brilhos(e.x, y + 0.7, e.z, [13, 6, 5], 22, 2.6, 9); brilhos(e.x, y + 1, e.z, [12, 7, 14], 22, 1.6, 1); }
      else if (p.tipo === 'bolha') brilhos(e.x, y + 0.6, e.z, [12, 7, 6], 34, 1.7, -0.4); else if (p.tipo === 'selo') { brilhos(e.x, y + 1.6, e.z, [10, 8, 7, 12], 40, 2.6, 4); } else brilhos(e.x, y + 1.3, e.z, [7, 12, 11, 6], 40, 3, 0.4);
    }
    K.vibrar([20, 30, 60]); if (p.tipo === 'luz') { som.presente(); [523, 659, 784].forEach((h, k) => depois(0.12 * k, () => som.notaPedra(h))); } else if (p.tipo === 'eco') { som.quebra(); som.bum(0.3); som.presente(); } else if (p.tipo === 'bolha') { som.estoura(); som.presente(); } else if (p.tipo === 'selo') { som.placa(); som.bum(0.35); som.presente(); } else { som.farfalhar(); som.presente(); depois(0.25, () => som.farfalhar()); }
    avisar(`${t.nome} ${X.daFamilia(p.tipo)}/${DO_TIPO(p.tipo).length}`, 2.4);
    depois(1.1, () => K.falar([...p.fala, ...(primeira ? [DORMIDAS[p.tipo].achou] : []), ...(fim ? FIM : [])]));
  }
  X.acordar = (id) => { const p = lista.find((q) => q.id === id); if (p) acordar(p); };   // só os testes chamam
  const nivel = (p, e) => { const s = K.agua(p.zona)?.superficie(e.x, e.z) ?? -99; return Math.max(s, e.y + 0.02); };
  function olhar(p) { const s = S(), t = TIPOS[p.tipo]; som.toque(); if (!s.vistos.includes(p.id)) { s.vistos.push(p.id); K.salvar(); } K.falar(t.olha); }
  function entregar(t) { const s = S(), c = DORMIDAS[t]; if (s.cartas[t] !== 'bolsa') return; s.cartas[t] = 'entregue'; s.deve.push(['m', PREMIO_CARTA[0], ''], ['s', PREMIO_CARTA[1], 'CARTA DORMIDA']); est.stats && (est.stats.entregas = (est.stats.entregas ?? 0) + 1); K.salvar(); pagaT = 0.6; som.carta(); K.vibrar([15, 20, 30]); brilhos(sapo.x, sapo.y + 0.9, sapo.z, [7, 10, 14], 20); K.falar(c.falas); }

  // ── a rachadura escuta o coaxo (de qualquer lugar perto) e a resposta volta depois ──
  X.coaxo = () => { const z = zona(); for (const p of lista) if (p.zona === z && p.tipo === 'eco' && !tem(p.id) && dist(p) < K.raioCoaxo() + 1.1) {
    if (!pode('eco')) { depois(0.5, () => { som.notaPedra(262); p.diz = { txt: '( ...CRÓ? )', t: 1.8 }; }); return; } if (!canto) { canto = { p, t: 0, n: 0 }; } return; } };

  // ── voar de uma ponta do laço à outra ──
  const chegada = (e) => { for (let k = 0; k < 8; k++) { const [x, z] = [e.x + sen(e.ry + k * PI / 4) * 1.5, e.z + cosn(e.ry + k * PI / 4) * 1.5]; if (!voo && !K.cols[zona()].bate(x, z, 0.4, alt(x, z)) && Math.abs(alt(x, z) - e.y) < 0.7) return [x, z]; } return [e.x + sen(e.ry) * 1.5, e.z + cosn(e.ry) * 1.5]; };
  function voar(p, de) {
    const e = p.pontas[1 - de], [x1, z1] = chegada(e), L = Math.hypot(x1 - sapo.x, z1 - sapo.z); sapo.carga = null; sapo.guiado = null;
    voo = { p, para: 1 - de, x0: sapo.x, y0: sapo.y, z0: sapo.z, x1, y1: alt(x1, z1), z1, t: 0, dur: lim(L / 21, 2.4, 6.4), alto: lim(3 + L * 0.13, 6, 19), L, rumo: Math.atan2(x1 - sapo.x, z1 - sapo.z), y: sapo.y }; som.farfalhar(); som.quique?.(); K.vibrar([15, 20, 40]); brilhos(sapo.x, sapo.y + 0.3, sapo.z, [7, 12, 11], 24, 2.2, 0.5);
  }
  X.voando = () => !!voo; X.voo = () => voo;
  /** um passo no lugar da física normal: um arco por cima das árvores, sempre acima do relevo */
  X.guiar = (dt) => {
    const v = voo; if (Math.hypot(sapo.x - (v.x ?? v.x0), sapo.z - (v.z ?? v.z0)) > 1.5) { voo = null; return; }   // foi levado para outro lugar (menu, desmaio)
    v.t += dt; const u = Math.min(1, v.t / v.dur), k = suave(u) * 0.55 + u * 0.45, x = v.x0 + (v.x1 - v.x0) * k, z = v.z0 + (v.z1 - v.z0) * k, arco = 4 * k * (1 - k), chao = alt(x, z), folga = Math.min(1, Math.min(k, 1 - k) * 7);
    let y = Math.max(v.y0 + (v.y1 - v.y0) * k + v.alto * arco, chao + 9 * suave(folga)); y = Math.max(y, chao + 0.02); const vy = (y - v.y) / Math.max(dt, 1e-4); v.y = y; v.x = x; v.z = z;
    sapo.rumo = sapo.rumoAlvo = sapo.rumo + Math.atan2(sen(v.rumo - sapo.rumo), cosn(v.rumo - sapo.rumo)) * (1 - Math.exp(-dt * 12)); sapo.alto = true; sapo.descanso = 0.6; sapo.vy = u < 1 ? lim(vy, -7, 9) : 0; sapo.posar(dt, x, y, z, u < 1 ? 'ar' : 'chao', chao);
    if (sorte() < dt * 40) { const a = sorte() * 6.28; K.emitir({ x: x + cosn(a) * 0.5, y: y + 0.2 + sorte() * 0.6, z: z + sen(a) * 0.5, vx: -(v.x1 - v.x0) / v.dur * 0.25, vy: 0.2, vz: -(v.z1 - v.z0) / v.dur * 0.25, grav: 0, vida: 0.9, cores: [7, 12, 6, 11], tam: 2 }); }
    if (u === 1) { voo = null; autorizarImpulso(); Object.assign(sapo, { vx: 0, vz: 0, vy: 0, yTopo: y, perigo: false }); som.pouso(0.35); som.farfalhar(); K.vibrar(20); brilhos(x, y + 0.2, z, [7, 12, 11], 20, 2, 1); }
  };

  // ── pílulas ──
  X.acoes = () => {
    const L = [], z = zona(); if (!ONDE.includes(z) || voo || merg || canto || !K.livre()) return L; const chao = sapo.estado !== 'ar';
    for (const p of lista) if (p.zona === z) p.pontas.forEach((e, k) => { const d = dist(e); if (d > 2.7) return; const t = TIPOS[p.tipo];
      if (tem(p.id)) { if (p.tipo === 'vento' && chao && !sapo.nadando && Math.abs(sapo.y - e.y) < 1.2) L.push({ rot: `VOAR: ${p.nomes[1 - k]}`, icone: 'planar', cor: 11, f: () => voar(p, k) }); return; }
      if (p.tipo === 'bolha' ? Math.abs(sapo.y - nivel(p, e)) > 1.6 : Math.abs(sapo.y - e.y) > 1.6) return;
      if (!pode(p.tipo)) { L.push({ rot: 'OLHAR', icone: 'fala', cor: 6, f: () => olhar(p) }); return; }
      if (p.tipo === 'eco') L.push({ rot: 'COAXE PARA A PEDRA', icone: 'nota', cor: 12, f: () => K.cantar() });
      else if (p.tipo === 'bolha') { if (sapo.nadando) L.push({ rot: t.rot, icone: t.icone, cor: t.cor, f: () => { merg = { p, t: 0, dur: 2.4 }; som.agua(0.8); K.vibrar(20); } }); }
      else if (chao) L.push({ rot: t.rot, icone: t.icone, cor: t.cor, f: () => { acordar(p); } }); });
    for (const t of ORDEM) if (S().cartas[t] === 'bolsa') { const c = ondeCarta(t); if (c.zona === z && dist(c) < DORMIDAS[t].perto) L.push({ rot: 'ENTREGAR CARTA DORMIDA', icone: 'carta', cor: 9, f: () => entregar(t) }); }
    return L;
  };
  /** na bolsa, dentro dos três mapas: a Lanterna liga e desliga */
  X.bolsa = () => (pode('luz') && ONDE.includes(zona()) ? [{ rot: S().apagada ? 'LANTERNA DO BREJO: ACENDER' : 'LANTERNA DO BREJO: APAGAR', icone: 'chama', cor: 10, f: () => { S().apagada = !S().apagada; som.toque(); avisar(S().apagada ? 'O VAGA-LUME FOI DORMIR NA BOLSA' : 'A LANTERNA APONTA PARA OS MISTÉRIOS QUE VOCÊ JÁ SABE ABRIR', 3); K.salvar(); } }] : []);
  /** o mistério (ou o dono da carta) mais perto que já dá para resolver, para onde a Lanterna aponta */
  X.alvo = () => { const z = zona(); let m = null, n = 1e9; const ve = (x, w) => { const d = Math.hypot(x - sapo.x, w - sapo.z); if (d < n) { n = d; m = { x, z: w, d }; } }; for (const p of lista) if (p.zona === z && !tem(p.id) && pode(p.tipo)) for (const e of p.pontas) ve(e.x, e.z); for (const t of ORDEM) if (S().cartas[t] === 'bolsa') { const c = ondeCarta(t); if (c.zona === z) ve(c.x, c.z); } return m; };

  // ── a cada passo ──
  X.passo = (dt) => {
    for (let i = fila.length - 1; i >= 0; i--) if ((fila[i].t -= dt) <= 0) fila.splice(i, 1)[0].f();
    const z = zona(), s = S(); if (z !== zAnt) { zAnt = z; merg = canto = voo = null; guiaP = null; for (const g of Object.values(guia)) g.m.visible = g.a.visible = false; for (const p of lista) for (const e of p.pontas) { e.dorme.visible = e.vivo.visible = false; if (e.h) e.h.visible = false; } }
    const livre = !est.titulo && !est.trans && !est.falas.length && !est.painel && !est.cartao; calmo = livre ? calmo + dt : 0;
    // os prêmios saem um a um; o que falta fica guardado, e fechar o jogo no meio não perde nada
    if (s.deve.length && calmo > 0.5 && (pagaT -= dt) <= 0) { const q = s.deve.shift(); pagaT = q[0] === 's' ? 3.6 : 2.3; if (q[0] === 'm') K.ganharMoedas(q[1]); else K.ganharSelos(q[1], q[2]); K.salvar(); }
    if (!ONDE.includes(z) || est.fase === 'tutorial') return; const bal = [];
    for (const p of lista) if (p.zona === z) { const v = tem(p.id); p.acorda += dt; if (v !== p.ok) arruma(p);
      p.pontas.forEach((e) => { const d = dist(e), on = d < 42 && !(z === 'pantano' && K.pantano.esconde(e.x, e.z, 0.6, sapo)); e.dorme.visible = on && !v; e.vivo.visible = on && v; if (e.h) e.h.visible = on && v; if (!on) return; const m = v ? e.vivo : e.dorme, t = est.t + p.i;
        const pulo = p.acorda < 0.7 ? 1 + 0.28 * sen(p.acorda * 13) * (1 - p.acorda / 0.7) : 1; m.scale.set(2 - pulo, pulo, 2 - pulo);
        if (p.tipo === 'bolha') { m.position.y = nivel(p, e) + 0.025 * sen(t * 1.7); m.rotation.z = 0.035 * sen(t * 1.1) + (v ? 0 : 0.06 * Math.max(0, sen(t * 2.1)) * sen(t * 30)); m.rotation.x = 0.03 * sen(t * 1.3); }
        else if (p.tipo === 'luz' && !v) m.scale.y *= 1 + 0.018 * sen(t * 1.4); else if (p.tipo === 'eco' && !v) { m.rotation.z = canto?.p === p ? 0.03 * sen(t * 40) : 0.012 * sen(t * 2.2); m.scale.y *= 1 + 0.02 * sen(t * 4.4); }
        else if (p.tipo === 'vento') { if (v) { e.h.rotation.z += dt * (d < 6 ? 7 : 3); e.h.scale.setScalar(pulo); m.rotation.y = e.ry + 0.12 * sen(t * 0.8); } else m.rotation.y = e.ry + 0.1 * sen(t * 5) * Math.max(0, sen(t * 0.9)); }
        if (d < 20 && sorte() < dt * (v ? 1.6 : 2.4)) { const a = sorte() * 6.28, y = m.position.y;
          if (p.tipo === 'luz') v ? K.emitir({ x: e.x + cosn(a) * 0.7, y: y + 0.4 + sorte(), z: e.z + sen(a) * 0.7, vx: 0, vy: 0.3, vz: 0, grav: -0.1, vida: 1.6, cores: [10, 9], tam: 1 }) : K.emitir({ x: e.x + sen(e.ry) * 0.5 + 0.2, y: y + 2, z: e.z + cosn(e.ry) * 0.5, vx: 0.15, vy: 0.4, vz: 0, grav: 0, vida: 1.6, cores: [7, 6, 13], tam: 2 });
          else if (p.tipo === 'eco') K.emitir({ x: e.x + cosn(a) * 0.2, y: y + 1.2, z: e.z + sen(a) * 0.2, vx: cosn(a) * 0.35, vy: 0.7, vz: sen(a) * 0.35, grav: 0, vida: 1.3, cores: [12, 7, 14], tam: v ? 1 : 2 });
          else if (p.tipo === 'bolha') K.emitir({ x: e.x + cosn(a) * 0.8, y: y + 0.05, z: e.z + sen(a) * 0.8, vx: 0, vy: 0.5, vz: 0, grav: -0.1, vida: 1.1, cores: [12, 7], tam: 2 });
          else if (p.tipo === 'selo') { if (v) K.emitir({ x: e.x + cosn(a) * 0.6, y: y + 1.9, z: e.z + sen(a) * 0.2, vx: 0, vy: 0.35, vz: 0, grav: 0, vida: 1, cores: [10, 7], tam: 1 }); }
          else for (let k = 0; k < 2; k++) K.emitir({ x: e.x + cosn(a + k * 3) * 0.8, y: y + 0.5 + sorte() * 1.6, z: e.z + sen(a + k * 3) * 0.8, vx: -sen(a + k * 3) * 1.6, vy: 0.3, vz: cosn(a + k * 3) * 1.6, grav: 0, vida: 0.8, cores: [7, 12, 6], tam: 1 }); }
        // luz acordada é lugar de descanso: um coração de volta, de tempo em tempo
        if (v && p.tipo === 'luz' && d < 2.2 && est.vida < K.vidaMax() && est.t > descansa) { descansa = est.t + 60; est.vida++; est.vidaT = est.t; som.presente(); avisar('LUZ QUENTINHA: +1 CORAÇÃO', 2.2); brilhos(sapo.x, sapo.y + 0.7, sapo.z, [8, 14, 7], 14, 1.2, 0); K.salvar(); }
        if (v || est.falas.length || est.titulo) return; if (d < 5 && !s.vistos.includes(p.id)) { s.vistos.push(p.id); K.salvar(); }
        if (d < 4 && calmo > 1 && pode(p.tipo) && !s.soube.includes(p.tipo) && sapo.estado !== 'ar') { s.soube.push(p.tipo); K.salvar(); som.carta(); K.falar(TIPOS[p.tipo].ganhou); return; }
        if (p.diz) { if ((p.diz.t -= dt) <= 0) p.diz = null; } else if (d < 9 && (p.prox -= dt) <= 0) { p.prox = 4.5 + (p.i % 3); p.diz = { txt: TIPOS[p.tipo].murmura[Math.floor(sorte() * 2)], t: 2.2 }; if (d < 6) { if (p.tipo === 'eco') som.notaPedra([262, 330, 392][p.i % 3]); else if (p.tipo === 'bolha') som.bolha?.(); else if (p.tipo === 'vento') som.farfalhar(); } }
        if (p.diz && d < 9) bal.push({ x: e.x, y: m.position.y + (p.tipo === 'bolha' ? 1.4 : p.tipo === 'vento' ? 2.8 : 2.35), z: e.z, texto: p.diz.txt, coaxo: true, idade: 1 }); }); }
    if (bal.length) est.baloes = [...(est.baloes ?? []), ...bal];
    // o eco: três voltas, cada uma mais perto, e a pedra abre
    if (canto) { const c = canto, e = c.p.pontas[0]; c.t += dt; if (c.n < 3 && c.t > 0.45 + c.n * 0.42) { som.notaPedra([330, 392, 523][c.n]); if (c.n === 0) som.eco(); const r = 3.2 - c.n; for (let k = 0; k < 18; k++) { const a = k * 0.349; K.emitir({ x: e.x + cosn(a) * r, y: e.y + 0.8, z: e.z + sen(a) * r, vx: -cosn(a) * r * 1.6, vy: 0.2, vz: -sen(a) * r * 1.6, grav: 0, vida: 0.55, cores: [12, 7, 14], tam: 2 }); } K.vibrar(10); c.n++; } if (c.t > 1.95) { canto = null; if (dist(e) < 9) acordar(c.p); } }
    if (merg) { const g = merg, e = g.p.pontas[0]; g.t += dt; if (!sapo.nadando || dist(e) > 3.4) { merg = null; sapo.mergulho = 0; } else { const u = g.t / g.dur; sapo.mergulho = 0.62 * Math.min(1, sen(PI * Math.min(1, u)) * 1.5); if (sorte() < dt * 18) { const a = sorte() * 6.28; K.emitir({ x: sapo.x + cosn(a) * 0.3, y: sapo.y + 0.3, z: sapo.z + sen(a) * 0.3, vx: 0, vy: 0.8, vz: 0, grav: -0.2, vida: 0.7, cores: [7, 12], tam: 2 }); } if (u >= 1) { merg = null; sapo.mergulho = 0; som.agua(0.5); acordar(g.p); } } }
    // a Lanterna voa atrás do ombro e pisca na direção do mistério que já dá para abrir
    const g = guia[z], on = pode('luz') && !s.apagada && !est.titulo && !sapo.nadando && !K.ocupado(); g.m.visible = g.a.visible = on;
    if (on) { const a = sapo.rumo - 1.8, x = sapo.x + sen(a) * 0.86, y = sapo.y + 0.82 + 0.08 * sen(est.t * 2.3), w = sapo.z + cosn(a) * 0.86; if (!guiaP || Math.hypot(guiaP.x - x, guiaP.z - w) > 6) guiaP = { x, y, z: w }; const k = 1 - Math.exp(-dt * (voo ? 14 : 5)); guiaP.x += (x - guiaP.x) * k; guiaP.y += (y - guiaP.y) * k; guiaP.z += (w - guiaP.z) * k;
      for (const m of [g.m, g.a]) { m.position.set(guiaP.x, guiaP.y, guiaP.z); m.rotation.y = sapo.rumo + 0.3 * sen(est.t * 1.2); } g.m.rotation.z = 0.12 * sen(est.t * 2.9); g.m.scale.setScalar(0.72); g.a.scale.set(0.72, 0.72 + 1.6 * Math.abs(sen(est.t * 31)), 0.72);
      if (!s.soube.includes('lanterna') && calmo > 2.5 && sapo.estado !== 'ar' && X.alvo()?.d < 14) { s.soube.push('lanterna'); K.salvar(); som.presente(); K.falar(GANHOU.antes); }
      if ((piscaT -= dt) <= 0) { piscaT = 1.5; const q = est.falas.length ? null : X.alvo(); if (q && q.d > 3.2) { const ux = (q.x - guiaP.x) / q.d, uz = (q.z - guiaP.z) / q.d; for (let i = 0; i < 7; i++) K.emitir({ x: guiaP.x + ux * i * 0.32, y: guiaP.y + 0.05 + 0.02 * i, z: guiaP.z + uz * i * 0.32, vx: ux * (1.2 + i * 0.22), vy: 0.12, vz: uz * (1.2 + i * 0.22), grav: 0, vida: 0.75 + i * 0.05, cores: [10, 10, 9], tam: i % 3 ? 1 : 2 }); } } }
  };
  X.lista = lista; X.poderes = () => poderes(est); return X;
}
