// A comida das skins míticas (os dados estão em catalogo.js, COMIDAS_MITICAS). Troca o desenho e o nome do inseto e do prato e solta um
// efeito depois do NHAC. O inseto continua no mesmo lugar, com o mesmo voo, e enche a mesma barriga: nada aqui toca em regra do jogo.
import * as THREE from 'three';
import { bichinho } from './insetos.js';
import { COMIDAS_MITICAS } from './catalogo.js';

const prontas = {};
/** a malha de um bichinho da mítica (a mesma para todos do tipo) */
export function malhaDe(mitica, tipo) {
  const c = COMIDAS_MITICAS[mitica]?.insetos[tipo]; return c ? (prontas[`${mitica}-${tipo}`] ??= bichinho(c[1])) : null;
}

/** K: { sapo, som, avisar, conjuntos() (insetos de cada lugar), casa, emitir } */
export function criarComidas(K) {
  let id = null, C = null, seg = 0, vez = 0, prox = 0; const acaso = () => { seg = (seg * 16807 + 11) % 2147483647; return seg / 2147483647; }, boca = new THREE.Vector3();
  return {
    get id() { return id; },
    vestir(m) { m = COMIDAS_MITICAS[m] ? m : null; if (m === id) return; id = m; C = COMIDAS_MITICAS[m] ?? null; for (const s of K.conjuntos()) s.servir(id ? (tipo) => malhaDe(id, tipo) : null); K.casa.servir(id, C); },
    /** nome do inseto no NHAC: o novo e, entre parênteses, o ingrediente que vai para a despensa */
    nome: (tipo, normal) => (C?.insetos[tipo] ? `${C.insetos[tipo][0]} (${normal})` : normal),
    /** depois de engolir: um arrotinho do elemento, pela boca, e de vez em quando um comentário */
    comeu(prato = false) {
      if (!C) return; const s = K.sapo, a = C.arroto, fx = Math.sin(s.rumo), fz = Math.cos(s.rumo), n = prato ? a.n * 2 : a.n; s.bocaMalha.getWorldPosition(boca); K.som.arrotinho(C.som);
      for (let i = 0; i < n; i++) { const g = acaso() * 6.283, v = a.frente * (0.5 + acaso() * 0.7), e = 0.35; K.emitir({ x: boca.x, y: boca.y, z: boca.z, vx: fx * v + Math.cos(g) * e, vy: a.sobe * (0.4 + acaso()), vz: fz * v + Math.sin(g) * e, grav: 0, vida: 0.7 + acaso() * 0.6, cores: a.cores, tam: 1 + (i % 3 === 0) }); }
      if (!prato && ++vez % 4 === 0) setTimeout(() => { if (C) K.avisar(C.frases[(vez / 4 | 0) % C.frases.length], 1.4); }, 1100);
    },
    /** um pixelzinho por vez em volta do que dá para comer ali perto: chama o olho sem encher a tela */
    passo(dt, insetos) {
      if (!C || dt <= 0 || (prox -= dt) > 0) return; prox = 0.09; const l = insetos.lista, s = K.sapo, k = Math.floor(acaso() * l.length);
      for (let i = 0; i < l.length; i++) { const b = l[(k + i) % l.length]; if (!b.vivo || Math.abs(b.x - s.x) > 8 || Math.abs(b.z - s.z) > 8) continue; K.emitir({ x: b.x + (acaso() - 0.5) * 0.16, y: b.y + 0.04, z: b.z + (acaso() - 0.5) * 0.16, vx: 0, vy: C.rastro.sobe, vz: 0, grav: 0, vida: 0.6, cores: C.rastro.cores, tam: 1 }); return; }
    },
  };
}
