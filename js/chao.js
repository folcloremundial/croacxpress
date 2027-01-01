// Chão pintado: um mapa de pixels grandes (12,5 cm) por área, com só índices da paleta PICO-8. Cada pixel guarda quatro
// pares [luz, sombra]: seco e vivo, de perto (com pintas, traços e pedrinhas) e de longe (só as manchas grandes). A placa
// de vídeo faz uma leitura por pixel de tela, no lugar das contas de ruído que fazia antes: mais desenho, mesmo custo.
import * as THREE from 'three';
import { rng } from './geo.js';

export const PX = 8;   // pixels por metro
const TN = 256, TAB = new Float32Array(TN * TN); { const r = rng(4021); for (let i = 0; i < TAB.length; i++) TAB[i] = r(); }
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** acaso por pixel inteiro (0 a 1); k = outra sorte para o mesmo pixel */
export const acaso = (i, j, k = 0) => TAB[((j + k * 37) & 255) * TN + ((i + k * 91) & 255)];
/** ruído suave (0 a 1) */
export function ruido(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = acaso(i, j), b = acaso(i + 1, j), c = acaso(i, j + 1), d = acaso(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const bayer = (i, j) => (BAY[(i & 3) + (j & 3) * 4] + 0.5) / 16;
/** passagem pontilhada: verdadeiro mais vezes quanto mais perto de b (0 em a, sempre em b) */
const passa = (v, a, b, i, j) => bayer(i, j) * 0.7 + acaso(i, j, 5) * 0.3 < (v - a) / (b - a);
const par = (l, s) => (l << 4) | s;

// pares [luz, sombra]
const MATO = par(3, 1), SOL = par(11, 3), FUNDO = par(1, 1), PALHA = par(9, 4), TERRA = par(4, 2), CLARA = par(15, 4), BARRO = par(2, 1),
  PEDRA = par(13, 5), PEDRAL = par(6, 13), CINZA = par(5, 1), BRILHO = par(12, 13), NOITE = par(1, 0), BREU = par(0, 0), NOITE_MATO = par(3, 0), NOITE_ROXO = par(2, 1);
const ESCURO = [0, 0, 1, 1, 2, 1, 13, 6, 2, 4, 9, 3, 1, 5, 2, 4];   // um tom abaixo de cada cor
const escurece = (p) => { const s = p & 15; return par(s, ESCURO[s]); };

/** traços de capim: colunas de 2 ou 3 pixels, espalhadas (0 = não tem; senão a sorte do traço) */
function traco(i, j, dens) { const c = (j + ((acaso(i, 7, 3) * 3) | 0)) / 3 | 0, h = acaso(i, c, 2); return h < dens ? h / dens : 0; }
/** pedrinha pintada: 0 nada, 1 luz, 2 corpo, 3 sombra embaixo (uma por quadrado de 6 pixels, no máximo) */
function pedrinha(i, j, dens) {
  const ci = Math.floor(i / 6), cj = Math.floor(j / 6); if (acaso(ci, cj, 8) > dens) return 0;
  const g = acaso(ci, cj, 9) > 0.55 ? 2 : 1, x = i - ci * 6 - ((acaso(ci, cj, 10) * (5 - g)) | 0), y = j - cj * 6 - ((acaso(ci, cj, 11) * (4 - g)) | 0);
  if (x < 0 || x > g || y < 0 || y > g) return x >= 0 && x <= g && y === g + 1 ? 3 : 0;
  if (g === 2 && (x === 0 || x === 2) && (y === 0 || y === 2)) return y === 2 ? 3 : 0;
  return y === 0 || (x === 0 && y < g) ? 1 : 2;
}
const _o = new Uint8Array(4);   // seco perto, vivo perto, seco longe, vivo longe
const por = (sp, vp, sl = sp, vl = vp) => { _o[0] = sp; _o[1] = vp; _o[2] = sl; _o[3] = vl; return _o; };

/** mato do vale: musgo, mato fechado e retalhos de sol; seco, palha e terra rachada */
function mato(x, z, i, j) {
  const m = ruido(x * 0.19 + 3, z * 0.19) * 0.62 + ruido(x * 0.55, z * 0.55 + 9) * 0.38, t = traco(i, j, 0.5) , a = acaso(i, j);
  // vivo: o mato fechado (verde escuro) manda; o claro, que é o do sapo, entra em moitas de fios que engrossam aos poucos,
  // com uma mancha larga por baixo, para um canto do campo nunca ser igual ao outro
  const g = ruido(x * 0.061 + 70, z * 0.061 + 31), tufo = ruido(x * 1.5 + 5, z * 1.1), cob = Math.max(0.075, (m - 0.4) * 0.95 + (g - 0.5) * 0.42) * (0.35 + 1.3 * tufo);
  let v = MATO;
  if (t && t < cob) v = SOL; else if (a < 0.015 + Math.max(0, 0.42 - m) * 0.9 * (1.4 - g)) v = FUNDO;
  const falha = ruido(x * 0.8 + 40, z * 0.8); if (falha > 0.86 && passa(falha, 0.86, 0.96, i, j)) v = a < 0.12 ? CLARA : TERRA;   // falhas de terra
  // seco
  let s = m > 0.62 ? (passa(m, 0.62, 0.74, i, j) ? PALHA : MATO) : m < 0.34 ? (passa(-m, -0.34, -0.22, i, j) ? TERRA : MATO) : MATO;
  if (t && t < 0.4) s = s === PALHA ? TERRA : s === TERRA ? CLARA : t < 0.2 ? PALHA : TERRA;
  return por(s, v, m > 0.68 ? PALHA : m < 0.28 ? TERRA : MATO, m > 0.65 ? SOL : MATO);
}
/** trilha gasta por cima do que já está em _o; d = distância do meio (m), já com a borda torta */
function trilha(d, i, j, noite) {
  if (d > 1.12) return;
  const claro = noite ? NOITE_ROXO : CLARA, meio = noite ? par(1, 1) : TERRA, sujo = noite ? par(13, 1) : PALHA;
  if (d > 0.84 && passa(d, 0.84, 1.12, i, j)) return;
  let c = d < 0.36 || (d < 0.62 && !passa(d, 0.36, 0.62, i, j)) ? claro : meio; const base = d < 0.5 ? claro : meio, a = acaso(i, j, 6);
  if (c === claro) { if (acaso(i >> 1, j, 12) < 0.07) c = meio; else if (a < 0.025) c = sujo; } else if (a < 0.08) c = noite ? NOITE_ROXO : BARRO;
  const p = pedrinha(i, j, d < 0.3 ? 0.16 : 0.42); if (p) c = p === 1 ? (noite ? PEDRA : PEDRAL) : p === 2 ? (noite ? CINZA : PEDRA) : noite ? BREU : BARRO;
  _o[0] = _o[1] = c; _o[2] = _o[3] = base;
}
/** beira d'água por cima de _o; m = metros para fora do leito (negativo = leito) */
function margem(m, i, j) {
  if (m > 1.25) return;
  const a = acaso(i, j, 13), p = pedrinha(i + 3, j + 1, m < 0 ? 0.5 : 0.22);
  if (m < 0) {   // leito: cascalho; seco, rachado
    const racha = acaso(i >> 2, j, 14) < 0.12 || acaso(i, j >> 2, 15) < 0.12;
    por(p === 1 ? PEDRAL : p === 2 ? PEDRA : racha ? par(1, 0) : CINZA, p === 1 ? PEDRAL : p === 3 ? CINZA : a < 0.05 ? BRILHO : p === 2 ? CINZA : PEDRA, CINZA, PEDRA); return;
  }
  if (m > 0.75 && passa(m, 0.75, 1.25, i, j)) return;
  const molhado = m < 0.3 || !passa(m, 0.3, 0.62, i, j);   // lama encharcada perto da água, terra mais longe
  let v = molhado ? BARRO : TERRA, s = acaso(i >> 2, j, 14) < 0.1 || acaso(i, j >> 2, 15) < 0.1 ? BARRO : TERRA;
  if (molhado && a < 0.05) v = BRILHO; else if (a > 0.9) v = molhado ? TERRA : BARRO;
  if (p) { v = p === 1 ? PEDRAL : p === 2 ? PEDRA : par(1, 0); s = p === 1 ? CLARA : p === 2 ? PEDRA : BARRO; }
  por(s, v, TERRA, m < 0.45 ? BARRO : TERRA);
}
/** mato do bosque: noite azulada (antes das lanternas) e mata de musgo (depois) */
function mata(x, z, i, j) {
  mato(x, z, i, j); const v = _o[1], vl = _o[3];
  const m = ruido(x * 0.21 + 11, z * 0.21) * 0.6 + ruido(x * 0.6, z * 0.6 + 5) * 0.4, t = traco(i, j, 0.3), a = acaso(i, j);
  let s = NOITE; if (m > 0.6 && passa(m, 0.6, 0.78, i, j)) s = NOITE_MATO; else if (m < 0.36 && passa(-m, -0.36, -0.2, i, j)) s = BREU;
  if (t && t < 0.5) s = s === NOITE_MATO ? NOITE : NOITE_MATO; else if (a < 0.02) s = NOITE_ROXO; else if (a > 0.9965) s = BRILHO;
  return por(s, v, m > 0.68 ? NOITE_MATO : NOITE, vl);
}
export const PINTURA = { mato, mata, trilha, margem, areia: (m, i, j) => { if (m > 0.5 || (m > 0.15 && passa(m, 0.15, 0.5, i, j))) return; const a = acaso(i, j, 16), p = pedrinha(i, j, 0.2), c = p === 1 ? PEDRAL : p === 2 ? PEDRA : p === 3 ? TERRA : a < 0.1 ? PALHA : a > 0.94 ? TERRA : CLARA; por(c, c, CLARA, CLARA); } };

/** beira do Pântano por cima de _o: m = metros para dentro da terra firme (barro encharcado, depois terra batida) */
PINTURA.barro = (m, i, j) => {
  if (m > 1.7 || (m > 0.9 && passa(m, 0.9, 1.7, i, j))) return;
  const a = acaso(i, j, 17), p = pedrinha(i, j, 0.16), umido = m < 0.3 || !passa(m, 0.3, 0.8, i, j);
  const c = p === 1 ? PEDRA : p === 2 ? CINZA : umido ? (a < 0.08 ? TERRA : a > 0.95 ? FUNDO : BARRO) : (a < 0.06 ? CLARA : a > 0.9 ? BARRO : TERRA);
  por(c, c, umido ? BARRO : TERRA, umido ? BARRO : TERRA);
};

/** cascalho e terra ao pé das rochas por cima de _o; d = metros até o eixo da parede de pedra */
PINTURA.pedregal = (d, i, j) => {
  if (d > 1.45 || (d > 1.0 && passa(d, 1.0, 1.45, i, j))) return;
  const a = acaso(i, j, 21), p = pedrinha(i, j, d < 1.15 ? 0.6 : 0.3), c = p === 1 ? PEDRAL : p === 2 ? PEDRA : p === 3 ? BARRO : a < 0.07 ? CLARA : a > 0.9 ? BARRO : TERRA;
  por(c, c, TERRA, TERRA);
};

/** parede: o mapa só marca onde ela fica (rocha clara ou barranco de terra); a textura dela é a de camadas, do material */
export const PAREDE = [14, 15];
PINTURA.parede = (rocha) => { const c = PAREDE[rocha ? 1 : 0]; por(c, c); };

/** monta o mapa de uma área quadrada: pinta(x, z, i, j) escreve cada pixel com as funções de PINTURA. desl: pixels que o mapa cresceu antes do canto antigo (o desenho do miolo não muda) */
export function criarChao(x0, z0, lado, pinta, desl = 0) {
  const N = Math.round(lado * PX), dados = new Uint8Array(N * N * 4);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { pinta(x0 + (i + 0.5) / PX, z0 + (j + 0.5) / PX, i - desl, j - desl); dados[k] = _o[0]; dados[k + 1] = _o[1]; dados[k + 2] = _o[2]; dados[k + 3] = _o[3]; }
  const tex = new THREE.DataTexture(dados, N, N, THREE.RGBAFormat, THREE.UnsignedByteType); tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.needsUpdate = true;
  const roda = (x, z, r, f) => {
    const i0 = Math.max(0, Math.floor((x - r - x0) * PX)), i1 = Math.min(N - 1, Math.ceil((x + r - x0) * PX)), j0 = Math.max(0, Math.floor((z - r - z0) * PX)), j1 = Math.min(N - 1, Math.ceil((z + r - z0) * PX));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(x0 + (i + 0.5) / PX - x, z0 + (j + 0.5) / PX - z); if (d < r) { const k = (j * N + i) * 4; if (dados[k] !== 14 && dados[k] !== 15) f(k, d, i - desl, j - desl); } }
  };
  return {
    uniformes: { chaoMapa: { value: tex }, chaoArea: { value: new THREE.Vector3(x0, z0, 1 / lado) } },
    /** sombra de contato em volta de um objeto de raio r: ele assenta no chão */
    contato(x, z, r, larg = 0.3) { roda(x, z, r + larg, (k, d, i, j) => { if (d < r || !passa(d, r, r + larg, i, j)) for (let c = 0; c < 2; c++) dados[k + c] = escurece(dados[k + c]); }); },
    /** folhas caídas e terra mexida embaixo de uma árvore */
    folhas(x, z, r, noite = false) { roda(x, z, r, (k, d, i, j) => { const h = acaso(i >> 1, j, 20); if (h > 0.2 * (1.15 - d / r)) return; dados[k] = noite ? (h < 0.05 ? NOITE_ROXO : BREU) : h < 0.06 ? CLARA : TERRA; dados[k + 1] = h < 0.035 ? PALHA : h < 0.09 ? TERRA : FUNDO; }); },
  };
}
/** campo de distâncias amostrado numa grade de 0,5 m (lido com mistura): a conta cara é feita poucas vezes */
export function campo(x0, z0, lado, f, passo = 0.5) {
  const n = Math.ceil(lado / passo) + 2, G = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) G[j * n + i] = Math.min(9, f(x0 + i * passo, z0 + j * passo));
  return (x, z) => { const a = (x - x0) / passo, b = (z - z0) / passo, i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * n + i; return (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + n] * (1 - u) + G[k + n + 1] * u) * v; };
}
/** torce uma distância para a borda ficar irregular (língua de capim, mordida na terra) */
export const torta = (d, x, z, forca = 0.5) => d + (ruido(x * 1.15 + 21, z * 1.15) - 0.5) * forca + (ruido(x * 3.1, z * 3.1 + 17) - 0.5) * forca * 0.5;
