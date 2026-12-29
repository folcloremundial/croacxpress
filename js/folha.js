// O planador do Capítulo 5: uma folha só, com cabo, nervura e curvatura de asa, presa acima da cabeça do sapo. O Capitão Zum dá uma no Cume da
// Serra (cap5.js) e é com ela que se plana no Ninho (ninho.js) e no treino. As outras folhas são enfeite (PLANADORES, em catalogo.js): o voo é o mesmo.
// Cada folha são duas metades presas na nervura do meio: elas abrem como um livro, batem de leve no vento e caem quando o fôlego acaba.
import * as THREE from 'three';
import { R } from './material.js';
import { juntar, mat4, peca } from './geo.js';

const REG = () => 4, PI = Math.PI, seno = Math.sin, cosseno = Math.cos, sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** o desenho de cada folha. r(a): o contorno, a = 0 na ponta (à frente) até π no pé, só de um lado (o outro é espelho) · y(k, a): a altura, k = 0 no meio e 1 na
 *  borda · cor(k, a, i): a cor do pedaço · nervos: em que ângulos correm as nervuras, e até onde · aba: a beirada virada para cima · extras(lado): peças soltas */
const coracao = (a) => 0.78 * (1 - 0.3 * seno(a) ** 6) * (0.74 + 0.26 * cosseno(a) ** 2) + 0.16 * sm(1.9, 2.75, a) * (1 - sm(2.8, PI, a) * 1.9);
const asa = (k, a) => 0.15 * (1 - k * k) - 0.05 * k * k * Math.abs(cosseno(a)) - 0.04 * k * (cosseno(a) > 0.6 ? 1 : 0);
const bola = (x, y, z, r, c, sy = 0.62) => peca(new THREE.IcosahedronGeometry(1, 2), mat4(x, y, z, 0, r, r * sy, r), c, c, REG);
const estrela = (x, y, z, r, c) => { const p = []; for (let i = 0; i < 5; i++) { const q = (n) => { const a = n * PI / 5, d = n % 2 ? r * 0.45 : r; return [x + seno(a) * d, y, z + cosseno(a) * d]; }, o = [x, y + r * 0.35, z], e = q(i * 2 - 1), m = q(i * 2), d = q(i * 2 + 1); p.push(...o, ...e, ...m, ...o, ...m, ...d); } return peca(malha(p), mat4(), c, c, REG); };
const D = {
  taioba: { r: coracao, y: asa, cor: (k, a, i) => (k > 0.86 ? R.capimPonta : k < 0.34 ? R.lirio : i % 2 ? R.capimSeco : R.capimMeio), baixo: R.lirio, nervo: R.capimPonta, nervos: [0.42, 0.85, 1.32, 1.85, 2.4], cabo: R.capimPonta },
  vitoria: { r: (a) => 0.74 * (a > 2.95 ? 0.35 : 1), y: (k) => 0.07 * (1 - k * k), aba: 0.12, cor: (k, a, i) => (k < 0.35 ? R.lirio : i % 2 ? R.lirio : R.capimVivo), corAba: R.petala, baixo: R.petala, nervo: R.capimPonta, nervos: [0.3, 0.75, 1.2, 1.65, 2.1, 2.55], cabo: R.petala, extras: (s) => (s > 0 ? [] : [estrela(-0.36, 0.13, -0.18, 0.13, R.papelRosa), bola(-0.36, 0.16, -0.18, 0.04, R.papelAmar, 1)]) },
  bananeira: { r: (a) => 1 / Math.hypot(seno(a) / 0.4, cosseno(a) / 1.02) * (1 - 0.2 * Math.max(0, seno(a * 9 + 0.5)) ** 8), y: (k, a) => 0.17 * (1 - k * k) - 0.2 * (k * cosseno(a)) ** 2, cor: (k, a, i) => (k > 0.88 ? R.capimPonta : i % 3 ? R.lirio : R.capimVivo), baixo: R.sebe, nervo: R.flAmarela, nervos: [0.16, 0.36, 0.75, 1.57, 2.4, 2.78, 2.98], cabo: R.flAmarela },
  outono: { r: (a) => { let m = 0.3; for (const [c, l, t] of [[0, 0.95, 0.34], [0.95, 0.92, 0.32], [1.85, 0.74, 0.3], [2.6, 0.46, 0.3]]) m = Math.max(m, 0.34 + (l - 0.34) * Math.max(0, 1 - Math.abs(a - c) / t) ** 0.8); return m; }, y: (k, a) => 0.17 * (1 - k * k) - 0.1 * k ** 3, cor: (k, a, i) => (k < 0.42 ? R.papelAmar : k > 0.84 ? R.copaSeca : i % 2 ? R.lanterna : R.flAmarela), baixo: R.copaSeca, nervo: R.flVermelha, nervos: [0.95, 1.85, 2.6], cabo: R.flVermelha, passos: 27 },
  trevo: { r: (a) => { const b = Math.abs((a % (PI / 2)) - PI / 4) / (PI / 4); return 0.24 + 0.6 * (1 - b ** 3.2) * (1 - 0.2 * Math.exp(-((b / 0.22) ** 2))); }, y: (k, a) => 0.1 * (1 - k * k) + 0.07 * seno(PI * k) * Math.abs(seno(a * 2)), cor: (k, a, i) => (k > 0.36 && k < 0.6 ? R.capimPonta : k > 0.86 ? R.lirio : i % 2 ? R.sebe : R.lirio), baixo: R.capimVivo, nervo: R.papelBranco, nervos: [PI / 4, 3 * PI / 4], cabo: R.capimPonta, passos: 28 },
  lotus: { r: (a) => 0.52 + 0.34 * Math.abs(seno(a * 4 + PI / 2)) ** 0.7, y: (k, a) => 0.02 + 0.13 * k * k * (0.6 + 0.4 * Math.abs(cosseno(a * 4))), cor: (k, a, i) => (k < 0.34 ? R.conchaCreme : k > 0.84 ? R.papelRosa : k > 0.6 ? R.petala : R.conchaCreme), baixo: R.petala, nervo: R.papelBranco, nervos: [PI / 4, PI / 2, 3 * PI / 4], cabo: R.capimPonta, passos: 32,
    extras: (s) => { const L = []; for (let i = 0; i < 3; i++) { const a = (i + 0.5) / 3 * PI, p = []; for (const [k0, k1] of [[0.12, 0.3], [0.3, 0.46]]) { const w = (k) => 0.12 * seno(PI * Math.min(1, (k - 0.04) / 0.46)) + 0.015, P = (k, l) => { const h = 0.1 + 0.28 * k ** 1.2 + Math.abs(l) * 0.05; return [s * (seno(a) * k + cosseno(a) * w(k) * l), h, cosseno(a) * k - seno(a) * w(k) * l]; }; for (const l of [-1, 1]) p.push(...quad(P(k0, 0), P(k0, l), P(k1, l), P(k1, 0))); } L.push(peca(malha(paraCima(p)), mat4(), R.petala, R.petala, REG)); } L.push(bola(s * 0.045, 0.13, 0, 0.09, R.papelAmar, 0.8)); return L; } },
  nuvem: { r: (a) => 0.66 + 0.05 * Math.abs(seno(a * 3.5)), y: (k) => 0.1 * (1 - k * k), cor: () => R.nuvemViva, baixo: R.conchaCreme, nervo: R.papelBranco, nervos: [], cabo: R.papelAzul, extras: (s) => [[0.13, 0.62, 0.2], [0.42, 0.45, 0.24], [0.6, 0.08, 0.23], [0.5, -0.33, 0.24], [0.17, -0.55, 0.22], [0.2, 0.18, 0.27], [0.24, -0.2, 0.24]].map(([x, z, r], i) => bola(s * x, 0.1 + (i > 4 ? 0.07 : 0), z, r, i % 3 === 1 ? R.conchaCreme : R.nuvemViva)).concat([estrela(s * 0.42, 0.31, 0.12, 0.07, R.papelAzul)]) },
  estrelada: { r: (a) => { const b = Math.abs(((a + PI / 5) % (2 * PI / 5)) - PI / 5) / (PI / 5); return 0.96 - 0.46 * b ** 0.75; }, y: (k, a) => 0.17 * (1 - k * k) - 0.09 * k ** 2 * (1 + cosseno(a * 5)) / 2, cor: (k, a, i) => (k > 0.84 ? R.papelAmar : k > 0.72 ? R.lanterna : i % 2 ? R.gota : R.escuro), baixo: R.lilas, nervo: R.papelAmar, nervos: [2 * PI / 5, 4 * PI / 5], cabo: R.papelAmar, passos: 30, brilho: [10, 7, 12, 14],
    extras: (s) => [[0.12, 0.3, 0.055, 7], [0.3, 0.06, 0.075, 10], [0.16, -0.28, 0.05, 7], [0.42, 0.2, 0.045, 7], [0.36, -0.3, 0.06, 10]].map(([x, z, r, c]) => estrela(s * x, 0.19 - 0.2 * Math.hypot(x, z) ** 2, z, r, c === 10 ? R.papelAmar : R.papelBranco)) },
};
const malha = (p) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g; };
const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];
/** vira cada triângulo para o lado de cima (ou de baixo): a mesma conta serve às duas metades espelhadas */
function paraCima(p, baixo = false) { for (let i = 0; i < p.length; i += 9) { const ny = (p[i + 5] - p[i + 2]) * (p[i + 6] - p[i]) - (p[i + 3] - p[i]) * (p[i + 8] - p[i + 2]); if ((ny < 0) !== baixo) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } } return p; }

/** uma metade: s = 1 direita, -1 esquerda. Cinco anéis do meio à borda, a face de baixo com outra cor e as nervuras em relevo */
function metade(F, s) {
  const N = F.passos ?? 20, K = [0, 0.34, 0.62, 0.85, 1], porCor = new Map(), baixo = [], L = [], P = (k, a, dy = 0) => { const r = F.r(a) * k; return [s * seno(a) * r, F.y(k, a) + dy, cosseno(a) * r]; }, junta = (c, v) => { const q = porCor.get(c) ?? []; q.push(...v); porCor.set(c, q); };
  for (let i = 0; i < N; i++) { const a0 = i / N * PI, a1 = (i + 1) / N * PI, m = (a0 + a1) / 2; for (let j = 0; j < 4; j++) { const q = quad(P(K[j], a0), P(K[j], a1), P(K[j + 1], a1), P(K[j + 1], a0)), v = j ? q : q.slice(9); junta(F.cor((K[j] + K[j + 1]) / 2, m, F.nervos.length ? F.nervos.filter((n) => n < m).length : i), v); const w = j ? quad(P(K[j], a0, -0.025), P(K[j], a1, -0.025), P(K[j + 1], a1, -0.02), P(K[j + 1], a0, -0.02)) : quad(P(0, a0, -0.025), P(0, a1, -0.025), P(K[1], a1, -0.025), P(K[1], a0, -0.025)).slice(9); baixo.push(...w); }
    const e0 = P(1, a0), e1 = P(1, a1), b0 = P(1, a0, -0.02), b1 = P(1, a1, -0.02), beira = quad(e0, e1, b1, b0); junta(F.nervo, [...beira, ...paraFora(beira)]);
    if (F.aba) { const t = (a) => { const q = P(1.05, a, F.aba); return q; }, v = quad(e0, e1, t(a1), t(a0)); junta(F.corAba, [...v, ...paraFora(v)]); } }
  for (const [c, v] of porCor) L.push(peca(malha(c === F.nervo || c === F.corAba ? v : paraCima(v)), mat4(), c, c, REG)); L.push(peca(malha(paraCima(baixo, true)), mat4(), F.baixo, F.baixo, REG));
  // nervura: uma fita em telhadinho, do meio até perto da borda, afinando
  for (const a of F.nervos) { const p = []; for (let j = 0; j < 5; j++) { const k0 = 0.03 + j / 5 * 0.85, k1 = 0.03 + (j + 1) / 5 * 0.85, w = (k) => 0.02 * (1.15 - k), q = (k, l) => { const o = P(k, a, l ? 0.002 : 0.02); return [o[0] + s * cosseno(a) * w(k) * l, o[1], o[2] - seno(a) * w(k) * l]; }; for (const l of [-1, 1]) p.push(...quad(q(k0, 0), q(k0, l), q(k1, l), q(k1, 0))); } L.push(peca(malha(paraCima(p)), mat4(), F.nervo, F.nervo, REG)); }
  return juntar([...L, ...(F.extras?.(s) ?? [])]);
}
const paraFora = (v) => { const o = []; for (let i = 0; i < v.length; i += 9) o.push(...v.slice(i, i + 3), ...v.slice(i + 6, i + 9), ...v.slice(i + 3, i + 6)); return o; };
/** o que não abre nem fecha: a nervura do meio e o cabo curvo, com o pé mais grosso onde o sapo segura */
function meio(F) {
  const L = [], C = new THREE.CatmullRomCurve3([[0, 0.05, 0], [0, -0.18, -0.05], [0, -0.42, -0.04], [0, -0.66, 0.03], [0, -0.8, 0.02]].map((p) => new THREE.Vector3(...p))), fr = F.r(0) * 0.92, tr = F.r(PI) * 0.92;
  L.push(peca(new THREE.TubeGeometry(C, 10, 0.026, 6), mat4(), F.cabo, F.cabo, REG), peca(new THREE.SphereGeometry(0.045, 7, 5), mat4(0, -0.8, 0.02, 0, 1, 1.2, 1), F.cabo, F.cabo, REG), peca(new THREE.SphereGeometry(0.05, 7, 5), mat4(0, F.y(0, 0) - 0.015, 0, 0, 1, 0.7, 1), F.nervo, F.nervo, REG));
  const p = []; for (let j = 0; j < 10; j++) { const z0 = -tr + (fr + tr) * j / 10, z1 = -tr + (fr + tr) * (j + 1) / 10, q = (z, l) => { const a = z > 0 ? 0 : PI, k = Math.abs(z) / F.r(a); return [0.03 * (1.1 - k) * l, F.y(k, a) + (l ? 0.002 : 0.03), z]; }; for (const l of [-1, 1]) p.push(...quad(q(z0, 0), q(z0, l), q(z1, l), q(z1, 0))); } L.push(peca(malha(paraCima(p)), mat4(), F.nervo, F.nervo, REG)); return juntar(L);
}
const feitas = new Map(), geometrias = (id) => { let g = feitas.get(id); if (!g) feitas.set(id, g = [meio(D[id]), metade(D[id], 1), metade(D[id], -1)].map((q) => Object.assign(q, { deTodos: true }))); return g; };
export const FOLHA_COMUM = 'taioba', TEM_FOLHA = (id) => !!D[id];
let usada = FOLHA_COMUM;
/** qual folha o carteiro leva: vale para todas as que já existem, na hora */
export const usarFolha = (id) => { usada = D[id] ? id : FOLHA_COMUM; }, folhaUsada = () => usada;

/** onde as mãos seguram o cabo (na copa, sem escala): uma acima da outra */
export const PEGA = [[0, -0.475, -0.033], [0, -0.67, 0.03]];
/** { folha, copa, anima }: a folha vai no corpo do sapo. fixa: sempre esta (vitrine da loja) */
export function criarFolha(mat, fixa = null) {
  const folha = new THREE.Group(), copa = new THREE.Group(), eixo = new THREE.Mesh(undefined, mat), dir = new THREE.Mesh(undefined, mat), esq = new THREE.Mesh(undefined, mat); let qual = null, bate = 0, ergue = 0, ergueV = 0, vento0 = 0; const pontas = [new THREE.Vector3(), new THREE.Vector3()], rumo = { x: 0, xv: 0, z: 0, zv: 0 };
  // a lâmina é mole: cada ponto da beirada anda para cima e para baixo, numa onda que corre da frente para trás. A cópia é desta folha; a peça original fica como está
  const mole = (g) => { const c = new THREE.BufferGeometry(); for (const k in g.attributes) c.setAttribute(k, k === 'position' ? g.attributes[k].clone().setUsage(THREE.DynamicDrawUsage) : g.attributes[k]); const p = g.attributes.position.array, n = p.length / 3, d = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = p[i * 3], z = p[i * 3 + 2], r = Math.min(1, Math.hypot(x, z) / 0.8); d[i * 3] = r * r; d[i * 3 + 1] = z * 3.6 - Math.abs(x) * 2.2; d[i * 3 + 2] = p[i * 3 + 1]; } c.userData.mole = d; c.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.4); return c; };
  const ondular = (m, t, forca, sobe, s) => { const g = m.geometry, d = g.userData.mole, p = g.attributes.position, a = p.array; for (let i = 0, k = 0; i < d.length; i += 3, k++) { const e = d[i], f = d[i + 1]; a[k * 3 + 1] = d[i + 2] + e * (forca * (seno(f + t * 7.5 + s) + 0.45 * seno(f * 1.7 + t * 11.3 + s * 2)) + sobe * (0.6 + 0.4 * e)); } p.needsUpdate = true; };
  const F = { folha, copa, PEGA, get brilho() { return D[qual]?.brilho ?? null; },
    fixar(id) { fixa = id; F.trocar(id); },
    trocar(id) { if (id === qual) return; qual = id; const G = geometrias(id); if (dir.geometry.userData.mole) { dir.geometry.dispose(); esq.geometry.dispose(); } eixo.geometry = G[0]; dir.geometry = mole(G[1]); esq.geometry = mole(G[2]); },
    /** o balanço de quem plana. o: { aberta, inclina, bico, vento 0 a 1, vy, t }. Ela demora um tico para seguir o corpo, passa do ponto e volta */
    voa(dt, o) {
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n, w = o.vento, z = o.inclina * 1.12 + (0.035 + 0.02 * w) * seno(o.t * 1.9) + 0.02 * seno(o.t * 3.1 + 1), x = o.bico * 0.6 + (0.03 + 0.03 * w) * seno(o.t * 1.4 + 0.6) - (o.aberta ? Math.max(-0.12, Math.min(0.12, o.vy * 0.02)) : 0); vento0 += (w - vento0) * (1 - Math.exp(-dt * 5));
      const q = o.aberta ? Math.max(-0.05, Math.min(0.13, 0.05 + 0.02 * -o.vy + 0.05 * w)) : 0; for (let k = 0; k < n; k++) { rumo.zv += ((z - rumo.z) * 46 - rumo.zv * 7) * h; rumo.z += rumo.zv * h; rumo.xv += ((x - rumo.x) * 46 - rumo.xv * 7) * h; rumo.x += rumo.xv * h; ergueV += ((q - ergue) * 80 - ergueV * 8) * h; ergue += ergueV * h; } folha.rotation.set(rumo.x, 0, rumo.z);
    },
    /** as duas pontas da folha, no mundo: é de onde sai o fio de ar */
    pontas() { folha.updateWorldMatrix(true, true); pontas[0].set(0.6, 0.02, -0.12).applyMatrix4(dir.matrixWorld); pontas[1].set(-0.6, 0.02, -0.12).applyMatrix4(esq.matrixWorld); return pontas; },
    /** abre: 0 dobrada, 1 aberta (passa um pouco, na mola) · murcha: 0 a 1 · vento: quanto treme · t: relógio */
    anima(abre, murcha = 0, vento = 0, t = 0, dt = 0.016) {
      F.trocar(fixa ?? usada); const a = Math.max(0.05, abre), quer = (0.045 + 0.03 * vento) * seno(t * 3.1) + 0.03 * vento * seno(t * 6.7 + 0.8) + 0.03 * seno(t * 1.7 + 1); bate += (quer - bate) * (1 - Math.exp(-dt * 14)); const d = 1.35 * (1 - Math.min(1.12, a)) + bate - 0.75 * murcha;   // as metades sobem fechadas, como um livro, e descem abertas
      dir.rotation.z = d; esq.rotation.z = -d; dir.rotation.x = esq.rotation.x = 0.03 * seno(t * 2.3) * (1 + vento); const g = 0.55 + 0.45 * Math.min(1.08, a); copa.scale.setScalar(a < 0.12 ? a / 0.12 * g : g);
      if (folha.visible) { const f = (0.012 + 0.02 * vento) * Math.min(1, a) * (1 - 0.5 * murcha); ondular(dir, t, f, ergue, 0); ondular(esq, t, f, ergue, 1.3); }
    } };
  copa.add(eixo, dir, esq); copa.position.set(0, 0.86, 0); folha.add(copa); folha.position.set(0, 0.3, 0.12); folha.visible = false; F.trocar(fixa ?? usada); F.anima(1); return F;
}
