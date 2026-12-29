// Pedidos dos sete vizinhos: monta a gente em cada mapa, o "!" e o "?" em cima deles, os cocos e sacolas soltos, os três desafios (lama, escadaria e
// mergulho), o cartão do pedido, o álbum em 3D e o gancho para o capítulo 5. Os dados e as falas ficam em vizinhos-dados.js.
// Nada aqui mexe na física do sapo: o mergulho é só o desenho descendo, e o brilho do Mestre Sapão são partículas.
// K: est, sapo, som, vibrar, avisar, falar, salvar, altura, emitir, quemFala, camera, serra(), bosque, pantano, ocupado(), abrirPainel, vestir(id), R3
import * as THREE from 'three';
import { VIZINHOS, IDS, COISAS, SOLTOS, LUGARES, CENTRO, BOLSO, SETE, gancho, contas, pronto, novoViz } from './vizinhos-dados.js';
import { criarVizinhosDe, FAZ } from './vizinhos-gente.js';
import { carregarSerra } from './serra-moradores.js';
import { carregarParte } from './partes.js';
import { bichinho, criarInsetos } from './insetos.js';
import { materialMundo, uniformes } from './material.js';
import { PANTANO } from './terreno.js';
import { conquistarPremio } from './economia.js';
import { RECADO_REI } from './cap6-textos.js';

const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), CORES = { nena: [14, 7, 15], tonico: [12, 7, 9], zuzu: [9, 10, 7], sapao: [11, 3, 10], pipoca: [10, 7, 12], lara: [8, 9, 7], otto: [13, 12, 7] };
// ── as peças soltas ── [forma, cor, lugar, tamanho, giro] (insetos.js)
const FORMAS = {
  coco: () => [['e', 'tronco', [0, 0.16, 0], [0.17, 0.165, 0.17]], ['e', 'madeira', [0, 0.285, 0], [0.075, 0.045, 0.075]], ...[[-0.036, 0.022], [0.036, 0.022], [0, -0.036]].map(([x, z]) => ['e', 'preto', [x, 0.322, z], [0.016]]),
    ...[0, 1, 2, 3, 4, 5].map((k) => ['b', 'palha', [sen(k * 1.05) * 0.155, 0.17 + 0.03 * (k % 2), Math.cos(k * 1.05) * 0.155], [0.012, 0.17, 0.012], [0.1, k * 1.05, 0.12]]), ['k', 'capimVivo', [0.06, 0.34, -0.04], [0.03, 0.15, 0.012], [-0.5, 0.4, -0.9]], ['k', 'copaViva', [-0.055, 0.34, -0.04], [0.028, 0.13, 0.012], [-0.4, -0.5, 0.9]]],
  sacola: () => [['e', 'madeira', [0, 0.15, 0], [0.19, 0.16, 0.14]], ['e', 'palha', [0, 0.075, 0], [0.175, 0.08, 0.135]], ['l', 'madeira', [0, 0.3, 0], [0.085, 0.05, 0.07]], ['T', 'caixa', [0, 0.285, 0], [0.09, 0.075, 0.09], [1.5708, 0, 0]], ['e', 'caixa', [0, 0.285, 0.082], [0.026]], ['k', 'madeira', [0.045, 0.35, 0], [0.05, 0.09, 0.045], [Math.PI, 0, 0.35]], ['k', 'madeira', [-0.045, 0.35, 0], [0.05, 0.09, 0.045], [Math.PI, 0, -0.35]],
    ['b', 'papelBranco', [0.02, 0.4, -0.012], [0.13, 0.09, 0.012], [-0.12, 0.2, 0.18]], ['e', 'caixa', [0.018, 0.405, 0.002], [0.016]], ['b', 'papelAzul', [0, 0.16, 0.137], [0.1, 0.075, 0.012], [-0.05, 0, 0]], ['b', 'papelBranco', [0, 0.165, 0.145], [0.07, 0.012, 0.008]], ['b', 'papelBranco', [0, 0.143, 0.145], [0.05, 0.012, 0.008]]],
  caixote: () => [['b', 'madeira', [0, 0.17, 0], [0.38, 0.32, 0.32]], ...[-1, 1].flatMap((s) => [['b', 'tabua', [0, 0.17 + s * 0.15, 0.162], [0.4, 0.045, 0.02]], ['b', 'tabua', [0, 0.17 + s * 0.15, -0.162], [0.4, 0.045, 0.02]], ['b', 'tabua', [s * 0.192, 0.17, 0], [0.02, 0.33, 0.045]]]), ['b', 'caixa', [0, 0.172, 0], [0.07, 0.335, 0.335]], ['b', 'caixa', [0, 0.172, 0], [0.395, 0.335, 0.07]], ['g', 'flVermelha', [0.07, 0.38, 0], [0.075, 0.04, 0.035], [0, 0, 0.45]], ['g', 'flVermelha', [-0.07, 0.38, 0], [0.075, 0.04, 0.035], [0, 0, -0.45]], ['e', 'bandeira', [0, 0.36, 0], [0.032]],
    ['b', 'papelBranco', [0.11, 0.22, 0.172], [0.1, 0.075, 0.008]], ['e', 'papelAzul', [0.11, 0.22, 0.178], [0.018]]],
  // o "!" e o "?" flutuam em cima de quem tem pedido: contorno escuro atrás, para ler em qualquer fundo
  chama: () => [['b', 'escuro', [0, 0.145, -0.02], [0.105, 0.23, 0.03]], ['b', 'escuro', [0, -0.045, -0.02], [0.105, 0.105, 0.03]], ['b', 'papelAmar', [0, 0.145, 0], [0.065, 0.19, 0.05]], ['b', 'papelAmar', [0, -0.045, 0], [0.065, 0.065, 0.05]]],
  entrega: () => { const p = [[-0.08, 0.19], [-0.027, 0.243], [0.027, 0.243], [0.08, 0.19], [0.08, 0.137], [0.027, 0.084], [0, 0.03], [0, -0.065]]; return [...p.map(([x, y]) => ['b', 'escuro', [x, y, -0.02], [0.095, 0.095, 0.03]]), ...p.map(([x, y]) => ['b', 'capimPonta', [x, y, 0], [0.057, 0.057, 0.05]])]; },
  pena: () => [['g', 'papelBranco', [0, 0.02, 0], [0.065, 0.2, 0.024]], ['g', 'papelAzul', [0.012, 0.1, 0], [0.045, 0.1, 0.028]], ['l', 'palha', [0, -0.16, 0], [0.007, 0.16, 0.007]]],
};
/** o vento do Cume, visto da Serra inteira: fitas claras que sobem torcendo e somem no alto (pontilhado, como o feixe da seta) */
const ALTO_VENTO = 46;
function colunaDeVento() {
  const geo = new THREE.CylinderGeometry(4.6, 1.5, ALTO_VENTO, 14, 10, true), mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tempo: uniformes.tempo, escPx: uniformes.escPx },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float tempo; uniform float escPx; varying vec2 vU;
      float bayer(vec2 p){ vec2 q = mod(p, 4.0); int i = int(q.x) + int(q.y) * 4; int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i]) + 0.5) / 16.0; }
      void main(){
        float f = fract(vU.x * 3.0 + vU.y * 2.2 - tempo * 0.35), fita = smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.24, 0.42, f)), pulso = 0.7 + 0.3 * sin(vU.y * 22.0 - tempo * 5.0);
        float a = fita * pulso * smoothstep(0.0, 0.05, vU.y) * (1.0 - smoothstep(0.55, 1.0, vU.y));
        if (bayer(floor(gl_FragCoord.xy)) > a) discard;
        gl_FragColor = vec4(f < 0.2 ? vec3(1.0, 0.945, 0.910) : vec3(0.761, 0.765, 0.780), 1.0);
      }` });
  const m = new THREE.Mesh(geo, mat); m.visible = false; m.frustumCulled = false; return m;
}
const SAIU = 'saiu da Serra';   // desceu enquanto os vizinhos ainda entravam: a montagem para, e a próxima subida começa outra
export function criarVizinhos(K) {
  const { est, sapo, som } = K, X = {}, geos = {}, geo = (n) => (geos[n] ??= Object.assign(bichinho(FORMAS[n]()), { deTodos: true })), mats = {};
  est.viz ??= novoViz(); const V = () => est.viz, D = () => VIZINHOS[V().ativo] ?? null;
  const mapas = {}; let mapaAnt = null, montado = null, falando = null, abrir = null, cancela = -9, leve = 0, merg = null, insetos = null, visto = {};
  const dist = (p, dy = 3) => (Math.abs((p.y ?? sapo.y) - sapo.y) > dy ? 99 : Math.hypot(p.x - sapo.x, p.z - sapo.z));
  const matDe = (z) => (mats[z === 'pantano' ? 'p' : 'm'] ??= materialMundo(z === 'pantano' ? { clareira: true } : {}));
  const mapa = () => (est.dentro || est.titulo && !est.jaComecou || est.fase === 'tutorial' ? null : est.zona in CENTRO ? est.zona : null), livre = () => !est.falas.length && !est.painel && !est.trans && !est.titulo && !K.ocupado();
  const festa = (x, y, z, cores, n = 30, f = 2.4) => { for (let k = 0; k < n; k++) { const a = k / n * 6.283 + Math.random() * 0.4, v = f * (0.5 + Math.random() * 0.6); K.emitir({ x, y, z, vx: sen(a) * v, vy: 1.4 + Math.random() * 2.4, vz: Math.cos(a) * v, grav: 3.4, vida: 1 + Math.random() * 0.6, cores: [cores[k % cores.length], cores[(k + 1) % cores.length]], tam: 1 + (k % 3) }); } };

  // ── montar: na primeira vez em cada mapa (a Serra, a cada subida), aos poucos, sem travar a chegada ──
  async function montar(z) {
    const M = z === 'serra' ? K.serra() : K[z], C = CENTRO[z], cena = M.cena, alt = z === 'serra' ? (x, w) => { if (K.serra() !== M) throw SAIU; return (M.alt ?? K.altura)(x, w); } : K.altura, m = { z, M, C, soltos: [], marcas: {}, gente: null }; mapas[z] = m;
    const chao = (x, w) => { const a = M.col.apoio?.(x, w, alt(x, w) + 0.6, 0, 0.6) ?? -Infinity; return Math.max(alt(x, w), a === -Infinity ? -99 : a); }, malha = (n) => { const o = new THREE.Mesh(geo(n), matDe(z)); cena.add(o); return o; };
    // cocos, sacolas e marcas: cada um guarda só o lugar (sem malha própria), e todos do mesmo tipo saem num desenho só (ver `junta`)
    const deTurma = { coco: 8, sacola: 8, chama: 4, entrega: 4 }, vaga = (n) => { if (!deTurma[n]) return malha(n); const T = (m.turmas ??= {})[n] ??= { l: [], im: new THREE.InstancedMesh(geo(n), matDe(z), deTurma[n]) }; if (!T.im.parent) { T.im.count = 0; T.im.visible = false; T.im.boundingSphere = new THREE.Sphere(); cena.add(T.im); } const o = new THREE.Object3D(); T.l.push(o); return o; };
    const solta = (tipo, u, v, o = {}) => { const x = C.x + u, w = C.z + v, q = { tipo, x, z: w, y: o.y ?? chao(x, w), malha: o.forma ? malha(o.forma) : vaga(tipo), fora: 0, f: u * 1.7 + v, ...o }; q.malha.position.set(x, q.y, w); q.malha.rotation.y = q.f; q.malha.visible = false; m.soltos.push(q); return q; };
    for (const [t, u, v] of SOLTOS[z]) solta(t, u, v);
    if (z === 'serra') { const e = LUGARES.encomenda; solta('encomenda', e.u, e.v, { forma: 'caixote' }); LUGARES.fundo.forEach((p, i) => { const x = C.x + p.u, w = C.z + p.v; solta('fundo', p.u, p.v, { forma: 'coco', i, sup: M.agua.superficie(x, w), y: Math.max(alt(x, w) + 0.1, M.agua.superficie(x, w) - 0.95) }); });
      m.penas = Array.from({ length: 9 }, (_, k) => { const o = malha('pena'); o.visible = false; o.scale.setScalar(3.4 + (k % 3) * 0.9); return o; }); m.vento = colunaDeVento(); cena.add(m.vento); }
    m.gente = await criarVizinhosDe(z, { cena, col: M.col, alt, esconde: M.esconde, SX: C.x, SZ: C.z, emitir: K.emitir, pausa: () => new Promise((r) => setTimeout(r, 0)) });
    for (const n of m.gente.lista) { const o = m.marcas[n.id] = { a: vaga('chama'), b: vaga('entrega') }; o.a.visible = o.b.visible = false; }
    if (z === 'pantano' && !insetos) {   // bichos que só voam no Pântano, e só enquanto alguém pede (a mira da língua fica como sempre foi)
      const seco = (x, w) => K.altura(x, w) > M.lama.nivel - 0.02, perto = (x, w, u, v, r) => Math.hypot(x - PANTANO.x - u, w - PANTANO.z - v) < r;
      insetos = criarInsetos(cena, { area: { x0: PANTANO.x - 16, w: 32, z0: PANTANO.z + 8, d: 24 }, semente: 909, mat: matDe(z), tipos: { libelula: { n: 7, fome: 14, cor: ['papelAzul', 'lirio'], vel: 2.4, alt: [0.7, 1.4], onde: (x, w) => perto(x, w, -1, 25.5, 6) || perto(x, w, 2, 13, 4.5), nome: 'LIBÉLULA DO BREJO' }, besouro: { n: 5, fome: 18, cor: ['copaViva', 'preto'], vel: 0.5, alt: [0.05, 0.05], chao: true, onde: (x, w) => seco(x, w) && (perto(x, w, -2, 25.8, 4.5) || perto(x, w, 3.5, 11.5, 3)), nome: 'BESOURO DO BREJO' } } }); insetos.mostrar(false);
    }
    m.pronto = true;
  }

  /** passa para a malha de cada tipo os que estão à vista */
  function junta(m) { for (const n in m.turmas) { const { l, im } = m.turmas[n]; let k = 0; for (const o of l) if (o.visible) { o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } im.count = k; im.visible = k > 0; if (k) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); } } }

  // ── o pedido ──
  const quer = (k) => (D()?.pede[k] ?? 0) > (contas(V()).find((c) => c[0] === k)?.[1] ?? 0), falta = (k) => { const v = V(), n = D()?.pede[k]; return n ? n - (contas(v).find((c) => c[0] === k)?.[1] ?? 0) : 0; };
  const nomeDe = (k, n) => `${COISAS[k][1]} ${Math.min(n, D().pede[k])}/${D().pede[k]}`;
  function aceitar(id) { const v = V(); v.ativo = id; v.prog = {}; v.com = id === 'sapao'; merg = null; som.carta(); K.vibrar(20); K.salvar(); }
  function conversar(id) {
    const v = V(), d = VIZINHOS[id]; som.toque();
    if (v.feitos[id]) { K.falar([`${d.nome}: ${d.depois}`]); return; }
    if (v.ativo === id) { if (pronto(v)) return entregar(id); if (id === 'sapao' && !v.com && !v.prog.entrega) { v.com = true; v.prog = {}; som.carta(); K.salvar(); K.falar([`${d.nome}: ${d.refaz}`]); return; } K.falar([`${d.nome}: ${d.lembra}`]); return; }
    if (v.ativo) { K.falar([`${d.nome}: VOCÊ JÁ ESTÁ AJUDANDO ${/^(DONA|TIA|CAPITÃ)/.test(D().nome) ? 'A' : 'O'} ${D().nome}. UMA COISA DE CADA VEZ! EU ESPERO.`]); return; }
    aceitar(id); K.falar(d.pedido);
  }
  function trocar(id) { largar(); aceitar(id); K.falar(VIZINHOS[id].pedido); }
  function largar() { const v = V(); v.ativo = null; v.prog = {}; v.com = false; merg = null; sapo.mergulho = 0; K.salvar(); }
  function entregar(id) {
    const v = V(), d = VIZINHOS[id], n = mapas[d.mapa]?.gente.npcs[id]; for (const [k, , q] of contas(v)) if (k in v.bolso) v.bolso[k] -= q;
    v.feitos[id] = true; v.ativo = null; v.prog = {}; v.com = false; const p = d.premio;
    if (p.chapeu) { if (!est.chapeus.includes(p.chapeu)) est.chapeus.push(p.chapeu); } if (p.roupa) conquistarPremio(est, p.roupa);
    K.salvar(); som.presente(); K.vibrar([20, 40, 30, 40, 60]); if (n) { n.vida.festejar?.(3); festa(n.x, n.y + n.H, n.z, CORES[id], 34); } festa(sapo.x, sapo.y + 0.8, sapo.z, [10, 7, ...CORES[id]], 22, 1.8);
    K.avisar(p.nome === 'A DICA DO PÍER' ? 'CARTÃO NOVO NO ÁLBUM!' : `GANHOU: ${p.nome}`, 3.2); K.falar([...d.fim, ...d.pista]); abrir = { id, t: est.t };
    if (p.chapeu && !est.fantasia) sapo.vestir(p.chapeu);
  }
  /** o que a pessoa fechou: o cartão do vizinho e, depois dele, o que a história ainda tem para dizer */
  function depoisDaFesta() {
    const v = V(); if (est.falas.length) { if (!abrir) depoisT = est.t; return; } if (abrir && livre()) { const id = abrir.id; abrir = null; abrirAlbum(id); depoisT = est.t; return; }
    if (abrir || !livre()) { depoisT = est.t; return; } if (est.t - depoisT < 0.6) return;
    if (!v.gancho && v.feitos.lara && v.feitos.otto && est.zona === 'serra') { v.gancho = 1; seta = 14; depoisT = est.t; K.salvar(); som.farfalhar(); const u = dist(mapas.serra.gente.npcs.otto, 9) < dist(mapas.serra.gente.npcs.lara, 9) ? 'otto' : 'lara'; for (let k = 0; k < 26; k++) K.emitir({ x: sapo.x + (Math.random() - 0.5) * 5, y: sapo.y + Math.random() * 1.5, z: sapo.z + (Math.random() - 0.5) * 5, vx: -0.6, vy: 2.2 + Math.random() * 1.6, vz: -1.6, grav: -0.4, vida: 2 + Math.random(), cores: [7, 7, 6, 12], tam: 2 }); K.falar(gancho({ quem: u, ninho: est.c5?.fase === 'ninho' || !!est.c5?.etapa, cap4: est.c4?.fase === 'fim' })); return; }
    if (!v.sete && IDS.every((id) => v.feitos[id])) { v.sete = true; K.salvar(); som.carta(); K.falar(SETE); }
  }
  let depoisT = -9, seta = 0;   // seta: por quantos segundos ela aponta o Cume depois da conversa

  // ── o que o sapo faz ──
  /** comeu um inseto (main.js avisa). brejo: só vale o que voa no Pântano */
  X.inseto = () => { const k = quer('inseto') ? 'inseto' : est.zona === 'pantano' && quer('brejo') ? 'brejo' : null; if (!k) return; const v = V(); v.prog[k] = (v.prog[k] ?? 0) + 1; K.salvar(); som.gota(); setTimeout(() => D()?.pede[k] && avisa(k), 700); };
  const avisa = (k) => { const v = V(); if (!v.ativo) return; if (pronto(v)) { som.carta(); K.avisar(`TUDO PRONTO: VOLTE ${/^(DONA|TIA|CAPITÃ)/.test(D().nome) ? 'À' : 'AO'} ${D().nome}`, 3); } else K.avisar(nomeDe(k, contas(v).find((c) => c[0] === k)[1]), 1.6); };
  X.evento = (ev) => {
    const v = V(); if ((ev.tipo === 'mega' || ev.tipo === 'arranca') && v.feitos.sapao) { leve = 1.1; for (let k = 0; k < 22; k++) { const a = k / 22 * 6.283; K.emitir({ x: sapo.x + sen(a) * 0.3, y: sapo.y + 0.12, z: sapo.z + Math.cos(a) * 0.3, vx: sen(a) * 2.4, vy: 0.25, vz: Math.cos(a) * 2.4, grav: 0, vida: 0.55, cores: [10, 7, 11], tam: 2 }); } }
    if (v.ativo === 'sapao' && est.zona === 'pantano' && v.com && !v.prog.entrega) {
      if (ev.tipo === 'arranca' && !sapo.atolado && !v.prog.mega) { v.prog.mega = 1; K.salvar(); som.carta(); K.avisar('PASSO LEVE! AGORA, A CONCHA DO CORAL', 2.6); }
      else if (ev.tipo === 'atolou') { v.com = false; v.prog = {}; K.salvar(); setTimeout(() => K.avisar('ATOLOU! A ENCOMENDA VOLTOU AO MESTRE SAPÃO', 3), 2400); }
    }
    if (v.ativo === 'lara' && ev.tipo === 'tonto' && ev.queda > 6 && v.prog.encomenda) { v.prog.encomenda = 0; K.salvar(); setTimeout(() => K.avisar('TOMBO FEIO! A ENCOMENDA VOLTOU AO PAREDÃO', 3), 1600); }
  };
  function pegar(q) {
    const v = V(), k = q.tipo;
    if (k in v.bolso) { if (v.bolso[k] >= BOLSO) return; v.bolso[k]++; q.fora = 70; } else if (k === 'encomenda') v.prog.encomenda = 1; else { v.prog.fundo = (v.prog.fundo ?? 0) + 1; (v.prog.pegos ??= []).push(q.i); }
    som.gota(); K.vibrar(15); festa(q.x, (q.sup ?? q.y) + 0.4, q.z, k === 'fundo' ? [12, 7] : [10, 7, 9], 12, 1.4); K.salvar();
    if (D()?.pede[k]) avisa(k); else K.avisar(`${COISAS[k][1]} NO BOLSO: ${v.bolso[k]}`, 1.4);
  }
  const noPoco = () => { const p = LUGARES.poco, C = CENTRO.serra; return est.zona === 'serra' && V().ativo === 'otto' && quer('fundo') && sapo.nadando && Math.hypot(sapo.x - C.x - p.u, sapo.z - C.z - p.v) < p.r; };
  function mergulhar() { merg = { t: 0, dur: 2.6 }; som.agua(0.8); K.vibrar(20); bolhas(14); }
  const bolhas = (n, x = sapo.x, z = sapo.z, y = sapo.nivelAgua ?? sapo.y) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, r = Math.random() * 0.35; K.emitir({ x: x + sen(a) * r, y: y + 0.03, z: z + Math.cos(a) * r, vx: sen(a) * 0.3, vy: 0.5 + Math.random() * 0.6, vz: Math.cos(a) * 0.3, grav: 1.2, vida: 0.6 + Math.random() * 0.4, cores: [7, 12, 7], tam: 1 + (k % 2) }); } };
  /** o desenho do sapo desce e volta; ele continua nadando para onde o dedo manda */
  function passoMergulho(dt) {
    if (!merg) { if (sapo.mergulho) sapo.mergulho = Math.max(0, sapo.mergulho - dt * 2); return; }
    merg.t += dt; if (!sapo.nadando || merg.t >= merg.dur) { merg = null; sapo.mergulho = 0; som.agua(0.5); bolhas(12); return; }
    const u = merg.t / merg.dur; sapo.mergulho = 0.62 * Math.min(1, sen(Math.PI * u) * 1.5); if (Math.random() < dt * 16) bolhas(1);
    if (u > 0.2 && u < 0.92) for (const q of mapas.serra?.soltos ?? []) if (q.tipo === 'fundo' && q.malha.visible && Math.hypot(q.x - sapo.x, q.z - sapo.z) < 1.5) { pegar(q); break; }
  }

  // ── a cada passo ──
  let bal = null, calado = 0, giroT = 0;
  X.passo = (dt) => {
    const z = mapa(); if (z !== mapaAnt) { mapaAnt = z; bal = null; merg = null; sapo.mergulho = 0; visto = {}; if (z && mapas[z]) for (const q of mapas[z].soltos) q.fora = 0; }
    if (!z) return; let m = mapas[z]; if (!m || z === 'serra' && m.M !== K.serra()) { montar(z).catch((e) => { if (e !== SAIU) console.error(e); }); return; } if (!m.pronto) return;
    const v = V(), G = m.gente, q = est.falas.length ? K.quemFala() : null, t = est.t; giroT += dt; G.quem = bal && bal.t > 0 && !est.falas.length ? bal.id : G.lista.find((n) => VIZINHOS[n.id].nome === q)?.id ?? null; G.passo(dt, sapo);
    const cy = Math.atan2(K.camera.position.x - sapo.x, K.camera.position.z - sapo.z);
    for (const n of G.lista) {   // "!" pedido novo, "?" entrega pronta; some de quem já recebeu e durante a conversa
      const o = m.marcas[n.id], f = !v.feitos[n.id] && !est.falas.length && !(bal && bal.id === n.id) && n.g.visible && n.dist < 48, meu = v.ativo === n.id, y = n.y + n.H + 0.42 + 0.05 * sen(t * 2.6 + n.x);
      o.a.visible = f && !v.ativo && n.dist < 22; o.b.visible = f && meu && (pronto(v) || n.id === 'sapao' && !v.com && !v.prog.entrega); for (const k of [o.a, o.b]) if (k.visible) { k.position.set(n.x, y, n.z); k.rotation.y = cy; k.scale.setScalar(1.15 + 0.06 * sen(t * 5.2) + lim((n.dist - 8) * 0.03, 0, 0.7)); }
    }
    for (const s of m.soltos) {
      const so = s.tipo === 'encomenda' ? v.ativo === 'lara' && !v.prog.encomenda : s.tipo === 'fundo' ? v.ativo === 'otto' && !v.prog.pegos?.includes(s.i) : true;
      if (s.fora > 0) { if (dist(s, 99) > 7) s.fora -= dt; s.malha.visible = s.tem = false; continue; } s.tem = so; const d = dist(s, 4), ve = so && (s.tipo !== 'coco' && s.tipo !== 'sacola' || Math.hypot(s.x - sapo.x, s.z - sapo.z) < 14); s.malha.visible = ve; if (!so) continue; if (d > 40) continue;
      if (s.tipo === 'fundo') { s.malha.position.y = s.y + 0.05 * sen(t * 1.3 + s.f); s.malha.rotation.y = t * 0.5; if (Math.random() < dt * 7) bolhas(1, s.x, s.z, s.sup); continue; }
      const p = Math.max(0, sen(t * 2.2 + s.f)) ** 6; s.malha.scale.set(1 + 0.05 * p, 1 - 0.06 * p, 1 + 0.05 * p); if (s.tipo === 'encomenda' && Math.random() < dt * 5) K.emitir({ x: s.x + (Math.random() - 0.5) * 0.5, y: s.y + 0.3 + Math.random() * 0.3, z: s.z + (Math.random() - 0.5) * 0.5, vy: 0.6, grav: 0, vida: 0.9, cores: [10, 7], tam: 1 });
      if (d < 0.95 && Math.abs(s.y - sapo.y) < 1.2 && !est.trans && !K.ocupado()) pegar(s);
    }
    junta(m);
    if (insetos && z === 'pantano') { const on = X.comBrejo(); insetos.mostrar(on); if (on) insetos.atualizar(t, dt, sapo); }
    if (m.penas) penas(m, dt, t); if (seta > 0 && !est.falas.length) seta -= dt;
    if (z === 'pantano' && v.ativo === 'sapao' && v.com && !v.prog.entrega) { const c = LUGARES.concha; if (Math.hypot(sapo.x - PANTANO.x - c.u, sapo.z - PANTANO.z - c.v) < c.r && !sapo.naLama && sapo.estado !== 'ar') { if (v.prog.mega) { v.prog.entrega = 1; v.com = false; K.salvar(); som.presente(); K.vibrar([20, 30, 20]); festa(sapo.x, sapo.y + 0.6, sapo.z, CORES.sapao, 18, 1.6); K.avisar('ENTREGUE! VOLTE AO MESTRE SAPÃO', 3); } else if (!visto.semMega) { visto.semMega = true; K.avisar('FALTA UM MEGA PULO DE DENTRO DA LAMA', 3); } } else if (visto.semMega && Math.hypot(sapo.x - PANTANO.x, sapo.z - PANTANO.z) > 9) visto.semMega = false; }
    passoMergulho(dt);
    if (leve > 0) { leve -= dt; if (sapo.estado === 'ar') for (let k = 0; k < 2; k++) K.emitir({ x: sapo.x + (Math.random() - 0.5) * 0.35, y: sapo.y + 0.15 + Math.random() * 0.3, z: sapo.z + (Math.random() - 0.5) * 0.35, vy: -0.3, grav: 0, vida: 0.7, cores: [10, 7, 11], tam: 1 + k }); }
    // balão curto de quem está perto, um por vez
    calado -= dt; if (bal) { bal.t -= dt; const n = bal.n; if (bal.t <= 0 || est.falas.length || n.dist > 9) bal = null; else est.baloes.push({ x: n.x, y: n.y + n.H + 0.3, z: n.z, texto: bal.texto, idade: 4 - bal.t }); }
    else if (calado <= 0 && livre() && !est.baloes.some((b) => b.coaxo && b.x === sapo.x || Math.hypot(b.x - sapo.x, b.z - sapo.z) < 6)) { const n = G.lista.find((o) => o.dist < 5 && !visto[o.id]); if (n) { const d = VIZINHOS[n.id], meu = v.ativo === n.id; visto[n.id] = true; calado = 5; bal = { id: n.id, n, t: 4, texto: v.feitos[n.id] ? d.depois : meu ? (pronto(v) ? d.pronto : d.chama) : d.oi }; som.resmungo(d.nome, bal.texto); } }
    for (const n of G.lista) if (visto[n.id] && n.dist > 14) visto[n.id] = false;
    depoisDaFesta();
    if (v.gancho === 1 && z === 'serra' && livre()) { const c = LUGARES.cume; if (Math.hypot(sapo.x - CENTRO.serra.x - c.u, sapo.z - CENTRO.serra.z - c.v) < 7) { v.gancho = 2; K.salvar(); if (!est.c5?.fase && est.c4?.fase !== 'fim') K.falar(['CARTEIRO: O VENTO SOBE DAQUI, RETINHO. AS PENAS VÃO EMBORA NELE... E NENHUMA CAI DE VOLTA. QUASE NENHUMA.']); } }
  };
  /** as penas que sobem do Cume: o caminho do capítulo 5, visível de longe. Depois disso ela fica ali, em volta do vento verde do Ninho (cap5.js) */
  function penas(m, dt, t) {
    const on = V().gancho > 0 || !!est.c5?.fase, c = LUGARES.cume; m.topo ??= m.M.alt?.(m.C.x + c.u, m.C.z + c.v) ?? K.altura(m.C.x + c.u, m.C.z + c.v);
    m.vento.visible = on; if (on) m.vento.position.set(m.C.x + c.u, m.topo + ALTO_VENTO / 2, m.C.z + c.v);
    m.penas.forEach((o, k) => { o.visible = on; if (!on) return; const u = (t * 0.055 + k / 9) % 1, a = t * 0.9 + k * 2.1, r = 1.3 + u * 2.6; o.position.set(m.C.x + c.u + sen(a) * r, m.topo + 0.8 + u * 26, m.C.z + c.v + Math.cos(a) * r); o.rotation.set(0.5 * sen(t * 1.3 + k), a, 0.7 * sen(t * 1.1 + k * 2)); });
    if (on && Math.random() < dt * 10 && Math.hypot(sapo.x - m.C.x - c.u, sapo.z - m.C.z - c.v) < 45) { const a = Math.random() * 6.283; K.emitir({ x: m.C.x + c.u + sen(a) * 1.2, y: m.topo + 0.3, z: m.C.z + c.v + Math.cos(a) * 1.2, vx: Math.cos(a) * 0.8, vy: 4, vz: -sen(a) * 0.8, grav: 0, vida: 1.4, cores: [7, 6, 12], tam: 2 }); }
  }

  // ── o que o main.js pergunta ──
  X.comBrejo = () => est.zona === 'pantano' && !K.ocupado() && (quer('brejo') || quer('inseto'));
  X.insetos = () => insetos;
  X.acoes = () => {
    const z = mapa(), m = mapas[z], L = []; if (!m?.pronto || !livre()) return L; const v = V();
    if (merg) return L; if (noPoco()) L.push({ rot: 'MERGULHAR', icone: 'gota', cor: 12, f: mergulhar });
    let n = null, dm = 2.7; for (const o of m.gente.lista) { const d = dist(o, 1.6) - (o.r - 0.4); if (d < dm) { dm = d; n = o; } } if (!n) return L; const id = n.id;
    if (v.feitos[id]) L.push({ rot: 'FALAR', icone: 'fala', cor: 7, f: () => conversar(id) }); else if (v.ativo === id) L.push(pronto(v) ? { rot: 'ENTREGAR', icone: 'estrela', cor: 11, f: () => conversar(id) } : { rot: 'FALAR', icone: 'fala', cor: 10, f: () => conversar(id) });
    else if (v.ativo) L.push({ rot: 'FALAR', icone: 'fala', cor: 7, f: () => conversar(id) }, { rot: 'TROCAR PEDIDO', icone: 'seta', cor: 9, f: () => trocar(id) }); else L.push({ rot: 'PEDIDO', icone: 'fala', cor: 10, f: () => conversar(id) });
    return L;
  };
  /** aonde ir: quem espera a entrega, ou a próxima coisa do pedido, se estiver neste mapa */
  X.alvo = () => {
    const v = V(), z = mapa(), d = D(), m = mapas[z]; if (!m?.pronto || !d || K.ocupado()) return null; const N = m.gente.npcs[v.ativo], dele = N ? { nome: d.nome, x: N.x, z: N.z, y: N.y + N.H } : null, C = m.C, em = (nome, u, w) => ({ nome, x: C.x + u, z: C.z + w, y: K.altura(C.x + u, C.z + w) + 0.6 });
    if (pronto(v)) return dele; if (v.ativo === 'sapao') return !dele ? null : !v.com ? dele : v.prog.mega ? em('CONCHA DO CORAL', LUGARES.concha.u, LUGARES.concha.v + 2) : null;
    let q = null, dm = 1e9; for (const s of m.soltos) if (s.tem && falta(s.tipo) > 0) { const e = dist(s, 999); if (e < dm) { dm = e; q = s; } } return q ? { nome: COISAS[q.tipo][1], x: q.x, z: q.z, y: (q.sup ?? q.y) + 0.5 } : null;
  };
  X.alvoGancho = () => { if (seta <= 0 || V().gancho !== 1 || mapa() !== 'serra' || est.c5?.fase || !mapas.serra?.topo) return null; const c = LUGARES.cume; return { nome: 'AS PENAS DO CUME', x: CENTRO.serra.x + c.u, z: CENTRO.serra.z + c.v, y: mapas.serra.topo + 3 }; };
  /** o cartãozinho do canto (ui.js) */
  X.cartao = () => { const v = V(), d = D(); if (!d || !mapaVale() || K.ocupado() || est.painel || est.licao) return null; const p = pronto(v), volta = v.ativo === 'sapao' && !v.com && !v.prog.entrega; return { nome: d.nome, cor: d.cor, itens: contas(v).map(([k, t, n]) => [COISAS[k][0], t, n]), pronto: p, volta, certeza: est.t - cancela < 2.6 }; };
  const mapaVale = () => !est.dentro && est.fase !== 'tutorial' && est.zona !== 'patio' && est.zona !== 'ninho' && est.zona !== 'lago';
  X.cancelar = () => { if (est.t - cancela < 2.6) { const n = D()?.nome; cancela = -9; largar(); som.toque(); if (n) K.avisar(`PEDIDO CANCELADO. ${n} ESPERA`, 2.4); } else { cancela = est.t; som.toque(); } };

  // ── álbum: cada cartão com o vizinho vivo, girando ──
  const vivos = {}; let pronta = false, cegonha3d = null, rei3d = null; const carga = () => carregarSerra().then(() => { pronta = true; });
  /** o oitavo cartão, da Dona Cegonha (cap5-prova.js): só aparece para quem já subiu ao Ninho, e põe duas asas douradas no selo */
  const noNinho = () => est.c5?.fase === 'ninho', asas = () => !!est.c5?.cartao, RECADO_CEGONHA = ['DONA CEGONHA: O SELO DESTE ÁLBUM É O MESMO DO LACRE DA CARTA REAL. EU CONFERI. DE ÓCULOS.', 'DONA CEGONHA: O MENSAGEIRO REAL JUNTAVA CARTÕES IGUAIZINHOS. DIZIA QUE REINO É GENTE, NÃO É MAPA.'];
  /** o cartão lendário, do Rei Carteiro (cap6.js): fecha a coleção. Aparece como envelope fechado para quem já chegou ao Lago Real */
  const noLago = () => !!est.c6?.fase, coroado = () => !!est.c6?.cartao;
  function abrirAlbum(id = null) {
    carga(); const v = V(), n = IDS.filter((q) => v.feitos[q]).length;
    K.abrirPainel({ titulo: `ÁLBUM DE VIZINHOS ${n}/7`, acao: 'RECADO', semMoedas: true, sobra: selo, rodape: asas() && n < 7 ? 'AS ASAS JÁ SÃO SUAS' : n === 7 ? 'OS SETE SELOS!' : 'CADA PEDIDO, UM CARTÃO', nega: 'ESSE AINDA NÃO É SEU AMIGO', sel: id === 'rei' ? IDS.length + (noNinho() ? 1 : 0) : id === 'cegonha' ? IDS.length : id ? IDS.indexOf(id) : 0,
      montar: () => IDS.map((q) => { const d = VIZINHOS[q], tem = v.feitos[q]; return tem ? { id: 'viz-' + q, viva: q, nome: d.nome, lado: d.especial ? 'ESPECIAL' : 'CARTÃO', detalhe: `${d.titulo}. ${d.premio.nome}`, cor: d.cor } : { id: 'viz-' + q, nome: '? ? ?', lado: d.mapa === 'pantano' ? 'PÂNTANO' : d.mapa.toUpperCase(), detalhe: d.onde, ok: false, desenho: fechado }; }).concat(!noNinho() ? [] : asas() ? [{ id: 'viz-cegonha', viva: 'cegonha', nome: 'DONA CEGONHA', lado: 'NINHO', detalhe: 'GUARDIÃ DOS CÉUS. AVIADOR DOS CÉUS', cor: 10 }] : [{ id: 'viz-cegonha', nome: '? ? ?', lado: 'NINHO', detalhe: 'A PROVA DOS CÉUS, NO GRANDE NINHO', ok: false, desenho: fechado }]).concat(!noLago() ? [] : coroado() ? [{ id: 'viz-rei', viva: 'rei', nome: 'O REI CARTEIRO', lado: 'LENDÁRIO', detalhe: 'HERDEIRO DO LAGO REAL. COROA E MANTO', cor: 10 }] : [{ id: 'viz-rei', nome: '? ? ?', lado: 'LENDÁRIO', detalhe: 'QUEM SENTA NO TRONO DO LAGO REAL?', ok: false, desenho: fechado }]),
      fazer: (it) => { est.painel = null; som.toque(); K.falar(it.viva === 'rei' ? RECADO_REI : it.viva === 'cegonha' ? RECADO_CEGONHA : VIZINHOS[it.viva].pista); } });
  }
  X.abrirAlbum = abrirAlbum; X.temAlbum = () => IDS.some((q) => V().feitos[q]) || !!V().ativo || asas(); X.feitos = () => IDS.filter((q) => V().feitos[q]).length;
  /** o selo antigo, embaixo da lista: cada cartão acende uma fatia de sete. Inteiro, é uma coroa em cima de um lago (o Lago Real, capítulo 6) */
  let seloFeito = null; const DESENHO_SELO = ['..o.....o.....o..', '..o.....o.....o..', '..oo...ooo...oo..', '..ooo.ooooo.ooo..', '..ooooooooooooo..', '..oroooobooooro..', '..ooooooooooooo..', '.................', '.aa...aaa...aa...', 'aaaa.aaaaa.aaaa.a', '...aaa...aaa..aaa', '.................', '..ww...www...ww..', '.aaaa.aaaaa.aaaa.', 'a...aaa...aaa...a'];
  function selo(g, x, y, w, h) {
    const T = window.__papel, tem = IDS.map((q) => !!V().feitos[q]), n = tem.filter(Boolean).length, r = Math.min(30, Math.floor((h - 2) / 2), Math.floor(w / 4)); if (r < 15) return;
    const chave = tem.join() + r + asas(); if (seloFeito?.chave !== chave) {
      const c = document.createElement('canvas'), q = c.getContext('2d'), e = r >= 24 ? 2 : 1, lw = 17 * e, lh = DESENHO_SELO.length * e; c.width = c.height = r * 2 + 1; const seloCor = asas() ? 10 : 2;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const d = Math.hypot(i, j), a = (Math.atan2(i, -j) + 6.2832) % 6.2832, dente = r - 1.6 + 1.4 * Math.cos(a * 21); if (d > dente) continue; const k = Math.min(6, Math.floor(a / 6.2832 * 7)), on = tem[k], u = Math.floor((i + lw / 2) / e), v = Math.floor((j + lh / 2) / e), l = DESENHO_SELO[v]?.[u];
        const cor = !on ? (d > dente - 1.5 ? 13 : Math.abs(((a / 6.2832 * 7) % 1) - 0.5) > 0.5 - 0.6 / Math.max(4, d) ? 13 : 5) : d > dente - 1.5 ? seloCor : d > r - 5.6 && d < r - 4.2 ? 15 : l && l !== '.' ? { o: 10, r: 11, b: 12, a: 12, w: 7 }[l] : (i + j) < -r * 0.75 ? 14 : 8; T.ret(q, i + r, j + r, 1, 1, cor);
      }
      seloFeito = { chave, c };
    }
    const A = asas() ? Math.min(13, Math.round(r * 0.45)) : 0, cx = x + 6 + A, cy = y + Math.floor((Math.min(h, 88) - r * 2) / 2); if (A) asinhas(g, cx + r, cy + r, r, A); g.drawImage(seloFeito.c, cx, cy); const tx = cx + r * 2 + 8 + A, lw = x + w - tx, l = T.quebrar(n === 7 ? 'O SELO DO LAGO REAL' : n ? 'UM PEDACINHO DE SELO EM CADA CARTÃO' : 'OS CARTÕES TÊM UM SELO ANTIGO', lw), y0 = cy + r - l.length * 4 - 5; T.texto(g, n === 7 ? 'COMPLETO!' : `SELO ${n}/7`, tx, y0, 10); l.forEach((s, i) => T.texto(g, s, tx, y0 + 10 + i * 8, n === 7 ? 7 : 6));
  }
  /** duas asas douradas atrás do selo, três penas de cada lado */
  const asinhas = (g, cx, cy, r, A) => { const T = window.__papel; for (const l of [-1, 1]) for (let k = 0; k < 3; k++) { const y = Math.round(cy - r * 0.42 + k * r * 0.34), n = r * 0.35 + A - k * 3; for (let i = 0; i < n; i++) { const a = Math.max(1, Math.round((r * 0.3) * (1 - i / n) ** 0.6 + 1)), px = Math.round(cx + l * (r * 0.72 + i)), py = Math.round(y - i * 0.42); T.ret(g, px, py - 1, 1, a + 2, 4); T.ret(g, px, py, 1, a, i > n * 0.7 ? 7 : k % 2 ? 9 : 10); } } };
  /** cartão ainda sem dono: um envelope fechado com o lacre da coroa */
  const fechado = (g, x, y, w, h) => { const P = window.__papel, a = Math.round(Math.min(w * 0.7, h * 0.7)), b = Math.round(a * 0.68), X0 = Math.round(x + (w - a) / 2), Y0 = Math.round(y + (h - b) / 2); P.ret(g, X0 - 1, Y0 - 1, a + 2, b + 2, 0); P.ret(g, X0, Y0, a, b, 13); P.ret(g, X0, Y0 + b - 3, a, 3, 5); for (let k = 0; k < a / 2; k++) { const q = Math.round(k * 0.62); P.ret(g, X0 + k, Y0 + q, 1, 2, 5); P.ret(g, X0 + a - 1 - k, Y0 + q, 1, 2, 5); } P.disco(g, X0 + a / 2, Y0 + b * 0.55, 6, 0); P.disco(g, X0 + a / 2, Y0 + b * 0.55, 5, 8); for (const [i, j, c] of [[-2, -1, 1], [0, -2, 1], [2, -1, 1], [-2, 0, 5], [-2, 1, 5]]) P.ret(g, Math.round(X0 + a / 2) + i, Math.round(Y0 + b * 0.55) + j, c, 1, 10); };
  /** põe o vizinho na vitrine por um quadro; devolve quem o tira de lá */
  X.naVitrine = (id, previa, t) => {
    previa.malha.visible = false; if (id === 'cegonha' && !cegonha3d) carregarParte('nuvens').then((m) => { cegonha3d = m.moradores.cegonha; }, () => {}); if (id === 'rei' && !rei3d) carregarParte('lago').then((m) => { rei3d = m.rei; }, () => {}); if (!pronta || id === 'cegonha' && !cegonha3d || id === 'rei' && !rei3d) { carga(); return () => { previa.malha.visible = true; }; }
    const o = vivos[id] ??= (() => { const g = new THREE.Group(), c = id === 'rei' ? rei3d(0) : id === 'cegonha' ? cegonha3d(0, 1) : FAZ[id](0); c.mesh.geometry.attributes.aRegiao.array.fill(4); c.mesh.frustumCulled = false; g.add(c.mesh); c.posar({}); const b = new THREE.Box3().setFromObject(g, true), s = b.getSize(new THREE.Vector3()), e = Math.min(2.1 / s.y, 2.3 / Math.hypot(s.x, s.z)); g.scale.setScalar(e); return { g, c, e, alto: s.y * e }; })();
    const y = -o.alto / 2, p = Math.max(0, sen(t * 1.7)) ** 8; o.c.posar({ corpo: [0, 0, 0.02 * sen(t * 1.1), 0, 1 + 0.014 * sen(t * 2)], cabeca: [0, 0.16 * sen(t * 0.8), 0.03 * sen(t * 0.9)], pisca: t % 3.4 < 0.13 ? 1 : 0, boca: 0.25 * p });
    o.g.position.set(0, y, 0); o.g.rotation.y = t * 0.8; previa.cena.add(o.g); previa.sobBicho(0, y, 0); const b = previa.basePe, bs = b.scale.x; b.scale.setScalar(1.75); b.rotation.y = t * 0.8; previa.camera.position.set(0, 0.75, 5.2); previa.camera.lookAt(0, -0.12, 0);
    return () => { previa.cena.remove(o.g); b.scale.setScalar(bs); b.rotation.y = 0; previa.malha.visible = true; };
  };
  X.mapas = mapas; X.FORMAS = FORMAS; X.conversar = conversar; X.aceitar = aceitar; X.largar = largar; X.pegar = pegar; X.mergulhar = mergulhar; X.entregar = entregar; X.livre = livre;
  return X;
}
