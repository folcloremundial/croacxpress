// O que se mexe na Mata do Bosque: os quatro moradores, as folhas da Lagoa, os sacos de cartas, os sinais das pedras da lua, a flor de lótus e o sino da Vila.
// Cada tipo de peça é um desenho só; o que está longe ou atrás da mata não é desenhado. A história está em cap2-mata.js.
import * as THREE from 'three';
import { R } from './material.js';
import { juntar, mat4, peca } from './geo.js';
import { criarVida } from './bichos.js';
import { geoSaco } from './saco.js';
import { luana, martim, mico, toupeira } from './mata-moradores.js';
import { AGUA } from './mata-lugares.js';

const sen = Math.sin, cosn = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v));

export function criarVivosDaMata({ cena, col, mata, mat, alt, BX, BZ }) {
  const L = mata.lugar, N = {}, U = { gente: N, quem: null }, d = new THREE.Object3D(), W = (u, v) => ({ x: BX + u, z: BZ + v });
  const P = (g, m, c) => peca(g, m, R[c], R[c], () => 4), C = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
  const varias = (geo, lugares) => { const m = new THREE.InstancedMesh(geo, mat, lugares.length), c = lugares.reduce((s, q) => [s[0] + q.x / lugares.length, s[1] + q.z / lugares.length], [0, 0]); m.frustumCulled = false; cena.add(m); return { m, c, raio: Math.max(...lugares.map((q) => Math.hypot(q.x - c[0], q.z - c[1]))) }; };
  const poe = (m, i, x, y, z, ry = 0, e = 1, rx = 0, rz = 0) => { d.position.set(x, y, z); d.rotation.set(rx, ry, rz, 'YXZ'); d.scale.setScalar(e); d.updateMatrix(); m.setMatrixAt(i, d.matrix); };

  // ── moradores: três níveis de detalhe cada um ──
  const casaDoMico = L.vila.mico, am = casaDoMico.an - 0.82, pm = mata.naCopa('e3', am, 2.5);
  const ONDE = {
    luana: { nome: 'LUANA', faz: luana, ...L.luana, H: 1.3, tam: 1.05, r: 0.34, topo: 1.5 },
    toupeira: { nome: 'MESTRE TOUPEIRA', faz: toupeira, ...L.toupeira, y: alt(L.toupeira.x, L.toupeira.z), H: 0.95, tam: 1.25, r: 0.48, topo: 1.15 },
    martim: { nome: 'SEU MARTIM', faz: martim, ...L.poleiro, rumo: Math.atan2(5, 3), H: 1.05, tam: 1.1, r: 0.3, topo: 1.1 },
    mico: { nome: 'SEU MICO', faz: mico, x: pm.x, y: pm.y, z: pm.z, rumo: Math.atan2(mata.G.e3.x - pm.x, mata.G.e3.z - pm.z), H: 1.1, tam: 1.12, r: 0.32, topo: 1.2 },
  };
  for (const id in ONDE) {
    const o = ONDE[id], g = new THREE.Group(), n = { id, ...o, g, nivel: -1, vida: criarVida(), t: Math.random() * 9, falando: false }; g.position.set(o.x, o.y, o.z); g.rotation.y = o.rumo; g.scale.setScalar(o.tam); g.visible = false; cena.add(g);
    n.niveis = [0, 1, 2].map((q) => { const c = o.faz(q); c.mesh.geometry.attributes.aRegiao.array.fill(4); c.mesh.visible = false; g.add(c.mesh); return c; });
    col.adicionar({ x: o.x, z: o.z, r: o.r, base: o.y - 0.4, topo: o.y + o.topo, tipo: 'gente' }); N[id] = n;
  }
  const JEITO = {   // (n, V, t, F) → pose. F = festa
    luana: (n, V, t, F) => ({ corpo: [0.02 * sen(t * 1.6), 0, 0, V.pulo, 1 + 0.012 * sen(t * 1.6)], cabeca: [V.pitch + V.aceno - (1 - V.conversa) * 0.12 * (0.5 + 0.5 * sen(t * 0.4)), V.yaw + V.cy * 0.5, V.cz], asaE: [-0.1 + 0.08 * sen(t * 1.1), 0, 0.05 + 0.1 * sen(t * 0.7) - F * 0.25 * sen(t * 9)], asaD: [-0.08 + 0.08 * sen(t * 1.1 + 1), 0, -0.05 - 0.1 * sen(t * 0.9) + F * 0.25 * sen(t * 9)], bracoE: [V.bE * 0.6 - F * 0.7, 0, 0], bracoD: [V.bD - F * 1.3, 0, 0] }),
    toupeira: (n, V, t, F) => ({ corpo: [0, 0, 0.025 * sen(t * 1.2), V.pulo, 1 + 0.014 * sen(t * 1.9)], cabeca: [V.pitch * 0.6 + V.aceno + 0.03 * sen(t * 7) * (sen(t * 0.6) > 0.4 ? 1 : 0), V.yaw * 0.7 + V.cy * 0.4, V.cz * 0.6], bracoE: [V.bE * 0.7 - F * 0.9, 0, 0], bracoD: [V.bD * 0.4 - F * 0.4 + 0.03 * sen(t * 1.2), 0, 0] }),
    martim: (n, V, t, F) => ({ corpo: [0.05 + 0.03 * sen(t * 1.1), 0, 0, V.pulo], cabeca: [V.pitch * 0.7 + V.aceno, V.yaw + V.cy * 0.6 + (1 - V.conversa) * 0.3 * lim(sen(t * 0.8) * 3, -1, 1) * 0.4, V.cz], asaE: [0, 0, -F * (0.7 + 0.5 * sen(t * 22)) - V.bE * 0.25], asaD: [0, 0, F * (0.7 + 0.5 * sen(t * 22)) + V.bD * 0.25], bracoE: [0.05 * sen(t * 0.9), 0, 0.03 * sen(t * 0.7)] }),
    mico: (n, V, t, F) => ({ corpo: [0.03 * sen(t * 2.1), 0, 0.03 * sen(t * 1.4), V.pulo, 1 + 0.015 * sen(t * 2.3)], cabeca: [V.pitch + V.aceno, V.yaw + V.cy * 0.6, V.cz + 0.04 * sen(t * 0.9)], asaE: [0.1 * sen(t * 1.3), 0.35 * sen(t * 0.9) + F * 0.4 * sen(t * 8), 0], bracoE: [V.bE - F * 1.6, 0, 0], bracoD: [V.bD * 1.1 - F * 2.3, 0, -F * 0.3] }),
  };

  // ── peças ──
  const FOLHA = juntar([P(new THREE.CircleGeometry(1, 13, 0.24, 5.8), mat4(0, 0, 0, 0, 1, 1, 1, -Math.PI / 2), 'capimMeio'), P(new THREE.TorusGeometry(0.985, 0.035, 3, 13, 5.8).rotateZ(0.24), mat4(0, 0.01, 0, 0, 1, 1, 1, -Math.PI / 2), 'lirio'), ...[0.7, 1.5, 2.3, 3.1, 3.9, 4.7, 5.5].map((a) => P(new THREE.BoxGeometry(0.86, 0.012, 0.03), mat4(cosn(a) * 0.47, 0.006, -sen(a) * 0.47, a), 'lirio')), P(new THREE.ConeGeometry(0.13, 0.2, 6), mat4(-0.5, 0.1, 0.32, 0, 1, 1, 1, Math.PI), 'petala'), P(new THREE.IcosahedronGeometry(0.07), mat4(-0.5, 0.18, 0.32), 'lanterna')]);
  const folhas = varias(FOLHA, mata.lirios);
  const c4 = mata.folgado('e4'), w4 = mata.folgado('w4'), IL = AGUA.ilha, a3 = W(IL.u + 1.5, IL.v + 1.5);
  U.sacos = [L.topoLua, L.mae, { ...a3, y: alt(a3.x, a3.z) }, mata.naCopa('e4', c4, 2.5), mata.naCopa('w4', w4, 2), L.pilha].map((q) => ({ x: q.x, y: q.y, z: q.z, tem: false }));
  const mSaco = varias(geoSaco('lanterna'), U.sacos);
  // o sinal aceso de cada pedra da lua: disco com meia-lua, na face virada para o meio
  const SINAL = juntar([P(C(0.27, 0.27, 0.05, 9), mat4(0, 0, 0, 0, 1, 1, 1, Math.PI / 2), 'brilho'), P(new THREE.TorusGeometry(0.15, 0.042, 4, 9, 4), mat4(0, 0, 0.035, 0, 1, 1, 1, 0, 1.2), 'lanterna')]), sinais = L.pedrasDaLua.map((q) => ({ ...q, x: q.x + sen(q.g) * 0.5, z: q.z + cosn(q.g) * 0.5, luz: 0 })), mSinal = varias(SINAL, sinais);
  const PETALA = juntar([P(new THREE.SphereGeometry(0.2, 6, 5), mat4(0, 0.24, 0.03, 0, 0.72, 1.35, 0.26, 0.14), 'petala'), P(new THREE.SphereGeometry(0.15, 5, 4), mat4(0, 0.2, 0.045, 0, 0.6, 1.2, 0.26, 0.14), 'flBranca')]), mPetala = varias(PETALA, Array.from({ length: 14 }, () => L.lotus)); U.lotus = { ...L.lotus, abre: 0, alvo: 0 };
  { const m = new THREE.Mesh(juntar([P(C(0.17, 0.2, 0.18, 8), mat4(L.lotus.x, L.lotus.y + 0.06, L.lotus.z), 'lirio'), P(new THREE.IcosahedronGeometry(0.1), mat4(L.lotus.x, L.lotus.y + 0.2, L.lotus.z), 'lanterna')]), mat); cena.add(m); U.lotus.m = m; }
  const mSino = new THREE.Mesh(juntar([P(C(0.05, 0.05, 0.16, 5), mat4(0, -0.06, 0), 'madeira'), P(C(0.14, 0.27, 0.36, 10), mat4(0, -0.32, 0), 'lanterna'), P(C(0.27, 0.36, 0.14, 10), mat4(0, -0.56, 0), 'bandeira'), P(new THREE.TorusGeometry(0.35, 0.035, 4, 12), mat4(0, -0.62, 0, 0, 1, 1, 1, Math.PI / 2), 'lanterna'), P(new THREE.IcosahedronGeometry(0.09), mat4(0, -0.66, 0), 'madeira'), P(C(0.014, 0.014, 0.5, 4), mat4(0, -0.92, 0), 'palha'), P(new THREE.IcosahedronGeometry(0.06), mat4(0, -1.18, 0), 'flVermelha')]), mat); mSino.position.set(L.sino.x, L.sino.y, L.sino.z); mSino.rotation.order = 'YXZ'; mSino.rotation.y = L.sino.g; cena.add(mSino); U.sino = { ...L.sino, bal: 0, t: 0 };
  { const q = W(-57, -35); U.dais = { ...q, y: alt(q.x, q.z) + 0.25, r: 3.9 }; } U.clube = L.clube; U.posto = L.posto; U.lugar = L;

  // ── o que se manda fazer ──
  U.pedras = -1; U.acenderPedras = () => { U.pedras = 0; }; U.abrirLotus = (ja) => { U.lotus.alvo = 1; if (ja) U.lotus.abre = 1; }; U.tocarSino = () => { U.sino.bal = 1; U.sino.t = 0; }; U.fixas = (sim) => { U.lua = sim; };
  /** como estava no jogo salvo */
  U.arrumar = (s) => { U.sacos.forEach((q, i) => { q.tem = s.sacos.includes(i); }); U.lua = s.segredos.includes('lua'); U.lotus.alvo = U.lotus.abre = s.segredos.includes('reflexo') ? 1 : 0; };
  const longe = (q, x, z, m) => Math.hypot(q.c[0] - x, q.c[1] - z) - q.raio > m;
  U.passo = (dt, t, sapo, part) => {
    const u = sapo.x - BX, v = sapo.z - BZ, fora = Math.hypot(u, v) > 24;
    for (const id in N) {
      const n = N[id], q = Math.hypot(n.x - sapo.x, n.z - sapo.z, (n.y - sapo.y) * 0.6); n.dist = q; n.g.visible = q < 46 && !mata.escondido(n.x - BX, n.z - BZ, 0.8); if (!n.g.visible) continue;
      const nv = q > (n.nivel === 2 ? 18 : 20) ? 2 : q > (n.nivel === 1 ? 9.5 : 11) ? 1 : 0; if (nv !== n.nivel) { n.nivel = nv; n.niveis.forEach((c, k) => { c.mesh.visible = k === nv; }); }
      n.t += dt; const V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + n.H * 0.8, z: n.z, sapo, falando: n.falando, alcance: 7 }), p = JEITO[id](n, V, n.t, V.feliz); p.pisca = V.pisca; p.boca = V.boca; p.olhar = [lim(V.yaw * 0.4, -0.34, 0.34), lim(V.pitch * 0.35, -0.2, 0.2)]; n.niveis[nv].posar(p);
    }
    if ((folhas.m.visible = u > 26 && v < 6)) { mata.lirios.forEach((f, i) => { f.peso = sapo.estado === 'chao' && Math.hypot(sapo.x - f.x, sapo.z - f.z) < f.r && Math.abs(sapo.y - f.y) < 0.3 ? 1 : 0; f.af = (f.af ?? 0) + (f.peso * 0.045 - (f.af ?? 0)) * (1 - Math.exp(-dt * 7)); poe(folhas.m, i, f.x, f.y - 0.02 - f.af + 0.012 * sen(t * 1.1 + i), f.z, f.gira, f.r, 0.012 * sen(t * 0.9 + i)); }); folhas.m.instanceMatrix.needsUpdate = true; }
    if ((mSaco.m.visible = fora)) { U.sacos.forEach((q, i) => poe(mSaco.m, i, q.x, q.y + 0.04 * sen(t * 2 + i), q.z, t * 0.5 + i, q.tem || Math.hypot(q.x - sapo.x, q.z - sapo.z) > 40 ? 0 : 1.15)); mSaco.m.instanceMatrix.needsUpdate = true; }
    if (U.pedras >= 0 && (U.pedras += dt) > 5) { U.pedras = -1; U.lua = true; }
    if ((mSinal.m.visible = (U.lua || U.pedras >= 0) && !longe(mSinal, sapo.x, sapo.z, 30))) { sinais.forEach((q, i) => { const a = U.pedras >= 0 ? (U.pedras > i * 0.32 ? 1 : 0) : 1; q.luz += (a - q.luz) * (1 - Math.exp(-dt * 9)); poe(mSinal.m, i, q.x, q.y, q.z, q.g, q.luz * (1 + 0.06 * sen(t * 2.2 + i * 0.8)), -0.05); }); mSinal.m.instanceMatrix.needsUpdate = true; }
    { const l = U.lotus, dl = Math.hypot(l.x - sapo.x, l.z - sapo.z); l.abre += (l.alvo - l.abre) * (1 - Math.exp(-dt * 1.6)); if ((mPetala.m.visible = l.m.visible = dl < 40 && !mata.escondido(l.x - BX, l.z - BZ, 0.8))) { for (let k = 0; k < 14; k++) { const dentro = k > 7, a = dentro ? (k - 8) * 1.047 + 0.4 : k * 0.785, ab = l.abre * (dentro ? 0.62 : 1.12) + 0.03 * sen(t * 1.3 + k); poe(mPetala.m, k, l.x + sen(a) * (dentro ? 0.09 : 0.15), l.y + 0.08, l.z + cosn(a) * (dentro ? 0.09 : 0.15), a, dentro ? 0.95 : 1.12, ab - 0.12); } mPetala.m.instanceMatrix.needsUpdate = true; } }
    { const s = U.sino; s.t += dt; s.bal *= Math.exp(-dt * 0.55); mSino.visible = Math.hypot(s.x - sapo.x, s.z - sapo.z) < 48 && !mata.escondido(s.x - BX, s.z - BZ, 0.8); mSino.rotation.x = s.bal * 0.7 * sen(s.t * 5.2) + 0.02 * sen(t * 0.9); }
    // ar vivo: vaga-lumes soltos nas clareiras e as faíscas da fogueira da Vila
    if (part && fora) { if (Math.random() < dt * 5) { const a = Math.random() * 6.283, r = 3 + Math.random() * 12, x = sapo.x + cosn(a) * r, z = sapo.z + sen(a) * r; part.emitir({ x, y: alt(x, z) + 0.5 + Math.random() * 3, z, vx: (Math.random() - 0.5) * 0.5, vy: 0.15, vz: (Math.random() - 0.5) * 0.5, vida: 2.4, cores: [10, 9, 10, 1], tam: 1 }); }
      const f = L.fogueira; if (Math.hypot(f.x - sapo.x, f.z - sapo.z) < 26 && Math.random() < dt * 9) { const a = Math.random() * 6.283; part.emitir({ x: f.x + cosn(a) * 0.35, y: f.y + 0.6, z: f.z + sen(a) * 0.35, vx: cosn(a + 1.6) * 0.35, vy: 0.7 + Math.random() * 0.6, vz: sen(a + 1.6) * 0.35, vida: 1.6, cores: [10, 10, 9, 8], tam: 1 }); } }
  };
  return U;
}
