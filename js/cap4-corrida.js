// A Corrida da Serra: da largada do tobogã até a bandeira da Lalá, contra o relógio e o Capitão Zum. Portais em ordem, contagem, medalhas,
// recorde e placar. Abre quando a história chega ao Campo Alto, é sempre opcional e pode ser repetida e largada no meio (DESISTIR).
// Guardado em est.c4.corrida: { melhores: [os 3 melhores tempos], medalha: 0 nenhuma, 1 bronze, 2 prata, 3 ouro, vezes }
import * as THREE from 'three';
import { SERRA, TOBOGA, alturaUV } from './serra-forma.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';

const SX = SERRA.x, SZ = SERRA.z, LARGADA = [-20.2, -31.2, 0], RAIO = 4.2, LIMITE = 240;
/** os portais, na ordem: [u, v, nome]. O último é a bandeira da Lalá */
export const PORTAIS = [[0, 84.5, 'VALE ABERTO'], [14.6, 70.5, 'TRILHA DO RIO'], [25, 55.5, 'PEDRAS DO RIO'], [32.5, 39.5, 'BEIRA DO POÇO'], [42.6, 22.4, 'DONA ALVA'], [52, 13.2, 'RAMPA MOLHADA'], [72.6, 9.4, 'BANDEIRA DA LALÁ']];
/** [até quantos segundos, nome, cor], do ouro ao bronze */
export const TEMPOS = [[54, 'OURO', 10], [66, 'PRATA', 7], [90, 'BRONZE', 9]];
export const T_ZUM = 65.5, T_LALA = 56.2;   // o tempo do Capitão e o da Lalá, no placar
const seg = (t) => t.toFixed(1).replace('.', ',');

export function criarCorrida(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, S, depois, livre, estouro } = K, X = {};
  let C = null, arcos = null;
  // ── o caminho do Capitão: o tobogã e os portais, com o tempo repartido pela distância ──
  const D_TOBO = 17.2, rota = (() => {   // cada ponto: [u, v, em que segundo ele passa]
    const L = [[LARGADA[0] + 1.6, LARGADA[1], 0], ...TOBOGA.filter((_, i) => i % 12 === 0).map((p) => [p.u, p.v, 0]), ...PORTAIS.map(([u, v]) => [u, v, 0])], k = L.length - PORTAIS.length, m = (i) => Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    const parte = (a, b, t0, t1) => { let s = 0; for (let i = a; i <= b; i++) s += m(i); let q = 0; for (let i = a; i <= b; i++) { q += m(i); L[i][2] = t0 + (t1 - t0) * q / s; } }; parte(1, k, 0, D_TOBO); parte(k + 1, L.length - 1, D_TOBO, T_ZUM); return L; })(), hora = (i) => rota[rota.length - PORTAIS.length + i][2];
  const naRota = (t) => { let i = 1; while (i < rota.length - 1 && rota[i][2] < t) i++; const a = rota[i - 1], b = rota[i], f = Math.max(0, Math.min(1, (t - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; };
  const passoZum = (dt) => { const n = K.zum(), f = Math.min(1, Math.max(0, C.t) / T_ZUM), [u, v, r] = naRota(T_ZUM * f), y = alturaUV(u, v) + (f < 1 ? 1.7 : 0.9) + 0.2 * Math.sin(est.t * 4), k = C.zy === undefined ? 1 : 1 - Math.exp(-dt * 5); C.zy = (C.zy ?? 0) + (y - (C.zy ?? 0)) * k; C.zr = (C.zr ?? r) + Math.atan2(Math.sin(r - (C.zr ?? r)), Math.cos(r - (C.zr ?? r))) * k; K.gente().ar('zum', SX + u + 1.1, C.zy, SZ + v, C.zr); if (Math.random() < dt * 14 && n.dist < 40) emitir({ x: n.x, y: n.y + 0.5, z: n.z, vx: 0, vy: 0.2, vz: 0, grav: 0, vida: 0.5, cores: [7, 12, 6], tam: 2 }); if (f >= 1 && !C.zumChegou && C.fase === 'corre') { C.zumChegou = true; som.apito(); avisar('O CAPITÃO ZUM CHEGOU! CORRA!', 2); } };

  // ── os portais: dois arcos que andam de lugar, o da vez (amarelo) e o seguinte (azul) ──
  const fazArco = (cor, cor2) => { const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, () => 4)); for (const s of [-1, 1]) { P(new THREE.CylinderGeometry(0.09, 0.13, 3.1, 6), mat4(s * 1.9, 1.35, 0), R.madeira); P(new THREE.IcosahedronGeometry(0.2, 0), mat4(s * 1.9, 3, 0), cor); } P(new THREE.BoxGeometry(3.7, 0.5, 0.1), mat4(0, 2.62, 0), cor); for (let k = 0; k < 6; k++) P(new THREE.ConeGeometry(0.2, 0.42, 3), mat4(-1.5 + k * 0.6, 2.2, 0, 0, 1, 1, 0.35, Math.PI), k % 2 ? cor2 : cor); const m = new THREE.Mesh(juntar(L), K.serra().mat); m.scale.set(1.22, 0.84, 1.1); return m; };   // mais largo e mais baixo: o que se vê é o que conta
  const poeArcos = () => { if (!arcos || arcos.cena !== K.serra().cena) { arcos = { cena: K.serra().cena, l: [fazArco(R.chapeu, R.pinta), fazArco(R.conchaCreme, R.sebe)] }; arcos.cena.add(...arcos.l); } arcos.l.forEach((m, i) => { const k = (C?.i ?? 99) + i, p = PORTAIS[k]; m.visible = !!p && !!C; if (!p) return; const q = PORTAIS[k - 1] ?? [-4, 76], d = PORTAIS[k + 1] ?? p; m.position.set(SX + p[0], alturaUV(p[0], p[1]), SZ + p[1]); m.rotation.y = Math.atan2(d[0] - q[0], d[1] - q[1]); }); };

  const rec = () => (S().corrida ??= {});
  X.naLargada = () => Math.hypot(sapo.x - SX - LARGADA[0], sapo.z - SZ - LARGADA[1]) < 5.5 && sapo.y > 18;
  X.melhor = () => rec().melhores?.[0] ?? null;
  X.correndo = () => !!C; X.preso = () => !!C && C.fase === 'conta'; X.estado = () => C;
  X.comecar = () => {
    if (C || est.trans) return; som.toque(); est.trans = { t: 0, dur: 1.6, x: K.meio()[0], y: K.meio()[1], meio: () => { C = { fase: 'conta', t: 0, c: 3.4, i: 0, n: 4, p: [] }; est.falas.length = 0; K.irPara(...LARGADA); sapo.stamina = sapo.folegoMax; passoZum(1); poeArcos(); est.cronos = { nome: 'CORRIDA', t: 0, metas: TEMPOS, melhor: X.melhor(), fim: false }; } };
  };
  // app de teste (teste/pontos.js): guarda o tempo de cada portal e mostra o resumo. No jogo publicado não existe
  const anotar = (m) => window.__corrida?.guardar({ t: +C.t.toFixed(1), p: C.p.map((q) => +q.toFixed(1)), m });
  const largar = () => { if (C?.fase === 'corre' && C.i < PORTAIS.length) anotar(-1); C = null; est.cronos = null; if (arcos) for (const m of arcos.l) m.visible = false; };
  X.saiu = () => { if (C) largar(); est.cronos = null; arcos = null; };
  X.desistir = () => { if (!C) return; largar(); som.toque(); avisar('A PISTA CONTINUA AQUI. QUANDO QUISER!', 2.4); K.porZum(); };
  X.acoes = () => (C.fase === 'corre' ? [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: X.desistir }] : []);
  X.alvo = () => { const p = PORTAIS[C.i]; if (!p) return null; return C.i === 0 && sapo.z - SZ < -20 ? { nome: 'TOBOGÃ', x: SX - 20, z: SZ - 25, y: 20 } : { nome: p[2], x: SX + p[0], z: SZ + p[1], y: alturaUV(p[0], p[1]) }; };
  X.missao = () => (C.fase === 'conta' ? 'ATENÇÃO...' : C.fase === 'fim' ? `CHEGOU EM ${seg(C.t)} S` : C.i === 0 && sapo.z - SZ < -20 ? 'ENTRE NO TOBOGÃ' : `PORTAIS ${C.i}/${PORTAIS.length}`);
  const cruzou = (ax, az) => { const p = PORTAIS[C.i], x = SX + p[0], z = SZ + p[1], dx = sapo.x - ax, dz = sapo.z - az, l = dx * dx + dz * dz, f = l > 0 && l < 25 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 1; return Math.hypot(ax + dx * f - x, az + dz * f - z) < RAIO && Math.abs(sapo.y - alturaUV(p[0], p[1])) < 6; };
  const chegou = () => {
    const r = rec(), t = +C.t.toFixed(1), antes = r.melhores?.[0] ?? null, m = TEMPOS.filter(([q]) => t <= q).length, velha = r.medalha ?? 0, primeira = !r.vezes; C.fase = 'fim'; C.f = 0; est.cronos.fim = true;
    r.vezes = (r.vezes ?? 0) + 1; r.melhores = [...(r.melhores ?? []), t].sort((a, b) => a - b).slice(0, 3); r.medalha = Math.max(velha, m); est.cronos.melhor = r.melhores[0]; salvar(); anotar(m);
    som.presente(); som.apito(); vibrar([30, 40, 90]); K.gente().npcs.lala.vida.festejar?.(4); estouro(sapo.x, sapo.y + 0.9, sapo.z, [10, 9, 14, 7, 11], 36, 3); avisar(m ? `MEDALHA DE ${TEMPOS[3 - m][1]}: ${seg(t)} S` : `CHEGOU EM ${seg(t)} S`, 3.4);
    depois(1.6, () => falar([...(t < T_ZUM ? ['LALÁ: O CARTEIRO GANHOU! O CARTEIRO GANHOU! EU TAMBÉM GANHEI, SÓ DE VER!', 'CAPITÃO ZUM: EU... PAREI PARA ADMIRAR A PAISAGEM. MUITO BONITA. PASSOU RÁPIDO.'] : ['CAPITÃO ZUM: PRIMEIRO! ...ESPERA. ESTA CARTA É DA QUITANDA.', 'LALÁ: A DO CARTEIRO É A CERTA! CARTA CERTA VALE!']), ...(antes && t < antes ? ['LALÁ: E É RECORDE SEU! ESCREVI NO PLACAR COM LETRA GRANDE.'] : [])]));
    // prêmios uma vez só: a primeira chegada e cada medalha nova
    const moedas = (primeira ? 16 : 0) + Math.max(0, m - velha) * 8, selos = (primeira ? 1 : 0) + (m >= 2 && velha < 2 ? 1 : 0); if (moedas) depois(2, () => { K.ganharMoedas(moedas); if (selos) depois(1.4, () => K.ganharSelos(selos, 'CORRIDA DA SERRA')); });
  };
  let ax = 0, az = 0;
  X.passo = (dt) => {
    if (!C) return; if (est.trans || est.titulo) { ax = sapo.x; az = sapo.z; return; } passoZum(dt);
    if (C.fase === 'conta') { C.c -= dt; const n = Math.ceil(C.c); if (n !== C.n && n > 0 && n < 4) { C.n = n; avisar(`${n}`, 0.95); som.notaPedra(523); vibrar(15); } if (C.c <= 0) { C.fase = 'corre'; C.t = 0; avisar('VALENDO!', 1.2); som.apito(); vibrar([20, 20, 40]); } }
    else if (C.fase === 'corre') {
      C.t += dt; est.cronos.t = C.t; if (C.t > LIMITE) { largar(); falar(['LALÁ: O CARTEIRO SUMIU? ACHO QUE PAROU PARA ENTREGAR UMA CARTA. NORMAL.']); K.porZum(); return; }
      if (cruzou(ax, az)) { const p = PORTAIS[C.i++]; C.p.push(C.t); if (C.i === PORTAIS.length) { poeArcos(); chegou(); } else { som.notaPedra([523, 587, 659, 698, 784, 880][C.i - 1]); vibrar(15); const d = C.t - hora(C.i - 1); avisar(`${p[2]}: ${d < 0 ? seg(-d) + ' S NA FRENTE' : seg(d) + ' S ATRÁS'} DO ZUM`, 1.8); estouro(SX + p[0], alturaUV(p[0], p[1]) + 1.6, SZ + p[1], [10, 7, 11], 18, 2.4); poeArcos(); } }
    } else { C.f += dt; if (C.f > 5 && livre()) { largar(); K.porZum(); if (window.__corrida) K.resumo(); } }
    ax = sapo.x; az = sapo.z;
  };
  /** as linhas do placar, do mais rápido ao mais lento */
  X.placar = () => { const m = rec().melhores ?? [], L = [['LALÁ', T_LALA], ['CAPITÃO ZUM', T_ZUM], ...m.map((t, i) => [i ? `CARTEIRO (${i + 1}ª MARCA)` : 'CARTEIRO', t])].sort((a, b) => a[1] - b[1]); return [...L.map(([n, t], i) => `${i + 1}. ${n} - ${seg(t)} S`), 'DONA ALVA - AINDA NÃO SAIU DO LUGAR', `SUA MEDALHA: ${['NENHUMA AINDA', 'BRONZE', 'PRATA', 'OURO'][rec().medalha ?? 0]}`, `OURO ${TEMPOS[0][0]} S - PRATA ${TEMPOS[1][0]} S - BRONZE ${TEMPOS[2][0]} S`]; };
  return X;
}
