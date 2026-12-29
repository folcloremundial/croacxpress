// A vida dos moradores do Ninho das Nuvens: o lugar e o jeito de cada um. A máquina (níveis de detalhe, olhar, piscar, boca) é a de serra-gente.js.
import { criarGenteSerra } from './serra-gente.js';
import { encomenda, zum } from './serra-moradores.js';
import { cegonha, urbano, teca, ventinho } from './ninho-moradores.js';
import { LUGAR } from './ninho-mapa.js';

const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const L = (id, o) => ({ u: LUGAR[id].x, v: LUGAR[id].z, y: LUGAR[id].y, rumo: LUGAR[id].rumo, ...o });
const ONDE = {
  cegonha: L('cegonha', { H: 1.95, r: 0.42, topo: 1.7, tam: 1.08, faz: (q, m) => cegonha(q, m), modos: 2 }),   // modo 1: de óculos
  urbano: L('urbano', { H: 1.4, r: 0.45, topo: 1.4, tam: 1.05, faz: urbano }),
  teca: L('teca', { H: 1.3, r: 0.3, topo: 1.2, base: -0.2, tam: 1.75, faz: teca }),
  ventinho: L('ventinho', { H: 1.35, r: 0.55, topo: 1.2, tam: 1.25, faz: ventinho }),
  zum: L('zum', { H: 1.15, r: 0.48, topo: 1.25, tam: 1.18, faz: (q, m) => zum(q, m === 1), modos: 2, junto: [encomenda, 0] }),   // modo 1: de asas abertas
};
export const criarGenteNinho = (K) => criarGenteSerra({ ...K, onde: ONDE, alt: () => 0, jeitos: (rel, base) => ({
  cegonha(n, V, dt, sapo, d) {   // aperta os olhos, chega a cabeça perto para enxergar e carimba o que não precisa
    const t = rel(), c = t % 7.5, bate = suave(3, 3.35, c) * (1 - suave(3.35, 3.5, c)) + suave(4, 4.35, c) * (1 - suave(4.35, 4.5, c)), espia = suave(6.5, 3, d) * (1 - bate) * (n.modo ? 0.2 : 1);
    return { corpo: [V.px * 0.4 + 0.05 * espia, 0, 0.01 * sen(t * 0.7), 0, 1 + 0.012 * sen(t * 1.3) - 0.02 * bate], cabeca: [lim(V.pitch * 0.5 + V.aceno * 0.6 + 0.14 * espia + 0.1 * bate, -0.25, 0.4), V.yaw * 0.7 + V.cy * 0.4 + 0.08 * espia * sen(t * 0.9), V.cz + 0.12 * espia * sen(t * 0.6)], asaD: [-0.55 * bate + 0.02 * sen(t * 1.3), 0, 0.3 * bate + 0.2 * V.feliz], asaE: [0, 0, -0.2 * V.feliz - 0.02 * sen(t * 1.3)], pisca: Math.max(V.pisca, n.modo ? 0 : 0.18 * espia), boca: V.boca * 0.5 };
  },
  urbano(n, V, dt, sapo, d) {   // economiza tudo: respira fundo, e quando passa um vento bom ele abre as asas só para sentir
    const t = rel(), c = t % 11, abre = suave(6, 7.2, c) * (1 - suave(9, 10.2, c)) * (1 - V.conversa);
    return { corpo: [V.px * 0.4 - 0.05 * abre, 0, 0.015 * sen(t * 0.8), 0, 1 + 0.016 * sen(t * 1.05)], cabeca: [V.pitch * 0.5 + V.aceno * 0.7 - 0.12 * abre, V.yaw * 0.7 + V.cy * 0.4, V.cz + 0.05 * abre * sen(t * 0.9)], asaE: [-0.15 * abre, 0.2 * abre, -0.85 * abre - 0.1 * V.feliz], asaD: [-0.15 * abre, -0.2 * abre, 0.85 * abre + 0.1 * V.feliz], pisca: Math.max(V.pisca, 0.55 * abre), boca: V.boca * 0.7 };
  },
  teca(n, V, dt, sapo, d) {   // não pousa: a asa é um borrão, e o corpo dá pulinhos no ar de um lado para o outro
    const t = rel(), a = sen(t * 47), x = 0.1 * sen(t * 1.7) + 0.05 * sen(t * 4.3), y = 0.05 * sen(t * 2.9);
    return { corpo: [0.1 + V.px + 0.05 * sen(t * 2.2), 0, -0.22 * Math.cos(t * 1.7) * 0.4 + V.pz, y + V.pulo, 1 + V.py], cabeca: [V.pitch * 0.6 + V.aceno - 0.08, V.yaw * 0.8 + V.cy + x, V.cz], asaE: [0.25, 0.5 * Math.cos(t * 47), -0.75 * a], asaD: [0.25, -0.5 * Math.cos(t * 47), 0.75 * a], bracoE: [0.18 * sen(t * 2.9 + 1), 0, 0.08 * x], pisca: V.pisca, boca: V.boca * 0.6 };
  },
  ventinho(n, V, dt, sapo, d) {   // não fica quieto: roda, espicha e encolhe; com alguém por perto a roda acelera de alegria
    const t = rel(), p = suave(9, 3, d) + V.feliz * 0.5; n.a = (n.a ?? 0) + dt * (1.6 + 2.6 * p); n.b = (n.b ?? 0) - dt * (2.2 + 3 * p); const s = 0.05 * sen(t * 2.3) + 0.05 * p * sen(t * 6);
    return { corpo: [0, 0, 0.05 * sen(t * 1.6), 0.12 * sen(t * 1.9) + V.pulo, 1 + s], cabeca: [V.pitch * 0.5 + V.aceno, V.yaw * 0.9 + V.cy, V.cz + 0.12 * sen(t * 1.4), 1 + 0.04 * p], asaE: [0.12 * sen(t * 1.1), n.a, 0.1 * sen(t * 0.9)], asaD: [0.14 * sen(t * 1.3 + 1), n.b, 0], bracoE: [0, n.a * 0.8, 0], pisca: V.pisca, boca: V.boca };
  },
  zum(n, V, dt, sapo, d) {
    if (n.modo !== 1) return base.zum(n, V, dt, sapo, d); const t = rel(), a = sen(t * 15);
    return { corpo: [0.5, 0, 0, 0.05 * a, 1], cabeca: [-0.4, V.yaw * 0.4, 0], asaE: [0, 0, -0.55 * a], asaD: [0, 0, 0.55 * a], bracoE: [0.2 * sen(t * 17), 0.3 * sen(t * 13), 0.2], pisca: 0, boca: V.boca * 0.6 };
  },
}) });
