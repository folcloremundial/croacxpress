// Rota do Moinho (Fase 3): o que ficou lá no alto do Vale, visível desde o primeiro dia e só alcançável por quem voltou da Serra dos Ecos com a
// Língua-Gancho e o Arremesso de Carta. Quatro argolas, a sacada do Moinho com o quartinho do moleiro, o andar de cima do Correio Antigo com a sala do
// primeiro carteiro e duas caixas distantes. Até o fim da história da Serra as argolas ficam recolhidas, as caixas pregadas (tudo cinzento) e as duas
// portas trancadas. Tudo opcional, fora do caminho das cartas; cair dali não machuca. A parte parada (madeira, pedra, móveis) mora em marcos.js.
import * as THREE from 'three';
import { criarGancho } from './serra-gancho.js';
import { criarArremesso } from './serra-arremesso.js';
import { MARCOS, SACADA, TORRE } from './marcos.js';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { altura, regiao } from './terreno.js';
import { COPAS, NEBLINA } from './altos-nomes.js';

/** moedas: por caixa, por segredo e por fechar a rota inteira. Uma vez cada, sem selo e sem força */
export const PREMIO = { caixa: 6, segredo: 15, rota: 20 };
export const ROTA = [
  { id: 'moleiro', nome: 'O QUARTINHO DO MOLEIRO', rot: 'LER O BILHETE', falas: ['BILHETE: MUDEI PARA PERTO DA PADARIA. O TRIGO CHEGA MAIS QUENTINHO LÁ.', 'BILHETE: DEIXEI O MOINHO RODANDO. O VENTO JÁ SABE O CAMINHO. ASSINADO: O MOLEIRO.', 'CARTEIRO: ENTÃO É POR ISSO QUE NUNCA PAROU! E A CAMINHA AINDA ESTÁ ARRUMADA.'] },
  { id: 'primeiro', nome: 'A SALA DO PRIMEIRO CARTEIRO', rot: 'LER O CADERNO', falas: ['CADERNO: DIA 1. UMA CARTA. ENTREGUEI PULANDO.', 'CADERNO: DIA 2. DUAS CARTAS. ACHO QUE ESSE NEGÓCIO DE CORREIO VAI DAR CERTO.', 'CADERNO: DIA 3. PENDUREI ARGOLAS PELO VALE. UM DIA ALGUÉM DE LÍNGUA COMPRIDA VAI ENTENDER.', 'CARTEIRO: ...ENTENDI, CHEFE. ENTENDI.'] },
];
/** o estado guardado, à prova de jogo salvo estragado */
export function carregarAlto(est, d) {
  const v = d?.f3 ?? {}, l = (a, ids) => (Array.isArray(a) ? ids.filter((i) => a.includes(i)) : []);
  const um = (q, caixas, salas) => ({ caixas: l(q?.caixas, caixas), segredos: l(q?.segredos, salas.map((s) => s.id)), viu: q?.viu === true, tudo: q?.tudo === true });
  est.f3 = { argolas: Math.max(0, Math.floor(+v.argolas) || 0), ...um(v, ['moinho', 'torre'], ROTA), copa: um(v.copa, ['mata', 'seca'], COPAS), neblina: um(v.neblina, ['tronco', 'bruma'], NEBLINA) };   // na raiz, a Rota do Moinho; em copa, a Copa Alta do Bosque; em neblina, o Pântano
}

export function criarValeAlto({ cena, col, part }) {
  const mat = materialMundo(), eventos = [], lugar = Object.fromEntries(['moinho', 'ruina'].map((id) => { const m = MARCOS.find((q) => q.id === id), c = Math.cos(m.ry), s = Math.sin(m.ry), y = altura(m.x, m.z); return [id, { m, y, p: (x, z) => [m.x + c * x + s * z, m.z - s * x + c * z] }]; }));
  const M = lugar.moinho, T = lugar.ruina, sac = M.y + SACADA, tor = T.y + TORRE, em = (q, x, z, h) => [...q.p(x, z), q.y + h];
  const chaoDe = (x, z, y) => Math.max(altura(x, z), col.apoio(x, z, y + 0.1)), bate = (x, y, z) => col.bate(x, z, 0.05, y - 0.1, 0, 0.2, 0.6);
  const comum = { ox: 0, oz: 0, Y: altura, REG: regiao, solo: chaoDe, bate };
  const gancho = criarGancho({ cena, mat, col, part, ilha: () => 0, lugar: { ...comum, lista: [
    { id: 'moinho1', p: em(M, 6.6, -0.2, 3.4), pe: M.p(7.8, 0.6), atalho: true, pousos: [] },
    { id: 'moinho2', p: em(M, 3.9, -4.1, 7.4), pe: [...M.p(2.35, -3.7), sac + 0.5], atalho: true, pousos: [[...M.p(0.9, -4.7), sac]] },
    { id: 'torre1', p: em(T, 5.3, -1.2, 3.4), pe: T.p(6.4, -0.2), atalho: true, pousos: [] },
    { id: 'torre2', p: em(T, 3.7, -4.4, 7.0), pe: [...T.p(2.2, -4.0), tor + 0.5], atalho: true, pousos: [[...T.p(0.4, -4.2), tor]] },
  ] } });
  const arremesso = criarArremesso({ cena, mat, col, part, nivel: () => -99, lugar: { ...comum, lista: [
    { id: 'moinho', p: M.p(-9, -12.5), h: 6, de: M.p(0, -5), acima: 3 },     // o moleiro recebia as cartas sem descer da sacada
    { id: 'torre', p: T.p(11, -7.5), h: 7, de: T.p(1, -4.6), acima: 2.6 },   // e o primeiro carteiro treinava a pontaria da janela
  ] } });

  // ── as duas portas ── tábuas pregadas até o Correio soltar as argolas
  const porta = (q, x, z, y, larg, alt, passa) => {
    const l = [], n = Math.round(larg / 0.42), w = larg / n, [px, pz] = q.p(x, z), P = (g, m, c) => l.push(peca(g, m, c, c, () => regiao(px, pz)));
    for (let i = 0; i < n; i++) P(new THREE.BoxGeometry(w * 0.94, alt, 0.1), mat4(-larg / 2 + (i + 0.5) * w, alt / 2, 0), i % 2 ? R.rochedo : R.rochedoClaro); for (const h of [0.28, 0.74]) P(new THREE.BoxGeometry(larg, 0.14, 0.08), mat4(0, alt * h, -passa * 0.08), R.tabua); P(new THREE.BoxGeometry(0.34, 0.26, 0.05), mat4(0, alt * 0.55, -passa * 0.12), R.flBranca); P(new THREE.BoxGeometry(0.1, 0.1, 0.06), mat4(0, alt * 0.55, -passa * 0.13), R.caixa);
    const m = new THREE.Mesh(juntar(l), mat); m.position.set(px, y, pz); m.rotation.y = q.m.ry; cena.add(m);
    const S = []; for (let i = 0; i < n; i++) { const [sx, sz] = q.p(x - larg / 2 + (i + 0.5) * w, z); S.push(col.adicionar({ x: sx, z: sz, r: w * 0.6, base: y, topo: y + alt, tipo: 'casa' })); } return { m, S, y, alt };
  };
  const portas = [porta(M, 0, -3.45, sac, 2.5, 1.75, 1), porta(T, 0, -5.4, tor, 3.5, 1.6, -1)];
  let aberto = null; const abrir = (v) => { if (v === aberto) return; aberto = v; for (const p of portas) { p.m.visible = !v; for (const s of p.S) { s.base = v ? -999 : p.y; s.topo = v ? -999 : p.y + p.alt; } } };
  const salas = [{ ...ROTA[0], p: M.p(0, -3.1), y: sac }, { ...ROTA[1], p: T.p(-0.5, -6.05), y: tor }];

  const X = {
    id: 'moinho', menu: 'rotaMoinho', nome: 'ROTA DO MOINHO', solta: 'AS ARGOLAS DO VALE SE SOLTARAM! TEM UMA NO MOINHO', gancho, arremesso, eventos, total: 4, get aberto() { return !!aberto; }, sacada: { x: M.p(0, -5)[0], y: sac, z: M.p(0, -5)[1] }, andar: { x: T.p(1, -4.6)[0], y: tor, z: T.p(1, -4.6)[1] }, salas, M, T,
    /** perto da rota, cair não machuca */
    macio: (sapo) => !!aberto && [M, T].some((q) => Math.hypot(sapo.x - q.m.x, sapo.z - q.m.z) < 14),
    /** a sala em que o sapo está */
    sala: (sapo) => (aberto ? salas.find((q) => Math.abs(sapo.y - q.y) < 0.6 && Math.hypot(q.p[0] - sapo.x, q.p[1] - sapo.z) < 1.5) : null) ?? null,
    feitos: (f) => f.caixas.length + f.segredos.length,
    abrir,
  };
  abrir(false); return X;
}
