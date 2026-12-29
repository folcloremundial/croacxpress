// Casas dos moradores: cada uma nasce do lugar onde aquele bicho vive (barranco, lagoinha, árvore oca, capinzal, canto úmido),
// nunca do formato do bicho.
// Tudo é montado em coordenadas da casa (x para o lado, y para cima, z para a frente) e em metros de verdade.
// Porta e janelas entram na parede: têm batente, fundo e soleira, nunca um disco solto na frente.
import { taboaParada } from './taboas.js';
import * as THREE from 'three';
import { relevoDe } from './colisao.js';
import { R } from './material.js';
import { peca, mat4, fino } from './geo.js';
import { altura } from './terreno.js';

const { CylinderGeometry: C, BoxGeometry: B, SphereGeometry: S, ConeGeometry: K, TorusGeometry: T, IcosahedronGeometry: I, DodecahedronGeometry: D } = THREE;
const V = (x, y, z) => new THREE.Vector3(x, y, z), CIMA = V(0, 1, 0);
/** peça deitada numa superfície: o eixo y dela aponta para n */
export const apontar = (x, y, z, nx, ny, nz, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromUnitVectors(CIMA, V(nx, ny, nz).normalize()), V(sx, sy, sz));
const arco = (w, h, F = THREE.Shape) => { const s = new F(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.lineTo(-r, 0); return s; };
const extrai = (forma, prof) => new THREE.ExtrudeGeometry(forma, { depth: prof, bevelEnabled: false, curveSegments: 5 });

/** ferramentas para montar uma construção em (x, z) virada para ry; tudo vai para `pecas` e `col` */
export function kit(pecas, col, x, z, ry, regiaoFn = null, y = altura(x, z)) {
  const M = mat4(x, y, z, ry), c = Math.cos(ry), s = Math.sin(ry);
  const q = (g, m, a, b = a) => { pecas.push(peca(g, M.clone().multiply(m), a, b, regiaoFn)); };
  const k = {
    x, y, z, q, mundo: (lx, lz) => ({ x: x + c * lx + s * lz, z: z - s * lx + c * lz }),
    solido: (lx, lz, r, base, topo, tipo = 'casa', mais = {}) => col.adicionar({ ...k.mundo(lx, lz), r, base: y + base, topo: y + topo, tipo, ...mais }),
    /** o que f() montar é telhado: o piso segue as peças */
    telhado: (f) => { const n = pecas.length; f(); col.telhado(relevoDe(pecas.slice(n))); },
    /** barra entre dois pontos, afinando de ra para rb */
    barra: (a, b, ra, rb, lados, cor, viva = cor) => { const A = V(...a), D = V(...b).sub(A), L = D.length(); q(new C(rb, ra, L, lados), apontar(...A.clone().addScaledVector(D, 0.5).toArray(), D.x, D.y, D.z), cor, viva); },
    /** entrada em arco que sai do corpo da casa: parede, batente, porta de tábuas com vigia, maçaneta e degrau */
    porta: ({ x: px = 0, z: pz, ry: r = 0, w = 1.15, h = 1.75, prof = 1.4, parede = R.terra, moldura = R.madeira, cor = R.tabua, vigia = true }) => {
      const P = mat4(px, 0, pz, r), p = (g, m, a, f) => { if (f) fino(g); q(g, P.clone().multiply(m), a); };
      p(extrai(arco(w + 0.62, h + 0.3), prof), mat4(0, -0.1, -prof), parede);
      const f = arco(w + 0.36, h + 0.18); f.holes.push(arco(w, h, THREE.Path)); p(extrai(f, 0.2), mat4(0, 0, -0.02), moldura);
      p(extrai(arco(w, h), 0.05), mat4(0, 0, 0), cor);
      for (const s2 of [-1, 1]) p(new B(0.035, h * 0.8, 0.02), mat4(s2 * w / 6, h * 0.42, 0.055), R.escuro, true);
      p(new B(w * 0.8, 0.1, 0.03), mat4(0, h * 0.24, 0.06), R.tronco); p(new B(w * 0.8, 0.1, 0.03), mat4(0, h * 0.56, 0.06), R.tronco);
      if (vigia) { p(new C(0.17, 0.17, 0.06, 8), mat4(0, h * 0.76, 0.06, 0, 1, 1, 1, Math.PI / 2), R.janela); p(new T(0.18, 0.04, 4, 8), mat4(0, h * 0.76, 0.09), moldura); }
      p(new S(0.07, 6, 4), mat4(w * 0.33, h * 0.42, 0.12), R.flAmarela);
      p(new B(w + 0.6, 0.5, 0.6), mat4(0, -0.15, 0.4), R.rocha); p(new B(w * 0.7, 0.03, 0.4), mat4(0, 0.115, 0.42), R.caixa);
      const o = k.mundo(px - Math.sin(r) * prof * 0.45, pz - Math.cos(r) * prof * 0.45); col.adicionar({ ...o, r: (w + 0.7) / 2, base: y - 0.5, topo: y + h + 0.2, tipo: 'casa' });
    },
    /** janela redonda: um tambor que entra na parede, com vidro no fundo, aro, cruzeta e (se quiser) floreira */
    janela: ({ x: jx, y: jy, z: jz, ry: r = 0, rx = 0, raio = 0.4, fundo = 0.8, moldura = R.madeira, flor = true, cruz = true }) => {
      const P = mat4(jx, jy, jz, r, 1, 1, 1, rx), p = (g, m, a, f) => { if (f) fino(g); q(g, P.clone().multiply(m), a); };
      p(new C(raio + 0.1, raio + 0.1, fundo, 10), mat4(0, 0, -fundo / 2, 0, 1, 1, 1, Math.PI / 2), moldura);
      p(new THREE.CircleGeometry(raio, 10), mat4(0, 0, 0.015), R.janela); p(new T(raio + 0.03, 0.085, 4, 10), mat4(0, 0, 0.04), moldura);
      if (cruz) { p(new B(0.05, raio * 2, 0.05), mat4(0, 0, 0.04), moldura); p(new B(raio * 2, 0.05, 0.05), mat4(0, 0, 0.04), moldura); }
      if (flor) { p(new B(raio * 2.3, 0.18, 0.26), mat4(0, -raio - 0.14, 0.14), R.tronco); for (let i = -2; i <= 2; i++) p(new I(0.09, 0), mat4(i * raio * 0.44, -raio + 0.02, 0.16, i), [R.flRosa, R.flBranca, R.flVermelha, R.flAmarela][(i + 2) % 4], true); }
    },
  };
  return k;
}

const MONTA = {
  // Tatu: toca cavada num barranco. Camadas de terra à mostra, capim por cima e as raízes de um toco velho segurando a porta
  toca(k) {
    const { q } = k;
    [[3.15, 3.3, 0.8, 0.2, R.barranco], [2.95, 3.1, 0.55, 0.85, R.terra], [2.85, 2.95, 0.4, 1.3, R.trilha], [2.7, 2.85, 0.6, 1.78, R.barranco]].forEach(([a, b, h, y, cor], i) => q(new C(a, b, h, 11), mat4(0, y, -0.2, i * 0.37), cor));
    k.telhado(() => q(new S(1, 12, 5, 0, 6.2832, 0, Math.PI / 2), mat4(0, 1.95, -0.2, 0.2, 3.05, 1.25, 3.05), R.capimSeco, R.capimVivo));
    for (let i = 0; i < 17; i++) { const t = i * 6.2832 / 17; q(new K(0.4, 0.75 + (i * 7 % 4) * 0.16, 4), mat4(Math.sin(t) * 2.88, 1.85, -0.2 + Math.cos(t) * 2.88, t, 1, -1, 0.35), R.capimSeco, i % 3 ? R.capimVivo : R.musgo); }
    for (let i = 0; i < 13; i++) { const t = i * 2.4 + 0.6, y = 0.3 + (i * 5 % 7) * 0.2; if (Math.cos(t) < 0.85) q(new I(0.2 + (i % 3) * 0.09, 0), mat4(Math.sin(t) * 2.95, y, -0.2 + Math.cos(t) * 2.95, i), i % 4 ? R.pedra : R.nuvemViva); }
    // toco velho lá em cima; as raízes descem pela frente e abraçam a entrada
    q(new C(0.62, 0.95, 1.5, 9), mat4(0.55, 3.45, 0.35, 0, 1, 1, 1, 0.05, -0.06), R.tronco); q(new C(0.55, 0.6, 0.08, 9), mat4(0.6, 4.2, 0.38, 0, 1, 1, 1, 0.05, -0.06), R.madeira); k.barra([1.0, 3.7, 0.3], [1.9, 4.6, 0.1], 0.18, 0.08, 6, R.tronco); q(new I(0.55, 1), mat4(2.1, 4.85, 0.1), R.copaSeca, R.copaViva);
    const raizes = [[[0.3, 3.1, 0.9], [-0.4, 2.75, 2.1], [-0.95, 2.1, 2.85], [-1.15, 1.1, 3.1], [-1.5, -0.1, 3.5]], [[0.8, 3.1, 0.9], [1.0, 2.6, 2.2], [1.1, 1.9, 2.9], [1.2, 0.9, 3.15], [1.7, -0.1, 3.5]], [[1.2, 3.0, 0.4], [2.1, 2.5, 1.2], [2.6, 1.5, 1.6], [3.1, -0.1, 1.9]], [[0.0, 3.1, 0.3], [-1.4, 2.7, 1.2], [-2.3, 1.7, 1.7], [-2.7, 0.8, 1.8], [-3.2, -0.1, 2.3]], [[0.4, 3.05, 0.95], [0.1, 2.6, 2.35], [0.5, 2.2, 2.95]]];
    for (const r of raizes) for (let i = 0; i + 1 < r.length; i++) k.barra(r[i], r[i + 1], 0.27 - i * 0.045, 0.23 - i * 0.045, 6, R.tronco);
    k.porta({ z: 2.95, prof: 1.5, parede: R.barranco }); for (const s of [-1, 1]) k.janela({ x: s * 2.05, y: 1.2, z: 1.95, ry: s * 0.78, raio: 0.34, moldura: R.tronco, flor: false });
    // saída dos fundos, monte de terra cavada com pá e carrinho de mão
    q(new T(0.62, 0.22, 5, 10), mat4(1.9, 0.55, -2.4, 2.45), R.terra); q(new C(0.62, 0.62, 0.3, 10), mat4(1.82, 0.55, -2.3, 2.45, 1, 1, 1, Math.PI / 2), R.preto);
    q(new K(0.95, 0.85, 8), mat4(-3.5, 0.3, 1.0), R.terra); q(new K(0.5, 0.5, 7), mat4(-3.9, 0.2, 1.7), R.trilhaBorda); k.barra([-3.5, 0.5, 1.0], [-3.8, 1.9, 0.85], 0.04, 0.04, 5, R.madeira); k.solido(-3.5, 1.0, 0.7, -0.2, 0.6, 'pedra');
    k.solido(0, -0.2, 2.95, -0.5, 1.95); k.solido(0, -0.2, 1.8, 1.9, 2.85); k.solido(0.55, 0.35, 0.7, 2.8, 4.2);
  },
  // Dona Tartaruga: casinha de pedra de rio com teto de junco, numa ilhota no meio de uma lagoinha. Entra-se pelo deque
  casco(k) {
    const { q } = k;
    q(new C(4.25, 4.25, 0.1, 18), mat4(0, 0.06, -0.3), R.gota); for (let i = 0; i < 26; i++) { const t = i * 6.2832 / 26; if (Math.cos(t) > 0.93) continue; q(new D(0.3 + (i * 7 % 4) * 0.07, 0), mat4(Math.sin(t) * 4.3, 0.08, -0.3 + Math.cos(t) * 4.3, i, 1.2, 0.7, 1), i % 3 ? R.pedra : R.rochedoClaro); }
    q(new C(2.45, 2.85, 0.5, 11), mat4(0, 0.1, 0), R.areia); q(new C(1.95, 2.15, 2.1, 11), mat4(0, 1.2, 0), R.rocha);
    for (let l = 0; l < 4; l++) for (let i = 0; i < 13; i++) { const t = (i + (l % 2) * 0.5) * 6.2832 / 13, r = 2.13 - l * 0.05; if (Math.cos(t) < 0.9) q(new S(0.34, 6, 4), mat4(Math.sin(t) * r, 0.5 + l * 0.48, Math.cos(t) * r, t, 1.35, 0.72, 0.45), [R.rochaAlta, R.nuvemViva, R.pedra, R.conchaCreme][(i * 3 + l) % 4]); }
    // telhado de junco em três camadas, com a franja solta e uma flor de lótus na ponta
    k.telhado(() => { for (const [y, a, b, h] of [[2.55, 1.9, 3.05, 1.0], [3.3, 1.15, 2.25, 1.0], [4.0, 0.2, 1.45, 1.1]]) q(new C(a, b, h, 14, 1, true), mat4(0, y, 0), R.palha); }); for (const [y, a, b, h] of [[2.55, 1.9, 3.05, 1.0], [3.3, 1.15, 2.25, 1.0], [4.0, 0.2, 1.45, 1.1]]) { for (let i = 0; i < 26; i++) { const t = i * 0.2417 + y, u = 0.2 + (i * 7 % 5) * 0.14, r = b + (a - b) * u + 0.03; q(fino(new B(0.07, 0.42 + (i % 3) * 0.12, 0.03)), mat4(Math.sin(t) * r, y - h / 2 + h * u, Math.cos(t) * r, t, 1, 1, 1, -Math.atan2(b - a, h)), i % 3 ? R.folhaSeca : R.casco); } for (let i = 0; i < 20; i++) { const t = i * 0.31416 + y; q(new K(0.24, 0.5, 4), mat4(Math.sin(t) * b * 0.97, y - h / 2 - 0.12, Math.cos(t) * b * 0.97, t, 1, -1, 0.4), i % 2 ? R.palha : R.casco); } }
    q(new C(2.95, 2.95, 0.05, 14), mat4(0, 2.12, 0), R.tronco); for (let i = 0; i < 6; i++) q(new K(0.17, 0.6, 5), mat4(0, 4.7, 0, i * 1.047).multiply(mat4(0, 0, 0.18, 0, 1, 1, 0.6, 0.55)), R.flRosa); q(new S(0.15, 6, 4), mat4(0, 4.72, 0), R.flAmarela);
    for (const [t, y] of [[0.8, 3.0], [2.6, 3.4], [4.4, 2.9]]) q(new I(0.55, 1), mat4(Math.sin(t) * 2.1, y, Math.cos(t) * 2.1, t, 1.2, 0.35, 1), R.musgo, R.capimVivo);
    // deque até a margem, com lanternas nas estacas
    for (let i = 0; i < 8; i++) q(new B(1.55, 0.1, 0.36), mat4((i % 2) * 0.05, 0.2, 2.5 + i * 0.39, 0, 1, 1, 1, 0, (i % 3 - 1) * 0.02), i % 3 ? R.madeira : R.cerca); for (const s of [-1, 1]) for (const z of [2.95, 5.0]) { q(new C(0.09, 0.11, 1.2, 6), mat4(s * 0.88, 0.45, z), R.tronco); if (z > 4) q(new THREE.OctahedronGeometry(0.17, 0), mat4(s * 0.88, 1.2, z), R.flAmarela); }
    // vitórias-régias, taboas e uma bica de bambu pingando
    for (const [x, z, r] of [[2.9, 1.6, 0.55], [3.3, -0.4, 0.42], [-3.2, -1.2, 0.6], [-2.6, -2.7, 0.4], [1.6, -3.4, 0.55], [2.5, 2.7, 0.35]]) { q(new C(r, r * 0.92, 0.06, 10, 1, false, 0.3, 5.7), mat4(x, 0.15, z, x), R.lirio); if (r > 0.5) { for (let i = 0; i < 5; i++) q(new K(0.09, 0.3, 4), mat4(x, 0.28, z, i * 1.257).multiply(mat4(0, 0, 0.1, 0, 1, 1, 1, 0.6)), R.flRosa); q(new S(0.07, 5, 3), mat4(x, 0.27, z), R.flAmarela); } }
    for (const [cx, cz] of [[3.5, -2.1], [-3.7, 0.8], [-0.6, -4.1]]) for (let i = 0; i < 6; i++) { const x = cx + Math.sin(i * 2.4) * 0.38, z = cz + Math.cos(i * 2.4) * 0.38, h = 1.5 + (i * 3 % 4) * 0.3; if (i % 2) taboaParada(q, mat4(x, 0, z, i, 1, 1, 1, 0.08), h, { e: 1.15 }); else k.barra([x, 0, z], [x + Math.sin(i * 2) * 0.6, h * 0.8, z + 0.2], 0.07, 0.01, 3, R.capimSeco, R.capimVivo); }
    k.barra([-2.0, 1.5, -1.1], [-3.0, 1.1, -1.7], 0.1, 0.1, 6, R.junco); q(new B(0.05, 1.0, 0.05), mat4(-3.0, 0.6, -1.7), R.brilho);
    k.porta({ z: 2.45, parede: R.rocha, moldura: R.junco }); for (const t of [0.95, -0.95, 2.5, -2.5]) k.janela({ x: Math.sin(t) * 2.2, y: 1.35, z: Math.cos(t) * 2.2, ry: t, raio: 0.36, moldura: R.madeira });
    k.solido(0, 0, 2.25, -0.5, 2.6); k.solido(0, 0, 1.3, 2.6, 3.4); k.solido(0, 0, 0.5, 3.4, 4.1);
  },
  // Dona Coruja: o oco de uma árvore muito antiga. Sacada iluminada lá no alto, galhos de verdade e luzinhas penduradas
  ninho(k) {
    const { q } = k; q(new C(1.45, 1.75, 3.4, 11), mat4(0, 4.9, 0), R.tronco); q(new C(1.75, 2.25, 3.4, 11), mat4(0, 1.55, 0), R.tronco); q(new C(1.2, 1.45, 1.2, 11), mat4(0, 7.1, 0), R.tronco);
    for (let i = 0; i < 9; i++) { const t = 0.5 + i * 0.66; if (Math.cos(t) < 0.85) { k.barra([Math.sin(t) * 1.5, 1.8, Math.cos(t) * 1.5], [Math.sin(t) * 2.5, 0.5, Math.cos(t) * 2.5], 0.55, 0.36, 6, R.tronco); k.barra([Math.sin(t) * 2.5, 0.5, Math.cos(t) * 2.5], [Math.sin(t + 0.15) * 3.6, -0.25, Math.cos(t + 0.15) * 3.6], 0.36, 0.1, 6, R.tronco); } }
    // galhos grossos e a copa em nuvens
    const galhos = [[2.9, 8.0, -0.4], [-2.8, 8.3, 0.2], [0.4, 9.0, -2.7], [0.3, 8.9, 1.6], [-1.8, 8.6, -2.2]]; for (const g of galhos) k.barra([g[0] * 0.25, 6.6, g[2] * 0.25], g, 0.55, 0.24, 7, R.tronco);
    for (const [x, y, z, r] of [[3.1, 8.7, -0.5, 1.7], [-3.0, 8.9, 0.1, 1.75], [0.4, 9.7, -2.8, 1.8], [0.3, 9.9, 1.0, 1.8], [-2.0, 9.4, -2.4, 1.5], [2.0, 9.8, -1.9, 1.5]]) q(new I(r, 1), mat4(x, y, z, x, 1.1, 0.72, 1.1), R.copaSeca, R.copaViva);
    // o oco: boca irregular de casca, luz quente dentro e uma sacadinha de galhos
    k.janela({ x: 0, y: 5.35, z: 1.62, raio: 0.85, fundo: 1.0, flor: false, cruz: false, moldura: R.tronco }); q(new T(0.95, 0.24, 5, 9), mat4(0, 5.35, 1.66, 0, 0.95, 1.12, 1), R.madeira); q(new THREE.CircleGeometry(0.62, 9), mat4(0, 5.3, 1.66, 0, 1.3), R.flAmarela);
    q(new C(1.35, 0.9, 0.28, 10, 1, false, -Math.PI / 2, Math.PI), mat4(0, 4.28, 1.45), R.madeira); for (const t of [-1.2, -0.6, 0, 0.6, 1.2]) q(new C(0.06, 0.06, 0.6, 5), mat4(Math.sin(t) * 1.25, 4.65, 1.45 + Math.cos(t) * 1.25), R.tronco); q(new T(1.25, 0.06, 4, 10, Math.PI), mat4(0, 4.95, 1.45, 0, 1, 1, 1, Math.PI / 2), R.tronco); for (const s of [-1, 1]) k.barra([s * 0.6, 3.2, 1.6], [s * 0.85, 4.2, 2.2], 0.14, 0.12, 5, R.tronco); k.solido(0, 2.0, 0.75, 4.0, 4.42, 'casa', { soApoio: true });
    k.porta({ z: 2.45, w: 1.05, h: 1.7, parede: R.tronco }); k.janela({ x: 1.72, y: 3.4, z: 0.75, ry: 1.16, raio: 0.32, flor: false }); k.janela({ x: -1.72, y: 2.7, z: 0.95, ry: -1.07, raio: 0.34 });
    // cogumelos-degrau dão a volta no tronco até o ninho e a sacada
    for (let i = 0; i < 9; i++) { const t = 1.6 + i * 0.36, y = 0.55 + i * 0.5, r = 2.5 - i * 0.05, x = Math.sin(t) * r, z = Math.cos(t) * r; q(new C(0.62, 0.42, 0.2, 9), mat4(x, y - 0.1, z), i % 2 ? R.chapeu : R.casco); q(new C(0.42, 0.5, 0.05, 9), mat4(x, y - 0.22, z), R.lamela); k.solido(x, z, 0.62, y - 0.3, y, 'cogumelo', { soApoio: true }); }
    k.barra([-1.2, 4.1, 0], [-2.7, 4.7, 0.2], 0.36, 0.24, 7, R.tronco); q(new C(1.05, 0.75, 0.3, 9), mat4(-2.7, 4.85, 0.2), R.folhaSeca); q(new T(0.8, 0.22, 4, 10), mat4(-2.7, 5.05, 0.2, 0, 1, 1, 1, Math.PI / 2), R.madeira); q(new I(0.5, 0), mat4(-2.7, 5.02, 0.2, 0, 1.2, 0.3, 1.2), R.palha); k.solido(-2.7, 0.2, 1.05, 4.6, 5.02, 'casa', { soApoio: true });
    // cipós com lanternas, musgo na sombra
    for (const [x, y, z, l] of [[2.7, 7.8, -0.4, 2.2], [-2.6, 8.1, 0.6, 1.5], [1.4, 8.2, 1.7, 1.4], [3.4, 8.1, 0.2, 1.2]]) { q(new B(0.04, l, 0.04), mat4(x, y - l / 2, z), R.musgo); q(new THREE.OctahedronGeometry(0.21, 0), mat4(x, y - l - 0.15, z), R.flAmarela); } for (const [t, y] of [[2.6, 1.2], [3.4, 2.4], [4.3, 0.8]]) q(new I(0.7, 1), mat4(Math.sin(t) * 1.9, y, Math.cos(t) * 1.9, t, 1, 1.1, 0.35), R.musgo, R.capimVivo);
    k.solido(0, 0, 2.0, -0.5, 7.4);
  },
  // Grilos: três casinhas de palha trançada debaixo de flores-sino, no meio de um capim gigante, com um fio de luzes
  pedra(k) {
    const { q } = k;
    const folha = (x, z, h, t, l, viva) => { let a = [x, -0.1, z]; const dx = Math.sin(t), dz = Math.cos(t); for (let i = 1; i <= 5; i++) { const u = i / 5, b = [x + dx * l * u * u, h * (u - 0.22 * u * u * u), z + dz * l * u * u], w = [0.3, 0.34, 0.28, 0.17, 0.01]; const A = V(...a), E = V(...b).sub(A), m = apontar(...A.clone().addScaledVector(E, 0.5).toArray(), E.x, E.y, E.z).multiply(mat4(0, 0, 0, t, 1, 1, 0.22)); q(new C(w[i - 1], i > 1 ? w[i - 2] : 0.22, E.length() * 1.03, 4), m, R.capimSeco, i > 3 ? R.capimVivo : viva); a = b; } };
    const casinha = (x, z, r, h, y0, petala, haste) => {
      if (y0) { q(new C(0.22, 0.34, y0 + 0.2, 7), mat4(x, y0 / 2 - 0.1, z), R.sebe); q(new C(r * 1.1, r * 0.5, 0.3, 9), mat4(x, y0 - 0.05, z), R.musgo, R.capimVivo); }
      q(new C(r * 0.92, r, h, 11), mat4(x, y0 + h / 2, z), R.palha); for (let i = 0; i < 4; i++) q(new T(r * (0.99 - i * 0.02), 0.06, 4, 11), mat4(x, y0 + 0.2 + i * h * 0.28, z, 0, 1, 1, 1, Math.PI / 2), i % 2 ? R.tabua : R.casco);
      // a flor virada para baixo é o telhado: gomos, pontas abertas e o cálice verde segurando na haste
      const Y = y0 + h; k.telhado(() => { q(new C(r * 0.5, r * 1.18, h * 0.62, 8, 1, true), mat4(x, Y + h * 0.2, z), petala); q(new S(r * 0.51, 8, 4, 0, 6.2832, 0, Math.PI / 2), mat4(x, Y + h * 0.5, z, 0, 1, 0.8, 1), petala); }); for (let i = 0; i < 8; i++) { const t = i * 0.7854; q(new K(r * 0.5, r * 0.75, 4), apontar(x + Math.sin(t) * r * 1.33, Y - h * 0.12, z + Math.cos(t) * r * 1.33, Math.sin(t), -0.25, Math.cos(t), 1, 1, 0.4), i % 2 ? petala : R.petala); }
      const topo = [x, Y + h * 0.5 + r * 0.38, z]; q(new K(r * 0.42, r * 0.5, 6), mat4(...topo), R.sebe); let a = topo; for (const b of haste) { k.barra(a, b, 0.11, 0.13, 6, R.sebe); a = b; }
    };
    casinha(0, 0, 1.55, 2.1, 0, R.botao, [[0.2, 4.6, -0.5], [0.1, 4.9, -1.4], [-0.3, 4.2, -2.2], [-0.5, 0, -2.5]]); casinha(-2.45, -0.7, 0.95, 1.35, 0.75, R.flAmarela, [[-2.6, 3.7, -1.1], [-2.9, 3.6, -1.8], [-3.0, 0, -2.1]]); casinha(2.4, -0.9, 0.9, 1.3, 1.5, R.chapeuNoite, [[2.6, 4.4, -1.3], [2.9, 4.2, -2.0], [3.0, 0, -2.3]]);
    k.porta({ z: 1.75, w: 1.05, h: 1.65, prof: 0.9, parede: R.palha, moldura: R.sebe }); k.janela({ x: -2.45, y: 1.5, z: 0.25, raio: 0.3, fundo: 0.4, moldura: R.tabua, flor: false }); k.janela({ x: 2.4, y: 2.25, z: 0.0, raio: 0.28, fundo: 0.4, moldura: R.tabua, flor: false }); for (const s of [-1, 1]) k.janela({ x: s * 1.18, y: 1.2, z: 1.0, ry: s * 0.87, raio: 0.26, fundo: 0.4, flor: false });
    for (let i = 0; i < 17; i++) { const t = 1.35 + i * 0.226, r = 2.7 + (i * 5 % 4) * 0.35; folha(Math.sin(t) * r, Math.cos(t) * r - 0.3, 3.8 + (i * 7 % 5) * 0.75, t + (i % 3 - 1) * 0.5, 1.0 + (i % 4) * 0.35, i % 2 ? R.capimVivo : R.musgo); }
    // orvalho e fio de luzinhas entre as três flores
    for (const [a, b] of [[[-2.45, 2.75, 0.3], [-0.2, 2.75, 1.7]], [[0.2, 2.75, 1.7], [2.4, 3.3, 0.2]]]) { let p = a; for (let i = 1; i <= 6; i++) { const u = i / 6, c = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.45, a[2] + (b[2] - a[2]) * u]; k.barra(p, c, 0.02, 0.02, 3, R.tronco); if (i < 6) q(new S(0.1, 6, 4), mat4(c[0], c[1] - 0.12, c[2]), i % 2 ? R.flAmarela : R.flVermelha); p = c; } }
    k.solido(0, 0, 1.55, -0.5, 2.15); k.solido(0, 0, 0.9, 2, 2.9); k.solido(-2.45, -0.7, 0.95, -0.5, 2.1); k.solido(-2.45, -0.7, 0.5, 2, 2.6); k.solido(2.4, -0.9, 0.9, -0.5, 2.8); k.solido(2.4, -0.9, 0.45, 2.7, 3.3);
    for (const [x, z, e, h] of [[3.1, 1.0, 0.6, 0.7], [-3.6, 0.9, 0.85, 1.15]]) { q(new D(e, 0), mat4(x, h - e * 0.8, z, x), R.pedra); q(new I(e * 0.7, 0), mat4(x, h - 0.1, z, 0, 1, 0.3, 1), R.musgo, R.capimVivo); k.solido(x, z, e * 0.9, -0.3, h, 'casa', { pedrinha: true }); }
  },
  // Dona Lesma: cantinho úmido de floresta. Cogumelos grandes grudados um no outro, musgo, samambaias e gotas de orvalho
  concha(k) {
    const { q } = k;
    const cogu = (x, z, r, h, c, cor, incl) => {
      const M = mat4(x, 0, z, 0, 1, 1, 1, 0, incl), p = (g, m, a, b) => q(g, M.clone().multiply(m), a, b); p(new C(r * 0.8, r * 1.12, h, 11), mat4(0, h / 2 - 0.15, 0), R.conchaCreme); p(new T(r * 0.98, r * 0.12, 4, 12), mat4(0, h * 0.66, 0, 0, 1, 1, 1.6, Math.PI / 2), R.lamela);
      k.telhado(() => p(new S(1, 14, 5, 0, 6.2832, 0, Math.PI / 2), mat4(0, h - 0.25, 0, 0, c, c * 0.68, c), cor)); p(new C(c * 0.99, r * 0.8, 0.4, 14, 1, true), mat4(0, h - 0.43, 0), R.lamela); for (let i = 0; i < 18; i++) { const t = i * 0.349; p(new B(0.05, 0.12, c - r), mat4(Math.sin(t) * (c + r) / 2, h - 0.46, Math.cos(t) * (c + r) / 2, t, 1, 1, 1, -0.32), R.tabua); }
      for (let i = 0; i < 13; i++) { const f = 0.3 + (i * 5 % 4) * 0.3, t = i * 2.4, n = [Math.sin(f) * Math.sin(t), Math.cos(f), Math.sin(f) * Math.cos(t)], e = (0.13 + (i % 3) * 0.05) * c * 0.7; q(new C(e * 0.75, e, 0.12, 8), M.clone().multiply(apontar(n[0] * c, h - 0.25 + n[1] * c * 0.68, n[2] * c, n[0], n[1] / 0.68, n[2])), R.flBranca); }
      // orvalho escorrendo da beirada
      for (let i = 0; i < 7; i++) { const t = i * 0.9 + x; p(new S(0.1, 6, 5), mat4(Math.sin(t) * c * 0.98, h - 0.42, Math.cos(t) * c * 0.98, 0, 1, 1.5, 1), R.brilho); }
    };
    cogu(0, 0, 1.75, 3.0, 3.15, R.botao, 0.03); cogu(-2.75, -0.7, 0.85, 1.9, 1.65, R.casco, 0.12); cogu(2.65, -1.0, 0.7, 2.45, 1.4, R.chapeu, -0.12); cogu(2.9, 1.25, 0.28, 1.0, 0.65, R.casco, -0.1); cogu(-3.4, 1.1, 0.24, 0.8, 0.55, R.botao, 0.12);
    // musgo no pé, samambaias enroladas
    for (let i = 0; i < 11; i++) { const t = 0.7 + i * 0.5, r = 2.0 + (i % 3) * 0.25; if (Math.cos(t) < 0.8) q(new I(0.62, 1), mat4(Math.sin(t) * r, 0.1, Math.cos(t) * r, i, 1.2, 0.5, 1), R.musgo, i % 2 ? R.capimVivo : R.musgo); }
    for (const [x, z, t0] of [[-1.9, 1.9, -0.6], [2.0, 2.1, 0.7], [0.3, -2.6, 3.1], [-3.6, -1.9, 4.2]]) for (let j = 0; j < 5; j++) { const t = t0 + (j - 2) * 0.62; let a = [x, 0, z]; for (let i = 1; i <= 6; i++) { const u = i / 6, b = [x + Math.sin(t) * 1.25 * u, 1.35 * Math.sin(u * 2.5), z + Math.cos(t) * 1.25 * u]; k.barra(a, b, 0.045, 0.035, 3, R.musgo); if (i > 1) q(new B(0.62 * (1.15 - u), 0.03, 0.16), mat4(...b, t, 1, 1, 1, 0.5), R.capimSeco, R.capimVivo); a = b; } }
    k.porta({ z: 2.0, w: 1.1, h: 1.6, prof: 0.9, parede: R.conchaCreme, moldura: R.botao }); for (const s of [-1, 1]) k.janela({ x: s * 1.35, y: 1.45, z: 1.0, ry: s * 0.93, raio: 0.32, moldura: R.tabua }); k.janela({ x: 0, y: 3.85, z: 2.2, rx: -0.55, raio: 0.36, fundo: 0.9, flor: false, moldura: R.conchaCreme }); k.janela({ x: -2.9, y: 0.95, z: 0.2, raio: 0.26, fundo: 0.5, flor: false });
    // pedras do caminho com o rastro brilhante dela
    for (let i = 0; i < 5; i++) { const x = Math.sin(i * 1.3) * 0.35, z = 3.0 + i * 0.62; q(new C(0.34, 0.38, 0.1, 7), mat4(x, 0.05, z, i), R.rochedoClaro); q(fino(new B(0.2, 0.02, 0.5)), mat4(x, 0.11, z, 0.3 * Math.cos(i * 1.3)), R.brilho); }
    k.solido(0, 0, 1.9, -0.5, 2.6); k.solido(0, 0, 2.7, 2.7, 3.55); k.solido(0, 0, 1.6, 3.5, 4.4); k.solido(-2.75, -0.7, 0.95, -0.5, 1.7); k.solido(2.65, -1.0, 0.8, -0.5, 2.2);
    // varal com as meias que sobraram
    for (const x of [-6.2, -3.9]) q(new B(0.09, 1.5, 0.09), mat4(x, 0.7, -2.6), R.madeira); q(new B(2.3, 0.03, 0.03), mat4(-5.05, 1.35, -2.6), R.preto); [R.flVermelha, R.gota, R.flAmarela, R.flBranca].forEach((c, i) => { q(new B(0.2, 0.36, 0.05), mat4(-5.85 + i * 0.52, 1.15, -2.6), c); q(new B(0.28, 0.11, 0.05), mat4(-5.8 + i * 0.52, 0.98, -2.6), c); });
  },
};
/** o Correio do Brejo, onde o carteiro começa o dia: chalé de tábuas sobre pedra, telhado de telhinhas, pórtico com relógio-carta e chaminé */
export function montarCorreio(pecas, col, x, z, ry, regiaoFn) {
  const k = kit(pecas, col, x, z, ry, regiaoFn), { q } = k, f = (g, m, a, b) => q(fino(g), m, a, b);
  // alicerce de pedra: a laje e uma fiada de pedras redondas em volta
  q(new B(4.6, 0.5, 3.5), mat4(0, 0.02, 0), R.rocha); q(new B(4.36, 0.34, 3.2), mat4(0, 0.4, 0), R.pedra);
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const lx = -2.1 + i * 0.6; if (s > 0 && Math.abs(lx) < 0.95) continue; q(new D(0.25 + (i * 7 % 3) * 0.04, 0), mat4(lx, 0.3, s * 1.62, i, 1.25, 0.8, 0.6), i % 3 ? R.rochedoClaro : R.pedra); } for (let i = 0; i < 5; i++) q(new D(0.25 + (i % 2) * 0.05, 0), mat4(s * 2.18, 0.3, -1.3 + i * 0.65, i * 2, 0.6, 0.8, 1.25), i % 2 ? R.rochedoClaro : R.pedra); }
  // paredes de tábua, esteios nos cantos e as duas empenas
  q(new B(4.1, 2.5, 2.96), mat4(0, 1.75, 0), R.madeira);
  { const e = new THREE.Shape(); e.moveTo(-1.6, 0); e.lineTo(1.6, 0); e.lineTo(0, 1.22); e.lineTo(-1.6, 0); q(extrai(e, 4.1), mat4(-2.05, 2.9, 0, Math.PI / 2), R.cerca); }
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) q(new B(0.24, 2.75, 0.24), mat4(sx * 2.02, 1.65, sz * 1.45), R.tronco);
    q(new B(0.14, 0.2, 3.1), mat4(sx * 2.07, 2.88, 0), R.tronco); q(new B(0.12, 1.1, 0.16), mat4(sx * 2.08, 3.4, 0), R.tronco); for (const sz of [-1, 1]) k.barra([sx * 2.08, 2.95, sz * 0.75], [sx * 2.08, 3.5, 0], 0.06, 0.06, 4, R.tronco);
  }
  for (const s of [-1, 1]) q(new B(4.1, 0.18, 0.12), mat4(0, 2.88, s * 1.5), R.tronco); q(new B(4.14, 0.12, 0.1), mat4(0, 0.62, -1.49), R.tronco);
  // telhado: duas águas que DESCEM da cumeeira para o beiral, com telhinhas em fiadas desencontradas
  const TOPO = 4.3, BEIRA = 2.18, QUEDA = 1.66, ANG = Math.atan2(QUEDA, BEIRA), COMP = Math.hypot(QUEDA, BEIRA), telha = (i, j) => [R.telhado, R.telhado, R.caixa, R.botao][(i * 5 + j * 3) % 4];
  k.telhado(() => { for (const s of [-1, 1]) {
    q(new B(4.95, 0.12, COMP), mat4(0, TOPO - QUEDA / 2, s * BEIRA / 2, 0, 1, 1, 1, s * ANG), R.tronco);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 9 + (j % 2); i++) {
      const u = (j + 0.5) / 6, lx = -2.52 + 0.28 + i * 0.56 - (j % 2) * 0.28, w = (j % 2) && (i === 0 || i === 9) ? 0.27 : 0.53, cx = (j % 2) && i === 0 ? lx + 0.13 : (j % 2) && i === 9 ? lx - 0.13 : lx;
      if (s > 0 && Math.abs(cx) < 0.95 && u > 0.34) continue;   // ali passa o telhadinho do pórtico
      q(new B(w, 0.09, 0.54), mat4(cx, TOPO - QUEDA * u + 0.11, s * (BEIRA * u + 0.05), 0, 1, 1, 1, s * (ANG - 0.1)), telha(i, j + (s > 0 ? 1 : 0)));
    }
    for (const sx of [-1, 1]) q(new B(0.12, 0.24, COMP + 0.12), mat4(sx * 2.54, TOPO - QUEDA / 2 + 0.03, s * BEIRA / 2, 0, 1, 1, 1, s * ANG), R.nuvemViva);   // tábua branca da empena
  } });
  for (let i = 0; i < 9; i++) q(new C(0.15, 0.15, 0.6, 6), mat4(-2.36 + i * 0.59, TOPO + 0.12, 0, 0, 1, 1, 1, 0, Math.PI / 2), i % 2 ? R.caixa : R.telhado);   // cumeeira
  for (const [lx, lz, r] of [[-1.75, -0.7, 0.5], [-1.2, -1.25, 0.36], [1.95, 1.2, 0.42], [-2.0, 1.45, 0.34]]) q(new I(r, 1), mat4(lx, TOPO - Math.abs(lz) * QUEDA / BEIRA + 0.14, lz, lx, 1.2, 0.3, 1, Math.sign(lz) * ANG), R.musgo, R.capimVivo);
  // pórtico: dois esteios, mãos-francesas e um telhadinho próprio, com a carta-relógio na empena
  q(new B(2.3, 0.3, 1.25), mat4(0, 0.12, 2.1), R.pedra); for (let i = 0; i < 5; i++) q(new B(0.42, 0.06, 1.2), mat4(-0.9 + i * 0.45, 0.3, 2.1), i % 2 ? R.cerca : R.madeira); q(new B(1.5, 0.16, 0.4), mat4(0, 0.05, 2.9), R.rochedoClaro);
  for (const s of [-1, 1]) { q(new B(0.17, 2.5, 0.17), mat4(s * 0.98, 1.55, 2.5), R.tronco); q(new B(0.27, 0.16, 0.27), mat4(s * 0.98, 0.4, 2.5), R.pedra); q(new B(0.25, 0.12, 0.25), mat4(s * 0.98, 2.72, 2.5), R.madeira); k.barra([s * 0.96, 2.2, 2.5], [s * 0.45, 2.78, 2.5], 0.05, 0.05, 4, R.tronco); q(new B(0.14, 0.16, 1.3), mat4(s * 0.98, 2.84, 1.9), R.tronco); const o = k.mundo(s * 0.98, 2.5); col.adicionar({ ...o, r: 0.13, base: k.y, topo: k.y + 2.7, tipo: 'poste' }); }
  q(new B(2.2, 0.18, 0.18), mat4(0, 2.86, 2.5), R.tronco);
  { const e = new THREE.Shape(); e.moveTo(-1.02, 0); e.lineTo(1.02, 0); e.lineTo(0, 0.98); e.lineTo(-1.02, 0); q(extrai(e, 1.9), mat4(0, 2.94, 0.58), R.cerca);
    const a = Math.atan2(1.1, 1.28), l = Math.hypot(1.1, 1.28);
    k.telhado(() => { for (const s of [-1, 1]) { q(new B(l, 0.1, 2.3), mat4(s * 0.64, 3.56, 1.62, 0, 1, 1, 1, 0, -s * a), R.tronco); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { const u = (j + 0.5) / 3; q(new B(0.62, 0.08, 0.45), mat4(s * (1.28 * u + 0.03), 4.11 - 1.1 * u + 0.1, 0.72 + i * 0.46, 0, 1, 1, 1, 0, -s * (a - 0.1)), telha(i + 2, j)); } q(new B(l + 0.1, 0.2, 0.1), mat4(s * 0.64, 3.58, 2.8, 0, 1, 1, 1, 0, -s * a), R.nuvemViva); } }); }
  for (let i = 0; i < 4; i++) q(new C(0.13, 0.13, 0.6, 6), mat4(0, 4.24, 0.85 + i * 0.57, 0, 1, 1, 1, Math.PI / 2), i % 2 ? R.telhado : R.caixa);
  // a placa: um envelope grande com lacre vermelho, pendurado na empena do pórtico
  q(new B(0.98, 0.62, 0.08), mat4(0, 3.32, 2.54), R.tronco); q(new B(0.86, 0.5, 0.08), mat4(0, 3.32, 2.57), R.nuvemViva); for (const s of [-1, 1]) q(new B(0.52, 0.045, 0.04), mat4(s * 0.2, 3.41, 2.62, 0, 1, 1, 1, 0, s * 0.46), R.pedra); q(new C(0.105, 0.105, 0.06, 8), mat4(0, 3.29, 2.63, 0, 1, 1, 1, Math.PI / 2), R.caixa);
  // porta em arco; de cada lado, uma janela com veneziana e floreira
  k.porta({ z: 1.52, prof: 0.4, w: 1.1, h: 1.85, parede: R.madeira, moldura: R.tronco, cor: R.sebe });
  for (const s of [-1, 1]) {
    const wx = s * 1.52; q(new B(0.78, 0.92, 0.1), mat4(wx, 1.72, 1.5), R.nuvemViva); q(new B(0.62, 0.76, 0.1), mat4(wx, 1.72, 1.52), R.janela); f(new B(0.05, 0.76, 0.12), mat4(wx, 1.72, 1.53), R.nuvemViva); f(new B(0.62, 0.05, 0.12), mat4(wx, 1.76, 1.53), R.nuvemViva);
    for (const v of [-1, 1]) { if (v * s < 0) continue; q(new B(0.16, 0.96, 0.07), mat4(wx + v * 0.47, 1.72, 1.54), R.sebe); for (let i = 0; i < 4; i++) f(new B(0.12, 0.03, 0.09), mat4(wx + v * 0.47, 1.4 + i * 0.21, 1.55), R.musgo); }
    q(new B(0.96, 0.2, 0.3), mat4(wx, 1.14, 1.64), R.tronco); for (let i = 0; i < 5; i++) { q(new I(0.13, 0), mat4(wx - 0.38 + i * 0.19, 1.28, 1.66 + (i % 2) * 0.04, i), R.musgo, R.capimVivo); f(new I(0.075, 0), mat4(wx - 0.36 + i * 0.18, 1.39, 1.7, i), [R.flRosa, R.flBranca, R.flAmarela, R.flVermelha][(i + (s > 0 ? 1 : 0)) % 4]); }
    k.janela({ x: s * 2.06, y: 1.75, z: 0.25, ry: s * Math.PI / 2, raio: 0.38, fundo: 0.3, moldura: R.tronco });
  }
  k.janela({ x: -0.9, y: 1.8, z: -1.5, ry: Math.PI, raio: 0.36, fundo: 0.3, moldura: R.tronco }); q(new B(0.9, 0.5, 0.12), mat4(0.95, 1.5, -1.5), R.tronco); q(new B(0.7, 0.08, 0.14), mat4(0.95, 1.55, -1.52), R.escuro); q(new B(0.3, 0.2, 0.05), mat4(1.0, 1.66, -1.58, 0, 1, 1, 1, 0, 0.12), R.nuvemViva);   // boca de cartas dos fundos
  // chaminé de pedra com chapéu, por onde sai a fumacinha do bule de café
  q(new B(0.62, 1.7, 0.62), mat4(1.4, 4.0, -0.75), R.rocha); for (let i = 0; i < 6; i++) q(new D(0.17, 0), mat4(1.4 + [-0.3, 0.3, -0.05, 0.31, -0.31, 0.1][i], 3.55 + i * 0.21, -0.75 + [0.2, -0.1, 0.32, 0.2, -0.15, 0.31][i], i, 1, 0.7, 1), i % 2 ? R.rochedoClaro : R.pedra); q(new B(0.8, 0.14, 0.8), mat4(1.4, 4.88, -0.75), R.pedra); q(new C(0.17, 0.2, 0.26, 7), mat4(1.4, 5.06, -0.75), R.tabua);
  // encomendas no pórtico, trepadeira na quina, canteiro de pedrinhas e a biruta em forma de carta
  for (const [lx, ly, lz, a, w, h, d, c, l] of [[-0.72, 0.52, 1.95, 0.2, 0.42, 0.4, 0.38, R.palha, R.caixa], [-0.68, 0.84, 1.95, -0.25, 0.32, 0.26, 0.3, R.madeira, R.gota], [0.78, 0.46, 2.0, -0.3, 0.32, 0.28, 0.36, R.palha, R.flAmarela]]) { q(new B(w, h, d), mat4(lx, ly, lz, a), c); f(new B(w + 0.02, h + 0.02, 0.06), mat4(lx, ly, lz, a), l); f(new B(0.06, h + 0.02, d + 0.02), mat4(lx, ly, lz, a), l); }
  for (let i = 0; i < 9; i++) q(new I(0.2 + (i % 3) * 0.05, 0), mat4(-2.12 + Math.sin(i * 1.7) * 0.12, 0.7 + i * 0.27, 1.42 + Math.cos(i * 2.1) * 0.14, i, 1, 0.8, 0.8), R.copaSeca, i % 2 ? R.copaViva : R.capimVivo); for (let i = 0; i < 4; i++) f(new I(0.08, 0), mat4(-2.2 + Math.sin(i * 2) * 0.1, 1.0 + i * 0.55, 1.64, i), i % 2 ? R.flRosa : R.flBranca);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const lx = s * (1.25 + i * 0.3); q(new D(0.11, 0), mat4(lx, 0.05, 2.1, i, 1, 0.8, 1), i % 2 ? R.pedra : R.rochedoClaro); if (i % 2 === 0) { q(new I(0.16, 0), mat4(lx + 0.12, 0.2, 1.9, i), R.musgo, R.capimVivo); f(new I(0.08, 0), mat4(lx + 0.12, 0.36, 1.93, i), i ? R.flAmarela : R.flRosa); } }
  q(new C(0.03, 0.04, 0.9, 5), mat4(-1.55, TOPO + 0.55, 0), R.escuro); q(new B(0.5, 0.3, 0.05), mat4(-1.5, TOPO + 1.05, 0, 0.5), R.nuvemViva); f(new B(0.1, 0.1, 0.07), mat4(-1.5, TOPO + 1.04, 0, 0.5, 1, 1, 1, 0, 0.78), R.caixa); q(new K(0.1, 0.22, 4), mat4(-1.17, TOPO + 1.05, -0.18, 0.5, 1, 1, 0.5, 0, -Math.PI / 2), R.bandeira);
  // varal de luzinhas no beiral do pórtico
  for (let i = 0; i <= 8; i++) { const u = i / 8, lx = -1.05 + u * 2.1; f(new THREE.OctahedronGeometry(0.065, 0), mat4(lx, 2.72 - Math.sin(u * Math.PI * 2) ** 2 * 0.12, 2.66), [R.flAmarela, R.flVermelha, R.lirio][i % 3]); }
  // corpo e telhado: os degraus de colisão acompanham as duas águas (dá para subir até a cumeeira)
  for (const s of [-1, 1]) k.solido(s * 1.2, 0, 1.55, -0.3, 2.95, 'correio'); for (let i = 0; i < 5; i++) { const lx = -2 + i; k.solido(lx, 0, 1.0, 2.9, 3.62, 'correio'); k.solido(lx, 0, 0.55, 3.6, 3.95, 'correio'); }
  return k;
}
/** meia largura de cada casa (m): quintal, caixa de correio e trilha se arrumam por ela */
export const RAIO_CASA = { concha: 3.3, toca: 3.0, casco: 4.4, pedra: 3.3, ninho: 2.3 };
export function montarCasa(pecas, col, c, ry, regiaoFn) { const p0 = []; MONTA[c.tipo](kit(p0, col, c.x, c.z, ry, regiaoFn)); pecas.push(...p0); }
