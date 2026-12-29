// Copa Alta (Fase 3): o que ficou lá em cima no Bosque dos Vaga-lumes, visível desde a primeira visita e só alcançável por quem voltou da Serra dos Ecos.
// Duas argolas fecham a volta das copas entre o Seu Preguiça e a árvore vizinha, onde nunca houve ponte; três sobem da Anciã até o topo do tronco dela, um
// andar acima de todas as copas, com o escritório do vaga-lume e o ninho das cartas. Até o fim da história da Serra: argolas recolhidas, caixas pregadas
// (tudo cinzento) e as folhas da mureta fechadas. Tudo opcional, fora do caminho das cartas; cair dali não machuca.
import * as THREE from 'three';
import { criarGancho } from './serra-gancho.js';
import { criarArremesso } from './serra-arremesso.js';
import { materialMundo, R } from './material.js';
import { alturaBosque, BOSQUE } from './terreno.js';
import { peca, juntar, mat4, rng } from './geo.js';
import { ABRE, COPAS } from './altos-nomes.js';

export const ANDAR = 11;   // metros da copa da Anciã até o andar novo

export function criarBosqueAlto(bosque) {
  const { cena, col, part, arvores, folhas } = bosque, mat = materialMundo(), sorte = rng(909), REG = () => 4, RAIO = 3.6, pecas = [], P = (g, m, a, b = a) => pecas.push(peca(g, m, a, b, REG));
  const N = arvores['anciã'], piso = N.chao + ANDAR, g = ABRE['anciã'], w = (a, r, an) => [a.u + Math.cos(an) * r, a.v + Math.sin(an) * r], n = (r, an) => w(N, r, an), mundo = ([u, v]) => ({ x: BOSQUE.x + u, z: BOSQUE.z + v });
  const Y = (u, v) => alturaBosque(BOSQUE.x + u, BOSQUE.z + v), B = (...a) => new THREE.BoxGeometry(...a), C = (...a) => new THREE.CylinderGeometry(...a), solido = (uv, r, y0, y1, tipo = 'poste', mais = {}) => col.adicionar({ ...mundo(uv), r, base: y0, topo: y1, tipo, ...mais });

  // ── o tronco da Anciã continua para cima e abre outra copa, com folhas na beirada e uma saída só ──
  // (ele sai de um lado da copa e se inclina até o meio do andar: no centro, taparia a câmera de quem mira a argola)
  { const { x, z } = N, V = [[2.35, -0.6], [2.25, 3.4], [1.5, 7.4], [0.7, ANDAR - 0.3]].map(([r, h]) => { const p = mundo(n(r, -2.2)); return new THREE.Vector3(p.x, N.chao + h, p.z); });
    for (let k = 0; k < 3; k++) { const a = V[k], b = V[k + 1], d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), m = (f) => new THREE.Matrix4().compose(a.clone().lerp(b, f), q, new THREE.Vector3(1, 1, 1)); P(C(0.5 - k * 0.05, 0.56 - k * 0.05, l + 0.25, 8), m(0.5), R.noiteTronco, R.tronco); P(C(0.57 - k * 0.05, 0.6 - k * 0.05, 0.22, 8), m(k ? 0.08 : 0.55), R.noiteFolha, R.musgo); for (let i = 0; i < 4; i++) { const c = a.clone().lerp(b, (i + 0.5) / 4); col.adicionar({ x: c.x, z: c.z, r: 0.48, base: c.y - l / 8 - 0.1, topo: Math.min(c.y + l / 8 + 0.1, piso - 0.5), tipo: 'poste' }); } }
    P(C(RAIO + 0.1, 2.7, 0.6, 12), mat4(x, piso - 0.3, z), R.noiteCopa, R.copaViva); solido([N.u, N.v], RAIO, piso - 0.4, piso, 'copa', { soApoio: true });
    for (let k = 0; k < 5; k++) { const an = g + 0.95 + k * 1.1, p = mundo(n(3.5, an)); P(new THREE.IcosahedronGeometry(1.35 + sorte() * 0.4, 0), mat4(p.x, piso - 0.75, p.z, sorte() * 6, 1, 0.6, 1), R.noiteCopa, R.copaViva); }
    for (let k = 0; k < 20; k++) { const an = g + (k + 0.5) * 0.31416, d = Math.abs(Math.atan2(Math.sin(an - g), Math.cos(an - g))); if (d < 0.5) continue; const p = mundo(n(RAIO - 0.15, an)); P(new THREE.IcosahedronGeometry(0.62 + sorte() * 0.2, 0), mat4(p.x, piso + 0.5, p.z, sorte() * 6), R.noiteCopa, R.copaViva); solido(n(RAIO - 0.15, an), 0.45, piso - 0.3, piso + 1.3, 'mureta'); } }

  // ── o escritório do vaga-lume: um toco oco com chapéu de cogumelo; lá dentro, a mesinha, a luz e as cartas da noite ──
  const oco = n(1.75, g + Math.PI);   // a porta olha para a saída da copa
  { const o = mundo(oco), ry = Math.atan2(Math.cos(g), Math.sin(g)), M = mat4(o.x, piso, o.z, ry), q = (ge, m, a, b = a) => P(ge, M.clone().multiply(m), a, b), p = (x, z) => [oco[0] + Math.cos(ry) * x + Math.sin(ry) * z, oco[1] - Math.sin(ry) * x + Math.cos(ry) * z];
    for (let k = 0; k < 10; k++) { const an = 0.78 + k * (Math.PI * 2 - 1.56) / 9, X = Math.sin(an) * 1.2, Z = Math.cos(an) * 1.2, al = 1.9 + sorte() * 0.25; q(B(0.62, al, 0.26), mat4(X, al / 2 - 0.1, Z, an), k % 2 ? R.tronco : R.madeira); solido(p(X, Z), 0.3, piso, piso + 1.9); }
    q(C(0.5, 1.75, 0.75, 9), mat4(0, 2.35, 0), R.chapeuNoite, R.telhado); q(C(1.72, 1.4, 0.16, 9), mat4(0, 1.93, 0), R.palha); for (const [a, r] of [[0.3, 1.1], [1.7, 1.2], [3.1, 1.05], [4.6, 1.2], [5.6, 0.75]]) q(C(0.16, 0.2, 0.08, 6), mat4(Math.sin(a) * r, 2.42, Math.cos(a) * r, a, 1, 1, 1, 0.5), R.pinta);
    q(B(0.95, 0.08, 0.5), mat4(0, 0.5, -0.62), R.tabua); for (const s of [-1, 1]) q(B(0.08, 0.5, 0.4), mat4(s * 0.38, 0.25, -0.62), R.madeira); solido(p(0, -0.65), 0.42, piso, piso + 0.55);
    q(C(0.1, 0.13, 0.1, 6), mat4(-0.32, 0.59, -0.68), R.telhado); q(new THREE.IcosahedronGeometry(0.15, 0), mat4(-0.32, 0.76, -0.68), R.lanterna); q(B(0.3, 0.05, 0.24), mat4(0.05, 0.57, -0.55, 0.2), R.pinta); q(B(0.05, 0.06, 0.2), mat4(0.05, 0.575, -0.55, 0.2), R.caixa);   // a luz e a agenda aberta
    for (let k = 0; k < 4; k++) q(B(0.26, 0.05, 0.18), mat4(0.36, 0.57 + k * 0.05, -0.7, k * 0.35), R.flBranca); q(B(0.62, 0.42, 0.05), mat4(0.3, 1.25, -1.02, -0.25), R.tabua); for (const [x, y] of [[0.14, 1.34], [0.36, 1.2], [0.46, 1.36]]) q(B(0.13, 0.1, 0.03), mat4(x, y, -0.98 + (x - 0.3) * 0.25, -0.25), R.pinta);   // as cartas do turno e o quadro de recados
    q(C(0.2, 0.16, 0.24, 7), mat4(0.3, 0.12, -0.02), R.cogumelo); q(B(0.34, 0.24, 0.05), mat4(1.0, 1.35, 0.98, 0.78), R.lanterna); }

  // ── o ninho das cartas nunca entregues ──
  const ninho = n(2.25, g + 1.55);
  { const { x, z } = mundo(ninho), q = (ge, m, a, b = a) => P(ge, mat4(x, piso, z).multiply(m), a, b); q(new THREE.TorusGeometry(0.72, 0.2, 5, 11), mat4(0, 0.2, 0, 0, 1, 1, 1, Math.PI / 2), R.palha); q(new THREE.TorusGeometry(0.66, 0.13, 4, 9), mat4(0, 0.4, 0, 0.3, 1, 1, 1, Math.PI / 2), R.palhaPonta); q(C(0.68, 0.55, 0.14, 9), mat4(0, 0.1, 0), R.madeira);
    for (let k = 0; k < 9; k++) { const a = k * 0.7, r = 0.76, m = mat4(Math.sin(a) * r, 0.42 + (k % 3) * 0.04, Math.cos(a) * r, a + (sorte() - 0.5) * 0.7, 1, 1, 1, -0.75 + sorte() * 0.3); q(B(0.42, 0.05, 0.3), m, R.flBranca); q(B(0.1, 0.07, 0.1), m.clone(), R.caixa); }
    for (const [a, c] of [[0, R.brilho], [2.1, R.flBranca], [4.2, R.brilho]]) q(new THREE.IcosahedronGeometry(0.19, 0), mat4(Math.sin(a) * 0.23, 0.32, Math.cos(a) * 0.23, a, 1, 1.25, 1), c); solido(ninho, 0.8, piso, piso + 1.2); }

  // ── argolas e caixas ──
  const S = arvores.preguica, L = arvores.l4, volta = (a, dx, lado) => { const r = ABRE[a.id]; return [a.u + Math.cos(r) * dx - Math.sin(r) * lado, a.v + Math.sin(r) * dx + Math.cos(r) * lado]; }, mastro = (r, an, h, lado) => ({ p: [...n(r, an), N.chao + h], pe: [...n(3.05, an + lado), N.chao] });
  const comum = { ox: BOSQUE.x, oz: BOSQUE.z, Y, REG, solo: (x, z, y) => Math.max(alturaBosque(x, z), col.apoio(x, z, y + 0.1)), bate: (x, y, z) => col.bate(x, z, 0.05, y - 0.1, 0, 0.2, 0.6) };
  const gancho = criarGancho({ cena, mat, col, part, ilha: () => 0, lugar: { ...comum, lista: [
    { id: 'volta1', p: [...volta(S, 6.4, 0), S.chao + 3.1], pe: [...volta(S, 2.9, 1.45), S.chao], atalho: true, pousos: [[...volta(S, 1.7, 0.3), S.chao]] },
    { id: 'volta2', p: [...volta(L, 6.4, 0), L.chao + 3.2], pe: [...volta(L, 2.9, 1.45), L.chao], atalho: true, pousos: [[...volta(L, 2.1, -0.8), L.chao]] },
    { id: 'anciã1', ...mastro(5.2, -0.4, 3.4, -0.5), atalho: true, pousos: [] },
    { id: 'anciã2', ...mastro(5.7, -0.15, 7.6, 0.45), atalho: true, pousos: [] },
    { id: 'anciã3', p: [...n(4.9, -0.5), piso + 2.4], pe: [...n(3.1, -0.95), piso], atalho: true, pousos: [[...n(2.2, g), piso]] },
  ] } });
  const lista = [{ id: 'mata', p: [-16, 18.5], h: 10.6, de: [L.u, L.v], acima: 4 }, { id: 'seca', p: [-29, -5], h: 23.6, de: [N.u, N.v], acima: 5 }];
  // cada caixa mora no alto de um tronco seco, liso demais para as ventosas
  for (const c of lista) { const { x, z } = mundo(c.p), y = Y(...c.p), h = c.h - 0.75; P(C(0.2, 0.36 + h * 0.025, h, 7), mat4(x, y + h / 2 - 0.2, z), R.noiteTronco, R.rochedo); for (let k = 0; k < 3; k++) { const an = k * 2.2 + c.h, yy = y + h * (0.35 + k * 0.2); P(C(0.05, 0.12, 1.3, 5), mat4(x + Math.cos(an) * 0.65, yy + 0.3, z + Math.sin(an) * 0.65, -an, 1, 1, 1, 0, -0.95), R.noiteTronco, R.rochedo); } solido(c.p, 0.6, y - 0.5, y + h * 0.4); }
  const arremesso = criarArremesso({ cena, mat, col, part, nivel: () => -99, lugar: { ...comum, lista } });
  cena.add(new THREE.Mesh(juntar(pecas), mat));

  let aberto = null; const abrir = (v) => { if (v === aberto) return; aberto = v; for (const f of folhas) { f.m.visible = !v; for (const s of f.S) { s.base = v ? -999 : s.y0; s.topo = v ? -999 : s.y1; } } };
  const salas = [{ ...COPAS[0], p: mundo(n(0.95, g + Math.PI)), y: piso }, { ...COPAS[1], p: mundo(n(1.75, g + 1.55)), y: piso }], X = {
    id: 'copa', menu: 'copaAlta', nome: 'COPA ALTA', solta: 'AS ARGOLAS DO BOSQUE SE SOLTARAM! TEM UMA NA ÁRVORE ANCIÃ', gancho, arremesso, salas, total: 4, get aberto() { return !!aberto; }, piso, N: { ...mundo([N.u, N.v]), y: N.chao }, S: { ...mundo([S.u, S.v]), y: S.chao }, L: { ...mundo([L.u, L.v]), y: L.chao }, em: (r, an) => mundo(n(r, an)),
    /** perto das argolas, cair não machuca */
    macio: (s) => { if (!aberto) return false; const u = s.x - BOSQUE.x, v = s.z - BOSQUE.z, f = Math.max(0, Math.min(1, ((u - S.u) * (L.u - S.u) + (v - S.v) * (L.v - S.v)) / ((L.u - S.u) ** 2 + (L.v - S.v) ** 2))); return Math.hypot(u - N.u, v - N.v) < 11 || Math.hypot(u - S.u - (L.u - S.u) * f, v - S.v - (L.v - S.v) * f) < 6; },
    sala: (s) => { if (!aberto || Math.abs(s.y - piso) > 0.6) return null; const d = (q) => Math.hypot(q.p.x - s.x, q.p.z - s.z), q = d(salas[0]) < d(salas[1]) ? salas[0] : salas[1]; return d(q) < 1.25 ? q : null; },
    feitos: (f) => f.caixas.length + f.segredos.length, abrir,
  };
  abrir(false); return X;
}
