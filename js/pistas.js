// Direção por pistas (no lugar da seta amarela): a carta da vez, os sinais do lugar (vaga-lumes, fumaça, a voz do morador), a bússola, o mapa que se
// preenche andando, os mistérios com as suas pistas e o vaga-lume que guia quem travou. No MODO FÁCIL nada disto manda: volta a seta (main.js).
// Os textos e as contas moram em pistas-dados.js; as peças 3D, em misterios-cena.js; o que se vê na tela, em bussola.js.
import { ENDERECOS, PLACAS, MISTERIOS, lado, azimute, achadas, resolvido, quantos, arrumarMist, naBussola, larguraMisterio, lerMapa, escreverMapa, revelar } from './pistas-dados.js';
import { criarPecas, figura } from './misterios-cena.js';
import { BOSQUE, distRio } from './terreno.js';

const sen = Math.sin, cosn = Math.cos, PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (t) => t * t * (3 - 2 * t);
const PONTES = [[-6.6, 25.2], [-0.1, -45.2]], TEMPO_PERDIDO = 75, TEMPO_GUIA = 8, ZONA_MALHA = ['vale', 'bosque', 'patio', 'pantano'];
/** K: { est, sapo, som, vibrar, avisar, falar, salvar, emitir, altura, casas, marcos, fumacas, vila, bosque(), cenas, cols, opc, alvo(), ocupado(), ganharChapeu(id), ganharMovel(id), nomeMovel(id), feito(n, total), junto(), olhar() } */
/** dado próprio: os brilhos e vaga-lumes daqui não mexem no acaso do resto do jogo (o pulinho do sapo sorteia pelo Math.random) */
let semente = 7; const acaso = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
export function criarPistas(K) {
  const { est, sapo, som, avisar, emitir, altura } = K, P = criarPecas({ cenas: K.cenas, altura, cols: K.cols }), X = {};
  const dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), facil = () => K.opc.facil === true, livre = () => !est.falas.length && !est.painel && !est.trans && !est.titulo && !est.cozinha && !est.dentro;
  // ── os mistérios no mundo ──
  const M = MISTERIOS.map((m) => { const dx = m.zona === 'bosque' ? BOSQUE.x : 0, dz = m.zona === 'bosque' ? BOSQUE.z : 0, q = { ...m, ...(m.x !== undefined && { x: m.x + dx, z: m.z + dz }), pistas: m.pistas.map((p) => ({ ...p, ...(p.x !== undefined && { x: p.x + dx, z: p.z + dz }), soa: -9, brilha: 0 })) };
    if (q.jeito) q.o = P.misterio(q); for (const p of q.pistas) if (p.t !== 'som' && p.t !== 'morador') p.m = P.pista(q.zona, p, q.x ?? p.x, q.z ?? p.z); return q; });
  for (const p of PLACAS) P.placa(p); const por = (id) => M.find((m) => m.id === id);
  const mist = () => est.mist; arrumarMist(est.mist);
  /** onde cada mistério está agora (o varal anda: primeiro as meias que faltam, depois a dona delas) */
  const casa = (id) => K.casas.find((c) => c.id === id)?.caixa, perto = (l) => l.reduce((a, b) => (!a || dist(b) < dist(a) ? b : a), null);
  function lugar(m) {
    if (m.id === 'meias') return mist().meias === 1 ? casa('lesma') : perto(K.vila.meias.filter((q) => !q.pega)) ?? casa('lesma'); if (m.id === 'garrafa') return mist().garrafa === 0 ? K.vila.garrafa : casa(mist().garrafa === 1 ? 'tatu' : 'tartaruga'); if (m.id === 'poco') return K.vila.poco;
    if (m.jeito === 'leva' && mist().leva) return K.bosque().casas.find((c) => c.id === m.quem).caixa; return m;
  }
  X.lugar = (id) => { const q = lugar(por(id)); return { x: q.x, z: q.z }; }; X.mist = M;
  function arrumar() {   // a cena conforme o que já foi resolvido (ao abrir o jogo, ao voltar de um mapa, quando o amigo resolve)
    const s = mist(), f = (id) => resolvido(s, id); let o = por('porta').o; o.abre = f('porta') ? 1 : 0; o.rato.visible = f('porta'); o = por('farol').o; o.aceso.visible = f('farol'); o.apagado.visible = !f('farol');
    o = por('antigo').o; o.sobe = f('antigo') ? 1 : 0; o.tampa.visible = o.mala.visible = f('antigo'); o = por('estrela').o; o.dorme.visible = !f('estrela'); o.acorda.visible = false; por('novelo').o.bola.visible = !f('novelo') && !s.leva;
  }
  // ── a carta da vez: fica a mesma até ser entregue (a seta velha trocava sozinha para a mais perto) ──
  let vez = null; X.escolher = (l) => { if (!l.length) return null; if (facil()) { vez = null; return perto(l); } const q = l.find((o) => o.nome === vez) ?? perto(l); vez = q.nome; return q; };
  X.cartas = () => (est.zona === 'vale' ? (est.fase === 'cartas' ? K.casas.filter((c) => !c.entregue) : est.fase !== 'tutorial' ? est.cartasDia.map((d) => K.casas.find((c) => c.id === d.id)) : []) : est.zona === 'bosque' && est.c2.fase === 'tarefas' && !K.bosque().seguindo ? K.bosque().casas.filter((c) => !c.entregue) : []).filter(Boolean);
  X.outraCarta = () => { const l = X.cartas(); if (l.length < 2) return; vez = l[(l.findIndex((c) => c.nome === vez) + 1) % l.length].nome; perdido = 0; melhor = 1e9; som.toque(); };
  /** o endereço do destino, do jeito que um morador diria; sem endereço próprio, o lado para onde fica */
  X.endereco = (a) => ENDERECOS[a.nome] ?? `FICA PARA O LADO ${lado(a.x - sapo.x, a.z - sapo.z)}. OLHE A BÚSSOLA E PERGUNTE AOS VAGA-LUMES.`;
  /** o que o morador fala a mais ao receber a carta: o endereço da próxima e, se ele souber de um mistério, o comentário */
  X.aoEntregar = (c) => {
    const L = [], l = X.cartas(); vez = null; for (const m of M) m.pistas.forEach((p, i) => { if (p.t !== 'morador' || p.quem !== c.id || achadas(mist(), m.id).includes(i) || resolvido(mist(), m.id)) return; if (!p.dita && !facil()) L.push(p.diz); achar(m, i, true); });
    const q = perto(l); if (q && !facil()) { vez = q.nome; if (ENDERECOS[q.nome]) L.unshift(`${c.nome}: ${ENDERECOS[q.nome]}`); } return L;
  };
  X.primeiro = () => { const q = facil() ? null : perto(X.cartas()); if (!q) return []; vez = q.nome; return [`CHEFE DO CORREIO: ${ENDERECOS[q.nome]}`, 'CHEFE DO CORREIO: O ENVELOPE NA BÚSSOLA DÁ O RUMO. SE ESQUECER O CAMINHO, OLHE A CARTA NA BOLSA.']; };
  // ── pistas ──
  function achar(m, i, calado = false) {
    const s = mist(), l = achadas(s, m.id); if (l.includes(i)) return; const primeira = !Object.keys(s.pistas).length; s.pistas[m.id] = [...l, i]; s.vez = [...s.vez.filter((q) => q !== m.id), m.id]; K.salvar(); if (calado) return;
    const p = m.pistas[i]; som.pista?.(); K.vibrar(15); avisar(`PISTA: ${p.t === 'bilhete' ? m.nome : p.diz}`, 4); if (p.t === 'bilhete') K.falar([p.diz]);
    if (primeira && !facil() && K.opc.bussola) setTimeout(() => K.falar(['CARTEIRO: ISSO É PISTA DE ALGUMA COISA! MARQUEI UM "?" NA BÚSSOLA. QUANTO MAIS PISTAS, MAIS CERTO ELE FICA.']), 3200);
  }
  X.achar = (id, i) => achar(por(id), i, true); let jaFeitos = null, juntoAntes = false;
  /** o prêmio: quem está na sala na hora em que o mistério se resolve também ganha o seu */
  function premiar(m, quem = null) { if (m.chapeu) K.ganharChapeu(m.chapeu); if (m.movel) K.ganharMovel(m.movel); if (quem) avisar(`${quem} RESOLVEU: ${m.nome}`, 3); }
  function resolver(m) {
    const s = mist(); if (resolvido(s, m.id)) return; s.feitos = [...s.feitos, m.id]; jaFeitos = [...s.feitos]; if (s.fixo === m.id) s.fixo = null; som.presente(); K.vibrar([30, 50, 30]); const n = quantos(s); avisar(`MISTÉRIO RESOLVIDO! ${n}/${MISTERIOS.length}`, 3.2);
    for (let k = 0; k < 26; k++) { const a = k * 0.242; emitir({ x: m.x, y: m.o.y + 0.9, z: m.z, vx: cosn(a) * 1.9, vy: 1.6 + acaso() * 1.6, vz: sen(a) * 1.9, grav: 3, vida: 1.5, cores: [10, 7, 14, 12], tam: 2 }); }
    setTimeout(() => { K.falar(m.fim); premiar(m); K.salvar(); K.feito(n, MISTERIOS.length); }, 1300); K.salvar();
  }
  X.resolver = (id) => resolver(por(id));
  const anim = { porta: 0, chapeu: 0, estrela: 0, quieto: 0, pulos: [], ar: false, atchim: 3, treme: 0 };
  /** o coaxo: acorda o ratinho, a estrela e dá cócegas no que estiver perto */
  X.coaxo = () => {
    if (est.zona !== 'vale' && est.zona !== 'bosque') return; for (const m of M) if (m.jeito === 'coaxo' && m.zona === est.zona && !resolvido(mist(), m.id) && dist(m) < 3.4) { resolver(m); return; }
  };
  function passoMisterios(dt) {
    const s = mist(), t = est.t, z = est.zona; if (jaFeitos === null || !K.junto() !== !juntoAntes) { jaFeitos = [...s.feitos]; juntoAntes = !!K.junto(); arrumar(); }
    for (const id of s.feitos) if (!jaFeitos.includes(id)) { jaFeitos.push(id); arrumar(); premiar(por(id), K.junto()); }
    const noChao = sapo.estado === 'chao' || sapo.estado === 'pouso', caiu = noChao && anim.ar; anim.ar = !noChao && sapo.estado === 'ar';
    if (z === 'vale') {
      let m = por('porta'), o = m.o, f = resolvido(s, 'porta'); o.abre = f ? Math.min(1, (o.abre ?? 0) + dt * 1.3) : 0; const bate = !f && t % 6 < 0.9 ? 0.03 * Math.abs(sen(t * 14)) : 0; o.porta.rotation.y = o.ry - suave(o.abre) * 1.9 - bate; o.rato.visible = o.abre > 0.15; if (o.rato.visible) { const k = suave(lim((o.abre - 0.15) / 0.85, 0, 1)), r = 0.72 + 0.62 * k, a = f && dist(m) < 6 ? Math.atan2(sapo.x - o.rato.position.x, sapo.z - o.rato.position.z) : o.ry; o.rato.position.set(m.x + sen(o.ry) * r, m.y + 0.1 - 0.06 * k + 0.05 * Math.abs(sen(t * 3.2)), m.z + cosn(o.ry) * r); o.rato.rotation.y += Math.atan2(sen(a - o.rato.rotation.y), cosn(a - o.rato.rotation.y)) * Math.min(1, dt * 5); o.rato.scale.set(1, 1 + 0.03 * sen(t * 6.4), 1); }
      m = por('farol'); o = m.o; f = resolvido(s, 'farol'); const g = 0.1 * sen(t * 1.3) + 0.04 * sen(t * 2.9); o.aceso.rotation.z = o.apagado.rotation.z = g; const pisca = f || (t * 0.7 % 3 < 0.5 && t * 9 % 2 < 1.2); o.aceso.visible = pisca; o.apagado.visible = !pisca; if (pisca && acaso() < dt * (f ? 3 : 9) && dist(m) < 46) emitir({ x: o.aceso.position.x + (acaso() - 0.5) * 0.3, y: m.y + 1.9, z: o.aceso.position.z + (acaso() - 0.5) * 0.3, vx: 0, vy: 0.35, vz: 0, grav: 0, vida: 1, cores: [10, 9, 7], tam: 1 });
      if (!f && caiu && Math.hypot(sapo.x - o.cx, sapo.z - o.cz) < 0.75 && sapo.y > o.topo - 0.25) { som.quique(); resolver(m); }
      m = por('antigo'); o = m.o; f = resolvido(s, 'antigo'); if (!f && caiu && dist(m) < 1.7 && livre()) { anim.pulos = [...anim.pulos.filter((q) => t - q < 12), t]; som.quebra(); for (let k = 0; k < 12; k++) emitir({ x: m.x + (acaso() - 0.5), y: m.y + 0.3, z: m.z + (acaso() - 0.5), vx: (acaso() - 0.5) * 2.4, vy: 1.6 + acaso(), vz: (acaso() - 0.5) * 2.4, grav: 9, vida: 0.7, cores: [4, 5, 15], tam: 2, morreNoChao: true }); if (anim.pulos.length >= 3) resolver(m); else avisar(['TEM COISA DURA AQUI EMBAIXO...', 'MAIS UM PULO!'][anim.pulos.length - 1], 1.8); }
      o.sobe = f ? Math.min(1, (o.sobe ?? 0) + dt * 0.8) : 0; o.mala.visible = o.tampa.visible = o.sobe > 0; if (o.sobe > 0) { const k = suave(Math.min(1, o.sobe * 1.6)), y = m.y - 0.5 + 0.62 * k, a = suave(lim((o.sobe - 0.6) / 0.4, 0, 1)) * 1.9; o.mala.position.y = y; o.tampa.position.set(m.x - sen(0.3) * 0.25, y + 0.43, m.z - cosn(0.3) * 0.25); o.tampa.rotation.set(0, 0.3, 0, 'YXZ'); o.tampa.rotation.x = -a; }
    } else if (z === 'bosque') {
      let m = por('atchim'), o = m.o, f = resolvido(s, 'atchim'); const v = Math.hypot(sapo.vx, sapo.vz), aqui = dist(m) < 2.6; anim.quieto = !f && aqui && v < 0.25 && noChao && livre() ? anim.quieto + dt : 0; anim.atchim -= dt; if (!f && anim.atchim <= 0 && dist(m) < 24) { anim.atchim = anim.quieto > 0 ? 9 : 5.5; anim.treme = 1; som.atchim?.(lim(1 - dist(m) / 26, 0.1, 1)); for (let k = 0; k < 12; k++) { const a = k * 0.524; emitir({ x: m.x + cosn(a) * 0.5, y: m.y + 0.8, z: m.z + sen(a) * 0.5, vx: cosn(a) * 1.5, vy: 0.7, vz: sen(a) * 1.5, grav: 0.6, vida: 1.3, cores: [15, 7, 14], tam: 1 }); } }
      anim.treme = Math.max(0, anim.treme - dt * 1.4); const e = anim.treme * sen(anim.treme * 16), r = 0.02 * sen(t * 2); o.chapeu.scale.set(1 + 0.16 * e - r, 1 - 0.2 * e + r, 1 + 0.16 * e - r); o.chapeu.position.y = m.y + 0.74 + 0.07 * Math.abs(e); if (anim.quieto > 0.6 && anim.quieto < 0.6 + dt * 1.5) avisar('ELE ESTÁ OLHANDO... FIQUE QUIETINHO', 2.4); if (anim.quieto > 4) { anim.quieto = 0; resolver(m); }
      m = por('estrela'); o = m.o; f = resolvido(s, 'estrela'); if (!f) { o.dorme.position.y = m.y + 0.5 + 0.04 * sen(t * 1.6); o.dorme.rotation.z = 0.1 * sen(t * 0.8); anim.estrela = 0; if (acaso() < dt * 4 && dist(m) < 34) emitir({ x: m.x + (acaso() - 0.5) * 0.9, y: m.y + 0.4, z: m.z + (acaso() - 0.5) * 0.9, vx: 0, vy: 0.5, vz: 0, grav: -0.1, vida: 1.5, cores: [10, 7, 9], tam: 1 }); }
      else if (jaFeitos.includes('estrela') && o.dorme.visible) { o.dorme.visible = false; o.acorda.visible = true; anim.estrela = 0.001; }
      if (o.acorda.visible) { anim.estrela += dt; const q = anim.estrela, h = q < 2.2 ? 0.25 * suave(Math.min(1, q / 1.2)) : 0.25 + (q - 2.2) ** 2 * 1.6; o.acorda.position.y = m.y + 0.52 + h; o.acorda.rotation.y = Math.atan2(sapo.x - m.x, sapo.z - m.z) + Math.max(0, q - 2.2) * 5; if (acaso() < dt * 20) emitir({ x: m.x + (acaso() - 0.5) * 0.5, y: o.acorda.position.y - 0.3, z: m.z + (acaso() - 0.5) * 0.5, vx: 0, vy: -0.4, vz: 0, grav: 0.3, vida: 1.1, cores: [10, 7], tam: 2 }); if (h > 30) o.acorda.visible = false; }
      m = por('novelo'); o = m.o; f = resolvido(s, 'novelo'); o.bola.visible = !f && !s.leva; if (!f && !s.leva && livre() && Math.hypot(dist(m), sapo.y - m.y) < 1.25) { s.leva = true; s.vez = [...s.vez.filter((q) => q !== 'novelo'), 'novelo']; if (!achadas(s, 'novelo').length) s.pistas.novelo = [0]; som.carta(); K.salvar(); K.falar(['CARTEIRO: UM NOVELO ROSA CHEIO DE FOLHA! ISSO TEM CARA DE TRICÔ DE OITO PATAS.']); }
      if (!f && s.leva && livre()) { const c = K.bosque().casas.find((q) => q.id === m.quem); if (c?.entregue && Math.hypot(dist(c.caixa), (c.caixa.y ?? sapo.y) - sapo.y) < 2.4) { s.leva = false; resolver({ ...m, x: sapo.x, z: sapo.z, o: { y: sapo.y } }); arrumar(); } }
    }
  }
  function passoPistas(dt) {
    const s = mist(), fome = livre(); est.baloes ??= [];
    for (const m of M) {
      if (m.zona !== est.zona || resolvido(s, m.id)) continue; const l = achadas(s, m.id);
      m.pistas.forEach((p, i) => {
        if (p.t === 'morador') return; const d = dist(p), nova = !l.includes(i); if (d > 40) return;
        if (p.t === 'som') { if (d < p.r + 5 && est.t - p.soa > 5.5 && !est.trans) { p.soa = est.t; som.misterio?.(p.som, lim(1 - d / (p.r + 6), 0.12, 1)); } if (est.t - p.soa < 1.6 && d < p.r && fome) est.baloes.push({ x: p.x, y: altura(p.x, p.z) + 1.9, z: p.z, texto: p.grito, coaxo: true, idade: est.t - p.soa }); if (nova && d < p.r * 0.8 && est.t - p.soa < 1.5 && fome) achar(m, i); return; }
        if (nova && acaso() < dt * (d < 12 ? 2.6 : 1.5)) emitir({ x: p.x + (acaso() - 0.5) * 0.5, y: altura(p.x, p.z) + 0.15 + acaso() * 0.4, z: p.z + (acaso() - 0.5) * 0.5, vx: 0, vy: 0.45, vz: 0, grav: -0.05, vida: 1.4, cores: p.t === 'pegadas' ? [7, 15] : [10, 7], tam: 1 });
        if (nova && d < p.r && Math.abs(sapo.y - altura(p.x, p.z)) < 2 && fome) achar(m, i);
      });
    }
    if (est.zona === 'vale' && fome) for (const p of P.placas) if (dist(p) < 3) est.baloes.push({ x: p.x, y: p.y + 1.6 + p.para.length * 0.32, z: p.z, texto: p.para.map((q) => `${q.nome}: ${lado(q.x - p.x, q.z - p.z)}`).join(' · '), placa: true });
  }
  // ── sinais do destino: vaga-lumes em volta, a fumaça da chaminé mais alta e a voz do morador crescendo ──
  let chama = 0;
  function sinais(dt, a) {
    const d = dist(a); if (d < 34) { const k = lim(1 - (d - 4) / 30, 0.15, 1); if (acaso() < dt * (3 + 7 * k)) { const g = acaso() * 6.283, r = 0.8 + acaso() * 2.2, v = acaso() < 0.5 ? 1 : -1; emitir({ x: a.x + cosn(g) * r, y: a.y + 0.3 + acaso() * 1.9, z: a.z + sen(g) * r, vx: -sen(g) * 0.45 * v, vy: 0.14, vz: cosn(g) * 0.45 * v, grav: -0.02, vida: 2.1, cores: [10, 10, 11, 7], tam: acaso() < 0.3 ? 2 : 1 }); } }
    if (est.zona === 'vale' && d < 110 && acaso() < dt * 5) { const f = K.fumacas().find((q) => Math.hypot(q.x - a.x, q.z - a.z) < 7); if (f) emitir({ x: f.x, y: f.y, z: f.z, vx: 0.22 + acaso() * 0.1, vy: 1.25, vz: 0.08, grav: -0.12, vida: 5.4, cores: [7, 6, 7, 13], tam: 3 }); }
    chama -= dt; if (d < 36 && chama <= 0 && !est.trans) { const k = lim(1 - (d - 3) / 33, 0.08, 1), c = [...K.casas, ...(est.zona === 'bosque' ? K.bosque().casas : [])].find((q) => q.nome === a.nome); chama = 5 - 3.2 * k; if (c) som.chamado?.(c.id, k); if (c && d < 15 && livre()) grito = { t: est.t, x: a.x, y: a.y + 1.4, z: a.z, s: VOZ[c.id] }; }
    if (grito && est.t - grito.t < 1.2 && grito.s && livre()) est.baloes.push({ x: grito.x, y: grito.y, z: grito.z, texto: grito.s, coaxo: true, idade: est.t - grito.t });
  }
  let grito = null; const VOZ = { lesma: 'LÁ LÁ LÁ...', tatu: 'SNIF, SNIF...', tartaruga: 'HUMM, HUMM...', grilos: 'CRI! CRI!', coruja: 'UH-UH!', mariposa: 'AI, MINHA COLUNA...', aranha: 'TIC, TIC, TIC...', preguica: 'ZZZ...' };
  // ── o vaga-lume guia ──
  const G = { on: 0, x: 0, y: 0, z: 0, r: 0 }; let perdido = 0, melhor = 1e9, qual = '';
  /** o próximo ponto do caminho: se o rio está no meio, primeiro a ponte mais à mão */
  function rumo(a) {
    if (est.zona !== 'vale') return a; const d = dist(a), n = Math.ceil(d / 2); let rio = false; for (let k = 1; k < n && !rio; k++) { const t = k / n; rio = distRio(sapo.x + (a.x - sapo.x) * t, sapo.z + (a.z - sapo.z) * t) < 2.4; } if (!rio) return a; let m = a, nota = 1e9; for (const [x, z] of PONTES) { const q = Math.hypot(x - sapo.x, z - sapo.z) + Math.hypot(a.x - x, a.z - z); if (q < nota) { nota = q; m = { x, z }; } } return nota > d * 1.7 || dist(m) < 5 ? a : m;
  }
  X.podeDica = () => !facil() && !est.titulo && !est.trans && !est.painel && !est.dentro && !K.ocupado() && !!K.alvo();
  X.dica = (sozinho = false) => { if (!X.podeDica() || G.on > 0) return false; G.on = TEMPO_GUIA; const g = X.passoGuia; g.novo = true; perdido = 0; melhor = 1e9; som.guia?.(); K.vibrar(12); avisar(est.zona === 'bosque' ? 'O LUMINHO VAI NA FRENTE: SIGA!' : sozinho ? 'PERDIDO? SIGA O VAGA-LUME!' : 'SIGA O VAGA-LUME!', 2.6); return true; };
  X.passoGuia = (dt) => {
    for (const z of ZONA_MALHA) { const g = P.guia[z]; if (g && (z !== est.zona || G.on <= 0)) g.m.visible = g.a.visible = false; } const a = K.alvo(); if (G.on <= 0 || !a || est.titulo || est.dentro) { G.on = Math.max(0, G.on - dt); return; }
    if (!est.painel && !est.falas.length) G.on -= dt; const b = rumo(a), dx = b.x - sapo.x, dz = b.z - sapo.z, d = Math.hypot(dx, dz) || 1, f = Math.min(d, 3.1), fim = lim(1 - G.on / 0.9, 0, 1), solo = (x, z) => Math.max(altura(x, z), sapo.y - 1.2), px = sapo.x + dx / d * f + 0.35 * sen(est.t * 2.1), pz = sapo.z + dz / d * f + 0.35 * cosn(est.t * 1.7), alto = (a.y ?? 0) - sapo.y, py = Math.max(sapo.y, solo(px, pz)) + 1.05 + 0.16 * sen(est.t * 3.4) + (d < 9 ? 0 : lim(alto * 0.15, -0.6, 1.4)) + fim * fim * 4;
    if (X.passoGuia.novo) { X.passoGuia.novo = false; G.x = sapo.x; G.y = sapo.y + 0.9; G.z = sapo.z; G.r = Math.atan2(dx, dz); } const k = 1 - Math.exp(-dt * 4.2), ax = G.x, az = G.z; G.x += (px - G.x) * k; G.y += (py - G.y) * k; G.z += (pz - G.z) * k; const r = Math.hypot(G.x - ax, G.z - az) > dt * 1.1 ? Math.atan2(G.x - ax, G.z - az) : Math.atan2(dx, dz); G.r += Math.atan2(sen(r - G.r), cosn(r - G.r)) * Math.min(1, dt * 7);
    const g = P.guia[est.zona]; if (g) { const e = Math.min(1, (TEMPO_GUIA - G.on) * 3) * (1 - 0.6 * fim) * 1.25; g.m.visible = g.a.visible = G.on > 0.02; g.m.position.set(G.x, G.y, G.z); g.a.position.copy(g.m.position); g.m.rotation.set(0.16 * sen(est.t * 3.4), G.r, 0, 'YXZ'); g.a.rotation.copy(g.m.rotation); g.m.scale.setScalar(Math.max(0.01, e)); g.a.scale.set(Math.max(0.01, e), Math.max(0.01, e * (0.55 + 0.6 * Math.abs(sen(est.t * 26)))), Math.max(0.01, e)); }
    if (acaso() < dt * 16) emitir({ x: G.x - sen(G.r) * 0.3, y: G.y - 0.05, z: G.z - cosn(G.r) * 0.3, vx: 0, vy: -0.12, vz: 0, grav: 0, vida: 1.1, cores: [10, 10, 7], tam: 1 });
  };
  // ── o mapa ──
  const V = {}; let salvaMapa = 0, ponto = 0; X.visto = (z) => (V[z] ??= lerMapa(mist(), z));
  function passoMapa(dt) { ponto -= dt; salvaMapa -= dt; const z = est.zona; if (ponto > 0 || (z !== 'vale' && z !== 'bosque') || est.dentro) return; ponto = 0.4; const v = X.visto(z); if (revelar(v, z, sapo.x, sapo.z, sapo.estado === 'ar' && sapo.y - altura(sapo.x, sapo.z) > 8 ? 26 : 15)) { escreverMapa(mist(), z, v); if (salvaMapa <= 0) { salvaMapa = 12; K.salvar(); } } }
  X.refazer = () => { arrumarMist(mist()); for (const z of ['vale', 'bosque']) { const n = lerMapa(mist(), z), v = V[z]; if (v) for (let i = 0; i < v.length; i++) v[i] |= n[i]; else V[z] = n; } if (jaFeitos !== null && mist().feitos.every((q) => jaFeitos.includes(q))) arrumar(); };
  /** mapa pronto para quem já andou pelo mundo antes desta versão: as casas entregues e os lugares descobertos já vêm abertos */
  X.herdar = () => { const v = X.visto('vale'); if (v.some(Boolean)) return; let n = 0; for (const c of K.casas) if (c.entregue) { revelar(v, 'vale', c.x, c.z, 18); n++; } for (const m of K.marcos()) if (est.lugares?.[m.id]) { revelar(v, 'vale', m.x, m.z, 18); n++; } if (est.vistos.vale || n) revelar(v, 'vale', -14, 62, 20); escreverMapa(mist(), 'vale', v); };
  // ── a cada quadro ──
  X.passo = (dt) => {
    if (est.titulo || est.dentro) { X.passoGuia(dt); return; } passoMapa(dt); passoMisterios(dt); passoPistas(dt); const a = K.alvo();
    if (a && !facil()) { sinais(dt, a); const d = dist(a), q = est.zona + a.nome; if (q !== qual || d > melhor + 60) { qual = q; melhor = d; perdido = 0; } if (d < melhor - 4) { melhor = d; perdido = 0; } else if (livre() && !K.ocupado() && d > 8) perdido += dt; if (perdido > TEMPO_PERDIDO && ZONA_MALHA.includes(est.zona)) X.dica(true); }
    X.passoGuia(dt);
  };
  X.perdido = (s) => { if (s !== undefined) perdido = s; return perdido; }; X.guia = G;
  // ── o que a tela mostra ──
  const desvio = (id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 498.5 - 1; };   // o erro de cada "?" é sempre o mesmo: a faixa não treme nem entrega o centro
  X.bussola = (a) => {
    if (facil() || !K.opc.bussola || est.titulo || est.painel || est.trans || est.dentro || est.cartao || est.cozinha || K.calada()) return null; const olhar = K.olhar(), z = est.zona, s = mist();
    const q = z === 'vale' || z === 'bosque' ? naBussola(s, M.filter((m) => m.zona === z).map((m) => ({ id: m.id, ...X.lugar(m.id) })), sapo).map((m) => { const l = larguraMisterio(achadas(s, m.id).length, por(m.id).pistas.length, m.d); return { id: m.id, az: azimute(m.x - sapo.x, m.z - sapo.z) + desvio(m.id) * l * 0.6, larg: l, fixo: s.fixo === m.id }; }) : [];
    return { olhar, alvo: a ? { az: azimute(a.x - sapo.x, a.z - sapo.z), icone: a.icone ?? null, carta: !a.icone && X.cartas().some((c) => c.nome === a.nome), alto: z === 'vale' ? 0 : lim(Math.round(((a.y ?? sapo.y) - sapo.y) / 5), -1, 1) } : null, mist: q, dica: X.podeDica(), guia: G.on > 0, chama: perdido > TEMPO_PERDIDO - 20 };
  };
  X.lista = () => MISTERIOS.filter((m) => achadas(mist(), m.id).length || resolvido(mist(), m.id)).map((m) => ({ id: m.id, nome: m.nome, zona: m.zona, n: achadas(mist(), m.id).length, de: m.pistas.length, feito: resolvido(mist(), m.id), fixo: mist().fixo === m.id, ...X.lugar(m.id) }));
  X.fixar = (id) => { const s = mist(); s.fixo = s.fixo === id ? null : id; som.toque(); K.salvar(); };
  X.placas = P.placas; X.figura = figura; X.total = MISTERIOS.length; X.feitos = () => quantos(mist()); X.figuras = () => MISTERIOS.map((m) => ({ id: m.id, nome: m.nome, fig: m.fig, feito: resolvido(mist(), m.id), pistas: m.pistas.filter((p, i) => achadas(mist(), m.id).includes(i)).map((p) => (p.t === 'morador' ? `${p.diz.split(':')[0]} SABE DE ALGUMA COISA` : p.t === 'bilhete' ? 'TEM UM BILHETE NO CAMINHO' : p.diz)) }));
  X.arrumar = arrumar; return X;
}
