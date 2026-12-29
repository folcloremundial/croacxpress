// As casas do carteiro (nomes, preços e cores em catalogo.js, MORADIAS). Aqui só o desenho de cada fachada e os enfeites de parede
// de cada quarto; a colisão, a porta, o tamanho da sala e os móveis são os mesmos em todas, então trocar de casa não muda o jogo.
// Cada fachada entra numa malha só, junto com o que é comum (caixa de correio, placa, vasos). Casa nova: uma função em FORA com o
// mesmo nome da entrada do catálogo. b = construtor de casa.js; F(x, y, z) = ponto visto da porta (z para fora); M = giro da porta
import * as THREE from 'three';

export const FORA = {
  // cogumelo de dois andares: caule grosso, chapéu vermelho de bolinhas, janelinha no sótão e um cogumelo menor de chaminé
  cogumelo(b, F, M, U) {
    b.cil([0, -0.3, 0], 2.22, 2.75, 20, 7, 6, [15, 9], U.RAIOS(0, 0, 22, 0.13), 1.86); b.cil([0, 1.12, 0], 2.09, 0.1, 20, 15, 4, null, null, 2.07);
    b.cil([0, 2.05, 0], 1.9, 0.42, 20, 15, 9, [4, 2], U.RAIOS(0, 0, 40, 0.16), 2.95);   // lamelas embaixo do chapéu
    b.esfera([0, 2.4, 0], 3.05, 22, 7, [1, 0.66, 1], 8, 2, [7, 6], U.PINTAS(1.15, 0.36, 3, 0.42), true); b.cil([0, 2.33, 0], 3.0, 0.12, 22, 7, 15, null, null, 3.07);
    b.cil(F(1.25, 3.5, -0.75), 0.24, 1.0, 9, 7, 6, [15, 9], U.RAIOS(0, 0, 9, 0.12), 0.2); b.esfera(F(1.25, 4.4, -0.75), 0.6, 10, 4, [1, 0.7, 1], 9, 4, [7, 15], U.PINTAS(0.34, 0.1, 5, 0.4), true); b.cil(F(1.25, 4.36, -0.75), 0.3, 0.06, 10, 15, 4, null, null, 0.6);
    b.caixa(F(0, 3.1, 2.12), [1.1, 0.95, 0.9], 15, 4, [4, 2], U.LISTRAS(0, 6, 0.08), 'normal', M); for (const s of [-1, 1]) b.caixa(F(s * 0.33, 3.72, 2.2), [0.86, 0.12, 1.12], 8, 2, null, null, 'normal', U.vezes(M, U.ROT.z(-s * 0.7)));   // sótão
    U.redonda(b, F, M, 0, 3.12, 2.58, 0.3, 10, 9); for (const a of [-0.62, 0.62]) U.janela(b, a, 1.38, 2.08, 0.33, 12, 13, [15, 4], [8, 2]);
    U.porta(b, F, M, 2.02, [4, 2, 2, 0], [8, 2]);
    for (let k = 0; k < 7; k++) { const a = 1.35 + k * 0.42, y = 0.35 + k * 0.23, r = 2.08; b.cil([Math.sin(a + U.fr) * r, y, Math.cos(a + U.fr) * r], 0.34, 0.09, 8, k % 2 ? 9 : 10, 4, null, null, 0.24); }   // orelhas-de-pau subindo o caule
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; b.esfera([Math.sin(a) * 2.78, 2.12 - (k % 2) * 0.07, Math.cos(a) * 2.78], 0.075, 5, 3, [1, 1.25, 1], k % 2 ? 10 : 7, k % 2 ? 10 : 7, null, null, false, 'chapado'); }   // luzinhas na aba
    for (const [x, z, h, c] of [[-1.75, 1.6, 0.42, 8], [-2.02, 1.2, 0.28, 9], [1.72, 1.65, 0.34, 14]]) { b.cil(F(x, 0, z), 0.07, h, 6, 7, 6); b.esfera(F(x, h, z), 0.2, 7, 3, [1, 0.75, 1], c, 2, [7, 6], U.PINTAS(0.13, 0.04, h, 0.3), true); }
  },
  // bule de chá: louça branca de flor azul, bico, alça, tampa com pegador, pires no chão e um saquinho de chá na janela
  bule(b, F, M, U) {
    b.cil([0, -0.12, 0], 2.0, 0.2, 24, 7, 6, null, null, 2.42); b.cil([0, 0.08, 0], 2.42, 0.03, 24, 12, 1, null, null, 2.42);
    b.esfera([0, 1.32, 0], 2.3, 24, 11, [1, 0.67, 1], 7, 6, [12, 13], U.PINTAS(0.62, 0.17, 6, 0.48)); for (const [y, r] of [[0.55, 2.0], [2.12, 1.98]]) b.cil([0, y, 0], r, 0.11, 24, 12, 1, null, null, r);
    b.cil([0, 2.55, 0], 1.34, 0.13, 20, 10, 9, null, null, 1.34); b.esfera([0, 2.66, 0], 1.28, 20, 5, [1, 0.58, 1], 12, 1, [7, 6], U.RAIOS(0, 0, 12, 0.07), true); b.cil([0, 3.36, 0], 0.13, 0.16, 8, 10, 9); b.esfera([0, 3.66, 0], 0.27, 9, 6, [1, 0.9, 1], 10, 9);
    // bico à direita da porta e alça à esquerda: gomos encaixados numa curva
    const cano = (pts, l, m) => { for (let k = 0; k + 1 < pts.length; k++) { const [ax, ay, ra] = pts[k], [bx, by, rb] = pts[k + 1], h = Math.hypot(bx - ax, by - ay); b.cil(F(ax, ay, 0), ra, h, 10, l, m, null, null, rb, 'normal', U.vezes(M, U.ROT.z(-Math.atan2(bx - ax, by - ay)))); b.esfera(F(bx, by, 0), rb, 8, 5, [1, 1, 1], l, m); } };
    cano([[1.95, 1.0, 0.5], [2.6, 1.45, 0.36], [2.95, 2.1, 0.27], [3.3, 2.62, 0.24]], 7, 6); b.cil(F(3.28, 2.58, 0), 0.24, 0.13, 10, 12, 1, null, null, 0.31, 'normal', U.vezes(M, U.ROT.z(-0.6)));
    cano([[-1.95, 2.15, 0.17], [-2.65, 2.42, 0.17], [-3.05, 1.95, 0.17], [-3.0, 1.35, 0.17], [-2.6, 0.95, 0.17], [-2.05, 0.85, 0.17]], 12, 1);
    for (const [x, y, r] of [[3.52, 3.05, 0.17], [3.7, 3.42, 0.24], [3.5, 3.88, 0.3], [3.74, 4.32, 0.2]]) b.esfera(F(x, y, 0), r, 7, 5, [1, 0.85, 1], 7, 6);   // fumacinha: apita às cinco
    for (const a of [-0.62, 0.62]) U.janela(b, a, 1.42, 2.27, 0.34, 10, 9, [12, 1], [7, 6]); U.porta(b, F, M, 2.12, [12, 1, 7, 6], [10, 9]);
    b.caixa(F(-1.98, 1.62, 1.36), [0.02, 0.62, 0.02], 7, 6); b.caixa(F(-2.0, 1.2, 1.4), [0.3, 0.36, 0.08], 15, 9, [8, 2], U.PINTAS(0.2, 0.06, 2, 0.4), 'normal', M);   // saquinho de chá
    b.caixa(F(2.05, 0.22, 1.5), [0.34, 0.26, 0.34], 7, 6, null, null, 'chapado', M); b.caixa(F(2.3, 0.2, 1.22), [0.26, 0.22, 0.26], 7, 6, null, null, 'normal', M);   // torrões de açúcar no pires
  },
  // observatório: torre azul-noite com estrelas, cúpula que abre, luneta dourada e um planeta de anel no alto
  observatorio(b, F, M, U) {
    b.cil([0, -0.3, 0], 2.24, 0.55, 20, 13, 5, [6, 13], U.RAIOS(0, 0, 20, 0.07), 2.2); b.cil([0, 0.2, 0], 2.12, 2.2, 20, 13, 1, [10, 9], U.PINTAS(0.5, 0.05, 9, 0.35), 2.06); for (let k = 0; k < 8; k++) { const a = U.fr + 0.393 + k * 0.785; b.caixa([Math.sin(a) * 2.12, 1.3, Math.cos(a) * 2.12], [0.17, 2.2, 0.17], 10, 9, null, null, 'normal', U.ROT.y(a)); }
    b.cil([0, 2.3, 0], 2.42, 0.2, 24, 10, 9, null, null, 2.42); b.cil([0, 2.5, 0], 2.3, 0.14, 24, 9, 4, null, null, 2.3); for (let k = 0; k < 16; k++) { const a = k * 0.3927; b.esfera([Math.sin(a) * 2.42, 2.4, Math.cos(a) * 2.42], 0.06, 5, 3, [1, 1, 1], 7, 6); }
    b.esfera([0, 2.62, 0], 2.2, 24, 8, [1, 0.92, 1], 6, 13, [13, 5], U.RAIOS(0, 0, 16, 0.05), true);
    // fenda da cúpula: gomos escuros com estrelas, de frente até o alto, com trilho dourado dos dois lados
    for (let k = 0; k < 7; k++) { const e = 0.2 + k * 0.2, y = 2.62 + Math.sin(e) * 2.03, z = Math.cos(e) * 2.21, G = U.vezes(M, U.ROT.x(-e)); b.caixa(F(0, y, z), [0.92, 0.47, 0.06], 1, 0, [10, 7], U.PINTAS(0.24, 0.035, k, 0.4), 'normal', G); for (const s of [-1, 1]) b.caixa(F(s * 0.5, y, z + 0.02), [0.1, 0.48, 0.12], 10, 9, null, null, 'normal', G); }
    const L = U.vezes(M, U.ROT.x(0.86)), p = (d) => F(0, 3.35 + d * Math.cos(0.86), 1.15 + d * Math.sin(0.86)); b.cil(p(0), 0.24, 1.25, 12, 10, 9, null, null, 0.27, 'normal', L); b.cil(p(1.2), 0.33, 0.6, 12, 9, 4, null, null, 0.36, 'normal', L); b.cil(p(1.78), 0.41, 0.14, 12, 10, 9, null, null, 0.41, 'normal', L); b.cil(p(1.9), 0.33, 0.04, 12, 12, 12, [7, 7], U.PINTAS(0.2, 0.05, 2, 0.6), 0.33, 'chapado', L);
    b.cil(F(0, 4.55, -0.5), 0.05, 0.75, 5, 9, 4); b.esfera(F(0, 5.5, -0.5), 0.34, 10, 7, [1, 1, 1], 14, 2, [15, 9], U.LISTRAS(1, 3.2, 0.2)); const an = U.vezes(M, U.ROT.z(0.4)); for (const [r, c, d] of [[0.62, 10, 9], [0.52, 7, 6]]) b.cil(F(0, 5.5, -0.5), r, 0.035, 16, c, d, null, null, r, 'normal', an);
    for (const a of [-0.62, 0.62]) U.janela(b, a, 1.38, 2.15, 0.34, 10, 9, [10, 9], [2, 1]); U.porta(b, F, M, 2.1, [2, 1, 13, 1], [10, 9]);
    for (const s of [-1, 1]) { b.cil(F(s * 0.78, 0, 2.62), 0.05, 0.95, 5, 10, 9); b.esfera(F(s * 0.78, 1.08, 2.62), 0.15, 8, 5, [1, 1, 1], s > 0 ? 10 : 12, s > 0 ? 10 : 12, [7, 7], U.PINTAS(0.12, 0.03, s, 0.5), false, 'chapado'); }   // dois lampiões-astro
  },
};
/** ajudantes das fachadas: padrões de casa.js e as peças que se repetem */
export function ferramentas(T, fr) {
  const U = { ...T, fr, vezes: (a, b) => new THREE.Matrix4().multiplyMatrices(a, b) };
  const emVolta = (a, r) => (x, y, z) => { const t = a + fr, c = Math.cos(t), s = Math.sin(t); return [Math.sin(t) * r + x * c + z * s, y, Math.cos(t) * r - x * s + z * c]; };
  /** janela redonda com luz dentro, moldura, cruzeta e floreira; a = ângulo a partir da porta */
  U.janela = (b, a, y, r, raio, luz, som, moldura, floreira) => { const P = emVolta(a, r), G = T.ROT.y(a + fr), D = U.vezes(G, T.ROT.x(Math.PI / 2)); b.cil(P(0, y, -0.12), raio + 0.09, 0.2, 12, ...moldura, null, null, raio + 0.09, 'normal', D); b.cil(P(0, y, 0.09), raio, 0.02, 12, luz, som, [7, 7], T.PINTAS(0.3, 0.05, a, 0.6), raio, 'normal', D); b.caixa(P(0, y, 0.12), [0.06, raio * 2, 0.04], ...moldura, null, null, 'normal', G); b.caixa(P(0, y, 0.12), [raio * 2, 0.06, 0.04], ...moldura, null, null, 'normal', G);
    b.caixa(P(0, y - raio - 0.17, 0.08), [raio * 2.2, 0.17, 0.26], ...floreira, null, null, 'normal', G); for (let k = 0; k < 4; k++) b.esfera(P((k - 1.5) * raio * 0.52, y - raio - 0.03, 0.1), 0.085, 5, 3, [1, 1, 1], [8, 10, 7, 14][k], [2, 9, 6, 8][k]); };
  U.redonda = (b, F, M, x, y, z, raio, luz, som) => { const D = U.vezes(M, T.ROT.x(Math.PI / 2)); b.cil(F(x, y, z - 0.03), raio + 0.07, 0.05, 10, 4, 2, null, null, raio + 0.07, 'normal', D); b.cil(F(x, y, z), raio, 0.04, 10, luz, som, null, null, raio, 'chapado', D); for (const s of [[0.05, raio * 2, 0.04], [raio * 2, 0.05, 0.04]]) b.caixa(F(x, y, z + 0.05), s, 4, 2, null, null, 'normal', M); };
  /** porta de arco (no mesmo lugar e tamanho da casinha de pedra), com batente, ferragem e degrau */
  U.porta = (b, F, M, r, [l, s, l2, s2], [fl, fs]) => { const D = U.vezes(M, T.ROT.x(Math.PI / 2)), z = r + 0.06; b.caixa(F(0, 0.72, z - 0.22), [1.22, 1.56, 0.46], fl, fs, null, null, 'normal', M); b.cil(F(0, 1.5, z - 0.45), 0.61, 0.46, 12, fl, fs, null, null, 0.61, 'normal', D, 0, Math.PI); b.caixa(F(0, 0.75, z), [0.95, 1.5, 0.1], l, s, [l2, s2], T.LISTRAS(0, 7, 0.08), 'normal', M); b.cil(F(0, 1.5, z - 0.05), 0.475, 0.1, 12, l, s, null, null, 0.475, 'normal', D, 0, Math.PI);
    b.esfera(F(0.3, 0.75, z + 0.1), 0.065, 6, 4, [1, 1, 1], 10, 9); b.cil(F(0, 1.55, z + 0.04), 0.19, 0.04, 10, 10, 9, null, null, 0.19, 'chapado', D); for (const yy of [0.35, 1.2]) b.caixa(F(-0.27, yy, z + 0.07), [0.38, 0.07, 0.03], fl, fs, null, null, 'normal', M); b.caixa(F(0, 0.06, 2.45), [1.3, 0.12, 0.6], 6, 5, [7, 6], T.XADREZ(0.15), 'normal', M); };
  return U;
}
/** enfeites de parede de cada quarto (no alto ou rentes à parede do fundo: não tomam lugar de móvel). fz = face da parede do fundo */
export const DENTRO = {
  cogumelos(b, U, w, fz, H) { for (const [x, y, r, c, d] of [[-2.35, 2.35, 0.32, 8, 2], [-1.85, 2.1, 0.22, 9, 4], [2.55, 2.3, 0.3, 14, 2], [2.1, 2.62, 0.18, 8, 2]]) { b.cil([x, y - 0.24, fz + 0.16], r * 0.32, 0.26, 7, 7, 6); b.esfera([x, y, fz + 0.18], r, 10, 4, [1, 0.7, 0.8], c, d, [7, 6], U.PINTAS(0.2, 0.06, x, 0.35), true); b.cil([x, y - 0.03, fz + 0.18], r * 0.4, 0.04, 10, 15, 4, null, null, r * 0.95); }
    for (let k = 0; k < 13; k++) { const u = k / 12, x = (u - 0.5) * (w - 0.6), y = H - 0.18 - Math.sin(((u * 3) % 1) * Math.PI) * 0.22; b.esfera([x, y, fz + 0.12], 0.06, 5, 4, [1, 1.3, 1], k % 2 ? 10 : 7, k % 2 ? 10 : 7, null, null, false, 'chapado'); } },
  louca(b, U, w, fz, H) { for (const [x, l] of [[-1.75, 1.7], [2.35, 0.95]]) { b.caixa([x, 2.0, fz + 0.14], [l, 0.07, 0.3], 10, 9); for (let k = 0, n = Math.round(l / 0.4); k < n; k++) { const q = x - l / 2 + (k + 0.5) * l / n; if (k % 2) { b.cil([q, 2.24, fz + 0.06], 0.2, 0.03, 12, 7, 6, [12, 13], U.PINTAS(0.12, 0.035, k, 0.4), 0.2, 'normal', U.ROT.x(Math.PI / 2 - 0.15)); } else { b.cil([q, 2.04, fz + 0.15], 0.09, 0.17, 9, k % 4 ? 12 : 7, k % 4 ? 1 : 6, null, null, 0.13); b.caixa([q + 0.16, 2.13, fz + 0.15], [0.05, 0.1, 0.03], 7, 6); } } for (const s of [-1, 1]) b.caixa([x + s * l * 0.4, 1.92, fz + 0.1], [0.06, 0.14, 0.2], 10, 9); }
    b.cil([-0.35, 2.55, fz + 0.05], 0.26, 0.05, 14, 7, 6, null, null, 0.26, 'normal', U.ROT.x(Math.PI / 2)); b.caixa([-0.35, 2.62, fz + 0.12], [0.03, 0.17, 0.02], 1, 0); b.caixa([-0.4, 2.5, fz + 0.12], [0.03, 0.12, 0.02], 8, 2, null, null, 'normal', U.ROT.z(-0.52)); },   // relógio parado nas cinco
  planetas(b, U, w, fz, H) { for (const [x, y, z, r, c, d, e] of [[-2.6, 2.35, 0.5, 0.24, 9, 4, 0], [-1.75, 2.62, 0.35, 0.15, 12, 1, 0], [-0.75, 2.3, 0.45, 0.3, 14, 2, 1], [2.35, 2.5, 0.45, 0.2, 11, 3, 0], [3.0, 2.2, 0.35, 0.13, 8, 2, 0]]) { if (Math.abs(x) > w / 2 - 0.3) continue; b.cil([x, y, fz + z], 0.008, H - y, 3, 7, 6); b.esfera([x, y, fz + z], r, 10, 7, [1, 1, 1], c, d, [7, 6], U.LISTRAS(1, 5, 0.14, 0.05)); if (e) b.cil([x, y, fz + z], r * 1.7, 0.025, 16, 10, 9, null, null, r * 1.7, 'normal', U.ROT.z(0.35)); }
    b.caixa([-1.7, 1.7, fz + 0.03], [1.0, 0.62, 0.04], 1, 0, [10, 7], U.PINTAS(0.17, 0.03, 3, 0.5)); for (const s of [-1, 1]) { b.caixa([-1.7, 1.7 + s * 0.33, fz + 0.05], [1.08, 0.05, 0.06], 10, 9); b.caixa([-1.7 + s * 0.52, 1.7, fz + 0.05], [0.05, 0.7, 0.06], 10, 9); } },   // mapa do céu
};
