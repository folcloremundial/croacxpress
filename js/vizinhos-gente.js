// O lugar e o jeito dos sete vizinhos dos pedidos (visual: vizinhos-novos.js). A máquina (níveis de detalhe, olhar, piscar, boca) é a de serra-gente.js.
import { criarGenteSerra } from './serra-gente.js';
import { nena, tonico, toco, zuzu, sapao, pipoca, lara, otto } from './vizinhos-novos.js';

const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const FAZ = { nena, tonico, zuzu, sapao, pipoca, lara, otto };
/** [u, v] no mapa · H: altura da cabeça · r e topo: o corpo que barra o sapo, do tamanho do desenho */
export const ONDE = {
  bosque: { nena: { u: -2.6, v: 20.4, rumo: 0.62, H: 1.15, r: 0.42, topo: 1.05, faz: nena }, tonico: { u: -1.4, v: -25.4, rumo: 2.45, H: 1.3, r: 0.42, topo: 1.2, faz: tonico, junto: [toco, 0] } },
  pantano: { zuzu: { u: -4, v: 26.8, rumo: 1.25, H: 1.2, r: 0.42, topo: 1.1, faz: zuzu }, sapao: { u: 11.7, v: 4.4, rumo: -1.15, H: 1.4, r: 1, topo: 1.1, faz: sapao }, pipoca: { u: 3.4, v: 12.2, rumo: 0.35, H: 0.85, r: 0.3, topo: 0.7, faz: pipoca } },
  serra: { lara: { u: 68, v: 11.8, rumo: -0.35, H: 1.5, r: 0.42, topo: 1.4, faz: lara }, otto: { u: 46.6, v: -1.2, rumo: -0.75, H: 1.35, r: 0.6, topo: 1.2, faz: otto } },
};
const jeitos = (rel) => ({
  nena(n, V, dt, sapo, d) {   // procura a xícara de um lado, do outro, embaixo do bule... e ela balançando na cabeça
    const t = rel(), c = t % 9, busca = suave(4.5, 5.2, c) * (1 - suave(7.6, 8.4, c)) * (1 - V.conversa), o = sen(t * 1.9) * busca;
    return { corpo: [V.px * 0.5 + 0.05 * busca, 0.12 * o, V.pz * 0.5 + 0.012 * sen(t * 0.9), V.pulo * 0.5, 1 + V.py + 0.012 * sen(t * 1.6)], cabeca: [lim(V.pitch * 0.6 + V.aceno + 0.14 * busca, -0.3, 0.35), V.yaw * 0.7 + V.cy * 0.5 + 0.4 * o, V.cz], bracoE: [-0.1 * busca - 0.15 * V.feliz, 0, 0.05 * sen(t * 1.6)], bracoD: [0.05 * sen(t * 1.3) - 0.12 * V.feliz, 0, 0], asaE: [0.04 * sen(t * 2.7), 0, 0.06 * sen(t * 2.1) + 0.12 * o], pisca: V.pisca, boca: V.boca };
  },
  tonico(n, V, dt, sapo, d) {   // imóvel de propósito; de tempos em tempos a vara dá um puxão, e era só a corrente
    const t = rel(), c = t % 8.5, puxa = suave(5.6, 5.8, c) * (1 - suave(6.3, 7, c));
    return { corpo: [V.px * 0.4 - 0.08 * puxa, 0, 0.01 * sen(t * 0.7), 0, 1 + 0.01 * sen(t * 1.2)], cabeca: [lim(V.pitch * 0.5 + V.aceno * 0.7 + 0.1 * puxa, -0.25, 0.3), V.yaw * 0.7 + V.cy * 0.3, V.cz + 0.04 * sen(t * 0.6)], asaE: [0, 0, -0.18 * V.feliz - 0.02 * sen(t * 1.2)], asaD: [-0.25 * puxa + 0.02 * sen(t * 1.1), 0, 0.03 * sen(t * 0.9)], bracoE: [0.02 * sen(t * 1.1), 0, 0], bracoD: [-0.25 * puxa + 0.025 * sen(t * 1.1), 0, 0.02 * sen(t * 0.8)], pisca: Math.max(V.pisca, 0.2 * (1 - puxa) * (1 - V.conversa)), boca: V.boca * 0.7 };
  },
  zuzu(n, V, dt, sapo, d) {   // não para: serve freguês que não existe, e com um de verdade por perto acelera
    const t = rel(), p = 0.5 + 0.5 * suave(9, 4, d), s = sen(t * 5.4), k = sen(t * 2.3);
    return { corpo: [V.px, 0.1 * k * p, V.pz + 0.04 * s * p, Math.abs(s) * 0.03 * p + V.pulo, 1 + V.py - 0.02 * p * (1 - Math.abs(s))], cabeca: [V.pitch * 0.6 + V.aceno, V.yaw * 0.8 + V.cy + 0.18 * k * (1 - V.conversa), V.cz + 0.05 * s * p], bracoE: [-0.35 * p * Math.max(0, k), 0, 0.12 * s * p], bracoD: [-0.3 * p * Math.max(0, -k), 0, -0.1 * s * p], asaE: [0.06 * s, 0.12 * k, 0], asaD: [0, 0, 0.05 * s], pisca: V.pisca, boca: Math.max(V.boca, 0.3 * p * Math.max(0, sen(t * 7))) };
  },
  sapao(n, V, dt, sapo, d) {   // uma respiração a cada seis segundos; só um olho confere quem chegou
    const t = rel(), r = 0.5 + 0.5 * sen(t * 1.05), calma = 1 - 0.75 * Math.max(V.conversa, suave(5, 2.5, d));
    return { corpo: [V.px * 0.2, 0, 0.008 * sen(t * 0.5), 0, 1 + 0.028 * r], cabeca: [V.pitch * 0.3 + V.aceno * 0.4, V.yaw * 0.35 + V.cy * 0.2, V.cz * 0.4 + 0.01 * sen(t * 0.5)], bracoE: [0.03 * r, 0, 0.02 * r + 0.1 * V.feliz], bracoD: [0.03 * r, 0, -0.02 * r - 0.1 * V.feliz], asaE: [0.03 * sen(t * 1.3), 0, 0.03 * sen(t * 0.9)], asaD: [0.03 * sen(t * 1.2), 0, 0], pisca: Math.max(V.pisca, 0.55 * calma), boca: V.boca * 0.5, papo: 0.35 * r };
  },
  pipoca(n, V, dt, sapo, d) {   // cada coisa que brilha é um susto bom: espia o chão, pula, espia de novo
    const t = rel(), c = t % 5, espia = suave(1, 1.4, c) * (1 - suave(2.5, 2.8, c)) * (1 - V.conversa), p = Math.abs(sen(t * 6)) * suave(2.8, 3.1, c) * (1 - suave(4.2, 4.6, c));
    return { corpo: [V.px + 0.22 * espia, 0.15 * sen(t * 1.2) * espia, V.pz + 0.05 * sen(t * 6) * p, 0.09 * p + V.pulo, 1 + V.py + 0.02 * sen(t * 3)], cabeca: [lim(V.pitch * 0.6 + V.aceno + 0.25 * espia, -0.3, 0.45), V.yaw * 0.8 + V.cy + 0.3 * sen(t * 2.6) * espia, V.cz + 0.1 * sen(t * 1.3)], asaE: [0, 0, -0.6 * p - 0.3 * V.feliz], asaD: [0, 0, 0.6 * p + 0.3 * V.feliz], bracoE: [0.04 * sen(t * 2.4), 0, 0], pisca: V.pisca, boca: V.boca };
  },
  lara(n, V, dt, sapo, d) {   // aquece para a próxima subida: alonga, sacode, e olha o topo como quem mede
    const t = rel(), c = t % 7, along = suave(1, 1.6, c) * (1 - suave(2.6, 3.2, c)) * (1 - V.conversa), topo = suave(4, 4.6, c) * (1 - suave(6, 6.6, c)) * (1 - V.conversa), s = sen(t * 4.2);
    return { corpo: [V.px, 0, V.pz + 0.1 * sen(t * 2) * along, 0.03 * Math.max(0, s) * (1 - along) + V.pulo, 1 + V.py + 0.015 * sen(t * 2.1)], cabeca: [lim(V.pitch * 0.6 + V.aceno - 0.3 * topo, -0.45, 0.3), V.yaw * 0.8 * (1 - topo) + V.cy, V.cz + 0.06 * sen(t * 2) * along], bracoE: [-0.5 * along - 0.12 * V.feliz, 0, 0.05 * s], bracoD: [-0.12 * Math.max(0, s) - 0.2 * V.feliz, 0, 0], asaE: [0.04 * sen(t * 3), 0, 0], asaD: [0.05 * sen(t * 2.4), 0, 0], pisca: V.pisca, boca: V.boca };
  },
  otto(n, V, dt, sapo, d) {   // boia até em terra: balança devagar, de olho fechado, ouvindo a água
    const t = rel(), ouve = (1 - V.conversa) * suave(3, 6, d);
    return { corpo: [V.px * 0.3 + 0.02 * sen(t * 0.8), 0, 0.035 * sen(t * 0.6), 0.015 * sen(t * 0.8 + 1), 1 + 0.018 * sen(t * 0.9)], cabeca: [V.pitch * 0.5 + V.aceno * 0.6 - 0.06 * ouve, V.yaw * 0.6 + V.cy * 0.3, V.cz * 0.5 + 0.09 * ouve * sen(t * 0.45)], bracoE: [0.06 * sen(t * 0.8), 0, 0.08 * sen(t * 0.7) + 0.15 * V.feliz], bracoD: [0.06 * sen(t * 0.8 + 1), 0, -0.08 * sen(t * 0.7) - 0.15 * V.feliz], asaE: [0.03 * sen(t), 0, 0], asaD: [0.03 * sen(t + 1), 0, 0], pisca: Math.max(V.pisca, 0.7 * ouve), boca: V.boca * 0.6 };
  },
});
export const criarVizinhosDe = (mapa, K) => criarGenteSerra({ ...K, onde: ONDE[mapa], jeitos });
