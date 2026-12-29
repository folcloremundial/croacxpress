// Peças de quintal e de caminho do Vale: poço, cerca, canteiro, caixote, lampião, hortas, varanda, palco, banco de leitura, barraca.
// Cada função recebe um kit (casas.js) já no lugar e virado para a frente: x para o lado, y para cima, z para a frente, em metros.
// Regra dos telhados de duas águas: a cumeeira é a parte ALTA, no meio, e as telhas descem para os beirais (tools/sapo/testar-telhados.mjs confere).
import * as THREE from 'three';
import { R } from './material.js';
import { mat4, fino } from './geo.js';

const { CylinderGeometry: C, BoxGeometry: B, SphereGeometry: S, ConeGeometry: K, TorusGeometry: T, IcosahedronGeometry: I, DodecahedronGeometry: D } = THREE, PI = Math.PI;
const FLORES = [R.flVermelha, R.flAmarela, R.flBranca, R.flRosa, R.papelAzul];

/** uma flor de caule, duas folhas e corola aberta com miolo */
function flor(k, x, y, z, i, h = 0.3) {
  const cor = FLORES[i % FLORES.length], t = i * 1.7;
  k.q(new C(0.014, 0.02, h, 4, 1, true), mat4(x, y + h / 2, z, 0, 1, 1, 1, Math.sin(t) * 0.08, Math.cos(t) * 0.08), R.musgo, R.capimVivo);
  for (const s of [-1, 1]) k.q(fino(new S(0.07, 4, 2)), mat4(x + s * 0.05, y + h * 0.4, z, t, 1, 0.3, 0.5, 0, s * 0.5), R.capimSeco, R.capimVivo);
  if (i % 3 === 1) { k.q(new C(0.075, 0.045, 0.1, 6), mat4(x, y + h + 0.03, z, t), cor); k.q(fino(new K(0.03, 0.05, 4)), mat4(x, y + h + 0.1, z, t), cor); }   // tulipa
  else { k.q(new C(0.1, 0.035, 0.045, 7), mat4(x, y + h + 0.01, z, t, 1, 1, 1, 0.25), cor); k.q(new C(0.04, 0.03, 0.03, 6), mat4(x, y + h + 0.045, z + 0.008, 0, 1, 1, 1, 0.25), cor === R.flAmarela ? R.tronco : R.flAmarela); }
}
/** duas águas de tábua com telhinhas. eixo da cumeeira em x; topo = altura da cumeeira, queda = quanto desce, meia = do meio ao beiral */
function duasAguas(k, { larg, topo, queda, meia, fiadas = 3, colunas = 6, z = 0 }) {
  const a = Math.atan2(queda, meia), L = Math.hypot(queda, meia), cor = (i, j) => [R.telhado, R.telhado, R.caixa, R.botao][(i * 5 + j * 3) % 4], w = larg / colunas;
  k.telhado(() => { for (const s of [-1, 1]) {
    k.q(new B(larg, 0.06, L), mat4(0, topo - queda / 2 - 0.04, z + s * meia / 2, 0, 1, 1, 1, s * a), R.tabua);
    for (let j = 0; j < fiadas; j++) for (let i = 0; i < colunas; i++) {
      const u = (j + 0.5) / fiadas, d = L * 1.08 * u, x = -larg / 2 + (i + 0.5) * w + (j % 2 ? w * 0.18 : -w * 0.18), solta = ((i * 7 + j * 11) % 9 === 0 ? 0.09 : 0);
      k.q(new B(w * 0.94, 0.05, L / fiadas * 1.22), mat4(x, topo + 0.035 - Math.sin(a) * d + (i % 2) * 0.012, z + s * Math.cos(a) * d, solta * s, 1, 1, 1, s * (a - 0.09)), cor(i, j + (s > 0)));
    }
  } });
  for (let i = 0; i < colunas - 1; i++) k.q(new C(0.085, 0.085, larg / (colunas - 1) * 1.04, 6), mat4(-larg / 2 + (i + 0.5) * larg / (colunas - 1), topo + 0.05, z, 0, 1, 1, 1, 0, PI / 2), i % 2 ? R.caixa : R.telhado);
}
/** aro de corda ou de ferro em volta de alguma coisa deitada em x */
const aroX = (k, x, y, z, r, t, cor) => k.q(new T(r, t, 4, 9), mat4(x, y, z, PI / 2), cor);

/** o poço velho: parede de pedras soltas, borda gasta, sarilho com corda e manivela, balde pendurado e telhadinho de duas águas */
export function poco(k) {
  const { q } = k;
  q(new C(0.8, 0.8, 0.95, 12, 1, true), mat4(0, 0.42, 0, 0, -1, 1, 1), R.escuro); q(new THREE.CircleGeometry(0.82, 12), mat4(0, 0.1, 0, 0, 1, 1, 1, -PI / 2), R.preto);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) { const a = (i + (j % 2) * 0.5) / 11 * PI * 2, v = (i * 7 + j * 5) % 4; q(new B(0.54, 0.27, 0.24 + v * 0.02), mat4(Math.sin(a) * 0.9, 0.06 + j * 0.265, Math.cos(a) * 0.9, a, 1, 1, 1, 0, (v - 1.5) * 0.02), [R.pedra, R.rochaAlta, R.rocha, R.pedra][v]); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.1; q(new B(0.62, 0.13, 0.36), mat4(Math.sin(a) * 0.93, 0.82 + (i % 3) * 0.012, Math.cos(a) * 0.93, a, 1, 1, 1, 0.04), i % 3 ? R.rochaAlta : R.pedra); }
  for (const [a, h, s] of [[0.5, 0.88, 0.2], [2.7, 0.89, 0.26], [4.6, 0.3, 0.24], [1.6, 0.12, 0.3], [5.7, 0.08, 0.26]]) q(new I(s, 1), mat4(Math.sin(a) * 1.0, h, Math.cos(a) * 1.0, a, 1.3, 0.3, 0.8), R.musgo, R.capimVivo);
  for (const s of [-1, 1]) {   // esteios com sapata de pedra e mão-francesa
    q(new B(0.3, 0.2, 0.34), mat4(s * 1.12, 0.06, 0, 0.1 * s), R.rocha); k.barra([s * 1.12, 0, 0], [s * 1.08, 2.42, 0], 0.095, 0.075, 6, R.tronco);
    for (const e of [-1, 1]) k.barra([s * 1.09, 1.78, 0], [s * 1.09, 2.2, e * 0.42], 0.045, 0.04, 5, R.madeira); q(new B(0.09, 0.09, 1.3), mat4(s * 1.09, 2.23, 0), R.tronco);
    aroX(k, s * 1.09, 1.5, 0, 0.1, 0.03, R.rocha);
  }
  duasAguas(k, { larg: 2.75, topo: 2.98, queda: 0.72, meia: 0.98 });
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(-0.74, 0); f.lineTo(0.74, 0); f.lineTo(0, 0.56); q(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), mat4(s * 1.15 - 0.025, 2.3, 0, PI / 2), R.madeira); q(new C(0.09, 0.09, 0.07, 7), mat4(s * 1.18, 2.48, 0, 0, 1, 1, 1, 0, PI / 2), R.escuro); }
  // sarilho: rolo com a corda enrolada, manivela de um lado e o balde no meio do vão
  q(new C(0.11, 0.11, 1.95, 8), mat4(0, 1.5, 0, 0, 1, 1, 1, 0, PI / 2), R.madeira); for (let i = -3; i <= 3; i++) aroX(k, i * 0.062, 1.5, 0, 0.125, 0.034, R.palha);
  q(new C(0.03, 0.03, 0.4, 5), mat4(1.3, 1.5, 0, 0, 1, 1, 1, 0, PI / 2), R.escuro); q(new B(0.05, 0.4, 0.06), mat4(1.47, 1.35, 0.08, 0, 1, 1, 1, -0.45), R.escuro); q(new C(0.045, 0.045, 0.24, 6), mat4(1.58, 1.18, 0.16, 0, 1, 1, 1, 0, PI / 2), R.madeira);
  q(new C(0.018, 0.018, 0.4, 4), mat4(0.02, 1.27, 0.12), R.palha); q(new T(0.15, 0.018, 4, 8, PI), mat4(0.02, 1.0, 0.12), R.escuro);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; q(new B(0.125, 0.3, 0.03), mat4(0.02 + Math.sin(a) * 0.155, 0.87, 0.12 + Math.cos(a) * 0.155, a, 1, 1, 1, 0.12), i % 2 ? R.madeira : R.tabua); }
  q(new C(0.14, 0.14, 0.02, 9), mat4(0.02, 0.76, 0.12), R.escuro); for (const h of [0.79, 0.95]) q(new T(0.165 + (h - 0.79) * 0.12, 0.017, 4, 9), mat4(0.02, h, 0.12, 0, 1, 1, 1, PI / 2), R.escuro);
  // degrau, flores e uma moeda esquecida na borda
  for (const [x, z, r] of [[0.1, 1.45, 0.3], [-0.42, 1.75, 0.24], [0.5, 1.95, 0.27]]) q(new C(r, r * 1.1, 0.1, 7), mat4(x, 0.02, z, x * 3), R.pedra);
  for (let i = 0; i < 6; i++) { const a = 3.6 + i * 0.33; flor(k, Math.sin(a) * 1.28, 0, Math.cos(a) * 1.28, i, 0.2 + (i % 3) * 0.07); } q(new C(0.06, 0.06, 0.02, 8), mat4(-0.62, 0.9, 0.68, 0, 1, 1, 1, 0.1), R.flAmarela);
}

/** um poste da cerca, com base e ponteira pintada na cor da casa */
export function posteCerca(k, cor) { k.q(new B(0.13, 0.76, 0.13), mat4(0, 0.33, 0), R.cerca); k.q(new B(0.18, 0.05, 0.18), mat4(0, 0.72, 0), R.tronco); k.q(new K(0.115, 0.15, 4), mat4(0, 0.82, 0, PI / 4), cor); }
/** o vão entre dois postes (de a até b, em pontos do mundo): duas travessas e as tábuas de ponta, cada uma na altura do seu chão */
export function vaoCerca(novo, a, b, i) {
  const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), k = novo((a.x + b.x) / 2, (a.z + b.z) / 2, ry, (a.y + b.y) / 2), incl = Math.atan2(b.y - a.y, L);
  for (const h of [0.22, 0.5]) k.q(new B(0.045, 0.07, Math.hypot(L, b.y - a.y)), mat4(0, h, 0, 0, 1, 1, 1, -incl), R.tronco);
  const n = Math.max(2, Math.round(L / 0.27)); for (let j = 1; j < n; j++) { const u = j / n - 0.5, t = Math.sin(i * 5 + j * 2.3), h = 0.58 + t * 0.03, y = Math.tan(incl) * u * L; k.q(new B(0.035, h, 0.15), mat4(0.035, y + h / 2 + 0.03, u * L, 0, 1, 1, 1, t * 0.05), R.cerca); k.q(fino(new K(0.106, 0.11, 4)), mat4(0.035, y + h + 0.08, u * L, PI / 4, 0.24, 1, 1, 0), R.cerca); }
}
/** canteiro de toras com a terra em lombo e flores altas atrás, baixas na frente (comprido em x) */
export function canteiro(k) {
  for (const s of [-1, 1]) { k.q(new C(0.075, 0.075, 1.5, 6), mat4(0, 0.09, s * 0.34, 0, 1, 1, 1, 0, PI / 2), R.tronco); k.q(new C(0.07, 0.07, 0.72, 6), mat4(s * 0.71, 0.13, 0, 0, 1, 1, 1, PI / 2), R.madeira); }
  k.q(new C(0.31, 0.31, 1.4, 8), mat4(0, 0.02, 0, 0, 1, 0.55, 1, 0, PI / 2), R.terra);
  k.q(new B(1.36, 0.16, 0.6), mat4(0, 0.06, 0), R.terra); for (let i = 0; i < 9; i++) flor(k, -0.56 + i * 0.14, 0.12, (i % 2 ? 0.13 : -0.12), i, i % 2 ? 0.2 : 0.34);
}
/** caixote de ripas: cantoneiras, ripas com fresta, tampa de tábuas e o selo do Correio. Topo em 0,55 */
export function caixote(k) {
  const { q } = k; q(new B(0.56, 0.46, 0.56), mat4(0, 0.25, 0), R.escuro);
  for (const x of [-1, 1]) for (const z of [-1, 1]) q(new B(0.09, 0.5, 0.09), mat4(x * 0.3, 0.25, z * 0.3), R.tronco);
  for (let f = 0; f < 4; f++) { const M = mat4(0, 0, 0, f * PI / 2), p = (g, m, c) => q(g, M.clone().multiply(m), c); for (let j = 0; j < 3; j++) p(new B(0.66, 0.125, 0.035), mat4(0, 0.09 + j * 0.16, 0.325, 0, 1, 1, 1, 0, (j - 1) * 0.015 * (f % 2 ? 1 : -1)), (j + f) % 3 ? R.madeira : R.cerca); if (f % 2 === 0) p(new B(0.68, 0.075, 0.03), mat4(0, 0.25, 0.35, 0, 1, 1, 1, 0, 0.62), R.tronco); }
  for (let i = 0; i < 4; i++) q(new B(0.168, 0.05, 0.72), mat4(-0.267 + i * 0.178, 0.525, 0), i % 2 ? R.madeira : R.cerca);
  q(new B(0.02, 0.2, 0.28), mat4(0.35, 0.27, 0), R.nuvemViva); q(fino(new B(0.02, 0.09, 0.09)), mat4(0.357, 0.27, 0, 0, 1, 1, 1, 0.78), R.flVermelha);
}
/** lampião de jardim: poste torneado, braço com voluta e a lanterna de vidro pendurada */
export function lampiao(k, cor = R.telhado) {
  const { q } = k; q(new C(0.13, 0.17, 0.14, 7), mat4(0, 0.05, 0), R.rocha); k.barra([0, 0, 0], [0.02, 1.62, 0], 0.062, 0.042, 6, R.tronco); q(new T(0.062, 0.02, 4, 7), mat4(0.01, 0.6, 0, 0, 1, 1, 1, PI / 2), cor); q(new S(0.065, 6, 4), mat4(0.02, 1.66, 0), cor);
  k.barra([0.01, 1.5, 0], [0.34, 1.56, 0], 0.028, 0.022, 5, R.tronco); k.barra([0.01, 1.28, 0], [0.24, 1.53, 0], 0.02, 0.02, 4, R.tronco);
  q(new C(0.008, 0.008, 0.12, 4), mat4(0.31, 1.49, 0), R.escuro); q(new K(0.15, 0.12, 6), mat4(0.31, 1.39, 0), cor); q(new C(0.085, 0.07, 0.2, 6), mat4(0.31, 1.24, 0), R.lanterna); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; q(fino(new B(0.018, 0.21, 0.018)), mat4(0.31 + Math.sin(a) * 0.085, 1.24, Math.cos(a) * 0.085), R.escuro); } q(new C(0.1, 0.085, 0.035, 6), mat4(0.31, 1.125, 0), R.escuro);
}
/** leira da horta (comprida em z): terra em lombo, toras nas pontas; o = 'cenoura' ou 'alface' */
export function leira(k, i, L = 1.15) {
  const { q } = k; q(new C(0.27, 0.27, L, 8), mat4(0, 0, 0, 0, 1, 1, 0.62, PI / 2), R.terra); for (const s of [-1, 1]) q(new C(0.06, 0.06, 0.58, 6), mat4(0, 0.07, s * L / 2, 0, 1, 1, 1, 0, PI / 2), R.tronco);
  for (let j = -1; j <= 1; j++) { const z = j * 0.34, y = 0.17, puxada = (j + i * 2) % 4 === 1; q(new K(0.07, 0.24, 6), mat4(0, y + (puxada ? 0.09 : 0), z, j, 1, -1, 1, puxada ? 0.25 : 0), R.casco); for (let n = 0; n < 4; n++) { const a = n * 1.57 + j; q(new K(0.032, 0.26, 3), mat4(Math.sin(a) * 0.05, y + 0.22 + (puxada ? 0.08 : 0), z + Math.cos(a) * 0.05, a, 1, 1, 1, 0.38), R.capimSeco, R.capimVivo); } if ((j + i) % 2) { q(new T(0.075, 0.024, 4, 7, PI), mat4(0.2, 0.09, z + 0.16, j), R.flRosa); } }
}
/** plaquinha de horta com o desenho do que foi plantado */
export function estaca(k, cor) { const { q } = k; q(new B(0.05, 0.55, 0.04), mat4(0, 0.26, 0), R.tronco); q(new B(0.34, 0.24, 0.04), mat4(0, 0.5, 0.03, 0, 1, 1, 1, 0, 0.06), R.cerca); q(new K(0.055, 0.15, 5), mat4(0, 0.48, 0.06, 0, 1, -1, 0.5), cor); q(new K(0.04, 0.07, 4), mat4(0, 0.58, 0.06, 0, 1, 1, 0.5), R.capimVivo); }
/** pé de alface: folhas abertas em roda e o miolo claro */
export function alface(k, x, z, t) { for (let n = 0; n < 6; n++) { const a = n * 1.047 + t; k.q(new S(0.11, 5, 3), mat4(x + Math.sin(a) * 0.1, 0.15, z + Math.cos(a) * 0.1, a, 1, 0.9, 0.3, -0.6), n % 2 ? R.musgo : R.capimSeco, n % 2 ? R.capimVivo : R.lirio); } k.q(new I(0.09, 0), mat4(x, 0.2, z, t), R.lirio, R.lirio); }
/** arbusto podado em caracol, dentro de um vaso de barro: o orgulho da Dona Lesma */
export function caracolPodado(k) {
  const { q } = k; q(new C(0.34, 0.25, 0.32, 9), mat4(0, 0.14, 0), R.terra); q(new T(0.33, 0.05, 5, 10), mat4(0, 0.31, 0, 0, 1, 1, 1, PI / 2), R.folhaSeca); q(new C(0.05, 0.06, 0.3, 5), mat4(0, 0.42, 0), R.tronco);
  q(new B(0.98, 0.17, 0.4), mat4(0.02, 0.56, 0), R.musgo, R.capimVivo); q(new C(0.36, 0.36, 0.36, 11), mat4(-0.08, 0.92, 0, 0, 1, 1, 1, PI / 2), R.capimSeco, R.sebe);
  for (const s of [-1, 1]) { for (const [r, x, y] of [[0.26, 0.02, -0.01], [0.15, 0.03, -0.02]]) q(new T(r, 0.035, 4, 11, 5.2), mat4(-0.08 + x, 0.92 + y, s * 0.19, 0, 1, 1, 1, 0, 0.8), R.musgo, R.musgo); }
  q(new C(0.11, 0.14, 0.42, 7), mat4(0.45, 0.78, 0, 0, 1, 1, 1, 0, -0.2), R.musgo, R.capimVivo); for (const s of [-1, 1]) { q(new C(0.018, 0.022, 0.2, 4), mat4(0.52, 1.07, s * 0.06, 0, 1, 1, 1, s * 0.25, -0.15), R.musgo, R.capimVivo); q(new I(0.045, 0), mat4(0.535, 1.18, s * 0.09), R.flVermelha); }
}
/** a varandinha: deque de tábuas com beirada, guarda-corpo num canto (comprida em x) */
export function deque(k, w, d) {
  const n = Math.round(w / 0.31); for (let i = 0; i < n; i++) k.q(new B(w / n - 0.025, 0.09, d + (i % 3 - 1) * 0.05), mat4(-w / 2 + (i + 0.5) * w / n, 0.075, 0), i % 3 === 1 ? R.cerca : R.madeira); for (const s of [-1, 1]) k.q(new B(w, 0.1, 0.08), mat4(0, 0.0, s * d * 0.42), R.tronco);
}
/** cadeira de balanço: pés curvos, assento e encosto de ripas, braços e almofada. Senta-se em z = 0,1, y = 0,3, olhando para +z */
export function balanco(k) {
  const { q } = k; for (const s of [-1, 1]) {
    q(new T(0.62, 0.035, 5, 9, 1.35), mat4(s * 0.33, 0.66, 0, PI / 2, 1, 1, 1, 0, -PI / 2 - 0.675), R.tronco); k.barra([s * 0.33, 0.08, 0.26], [s * 0.33, 0.55, 0.25], 0.03, 0.025, 5, R.tronco); k.barra([s * 0.33, 0.08, -0.26], [s * 0.33, 1.02, -0.4], 0.032, 0.026, 5, R.tronco);
    q(new B(0.09, 0.045, 0.66), mat4(s * 0.33, 0.56, -0.02), R.madeira); q(new S(0.05, 6, 4), mat4(s * 0.33, 1.05, -0.41), R.flAmarela); }
  for (let i = 0; i < 4; i++) q(new B(0.64, 0.04, 0.125), mat4(0, 0.29, -0.22 + i * 0.15), i % 2 ? R.cerca : R.madeira); for (let i = 0; i < 5; i++) q(new B(0.085, 0.62, 0.035), mat4(-0.23 + i * 0.115, 0.66, -0.34, 0, 1, 1, 1, -0.2), R.cerca); q(new B(0.7, 0.09, 0.05), mat4(0, 0.99, -0.405, 0, 1, 1, 1, -0.2), R.tronco);
  q(new B(0.54, 0.1, 0.5), mat4(0, 0.345, 0), R.flRosa); q(new B(0.46, 0.36, 0.09), mat4(0, 0.64, -0.28, 0, 1, 1, 1, -0.2), R.flRosa); for (const s of [-1, 1]) q(fino(new B(0.09, 0.09, 0.02)), mat4(s * 0.12, 0.66, -0.225, 0, 1, 1, 1, -0.2, 0.78), R.flBranca);
}
/** mesinha de chá: toalha com barra, bule de bico e alça, xícara e um bolinho */
export function mesinhaCha(k) {
  const { q } = k; q(new C(0.035, 0.05, 0.44, 6), mat4(0, 0.22, 0), R.tronco); for (let i = 0; i < 3; i++) k.barra([0, 0.12, 0], [Math.sin(i * 2.094) * 0.22, 0, Math.cos(i * 2.094) * 0.22], 0.028, 0.022, 5, R.tronco);
  q(new C(0.33, 0.33, 0.04, 10), mat4(0, 0.46, 0), R.madeira); q(new C(0.29, 0.36, 0.13, 10, 1, true), mat4(0, 0.43, 0), R.flBranca); q(new C(0.3, 0.3, 0.02, 10), mat4(0, 0.49, 0), R.flBranca); q(new T(0.35, 0.018, 4, 10), mat4(0, 0.37, 0, 0, 1, 1, 1, PI / 2), R.flVermelha);
  q(new S(0.1, 8, 5), mat4(-0.1, 0.58, 0, 0, 1, 0.85, 1), R.papelAzul); q(new C(0.05, 0.06, 0.03, 7), mat4(-0.1, 0.665, 0), R.nuvemViva); q(new S(0.022, 5, 3), mat4(-0.1, 0.695, 0), R.flAmarela); q(new C(0.016, 0.03, 0.13, 5), mat4(-0.215, 0.61, 0, 0, 1, 1, 1, 0, 0.8), R.papelAzul); q(new T(0.05, 0.014, 4, 7), mat4(0.01, 0.58, 0), R.papelAzul);
  q(new C(0.085, 0.06, 0.012, 8), mat4(0.12, 0.505, 0.1), R.nuvemViva); q(new C(0.05, 0.035, 0.065, 7), mat4(0.12, 0.545, 0.1), R.nuvemViva); q(new C(0.06, 0.045, 0.06, 7), mat4(0.13, 0.53, -0.12), R.tronco); q(new S(0.062, 6, 4), mat4(0.13, 0.57, -0.12, 0, 1, 0.7, 1), R.flRosa); q(new I(0.022, 0), mat4(0.13, 0.62, -0.12), R.flVermelha);
}
/** o palco dos grilos: tablado com saia de pano, dois mastros com bandeirolas e luzes, estante com partitura. Tablado em y = 0,25; olha para +z */
export function palco(k) {
  const { q } = k, w = 2.4, d = 1.4; q(new B(w - 0.12, 0.2, d - 0.12), mat4(0, 0.1, 0), R.escuro); for (let i = 0; i < 8; i++) q(new B(w / 8 - 0.02, 0.06, d), mat4(-w / 2 + (i + 0.5) * w / 8, 0.22, 0), i % 3 ? R.madeira : R.cerca); q(new B(w + 0.06, 0.05, 0.06), mat4(0, 0.225, d / 2 + 0.02), R.flAmarela);
  for (let i = 0; i < 10; i++) q(new C(0.12, 0.13, 0.2, 5, 1, true), mat4(-w / 2 + (i + 0.5) * w / 10, 0.1, d / 2 - 0.03, 0, 1, 1, 0.5), i % 2 ? R.flVermelha : R.botao);
  for (const s of [-1, 1]) { k.barra([s * 1.15, 0, -0.55], [s * 1.2, 2.05, -0.6], 0.055, 0.04, 6, R.tronco); q(new S(0.075, 7, 5), mat4(s * 1.2, 2.1, -0.6), R.flAmarela); q(new C(0.11, 0.13, 0.1, 7), mat4(s * 1.15, 0.29, -0.55), R.rocha); }
  const P = (u) => [-1.2 + 2.4 * u, 1.95 - Math.sin(u * PI) * 0.36, -0.6]; for (let i = 0; i < 9; i++) { const a = P(i / 9), b = P((i + 1) / 9), m = P((i + 0.5) / 9); k.barra(a, b, 0.012, 0.012, 3, R.palha); if (i % 2) q(new I(0.06, 0), mat4(m[0], m[1] - 0.07, m[2]), R.lanterna); else q(new K(0.1, 0.2, 3), mat4(m[0], m[1] - 0.11, m[2], 0, 1, -1, 0.25), FLORES[(i / 2) % 5]); }
  k.barra([0, 0.25, 0.28], [0, 0.82, 0.25], 0.022, 0.018, 5, R.escuro); for (let i = 0; i < 3; i++) k.barra([0, 0.36, 0.28], [Math.sin(i * 2.094) * 0.17, 0.25, 0.28 + Math.cos(i * 2.094) * 0.17], 0.014, 0.014, 4, R.escuro);
  for (const s of [-1, 1]) { q(new B(0.23, 0.29, 0.02), mat4(s * 0.112, 0.94, 0.26, s * 0.16, 1, 1, 1, 0.35), R.nuvemViva); for (let j = 0; j < 3; j++) q(fino(new B(0.17, 0.014, 0.01)), mat4(s * 0.112, 0.87 + j * 0.07, 0.233 + j * 0.026, s * 0.16, 1, 1, 1, 0.35), R.escuro); } q(new B(0.46, 0.03, 0.06), mat4(0, 0.8, 0.215), R.tronco);
}
/** banco de leitura: pés torneados, encosto de ripas, almofada e a pilha de livros com o miolo de papel (comprido em x) */
export function bancoLeitura(k) {
  const { q } = k; for (const s of [-1, 1]) { k.barra([s * 0.52, 0, 0.13], [s * 0.5, 0.4, 0.12], 0.045, 0.035, 6, R.tronco); k.barra([s * 0.52, 0, -0.13], [s * 0.5, 0.92, -0.24], 0.045, 0.032, 6, R.tronco); q(new B(0.06, 0.05, 0.36), mat4(s * 0.5, 0.36, 0), R.tronco); q(new S(0.05, 6, 4), mat4(s * 0.5, 0.95, -0.245), R.lilas); }
  for (let i = 0; i < 3; i++) q(new B(1.2, 0.05, 0.12), mat4(0, 0.41, -0.13 + i * 0.135), i % 2 ? R.cerca : R.madeira); for (let i = 0; i < 2; i++) q(new B(1.08, 0.11, 0.035), mat4(0, 0.64 + i * 0.17, -0.185 - i * 0.033, 0, 1, 1, 1, -0.2), i ? R.madeira : R.cerca);
  q(new B(0.36, 0.09, 0.32), mat4(-0.34, 0.475, 0, 0.1), R.lilas);
  [R.caixa, R.papelAzul, R.musgo, R.flAmarela].forEach((cor, i) => { const M = mat4(0.36, 0.435 + i * 0.085, 0, 0.12 + i * 0.27 * (i % 2 ? -1 : 1)), p = (g, m, c) => q(g, M.clone().multiply(m), c); p(new B(0.32, 0.055, 0.22), mat4(0.008, 0.042, 0.006), R.nuvemViva); for (const h of [0.008, 0.076]) p(new B(0.34, 0.016, 0.25), mat4(0, h, 0), cor); p(new B(0.34, 0.08, 0.02), mat4(0, 0.042, -0.12), cor); });
}
/** luneta de latão em tripé, apontada para o céu de +z */
export function luneta(k) {
  const { q } = k; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.barra([Math.sin(a) * 0.04, 0.98, Math.cos(a) * 0.04], [Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4], 0.03, 0.022, 5, R.tronco); } q(new C(0.07, 0.07, 0.09, 7), mat4(0, 1.0, 0), R.escuro); q(new S(0.065, 6, 4), mat4(0, 1.08, 0), R.flAmarela);
  const M = mat4(0, 1.17, 0, 0, 1, 1, 1, 0.95), p = (g, m, c) => q(g, M.clone().multiply(m), c); p(new C(0.06, 0.06, 0.36, 8), mat4(0, -0.24, 0), R.casco); p(new C(0.085, 0.085, 0.4, 8), mat4(0, 0.08, 0), R.caixa); p(new C(0.115, 0.1, 0.24, 8), mat4(0, 0.36, 0), R.casco); for (const [y, r] of [[-0.41, 0.07], [-0.1, 0.092], [0.26, 0.108], [0.48, 0.122]]) p(new T(r, 0.02, 4, 9), mat4(0, y, 0, 0, 1, 1, 1, PI / 2), R.flAmarela); p(new C(0.1, 0.1, 0.02, 8), mat4(0, 0.475, 0), R.gota);
}
/** a plaquinha secreta do alto do morro: moldura, corações e um raminho */
export function placaCoracao(k) {
  const { q } = k; k.barra([0, -0.1, -0.03], [0.02, 0.98, -0.03], 0.055, 0.045, 6, R.tronco); for (let i = 0; i < 3; i++) q(new B(0.78 - (i === 1 ? 0 : 0.05), 0.145, 0.05), mat4(0, 0.6 + i * 0.15, 0, 0, 1, 1, 1, 0, (i - 1) * 0.03), i % 2 ? R.cerca : R.madeira); for (const s of [-1, 1]) q(new B(0.06, 0.46, 0.03), mat4(s * 0.31, 0.75, 0.035), R.tronco);
  const f = new THREE.Shape(); f.moveTo(0, -0.15); f.lineTo(0.15, 0.02); f.lineTo(0.13, 0.11); f.lineTo(0.06, 0.13); f.lineTo(0, 0.07); f.lineTo(-0.06, 0.13); f.lineTo(-0.13, 0.11); f.lineTo(-0.15, 0.02); q(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), mat4(0, 0.75, 0.03), R.botao); q(fino(new B(0.04, 0.05, 0.01)), mat4(-0.07, 0.81, 0.083), R.flBranca);
  for (let i = 0; i < 5; i++) flor(k, -0.32 + i * 0.16, 0, 0.16 + (i % 2) * 0.08, i + 2, 0.16 + (i % 3) * 0.05); for (const s of [-1, 1]) q(new I(0.13, 0), mat4(s * 0.2, 0.03, 0.02, s, 1, 0.6, 1), R.rocha);
}

/** a barraca do acampamento: lona listrada de duas águas com barriga, varas cruzadas, abas enroladas, cama dentro, cordas e estacas. Boca em +z */
export function barraca(k) {
  const { q } = k, z0 = -3.6, z1 = -0.8, N = 8, dz = (z1 - z0) / N, TOPO = 2.05, meio = [0.72, 1.0], pe = [1.5, 0.02];
  k.telhado(() => { for (const s of [-1, 1]) for (let i = 0; i < N; i++) for (const [a, b, e] of [[[0.02, TOPO], meio, 0], [meio, pe, 0.02]]) {   // da cumeeira para o chão, em dois panos: a lona cede no meio
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); q(new B(L + 0.03, 0.05, dz * 1.01), mat4(s * ((a[0] + b[0]) / 2 + e * 0.3), (a[1] + b[1]) / 2, z0 + (i + 0.5) * dz, 0, 1, 1, 1, 0, s * Math.atan2(dy, dx)), i % 2 ? R.nuvemViva : R.caixa); } });
  const fundo = new THREE.Shape(); fundo.moveTo(-pe[0], 0); fundo.lineTo(pe[0], 0); fundo.lineTo(meio[0], meio[1]); fundo.lineTo(0, TOPO); fundo.lineTo(-meio[0], meio[1]); q(new THREE.ExtrudeGeometry(fundo, { depth: 0.04, bevelEnabled: false }), mat4(0, 0, z0 + 0.02), R.caixa); q(new B(2.9, 0.04, 2.8), mat4(0, 0.02, -2.2), R.escuro);
  for (const s of [-1, 1]) for (const z of [z0 - 0.02, z1 + 0.02]) k.barra([s * 1.56, -0.05, z], [-s * 0.16, 2.32, z], 0.05, 0.04, 6, R.tronco); q(new C(0.045, 0.045, 3.3, 6), mat4(0, TOPO + 0.05, (z0 + z1) / 2, 0, 1, 1, 1, PI / 2), R.madeira); for (const z of [z0 - 0.02, z1 + 0.02]) q(new T(0.075, 0.03, 4, 8), mat4(0, 2.1, z), R.palha);
  for (const s of [-1, 1]) {   // abas enroladas e amarradas, cordas e estacas
    k.barra([s * 1.36, 0.1, z1 + 0.05], [s * 0.6, 1.16, z1 + 0.05], 0.1, 0.085, 7, R.nuvemViva); for (const u of [0.3, 0.75]) q(new T(0.105, 0.022, 4, 8), mat4(s * (1.36 - 0.76 * u), 0.1 + 1.06 * u, z1 + 0.05, 0, 1, 1, 1, PI / 2, s * 0.62), R.flVermelha);
    for (const [z, zf] of [[z1, z1 + 0.95], [z0, z0 - 0.8]]) { k.barra([0, 2.08, z], [s * 2.1, 0.08, zf], 0.016, 0.016, 4, R.palha); k.barra([s * 2.04, 0.22, zf - 0.03], [s * 2.16, -0.08, zf + 0.03], 0.035, 0.02, 5, R.madeira); } }
  q(new B(0.34, 0.04, 0.34), mat4(1.17, 0.58, -1.7, 0, 1, 1, 1, 0, -0.9), R.papelAzul); for (const a of [0.17, -0.17]) q(fino(new B(0.36, 0.045, 0.03)), mat4(1.18, 0.59, -1.7 + a, 0, 1, 1, 1, 0, -0.9), R.flAmarela);   // remendo
  // saco de dormir com travesseiro, e a bandeirola do carteiro no alto
  q(new B(0.8, 0.16, 1.9), mat4(-0.35, 0.12, -2.25), R.papelAzul); q(new B(0.84, 0.06, 0.5), mat4(-0.35, 0.21, -1.6), R.flBranca); q(new S(0.3, 7, 4), mat4(-0.35, 0.24, -2.95, 0, 1.15, 0.45, 0.6), R.nuvemViva); k.barra([0, 2.1, z1], [0, 2.85, z1], 0.022, 0.016, 5, R.madeira); q(new K(0.15, 0.42, 3), mat4(0.21, 2.72, z1, 0, 1, 1, 0.2, 0, -PI / 2), R.flAmarela);
}
/** mochila de carteiro: corpo, tampa com fivela, bolso, alças e a manta enrolada em cima */
export function mochila(k, x, z, ry) {
  const M = mat4(x, 0, z, ry), q = (g, m, c) => k.q(g, M.clone().multiply(m), c); q(new B(0.5, 0.56, 0.3), mat4(0, 0.29, 0), R.musgo); q(new B(0.54, 0.2, 0.36), mat4(0, 0.55, 0.01), R.tronco); q(new B(0.52, 0.16, 0.04), mat4(0, 0.44, 0.18), R.tronco); q(new B(0.34, 0.24, 0.1), mat4(0, 0.17, 0.19), R.madeira); for (const s of [-1, 1]) { q(new B(0.05, 0.34, 0.03), mat4(s * 0.14, 0.42, 0.205), R.palha); q(new B(0.08, 0.07, 0.03), mat4(s * 0.14, 0.33, 0.22), R.flAmarela); q(new T(0.17, 0.03, 4, 8, PI), mat4(s * 0.15, 0.3, -0.15, PI / 2, 1, 1, 1, 0, -PI / 2), R.palha); }
  q(new C(0.11, 0.11, 0.62, 8), mat4(0, 0.74, 0, 0, 1, 1, 1, 0, PI / 2), R.flVermelha); for (const s of [-1, 1]) q(new T(0.115, 0.022, 4, 8), mat4(s * 0.17, 0.74, 0, PI / 2), R.palha);
}
/** a chaminé de lata do Seu Tatu: cano torto com emendas e chapeuzinho */
export function chamine(k) {
  const { q } = k; k.barra([0, -0.7, 0], [0.03, 0.25, 0], 0.17, 0.16, 8, R.rocha); k.barra([0.03, 0.2, 0], [0.13, 0.58, 0], 0.15, 0.15, 8, R.rochaAlta); for (const [x, y] of [[0, -0.32], [0.04, 0.22]]) q(new T(0.17, 0.03, 4, 9), mat4(x, y, 0, 0, 1, 1, 1, PI / 2), R.escuro);
  for (let i = 0; i < 3; i++) q(new B(0.02, 0.18, 0.02), mat4(0.14 + Math.sin(i * 2.1) * 0.12, 0.64, Math.cos(i * 2.1) * 0.12), R.escuro); q(new K(0.27, 0.16, 8), mat4(0.14, 0.78, 0), R.caixa);
}
// ── as coisas que ficam em cima dos caixotes (o sapo derruba): cada uma é uma lista de [geometria, lugar, cor], com a base em y = 0 ──
const tb = (r, t, x, y, z, ry, cor, arco = PI * 2, rx = 0, rz = 0) => [new T(r, t, 4, 9, arco), mat4(x, y, z, ry, 1, 1, 1, rx, rz), cor];
export const MIUDEZAS = {
  vaso: () => [[new C(0.13, 0.09, 0.19, 8), mat4(0, 0.095, 0), R.terra], [new C(0.15, 0.145, 0.05, 8), mat4(0, 0.2, 0), R.folhaSeca], [new C(0.12, 0.12, 0.01, 8), mat4(0, 0.228, 0), R.escuro], [new C(0.013, 0.016, 0.18, 4), mat4(0, 0.31, 0), R.capimVivo], ...[-1, 1].map((s) => [new S(0.07, 5, 3), mat4(s * 0.06, 0.28, 0, 0, 1, 0.3, 0.55, 0, s * 0.6), R.capimVivo]), ...[0, 1, 2, 3, 4].map((i) => [new S(0.05, 5, 3), mat4(Math.sin(i * 1.257) * 0.065, 0.42 + Math.cos(i * 1.257) * 0.065, 0.01, 0, 1, 1, 0.45), R.flVermelha]), [new S(0.04, 6, 4), mat4(0, 0.42, 0.03, 0, 1, 1, 0.6), R.flAmarela]],
  xicara: () => [[new C(0.13, 0.08, 0.018, 9), mat4(0, 0.009, 0), R.nuvemViva], [new C(0.09, 0.055, 0.11, 9, 1, true), mat4(0, 0.072, 0), R.nuvemViva], [new C(0.083, 0.083, 0.01, 9), mat4(0, 0.112, 0), R.tronco], tb(0.088, 0.011, 0, 0.126, 0, 0, R.papelAzul, PI * 2, PI / 2), tb(0.036, 0.012, 0.1, 0.078, 0, 0, R.nuvemViva)],
  garrafa: () => [[new C(0.075, 0.08, 0.19, 8), mat4(0, 0.095, 0), R.lirio], [new C(0.03, 0.075, 0.07, 8), mat4(0, 0.225, 0), R.lirio], [new C(0.028, 0.028, 0.08, 7), mat4(0, 0.295, 0), R.lirio], [new C(0.024, 0.02, 0.05, 6), mat4(0, 0.35, 0), R.madeira], tb(0.032, 0.01, 0, 0.32, 0, 0, R.palha, PI * 2, PI / 2), [new C(0.082, 0.084, 0.09, 8, 1, true), mat4(0, 0.1, 0), R.flBranca], [new B(0.05, 0.04, 0.01), mat4(0, 0.1, 0.083), R.flVermelha]],
  regador: () => [[new C(0.115, 0.13, 0.19, 9), mat4(0, 0.095, 0), R.papelAzul], tb(0.128, 0.013, 0, 0.02, 0, 0, R.flAmarela, PI * 2, PI / 2), tb(0.116, 0.013, 0, 0.19, 0, 0, R.flAmarela, PI * 2, PI / 2), [new C(0.02, 0.034, 0.25, 6), mat4(0.2, 0.15, 0, 0, 1, 1, 1, 0, -0.85), R.papelAzul], [new C(0.055, 0.022, 0.055, 7), mat4(0.31, 0.25, 0, 0, 1, 1, 1, 0, -0.85), R.flAmarela], tb(0.1, 0.014, 0, 0.2, 0, 0, R.papelAzul, PI), tb(0.075, 0.014, -0.12, 0.11, 0, 0, R.papelAzul, PI, 0, PI / 2)],
  balde: () => [...Array.from({ length: 8 }, (_, i) => [new B(0.108, 0.21, 0.02), mat4(Math.sin(i * PI / 4) * 0.128, 0.105, Math.cos(i * PI / 4) * 0.128, i * PI / 4, 1, 1, 1, 0.13), i % 2 ? R.madeira : R.tabua]), [new C(0.115, 0.115, 0.02, 8), mat4(0, 0.012, 0), R.escuro], tb(0.128, 0.012, 0, 0.05, 0, 0, R.rocha, PI * 2, PI / 2), tb(0.15, 0.012, 0, 0.17, 0, 0, R.rocha, PI * 2, PI / 2), tb(0.14, 0.011, 0, 0.2, 0, 0, R.escuro, PI, -0.5)],
};
/** o mesmo que o kit dá (q e barra), para mapas que montam as peças do jeito deles: poe(geometria, lugar, cor), tudo levado por M */
export function emLugar(poe, M) {
  const q = (g, m, a, b) => poe(g, M.clone().multiply(m), a, b), Y = new THREE.Vector3(0, 1, 0);
  return { q, barra: (a, b, ra, rb, lados, cor) => { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); q(new C(rb, ra, L, lados), new THREE.Matrix4().compose(A.addScaledVector(D, 0.5), new THREE.Quaternion().setFromUnitVectors(Y, D.normalize()), new THREE.Vector3(1, 1, 1)), cor); } };
}
/** banco de praça: pés torneados, assento de três ripas, encosto inclinado, braços e bolinhas pintadas (comprido em x, olha para +z). Assento em y = 0,45 */
export function banco(k, L = 1.5, cor = R.caixa) {
  const { q } = k, x = L / 2 - 0.09; for (const s of [-1, 1]) {
    k.barra([s * x, 0, 0.2], [s * x, 0.68, 0.18], 0.05, 0.036, 6, R.tronco); k.barra([s * x, 0, -0.18], [s * x, 0.98, -0.34], 0.052, 0.034, 6, R.tronco); q(new B(0.07, 0.06, 0.44), mat4(s * x, 0.37, 0), R.tronco); q(new B(0.09, 0.045, 0.56), mat4(s * x, 0.69, -0.05), R.madeira);
    q(new S(0.05, 6, 4), mat4(s * x, 0.72, 0.21), cor); q(new S(0.055, 6, 4), mat4(s * x, 1.01, -0.345), cor); }
  for (let i = 0; i < 3; i++) q(new B(L, 0.055, 0.135), mat4(0, 0.425, -0.15 + i * 0.155), i % 2 ? R.cerca : R.madeira); for (let i = 0; i < 2; i++) q(new B(L - 0.06, 0.13, 0.04), mat4(0, 0.66 + i * 0.19, -0.245 - i * 0.035, 0, 1, 1, 1, -0.18), i ? R.madeira : R.cerca); q(new B(L * 0.8, 0.05, 0.05), mat4(0, 0.16, 0), R.tronco);
}
/** patinho de borracha: peito, rabo arrebitado, asas, bico aberto e olho com brilho (olha para +z) */
export const patinho = () => [[new S(0.2, 9, 6), mat4(0, 0.08, 0, 0, 0.95, 0.75, 1.2), R.flAmarela], [new K(0.1, 0.2, 6), mat4(0, 0.17, -0.23, 0, 1, 1, 0.7, -0.9), R.flAmarela], [new S(0.125, 8, 6), mat4(0, 0.3, 0.12), R.flAmarela], [new K(0.035, 0.09, 4), mat4(0, 0.43, 0.09, 0, 1, 1, 1, -0.4), R.flAmarela],
  [new B(0.11, 0.025, 0.1), mat4(0, 0.295, 0.265, 0, 1, 1, 1, -0.12), R.casco], [new B(0.09, 0.02, 0.07), mat4(0, 0.265, 0.25, 0, 1, 1, 1, 0.15), R.flVermelha], ...[-1, 1].flatMap((s) => [[new S(0.12, 6, 4), mat4(s * 0.18, 0.12, -0.03, 0, 0.35, 0.6, 1.05, 0.25), R.casco], [new S(0.026, 5, 4), mat4(s * 0.075, 0.335, 0.215), R.preto], [new B(0.012, 0.012, 0.012), mat4(s * 0.082, 0.348, 0.238), R.flBranca]])];
/** garrafa deitada com a carta enrolada: vidro na ponta e no fundo, papel com lacre no meio, rolha */
export const garrafaCarta = () => { const X = -PI / 2; return [[new C(0.105, 0.11, 0.07, 9), mat4(-0.15, 0, 0, 0, 1, 1, 1, 0, X), R.lirio], [new C(0.085, 0.085, 0.2, 8), mat4(-0.02, 0, 0, 0, 1, 1, 1, 0, X), R.nuvemViva], [new C(0.092, 0.092, 0.035, 8), mat4(-0.02, 0, 0, 0, 1, 1, 1, 0, X), R.flVermelha], ...[0, 1, 2].map((i) => [new B(0.24, 0.02, 0.02), mat4(-0.02, Math.cos(i * 2.094) * 0.103, Math.sin(i * 2.094) * 0.103), R.lirio]), [new C(0.045, 0.108, 0.11, 9), mat4(0.14, 0, 0, 0, 1, 1, 1, 0, X), R.lirio], [new C(0.04, 0.045, 0.1, 8), mat4(0.24, 0, 0, 0, 1, 1, 1, 0, X), R.lirio], tb(0.045, 0.014, 0.28, 0, 0, PI / 2, R.lirio), [new C(0.032, 0.028, 0.08, 7), mat4(0.32, 0, 0, 0, 1, 1, 1, 0, X), R.madeira]]; };
/** espantalho vestido: camisa com remendo e botões, braços de palha, calça, cachecol, rosto costurado, chapéu de aba torta e o corvo amigo */
export function espantalho(k) {
  const { q } = k; k.barra([0, -0.1, 0], [0, 2.2, 0], 0.08, 0.06, 6, R.tronco); k.barra([-1.05, 1.56, 0], [1.05, 1.6, 0], 0.05, 0.05, 6, R.tronco);
  q(new C(0.3, 0.4, 0.85, 8), mat4(0, 1.32, 0, 0, 1, 1, 0.75), R.caixa); q(new C(0.33, 0.33, 0.07, 8), mat4(0, 0.92, 0, 0, 1.22, 1, 0.95), R.tronco); q(new B(0.1, 0.09, 0.03), mat4(0, 0.92, 0.32), R.flAmarela);
  for (const e of [-1, 1]) { k.barra([e * 0.22, 1.56, 0], [e * 0.86, 1.52, 0.02], 0.17, 0.14, 7, R.caixa); q(new T(0.14, 0.03, 4, 8), mat4(e * 0.86, 1.52, 0.02, PI / 2), R.flAmarela); for (let i = 0; i < 5; i++) { const a = i * 1.257; k.barra([e * 0.84, 1.52, 0.02], [e * 1.16, 1.5 + Math.sin(a) * 0.12, 0.02 + Math.cos(a) * 0.12], 0.03, 0.01, 4, R.palha); }
    k.barra([e * 0.13, 0.95, 0], [e * 0.2, 0.42, 0.05], 0.17, 0.14, 7, R.papelAzul); for (let i = 0; i < 4; i++) { const a = i * 1.57; k.barra([e * 0.2, 0.44, 0.05], [e * 0.2 + Math.sin(a) * 0.1, 0.2, 0.05 + Math.cos(a) * 0.1], 0.03, 0.01, 4, R.palha); }
    q(new C(0.05, 0.05, 0.02, 7), mat4(e * 0.12, 2.09, 0.31, 0, 1, 1, 1, PI / 2), R.preto); for (let i = 0; i < 3; i++) q(fino(new B(0.015, 0.05, 0.02)), mat4(e * (0.04 + i * 0.06), 1.93 + i * i * 0.008, 0.315), R.preto); }
  q(new B(0.17, 0.17, 0.03), mat4(0.14, 1.2, 0.27, 0, 1, 1, 1, -0.05, 0.2), R.papelAzul); for (let i = 0; i < 3; i++) q(fino(new S(0.03, 5, 3)), mat4(-0.05, 1.12 + i * 0.16, 0.285 - i * 0.02), R.flAmarela);
  q(new S(0.33, 9, 7), mat4(0, 2.05, 0), R.palha); q(new K(0.05, 0.2, 5), mat4(0, 2.03, 0.4, 0, 1, 1, 1, PI / 2), R.casco); q(new T(0.25, 0.08, 5, 9), mat4(0, 1.77, 0, 0, 1, 1, 1, PI / 2), R.flVermelha); q(new B(0.13, 0.42, 0.05), mat4(0.17, 1.57, 0.29, 0, 1, 1, 1, -0.1, 0.12), R.flVermelha);
  q(new C(0.56, 0.6, 0.05, 10), mat4(0, 2.27, 0, 0, 1, 1, 1, 0.08, 0.1), R.tabua); q(new C(0.2, 0.33, 0.36, 9), mat4(-0.02, 2.45, 0, 0, 1, 1, 1, 0.05, 0.12), R.tabua); q(new T(0.325, 0.035, 4, 10), mat4(-0.01, 2.33, 0, 0, 1, 1, 1, PI / 2 + 0.05, 0.1), R.flVermelha); for (let i = 0; i < 7; i++) { const a = 1 + i * 0.75; k.barra([Math.sin(a) * 0.27, 2.2, Math.cos(a) * 0.27], [Math.sin(a) * 0.4, 1.95 + (i % 3) * 0.04, Math.cos(a) * 0.4], 0.03, 0.01, 4, R.palha); }
  const M = mat4(-0.72, 1.76, 0, 0.5), p = (g, m, c) => q(g, M.clone().multiply(m), c); p(new S(0.13, 7, 5), mat4(0, 0.06, 0, 0, 0.85, 0.85, 1.3), R.preto); p(new S(0.085, 7, 5), mat4(0, 0.2, 0.12), R.preto); p(new K(0.03, 0.11, 4), mat4(0, 0.19, 0.24, 0, 1, 1, 1, PI / 2), R.flAmarela); p(new B(0.1, 0.02, 0.18), mat4(0, 0.07, -0.22, 0, 1, 1, 1, 0.25), R.preto); for (const s of [-1, 1]) p(new B(0.02, 0.02, 0.02), mat4(s * 0.06, 0.22, 0.18), R.flBranca);
}
/** debaixo do chapéu dos cogumelos: as lamelas em raios e a saia do pé */
export function lamelas(k, x, y, z, c) { for (let i = 0; i < 9; i++) { const a = i * 0.698; k.q(new B(0.035, c * 0.17, c * 0.78), mat4(x + Math.sin(a) * c * 0.52, y - c * 0.05, z + Math.cos(a) * c * 0.52, a, 1, 1, 1, -0.16), i % 2 ? R.pinta : R.lamela); } k.q(new C(0.23, 0.36, 0.1, 8), mat4(x, y - 0.3, z), R.pinta); }
/** meia de tricô: cano listrado, calcanhar e biqueira de outra cor, pé arredondado e o punho dobrado */
export const meia = (cor) => [[new C(0.062, 0.058, 0.2, 8), mat4(0, 0.15, 0), cor], ...[0.1, 0.17].map((y) => [new C(0.066, 0.066, 0.028, 8), mat4(0, y, 0), R.flBranca]), [new C(0.08, 0.076, 0.06, 8), mat4(0, 0.26, 0), R.flBranca], [new S(0.066, 7, 5), mat4(0, 0.05, 0), R.flAmarela], [new S(0.06, 7, 5), mat4(0.075, 0.04, 0, 0, 1.45, 0.8, 1), cor], [new S(0.05, 7, 5), mat4(0.145, 0.038, 0, 0, 0.95, 0.85, 1.05), R.flAmarela]];
