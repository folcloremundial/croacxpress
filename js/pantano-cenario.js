// Cenário do Pântano: tudo o que se vê nas 5 áreas (a mecânica, o terreno e a neblina ficam em pantano.js). Só geometria
// pintada: entra nas malhas dos blocos, sem desenho a mais por quadro. Coordenadas (u, v) a partir do centro, v + = sul.
// Peças em sistema local: pé na origem, frente em +z. `bal` = quanto a peça balança ao vento (0 a 0.9).
import { taboaParada } from './taboas.js';
import * as THREE from 'three';
import { R, pintar } from './material.js';
import { mat4, fino, corteCru } from './geo.js';
import { caixote as engradado, emLugar } from './quintal.js';
import { G as GLIFOS } from './ui.js';
import { cogumelo } from './natureza.js';
import { caixaDeCorreio, armacao } from './enfeites.js';

const PI = Math.PI, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), T = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n, 1, true), D = (r) => new THREE.DodecahedronGeometry(r, 0), O = (r) => new THREE.OctahedronGeometry(r, 0), F = (w, h) => new THREE.PlaneGeometry(w, h);
const geo = (pos) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
const ACENTO = { 'Â': ['A', [[1, -3], [0, -2], [2, -2]]], 'Ç': ['C', [[1, 5]]], 'Á': ['A', [[2, -2], [1, -1]]], 'Í': ['I', [[2, -2], [1, -1]]], 'É': ['E', [[2, -2], [1, -1]]] };

export function criarCenario({ PX, PZ, alt, col, chao, sorte, por, porPeca, luzes, reserva, REG }) {
  const Y = (u, v) => alt(PX + u, PZ + v);
  /** sistema local em (u, v): q(geometria, matriz, cor, balanço) */
  const lugar = (u, v, ry = 0, y = Y(u, v), s = 1) => { const M = mat4(PX + u, y, PZ + v, ry, s); const q = (g, m, c, bal) => por(g, M.clone().multiply(m), c, bal); q.M = M; q.em = (x, yy, z) => new THREE.Vector3(x, yy, z).applyMatrix4(M); return q; };
  const solido = (q, x, z, r, topo, tipo, base = -0.6, rampa) => { const p = q.em(x, 0, z); col.adicionar({ x: p.x, z: p.z, r, base: p.y + base, topo: p.y + topo, tipo, rampa }); };
  const cortado = (q, r, y, lados, semente) => corteCru(r, { lados, semente }).forEach(([g, c]) => q(g, mat4(0, y, 0), c));   // topo de toco
  const luz = (q, x, y, z, r = 0.16) => { const p = q.em(x, y, z); luzes.push([p.x, p.y, p.z, r]); };
  /** viga reta de a até b (seção quadrada ou de n lados) */
  const viga = (q, a, b, r, cor, n = 4, r2 = r, bal = 0) => { const A = new THREE.Vector3(...a), V = new THREE.Vector3(...b).sub(A), L = V.length(), m = new THREE.Matrix4().compose(A.addScaledVector(V, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), V.normalize()), new THREE.Vector3(1, 1, 1)); q(T(r2, r, L, n), m, cor, bal); };
  /** corda frouxa entre dois pontos */
  const corda = (q, a, b, cai = 0.18, r = 0.022, cor = R.palha, n = 3) => { let p = a; for (let k = 1; k <= n; k++) { const t = k / n, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - cai * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; viga(q, p, c, r, cor, 3); p = c; } };
  /** texto em pixel, centrado em (x, y) no plano z. px = tamanho do pixel */
  function letreiro(q, texto, x, y, z, px, cor) {
    por.letra = true; texto = window.__idioma.tr(texto);
    const W = texto.length * 4 - 1, X0 = x - W * px / 2, faixa = (c, l, n) => q(F(n * px, px), mat4(X0 + (c + n / 2) * px, y + (2 - l) * px, z), cor);
    [...texto].forEach((ch, i) => { const [base, extra = []] = ACENTO[ch] ?? [ch], g = GLIFOS[base]; for (let l = 0; l < 5; l++) for (let c = 0; c < 3; c++) if (g[l * 3 + c] === '1') { let n = 1; while (c + n < 3 && g[l * 3 + c + n] === '1') n++; faixa(i * 4 + c, l, n); c += n; } for (const [c, l] of extra) faixa(i * 4 + c, l, 1); });
    por.letra = false;
  }
  /** lâminas em pé ou penduradas (h < 0): um triângulo dobrado cada; lista de [x, y, z, ângulo, h, largura, tombo] */
  function laminas(q, L, cores, bal = 0.8) {
    const pos = [], tom = [], pesos = [];
    L.forEach(([x, y, z, a, h, l, t], i) => { const c = Math.cos(a), s = Math.sin(a), lx = -s * l, lz = c * l, k = Math.abs(h) * t, m = [x + c * k * 0.35, y + h * 0.58, z + s * k * 0.35], A = [x - lx, y, z - lz], Z = [x + lx, y, z + lz], M1 = [m[0] - lx * 0.8, m[1], m[2] - lz * 0.8], M2 = [m[0] + lx * 0.8, m[1], m[2] + lz * 0.8], E = [x + c * k, y + h, z + s * k];
      pos.push(...A, ...Z, ...M2, ...A, ...M2, ...M1, ...M1, ...M2, ...E); tom.push(0, 0, 1 + i % (cores.length - 1)); pesos.push(0, 0, 0.35, 0, 0.35, 0.35, 0.35, 0.35, 1); });
    const g = geo(pos); g.applyMatrix4(q.M); pintar(g, (t) => [cores[tom[t]], cores[tom[t]]], () => REG); const r = g.attributes.aRegiao.array; for (let i = 0; i < r.length; i++) r[i] += Math.min(0.9, pesos[i] * bal);
    porPeca(g, q.M.elements[12] - PX, q.M.elements[14] - PZ);
  }
  const taboa = (q, x, z, h, inc = 0) => { const a = sorte() * 6.28, m = mat4(x, 0, z, a, 1, 1, 1, inc); taboaParada((g, M, c) => q(g, M, c, 0.7), m, h, { e: 0.85 }); };

  // ── peças de uso geral ──
  /** lampião de galho: poste torto, braço e lanterna de vidro com armação. Um ponto quente que atravessa a neblina */
  function lampiao(u, v, alto = 1.7, ry = sorte() * 6.28) {
    const q = lugar(u, v, ry); viga(q, [0, -0.1, 0], [0.05, alto * 0.55, 0.02], 0.075, R.tronco, 5, 0.06); viga(q, [0.05, alto * 0.55, 0.02], [-0.03, alto, 0], 0.06, R.tronco, 5, 0.045); viga(q, [-0.03, alto - 0.04, 0], [0.34, alto + 0.12, 0], 0.035, R.tronco, 4, 0.025);
    const y = alto - 0.2, x = 0.3; viga(q, [x, alto + 0.1, 0], [x, y + 0.2, 0], 0.012, R.escuro, 3); q(T(0.1, 0.12, 0.24, 6), mat4(x, y, 0), R.lanterna); q(new THREE.ConeGeometry(0.17, 0.14, 6), mat4(x, y + 0.18, 0), R.caixa); q(C(0.13, 0.1, 0.05, 6), mat4(x, y - 0.14, 0), R.escuro);
    for (let k = 0; k < 3; k++) q(B(0.02, 0.24, 0.02), mat4(x + Math.sin(k * 2.09) * 0.12, y, Math.cos(k * 2.09) * 0.12), R.escuro);
    for (let k = 0; k < 3; k++) q(D(0.09), mat4(Math.sin(k * 2.1) * 0.12, 0.02, Math.cos(k * 2.1) * 0.12, k), R.rochedoClaro);
    luz(q, x, y, 0); solido(q, 0, 0, 0.1, alto + 0.2, 'poste');
  }
  /** placa de madeira sobre dois pés; linhas de texto */
  function placa(u, v, ry, linhas, px = 0.05, y0 = 0.85) {
    const q = lugar(u, v, ry), w = Math.max(...linhas.map((l) => window.__idioma.tr(l).length * 4 - 1)) * px + 0.24, h = linhas.length * 8 * px + 0.12, y = y0 + h / 2;
    for (const s of [-1, 1]) { viga(q, [s * (w / 2 - 0.12), -0.2, -0.06], [s * (w / 2 - 0.15), y0 + h + 0.12, -0.06], 0.06, R.tronco, 5, 0.05); q(new THREE.ConeGeometry(0.07, 0.1, 5), mat4(s * (w / 2 - 0.15), y0 + h + 0.16, -0.06), R.palha); solido(q, s * (w / 2 - 0.12), -0.06, 0.1, y0 + h, 'poste'); }
    const n = Math.max(2, Math.round(h / 0.28)); for (let k = 0; k < n; k++) q(B(w + (k % 2) * 0.08, h / n - 0.015, 0.07), mat4((k % 2 - 0.5) * 0.03, y0 + (k + 0.5) * h / n, 0, 0, 1, 1, 1, 0, (sorte() - 0.5) * 0.025), R.palha);
    linhas.forEach((l, i) => letreiro(q, l, 0, y + ((linhas.length - 1) / 2 - i) * 7.4 * px, 0.045, px, R.escuro));
    { const p = q.em(0, 0, 0.9); reserva(p.x, p.z, w / 2 + 0.35); }   // nada cresce na frente das letras
    laminas(q, Array.from({ length: 5 }, (_, k) => [(k - 2) * w / 5, y0 + 0.02, 0.02, k, -0.16 - 0.1 * (k % 2), 0.035, 0.1]), [R.musgo, R.musgo, R.capimPe]);
  }
  /** poste de setas: [texto, lado (-1 esquerda, 1 direita, 0 frente), cor] de cima para baixo */
  function setas(u, v, ry, L) {
    const q = lugar(u, v, ry), alto = 1.0 + L.length * 0.36; viga(q, [0, -0.2, 0], [0.03, alto, 0], 0.08, R.tronco, 5, 0.06); q(C(0.02, 0.1, 0.12, 5), mat4(0.03, alto + 0.05, 0), R.palha); solido(q, 0, 0, 0.12, alto, 'poste');
    L.forEach(([t, s, c], i) => { const w = window.__idioma.tr(t).length * 0.18 + 0.2, y = alto - 0.2 - i * 0.36, x = s * 0.22, h = 0.14; q(B(w, h * 2, 0.06), mat4(x, y, 0.08, 0, 1, 1, 1, 0, (i % 2 - 0.5) * 0.06), c); if (s) { const e = x + s * w / 2, z = 0.08; q(geo([e, y - h - 0.05, z, e + s * 0.2, y, z, e, y + h + 0.05, z]), mat4(), c); } letreiro(q, t, x, y, 0.118, 0.045, R.nuvemViva); });
  }
  const barril = (q, x, z, r = 0.26, h = 0.6, cheio = R.escuro) => { q(T(r * 0.88, r, h / 2, 8), mat4(x, h * 0.75, z), R.tabua); q(T(r, r * 0.86, h / 2, 8), mat4(x, h * 0.25, z), R.tabua); for (const k of [0.22, 0.78]) q(T(r * 1.0, r * 1.0, 0.05, 8), mat4(x, h * k, z), R.escuro); q(new THREE.CircleGeometry(r * 0.86, 8), mat4(x, h - 0.03, z, 0, 1, 1, 1, -PI / 2), cheio); solido(q, x, z, r, h, 'barril'); };
  const caixote = (q, x, y, z, s, a) => engradado(emLugar(q, mat4(x, y, z, a, s / 0.72, s / 0.55, s / 0.72)));
  const rolo = (q, x, y, z) => { for (let k = 0; k < 3; k++) q(new THREE.TorusGeometry(0.17 - k * 0.02, 0.035, 3, 8), mat4(x, y + 0.04 + k * 0.055, z, k, 1, 1, 1, PI / 2), R.palha); };
  /** canoa de tábuas, ao longo de z */
  function canoa(u, v, ry, y, inc = 0) {
    const q = lugar(u, v, ry, y), S = [[-1.35, 0.05, 0.4, 0.66], [-0.75, 0.4, 0.08, 0.46], [0, 0.48, 0, 0.42], [0.75, 0.4, 0.08, 0.46], [1.35, 0.05, 0.4, 0.66]], lado = [], borda = [], m = mat4(0, 0, 0, 0, 1, 1, 1, inc, 0.08);
    const fita = (P, a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d);
    for (let k = 0; k < 4; k++) { const [z0, w0, f0, t0] = S[k], [z1, w1, f1, t1] = S[k + 1]; for (const s of [-1, 1]) { fita(lado, [s * w0 * 0.6, f0, z0], [s * w1 * 0.6, f1, z1], [s * w1, t1, z1], [s * w0, t0, z0]); fita(borda, [s * w0, t0, z0], [s * w1, t1, z1], [s * (w1 + 0.06), t1 + 0.03, z1], [s * (w0 + 0.06), t0 + 0.03, z0]); } fita(lado, [-w0 * 0.6, f0, z0], [-w1 * 0.6, f1, z1], [w1 * 0.6, f1, z1], [w0 * 0.6, f0, z0]); }
    q(geo(lado), m, R.tabua); q(geo(borda), m, R.caixa); for (const z of [-0.55, 0.5]) q(B(0.82, 0.05, 0.2), m.clone().multiply(mat4(0, 0.36, z)), R.madeira); return q;
  }
  /** mangue: raízes em arco, tronco torto, copa achatada em almofadas e barba-de-velho. galhos: [[ângulo, comprimento]] */
  function mangue(u, v, e, galhos = []) {
    const q = lugar(u, v), a0 = sorte() * 6.28, nR = e > 1.6 ? 7 : 5;
    for (let k = 0; k < nR; k++) { const a = a0 + k * 6.283 / nR + (sorte() - 0.5) * 0.4, c = Math.cos(a), s = Math.sin(a), r = (0.62 + sorte() * 0.3) * e, j = [c * r * 0.72, 0.62 * e, s * r * 0.72], pu = u + c * r, pv = v + s * r; viga(q, [0, (0.95 + 0.12 * (k % 2)) * e, 0], j, 0.085 * e, R.tronco, 4, 0.065 * e); viga(q, j, [c * r, Y(pu, pv) - Y(u, v) - 0.12, s * r], 0.065 * e, R.tronco, 4, 0.05 * e); }
    let p = [0, 0.7 * e, 0], dx = Math.cos(a0) * 0.34, dz = Math.sin(a0) * 0.34; const topo = [];
    for (let k = 0; k < 3; k++) { const n = [p[0] + dx * 0.8 * e, p[1] + 0.8 * e, p[2] + dz * 0.8 * e]; viga(q, p, n, (0.2 - k * 0.04) * e, R.tronco, 6, (0.17 - k * 0.04) * e); p = n; dx = -dx * 0.7 + (sorte() - 0.5) * 0.4; dz = -dz * 0.7 + (sorte() - 0.5) * 0.4; }
    topo.push([p, 1]); for (const [a, L] of galhos) { const n = [Math.cos(a) * L * 0.5, 2.5 * e, Math.sin(a) * L * 0.5], f = [Math.cos(a) * L, 2.7 * e, Math.sin(a) * L]; viga(q, [0, 1.9 * e, 0], n, 0.12 * e, R.tronco, 5, 0.09 * e); viga(q, n, f, 0.09 * e, R.tronco, 4, 0.05 * e); topo.push([f, 0.62], [n, 0.45]); }
    const barba = []; for (const [[x, y, z], t] of topo) {
      const n = t === 1 ? 5 : 2; for (let k = 0; k < n; k++) { const a = a0 + k * 2.2, r = k ? (0.5 + 0.35 * (k % 2)) * e * t : 0; q(D((0.86 - (k % 3) * 0.14) * e * t), mat4(x + Math.cos(a) * r, y + (0.12 + (k % 2) * 0.2) * e * t, z + Math.sin(a) * r, a, 1, 0.5, 1), k % 3 === 2 ? R.musgoPedra : R.copaViva, 0.1); }
      for (let k = 0; k < (t === 1 ? 8 : 4); k++) { const a = a0 + k * 0.82 / t, r = (0.5 + 0.45 * sorte()) * e * t; barba.push([x + Math.cos(a) * r, y - 0.12 * e * t, z + Math.sin(a) * r, a, -(0.55 + sorte() * 0.75) * e * Math.max(0.6, t), 0.06 * e, 0.06]); }
    }
    laminas(q, barba, [R.musgo, R.copaViva, R.capimPe], 0.6);
    solido(q, 0, 0, 0.4 * e, 3.2 * e, 'mangue', -1); chao.contato(PX + u, PZ + v, 0.6 * e, 0.5);
  }
  const CORES_COG = [[[R.lamela, R.lamela], [R.lilas, R.lilas], [R.lamela, R.lamela], [R.pinta, R.pinta]], [[R.lamela, R.lamela], [R.chapeu, R.chapeu], [R.lamela, R.lamela], [R.pinta, R.pinta]]];
  const cog = (u, v, e, tipo = 0, forma = 0) => porPeca(cogumelo(e, (u * 37 + v * 91 + 4000) | 0, CORES_COG[tipo], mat4(PX + u, Y(u, v) - 0.02, PZ + v), () => REG, { lados: 6, pintas: 3, forma }), u, v);
  /** arco de galho por cima da lama: um mangue torto que se enrola num anel de flores. (u, v) = meio do anel; lado = de que lado nasce o tronco */
  const arcos = [];
  function arco(u, v, lado, y = 2.15, r = 0.98) {
    const q = lugar(u, v, 0, 0), N = 13, em = (k, e = 1) => { const a = k / N * 2 * PI + (lado > 0 ? 0.9 : -0.9), j = 1 + 0.06 * Math.sin(k * 2.7 + u); return [0.08 * Math.sin(k * 1.9 + u), y + Math.cos(a) * r * j * e, Math.sin(a) * r * j * e]; };
    const pe = [0.15, -0.5, lado * 3.3], j1 = [-0.12, 1.1, lado * 3.0], j2 = [0.14, 2.35, lado * 2.2], j3 = em(0, 1.12);
    viga(q, pe, j1, 0.2, R.tronco, 6, 0.15); viga(q, j1, j2, 0.15, R.tronco, 6, 0.12); viga(q, j2, j3, 0.12, R.tronco, 5, 0.09); viga(q, j2, [0.3, 3.3, lado * 2.7], 0.08, R.tronco, 4, 0.04);
    for (let k = 0; k < 5; k++) { const a = k * 1.257 + u, c = Math.cos(a), s = Math.sin(a); viga(q, [0.05, 0.7, lado * 3.15], [c * 0.45, 0.3, lado * 3.2 + s * 0.45], 0.07, R.tronco, 4, 0.055); viga(q, [c * 0.45, 0.3, lado * 3.2 + s * 0.45], [c * 0.7, -0.3, lado * 3.2 + s * 0.7], 0.055, R.tronco, 4, 0.04); }
    for (let k = 0; k < N; k++) viga(q, em(k), em(k + 1.12), 0.085 - 0.02 * (k / N), k % 3 === 2 ? R.madeira : R.tronco, 5, 0.075 - 0.02 * (k / N));
    for (const k of [1.5, 4.2, 6.9, 9.6, 12]) { const p = em(k, 1.06); for (let i = 0; i < 5; i++) q(D(0.075), mat4(p[0] - 0.09, p[1] + Math.cos(i * 1.257) * 0.09, p[2] + Math.sin(i * 1.257) * 0.09, 0, 0.6, 1, 1), R.flRosa); q(D(0.06), mat4(p[0] - 0.13, p[1], p[2]), R.flAmarela); }
    for (const [k, e] of [[0.4, 0.3], [2.8, 0.2], [5.6, 0.18], [8.3, 0.17], [11, 0.22]]) { const p = em(k, 1.16); q(D(e), mat4(p[0] + 0.06, p[1], p[2], k, 1, 0.6, 1), k % 2 > 1 ? R.musgoPedra : R.copaViva, 0.15); }
    q(D(0.62), mat4(0.3, 3.5, lado * 2.75, 0.4, 1, 0.5, 1), R.copaViva, 0.15); q(D(0.45), mat4(0.1, 3.75, lado * 2.4, 1.4, 1, 0.5, 1), R.musgoPedra, 0.15); q(D(0.4), mat4(-0.25, 2.65, lado * 2.35, 2, 1, 0.5, 1), R.copaViva, 0.15);
    laminas(q, [[0.3, 3.35, lado * 3.1, 0.4, -0.9, 0.07, 0.06], [0.55, 3.35, lado * 2.6, 1.6, -0.7, 0.07, 0.06], [0.05, 3.35, lado * 2.9, 2.8, -0.8, 0.07, 0.06], [-0.3, 2.55, lado * 2.5, 3.4, -0.6, 0.06, 0.06]], [R.musgo, R.copaViva, R.capimPe], 0.6);
    solido(q, 0, lado * 3.2, 0.28, 3, 'mangue', -1); arcos.push({ x: PX + u, z: PZ + v, y, r });
  }
  const vitorias = [];   // as folhas são malhas próprias (pantano.js): afundam de leve com o peso e seguram o sapo
  function vitoria(u, v, r, flor) { vitorias.push({ u, v, r, flor, giro: sorte() * 6.28 }); }

  // ── 1. Cais da Neblina: placa de boas-vindas, barraca do barqueiro, canoa encalhada ──
  function caisDaNeblina() {
    placa(-2.75, 24.7, 0.28, ['PÂNTANO', 'DOS SAPOS', 'MUDOS'], 0.05, 0.6);
    const q = lugar(3.7, 25.3, -PI / 2 - 0.15), w = 1.9, d = 1.3;   // barraca, balcão virado para o caminho
    for (const x of [-1, 1]) for (const z of [-1, 1]) viga(q, [x * w / 2, -0.3, z * d / 2], [x * w / 2, z > 0 ? 1.95 : 1.55, z * d / 2], 0.06, R.tronco, 5);
    for (let k = 0; k < 4; k++) q(B(w, 0.3, 0.06), mat4(0, 0.2 + k * 0.34, -d / 2, 0, 1, 1, 1, 0, (k % 2 - 0.5) * 0.02), k % 2 ? R.tabua : R.madeira);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q(B(0.06, 0.3, d), mat4(s * w / 2, 0.2 + k * 0.34, 0), k % 2 ? R.madeira : R.tabua);
    for (let k = 0; k < 2; k++) q(B(w, 0.3, 0.06), mat4(0, 0.2 + k * 0.34, d / 2), k ? R.tabua : R.madeira); q(B(w + 0.25, 0.07, 0.42), mat4(0, 0.78, d / 2 + 0.08), R.palha);
    for (let k = 0; k < 6; k++) q(B(0.4, 0.05, d + 0.75), mat4((k - 2.5) * 0.39, 1.86 + (k % 2) * 0.03, 0.05, 0, 1, 1, 1, -0.24), k % 2 ? R.caixa : R.nuvemViva);   // toldo listrado
    for (let k = 0; k < 6; k++) q(geo([-0.19, 0, 0, 0.19, 0, 0, 0, -0.17, 0]), mat4((k - 2.5) * 0.39, 2.08, 1.06), k % 2 ? R.caixa : R.nuvemViva, 0.2);
    q(new THREE.TorusGeometry(0.22, 0.07, 4, 8), mat4(-0.98, 0.95, 0.1, PI / 2), R.caixa); for (let k = 0; k < 4; k++) q(B(0.16, 0.1, 0.16), mat4(-1.0, 0.95 + Math.cos(k * PI / 2) * 0.22, 0.1 + Math.sin(k * PI / 2) * 0.22), R.nuvemViva);   // boia
    rolo(q, 0.6, 0.82, 0.72); q(T(0.09, 0.1, 0.2, 6), mat4(-0.45, 0.92, 0.72), R.lanterna); q(new THREE.ConeGeometry(0.13, 0.1, 6), mat4(-0.45, 1.07, 0.72), R.escuro); luz(q, -0.45, 0.95, 0.75, 0.15);
    for (const s of [-1, 1]) { viga(q, [s * 0.5, 0.1, -d / 2 - 0.1], [-s * 0.35, 1.9, -d / 2 - 0.12], 0.03, R.palha, 4); q(B(0.17, 0.42, 0.03), mat4(-s * 0.4, 1.98, -d / 2 - 0.12, 0, 1, 1, 1, 0, s * 0.44), R.caixa); }   // remos
    for (const [x, z] of [[-0.5, 0], [0.5, 0], [0, 0.1]]) solido(q, x, z, 0.72, 2, 'barraca', -0.6, { folga: 0.5, alto: 1.6, ladeira: 4.2 });   // bem alto: ela vê o sapo por cima do toldo
    barril(q, 1.35, 0.55); caixote(q, -1.42, 0, 0.3, 0.42, 0.3); caixote(q, -1.4, 0.42, 0.28, 0.32, 0.8); solido(q, -1.42, 0.3, 0.3, 0.75, 'caixote');
    const c = canoa(-2.9, 21.9, 0.9, 0.02, 0.12); viga(c, [0.2, 0.5, -0.8], [0.75, 0.75, 0.8], 0.025, R.palha, 4); for (const z of [-0.8, 0, 0.8]) solido(c, 0, z, 0.42, 0.55, 'canoa');
    const e = lugar(2.0, 22.75); viga(e, [0, -0.3, 0], [0.1, 0.75, 0], 0.1, R.tronco, 6, 0.09); q; rolo(e, 0.05, 0.35, 0); solido(e, 0, 0, 0.12, 0.75, 'poste');
  }

  // ── 2. Canal dos Troncos: palafita do Tio Cururu, varal, tronco caído em arco, vitórias-régias ──
  function casaCururu() {
    const q = lugar(-28, -6.2, 0.49), f = 0.52, w = 2.3, d = 1.7, z0 = -0.3, h = 1.4, beiral = f + h;
    for (const x of [-1.45, 0, 1.45]) for (const z of [-1.1, 1.45]) viga(q, [x * 1.04, -0.9, z * 1.04], [x, z > 0 && x ? beiral + 0.22 : f, z], 0.085, R.tronco, 5, 0.07);
    for (let k = 0; k < 8; k++) q(B(3.3 + (k % 2) * 0.12, 0.09, 0.33), mat4(0, f - 0.045, -1.1 + k * 0.38), k % 2 ? R.tabua : R.madeira);
    for (let k = 0; k < 5; k++) { const y = f + 0.14 + k * 0.28, c = k % 2 ? R.tabua : R.tronco; q(B(w, 0.27, d), mat4(0, y, z0), c); }   // paredes de tábua larga
    for (const x of [-1, 1]) for (const z of [-1, 1]) q(B(0.13, h, 0.13), mat4(x * w / 2, f + h / 2, z0 + z * d / 2), R.madeira);
    const cume = beiral + 1.0; q(geo([-1, 1].flatMap((s) => [s * w / 2, beiral, z0 - d / 2, s * w / 2, cume, z0 + 0.1, s * w / 2, beiral, z0 + d / 2])), mat4(), R.tabua);
    // telhado de palha em camadas, com franja: a água da frente cobre a varanda
    const agua = (s, prof, queda) => { const n = 4, L = Math.hypot(prof, queda), a = Math.atan2(queda, prof); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; q(B(w + 0.75 - k * 0.0, 0.1, L / n + 0.14), mat4(0, cume + 0.08 - queda * t + (n - k) * 0.012, z0 + 0.1 + s * prof * t, 0, 1, 1, 1, s * a), k % 2 ? R.tetoClaro : R.tetoEscuro);
      const fr = []; for (let i = 0; i < 11; i++) { const x = -(w + 0.7) / 2 + (i + 0.5) * (w + 0.7) / 11, y = cume + 0.06 - queda * (k + 1) / n, z = z0 + 0.1 + s * prof * (k + 1) / n + s * 0.06; fr.push(x - 0.15, y, z, x + 0.15, y, z, x + (sorte() - 0.5) * 0.1, y - 0.2 - sorte() * 0.08, z + s * 0.05); } q(geo(fr), mat4(), k % 2 ? R.tetoClaro : R.tetoEscuro, k === n - 1 ? 0.12 : 0); } };
    { const o = q.em(0, 0, z0 + 0.1), vx = q.em(1, 0, z0 + 0.1).sub(o), vz = q.em(0, 0, z0 + 1.1).sub(o);   // as duas águas de palha: o piso segue a inclinação
      col.telhado({ x: o.x, z: o.z, r: 2.6, base: o.y + cume - 1.2, sup: (x, z) => { const dx = x - o.x, dz = z - o.z, lx = Math.abs(dx * vx.x + dz * vx.z), lz = dx * vz.x + dz * vz.z; return lx < 1.52 && lz < 2.05 && lz > -1.4 ? o.y + cume + 0.17 - (lz > 0 ? lz * 1.25 / 2 : -lz / 1.35) : -Infinity; } }); }
    agua(1, 2.0, 1.25); agua(-1, 1.35, 1.0); q(T(0.13, 0.13, w + 0.9, 6), mat4(0, cume + 0.12, z0 + 0.1, 0, 1, 1, 1, 0, PI / 2), R.tronco);
    for (const s of [-1, 1]) viga(q, [s * 0.35, cume - 0.05, z0 + 0.1], [s * 1.35, cume + 0.35, z0 + 0.1], 0.045, R.tronco, 4, 0.03);
    const zf = z0 + d / 2; q(B(0.72, 0.95, 0.05), mat4(0.45, f + 0.48, zf + 0.01), R.palha); q(new THREE.CircleGeometry(0.36, 8, 0, PI), mat4(0.45, f + 0.95, zf + 0.036), R.palha); q(B(0.56, 0.92, 0.05), mat4(0.45, f + 0.46, zf + 0.03), R.caixa); q(new THREE.CircleGeometry(0.28, 8, 0, PI), mat4(0.45, f + 0.92, zf + 0.058), R.caixa); q(O(0.05), mat4(0.64, f + 0.46, zf + 0.08), R.bandeira);
    const janela = (m) => { q(C(0.32, 0.32, 0.05, 8), m.clone().multiply(mat4(0, 0, 0, 0, 1, 1, 1, PI / 2)), R.palha); q(C(0.24, 0.24, 0.06, 8), m.clone().multiply(mat4(0, 0, 0.01, 0, 1, 1, 1, PI / 2)), R.lanterna); q(B(0.5, 0.035, 0.08), m, R.tronco); q(B(0.035, 0.5, 0.08), m, R.tronco); };
    janela(mat4(-0.55, f + 0.82, zf + 0.02)); janela(mat4(w / 2 + 0.02, f + 0.82, z0, PI / 2)); luz(q, -0.55, f + 0.82, zf + 0.1, 0.2); luz(q, w / 2 + 0.1, f + 0.82, z0, 0.2);
    for (const x of [-0.95, 0.95]) { q(B(0.9, 0.06, 0.06), mat4(x * 1.12, f + 0.5, 1.45), R.palha); for (let k = 0; k < 3; k++) q(B(0.05, 0.5, 0.05), mat4(x * 1.12 + (k - 1) * 0.3, f + 0.25, 1.45), R.tronco); }
    for (let k = 0; k < 3; k++) q(B(0.95, 0.08, 0.26), mat4(0, f - 0.12 - k * 0.16, 1.72 + k * 0.24), k % 2 ? R.madeira : R.tabua);
    // cadeira de balanço, lenha, chaminé torta e lampião da varanda: ele vive com frio
    { const m = mat4(-1.05, f, 0.98, 0.5), p = (g, a, c) => q(g, m.clone().multiply(a), c); p(B(0.44, 0.05, 0.42), mat4(0, 0.28, 0), R.palha); p(B(0.44, 0.55, 0.05), mat4(0, 0.56, -0.2, 0, 1, 1, 1, -0.18), R.palha); for (const s of [-1, 1]) { p(B(0.05, 0.3, 0.05), mat4(s * 0.2, 0.14, 0.16), R.tronco); p(B(0.05, 0.3, 0.05), mat4(s * 0.2, 0.14, -0.16), R.tronco); p(B(0.05, 0.05, 0.7), mat4(s * 0.2, 0.025, 0), R.tronco); p(B(0.05, 0.05, 0.4), mat4(s * 0.22, 0.48, 0), R.tronco); } }
    for (let k = 0; k < 6; k++) q(C(0.085, 0.085, 0.5, 6), mat4(1.38, f + 0.09 + (k > 2 ? 0.16 : 0) + (k > 4 ? 0.15 : 0), 0.62 + (k > 4 ? 0.18 : k > 2 ? 0.09 + (k - 3) * 0.18 : k * 0.18), 0, 1, 1, 1, 0, PI / 2), k % 2 ? R.tabua : R.tronco);
    viga(q, [-0.75, beiral, z0 - 0.35], [-0.75, cume + 0.45, z0 - 0.35], 0.1, R.rochedo, 6); viga(q, [-0.75, cume + 0.45, z0 - 0.35], [-0.62, cume + 0.8, z0 - 0.35], 0.1, R.rochedo, 6); q(new THREE.ConeGeometry(0.19, 0.13, 6), mat4(-0.6, cume + 0.92, z0 - 0.35), R.escuro);
    q(T(0.08, 0.1, 0.2, 6), mat4(0, beiral - 0.12, 1.4), R.lanterna); q(new THREE.ConeGeometry(0.14, 0.1, 6), mat4(0, beiral + 0.03, 1.4), R.caixa); luz(q, 0, beiral - 0.12, 1.4, 0.18);
    solido(q, 0, z0 - 0.05, 1.12, beiral - 0.05, 'casa'); for (const x of [-0.6, 0.6]) { solido(q, x, z0, 1.0, beiral - 0.05, 'casa'); solido(q, x, z0 + 0.1, 0.5, cume - 0.4, 'miolo', beiral - 0.2); }
    for (const x of [-1.1, 0, 1.1]) for (const z of [-0.85, 0.05]) { const p = q.em(x, 0, z); col.adicionar({ x: p.x, z: p.z, r: 0.55, base: p.y + 3.5, topo: p.y + 3.6, tipo: 'jirau', soApoio: true }); }   // as tábuas do jirau, por cima da palha
    for (const x of [-1.1, -0.35, 0.35, 1.1]) solido(q, x, 1.05, 0.55, f, 'tabua'); solido(q, 0, 1.85, 0.4, 0.3, 'tabua');
    const fumo = q.em(-0.6, cume + 1.0, z0 - 0.35);
    // varal com meias de lã de todas as cores
    const L = lugar(-26.4, -9.4, 0.9); for (const x of [-1.25, 1.25]) { viga(L, [x, -0.2, 0], [x * 1.04, 1.55, 0], 0.05, R.tronco, 4); solido(L, x, 0, 0.09, 1.5, 'poste'); } corda(L, [-1.28, 1.5, 0], [1.28, 1.5, 0], 0.1, 0.014, R.palha, 4);
    [R.caixa, R.flRosa, R.lanterna, R.brilho, R.junco, R.lilas].forEach((c, k) => { const x = (k - 2.5) * 0.38, y = 1.36 - 0.06 * (1 - Math.abs(x)); L(B(0.13, 0.32, 0.05), mat4(x, y - 0.14, 0), c, 0.25); L(B(0.13, 0.1, 0.2), mat4(x, y - 0.32, 0.07), c, 0.25); L(B(0.15, 0.07, 0.07), mat4(x, y, 0), R.nuvemViva, 0.12); });
    const cx = lugar(-24.9, -5.0, 0.9); viga(cx, [0, -0.2, 0], [0, 1.0, 0], 0.08, R.madeira, 5); caixaDeCorreio((g, m, c) => cx(g, mat4(0, 1.2, 0).multiply(m), c), 0.46, 0.34, 0.58); solido(cx, 0, 0, 0.2, 1.5, 'poste');
    return fumo;
  }
  function canal(rumo) {
    placa(-14.8, 2.6, PI / 2 + 0.45, ['CANAL DOS', 'TRONCOS'], 0.045, 0.7);
    // tronco caído de margem a margem, lá no alto: portal do canal
    const a = [-13.6, -17.2], b = [-23.6, -14.4], q = lugar(a[0], a[1]), P = (t) => [(b[0] - a[0]) * t, 1.3 + 2.2 * Math.sin(PI * (0.1 + t * 0.85)), (b[1] - a[1]) * t]; const barba = [];
    for (let k = 0; k < 6; k++) { viga(q, P(k / 6), P((k + 1) / 6), 0.36 - k * 0.025, k % 3 === 1 ? R.musgoPedra : R.tronco, 7, 0.335 - k * 0.025); }
    for (let k = 0; k < 16; k++) { const p = P(0.12 + k * 0.05); barba.push([p[0], p[1] - 0.2, p[2] + (k % 2 - 0.5) * 0.35, k, -0.5 - sorte() * 0.8, 0.07, 0.05]); } laminas(q, barba, [R.musgo, R.copaViva, R.capimPe], 0.6);
    viga(q, [0.6, -0.4, 0.1], P(0), 0.5, R.tronco, 7, 0.36); for (let k = 0; k < 5; k++) { const c = k * 1.25; viga(q, [0.4, 0.8, 0.1], [0.5 + Math.cos(c) * 1.3, -0.2, Math.sin(c) * 1.3], 0.16, R.tronco, 4, 0.05); }
    { const e = P(1); viga(q, e, [e[0] - 0.8, -0.3, e[2] + 0.2], 0.2, R.tronco, 6, 0.24); } solido(q, 0.4, 0.1, 0.6, 2.2, 'tronco'); solido(q, b[0] - a[0] - 0.6, b[1] - a[1] + 0.15, 0.3, 2, 'tronco');
    for (let k = 0; k <= 10; k++) { const p = P(k / 10); solido(q, p[0], p[2], 0.42, p[1] + 0.28, 'tronco', p[1] - 0.35); }
    canoa(-18.2, 3.6, 0.35, 0.0); { const m = lugar(-17.4, 1.9); viga(m, [0, -0.3, 0], [0, 0.8, 0], 0.08, R.tronco, 5); corda(m, [0, 0.6, 0], [-0.55, 0.5, 0.55], 0.1); solido(m, 0, 0, 0.12, 0.8, 'poste'); }
    { const m = lugar(-24.6, 2.0, -PI / 2 + PI); m(new THREE.CylinderGeometry(0.24, 0.27, 0.36, 7, 1, true), mat4(0, 0.18, 0), R.tronco); cortado(m, 0.24, 0.36, 7, 1); solido(m, 0, 0, 0.27, 0.37, 'toco'); viga(m, [0.35, 0.1, 0.1], [0.4, 1.4, 1.5], 0.025, R.palha, 4, 0.012); viga(m, [0.4, 1.4, 1.5], [0.4, -0.2, 1.6], 0.006, R.nuvemViva, 3); barril(m, -0.5, -0.3, 0.16, 0.3, R.janela); }   // banquinho, vara e balde
    // vitórias-régias só nas beiradas: não apoiam o sapo
    for (const [s, l] of [[5, 1.9], [8.5, -2.0], [13, 1.95], [18.5, -1.9], [27, 2.0], [31, -1.9], [34.5, 1.9], [38, -2.0], [40, 1.7], [23, 1.95]]) { const p = rumo(s, l); if (Math.hypot(p[0], p[1]) < 31 && Math.abs(p[1]) > 1.6) { vitoria(p[0], p[1], 0.6 + sorte() * 0.2, sorte() > 0.45); sorte(); } }
  }

  // ── 3. Lamaçal do Spa: tinas de tábua com lama morna, guarda-sóis, biombo, toalhas e velas ──
  // sal = a cor da lama e o poder que ela dá (main.js, SAIS)
  const vapor = [], tinas = [], LAMA = { rosa: R.flRosa, laranja: R.lanterna, espuma: R.brilho, menta: R.junco };
  function tina(u, v, s, sol, sal) {
    const q = lugar(u, v, sorte() * 6), r = 0.78 * s, h = 0.62 * s; q(T(r, r * 0.84, h, 11), mat4(0, h / 2, 0), R.madeira); for (const k of [0.2, 0.72]) q(T(r * (0.88 + k * 0.17), r * (0.86 + k * 0.17), 0.07, 11), mat4(0, h * k, 0), R.escuro);
    q(T(r, r, 0.07, 11), mat4(0, h, 0), R.palha); q(T(r * 0.86, r * 0.86, 0.07, 11), mat4(0, h, 0), R.tabua); q(new THREE.RingGeometry(r * 0.86, r, 11), mat4(0, h + 0.035, 0, 0, 1, 1, 1, -PI / 2), R.palha); q(new THREE.CircleGeometry(r * 0.87, 11), mat4(0, h - 0.07, 0, 0, 1, 1, 1, -PI / 2), LAMA[sal]);
    for (const [x, z, b] of [[0.2, 0.15, 0.13], [-0.25, 0.1, 0.09], [0.02, -0.3, 0.11], [0.33, -0.18, 0.07]]) q(new THREE.IcosahedronGeometry(b * s, 0), mat4(x * s, h - 0.05, z * s), R.pinta);   // espuma
    q(B(0.34 * s, 0.03, 0.36), mat4(r * 0.92, h + 0.05, 0), R.nuvemViva); q(B(0.03, 0.34, 0.36), mat4(r * 1.08, h - 0.12, 0), R.nuvemViva); q(B(0.034, 0.06, 0.362), mat4(r * 1.085, h - 0.22, 0), R.flRosa);   // toalha
    if (sol) { const a = [-r - 0.3, -0.1, 0.1], b = [-r + 0.1, 2.15, 0]; viga(q, a, b, 0.045, R.palha, 5); const n = 10, P = []; for (let k = 0; k < n; k++) { const p = (i, R1, y) => [b[0] + Math.cos(i / n * 6.283) * R1, b[1] + y, Math.sin(i / n * 6.283) * R1]; const t = [b[0], b[1] + 0.32, 0], A = p(k, 1.15, -0.12), Z = p(k + 1, 1.15, -0.12); P.push([k, [...t, ...A, ...Z, ...A, ...p(k + 0.5, 1.17, -0.27), ...Z]]); } for (const par of [0, 1]) q(geo(P.filter(([k]) => k % 2 === par).flatMap(([, x]) => x)), mat4(), par ? R.nuvemViva : sol); q(O(0.07), mat4(b[0], b[1] + 0.36, 0), R.bandeira); solido(q, a[0], 0.1, 0.08, 2, 'poste'); }
    solido(q, 0, 0, r * 0.98, h, 'banheira', -0.5); vapor.push(q.em(0, h + 0.1, 0)); { const c = q.em(0, 0, 0); tinas.push({ id: 'tina-' + sal, sal, x: c.x, z: c.z, chao: c.y, agua: c.y + h - 0.07, r, lama: true }); }
  }
  const vela = (q, x, y, z, h = 0.2) => { q(C(0.05, 0.06, h, 5), mat4(x, y + h / 2, z), R.pinta); q(O(0.05), mat4(x, y + h + 0.05, z, 0, 0.8, 1.6, 0.8), R.lanterna); luz(q, x, y + h + 0.05, z, 0.1); };
  function spa() {
    placa(12.9, -2.2, -PI / 2 + 0.35, ['SPA DA', 'LAMA'], 0.055, 0.75);
    tina(26, -2, 1, R.flRosa, 'rosa'); tina(26.4, 1.9, 0.85, R.lanterna, 'laranja'); tina(20.4, 6.8, 0.8, null, 'espuma'); tina(18.4, -6.3, 0.8, null, 'menta');
    const q = lugar(27.45, 0, -PI / 2);   // biombo de bambu no fundo da ilha
    for (let p = 0; p < 4; p++) { const m = mat4((p - 1.5) * 0.62, 0, p % 2 ? 0.1 : -0.1, p % 2 ? 0.35 : -0.35); for (let k = 0; k < 5; k++) q(T(0.055, 0.055, 1.45, 5), m.clone().multiply(mat4((k - 2) * 0.13, 0.68, 0)), k % 2 ? R.junco : R.capimPe); for (const y of [0.25, 1.15]) q(B(0.68, 0.06, 0.14), m.clone().multiply(mat4(0, y, 0)), R.palha); solido(q, (p - 1.5) * 0.62, 0, 0.28, 1.4, 'biombo'); }
    const t = lugar(25.0, 2.45, PI); t(C(0.36, 0.3, 0.08, 7), mat4(0, 0.42, 0), R.palha); t(C(0.12, 0.2, 0.4, 6), mat4(0, 0.2, 0), R.tronco); [R.brilho, R.lilas, R.junco].forEach((c, k) => { t(C(0.06, 0.08, 0.2 + k * 0.04, 5), mat4(-0.18 + k * 0.16, 0.56 + k * 0.02, 0.05), c); t(C(0.03, 0.03, 0.06, 4), mat4(-0.18 + k * 0.16, 0.69 + k * 0.04, 0.05), R.palha); }); solido(t, 0, 0, 0.36, 0.7, 'mesa');
    const b = lugar(24.7, -2.5, 0.2); b(B(1.1, 0.08, 0.42), mat4(0, 0.34, 0), R.madeira); for (const s of [-1, 1]) b(B(0.1, 0.34, 0.36), mat4(s * 0.42, 0.17, 0), R.tronco); [R.nuvemViva, R.flRosa, R.nuvemViva, R.brilho].forEach((c, k) => b(B(0.38 - k * 0.02, 0.075, 0.3), mat4(-0.26, 0.42 + k * 0.078, 0, k * 0.1), c)); vela(b, 0.3, 0.38, 0.02, 0.16); vela(b, 0.44, 0.38, 0.1, 0.1); for (const x of [-0.3, 0.3]) solido(b, x, 0, 0.3, 0.42, 'banco');
    for (const [u, v] of [[22.9, -1.75], [22.9, 1.75], [27.2, -2.0]]) { const s = lugar(u, v); s(D(0.17), mat4(0, 0.08, 0, 1, 1, 0.6, 1), R.rochedoClaro); vela(s, 0, 0.14, 0, 0.18); }
    { const s = lugar(24.2, 2.75); s(D(0.24), mat4(0, 0.1, 0, 0.4, 1, 0.55, 1), R.rochedo); s(D(0.18), mat4(0.02, 0.28, 0, 1.4, 1, 0.55, 1), R.rochedoClaro); s(D(0.12), mat4(0, 0.42, 0, 2, 1, 0.6, 1), R.rochedo); }   // pedras empilhadas
    // galhos altos por cima da lama: dois mangues-mães nas margens
    mangue(23.2, -12.6, 2.0, [[1.7, 3.6], [2.5, 3.0], [0.9, 2.6]]); mangue(27.2, 10.6, 1.9, [[-2.0, 3.4], [-2.8, 2.8]]);
    arco(17.9, 0.7, 1); arco(20.6, -0.35, -1); arco(23, 0.4, 1);   // o caminho da voz da Rita (etapa 3)
    for (const [u, v] of [[16.2, 3.6], [23.6, -7.6], [17.4, -3.2], [24.2, 6.4], [21.6, -4.4]]) { const p = lugar(u, v, 0, 0.03); for (let k = 0; k < 3; k++) p(D(0.22 - k * 0.05), mat4(Math.cos(k * 2.3) * 0.25, 0, Math.sin(k * 2.3) * 0.25, k, 1, 0.45, 1), k ? R.rochedoSombra : R.rochedo); }
  }

  // ── 4. Pedregal: matacões encostados uns nos outros, lajes, portais de pedra, fitas de papel e cantos escondidos ──
  // Todas as rochas tombam um pouco para o mesmo lado, afundam na terra e têm musgo só em cima e no lado da sombra.
  const TOMBO = [0.12, -0.07], REDONDA = [[-0.3, 1.0], [0.14, 1.05], [0.46, 1.0], [0.74, 0.82], [0.93, 0.5], [1, 0.2]], LAJE = [[0, 0.9], [0.2, 1.03], [0.5, 1.05], [0.78, 0.99], [0.96, 0.84], [1, 0.5]];
  /** rocha: (rx, rz) = meia largura e meia espessura, h = altura, y0 = altura do pé, ry = rumo do lado comprido */
  function rocha(u, v, rx, rz, h, ry, y0 = 0, n = 8, musgo = 0.6, F = REDONDA) {
    const c = Math.cos(ry), s = Math.sin(ry), base = Y(u, v) + y0, gira = sorte() * 6.28, lado = Array.from({ length: n }, () => 0.82 + sorte() * 0.34), ang = Array.from({ length: n }, (_, i) => gira + (i + (sorte() - 0.5) * 0.6) / n * 6.283), ombro = Array.from({ length: n }, () => (sorte() - 0.5) * 0.24);
    const an = F.map(([y, r], k) => ang.map((a, i) => { const alt = k > 0 && k < 5 ? y + ombro[i] * (k === 2 || k === 3 ? 1 : 0.45) : y, q = r * lado[i] * (1 + (sorte() - 0.5) * 0.14), x = Math.cos(a) * q * rx, z = Math.sin(a) * q * rz, X = x * c + z * s, Z = -x * s + z * c; return [PX + u + X + TOMBO[0] * alt * h, base + alt * h + (k ? (X * 0.14 - Z * 0.09) * Math.min(1, h) : 0), PZ + v + Z + TOMBO[1] * alt * h]; }));
    const pos = [], tom = [], A = new THREE.Vector3(), Q = new THREE.Vector3(), sem = sorte() * 9, tri = (a, b, d, k) => {   // a cor vem da inclinação da face: pé úmido, corpo, ombro claro, musgo em cima
      A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(Q.set(d[0] - a[0], d[1] - a[1], d[2] - a[2])).normalize(); const cima = Math.abs(A.y), x = (a[0] + b[0] + d[0]) / 3, z = (a[2] + b[2] + d[2]) / 3, mancha = 0.5 + 0.5 * Math.sin(x * 2.3 + z * 1.7 + sem), sombra = (x - PX - u) * 0.6 - (z - PZ - v) * 0.8 > 0.15 ? 0.22 : 0;
      pos.push(...a, ...b, ...d); tom.push(k === 0 ? R.matacaoPe : cima > 0.62 - sombra && mancha < musgo + sombra ? R.musgoPedra : cima > 0.45 ? R.matacaoLuz : mancha > 0.93 ? R.matacaoLuz : R.matacao); };
    for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(an[k][i], an[k + 1][i], an[k][j], k); tri(an[k][j], an[k + 1][i], an[k + 1][j], k); }
    const T = an[5]; for (let i = 1; i < n - 1; i++) tri(T[0], T[i], T[i + 1], 5);
    porPeca(pintar(geo(pos), (k) => [tom[k], tom[k]], () => REG), u, v);
  }
  const onda = (u, v) => 0.5 + 0.3 * Math.sin(u * 0.61 + v * 0.37 + 1.2) + 0.2 * Math.sin(u * 1.37 - v * 0.93);   // a altura sobe e desce devagar pelo campo
  /** apoios finos (a câmera passa por cima deles, numa rampa); o topo é o da rocha que se vê */
  const firme = (u, v, topo, base = -0.6) => col.adicionar({ x: PX + u, z: PZ + v, r: 0.34, base: Y(u, v) + base, topo: Y(u, v) + topo, tipo: 'rochedo', rampa: { folga: 0, alto: 0.35, ladeira: 2.4 } });
  function bloco(u, v, rx, rz, h, ry) {
    const c = Math.cos(ry), s = Math.sin(ry), em = (x, z) => [u + x * c + z * s, v - x * s + z * c];
    if (sorte() < 0.22) { let y = 0; for (let k = 0; k < 3; k++) { const e = h * [0.4, 0.34, 0.32][k], f = [1.05, 0.92, 0.72][k]; rocha(...em((sorte() - 0.5) * 0.3, (sorte() - 0.5) * 0.14), rx * f, rz * f, e, ry + (sorte() - 0.5) * 0.4, y, 8, k === 2 ? 0.75 : 0.3, LAJE); y += e * 0.94; } }
    else { rocha(u, v, rx, rz, h, ry); if (sorte() < 0.75) { const l = sorte() < 0.5 ? -1 : 1, f = sorte() < 0.5 ? -1 : 1, e = 0.36 + sorte() * 0.2; rocha(...em(l * rx * 0.72, f * rz * 0.6), e * 1.25, e, h * (0.32 + sorte() * 0.26), sorte() * 3, 0, 7, 0.75); } }   // uma menor encostada
    const a = Math.max(0, rx - 0.34), b = Math.max(0, rz - 0.34); for (const [x, z] of [[0, 0], [a, 0], [-a, 0], [a * 0.5, b], [-a * 0.5, b], [a * 0.5, -b], [-a * 0.5, -b]]) firme(...em(x, z), h * (x || z ? 0.9 : 0.98));
    chao.contato(PX + u, PZ + v, Math.min(rx, rz) * 1.05, 0.45);
  }
  /** portal: duas pedras altas e uma laje deitada em cima */
  function portal(u, v, ry) {
    const c = Math.cos(ry), s = Math.sin(ry), em = (x, z) => [u + x * c + z * s, v - x * s + z * c];
    for (const l of [-1, 1]) { const [a, b] = em(l * 1.8, 0); rocha(a, b, 0.8, 0.72, 1.5, ry + l, 0, 8, 0.2, LAJE); rocha(a, b, 0.66, 0.62, 1.15, ry - l, 1.38, 8, 0.2, LAJE); firme(a, b, 2.5); for (const [x, z] of [[0.36, 0], [-0.36, 0], [0, 0.3], [0, -0.3]]) firme(...em(l * 1.8 + x, z), 2.5); }
    const [a, b] = em(-0.25, 0); rocha(a, b, 2.4, 0.66, 0.66, ry, 2.42, 10, 0.95, LAJE); for (let k = -5; k <= 5; k++) { const p = em(k * 0.42 - 0.1, 0); firme(...p, 3.0, 2.45); }
    const q = lugar(u, v, ry), L = []; for (let k = 0; k < 12; k++) L.push([(k - 5.5) * 0.3, 2.62, 0.5 - (k % 2) * 0.95, k, -0.3 - sorte() * 0.5, 0.05, 0.05]); laminas(q, L, [R.musgo, R.copaViva, R.capimPe], 0.6);
  }
  function pedregal(muros, sala, cabe) {
    const nos = new Map(), livrePortal = (u, v) => ![[0, -14], [3.5, -14], [10.5, -17.5], [10.5, -21]].some(([p, q]) => Math.hypot(p - u, q - v) < 0.1);
    for (const [ua, va, ub, vb] of muros) {
      for (const [u, v] of [[ua, va], [ub, vb]]) nos.set(`${u},${v}`, [u, v]);
      const ry = Math.atan2(-(vb - va), ub - ua), nx = -(vb - va) / 3.5, nz = (ub - ua) / 3.5;
{ const d = (sorte() - 0.5) * 0.45, u = ua + (ub - ua) * 0.5 + nx * d, v = va + (vb - va) * 0.5 + nz * d; if (cabe(u, v)) bloco(u, v, 1.12 + sorte() * 0.2, 0.68 + sorte() * 0.16, 1.8 + onda(u, v) * 0.5 + sorte() * 0.25, ry + (sorte() - 0.5) * 0.45); }
      for (let k = 0; k <= 7; k++) { const u = ua + (ub - ua) * k / 7, v = va + (vb - va) * k / 7; if (cabe(u, v)) firme(u, v, 1.65); }   // nenhuma fresta entre as rochas
      for (let k = 0; k < 6; k++) { const l = sorte() < 0.5 ? -1 : 1, t = 0.08 + sorte() * 0.84, d = l * (0.74 + sorte() * 0.3), u = ua + (ub - ua) * t + nx * d, v = va + (vb - va) * t + nz * d; if (!cabe(u, v)) continue; if (k < 3) { const e = 0.14 + sorte() * 0.16; rocha(u, v, e * 1.3, e, e * 0.8, sorte() * 3, 0, 5, 0.3); } else if (k < 5) samambaia(u, v, 0.8 + sorte() * 0.5); else if (sorte() < 0.45) cog(u, v, 0.26 + sorte() * 0.16, sorte() < 0.6 ? 0 : 1, (sorte() * 3) | 0); }
    }
    for (const [u0, v0] of nos.values()) { const u = u0 + (sorte() - 0.5) * 0.3, v = v0 + (sorte() - 0.5) * 0.3; if (livrePortal(u0, v0) && cabe(u, v)) bloco(u, v, 0.95 + sorte() * 0.15, 0.8 + sorte() * 0.12, 1.85 + onda(u, v) * 0.75 + sorte() * 0.3, sorte() * 3); }
    // pedras soltas em volta: o campo não acaba numa linha
    for (const [u, v, e] of [[-2.6, -12.9, 0.4], [5.0, -12.9, 0.5], [6.6, -12.6, 0.36], [8.4, -12.3, 0.55], [-5.6, -12.7, 0.5], [-7.6, -12.4, 0.6], [12.3, -15.6, 0.6], [12.0, -22.2, 0.7], [12.4, -24.2, 0.5], [13.6, -22.9, 0.4], [-9.3, -12.6, 0.4]]) if (cabe(u, v)) { rocha(u, v, e * 1.2, e, e * 1.1, sorte() * 3); const p = lugar(u, v); solido(p, 0, 0, e * 0.95, e * 1.05, 'pedra'); chao.contato(PX + u, PZ + v, e, 0.3); }
    placa(-1.35, -12.85, 0.15, ['PEDREGAL'], 0.05, 0.75); portal(1.75, -14, 0); portal(10.5, -19.25, PI / 2);
    // fitas de papel com notas: marcam o caminho até o fundo
    for (const [u, v] of [[-2.6, -16.5], [-6.0, -18.5], [-4.4, -20.0], [4.5, -22.0], [7.9, -25.5], [3.4, -26.9]]) { const q = lugar(u, v, sorte() * 6); viga(q, [0, 0, 0], [0.05, 1.75, 0], 0.03, R.junco, 4, 0.02, 0); q(B(0.24, 0.34, 0.02), mat4(0.14, 1.45, 0), R.nuvemViva, 0.25); q(B(0.03, 0.2, 0.03), mat4(0.17, 1.47, 0), R.escuro, 0.25); q(B(0.09, 0.07, 0.03), mat4(0.14, 1.37, 0), R.escuro, 0.25); laminas(q, [[0.04, 1.62, 0, 0.5, -0.5, 0.04, 0.3], [0.04, 1.62, 0, 2.5, -0.4, 0.04, 0.3]], [R.flRosa, R.flRosa, R.caixa], 0.9); }
    { const [u, v] = sala(2, 3), q = lugar(u - 0.65, v - 0.65, 0.75);   // cantinho no fundo: mesa de toco, caderno aberto, vela e manta de folha
      q(new THREE.CylinderGeometry(0.34, 0.4, 0.36, 8, 1, true), mat4(0, 0.18, 0), R.tronco); cortado(q, 0.34, 0.36, 8, 3); for (const s of [-1, 1]) { q(B(0.19, 0.025, 0.24), mat4(s * 0.095 - 0.06, 0.4, 0.04, 0, 1, 1, 1, 0, s * 0.14), R.nuvemViva); for (let k = 0; k < 3; k++) q(B(0.12, 0.01, 0.018), mat4(s * 0.095 - 0.06, 0.42, -0.02 + k * 0.06, 0, 1, 1, 1, 0, s * 0.14), R.lilas); } vela(q, 0.22, 0.37, -0.12, 0.14); solido(q, 0, 0, 0.38, 0.4, 'toco');
      cog(u - 0.95, v + 0.6, 0.5, 0, 0); cog(u - 0.6, v + 0.85, 0.32, 0, 2); }
    { const [u, v] = sala(0, 0), q = lugar(u, v, 0.8), p = R.rochedo, c = R.matacaoLuz;   // estátua de um sapo cantor, coberta de musgo
      q(C(0.62, 0.72, 0.4, 7), mat4(0, 0.15, 0), R.rochedoSombra); q(D(0.46), mat4(0, 0.75, -0.05, 0.3, 1, 0.95, 1), p); q(D(0.38), mat4(0, 1.18, 0.12, 0.6, 1.15, 0.7, 1), c); for (const s of [-1, 1]) { q(D(0.13), mat4(s * 0.24, 1.42, 0.12), c); q(D(0.26), mat4(s * 0.42, 0.52, 0.1, s, 1, 0.8, 1.2), p); viga(q, [s * 0.28, 0.8, 0.25], [s * 0.3, 0.36, 0.46], 0.09, c, 5); } q(B(0.44, 0.06, 0.1), mat4(0, 1.12, 0.46), R.escuro); q(D(0.3), mat4(-0.12, 1.36, -0.05, 1, 1.2, 0.35, 1), R.musgoPedra); solido(q, 0, 0, 0.68, 1.4, 'estatua'); }
    { const [u, v] = sala(4, 0), q = lugar(u + 0.5, v - 0.5, -0.7);   // gramofone esquecido
      q(B(0.6, 0.34, 0.6), mat4(0, 0.17, 0), R.tabua); q(B(0.66, 0.05, 0.66), mat4(0, 0.35, 0), R.palha); q(C(0.24, 0.24, 0.03, 9), mat4(0, 0.39, 0), R.escuro); viga(q, [0, 0.4, -0.24], [0, 0.95, -0.28], 0.035, R.bandeira, 5); viga(q, [0, 0.93, -0.28], [0, 1.1, 0.0], 0.05, R.bandeira, 7, 0.12); viga(q, [0, 1.1, 0], [0, 1.3, 0.38], 0.12, R.bandeira, 8, 0.44); laminas(q, [[0.1, 1.2, 0.4, 1, -0.4, 0.05, 0.1], [-0.15, 1.1, 0.4, 2, -0.5, 0.05, 0.1]], [R.musgo, R.musgo, R.copaViva], 0.4); solido(q, 0, 0, 0.4, 0.5, 'gramofone'); }
    { const [u, v] = sala(0, 2); for (let k = 0; k < 6; k++) { const a = k * 1.05; cog(u + Math.cos(a) * 0.9, v + Math.sin(a) * 0.9, 0.34 + (k % 3) * 0.08, 1, k % 3); } }   // roda de cogumelos
  }

  // ── 5. Concha do Coral ──
  function coral(u, v, e, cor, ry = 0) { const q = lugar(u, v, ry); q(D(0.3 * e), mat4(0, 0.02, 0, 0, 1.2, 0.5, 1.1), R.rochedo); const ramo = (p, a, inc, L, r, n) => { const f = [p[0] + Math.cos(a) * Math.sin(inc) * L, p[1] + Math.cos(inc) * L, p[2] + Math.sin(a) * Math.sin(inc) * L]; viga(q, p, f, r, cor, 5, r * 0.75); if (n) for (let k = 0; k < (n > 1 ? 3 : 2); k++) ramo(f, a + (k - 1) * 1.9 + 0.4, 0.42 + 0.15 * k, L * 0.72, r * 0.72, n - 1); else q(O(r * 1.25), mat4(...f), R.pinta); }; ramo([0, -0.1, 0], 0.5, 0.12, 0.75 * e, 0.13 * e, 2); solido(q, 0, 0, 0.32 * e, 1.6 * e, 'coral'); }
  function concha({ LEQUE, FUNDO_V }) {
    // vieira: gomos arredondados que nascem na dobradiça, beira ondulada e anéis de crescimento
    const NG = 11, SUB = 4, NA = NG * SUB, NR = 7, frente = [], tons = [], borda = [], P = (i, k) => { const g = i / SUB, a = (i / NA - 0.5) * 2.75, t = k / NR, lomba = Math.abs(Math.sin(PI * g)), raio = LEQUE * t * (1 + (0.1 * lomba - 0.05) * t * t) * (1 - 0.12 * Math.abs(i / NA - 0.5)); return [Math.sin(a) * raio * 0.92, 0.3 + Math.cos(a) * raio + 1.1 * (1 - Math.cos(a)), FUNDO_V + (1 - lomba) * 0.42 * t + 2.3 * t * t - 0.25 * Math.sin(PI * t)]; };
    const FAIXA = [R.conchaPele, R.conchaPele, R.lilas, R.conchaPele, R.lilas, R.conchaPele, R.conchaCreme];
    for (let i = 0; i < NA; i++) for (let k = 0; k < NR; k++) { const a = P(i, k), b = P(i + 1, k), c = P(i + 1, k + 1), d = P(i, k + 1), cor = FAIXA[k]; if (k) { frente.push(...a, ...b, ...c); tons.push(cor); } frente.push(...a, ...c, ...d); tons.push(cor); }
    for (let i = 0; i < NA; i++) { const a = P(i, NR), b = P(i + 1, NR), r = (p) => [p[0] * 1.02, p[1] + 0.1, p[2] - 0.32]; borda.push(...a, ...b, ...r(b), ...a, ...r(b), ...r(a)); }   // lábio grosso
    const q = lugar(0, 0, 0, 0), L = []; const g = geo(frente); g.applyMatrix4(q.M); L.push(pintar(g, (t) => [tons[t], tons[t]], () => REG)); const gb = geo(borda); gb.applyMatrix4(q.M); L.push(pintar(gb, () => [R.flRosa, R.flRosa], () => REG));
    const orelha = []; for (const s of [-1, 1]) { const z = FUNDO_V + 1.0, a = [s * 0.1, 0.6, z], b = [s * 2.1, 0.6, z + 0.25], c = [s * 1.75, 1.3, z + 0.15], d = [s * 0.1, 1.45, z]; orelha.push(...a, ...b, ...c, ...a, ...c, ...d); solido(q, s * 0.6, z - 0.2, 0.4, 1.4, 'concha'); solido(q, s * 1.4, z - 0.1, 0.4, 1.4, 'concha'); } const go = geo(orelha); go.applyMatrix4(q.M); L.push(pintar(go, () => [R.lilas, R.lilas], () => REG));
    for (let i = 1; i < NG; i++) { const p = P(i * SUB, NR); q(O(0.13), mat4(p[0], p[1] + 0.05, p[2] + 0.08), R.lanterna); if (i % 2 === 0) luz(q, p[0], p[1] + 0.05, p[2] + 0.1, 0.1); }   // pérolas acesas na beira
    // palco: tablado, saia de conchinhas, ribalta e degraus
    const y = 0.67, zc = 0.6, rp = 3.4; q(C(rp, rp, 0.1, 18), mat4(0, y - 0.05, zc), R.madeira); q(T(rp + 0.06, rp + 0.06, 0.09, 18), mat4(0, y - 0.06, zc), R.lanterna); q(T(rp - 0.08, rp + 0.12, 0.6, 18), mat4(0, y - 0.38, zc), R.tabua);
    for (let k = 0; k < 15; k++) { const a = -1.75 + k * 0.25; if (Math.abs(a) < 0.2) continue; const x = Math.sin(a) * (rp + 0.1), z = zc + Math.cos(a) * (rp + 0.1); q(new THREE.CircleGeometry(0.3, 6, PI, PI), mat4(x, y - 0.08, z, a), k % 2 ? R.caixa : R.lanterna); }
    for (let k = 0; k < 8; k++) { const a = (k - 3.5) * 0.36; const x = Math.sin(a) * (rp - 0.18), z = zc + Math.cos(a) * (rp - 0.18); q(new THREE.SphereGeometry(0.15, 6, 3, 0, PI * 2, 0, PI / 2), mat4(x, y, z, a), R.flRosa); q(O(0.07), mat4(x - Math.sin(a) * 0.16, y + 0.07, z - Math.cos(a) * 0.16), R.lanterna); luz(q, x - Math.sin(a) * 0.12, y + 0.1, z - Math.cos(a) * 0.12, 0.07); }
    q(B(1.5, 0.14, 0.4), mat4(0, 0.5, zc + rp + 0.16), R.tabua);
    // coro: três degraus em meia-lua, estantes de partitura e o estrado do maestro
    for (const [r, h] of [[2.3, 0.18], [2.75, 0.36]]) for (let k = -2; k <= 2; k++) { const a = PI + k * 0.34; q(B(r * 0.35, h, 0.42), mat4(Math.sin(a) * r, y + h / 2, zc + Math.cos(a) * r, a), k % 2 ? R.tabua : R.madeira); }
    for (const [x, z, a] of [[-1.7, -0.35, 0.6], [-0.6, -0.95, 0.2], [0.6, -0.95, -0.2], [1.7, -0.35, -0.6]]) { const m = mat4(x, y, zc + z, a), e = (g, n, c) => q(g, m.clone().multiply(n), c); e(T(0.025, 0.03, 0.42, 4), mat4(0, 0.21, 0), R.escuro); e(C(0.02, 0.16, 0.06, 5), mat4(0, 0.03, 0), R.escuro); e(B(0.44, 0.3, 0.03), mat4(0, 0.5, 0, 0, 1, 1, 1, -0.6), R.tronco); e(B(0.36, 0.24, 0.01), mat4(0, 0.513, 0.018, 0, 1, 1, 1, -0.6), R.nuvemViva); solido(q, x, zc + z, 0.14, y + 0.65, 'estante', 0); }
    q(C(0.98, 1.05, 0.12, 12), mat4(0, y + 0.06, zc + 1.9), R.caixa); q(T(1.0, 1.0, 0.04, 12), mat4(0, y + 0.1, zc + 1.9), R.bandeira); { const p = q.em(0, 0, zc + 1.9); col.adicionar({ x: p.x, z: p.z, r: 0.96, base: 0, topo: y + 0.12, tipo: 'estrado' }); }
    coral(-4.35, -0.6, 1.35, R.caixa, 0.4); coral(4.35, -0.6, 1.25, R.flRosa, 1.9); coral(-4.7, 1.3, 0.8, R.flRosa, 2.2); coral(4.75, 1.2, 0.85, R.caixa, 0.2); coral(-3.2, -4.6, 1.1, R.flRosa, 1); coral(3.3, -4.5, 1.15, R.caixa, 3);
    for (const [u, v, e] of [[-2.3, 5.2, 0.8], [2.4, 5.2, 0.85], [-3.7, 4.2, 0.7], [3.7, 4.1, 0.75]]) { cog(u, v, e, 1, 2); const p = lugar(u, v); solido(p, 0, 0, 0.3 * e, 0.66 * e, 'cogumelo'); }   // bancos da plateia
    placa(1.95, 11.05, 0.1, ['CONCHA DO', 'CORAL'], 0.045, 0.6);
    return L;
  }

  // ── caminhos e miudezas ──
  function cruzamento() { setas(-1.75, 12.75, 0.12, [['PEDREGAL', 1, R.musgo], ['SPA', 1, R.botao], ['CANAL', -1, R.brilho]]); }
  function samambaia(u, v, e) { const q = lugar(u, v, sorte() * 6); laminas(q, Array.from({ length: 7 }, (_, k) => [0, 0, 0, k * 0.9, (0.38 + sorte() * 0.16) * e, 0.075 * e, 1.15]), [R.capimPe, R.capimMeio, R.junco], 0.5); }
  function toco(u, v, e) { const q = lugar(u, v, sorte() * 6); q(new THREE.CylinderGeometry(0.3 * e, 0.4 * e, 0.5 * e, 7, 1, true), mat4(0, 0.2 * e, 0), R.tronco); cortado(q, 0.3 * e, 0.45 * e, 7, u); q(D(0.2 * e), mat4(0.3 * e, 0.15 * e, 0.1, 0, 1, 0.6, 1), R.musgoPedra); for (let k = 0; k < 3; k++) viga(q, [0, 0.2 * e, 0], [Math.cos(k * 2.1) * 0.62 * e, -0.08, Math.sin(k * 2.1) * 0.62 * e], 0.12 * e, R.tronco, 4, 0.04 * e); solido(q, 0, 0, 0.36 * e, 0.45 * e, 'toco'); }
  // ── extras (cap3-extras.js) ── vêm por último: não mexem no sorteio do resto do cenário
  /** galho seco ou moita de taboas onde um retalho ficou preso. Devolve onde o pano pende */
  function preso(u, v, ry, tipo) {
    const q = lugar(u, v, ry), y0 = Math.max(Y(u, v), -0.05);
    if (tipo === 'junco') {
      for (const [x, z, h, i] of [[-0.22, -0.06, 1.25, 0.06], [0.22, -0.05, 1.15, -0.05], [0.02, -0.16, 1.5, 0.02], [-0.36, -0.2, 0.95, 0.12], [0.36, -0.22, 1.0, -0.12]]) taboa(q, x, z, h, i);
      viga(q, [-0.24, 1.06, -0.05], [0.24, 1.04, -0.05], 0.014, R.palha, 3); laminas(q, Array.from({ length: 7 }, (_, k) => [(k - 3) * 0.12, 0, -0.15 + (k % 2) * 0.1, k * 0.9, 0.5 + (k % 3) * 0.16, 0.03, 0.25]), [R.capimPe, R.junco, R.capimPonta]);
      const p = q.em(0, 0.82, 0.0); return { x: p.x, y: p.y, z: p.z, ry, tipo };
    }
    viga(q, [0.62, -0.2, -0.1], [0.52, 1.1, -0.06], 0.09, R.tronco, 5, 0.07); viga(q, [0.52, 1.1, -0.06], [0.1, 2.02, -0.02], 0.07, R.tronco, 5, 0.045); viga(q, [0.1, 2.02, -0.02], [-0.62, 2.16, 0], 0.045, R.tronco, 4, 0.02); viga(q, [0.52, 1.1, -0.06], [1.0, 1.75, 0.1], 0.05, R.tronco, 4, 0.02); viga(q, [-0.2, 2.08, 0], [-0.42, 2.46, -0.12], 0.025, R.tronco, 3, 0.012);
    q(D(0.2), mat4(1.02, 1.84, 0.1, 0, 1, 0.7, 1), R.copaViva, 0.2); q(D(0.13), mat4(-0.44, 2.5, -0.12, 1, 1, 0.7, 1), R.musgoPedra, 0.2); q(D(0.16), mat4(0.6, 0.02, -0.08, 0, 1.4, 0.6, 1.2), R.musgoPedra);
    const p = q.em(-0.18, 1.82, 0); return { x: p.x, y: p.y, z: p.z, ry, tipo };
  }
  /** bacia rasa de lavar os pés: entra-se nela andando */
  function bacia(u, v) {
    const q = lugar(u, v, 0), r = 0.62; q(T(r, r * 0.92, 0.17, 12), mat4(0, 0.06, 0), R.madeira); q(T(r * 1.02, r * 1.02, 0.045, 12), mat4(0, 0.1, 0), R.escuro); q(new THREE.RingGeometry(r * 0.84, r, 12), mat4(0, 0.147, 0, 0, 1, 1, 1, -PI / 2), R.palha); q(new THREE.CircleGeometry(r * 0.86, 12), mat4(0, 0.149, 0, 0.3, 1, 1, 1, -PI / 2), R.gota);
    for (const [x, z, e] of [[0.28, 0.2, 0.09], [0.4, 0.05, 0.07], [0.22, 0.36, 0.06], [-0.36, -0.18, 0.07]]) q(D(e), mat4(x, 0.16, z, x * 9, 1, 0.7, 1), R.pinta);   // espuma
    for (const [x, z, a] of [[-0.85, 0.24, 1.3], [-1.05, -0.12, 1.7]]) { const m = mat4(x, 0.012, z, a); q(C(0.07, 0.07, 0.012, 6), m, R.gota); for (const s of [-1, 0, 1]) q(C(0.026, 0.026, 0.012, 5), m.clone().multiply(mat4(s * 0.07, 0, 0.11 - Math.abs(s) * 0.02)), R.gota); }   // pegadas molhadas que chegam até a borda e param
    const t = lugar(u + 0.86, v - 0.12, -PI / 2 + 0.12); viga(t, [0, -0.1, 0], [0, 0.72, 0], 0.035, R.tronco, 4); t(B(0.56, 0.36, 0.05), mat4(0, 0.78, 0.02, 0, 1, 1, 1, 0, 0.04), R.palha); t(C(0.075, 0.075, 0.03, 8), mat4(0, 0.72, 0.05, 0, 1, 1.0, 1, PI / 2), R.junco); for (const s of [-1, 0, 1]) t(C(0.034, 0.034, 0.03, 6), mat4(s * 0.085, 0.86 - Math.abs(s) * 0.03, 0.05, 0, 1, 1, 1, PI / 2), R.junco);   // plaquinha com um pé pintado
    const p = q.em(0, 0, 0); return { x: p.x, y: p.y, z: p.z, r };
  }
  /** pista do Rali: placa na margem, bandeira da volta e portal de chegada com bandeirinhas */
  function pista({ u0, u1, vBandeira, chegada, vA, vB }, nivel) {
    placa(u0 + 2.2, 22.95, 0.06, ['RALI DO', 'LADISLAU'], 0.05, 0.62);
    const b = lugar(u1 + 1.5, vBandeira, 0, nivel); viga(b, [0, -0.6, 0], [0.04, 2.5, 0], 0.06, R.palha, 5, 0.045); q8(b, 0.05, 1.75); b(D(0.09), mat4(0.04, 2.55, 0), R.lanterna); for (let k = 0; k < 4; k++) b(D(0.24 - k * 0.03), mat4(Math.cos(k * 1.7) * 0.24, 0, Math.sin(k * 1.7) * 0.24, k, 1, 0.55, 1), R.rochedo);
    const c = lugar(chegada, (vA + vB) / 2, 0, nivel), m = Math.abs(vB - vA) / 2; for (const s of [-1, 1]) { viga(c, [0, -0.6, s * m], [0.03, 2.55, s * m], 0.065, s > 0 ? R.palha : R.madeira, 5, 0.05); c(D(0.1), mat4(0.03, 2.6, s * m), R.caixa); for (let k = 0; k < 3; k++) c(D(0.2 - k * 0.03), mat4(Math.cos(k * 2.1) * 0.2, 0, s * m + Math.sin(k * 2.1) * 0.2, k, 1, 0.55, 1), R.rochedo); }
    for (let i = 0; i < 9; i++) for (let l = 0; l < 2; l++) c(B(0.03, 0.17, (2 * m) / 9), mat4(0, 2.42 - l * 0.17, -m + (i + 0.5) * (2 * m) / 9), (i + l) % 2 ? R.escuro : R.pinta, 0.1);   // faixa quadriculada
  }
  const q8 = (b, x, y) => { for (let i = 0; i < 5; i++) for (let l = 0; l < 3; l++) b(B(0.17, 0.2, 0.025), mat4(x + 0.09 + i * 0.17, y + 0.12 + l * 0.2 - i * 0.018, 0.03 * Math.sin(i * 1.5)), (i + l) % 2 ? R.caixa : R.pinta, Math.min(0.9, i * 0.2)); };
  return { preso, bacia, pista, placa, lampiao, corda, lugar, laminas, taboa, mangue, cog, caisDaNeblina, casaCururu, canal, spa, pedregal, concha, cruzamento, coral, canoa, samambaia, toco, vapor, tinas, vitorias, arcos };
}
