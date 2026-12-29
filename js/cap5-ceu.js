// Depois das cartas: as sete ilhas novas do Ninho, os três circuitos de planar (contra o relógio, passando pelos arcos e subindo pelas correntes), os sete
// cartões-postais, a luz do Farol do Céu e o mergulho do Farol ao Mirante. Tudo opcional; os seis troféus daqui têm aba própria (trofeus.js).
// Guardado em est.c5.ceu: { ilhas: [ids], postais: [ids], farol, mergulho, circ: { id: { melhores: [3 tempos], medalha: 0 a 3, vezes } } }
import { CIRCUITOS, FAROL, GALERIA, MOINHO, NINHAL, NINHOS, NOVAS, PILHA } from './ninho-terras.js';

export const PREMIO_CEU = { primeira: 14, medalha: 6, postal: 3, postais: 20, farol: 15 };
const RAIO = 3.3, LIMITE = 150, IDS = NOVAS.map((i) => i.id), MED = ['NENHUMA', 'BRONZE', 'PRATA', 'OURO'], seg = (t) => t.toFixed(1).replace('.', ',');
const lista = (v) => [...new Set(Array.isArray(v) ? v : [])].filter((q) => IDS.includes(q)), num = (v) => Number.isFinite(v) && v > 0;
/** o que veio do jogo salvo (ou nada): só entra o que faz sentido */
export function arrumarCeu(c) {
  const d = c.ceu && typeof c.ceu === 'object' && !Array.isArray(c.ceu) ? c.ceu : {}, circ = {};
  for (const q of CIRCUITOS) { const v = d.circ?.[q.id]; if (v && typeof v === 'object') circ[q.id] = { melhores: (Array.isArray(v.melhores) ? v.melhores : []).filter(num).sort((a, b) => a - b).slice(0, 3), medalha: Math.max(0, Math.min(3, v.medalha | 0)), vezes: Math.max(0, v.vezes | 0) }; }
  return (c.ceu = { ilhas: lista(d.ilhas), postais: lista(d.postais), farol: !!d.farol, mergulho: !!d.mergulho, circ });
}
export function criarCeu(X) {
  const { est, sapo, som, vibrar, avisar, salvar, S, N, livre, chao, depois, estouro, ganharMoedas } = X, U = {}, D = () => S().ceu; let C = null, ax = 0, ay = 0, az = 0, parado = 0, salto = null;
  const aberto = () => S().etapa === 'fim' || D().ilhas.length > 0, noChao = (q, r, y = 1.2) => chao() && Math.hypot(N().X0 + q.x - sapo.x, N().Z0 + q.z - sapo.z) < r && Math.abs(q.y - sapo.y) < y;
  const rec = (id) => (D().circ[id] ??= { melhores: [], medalha: 0, vezes: 0 }), V = () => N().vivos;
  const arruma = () => { N().abrirCeu(aberto()); V().facho.visible = D().farol; for (const p of V().postais) p.tem = D().postais.includes(p.id); };
  U.entrou = () => { arrumarCeu(S()); C = null; salto = null; est.cronos = null; V().porArcos(null, null); arruma(); };
  const largar = () => { C = null; est.cronos = null; V().porArcos(null, null); };
  U.saiu = () => { if (C) largar(); salto = null; }; U.correndo = () => !!C; U.preso = () => C?.fase === 'conta'; U.estado = () => C; U.aberto = aberto; U.circuitos = CIRCUITOS; U.degraus = { biblioteca: PILHA, ninhal: NINHOS };
  const poe = () => { const q = C.q.arcos; V().porArcos(q[C.i] ?? null, q[C.i + 1] ?? null); };
  U.comecar = (id) => {
    if (C || est.trans) return; const q = CIRCUITOS.find((k) => k.id === id); som.toque(); est.trans = { t: 0, dur: 1.5, x: X.meio()[0], y: X.meio()[1], meio: () => { est.falas.length = 0; const l = q.largada; X.colocar(N().X0 + l.x, l.y, N().Z0 + l.z, l.rumo); C = { q, fase: 'conta', t: 0, c: 3.4, i: 0, n: 4 }; poe(); [ax, ay, az] = [sapo.x, sapo.y, sapo.z]; est.cronos = { nome: q.nome.replace(/^CIRCUITO D[AO]S? /, ''), t: 0, desce: 10, metas: q.metas, melhor: D().circ[id]?.melhores[0] ?? null, fim: false }; } };
  };
  U.desistir = () => { if (!C) return; largar(); som.toque(); avisar('O VENTO CONTINUA AQUI. QUANDO QUISER!', 2.4); };
  function chegou() {
    const r = rec(C.q.id), t = +C.t.toFixed(1), m = C.q.metas.filter(([k]) => t <= k).length, velha = r.medalha, primeira = !r.vezes, recorde = r.melhores.length && t < r.melhores[0]; C.fase = 'fim'; C.f = 0; est.cronos.fim = true; r.vezes++; r.melhores = [...r.melhores, t].sort((a, b) => a - b).slice(0, 3); r.medalha = Math.max(velha, m); est.cronos.melhor = r.melhores[0]; salvar();
    som.presente(); som.apito(); vibrar([30, 40, 90]); estouro({ x: sapo.x, y: sapo.y + 1, z: sapo.z }, [10, 9, 14, 7, 12], 46); avisar(`${m ? `MEDALHA DE ${MED[m]}` : 'CIRCUITO COMPLETO'}: ${seg(t)} S${recorde ? ' - RECORDE!' : ''}`, 3.4); const moedas = (primeira ? PREMIO_CEU.primeira : 0) + Math.max(0, m - velha) * PREMIO_CEU.medalha; if (moedas) depois(2.4, () => ganharMoedas(moedas));   // a primeira chegada e cada medalha nova, uma vez só
  }
  /** o ponto do trajeto deste passo mais perto do meio do arco */
  const passou = (q) => { const x = N().X0 + q.x, z = N().Z0 + q.z, y = q.y - 0.6, dx = sapo.x - ax, dy = sapo.y - ay, dz = sapo.z - az, l = dx * dx + dy * dy + dz * dz, f = l > 0 && l < 9 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l)) : 1; return Math.hypot(ax + dx * f - x, ay + dy * f - y, az + dz * f - z) < RAIO; };
  function passoCircuito(dt) {
    if (est.trans || est.titulo) return;
    if (C.fase === 'conta') { C.c -= dt; const n = Math.ceil(C.c); if (n !== C.n && n > 0 && n < 4) { C.n = n; avisar(`${n}`, 0.95); som.notaPedra(523); vibrar(15); } if (C.c <= 0) { C.fase = 'voa'; avisar('VOE!', 1.2); som.apito(); vibrar([20, 20, 40]); } }
    else if (C.fase === 'voa') { C.t += dt; est.cronos.t = C.t; if (C.t > LIMITE) { largar(); avisar('O TEMPO VOOU. QUE TAL OUTRA VEZ?', 2.6); return; } const q = C.q.arcos[C.i]; if (passou(q)) { C.i++; som.pim?.(1, C.i); som.toque(); vibrar(15); estouro({ x: N().X0 + q.x, y: q.y, z: N().Z0 + q.z }, [10, 7, 12], 18); poe(); if (C.i === C.q.arcos.length) chegou(); else avisar(`ARCO ${C.i}/${C.q.arcos.length}`, 1); } }
    else if ((C.f += dt) > 4.5 && livre()) largar();
  }
  U.evento = (ev) => { if (ev.tipo === 'mar') { salto = null; if (C?.fase === 'voa') { const n = C.q; largar(); som.escapa?.(); avisar('O MAR DEVOLVEU. TENTE DE NOVO!', 2.6); U.deNovo = { id: n.id, t: 16 }; } } };
  U.passo = (dt) => {
    if (U.deNovo && (U.deNovo.t -= dt) <= 0) U.deNovo = null; if (C) passoCircuito(dt); const d = D(), n = N();
    if (V().mostra !== aberto()) arruma(); if (Math.hypot(sapo.x - ax, sapo.z - az) > 5) salto = null;   // foi levado de um lugar a outro: não é voo
    if (!est.trans && !n.volta) {
      if (chao()) for (const a of n.novas) if (!d.ilhas.includes(a.id) && Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r + 0.3 && sapo.y - a.y > -0.4 && sapo.y - a.y < 9) { d.ilhas.push(a.id); arruma(); salvar(); som.presente(); avisar(`${a.nome} - ${d.ilhas.length}/${n.novas.length}`, 2.4); }
      if (V().mostra) for (const p of V().postais) if (!p.tem && Math.hypot(p.x - sapo.x, p.z - sapo.z) < 1.25 && sapo.y > p.y - 0.95 && sapo.y < p.y + 1.9) { p.tem = true; d.postais.push(p.id); salvar(); som.carta(); vibrar([15, 20, 30]); estouro({ x: p.x, y: p.y + 0.5, z: p.z }, [10, 7, 12, 14], 24); const todos = d.postais.length === IDS.length; avisar(todos ? 'COLEÇÃO COMPLETA: OS 7 POSTAIS!' : `CARTÃO-POSTAL ${d.postais.length}/${IDS.length}`, 2.6); depois(1.2, () => ganharMoedas(PREMIO_CEU.postal + (todos ? PREMIO_CEU.postais : 0))); }
      // o mergulho: saiu do Farol, pousou no Mirante, e no meio não encostou em nada
      if (chao()) { const f = n.novas.at(-1), m = n.areas[0]; if (Math.hypot(f.x - sapo.x, f.z - sapo.z) < f.r + 0.4 && sapo.y > f.y - 0.4) salto = 'farol'; else { if (salto && !d.mergulho && Math.hypot(m.x - sapo.x, m.z - sapo.z) < m.r + 0.4 && Math.abs(sapo.y - m.y) < 1) { d.mergulho = true; salvar(); som.presente(); som.apito(); vibrar([30, 40, 60]); estouro({ x: sapo.x, y: sapo.y + 0.6, z: sapo.z }, [10, 7, 12, 14], 40); avisar('DO FAROL AO MIRANTE, NUM VOO SÓ!', 3.4); } salto = null; } }
      for (const f of V().filhotes) if (f.pula <= 0 && Math.hypot(f.x - sapo.x, f.z - sapo.z) < 2.4 && Math.abs(f.y - sapo.y) < 1.6 && Math.random() < dt * 1.2) { f.pula = 1.05; som.pim?.(1, 6 + Math.floor(Math.random() * 5)); }
    }
    parado = chao() && Math.hypot(sapo.x - ax, sapo.z - az) < dt * 0.4 ? parado + dt : 0; ax = sapo.x; ay = sapo.y; az = sapo.z;
  };
  /** a nota perto dos filhotes: eles respondem */
  U.sopro = () => { for (const f of V().filhotes) if (Math.hypot(f.x - sapo.x, f.z - sapo.z) < 7) { f.pula = 1.4; som.pim?.(1, 9); } };
  const longe = () => chao() && N().novas.find((a) => Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r && sapo.y > a.y - 0.4 && sapo.y < a.y + 9);
  U.acoes = () => {
    if (C) return C.fase === 'voa' ? [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: U.desistir }] : []; const L = []; if (!chao() || !aberto()) return L;
    for (const q of CIRCUITOS) if (noChao(q.poste, 3)) L.push({ rot: q.nome, icone: 'estrela', cor: 10, f: () => U.comecar(q.id) }); else if (U.deNovo?.id === q.id && noChao(q.de, q.de.r)) L.push({ rot: 'VOAR DE NOVO', icone: 'estrela', cor: 10, f: () => { U.deNovo = null; U.comecar(q.id); } });
    if (!D().farol && noChao({ ...FAROL, y: FAROL.y + GALERIA }, 2.9)) L.push({ rot: 'ACENDER O FAROL', icone: 'estrela', cor: 10, f: () => { D().farol = true; arruma(); salvar(); som.presente(); vibrar([30, 30, 80]); estouro({ x: N().X0 + FAROL.x, y: FAROL.y + GALERIA + 1.4, z: N().Z0 + FAROL.z }, [10, 7, 9], 50); avisar('O FAROL DO CÉU ACENDEU!', 3); depois(1.4, () => ganharMoedas(PREMIO_CEU.farol)); } });
    if (parado > 1 && longe()) L.push({ rot: 'VOLTAR AO MIRANTE', icone: 'casa', cor: 11, f: () => { som.farfalhar(); est.trans = { t: 0, dur: 1.6, x: X.meio()[0], y: X.meio()[1], meio: () => { const c = N().chegada; X.colocar(c.x, c.y, c.z, c.rumo); } }; } }); return L;
  };
  U.alvo = () => { const q = C && C.fase !== 'fim' ? C.q.arcos[C.i] : null; return q ? { nome: `ARCO ${C.i + 1}`, x: N().X0 + q.x, y: q.y - 0.6, z: N().Z0 + q.z } : null; };
  /** o vento por onde o circuito sobe agora: enquanto o arco da vez está bem mais alto, a dica é entrar na corrente */
  U.missao = () => (C.fase === 'conta' ? 'ATENÇÃO...' : C.fase === 'fim' ? `CHEGOU EM ${seg(C.t)} S` : (C.q.arcos[C.i]?.y ?? 0) - sapo.y > 2.5 ? 'SUBA PELA CORRENTE BRANCA' : `ARCOS ${C.i}/${C.q.arcos.length}: PLANE POR DENTRO`);
  /** quando a história acabou: o que falta ver no céu */
  U.dica = () => { if (!aberto()) return null; const a = longe(), n = D().ilhas.length; if (!a) return n < IDS.length ? `ILHAS DO CÉU ${n}/7: ENTRE NO VENTO BRANCO` : null; if (a.id === MOINHO.id && V().pas < 2) return 'SOPRE PARA GIRAR O MOINHO'; if (a.id === FAROL.id && !D().farol) return 'SUBA E ACENDA O FAROL'; if (a.id === NINHAL.id && !D().postais.includes(a.id)) return 'SUBA DE NINHO EM NINHO'; return D().postais.includes(a.id) ? 'ENTRE NO VENTO BRANCO DA BEIRA' : 'ACHE O CARTÃO-POSTAL DA ILHA'; };
  U.linhas = () => { if (!aberto()) return []; const d = D(); return [`ILHAS DO CÉU ${d.ilhas.length}/7 - POSTAIS ${d.postais.length}/7`, `CIRCUITOS: ${CIRCUITOS.map((q) => (d.circ[q.id]?.vezes ? MED[d.circ[q.id].medalha].replace('NENHUMA', 'FEITO') : '-')).join(' / ')}`]; };
  return U;
}
