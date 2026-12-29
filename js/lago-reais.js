// As quatro Cartas Reais do Lago (Dona Dália, Seu Remo, Seu Dingo e Dona Prata) e, depois da coroação, os pedidos reais do dia.
// Cada carta pede uma gentileza antes: acordar os lótus com o coaxo, passar pelas boias com a Régia Real, tocar os sinos com a língua, ficar quietinho no espelho.
// Guardado em est.c6: cartas [entregues], trato [com quem já falou], lotus e boias [feitos], sinos (quantos em ordem), espelho; novo = capítulo começado já com as
// cartas (só para esses elas valem para a Coroação); pedidos { dia, feitos: [índices], vez, com }.
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { BOTOES, CAMPANAS, CASA_DE, LICAO, MURAL } from './lago-mapa.js';
import { CARTA, PEDIDO } from './cap6-textos.js';

export const QUEM = ['dalia', 'remo', 'dingo', 'prata'], LAR = { dalia: 'jardins', remo: 'vila', dingo: 'sinos', prata: 'espelho' };
const NOME = { dalia: 'DONA DÁLIA', remo: 'SEU REMO', dingo: 'SEU DINGO', prata: 'DONA PRATA', vagar: 'VOVÔ VAGAR' }, COM = { dalia: 'A DONA DÁLIA', remo: 'O SEU REMO', dingo: 'O SEU DINGO', prata: 'A DONA PRATA', vagar: 'O VOVÔ VAGAR' };
const MOEDAS = 20, MOEDAS_PEDIDO = 12, REG = () => 4, S3 = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), C = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), K3 = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), T = (r, e, n = 16) => new THREE.TorusGeometry(r, e, 5, n), suave = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** o que vem do jogo salvo: números de 0 até n, sem repetir */
const indices = (v, n) => [...new Set(Array.isArray(v) ? v : [])].filter((q) => Number.isInteger(q) && q >= 0 && q < n);
export function arrumarReais(c) { c.cartas = [...new Set(Array.isArray(c.cartas) ? c.cartas : [])].filter((q) => QUEM.includes(q)); c.trato = [...new Set(Array.isArray(c.trato) ? c.trato : [])].filter((q) => QUEM.includes(q)); c.lotus = indices(c.lotus, 3); c.boias = Math.max(0, Math.min(3, c.boias | 0)); c.sinos = Math.max(0, Math.min(3, c.sinos | 0)); return c; }

/** o lótus: abre = 0 botão fechado, 1 flor inteira. As duas formas têm os mesmos pontos, e a flor passa de uma para a outra */
function petalas(abre) {
  const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, REG)), petala = (r, h) => { const g = new THREE.SphereGeometry(1, 7, 6); g.scale(r, h / 2, r * 0.3).translate(0, h / 2, 0); return g; };
  for (const [n, r, h, f, a, cor, d] of [[9, 0.34, 1.35, 0.13, 1.28, R.flRosa, 0.34], [8, 0.3, 1.25, 0.1, 0.92, R.petala, 0.26], [6, 0.24, 1.05, 0.07, 0.5, R.flRosa, 0.16]]) for (let k = 0; k < n; k++) { const g = k / n * 6.283 + d * 3, i = f + (a - f) * abre, u = d * (0.55 + 0.45 * abre); P(petala(r, h), mat4(Math.sin(g) * u, 0.1, Math.cos(g) * u, g, 1, 1, 1, i), cor); }
  for (let k = 0; k < 7; k++) { const g = k / 7 * 6.283; P(petala(0.3, 0.72), mat4(Math.sin(g) * 0.3, 0.02, Math.cos(g) * 0.3, g, 1, 1, 1, 0.25 + 1.15 * abre), R.copaViva); }
  P(C(0.24, 0.17, 0.3, 10), mat4(0, 0.3, 0), R.bandeira); for (let k = 0; k < 8; k++) { const g = k * 0.785; P(S3(0.055, 6, 4), mat4(Math.sin(g) * 0.17, 0.46 + 0.1 * abre, Math.cos(g) * 0.17), R.papelAmar); } return juntar(L);
}
/** o sino: pendurado na origem, boca para baixo. alça, coroa, cinta de escamas, boca grossa e badalo */
function sino() {
  const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, REG)), OU = R.bandeira; P(T(0.13, 0.045, 12), mat4(0, -0.06, 0), R.casco); let y = -0.18; for (const [a, b, h] of [[0.16, 0.36, 0.12], [0.36, 0.47, 0.22], [0.47, 0.54, 0.36], [0.54, 0.66, 0.26], [0.66, 0.84, 0.17]]) { P(C(a, b, h, 18), mat4(0, y - h / 2, 0), OU); y -= h; }
  P(T(0.83, 0.065, 22), mat4(0, y + 0.02, 0, 0, 1, 1, 1, 1.571), R.casco); P(T(0.545, 0.035, 20), mat4(0, -0.9, 0, 0, 1, 1, 1, 1.571), R.casco); P(T(0.475, 0.03, 20), mat4(0, -0.53, 0, 0, 1, 1, 1, 1.571), R.casco); for (let k = 0; k < 10; k++) { const a = k * 0.6283; P(new THREE.OctahedronGeometry(0.07), mat4(Math.sin(a) * 0.52, -0.71, Math.cos(a) * 0.52, a, 1, 1.4, 0.5), k % 2 ? R.gota : R.casco); }
  P(C(0.8, 0.8, 0.02, 18), mat4(0, y + 0.03, 0), R.escuro); P(C(0.035, 0.035, 0.5, 6), mat4(0, y + 0.12, 0), R.tronco); P(S3(0.15), mat4(0, y - 0.12, 0), R.tronco); return juntar(L);
}
/** o portão de boias: duas boias listradas e um arco de lanternas por cima. Serve à lição e à regata */
export function portao(lua) {
  const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, REG)), A = lua ? [R.papelAzul, R.nuvemViva] : [R.flVermelha, R.nuvemViva]; for (const s of [-1, 1]) { const x = s * 3.7; for (const [h, a, b, c] of [[0.05, 0.6, 0.5, A[0]], [0.32, 0.5, 0.6, A[1]], [0.6, 0.34, 0.5, A[0]], [0.9, 0.15, 0.34, A[1]]]) P(C(a, b, 0.3, 12), mat4(x, h, 0), c); P(T(0.62, 0.075, 14), mat4(x, 0.12, 0, 0, 1, 1, 1, 1.571), R.bandeira); for (let k = 0; k < 4; k++) P(C(0.13, 0.13, 0.42, 7), mat4(x, 1.24 + k * 0.42, 0), k % 2 ? A[1] : R.bandeira); P(S3(0.24), mat4(x, 2.82, 0), R.bandeira); }
  const n = 12, p = (k) => { const u = k / n * 2 - 1; return [u * 3.7, 2.8 + 0.95 * (1 - u * u)]; }; for (let k = 0; k < n; k++) { const [a, b] = p(k), [c, d] = p(k + 1), l = Math.hypot(c - a, d - b); P(new THREE.BoxGeometry(l + 0.04, 0.26, 0.2), mat4((a + c) / 2, (b + d) / 2, 0, 0, 1, 1, 1, 0, Math.atan2(d - b, c - a)), k % 2 ? A[0] : A[1]); }
  for (let k = 1; k < n; k++) { const [a, b] = p(k); if (k % 2) P(K3(0.2, 0.4, 3), mat4(a, b - 0.32, 0, 0, 1, 1, 0.35, Math.PI), k % 4 === 1 ? A[1] : A[0]); else { P(S3(0.15), mat4(a, b - 0.34, 0, 0, 1, 1.2, 1), R.papelAmar); P(C(0.09, 0.12, 0.05), mat4(a, b - 0.17, 0), R.casco); } }
  P(new THREE.BoxGeometry(0.86, 0.58, 0.12), mat4(0, 4.18, 0), R.nuvemViva); P(K3(0.33, 0.05, 3), mat4(0, 4.28, 0.06, 0, 1, 1, 0.62, 1.571), R.conchaCreme); for (const s of [-1, 1]) P(S3(0.08), mat4(0, 4.16, s * 0.08), R.flVermelha); return juntar(L);
}

export function criarReais(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, P, L, dist, livre, chao, depois, estouro, c } = K, X = {}, npc = (id) => L().gente.npcs[id], rodizio = {};
  let lago = null, flores = [], sinos = [], portas = [], parado = 0, bz = 0, bx = 0, tt = 0, eco = null, chamou = 0;
  function montar() {
    lago = L(); const mat = lago.mat, cena = lago.cena, A = petalas(0), Z = petalas(1), malha = (g) => { const m = new THREE.Mesh(g, mat); cena.add(m); return m; };
    flores = BOTOES.map((b, i) => { const p = P(b), g = A.clone(); g.computeBoundingSphere(); g.boundingSphere.radius = 2.4; const m = malha(g); m.position.set(p.x, p.y, p.z); m.rotation.y = i * 1.3; m.scale.setScalar(1.15); return { m, ...p, i, f: -1, alvo: 0, de: A.attributes, ate: Z.attributes }; });
    const s = sino(); sinos = CAMPANAS.map((q, i) => { const p = P(q), m = malha(s); m.position.set(p.x, p.y + 0.2, p.z); m.rotation.set(0, [0.75, -0.35, 1.571][i], 0); m.scale.setScalar(q.k); return { m, ...p, i, k: q.k, nome: q.nome, chao: q.chao, amp: 0, t: 0 }; }); portas = [malha(portao(false)), malha(portao(true))]; for (const m of portas) m.visible = false;
  }
  /** põe a flor na abertura f, entre as duas formas */
  const abrir = (q, f) => { if (q.f === f) return; q.f = f; const g = q.m.geometry, e = suave(f) + 0.12 * Math.sin(Math.min(1, f) * Math.PI) * f; for (const n of ['position', 'normal']) { const o = g.attributes[n], a = q.de[n], z = q.ate[n]; if (!o || !a || !z) continue; for (let i = 0; i < o.array.length; i++) o.array[i] = a.array[i] + (z.array[i] - a.array[i]) * e; o.needsUpdate = true; } };
  /** os portões: [ponto, para onde olha] da vez e do seguinte */
  X.portoes = (a, b) => { [a, b].forEach((q, i) => { const m = portas[i]; if (!m) return; m.visible = !!q; if (q) { m.position.set(L().X0 + q[0], 0.06 * Math.sin(tt * 1.4 + i), L().Z0 + q[1]); m.rotation.set(0.02 * Math.sin(tt * 1.1 + i), q[2], 0.02 * Math.sin(tt * 0.9)); } }); };

  X.entrou = () => { if (lago !== L()) montar(); for (const q of flores) { q.alvo = c().lotus.includes(q.i) ? 1 : 0; abrir(q, q.alvo); } parado = 0; eco = null; bx = sapo.x; bz = sapo.z; X.portoes(null, null); };
  const feito = { dalia: () => c().lotus.length >= 3, remo: () => c().boias >= 3, dingo: () => c().sinos >= 3, prata: () => !!c().espelho };
  X.feito = (id) => feito[id](); X.faltam = () => QUEM.filter((q) => !c().cartas.includes(q)); X.pronta = () => !c().novo || !X.faltam().length;
  const premio = (id, texto) => { salvar(); som.presente(); vibrar([20, 30, 50]); npc(id).vida.festejar?.(3); depois(0.9, () => { falar(texto); avisar(`VOLTE COM ${COM[id]}`, 2.6); }); };

  /** o coaxo (e o sopro) perto de um botão de lótus: ele abre */
  X.coaxou = () => { const q = flores.filter((f) => !f.alvo && Math.hypot(f.x - sapo.x, f.z - sapo.z) < 4.6 && Math.abs(f.y - sapo.y) < 3.4)[0]; if (!q) return false; depois(0.25, () => { if (q.alvo) return; q.alvo = 1; if (!c().lotus.includes(q.i)) c().lotus.push(q.i); const n = c().lotus.length; salvar(); som.farfalhar(); som.pim?.(1, n * 3); vibrar([15, 20, 30]); avisar(`LÓTUS ACORDADOS: ${n}/3`, 2); estouro({ x: q.x, y: q.y + 1, z: q.z }, [14, 7, 10], 34, 1.6); if (n === 3) premio('dalia', CARTA.dalia.feito); }); return true; };
  /** a língua num sino. A ordem é do maior para o menor; errou, começa de novo (sem perder nada) */
  function tocar(q) {
    q.amp = 0.42; q.t = 0; som.notaPedra([262, 392, 523][q.i]); som.pim?.(0.6, [0, 4, 7][q.i]); vibrar([20, 20, 40]); npc('dingo').bate = 0.4; for (let k = 0; k < 14; k++) { const a = k * 0.449; emitir({ x: q.x + Math.sin(a) * 0.8 * q.k, y: q.y - 1 * q.k, z: q.z + Math.cos(a) * 0.8 * q.k, vx: Math.sin(a) * 2.4, vy: 0.2, vz: Math.cos(a) * 2.4, grav: 0, vida: 0.6, cores: [10, 7, 9], tam: 3 }); }
    const d = c(); if (d.sinos >= 3) return; if (q.i === d.sinos) { d.sinos++; salvar(); avisar(`${q.nome}: ${d.sinos}/3`, 1.8); if (d.sinos === 3) { depois(0.5, () => eco = 0); premio('dingo', CARTA.dingo.feito); } } else { const certo = q.i === 0 ? 1 : 0; d.sinos = certo; salvar(); avisar(certo ? 'SINO GRAVE: 1/3' : 'DO MAIOR PARA O MENOR: COMECE PELO SINO GRAVE', 2.6); }
  }
  X.alvoLingua = () => { let m = null, d = 3.6; for (const q of sinos) { const y = q.y - 0.75 * q.k, e = Math.hypot(q.x - sapo.x, q.z - sapo.z); if (e < d && Math.abs(y - sapo.y - 0.6) < 2.9) { d = e; m = q; } } return m && { x: m.x, y: m.y - 0.95 * m.k, z: m.z, pegar: () => tocar(m) }; };

  // ── os pedidos reais: três por dia, os mesmos o dia inteiro. O mural mostra um de cada vez; busca com um vizinho e leva a outro ──
  const LISTA = [...QUEM, 'vagar'], doDia = () => { const d = est.dia | 0, l = []; for (let k = 0; k < 3; k++) { const a = (d * 2 + k * 2) % 5, b = (a + 1 + (d * 3 + k) % 4) % 5; l.push([LISTA[a], LISTA[b], (d + k) % 2]); } return l; };
  const ped = () => { const d = c().pedidos ??= {}; if (d.dia !== est.dia) { d.dia = est.dia; d.feitos = []; d.vez = null; d.com = false; } d.feitos = indices(d.feitos, 3); if (!Number.isInteger(d.vez) || d.vez < 0 || d.vez > 2 || d.feitos.includes(d.vez)) { d.vez = null; d.com = false; } return d; };
  const atual = () => { if (!c().coroado) return null; const d = ped(); if (d.vez === null) return null; const [a, b, k] = doDia()[d.vez]; return { a, b, coisa: PEDIDO.coisas[a][k], com: d.com }; };
  const mural = () => P(MURAL);
  function lerMural() { som.carta(); const d = ped(), i = [0, 1, 2].find((q) => !d.feitos.includes(q)); if (i === undefined) { falar(PEDIDO.acabou); return; } if (d.vez === null) { d.vez = i; d.com = false; salvar(); } const q = atual(); falar([`MURAL: "PEDIDO REAL ${i + 1} DE 3. ${q.coisa}, POR FAVOR. ASSINADO: ${NOME[q.b]}."`, q.com ? `CARTEIRO: JÁ ESTÁ NA BOLSA. FALTA LEVAR.` : `CARTEIRO: QUEM TEM ISSO É ${COM[q.a]}. EU BUSCO!`]); }
  function buscou(q) { ped().com = true; salvar(); som.carta(); som.presente(); vibrar([15, 20, 30]); npc(q.a).vida.festejar?.(2); falar([`${NOME[q.a]}: ${PEDIDO.entrega[q.a]}`]); depois(0.3, () => avisar(`NA BOLSA: ${q.coisa}`, 2.4)); }
  function levou(q) { const d = ped(); d.feitos.push(d.vez); d.vez = null; d.com = false; salvar(); som.presente(); vibrar([20, 30, 50]); npc(q.b).vida.festejar?.(3); estouro({ x: sapo.x, y: sapo.y + 1, z: sapo.z }, [10, 7, 14], 26); falar([`${NOME[q.b]}: ${PEDIDO.recebe[q.b]}`]); depois(0.4, () => { K.ganharMoedas(MOEDAS_PEDIDO); depois(1.6, () => avisar(d.feitos.length < 3 ? `PEDIDOS REAIS DE HOJE: ${d.feitos.length}/3` : 'TODOS OS PEDIDOS DE HOJE! VOLTE AMANHÃ', 2.8)); }); }

  function conversar(id) {
    const d = c(), n = npc(id); som.toque(); n.vida.festejar?.(1); if (d.cartas.includes(id)) { const l = CARTA[id].depois, i = rodizio[id] ?? 0; rodizio[id] = i + 1; falar(l[i % l.length]); return; }
    if (!d.trato.includes(id)) { d.trato.push(id); salvar(); falar(feito[id]() ? [...CARTA[id].oi.slice(0, 2), ...CARTA[id].feito] : CARTA[id].oi); return; } falar(CARTA[id].dica);
  }
  function entregar(id) {
    const d = c(); if (d.cartas.includes(id)) return; d.cartas.push(id); if (!d.trato.includes(id)) d.trato.push(id); salvar(); som.carta(); som.presente(); vibrar([20, 40, 60]); npc(id).vida.festejar?.(5); const n = npc(id); estouro({ x: n.x, y: n.y + 1.4, z: n.z }, [8, 7, 10, 14], 40, 1.8); falar(CARTA[id].entrega);
    depois(0.4, () => { K.ganharMoedas(MOEDAS); depois(1.7, () => { avisar(`CARTAS REAIS: ${d.cartas.length}/4`, 2.4); if (d.cartas.length === 4) depois(1, () => falar(d.coroado ? CARTA.todasRei : CARTA.todas)); }); });
  }
  X.acoes = () => {
    const l = [], d = c(); for (const id of QUEM) { const n = npc(id); if (!n || dist(n) > 3.4 || Math.abs(n.y - sapo.y) > 1.6) continue; if (!d.cartas.includes(id) && d.trato.includes(id) && feito[id]()) l.push({ rot: 'ENTREGAR A CARTA REAL', icone: 'carta', cor: 8, f: () => entregar(id) }); else l.push({ rot: `FALAR COM ${COM[id]}`, icone: 'fala', cor: 10, f: () => conversar(id) }); }
    if (d.coroado) { const q = atual(); if (q) { const n = npc(q.com ? q.b : q.a); if (n && dist(n) < 3.6 && Math.abs(n.y - sapo.y) < 1.6) l.unshift(q.com ? { rot: 'ENTREGAR O PEDIDO REAL', icone: 'carta', cor: 14, f: () => levou(q) } : { rot: 'BUSCAR O PEDIDO REAL', icone: 'carta', cor: 14, f: () => buscou(q) }); } if (dist(mural()) < 2.4) l.push({ rot: 'VER OS PEDIDOS REAIS', icone: 'carta', cor: 10, f: lerMural }); }
    return l;
  };
  /** a próxima coisa a fazer por um vizinho */
  const passoDe = (id) => {
    const d = c(), n = npc(id), eu = { nome: NOME[id], x: n.x, y: n.y, z: n.z }; if (!d.trato.includes(id) || feito[id]()) return eu;
    if (id === 'dalia') { const q = flores.filter((f) => !f.alvo).sort((a, b) => dist(a) - dist(b))[0]; return q ? { nome: 'BOTÃO DE LÓTUS', x: q.x, y: q.y, z: q.z } : eu; } if (id === 'remo') { const [x, z] = LICAO[d.boias]; return L().regia.montada ? { nome: `BOIA ${d.boias + 1}`, ...P({ x, z, y: 0 }) } : { nome: 'RÉGIA REAL', x: L().regia.x, y: 0.2, z: L().regia.z }; }
    if (id === 'dingo') { const q = sinos[d.sinos]; return { nome: q.nome, x: q.x, y: q.chao, z: q.z }; } const e = n; return { nome: "ESPELHO D'ÁGUA", x: e.x + Math.sin(e.rumo) * 1.6, y: e.y, z: e.z + Math.cos(e.rumo) * 1.6 };
  };
  const aqui = () => QUEM.find((q) => LAR[q] === L().firme && !c().cartas.includes(q)); X.aqui = () => aqui() ?? null;
  const vez = () => aqui() ?? X.faltam().find((q) => c().trato.includes(q)) ?? X.faltam()[0];
  X.alvo = () => { const q = atual(); if (q) { const n = npc(q.com ? q.b : q.a); return { nome: NOME[q.com ? q.b : q.a], x: n.x, y: n.y, z: n.z }; } const id = vez(); return id ? passoDe(id) : null; };
  X.missao = () => {
    const q = atual(); if (q) return q.com ? `PEDIDO: LEVE PARA ${COM[q.b]}` : `PEDIDO: BUSQUE COM ${COM[q.a]}`; const id = vez(), d = c(); if (!id) return null; const n = `CARTAS ${d.cartas.length}/4: `; if (!d.trato.includes(id)) return n + `FALE COM ${COM[id]}`; if (feito[id]()) return n + `VOLTE COM ${COM[id]}`;
    return n + { dalia: `COAXE NOS LÓTUS ${d.lotus.length}/3`, remo: `PASSE PELAS BOIAS ${d.boias}/3`, dingo: `LÍNGUA NOS SINOS ${d.sinos}/3`, prata: 'FIQUE QUIETINHO' }[id];
  };
  X.pedido = () => atual(); X.baloes = () => QUEM.map(npc).filter(Boolean);
  X.linhas = () => [`CARTAS REAIS ${c().cartas.length}/4`, ...(c().coroado ? [`PEDIDOS REAIS DE HOJE ${ped().feitos.length}/3`] : [])];

  X.passo = (dt, corre) => {
    tt += dt; const d = c(); for (const q of flores) if (q.f !== q.alvo) { abrir(q, Math.min(1, q.f + dt / 1.5)); if (Math.random() < dt * 30) { const a = Math.random() * 6.283; emitir({ x: q.x + Math.sin(a), y: q.y + 0.6, z: q.z + Math.cos(a), vy: 0.8, vida: 1, cores: [10, 7, 14], tam: 2 }); } } else if (q.f && Math.random() < dt * 1.2) emitir({ x: q.x + (Math.random() - 0.5) * 1.5, y: q.y + 0.7, z: q.z + (Math.random() - 0.5) * 1.5, vy: 0.35, vida: 1.8, cores: [10, 14], tam: 2 });
    for (const q of sinos) { q.t += dt; q.amp *= Math.exp(-dt * 0.75); q.m.rotation.x = (q.amp + 0.012) * Math.sin(q.t * 5 / Math.sqrt(q.k)); } if (eco !== null) { const i = eco | 0; eco += dt * 1.6; if ((eco | 0) !== i && i < 3) { sinos[i].amp = 0.4; sinos[i].t = 0; som.notaPedra([262, 392, 523][i]); } if (eco > 3) eco = null; }
    const r = L().regia, n = npc('dalia'); if (n?.pinga) { n.pinga = false; const g = n.rumo + 0.2; emitir({ x: n.x + Math.sin(g) * 1.0 + Math.cos(n.rumo) * 0.44, y: n.y + 0.55, z: n.z + Math.cos(g) * 1.0 - Math.sin(n.rumo) * 0.44, vx: Math.sin(g) * 0.7, vy: 0.4, vz: Math.cos(g) * 0.7, grav: 5, vida: 0.6, cores: [12, 7], tam: 2 }); }
    // a lição do Seu Remo: as três boias, só em cima da Régia
    if (!corre) { const li = d.trato.includes('remo') && d.boias < 3; if (li) { const [x, z] = LICAO[d.boias], p = P({ x, z, y: 0 }), q = LICAO[d.boias + 1], de = d.boias ? LICAO[d.boias - 1] : [54.2, 28], g = Math.atan2(x - de[0], z - de[1]); X.portoes([x, z, g], q ? [q[0], q[1], Math.atan2(q[0] - x, q[1] - z)] : null); const vx = r.x - bx, vz = r.z - bz, l = vx * vx + vz * vz, f = l > 0 && l < 9 ? Math.max(0, Math.min(1, ((p.x - bx) * vx + (p.z - bz) * vz) / l)) : 1; if (r.montada && Math.hypot(bx + vx * f - p.x, bz + vz * f - p.z) < 3.5) { d.boias++; salvar(); som.pim?.(1, d.boias * 3); som.toque(); vibrar(20); avisar(`BOIA ${d.boias}/3`, 1.6); estouro({ x: p.x, y: 2, z: p.z }, [10, 7, 12], 26, 2); if (d.boias === 3) premio('remo', CARTA.remo.feito); } } else X.portoes(null, null); }
    bx = r.x; bz = r.z;
    // o espelho: três segundos quietinho diante da Dona Prata
    const e = npc('prata'), diante = d.trato.includes('prata') && !d.espelho && chao() && !sapo.nadando && dist(e) < 4.2 && livre(); if (diante && Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0) < 0.25) { const a = parado; parado += dt; if (a < 0.5 && parado >= 0.5) { avisar('SHHH... NÃO SE MEXA', 2.4); som.bolha?.(); } if (Math.random() < dt * 22) { const g = Math.random() * 6.283, q = 1.5 - 0.3 * parado; emitir({ x: sapo.x + Math.sin(g) * q, y: sapo.y + 0.1, z: sapo.z + Math.cos(g) * q, vy: 1.1, vida: 0.9, cores: [12, 7, 14], tam: 2 }); } if (parado > 3.2) { d.espelho = true; estouro({ x: sapo.x, y: sapo.y + 1, z: sapo.z }, [12, 7, 10], 40, 1.8); premio('prata', CARTA.prata.feito); } } else parado = 0;
  };
  X.debug = () => ({ flores, sinos, portas, tocar, doDia, atual, conversar, entregar }); return X;
}
