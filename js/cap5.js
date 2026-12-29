// Capítulo 5: o Ninho das Nuvens. Aqui: a entrada (outra pena cai no Cume, o Capitão Zum dá a folha, o vento leva até lá), a apresentação de cada morador, as
// dicas de caminho e a volta pelo redemoinho. A missão está em cap5-missao.js, a chuva de envelopes em cap5-chuva.js e os extras em cap5-extras.js.
// Progresso em est.c5 (vai para o jogo salvo): { fase: pena → folha → ninho, etapa: a da missão, lugares: [ids das ilhas], falou: [ids de quem já se apresentou] }
import * as THREE from 'three';
import { CUME, SERRA } from './serra-forma.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { criarFolha } from './folha.js';
import { fita, helice, malhaDeFitas } from './fitas.js';
import { CONVERSAS, CUME5, CUME5B, FRASES, PRIMEIRA } from './cap5-falas.js';
import { DEPOIS, PROVA } from './cap5-textos.js';
import { criarMissao } from './cap5-missao.js';
import { criarChuva } from './cap5-chuva.js';
import { criarExtras } from './cap5-extras.js';
import { criarProva } from './cap5-prova.js';
import { criarCeu } from './cap5-ceu.js';

const NOME = { urbano: 'SEU URBANO', teca: 'TECA', ventinho: 'VENTINHO', zum: 'CAPITÃO ZUM', cegonha: 'DONA CEGONHA' }, COM = { urbano: 'O SEU URBANO', teca: 'A TECA', ventinho: 'O VENTINHO', zum: 'O CAPITÃO', cegonha: 'A DONA CEGONHA' };
const PENA = { x: SERRA.x + 27.4, z: SERRA.z - 147, y: CUME.topo }, VENTO = { x: SERRA.x + 23.9, z: SERRA.z - 145.3, y: CUME.topo, r: 1.2 };   // na pedra seca, em volta do olho d'água

export function criarCapitulo5(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir } = K, C = {}, S = () => { const c = (est.c5 ??= {}); c.lugares ??= []; c.falou ??= []; return c; }, N = () => K.ninho(), G = () => N().gente, dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z);
  const livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel && !est.cartao, chao = () => sapo.estado !== 'ar', agenda = [], depois = (t, f) => agenda.push({ t, f });
  let cume = null, dentro = 0, tt = 0, subindo = null, balao = null, calado = 3, voo = null; const rodizio = {};
  const passoAgenda = (dt) => { for (const a of [...agenda]) if ((a.t -= dt) <= 0 && !est.falas.length) { agenda.splice(agenda.indexOf(a), 1); a.f(); } };

  // ── no Cume da Serra ──
  const estouro = (p, cores, n = 26) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2.2; emitir({ x: p.x, y: p.y + 0.3, z: p.z, vx: Math.sin(a) * v, vy: 1 + Math.random() * 2.4, vz: Math.cos(a) * v, grav: 3.4, vida: 0.9, cores, tam: 3 }); } };
  /** a missão do Ninho só começa com a Serra entregue; antes disso dá para voar, passear e conhecer quem mora lá */
  const historia = () => !!est.teste || est.c4?.fase === 'fim';
  const X = { ...K, S, N, G, historia, NOME, dist, livre, chao, depois, estouro, voo: () => !!voo, perto: (id, r) => perto(id, r), comecarChuva: () => chuva.comecar(), irPara: (p) => K.colocar(N().X0 + p.x, p.y, N().Z0 + p.z, null) }, missao = criarMissao(X), chuva = criarChuva(X), extras = criarExtras(X), prova = criarProva(X), ceu = criarCeu(X); X.paraCasa = missao.paraCasa;
  /** fim da chuva: de volta ao Ninho, com todo mundo em roda da Dona Cegonha */
  X.voltarAoNinho = () => { const n = G().npcs.cegonha; G().casa('cegonha'); K.colocar(n.x + 0.6, n.y, n.z + 5.2, Math.PI); missao.vai('ultima'); missao.reunir(); };
  const espera = () => !!K.serra() && !est.teste?.serra && (est.c4?.fase === 'fim' || est.viz?.gancho > 0 || est.c5?.fase === 'ninho'), ocupada = () => K.cap4.ocupado();
  /** ele espera no Cume enquanto a pena, a folha ou a primeira subida estão por acontecer */
  C.zumNoCume = () => espera() && est.c4?.fase === 'fim' && ['pena', 'folha'].includes(est.c5?.fase);
  function montarCume() {
    const s = K.serra(), g = new THREE.Group(), REG = () => 4, L = [], P = (geo, m, c) => L.push(peca(geo, m, c, c, REG));
    // a pena branca, com a ponta preta e o carimbo
    for (let k = 0; k < 7; k++) { const f = k / 6, w = 0.13 * Math.sin(0.5 + f * 2.3); P(new THREE.BoxGeometry(w * 2, 0.02, 0.13), mat4(0.05 * Math.sin(f * 2), 0.02 * Math.sin(f * 3), -0.35 + f * 0.7), f > 0.75 ? R.preto : R.nuvemViva); } P(new THREE.BoxGeometry(0.025, 0.035, 1.0), mat4(0, 0.01, -0.08), R.pedra); P(new THREE.BoxGeometry(0.13, 0.03, 0.1), mat4(0.02, 0.015, 0.08, 0.3), R.flVermelha);
    const pena = new THREE.Mesh(juntar(L), s.mat), forca = { value: 1 }, vento = malhaDeFitas([0, 1, 2, 3, 4, 5].map((k) => fita(helice(VENTO.x, VENTO.z, 1.5 + 0.2 * (k % 3), VENTO.r * [1, 0.65, 0.85, 1.1][k % 4], VENTO.y, VENTO.y + 15, k * 2.4), 0.16)).concat([0, 1, 2].map((k) => fita(helice(VENTO.x, VENTO.z, 0.9, VENTO.r * [0.92, 0.8, 1][k], VENTO.y, VENTO.y + 15, k * 2.1, 30), [1.4, 1, 1.2][k]))), [0xffffff, 0x6fc3f7], forca, 6), F = criarFolha(s.mat);
    g.add(pena, vento); s.cena.add(g); cume = { serra: s, g, pena, vento, F, abre: 0, cai: 0 };
  }
  C.soltou = () => { cume = null; subindo = null; agenda.length = 0; };   // a Serra saiu da memória e levou a pena e o vento junto
  C.passoSerra = (dt) => {
    if (!espera()) return; if (cume?.serra !== K.serra()) { montarCume(); tt = 0; } tt += dt; const c = S(), q = cume; passoAgenda(dt);
    if (!c.fase && tt > 1.5 && livre() && !ocupada()) { c.fase = 'pena'; q.cai = 1; salvar(); som.presente(); falar(CUME5.avisa); }
    q.pena.visible = c.fase === 'pena'; if (q.pena.visible) { q.cai = Math.max(0, q.cai - dt / 6); const t = est.t; q.pena.position.set(PENA.x + 0.5 * Math.sin(t * 1.1) * (0.4 + q.cai), PENA.y + 0.55 + 0.12 * Math.sin(t * 1.7) + 12 * q.cai, PENA.z + 0.3 * Math.cos(t * 0.9)); q.pena.rotation.set(0.35 * Math.sin(t * 1.3), t * 0.7, 0.4 * Math.cos(t * 1.1)); if (Math.random() < dt * 6) emitir({ x: q.pena.position.x + (Math.random() - 0.5), y: q.pena.position.y + (Math.random() - 0.3) * 0.7, z: q.pena.position.z + (Math.random() - 0.5), vy: 0.25, vida: 0.9, cores: [10, 7, 9], tam: 2 }); }
    const sopra = !!c.fase && c.fase !== 'pena'; q.vento.visible = sopra; if (sopra && dist(VENTO) < 40 && Math.random() < dt * 8) { const a = Math.random() * 6.283; emitir({ x: VENTO.x + Math.cos(a) * VENTO.r, y: VENTO.y + 0.2 + Math.random() * 2, z: VENTO.z + Math.sin(a) * VENTO.r, vx: -Math.sin(a) * 1.2, vy: 4, vz: Math.cos(a) * 1.2, vida: 1.2, cores: [7, 7, 12], tam: 1 }); }
    if (c.fase === 'pena' && livre() && !ocupada() && chao() && dist(PENA) < 2.6 && Math.abs(sapo.y - PENA.y) < 1.5) { c.fase = 'folha'; salvar(); som.carta(); vibrar([20, 30, 40]); falar(est.c4?.fase === 'fim' ? CUME5.pena : CUME5B); depois(0.3, () => { som.presente(); avisar('FOLHA DE EMBAÚBA: AGORA VOCÊ PLANA NO NINHO', 3.2); }); }
    // entrou na coluna de vento com as penas: ela leva sozinha (o botão continua ali para quem chega devagar)
    if (sopra && !subindo && !est.trans && livre() && !ocupada() && !K.serra().gancho?.ativo && !K.serra().trilho && dist(VENTO) < VENTO.r + 0.1 && sapo.y > VENTO.y - 0.6 && sapo.y < VENTO.y + 9) { if ((dentro += dt) > 0.35) { dentro = 0; C.subir(); } } else dentro = 0;
    // a subida: o vento pega a folha e leva; o cartão do capítulo entra com ele já no alto
    if (subindo) { subindo.t += dt; const a = Math.min(1, subindo.t / 0.35); q.F.folha.visible = true; q.F.anima(Math.max(0.05, a + 0.25 * Math.sin(a * Math.PI)), 0, 1, subindo.t, dt); q.F.voa(dt, { aberta: true, inclina: 0.1 * Math.sin(subindo.t * 1.6), bico: 0.05, vento: 1, vy: sapo.vy, t: subindo.t }); if (subindo.t > 1.5 && !subindo.foi) { subindo.foi = true; K.irAoNinho(!C.conhece()); } }
  };
  C.subindo = () => !!subindo;
  C.subir = () => { if (subindo || est.trans) return; subindo = { t: 0 }; sapo.corpo.add(cume.F.folha); Object.assign(sapo, { estado: 'ar', nadando: false, t: 0, vy: 3, vx: 0, vz: 0, alto: true, tipoPulo: null, miudo: null, carga: null, grudado: null, guiado: null }); som.farfalhar(); vibrar([15, 20, 40]); };
  C.parou = () => { subindo = null; cume?.F.folha.removeFromParent(); };
  /** no Cume quem manda no ar durante a subida é o vento (mesmo gancho do planar do Ninho) */
  C.planarNaSerra = (dt, s) => { if (!subindo) return false; if (cume) s.plana = { F: cume.F, gira: 0.1 * Math.sin(subindo.t * 1.6), v: 1, vento: 1 }; const k = 1 - Math.exp(-dt * 3); s.vx += ((VENTO.x - s.x) * 1.6 - s.vx) * k; s.vz += ((VENTO.z - s.z) * 1.6 - s.vz) * k; s.vy += (6 - s.vy) * (1 - Math.exp(-dt * 2.2)); s.yTopo = s.y; return true; };
  C.conhece = () => est.c5?.fase === 'ninho';
  C.acoesSerra = () => (espera() && !subindo && est.c5?.fase && est.c5.fase !== 'pena' && chao() && dist(VENTO) < 3 && Math.abs(sapo.y - VENTO.y) < 1.5 && !ocupada() ? [{ rot: 'SUBIR AO NINHO', icone: 'seta', cor: 11, f: C.subir }] : []);
  const pendente = () => espera() && !subindo && !ocupada() && ['pena', 'folha'].includes(est.c5?.fase) && (est.c4?.fase === 'fim' || dist(VENTO) < 24);   // com cartas da Serra por entregar, a seta delas manda; no Cume, o vento chama
  C.alvoSerra = () => (!pendente() ? null : est.c5.fase === 'pena' ? { nome: 'A PENA NO CUME', ...PENA } : { nome: 'VENTO DO CUME', ...VENTO });
  C.missaoSerra = () => (subindo ? 'SEGURE FIRME NA FOLHA!' : !pendente() ? null : est.c5.fase === 'pena' ? 'OUTRA PENA CAIU NO CUME DA SERRA' : 'O VENTO DO CUME SOBE ATÉ O NINHO');
  C.NASCE = [VENTO.x - SERRA.x + 0.2, VENTO.z - SERRA.z + 2.7, 2.6];

  // ── no Ninho ──
  C.entrou = () => { const c = S(); c.fase = 'ninho'; agenda.length = 0; balao = voo = null; calado = 3; tt = 0; C.parou(); const z = G().npcs.zum; G().reiniciar(); z.modo = 0; if (!c.falou.includes('zum')) longe(); if (c.lugares.includes('redemoinho')) N().pontes.forEach((P) => { if (P.id === 'varal' || c.lugares.includes('ninho')) N().armar(P, P.postos.length); }); chuva.parar(); missao.entrou(); extras.entrou(); prova.entrou(); ceu.entrou(); salvar(); };
  /** saindo do Ninho (o redemoinho da volta) */
  C.saiu = () => { chuva.parar(); ceu.saiu(); est.brinca = null; };
  const longe = () => { const n = G().npcs.zum; G().ar('zum', n.lar.x, 90, n.lar.z, n.lar.rumo); };
  /** a primeira visita ao Redemoinho: ele chega voando, dá a volta na ilha e pousa */
  const passoVoo = (dt) => { voo.t += dt; const n = G().npcs.zum, l = n.lar, u = Math.min(1, voo.t / 3.4), k = 1 - (1 - u) ** 2, a = l.rumo + 3.6 * (1 - k), d = 15 * (1 - k), x = l.x + Math.sin(a) * d, z = l.z + Math.cos(a) * d, y = l.y + 9 * (1 - k) ** 1.4; n.modo = u < 0.94 ? 1 : 0; const vx = x - n.x, vz = z - n.z; G().ar('zum', x, y, z, u > 0.86 ? l.rumo : Math.atan2(vx, vz)); if (u >= 1) { voo = null; G().casa('zum'); n.modo = 0; som.pouso(0.4); n.vida.festejar?.(2); apresentar('zum'); } };
  const apresentar = (id) => { const c = S(); if (c.falou.includes(id)) return; c.falou.push(id); salvar(); balao = null; calado = 5; if (id === 'zum') som.apito(); else som.toque(); G().npcs[id]?.vida.festejar?.(2); falar(PRIMEIRA[id]); };
  const perto = (id, r = 3.4) => { const n = G().npcs[id]; return chao() && dist(n) < r && Math.abs(n.y - sapo.y) < 2.2; };
  C.passo = (dt) => {
    tt += dt; passoAgenda(dt); const c = S(), n = N(); if (chuva.ativa()) { chuva.passo(dt); G().quem = est.falas.length ? quem() : null; return; } if (voo) passoVoo(dt);
    if (chao()) for (const a of n.areas) if (!c.lugares.includes(a.id) && Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r + 0.3 && sapo.y - a.y > -0.4 && sapo.y - a.y < 1.3) { c.lugares.push(a.id); salvar(); som.presente(); avisar(a.nome, 2.2); }
    if (livre() && tt > 0.8) {
      for (const id of ['urbano', 'teca', 'ventinho', 'cegonha']) if (!c.falou.includes(id) && perto(id)) return apresentar(id);
      if (!c.falou.includes('arquivo') && c.lugares.includes('arquivo') && chao() && Math.hypot(n.areas[3].x - sapo.x, n.areas[3].z - sapo.z) < 4.6 && sapo.y > 18) return apresentar('arquivo');
      if (historia() && !voo && c.falou.includes('ventinho') && !c.falou.includes('zum') && chao() && Math.hypot(n.areas[2].x - sapo.x, n.areas[2].z - sapo.z) < 7 && Math.abs(sapo.y - 12) < 1) { voo = { t: 0 }; const z = G().npcs.zum; z.modo = 1; som.apito(); }
    }
    if (!voo) missao.passo(dt); extras.passo(dt); prova.passo(dt); ceu.passo(dt); G().quem = est.falas.length ? quem() : null; passoBaloes(dt);
  };
  const quem = () => Object.keys(NOME).find((k) => NOME[k] === K.quemFala()) ?? null, falasDe = (tipo, m) => (missao.passou('cegonha') && DEPOIS[tipo][m]) || (tipo === 'frases' ? FRASES : CONVERSAS)[m];
  const passoBaloes = (dt) => {
    calado -= dt; if (balao) { balao.t += dt; const n = G().npcs[balao.id]; if (balao.t > balao.dur || est.falas.length || dist(n) > 9) balao = null; else est.baloes.push({ x: n.x, y: n.y + n.H + 0.35, z: n.z, texto: balao.texto, quem: NOME[balao.id], novo: false, idade: balao.t }); return; }
    if (calado > 0 || voo || !livre() || missao.balao() || missao.calada() || extras.correndo() || ceu.correndo() || prova.festa()) return; let m = null, d = 6; for (const id in NOME) { const n = G().npcs[id], e = dist(n); if (S().falou.includes(id) && e < d && Math.abs(n.y - sapo.y) < 4) { d = e; m = id; } } if (!m) return;
    const L = falasDe('frases', m), i = rodizio[m] = ((rodizio[m] ?? Math.floor(Math.random() * L.length)) + 1) % L.length; balao = { id: m, texto: L[i], t: 0, dur: 2.4 + L[i].length * 0.055 }; calado = balao.dur + 4.5; som.resmungo(NOME[m], L[i]);
  };
  const conversar = (id) => { const L = falasDe('conversas', id), i = rodizio['c' + id] = ((rodizio['c' + id] ?? -1) + 1) % L.length; balao = null; calado = 6; G().npcs[id].vida.festejar?.(1); falar(L[i]); };
  C.acoes = () => {
    if (chuva.ativa()) return chuva.acoes(); const L = []; if (ceu.correndo()) return ceu.acoes(); if (voo || !chao() || missao.festa() || prova.festa()) return L; const q = extras.acoes(); if (extras.correndo()) return q; L.push(...prova.acoes(), ...missao.acoes(), ...q, ...ceu.acoes()); let m = null, d = 3.4; for (const id in NOME) if (S().falou.includes(id) && perto(id) && dist(G().npcs[id]) < d) { d = dist(G().npcs[id]); m = id; }
    if (m && !(missao.agora() && missao.voando(m))) L.push({ rot: `FALAR COM ${COM[m]}`, icone: 'fala', cor: 7, f: () => conversar(m) }); if (dist(N().desce) < 2.2 && Math.abs(sapo.y - N().desce.y) < 1) L.push({ rot: 'DESCER AO CUME', icone: 'casa', cor: 11, f: K.descerAoCume }); return L;
  };
  /** quem mostra o selo de fala em cima da cabeça */
  C.selos = () => (chuva.ativa() || extras.correndo() || ceu.correndo() || missao.festa() ? [] : voo ? G().lista.filter((n) => n.id !== 'zum') : G().lista).filter((n) => Math.abs(n.y - sapo.y) < 4);
  /** a ilha em que ele está (ou a última), e a próxima da subida */
  const passada = () => { const n = N(), i = n.areas.findIndex((a) => a.id === n.firme?.ilha); return Math.max(0, i); };
  const proximo = () => { const c = S(), n = N(); return n.areas.find((a) => !c.lugares.includes(a.id)) ?? null; }, faltaFalar = () => Object.keys(NOME).find((id) => !S().falou.includes(id) && (id !== 'zum' || historia()));
  /** a missão pede uma ilha: de baixo, a próxima parada da subida; de cima, a própria ilha */
  const rota = (h) => { const n = N(), i = passada(), k = n.areas.findIndex((a) => a.id === h.onde()); return h.direto?.() || k === i ? null : k > i ? { sobe: n.areas[i + 1], i } : { desce: n.areas[k], i }; };
  C.alvo = () => {
    if (est.trans || N().volta || chuva.ativa() || missao.festa()) return null; if (ceu.correndo()) return ceu.alvo(); if (extras.correndo()) return extras.alvo(); const h = missao.agora(); if (h) { const r = rota(h); return r ? r.sobe ?? r.desce : h.alvo(); } if (missao.passou('ultima')) return prova.alvo();
    const a = proximo(); if (a) return a; const f = faltaFalar(); if (!f) return null; const n = f === 'zum' ? N().areas[2] : G().npcs[f]; return { nome: NOME[f], x: n.x, z: n.z, y: n.y }; };
  /** como se sai da ilha i para a seguinte */
  let voou = false;   // abriu a folha depois da varanda: a dica do pulo já serviu e só volta se ele voltar a pisar lá
  const dica = (i) => {
    const n = N(); if (n.areas[i].id === 'varanda') { if (chao()) voou = false; else if (n.aberta) voou = true; if (voou) return null; }
    const P = n.pontes.find((p) => p.ilha.id === n.areas[i].id); if (P && !n.pronta(P)) return P.id === 'varal' ? 'SEGURE A NOTA E SOPRE AS NUVENS DA BEIRA' : `SOPRE AS NUVENS NO RUMO DO NINHO: ${P.postos.filter((q) => q.nuvem).length}/3`;
    return { varanda: 'PULE DA BEIRA E, NO AR, SEGURE O PULO', varal: 'PELA PONTE, ENTRE NAS FITAS AZUIS', redemoinho: n.molde.tipo === 'degrau' ? 'SUBA PELO LADO QUE LEVANTOU' : chao() && Math.abs(sapo.y - 12) > 1 ? 'PULE NUM LADO DA NUVEM E SUBA PELO OUTRO' : 'VENTO LARANJA: ESPERE ELE SOPRAR', arquivo: 'PELA PONTE, PLANE ATÉ O VENTO BRANCO' }[n.areas[i].id];
  };
  C.missao = () => {
    const n = N(), c = S(); if (chuva.ativa()) return chuva.missao(); if (n.volta) return n.volta.chega ? null : 'OPA! O MAR DE NUVENS DEVOLVE'; if (ceu.correndo()) return ceu.missao(); if (extras.correndo()) return extras.missao(); if (missao.festa()) return null;
    const h = missao.agora(); if (h) { const r = rota(h); return !r ? h.texto() : r.sobe ? dica(r.i) : `PLANE DE VOLTA: ${r.desce.nome}`; } if (missao.passou('ultima')) return prova.missao() ?? ceu.dica() ?? 'CORREIO DAS NUVENS EM DIA! PLANE À VONTADE';
    const a = proximo(), i = passada(); if (!a) { const f = c.falou.filter((q) => NOME[q]).length; return !c.falou.includes('urbano') ? 'FALE COM O SEU URBANO, NO MIRANTE' : !historia() && !faltaFalar() ? 'TERMINE AS CARTAS DA SERRA: O NINHO ESPERA' : f < 5 ? `CONHEÇA OS MORADORES DO NINHO: ${f}/5` : 'VOLTE AO SEU URBANO, NO MIRANTE'; }
    return n.areas[i + 1] !== a ? `PRÓXIMA PARADA: ${a.nome}` : dica(i);
  };
  C.evento = (ev) => { extras.evento(ev); ceu.evento(ev); }; C.sopro = () => { extras.sopro(); ceu.sopro(); }; C.parado = () => chuva.ativa() || ceu.preso() || missao.festa() || prova.festa(); C.olhar = () => (chuva.ativa() ? chuva.olhar() : null); C.camera = () => (chuva.ativa() ? chuva.camera() : null); C.cartao = () => extras.cartao(); C.podeJogar = () => !!N().correio && !chuva.ativa() && !extras.correndo() && !ceu.correndo() && !prova.festa(); C.cartaReal = () => (est.c5?.real ? PROVA.ler : null);
  C.partes = { missao, chuva, extras, prova, ceu };
  C.linhas = () => { const c = S(); return [C.missao() ?? 'O NINHO DAS NUVENS', `LUGARES ${c.lugares.length}/5 - MORADORES ${c.falou.filter((q) => NOME[q]).length}/5`, ...prova.linhas(), ...extras.linhas(), ...ceu.linhas()]; };
  return C;
}
