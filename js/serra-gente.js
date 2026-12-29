// A vida dos moradores da Serra: onde cada um fica, o jeito único de cada um se mexer e a troca de nível de detalhe (perto, meio, longe).
// Os corpos estão em serra-moradores.js; as falas em cap4-falas.js e a missão em cap4.js.
import * as THREE from 'three';
import { carregarSerra, alva, lala, zum, encomenda, nina, pedestal, bento, poleiro, eco } from './serra-moradores.js';
import { criarVida } from './bichos.js';

const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TETO = 9.5, POLEIRO = 7.35;
// tam: aumento do corpo inteiro. u, v, rumo, altura da cabeça, raio e altura do corpo que não se atravessa, altura do chão (se não for o terreno), objeto que acompanha
const ONDE = {
  alva: { u: 42.2, v: 17.4, rumo: -1.75, H: 1.75, r: 0.34, topo: 1.5, faz: alva },
  lala: { u: 75.2, v: 7.3, rumo: -1.4, H: 0.95, r: 0.36, topo: 1, faz: lala },
  zum: { u: 29.6, v: -15.6, rumo: 0.55, H: 1.15, r: 0.48, topo: 1.25, tam: 1.18, faz: zum, junto: [encomenda, 0] },
  nina: { u: 68.3, v: -38.2, rumo: 0.35, H: 0.4, r: 0.44, topo: 0.72, sobe: 0.34, faz: nina, junto: [pedestal, -0.34] },
  bento: { u: 30.7, v: -25.2, rumo: 0.2, H: -1.1, r: 0.3, topo: 0, base: -1.52, y: POLEIRO, tam: 1.25, faz: bento, junto: [(q) => poleiro(q, (TETO - POLEIRO) / 1.25 - 0.06), 0], cai: true },
  eco: { u: 18.4, v: -125.2, rumo: 0.5, H: 0.5, r: 0.75, topo: 1, tam: 1.25, faz: eco, modos: 3 },
};
/** onde e jeitos: o Ninho (ninho-gente.js) monta os moradores dele com a mesma máquina. jeitos(relógio, os daqui) → os que faltam */
export async function criarGenteSerra({ cena, col, alt, SX, SZ, emitir, pausa = async () => {}, onde = ONDE, jeitos, esconde }) {
  await carregarSerra(); const N = {}, lista = []; let t = 0;
  for (const id in onde) {
    const o = onde[id], x = SX + o.u, z = SZ + o.v, y = (o.y ?? alt(x, z)) + (o.sobe ?? 0), g = new THREE.Group(), n = { id, ...o, x, y, z, g, nivel: -1, modo: 0, niveis: [], vida: criarVida(), olhar: [0, 0], mira: 0, vago: [0, 0] }; g.position.set(x, y, z); g.rotation.y = o.rumo; g.scale.setScalar(o.tam ?? 1); cena.add(g);
    for (let q = 0; q < 3; q++) for (let m = 0; m < (o.modos ?? 1); m++) { const c = o.modos ? o.faz(q, m) : o.faz(q); c.mesh.geometry.attributes.aRegiao.array.fill(4); c.mesh.visible = false; if (o.cai) c.mesh.rotation.z = Math.PI; g.add(c.mesh); (n.niveis[q] ??= [])[m] = c; await pausa(); }
    if (o.junto) { const c = o.junto[0](1); c.mesh.geometry.attributes.aRegiao.array.fill(4); c.posar({}); c.mesh.position.y = o.junto[1]; g.add(c.mesh); }
    col.adicionar({ x, z, r: o.r, base: y + (o.base ?? -0.4 - (o.sobe ?? 0)), topo: y + o.topo - (o.sobe ?? 0), tipo: 'gente' }); n.solido = col.todos.at(-1); n.lar = { x, y, z, rumo: o.rumo, solido: n.solido }; n.lugares = new Map(); N[id] = n; lista.push(n);
  }
  const rapido = (s) => Math.hypot(s.vx ?? 0, s.vz ?? 0);
  // ── o jeito de cada um ── (n, V = vida comum, dt, sapo, d = distância) → pose
  const JEITO = {
    alva(n, V, dt, sapo, d) {   // um pé só, sem pressa: o de folga balança a pantufa, e de tempos em tempos ela suspira
      const f = t % 13, susp = suave(9, 10, f) * (1 - suave(11, 12.4, f)), ondas = sen(t * 0.55);
      return { corpo: [V.px * 0.3 - 0.02 * susp, 0, 0.012 * ondas, 0, 1 + 0.012 * sen(t * 1.1) + 0.02 * susp], cabeca: [lim(V.pitch * 0.5 + V.aceno * 0.6 - 0.1 * susp, -0.25, 0.3), V.yaw * 0.7 + V.cy * 0.4, V.cz * 0.5 + 0.03 * ondas], bracoE: [0.1 * sen(t * 0.9) + 0.16 * sen(t * 5) * suave(4, 5, f) * (1 - suave(6, 7, f)), 0, 0], asaE: [0, 0, -0.05 * susp - 0.25 * V.feliz], asaD: [0, 0, 0.05 * susp + 0.25 * V.feliz], pisca: Math.max(V.pisca, susp * 0.6), boca: V.boca * 0.35 };
    },
    lala(n, V, dt, sapo, d) {   // agita a bandeira; com o carteiro por perto, não para quieta
      const p = suave(8, 4, d), b = 3 + 4 * p; n.b = (n.b ?? 0) + dt * b; const s = sen(n.b), pulo = Math.abs(sen(t * 5.2)) * 0.05 * p;
      return { corpo: [V.px, 0.04 * sen(t * 1.3), V.pz + 0.04 * sen(t * 2.6) * p, pulo + V.pulo, 1 + V.py - 0.03 * p * (1 - Math.abs(sen(t * 5.2))) + 0.012 * sen(t * 2)], cabeca: [V.pitch * 0.6 + V.aceno, V.yaw * 0.7 + V.cy * 0.5, V.cz + 0.05 * sen(t * 2.6 + 0.6) * p], bracoD: [0.05 * s, 0, 0.12 * s * (0.4 + 0.6 * p) - 0.05], bracoE: [V.bE * 0.3, 0, 0.04 * sen(t * 1.7)], asaE: [0.03 * Math.max(0, sen(t * 2.2)), 0.22 * sen(t * 2.2), 0], pisca: V.pisca, boca: Math.max(V.boca, 0.35 * p * suave(0.7, 1, s)) };
    },
    zum(n, V, dt, sapo, d) {   // não sabe ficar parado: sacode as asas, bate o pé e o lenço voa mesmo sem vento
      const c = t % 5.5, sac = suave(3.6, 3.8, c) * (1 - suave(4.5, 4.8, c)), a = sac * (0.5 + 0.35 * sen(t * 34)), olha = suave(0.6, 0.9, c) * (1 - suave(1.8, 2.1, c));
      return { corpo: [V.px - 0.05 * sac, 0, V.pz, 0.015 * Math.max(0, sen(t * 9)) * (1 - sac) + V.pulo, 1 + V.py + 0.03 * sac + 0.01 * sen(t * 3)], cabeca: [V.pitch * 0.6 + V.aceno - 0.08 * sac, V.yaw * 0.8 + V.cy + olha * 0.35 * sen(t * 0.7 + 1), V.cz], asaE: [0, -a * 0.35, -a * 0.55 - 0.02 * sen(t * 3)], asaD: [0, a * 0.35, a * 0.55 + 0.02 * sen(t * 3)], bracoE: [0.1 * sen(t * 7), 0.22 * sen(t * 5.3), 0.16 * sen(t * 6.1 + 1)], pisca: V.pisca, boca: V.boca * 0.6 };
    },
    nina(n, V, dt, sapo, d) {   // o coração conta tudo: dispara com gente perto, e a folha tenta tapar
      const susto = lim(suave(7, 2.2, d) + (d < 6 ? rapido(sapo) * 0.12 : 0), 0, 1); n.medo = (n.medo ?? 0) + (susto - (n.medo ?? 0)) * (1 - Math.exp(-dt * 3)); const m = n.medo; n.bat = ((n.bat ?? 0) + dt * (1.1 + 2.6 * m)) % 1; const b = Math.max(Math.exp(-((n.bat - 0.12) ** 2) * 160), 0.7 * Math.exp(-((n.bat - 0.36) ** 2) * 160));
      return { corpo: [V.px * 0.5, 0.008 * sen(t * 38) * m, V.pz * 0.5, 0, 1 - 0.05 * m + 0.015 * sen(t * 2.4)], cabeca: [V.pitch * 0.5, V.yaw * 0.6 * (1 - 0.5 * m) - 0.12 * m, V.cz], asaE: [0, 0, 0, 1 + b * (0.16 + 0.2 * m)], asaD: [0, 0, -0.18 * m, 1, 0.055 * m, 0.02 * m + 0.004 * sen(t * 30) * m, 0.012 * m], pisca: V.pisca, boca: V.boca * 0.5, papo: 0.12 * sen(t * 2.4) };
    },
    bento(n, V, dt, sapo, d) {   // de ponta-cabeça: balança de leve, lê a carta, e mexe as orelhas não, só o casaco
      const l = 1 - V.conversa, le = 0.12 * l * suave(-0.2, 0.5, sen(t * 0.4)) * suave(3, 6, d); n.niveis[n.nivel][0].mesh.rotation.set(0.03 * sen(t * 1.15), 0, Math.PI + 0.055 * sen(t * 0.9));
      return { corpo: [0, 0, 0, 0, 1 + 0.012 * sen(t * 1.4)], cabeca: [-V.pitch * 0.4 + V.aceno * 0.5 + le, -V.yaw * 0.7 + le * 0.5 * sen(t * 1.6), V.cz], bracoE: [0.03 * sen(t * 1.4) - 0.1 * le, 0, 0.03 * sen(t * 0.9 + 1)], asaE: [0, -0.1 * V.feliz - 0.025 * sen(t * 1.4), 0], asaD: [0, 0.1 * V.feliz + 0.025 * sen(t * 1.4), 0], pisca: Math.max(V.pisca, 0.12), boca: V.boca, vira: -1 };
    },
    eco(n, V, dt, sapo, d) {   // calado de longe; com o carteiro por perto, espia de um cristal só; se ele coaxa, responde com a cara toda
      n.fala = Math.max(G.quem === 'eco' ? 0.5 : 0, (n.fala ?? 0) - dt); n.modo = n.fala > 0 ? 1 : d < 8 && rapido(sapo) < 4.5 ? 2 : 0; const f = n.fala > 0 ? sen(Math.PI * lim(n.fala / 2.6, 0, 1)) : 0, k = (t * 1.6) % 1;
      return { corpo: [0, 0, 0, 0, 1], cabeca: n.modo === 2 ? [0, 0, 0, 1, 0.012 * sen(t * 1.2), 0.02 * sen(t * 0.8), 0] : [0, 0, 0, 1, 0, 0.012 * sen(t * 6), 0], boca: 0.3 + 0.7 * Math.abs(sen(t * 8)) * f, bracoE: [0, 0, 0, 0.86 + 0.2 * k], bracoD: [0, 0, 0, 0.9 + 0.18 * ((k + 0.5) % 1)] };
    },
  };
  if (jeitos) Object.assign(JEITO, jeitos(() => t, { ...JEITO }));
  const mudo = (s, on) => { if (!s) return; s.base0 ??= s.base; s.topo0 ??= s.topo; s.base = on ? s.base0 : -50; s.topo = on ? s.topo0 : -50; };
  const mover = (n, x, y, z, rumo) => { n.x = x; n.y = y; n.z = z; n.rumo = rumo; n.g.position.set(x, y, z); n.g.rotation.y = rumo; n.parado = false; };
  const G = {
    npcs: N, lista, quem: null,   // quem: id de quem está falando agora (mexe a boca)
    /** muda alguém de lugar, com corpo e tudo; casa() devolve ao lugar de sempre; ar() leva no voo, sem corpo que barre */
    por(id, u, v, { y = alt(SX + u, SZ + v), rumo = N[id].rumo } = {}) { const n = N[id], k = u + ',' + v; mudo(n.solido, false); mover(n, SX + u, y, SZ + v, rumo); if (!n.lugares.has(k)) n.lugares.set(k, col.adicionar({ x: n.x, z: n.z, r: n.r, base: y - 0.4, topo: y + n.topo, tipo: 'gente' })); n.solido = n.lugares.get(k); mudo(n.solido, true); },
    casa(id) { const n = N[id], l = n.lar; mudo(n.solido, false); mover(n, l.x, l.y, l.z, l.rumo); n.solido = l.solido; mudo(n.solido, true); },
    ar(id, x, y, z, rumo) { mudo(N[id].solido, false); mover(N[id], x, y, z, rumo); }, triangulos: () => lista.reduce((s, n) => s + (n.g.visible ? n.niveis[n.nivel][n.modo % n.niveis[0].length].mesh.geometry.attributes.position.count / 3 : 0), 0),
    /** o carteiro coaxou: perto do Eco, ele responde (e só então fica com vergonha) */
    ouviu(sapo) { const n = N.eco; if (Math.hypot(n.x - sapo.x, n.z - sapo.z) > 15 || n.fala > 0.6) return false; n.fala = 2.6; for (let k = 0; k < 16; k++) { const a = Math.random() * 6.28; emitir?.({ x: n.x, y: n.y + 0.7, z: n.z, vx: sen(a) * 2, vy: 0.8 + Math.random() * 1.6, vz: Math.cos(a) * 2, grav: 2.4, vida: 0.8, cores: [7, 12, 6], tam: 2 }); } return true; },
    passo(dt, sapo) {
      t += dt;
      for (const n of lista) {
        const d = Math.hypot(n.x - sapo.x, n.z - sapo.z, (n.y - sapo.y) * 0.6); n.dist = d; const vê = d < (esconde ? 26 : 92) && !(d > 12 && esconde?.(n.x, n.z, n.r + 0.6, sapo));   // a neblina do Pântano já cobre: não precisa desenhar
        n.g.visible = vê; if (!vê && n.nivel >= 0) continue;
        const nv = d > (n.nivel === 2 ? 19 : 21) - (esconde ? 4 : 0) ? 2 : d > (n.nivel ? 10 : 11.5) - (esconde ? 1.5 : 0) ? 1 : 0; n.nivel = nv; if (d > 45 && n.parado) { mostra(n); continue; } n.parado = d > 45;
        const V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + n.H, z: n.z, sapo, falando: G.quem === n.id, alcance: 7 }), p = JEITO[n.id](n, V, dt, sapo, d);
        n.mira -= dt; if (n.mira <= 0) { n.mira = 0.7 + Math.random() * 2.2; n.vago = d < 7 ? [0, 0] : [(Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.2]; } const k = 1 - Math.exp(-dt * 22), s = p.vira ?? 1; n.olhar[0] += (s * lim(V.yaw * 0.4 + n.vago[0], -0.34, 0.34) - n.olhar[0]) * k; n.olhar[1] += (s * lim(V.pitch * 0.35 + n.vago[1], -0.2, 0.2) - n.olhar[1]) * k; p.olhar = n.olhar;
        mostra(n).posar(p);
      }
    },
    reiniciar() { G.quem = null; for (const n of lista) { n.fala = n.medo = 0; if (n.lugares.size) G.casa(n.id); } },
  };
  const mostra = (n) => { const m = n.modo % n.niveis[0].length; let a; n.niveis.forEach((L, q) => L.forEach((c, i) => { const on = q === n.nivel && i === m; c.mesh.visible = on; if (on) a = c; })); return a; };
  return G;
}
