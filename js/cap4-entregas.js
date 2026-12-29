// Entregas Especiais da Serra: três encomendas com jeito próprio, opcionais e repetíveis, depois que o capítulo 4 termina.
//   frágil (vasinho da Nina → Dona Alva): queda alta trinca, na terceira trinca quebra · urgente (picolé da Lalá → Seu Bento): contra o relógio ·
//   aérea (carta do Capitão Zum → caixa do Mirante): um carimbo em cada argola da falésia (Língua-Gancho) e o Arremesso de Carta no fim.
// Não deu certo: DE NOVO volta para quem pediu, sem perder nada. O prêmio sai uma vez por entrega.
// Guardado em est.c4.entregas: { feitas: [ids], melhor: segundos do picolé, viu: já foi anunciado }
import * as THREE from 'three';
import { SERRA, alturaUV } from './serra-forma.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';

const SX = SERRA.x, SZ = SERRA.z, REG = () => 4, ARGOLAS = ['falesia1', 'falesia2', 'falesia3'], CAIXA = 'mirante';
export const TEMPO = 32, TRINCAS = 3, QUEDAS = [3.4, 4.6, 7], PREMIO = 18;   // segundos do picolé; trincas até quebrar; metros de queda que dão 1, 2 e 3 trincas
/** quantas trincas uma queda de h metros faz */
export const trincasDe = (h) => QUEDAS.filter((q) => h > q).length;
export const LISTA = [
  { id: 'fragil', rot: 'ENTREGA FRÁGIL', nome: 'VASINHO', cor: 14, de: 'nina', para: 'alva', volta: [68.3, -35.4, 3.14],
    pede: ['NINA: EU TENHO UM VASINHO DE VIDRO. É TRANSPARENTE QUE NEM EU. E MEDROSO QUE NEM EU.', 'CARTEIRO: PARA QUEM?', 'NINA: PARA A DONA ALVA. ELA ESPERA UMA FLOR CRESCER. PRECISA DE UM LUGAR PRA ESPERAR.', 'NINA: DESÇA PELAS POÇAS, DEGRAU POR DEGRAU. QUEDA ALTA FAZ TRINCAR. TOBOGÃ, NEM PENSAR!'], curto: ['NINA: OUTRO VASINHO? DEGRAU POR DEGRAU. EU VOU FECHAR OS OLHOS. NÃO ADIANTA MUITO.'],
    chega: ['CARTEIRO: UM VASINHO DA NINA, INTEIRO!', 'DONA ALVA: OBRIGADA. JÁ POSSO ESPERAR A FLOR SENTADA. MENTIRA. DE PÉ.'], ruim: ['CARTEIRO: VIROU QUEBRA-CABEÇA. VOU PEDIR OUTRO PARA A NINA.'] },
  { id: 'urgente', rot: 'ENTREGA URGENTE', nome: 'PICOLÉ', cor: 12, de: 'lala', para: 'bento', volta: [73.2, 8.6, -1.2],
    pede: ['LALÁ: RÁPIDO, RÁPIDO! É UM PICOLÉ DE AMORA PARA O SEU BENTO!', 'CARTEIRO: ELE PEDIU?', 'LALÁ: PEDIU ONTEM. O DE ONTEM VIROU SUCO.', 'LALÁ: ELE MORA NA GRUTA, ATRÁS DA CACHOEIRA. VOE ANTES QUE DERRETA!'], curto: ['LALÁ: MAIS UM PICOLÉ! ESTE ESTÁ ATÉ SUANDO! CORRE!'],
    chega: ['CARTEIRO: UM PICOLÉ, AINDA EM PÉ!', 'SEU BENTO: QUE BELEZA. DE PONTA-CABEÇA ELE PINGA PARA CIMA. NEM SUJA O CASACO.'], ruim: ['CARTEIRO: DERRETEU. AGORA É SUCO COM PALITO. A LALÁ TEM MAIS NA CAIXA.'] },
  { id: 'aerea', rot: 'ENTREGA AÉREA', nome: 'CARTA AÉREA', cor: 10, de: 'zum', para: null, volta: [-16.2, -27.6, 3.4],
    pede: ['CAPITÃO ZUM: PARCEIRO! CORREIO AÉREO DE VERDADE NÃO TOCA NO CHÃO. SÓ QUE A MINHA ASA ESTÁ DE FOLGA.', 'CARTEIRO: E EU COM ISSO? EU NÃO TENHO ASA.', 'CAPITÃO ZUM: TEM LÍNGUA! PENDURE NAS TRÊS ARGOLAS DA FALÉSIA. CADA UMA CARIMBA A CARTA.', 'CAPITÃO ZUM: DEPOIS, JOGUE NA CAIXA DISTANTE DO MIRANTE. AÉREA DO COMEÇO AO FIM!'], curto: ['CAPITÃO ZUM: MAIS UMA AÉREA! TRÊS ARGOLAS, UM ARREMESSO, NENHUMA RECLAMAÇÃO.'],
    chega: ['CARTEIRO: TRÊS CARIMBOS E UM ARREMESSO. CORREIO AÉREO!', 'CARTEIRO: O CAPITÃO VAI DIZER QUE FOI ELE. TUDO BEM.'], ruim: ['CARTEIRO: A CARTA VOLTOU PARA O CAPITÃO. ELE NEM NOTOU.'] },
];
const seg = (t) => t.toFixed(1).replace('.', ',');

export function criarEntregas(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, S, depois, livre, estouro, gente, perto } = K, X = {};
  let E = null, malha = null, voa = null, topo = 0, noAr = false, ax = 0, az = 0, espera = 0;
  const rec = () => { const c = S(); if (!c.entregas || typeof c.entregas !== 'object' || !Array.isArray(c.entregas.feitas)) c.entregas = { feitas: [] }; return c.entregas; };
  const feita = (id) => rec().feitas.includes(id), quantas = () => LISTA.filter((q) => feita(q.id)).length;
  X.aberta = () => S().fase === 'fim'; X.ativa = () => !!E; X.estado = () => E; X.lista = LISTA; X.quantas = quantas; X.todas = () => quantas() === LISTA.length;

  // ── o que ele leva em cima da mochila ── o vasinho ganha um curativo por trinca; o picolé encolhe; a carta tem asas e um carimbo por argola
  const P = (L) => (g, m, c) => L.push(peca(g, m, c, c, REG)), B = (...a) => new THREE.BoxGeometry(...a), Ci = (...a) => new THREE.CylinderGeometry(...a);
  const FAZ = {
    fragil: (n) => { const L = [], p = P(L); p(Ci(0.2, 0.13, 0.34, 8), mat4(0, 0.17, 0), R.gota); p(Ci(0.13, 0.17, 0.1, 8), mat4(0, 0.39, 0), R.gota); p(new THREE.TorusGeometry(0.15, 0.035, 5, 8), mat4(0, 0.45, 0, 0, 1, 1, 1, Math.PI / 2), R.flRosa); p(Ci(0.205, 0.195, 0.05, 8), mat4(0, 0.27, 0), R.flRosa);
      for (let k = 0; k < n; k++) for (const g of [0.75, -0.75]) p(B(0.24, 0.07, 0.03), mat4(Math.sin(Math.PI + k * 1.1 - 0.5) * 0.19, 0.17, Math.cos(Math.PI + k * 1.1 - 0.5) * 0.19, Math.PI + k * 1.1 - 0.5, 1, 1, 1, 0, g), R.pinta); return L; },
    urgente: () => { const L = [], p = P(L); p(B(0.07, 0.24, 0.05), mat4(0, 0.1, 0), R.madeira); p(B(0.3, 0.36, 0.15), mat4(0, 0.38, 0), R.flRosa); p(Ci(0.15, 0.15, 0.15, 8, 1, false, -Math.PI / 2, Math.PI), mat4(0, 0.56, 0, 0, 1, 1, 1, -Math.PI / 2), R.flVermelha); for (const s of [-1, 1]) p(B(0.05, 0.24, 0.17), mat4(s * 0.07, 0.38, 0), R.flVermelha); return L; },
    aerea: (n) => { const L = [], p = P(L); p(B(0.5, 0.34, 0.06), mat4(0, 0.24, 0), R.pinta); for (const s of [-1, 1]) { p(B(0.26, 0.035, 0.08), mat4(s * 0.1, 0.3, 0, 0, 1, 1, 1, 0, s * 0.6), R.telhado); for (let k = 0; k < 3; k++) p(B(0.24 - k * 0.05, 0.08, 0.05), mat4(s * (0.35 - k * 0.02), 0.36 - k * 0.08, 0, 0, 1, 1, 1, 0, s * (0.5 - k * 0.2)), R.conchaCreme); }
      for (let k = 0; k < n; k++) p(Ci(0.06, 0.06, 0.1, 6), mat4(-0.15 + k * 0.15, 0.14, 0, 0, 1, 1, 1, Math.PI / 2), R.flVermelha); return L; },
  };
  const veste = (id, n = 0) => { tira(); malha = new THREE.Mesh(juntar(FAZ[id](n)), K.serra().mat); malha.userData.k = id; K.serra().cena.add(malha); segue(0); };
  const tira = () => { if (!malha) return; malha.removeFromParent(); malha.geometry.dispose(); malha = null; };
  const segue = () => { const r = sapo.rumo, m = sapo.marcha ?? sapo; malha.position.set(m.x - Math.sin(r) * 0.16, m.y + 0.78 + (sapo.estado === 'ar' ? 0.03 : 0), m.z - Math.cos(r) * 0.16); malha.rotation.set(0.05 * Math.sin(est.t * 3.1), r, 0.06 * Math.sin(est.t * 4.3)); if (E?.q.id === 'urgente') { const k = 0.45 + 0.55 * Math.max(0, E.resta / TEMPO); malha.scale.set(k, k, k); } };

  // ── começar, largar, repetir ──
  const comeca = (q, curto) => { E = { q, fase: 'leva', trincas: 0, resta: TEMPO, carimbos: [], t: 0 }; noAr = false; topo = sapo.y; ax = sapo.x; az = sapo.z; veste(q.id); som.carta(); vibrar([15, 25, 15]); falar(curto ? q.curto : q.pede); };
  X.comecar = (id) => { const q = LISTA.find((e) => e.id === id); if (E || !q || !X.aberta() || est.trans) return; const n = gente().npcs[q.de]; n.vida.festejar?.(1); comeca(q, feita(id) || E0.has(id)); E0.add(id); };
  const E0 = new Set();   // as que já tiveram a conversa comprida desde que ele chegou
  const fim = () => { E = null; tira(); };
  X.largar = () => { if (!E) return; const q = E.q; K.trofeus.falhou(); fim(); som.toque(); avisar(`${q.nome} DEVOLVIDO. QUANDO QUISER, É SÓ PEDIR`.replace('CARTA AÉREA DEVOLVIDO', 'CARTA AÉREA DEVOLVIDA'), 2.4); };
  X.deNovo = () => { if (!E || est.trans) return; const q = E.q; K.trofeus.falhou(); som.toque(); est.trans = { t: 0, dur: 1.6, x: K.meio()[0], y: K.meio()[1], meio: () => { est.falas.length = 0; K.irPara(...q.volta); sapo.stamina = sapo.folegoMax; comeca(q, true); } }; };
  X.saiu = () => { if (E) K.trofeus.falhou(); E = null; voa = null; tira(); E0.clear(); };
  const falhou = (extra) => { const q = E.q; E.fase = 'falhou'; E.t = 0; K.trofeus.falhou(); tira(); vibrar([30, 30, 30]); falar(extra ?? q.ruim); };
  const entregou = (x, y, z) => {
    const q = E.q, r = rec(), novo = !feita(q.id), sobra = E.resta; if (novo) r.feitas.push(q.id); if (q.id === 'urgente') r.melhor = Math.min(r.melhor ?? 99, +(TEMPO - sobra).toFixed(1)); est.stats.entregas = (est.stats.entregas ?? 0) + 1; const todas = novo && X.todas();
    const trinca = E.trincas; K.trofeus.entrega(q.id, trinca); E = null; if (malha && q.para) { voa = { m: malha, t: 0, x, y, z, x0: malha.position.x, y0: malha.position.y, z0: malha.position.z }; malha = null; } else tira();
    salvar(); som.carta(); som.presente(); vibrar([20, 40, 20]); if (q.para) gente().npcs[q.para].vida.festejar?.(3); estouro(x, y + 0.6, z, [10, 7, q.cor, 11], 28, 2.6);
    avisar(q.id === 'fragil' ? (trinca ? `ENTREGUE! COM ${trinca} CURATIVO${trinca > 1 ? 'S' : ''}` : 'ENTREGUE SEM UM ARRANHÃO!') : q.id === 'urgente' ? `ENTREGUE! SOBRARAM ${seg(sobra)} S` : 'CORREIO AÉREO ENTREGUE!', 3);
    depois(0.7, () => falar(q.chega)); if (novo) depois(1.6, () => { K.ganharMoedas(PREMIO); if (todas) depois(2.2, () => { K.ganharSelos(1, 'ENTREGAS ESPECIAIS'); }); });
  };

  // ── o que acontece no caminho ──
  const trincou = (n) => { E.trincas = Math.min(TRINCAS, E.trincas + n); som.quebra(); vibrar([25, 20, 25]); estouro(sapo.x, sapo.y + 0.9, sapo.z, [7, 12, 14], 12, 1.6); if (E.trincas >= TRINCAS) return falhou(); veste('fragil', E.trincas); avisar(E.trincas === 1 ? 'TRINCOU! PUS UM CURATIVO' : 'MAIS UMA TRINCA! ESTÁ POR UM FIO', 2.2); };
  const olhaQueda = () => {
    const ar = sapo.estado === 'ar' && !sapo.guiado; if (ar) { topo = noAr ? Math.max(topo, sapo.y) : sapo.y; noAr = true; return; } if (!noAr) return; noAr = false; const n = sapo.grudado ? 0 : trincasDe(topo - sapo.y); if (n) trincou(n);
  };
  X.evento = (ev) => {
    if (E?.fase !== 'leva' || E.q.id !== 'aerea') return;
    if (ev.tipo === 'argola' && ARGOLAS.includes(ev.id) && !E.carimbos.includes(ev.id)) { E.carimbos.push(ev.id); const n = E.carimbos.length; veste('aerea', n); som.placa(); som.notaPedra([523, 659, 784][n - 1]); vibrar(18); avisar(n === 3 ? 'TRÊS CARIMBOS! AGORA, A CAIXA DO MIRANTE' : `CARIMBO ${n}/3`, 2.2); }
    else if (ev.tipo === 'caixa' && ev.id === CAIXA) { if (E.carimbos.length === 3) { const c = K.serra().arremesso.caixas.find((q) => q.id === CAIXA); entregou(c.x, c.y, c.z); } else avisar(`FALTA CARIMBO: ${E.carimbos.length}/3. PENDURE NAS ARGOLAS DA FALÉSIA`, 3); }
  };
  X.passo = (dt) => {
    if (voa) { voa.t += dt; const f = Math.min(1, voa.t / 0.55); voa.m.position.set(voa.x0 + (voa.x - voa.x0) * f, voa.y0 + (voa.y + 0.5 - voa.y0) * f + Math.sin(f * Math.PI) * 0.8, voa.z0 + (voa.z - voa.z0) * f); voa.m.rotation.y += dt * 9; if (f === 1) { voa.m.removeFromParent(); voa.m.geometry.dispose(); voa = null; } }
    if (!E) { espera = livre() && !est.aviso ? espera + dt : 0; if (X.aberta() && !rec().viu && espera > 1.5) { K.passouFim(() => { rec().viu = true; salvar(); som.carta(); avisar('ENTREGAS ESPECIAIS: NINA, LALÁ E O CAPITÃO CHAMAM!', 4); }); } return; }
    if (est.trans || est.titulo) { ax = sapo.x; az = sapo.z; noAr = false; return; }
    const pulou = Math.hypot(sapo.x - ax, sapo.z - az) > 12; ax = sapo.x; az = sapo.z; if (E.fase === 'falhou') { E.t += dt; if (E.t > 25 && livre()) fim(); return; }
    if (malha) { malha.visible = true; segue(); } if (pulou) return falhou(['CARTEIRO: COM ESSA VOLTA TODA, A ENCOMENDA FOI PARAR COM QUEM MANDOU.']);
    const q = E.q; if (q.id === 'fragil') { if (K.serra().trilho) return falhou(['CARTEIRO: NO TOBOGÃ, NÃO! ...TARDE DEMAIS. VOU PEDIR OUTRO PARA A NINA.']); olhaQueda(); if (E.fase !== 'leva') return; }
    if (q.id === 'urgente' && livre()) { const a = Math.ceil(E.resta); E.resta -= dt; const d = Math.ceil(E.resta); if (d < a && d < 6 && d > 0) { som.toque(); vibrar(8); } if (Math.random() < dt * 5) emitir({ x: malha.position.x, y: malha.position.y + 0.2, z: malha.position.z, vx: 0, vy: 0, vz: 0, grav: 7, vida: 0.5, cores: [14, 8], tam: 1 }); if (E.resta <= 0) { E.resta = 0; som.ploft(); return falhou(); } }
    if (q.para && livre() && perto(q.para, 3.4)) { const n = gente().npcs[q.para]; entregou(n.x, n.y, n.z); }
  };

  // ── o que o jogo pergunta ──
  X.acoes = () => (E.fase === 'falhou' ? [{ rot: 'DE NOVO', icone: 'carta', cor: 10, f: X.deNovo }, { rot: 'DEIXAR PARA DEPOIS', icone: 'seta', cor: 6, f: () => { fim(); som.toque(); } }] : [{ rot: 'DEVOLVER', icone: 'seta', cor: 6, f: X.largar }]);
  /** o botão de pedir a encomenda, perto de quem manda */
  X.pedir = () => (X.aberta() ? LISTA.filter((q) => perto(q.de)).map((q) => ({ rot: q.rot, icone: 'carta', cor: q.cor, f: () => X.comecar(q.id) })) : []);
  const npc = (id) => { const n = gente().npcs[id]; return { nome: K.nome[id], x: n.x, z: n.z, y: n.y - (n.cai ? 2.2 : 0) }; };
  X.alvo = () => {
    if (!E) { const q = LISTA.find((e) => !feita(e.id)); return q ? npc(q.de) : null; } if (E.fase === 'falhou') return null; if (E.q.para) return npc(E.q.para);
    const g = K.serra().gancho.argolas.find((a) => a.id === ARGOLAS.find((i) => !E.carimbos.includes(i))); if (g) return g.id === ARGOLAS[0] ? { nome: 'ARGOLAS DA FALÉSIA', x: g.x, z: g.z + 3, y: alturaUV(g.x - SX, g.z - SZ + 3) } : { nome: 'PRÓXIMA ARGOLA', x: g.x, z: g.z, y: g.y };
    const c = K.serra().arremesso.caixas.find((q) => q.id === CAIXA); return { nome: 'CAIXA DO MIRANTE', x: SX + c.de[0], z: SZ + c.de[1], y: alturaUV(...c.de) };
  };
  X.missao = () => {
    if (!E) return quantas() < LISTA.length ? `ENTREGAS ESPECIAIS: ${quantas()}/${LISTA.length}` : null; if (E.fase === 'falhou') return `${E.q.nome}: QUER TENTAR DE NOVO?`;
    return E.q.id === 'fragil' ? 'VASINHO PARA A DONA ALVA: SEM QUEDA ALTA' : E.q.id === 'urgente' ? 'PICOLÉ PARA O SEU BENTO, NA GRUTA' : E.carimbos.length < 3 ? 'PENDURE NAS 3 ARGOLAS DA FALÉSIA' : 'JOGUE NA CAIXA DO MIRANTE';
  };
  /** o cartãozinho do lado: bolinhas (inteiro ou carimbos) ou a barra do tempo */
  X.cartao = () => (!E || E.fase !== 'leva' ? null : { nome: E.q.nome, cor: E.q.cor, ...(E.q.id === 'urgente' ? { resta: E.resta, tempo: TEMPO } : E.q.id === 'fragil' ? { n: TRINCAS - E.trincas, total: TRINCAS } : { n: E.carimbos.length, total: 3 }) });
  return X;
}
