// Capítulo 6, o final: o Lago Real. A prova dos cinco selos, a ponte de luz, o Guardião, a revelação, a coroação com todo o Reino e o que vem depois.
// Progresso em est.c6 (vai para o jogo salvo): { fase: lago → fim, lugares, selos: [na bolsa ou postos], postos, luzes: [lampiões], serra, coroado, deve: [prêmios], caixas, cartao, creditos,
//   noturno: {…} (noturno.js) }. Save sem c6 começa vazio. Os prêmios saem um a um: fechar o jogo no meio não perde nada.
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { uCeu } from './ceu-noite.js';
import { asaReal, brilhosDaAsa } from './asa-real.js';
import { conquistarPremio } from './economia.js';
import { GUARDIAO, SELOS, TORRE, TRONO } from './lago-mapa.js';
import { arrumarReais, criarReais, QUEM } from './lago-reais.js';
import { criarRegata } from './lago-regata.js';
import { FALTA_CARTA, REGATA_FALA, ESTATUA, ALBUM_ABERTO, CHEGADA, CREDITOS, DEPOIS, DICA, FALA_CONVIDADO, PEGOU, PONTE, PRACA_FALTA, REVELA, TODOS } from './cap6-textos.js';

const REG = () => 4, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), S3 = (r, a = 7, b = 5) => new THREE.SphereGeometry(r, a, b);
const NOMES = { vale: 'VALE', bosque: 'BOSQUE', pantano: 'PÂNTANO', serra: 'SERRA', ninho: 'NINHO' }, suave = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
const lista = (v) => (Array.isArray(v) ? v : []);
/** arruma o que veio do jogo salvo: campo que falta nasce vazio, campo estranho é ignorado */
export function arrumarC6(c = {}) { for (const k of ['lugares', 'selos', 'postos', 'luzes', 'caixas']) c[k] = [...new Set(lista(c[k]))]; c.selos = c.selos.filter((s) => SELOS.includes(s)); c.postos = c.postos.filter((s) => c.selos.includes(s)); return arrumarReais(c); }

export function criarCapitulo6(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir } = X, Q = {}, S = () => (est.c6 = arrumarC6(est.c6 ?? {})), L = () => X.lago(), dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), P = (o) => ({ x: L().X0 + o.x, y: o.y, z: L().Z0 + o.z });
  const livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel && !est.cartao, chao = () => sapo.estado !== 'ar', agenda = [], depois = (t, f) => agenda.push({ t, f });
  let c = null, tt = 0, props = null, cena = null, noAr = null, paga = 0, dica = {}, filme = null, festaT = 0, foguete = 0; const rodizio = {};
  const vagar = () => L().gente.npcs.vagar;
  const estouro = (p, cores, n = 28, v0 = 1.4) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = v0 * (0.6 + Math.random()); emitir({ x: p.x, y: p.y, z: p.z, vx: Math.sin(a) * v, vy: 0.8 + Math.random() * 2.4, vz: Math.cos(a) * v, grav: 3.2, vida: 1, cores, tam: 3 }); } };

  const KR = { ...X, P, L, dist, livre, chao, depois, estouro, c: () => c }, reais = criarReais(KR), regata = criarRegata({ ...KR, portoes: reais.portoes }), pronta = () => completa() && reais.pronta(); Q.regata = regata; Q.reais = reais;

  // ── as três coisas que voam na cena: a carta, o Selo Completo com Asas e a coroa ──
  function montar() {
    const p = (g, m, cor) => peca(g, m, cor, cor, REG), malha = (l) => { const m = new THREE.Mesh(juntar(l), L().mat); m.visible = false; m.frustumCulled = false; L().cena.add(m); return m; }, OU = R.bandeira;
    const carta = malha([p(B(1.0, 0.66, 0.07), mat4(), R.nuvemViva), p(B(1.05, 0.71, 0.04), mat4(), R.flAmarela), p(K(0.46, 0.03, 3), mat4(0, 0.1, 0.035, 0, 1, 1, 0.62, 1.571), R.conchaCreme), p(C(0.15, 0.16, 0.06, 12), mat4(0, -0.04, 0.055, 0, 1, 1, 1, 1.571), R.flVermelha), ...[-0.06, 0, 0.06].map((x) => p(B(0.03, x ? 0.07 : 0.1, 0.03), mat4(x, -0.02, 0.09), OU)), p(B(0.16, 0.035, 0.03), mat4(0, -0.07, 0.09), OU)]);
    const cor = [R.papelVerm, R.lanterna, R.capimVivo, R.papelAzul, R.papelBranco], l = [p(C(0.62, 0.62, 0.1, 28), mat4(0, 0, 0, 0, 1, 1, 1, 1.571), OU)]; for (let k = 0; k < 24; k++) l.push(p(S3(0.075, 6, 4), mat4(Math.sin(k * 0.2618) * 0.64, Math.cos(k * 0.2618) * 0.64, 0), k % 2 ? OU : R.casco));
    for (let k = 0; k < 5; k++) for (const f of [1, -1]) { const g = new THREE.CylinderGeometry(0.53, 0.53, 0.05, 6, 1, false, k * 1.2566 - 0.6, 1.2); l.push(p(g, mat4(0, 0, f * 0.055, 0, 1, 1, 1, 1.571), cor[k])); }
    for (const f of [1, -1]) { l.push(p(C(0.27, 0.27, 0.05, 18), mat4(0, 0, f * 0.09, 0, 1, 1, 1, 1.571), R.nuvemViva), p(B(0.28, 0.07, 0.05), mat4(0, -0.02, f * 0.12), OU)); for (const [x, h] of [[-0.1, 0.12], [0, 0.18], [0.1, 0.12]]) l.push(p(K(0.05, h, 4), mat4(x, 0.01 + h / 2, f * 0.12), OU)); for (const [y, w] of [[-0.1, 0.32], [-0.155, 0.22]]) l.push(p(B(w, 0.03, 0.05), mat4(0, y, f * 0.11), R.gota)); }
    for (const s of [-1, 1]) for (const q of asaReal(s, 0)) l.push(p(q.g, mat4(s * 0.45, 0.06, -0.03, 0, 1.15), R[q.cor]));
    const q = [p(C(0.33, 0.3, 0.15, 18), mat4(), OU), p(new THREE.TorusGeometry(0.325, 0.032, 5, 20), mat4(0, -0.06, 0, 0, 1, 1, 1, 1.571), R.gota), p(new THREE.TorusGeometry(0.34, 0.028, 5, 20), mat4(0, 0.07, 0, 0, 1, 1, 1, 1.571), R.casco), p(S3(0.27, 12, 6), mat4(0, 0.08, 0, 0, 1, 0.7, 1), R.uniforme)];
    for (let k = 0; k < 5; k++) { const a = k * 1.2566, h = k ? 0.34 : 0.46, x = Math.sin(a), z = Math.cos(a); q.push(p(K(0.095, h, 4), mat4(x * 0.31, 0.07 + h / 2, z * 0.31, a, 1, 1, 0.5, 0.12), OU), p(new THREE.OctahedronGeometry(0.058), mat4(x * 0.36, 0.11 + h, z * 0.36, a, 0.8, 1.25, 0.8), cor[k]), p(S3(0.045), mat4(x * 0.335, 0, z * 0.335), cor[(k + 2) % 5])); const w = a + 0.628; q.push(p(K(0.06, 0.2, 4), mat4(Math.sin(w) * 0.31, 0.17, Math.cos(w) * 0.31, w, 1, 1, 0.5, 0.1), R.gota)); }
    for (const [n, r, inc, cr] of [[8, 0.16, 0.8, R.petala], [6, 0.08, 0.4, R.flRosa]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r * 9; q.push(p(K(0.065, 0.26, 4), mat4(Math.sin(a) * r, 0.31, Math.cos(a) * r, a, 1, 1, 0.45, inc), cr)); } q.push(p(S3(0.075, 9, 6), mat4(0, 0.47, 0), R.gota), p(K(0.055, 0.13, 8), mat4(0, 0.57, 0), R.gota));
    const selo = malha(l); selo.add(brilhosDaAsa([mat4(0.45, 0.06, -0.03, 0, 1.15), mat4(-0.45, 0.06, -0.03, 0, 1.15)])); props = { lago: L(), carta, selo, coroa: malha(q) };
  }

  Q.entrou = () => {
    c = S(); if (!c.fase) c.novo = true; c.fase ??= 'lago';   // quem começa agora entrega as quatro Cartas Reais antes da Coroação; quem já estava no Lago escolhe
    agenda.length = 0; tt = 0; noite = 0; cena = noAr = filme = null; paga = 1.4; dica = {}; festaT = 0; emCoroa = false; if (props?.lago !== L()) montar(); for (const k of ['carta', 'selo', 'coroa']) props[k].visible = false; L().arrumar({ selos: c.selos, postos: c.postos, luzes: c.luzes, serra: c.serra }); L().gente.reiniciar(); vagar().reverencia = 0; reais.entrou();
    L().gente.festa(false); if (c.coroado) L().gente.convidar().then(() => { if (est.zona === 'lago' && c.coroado) L().gente.festa(true); }); salvar();
  };
  Q.saiu = () => { regata.saiu(); filme = null; cena = null; };
  const faltam = () => SELOS.filter((s) => !c.selos.includes(s)), completa = () => c.postos.length === 5, soltar = () => Object.assign(sapo, { carga: null, vx: 0, vz: 0 });

  // ── os selos ──
  function pegar(s) { s.estado = 'bolsa'; if (!c.selos.includes(s.id)) c.selos.push(s.id); salvar(); const n = c.selos.length; som.presente(); som.pim?.(1, n * 2); vibrar([20, 30, 50]); estouro({ x: sapo.x, y: sapo.y + 1.1, z: sapo.z }, [10, 9, 7, 15], 44); avisar(`SELO ${s.id === 'serra' ? 'DA' : 'DO'} ${NOMES[s.id]}: ${n}/5`, 2.6); depois(0.5, () => falar([PEGOU[s.id], ...(n === 5 ? TODOS : [])])); }
  function passoSelos(dt) {
    if (cena || est.trans || est.titulo) return;
    for (const s of L().selos) if (s.estado === 'espera' && !s.voo && Math.hypot(s.m.position.x - sapo.x, s.m.position.z - sapo.z) < 1.35 && Math.abs(sapo.y + 0.75 - s.lar.y) < 1.7) { pegar(s); return; }
    // na Praça, cada selo da bolsa voa para o seu pedestal, um de cada vez, e a cor dele acende na ponte
    const pr = L().ilha('praca'); if (!noAr && L().firme === 'praca' && chao() && livre() && dist(pr) < pr.r) { const id = SELOS.find((q) => c.selos.includes(q) && !c.postos.includes(q)); if (id) { noAr = id; L().voarSelo(id, { x: sapo.x, y: sapo.y + 1.2, z: sapo.z }, 'posto', 1.1); som.farfalhar(); vibrar(12); } }
  }
  const nada = () => sapo.nadando;
  function passoDicas() {
    if (!livre() || est.aviso || cena || !chao()) return;
    for (const s of faltam()) { const o = s === 'vale' ? { x: L().X0 - 7, z: L().Z0 + 27.5 } : s === 'ninho' ? null : L().ilha(s); if (o && !dica[s] && dist(o) < (s === 'vale' ? 3.4 : s === 'pantano' ? 7.6 : 6)) { dica[s] = true; avisar(DICA[s], 3.8); return; } }
    if (!dica.ninho && c.selos.includes('serra') && !c.selos.includes('ninho') && sapo.y > 7.5) { dica.ninho = true; avisar(DICA.ninho, 3.8); return; }
    if (nada() && !dica.nada) { dica.nada = true; avisar('AQUI NINGUÉM SE PERDE: NADE ATÉ A BEIRA', 2.8); return; }
    if (L().firme === 'praca' && !dica.praca && faltam().length && !noAr) { dica.praca = true; avisar(PRACA_FALTA(faltam().length), 2.6); }
  }

  // ── a coroação ── cada passo espera a fala acabar. A câmera da cena é da própria cena (Q.camera)
  let emCoroa = false;   // da chegada ao Guardião até a festa acalmar
  /** a trilha do momento: a revelação, a marcha da coroação (até o fim da festa) ou a do Lago */
  Q.trilha = () => { if (!emCoroa) return 'lago'; if (cena && !['coroa', 'viva'].includes(cena.f)) return 'revelacao'; if (cena || filme || festaT > 0 || c.deve?.length) return 'coroacao'; emCoroa = false; return 'lago'; };
  const LUGAR = { x: GUARDIAO.x + Math.sin(GUARDIAO.rumo) * 3.1, z: GUARDIAO.z + Math.cos(GUARDIAO.rumo) * 3.1, y: TORRE.y };
  function comecar() { const p = P(LUGAR); soltar(); emCoroa = true; X.colocar(p.x, p.y, p.z, GUARDIAO.rumo + Math.PI); cena = { f: 'chega', t: 0, vai: 0 }; c.viu = true; som.toque(); L().gente.convidar(); falar(REVELA.chega); }
  const vai = (f) => { cena.f = f; cena.t = 0; cena.feito = false; };
  const brilha = (o, dt, n = 24) => { if (Math.random() < dt * n) emitir({ x: o.x + (Math.random() - 0.5) * 1.6, y: o.y + (Math.random() - 0.5) * 1.2, z: o.z + (Math.random() - 0.5) * 1.6, vy: -0.25, vida: 0.9, cores: [10, 7, 9], tam: 2 }); };
  function passoCena(dt) {
    const k = cena, g = vagar(), t = (k.t += dt), frente = GUARDIAO.rumo - Math.PI / 2, meio = { x: sapo.x * 1.02 - g.x * 0.02 + Math.sin(frente) * 0.7, y: TORRE.y + 2.15, z: sapo.z * 1.02 - g.z * 0.02 + Math.cos(frente) * 0.7 }; soltar();
    if (k.f === 'chega') { if (t > 0.4 && livre()) { vai('selo'); som.presente(); som.farfalhar(); } }
    else if (k.f === 'selo') { const m = props.selo, e = suave(t / 2); m.visible = true; m.position.set(sapo.x + (meio.x - sapo.x) * e, sapo.y + 0.8 + (meio.y - sapo.y - 0.8) * e + 0.08 * Math.sin(tt * 2), sapo.z + (meio.z - sapo.z) * e); m.rotation.set(0, frente + 6.283 * (1 - e) * 1.5 + 0.25 * Math.sin(tt * 0.8), 0); m.scale.setScalar(0.2 + 0.5 * e); brilha(m.position, dt, 30); if (t > 1.9 && !k.feito) { k.feito = true; som.bum(0.15); vibrar([20, 40, 60]); estouro(m.position, [10, 8, 11, 12, 7], 46, 1.8); const l = [...REVELA.selo]; if (!X.albumCheio()) l.splice(1, 0, ALBUM_ABERTO); falar(l); } if (k.feito && t > 2.4 && livre()) { vai('carta'); som.carta(); } }
    else if (k.f === 'carta') { const m = props.carta, e = suave(t / 1.6), s = props.selo; s.scale.setScalar(Math.max(0.001, 0.7 * (1 - suave(t / 0.8)))); s.visible = t < 0.8; m.visible = true; m.position.set(sapo.x + (meio.x - sapo.x) * e, sapo.y + 0.8 + e * 1.15 + 0.06 * Math.sin(tt * 2), sapo.z + (meio.z - sapo.z) * e); m.rotation.set(0, frente + 6.283 * (1 - e) + 0.2 * Math.sin(tt), 0.05 * Math.sin(tt * 1.4)); m.scale.setScalar(0.35 + 0.65 * e); brilha(m.position, dt); if (t > 1.6 && !k.feito) { k.feito = true; vibrar([20, 40, 60]); som.presente(); estouro(m.position, [8, 10, 7], 30); falar(REVELA.carta); } if (k.feito && t > 2.2 && livre()) coroar(); }
    else if (k.f === 'coroa') {   // no trono: a coroa desce, o Guardião se curva e a luz da Torre abre
      const m = props.coroa, topo = sapo.y + 1.12, e = suave((t - 0.6) / 3.2); g.reverencia = suave((t - 2) / 1.6); m.visible = t < 3.9; m.position.set(sapo.x, topo + 2.6 * (1 - e), sapo.z - 0.02); m.rotation.set(0, sapo.rumo + 6.283 * 1.5 * (1 - e), 0); m.scale.setScalar(1.05 - 0.35 * e); brilha(m.position, dt, 50);
      if (t > 3.8 && !k.feito) { k.feito = true; m.visible = false; X.vestirCoroa(); som.bum(0.35); som.presente(); vibrar([30, 40, 60, 40, 120]); estouro({ x: sapo.x, y: topo, z: sapo.z }, [10, 7, 9, 12, 14], 70, 2.4); festaT = 40; L().gente.festa(true); L().gente.alegrar(16); } if (t > 5.4) { vai('viva'); falar(REVELA.viva); } }
    else if (k.f === 'viva') { L().gente.alegrar(2); g.reverencia = Math.max(0, 1 - t / 2); if (t > 1 && livre()) { cena = null; filme = { t: 0, solta: false }; c.creditos = true; salvar(); } }
  }
  function coroar() {
    props.carta.visible = props.selo.visible = false; const p = P(TRONO); X.colocar(p.x, p.y, p.z + 1.35, 0); vai('coroa'); som.toque(); L().gente.convidar();
    c.coroado = true; c.fase = 'fim'; c.deve = ['coroa', 'manto', 'cartao', 'moedas', 'noturno']; salvar();   // daqui em diante o prêmio já é dele, mesmo se o jogo fechar
  }
  /** fogos no céu do Lago: um risco sobe e abre em flor, às vezes com a cor de uma província */
  const fogos = []; function passoFogos(dt) {
    if (festaT > 0) { festaT -= dt; if ((foguete -= dt) <= 0) { foguete = 0.5 + Math.random() * 0.8; const o = P({ x: TORRE.x + (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 13), y: 2, z: TORRE.z - 10 - Math.random() * 12 }); fogos.push({ ...o, t: 0, alvo: 8.5 + Math.random() * 5.5, cor: [[8, 14, 7], [10, 9, 7], [11, 10, 7], [12, 7, 6], [7, 10, 15], [14, 10, 7]][Math.random() * 6 | 0], tipo: Math.random() * 3 | 0 }); } }
    for (const q of [...fogos]) { q.t += dt; const f = q.t / 0.9; if (f < 1) { emitir({ x: q.x, y: 2 + (q.alvo - 2) * (1 - (1 - f) ** 2), z: q.z, vy: -1, vida: 0.4, cores: [10, 7], tam: 3 }); continue; } fogos.splice(fogos.indexOf(q), 1); som.bum(0.07); for (let k = 0; k < 44; k++) { const a = k * 2.399, u = 1 - 2 * (k + 0.5) / 44, r = Math.sqrt(1 - u * u), v = q.tipo === 1 && k % 2 ? 2.2 : 4.4; emitir({ x: q.x, y: q.alvo, z: q.z, vx: Math.cos(a) * r * v, vy: (q.tipo === 2 ? Math.abs(u) * 0.7 : u) * v + 1, vz: Math.sin(a) * r * v, grav: 2.2, vida: 1.3 + Math.random() * 0.4, cores: q.cor, tam: k % 3 ? 4 : 5 }); } }
  }
  function passoPremios(dt) {
    if (!c.deve?.length || !livre() || cena || filme || (paga -= dt) > 0) return; const q = c.deve[0], pago = () => { c.deve.shift(); if (!c.deve.length) delete c.deve; salvar(); }; paga = 3;
    if (q === 'coroa') { X.vestirCoroa(); pago(); som.presente(); avisar('COROA REAL DE OURO: NO GUARDA-ROUPA!', 3.2); }
    else if (q === 'manto') { if (!est.teste) conquistarPremio(est, 'rei'); pago(); som.presente(); vibrar([20, 30, 40]); estouro({ x: sapo.x, y: sapo.y + 0.9, z: sapo.z }, [8, 10, 7]); avisar('MANTO REAL DO CARTEIRO: ROUPA NOVA!', 3.2); }
    else if (q === 'cartao') { c.cartao = true; pago(); som.presente(); som.carta(); avisar('CARTÃO LENDÁRIO: O REI CARTEIRO, NO ÁLBUM!', 3.4); }
    else if (q === 'moedas') { pago(); X.ganharMoedas(150); }
    else if (q === 'noturno') { (c.noturno ??= {}).livre = true; pago(); falar(DEPOIS.noturno); depois(0.3, () => { som.presente(); avisar('CORREIO NOTURNO LIBERADO: VEJA NA PAUSA', 3.8); }); }
    else pago();
  }

  /** a festa pede céu escuro: na coroação anoitece sobre o Lago, os fogos aparecem e, quando ela acalma, o entardecer volta devagar */
  let noite = 0; Q.noite = () => noite * noite * (3 - 2 * noite); Q.cenaT = () => (cena ? Math.min(1, cena.f === 'chega' ? cena.t : 1) : 0);
  Q.passo = (dt) => {
    c = est.c6; tt += dt; { const quer = X.noturno() || filme || festaT > 0 || cena && ['coroa', 'viva'].includes(cena.f); noite = Math.max(0, Math.min(1, noite + (quer ? dt / 4 : -dt / 14))); uCeu.noite.value = Q.noite(); } passoFogos(dt); if (cena) return passoCena(dt); if (filme) { filme.t += dt; L().gente.alegrar(1); if (filme.t * 13 > X.altura() + CREDITOS.length * 14 + 12) Q.pularCreditos(); return; }
    for (const a of [...agenda]) if ((a.t -= dt) <= 0 && livre()) { agenda.splice(agenda.indexOf(a), 1); a.f(); break; }
    if (!c.chegou && tt > 1.2 && livre()) { c.chegou = true; salvar(); falar(CHEGADA); }
    const f = L().firme; if (chao() && !sapo.nadando && !c.lugares.includes(f)) { c.lugares.push(f); salvar(); const a = L().ilha(f); if (f !== 'cais' && a) { som.toque(); avisar(a.nome, 2); } }
    regata.passo(dt); reais.passo(dt, regata.correndo()); passoSelos(dt); if (!regata.correndo()) { passoDicas(); passoPremios(dt); }
    if (completa() && !pronta() && !c.coroado && !dica.carta && livre() && chao() && !sapo.nadando && Math.abs(sapo.y - TORRE.y) < 0.8 && dist(vagar()) < 5) { dica.carta = true; falar(FALTA_CARTA(reais.faltam().length)); }
    if (pronta() && !c.coroado && livre() && chao() && !sapo.nadando && Math.abs(sapo.y - TORRE.y) < 0.8 && dist(vagar()) < 5) comecar();
    if (c.coroado && L().gente.emFesta()) { if (festaT <= 0 && dist(L().ilha('torre')) < 30 && Math.random() < dt / 14) { festaT = 3; foguete = 0; } }
  };
  Q.pularCreditos = () => { if (!filme) return; filme = null; paga = 0.6; const p = P({ x: TRONO.x, z: TRONO.z + 3, y: TORRE.y }); X.colocar(p.x, p.y, p.z, 0); };
  Q.filme = () => (filme ? { t: filme.t, linhas: CREDITOS } : null);
  Q.evento = (ev) => {
    if (ev.tipo === 'lampiao') { if (!c.luzes.includes(ev.i)) c.luzes.push(ev.i); salvar(); som.pim?.(1, c.luzes.length * 3); som.toque(); vibrar(15); estouro(ev, [10, 9, 7], 18, 0.8); avisar(`LAMPIÃO ${c.luzes.length}/3`, 1.8); if (c.luzes.length === 3 && !c.selos.includes('bosque')) { L().voarSelo('bosque', ev, 'espera', 1.4); som.presente(); } }
    else if (ev.tipo === 'caixa') { if (c.serra) return; c.serra = true; salvar(); const q = L().arremesso.caixas[0]; L().voarSelo('serra', { x: q.x, y: q.y, z: q.z }, 'espera', 2); som.presente(); avisar('A CAIXA RESPONDEU: OLHE O ALTO DA PEDRA!', 3); }
    else if (ev.tipo === 'chegou') { som.pouso(0.2); som.presente(); vibrar(20); }
    else if (ev.tipo === 'encaixou') { const n = c.postos.length + 1; if (!c.postos.includes(ev.id)) c.postos.push(ev.id); noAr = null; salvar(); L().acenderPonte(ev.id); som.quique(); som.pim?.(1, n * 2 + 2); vibrar([20, 20, 40]); const s = L().selo(ev.id).m.position; estouro(s, [10, 7, 9], 30); if (n < 5) avisar(`PONTE DE LUZ ${n}/5`, 1.6); else { L().uAgua.luz.value = 1; som.bum(0.25); som.presente(); avisar('A PONTE DE LUZ ESTÁ PRONTA!', 3); depois(1.4, () => falar(PONTE)); } }
  };
  Q.coaxou = () => reais.coaxou(); Q.alvoLingua = () => reais.alvoLingua(); Q.sopro = () => reais.coaxou(); Q.parado = () => !!cena || !!filme || regata.preso(); Q.festa = () => !!cena || !!filme; Q.podeJogar = () => !cena && !filme && !est.brinca && !regata.correndo();
  /** de lado para os dois, pelo lado do sol: o Guardião e o sapo de frente um para o outro, com a Torre atrás. Em pé, a tela é estreita: chega para trás */
  const mostraGuardiao = () => { const g = vagar(), r = GUARDIAO.rumo - Math.PI / 2, k = X.emPe() ? 0.42 : 0.55, x = g.x * k + sapo.x * (1 - k), z = g.z * k + sapo.z * (1 - k), d = (cena.f === 'chega' ? 5.4 : 4.7) + (X.emPe() ? 4 : 0) + 0.12 * Math.sin(tt * 0.4), a = r + 0.28 + 0.05 * Math.sin(tt * 0.23); return { de: [x + Math.sin(a) * d, TORRE.y + 1.75, z + Math.cos(a) * d], para: [x, TORRE.y + 1.25, z] }; };
  Q.camera = () => {
    if (filme) { const a = 0.55 * Math.sin(filme.t * 0.13), d = 10.6 + 1.2 * Math.sin(filme.t * 0.1), p = P({ x: TORRE.x + Math.sin(a) * d, z: TORRE.z + Math.cos(a) * d, y: 0 }); return { de: [p.x, TORRE.y + 4.4 + 0.6 * Math.sin(filme.t * 0.17), p.z], para: [L().X0 + TORRE.x, TORRE.y + 3.3, L().Z0 + TORRE.z - 3] }; }
    if (!cena) return null; if (['chega', 'selo', 'carta'].includes(cena.f)) return mostraGuardiao();
    // coroação: começa baixa e perto, sobe um pouco com a coroa; depois abre e mostra a festa toda
    const v = cena.f === 'viva', u = suave(cena.t / (v ? 4 : 5)), e = X.emPe() ? 1.4 : 1, d = (v ? 3.6 + 6.4 * u : 4.4 - 0.8 * u) * e, y = v ? 1.4 + 2.6 * u : 1.0 + 0.4 * u, p = P({ x: TRONO.x + (v ? 0.6 + 1.2 * u : 1.7 - 1.1 * u), z: TRONO.z + 1.35 + d, y: 0 }); return { de: [p.x, TORRE.y + y, p.z], para: [L().X0 + TRONO.x, TORRE.y + (v ? 1.2 + 0.9 * u : 1.5 - 0.3 * u), L().Z0 + TRONO.z + 1.1] };
  };
  Q.olhar = () => null; Q.cartao = () => null;

  // ── seta, missão, botões ──
  const vez = (f) => (f.includes(L().firme) ? L().firme : L().firme === 'serra' && f.includes('ninho') ? 'ninho' : f[0]);   // a prova da ilha em que ele está; do alto da pedra, a do Ninho
  const nomeSelo = (s) => ({ nome: `SELO ${s === 'serra' ? 'DA' : 'DO'} ${NOMES[s]}` });
  /** a parada seguinte de cada prova: coluna, lampião, toco, degrau, coluna do Ninho */
  Q.alvo = () => {
    if (cena || filme || !c) return null; if (regata.correndo()) return regata.alvo(); if (c.coroado) return reais.pedido() || L().firme !== 'cais' && reais.aqui() ? reais.alvo() : null; if (reais.aqui() || completa() && !pronta()) return reais.alvo(); if (completa()) { const g = vagar(); return { nome: 'GUARDIÃO DA TORRE', x: g.x, y: g.y, z: g.z }; }
    const pr = L().ilha('praca'); if (!faltam().length) return { nome: 'PRAÇA DOS SELOS', x: pr.x, y: pr.y, z: pr.z }; const f = faltam(), s = vez(f), o = L().selo(s), l = o.lar;
    if (s === 'bosque' && c.luzes.length < 3) { const m = L().lampioes.filter((q) => !q.aceso).sort((a, b) => dist(a) - dist(b))[0]; if (m) return { nome: 'LAMPIÃO', x: m.x, y: m.y - 1.5, z: m.z }; }
    if (s === 'serra' && !c.serra && sapo.y > 7.5) { const q = L().arremesso.caixas[0]; return { nome: 'CAIXA DO LAGO', x: q.x, y: q.y, z: q.z }; }
    return { ...nomeSelo(s), x: l.x, y: l.y - 1, z: l.z };
  };
  Q.missao = () => {
    if (!c || cena || filme) return null; if (regata.correndo()) return regata.missao(); if (c.coroado && (reais.pedido() || reais.aqui()) || !c.coroado && (reais.aqui() || completa() && !pronta())) return reais.missao(); if (c.coroado) return c.deve?.length ? 'A FESTA DO REI CARTEIRO' : 'LAGO REAL EM FESTA'; if (completa()) return 'ATRAVESSE A PONTE DE LUZ ATÉ A TORRE';
    const f = faltam(); if (!f.length) return 'LEVE OS SELOS À PRAÇA'; const s = vez(f), n = `SELOS ${c.selos.length}/5: `;
    if (s === 'bosque' && c.luzes.length < 3) return `${n}ACENDA OS LAMPIÕES ${c.luzes.length}/3`; if (s === 'serra') return n + (c.serra ? 'PEGUE O SELO NO ALTO DA PEDRA' : sapo.y > 7.5 ? 'JOGUE UMA CARTA NA CAIXA DO LAGO' : 'SUBA A PEDRA DA SERRA'); if (s === 'ninho') return `${n}PLANE DO ALTO DA PEDRA ATÉ O VENTO`; if (s === 'pantano') return `${n}MEGAPULO DA LAMA ATÉ O TOCO`; if (s === 'vale') return `${n}PULE PELAS COLUNAS DE LÓTUS`; return `${n}${nomeSelo(s).nome}`;
  };
  Q.selos = () => (!c || cena || filme ? [] : [vagar(), ...reais.baloes(), ...(c.coroado && L().gente.emFesta() ? L().gente.plateia : [])].filter((n) => dist(n) < 9));
  Q.acoes = () => {
    if (regata.correndo()) return regata.acoes(); const l = []; if (cena || filme || !chao()) return l; if (L().regia.montada) return l; if (c.coroado && dist(L().gente.npcs.remo) < 3.4) l.push({ rot: 'REGATA REAL', icone: 'estrela', cor: 12, f: () => { if (rodizio.regata || (est.c6.regata?.vezes ?? 0)) return regata.comecar(); rodizio.regata = 1; som.toque(); falar(REGATA_FALA.convite); } }); l.push(...reais.acoes()); if (Math.min(dist({ x: L().X0 - 4.4, z: L().Z0 + 30.2 }), dist({ x: L().X0 + 4.4, z: L().Z0 + 30.2 })) < 2.4) l.push({ rot: 'LER A ESTÁTUA', icone: 'fala', cor: 6, f: () => { const i = rodizio.estatua ?? 0; rodizio.estatua = i + 1; falar(ESTATUA[i % ESTATUA.length]); } }); if (dist(L().portal) < 2.2) l.push({ rot: 'VOLTAR AO NINHO', icone: 'seta', cor: 11, f: X.voltarAoNinho }); if (dist(vagar()) < 3.6 && (c.coroado || !pronta())) l.push({ rot: 'FALAR COM O VOVÔ VAGAR', icone: 'fala', cor: 10, f: () => { if (!c.coroado && completa()) { som.toque(); falar(FALTA_CARTA(reais.faltam().length)); return; } const L0 = c.coroado ? DEPOIS.vagar : DEPOIS.antes, i = rodizio.vagar ?? 0; rodizio.vagar = i + 1; som.toque(); vagar().vida.festejar?.(1); falar(L0[i % L0.length]); } });
    if (c.coroado) { if (dist(L().trono) < 2 && sapo.y > TORRE.y + 0.1) l.push({ rot: 'SENTAR NO TRONO', icone: 'coroa', cor: 10, f: () => { som.pouso(0.3); festaT = Math.max(festaT, 6); L().gente.alegrar(5); falar(DEPOIS.trono); } }, { rot: 'VER OS CRÉDITOS', icone: 'estrela', cor: 14, f: () => { filme = { t: 0 }; festaT = 24; } }); const n = L().gente.emFesta() ? L().gente.plateia.filter((q) => dist(q) < 2.2).sort((a, b) => dist(a) - dist(b))[0] : null; if (n) l.push({ rot: 'FALAR', icone: 'fala', cor: 10, f: () => { som.toque(); L().gente.alegrar(1.5); falar([FALA_CONVIDADO[n.id]]); } }); }
    return l;
  };
  Q.linhas = () => [Q.missao() ?? 'O LAGO REAL', `SELOS ${c?.selos.length ?? 0}/5 - LUGARES ${c?.lugares.length ?? 0}/${L().areas.length}`, ...(c ? reais.linhas() : []), ...(c?.coroado ? ['REI CARTEIRO COROADO'] : [])];
  Q.quem = QUEM; Q.debug = () => ({ cena, filme, festaT, props }); return Q;
}
