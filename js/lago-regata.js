// A Regata Real: a volta do Lago em cima da Régia Real, contra o relógio e o bote do Seu Remo. Abre depois da coroação, é opcional e pode ser largada no meio.
// Guardado em est.c6.regata: { melhores: [os 3 melhores tempos], medalha: 0 nenhuma, 1 bronze, 2 prata, 3 ouro, vezes }
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { REGATA } from './lago-mapa.js';
import { REGATA_FALA } from './cap6-textos.js';

/** [até quantos segundos, nome, cor], do ouro ao bronze */
export const TEMPOS_REGATA = [[60, 'OURO', 10], [70, 'PRATA', 7], [90, 'BRONZE', 9]];
export const T_REMO = 66, RAIO = 4.4;
const LIMITE = 240, seg = (t) => t.toFixed(1).replace('.', ','), rumoDe = (k) => { const a = REGATA[Math.max(0, k - 1)], b = REGATA[Math.min(REGATA.length - 1, k + 1)]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
/** o bote do Seu Remo: casco de tábuas com a proa levantada, banco, bandeirinha e o número do barco */
function bote() {
  const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, () => 4)), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), n = 9, meia = (f) => 0.86 * Math.sin(Math.PI * Math.min(0.97, Math.max(0.12, f * 0.88 + 0.1))) ** 0.7, h = (f) => 0.42 + 0.42 * f ** 3 + 0.12 * (1 - f) ** 3;
  for (let k = 0; k < n; k++) { const f = k / n, g = (k + 1) / n, z = (f + g - 1) * 1.9, l = 3.8 / n + 0.03; for (const s of [-1, 1]) { const a = Math.atan2((meia(g) - meia(f)) * s, 3.8 / n), x = (meia(f) + meia(g)) / 2 * s, y = (h(f) + h(g)) / 2; P(B(0.09, 0.36, l), mat4(x, y - 0.18, z, a, 1, 1, 1, 0, -s * 0.22), k % 2 ? R.tetoClaro : R.flVermelha); P(B(0.08, 0.3, l), mat4(x * 0.86, y - 0.46, z, a, 1, 1, 1, 0, -s * 0.55), R.nuvemViva); P(B(0.15, 0.07, l), mat4(x, y + 0.01, z, a), R.bandeira); } P(B((meia(f) + meia(g)) * 0.92, 0.08, l), mat4(0, 0.06 + 0.1 * f ** 3, z), R.tabua); }
  P(B(0.14, 0.62, 0.2), mat4(0, 0.82, 1.92, 0, 1, 1, 1, -0.25), R.bandeira); P(new THREE.SphereGeometry(0.13, 7, 5), mat4(0, 1.16, 1.84), R.gota); P(B(1.5, 0.08, 0.34), mat4(0, 0.36, -0.55), R.palha); P(B(1.2, 0.08, 0.3), mat4(0, 0.36, 0.95), R.palha); P(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 5), mat4(0, 1.2, -1.75), R.madeira); for (let k = 0; k < 3; k++) P(B(0.04, 0.34 - k * 0.09, 0.2), mat4(0, 1.72, -1.9 - k * 0.2), k % 2 ? R.nuvemViva : R.papelAzul); return juntar(L);
}
export function criarRegata(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, P, L, depois, livre, estouro, c, portoes } = K, X = {}, rec = () => (c().regata ??= {}); let C = null, barco = null, ax = 0, az = 0;
  const rota = (() => { const p = REGATA.map(([x, z]) => new THREE.Vector3(x, 0, z)), cv = new THREE.CatmullRomCurve3(p, false, 'centripetal'); return { cv, l: cv.getLength() }; })();
  const naBoia = REGATA.map((_, i) => { if (!i) return 0; let m = 0, d = 1e9; for (let k = 0; k <= 400; k++) { const q = rota.cv.getPointAt(k / 400), e = Math.hypot(q.x - REGATA[i][0], q.z - REGATA[i][1]); if (k / 400 > (i - 1) / 14 && e < d) { d = e; m = k / 400; } } return i === REGATA.length - 1 ? 1 : m; });
  function passoRemo(dt) {
    const f = Math.min(1, Math.max(0, C.t) / T_REMO), q = rota.cv.getPointAt(f), t = rota.cv.getTangentAt(Math.min(0.999, f)), r = Math.atan2(t.x, t.z), x = L().X0 + q.x + Math.cos(r) * 3.4, z = L().Z0 + q.z - Math.sin(r) * 3.4, y = 0.05 + 0.04 * Math.sin(est.t * 2), n = L().gente.npcs.remo; C.r = (C.r ?? r) + Math.atan2(Math.sin(r - (C.r ?? r)), Math.cos(r - (C.r ?? r))) * Math.min(1, dt * 4);
    barco.position.set(x, y, z); barco.rotation.set(-0.03 * (f > 0 && f < 1 ? 1 + Math.sin(est.t * 5.2) : 0), C.r, 0.03 * Math.sin(est.t * 1.7)); n.remando = C.fase === 'corre' && f < 1 ? 1 : 0; L().gente.ar('remo', x - Math.sin(C.r) * 0.15, y + 0.12, z - Math.cos(C.r) * 0.15, C.r);
    if (n.remando && Math.random() < dt * 16) emitir({ x: x - Math.sin(C.r) * 1.9 + (Math.random() - 0.5), y: 0.08, z: z - Math.cos(C.r) * 1.9 + (Math.random() - 0.5), vy: 0.8, grav: 4, vida: 0.6, cores: [7, 12, 6], tam: 2 }); if (f >= 1 && !C.remoFoi && C.fase === 'corre') { C.remoFoi = true; som.apito(); avisar('O SEU REMO CHEGOU! CONTINUE!', 2); }
  }
  const poe = () => { const f = (k) => (C && REGATA[k] ? [REGATA[k][0], REGATA[k][1], rumoDe(k)] : null); portoes(f(C?.i ?? 99), f((C?.i ?? 98) + 1)); };
  X.correndo = () => !!C; X.preso = () => !!C && C.fase === 'conta'; X.estado = () => C; X.melhor = () => rec().melhores?.[0] ?? null;
  X.comecar = () => {
    if (C || est.trans) return; som.toque(); est.trans = { t: 0, dur: 1.6, x: K.meio()[0], y: K.meio()[1], meio: () => {
      if (!barco || barco.parent !== L().cena) { barco = new THREE.Mesh(bote(), L().mat); L().cena.add(barco); } barco.visible = true; est.falas.length = 0; const p = P({ x: REGATA[0][0], z: REGATA[0][1], y: 0 }), r = Math.atan2(REGATA[1][0] - REGATA[0][0], REGATA[1][1] - REGATA[0][1]); L().regia.por(p.x, p.z, r); K.colocar(p.x, L().regia.y + 0.03, p.z, r); L().regia.trava = true;
      C = { fase: 'conta', t: 0, c: 3.4, i: 1, n: 4, p: [] }; passoRemo(1); poe(); ax = p.x; az = p.z; est.cronos = { nome: 'REGATA', t: 0, metas: TEMPOS_REGATA, melhor: X.melhor(), fim: false }; } };
  };
  const largar = () => { C = null; est.cronos = null; L().regia.trava = false; portoes(null, null); if (barco) barco.visible = false; const n = L().gente.npcs.remo; n.remando = 0; L().gente.casa('remo'); };
  X.saiu = () => { if (C) largar(); }; X.desistir = () => { if (!C) return; largar(); som.toque(); avisar('A ÁGUA CONTINUA AQUI. QUANDO QUISER!', 2.4); };
  X.acoes = () => (C?.fase === 'corre' ? [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: X.desistir }] : []);
  X.alvo = () => { const q = REGATA[C.i]; return q ? { nome: q[2], ...P({ x: q[0], z: q[1], y: 0.2 }) } : null; };
  X.missao = () => (C.fase === 'conta' ? 'ATENÇÃO...' : C.fase === 'fim' ? `CHEGOU EM ${seg(C.t)} S` : L().regia.montada ? `BOIAS ${C.i - 1}/${REGATA.length - 1}: COAXE PARA O IMPULSO` : 'SUBA NA RÉGIA REAL');
  function chegou() {
    const r = rec(), t = +C.t.toFixed(1), antes = r.melhores?.[0] ?? null, m = TEMPOS_REGATA.filter(([q]) => t <= q).length, velha = r.medalha ?? 0, primeira = !r.vezes; C.fase = 'fim'; C.f = 0; est.cronos.fim = true; r.vezes = (r.vezes ?? 0) + 1; r.melhores = [...(r.melhores ?? []), t].sort((a, b) => a - b).slice(0, 3); r.medalha = Math.max(velha, m); est.cronos.melhor = r.melhores[0]; salvar(); som.presente(); som.apito(); vibrar([30, 40, 90]); estouro({ x: sapo.x, y: sapo.y + 1, z: sapo.z }, [10, 9, 14, 7, 12], 50, 3); avisar(m ? `MEDALHA DE ${TEMPOS_REGATA[3 - m][1]}: ${seg(t)} S` : `CHEGOU EM ${seg(t)} S`, 3.4);
    depois(1.6, () => falar([...(t < T_REMO ? REGATA_FALA.ganhou : REGATA_FALA.perdeu), ...(antes && t < antes ? REGATA_FALA.recorde : [])])); const moedas = (primeira ? 16 : 0) + Math.max(0, m - velha) * 8; if (moedas) depois(2, () => K.ganharMoedas(moedas));   // prêmios uma vez só: a primeira chegada e cada medalha nova
  }
  X.passo = (dt) => {
    if (!C) return; const r = L().regia; if (est.trans || est.titulo) { ax = r.x; az = r.z; return; } passoRemo(dt); poe();
    if (C.fase === 'conta') { C.c -= dt; const n = Math.ceil(C.c); if (n !== C.n && n > 0 && n < 4) { C.n = n; avisar(`${n}`, 0.95); som.notaPedra(523); vibrar(15); } if (C.c <= 0) { C.fase = 'corre'; C.t = 0; r.trava = false; avisar('VALENDO!', 1.2); som.apito(); vibrar([20, 20, 40]); } }
    else if (C.fase === 'corre') {
      C.t += dt; est.cronos.t = C.t; if (C.t > LIMITE) { largar(); falar(REGATA_FALA.sumiu); return; } const q = REGATA[C.i], x = L().X0 + q[0], z = L().Z0 + q[1], dx = r.x - ax, dz = r.z - az, l = dx * dx + dz * dz, f = l > 0 && l < 9 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)) : 1;
      if (r.montada && Math.hypot(ax + dx * f - x, az + dz * f - z) < RAIO) { const k = C.i++; C.p.push(C.t); if (C.i === REGATA.length) chegou(); else { som.pim?.(1, k); som.toque(); vibrar(15); const d = C.t - naBoia[k] * T_REMO; avisar(`${q[2]}: ${seg(Math.abs(d))} S ${d < 0 ? 'NA FRENTE' : 'ATRÁS'} DO REMO`, 1.8); estouro({ x, y: 2.4, z }, [10, 7, 12], 20, 2.4); } }
    } else { C.f += dt; if (C.f > 5 && livre()) largar(); }
    ax = r.x; az = r.z;
  };
  /** as linhas do placar, do mais rápido ao mais lento */
  X.placar = () => { const m = rec().melhores ?? []; return [...[['SEU REMO', T_REMO], ...m.map((t, i) => [i ? `REI CARTEIRO (${i + 1}ª MARCA)` : 'REI CARTEIRO', t])].sort((a, b) => a[1] - b[1]).map(([n, t], i) => `${i + 1}. ${n} - ${seg(t)} S`), `SUA MEDALHA: ${['NENHUMA AINDA', 'BRONZE', 'PRATA', 'OURO'][rec().medalha ?? 0]}`, `OURO ${TEMPOS_REGATA[0][0]} S - PRATA ${TEMPOS_REGATA[1][0]} S - BRONZE ${TEMPOS_REGATA[2][0]} S`]; };
  return X;
}
