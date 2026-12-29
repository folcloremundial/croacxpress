// Formas naturais do vale e do bosque: pedras facetadas com musgo no topo, cogumelos de chapéu trabalhado e lâminas de
// capim. Tudo em triângulos soltos pintados por face (sem textura), pensado para entrar nas malhas juntas dos blocos.
import * as THREE from 'three';
import { pintar } from './material.js';
import { peca, mat4, rng } from './geo.js';

const geo = (pos) => new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
const PEDRA = { barriga: 0.98, ombro: 0.8, topo: 0.54, yBarriga: 0.32, yOmbro: 0.76 };
/** pedra de raio e e altura h acima do chão, topo chato. Em userData.faces vão os triângulos de cima (as patas pisam neles). cores: [corpo, clara, sombra, musgo] em pares [seca, viva] */
export function pedraFacetada(e, h, semente, cores, M, regiaoFn) {
  const s = rng(semente), n = e > 0.6 ? 7 : 6, an = [], pos = [], tipo = [], giro = s() * 6.28;
  const P = PEDRA, aneis = [[0.84, -0.3 * h, 0, 0], [P.barriga, P.yBarriga * h, 0.1, 0.1], [P.ombro, P.yOmbro * h, 0.09, 0.07], [P.topo, h, 0.1, 0]];
  aneis.forEach(([r, y, jr, jy], k) => an.push(Array.from({ length: n }, (_, i) => { const a = giro + (i + (k % 2) * 0.5 + (s() - 0.5) * 0.3) / n * 6.283, q = e * (r + (s() - 0.5) * 2 * jr); return [Math.cos(a) * q, y + (s() - 0.5) * 2 * jy * h, Math.sin(a) * q]; })));
  const lado = s() * 6.28, tri = (a, b, c, t) => { pos.push(...a, ...b, ...c); tipo.push(t); };
  const faixa = (k, i) => { const a = giro + i / n * 6.283, m = Math.cos(a - lado) > (k === 2 ? -0.1 : 0.55); return k === 0 ? 2 : m ? 3 : s() < 0.35 ? 1 : 0; };
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) {
    const i1 = (i + 1) % n, A = an[k], B = an[k + 1], par = k % 2 === 0;
    if (par) { tri(A[i], B[i], A[i1], faixa(k, i)); tri(A[i1], B[i], B[i1], faixa(k, i + 0.5)); } else { tri(A[i], B[i1], A[i1], faixa(k, i)); tri(A[i], B[i], B[i1], faixa(k, i)); }
  }
  const T = an[3]; for (let i = 1; i < n - 1; i++) { const a = giro + (i + 0.5) / n * 6.283; tri(T[0], T[i], T[i + 1], Math.cos(a - lado) > -0.15 ? 3 : 1); }
  const g = geo(pos); if (M) g.applyMatrix4(M); g.userData.faces = g.attributes.position.array.slice(n * 2 * 9);
  return pintar(g, (t) => cores[tipo[t]], regiaoFn);
}
/** cogumelo: cabo com pé gordo e saia, chapéu em dois anéis com aba virada, lamelas claras e pintas. forma: 0 redondo, 1 sino, 2 chato */
export function cogumelo(e, semente, cores, M = null, regiaoFn = null, { lados = 7, pintas = 4, forma = 0, perfil = null, cabo: C = [0.1, 0.062], tamPinta = 1 } = {}) {
  const s = rng(semente), [cabo, chapeu, lamela, pinta] = cores, pos = [], tipo = [], tomba = (s() - 0.5) * 0.14, gy = s() * 6.28;
  const F = perfil ?? [[[0.34, 0.4], [0.26, 0.66], [0, 0.86]], [[0.27, 0.36], [0.2, 0.72], [0, 1.02]], [[0.42, 0.46], [0.27, 0.62], [0, 0.68]]][forma], hc = F[0][1];
  const anel = (r, y, n = lados, g = gy) => Array.from({ length: n }, (_, i) => { const a = g + i / n * 6.283; return [(Math.cos(a) * r + tomba * y) * e, y * e, Math.sin(a) * r * e]; });
  const tri = (a, b, c, t) => { pos.push(...a, ...b, ...c); tipo.push(t); };
  const cinta = (A, B, t) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; tri(A[i], B[i], A[j], t); tri(A[j], B[i], B[j], t); } };
  cinta(anel(C[0], -0.05, C[0] > 0.2 ? 7 : 4), anel(C[1], hc + 0.05, C[0] > 0.2 ? 7 : 4), 0);
  if (e > 0.5 && !perfil) { const S = anel(0.12, hc * 0.62, 5), t = [tomba * hc * 0.78 * e, hc * 0.78 * e, 0]; for (let i = 0; i < 5; i++) tri(S[i], t, S[(i + 1) % 5], 2); }   // saia
  const an = F.slice(0, -1).map(([r, y]) => anel(r, y)), aba = an[0], ombro = an.at(-1), ponta = [tomba * F.at(-1)[1] * e, F.at(-1)[1] * e, 0], meio = [tomba * hc * e, (hc + 0.05) * e, 0];
  for (let k = 0; k + 1 < an.length; k++) cinta(an[k], an[k + 1], 1); for (let i = 0; i < lados; i++) { const j = (i + 1) % lados; tri(ombro[i], ponta, ombro[j], 1); tri(aba[i], aba[j], meio, 2); }
  // pintas: losangos achatados, encostados no chapéu e virados para fora
  for (let k = 0; k < pintas; k++) {
    const a = gy + (k + 0.5 + (s() - 0.5) * 0.4) / Math.max(1, pintas) * 6.283, alto = k % (F.length - 1), u = 0.5, A = F[alto], B = F[alto + 1], r = (A[0] + (B[0] - A[0]) * u) * 0.97, y = A[1] + (B[1] - A[1]) * u, q = (0.05 + s() * 0.035) * tamPinta;
    const dr = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dr, dy), c = Math.cos(a), z = Math.sin(a), nr = dy / L * 0.022, ny = -dr / L * 0.022;
    const p = (l, v) => { const R = r + dr / L * v + nr, Y = y + dy / L * v + ny; return [(c * R - z * l + tomba * Y) * e, Y * e, (z * R + c * l) * e]; };
    const [p0, p1, p2, p3] = [p(-q, 0), p(0, q * 0.9), p(q, 0), p(0, -q * 0.9)]; tri(p0, p1, p2, 3); tri(p0, p2, p3, 3);
  }
  const g = geo(pos); if (M) g.applyMatrix4(M); return pintar(g, (t) => [cabo, chapeu, lamela, pinta][tipo[t]], regiaoFn);
}
/** sorteia as lâminas de um tufo: n folhas em leque, de h0 a h1 de altura, as de fora mais baixas e tombadas */
export function tufo(semente, n, h0, h1, larg, tomba = 1) {
  const s = rng(semente), l = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, a = i * 2.4 + s() * 0.7; l.push([a, 0.02 + u * 0.13, h1 + (h0 - h1) * u + (s() - 0.5) * 0.15 * h1, larg * (0.8 + s() * 0.5), (0.16 + u * 0.55 + s() * 0.12) * tomba, i % 3 === 1]); } return l;
}
/** a mesma touceira para longe: cada folha é uma lâmina reta de 1 ou 2 triângulos, na mesma altura e com o mesmo tombo */
export function touceiraLonge(laminas, pe, ponta, escura = ponta) {
  const pos = [], tipo = [];
  for (const [a, r, h, l, t, esc] of laminas) {
    const c = Math.cos(a), s = Math.sin(a), P = (lado, u) => { const f = r + t * h * u * u; return [c * f - s * lado, h * (u - t * 0.3 * u * u), s * f + c * lado]; }, A = P(-l * 1.1, 0), B = P(l * 1.1, 0), E = P(0, 1.05), m = esc ? 2 : 1;
    if (h < 0.52) { pos.push(...A, ...B, ...E); tipo.push(m); } else { const D = P(l * 1.15, 0.5); pos.push(...A, ...B, ...D, ...A, ...D, ...E); tipo.push(0, m); }
  }
  const g = pintar(geo(pos), (k) => [pe, ponta, escura][tipo[k]]); g.deleteAttribute('aRegiao'); return g;
}
/** touceira: cada lâmina é uma folha fina em arco (pé escuro, meio, ponta clara). laminas: [ângulo, afastamento, altura, largura, tombo, escura?] */
export function touceira(laminas, pe, ponta, escura = ponta) {
  const pos = [], tipo = [];
  for (const [a, r, h, l, t, esc] of laminas) {
    const c = Math.cos(a), s = Math.sin(a), P = (lado, fora, y) => [c * (r + fora) - s * lado, y, s * (r + fora) + c * lado], X = (u) => t * h * u * u, Y = (u) => h * (u - t * 0.3 * u * u);
    const A = P(-l * 0.8, 0, 0), B = P(l * 0.8, 0, 0), C = P(-l, X(0.4), Y(0.4)), D = P(l, X(0.4), Y(0.4)), G = P(-l * 0.62, X(0.75), Y(0.75)), H = P(l * 0.62, X(0.75), Y(0.75)), E = P(0, X(1.05), Y(1.05));
    if (h < 0.52) { pos.push(...A, ...B, ...D, ...A, ...D, ...C, ...C, ...D, ...E); tipo.push(0, 0, esc ? 2 : 1); continue; }   // baixinha: 3 triângulos bastam
    pos.push(...A, ...B, ...D, ...A, ...D, ...C, ...C, ...D, ...H, ...C, ...H, ...G, ...G, ...H, ...E); const m = esc ? 2 : 1; tipo.push(0, 0, h > 0.6 ? 0 : m, m, m);
  }
  const g = pintar(geo(pos), (t) => [pe, ponta, escura][tipo[t]]); g.deleteAttribute('aRegiao'); return g;
}
/** raiz que sai do tronco e entra na terra: cunha de 4 lados que acompanha o relevo. Devolve a peça; pontos = [x, y, raio] do lombo */
export function raiz(x, z, ang, r0, comp, alto, altura, cor, regiaoFn, curva = 0) {
  const N = 3, sec = [], pontos = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, a = ang + curva * u, d = r0 + comp * u, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, w = alto * (0.62 - 0.45 * u), h = alto * Math.pow(1 - u, 1.5) - (k === N ? 0.1 : 0), y = altura(px, pz);
    sec.push([[px + Math.sin(a) * w, y - 0.12, pz - Math.cos(a) * w], [px, y + h, pz], [px - Math.sin(a) * w, y - 0.12, pz + Math.cos(a) * w]]); pontos.push({ x: px, z: pz, y: y + h, w });
  }
  const pos = []; for (let k = 0; k < N; k++) for (const [i, j] of [[0, 1], [1, 2]]) { const A = sec[k], B = sec[k + 1]; pos.push(...A[i], ...B[i], ...A[j], ...A[j], ...B[i], ...B[j]); }
  return { g: pintar(geo(pos), () => cor, regiaoFn), pontos };
}
export { peca, mat4 };
