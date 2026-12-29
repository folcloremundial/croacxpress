// O anel do Pântano: o cenário das cinco regiões novas (Rio Comprido, Mangue das Raízes, Vila Palafita, Ruínas do Coral e Lago das Lanternas), a mata que as
// separa e o que se mexe nelas (sacos de cartas, lanternas da água, boias da corrida, corais que acendem). Medidas em anel-lugares.js; a história em cap3-anel.js.
// Cada peça grande tem quatro versões: inteira, duas mais simples e, muito longe, uma placa plana com a mesma silhueta (`placa`).
import * as THREE from 'three';
import { R } from './material.js';
import { juntar, mat4, peca, rng } from './geo.js';
import { comLonge } from './juntos.js';
import { relevoDe } from './colisao.js';
import { taboaParada } from './taboas.js';
import { pedraFacetada, touceira } from './natureza.js';
import { geoSaco } from './saco.js';
import { REGIOES, RIOS, LAGOS, ILHOTA, PINGUELA, BORDA_ANEL, aguaAnel, daTrilhaAnel, noFechado, noRio, compRio } from './anel-lugares.js';

const PI = Math.PI, sen = Math.sin, cosn = Math.cos, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), T = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n, 1, true), K = (r, h, n = 6) => new THREE.ConeGeometry(r, h, n), I = (r) => new THREE.IcosahedronGeometry(r, 0), D = (r) => new THREE.DodecahedronGeometry(r, 0), F = (w, h) => new THREE.PlaneGeometry(w, h);
const DECK = 0.42;   // altura das passarelas, a mesma dos cais antigos
export const BOIAS = 12, N_SACOS_ANEL = 6;

export function criarAnel({ cena, cen, col, chao, mat, alt, PX, PZ, por, porV, REG, daBeira }) {
  const sorte = rng(9107), Y = (u, v) => alt(PX + u, PZ + v), A = { lugar: {} }, W = (u, v, y = Y(u, v)) => ({ x: PX + u, y, z: PZ + v }), ocupado = [];
  const reserva = (u, v, r) => ocupado.push([u, v, r]), cabe = (u, v, f) => ocupado.every(([a, b, r]) => Math.hypot(a - u, b - v) > r + f);
  const firme = (x, z, r, base, topo, tipo) => col.adicionar({ x, z, r, base, topo, tipo });
  /** uma construção inteira numa peça só: q(geometria, matriz, cor, balanço) devolve a geometria já no lugar. placa: o desenho de muito longe */
  function monta(u, v, ry, y, faz, placa, meia = null) {
    const M = mat4(PX + u, y, PZ + v, ry), L = [], q = (g, m, c, bal = 0) => { const p = peca(g, M.clone().multiply(m), c, c, () => REG + bal); L.push(p); return p; };
    q.em = (x, yy, z) => new THREE.Vector3(x, yy, z).applyMatrix4(M); q.solido = (x, z, r, base, topo, tipo) => { const p = q.em(x, 0, z); firme(p.x, p.z, r, p.y + base, p.y + topo, tipo); };
    q.viga = (a, b, r, c, n = 4, r2 = r, bal = 0) => { const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p), l = d.length(); return q(T(r2, r, l, n), new THREE.Matrix4().compose(p.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c, bal); };
    faz(q); const inteira = juntar(L), tam = (g) => { g.computeBoundingSphere(); return g.boundingSphere.radius; }, so = (r) => { const l = L.filter((g) => tam(g) > r); return l.length ? juntar(l) : null; }, media = so(0.2), da = (f) => { const n = L.length; f(q); return juntar(L.slice(n)); }, longe = meia ? da(meia) : so(0.45);
    porV(comLonge(inteira, media, longe, placa ? da(placa) : longe), u, v); return q;
  }
  const lampiao = (u, v, alto = 1.8) => { cen.lampiao(u, v, alto); reserva(u, v, 0.6); };

  // ── a mata: mangues de raiz alta no barranco. De muito longe, duas placas cruzadas com a silhueta da árvore ──
  function arvore(u, v, e, a0 = sorte() * 6.28) {
    const s = sorte(), t = 0.2 + sorte() * 0.25, copa = [[0, 2.75, 0, 1.15], [0.95, 2.5, 0.2, 0.8], [-0.7, 2.6, 0.65, 0.78], [-0.25, 2.45, -0.9, 0.74]], c = (k) => (k === 2 ? R.musgoPedra : R.copaViva);
    monta(u, v, a0, Y(u, v), (q) => {
      for (let k = 0; k < 4; k++) { const a = k * 1.57 + s, r = 0.7 * e; q.viga([0, 0.95 * e, 0], [cosn(a) * r * 0.75, 0.6 * e, sen(a) * r * 0.75], 0.08 * e, R.tronco, 4, 0.06 * e); q.viga([cosn(a) * r * 0.75, 0.6 * e, sen(a) * r * 0.75], [cosn(a) * r, -0.5, sen(a) * r], 0.06 * e, R.tronco, 4); }
      q.viga([0, 0.7 * e, 0], [t * e, 1.6 * e, 0], 0.2 * e, R.tronco, 6, 0.16 * e); q.viga([t * e, 1.6 * e, 0], [0, 2.5 * e, 0.1 * e], 0.16 * e, R.tronco, 5, 0.1 * e); q.viga([t * e, 1.65 * e, 0], [0.85 * e, 2.3 * e, 0.2 * e], 0.09 * e, R.tronco, 4, 0.05 * e);
      copa.forEach(([x, y, z, r], k) => q(I(r * e), mat4(x * e, y * e, z * e, s + k, 1, 0.52, 1), c(k), 0.1));
      for (let k = 0; k < 7; k++) { const a = k * 0.9 + s, r = (0.7 + 0.45 * (k % 3) / 2) * e; q(F(0.13 * e, (0.7 + 0.3 * (k % 2)) * e), mat4(cosn(a) * r, 1.98 * e, sen(a) * r, a), k % 2 ? R.musgo : R.capimPe, 0.5); }
    }, (q) => { for (const g of [0, PI / 2]) { q(F(0.34 * e, 2.4 * e), mat4(0.1 * e, 1.2 * e, 0, g), R.tronco); q(new THREE.CircleGeometry(1.45 * e, 6), mat4(0, 2.6 * e, 0, g, 1, 0.45, 1), R.copaViva); } }, (q) => { q.viga([0, -0.2, 0], [0.1 * e, 2.5 * e, 0], 0.24 * e, R.tronco, 4, 0.12 * e); q(I(1.15 * e), mat4(0.35 * e, 2.7 * e, 0, s, 1, 0.5, 1), R.copaViva); q(I(0.85 * e), mat4(-0.6 * e, 2.5 * e, -0.1 * e, s, 1, 0.5, 1), R.musgoPedra); });
    firme(PX + u, PZ + v, 0.4 * e, Y(u, v) - 1, Y(u, v) + 2.2 * e, 'mangue'); chao.contato(PX + u, PZ + v, 0.6 * e, 0.5); reserva(u, v, 0.8 * e);
  }

  // ── passarela de tábuas sobre a água, em trechos de 1,5 m ──
  function passarela(P, { w = 1.6, y = DECK, corda = true } = {}) {
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i], [c, d] = P[i + 1], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / 1.5)), l = L / n, ry = Math.atan2(c - a, d - b), du = (c - a) / L, dv = (d - b) / L;
      for (let k = 0; k < n; k++) { const u = a + du * (k + 0.5) * l, v = b + dv * (k + 0.5) * l; monta(u, v, ry, y, (q) => {
        for (let j = 0; j < 3; j++) q(B(w + ((j + k) % 2) * 0.12, 0.08, l / 3 - 0.03), mat4(0, -0.04, (j - 1) * l / 3, (sorte() - 0.5) * 0.06), (j + k) % 2 ? R.tabua : R.madeira); q(B(w * 0.8, 0.1, 0.12), mat4(0, -0.13, 0), R.tronco);
        for (const s of [-1, 1]) { q(T(0.075, 0.095, 1.9, 5), mat4(s * w * 0.52, -0.55, -l / 2), R.tronco); if (corda) { q(C(0.095, 0.095, 0.06, 5), mat4(s * w * 0.52, 0.42, -l / 2), R.palha); if (k % 2 === 0) q(T(0.05, 0.075, 0.5, 5), mat4(s * w * 0.52, 0.2, -l / 2), R.tronco); } }
      }, (q) => q(F(w, l), mat4(0, 0, 0, 0, 1, 1, 1, -PI / 2), R.tabua)); }
      for (let s = w / 2; s < L - w / 2 + 0.4; s += 0.5) { const q = Math.min(s, L - w / 2); firme(PX + a + du * q, PZ + b + dv * q, w / 2, -1, y, 'tabua'); } for (const s of [0.34, L - 0.34]) for (const k of [-1, 0, 1]) firme(PX + a + du * s + dv * k * (w / 2 - 0.34), PZ + b + dv * s - du * k * (w / 2 - 0.34), 0.34, -1, y, 'tabua'); for (let s = 0; s <= L; s += 1) reserva(a + du * s, b + dv * s, w / 2 + 0.2);
    }
  }
  /** do tronco parado até a terra, para o lado pedido (1 ou -1) */
  function embarque(i, fim, lado) {
    const r = RIOS[i], [u, v, du, dv] = noRio(r, fim ? compRio(r) - 1.4 : 1.4), nu = -dv * lado, nv = du * lado, a = [u + nu * 0.8, v + nv * 0.8]; let s = 1.2; while (s < 16 && aguaAnel(u + nu * s, v + nv * s).d < 0.5) s += 0.25;
    passarela([a, [u + nu * (s + 0.4), v + nv * (s + 0.4)]]); lampiao(u + nu * (s + 0.9) + du * 1.4, v + nv * (s + 0.9) + dv * 1.4); return { u: u + nu * (s + 1), v: v + nv * (s + 1), nu, nv, a };
  }

  // ── casa sobre estacas: tábuas, porta, janela acesa e telhado de palha em duas águas (dá para subir: o piso segue a palha) ──
  function casa(u, v, ry, { w = 3.2, d = 2.4, h = 1.7, porta = R.brilho, y = DECK } = {}) {
    const z0 = -0.6, cume = h + 1.15, palhas = [], q = monta(u, v, ry, y, (q) => {
      for (const x of [-w / 2, 0, w / 2]) for (const z of [z0 - d / 2, 1.7]) q(T(0.1, 0.12, 2.6, 5), mat4(x, -1.2, z), R.tronco);
      for (let k = 0; k < 8; k++) q(B(w + 0.5 + (k % 2) * 0.12, 0.09, 0.46), mat4(0, -0.05, z0 - d / 2 + 0.1 + k * 0.49), k % 2 ? R.tabua : R.madeira);
      for (let k = 0; k < 5; k++) q(B(w, h / 5 - 0.01, d), mat4(0, (k + 0.5) * h / 5, z0), k % 2 ? R.tabua : R.tronco); for (const x of [-1, 1]) for (const z of [-1, 1]) q(B(0.14, h, 0.14), mat4(x * w / 2, h / 2, z0 + z * d / 2), R.madeira);
      { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 1].flatMap((s) => (s > 0 ? [s * w / 2, h, z0 + d / 2, s * w / 2, h, z0 - d / 2, s * w / 2, cume, z0] : [s * w / 2, h, z0 - d / 2, s * w / 2, h, z0 + d / 2, s * w / 2, cume, z0])), 3)); q(g, mat4(), R.tabua); }
      for (const s of [-1, 1]) { const prof = d / 2 + 0.45, queda = 1.25, a = Math.atan2(queda, prof), l = Math.hypot(prof, queda); for (let k = 0; k < 3; k++) { const t = (k + 0.5) / 3; palhas.push(q(B(w + 0.8, 0.12, l / 3 + 0.12), mat4(0, cume + 0.08 - queda * t + (3 - k) * 0.014, z0 + s * prof * t, 0, 1, 1, 1, s * a), k % 2 ? R.tetoClaro : R.tetoEscuro)); const fr = []; for (let i = 0; i < 9; i++) { const x = -(w + 0.7) / 2 + (i + 0.5) * (w + 0.7) / 9, yy = cume + 0.05 - queda * (k + 1) / 3, z = z0 + s * prof * (k + 1) / 3 + s * 0.06; fr.push(x - 0.17, yy, z, x + 0.17, yy, z, x, yy - 0.24, z + s * 0.05); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(fr, 3)); q(g, mat4(), k % 2 ? R.tetoClaro : R.tetoEscuro, k === 2 ? 0.12 : 0); } }
      palhas.push(q(T(0.13, 0.13, w + 0.95, 6), mat4(0, cume + 0.1, z0, 0, 1, 1, 1, 0, PI / 2), R.tronco));
      const zf = z0 + d / 2; q(B(0.86, 1.3, 0.05), mat4(0.6, 0.65, zf + 0.01), R.palha); q(B(0.68, 1.2, 0.06), mat4(0.6, 0.6, zf + 0.03), porta); q(I(0.05), mat4(0.84, 0.6, zf + 0.09), R.bandeira);
      const janela = (m) => { q(B(0.74, 0.7, 0.05), m, R.palha); q(B(0.56, 0.52, 0.06), m.clone().multiply(mat4(0, 0, 0.01)), R.lanterna); q(B(0.6, 0.04, 0.08), m, R.tronco); q(B(0.04, 0.56, 0.08), m, R.tronco); q(B(0.8, 0.1, 0.18), m.clone().multiply(mat4(0, -0.42, 0.06)), R.madeira); for (let k = 0; k < 3; k++) q(I(0.09), m.clone().multiply(mat4(-0.24 + k * 0.24, -0.32, 0.1)), [R.flRosa, R.bandeira, R.lilas][k], 0.2); };
      janela(mat4(-0.75, 1, zf + 0.02)); janela(mat4(w / 2 + 0.02, 1, z0, PI / 2)); q.viga([-w / 2 + 0.1, 0, 1.6], [-w / 2 + 0.1, h + 0.2, 1.3], 0.06, R.tronco, 5); q.viga([w / 2 - 0.1, 0, 1.6], [w / 2 - 0.1, h + 0.2, 1.3], 0.06, R.tronco, 5);
      q(T(0.09, 0.11, 0.22, 6), mat4(-w / 2 + 0.1, h - 0.15, 1.5), R.lanterna); q(K(0.15, 0.11), mat4(-w / 2 + 0.1, h + 0.02, 1.5), R.caixa); q(C(0.22, 0.17, 0.42, 7), mat4(w / 2 - 0.15, 0.21, 1.1), R.caixa); q(I(0.28), mat4(w / 2 - 0.15, 0.55, 1.1, 0, 1, 0.8, 1), R.copaViva, 0.2);
    }, (q) => { q(B(w, h, d), mat4(0, h / 2, z0), R.tabua); q(T(0.02, 1.0, 1.25, 4), mat4(0, h + 0.62, z0, PI / 4, 1, 1, 1), R.tetoClaro); });
    col.telhado(relevoDe(palhas)); const dentro = Math.min(w, d) / 2 - 0.05; for (let x = -w / 2 + dentro; x <= w / 2 - dentro + 0.01; x += Math.max(0.2, (w - 2 * dentro) / 3)) q.solido(x, z0, dentro, 0, h, 'casa'); for (const x of [-1, 1]) for (const z of [-1, 1]) q.solido(x * (w / 2 - 0.3), z0 + z * (d / 2 - 0.3), 0.32, 0, h, 'casa');
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / 4) for (const z of [0.95, 1.55]) q.solido(x, z, 0.5, -1.4, 0, 'tabua'); q.solido(w / 2 - 0.15, 1.1, 0.24, 0, 0.7, 'vaso'); reserva(u, v, w * 0.8); chao.contato(PX + u, PZ + v, w * 0.6, 0.4);
    return { cume: q.em(0, cume + 0.22, z0), beiral: q.em(0, h, z0 + d / 2 + 0.5), q };
  }
  /** pilha de caixotes: a escada para o telhado. L: [x, z, lado, altura do topo] em volta de (u, v) */
  const caixotes = (u, v, y, L, ry = 0) => monta(u, v, ry, y, (q) => { for (const [x, z, s, topo] of L) { for (let yy = topo - s; yy > -0.05; yy -= s) { const m = mat4(x, yy + s / 2, z, x * 0.3); q(B(s, s, s), m, R.tabua); for (const k of [-1, 1]) { q(B(s + 0.04, s * 0.14, s + 0.04), m.clone().multiply(mat4(0, k * s * 0.43, 0)), R.madeira); q(B(s * 0.12, s * 0.8, s + 0.05), m.clone().multiply(mat4(k * s * 0.3, 0, 0)), R.palha); } } q.solido(x, z, s * 0.54, -0.6, topo, 'caixote'); reserva(u + x, v + z, s); } });

  // ═══ RIO COMPRIDO: a enseada do barqueiro ═══
  A.partida = embarque(0, false, -1); embarque(0, true, 1);
  {
    const c = casa(-60, 30.4, 0, { porta: R.caixa, y: Y(-60, 31) + 0.12 }); A.lugar.barqueiro = c.cume; caixotes(-57.1, 30.6, Y(-57.1, 30.6), [[0, 0, 0.9, 0.9], [-0.15, -1.15, 0.9, 1.8]]);
    passarela([[-58, 35.4], [-58, 40.2]]); lampiao(-56.6, 35.2); lampiao(-49.4, 38.6);
    for (const [u, v, g, y, i] of [[-54.6, 40.6, 0.5, 0, 0], [-61.2, 40.4, -0.3, 0, 0], [-52.3, 34, 1.1, Y(-52.3, 34) + 0.1, 0.12]]) { cen.canoa(u, v, g, y, i); for (const k of [-0.7, 0, 0.7]) firme(PX + u + sen(g) * k, PZ + v + cosn(g) * k, 0.5, y - 0.4, y + 0.36, 'canoa'); reserva(u, v, 1.3); }
    // varal de redes de pesca, com boias de cortiça
    monta(-66, 32.5, 1.2, Y(-66, 32.5), (q) => { for (const x of [-1.6, 0, 1.6]) { q.viga([x, -0.3, 0], [x * 1.03, 1.9, 0], 0.07, R.tronco, 5); q.solido(x, 0, 0.12, -0.3, 1.9, 'poste'); } q.viga([-1.65, 1.8, 0], [1.65, 1.8, 0], 0.03, R.palha, 3); for (let i = 0; i <= 8; i++) q.viga([-1.5 + i * 0.375, 1.78, 0], [-1.2 + i * 0.3, 0.55 + 0.1 * (i % 2), 0.12], 0.014, R.junco, 3, 0.014, 0.2); for (let j = 0; j < 4; j++) q.viga([-1.45 + j * 0.08, 1.5 - j * 0.27, 0.03 * j], [1.45 - j * 0.08, 1.5 - j * 0.27, 0.03 * j], 0.014, R.junco, 3, 0.014, 0.2); for (let i = 0; i < 6; i++) q(I(0.1), mat4(-1.25 + i * 0.5, 0.52, 0.12), i % 2 ? R.caixa : R.pinta, 0.2); }); reserva(-66, 32.5, 1.8);
    cen.placa(-55.6, 33.2, 0.5, ['BARQUEIRO', 'VOLTO JÁ'], 0.045, 0.7); reserva(-55.6, 33.2, 1);
    // a garrafa com o recado, encalhada atrás das taboas
    const g = [-68.6, 24.4]; A.lugar.garrafa = W(...g); monta(g[0], g[1], 0.6, Y(...g), (q) => { const m = mat4(0, 0.12, 0, 0, 1, 1, 1, 0, 1.2); q(C(0.13, 0.13, 0.36, 8), m, R.musgo); q(C(0.05, 0.12, 0.14, 8), m.clone().multiply(mat4(0, 0.25, 0)), R.musgo); q(C(0.05, 0.05, 0.12, 7), m.clone().multiply(mat4(0, 0.36, 0)), R.palha); q(C(0.05, 0.05, 0.26, 6), m.clone().multiply(mat4(0, 0, 0.09)), R.pinta); for (let k = 0; k < 4; k++) q(D(0.12 + 0.05 * (k % 2)), mat4(cosn(k * 1.7) * 0.5, 0.02, sen(k * 1.7) * 0.4, k), R.rochedoClaro); }); reserva(...g, 1);
  }

  // ═══ MANGUE DAS RAÍZES: três árvores gigantes, com raízes em arco por onde se passa ═══
  function gigante(u, v, e, a0) {
    const y = Y(u, v), H = 2.35 * e; monta(u, v, a0, y, (q) => {
      for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.2, r = (1.25 + 0.25 * (k % 2)) * e, m = [cosn(a) * r * 0.68, 0.92 * e, sen(a) * r * 0.68], f = q.em(cosn(a) * r, 0, sen(a) * r), yf = alt(f.x, f.z) - y - 0.3; q.viga([0, 1.35 * e, 0], m, 0.15 * e, R.tronco, 6, 0.12 * e); q.viga(m, [cosn(a) * r, yf, sen(a) * r], 0.12 * e, R.tronco, 6, 0.09 * e); q(B(0.22 * e, 0.05, 0.3 * e), mat4(m[0], m[1] + 0.12 * e, m[2], -a), R.musgo); firme(f.x, f.z, 0.13 * e, y - 1, y + 0.75 * e, 'raiz'); reserva(u + cosn(a + a0) * r, v + sen(a + a0) * r, 0.6); }
      q.viga([0, 0.8 * e, 0], [0, H, 0], 0.36 * e, R.tronco, 9, 0.27 * e); q.viga([0, H, 0], [0.2 * e, H + 0.6 * e, 0], 0.27 * e, R.tronco, 7, 0.14 * e);
      for (let k = 0; k < 5; k++) { const a = k * 1.257, x = cosn(a) * 0.95 * e, z = sen(a) * 0.95 * e; q.viga([0, H + 0.1 * e, 0], [x, H + 0.55 * e, z], 0.1 * e, R.tronco, 5, 0.05 * e); q(I(0.62 * e), mat4(x, H + 0.72 * e, z, k, 1, 0.5, 1), k % 2 ? R.copaViva : R.musgoPedra, 0.08); }
      q(I(0.85 * e), mat4(0.1 * e, H + 0.95 * e, 0, 1, 1, 0.5, 1), R.copaViva, 0.08); for (let k = 0; k < 14; k++) { const a = k * 0.45, r = (0.8 + 0.35 * (k % 3)) * e, l = (0.5 + 0.22 * (k % 4)) * e; q(F(0.09 * e, l), mat4(cosn(a) * r, H + 0.5 * e - l / 2, sen(a) * r, a), k % 2 ? R.musgo : R.capimPe, 0.5); }
    }, (q) => { for (const g of [0, PI / 2]) { q(F(0.62 * e, H + 0.6 * e), mat4(0, H / 2 + 0.3 * e, 0, g), R.tronco); q(new THREE.CircleGeometry(1.6 * e, 7), mat4(0, H + 0.75 * e, 0, g, 1, 0.45, 1), R.copaViva); q(F(2.6 * e, 0.3 * e), mat4(0, 0.7 * e, 0, g), R.tronco); } });
    firme(PX + u, PZ + v, 0.34 * e, y + 0.75 * e, y + H, 'mangue'); reserva(u, v, 1.2); chao.contato(PX + u, PZ + v, e, 0.45); return { y, H };
  }
  {
    const u = -66, v = -45, e = 3.4, g = gigante(u, v, e, 0.3), alto = g.y + 5.2; gigante(-74, -41, 2.7, 1); gigante(-56.5, -32, 2.8, 2.1); gigante(-50, -43.5, 2.2, 0.5);
    // orelhas-de-pau em caracol pelo tronco, até o ninho de tábuas onde ficou o saco
    for (let k = 0; k < 7; k++) { const a = 0.9 + k * 0.72, r = 1.95, ou = u + cosn(a) * r, ov = v + sen(a) * r, topo = g.y + 0.65 + k * 0.7; monta(ou, ov, -a, topo, (q) => { q(C(0.62, 0.4, 0.2, 9), mat4(-0.1, -0.1, 0), R.palha); q(C(0.5, 0.6, 0.07, 9), mat4(-0.1, 0.0, 0), k % 2 ? R.bandeira : R.caixa); q.viga([-0.4, -0.25, 0], [-1.3, -0.4, 0], 0.16, R.tronco, 5, 0.2); for (let j = 0; j < 3; j++) q(C(0.08, 0.08, 0.03, 6), mat4(cosn(j * 2.1) * 0.28 - 0.1, 0.04, sen(j * 2.1) * 0.28), R.pinta); }); firme(PX + ou, PZ + ov, 0.6, topo - 0.22, topo + 0.03, 'orelha'); }
    const pu = u + cosn(0.9 + 7 * 0.72) * 2, pv = v + sen(0.9 + 7 * 0.72) * 2; monta(pu, pv, 0.4, alto, (q) => { for (let k = 0; k < 5; k++) q(B(2.2 + (k % 2) * 0.14, 0.09, 0.42), mat4(0, -0.05, (k - 2) * 0.44), k % 2 ? R.tabua : R.madeira); for (const x of [-0.95, 0.95]) for (const z of [-0.9, 0.9]) { q(T(0.05, 0.06, 0.75, 5), mat4(x, 0.3, z), R.tronco); q(I(0.08), mat4(x, 0.7, z), R.lanterna); } for (const x of [-0.95, 0.95]) q.viga([x, 0.55, -0.9], [x, 0.55, 0.9], 0.03, R.palha, 3); for (const s of [-0.7, 0.7]) q.viga([s, -0.1, 0], [s * 0.2, -1.4, 0], 0.08, R.tronco, 5); });
    for (const x of [-0.6, 0, 0.6]) for (const z of [-0.6, 0, 0.6]) firme(PX + pu + x, PZ + pv + z, 0.5, alto - 0.12, alto, 'tabua'); A.lugar.ninho = { ...W(pu, pv, alto) };
    // o oco que responde: uma boca escura na raiz da segunda gigante
    const ou = -72.2, ov = -38.6; monta(ou, ov, 0.75, Y(ou, ov), (q) => { q(C(0.95, 1.2, 1.9, 9), mat4(0, 0.85, -0.5), R.tronco); q(new THREE.CircleGeometry(0.62, 9), mat4(0, 0.85, 0.58, 0, 0.85, 1.15, 1, -0.12), R.escuro); q(new THREE.TorusGeometry(0.66, 0.12, 4, 9), mat4(0, 0.85, 0.56, 0, 0.85, 1.15, 1, -0.12), R.madeira); q(C(0.7, 0.98, 0.3, 9), mat4(0, 1.9, -0.5), R.musgo); for (let k = 0; k < 5; k++) q(K(0.13, 0.12, 6), mat4(-0.8 + k * 0.4, 0.12 + 0.1 * (k % 2), 0.75, k), k % 2 ? R.flRosa : R.lilas); }); firme(PX + ou - sen(0.75) * 0.5, PZ + ov - cosn(0.75) * 0.5, 1.05, Y(ou, ov) - 1, Y(ou, ov) + 1.9, 'tronco'); reserva(ou, ov, 1.6); A.lugar.oco = W(ou + sen(0.75) * 1.1, ov + cosn(0.75) * 1.1);
    for (const [a, b, l, g2] of [[-60, -47.5, 4, 0.7], [-70, -34.5, 3.4, 2.2], [-54, -37.2, 3, 1.4]]) { monta(a, b, g2, Y(a, b), (q) => { q.viga([0, 0.05, -l / 2], [0, 0.75, 0], 0.2, R.tronco, 6, 0.22); q.viga([0, 0.75, 0], [0, 0.05, l / 2], 0.22, R.tronco, 6, 0.16); q(B(0.3, 0.05, 1.1), mat4(0, 0.96, 0), R.musgo); }); for (let k = -3; k <= 3; k++) firme(PX + a + sen(g2) * k * l / 7, PZ + b + cosn(g2) * k * l / 7, 0.26, Y(a, b) - 0.8, Y(a, b) + 0.95 - Math.abs(k) * 0.24, 'raiz'); reserva(a, b, l / 2); }
    embarque(1, true, 1); lampiao(-61.5, -37); cen.placa(-58.6, -39.6, 1.3, ['MANGUE', 'DAS RAÍZES'], 0.045, 0.7); reserva(-58.6, -39.6, 1);
    passarela(PINGUELA, { corda: true });
  }

  // ═══ VILA PALAFITA: a vila inteira em pé na água ═══
  {
    passarela([[47.4, 39.2], [56, 41], [63, 44], [70, 41], [74.6, 45.4]], { w: 1.9 }); passarela([[63, 44], [62, 51]]);
    const [eu, ev] = noRio(RIOS[2], compRio(RIOS[2]) - 1.4); passarela([[70, 41], [eu + 0.6, ev + 1.6]]);
    const na = (u, v, nu, nv, o) => { const n = Math.hypot(nu, nv); return casa(u + nu / n * 2.75, v + nv / n * 2.75, Math.atan2(-nu, -nv), o); };
    na(56, 41, 0.15, -1, { porta: R.caixa }); const alta = na(66.4, 42.5, -0.35, -1, { porta: R.lilas, h: 2.1 }); na(62, 51, 0, 1, { porta: R.musgo, w: 3.8 }); const c4 = na(74.6, 45.4, 1, 0.45, { porta: R.brilho }); na(62.5, 47.8, 1, 0.12, { porta: R.flRosa });
    const cx = c4.q.em(-2.35, 0, 0.9); firme(cx.x, cx.z, 0.7, -1, DECK, 'tabua'); caixotes(cx.x - PX, cx.z - PZ, DECK, [[0, 0, 0.8, 0.8]]); const cy = c4.q.em(-2.3, 0, -0.2); caixotes(cy.x - PX, cy.z - PZ, DECK, [[0, 0, 0.8, 1.6]]); A.lugar.telhado = c4.cume;
    const ca = alta.q.em(-2.35, 0, 0.9), cb = alta.q.em(-2.3, 0, -0.25); caixotes(ca.x - PX, ca.z - PZ, DECK, [[0, 0, 0.8, 0.8]]); caixotes(cb.x - PX, cb.z - PZ, DECK, [[0, 0, 0.8, 1.6]]);
    // antena de guarda-chuva no telhado mais alto
    { const o = alta.cume; A.lugar.antena = { x: o.x, y: o.y, z: o.z }; monta(o.x - PX, o.z - PZ, 0.4, o.y - 0.1, (q) => { q(T(0.04, 0.05, 1.7, 5), mat4(0.9, 0.8, 0), R.escuro); q(K(0.62, 0.36, 8), mat4(0.9, 1.75, 0, 0, 1, 1, 1, 2.5), R.caixa); q(K(0.5, 0.28, 8), mat4(0.9, 1.8, 0.02, 0.4, 1, 1, 1, 2.5), R.pinta); for (let k = 0; k < 3; k++) q(B(0.7 - k * 0.16, 0.03, 0.03), mat4(0.9, 1.0 + k * 0.22, 0), R.palha); q(I(0.07), mat4(0.9, 2.05, 0.3), R.lanterna); }); }
    // varal de meias e bandeirinhas entre as casas
    for (const [a, b] of [[[58.4, 42], [61, 43.1]], [[66, 42.8], [69, 41.4]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); monta((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]) - PI / 2, DECK, (q) => { for (const s of [-1, 1]) q.viga([s * L / 2, 0, -0.85], [s * L / 2, 2.5, -0.85], 0.06, R.tronco, 5); for (let k = 0; k < 9; k++) { const x = -L / 2 + (k + 0.5) * L / 9, y = 2.4 - 0.32 * (1 - (2 * x / L) ** 2); q.viga([x - L / 18, y + 0.01, -0.85], [x + L / 18, y, -0.85], 0.014, R.palha, 3); q(new THREE.CircleGeometry(0.17, 3), mat4(x, y - 0.12, -0.85, 0, 1, 1, 1, 0, -PI / 2), [R.caixa, R.bandeira, R.brilho, R.flRosa, R.musgo][k % 5], 0.35); } }); }
    cen.placa(46.4, 36.9, -1.1, ['VILA', 'PALAFITA'], 0.05, 0.75); reserva(46.4, 36.9, 1.1); lampiao(47.2, 41.2); for (const [u, v] of [[52, 41.3], [59.5, 41.2], [66.4, 44], [72, 41.6], [61.2, 47]]) cen.lampiao(u, v, 2.3);
    for (const [u, v, r] of [[53, 51, 0.8], [57, 48, 0.9], [68, 49, 0.85], [71, 52, 0.7], [52.4, 36.6, 0.75], [75, 38, 0.8]]) cen.vitorias.push({ u, v, r, flor: r > 0.8, giro: sorte() * 6 }); cen.canoa(66, 46.4, 1.2, 0); cen.canoa(59, 45.6, 0.2, 0);
  }

  // ═══ RUÍNAS DO CORAL: o anfiteatro onde o coral cantava antes de todo mundo ═══
  const AU = 15, AV = -77; A.colunas = [];
  function coluna(u, v, h, inteira = h > 2.8) {
    const y = Y(u, v); monta(u, v, u * 3, y, (q) => { q(C(0.62, 0.72, 0.28, 8), mat4(0, 0.06, 0), R.rochedo); const n = Math.max(1, Math.round(h / 0.75)); for (let k = 0; k < n; k++) q(C(0.42 - k * 0.012, 0.44 - k * 0.012, h / n - 0.03, 8), mat4(0, 0.15 + (k + 0.5) * (h - 0.15) / n, 0, k * 0.4 + (k % 2) * 0.05), k % 3 === 1 ? R.rochedoClaro : R.rochedo); if (inteira) { q(C(0.62, 0.44, 0.24, 8), mat4(0, h + 0.02, 0), R.rochedoClaro); q(B(1.15, 0.2, 1.15), mat4(0, h + 0.2, 0), R.rochedo); } else q(C(0.3, 0.41, 0.14, 7), mat4(0.03, h, 0, 1, 1, 1, 1, 0.12), R.rochedoSombra); q(B(0.5, 0.06, 0.44), mat4(0.1, h + (inteira ? 0.31 : 0.07), 0.1, 0.5), R.musgo); for (let k = 0; k < 4; k++) q(F(0.16, 0.7 + 0.2 * k), mat4(cosn(k * 1.5) * 0.45, h * 0.55, sen(k * 1.5) * 0.45, PI / 2 - k * 1.5), R.musgo, 0.2); }, (q) => { q(T(0.42, 0.5, h, 4), mat4(0, h / 2, 0), R.rochedo); if (inteira) q(B(1.15, 0.4, 1.15), mat4(0, h + 0.1, 0), R.rochedoClaro); });
    const topo = y + (inteira ? h + 0.3 : h + 0.06); firme(PX + u, PZ + v, inteira ? 0.56 : 0.46, y - 1, topo, 'coluna'); reserva(u, v, 1); chao.contato(PX + u, PZ + v, 0.7, 0.45); return { ...W(u, v, topo) };
  }
  {
    for (let k = 0; k < 9; k++) { const a = 0.35 + k * 0.698, h = [3.6, 1.2, 3.6, 3.6, 0.8, 3.6, 2.2, 3.6, 3.6][k]; A.colunas.push(coluna(AU + cosn(a) * 7.2, AV + sen(a) * 7.2, h)); }
    // palco redondo e três degraus de pedra em meia-lua
    const yp = Y(AU, AV); monta(AU, AV, 0, yp, (q) => { q(C(2.4, 2.6, 0.5, 14), mat4(0, 0.1, 0), R.rochedo); q(C(2.1, 2.15, 0.06, 14), mat4(0, 0.36, 0), R.rochedoClaro); q(new THREE.TorusGeometry(1.4, 0.05, 3, 14), mat4(0, 0.39, 0, 0, 1, 1, 1, PI / 2), R.flRosa); q(C(0.5, 0.5, 0.06, 8), mat4(0, 0.4, 0), R.lilas); }, (q) => q(T(2.4, 2.6, 0.5, 8), mat4(0, 0.1, 0), R.rochedoClaro)); firme(PX + AU, PZ + AV, 2.4, yp - 1, yp + 0.38, 'palco'); reserva(AU, AV, 3); A.lugar.palco = W(AU, AV, yp + 0.38);
    for (let f = 0; f < 2; f++) for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * 0.34, r = 4.5 + f * 1.1, u = AU + cosn(a) * r, v = AV + sen(a) * r, h = 0.45 + f * 0.45, y = Y(u, v); monta(u, v, -a + PI / 2, y, (q) => { q(B(1.62 + f * 0.36, h + 0.5, 1.05), mat4(0, h / 2 - 0.25, 0, (sorte() - 0.5) * 0.05), (k + f) % 3 ? R.rochedo : R.rochedoClaro); q(B(0.7, 0.05, 0.5), mat4(0.3 * (k % 2 ? 1 : -1), h + 0.01, 0.1), R.musgo); }); for (const s of [-0.5, 0, 0.5]) firme(PX + u - sen(a) * s, PZ + v + cosn(a) * s, 0.54, y - 1, y + h, 'degrau'); reserva(u, v, 0.9); }
    // escada de colunas quebradas até o capitel mais alto
    const E = [[24.4, -69.2, 0.75], [25.8, -70.6, 1.5], [26.6, -72.4, 2.25], [26.4, -74.4, 3.0]].map(([u, v, h]) => coluna(u, v, h, h > 2.9)); A.lugar.capitel = E[3];
    // dois arcos de pedra na entrada do caminho
    for (const [u, v, g] of [[10.4, -62.6, 0.45], [21.6, -65.4, 1.25]]) { const y = Y(u, v); monta(u, v, g, y, (q) => { for (const s of [-1, 1]) { for (let k = 0; k < 4; k++) q(B(0.75 - 0.03 * k, 0.68, 0.72), mat4(s * 1.65, 0.3 + k * 0.68, 0, s * 0.04 * k), k % 2 ? R.rochedoClaro : R.rochedo); } for (let k = 0; k < 7; k++) { const a = PI * (k + 0.5) / 7; q(B(0.8, 0.62, 0.7), mat4(cosn(a) * 1.62, 2.85 + sen(a) * 1.05, 0, 0, 1, 1, 1, 0, a - PI / 2), k === 3 ? R.flRosa : k % 2 ? R.rochedo : R.rochedoClaro); } for (let k = 0; k < 5; k++) q(F(0.16, 0.6 + 0.2 * (k % 3)), mat4(-1.1 + k * 0.55, 2.9, 0.37), R.musgo, 0.4); }, (q) => { for (const s of [-1, 1]) q(F(0.75, 2.8), mat4(s * 1.65, 1.4, 0), R.rochedo); q(F(4, 0.8), mat4(0, 3.4, 0), R.rochedoClaro); }); for (const s of [-1, 1]) firme(PX + u + cosn(g) * s * 1.65, PZ + v - sen(g) * s * 1.65, 0.46, y - 1, y + 3, 'arco'); reserva(u, v, 2.4); }
    const COR = [R.flRosa, R.bandeira, R.lilas, R.caixa, R.brilho]; for (const [u, v, e] of [[3.6, -72, 2.3], [5.4, -80, 1.8], [8, -84.4, 2.4], [22.6, -84.6, 2.2], [28.4, -78.4, 1.9], [29, -68.4, 1.6], [4.6, -63.8, 1.5], [16.4, -61, 1.7], [18.4, -67.2, 1.3], [9.6, -69, 1.2]]) { cen.coral(u, v, e, COR[Math.abs(Math.round(u * 3 + v)) % 5], u); reserva(u, v, e * 0.6); }
    embarque(1, false, 1); cen.placa(9.6, -59.4, 0.1, ['RUÍNAS', 'DO CORAL'], 0.045, 0.7); reserva(9.6, -59.4, 1); lampiao(15.6, -64.6); lampiao(6.4, -70);
  }

  // ═══ LAGO DAS LANTERNAS: a torre de pedra na ilhota e as lanternas que boiam ═══
  {
    const { u, v } = ILHOTA, y = Y(u, v); monta(u, v, 0.4, y, (q) => { q(C(1.25, 1.45, 0.45, 8), mat4(0, 0.1, 0), R.rochedo); q(C(0.95, 1.05, 0.3, 8), mat4(0, 0.46, 0), R.rochedoClaro); q(C(0.42, 0.55, 1.7, 8), mat4(0, 1.4, 0), R.rochedo); q(C(0.95, 0.5, 0.3, 8), mat4(0, 2.38, 0), R.rochedoClaro); q(B(0.86, 0.86, 0.86), mat4(0, 2.95, 0), R.lanterna); for (const s of [-1, 1]) for (const t of [-1, 1]) q(B(0.16, 0.95, 0.16), mat4(s * 0.46, 2.95, t * 0.46), R.rochedo); q(K(1.45, 0.75, 4), mat4(0, 3.75, 0, PI / 4), R.rochedoSombra); q(K(0.95, 0.4, 4), mat4(0, 4.05, 0, PI / 4), R.musgo); q(I(0.2), mat4(0, 4.35, 0), R.rochedoClaro); for (let k = 0; k < 5; k++) q(I(0.2 + 0.05 * (k % 2)), mat4(cosn(k * 1.3) * 1.5, 0.05, sen(k * 1.3) * 1.5, k), R.musgo); }, (q) => { q(T(0.45, 1.3, 2.4, 5), mat4(0, 1.2, 0), R.rochedo); q(B(0.95, 0.9, 0.95), mat4(0, 2.95, 0), R.lanterna); q(K(1.45, 0.9, 4), mat4(0, 3.8, 0, PI / 4), R.rochedoSombra); });
    firme(PX + u, PZ + v, 1.35, y - 1, y + 0.32, 'pedra'); firme(PX + u, PZ + v, 0.95, y - 1, y + 0.6, 'pedra'); firme(PX + u, PZ + v, 0.5, y, y + 3.4, 'torre'); reserva(u, v, 1.8); A.lugar.torre = W(u, v, y);
    passarela([[57.4, -21], [62.4, -22.4]]); embarque(2, false, -1);
    for (const [a, b, r, f] of [[64.1, -22.7, 0.95, 0], [66, -23.3, 0.95, 1], [77.7, -27.2, 0.9, 1], [79.4, -28.7, 0.85, 0], [70, -31, 0.8, 1], [66.4, -30, 0.7, 0], [75, -16.4, 0.8, 1]]) cen.vitorias.push({ u: a, v: b, r, flor: f, giro: sorte() * 6 });
    const pu = 81.2, pv = -30.2; { const g = pedraFacetada(1.15, 1.1, 77, [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.liquen, R.liquen]], mat4(PX + pu, -0.35, PZ + pv, 1), () => REG); porV(g, pu, pv); const c = relevoDe([g]); col.telhado(c); A.lugar.pedraLago = W(pu, pv, Math.max(0.4, c.sup(PX + pu, PZ + pv))); }
    cen.placa(56.2, -23.6, -1.2, ['LAGO DAS', 'LANTERNAS'], 0.045, 0.7); reserva(56.2, -23.6, 1.1); lampiao(56.4, -18.8);
    monta(62.6, -9.6, 2.6, Y(62.6, -9.6), (q) => { q(B(2, 0.12, 0.55), mat4(0, 0.5, 0), R.madeira); q(B(2, 0.45, 0.1), mat4(0, 0.9, -0.28, 0, 1, 1, 1, -0.15), R.tabua); for (const s of [-0.8, 0.8]) q(B(0.14, 0.55, 0.5), mat4(s, 0.22, 0), R.tronco); }); { const a = 62.6, b = -9.6; for (const s of [-0.6, 0, 0.6]) firme(PX + a + cosn(2.6) * s, PZ + b - sen(2.6) * s, 0.42, Y(a, b) - 1, Y(a, b) + 0.56, 'banco'); reserva(a, b, 1.4); }
  }
  // toco alto na beira do Rio do Coral: só quem passa de tronco (ou pula bem) alcança o saco
  { const [u, v, du, dv] = noRio(RIOS[1], 33), a = u - dv * 3, b = v + du * 3, y = Y(a, b); monta(a, b, 0, y, (q) => { q(T(0.55, 0.75, 1.5, 8), mat4(0, 0.6, 0), R.tronco); q(C(0.55, 0.55, 0.06, 8), mat4(0, 1.36, 0), R.palha); q(C(0.3, 0.3, 0.03, 8), mat4(0.03, 1.4, 0), R.madeira); for (let k = 0; k < 4; k++) q(I(0.2), mat4(cosn(k * 1.6) * 0.7, 0.05, sen(k * 1.6) * 0.7), R.musgo); }); firme(PX + a, PZ + b, 0.56, y - 1, y + 1.4, 'toco'); reserva(a, b, 1.2); A.lugar.toco = W(a, b, y + 1.4); }

  // placas na saída do miolo e o portal da corrida, por cima da água
  cen.placa(-31.6, 16.8, 0.6, ['RIO COMPRIDO'], 0.045, 0.7); cen.placa(10.6, -33.4, 0.2, ['RUÍNAS', 'E MANGUE'], 0.045, 0.7); cen.placa(33, -10.6, -0.9, ['LANTERNAS'], 0.045, 0.7); cen.placa(25.8, 25.7, -0.3, ['VILA PALAFITA'], 0.045, 0.7);
  for (const [u, v] of [[-31.6, 16.8], [10.6, -33.4], [33, -10.6], [25.8, 25.7]]) reserva(u, v, 1.2);
  A.portais = [6, compRio(RIOS[0]) - 6].map((s, fim) => { const [u, v, du, dv] = noRio(RIOS[0], s); monta(u, v, Math.atan2(du, dv), 0, (q) => { for (const k of [-1, 1]) { q(T(0.13, 0.17, 5.4, 6), mat4(k * 2.9, 1.5, 0), R.tronco); q(I(0.2), mat4(k * 2.9, 4.3, 0), R.lanterna); for (let j = 0; j < 3; j++) q(T(0.17, 0.18, 0.24, 6), mat4(k * 2.9, 1 + j * 1.1, 0), j % 2 ? R.pinta : R.caixa); } q.viga([-2.9, 3.9, 0], [2.9, 3.9, 0], 0.05, R.palha, 4); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) q(B(0.4, 0.34, 0.05), mat4(-2.6 + i * 0.4, 3.62 - j * 0.34, 0), (i + j + fim) % 2 ? R.pinta : R.escuro, 0.12); }, (q) => { q(F(5.8, 0.7), mat4(0, 3.5, 0), R.pinta); for (const k of [-1, 1]) q(F(0.3, 5), mat4(k * 2.9, 1.5, 0), R.tronco); }); for (const k of [-1, 1]) firme(PX + u + dv * k * 2.9, PZ + v - du * k * 2.9, 0.2, -2, 4.2, 'poste'); return s; });

  // ── a mata que fecha o resto, e o mato miúdo das regiões ──
  { let n = 0; for (let k = 0; k < 9000 && n < 330; k++) { const a = sorte() * 6.283, r = 33 + 72 * Math.sqrt(sorte()), u = cosn(a) * r, v = sen(a) * r; if (r > BORDA_ANEL + 2) continue; const f = noFechado(u, v); if (f < 0.7) continue; const e = 1.35 + sorte() * 0.75; if (!cabe(u, v, f < 3.5 ? 1.9 : 3.4)) continue; arvore(u, v, e); n++; } A.arvores = n; }
  for (let k = 0, n = 0; k < 600 && n < 26; k++) { const q = REGIOES[k % 5], a = sorte() * 6.283, r = q.r * (0.45 + 0.5 * sorte()), u = q.u + cosn(a) * r, v = q.v + sen(a) * r; if (daBeira(u, v) < 1 || daTrilhaAnel(u, v) < 2.2 || noFechado(u, v) > 0 || !cabe(u, v, 1.7)) continue; arvore(u, v, 1.1 + sorte() * 0.5); n++; }
  const PEDRA = [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.liquen, R.liquen]];
  for (let k = 0, n = 0; k < 1500 && n < 60; k++) { const r = RIOS[k % 3], [u0, v0, du, dv] = noRio(r, sorte() * compRio(r)), l = (sorte() < 0.5 ? -1 : 1) * (2.7 + sorte() * 1.6), u = u0 - dv * l, v = v0 + du * l, e = 0.45 + sorte() * 0.4; if (daBeira(u, v) < 0.1 || daTrilhaAnel(u, v) < 1.6 || !cabe(u, v, e + 0.6)) continue; const y = Y(u, v); porV(pedraFacetada(e, e * 0.85, k + 900, PEDRA, mat4(PX + u, y, PZ + v, sorte() * 6), () => REG), u, v); firme(PX + u, PZ + v, e * 0.85, y - 0.5, y + e * 0.75, 'pedra'); reserva(u, v, e); chao.contato(PX + u, PZ + v, e * 0.95, 0.35); n++; }
  const marca = (g, x, y, z) => { g.translate(x, y, z); g.setAttribute('aRegiao', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(REG), 1)); return g; };
  for (let k = 0, n = 0; k < 9000 && n < 1500; k++) {
    const a = sorte() * 6.283, r = 32 + 68 * Math.sqrt(sorte()), u = cosn(a) * r, v = sen(a) * r, d = daBeira(u, v); if (d < -0.35 || daTrilhaAnel(u, v) < 1.1 || noFechado(u, v) > 1.2 || !cabe(u, v, 0.15)) continue; n++; const x = PX + u, z = PZ + v, y = alt(x, z) - 0.03;
    if (d < 0.8) { if (n % 2) for (let j = 0; j < 3; j++) { const g = j * 2.1 + k; taboaParada(por, mat4(x + cosn(g) * 0.17, y, z + sen(g) * 0.17, g, 1, 1, 1, 0.09), 0.9 + sorte() * 0.7, { e: 0.9 }); } }
    else if (n % 9 === 0) cen.samambaia(u, v, 1 + sorte() * 0.6); else if (n % 13 === 0) { cen.cog(u, v, 0.35 + sorte() * 0.3, k % 3 ? 0 : 1, k % 3); cen.cog(u + 0.3, v + 0.2, 0.22, k % 3 ? 0 : 1, k % 3); }
    else { const L = []; for (let j = 0; j < 6; j++) L.push([j * 1.05 + k, 0.05, 0.28 + sorte() * 0.3, 0.05, 0.45, j % 2]); porV(marca(touceira(L, [R.capimPe, R.capimPe], [R.capimPonta, R.capimPonta], [R.capimMeio, R.capimMeio]), x, y, z), u, v); }
  }

  // ═══ o que se mexe: um desenho por tipo de peça ═══
  const d = new THREE.Object3D(), P = (g, m, c) => peca(g, m, R[c], R[c], () => REG), varias = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; m.visible = false; cena.add(m); return m; };
  const poe = (m, x, y, z, ry = 0, e = 1, rx = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, 0, 'YXZ'); d.scale.setScalar(e); d.updateMatrix(); m.setMatrixAt(m.count++, d.matrix); };
  const lanterna = (c, topo) => juntar([P(C(0.44, 0.36, 0.09, 9), mat4(0, 0.03, 0), 'lirio'), P(C(0.24, 0.24, 0.05, 6), mat4(0, 0.1, 0), 'madeira'), P(T(0.17, 0.22, 0.42, 6), mat4(0, 0.33, 0), c), P(K(0.27, 0.18, 6), mat4(0, 0.62, 0), topo), P(I(0.05), mat4(0, 0.73, 0), 'bandeira'), ...[0, 1, 2].map((k) => P(B(0.025, 0.42, 0.025), mat4(sen(k * 2.09) * 0.2, 0.33, cosn(k * 2.09) * 0.2), 'escuro'))]);
  const mAcesa = varias(lanterna('lanterna', 'caixa'), 40), mApagada = varias(lanterna('palha', 'madeira'), 40), mSaco = varias(geoSaco('brilho'), N_SACOS_ANEL), mBrilho = varias(juntar([P(new THREE.TorusGeometry(0.62, 0.07, 4, 9), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), 'flRosa'), P(new THREE.OctahedronGeometry(0.2), mat4(0, 0.5, 0), 'lanterna')]), 9);
  const G = A.lugar; A.sacos = [G.barqueiro, G.ninho, G.telhado, G.capitel, G.pedraLago, G.toco].map((q) => ({ x: q.x, y: q.y, z: q.z, tem: false }));
  const lago = LAGOS[1]; A.lanternas = Array.from({ length: 20 }, (_, i) => { const a = i * 2.399, r = 0.5 + 0.38 * sen(i * 1.9) ** 2; return { ...W(lago.u + cosn(a) * lago.a * r, lago.v + sen(a) * lago.b * r, 0), f: i * 1.7 }; }).filter((q) => Math.hypot(q.x - PX - ILHOTA.u, q.z - PZ - ILHOTA.v) > ILHOTA.r + 1 && cabe(q.x - PX, q.z - PZ, 0.6));
  /** boias da corrida: uma a cada trecho do Rio Comprido, uma de cada lado. s = metros rio abaixo */
  A.boias = Array.from({ length: BOIAS }, (_, i) => { const s = 16 + i * (compRio(RIOS[0]) - 30) / (BOIAS - 1), [u, v, du, dv] = noRio(RIOS[0], s), l = i % 2 ? 1.75 : -1.75; return { ...W(u - dv * l, v + du * l, 0), s, f: i * 2.1, acesa: false }; });
  A.acesas = false; A.cantam = 0;
  /** como está no jogo salvo */
  A.arrumar = (s) => { A.sacos.forEach((q, i) => { q.tem = s.sacos.includes(i); }); A.acesas = s.segredos.includes('lanternas'); A.ruina = s.segredos.includes('palco'); };
  A.passo = (dt, t, sapo, esconde, part) => {
    const ve = (o, r) => !esconde(o.x, o.z, r, sapo), vazio = (m) => { m.count = 0; }; for (const m of [mAcesa, mApagada, mSaco, mBrilho]) vazio(m);
    const boia = (o, acesa) => { if (ve(o, 0.5)) poe(acesa ? mAcesa : mApagada, o.x, 0.02 + 0.035 * sen(t * 1.5 + o.f), o.z, o.f + 0.2 * sen(t * 0.4 + o.f), 1, 0.05 * sen(t * 1.2 + o.f)); };
    for (const o of A.lanternas) boia(o, A.acesas); for (const o of A.boias) boia(o, o.acesa);
    for (const o of A.sacos) if (!o.tem && !A.semSacos && ve(o, 0.6)) poe(mSaco, o.x, o.y + 0.05 + 0.06 * sen(t * 2.2 + o.x), o.z, t * 0.8, 1.05);
    if (A.ruina || A.cantam > 0) { A.cantam = Math.max(0, A.cantam - dt); A.colunas.forEach((o, i) => { if (ve(o, 0.8)) poe(mBrilho, o.x, o.y + 0.3 + 0.08 * sen(t * 2 + i), o.z, t * 0.5 + i, A.cantam > 0 ? 1.15 + 0.2 * sen(t * 6 + i) : 1); }); }
    for (const m of [mAcesa, mApagada, mSaco, mBrilho]) { m.visible = m.count > 0; if (m.visible) m.instanceMatrix.needsUpdate = true; }
    if (part && A.acesas && Math.random() < dt * 4) { const o = A.lanternas[(Math.random() * A.lanternas.length) | 0]; if (Math.hypot(o.x - sapo.x, o.z - sapo.z) < 24) part.emitir({ x: o.x, y: 0.8, z: o.z, vx: (Math.random() - 0.5) * 0.3, vy: 0.4, vz: (Math.random() - 0.5) * 0.3, vida: 2, cores: [10, 9, 10, 7], tam: 1 }); }
  };
  return A;
}
