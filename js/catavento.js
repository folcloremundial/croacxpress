// O cata-vento de papel: haste de madeira com braçadeiras e eixo de metal, quatro folhas dobradas até o miolo (cor por fora, papel claro na dobra) e o
// botão dourado. Gira com a brisa; o sopro empurra por um instante, ele ganha velocidade, e o atrito vai parando a roda aos poucos.
import * as THREE from 'three';
import { peca, juntar, mat4 } from './geo.js';
import { R } from './material.js';

const FUNDO = { Verm: R.flVermelha, Amar: R.flAmarela, Azul: R.gota, Rosa: R.flRosa }, RAIO = 0.84, DOBRA = 0.3, N_U = 4, BRISA = 0.45;
/** uma folha: a face de cor sai do miolo e abre, subindo até o vinco; dali o papel dobra por cima dela e a ponta volta ao botão (de v0 a v1: 0 a 0,5 é a cor, 0,5 a 1 a dobra) */
function folha(v0, v1) {
  const P = (u, v) => { if (v <= 0.5) { const f = v * 2; return [Math.sin(0.92 * f) * RAIO * u * (1 - 0.1 * f), Math.cos(0.92 * f) * RAIO * u * (1 - 0.1 * f), 0.02 + DOBRA * u * f ** 1.6]; }
    const f = (v - 0.5) * 2, a = 0.92 - 0.6 * f, r = RAIO * (0.9 * u * (1 - f) + 0.2 * f * u + 0.06 * f); return [Math.sin(a) * r, Math.cos(a) * r, 0.02 + DOBRA * u * (1 - f) + DOBRA * 0.42 * f + 0.09 * Math.sin(Math.PI * f) * u]; };
  const l = [], n = 4; for (let i = 0; i < N_U; i++) for (let j = 0; j < n; j++) { const a = i / N_U, b = (i + 1) / N_U, c = v0 + (v1 - v0) * j / n, d = v0 + (v1 - v0) * (j + 1) / n, q = [P(a, c), P(b, d), P(b, c), P(a, c), P(a, d), P(b, d)]; if (v0 >= 0.5) q.reverse(); l.push(...q.flat()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); return g;
}

/** (x, y, z): o pé. h: altura do eixo. rumo: para onde a roda olha. k: tamanho. cores: quatro rampas */
export function criarCatavento({ cena, mat, x, y, z, h, rumo, k = 1, cores = ['Verm', 'Amar', 'Azul', 'Rosa'], REG = () => 0, base = true }) {
  const l = [], P = (g, m, c) => l.push(peca(g, m, c, c, REG)), C = (a, b, alt, n = 8) => new THREE.CylinderGeometry(a, b, alt, n), E = 0.2 * k, eixo = Math.PI / 2;
  const na = (f, alto) => [x + Math.sin(rumo) * f, y + alto, z + Math.cos(rumo) * f];
  // a haste em dois pedaços, com a luva de metal na emenda, e a cabeça onde o eixo encaixa
  P(C(0.075 * k, 0.1 * k, h * 0.42), mat4(x, y + h * 0.21, z), R.tronco); P(C(0.055 * k, 0.07 * k, h * 0.64), mat4(x, y + h * 0.69, z), R.madeira);
  P(C(0.1 * k, 0.1 * k, 0.2 * k), mat4(x, y + h * 0.4, z), R.rochedoClaro); for (const s of [-1, 1]) P(C(0.118 * k, 0.118 * k, 0.045 * k), mat4(x, y + h * 0.4 + s * 0.09 * k, z), R.rochedo);
  P(C(0.1 * k, 0.1 * k, 0.24 * k), mat4(x, y + h, z), R.rochedoClaro); P(new THREE.SphereGeometry(0.1 * k, 8, 5), mat4(x, y + h + 0.13 * k, z), R.rochedo);
  P(C(0.04 * k, 0.04 * k, 0.34 * k, 6), mat4(...na(0.1 * k, h), rumo, 1, 1, 1, eixo), R.rochedo); P(C(0.075 * k, 0.075 * k, 0.05 * k), mat4(...na(0.135 * k, h), rumo, 1, 1, 1, eixo), R.rochedoClaro);
  if (base) for (let i = 0; i < 7; i++) { const a = i * 0.898; P(new THREE.DodecahedronGeometry((0.15 + (i % 3) * 0.03) * k, 0), mat4(x + Math.cos(a) * 0.25 * k, y + 0.05 * k, z + Math.sin(a) * 0.25 * k, i, 1.15, 0.8, 1), i % 2 ? R.pedra : R.rochedoClaro); }
  cena.add(new THREE.Mesh(juntar(l), mat));

  const p = []; for (let i = 0; i < 4; i++) { const a = -i * eixo, c = cores[i % cores.length], m = mat4(0, 0, 0, 0, 1, 1, 1, 0, a); for (const [a, b, q] of [[0, 0.17, FUNDO[c]], [0.17, 0.5, R[`papel${c}`]], [0.5, 0.62, R.papelBranco], [0.62, 1, R.nuvemViva]]) p.push(peca(folha(a, b), m, q, q, REG)); }   // o fundo da folha mais escuro, a cor viva e o fio claro do vinco: é o volume da dobra
  p.push(peca(C(0.13, 0.13, 0.1, 10), mat4(0, 0, DOBRA * 0.5 + 0.03, 0, 1, 1, 1, eixo), R.flAmarela, R.flAmarela, REG), peca(new THREE.SphereGeometry(0.075, 8, 5), mat4(0, 0, DOBRA * 0.5 + 0.09), R.caixa, R.caixa, REG));
  const roda = new THREE.Mesh(juntar(p), mat); roda.position.set(...na(E, h)); roda.rotation.order = 'YXZ'; roda.rotation.y = rumo; roda.scale.setScalar(k); cena.add(roda);

  let forca = 0, vento = 0, t = x * 1.7 + z;
  const X = { roda, x, y, z, raio: RAIO * k, giro: BRISA,
    /** f: 0 a 1. O empurrão dura meio segundo; um segundo sopro em cima do primeiro acelera mais */
    soprar(f = 1) { vento = 0.5; forca = 26 * (0.55 + 0.45 * f); },
    passo(dt) {
      t += dt; const sopra = vento > 0; if (sopra) vento -= dt; const alvo = BRISA * (1 + 0.5 * Math.sin(t * 0.9));
      X.giro += ((sopra ? forca : 0) - (X.giro - alvo) * 0.42 - (X.giro > 1 ? 0.35 : 0)) * dt; X.giro = Math.min(17, X.giro);
      roda.rotation.z -= X.giro * dt; const f = Math.min(1, X.giro / 13); roda.rotation.x = -0.1 * f + 0.025 * f * Math.sin(t * 31);   // empurrada, a roda deita um tico e treme
    } };
  return X;
}
