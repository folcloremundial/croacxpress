// Lugares de descoberta: dez cantos do vale que ninguém manda visitar. Quem se afasta do caminho encontra, ganha umas
// moedas e o nome do lugar fica no caderno (menu de pausa). O main.js guarda quais já foram achados.
import * as THREE from 'three';
import { R } from './material.js';
import * as Q from './quintal.js';
import { peca, mat4, fino, juntar, rng } from './geo.js';
import { altura } from './terreno.js';
import { kit } from './casas.js';

const { CylinderGeometry: C, BoxGeometry: B, SphereGeometry: S, ConeGeometry: K, TorusGeometry: T, IcosahedronGeometry: I, DodecahedronGeometry: D } = THREE;
export const MARCOS = [
  { id: 'moinho', nome: 'MOINHO DO VENTO VELHO', x: 84, z: 60, ry: -1.5, r: 9, olho: 3.5, frase: 'AINDA GIRA! SÓ FALTA O TRIGO.' },
  { id: 'circulo', nome: 'RODA DAS PEDRAS CANTANTES', x: 88, z: -34, ry: -1.0, r: 7, frase: 'QUEM ARRUMOU ESSAS PEDRAS? E COM QUE BRAÇO?' },
  { id: 'mirante', nome: 'MIRANTE DO CARTEIRO', x: -78, z: 44, ry: 2.2, r: 6, frase: 'DAQUI DÁ PRA VER QUASE TODAS AS CAIXAS DE CORREIO!' },
  { id: 'ruina', nome: 'CORREIO ANTIGO', x: 58, z: -82, ry: 0.2, r: 7, frase: 'ENTÃO JÁ EXISTIA CARTEIRO ANTES DE MIM...' },
  { id: 'tronco', nome: 'TRONCO DO GIGANTE', x: -58, z: -60, ry: 0.7, r: 7, frase: 'ESSA ÁRVORE ERA MAIOR QUE O CORREIO INTEIRO!' },
  { id: 'barco', nome: 'BARCO ENCALHADO', x: 42, z: 86, ry: 2.4, r: 7, frase: 'A ÁGUA JÁ CHEGOU ATÉ AQUI. FAZ TEMPO.' },
  { id: 'anel', nome: 'RODA DOS COGUMELOS', x: -88, z: 66, ry: 1.2, r: 7, frase: 'DIZEM QUE DANÇAR NO MEIO DÁ SORTE.' },
  { id: 'acampamento', nome: 'ACAMPAMENTO SEM DONO', x: -50, z: 97, ry: 2.8, r: 6, frase: 'O FOGO AINDA ESTÁ QUENTINHO...' },
  { id: 'ossada', nome: 'OSSOS DO PEIXÃO', x: -52, z: -92, ry: 0.5, r: 8, frase: 'QUE PEIXE! IMAGINA O TAMANHO DA ISCA.' },
  { id: 'girassois', nome: 'MORRO DOS GIRASSÓIS', x: 22, z: -8, ry: 2.4, r: 7, frase: 'ELES VIRAM A CABEÇA PRA MIM OU PRO SOL?' },
];

/** altura do piso da sacada do Moinho e do andar de cima do Correio Antigo, contada do chão de cada lugar */
export const SACADA = 5, TORRE = 4;

const MONTA = {
  moinho(k, api) {
    const { q } = k; q(new C(2.35, 2.6, 0.9, 9), mat4(0, 0.2, 0), R.rocha); q(new C(1.45, 2.2, 6.2, 9), mat4(0, 3.6, 0), R.conchaCreme);
    for (const y of [2.4, 4.7]) q(new C(1.98 - (y - 2.4) * 0.12, 2.0 - (y - 2.4) * 0.12, 0.16, 9), mat4(0, y, 0), R.tabua);
    q(new K(1.95, 1.9, 9), mat4(0, 7.6, 0), R.telhado); q(new S(0.16, 6, 4), mat4(0, 8.6, 0), R.flAmarela); q(new C(0.16, 0.16, 1.3, 6), mat4(0, 6.2, 1.7, 0, 1, 1, 1, Math.PI / 2), R.tronco);
    k.porta({ z: 2.45, parede: R.rocha, cor: R.tabua, prof: 1.0 }); k.janela({ x: 0, y: 3.75, z: 1.85, rx: -0.12, raio: 0.36 }); for (const s of [-1, 1]) k.janela({ x: s * 1.92, y: 3.1, z: 0, ry: s * 1.57, rx: -0.12, raio: 0.36 });
    for (const [x, z] of [[2.7, 1.6], [3.2, 1.0], [2.9, 1.25]]) q(new S(0.42, 7, 5), mat4(x, x === 2.9 ? 0.85 : 0.35, z, x, 1, 1.15, 0.9), R.palha);
    q(new T(0.75, 0.16, 5, 12), mat4(-2.6, 0.7, 1.5, 0.5, 1, 1, 1, -0.3), R.pedra); k.solido(0, 0, 2.3, -0.5, 7.6); k.solido(2.9, 1.3, 0.6, 0, 0.8);
    // a sacada do moleiro (Rota do Moinho, vale-alto.js): por onde subiam os sacos de trigo. A escada caiu faz tempo; o mastro do guincho ainda está firme
    { const y = SACADA, S2 = (x, z, r) => k.solido(x, z, r, y - 0.35, y, 'casa', { soApoio: true }); q(new C(3.1, 3.1, 0.22, 8), mat4(0, y - 0.13, -3.55, Math.PI / 8, 0.93, 1, 0.86), R.tabua); for (let i = -2; i <= 2; i++) q(fino(new B(0.07, 0.03, 4.7 - Math.abs(i) * 0.5)), mat4(i * 1.02, y - 0.005, -3.6), R.tronco);
      for (const [x, z] of [[-1.35, -3.3], [0, -3.3], [1.35, -3.3], [-1.2, -4.7], [0, -4.85], [1.2, -4.7]]) S2(x, z, 1.3); for (const e of [-1, 1]) { k.barra([e * 1.1, 2.7, -1.5], [e * 1.7, y - 0.2, -5.0], 0.14, 0.12, 6, R.tronco); k.barra([e * 2.6, y - 0.3, -2.4], [e * 1.9, y - 0.3, -5.4], 0.1, 0.1, 5, R.madeira); }
      for (const [x, z] of [[-2.55, -3.0], [-2.55, -4.3], [-1.35, -5.75]]) { q(new C(0.07, 0.08, 0.75, 5), mat4(x, y + 0.36, z), R.madeira); } k.barra([-2.55, y + 0.62, -3.0], [-2.55, y + 0.62, -4.3], 0.045, 0.045, 4, R.palha); k.barra([-2.55, y + 0.62, -4.3], [-1.35, y + 0.62, -5.75], 0.045, 0.045, 4, R.palha);
      // o quartinho: um vão de madeira encostado na torre, aberto para a sacada
      for (const e of [-1, 1]) { q(new B(0.16, 1.9, 2.1), mat4(e * 1.35, y + 0.95, -2.35), R.madeira); for (const z of [-2.75, -3.2]) k.solido(e * 1.4, z, 0.2, y, y + 1.9, 'casa'); } q(new B(2.75, 0.09, 1.55), mat4(0, y + 2.18, -2.75, 0, 1, 1, 1, -0.42), R.telhado); q(new B(2.7, 0.16, 0.14), mat4(0, y + 1.86, -3.4), R.tronco); q(new B(2.6, 1.9, 0.08), mat4(0, y + 0.95, -1.75), R.conchaCreme);
      q(new B(1.0, 0.16, 0.5), mat4(-0.7, y + 0.42, -2.25), R.tabua); q(new B(0.94, 0.16, 0.46), mat4(-0.7, y + 0.56, -2.25), R.flBranca); q(new B(0.5, 0.05, 0.48), mat4(-0.5, y + 0.66, -2.25), R.caixa); q(new S(0.15, 6, 4), mat4(-1.05, y + 0.7, -2.25, 0, 1, 0.7, 1.3), R.nuvemViva); for (const e of [-1, 1]) q(new B(0.09, 0.4, 0.4), mat4(-0.7 + e * 0.42, y + 0.2, -2.25), R.tronco);   // a caminha
      q(new B(0.7, 0.07, 0.4), mat4(0.75, y + 0.62, -2.2), R.tabua); for (const e of [-1, 1]) q(new B(0.07, 0.6, 0.34), mat4(0.75 + e * 0.28, y + 0.3, -2.2), R.tronco); q(new C(0.09, 0.07, 0.16, 6), mat4(0.95, y + 0.73, -2.2), R.uniforme); q(new B(0.26, 0.02, 0.2), mat4(0.62, y + 0.665, -2.15, 0.3), R.flBranca); q(new S(0.24, 6, 4), mat4(0.95, y + 0.2, -2.62, 0, 1, 1.05, 0.9), R.palha);   // mesinha, caneca, bilhete e o último saco
      q(new C(0.24, 0.24, 0.05, 8), mat4(0.5, y + 1.35, -1.68, 0, 1, 1, 1, Math.PI / 2), R.palhaPonta); q(new S(0.14, 6, 4), mat4(0.5, y + 1.35, -1.64, 0, 1, 1, 0.5), R.palha);   // o chapéu de palha pendurado
      k.barra([-3.3, 0.02, -4.6], [-2.4, 0.02, -7.2], 0.06, 0.06, 5, R.madeira); k.barra([-3.8, 0.02, -4.75], [-2.9, 0.02, -7.35], 0.06, 0.06, 5, R.madeira); for (let i = 0; i < 5; i++) k.barra([-3.75 + i * 0.2, 0.06, -5.0 - i * 0.55], [-3.15 + i * 0.2, 0.06, -4.8 - i * 0.55], 0.045, 0.045, 4, R.tabua); }   // a escada caída na grama
    // as pás giram de verdade
    const g = []; for (let i = 0; i < 4; i++) { const M = mat4(0, 0, 0, 0, 1, 1, 1, 0, i * Math.PI / 2), p = (a, m, c) => g.push(peca(a, M.clone().multiply(m), c)); p(new B(0.14, 4.0, 0.1), mat4(0, 2.0, 0), R.tronco); p(new B(0.95, 3.0, 0.04), mat4(0.5, 2.35, -0.03), R.nuvemViva); for (let j = 0; j < 5; j++) p(new B(0.98, 0.06, 0.08), mat4(0.5, 0.95 + j * 0.7, 0), R.madeira); p(new B(0.06, 3.0, 0.08), mat4(0.98, 2.35, 0), R.madeira); }
    g.push(peca(new S(0.32, 7, 5), mat4(0, 0, 0.1), R.caixa)); const m = new THREE.Mesh(juntar(g), api.mat), o = k.mundo(0, 2.4); m.position.set(o.x, k.y + 6.2, o.z); m.rotation.order = 'YXZ'; m.rotation.y = MARCOS[0].ry; api.cena.add(m); api.anima.push((t) => { m.rotation.z = t * 0.55 + Math.sin(t * 0.3) * 0.4; });
  },
  circulo(k) {
    const { q } = k; for (let i = 0; i < 9; i++) { if (i === 0) continue; const t = i * 6.2832 / 9, x = Math.sin(t) * 5, z = Math.cos(t) * 5, h = 2.1 + (i * 37 % 10) * 0.12; q(new C(0.42, 0.66, h, 5), mat4(x, h / 2 - 0.2, z, t, 1.15, 1, 0.75, 0.05 * (i % 3 - 1), 0.06 * (i % 2 ? 1 : -1)), i % 3 ? R.matacao : R.rochedoClaro); for (let j = 0; j < 3; j++) q(fino(new B(0.3 - j * 0.06, 0.07, 0.08)), mat4(x * 0.9, h * 0.35 + j * 0.3, z * 0.9, t, 1, 1, 1, 0, j - 1), R.brilho); q(new I(0.5, 0), mat4(x, h - 0.12, z, t, 1, 0.35, 0.8), R.musgo); k.solido(x, z, 0.62, -0.4, h - 0.2, 'pedra'); }
    for (const [a, b] of [[2, 3], [6, 7]]) { const t = (a + b) / 2 * 6.2832 / 9; q(new B(4.0, 0.5, 0.75), mat4(Math.sin(t) * 4.7, 2.75, Math.cos(t) * 4.7, t, 1, 1, 1, 0, 0.03), R.matacao); }
    // sapo de pedra no meio, com a lua na barriga
    q(new C(1.1, 1.35, 0.6, 8), mat4(0, 0.1, 0), R.rochedo); q(new S(0.75, 8, 6), mat4(0, 0.95, 0, 0, 1.1, 0.85, 1), R.matacaoLuz); for (const s of [-1, 1]) { q(new S(0.25, 7, 5), mat4(s * 0.4, 1.6, 0.3), R.matacaoLuz); q(new S(0.12, 5, 4), mat4(s * 0.42, 1.62, 0.5), R.brilho); q(new S(0.36, 6, 4), mat4(s * 0.75, 0.6, 0.3, 0, 0.8, 0.9, 1.3), R.matacao); }
    q(new T(0.28, 0.06, 4, 10, 4.2), mat4(0, 0.95, 0.76), R.brilho); k.solido(0, 0, 1.2, -0.4, 1.5, 'pedra');
  },
  mirante(k) {
    const { q } = k, H = 3.2; for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) { q(new C(0.13, 0.17, H + 1.2, 6), mat4(x, (H + 1.2) / 2 - 0.2, z), R.tronco); k.solido(x, z, 0.2, -0.3, H, 'poste'); } for (const s of [-1, 1]) { k.barra([s * 1.5, 0.3, -1.5], [s * 1.5, H - 0.2, 1.5], 0.07, 0.07, 4, R.madeira); k.barra([-1.5, 0.3, s * 1.5 - 0.02], [1.5, H - 0.2, s * 1.5], 0.07, 0.07, 4, R.madeira); }
    for (let i = 0; i < 8; i++) q(new B(0.44, 0.12, 3.6), mat4(-1.58 + i * 0.45, H, 0), i % 2 ? R.madeira : R.cerca); for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) k.solido(x * 1.05, z * 1.05, 0.75, H - 0.25, H + 0.06, 'casa', { soApoio: true });
    for (const s of [-1, 1]) q(new B(0.08, 0.08, 3.4), mat4(s * 1.6, H + 0.85, 0), R.madeira); q(new B(3.2, 0.08, 0.08), mat4(0, H + 0.85, -1.6), R.madeira);
    // escada em degraus largos subindo pela frente
    for (let i = 0; i < 8; i++) { const y = 0.38 + i * 0.36, z = 4.6 - i * 0.38; q(new B(1.3, 0.12, 0.46), mat4(0, y, z), R.madeira); k.solido(-0.32, z, 0.36, y - 0.25, y + 0.06, 'casa', { soApoio: true }); k.solido(0.32, z, 0.36, y - 0.25, y + 0.06, 'casa', { soApoio: true }); } for (const s of [-1, 1]) k.barra([s * 0.7, 0.0, 4.9], [s * 0.7, H, 1.7], 0.08, 0.08, 4, R.tronco);
    k.barra([0.9, H, -0.9], [0.9, H + 1.1, -0.9], 0.06, 0.05, 5, R.tronco); k.barra([0.6, H + 1.05, -0.6], [1.2, H + 1.35, -1.3], 0.13, 0.1, 7, R.flAmarela); q(new C(0.05, 0.05, 2.6, 5), mat4(-1.5, H + 1.6, -1.5), R.madeira); q(new B(0.9, 0.55, 0.04), mat4(-1.02, H + 2.55, -1.5), R.caixa); q(new B(0.4, 0.26, 0.05), mat4(-1.02, H + 2.55, -1.5), R.nuvemViva);
  },
  ruina(k) {
    const { q } = k, s = rng(8), W = (x, z, ry, comp, hs) => { const n = Math.round(comp / 0.9); for (let i = 0; i < n; i++) { const h = hs[i % hs.length], u = (i - (n - 1) / 2) * 0.9, px = x + Math.cos(ry) * u, pz = z - Math.sin(ry) * u; q(new B(0.92, h, 0.5), mat4(px, h / 2 - 0.2, pz, ry), i % 3 === 1 ? R.conchaCreme : R.rochedoClaro); q(new D(0.34, 0), mat4(px, h - 0.2, pz, s() * 6, 1.3, 0.5, 0.8), s() < 0.5 ? R.musgo : R.pedra); k.solido(px, pz, 0.52, -0.4, h - 0.2, 'pedra'); } };
    W(0, -2.6, 0, 6.3, [2.9, 3.3, 2.6, 3.4, 3.6, 2.2, 1.2]); W(-3.1, 0, Math.PI / 2, 4.6, [2.6, 1.7, 2.3, 0.9, 1.5]); W(3.1, -0.6, Math.PI / 2, 3.6, [1.1, 1.8, 2.4, 2.0]); W(-2.3, 2.5, 0, 1.8, [1.0, 1.9]); W(2.3, 2.5, 0, 1.8, [2.4, 0.7]);
    k.barra([-3.2, 2.6, -2.2], [1.4, 0.2, 1.4], 0.16, 0.16, 5, R.tronco); for (let i = 0; i < 5; i++) q(new B(0.9, 0.08, 1.2), mat4(-1.9 + i * 0.75, 2.05 - i * 0.4, -1.35 + i * 0.6, 0.6, 1, 1, 1, 0, -0.5), R.telhado);
    // balcão com escaninhos e cartas que nunca saíram
    q(new B(2.4, 0.9, 0.6), mat4(1.0, 0.45, -1.9), R.tabua); for (let i = 0; i < 6; i++) q(new B(0.34, 0.3, 0.05), mat4(0.05 + i * 0.38, 0.55, -1.58), i % 2 ? R.escuro : R.nuvemViva); k.solido(1.0, -1.9, 0.9, 0, 0.9, 'pedra'); for (let i = 0; i < 12; i++) q(fino(new B(0.3, 0.02, 0.2)), mat4(-2.2 + s() * 4.5, 0.06, -1 + s() * 4, s() * 6), i % 4 ? R.nuvemViva : R.palha);
    q(new C(0.1, 0.12, 1.4, 6), mat4(3.6, 0.6, 3.4, 0, 1, 1, 1, 0, -0.3), R.tronco); q(new B(0.6, 0.5, 0.8), mat4(3.85, 1.35, 3.4, 0.4, 1, 1, 1, 0, -0.3), R.caixa); q(new B(1.7, 0.7, 0.1), mat4(-3.3, 0.45, 3.4, 0.5, 1, 1, 1, -0.3), R.madeira); q(new B(0.6, 0.38, 0.12), mat4(-3.3, 0.47, 3.42, 0.5, 1, 1, 1, -0.3), R.flBranca); q(new K(0.2, 0.18, 3), mat4(-3.28, 0.52, 3.5, 0.5, 1.3, 1, 0.2, -0.3 + Math.PI), R.caixa);
    // a torre das cartas, atrás da ruína: o andar de cima ficou de pé, a escada de dentro não (Rota do Moinho, vale-alto.js)
    { const y = TORRE; q(new B(5.1, y + 0.3, 4.5), mat4(0, (y - 0.3) / 2 - 0.1, -5.05), R.rochedoClaro); q(new B(5.4, 0.3, 4.8), mat4(0, y - 0.15, -5.05), R.rochedo); q(new B(5.5, 0.6, 4.9), mat4(0, 0.1, -5.05), R.rochedo);
      for (let i = 0; i < 16; i++) { const e = i % 2 ? 1 : -1, z = -3.4 - s() * 3.4; q(fino(new B(0.08, 0.3, 0.6)), mat4(e * 2.56, 0.7 + s() * 2.7, z), i % 3 ? R.rochedo : R.conchaCreme); q(fino(new B(0.6, 0.3, 0.08)), mat4(-2 + s() * 4, 0.7 + s() * 2.7, -7.31), i % 3 ? R.rochedo : R.conchaCreme); } for (const [x, z, w] of [[-2.3, -2.95, 1.1], [2.4, -6.4, 0.9], [-2.5, -5.2, 0.8]]) q(new D(0.34, 0), mat4(x, y - 0.02, z, x, w, 0.3, w), R.musgo);
      for (const x of [-1.45, 0, 1.45]) for (const z of [-3.95, -5.05, -6.15]) k.solido(x, z, 1.18, -0.5, y, 'pedra'); for (const x of [-2.1, 2.1]) for (const z of [-3.3, -6.8]) k.solido(x, z, 0.55, -0.5, y, 'pedra');
      // a sala do primeiro carteiro: três paredes, meio telhado, a mesa ainda arrumada
      const W2 = (x, z, ry, w, h, c) => q(new B(w, h, 0.3), mat4(x, y + h / 2, z, ry), c); W2(0, -7.1, 0, 4.3, 2.3, R.conchaCreme); for (const e of [-1, 1]) { W2(e * 2.0, -6.2, Math.PI / 2, 1.8, e < 0 ? 2.1 : 1.6, R.conchaCreme); q(new B(0.4, e < 0 ? 2.2 : 1.7, 0.4), mat4(e * 2.0, y + (e < 0 ? 1.1 : 0.85), -5.3), R.rochedoClaro); for (const z of [-5.35, -5.9, -6.45]) k.solido(e * 2.02, z, 0.27, y, y + 1.7, 'pedra'); } for (let i = 0; i < 6; i++) k.solido(-1.75 + i * 0.7, -7.1, 0.38, y, y + 2.2, 'pedra');
      q(new B(4.6, 0.1, 1.1), mat4(0, y + 2.42, -6.85, 0, 1, 1, 1, -0.3), R.telhado); for (const x of [-1.6, 0.2]) k.barra([x, y + 2.35, -7.0], [x, y + 2.0, -5.4], 0.07, 0.06, 5, R.tronco);
      q(new B(1.5, 0.09, 0.55), mat4(-0.7, y + 0.66, -6.6), R.tabua); for (const e of [-1, 1]) q(new B(0.09, 0.62, 0.45), mat4(-0.7 + e * 0.62, y + 0.31, -6.6), R.tronco); k.solido(-0.35, -6.65, 0.3, y, y + 0.7, 'casa'); k.solido(-1.05, -6.65, 0.3, y, y + 0.7, 'casa');
      q(new B(0.42, 0.06, 0.32), mat4(-0.75, y + 0.73, -6.55, 0.15), R.flBranca); q(new B(0.03, 0.07, 0.32), mat4(-0.75, y + 0.735, -6.55, 0.15), R.caixa); q(new C(0.05, 0.09, 0.2, 6), mat4(-0.2, y + 0.8, -6.55), R.tronco); q(new C(0.07, 0.07, 0.2, 6), mat4(-1.2, y + 0.8, -6.6), R.lanterna);   // o caderno, o carimbo e a lanterna
      q(new S(0.3, 7, 4, 0, 6.2832, 0, 1.6), mat4(0.75, y + 1.42, -6.85, 0, 1, 0.7, 0.8), R.uniforme); q(new C(0.22, 0.22, 0.05, 7), mat4(0.75, y + 1.38, -6.7, 0, 1, 1, 1.4), R.preto); q(new B(0.12, 0.12, 0.04), mat4(0.75, y + 1.52, -6.6), R.flAmarela); q(new B(0.5, 0.4, 0.16), mat4(1.35, y + 0.95, -6.86), R.tronco); q(new B(0.52, 0.18, 0.18), mat4(1.35, y + 1.08, -6.86), R.tabua); k.barra([1.12, y + 1.1, -6.86], [1.35, y + 1.6, -6.9], 0.025, 0.025, 4, R.tronco); k.barra([1.58, y + 1.1, -6.86], [1.35, y + 1.6, -6.9], 0.025, 0.025, 4, R.tronco);   // o quepe e a bolsa pendurados
      for (let i = 0; i < 6; i++) q(new B(0.3, 0.28, 0.05), mat4(-1.45 + (i % 3) * 0.42, y + 1.25 + Math.floor(i / 3) * 0.36, -6.92), i % 2 ? R.escuro : R.nuvemViva); }   // os primeiros escaninhos
  },
  tronco(k) {
    const { q } = k, L = 9.5; q(new C(2.35, 2.6, L, 12, 1, true), mat4(0, 1.75, 0, 0, 1, 1, 1, Math.PI / 2), R.tronco); q(new C(1.95, 2.15, L, 12, 1, true), mat4(0, 1.75, 0, 0, 1, 1, 1, Math.PI / 2), R.escuro);
    for (const s of [-1, 1]) q(new T(s < 0 ? 2.38 : 2.16, 0.22, 5, 14), mat4(0, 1.75, s * L / 2), R.madeira);
    for (const [z, a, r] of [[-3, 0.2, 0.9], [-1, -0.3, 1.2], [1.4, 0.1, 1.0], [3.4, -0.2, 0.7]]) q(new I(r, 1), mat4(Math.sin(a) * 2.3, 1.75 + Math.cos(a) * 2.35, z, z, 1.2, 0.28, 1.1), R.musgo, R.capimVivo);
    k.barra([1.8, 2.8, -1.2], [3.9, 5.2, -2.4], 0.5, 0.22, 7, R.tronco); q(new I(1.0, 1), mat4(4.1, 5.5, -2.5, 0, 1, 0.8, 1), R.copaSeca, R.copaViva); for (let i = 0; i < 7; i++) { const t = i * 0.9 + 0.2; k.barra([Math.sin(t) * 2.1, 1.75 + Math.cos(t) * 2.0, -L / 2], [Math.sin(t) * 3.6, Math.max(0, 1.75 + Math.cos(t) * 3.4), -L / 2 - 1.3], 0.35, 0.08, 5, R.tronco); }
    for (let i = 0; i < 5; i++) { q(new C(0.5, 0.35, 0.14, 8), mat4(-2.5, 0.9 + (i % 3) * 0.5, -3 + i * 1.5), i % 2 ? R.casco : R.chapeu); q(fino(new S(0.12, 6, 4)), mat4(i % 2 ? 1.5 : -1.5, 2.6, -3.4 + i * 1.7), R.brilho); }
    for (let i = 0; i < 9; i++) { const z = -4.2 + i * 1.05; for (const s of [-1, 1]) k.solido(s * 2.35, z, 0.5, -0.5, 2.6, 'tronco'); k.solido(0, z, 1.5, 3.6, 4.1, 'tronco', { soApoio: true }); }
  },
  barco(k) {
    const { q } = k, G = mat4(0, 1.05, 0, 0, 1, 1, 1, 0.06, 0.2), p = (g, m, c) => q(g, G.clone().multiply(m), c), casca = new S(1, 12, 6, 0, 6.2832, Math.PI / 2, Math.PI / 2);
    p(casca, mat4(0, 0, 0, 0, 1.75, 1.35, 4.1), R.tabua); p(casca, mat4(0, 0, 0, 0, 1.6, 1.15, 3.9), R.madeira); p(new T(1, 0.07, 4, 20), mat4(0, 0, 0, 0, 1.72, 4.05, 1.4, Math.PI / 2), R.caixa); for (const z of [-1.8, 0, 1.8]) p(new B(3.0 - Math.abs(z) * 0.35, 0.1, 0.5), mat4(0, -0.2, z), R.cerca);
    p(new C(0.1, 0.14, 5.4, 6), mat4(0, 2.0, 0.6), R.tronco); p(new B(2.9, 0.1, 0.1), mat4(0, 4.1, 0.6), R.tronco); for (let i = 0; i < 6; i++) p(new B(0.44, 2.5 - (i * 5 % 4) * 0.42, 0.05), mat4(-1.15 + i * 0.46, 2.85 + (i * 5 % 4) * 0.21, 0.66, 0, 1, 1, 1, 0.08), i % 2 ? R.nuvemViva : R.caixa); p(new K(0.3, 0.5, 5), mat4(0, 0.1, 4.2, 0, 1, 1, 1, 1.2), R.flAmarela);
    k.barra([2.4, 0.05, -1.5], [3.2, 0.1, 1.6], 0.07, 0.07, 5, R.madeira); q(new B(0.4, 0.05, 0.9), mat4(3.35, 0.1, 2.0, 0.25), R.madeira); q(new T(0.45, 0.1, 5, 10), mat4(-2.6, 0.12, 1.8, 0, 1, 1, 1, Math.PI / 2), R.palha); q(new T(0.35, 0.07, 4, 8), mat4(-2.7, 0.4, -1.6, 0.6), R.rocha); k.barra([-2.7, 0.1, -1.6], [-2.7, 1.1, -1.6], 0.07, 0.07, 5, R.rocha);
    for (let i = -3; i <= 3; i++) k.solido(0, i * 0.95, 1.5 - Math.abs(i) * 0.28, -0.4, 0.85, 'pedra');
  },
  anel(k, api) {
    const { q } = k; for (let i = 0; i < 10; i++) { if (i === 0) continue; const t = i * 0.62832, r = 4.7, x = Math.sin(t) * r, z = Math.cos(t) * r, h = 1.0 + (i * 7 % 5) * 0.42, c = 0.75 + h * 0.22; q(new C(0.2, 0.3, h, 6), mat4(x, h / 2 - 0.1, z), R.lamela); q(new S(1, 9, 4, 0, 6.2832, 0, Math.PI / 2), mat4(x, h - 0.12, z, t, c, c * 0.7, c), i % 3 === 0 ? R.chapeuNoite : i % 3 === 1 ? R.chapeu : R.casco); q(new C(c, c * 0.5, 0.08, 9), mat4(x, h - 0.14, z), R.lamela); Q.lamelas(k, x, h - 0.17, z, c); for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; q(new S(0.13, 5, 3), mat4(x + Math.cos(a) * c * 0.62, h - 0.12 + c * 0.52, z + Math.sin(a) * c * 0.62, 0, 1, 0.6, 1), R.pinta); } k.solido(x, z, 0.3, -0.3, h - 0.2, 'cogumelo'); k.solido(x, z, c * 0.85, h - 0.2, h + c * 0.5, 'chapeu-cogumelo', { soApoio: true }); }
    for (let i = 0; i < 22; i++) { const t = i * 0.2856, r = 3.2; q(fino(new S(0.09, 5, 3)), mat4(Math.sin(t) * r, 0.06, Math.cos(t) * r), i % 2 ? R.flBranca : R.brilho); }
    api.trampolim(k.x, k.z, 1.25);
  },
  acampamento(k, api) {
    const { q } = k; Q.barraca(k); k.solido(0, -2.6, 1.2, -0.2, 1.4, 'pedra'); k.solido(0, -1.6, 1.0, -0.2, 1.4, 'pedra');
    for (let i = 0; i < 8; i++) { const t = i * 0.785; q(new D(0.22, 0), mat4(Math.sin(t) * 0.75, 0.08, 1.8 + Math.cos(t) * 0.75, i), R.pedra); } for (let i = 0; i < 3; i++) q(new C(0.09, 0.09, 1.1, 5), mat4(0, 0.16, 1.8, i * 1.05, 1, 1, 1, Math.PI / 2), R.tronco); q(new K(0.26, 0.55, 5), mat4(0, 0.42, 1.8), R.bandeira); q(new K(0.15, 0.36, 4), mat4(0.12, 0.34, 1.9), R.flVermelha);
    for (const s of [-1, 1]) { q(new C(0.27, 0.27, 1.7, 7), mat4(s * 2.0, 0.2, 1.8, 0, 1, 1, 1, Math.PI / 2), R.tronco); k.solido(s * 2.0, 1.4, 0.35, -0.2, 0.45, 'tronco'); k.solido(s * 2.0, 2.2, 0.35, -0.2, 0.45, 'tronco'); k.barra([s * 0.9, 0, 1.8], [s * 0.1, 1.5, 1.8], 0.04, 0.04, 4, R.madeira); }
    q(new C(0.24, 0.18, 0.3, 8), mat4(0, 0.98, 1.8), R.escuro); Q.mochila(k, 2.75, 0.5, 0.4); q(new B(0.7, 0.02, 0.5), mat4(-1.7, 0.04, 0.2, 0.3), R.palha); const o = k.mundo(0, 1.8); api.fumacas.push({ x: o.x, y: k.y + 1.2, z: o.z });
  },
  ossada(k) {
    const { q } = k; for (let i = 0; i < 8; i++) { const z = 2.6 - i * 1.15, r = 2.5 * Math.sin((i + 2.2) / 10.5 * Math.PI); for (const s of [-1, 1]) { let a = [0, r * 1.25, z]; for (let j = 1; j <= 5; j++) { const t = j / 5 * 2.3, b = [s * Math.sin(t) * r, 0.15 * r + r * 0.55 + Math.cos(t) * r * 0.68, z + Math.sin(t) * 0.3]; k.barra(a, b, 0.17 - j * 0.018, 0.16 - j * 0.02, 5, R.flBranca); a = b; } k.solido(s * r * 0.98, z + 0.2, 0.2, -0.3, 1.4, 'pedra'); } q(new C(0.28, 0.28, 0.75, 6), mat4(0, r * 1.25, z, 0, 1, 1, 1, Math.PI / 2), R.nuvemViva); q(new K(0.12, 0.6, 4), mat4(0, r * 1.25 + 0.45, z, 0, 1, 1, 1, -0.4), R.flBranca); if (i < 7) k.barra([0, r * 1.25, z], [0, 2.5 * Math.sin((i + 3.2) / 10.5 * Math.PI) * 1.25, z - 1.15], 0.16, 0.16, 5, R.flBranca); }
    // caveira com a boca aberta: dá para entrar por ela
    q(new S(1, 9, 5, 0, 6.2832, 0, 1.5), mat4(0, 1.75, 4.3, 0, 1.5, 1.2, 2.0), R.flBranca); for (const s of [-1, 1]) { q(new S(0.42, 7, 5), mat4(s * 1.05, 2.25, 4.7), R.escuro); k.barra([s * 1.35, 1.6, 3.4], [s * 1.0, 0.1, 6.4], 0.24, 0.14, 6, R.flBranca); for (let i = 0; i < 4; i++) q(new K(0.13, 0.5, 4), mat4(s * (1.25 - i * 0.12), 1.5, 4.4 + i * 0.5, 0, 1, -1, 1), R.nuvemViva); k.solido(s * 1.4, 3.8, 0.35, -0.3, 2.0, 'pedra'); }
    for (let i = -2; i <= 2; i++) k.barra([0, 1.0, -6.4], [0.1, 1.3 + i * 0.85, -8.2 + Math.abs(i) * 0.15], 0.13, 0.05, 4, R.flBranca); k.barra([0, 1.9, -5.4], [0, 1.0, -6.5], 0.16, 0.13, 5, R.flBranca);
  },
  girassois(k) {
    const { q } = k, s = rng(31); for (let i = 0; i < 74; i++) { const t = i * 2.4, r = 1.5 + Math.sqrt(i / 74) * 5.6, w = k.mundo(Math.sin(t) * r, Math.cos(t) * r), y = altura(w.x, w.z) - k.y, h = 1.25 + s() * 0.8, x = Math.sin(t) * r, z = Math.cos(t) * r; if (Math.abs(x) < 0.7 && z > 0) continue; const f = -k.ryy - 0.8 + s() * 0.5; q(new C(0.035, 0.05, h, 4, 1, true), mat4(x, y + h / 2, z), R.capimVivo); q(new C(0.36, 0.3, 0.06, 8), mat4(x, y + h, z + 0.02, f, 1, 1, 1, 1.15), R.flAmarela); q(new C(0.17, 0.17, 0.1, 6), mat4(x + Math.sin(f) * 0.03, y + h + 0.02, z + Math.cos(f) * 0.03, f, 1, 1, 1, 1.15), R.tronco); q(fino(new S(0.2, 5, 3)), mat4(x + 0.12, y + h * 0.5, z, i, 1.3, 0.2, 0.6, 0, 0.4), R.capimVivo); }
    Q.espantalho(k); k.solido(0, 0, 0.4, 0, 2, 'poste');
  },
};
/** o vão de um tronco deitado (eixo z do kit): centro na altura cy, raio r, comprimento L. É por ele que a câmera sabe ficar dentro */
function tubo(k, cy, r, L) {
  const c = Math.cos(k.ryy), s = Math.sin(k.ryy), lx = (x, z) => c * (x - k.x) - s * (z - k.z), lz = (x, z) => s * (x - k.x) + c * (z - k.z);
  const vao = (z) => r - 0.12 + Math.max(0, Math.abs(z) - L / 2 + 0.6) * 2.2;   // na boca o vão se abre aos poucos: ela sai e entra sem degrau
  return {
    dentro: (x, y, z) => Math.abs(lz(x, z)) < L / 2 - 0.2 && Math.hypot(lx(x, z), y - k.y - cy) < r + 0.3,
    /** livre para a câmera: dentro do vão ou já do lado de fora de uma das bocas */
    cabe: (x, y, z) => Math.abs(lz(x, z)) > L / 2 + 0.6 || Math.hypot(lx(x, z), Math.max(0, y - k.y - cy)) < vao(lz(x, z)),
    /** o ponto para onde ela olha fica mais para o meio do vão (perto das bocas a folga cresce, para não haver salto na entrada) */
    centra: (p) => { const a = lx(p.x, p.z), m = 0.9 + Math.max(0, Math.abs(lz(p.x, p.z)) - L / 2 + 1.6) * 1.2; if (Math.abs(a) <= m) return; const e = Math.sign(a) * m - a; p.x += c * e; p.z -= s * e; },
    /** a última garantia: o ponto que ficou na casca volta para dentro */
    segura: (p) => { const z = lz(p.x, p.z); if (Math.abs(z) > L / 2 + 0.6) return; const a = lx(p.x, p.z), b = Math.max(0, p.y - k.y - cy), d = Math.hypot(a, b), m = vao(z); if (d <= m) return; const e = a * (m / d - 1); p.x += c * e; p.z -= s * e; p.y += b * (m / d - 1); },
  };
}
export function criarMarcos({ pecas, col, cena, mat, regiao, cogumelos }) {
  const api = { cena, mat, anima: [], fumacas: [], ocos: [], trampolim: (x, z, h) => {
    const y = altura(x, z), m = new THREE.Mesh(juntar([peca(new C(0.36, 0.46, h, 7), mat4(0, h / 2, 0), R.madeira), peca(new S(1.25, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, h - 0.1, 0, 0, 1, 0.5, 1), R.cogumelo)]), mat); m.position.set(x, y, z); cena.add(m);
    cogumelos.push({ x, z, topo: y + h + 0.5, r: 1.25, malha: m, mola: 0 }); col.adicionar({ x, z, r: 0.45, base: y, topo: y + h - 0.1, tipo: 'cogumelo' }); col.adicionar({ x, z, r: 1.25, base: y + h - 0.1, topo: y + h + 0.5, tipo: 'chapeu-cogumelo', soApoio: true });
  } };
  for (const m of MARCOS) { m.y = altura(m.x, m.z); const k = kit(pecas, col, m.x, m.z, m.ry, () => regiao(m.x, m.z), m.y); k.ryy = m.ry; MONTA[m.id](k, api); if (m.id === 'tronco') api.ocos.push(tubo(k, 1.75, 1.78, 9.5)); }
  return { lista: MARCOS, fumacas: api.fumacas, ocos: api.ocos, atualizar: (t) => { for (const f of api.anima) f(t); } };
}
