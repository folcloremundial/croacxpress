// Língua-Gancho: as argolas vermelhas do Correio. A língua agarra a argola na mira, puxa o sapo e ele fica pendurado, balançando. Dali: LÍNGUA = próxima
// argola; PULO = salta para o outro lado (ou para onde o dedo aponta). Cada agarrada gasta fôlego, e ficar pendurado também. Durante a Corrida da Serra
// está desligada. As três da falésia são o atalho do Vale ao Campo Alto: ficam recolhidas até o sapo ter chegado lá em cima pelo caminho da história.
import { autorizarImpulso } from '../src/security/fisica.js';
import * as THREE from 'three';
import { alturaUV, SERRA } from './serra-forma.js';
import { peca, juntar, mat4 } from './geo.js';
import { R } from './material.js';

const G = 27, G2 = 27 * 1.35;   // a mesma gravidade do sapo.js (subindo e descendo)
export const ALCANCE = 8.6, CUSTO = 15, PENDURADO = 7, CORDA = 1.3;           // metros da língua; fôlego por agarrada; fôlego por segundo; da argola aos pés
/** as argolas: [u, v, altura], de onde sai a haste (pe: [u, v], poste no chão ou na água; rocha: [u, v], viga cravada na pedra), onde o salto pousa */
export const ARGOLAS = [
  { id: 'rio', p: [33.6, 88.2, 4.9], pe: [31.6, 91], pousos: [[29.2, 87.4], [39.6, 88]] },
  { id: 'lagoa1', p: [-82.4, 11, 16.1], pe: [-81.6, 13], pousos: [[-77.6, 11.6], [-86.4, 10.5, 'ilha']] },
  { id: 'lagoa2', p: [-91.6, 10.6, 16.1], pe: [-92, 12.8], pousos: [[-86.4, 10.5, 'ilha'], [-98, 10.4]] },
  { id: 'falesia1', p: [5.5, -4, 9.7], rocha: [5.5, -6.4], atalho: true, pousos: [] },
  { id: 'falesia2', p: [8.2, -5.8, 14.8], rocha: [8.4, -8.4], atalho: true, pousos: [] },
  { id: 'falesia3', p: [5.8, -5.9, 20.7], pe: [7.3, -8.5], atalho: true, pousos: [[5, -10.8]] },
];
const raio = Math.hypot, ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** lugar: em que mapa as argolas estão. Sem ele, a Serra. { lista, ox, oz (a origem das coordenadas da lista), Y (altura do terreno), REG (região da cor),
 *  solo(x, z, y): o que há embaixo do pendurado, bate(x, y, z): tem parede aqui? }. Num pouso, o terceiro número é a altura (sacada, laje); num poste também. */
export const NA_SERRA = { ox: SERRA.x, oz: SERRA.z, Y: alturaUV, REG: () => 4 };
export function criarGancho({ cena, mat, col, part, ilha, lugar = {} }) {
  const { lista = ARGOLAS, ox: SX, oz: SZ, Y, REG, solo = (x, z) => Y(x - SX, z - SZ), bate = () => false } = { ...NA_SERRA, ...lugar };
  const L = lista.map((a) => ({ ...a, x: SX + a.p[0], y: a.p[2], z: SZ + a.p[1], balanco: 0, vai: 0 })), eventos = [];
  let T = null, t = 0, mirada = null, abertas = false, pronto = false;

  // ── as hastes: madeira, com mão-francesa e um fio curto até a argola ──
  { const pecas = [], P = (g, m, c) => pecas.push(peca(g, m, c, c, REG));
    /** uma barra de a até b */
    const barra = (a, b, r, c, n = 6, oco = false) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), l = d.length(); P(new THREE.CylinderGeometry(r * 0.88, r, l, n, 1, oco), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c); };
    for (const a of L) {
      const cima = a.y + 0.62, [bu, bv] = a.pe ?? a.rocha, bx = SX + bu, bz = SZ + bv, dx = a.x - bx, dz = a.z - bz, l = raio(dx, dz), ux = dx / l, uz = dz / l, ponta = [a.x + ux * 0.35, cima, a.z + uz * 0.35];
      if (a.raiz) {   // raiz de mangue: sai da água torta, faz o arco e a argola pende da ponta; duas raízes finas escoram o pé
        const y = a.pe[2] ?? Y(bu, bv), k = [[0, y - 0.8], [-0.16, y + (cima - y) * 0.4], [0.02, y + (cima - y) * 0.78], [0.3, cima + 0.12], [0.68, cima + 0.2], [1, cima]].map(([f, h]) => [bx + (ponta[0] - bx) * f, h, bz + (ponta[2] - bz) * f]);
        for (let i = 0; i < 5; i++) { barra(k[i], k[i + 1], 0.27 - i * 0.035, i % 2 ? R.musgoPedra : R.tronco, 5, i < 4); if (i < 2) for (const f of [0.25, 0.75]) col.adicionar({ x: k[i][0] + (k[i + 1][0] - k[i][0]) * f, z: k[i][2] + (k[i + 1][2] - k[i][2]) * f, r: 0.26, base: k[i][1] + (k[i + 1][1] - k[i][1]) * (f - 0.27), topo: k[i][1] + (k[i + 1][1] - k[i][1]) * (f + 0.27), tipo: 'poste' }); }
        if (a.pe[2] === undefined) for (const s of [-1, 1]) { const px = bx - uz * s * 1.1 - ux * 0.5, pz = bz + ux * s * 1.1 - uz * 0.5; barra([px, Y(px - SX, pz - SZ) - 0.4, pz], k[1].map((v, i) => v * 0.7 + k[0][i] * 0.3), 0.13, R.tronco, 4, true); }
      } else if (a.pe) { const y = a.pe[2] ?? Y(bu, bv); barra([bx, y - 0.6, bz], [bx, cima + 0.35, bz], 0.17, R.tronco); barra([bx - ux * 0.3, cima, bz - uz * 0.3], ponta, 0.12, R.madeira); barra([bx, cima - 1.3, bz], [bx + ux * 1.25, cima - 0.06, bz + uz * 1.25], 0.08, R.madeira); P(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 6), mat4(bx, cima + 0.4, bz), R.telhado); col.adicionar({ x: bx, z: bz, r: 0.2, base: y - 0.6, topo: cima + 0.4, tipo: 'poste' }); }
      else { barra([bx, cima, bz], ponta, 0.15, R.madeira); barra([bx, cima - 1.5, bz], [bx + ux * (l - 0.5), cima - 0.08, bz + uz * (l - 0.5)], 0.09, R.tronco); }
      P(new THREE.CylinderGeometry(0.19, 0.19, 0.12, 6), mat4(a.x, cima, a.z, 0, 1, 1, 1, Math.PI / 2, 0), R.palhaPonta);
    }
    cena.add(new THREE.Mesh(juntar(pecas), mat)); }
  // ── as argolas: soltas, balançam; recolhidas, ficam cinzentas e encostadas na viga ──
  const gA = juntar([peca(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 5), mat4(0, -0.17, 0), R.palhaPonta, R.palhaPonta, REG), peca(new THREE.TorusGeometry(0.27, 0.08, 5, 9), mat4(0, -0.6, 0), R.telhado, R.telhado, REG), peca(new THREE.BoxGeometry(0.2, 0.15, 0.2), mat4(0, -0.34, 0), R.pinta, R.pinta, REG)]);
  const gF = juntar([peca(new THREE.TorusGeometry(0.27, 0.08, 5, 9), mat4(0, -0.24, 0, 0, 1, 1, 1, Math.PI / 2), R.rochedo, R.rochedo, REG), peca(new THREE.BoxGeometry(0.26, 0.24, 0.26), mat4(0, -0.2, 0), R.rochedoClaro, R.rochedoClaro, REG)]);
  for (const a of L) { a.m = new THREE.Mesh(gA, mat); a.m.position.set(a.x, a.y + 0.6, a.z); a.m.rotation.y = Math.atan2(a.x - SX - (a.pe ?? a.rocha)[0], a.z - SZ - (a.pe ?? a.rocha)[1]); cena.add(a.m); }

  const livre = (a) => !a.atalho || abertas;
  /** nenhuma rocha entre o sapo e a argola? */
  const limpo = (x, y, z, a) => { for (let i = 1; i < 12; i++) { const f = i / 12; if (Y(x + (a.x - x) * f - SX, z + (a.z - z) * f - SZ) > y + 0.5 + (a.y - y - 0.5) * f || bate(x + (a.x - x) * f, y + 0.5 + (a.y - y - 0.5) * f, z + (a.z - z) * f)) return false; } return true; };
  /** quanto tempo no ar com este impulso, para cair em `cai` metros (negativo = pousa mais alto) */
  const tempoNoAr = (vy, cai) => { const h = vy * vy / (2 * G) + cai; return h < 0 ? 0 : vy / G + Math.sqrt(2 * h / G2); };

  const X = {
    argolas: L, eventos, get ativo() { return !!T; }, get estado() { return T; }, get mirada() { return mirada; },
    /** onde a ponta da língua segura */
    ponta: () => ({ x: T.a.x + Math.sin(T.ry) * T.a.balanco * 0.5, y: T.a.y - 0.2, z: T.a.z + Math.cos(T.ry) * T.a.balanco * 0.5 }),
    /** a melhor argola daqui: à frente do sapo (ou do dedo, se pendurado) e ao alcance. fechada = procura as recolhidas, para o comentário */
    alvo(sapo, dedo = null, fechada = false) {
      let m = null, nota = 1e9; const pend = T?.fase === 'pende', r = pend && dedo?.f > 0.3 ? Math.atan2(dedo.x, dedo.z) : sapo.rumo, fx = Math.sin(r), fz = Math.cos(r);
      if (T && !pend) return null;
      for (const a of L) {
        if (a === T?.a || livre(a) === fechada) continue; const dx = a.x - sapo.x, dz = a.z - sapo.z, dy = a.y - sapo.y - 0.5, h = raio(dx, dz), d = raio(h, dy); if (d > ALCANCE || dy < (pend ? -2.4 : -0.3)) continue;
        const cos = h < 0.8 ? 1 : (dx * fx + dz * fz) / h; if (!pend && cos < 0.35 || pend && dedo?.f > 0.3 && cos < -0.3) continue; if (!limpo(sapo.x, sapo.y, sapo.z, a)) continue;
        const n = d * (2 - cos) - (pend ? dy * 1.5 : 0); if (n < nota) { nota = n; m = a; }
      }
      return m;
    },
    /** a língua sai para esta argola. false = sem fôlego */
    agarrar(sapo, a) {
      if (sapo.stamina < CUSTO) { sapo.eventos.push({ tipo: 'semFolego' }); return false; }
      const de = T ? T.de : [sapo.x, sapo.z]; if (T) T.a.vai = 1.5; sapo.stamina -= CUSTO; sapo.descanso = 0.6; Object.assign(sapo, { carga: null, grudado: null, guiado: null, puloPendente: null, miudo: null, sobre: null, nadando: false, rola: 0, coiote: 0, vx: 0, vz: 0 });
      const dx = a.x - sapo.x, dz = a.z - sapo.z, d = raio(dx, dz, a.y - sapo.y); T = { a, de, fase: 'lanca', t: 0, x0: sapo.x, y0: sapo.y, z0: sapo.z, x: sapo.x, z: sapo.z, dur: 0.2 + d * 0.045, ry: raio(dx, dz) > 0.3 ? Math.atan2(dx, dz) : sapo.rumo, w: 0, o: 0 };
      eventos.push({ tipo: 'lanca', a }); return true;
    },
    /** o botão de pulo, pendurado. Devolve true se o salto (ou a próxima argola) saiu */
    saltar(sapo, dedo) {
      if (T?.fase !== 'pende') return false; const f = dedo?.f > 0.3, lado = (u, v) => { const dx = SX + u - sapo.x, dz = SZ + v - sapo.z, l = raio(dx, dz) || 1; return (dx * dedo.x + dz * dedo.z) / l / dedo.f; };
      const P = T.a.pousos.filter((q) => q[2] !== 'ilha' || ilha()), longe = (q) => raio(SX + q[0] - T.de[0], SZ + q[1] - T.de[1]);
      const q = f ? P.filter((k) => lado(k[0], k[1]) > 0.2).sort((a, b) => lado(b[0], b[1]) - lado(a[0], a[1]))[0] : P.sort((a, b) => longe(b) - longe(a))[0];
      if (!q) { const a = X.alvo(sapo, dedo); if (a && (!f || lado(a.x - SX, a.z - SZ) > 0)) return X.agarrar(sapo, a); }
      if (q) { const x = SX + q[0], z = SZ + q[1], y = q[2] === 'ilha' ? ilha() : q[2] ?? Y(q[0], q[1]), d = raio(x - sapo.x, z - sapo.z), quer = Math.max(0.5, d / 6.1); let a = 4.5, b = 16; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (tempoNoAr(m, sapo.y - y) < quer) a = m; else b = m; }
        X.soltar(sapo); sapo.vy = sapo.vy0 = b; sapo.guiado = { x, z, emCima: true, argola: true, t: 0, T: tempoNoAr(b, sapo.y - y), rumo: Math.atan2(x - sapo.x, z - sapo.z) }; }
      else { const r = f ? Math.atan2(dedo.x, dedo.z) : T.ry + Math.PI; X.soltar(sapo); sapo.vy = sapo.vy0 = 6.5; sapo.vx = Math.sin(r) * 3.8; sapo.vz = Math.cos(r) * 3.8; sapo.rumoAlvo = r; }
      eventos.push({ tipo: 'salta' }); return true;
    },
    soltar(sapo) { if (!T) return; autorizarImpulso(); T.a.vai = 2.2; T = null; Object.assign(sapo, { estado: 'ar', t: 0.13, alto: true, yTopo: sapo.y, vy: 0, vy0: 5, vx: 0, vz: 0, descanso: 0.6, puloPendente: null }); },
    /** um passo no lugar da física normal. calmo = tem conversa na tela: o fôlego espera */
    guiar(dt, sapo, e, calmo = false) {
      if (raio(sapo.x - T.x, sapo.z - T.z) > 1.2) { T.a.vai = 1; T = null; return; }   // foi levado para outro lugar (menu, corrida, desmaio)
      T.t += dt; const a = T.a, py = a.y - CORDA; let x, y, z; sapo.descanso = 0.6;
      if (T.fase === 'lanca') { x = T.x0; y = T.y0; z = T.z0; sapo.rumo = sapo.rumoAlvo = sapo.rumo + ang(T.ry - sapo.rumo) * (1 - Math.exp(-dt * 26)); if (T.t >= 0.11) { T.fase = 'puxa'; T.t = 0; a.vai = -2.4; eventos.push({ tipo: 'agarrou', a }); } }
      else if (T.fase === 'puxa') {
        const f = Math.min(1, T.t / T.dur), k = f * f * (3 - 2 * f), kh = k * k * 0.35 + k * 0.65; x = T.x0 + (a.x - T.x0) * kh; z = T.z0 + (a.z - T.z0) * kh; y = T.y0 + (py - T.y0) * k; y = Math.max(y, Y(x - SX, z - SZ) + 0.02); sapo.vy = 7 * (1 - f);
        sapo.rumo = sapo.rumoAlvo = sapo.rumo + ang(T.ry - sapo.rumo) * (1 - Math.exp(-dt * 14)); if (f === 1) { T.fase = 'pende'; T.t = 0; T.w = Math.min(2.4, 0.5 + raio(a.x - T.x0, a.z - T.z0) * 0.3); eventos.push({ tipo: 'pendurou', a }); }
      } else {
        // pêndulo: o embalo da chegada e um empurrãozinho do dedo
        const emp = e.f > 0.1 ? e.x * Math.sin(T.ry) + e.z * Math.cos(T.ry) : 0; T.w += (-T.o * 15 - T.w * 1.5 + emp * 2.2 + 0.75 * Math.sin(T.t * 3.87)) * dt; T.o = Math.max(-0.5, Math.min(0.5, T.o + T.w * dt)); if (a.rocha && T.o > 0.3) { T.o = 0.3; T.w *= -0.3; }
        x = a.x + Math.sin(T.ry) * Math.sin(T.o) * CORDA; z = a.z + Math.cos(T.ry) * Math.sin(T.o) * CORDA; y = a.y - Math.cos(T.o) * CORDA; a.balanco = T.o * 0.5; a.vai = T.w * 0.5; sapo.vy = 0;
        if (!calmo) sapo.stamina = Math.max(0, sapo.stamina - dt * PENDURADO);
        if (sapo.stamina <= 0) { sapo.eventos.push({ tipo: 'semFolego' }); X.soltar(sapo); eventos.push({ tipo: 'caiu' }); return; }
      }
      T.x = x; T.z = z; sapo.alto = true; sapo.pendura = T.fase === 'pende' ? { o: T.o, w: T.w, k: 1 } : T.fase === 'puxa' ? { o: -0.35, w: 1.2, k: Math.min(1, T.t / T.dur * 1.4) } : null; sapo.posar(dt, x, y, z, 'ar', solo(x, z, y));
    },
    /** mirada = a argola que a língua pegaria agora (ela balança de leve, chamando); abre = as do atalho estão soltas? */
    passo(dt, sapo, qual, abre) {
      t += dt; if (abre !== abertas || !pronto) { if (pronto && abre) eventos.push({ tipo: 'abriram' }); abertas = abre; pronto = true; for (const a of L) { a.m.geometry = livre(a) ? gA : gF; if (a.atalho) a.vai = 3; } }
      if (qual && qual !== mirada) qual.vai += 1.6; mirada = qual;
      for (const a of L) { if (T?.fase !== 'pende' || T.a !== a) { a.vai += (-a.balanco * 30 - a.vai * 2.2) * dt; a.balanco = Math.max(-0.9, Math.min(0.9, a.balanco + a.vai * dt)); } a.m.rotation.x = -a.balanco * (livre(a) ? 1 : 0.15); const s = a === mirada ? 1.12 + 0.1 * Math.sin(t * 9) : 1; a.m.scale.setScalar(s); a.m.visible = raio(a.x - sapo.x, a.z - sapo.z) < (lugar.longe ?? 60); }
      if (mirada && Math.random() < dt * 5) { const g = Math.random() * 6.28; part.emitir({ x: mirada.x + Math.cos(g) * 0.4, y: mirada.y + Math.sin(g) * 0.4, z: mirada.z, vx: 0, vy: 0.3, vz: 0, grav: 0, vida: 0.5, cores: [10, 7], tam: 1 }); }
    },
    reiniciar() { T = mirada = null; pronto = false; eventos.length = 0; for (const a of L) a.balanco = a.vai = 0; },
  };
  return X;
}
