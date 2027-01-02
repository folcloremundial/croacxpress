// A Mata em volta do Bosque: a floresta fechada que separa as quatro clareiras novas, as doze árvores gigantes com as pontes nas copas e tudo o que é parado
// na Clareira da Lua, no Bosque das Raízes, na Lagoa dos Reflexos e na Vila das Copas. Os lugares estão em mata-lugares.js; o que se mexe, em mata-vivos.js.
// Tem sorteio próprio: o miolo do Bosque continua igual, peça por peça.
import * as THREE from 'three';
import { materialAgua, R } from './material.js';
import { mat4, rng } from './geo.js';
import { cogumelo, pedraFacetada } from './natureza.js';
import { taboaParada } from './taboas.js';
import { relevoDe } from './colisao.js';
import * as EN from './enfeites.js';
import { AGUA, BORDA, CLUBE, daLagoa, doCaminho, GIGANTES, LUA, LUGARES, naMata, noSegmento, PONTES_MATA, RAIZES, REFLEXOS, TOCA, VILA } from './mata-lugares.js';

const sen = Math.sin, cosn = Math.cos, PI2 = Math.PI * 2, volta = (a) => Math.atan2(sen(a), cosn(a));

export function criarMata({ cena, col, pecas, P, W, alt, chao, arv, potes, raizes, pontes, RG, COR_PEDRA, COR_COGU, COR_COGU2 }) {
  const sorte = rng(5151), p = (g, m, s, v = s) => { const o = P(g, m, s, v); pecas.push(o); return o; }, Y = (u, v) => { const q = W(u, v); return alt(q.x, q.z); };
  const B = (...a) => new THREE.BoxGeometry(...a), C = (a, b, h, n = 7, aberto = false) => new THREE.CylinderGeometry(a, b, h, n, 1, aberto), I = (r, d = 0) => new THREE.IcosahedronGeometry(r, d), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), T = (r, e, n = 12, arco = PI2) => new THREE.TorusGeometry(r, e, 4, n, arco), D = (r, n = 8) => new THREE.CircleGeometry(r, n);
  const V = (x, y, z) => new THREE.Vector3(x, y, z), EIXO = V(0, 1, 0), solido = (x, z, r, base, topo, tipo = 'pedra', mais = {}) => col.adicionar({ x, z, r, base, topo, tipo, ...mais });
  /** cilindro de a até b */
  const tora = (a, b, r0, r1, s, v, n = 6) => { const d = b.clone().sub(a), l = d.length(); return p(C(r1, r0, l + 0.05, n), new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(EIXO, d.normalize()), V(1, 1, 1)), s, v); };
  const plantas = { tufo: [], samambaia: [], flor: [[], [], []], cogu: [[], []], folha: [] }, pedrasM = [], lugar = {};
  const pedra = (u, v, e, h = 0.75, solida = true) => { const { x, z } = W(u, v), y = Y(u, v), g = pedraFacetada(e, e * h, 5000 + pecas.length, COR_PEDRA, mat4(x, y, z, sorte() * 6), RG); pecas.push(g); pedrasM.push({ u, v, e }); chao.contato(x, z, e * 0.95, 0.35); if (solida) solido(x, z, e * 0.85, y - 0.3, y + e * h, 'pedra', { faces: g.userData.faces, rv: e * 1.1 }); return y + e * h; };
  /** poste de caminho com um pote de vaga-lumes sempre aceso */
  const poste = (u, v, h = 1.7, y = Y(u, v), piso = false) => { const { x, z } = W(u, v); p(B(0.13, h, 0.13), mat4(x, y + h / 2 - 0.05, z, 0.4), R.noiteTronco, R.madeira); p(C(0.3, 0.2, 0.09, 7), mat4(x, y + h, z), R.noiteTronco, R.madeira); if (!piso) p(I(0.2), mat4(x + 0.1, y + 0.04, z, 1, 1.2, 0.6, 1.2), R.noitePedra, R.rochedo); potes.por({ x, y: y + h + 0.34, z, r: 0.27, ry: u, aceso: true }); solido(x, z, 0.16, y - 0.2, y + h + 0.1, 'cerca'); };
  /** cogumelo de subir: o chapéu é o apoio */
  const cogu = (u, v, e, sem, forma = 2, cor = COR_COGU, y = Y(u, v)) => { const { x, z } = W(u, v), topo = [0.84, 1.0, 0.66][forma] * e, r = [0.34, 0.27, 0.42][forma] * e; p.x = pecas.push(cogumelo(e, sem, cor, mat4(x, y - 0.03, z, sem), RG, { forma, pintas: 7, lados: 9 })); chao.contato(x, z, 0.12 * e, 0.4); solido(x, z, r * 0.92, y + topo * 0.55, y + topo, 'cogumelo', { soApoio: true }); solido(x, z, 0.09 * e, y, y + topo * 0.6, 'cogumelo'); return { x, z, y: y + topo }; };
  const banco = (u, v, g, y = Y(u, v)) => { const { x, z } = W(u, v), M = mat4(x, y, z, g), q = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); q(C(0.24, 0.24, 1.7, 7), mat4(0, 0.42, 0, 0, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.madeira); q(B(1.6, 0.05, 0.34), mat4(0, 0.63, 0), R.madeira, R.palha); for (const s of [-1, 1]) q(C(0.13, 0.16, 0.4, 6), mat4(s * 0.55, 0.15, 0), R.noiteTronco, R.tronco); for (const s of [-0.45, 0.45]) solido(x + cosn(g) * s, z - sen(g) * s, 0.42, y - 0.1, y + 0.66, 'banco'); };
  const placa = (u, v, g, cor = R.madeira) => { const { x, z } = W(u, v), M = mat4(x, Y(u, v), z, g), q = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); q(C(0.05, 0.07, 1.3, 5), mat4(0, 0.6, 0), R.noiteTronco, R.tronco); q(B(0.95, 0.34, 0.06), mat4(0.12, 1.12, 0.05, 0, 1, 1, 1, 0, 0.05), cor, R.palha); q(K(0.24, 0.26, 4), mat4(0.7, 1.15, 0.05, 0, 1, 1, 0.25, 0, -Math.PI / 2), cor, R.palha); for (const k of [-0.18, 0, 0.18, 0.34]) q(B(0.1, 0.07, 0.02), mat4(k, 1.12 + (k > 0.1 ? 0.03 : 0), 0.09), R.escuro); solido(x, z, 0.12, Y(u, v) - 0.2, Y(u, v) + 1.2, 'cerca'); };
  /** casinha de tronco com telhado de folha: porta, janela acesa, chaminé e caixa de correio. A colisão do telhado é o próprio desenho dele */
  const casinha = (x, y, z, fr, telhado, e = 1, caixa = true) => {
    const M = mat4(x, y, z, fr, e), q = (g, m, s, v) => p(g, M.clone().multiply(m), s, v), no = (a, b) => [x + (cosn(fr) * a + sen(fr) * b) * e, z + (-sen(fr) * a + cosn(fr) * b) * e];
    q(C(0.86, 0.98, 1.6, 9), mat4(0, 0.8, 0), R.noiteTronco, R.madeira); for (const h of [0.12, 1.45]) q(C(1.0, 1.02, 0.12, 9), mat4(0, h, 0), R.noiteTronco, R.tronco);
    const t = [q(K(1.35, 0.95, 9), mat4(0, 1.98, 0, 0.2), telhado, telhado), q(K(0.86, 0.95, 9), mat4(0, 2.5, 0, 0.5), telhado, telhado)]; col.telhado(relevoDe(t));
    q(C(0.11, 0.13, 0.7, 6), mat4(-0.55, 2.35, -0.25), R.noitePedra, R.rochedo); q(C(0.17, 0.17, 0.08, 6), mat4(-0.55, 2.7, -0.25), R.noitePedra, R.pedra);
    q(D(0.42, 8), mat4(0, 0.66, 0.99, 0, 1, 1.35, 1, -0.05), R.noiteTronco, R.tronco); q(D(0.34, 8), mat4(0, 0.63, 1.005, 0, 1, 1.35, 1, -0.05), R.preto); q(I(0.05), mat4(0.2, 0.62, 1.03), R.lanterna);
    for (const s of [-1, 1]) { q(B(0.34, 0.34, 0.06), mat4(s * 0.76, 1.0, 0.58, s * 0.92), R.noiteTronco, R.madeira); q(B(0.25, 0.25, 0.08), mat4(s * 0.765, 1.0, 0.585, s * 0.92), R.lanterna); q(B(0.03, 0.27, 0.1), mat4(s * 0.768, 1.0, 0.587, s * 0.92), R.noiteTronco, R.tronco); q(B(0.4, 0.09, 0.14), mat4(s * 0.8, 0.79, 0.61, s * 0.92), R.noiteTronco, R.tronco); for (const k of [-0.1, 0.02, 0.13]) q(I(0.055), mat4(s * 0.82 + k * 0.6, 0.87, 0.63 - s * k * 0.8), k > 0.1 ? R.petala : R.lilas); }
    solido(x, z, 0.94 * e, y - 0.1, y + 1.62 * e, 'casa'); solido(x, z, 0.4 * e, y + 1.5 * e, y + 2.3 * e, 'miolo');
    if (!caixa) return null; const [cx, cz] = no(1.35, 0.95), por = (g, m, s, v) => p(g, m, s, v); p(B(0.1, 0.9, 0.1), mat4(cx, y + 0.45, cz), R.noiteTronco, R.madeira); p(B(0.42, 0.34, 0.56), mat4(cx, y + 1.05, cz, fr), R.caixa); EN.caixaDeCorreio(EN.local(por, cx, y + 1.05, cz, fr), 0.42, 0.34, 0.56, R.noiteTronco, R.madeira); solido(cx, cz, 0.3, y, y + 1.2, 'caixa'); return { x: cx, y, z: cz };
  };

  // ── as doze gigantes: a mesma receita das antigas, com copas de vários tamanhos ──
  const G = Object.fromEntries(GIGANTES.map((a) => [a.id, a])), centro = (id) => (G[id] ? { ...W(G[id].u, G[id].v), chao: G[id].y, R: G[id].R } : { x: arv[id].x, z: arv[id].z, chao: arv[id].chao, R: 3.3 });
  const rumosDe = (id) => PONTES_MATA.filter((q) => q.includes(id)).map((q) => { const a = centro(id), b = centro(q[0] === id ? q[1] : q[0]); return Math.atan2(b.z - a.z, b.x - a.x); });
  for (const a of GIGANTES) {
    const { x, z } = W(a.u, a.v), y = alt(x, z) - 0.2, topo = a.y - 0.22, h = topo - y, RC = a.R, rumos = rumosDe(a.id), giro = sorte() * 6; a.x = x; a.z = z; a.chao = a.y; a.rumos = [...rumos];
    p(C(a.r * 0.85, a.r * 1.3, h + 0.4, 9), mat4(x, y + h / 2, z, giro), R.noiteTronco, R.tronco); raizes(x, z, 6, a.r * 1.05, 2.0, 0.46); chao.folhas(x, z, a.r + 3.4, true); chao.contato(x, z, a.r * 1.25, 0.6);
    for (let k = 0; k < 3; k++) p(C(a.r * 0.94, a.r * 0.98, 0.25, 9), mat4(x, y + 2.3 + k * 2.7 + sorte(), z, sorte() * 6), R.noiteFolha, R.musgo);
    p(C(RC + 0.1, RC * 0.8, 0.55, 13), mat4(x, topo - 0.05, z), R.noiteCopa, R.copaViva); p(C(a.r * 0.75, a.r * 0.9, 0.3, 9), mat4(x, topo + 0.12, z, sorte() * 6), R.noiteTronco, R.tronco);
    const livre = (an, f) => !rumos.some((r) => Math.abs(volta(an - r)) < f);
    for (let k = 0; k < 5; k++) { const an = k * 1.257 + a.u; if (!livre(an, 0.36)) continue; const d0 = RC * 0.84, d = d0 + 0.8 + sorte() * 1.3, hy = topo + 5 + sorte() * 2.4; tora(V(x + cosn(an) * d0, topo, z + sen(an) * d0), V(x + cosn(an) * d, hy, z + sen(an) * d), 0.24, 0.1, R.noiteTronco, R.tronco, 5); p(I(1.8 + sorte() * 0.8), mat4(x + cosn(an) * d, hy, z + sen(an) * d, sorte() * 6, 1, 0.65, 1), R.noiteCopa, R.copaViva); }
    for (let k = 0; k < 7; k++) { const an = k * 0.9 + sorte() * 0.5, cx = x + cosn(an) * (RC + 0.2), cz = z + sen(an) * (RC + 0.2), L = 1.5 + sorte() * 3; p(B(0.05, L, 0.05), mat4(cx, topo - 0.4 - L / 2, cz), R.noiteFolha, R.musgo); p(I(0.09), mat4(cx, topo - 0.45 - L, cz), R.brilho, R.lanterna); }
    solido(x, z, a.r * 0.95, y - 0.5, topo, 'arvore', { casca: { n: 9, giro, y0: y - 0.2, y1: y + h + 0.2, r0: a.r * 1.3, r1: a.r * 0.85 } }); solido(x, z, RC, topo - 0.35, a.y, 'copa', { soApoio: true });
    const kTop = Math.floor((h - 1.0 - 1.3) / 1.25 - 1e-6); if (a.escada) rumos.push(kTop * 1.15 + a.u);   // a abertura em cima da escadinha
    const n = Math.round(RC * 5.45), aberto = 0.42 * 3.3 / RC; for (let k = 0; k < n; k++) { const an = k / n * PI2; if (!livre(an, aberto)) continue; const px = x + cosn(an) * (RC - 0.15), pz = z + sen(an) * (RC - 0.15); p(I(0.66 + sorte() * 0.2), mat4(px, topo + 0.75, pz, sorte() * 6, 1, 1.05, 1), R.noiteCopa, R.copaViva); solido(px, pz, 0.45, topo - 0.3, topo + 1.55, 'mureta'); }
    if (a.escada) for (let k = 0, hy = 1.3; hy < h - 1.0; k++, hy += 1.25) { const an = k * 1.15 + a.u, d = a.r * 0.95 + 0.42, px = x + cosn(an) * d, pz = z + sen(an) * d; p(C(0.6, 0.38, 0.16, 7), mat4(px, y + hy, pz, -an, 1, 1, 0.75), R.cogumelo); solido(px, pz, 0.5, y + hy - 0.15, y + hy + 0.08, 'orelha', { soApoio: true }); }
  }
  /** um lugar em cima da copa: rumo e distância */
  const naCopa = (id, an, d) => ({ x: G[id].x + cosn(an) * d, z: G[id].z + sen(an) * d, y: G[id].y }), folgado = (id) => { const r = G[id].rumos.concat(G[id].escada ? [Math.floor((G[id].y - 0.22 - (alt(G[id].x, G[id].z) - 0.2) - 2.3) / 1.25 - 1e-6) * 1.15 + G[id].u] : []); let m = [-1, 0]; for (let k = 0; k < 72; k++) { const an = k / 72 * PI2, f = Math.min(...r.map((q) => Math.abs(volta(an - q)))); if (f > m[0]) m = [f, an]; } return m[1]; };   // o rumo mais longe das pontes e da escada

  // ── as pontes das duas voltas ──
  const linhas = [];
  for (const [ia, ib] of PONTES_MATA) {
    const A = centro(ia), Z = centro(ib), dx = Z.x - A.x, dz = Z.z - A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(ux, uz), x0 = A.x + ux * (A.R - 0.5), z0 = A.z + uz * (A.R - 0.5), comp = L - A.R - Z.R + 1, n = Math.ceil(comp / 0.42), arco = Math.min(0.9, 0.03 * comp + 0.1); linhas.push([[A.x - 400, A.z], [Z.x - 400, Z.z]]);
    for (let k = 0; k <= n; k++) {
      const f = k / n, px = x0 + ux * comp * f, pz = z0 + uz * comp * f, topo = A.chao + (Z.chao - A.chao) * f - arco * sen(Math.PI * f); p(B(1.2, 0.1, 0.36), mat4(px, topo - 0.05, pz, ry + (sorte() - 0.5) * 0.08), R.noiteTronco, R.madeira); solido(px, pz, 0.52, topo - 0.6, topo, 'ponte', { soApoio: true });
      if (k % 2 === 0) for (const s of [-1, 1]) p(B(0.05, 0.05, comp / n * 2 + 0.05), mat4(px + uz * s * 0.66, topo + 0.55, pz - ux * s * 0.66, ry), R.noiteFolha, R.musgo);
      if (k % 4 === 0) for (const s of [-1, 1]) p(B(0.06, 0.6, 0.06), mat4(px + uz * s * 0.66, topo + 0.25, pz - ux * s * 0.66, ry), R.noiteTronco, R.tronco);
      if (k % 8 === 4) p(I(0.09), mat4(px + uz * 0.66, topo + 0.42, pz - ux * 0.66), R.brilho, R.lanterna);
    }
    pontes.push({ a: ia, b: ib, nova: true, meio: { x: (A.x + Z.x) / 2, z: (A.z + Z.z) / 2, y: (A.chao + Z.chao) / 2 - arco } });
  }
  const daPonte = (u, v) => Math.min(...linhas.map(([a, b]) => noSegmento(u, v, a, b)));

  // ── placas nas quatro passagens e luzes pelos caminhos ──
  for (const [u, v, g] of [[-27.4, -13.6, 2.3], [-27.6, 17.8, 3.5], [28.6, -13.3, 0.9], [25.9, 20.3, -0.6]]) placa(u, v, g);
  for (const [u, v] of [[-33.5, -21.2], [-44, -30], [-34, 26.6], [-38.8, 40.6], [36.4, -16.4], [47.4, -26], [34.6, 32], [-63.6, -11], [-56, 7], [-59.2, 20], [68, -9.6], [58.2, 6], [64.6, 17]]) poste(u, v);

  // ── Clareira da Lua: o círculo de pedras com a lua no chão, a escada de cogumelos e o toco do observatório ──
  {
    const { u, v } = LUA, { x, z } = W(u, v), y = Y(u, v);
    p(C(3.9, 4.1, 0.5, 18), mat4(x, y - 0.02, z), R.rochedoSombra, R.rochedo); p(C(3.5, 3.5, 0.06, 18), mat4(x, y + 0.24, z), R.noitePedra, R.rochedoClaro); solido(x, z, 3.95, y - 0.4, y + 0.25, 'pedra', { soApoio: true });
    { const f = new THREE.Shape(); f.absarc(0, 0, 2.2, 0.75, PI2 - 0.75, false); f.absarc(1.15, 0, 1.72, PI2 - 1.05, 1.05, true); p(new THREE.ShapeGeometry(f, 9), mat4(x - 0.3, y + 0.285, z, 0.6, 1, 1, 1, -Math.PI / 2), R.lanterna); for (const [a, d] of [[0.9, 1.7], [2.1, 2.7], [4.4, 2.75], [5.3, 1.3]]) p(D(0.17, 5), mat4(x + cosn(a) * d, y + 0.286, z + sen(a) * d, a, 1, 1, 1, -Math.PI / 2), R.pinta); }
    lugar.pedrasDaLua = [];
    for (let k = 0; k < 8; k++) {   // o círculo: cada pedra tem um sinal que acende quando a nota passa
      const a = 0.35 + k * 0.785, d = 7.2, pu = u + cosn(a) * d, pv = v + sen(a) * d, q = W(pu, pv), h = 2.1 + (k * 37 % 5) * 0.28, by = Y(pu, pv), g = Math.atan2(x - q.x, z - q.z), M = mat4(q.x, by, q.z, g);
      p(C(0.42, 0.62, h, 5), M.clone().multiply(mat4(0, h / 2 - 0.15, 0, 0.3, 1.25, 1, 0.72, 0.03)), R.noitePedra, R.rochedo); p(C(0.24, 0.43, 0.3, 5), M.clone().multiply(mat4(0, h - 0.02, 0, 0.3, 1.25, 1, 0.72)), R.noitePedra, R.rochedoClaro); p(I(0.4), M.clone().multiply(mat4(0.45, 0.02, 0.2, k, 1.2, 0.5, 1)), R.noiteMusgo, R.musgoPedra);
      solido(q.x, q.z, 0.6, by - 0.3, by + h, 'pedra'); chao.contato(q.x, q.z, 0.6, 0.4); lugar.pedrasDaLua.push({ x: q.x, y: by + h * 0.58, z: q.z, g, sino: [262, 294, 330, 392, 440, 523, 587, 659][k] });
    }
    // a escada de cogumelos: quatro degraus até o chapéu mais alto da clareira
    const E = [[8.5, 6.5, 1.35, 2], [10.2, 8, 1.7, 0], [11.9, 6.6, 2.35, 0], [12.6, 4.1, 3.3, 0], [10.6, 1.6, 4.5, 0]]; E.forEach(([du, dv, e, f], k) => { lugar.topoLua = cogu(u - du + 0, v + dv - 12, e, 610 + k, f, k % 2 ? COR_COGU2 : COR_COGU); });
    // o observatório: toco largo com degraus em volta, tablado, telhadinho e o banco do telescópio
    const ou = u + 9.5, ov = v - 11.2, o = W(ou, ov), oy = Y(ou, ov), H = 2.2; lugar.obs = { ...o, y: oy + H }; p(C(2.7, 3.2, H + 0.4, 11), mat4(o.x, oy + H / 2 - 0.2, o.z), R.noiteTronco, R.tronco); p(C(2.85, 2.85, 0.14, 11), mat4(o.x, oy + H - 0.05, o.z), R.noiteTronco, R.madeira); p(C(2.3, 2.3, 0.05, 11), mat4(o.x, oy + H + 0.02, o.z), R.madeira, R.palha); solido(o.x, o.z, 2.8, oy - 0.4, oy + H + 0.04, 'pedra'); raizes(o.x, o.z, 5, 2.7, 1.5, 0.5); chao.contato(o.x, o.z, 3, 0.5);
    for (let k = 0; k < 4; k++) { const a = 2.55 - k * 0.27, d = 3.45, sx = o.x + cosn(a) * d, sz = o.z + sen(a) * d, h = 0.44 * (k + 1); p(C(0.62, 0.55, h + 0.3, 7), mat4(sx, oy + h / 2 - 0.15, sz, k), R.noiteTronco, R.tronco); p(C(0.6, 0.6, 0.05, 7), mat4(sx, oy + h + 0.01, sz, k), R.madeira, R.palha); solido(sx, sz, 0.6, oy - 0.3, oy + h + 0.03, 'pedra'); }
    for (let k = 0; k < 9; k++) { const a = -2.5 + k * 0.5; if (k > 7) continue; const sx = o.x + cosn(a) * 2.6, sz = o.z + sen(a) * 2.6; p(B(0.09, 0.62, 0.09), mat4(sx, oy + H + 0.3, sz), R.noiteTronco, R.tronco); if (k < 7) { const b = a + 0.5; tora(V(sx, oy + H + 0.56, sz), V(o.x + cosn(b) * 2.6, oy + H + 0.56, o.z + sen(b) * 2.6), 0.04, 0.04, R.noiteTronco, R.madeira, 4); } solido(sx, sz, 0.2, oy + H, oy + H + 0.65, 'cerca'); }
    for (const [a, d, e] of [[0.6, 1.9, 0], [-1.1, 1.95, 1]]) { const sx = o.x + cosn(a) * d, sz = o.z + sen(a) * d, y0 = oy + H; if (e) { p(B(0.7, 0.5, 0.45), mat4(sx, y0 + 0.25, sz, 0.5), R.noiteTronco, R.madeira); for (let k = 0; k < 3; k++) p(C(0.045, 0.045, 0.55, 5), mat4(sx, y0 + 0.55 + (k > 1 ? 0.08 : 0), sz + (k - 0.5) * (k > 1 ? 0 : 0.1), 0.5, 1, 1, 1, 0, Math.PI / 2), R.flBranca); solido(sx, sz, 0.35, y0, y0 + 0.52, 'caixa'); } else { p(C(0.34, 0.4, 0.4, 7), mat4(sx, y0 + 0.2, sz), R.noiteTronco, R.tronco); p(C(0.36, 0.36, 0.1, 7), mat4(sx, y0 + 0.43, sz), R.lilas, R.petala); solido(sx, sz, 0.36, y0, y0 + 0.48, 'banco'); } }
    { const M = mat4(o.x - 0.75, oy + H + 0.04, o.z + 0.95, -0.7), q = (a, m, s, t) => p(a, M.clone().multiply(m), s, t), D0 = mat4(0, 1.12, 0, 0, 1, 1, 1, 0.95); for (const a of [0.3, 2.4, 4.5]) q(C(0.035, 0.05, 1.12, 5), mat4(sen(a) * 0.24, 0.52, cosn(a) * 0.24, a, 1, 1, 1, -0.4), R.noiteTronco, R.madeira); q(I(0.12), mat4(0, 1.05, 0), R.noitePedra, R.lanterna); q(C(0.2, 0.17, 1.0, 9), D0.clone().multiply(mat4(0, 0.38, 0)), R.noitePedra, R.lilas); q(C(0.235, 0.235, 0.12, 9), D0.clone().multiply(mat4(0, 0.88, 0)), R.lanterna, R.lanterna); q(C(0.17, 0.17, 0.02, 9), D0.clone().multiply(mat4(0, 0.945, 0)), R.brilho, R.brilho); q(C(0.11, 0.13, 0.45, 8), D0.clone().multiply(mat4(0, -0.32, 0)), R.noitePedra, R.bandeira); q(C(0.05, 0.05, 0.42, 6), D0.clone().multiply(mat4(0, 0.35, 0.2)), R.noitePedra, R.madeira); solido(o.x - 0.75, o.z + 0.95, 0.4, oy + H, oy + H + 1.5, 'cerca'); }
    lugar.luana = { x: o.x + 0.35, y: oy + H + 0.04, z: o.z + 0.55, rumo: 2.3 };
    potes.por({ ...o, x: o.x + cosn(-1.5) * 2.6, z: o.z + sen(-1.5) * 2.6, y: oy + H + 0.95, r: 0.27, aceso: true });
    banco(u - 6.4, v + 13, 2.6); banco(u + 11.6, v + 9.3, 3.9); for (const [du, dv, e] of [[-14.2, -7, 1.3], [-15.3, -5, 0.8], [3, -15.6, 1.1], [14.8, -4.5, 1.2], [-5.5, 16.3, 0.9], [-13.5, 9.5, 1]]) pedra(u + du, v + dv, e);
    // tronco oco caído: passa-se por dentro e por cima
    tronco(u - 2.5, v + 14.5, 0.4);
  }
  /** tora caída com cogumelos na casca */
  function tronco(u, v, g, L = 4.2, r = 0.5) { const { x, z } = W(u, v), y = Y(u, v); p(C(r, r * 1.1, L, 8), mat4(x, y + r * 0.72, z, g, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.tronco); for (const s of [-1, 1]) p(C(r * 0.8, r * 0.8, 0.04, 8), mat4(x + cosn(g) * s * L * 0.502, y + r * 0.72, z - sen(g) * s * L * 0.502, g, 1, 1, 1, 0, Math.PI / 2), R.madeira, R.palha); for (let k = 0; k < 5; k++) { const d = -L * 0.4 + k * L * 0.2; p(new THREE.SphereGeometry(0.13 + (k % 3) * 0.03, 6, 3, 0, PI2, 0, Math.PI / 2), mat4(x + cosn(g) * d, y + r * 1.66, z - sen(g) * d, 0, 1, 0.6, 1), R.brilho, R.cogumelo); } p(B(1.1, 0.06, r), mat4(x + cosn(g) * 0.7, y + r * 1.7, z - sen(g) * 0.7, g), R.noiteFolha, R.musgo); const n = Math.ceil(L / 1.1); for (let k = 0; k < n; k++) { const d = -L / 2 + (k + 0.5) * L / n; solido(x + cosn(g) * d, z - sen(g) * d, r * 1.05, y - 0.2, y + r * 1.72, 'tronco', { perfil: { rt: 0.1, ro: r * 0.7, rb: r, qo: 0.12, qb: 0.45 } }); } chao.contato(x, z, r, 0.6); }

  // ── Bosque das Raízes: o toco da Raiz-Mãe, com arcos de raiz que se atravessa por baixo e se sobe por cima ──
  {
    const { u, v } = RAIZES, mu = u - 3, mv = v + 4.5, m = W(mu, mv), y = Y(mu, mv), H = 5.6; lugar.mae = { ...m, y: y + H };
    p(C(2.7, 3.7, H, 12), mat4(m.x, y + H / 2 - 0.1, m.z), R.noiteTronco, R.tronco); p(C(2.72, 2.72, 0.1, 12), mat4(m.x, y + H - 0.03, m.z), R.noiteTronco, R.madeira); for (const [r, c] of [[2.3, R.palha], [1.75, R.madeira], [1.2, R.palha], [0.6, R.madeira]]) p(C(r, r, 0.03, 12), mat4(m.x + 0.1, y + H + 0.04 + (2.3 - r) * 0.012, m.z - 0.05), R.noiteTronco, c);
    for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.2; if (k === 4) continue; p(K(0.55, 1.5 + (k % 3) * 0.5, 4), mat4(m.x + cosn(a) * 2.6, y + H + 0.25, m.z + sen(a) * 2.6, -a, 1, 1, 0.6), R.noiteTronco, R.tronco); solido(m.x + cosn(a) * 2.6, m.z + sen(a) * 2.6, 0.36, y + H - 0.4, y + H + 0.75, 'mureta'); }
    solido(m.x, m.z, 2.95, y - 0.5, y + H + 0.06, 'pedra'); chao.contato(m.x, m.z, 3.7, 0.8);
    for (let k = 0; k < 3; k++) p(C(3.3 - k * 0.24, 3.36 - k * 0.24, 0.3, 12), mat4(m.x, y + 1.2 + k * 1.5, m.z, k), R.noiteFolha, R.musgo);
    { const a = -0.45, d = 3.42; p(D(0.95, 9), mat4(m.x + cosn(a) * d, y + 1.0, m.z + sen(a) * d, Math.PI / 2 - a, 1, 1.3, 1, -0.17), R.noiteTronco, R.madeira); p(D(0.78, 9), mat4(m.x + cosn(a) * (d + 0.03), y + 0.98, m.z + sen(a) * (d + 0.03), Math.PI / 2 - a, 1, 1.3, 1, -0.17), R.preto); lugar.eco = { x: m.x + cosn(a) * 4, y, z: m.z + sen(a) * 4 }; }   // a boca do toco: a nota volta lá do fundo
    // arcos: [rumo, onde encosta no chão, altura do lombo, de onde sai]. O primeiro é a rampa que leva ao alto do toco (chega na única abertura)
    lugar.rampa = []; const abertura = 4 * 0.698 + 0.2;
    for (const [a, d1, alto, sai, r0, rampa] of [[abertura, 13.2, 0, H - 0.05, 0.62, 1], [-1.35, 12.5, 4.6, 3.2, 0.6], [0.35, 11, 4.4, 3.4, 0.55], [1.55, 9.5, 3.6, 2.8, 0.5], [-2.45, 10.5, 4, 3, 0.52]]) {
      const N = 14, L = []; for (let k = 0; k <= N; k++) { const f = k / N, an = a + (rampa ? 0.5 : 0.24) * f * f * (rampa ? 1 : sen(a * 7) > 0 ? 1 : -1), d = 2.5 + (d1 - 2.5) * f, x = m.x + cosn(an) * d, z = m.z + sen(an) * d, g = alt(x, z), topo = rampa ? y + H + 0.02 + (g + 0.15 - y - H) * Math.pow(f, 1.12) : g + (sai + y - g) * (1 - f) + (alto - sai * 0.5) * 4 * f * (1 - f) * 0.62 - (f === 1 ? 0.5 : 0), r = r0 * (1 - 0.35 * f); L.push({ x, z, topo, r }); }
      for (let k = 0; k < N; k++) { const A = L[k], Z = L[k + 1]; tora(V(A.x, A.topo - A.r, A.z), V(Z.x, Z.topo - Z.r, Z.z), A.r, Z.r, R.noiteTronco, R.tronco, 7); if (k % 3 === 1) p(I(A.r * 0.9), mat4(A.x, A.topo - 0.12, A.z, k, 1.2, 0.3, 1.2), R.noiteFolha, R.musgo); if (!rampa && k % 4 === 2) { const l = 0.7 + sorte() * 0.8; p(K(0.05, l, 3), mat4(A.x, A.topo - A.r * 2 - l / 2 + 0.05, A.z, 0, 1, 1, 1, Math.PI), R.noiteTronco, R.tronco); }
        const M = Math.ceil(Math.hypot(Z.x - A.x, Z.z - A.z, Z.topo - A.topo) / 0.32); for (let i = 0; i < M; i++) { const f = i / M, t = A.topo + (Z.topo - A.topo) * f; solido(A.x + (Z.x - A.x) * f, A.z + (Z.z - A.z) * f, A.r * 0.86, t - A.r * 1.6, t, 'raiz', { soApoio: true }); } }
      if (rampa) lugar.rampa = L; else { const F = L.at(-1); chao.contato(F.x, F.z, 0.5, 0.5); }
    }
    // a casa da toupeira: montinho de terra com porta redonda, chaminé e lampião
    const cu = u + 8.5, cv = v - 9.5, c = W(cu, cv), cy = Y(cu, cv), g = Math.atan2(u - 2 - cu, v - cv), q = (a, k, s, t) => p(a, mat4(c.x, cy, c.z, g).multiply(k), s, t), mt = q(new THREE.SphereGeometry(2.5, 12, 5, 0, PI2, 0, Math.PI / 2), mat4(0, -0.15, 0, 0, 1, 0.82, 1), R.barrancoNoite, R.barranco); col.telhado(relevoDe([mt])); solido(c.x, c.z, 1.7, cy - 0.4, cy + 1.25, 'pedra');
    q(new THREE.SphereGeometry(2.56, 10, 3, 0, PI2, 0, 0.75), mat4(0, -0.15, 0, 0.3, 1, 0.83, 1), R.noiteFolha, R.musgo); q(C(0.95, 0.95, 0.5, 10), mat4(0, 0.75, 2.12, 0, 1, 1, 1, Math.PI / 2), R.noiteTronco, R.tronco); q(D(0.8, 10), mat4(0, 0.75, 2.385), R.noiteTronco, R.madeira); for (const k of [-0.4, 0, 0.4]) q(B(0.04, 1.4 - Math.abs(k) * 0.9, 0.03), mat4(k, 0.75, 2.4), R.noiteTronco, R.tronco); q(I(0.07), mat4(0.5, 0.75, 2.44), R.lanterna); q(C(0.17, 0.2, 0.9, 6), mat4(-0.8, 2.1, -0.4), R.noitePedra, R.rochedo); q(C(0.25, 0.25, 0.1, 6), mat4(-0.8, 2.55, -0.4), R.noitePedra, R.pedra); q(D(0.3, 8), mat4(1.55, 0.95, 1.72, 0.72, 1, 1, 1, -0.32), R.noiteTronco, R.madeira); q(D(0.22, 8), mat4(1.57, 0.96, 1.745, 0.72, 1, 1, 1, -0.32), R.lanterna);
    lugar.toupeira = { x: c.x + sen(g) * 4 + cosn(g) * 1.2, z: c.z + cosn(g) * 4 - sen(g) * 1.2, rumo: g }; poste(cu + sen(g) * 2.6 - cosn(g) * 1.9, cv + cosn(g) * 2.6 + sen(g) * 1.9, 1.5);
    for (const [du, dv, s] of [[13.2, 1.5, 0.8], [11, 4.2, 0.6], [-9, -11.5, 0.75], [4.2, -14, 0.6]]) { const o = W(u + du, v + dv), oy = Y(u + du, v + dv), g2 = p(K(1.15 * s, 0.9 * s, 8), mat4(o.x, oy + 0.35 * s, o.z, du), R.barrancoNoite, R.barranco); p(C(0.36 * s, 0.36 * s, 0.05, 7), mat4(o.x, oy + 0.72 * s, o.z), R.preto); col.telhado(relevoDe([g2])); chao.contato(o.x, o.z, 0.9 * s, 0.5); }   // montinhos de terra
    cogu(u + 14, v + 7.5, 1.5, 640, 2); cogu(u + 15.2, v + 5.6, 1.0, 641, 0, COR_COGU2); cogu(u - 15, v - 5, 1.7, 642, 2, COR_COGU2); cogu(u - 13.8, v - 7, 1.1, 643, 1); banco(u + 3.6, v - 8, 0.4); tronco(u - 6.5, v - 9.6, 1.1); for (const [du, dv, e] of [[16, -2, 1.1], [-16.5, 1, 1.2], [9, 14.4, 1], [-13, 12.6, 1.3], [2.6, 17, 0.8]]) pedra(u + du, v + dv, e);
  }

  // ── Lagoa dos Reflexos: água parada, o trapiche, a ilhota do chorão e as folhas de passagem ──
  {
    const { ilha: IL, nivel } = AGUA, i = W(IL.u, IL.v), iy = Y(IL.u, IL.v); lugar.ilhota = { ...i, y: iy };
    // o chorão
    const t = W(IL.u + 1.1, IL.v - 1.1), ty = alt(t.x, t.z), A = [V(t.x, ty - 0.2, t.z), V(t.x + 0.25, ty + 1.6, t.z - 0.1), V(t.x - 0.1, ty + 3.2, t.z + 0.2), V(t.x - 0.5, ty + 4.6, t.z + 0.5)]; for (let k = 0; k < 3; k++) tora(A[k], A[k + 1], 0.5 - k * 0.1, 0.4 - k * 0.1, R.noiteTronco, R.tronco, 7); raizes(t.x, t.z, 5, 0.4, 1.1, 0.3); solido(t.x, t.z, 0.46, ty - 0.3, ty + 4, 'tronco');
    for (const [dx, dy, dz, r] of [[-0.6, 5, 0.6, 1.9], [0.8, 4.7, -0.6, 1.5], [-1.9, 4.5, -0.4, 1.4], [0.3, 4.4, 1.9, 1.4]]) p(I(r), mat4(t.x + dx, ty + dy, t.z + dz, r * 5, 1, 0.62, 1), R.noiteCopa, R.copaViva);
    for (let k = 0; k < 26; k++) { const a = k * 0.2417 + sorte() * 0.1, d = 2.3 + sorte() * 0.7, x = t.x - 0.4 + cosn(a) * d, z = t.z + 0.4 + sen(a) * d, l = 1.6 + sorte() * 1.6; p(K(0.16, l, 3), mat4(x, ty + 4.4 - l / 2, z, -a, 1, 1, 0.45, Math.PI), k % 3 ? R.noiteCopa : R.noiteFolha, k % 3 ? R.copaViva : R.musgo); }
    // o pedestal da flor de lótus que abre para a nota
    const f = W(IL.u - 1.2, IL.v + 1.1), fy = alt(f.x, f.z); p(C(0.55, 0.7, 0.5, 8), mat4(f.x, fy + 0.15, f.z), R.noitePedra, R.rochedo); p(C(0.62, 0.62, 0.08, 8), mat4(f.x, fy + 0.42, f.z), R.noitePedra, R.rochedoClaro); solido(f.x, f.z, 0.62, fy - 0.2, fy + 0.46, 'pedra'); lugar.lotus = { ...f, y: fy + 0.46 };
    // trapiche: tábuas, estacas, lampiões e o barquinho amarrado
    const du = 62, v0 = -20.4, v1 = -29.4, ty2 = 0.18; for (let v = v0; v >= v1; v -= 0.4) { const q = W(du, v); p(B(2.3, 0.09, 0.35), mat4(q.x, ty2 - 0.045, q.z, (sorte() - 0.5) * 0.05), R.noiteTronco, R.madeira); } for (const s of [-1, 1]) { const a = W(du + s * 0.95, (v0 + v1) / 2); p(B(0.14, 0.14, v0 - v1 + 0.3), mat4(a.x, ty2 - 0.16, a.z), R.noiteTronco, R.tronco); for (let v = v0 - 0.6; v >= v1 - 0.1; v -= 2.05) { const q = W(du + s * 1.12, v), b = Y(du + s * 1.12, v); p(C(0.11, 0.13, ty2 + 0.65 - b, 6), mat4(q.x, (ty2 + 0.45 + b) / 2, q.z), R.noiteTronco, R.tronco); p(C(0.14, 0.14, 0.06, 6), mat4(q.x, ty2 + 0.58, q.z), R.madeira, R.palha); solido(q.x, q.z, 0.17, b, ty2 + 0.6, 'cerca'); } }
    for (let v = v0 + 0.3; v >= v1; v -= 0.62) for (const s of [-0.58, 0, 0.58]) { const q = W(du + s, v); solido(q.x, q.z, 0.56, ty2 - 0.6, ty2, 'ponte', { soApoio: true }); } lugar.trapiche = { ...W(du, v1 + 0.6), y: ty2 };
    for (const v of [v0 - 0.2, v1 + 0.2]) poste(du - 1.35, v, 1.6, v > -22 ? Y(du - 1.35, v) : ty2 - 0.3, true);
    { const b = W(du + 2.6, -26.4), q = (g, m, s, t) => p(g, mat4(b.x, nivel, b.z, 0.12).multiply(m), s, t); q(new THREE.SphereGeometry(0.95, 10, 4, 0, PI2, Math.PI / 2, Math.PI / 2), mat4(0, 0.36, 0, 0, 0.75, 0.62, 1.5), R.noiteFolha, R.lirio); q(T(0.95, 0.05, 14), mat4(0, 0.37, 0, 0, 0.75, 1.5, 1, Math.PI / 2), R.noiteTronco, R.palha); q(C(0.6, 0.6, 0.04, 10), mat4(0, 0.13, 0, 0, 0.9, 1, 1.8), R.noiteTronco, R.madeira); q(B(1.15, 0.06, 0.28), mat4(0, 0.34, 0.1), R.madeira, R.palha); q(C(0.03, 0.03, 1.7, 5), mat4(0.2, 0.46, 0.2, 0.5, 1, 1, 1, Math.PI / 2 - 0.12), R.noiteTronco, R.madeira); for (const s of [-0.35, 0, 0.35]) solido(b.x, b.z + s * 2.2, 0.62, nivel - 0.4, nivel + 0.34, 'barco'); }
    // folhas de passagem entre o trapiche e a ilhota, e outras só para enfeitar
    lugar.folhas = [[62.2, -31.1, 0.95], [63.6, -32.9, 0.9], [52.4, -33, 1.05], [54.2, -41.8, 0.9], [69.6, -31.4, 1.0], [71.2, -40.6, 1.1], [58.4, -29.4, 0.8], [66.8, -44.2, 0.85]].map(([u, v, r]) => ({ ...W(u, v), r }));
    // a casa do pescador: ninho-gaveta na barranca, com poleiro (ele pousa nele)
    const cu = 55.4, cv = -20.2, cy = Y(cu, cv); casinha(...Object.values(W(cu, cv)).toSpliced(1, 0, cy), Math.atan2(4.5, -4), R.brilho, 1.15, true); const po = W(58.7, -21.9), py = alt(po.x, po.z); p(C(0.09, 0.13, 1.1, 6), mat4(po.x, py + 0.5, po.z), R.noiteTronco, R.tronco); p(C(0.07, 0.07, 0.9, 6), mat4(po.x, py + 1.05, po.z, 0.7, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.madeira); lugar.poleiro = { ...po, y: py + 1.12 }; solido(po.x, po.z, 0.3, py - 0.2, py + 1.1, 'cerca');
    for (let k = 0; k < 40; k++) {   // taboas em tufos na margem, longe do trapiche e da vista da ilhota
      const a = k * 0.157 + sorte() * 0.08; let r = 9; const pu = () => AGUA.u + cosn(a) * r, pv = () => AGUA.v + sen(a) * r; while (r < 20 && Y(pu(), pv()) < nivel - 0.14) r += 0.15; const u = pu(), v = pv(); if (Math.abs(u - du) < 5 && v > -30 || k % 5 === 4) continue; const { x, z } = W(u, v);
      for (let j = 0; j < 4; j++) { const b = j * 1.7 + k, h = 0.9 + sorte() * 0.8, bx = x + cosn(b) * 0.24, bz = z + sen(b) * 0.24, m = mat4(bx, alt(bx, bz) - 0.05, bz, b, 1, 1, 1, 0.09); if (j < 2) taboaParada((g, q, c) => p(g, q, { [R.junco]: R.noiteFolha, [R.taboa]: R.noiteTronco }[c] ?? c, c), m, h, { e: 0.8 }); else p(C(0.006, 0.03, h, 3), m.clone().multiply(mat4(0, h / 2, 0)), R.noiteFolha, R.junco); }
    }
    banco(70.5, -20.6, 3.3); banco(45.6, -29.8, 1.9); for (const [u, v, e] of [[46.4, -41.6, 1.1], [75.2, -26, 1.2], [77.6, -38, 0.9], [51.4, -50.6, 1], [67, -53.6, 1.2], [44.2, -36.6, 0.7]]) pedra(u, v, e); cogu(73.6, -22.6, 1.5, 660, 2); cogu(48, -23.4, 1.3, 661, 0, COR_COGU2); tronco(56, -52.2, 0.25);
  }
  // a água
  const gA = (() => { const pos = [], pf = [], n = AGUA.nivel, e = 1.15, U = 16.5; const F = (u, v) => n - Y(u, v), Q = []; for (let a = -U; a < U; a += e) for (let b = -U; b < U; b += e) { const u = AGUA.u + a, v = AGUA.v + b; if (daLagoa(u + e / 2, v + e / 2) > 2.6) continue; Q.push([[u, v], [u, v + e], [u + e, v + e]], [[u, v], [u + e, v + e], [u + e, v]]); } for (const t of Q) { const f = t.map(([u, v]) => F(u, v)); if (Math.max(...f) < 0.02) continue; t.forEach(([u, v], k) => { pos.push(u - AGUA.u, 0, v - AGUA.v); pf.push(f[k]); }); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aProf', new THREE.Float32BufferAttribute(pf, 1)); g.setAttribute('aVel', new THREE.BufferAttribute(new Float32Array(pf.length), 1)); return g; })();
  const mAgua = new THREE.Mesh(gA, materialAgua({ rasa: 0.8 })); { const c = W(AGUA.u, AGUA.v); mAgua.position.set(c.x, AGUA.nivel, c.z); } mAgua.renderOrder = 1; mAgua.name = 'lagoa'; cena.add(mAgua);

  // ── Vila das Copas: as casas nas quatro gigantes da vila, a feirinha e a roda da fogueira embaixo ──
  {
    const { u, v } = VILA; lugar.vila = {};
    const casa = (id, da, d, cor, e, caixa) => { const an = folgado(id) + da, q = naCopa(id, an, d), fr = Math.atan2(G[id].x - q.x, G[id].z - q.z); return { ...q, an, fr, caixa: casinha(q.x, q.y, q.z, fr, cor, e, caixa) }; };
    lugar.vila.mico = casa('e3', 0, 2.75, R.flVermelha, 1.15, true); casa('e4', -0.62, 2.75, R.lilas, 0.92, false); casa('e4', 0.62, 2.75, R.petala, 0.92, false); casa('e5', 0, 2.2, R.copaViva, 0.95, false); { const an = folgado('w3'); const q = naCopa('w3', an, 2.4); casinha(q.x, q.y, q.z, Math.atan2(G.w3.x - q.x, G.w3.z - q.z), R.brilho, 0.95, false); }
    // o sino da vila, na copa da entrada
    { const an = folgado('e2'), q = naCopa('e2', an, 2.3), y = q.y, g = Math.atan2(G.e2.x - q.x, G.e2.z - q.z), M = mat4(q.x, y, q.z, g), k = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); for (const s of [-1, 1]) { k(C(0.1, 0.14, 2.6, 6), mat4(s * 0.85, 1.3, 0), R.noiteTronco, R.tronco); k(B(0.09, 0.09, 0.8), mat4(s * 0.58, 2.2, 0, Math.PI / 2, 1, 1, 1, -0.8 * s), R.noiteTronco, R.madeira); solido(q.x + cosn(g) * s * 0.85, q.z - sen(g) * s * 0.85, 0.2, y, y + 2.6, 'cerca'); } k(C(0.1, 0.1, 2.3, 6), mat4(0, 2.55, 0, 0, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.tronco); const t = [k(B(2.5, 0.07, 0.8), mat4(0, 2.86, 0.3, 0, 1, 1, 1, 0.55), R.flVermelha), k(B(2.5, 0.07, 0.8), mat4(0, 2.86, -0.3, 0, 1, 1, 1, -0.55), R.flVermelha)]; col.telhado(relevoDe(t)); lugar.sino = { x: q.x, y: y + 2.5, z: q.z, g }; }
    // luneta e banco no mirante da w2, rede e cartaz na w5
    { const an = folgado('w2'), q = naCopa('w2', an, 2.4); const M = mat4(q.x, q.y, q.z, Math.PI / 2 - an), k = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); for (const a of [0, 2.1, 4.2]) k(C(0.03, 0.05, 1.1, 4), mat4(sen(a) * 0.2, 0.5, cosn(a) * 0.2, a, 1, 1, 1, -0.33), R.noiteTronco, R.madeira); k(C(0.09, 0.14, 0.95, 8), mat4(0, 1.18, 0.12, 0, 1, 1, 1, 1.3), R.noitePedra, R.bandeira); k(C(0.16, 0.16, 0.08, 8), mat4(0, 1.31, 0.58, 0, 1, 1, 1, 1.3), R.lanterna); solido(q.x, q.z, 0.3, q.y, q.y + 1.2, 'cerca'); }
    // embaixo: a roda da fogueira de vaga-lumes e três barracas
    const f = [u - 7.5, v - 7.5], F = W(...f), fy = Y(...f); lugar.fogueira = { ...F, y: fy }; for (let k = 0; k < 9; k++) { const a = k * 0.698; p(I(0.27), mat4(F.x + cosn(a) * 0.95, fy + 0.1, F.z + sen(a) * 0.95, k, 1.1, 0.75, 0.9), R.noitePedra, R.rochedo); } for (let k = 0; k < 5; k++) { const a = k * 1.257; tora(V(F.x + cosn(a) * 0.62, fy + 0.02, F.z + sen(a) * 0.62), V(F.x - cosn(a) * 0.05, fy + 0.72, F.z - sen(a) * 0.05), 0.1, 0.07, R.noiteTronco, R.tronco, 5); } solido(F.x, F.z, 0.75, fy - 0.2, fy + 0.6, 'pedra'); potes.por({ x: F.x, y: fy + 0.95, z: F.z, r: 0.42, aceso: true });
    for (let k = 0; k < 4; k++) { const a = 0.6 + k * 1.571; banco(f[0] + cosn(a) * 3.1, f[1] + sen(a) * 3.1, Math.PI / 2 - a); }
    for (const [k, [bu, bv, cor, c2]] of [[u + 9.5, v + 4.6, R.flVermelha, R.flBranca], [u - 10, v + 8, R.petala, R.flBranca], [u - 1.5, v + 14.5, R.bandeira, R.flBranca]].entries()) {
      const o = W(bu, bv), y = Y(bu, bv), g = Math.atan2(u - bu, v - bv), M = mat4(o.x, y, o.z, g), q = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); q(B(2.4, 0.85, 0.8), mat4(0, 0.4, 0.2), R.noiteTronco, R.madeira); q(B(2.6, 0.09, 1.0), mat4(0, 0.87, 0.2), R.madeira, R.palha); for (const s of [-1, 1]) for (const d of [-0.7, 0.62]) q(C(0.06, 0.07, 2.4, 5), mat4(s * 1.2, 1.15, d), R.noiteTronco, R.tronco); const T0 = []; for (let j = 0; j < 6; j++) T0.push(q(B(0.46, 0.07, 1.9), mat4(-1.15 + j * 0.46, 2.4, 0, 0, 1, 1, 1, 0.24), j % 2 ? c2 : cor)); for (let j = 0; j < 6; j++) q(K(0.23, 0.26, 3), mat4(-1.15 + j * 0.46, 2.06, 0.93, 0, 1, 1, 0.2, Math.PI), j % 2 ? c2 : cor); col.telhado(relevoDe(T0));
      for (let j = 0; j < 6; j++) { const X = -0.95 + j * 0.38; if (k === 0) q(I(0.13), mat4(X, 1.02, 0.2 + (j % 2) * 0.2, j), j % 3 ? R.flVermelha : R.lanterna); else if (k === 1) { q(C(0.1, 0.07, 0.16, 6), mat4(X, 0.99, 0.25), R.noiteTronco, R.tronco); q(I(0.1), mat4(X, 1.15, 0.25, j), [R.lilas, R.brilho, R.petala][j % 3]); } else { q(B(0.28, 0.2, 0.05), mat4(X, 1.03, 0.25, 0.1 * (j - 3), 1, 1, 1, -0.4), j % 2 ? R.flBranca : R.papelRosa); q(I(0.03), mat4(X, 1.06, 0.29), R.flVermelha); } }
      for (const s of [-0.8, 0, 0.8]) solido(o.x + cosn(g) * s + sen(g) * 0.2, o.z - sen(g) * s + cosn(g) * 0.2, 0.55, y - 0.2, y + 0.92, 'barraca'); q(B(0.6, 0.5, 0.5), mat4(1.75, 0.22, 0.3, 0.4), R.noiteTronco, R.madeira); solido(o.x + cosn(g) * 1.75 + sen(g) * 0.3, o.z - sen(g) * 1.75 + cosn(g) * 0.3, 0.38, y - 0.1, y + 0.47, 'caixote');
    }
    // varais de luz entre as gigantes, por cima da feira
    for (const [a, b] of [['e2', 'e3'], ['e3', 'e4']]) { const A = G[a], Z = G[b], n = 16, pt = (k) => { const f = k / n; return V(A.x + (Z.x - A.x) * f + 2.2 * sen(Math.PI * f), 6.6 - 1.6 * sen(Math.PI * f), A.z + (Z.z - A.z) * f + 1.6 * sen(Math.PI * f)); }; for (let k = 0; k < n; k++) { const s = pt(k), e = pt(k + 1); tora(s, e, 0.018, 0.018, R.escuro, R.escuro, 3); if (k % 2) p(I(0.13), mat4(s.x, s.y - 0.16, s.z, k), [R.lanterna, R.petala, R.brilho][k % 3]); } }
    for (const [du, dv, e] of [[15.5, -4, 1.1], [-15, 1.5, 1], [6, -16, 1.2], [13.4, 11.4, 0.9]]) pedra(u + du, v + dv, e); cogu(u - 13.6, v - 4.4, 1.4, 670, 2); tronco(u + 4.4, v - 12.2, 0.9);
  }

  // ── os dois recantos escondidos: o clube dos sapinhos (oeste) e o posto do correio antigo (leste) ──
  {
    const c = W(CLUBE.u, CLUBE.v), y = Y(CLUBE.u, CLUBE.v); lugar.clube = { ...c, y }; p(C(0.55, 0.42, 0.5, 8), mat4(c.x - 0.6, y + 0.25, c.z), R.noiteTronco, R.tronco); p(C(0.6, 0.6, 0.06, 8), mat4(c.x - 0.6, y + 0.52, c.z), R.madeira, R.palha); solido(c.x - 0.6, c.z, 0.58, y - 0.1, y + 0.55, 'banco');
    for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.78, x = c.x - 0.6 + cosn(a) * 1.25, z = c.z + sen(a) * 1.25; pecas.push(cogumelo(0.85, 690 + k, k % 2 ? COR_COGU2 : COR_COGU, mat4(x, y - 0.02, z, k), RG, { forma: 2, pintas: 4 })); solido(x, z, 0.3, y - 0.1, y + 0.5, 'banco'); }
    for (let k = 0; k < 5; k++) p(B(0.2, 0.015, 0.14), mat4(c.x - 0.6 + cosn(k * 1.3) * 0.3, y + 0.562 + k * 0.002, c.z + sen(k * 1.3) * 0.3, k), k % 2 ? R.papelRosa : R.flBranca); const b = [c.x - 3.2, c.z]; p(B(0.1, 1.5, 0.1), mat4(b[0], y + 0.7, b[1] - 0.8), R.noiteTronco, R.tronco); p(B(0.1, 1.5, 0.1), mat4(b[0], y + 0.7, b[1] + 0.8), R.noiteTronco, R.tronco); p(B(0.07, 0.8, 1.9), mat4(b[0], y + 1.2, b[1]), R.noiteTronco, R.madeira); for (let k = 0; k < 4; k++) p(B(0.03, 0.24, 0.3), mat4(b[0] + 0.05, y + 1.2 + (k % 2) * 0.12, b[1] - 0.6 + k * 0.4, 0, 1, 1, 1, 0.1 * (k - 2)), [R.papelAmar, R.papelRosa, R.papelAzul, R.papelBranco][k]); solido(b[0], b[1], 0.8, y - 0.2, y + 1.6, 'cerca'); potes.por({ x: c.x - 0.6, y: y + 0.82, z: c.z, r: 0.2, aceso: true });
  }
  {
    const c = W(TOCA.u + 1.4, TOCA.v), y = Y(TOCA.u + 1.4, TOCA.v), g = -Math.PI / 2, M = mat4(c.x, y, c.z, g), q = (a, m, s, t) => p(a, M.clone().multiply(m), s, t); lugar.posto = { x: c.x - 1.9, y, z: c.z };   // um balcão de correio engolido pelo musgo
    q(B(2.4, 1.0, 0.7), mat4(0, 0.45, 0, 0, 1, 1, 1, 0, 0.03), R.noiteTronco, R.madeira); q(B(2.7, 0.1, 0.9), mat4(0, 0.98, 0, 0, 1, 1, 1, 0, 0.03), R.noiteTronco, R.palha); for (const s of [-1, 1]) q(C(0.08, 0.1, 2.5, 6), mat4(s * 1.2, 1.2, -0.25, 0, 1, 1, 1, 0, s * 0.04), R.noiteTronco, R.tronco); const t = [q(B(3.1, 0.1, 1.7), mat4(0, 2.5, 0.1, 0, 1, 1, 1, 0.2, 0.05), R.telhado)]; col.telhado(relevoDe(t)); q(B(1.7, 0.42, 0.07), mat4(0, 2.12, 0.72, 0, 1, 1, 1, 0, -0.06), R.madeira, R.palha); q(B(0.36, 0.24, 0.03), mat4(0, 2.12, 0.77, 0, 1, 1, 1, 0, -0.06), R.flBranca); q(I(0.05), mat4(0, 2.12, 0.8), R.flVermelha);
    for (let k = 0; k < 6; k++) q(I(0.34 + (k % 3) * 0.1), mat4(-1.2 + k * 0.5, k % 2 ? 1.02 : 0.08, k % 2 ? -0.2 : 0.42, k, 1.2, 0.4, 1), R.noiteFolha, R.musgo); for (let k = 0; k < 9; k++) q(B(0.24, 0.03, 0.16), mat4(0.5 + (k % 3) * 0.12, 1.06 + k * 0.03, 0.05, k * 0.4), k % 4 ? R.flBranca : R.papelAmar); q(C(0.09, 0.12, 0.12, 6), mat4(-0.6, 1.1, 0.1), R.telhado); q(K(0.05, 0.2, 5), mat4(-0.6, 1.26, 0.1), R.noiteTronco, R.tronco);
    for (const s of [-0.85, 0, 0.85]) solido(c.x, c.z + s, 0.45, y - 0.2, y + 1.05, 'barraca'); potes.por({ x: c.x - 0.3, y: y + 1.3, z: c.z + 0.95, r: 0.2, aceso: true });
    // a pilha de pedras do outro lado: três pulos até o alto
    const s = W(TOCA.u - 0.6, TOCA.v - 3.1), sy = Y(TOCA.u - 0.6, TOCA.v - 3.1); let t0 = sy - 0.2; for (const [dx, dz, r, h] of [[0, 0, 1.25, 1.25], [0.15, -0.1, 0.9, 1.0], [-0.05, 0.05, 0.65, 0.8]]) { p(C(r * 0.85, r, h, 7), mat4(s.x + dx, t0 + h / 2, s.z + dz, r * 9), R.noitePedra, R.pedra); solido(s.x + dx, s.z + dz, r * 0.95, t0 - 0.3, t0 + h, 'pedra'); t0 += h - 0.05; } const l = W(TOCA.u - 2.6, TOCA.v - 2.5), ly = alt(l.x, l.z); p(C(0.62, 0.75, 1, 7), mat4(l.x, ly + 0.3, l.z, 1), R.noitePedra, R.pedra); solido(l.x, l.z, 0.7, ly - 0.3, ly + 0.8, 'pedra'); lugar.pilha = { ...s, y: t0 + 0.05 };
  }

  // ── chão vivo: vai para as mesmas listas do miolo (nenhum desenho a mais) ──
  const tem = (u, v, f) => { const { x, z } = W(u, v), y = alt(x, z); return col.perto(x, z).some((o) => !o.soApoio && Math.hypot(o.x - x, o.z - z) < o.r + f && o.base < y + 1.5); };
  const solto = (u, v, f, trilha = 1.1) => { if (Math.hypot(u, v) < 31.5) return false; const m = naMata(u, v); if (m > 1.1 || doCaminho(u, v) < trilha) return false; if (u > 40 && v < -15 && Y(u, v) < AGUA.nivel + 0.12) return false; if (Math.hypot(u - LUA.u, v - LUA.v) < 4.6) return false; if (Math.abs(u - 62) < 1.7 && v < -19 && v > -31) return false; return !tem(u, v, f); };
  const ONDE = [...LUGARES.map((a) => [a.u, a.v, a.r + 1]), [-60, 2, 17], [62, 0, 17], [-41, -25, 9], [-35, 30, 11], [42, -18, 10], [36, 33, 9], [CLUBE.u, CLUBE.v, 5], [TOCA.u, TOCA.v, 5]], peso = ONDE.map((o) => o[2] ** 2), soma = peso.reduce((a, b) => a + b, 0);
  const lance = () => { let q = sorte() * soma, k = 0; while (q > peso[k]) q -= peso[k++]; const [u, v, r] = ONDE[k], a = sorte() * PI2, d = Math.sqrt(sorte()) * r; return [u + cosn(a) * d, v + sen(a) * d]; };
  const mancha = (u, v) => sen(u * 0.31 + 2) * cosn(v * 0.27) + 0.6 * sen(u * 0.13 - v * 0.19) + (sorte() - 0.5) * 0.7;
  const por = (l, n, f, trilha, conf) => { for (let k = 0; k < n * 5 && l.length < n; k++) { const [u, v] = lance(), o = solto(u, v, f, trilha) && conf(u, v); if (o) l.push({ ...W(u, v), ry: sorte() * PI2, ...o }); } };
  por(plantas.tufo, 5200, 0.25, 1.05, (u, v) => mancha(u, v) > 0.1 && { s: 0.6 + sorte() * 0.65, h: 0.7 + sorte() * 0.7 }); por(plantas.samambaia, 620, 0.45, 1.5, (u, v) => (naMata(u, v) > -3 || sorte() < 0.2) && { s: 0.7 + sorte() * 0.8 });
  for (const l of plantas.flor) por(l, 300, 0.35, 1.2, (u, v) => (Math.hypot(u - LUA.u, v - LUA.v) < 21 || sorte() < 0.45) && { s: 0.7 + sorte() * 0.8 }); plantas.cogu.forEach((l, k) => { let fam = null; for (let i = 0; i < 2600 && l.length < 330 - k * 110; i++) { if (!fam || sorte() < 0.26) { const [u, v] = lance(); fam = solto(u, v, 0.45, 1.4) ? [u, v] : null; } if (!fam) continue; const a = sorte() * PI2, d = sorte() * 0.75; l.push({ ...W(fam[0] + cosn(a) * d, fam[1] + sen(a) * d), ry: a, s: 0.4 + sorte() ** 3 * 1.7, h: 0.85 + sorte() * 0.4 }); } });
  for (let k = 0; k < 1300; k++) { const a = GIGANTES[k % 12], an = sorte() * PI2, r = a.r * 1.4 + Math.sqrt(sorte()) * 3.8, u = a.u + cosn(an) * r, v = a.v + sen(an) * r; if (naMata(u, v) < 0.6) plantas.folha.push({ ...W(u, v), ry: an, s: 0.7 + sorte() * 0.8 }); }

  /** o tronco do anel antigo só some nas passagens, nos pés das gigantes e embaixo das pontes novas */
  const cabeTronco = (u, v, r) => naMata(u, v) > r * 0.6 + 0.9 && daPonte(u, v) > r + 1.6;
  /** a floresta fechada em volta de tudo: troncos altos, copas densas e o mato que tapa o vão entre eles */
  function montar(anel) {
    const S = 5, F = rng(8181), postos = [...anel];
    for (let i = -21; i <= 21; i++) for (let j = -21; j <= 21; j++) {
      const u = i * S + (j % 2 ? 2.5 : 0) + (F() - 0.5) * 2.4, v = j * S * 0.9 + (F() - 0.5) * 2.4, q = [F(), F(), F(), F(), F(), F()], r = Math.hypot(u, v), m = naMata(u, v), dp = daPonte(u, v); if (r > BORDA + 3 || m < 1.5 || m > 12.5 || Math.abs(u) < 5 && v > 26 && v < 44) continue;
      const { x, z } = W(u, v), g = alt(x, z);
      if (m > 2 && dp > 2.6 && !postos.some((a) => Math.hypot(a[0] - u, a[1] - v) < 3.4)) {
        postos.push([u, v]); const h = (dp < 7 ? 18.5 : 13.5) + q[0] * 6 - g * 0.35, R0 = 0.7 + q[1] * 0.55, alto = g - 0.5 + h; p(C(R0 * 0.65, R0 * 1.2, h, 6, true), mat4(x, g - 0.5 + h / 2, z, q[2] * 6), R.noiteTronco, R.tronco); if (m < 6) solido(x, z, R0, g - 1, alto, 'tronco');
        for (let k = 0; k < 2; k++) p(I(2.9 + q[3 + k] * 1.5), mat4(x + (q[k] - 0.5) * 3.2, alto + (k ? 1.1 : -0.7), z + (q[k + 2] - 0.5) * 3.2, q[k] * 6, 1, 0.62, 1), R.noiteCopa, R.copaViva);
      }
      if (m > 2.2 && m < 8.5) { const perto = dp < 4.2, e = perto ? 1.1 : 2.3 + q[5] * 0.9, y = g + (perto ? 0.1 : 1.2 + q[4] * 1.4); if (!perto || y + 1 < 9.3) p(I(e), mat4(x + 1.6, y, z - 1.2, q[2] * 6, 1.1, 0.95, 1.1), q[3] > 0.5 ? R.noiteCopa : R.noiteFolha, q[3] > 0.5 ? R.copaViva : R.musgo); }   // mato alto
    }
  }

  // ── o que a mata tapa não é desenhado: de cada lugar da câmera, um raio até o quadrado conta quantos metros de mata fechada ele atravessa ──
  const M2 = 2, N2 = 106, denso = new Uint8Array(N2 * N2); for (let j = 0; j < N2; j++) for (let i = 0; i < N2; i++) { const u = -106 + (i + 0.5) * M2, v = -106 + (j + 0.5) * M2; denso[j * N2 + i] = naMata(u, v) > 2.8 && daPonte(u, v) > 2.4 ? 1 : 0; }
  const tapa = (u, v, a, b, lim) => { const L = Math.hypot(a - u, b - v), n = Math.ceil(L / M2); let s = 0; for (let k = 1; k < n; k++) { const f = k / n, i = (u + (a - u) * f + 106) >> 1, j = (v + (b - v) * f + 106) >> 1; if (i >= 0 && j >= 0 && i < N2 && j < N2 && denso[j * N2 + i] && ++s * M2 >= lim) return true; } return false; };
  const est = { cu: 1e9, cv: 0, alto: false, vez: 0, ligado: true };
  /** o quadrado de meio lado m em volta de (u, v) está todo atrás da mata? Antes da primeira olhada a câmera ainda não tem lugar
   *  (1e9) e cada raio andaria meio bilhão de passos: o jogo congelava dezenas de segundos ao entrar */
  const escondido = (u, v, m) => { if (!est.ligado || !est.vez) return false; const lim = est.alto ? 14 : 8; if (Math.hypot(u - est.cu, v - est.cv) < m * 2.2 + 8) return false; for (const [a, b] of [[0, 0], [-m, -m], [m, -m], [-m, m], [m, m]]) if (!tapa(est.cu, est.cv, u + a, v + b, lim)) return false; return true; };
  const olhar = (cam) => { const u = cam.position.x - 400, v = cam.position.z, alto = cam.position.y > 8.5; if (Math.hypot(u - est.cu, v - est.cv) < 1.5 && alto === est.alto && est.foi === est.ligado) return false; est.cu = u; est.cv = v; est.alto = alto; est.foi = est.ligado; est.vez++; return true; };
  const celas = new Uint8Array(676);   // os mesmos quadrados de 8 m do recorte das plantas
  function esconder(malhao, recorte, noAlto) {
    const L = malhao.blocos.map((t) => ({ t, u: (t.caixa.min.x + t.caixa.max.x) / 2 - 400, v: (t.caixa.min.z + t.caixa.max.z) / 2, m: Math.max(t.caixa.max.x - t.caixa.min.x, t.caixa.max.z - t.caixa.min.z) / 2 }));
    mata.atualizarVista = (cam) => { if (!olhar(cam)) return false; noAlto(est.alto); for (const q of L) q.t.coberto = escondido(q.u, q.v, q.m); mAgua.visible = !escondido(AGUA.u, AGUA.v, 9); for (let k = 0; k < 676; k++) celas[k] = escondido(-98 + (k % 26) * 8, -98 + Math.floor(k / 26) * 8, 4) ? 1 : 0; return true; };
    recorte.tapado = (x, z) => celas[Math.floor((z + 102) / 8) * 26 + Math.floor((x - 298) / 8)];
  }
  const superficie = (x, z) => { const u = x - 400; return u > 40 && z < -15 && z > -56 && daLagoa(u, z) < 2.2 ? AGUA.nivel : -99; };
  /** as folhas da Lagoa: apoio e desenho (mata-vivos.js) saem daqui */
  const lirios = lugar.folhas.map((f, i) => ({ x: f.x, z: f.z, y: AGUA.nivel + 0.05, r: f.r, visivel: true, gira: i * 2.1 }));
  const mata = { lirios, lugar, G, plantas, montar, cabeTronco, esconder, escondido, est, superficie, naCopa, folgado, denso, atualizarVista: () => false };
  return mata;
}
