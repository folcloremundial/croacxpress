// Quem mora e quem visita o Lago Real: o Vovô Vagar (sempre) e, na coroação, os vizinhos de todos os mapas. A máquina do Guardião é a de serra-gente.js; a plateia é leve:
// um corpo por morador, no nível do meio de perto e no simples de longe, cada um no seu ritmo de festa.
import { criarGenteSerra } from './serra-gente.js';
import * as THREE from 'three';
import { criarVida, juntarBichos } from './bichos.js';
import { vagar } from './lago-moradores.js';
import { versaoLonge } from './geo.js';
import { dalia, dingo, JEITOS, prata, remo } from './lago-vizinhos.js';
import { CASA_DE, GUARDIAO, TORRE } from './lago-mapa.js';

const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ONDE = { vagar: { u: GUARDIAO.x, v: GUARDIAO.z, y: GUARDIAO.y, rumo: GUARDIAO.rumo, H: 2.15, r: 1.15, topo: 1.9, tam: 1.25, faz: vagar } };
{ const mora = (id, H, r, topo, tam, faz) => { const [u, v, y, rumo] = CASA_DE[id]; ONDE[id] = { u, v, y, rumo, H, r, topo, tam, faz }; }; mora('dalia', 1.1, 0.46, 1.45, 1.05, dalia); mora('remo', 1.45, 0.5, 1.75, 1.05, remo); mora('dingo', 1.0, 0.62, 1.2, 1.2, dingo); mora('prata', 1.2, 0.46, 1.45, 1.1, prata); }
/** onde cada convidado fica: ângulo e distância do centro da Torre; altura e tamanho. Duas rodas abertas para o tapete ficar livre */
const PLATEIA = [['chefe', 0.62, 6.6, 1], ['cegonha', -0.62, 6.6, 1.05], ['tonico', 0.98, 6.9, 1], ['nena', 1.3, 6.4, 1], ['zuzu', 1.62, 6.9, 1], ['otto', 1.92, 6.2, 1], ['pipoca', 0.92, 5.0, 1], ['nina', 1.32, 4.7, 1.1], ['lara', -0.98, 6.9, 1], ['sapao', -1.75, 6.3, 1], ['alva', -2.1, 6.4, 1], ['lala', -0.95, 4.9, 1], ['zum', 1.72, 5.0, 1.1], ['urbano', 2.2, 6.7, 1], ['teca', -0.62, 5.0, 1.5], ['ventinho', 0.6, 4.7, 1.1],
  // os primeiros moradores que o sapo conheceu, no Vale, no Bosque e no Coral do Pântano: a roda de fora
  ['tartaruga', -0.36, 6.6, 1], ['tatu', 0.36, 6.6, 1], ['coruja', 0.78, 8.1, 1.05], ['luminho', -1.3, 5.2, 1.3], ['mariposa', -0.84, 8.1, 1.15], ['maestro', 1.33, 8.1, 1], ['cururu', 1.75, 8.1, 1], ['rita', -1.4, 7.4, 1]];
const SO_UM = ['chefe', 'luminho', 'mariposa', 'maestro', 'cururu', 'rita'];   // estes têm um corpo só, já leve
const CORAL = ['maestro', 'cururu', 'rita'];   // os sapos do Coral têm 6 mil triângulos cada: na festa vão nas versões enxutas
export const CONVIDADOS = PLATEIA.map((q) => q[0]);

export async function criarGenteLago(K) {
  const G = await criarGenteSerra({ ...K, onde: ONDE, alt: () => 0, jeitos: (rel) => ({ ...JEITOS(rel),
    vagar(n, V, dt, sapo, d) {   // tudo devagar: ergue a cabeça para ver quem chegou, respira fundo e o lampião balança depois
      const t = rel(), v = suave(13, 6, d), c = t % 12, boceja = suave(7, 8.2, c) * (1 - suave(9, 10.4, c)) * (1 - V.conversa), rei = n.reverencia ?? 0;
      return { corpo: [0.1 * rei, 0, 0.006 * sen(t * 0.5), 0, 1 + 0.012 * sen(t * 0.9)], cabeca: [0.22 - 0.24 * v - 0.12 * boceja + V.pitch * 0.35 + V.aceno * 0.5 + 0.62 * rei, V.yaw * 0.55 + V.cy * 0.3 + 0.06 * sen(t * 0.35), V.cz * 0.5 + 0.02 * sen(t * 0.6)], bracoD: [0.02 * sen(t * 0.8), 0, 0.02 * sen(t * 0.7 + 1)], asaE: [0.05 * sen(t * 1.3), 0, 0.06 * sen(t * 1.1) + 0.15 * V.feliz], pisca: Math.max(V.pisca, 0.5 * boceja, 0.8 * rei), boca: Math.max(V.boca * 0.45, 0.5 * boceja) };
    },
  }) });
  const { cena, SX, SZ, emitir } = K, F = [], GR = []; let t = 0, on = false, monta = null, alegria = 0;
  /** traz os vizinhos de todos os mapas. Só acontece na coroação e depois dela */
  G.convidar = () => (monta ??= (async () => {
    const [a, b, c, d, v, p] = await Promise.all([import('./vizinhos-novos.js'), import('./serra-moradores.js'), import('./ninho-moradores.js'), import('./bichos.js'), import('./vale-moradores.js'), import('./pantano-moradores.js')]); await Promise.all([b.carregarSerra(), p.carregarBases()]); const REG = () => 4, faz = { ...a, ...b, ...c, tatu: v.tatu, tartaruga: v.tartaruga, coruja: v.coruja, luminho: () => d.luminho(REG), mariposa: () => d.mariposa(REG), maestro: p.maestro, cururu: p.cururu, rita: p.rita, chefe: d.chefe, cegonha: (q) => c.cegonha(q, 1) };
    PLATEIA.forEach(([id, ang, dist, tam], i) => { const x = SX + TORRE.x + sen(ang) * dist, z = SZ + TORRE.z + Math.cos(ang) * dist, n = { id, x, y: TORRE.y, z, i, rumo: Math.atan2(SX + TORRE.x - x, SZ + TORRE.z + (Math.abs(ang) < 1.2 ? 2.4 : 0) - z), H: 1.2, vida: criarVida(), c: SO_UM.includes(id) ? [faz[id]()] : [faz[id](1), faz[id](2)] };
      for (const q of n.c) { q.mesh.geometry.attributes.aRegiao.array.fill(4); q.mesh.position.set(x, n.y, z); q.mesh.rotation.y = n.rumo; q.mesh.scale.setScalar(tam); q.mesh.updateMatrix(); }
      const g = n.c[0].mesh.geometry; n.geos = CORAL.includes(id) ? [versaoLonge(g, 0.045), versaoLonge(g, 0.1)] : [g, n.c[1]?.mesh.geometry ?? versaoLonge(g, 0.07)]; n.solido = K.col.adicionar({ x, z, r: 0.4, base: -60, topo: -59, tipo: 'gente' }); F.push(n); });
    // vizinhos de roda viajam de quatro em quatro no mesmo desenho: 24 convidados custam 6
    const roda = [...F].sort((q, w) => PLATEIA[q.i][1] - PLATEIA[w.i][1]); while (roda.length) { const l = roda.splice(0, 4), g = { l, nivel: 0, m: [0, 1].map((k) => juntarBichos(l.map((n) => { const c = n.c[k] ?? n.c[0]; return { c, g: n.geos[k], m: c.mesh.matrix }; }))) }; for (const q of g.m) { q.mesh.visible = false; q.mesh.name = 'plateia'; cena.add(q.mesh); } GR.push(g); }
  })());
  G.plateia = F; G.festa = (v) => { on = v; for (const n of F) { n.solido.base = v ? n.y - 0.3 : -60; n.solido.topo = v ? n.y + 1.1 : -59; } }; G.alegrar = (s) => { alegria = Math.max(alegria, s); }; G.emFesta = () => on;
  const antes = G.passo; G.passo = (dt, sapo) => {
    antes(dt, sapo); t += dt; alegria = Math.max(0, alegria - dt); const k = suave(0, 0.6, alegria);
    for (const g of GR) { g.nivel = Math.min(...g.l.map((n) => Math.hypot(n.x - sapo.x, n.z - sapo.z))) > 4 ? 1 : 0; g.m.forEach((q, i) => { q.mesh.visible = on && i === g.nivel; }); for (const n of g.l) n.nivel = g.nivel; }
    if (on) for (const n of F) { const q = Math.min(n.c.length - 1, n.nivel);
      const V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + n.H, z: n.z, sapo, falando: false, alcance: 9 }), f = n.i * 1.7, r = 4.6 + (n.i % 3) * 0.7, p = Math.abs(sen(t * r + f)), voa = n.id === 'teca' ? 0.25 : 0;
      n.c[q].posar({ corpo: [V.px, 0, V.pz + 0.05 * sen(t * r * 0.5 + f) * (0.4 + k), voa + (0.05 + 0.2 * k) * p * (n.id === 'alva' || n.id === 'cegonha' ? 0.3 : 1), 1 + 0.015 * sen(t * 2 + f) - 0.05 * k * (1 - p)], cabeca: [V.pitch * 0.5, V.yaw * 0.6, 0.06 * sen(t * r * 0.5 + f)], bracoE: n.id === 'zuzu' ? [0, 0, 0] : [0, 0, -0.25 * k * p], bracoD: [0, 0, 0.25 * k * p], asaE: n.id === 'ventinho' ? [0, t * 3, 0] : n.id === 'teca' ? [0.25, 0, -0.7 * sen(t * 47)] : n.id === 'nina' ? [0, 0, 0, 1 + 0.12 * p] : [0, 0, -0.2 * k * p], asaD: n.id === 'ventinho' ? [0, -t * 4, 0] : n.id === 'teca' ? [0.25, 0, 0.7 * sen(t * 47)] : [0, 0, 0.2 * k * p], pisca: V.pisca, boca: 0.5 * k * p, olhar: [0, 0] });
      if (k > 0.5 && Math.random() < dt * 0.5) emitir({ x: n.x, y: n.y + 1.5, z: n.z, vx: (Math.random() - 0.5), vy: 1.6, vz: (Math.random() - 0.5), grav: 1.5, vida: 1.1, cores: [8, 14, 10], tam: 3 }); }
    if (on) for (const g of GR) g.l.forEach((_, i) => g.m[g.nivel].levar(i));
  };
  return G;
}
