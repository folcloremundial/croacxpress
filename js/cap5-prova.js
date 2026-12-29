// Capítulo 5, depois do final: a Prova dos Céus. A Dona Cegonha pede três penas douradas espalhadas pelo Mar de Nuvens; quem devolve ganha o cartão dela, a
// roupa de aviador e a Carta Real, que estava lacrada no altar e aponta para o Lago Real (capítulo 6). A corrente que desce até lá já está pronta, com a fita ainda fechada.
// Progresso em est.c5: { prova: (vazia) → penas → feita, penas: [quais], deveP: [prêmios a entregar], cartao, real }. Jogo salvo no fim do capítulo começa a prova sozinho.
import * as THREE from 'three';
import { NINHO } from './terreno.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { fita, malhaDeFitas } from './fitas.js';
import { conquistarPremio } from './economia.js';
import { ALTAR, CINZAS, DOURADAS, FOFAS, PENAS, PORTAL } from './ninho-mapa.js';
import { PROVA } from './cap5-textos.js';

const REG = () => 4, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);
const TORRE = { x: 82, z: -26 }, LONGE = { x: 142, z: -45 };   // onde a corrente some e, na mesma linha, para lá das ilhas novas, onde a torre está (o farol do Lago Real, no horizonte)

export function criarProva(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, S, N, G, dist, livre, chao, depois, perto, estouro, ganharMoedas } = X, Q = {};
  let P = null, tt = 0, paga = 0, abre = null, dica = {}, calma = 0; const _o = new THREE.Object3D();
  const aberta = () => S().etapa === 'fim' && !!S().gancho && !S().deve?.length; Q.aberta = aberta;
  const pega = () => (S().penas ??= []), noMundo = (q) => ({ ...q, x: N().X0 + q.x, z: N().Z0 + q.z });

  function montar() {
    const n = N(), p = (g, m, c) => peca(g, m, c, c, REG), L = []; P = { n };
    // a pena dourada: grande, com o talo claro e a ponta rosada, para se ver de longe
    for (let k = 0; k < 8; k++) { const f = k / 7, w = 0.21 * Math.sin(0.45 + f * 2.35); for (const s of [-1, 1]) L.push(p(B(w, 0.2, 0.05), mat4(0.06 * Math.sin(f * 2.4) + s * w * 0.46, -0.62 + f * 1.3, 0, s * 0.35, 1, 1, 1, 0, s * 0.3), f > 0.8 ? R.lanterna : k % 3 === 1 ? R.casco : R.bandeira)); } L.push(p(B(0.04, 1.7, 0.06), mat4(0.02, -0.08, 0, 0, 1, 1, 1, 0, -0.03), R.nuvemViva));
    P.penas = new THREE.InstancedMesh(juntar(L), n.mat, 3); P.penas.frustumCulled = false;
    P.carta = new THREE.Mesh(juntar([p(B(1.0, 0.09, 0.66), mat4(), R.nuvemViva), p(B(1.04, 0.05, 0.7), mat4(), R.flAmarela), p(K(0.44, 0.02, 3), mat4(0, 0.055, -0.07, Math.PI, 1, 1, 0.62), R.conchaCreme), p(C(0.15, 0.16, 0.06, 10), mat4(0, 0.08, 0.04), R.flVermelha), p(B(0.16, 0.03, 0.04), mat4(0, 0.115, 0.07), R.flAmarela), ...[-0.06, 0, 0.06].map((x) => p(B(0.03, 0.03, x ? 0.07 : 0.1), mat4(x, 0.115, 0.02), R.flAmarela))]), n.mat);
    // a corrente: sai do portão, abre em curva e desce até sumir na direção do farol
    const a = noMundo(PORTAL), dx = Math.sin(PORTAL.g), dz = Math.cos(PORTAL.g), T = { x: n.X0 + TORRE.x, z: n.Z0 + TORRE.z }, eixo = new THREE.CatmullRomCurve3([[a.x + dx * 0.4, 26.1, a.z + dz * 0.4], [a.x + dx * 4, 25.4, a.z + dz * 4], [a.x + dx * 11, 20, a.z + dz * 9], [a.x + (T.x - a.x) * 0.42, 11, a.z + (T.z - a.z) * 0.4], [T.x - 14, -1, T.z + 3]].map((q) => new THREE.Vector3(...q))), pts = eixo.getSpacedPoints(64), tg = pts.map((_, i) => eixo.getTangentAt(i / 64));
    P.forca = { value: 0 }; P.corrente = malhaDeFitas([[0.85, 0], [0.85, 1.57], [0.85, 3.14], [0.85, 4.71], [0.25, 0.7]].map(([r, f]) => fita(pts.map((q, i) => { const t = tg[i], w = f + i * 0.16, m = Math.hypot(t.x, t.z) || 1, lx = -t.z / m, lz = t.x / m, e = r * (0.8 + i / 64 * 1.6); return new THREE.Vector3(q.x + lx * Math.cos(w) * e, q.y + Math.sin(w) * e, q.z + lz * Math.cos(w) * e); }), r > 0.5 ? 0.17 : 1.1)), [0xffec27, 0x29adff], P.forca, 9); P.eixo = pts;
    // o farol: uma torre antiga em cima de uma pedra, com o quarto da luz aceso
    P.torre = new THREE.Mesh(juntar([p(new THREE.DodecahedronGeometry(6), mat4(0, -3, 0, 0.4, 1.3, 0.6, 1.1), R.rochedo), p(C(2.1, 2.9, 13, 10), mat4(0, 5.5, 0), R.rochedoClaro), p(C(2.35, 2.5, 0.7, 10), mat4(0, 2.6, 0), R.pedra), p(C(2.3, 2.3, 0.6, 10), mat4(0, 8.2, 0), R.gota), p(C(2.9, 2.2, 0.9, 10), mat4(0, 12.3, 0), R.pedra), p(C(1.75, 1.75, 2.4, 8), mat4(0, 13.9, 0), R.papelAmar), ...[0, 1, 2, 3, 4, 5].map((k) => p(B(0.28, 2.6, 0.28), mat4(Math.sin(k * 1.047) * 1.85, 13.9, Math.cos(k * 1.047) * 1.85), R.escuro)), p(K(2.9, 3.2, 10), mat4(0, 16.7, 0), R.janela), p(new THREE.SphereGeometry(0.4, 7, 5), mat4(0, 18.5, 0), R.flAmarela), ...[-0.6, 0, 0.6].map((x) => p(K(0.3, x ? 0.8 : 1.2, 4), mat4(x, 18.9 + (x ? 0 : 0.2), 0), R.flAmarela)), p(B(1.1, 2, 0.4), mat4(-2.5, 1, 0.4, 1.5708), R.tronco), ...[4.8, 6.8, 10].map((y) => p(B(0.7, 1, 0.3), mat4(-2.4 + y * 0.03, y, 0, 1.5708), R.flAmarela))]), n.mat);
    P.torre.position.set(n.X0 + LONGE.x, NINHO.mar + 1.5, n.Z0 + LONGE.z); P.torre.scale.setScalar(1.75); n.cena.add(P.penas, P.carta, P.corrente, P.torre);
  }
  const altar = () => ({ x: N().X0 + ALTAR.x, y: ALTAR.y, z: N().Z0 + ALTAR.z }), portal = () => noMundo(PORTAL);
  /** a carta fica no altar até a prova acabar; a corrente e o farol só acendem depois dela */
  const arruma = () => { const c = S(); P.carta.visible = !c.real || !!abre; P.torre.visible = !!c.real; P.corrente.visible = !!c.real; P.forca.value = c.real ? 1 : 0; N().destrancar(aberta()); if (!abre) { const a = altar(); P.carta.position.set(a.x, a.y + 1.27, a.z); P.carta.rotation.set(0, ALTAR.g + Math.PI, 0); P.carta.scale.setScalar(0.85); } };
  Q.entrou = () => { if (P?.n !== N()) montar(); tt = 0; abre = null; paga = 1.2; calma = 0; dica = {}; const c = S(); if (c.prova && !Array.isArray(c.penas)) c.penas = []; P.destrancou = aberta(); arruma(); };
  Q.festa = () => !!abre;

  const comecar = () => { const c = S(); c.prova = 'penas'; c.penas ??= []; salvar(); som.carta(); G().npcs.cegonha.vida.festejar?.(2); falar(PROVA.pede); depois(0.3, () => { som.presente(); avisar('PROVA DOS CÉUS: ACHE AS 3 PENAS DOURADAS', 3.4); }); };
  const entregar = () => { const c = S(); c.prova = 'feita'; c.deveP = ['cartao', 'roupa', 'real', 'moedas']; salvar(); som.presente(); vibrar([20, 40, 60]); estouro(G().npcs.cegonha, [10, 9, 7, 15], 46); G().npcs.cegonha.vida.festejar?.(4); est.stats && (est.stats.entregas = (est.stats.entregas ?? 0) + 1); falar(PROVA.volta); paga = 0.6; };
  /** os prêmios saem um a um e o que falta fica guardado: fechar o jogo no meio não perde nada */
  const passoPremios = (dt) => {
    const c = S(); if (abre) return passoCarta(dt); if (!c.deveP?.length || !livre() || (paga -= dt) > 0) return; const q = c.deveP[0], pago = () => { c.deveP.shift(); if (!c.deveP.length) delete c.deveP; salvar(); }; paga = 2.6;
    if (q === 'cartao') { c.cartao = true; pago(); som.presente(); vibrar([20, 30, 40]); avisar('CARTÃO DA DONA CEGONHA: NOVO NO ÁLBUM!', 3.2); }
    else if (q === 'roupa') { if (!est.teste) conquistarPremio(est, 'aviador'); pago(); som.presente(); estouro({ x: sapo.x, y: sapo.y + 0.9, z: sapo.z }, [12, 10, 7, 4]); falar(PROVA.roupa); avisar('ROUPA NOVA: AVIADOR DOS CÉUS', 3.4); }
    else if (q === 'moedas') { pago(); ganharMoedas(60); }
    else if (q === 'real') { abre = { t: 0, f: 0 }; som.farfalhar(); } else pago();
  };
  /** a Carta Real sai do altar, dá uma volta e para na frente do sapo; aí a corrente e o farol acendem */
  const passoCarta = (dt) => {
    const c = S(), a = altar(), g = abre; g.t += dt; const k = Math.min(1, g.t / 2.4), s = k * k * (3 - 2 * k), r = sapo.rumo, x = sapo.x + Math.sin(r) * 0.9, z = sapo.z + Math.cos(r) * 0.9; P.carta.visible = true; P.carta.position.set(a.x + (x - a.x) * s, a.y + 1.27 + (sapo.y + 1.2 - a.y - 1.27) * s + 1.4 * Math.sin(Math.PI * s), a.z + (z - a.z) * s); P.carta.rotation.set(1.0 * s, ALTAR.g + Math.PI + 6.283 * s + 0.1 * Math.sin(tt * 2), 0); P.carta.scale.setScalar(0.85);
    if (Math.random() < dt * 30) emitir({ x: P.carta.position.x + (Math.random() - 0.5), y: P.carta.position.y, z: P.carta.position.z + (Math.random() - 0.5), vy: -0.3, vida: 0.9, cores: [10, 7, 9], tam: 2 });
    if (g.f === 0 && k >= 1 && livre()) { g.f = 1; som.carta(); vibrar([20, 40, 60]); falar(PROVA.carta); }
    else if (g.f === 1 && livre()) { g.f = 2; g.t = 3; c.real = true; if (c.deveP?.[0] === 'real') c.deveP.shift(); if (!c.deveP?.length) delete c.deveP; salvar(); som.bum(0.3); som.presente(); estouro(portal(), [10, 12, 7], 44); P.torre.visible = P.corrente.visible = true; P.forca.value = 0.03; falar(PROVA.farol); }
    else if (g.f === 2 && livre()) { abre = null; P.carta.visible = false; P.forca.value = 1; avisar('CARTA REAL GUARDADA NA BOLSA', 3.2); depois(3.4, () => avisar('PRÓXIMO DESTINO: O LAGO REAL. SIGA A CORRENTE!', 3.4)); paga = 3.4; }
    if (g.f === 2) P.forca.value = Math.min(1, P.forca.value + dt * 0.7);
  };

  // ── as penas ──
  const onde = (i) => { const q = noMundo(PENAS[i]); if (q.gira) { q.x += Math.sin(tt * 0.9) * q.gira; q.z += Math.cos(tt * 0.9) * q.gira; } q.y += 0.18 * Math.sin(tt * 1.6 + i * 2); return q; };
  const passoPenas = (dt) => {
    const on = S().prova === 'penas'; P.penas.visible = on && pega().length < 3; if (!P.penas.visible) return;
    for (let i = 0; i < 3; i++) { const q = onde(i), tem = pega().includes(i); _o.position.set(q.x, q.y, q.z); _o.rotation.set(0.2, tt * 1.4 + i * 2, 0.35 + 0.12 * Math.sin(tt * 2 + i)); _o.scale.setScalar(tem ? 0 : 1); _o.updateMatrix(); P.penas.setMatrixAt(i, _o.matrix); if (tem) continue;
      if (Math.random() < dt * 12) emitir({ x: q.x + (Math.random() - 0.5) * 1.2, y: q.y + (Math.random() - 0.5) * 1.6, z: q.z + (Math.random() - 0.5) * 1.2, vy: 0.3, vida: 0.9, cores: [10, 7, 9], tam: Math.random() < 0.3 ? 3 : 2 });
      if (!N().volta && !est.trans && Math.hypot(q.x - sapo.x, q.z - sapo.z) < 1.5 && Math.abs(sapo.y + 0.7 - q.y) < 1.25) { pega().push(i); salvar(); const n = pega().length; som.presente(); som.pim?.(1, n * 3); vibrar([20, 30, 50]); estouro(q, [10, 9, 7, 15], 40); avisar(n < 3 ? `PENA DOURADA ${n}/3` : 'AS TRÊS PENAS! LEVE À DONA CEGONHA', 2.8); } }
    P.penas.instanceMatrix.needsUpdate = true;
  };
  /** uma dica curta por tipo de nuvem, na primeira vez que ele chega perto em cada visita */
  const passoDicas = () => {
    if (!livre() || !chao() || est.aviso || N().volta) return; const viu = (S().dicas ??= []), l = [['fofa', FOFAS, 3.4, 'NUVEM FOFA: SEGURE O PULO EM CIMA DELA E SOLTE'], ['dourada', DOURADAS, 5.4, 'NUVEM DOURADA: PISE NELA OU USE A LÍNGUA'], ['cinza', CINZAS.slice(0, 1), 4.2, 'NUVEM CINZA: PISOU, SOME! NÃO PARE']];
    for (const [id, L, r, txt] of l) if (!viu.includes(id) && L.some((q) => Math.hypot(N().X0 + q.x - sapo.x, N().Z0 + q.z - sapo.z) < r && Math.abs(q.y - sapo.y) < 2.6)) { viu.push(id); salvar(); som.toque(); avisar(txt, 3.6); return; }
    const m = N().firme?.ilha; if (/^mar/.test(m) && !S().mar) { S().mar = true; salvar(); som.presente(); avisar('MAR DE NUVENS MOLDÁVEIS', 2.6); }
  };
  Q.passo = (dt) => {
    tt += dt; passoDicas(); passoPenas(dt); const c = S(); { const k = pega().length, a = altar(); if (!c.real && Math.random() < dt * (2 + k * 4) && dist(a) < 26) emitir({ x: a.x + (Math.random() - 0.5) * 1.2, y: a.y + 1.4, z: a.z + (Math.random() - 0.5) * 0.9, vy: 0.5, vida: 1, cores: [10, 7], tam: 2 }); }
    if (P.corrente.visible) { P.torre.rotation.y = 0; if (Math.random() < dt * 16) { const q = P.eixo[Math.random() * 26 | 0], w = Math.random() * 6.283; emitir({ x: q.x + Math.cos(w), y: q.y + Math.sin(w), z: q.z + Math.sin(w), vx: 2.4, vy: -1.6, vz: -0.6, vida: 1.1, cores: [10, 12, 7], tam: 2 }); } }
    if (!aberta()) return; if (!P.destrancou) { P.destrancou = true; N().destrancar(true); }
    if (c.deveP?.length || abre) return passoPremios(dt); if (est.brinca || !livre() || !chao()) { calma = 0; return; } calma += dt;
    if (!c.prova && calma > 1.6 && perto('cegonha', 4)) comecar(); else if (c.prova === 'penas' && pega().length >= 3 && calma > 0.4 && perto('cegonha', 4)) entregar();
  };
  const cegonha = () => { const n = G().npcs.cegonha; return { nome: 'DONA CEGONHA', x: n.x, y: n.y, z: n.z }; };
  Q.alvo = () => { if (!aberta() || abre) return null; const c = S(); if (!c.prova) return cegonha(); if (c.real && !est.c6?.fase) { const p = portal(); return { nome: 'PORTÃO DO LAGO REAL', x: p.x, y: p.y, z: p.z }; } if (c.prova !== 'penas') return null; if (pega().length >= 3) return cegonha(); let m = null, d = 1e9; for (let i = 0; i < 3; i++) if (!pega().includes(i)) { const q = onde(i), e = Math.hypot(q.x - sapo.x, q.z - sapo.z); if (e < d) { d = e; m = q; } } return m && { nome: 'PENA DOURADA', x: m.x, y: m.y, z: m.z }; };
  Q.missao = () => { if (!aberta() || abre) return null; const c = S(), n = pega().length; return !c.prova ? 'A DONA CEGONHA TEM UMA PROVA PARA VOCÊ' : c.real && !est.c6?.fase ? 'DESÇA PELA CORRENTE ATÉ O LAGO REAL' : c.prova !== 'penas' ? null : n < 3 ? `PENAS DOURADAS ${n}/3: NO MAR DE NUVENS` : 'LEVE AS TRÊS PENAS À DONA CEGONHA'; };
  Q.acoes = () => {
    const L = [], c = S(); if (!chao() || abre || Math.abs(sapo.y - ALTAR.y) > 1) return L;
    if (dist(portal()) < 2.3) L.push(c.real ? { rot: 'DESCER AO LAGO REAL', icone: 'gota', cor: 12, f: () => { som.toque(); if (S().desceu) X.irAoLago(); else { S().desceu = true; salvar(); falar(PROVA.portao); depois(0.1, () => X.irAoLago()); } } } : { rot: 'VER O PORTÃO', icone: 'gota', cor: 12, f: () => { som.toque(); falar(PROVA.portaoFechado); } });
    else if (dist(altar()) < 2.3) L.push({ rot: c.real ? 'LER A CARTA REAL' : 'VER O ALTAR', icone: 'carta', cor: 10, f: () => { som.carta(); falar(c.real ? PROVA.ler : c.prova ? PROVA.altarProva : PROVA.altar); } }); return L;
  };
  Q.linhas = () => { const c = S(); return c.prova === 'penas' ? [`PROVA DOS CÉUS: PENAS ${pega().length}/3`] : c.prova === 'feita' ? ['PROVA DOS CÉUS: FEITA! CARTA REAL NA BOLSA'] : []; };
  Q.pecas = () => P; Q.onde = onde; return Q;
}
