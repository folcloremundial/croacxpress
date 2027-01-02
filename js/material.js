// Materiais picoCAD do jogo (mesma lógica de lib/render-picocad/material.js): cor por FACE em 2 tons com xadrez na
// passagem (luz > 0,55; xadrez entre 0,55 e 0,2; sombra < 0,2), só as 16 cores do PICO-8, sem textura pintada.
// Mundo: luz do sol fixa no mundo; cada face tem a rampa SECA e a rampa VIVA e a região; a vida da região (0–1, sobe
// com as cartas entregues e a chuva) troca seca → viva em pontilhado ordenado (Bayer 4×4), face a face.
import { LISA } from './liso.js';
import * as THREE from 'three';

// sorteio sem seno: o "fract(sin(x)·43758)" some em placas de celular (seno impreciso com número grande) e as texturas
// ficavam lisas. Este é estável em qualquer GPU (só multiplicação e fract com números pequenos).
THREE.ShaderChunk.hash_seguro = `#ifndef HASH_SEGURO
#define HASH_SEGURO
float hs2(vec2 p){ p = mod(p, 512.0); vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hs3(vec3 p){ p = mod(p, 512.0); p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
#endif`;

// luz do céu (clima.js): troca de cor por hora do dia e tempo fechado, e a névoa de todas as cenas. A troca é uma tabela
// das 16 cores (a chave é a própria cor em 4 bits por canal; duas linhas por cena: luz e sombra), então nada sai da paleta.
// Entre duas cenas, a mistura é pontilhada. grade = linha A, linha B, mistura, tempo fechado; névoa: par A e par C.
THREE.ShaderChunk.ceu_luz = `#ifndef CEU_LUZ
#define CEU_LUZ
uniform sampler2D lutCor; uniform vec4 grade; uniform vec3 nevoaA; uniform vec3 nevoaB; uniform vec3 nevoaC; uniform vec3 nevoaE; uniform vec2 nevoaD;
const int BAC[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
float bac(vec2 p){ ivec2 q = ivec2(p) & 3; return (float(BAC[q.x + q.y * 4]) + 0.5) / 16.0; }
vec3 graduar(vec3 c, bool naLuz, vec2 p){
  float lin = bac(p + vec2(3.0, 0.0)) < fract(grade.w) ? floor(grade.w) : (bac(p + vec2(1.0, 3.0)) < grade.z ? grade.y : grade.x);
  if (lin < 0.5) return c;
  ivec3 q = ivec3(c * 15.0 + 0.5);
  return texelFetch(lutCor, ivec2(q.r * 16 + q.g, (int(lin + 0.5) * 2 + (naLuz ? 0 : 1)) * 16 + q.b), 0).rgb;
}
vec3 corNevoa(float nv, vec2 p){ bool m = bac(p + vec2(3.0, 1.0)) < grade.z; return bac(p) < nv * 0.6 ? (m ? nevoaC : nevoaA) : (m ? nevoaE : nevoaB); }
vec3 enevoar(vec3 c, float d, vec2 p){ float nv = smoothstep(nevoaD.x, nevoaD.y, d); return nv > 0.0 && bac(p + vec2(2.0, 3.0)) < nv ? corNevoa(nv, p) : c; }
#ifdef CLAREIRA
// neblina do Pântano: fecha pela distância até o SAPO (não até a câmera) e abre em até 6 clareiras (3 do coaxo e 3 das travessias, no cais), cada uma uma cápsula
// (ponta a ponta em clarA, raio e força em clarB): o coaxo abre um círculo, o sopro abre um corredor
uniform vec4 clarA[6]; uniform vec2 clarB[6]; uniform vec4 bruma; uniform vec3 brumaL;   // bruma: x, z do sapo, onde o véu começa e fica cheio; brumaL: opacidade do véu, onde a parede de neblina começa e fecha
uniform float tempoB; uniform vec4 aberto;   // aberto: até quantos metros do meio cada quarto do Pântano já abriu (oeste, leste, norte, sul)
float nevoeiro(vec3 w){
  float longe = smoothstep(54.0, 66.0, distance(w.xz, bruma.xy));   // com o céu aberto: do outro lado do mapa ainda tem neblina
  if (min(min(aberto.x, aberto.y), min(aberto.z, aberto.w)) > 120.0) return longe;
  float onda = 0.7 * sin(w.x * 0.55 + tempoB * 0.35) * sin(w.z * 0.47 - tempoB * 0.28) + 0.35 * sin(w.x * 1.3 - w.z * 1.1 + tempoB * 0.6);
  float ds = distance(w.xz, bruma.xy) + onda + max(0.0, w.y) * 0.25, nv = max(brumaL.x * smoothstep(bruma.z, bruma.w, ds), smoothstep(brumaL.y, brumaL.z, ds));
  if (nv <= 0.0) return 0.0;
  if (aberto.x + aberto.y + aberto.z + aberto.w > 0.0) {   // as vozes do Grande Ensaio: a onda sai da Concha e leva a neblina de um quarto do mapa
    vec2 c = w.xz - vec2(800.0, 0.0); vec4 f = smoothstep(-1.2, 1.2, vec4(-c.x - abs(c.y), c.x - abs(c.y), -c.y - abs(c.x), c.y - abs(c.x)) * 0.7 + onda) * smoothstep(-1.5, 1.5, aberto - length(c) + onda) * step(0.01, aberto);
    nv *= (1.0 - f.x) * (1.0 - f.y) * (1.0 - f.z) * (1.0 - f.w);
  }
  for (int i = 0; i < 6; i++) {
    if (clarB[i].y <= 0.0) continue;
    vec2 a = clarA[i].xy, ab = clarA[i].zw - a, q = w.xz - a; float t = clamp(dot(q, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    nv *= 1.0 - clarB[i].y * (1.0 - smoothstep(clarB[i].x - 1.2, clarB[i].x + 1.0, length(q - ab * t) + onda * 0.6));
  }
  return max(nv, longe);
}
vec3 enevoarEm(vec3 c, vec3 w, vec2 p){ float nv = nevoeiro(w); return nv > 0.0 && bac(p + vec2(2.0, 3.0)) < nv ? corNevoa(1.0, p) : c; }
#endif
#endif`;

export const PICO8 = [
  0x000000, 0x1d2b53, 0x7e2553, 0x008751, 0xab5236, 0x5f574f, 0xc2c3c7, 0xfff1e8,
  0xff004d, 0xffa300, 0xffec27, 0x00e436, 0x29adff, 0x83769c, 0xff77a8, 0xffccaa,
];
export const rgb3 = (i) => { const h = PICO8[i]; return new THREE.Vector3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255); };
/** tabela fixa de cores já no formato da placa: uma lista de Vector3 era recopiada pelo three a cada desenho (1/5 do tempo do processador) */
export const coresFixas = (l) => { const f = new Float32Array(l.length * 3); l.forEach((i, k) => rgb3(i).toArray(f, k * 3)); return f; };
const CSS = PICO8.map((c) => '#' + c.toString(16).padStart(6, '0'));
export const css = (i) => CSS[i];

// [luz, sombra] em índices PICO-8
const TAB = {
  capimSeco: [3, 1], capimVivo: [11, 3], terra: [4, 2], rocha: [13, 5], rochaAlta: [6, 5], musgo: [3, 1],
  leitoSeco: [5, 1], leitoMolhado: [13, 5], tronco: [4, 2], copaSeca: [9, 4], copaViva: [3, 1], pedra: [13, 5],
  caixa: [8, 2], bandeira: [10, 9], madeira: [15, 4], flVermelha: [8, 2], flAmarela: [10, 9], flBranca: [7, 6],
  flRosa: [14, 2], nuvemSeca: [6, 5], nuvemViva: [7, 6], preto: [0, 0], lirio: [11, 3], gota: [12, 1],
  taboa: [4, 2], junco: [11, 3], casco: [9, 4], escuro: [1, 0], folhaSeca: [4, 2], cogumelo: [8, 7], tufoSeco: [9, 4], tufoVivo: [3, 1], palha: [15, 4], areia: [9, 4],
  trilha: [15, 4], trilhaBorda: [4, 2], botao: [14, 2], petala: [14, 8], lanterna: [10, 9],
  noiteChao: [1, 0], noitePedra: [5, 1], noiteTrilha: [2, 1], noiteTronco: [2, 1], noiteCopa: [3, 1], noiteFolha: [1, 0], brilho: [12, 13], teia: [7, 6], lanternaApagada: [13, 5], olho: [7, 6], rosto: [15, 4], lilas: [14, 13],
  tabua: [4, 2], telhado: [8, 2], sebe: [11, 3], cerca: [15, 4], janela: [12, 1],
  // chao: o chão plano, com as cores do mapa pintado (chao.js); barranco: a parede de terra; rochedo*: faces das pedras
  chao: [3, 1], barranco: [4, 2], barrancoNoite: [5, 1], rochedo: [13, 5], rochedoClaro: [6, 13], rochedoSombra: [5, 1], liquen: [6, 13],
  capimPe: [3, 1], capimPonta: [11, 11], capimMeio: [3, 3], palhaPe: [4, 2], palhaPonta: [9, 4], lamela: [15, 4], chapeu: [8, 2], pinta: [7, 6], chapeuNoite: [12, 1], noiteMusgo: [3, 1], musgoPedra: [3, 1],
  conchaPele: [15, 14], conchaCreme: [7, 15], matacao: [13, 5], matacaoLuz: [6, 5], matacaoPe: [5, 1], tetoClaro: [15, 4], tetoEscuro: [9, 4],
  papelVerm: [8, 8], papelAmar: [10, 10], papelAzul: [12, 12], papelRosa: [14, 14], papelBranco: [7, 7],   // o papel do cata-vento: a cor viva até na sombra
};
// rampas só dos vizinhos (cada um leva no seu material apenas as que usa: ver materialBicho)
const TAB_BICHO = {
  pelo: [4, 2], peloNoite: [2, 1], trico: [14, 8], tricoNoite: [14, 2], papo: [15, 9], pelugem: [7, 6], pelugemNoite: [15, 4], corpoAranha: [14, 8], corpoAranhaNoite: [14, 13],
  asaMar: [14, 13], asaMarNoite: [14, 13], uniforme: [12, 1], lustro: [7, 7], iris: [4, 0], bochecha: [14, 14], bico: [9, 4], concha: [9, 4], vagalume: [1, 0], bumbum: [10, 9], bumbumNoite: [13, 5], boca: [2, 2], cinto: [2, 1],
  boiPele: [3, 1], boiPapo: [11, 3], fraque: [2, 1], cabelo: [7, 6], cururuPele: [4, 2], cururuBarriga: [15, 4], cururuVerruga: [15, 4], la: [12, 1], laClara: [7, 13], ritaPapo: [7, 15], toalha: [7, 14], sombraOlho: [14, 2], pepino: [11, 3], garraLodo: [8, 2], jacaBarriga: [11, 3], musgoJaca: [11, 3], girinoPele: [13, 1], agua: [12, 13], vidro: [7, 12], ritaPele: [10, 9], pimPele: [12, 13], cascoLodo: [9, 4], pataLodo: [8, 2], jacaDorso: [4, 2], jacaPele: [3, 1],
  tatuPlaca: [4, 2], tatuFunda: [4, 2], tatuClara: [9, 4], tatuPele: [15, 4], tatuPalha: [10, 9], tartaPele: [11, 3], tartaIris: [4, 2], placaViva: [11, 3], placaFunda: [3, 1], griloPele: [11, 3], pena: [4, 2], penaClara: [15, 4], penaFunda: [2, 2],
};
const DET_BICHO = {
  pelo: [9, 15, 1], peloNoite: [9, 13, 0], trico: [10, 7, 2], tricoNoite: [10, 15, 1], papo: [1, 7, 4], pelugem: [9, 6, 13], pelugemNoite: [9, 7, 2], corpoAranha: [9, 7, 2], corpoAranhaNoite: [9, 7, 2],
  asaMar: [11, 7, 2], asaMarNoite: [11, 7, 2], uniforme: [10, 13, 0], vagalume: [9, 13, 0], bumbum: [12, 7, 4], bumbumNoite: [12, 5, 1],
  boiPele: [1, 11, 0], fraque: [10, 5, 1], la: [10, 7, 12], laClara: [10, 12, 1], toalha: [10, 14, 2], garraLodo: [1, 14, 1], jacaBarriga: [1, 7, 1], musgoJaca: [1, 3, 1], cururuPele: [1, 15, 2], ritaPele: [1, 9, 4], jacaDorso: [4, 3, 0], jacaPele: [1, 11, 0], cascoLodo: [1, 10, 2], pataLodo: [1, 9, 1],
  tatuFunda: [8, 9, 4], tatuPele: [1, 7, 9], tatuPalha: [10, 9, 4], tartaPele: [1, 3, 11], pena: [9, 4, 2], penaClara: [9, 15, 4],
};
// textura de cada rampa (pixel grande preso ao mundo, como as texturas da folha dos moradores): [padrão, luz, sombra]
// (tronco e noiteTronco: tipo 0, porque a casca deles é a função casca, no material)
// padrões: 1 pedrinhas/pintas, 2 traços de capim, 3 camadas de rocha com rachas, 4 casca de árvore, 5 veios de tábua
const DET = {
  capimSeco: [2, 4, 2], capimVivo: [2, 3, 1], terra: [1, 15, 4], rocha: [3, 5, 1], rochaAlta: [3, 13, 1], musgo: [1, 11, 3],
  leitoSeco: [1, 6, 5], leitoMolhado: [1, 12, 1], tronco: [0, 2, 1], copaSeca: [1, 4, 2], copaViva: [1, 11, 3], pedra: [3, 6, 1],
  madeira: [5, 4, 2], areia: [1, 15, 4], trilha: [1, 9, 4], trilhaBorda: [1, 15, 2], folhaSeca: [4, 9, 2], cogumelo: [1, 7, 7],
  casco: [1, 10, 4], taboa: [4, 2, 0], botao: [4, 8, 2],
  noiteChao: [2, 3, 0], noitePedra: [3, 13, 0], noiteTrilha: [1, 13, 0], noiteTronco: [0, 13, 0], noiteCopa: [1, 13, 0], noiteFolha: [2, 3, 0], brilho: [1, 7, 12],
  barranco: [6, 2, 1], barrancoNoite: [6, 13, 0], rochedo: [7, 5, 1], rochedoClaro: [7, 13, 5], rochedoSombra: [7, 1, 0], liquen: [1, 15, 5], noiteMusgo: [1, 11, 0], musgoPedra: [8, 11, 3],
  matacao: [7, 5, 1], matacaoLuz: [7, 13, 1], matacaoPe: [1, 13, 0], tetoClaro: [5, 9, 2], tetoEscuro: [5, 15, 2],
  tabua: [5, 9, 0], telhado: [5, 14, 2], sebe: [1, 3, 1], cerca: [5, 4, 2],
};
export const TAB_EXPORT = TAB;
export const R = Object.fromEntries(Object.keys(TAB).map((k, i) => [k, i]));
const CORES = Object.values(TAB);
// a quina da casca que pega luz (ver casca, no material): um tom acima, só no tronco
const QUINA = { tronco: 9, noiteTronco: 13 };
const DETS = Object.keys(TAB).map((k) => DET[k] ?? [0, 0, 0]);

export const LUZ_SOL = new THREE.Vector3(-0.55, 0.65, 0.52).normalize();
export const N_ANEIS = 12;
// um tom abaixo e um acima de cada cor da paleta (para o volume dos vizinhos)
export const FUNDO_COR = [0, 0, 1, 1, 2, 1, 5, 6, 2, 4, 9, 3, 1, 5, 2, 4], BRILHO_COR = [1, 13, 4, 11, 9, 13, 7, 7, 14, 10, 7, 10, 7, 6, 15, 7];
/** As cores das rampas numa texturinha (uma coluna por rampa): linhas luz (com o tipo do desenho no alfa), sombra, luz e sombra do desenho, e nos vizinhos
 *  fundo e brilho. Eram 5 listas de uniforms, 457 posições no total: celular que só aceita 224 (o mínimo garantido) recusava o material e o chão, as
 *  árvores e as casas sumiam. tools/sapo/testar-limites.mjs cobra o teto. */
function tabelaCor(cores, dets, volume = false, quinas = null) {
  const n = cores.length, d = new Uint8Array(n * 6 * 4), poe = (l, i, c, a = 255) => { const h = PICO8[c], k = (l * n + i) * 4; d[k] = h >> 16 & 255; d[k + 1] = h >> 8 & 255; d[k + 2] = h & 255; d[k + 3] = a; };
  for (let i = 0; i < n; i++) { const [luz, som] = cores[i], [tipo, dl, ds] = dets[i]; poe(0, i, luz, tipo); poe(1, i, som); poe(2, i, dl); poe(3, i, ds); poe(4, i, volume ? FUNDO_COR[som] : som); poe(5, i, volume ? BRILHO_COR[luz] : quinas?.[i] ?? luz); }
  const t = new THREE.DataTexture(d, n, 6); t.needsUpdate = true; return t;
}
export const uniformes = {
  aneis: { value: Array.from({ length: N_ANEIS }, () => new THREE.Vector4()) },   // água: x, z, raio e força de cada anel (ver aneis.js)
  aneisDir: { value: Array.from({ length: N_ANEIS }, () => new THREE.Vector2()) },
  aneisCaixa: { value: new THREE.Vector4(0, 0, -1, -1) },
  luz: { value: LUZ_SOL }, tapa: { value: 0 }, perto: { value: 0 },   // tapa: quanto abrir em pontilhado o que está entre a câmera e o sapo
  lim: { value: new THREE.Vector2(0.55, 0.2) },
  vida: { value: [0.06, 0, 0, 0, 0] },
  nevoaA: { value: new THREE.Vector3(1.0, 0.945, 0.910) }, nevoaB: { value: new THREE.Vector3(0.161, 0.678, 1.0) }, nevoaD: { value: new THREE.Vector2(42, 95) },
  nevoaC: { value: new THREE.Vector3(1.0, 0.945, 0.910) }, nevoaE: { value: new THREE.Vector3(0.161, 0.678, 1.0) },
  grade: { value: new THREE.Vector4(0, 0, 0, 0) }, lutCor: { value: null },   // ver ceu_luz, em cima; a tabela é de clima.js
  sombraLuz: { value: new THREE.Vector3(0, 0, 1) },   // para onde a sombra do sapo estica e quanto (sol baixo)
  luzCeu: { value: new THREE.Vector4(0, 1, 0, 0) }, corReflexo: { value: new THREE.Vector3(1, 0.945, 0.91) },   // sol ou lua: direção e força do reflexo na água
  dorme: { value: 0 },   // sapo de olho fechado
  fantasia: { value: 0 },   // roupa do sapo (fantasias.js): 0 nenhuma, 1 mímico, 2 galinha, 3 fantasma, 4 astronauta, 5 as do catálogo (cores em tc)
  // roupa do catálogo (receitas.js): 15 cores [pele, barriga, perna, pé, olho, desenho, cara: luz e sombra; contorno], tp = [desenho, quantos, largura, nas pernas?], tf = [cara verde?, contorno]
  tc: { value: new Float32Array(45) }, tp: { value: new THREE.Vector4() }, tf: { value: new THREE.Vector2(1, 0) },
  molhado: { value: new THREE.Vector2(0, 0) },   // orvalho (0 a 1) e pingos de chuva caindo (0 a 1)
  janelas: { value: 0 },   // janelas acesas à noite
  sombra: { value: new THREE.Vector4(0, 0, 1.2, -99) },   // x, z do sapo, meia largura da máscara, altura do chão
  mato: { value: (() => { const t = new THREE.DataTexture(new Uint8Array(4).fill(128), 1, 1); t.needsUpdate = true; return t; })() },   // para que lado o capim está deitado em volta do sapo (mato.js)
  corteAgua: { value: -9999 },   // linha d'água no sapo: abaixo desta altura ele fica tingido e vai sumindo na água
  projCam: { value: new THREE.Matrix4() },   // projeção da câmera (para pôr o vulto logo à frente da água)
  pico: { value: coresFixas(PICO8.map((_, i) => i)) },
  sombraMapa: { value: null }, sombraMat: { value: new THREE.Matrix4() }, sombraCen: { value: new THREE.Vector4() },   // sombras do cenário (graficos.js): foto de profundidade vista do sol; força, um texel, folga e meia largura
  escPx: { value: 1 }, fracaoPart: { value: 1 }, nivelEfeito: { value: 1 },   // quantos pixels do 3D cabem num pixel da interface; quanto das partículas aparece
  mascara: { value: null },                                  // silhueta do sapo vista de cima (sombra com a forma dele)
  canto: { value: new THREE.Vector4(0, 0, 0, -99) },   // último coaxo: posição e instante para a resposta dos vaga-lumes
  tempo: { value: 0 }, noiteFora: { value: 0 },
  tabCor: { value: tabelaCor(CORES, DETS, false, Object.keys(TAB).map((k) => QUINA[k])) },
};

/** uniforms que o trecho ceu_luz usa (para os materiais que não levam todos) */
export const luzDoCeu = Object.fromEntries(['lutCor', 'grade', 'nevoaA', 'nevoaB', 'nevoaC', 'nevoaE', 'nevoaD'].map((k) => [k, uniformes[k]]));

// (a tabela é constante: montá-la a cada chamada, até 4 vezes por pixel, custava caro)
export const BAYER = `const int BAY[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
  float bayer(vec2 p){ vec2 q = mod(p, 4.0); return (float(BAY[int(q.x) + int(q.y) * 4]) + 0.5) / 16.0; }`;

// desenho da água em pixel, usado pela água e pelo corpo do sapo que está dentro dela (as linhas passam por cima dele)
export const AGUA = `
  uniform float tempo; uniform vec4 aneis[${N_ANEIS}]; uniform vec2 aneisDir[${N_ANEIS}]; uniform vec4 aneisCaixa;
  // marola: linhas de nível de um relevo que escorre e se dobra; elas se juntam e se soltam como água de verdade
  float relevo(vec2 q){
    q += 0.45 * vec2(sin(q.y * 1.5 + tempo * 0.55), sin(q.x * 1.3 - tempo * 0.45));
    return sin(q.x * 2.4 + tempo * 0.4) + sin(q.y * 3.9 - tempo * 0.6) + 0.8 * sin(q.x * 1.5 - q.y * 2.6 + tempo * 0.35);
  }
  // grossura do traço da crista: nasce fino, engorda e afina de novo (traço de pincel, não contorno fechado)
  float traco(vec2 q){ return 0.26 * sin(q.x * 1.9 + q.y * 2.7 + tempo * 0.5) * sin(q.x * 1.1 - q.y * 0.7 - tempo * 0.3 + 1.0); }
  // força do anel (0 a 1) que passa neste ponto
  float anelEm(vec2 q){
    vec2 dc = abs(q - aneisCaixa.xy); if (dc.x > aneisCaixa.z || dc.y > aneisCaixa.w) return 0.0;
    float m = 0.0;
    for (int i = 0; i < ${N_ANEIS}; i++) {
      vec4 a = aneis[i]; if (a.w <= m) continue;
      vec2 d = q - a.xy; float l = length(d), dir = dot(d, aneisDir[i]) / max(l, 0.001);
      if (abs(dir - 0.1) > 0.52 && dot(aneisDir[i], aneisDir[i]) > 0.5) continue;
      if (abs(l - a.z + 0.025 * sin(d.x * 9.0 + d.y * 7.0 + tempo * 3.0)) < 0.01 + 0.016 * a.w) m = a.w;
    }
    return m;
  }`;

const VERT = `
  #include <batching_pars_vertex>
  attribute float aRampa; attribute float aRampaViva; attribute float aRegiao;
  #ifdef OSSOS
  // GRUPO: vários bichos numa malha só (juntarBichos, em bichos.js); cada um tem os seus 9 ossos, papo e olhos, e aOsso já vem somado
  #ifdef GRUPO
  #define DONO (int(aOsso + 0.5) / 9)
  attribute float aOsso; uniform mat4 osso[9 * GRUPO]; varying vec3 vL;
  uniform vec4 papos[GRUPO]; uniform vec3 olhos[GRUPO];
  #define papo papos[DONO]
  #define pisca olhos[DONO].z
  #define olhar olhos[DONO].xy
  #define RAIZ osso[DONO * 9]
  #else
  attribute float aOsso; uniform mat4 osso[9]; varying vec3 vL;
  #define RAIZ osso[0]
  #endif
  #ifdef DOBRA
  attribute float aPeso; attribute float aPapo;
  #ifndef GRUPO
  uniform vec4 papo;
  #endif
  #endif
  #ifdef OLHOS
  // aOlho: centro do olho e o que a peça é (1 pálpebra, 2 íris e pupila, 3 globo e brilhos, 4 pele fixa; quebrado = some de longe); aVira: para onde ele aponta, quanto a pálpebra gira para fechar e a inclinação
  attribute vec4 aOlho; attribute vec3 aVira;
  #ifndef GRUPO
  uniform float pisca; uniform vec2 olhar;
  #endif
  vec2 gira2(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }
  #endif
  #endif
  uniform float vida[5]; uniform float tempo; uniform vec4 sombra;
  #ifdef VENTO
  uniform sampler2D mato;
  #endif
  #ifdef TABOA
  attribute vec4 aTaboa; attribute vec4 aJeito;   // aTaboa: folha, haste ou veludo; altura na espiga; eixo dela · aJeito: para onde verga, quanto veludo resta, sorte
  #endif
  #ifdef LONGE
  uniform float longe;
  #endif
  varying vec3 vW; varying float vR; varying float vRV; varying float vReg;
  #ifdef FOLHA
  varying vec2 vFo;
  #endif
  varying vec3 vN;
  void main(){
    #ifdef FOLHA
    vFo = position.xz;
    #endif
    vec4 p = vec4(position, 1.0); vec3 nn = normal;
    #ifdef TABOA
    // o veludo some de cima para baixo: cada anel da espiga encolhe até o miolo
    float velo = 1.0; if (aTaboa.x > 1.5) { float q = aJeito.z * 1.25 - 0.2; velo = smoothstep(aTaboa.y - 0.16, aTaboa.y + 0.04, q); p.xz = aTaboa.zw + (p.xz - aTaboa.zw) * mix(0.2, 1.0 + 0.18 * sin(velo * 3.1416), velo); }
    #endif
    #ifdef OSSOS
    vL = position;
    #ifdef OLHOS
    if (aOlho.w > 0.5 && aOlho.w < 2.6) {
      vec3 e = position - aOlho.xyz; e.xz = gira2(e.xz, aVira.x); e.xy = gira2(e.xy, -aVira.z);
      if (aOlho.w < 1.5) e.yz = gira2(e.yz, aVira.y * pisca); else { e.yz = gira2(e.yz, olhar.y); e.xz = gira2(e.xz, -olhar.x); }
      e.xy = gira2(e.xy, aVira.z); e.xz = gira2(e.xz, -aVira.x); p.xyz = aOlho.xyz + e; nn = vec3(0.0);
    }
    #endif
    #ifdef DOBRA
    p.xyz += (position - papo.xyz) * aPapo * papo.w; p = mix(RAIZ * p, osso[int(aOsso + 0.5)] * p, aPeso); nn = mix(mat3(RAIZ) * nn, mat3(osso[int(aOsso + 0.5)]) * nn, aPeso);
    #else
    p = osso[int(aOsso + 0.5)] * p; nn = mat3(osso[int(aOsso + 0.5)]) * nn;
    #endif
    #endif
    #ifdef USE_INSTANCING
    p = instanceMatrix * p; nn = mat3(instanceMatrix) * nn;
    #endif
    #if defined(USE_BATCHING) && defined(SOLTOS)
    { mat4 bm = getBatchingMatrix(getIndirectIndex(gl_DrawID)); p = bm * p; nn = mat3(bm) * nn; }   // objetos soltos juntos (juntos.js)
    #endif
    vec4 w = modelMatrix * p; nn = mat3(modelMatrix) * nn; vN = dot(nn, nn) > 1e-12 ? normalize(nn) : nn;
    #if defined(BROTA) || defined(VENTO) || defined(LONGE) || defined(TABOA)
    vec3 base = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    #ifdef USE_INSTANCING
    base = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    #endif
    #endif
    #ifdef BROTA
    float vv = clamp((vida[int(aRegiao)] - 0.15) / 0.6, 0.0, 1.0);
    w.xyz = base + (w.xyz - base) * vv;
    #endif
    #ifdef LONGE
    // miudeza: encolhe até sumir perto do limite de distância (lá teria menos de 2 pixels); além dele nem é enviada à placa
    // (o limite é de cada planta, pelo lugar dela na fila: ver vegetacao.js)
    float lim1 = longe * (1.0 - 0.5 * fract(aRegiao) / 0.4);
    w.xyz = base + (w.xyz - base) * (1.0 - smoothstep(lim1 * 0.75, lim1, length(base.xz - cameraPosition.xz)));
    #endif
    #ifdef VENTO
    float k = clamp(position.y / 1.2, 0.0, 1.0); k *= k;
    float fase = dot(base.xz, vec2(0.21, 0.17));
    // rajadas: uma onda larga atravessa o campo e o capim deita mais por onde ela passa; a ponta treme um pouco
    float raj = 0.55 + 0.45 * sin(tempo * 0.7 + fase * 0.55);
    w.xz += vec2(0.7, 0.5) * k * (0.17 * raj * sin(tempo * 1.9 + fase) + 0.05 * raj + 0.02 * sin(tempo * 5.3 + base.x * 3.1));
    // cada planta se CURVA inteira a partir da raiz, sem esticar nem encolher. Três motivos somados: o sapo pisou (campo mato, que
    // guarda o caminho dele e volta com mola), ela tapa a vista entre a câmera e o sapo (abre para os lados, feito cortina) ou está
    // colada na câmera (deita para longe)
    { float fd = fract(sin(dot(base.xz, vec2(12.9898, 78.233))) * 43758.5453);   // cada planta reage um pouco diferente
      vec2 am = (texture2D(mato, base.xz / 12.8).rg * 255.0 - 128.0) / 96.0;
      am *= (1.0 - smoothstep(4.4, 6.0, distance(base.xz, sombra.xy))) * (1.0 - smoothstep(0.5, 1.2, abs(base.y - sombra.w)));
      vec2 curva = length(am) > 0.02 ? am * (1.1 + 0.35 * fd) : vec2(0.0);
      vec2 c = cameraPosition.xz, cf = sombra.xy - c, bc = base.xz - c; float tt = clamp(dot(bc, cf) / max(dot(cf, cf), 0.01), 0.0, 1.0), dc = length(bc);
      vec2 fora = bc - cf * tt; float df = length(fora), tunel = (1.0 - smoothstep(0.15, 0.95, df)) * smoothstep(0.0, 0.1, tt) * (1.0 - smoothstep(0.85, 1.0, tt)) * step(cameraPosition.y - 3.0, base.y);
      curva += fora / max(df, 0.05) * tunel * 0.95 + bc / max(dc, 0.05) * (1.0 - smoothstep(0.5, 1.7, dc)) * 1.1;
      w.xyz = base + (w.xyz - base) * smoothstep(0.25, 0.7, dc);   // encostada na lente ela some
      float ang = min(length(curva), 1.3);
      if (ang > 0.001) { float h = max(w.y - base.y, 0.0), a = ang * (0.35 + 0.8 * smoothstep(0.0, 0.8, h)); w.xz += normalize(curva) * h * sin(a); w.y -= h * (1.0 - cos(a)) - 0.03 * sin(a); } }
    #endif
    #ifdef TABOA
    { float h = max(w.y - base.y, 0.0), fz = aJeito.w * 6.28, mole = aTaboa.x < 0.5 ? 1.3 : 0.8, k = clamp(position.y / 1.3, 0.0, 1.2);
      vec2 b = aJeito.xy + vec2(0.7, 0.5) * (0.05 + 0.07 * sin(tempo * 1.4 + fz + base.x * 0.2) + 0.02 * sin(tempo * 4.3 + fz * 2.0)) * mole;
      float ang = length(b) * (0.25 + 0.75 * k); if (ang > 0.001) { w.xz += normalize(b) * h * sin(ang); w.y -= h * (1.0 - cos(ang)); } }
    #endif
    #ifdef CLAREIRA
    { float bal = fract(aRegiao); if (bal > 0.01) w.xz += vec2(0.7, 0.5) * bal * (0.07 * sin(tempo * 1.7 + dot(w.xz, vec2(0.5, 0.35))) + 0.025 * sin(tempo * 4.1 + w.x * 3.0)); }   // Pântano: a parte quebrada da região diz quanto a ponta balança
    #endif
    vW = w.xyz; vR = aRampa; vRV = aRampaViva; vReg = floor(aRegiao);
    #ifdef TABOA
    if (velo < 0.97) { vR = velo > 0.03 ? ${R.nuvemViva}.0 : ${R.palhaPonta}.0; vRV = vR; }   // desmanchando, ela vira paina clara
    #endif
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG = `
#include <hash_seguro>
#include <ceu_luz>

  uniform vec3 luz; uniform vec2 lim; uniform highp sampler2D tabCor;
  vec3 corT(int linha, int r){ return texelFetch(tabCor, ivec2(r, linha), 0).rgb; }   // ver tabelaCor
  float tipoT(int r){ return floor(texelFetch(tabCor, ivec2(r, 0), 0).a * 255.0 + 0.5); }
  float hq(vec2 q){ return hs2(q); }
  // textura em pixel grande presa ao mundo (não à tela): pedrinhas, traços de capim, camadas de rocha, casca, tábua
  bool detalhe(float tipo, vec3 q, vec3 n){
    if (tipo < 0.5) return false;
    if (tipo < 1.5) { vec2 c = floor(q.xz * 7.0 + q.y * 2.0); float h = hq(c); return h < 0.11 || (h > 0.985); }
    if (tipo < 2.5) { vec2 c = floor(vec2(q.x * 8.0 + q.z * 3.0, q.z * 2.5 - q.x * 0.4)); float h = hq(c), f = fract(q.z * 2.5 - q.x * 0.4);
      return h < 0.22 && f > 0.35 + h * 1.2; }
    if (tipo < 3.5) { float y = q.y * 4.5 + 0.7 * sin(q.x * 1.7 + q.z * 1.1); bool cam = fract(y) < 0.14;
      vec2 c = floor(vec2(q.x + q.z, q.y) * 6.0); return cam || hq(c) < 0.05; }
    if (tipo < 4.5) { float a = (q.x * 0.7 - q.z * 0.7) * 9.0 + 0.6 * sin(q.y * 4.0); return fract(a) < 0.22 || hq(floor(vec2(a, q.y * 5.0))) < 0.04; }
    // 6: parede de terra em camadas tortas, com pedras e raízes; 7: pedra lascada (rachas curtas e furinhos)
    if (tipo < 6.5 && tipo > 5.5) { float y = q.y * 2.6 + 0.35 * sin(q.x * 1.3 + q.z * 0.9); vec2 c = floor(vec2((q.x - q.z) * 4.0, q.y * 6.0)); return fract(y) < 0.13 + 0.12 * hq(c.xx) || hq(c) < 0.07; }
    if (tipo > 11.5) { float a = q.y * 5.0; return fract(a) < 0.2; }   // 12: anéis do bumbum do vaga-lume
    if (tipo > 10.5) { float d = length(q.xy - vec2(0.0, 1.9)); return fract(d * 1.7) < 0.16 || abs(fract(atan(q.y - 1.9, abs(q.x)) * 2.2) - 0.5) < 0.07; }   // 11: asa com faixas e nervuras
    if (tipo > 9.5) { vec2 g = vec2(abs(n.x) > 0.7 ? q.z : q.x, q.y) * 7.0; return fract(g.y + abs(fract(g.x) - 0.5) * 1.4) < 0.24; }   // 10: ponto de tricô
    if (tipo > 8.5) { vec2 c = vec2((abs(n.x) > 0.7 ? q.z : q.x) * 17.0, q.y * 7.0 + (abs(n.y) > 0.8 ? q.z * 7.0 : 0.0)); float col = floor(c.x), v = c.y + hq(vec2(col, 3.0)); return hq(vec2(col, floor(v))) < 0.3 && fract(v) < 0.72; }   // 9: pelo curto
    if (tipo > 7.5) return hq(floor(q.xz * 9.0 + q.y * 3.0)) < 0.3;   // 8: musgo felpudo
    if (tipo > 6.5) { vec2 g = vec2(q.x + q.z * 0.8, q.y + (q.x - q.z) * 0.35); vec2 c = floor(g * vec2(3.0, 8.0)); return hq(c) < 0.09 || hq(floor(g * 9.0)) < 0.035; }
    float y = abs(n.y) > 0.7 ? q.x * 3.0 + q.z * 0.3 : q.y * 4.0; return fract(y) < 0.13 || hq(floor(vec2(y, (q.x + q.z) * 2.0))) < 0.05;
  }
  /** casca de árvore, no plano da face: placas compridas com fendas finas e tortas, quebradas em alturas diferentes. 0 = placa, 1 = fenda, 2 = quina que pega luz.
   *  g = quantas placas por metro: de longe são menos e mais largas, senão vira chuvisco */
  int casca(vec3 q, vec3 n, float g){
    vec2 a = abs(n.xz); float l = a.x > 2.4 * a.y ? q.z : (a.y > 2.4 * a.x ? q.x : (n.x * n.z > 0.0 ? q.x - q.z : q.x + q.z) * 0.707);   // anda ao longo da face, sem esticar
    if (abs(n.y) > 0.7) l = q.x; l = (floor(l * 48.0) + 0.5) / 48.0; float y = (floor((abs(n.y) > 0.7 ? q.z : q.y) * 32.0) + 0.5) / 32.0;   // pixel grande preso à madeira
    float u = l * g + 0.34 * sin(y * 2.7 + l * 1.9) + 0.16 * sin(y * 6.1 - l * 3.0), c = floor(u), f = fract(u), h = hq(vec2(c, 3.7)), t = y * (1.1 + 0.8 * h) + h * 9.0, p = floor(t), ft = fract(t), k = hq(vec2(c, p));
    float larga = (0.13 + 0.13 * k) * smoothstep(0.0, 0.16, ft) * smoothstep(1.0, 0.8, ft);   // a fenda afina nas duas pontas
    if (f < larga) return 1;
    if (k > 0.55 && ft < 0.035 * (1.1 + 0.8 * h) && f < 0.75) return 1;   // rachinha deitada entre duas placas
    return k > 0.3 && f < larga + 0.15 && larga > 0.08 ? 2 : 0;
  }
  #ifdef CHAO
  uniform sampler2D chaoMapa; uniform vec3 chaoArea; uniform vec3 pico[16];
  #endif
  #ifdef FOLHA
  uniform sampler2D folhaMapa; uniform float folhaMeia; uniform vec3 pico[16]; varying vec2 vFo;
  #endif
  uniform float vida[5]; uniform vec4 sombra; uniform float fade; uniform float tapa; uniform float perto; uniform sampler2D mascara; uniform vec3 sombraLuz; uniform vec2 molhado; uniform float janelas; uniform float tempo;
  uniform highp sampler2D sombraMapa; uniform mat4 sombraMat; uniform vec4 sombraCen;
  varying vec3 vW; varying float vR; varying float vRV; varying float vReg;
  #ifdef OSSOS
  varying vec3 vL;
  #endif
  ${BAYER}
  ${LISA}
  void main(){
    vec2 p = floor(gl_FragCoord.xy);
    if (fade > 0.0 && bayer(p) < fade) discard;
    // no Vale o chão divide o material com as árvores e as pedras: só o chão de verdade fica de fora
    #ifdef CHAO
    int rc = int(vR + 0.5); if (rc != ${R.chao} && rc != ${R.barranco} && rc != ${R.barrancoNoite} && rc != ${R.rochaAlta})
    #endif
    {
    if (perto > 0.0) { float dc = distance(vW, cameraPosition) / perto; if (dc < 1.3 && bayer(p) > (dc - 0.55) / 0.75) discard; }
    // só enquanto algo tapa o sapo: o que está entre a câmera e ele se abre num buraco pontilhado
    if (tapa > 0.0) { vec3 cs = vec3(sombra.x, sombra.w + 0.4, sombra.y) - cameraPosition, cw = vW - cameraPosition; float ts = dot(cw, cs) / dot(cs, cs);
      if (ts > -0.05 && ts < 0.86 && bayer(p) < tapa * 0.94 * (1.0 - smoothstep(0.45, 1.0, length(cw - cs * ts) / max(ts, 0.3)))) discard; }
    }
    #ifdef CLAREIRA
    // rochas, taboas e folhagem entre a câmera e o sapo se abrem em pontilhado: ele nunca some no Pedregal
    { int rf = int(vR + 0.5); if (rf == ${R.junco} || rf == ${R.capimPe} || rf == ${R.capimMeio} || rf == ${R.capimPonta} || rf == ${R.taboa} || rf == ${R.musgo} || rf == ${R.copaViva} || rf == ${R.rochedo} || rf == ${R.rochedoClaro} || rf == ${R.rochedoSombra} || rf == ${R.liquen} || rf == ${R.musgoPedra} || rf == ${R.matacao} || rf == ${R.matacaoLuz} || rf == ${R.matacaoPe}) {
      vec3 cs = vec3(sombra.x, sombra.w + 0.35, sombra.y) - cameraPosition, cw = vW - cameraPosition; float ts = dot(cw, cs) / dot(cs, cs);
      if (ts > 0.0 && ts < 0.93 && bayer(p) < 0.9 * (1.0 - smoothstep(0.35, 0.95, length(cw - cs * ts) / max(ts, 0.35)))) discard; } }
    #endif
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, cameraPosition - vW) < 0.0) n = -n;
    float v = dot(lisa(n), luz);
    // a vida chega em manchas que crescem (ruído suave no chão), com borda pontilhada: o verde se espalha
    float vv = vida[int(vReg + 0.5)];
    bool viva = vv >= 0.999;
    if (!viva && vv > 0.001) {
    float ru = 0.5 + 0.25 * sin(vW.x * 0.21 + 1.3) * sin(vW.z * 0.17 + 0.7) + 0.15 * sin(vW.x * 0.53 - vW.z * 0.41) + 0.1 * sin(vW.z * 0.9 + vW.x * 0.2);
    float dv = vv * 1.12 - ru;
    // borda pontilhada presa ao chão (não à tela): não fica "andando" quando a câmera mexe
    vec2 pm = floor(vW.xz * 3.0);
    viva = dv > 0.04 || (dv > -0.04 && bayer(pm) < (dv + 0.04) / 0.08);
    }
    int r = viva ? int(vRV + 0.5) : int(vR + 0.5);
    bool xz = mod(p.x + p.y, 2.0) > 0.5;
    int nivel = v > lim.x ? 0 : (v > lim.y ? 1 : 2);
    // sombra do sapo com a forma dele: a silhueta vista de cima (renderizada a cada quadro) é pintada no chão e no que
    // estiver embaixo; miolo na cor de sombra, borda em xadrez. Quanto mais alto o pulo, menor a sombra.
    // (com o sol baixo ela estica para o lado oposto a ele)
    vec2 dS = vW.xz - sombra.xy; float aS = dot(dS, sombraLuz.xy); if (aS > 0.0) dS -= sombraLuz.xy * (aS - aS / sombraLuz.z);
    vec2 uvS = vec2(dS.x, -dS.y) / (2.0 * sombra.z) + 0.5;
    if (uvS.x > 0.0 && uvS.x < 1.0 && uvS.y > 0.0 && uvS.y < 1.0 && vW.y < sombra.w + 0.5 && vW.y > sombra.w - 2.5) {
      float ms = texture2D(mascara, uvS).r;
      if (ms > 0.6) nivel = 2; else if (ms > 0.2) nivel = max(nivel, 1);
    }
    // sombra do cenário: quatro olhadas na foto do sol; a borda sai pontilhada, como a passagem de luz das faces
    if (sombraCen.x > 0.0 && nivel < 2) {
      vec3 q = (sombraMat * vec4(vW + n * 0.12, 1.0)).xyz; vec2 a = abs(q.xy - 0.5);
      if (max(a.x, a.y) < 0.49 && q.z < 1.0) {
        float e = sombraCen.y * 1.6, z = q.z - sombraCen.z;
        float s = 0.25 * (step(texture2D(sombraMapa, q.xy + vec2(e, e * 0.4)).r, z) + step(texture2D(sombraMapa, q.xy + vec2(-e, -e * 0.4)).r, z) + step(texture2D(sombraMapa, q.xy + vec2(-e * 0.4, e)).r, z) + step(texture2D(sombraMapa, q.xy + vec2(e * 0.4, -e)).r, z));
        if (s * sombraCen.x * (1.0 - smoothstep(0.38, 0.49, max(a.x, a.y))) > bayer(p + vec2(2.0, 1.0))) nivel = 2;
      }
    }
    float dcam = length(cameraPosition - vW);
    vec3 c;
    #ifdef OSSOS
    // vizinhos: a textura anda com o corpo, e o volume ganha mais dois tons pontilhados (o fundo da sombra e o brilho da luz)
    { bool d = dcam < 16.0 && detalhe(tipoT(r), vL * 2.6 + 20.0, n); float b = bayer(p);
      c = nivel == 0 ? corT(0, r) : (nivel == 1 ? (xz ? corT(1, r) : corT(0, r)) : corT(1, r));
      if (d) c = nivel == 2 || (nivel == 1 && xz) ? corT(3, r) : corT(2, r);
      else if (v < -0.15 && b < min(0.5, (-0.15 - v) * 0.9)) c = corT(4, r);
      else if (v > 0.86 && b < (v - 0.86) * 3.2) c = corT(5, r); }
    #else
    #ifdef CHAO
    // chão plano: a cor vem pronta do mapa pintado (perto com pintas, longe só as manchas). Na quina do barranco o mapa
    // entra pontilhado por cima da terra, mais quanto mais deitada a face: a borda não corta em linha reta
    // 14 e 15 no mapa: ali o chão é parede (barranco ou rocha do alto), com a textura de camadas dela
    // de perto, cada quadrado do mapa se desfaz em fios: a leitura anda um pouco para o lado, de acordo com a coluna fina onde o
    // ponto cai. A beira de capim, terra e trilha vira franja, sem costura reta, e o mapa continua do mesmo tamanho
    vec4 bruto = texture2D(chaoMapa, (vW.xz - chaoArea.xy) * chaoArea.z), m = bruto; int marca = int(bruto.r * 255.0 + 0.5);
    if (dcam < 13.0 && marca != 14 && marca != 15 && bayer(p + vec2(2.0, 3.0)) > smoothstep(6.0, 13.0, dcam)) {
      int tom = int((viva ? bruto.g : bruto.r) * 255.0 + 0.5) / 16; float alto = tom == 3 || tom == 11 || tom == 9 ? 0.34 : 0.15;   // no mato os fios são compridos; na terra e na pedra, só a beirada se quebra
      vec2 pc = vW.xz, f = floor(pc * vec2(28.0, 9.3)); float h1 = hq(vec2(f.x, floor(pc.y * 2.1 + hq(vec2(f.x, 7.0)) * 5.0))), h2 = hq(f);
      m = texture2D(chaoMapa, (vec2((f.x + 0.5) / 28.0 + (h2 - 0.5) * 0.17, pc.y + (h1 - 0.5) * alto) - chaoArea.xy) * chaoArea.z); if (abs(m.r * 255.0 - 14.5) < 1.0) m = bruto;
    }
    if (r == ${R.chao} && marca == 14) r = ${R.barranco}; else if (r == ${R.chao} && marca == 15) r = ${R.rochaAlta}; else marca = 0;
    if (r == ${R.chao} || (marca == 0 && (r == ${R.barranco} || r == ${R.barrancoNoite}) && hq(floor(vec2(vW.x * 9.0 + vW.z * 2.0, vW.z * 3.5 - vW.x * 1.2))) < (abs(n.y) - 0.42) * 2.9)) {
      bool longe = bayer(p + vec2(1.0, 2.0)) <= smoothstep(20.0, 34.0, dcam);
      int par = int((viva ? (longe ? m.a : m.g) : (longe ? m.b : m.r)) * 255.0 + 0.5);
      c = nivel == 0 || (nivel == 1 && !xz) ? pico[par / 16] : pico[par % 16];
    } else {
    #endif
    c = nivel == 0 ? corT(0, r) : (nivel == 1 ? (xz ? corT(1, r) : corT(0, r)) : corT(1, r));
    if (dcam < 34.0 && bayer(p + vec2(1.0, 2.0)) > smoothstep(20.0, 34.0, dcam) && detalhe(tipoT(r), vW, n)) c = nivel == 2 ? corT(3, r) : (nivel == 1 && xz ? corT(3, r) : corT(2, r));
    #ifdef CHAO
    }
    #endif
    if (r == ${R.tronco} || r == ${R.noiteTronco}) {
      // a madeira das árvores: perto, as placas da casca com a quina clara; longe, menos placas e sem quina
      if (dcam < 34.0 && bayer(p + vec2(1.0, 2.0)) > smoothstep(20.0, 34.0, dcam)) {
        bool pt = bayer(p + vec2(3.0, 1.0)) > smoothstep(7.0, 11.0, dcam), escuro = nivel == 2 || (nivel == 1 && xz); int k = casca(vW, n, pt ? 9.0 : 5.0);
        if (k == 1) c = corT(escuro ? 3 : 2, r); else if (k == 2 && pt) c = corT(escuro ? 0 : 5, r);
      }
    }
    #ifdef FOLHA
    if (r == ${R.lirio}) {
      vec4 m = texture2D(folhaMapa, vFo / folhaMeia * 0.5 + 0.5); if (m.b > 0.5) discard;
      int par = int((bayer(p + vec2(1.0, 2.0)) <= smoothstep(5.0, 11.0, dcam) ? m.g : m.r) * 255.0 + 0.5);
      c = nivel == 0 || (nivel == 1 && !xz) ? pico[par / 16] : pico[par % 16];
    }
    #endif
    #endif
    // névoa pontilhada: o longe se desfaz no céu (dá profundidade e deixa o perto legível)
    bool naLuz = nivel == 0 || (nivel == 1 && !xz);
    #ifndef OSSOS
    if (janelas > 0.0 && r == ${R.janela} && hq(floor(vW.xz * 0.5) + 3.0) < janelas) c = naLuz || xz ? vec3(1.0, 0.925, 0.153) : vec3(1.0, 0.639, 0.0); else
    #endif
    c = graduar(c, naLuz, p);
    // chão molhado: pingos que estouram durante a chuva e orvalho que cintila depois dela
    if (molhado.x + molhado.y > 0.01 && n.y > 0.75 && dcam < 18.0) {
      vec2 cel = floor(vW.xz * 7.0); float h = hq(cel);
      if (h < 0.05 * molhado.x && sin(tempo * 2.2 + h * 1900.0) > 0.72) c = vec3(1.0, 0.945, 0.91);
      else if (h > 0.6 && hq(cel + floor(tempo * 7.0 + h * 9.0) * 3.0) < 0.022 * molhado.y) c = h > 0.8 ? vec3(0.761, 0.765, 0.78) : vec3(0.161, 0.678, 1.0);
    }
    #ifdef CLAREIRA
    c = enevoarEm(c, vW, p);
    #else
    c = enevoar(c, dcam, p);
    #endif
    gl_FragColor = vec4(c, 1.0);
  }`;

/** uniforms da neblina com clareiras (só o Pântano usa; ver CLAREIRA em ceu_luz) */
export const brumaPantano = { clarA: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) }, clarB: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector2()) }, bruma: { value: new THREE.Vector4(0, 0, 5, 10) }, brumaL: { value: new THREE.Vector3(0.6, 10, 15) }, tempoB: { value: 0 }, aberto: { value: new THREE.Vector4() } };
/** até onde as miudezas aparecem, conforme a qualidade gráfica (1 = o normal) */
// mi: no celular, as miudezas do Vale e da Serra (flor, trevo, seixo, folha caída, capim fino) somem um pouco antes. Perto do sapo nada muda
// ap: quanto o orçamento de triângulos aperta a planta repetida do Vale e do Bosque quando a vista está cheia demais (vegetacao.js); 1 = nada
export const alcance = { k: 1, mi: 1, ap: 1 }; const longes = [];
export function definirAlcance(k, mi = alcance.mi) { alcance.k = k; alcance.mi = mi; for (const [u, v, miudo] of longes) u.value = v * k * (miudo ? mi * alcance.ap : 1); }
export function apertar(ap) { if (ap === alcance.ap) return; alcance.ap = ap; definirAlcance(alcance.k); }
export function materialMundo({ brota = false, vento = false, fade = false, longe = 0, chao = null, clareira = false, folha = null, taboa = false, miudo = false } = {}) {
  const defines = {}; if (clareira) defines.CLAREIRA = ''; if (longe) defines.LONGE = ''; if (brota) defines.BROTA = ''; if (vento) defines.VENTO = ''; if (taboa) defines.TABOA = '';
  const u = { ...uniformes }; if (chao) { defines.CHAO = ''; Object.assign(u, chao); } if (clareira) Object.assign(u, brumaPantano); if (longe) u.longe = { value: longe };
  if (folha) { defines.FOLHA = ''; u.folhaMapa = { value: folha.mapa }; u.folhaMeia = { value: folha.meia }; }   // vitória-régia: a face de cima vem pintada (vitoria.js)
  if (fade) u.fade = { value: 0 }; else u.fade = { value: 0 };
  if (longe) longes.push([u.longe, longe, miudo]);
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, defines, side: THREE.DoubleSide });
  m.userData.projeta = !brota && !vento && !longe && !folha && !fade; m.userData.comum = m.userData.projeta && !chao && !taboa ? (clareira ? 'brejo' : 'mundo') : ''; m.userData.folha = !!folha; return m;   // projeta: o que é grande e parado faz sombra (graficos.js)
}

/** Material de vizinho: uma malha só, com até 8 partes que se mexem (ossos) e uma que fica no chão. nomes: rampas usadas, na ordem dos índices da malha. */
export function materialBicho(nomes, grupo = 1) {
  const N = Math.max(24, nomes.length), t = Array.from({ length: N }, (_, i) => TAB_BICHO[nomes[i]] ?? TAB[nomes[i]] ?? [0, 0]), d = Array.from({ length: N }, (_, i) => DET_BICHO[nomes[i]] ?? DET[nomes[i]] ?? [0, 0, 0]);
  const u = { ...uniformes, fade: { value: 0 }, osso: { value: Array.from({ length: 9 * grupo }, () => new THREE.Matrix4()) }, tabCor: { value: tabelaCor(t, d, true) } };
  if (grupo > 1) Object.assign(u, { papos: { value: Array.from({ length: grupo }, () => new THREE.Vector4()) }, olhos: { value: Array.from({ length: grupo }, () => new THREE.Vector3()) } });
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, defines: grupo > 1 ? { OSSOS: '', DOBRA: '', OLHOS: '', GRUPO: grupo } : { OSSOS: '' }, side: THREE.DoubleSide });
}

/** Grava rampas (seca, viva) e região em todos os vértices de uma geometria NÃO indexada; fn(t) → [seca, viva] por triângulo. */
export function pintar(geo, fn, regiaoFn) {
  const n = geo.attributes.position.count, a = new Float32Array(n), b = new Float32Array(n), r = new Float32Array(n);
  const P = geo.attributes.position.array;
  for (let t = 0; t < n / 3; t++) {
    const [s, v] = fn(t);
    const cx = (P[t * 9] + P[t * 9 + 3] + P[t * 9 + 6]) / 3, cz = (P[t * 9 + 2] + P[t * 9 + 5] + P[t * 9 + 8]) / 3;
    const rg = regiaoFn ? regiaoFn(cx, cz) : 0;
    for (let k = 0; k < 3; k++) { a[t * 3 + k] = s; b[t * 3 + k] = v; r[t * 3 + k] = rg; }
  }
  geo.setAttribute('aRampa', new THREE.BufferAttribute(a, 1));
  geo.setAttribute('aRampaViva', new THREE.BufferAttribute(b, 1));
  geo.setAttribute('aRegiao', new THREE.BufferAttribute(r, 1));
  return geo;
}
/** Rampa única (seca = viva) para uma geometria inteira. */
export function cor(geo, seca, viva = seca) { geo = geo.index ? geo.toNonIndexed() : geo; return pintar(geo, () => [seca, viva]); }

// ── sapo: malha com pele (skinning na GPU), 2 tons por face, rampas pelos nomes dos materiais do glb ──
export const RAMPAS_SAPO = {
  Green: [11, 3, 0], Yellow: [7, 15, 0.35], Red: [9, 4, 0.3], Black: [0, 0, 9], Brilho: [7, 7, 9], Linha: [1, 0, 0], Dobra: [3, 1, 0], Grao: [3, 1, 0.35],
  Flanco: [12, 1, 0], Perna: [11, 3, 0], Barra: [15, 9, 0.35], Dedos: [9, 4, 0.35], Teia: [4, 2, 0.1], Labio: [7, 15, 0.35], Pinta: [7, 15, 0.35],
  Alca: [4, 2, 0], Bolsa: [4, 2, 0.35], Tampa: [9, 4, 0.6], Costura: [15, 4, 0.35], Correia: [2, 0, 0], Fivela: [10, 9, 0.5],
  Bolso: [4, 2, 0.22], Argola: [10, 9, 0.5], Carta: [7, 6, 0.4], Lacre: [8, 2, 0], Selo: [12, 1, 0],
  PedraRei: [6, 5, 0.1], PedraPerna: [6, 5, 0.1], OuroRei: [15, 5, 0.1], PedraTrono: [13, 1, 0],   // o Deus Sapo de perto (src/security/deusSapo.js): pedra antiga com musgo, rachadura e ouro
  Pedra: [6, 5, 0], OlhoPedra: [5, 0, 0], OlhoAceso: [10, 9, 0.35],
  FolhaV: [11, 3, 0.35], BordaV: [3, 1, 0], AvessoV: [8, 2, 0], PetalaV: [14, 8, 0.35], AsaV: [7, 12, 0.35], CorpoV: [12, 1, 0],
  Boina: [5, 0, 0], Caule: [3, 1, 0], Crista: [8, 2, 0.2], Bico: [10, 9, 0.2], BicoS: [9, 4, 0.1], PenaG: [7, 6, 0.2], PenaS: [15, 6, 0.1], Lencol: [7, 6, 0.1], Furo: [0, 0, 9], Aro: [9, 4, 0.2], Metal: [6, 5, 0.2],
  Ret0: [8, 2, 0.2], Ret1: [14, 2, 0.2], Ret2: [10, 9, 0.2], Ret3: [12, 1, 0.2], Ret4: [11, 3, 0.2], Ret5: [7, 6, 0.2], Ponto: [15, 4, 0.35], Pompom: [7, 6, 0.35],
  Coroa: [10, 9, 0], Gema: [8, 2, 0], GemaAzul: [12, 1, 0], Quepe: [12, 1, 0.8], Aba: [1, 0, 0], Distintivo: [10, 9, 0.5], Petala: [14, 2, 0], Miolo: [10, 9, 0],
};
export const CHAPEUS = { coroa: ['Coroa', 'Gema', 'GemaAzul'], quepe: ['Quepe', 'Aba', 'Distintivo'], flor: ['Petala', 'Miolo'] };
const DESENHO_ROUPA = `
      uniform vec3 tc[15]; uniform vec4 tp; uniform vec2 tf;
      /** o desenho da roupa num ponto do corpo (metros): 1 listras, 2 bolas, 3 gomos, 4 manchas, 5 escamas, 6 estrelas, 7 faixa do dorso, 8 ataduras */
      bool desenhoEm(vec3 q){
        float n = tp.y, l = tp.z;
        if (tp.x < 0.5) return false;
        if (tp.x < 1.5) return fract(q.z * n * 4.0 + 0.2) < l;
        if (tp.x < 2.5) { vec3 c = q * n * 4.5 + vec3(0.5, 0.2, 0.4); return length(fract(c) - 0.5 + 0.12 * sin(floor(c.zxy) * 2.4)) < l * 1.25; }
        if (tp.x < 3.5) return fract(atan(q.x, q.y - 0.22) * 1.6 * n + 0.5 + 0.5 * l) < l;
        if (tp.x < 4.5) return sin(q.x * n * 4.2 + 1.3) * sin(q.y * n * 4.0 + 0.4) + 0.8 * sin(q.z * n * 3.6 + q.x * 5.0) > l;
        if (tp.x < 5.5) { vec2 e = vec2(q.x, q.z) * 2.6 * n; e.x += 0.5 * mod(floor(e.y), 2.0); float r = length(vec2(fract(e.x) - 0.5, (fract(e.y) - 0.05) * 0.8)); return r > l - 0.08 && r < l + 0.08; }
        if (tp.x < 6.5) { vec2 e = vec2(q.x, q.z + q.y * 0.6) * 3.6 * n, i = floor(e); vec2 f = abs(fract(e) - 0.5); return hs2(i + 7.0) > 0.45 && f.x + f.y < l && f.x * f.y < l * l * 0.06; }
        if (tp.x < 7.5) return abs(q.x) < l * 0.5;
        return fract((q.z + q.x * (sin(q.z * 9.0) > 0.0 ? 0.55 : -0.4) + q.y * 0.3) * n * 5.0) < l;
      }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i + 40.0), hs2(i + vec2(41.0, 40.0)), f.x), mix(hs2(i + vec2(40.0, 41.0)), hs2(i + 41.0), f.x), f.y); }
      /** a pele das míticas, viva: escama com lava correndo nas juntas, céu com nebulosa e estrelas que piscam, pétala com flores estampadas.
       *  e: o ponto da pele em "quadros" (1 = uma escama) · dorso: 1 na linha das costas */
      void pelagem(vec2 e, float dorso, inout float v, inout vec3 a, inout vec3 b){
        const vec3 PR = vec3(0.0), AE = vec3(0.114, 0.169, 0.325), VI = vec3(0.494, 0.145, 0.325), VM = vec3(1.0, 0.0, 0.302), LA = vec3(1.0, 0.639, 0.0), AM = vec3(1.0, 0.925, 0.153), BR = vec3(1.0, 0.945, 0.91), LI = vec3(0.514, 0.463, 0.612), RO = vec3(1.0, 0.467, 0.659), AZ = vec3(0.161, 0.678, 1.0), PES = vec3(1.0, 0.8, 0.667);
        if (tp.x < 5.5) {
          vec2 c = e; c.x += 0.5 * mod(floor(c.y), 2.0); vec2 f = vec2(fract(c.x) - 0.5, fract(c.y)); float r = length(vec2(f.x, (f.y - 0.05) * 0.8)), h = hs2(floor(c) + 9.0), lava = ruido(e * 0.55 + vec2(0.0, -tempo * 0.5));
          if (r > 0.42 && r < 0.56) { if (lava > 0.56) { a = lava > 0.7 ? AM : LA; b = a; } else { a = VI; b = PR; } }
          else { if (r < 0.42 && r > 0.27 && f.y > 0.2) a = LA; else if (h > 0.74) a = VI; v += (r < 0.42 ? 0.12 : -0.1) + dorso * 0.1; } }
        else if (tp.x < 6.5) {
          float k = ruido(e * 0.62 + vec2(tempo * 0.05, 3.0)) * 0.65 + ruido(e * 1.5 - tempo * 0.03) * 0.35 + 0.1 * dorso; a = k > 0.8 ? AZ : k > 0.72 ? LI : k > 0.6 ? VI : AE; b = k > 0.8 ? LI : k > 0.72 ? VI : k > 0.6 ? AE : PR;
          vec2 i = floor(e * 1.5), f = abs(fract(e * 1.5) - 0.5); float h = hs2(i + 17.0); if (h > 0.6) { float g = 0.5 + 0.5 * sin(tempo * (1.5 + h * 2.5) + h * 60.0), s = 0.08 + 0.26 * g; if (min(f.x, f.y) < 0.06 && f.x + f.y < s + 0.05) { a = h > 0.88 ? AM : BR; b = a; } } }
        else {
          float k = ruido(e * 0.8) * 0.6 + dorso * 0.55; if (k > 0.66) { a = RO; b = VM; } else if (k > 0.5) { a = PES; b = RO; }
          vec2 c = e * 0.72 + vec2(0.3 * sin(floor(e.y * 0.72) * 2.0), 0.0), i = floor(c), f = fract(c) - 0.5; float h = hs2(i + 5.0), r = length(f), t = atan(f.y, f.x) + h * 6.0, p = 0.27 + 0.1 * cos(t * 5.0);
          if (h > 0.42) { if (r < 0.09) { a = AM; b = LA; } else if (r < p) { a = k > 0.5 ? BR : RO; b = k > 0.5 ? RO : VM; } else if (r < p + 0.06) a = b; } }
      }`;
/** pecas: a malha dos enfeites do catálogo (receitas.js). Uma só por skin: cor, osso e balanço vêm em cada ponto */
export function materialSapo(nome, manchas = null, pecas = null) {
  const [l, s, claro] = RAMPAS_SAPO[nome] ?? [11, 3, 0];
  const comManchas = nome === 'Green' && manchas;
  const nM = comManchas ? manchas.manchas.length : 1;
  const tipo = { Green: 1, Perna: 2, Dobra: 2, Flanco: 2, Grao: 1, Pinta: 1, Dedos: 3, Teia: 3, Barra: 3, Black: 4, Red: 4, Brilho: 4, Linha: 4, Boina: 4, Caule: 4, Lacre: 4, Crista: 4, Bico: 4, BicoS: 4, PenaG: 4, PenaS: 4, Lencol: 4, Furo: 4, Aro: 4, Metal: 4, Pedra: 4, PedraRei: 4, PedraPerna: 4, OuroRei: 4, PedraTrono: 4, OlhoPedra: 4, OlhoAceso: 4 }[nome] ?? 0;   // o que cada malha vira na fantasia: 1 pele, 2 calça, 3 luva, 4 fica como é
  return new THREE.ShaderMaterial({
    name: nome, defines: { TIPO: tipo, ...(pecas ? { PECAS: '' } : nome === 'Green' ? { PELE: '' } : nome === 'Yellow' ? { BARRIGA: '' } : {}), ...(nome === 'Red' ? { OLHO: '' } : nome === 'Black' || nome === 'Brilho' ? { PUPILA: '' } : {}), ...(comManchas ? { MANCHAS: '', NM: nM, ...(manchas.flanco ? { FLANCO: '' } : {}) } : nome === 'PedraRei' || nome === 'PedraPerna' || nome === 'OuroRei' || nome === 'PedraTrono' ? { ANTIGA: ['PedraRei', 'PedraPerna', 'OuroRei', 'PedraTrono'].indexOf(nome), NM: 1 } : nome === 'Perna' ? { PERNA: '', NM: 1 } : ['Dedos', 'Teia', 'Barra'].includes(nome) ? { PE: '', NM: 1 } : { NM: 1 }) },
    uniforms: {
      ...luzDoCeu, ...pecas, tc: uniformes.tc, tp: uniformes.tp, tf: uniformes.tf,
      dorme: uniformes.dorme, fantasia: uniformes.fantasia, pico: uniformes.pico, corteAgua: uniformes.corteAgua, projCam: uniformes.projCam, tempo: uniformes.tempo, aneis: uniformes.aneis, aneisDir: uniformes.aneisDir, aneisCaixa: uniformes.aneisCaixa, luz: uniformes.luz, lim: uniformes.lim, cl: { value: rgb3(l) }, cs: { value: rgb3(s) }, claro: { value: claro },
      ...(nome === 'Perna' ? { abre: { value: new THREE.Vector2() } } : {}),
      ml: { value: rgb3(nome === 'Perna' ? 12 : 3) }, ms: { value: rgb3(nome === 'Perna' ? 12 : 1) },
      mc: { value: comManchas ? manchas.manchas.map((m) => new THREE.Vector4(...m)) : [new THREE.Vector4(0, 0, 0, 1)] },
      esc: { value: comManchas ? manchas.escala : 1 }, ...(comManchas && manchas.flanco ? { fl: { value: manchas.flanco.pontos.map((q) => new THREE.Vector3(...q)) }, fr: { value: manchas.flanco.r } } : {}),
    },
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      varying vec3 vW; varying vec3 vB; varying vec3 vN; uniform float corteAgua; uniform float tempo;
      #ifdef PERNA
      attribute vec2 aDentro; varying float vDentro; uniform vec2 abre;
      #endif
      #ifndef PECAS
      attribute vec3 aFaceta; flat varying vec3 vF;   // a direção da faceta inteira (facetas, em liso.js)
      #endif
      #ifdef PECAS
      attribute vec3 aLuz; attribute vec3 aSom; attribute vec3 aOnde; attribute vec4 aMov; uniform mat4 osso[3]; uniform vec3 atraso; uniform float bate;
      flat varying vec3 vL; flat varying vec3 vS; flat varying float vClaro; flat varying float vTex;
      #endif
      void main(){
        vB = position;
        #ifdef PERNA
        vDentro = aDentro.x - 1.15 * (1.0 - (aDentro.y > 0.0 ? abre.x : abre.y));
        #endif
        #ifdef PECAS
        // aOnde: osso, brilho, quanto bate como asa; aMov: quanto atrasa (balanço), quanto ondula, fase
        vL = aLuz; vS = aSom; vClaro = aOnde.y; vTex = aMov.w; vec3 q = position; float f = max(0.0, abs(q.x) - 0.15) * aOnde.z * bate;
        q.y += f; q.x -= sign(q.x) * abs(f) * 0.35;
        q += atraso * aMov.x; q.x += aMov.y * sin(tempo * 3.1 + aMov.z * 2.0); q.y += aMov.y * 0.5 * sin(tempo * 2.3 + aMov.z * 1.7);
        vec4 w = osso[int(aOnde.x + 0.5)] * vec4(q, 1.0); vec3 nn = mat3(osso[int(aOnde.x + 0.5)]) * normal;
        #else
        #include <skinbase_vertex>
        vec3 objectNormal = aFaceta;
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 w = modelMatrix * vec4(transformed, 1.0); vec3 nn = mat3(modelMatrix) * objectNormal; vF = dot(nn, nn) > 1e-14 ? normalize(nn) : vec3(0.0);
        #endif
        vN = dot(nn, nn) > 1e-14 ? normalize(nn) : vec3(0.0);
        // refração: o que está dentro d'água ondula de leve, mais quanto mais fundo (só na imagem, não mexe na pose)
        float fz = clamp((corteAgua - w.y) * 3.0, 0.0, 1.0);
        w.xz += fz * 0.022 * vec2(sin(tempo * 2.6 + w.y * 16.0 + w.z * 5.0), cos(tempo * 2.2 + w.y * 13.0 + w.x * 5.0));
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
#include <hash_seguro>
#include <ceu_luz>
      #define TEXEL 24.0
      ${BAYER}
      ${AGUA}
      uniform vec3 luz; uniform vec2 lim; uniform vec3 cl; uniform vec3 cs; uniform float claro;
      uniform vec3 ml; uniform vec3 ms; uniform vec4 mc[NM]; uniform float esc;
      const vec3 ml12 = vec3(0.161, 0.678, 1.0);
      uniform float corteAgua; uniform mat4 projCam; uniform float fantasia; uniform float dorme; uniform vec3 pico[16];
      varying vec3 vW; varying vec3 vB;
      #ifdef PERNA
      varying float vDentro;
      #endif
      #ifdef FLANCO
      uniform vec3 fl[5]; uniform float fr;
      #endif
      ${LISA}
      ${DESENHO_ROUPA}
      #ifndef PECAS
      flat varying vec3 vF;
      #endif
      /** o meio do pixel da textura em que o ponto cai: quadradinhos de 1/g m, presos à pele e deitados na face (o "mais próximo" de uma textura pequena) */
      vec3 texel(vec3 q, float g){
        vec3 k = cross(dFdx(q), dFdy(q)), m = abs(k), d = (floor(q * g) + 0.5) / g - q;
        if (m.x >= m.y && m.x >= m.z) d.x = -(k.y * d.y + k.z * d.z) / (k.x == 0.0 ? 1.0 : k.x); else if (m.y >= m.z) d.y = -(k.x * d.x + k.z * d.z) / k.y; else d.z = -(k.x * d.x + k.y * d.y) / (k.z == 0.0 ? 1.0 : k.z);
        return q + d;
      }
      #ifdef PECAS
      flat varying vec3 vL; flat varying vec3 vS; flat varying float vClaro; flat varying float vTex;
      #endif
      void main(){
        vec2 p = floor(gl_FragCoord.xy);
        gl_FragDepth = gl_FragCoord.z;
        // dentro d'água: desenhado na profundidade da superfície (logo à frente dela), para a água não tapar o corpo
        float fundo = corteAgua - vW.y; vec2 naAgua = vec2(0.0);
        if (fundo > 0.0) {
          float t = clamp((corteAgua + 0.05 - cameraPosition.y) / (vW.y - cameraPosition.y), 0.0, 1.0);   // um pouco acima da superfície (marolas)
          vec3 sup = cameraPosition + (vW - cameraPosition) * t;
          vec4 pc = projCam * viewMatrix * vec4(cameraPosition + (sup - cameraPosition) * 0.995, 1.0);
          gl_FragDepth = clamp(pc.z / pc.w * 0.5 + 0.5, 0.0, 1.0); naAgua = sup.xz;
        }
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
        if (dot(n, cameraPosition - vW) < 0.0) n = -n;
        bool xz = mod(p.x + p.y, 2.0) > 0.5;
        #ifdef PECAS
        n = lisa(n); float v = dot(n, luz) + vClaro; vec3 a = vL, b = vS;
        // o pano, o metal, a madeira, a folha e a pétala têm cada um a sua trama (presa à peça, nunca à tela)
        if (vTex > 0.5) {
          if (vTex < 1.5) { if (fract((vB.x + vB.y * 0.8 - vB.z) * 24.0) < 0.2 && fract((vB.x - vB.y + vB.z) * 24.0) < 0.55) a = b; }
          else if (vTex < 2.5) { vec3 h = normalize(luz + normalize(cameraPosition - vW)); float e = dot(n, h); if (e > 0.955 || (e > 0.9 && xz)) { a = vec3(1.0, 0.945, 0.91); b = a; } else if (fract(vB.y * 17.0 + vB.z * 6.0) < 0.14) v -= 0.35; }
          else if (vTex < 3.5) { if (fract(vB.y * 26.0 + sin(vB.x * 40.0 + vB.z * 31.0) * 0.45) < 0.24) a = b; }
          else if (vTex < 4.5) { if (abs(fract(vB.y * 20.0 + abs(vB.x) * 14.0) - 0.5) < 0.1) a = b; }
          else if (fract(sin(dot(floor(vB * 60.0), vec3(12.9, 78.2, 37.7))) * 4375.5) > 0.8) a = b; }
        #else
        if (dot(vF, vF) > 0.1) n = vF;   // a faceta inteira recebe a mesma luz: 2 tons chapados, e xadrez só na que está na passagem
        float v = dot(n, luz) + claro; vec3 a = cl, b = cs;
        #endif
        #ifdef MANCHAS
        // a textura da pele, em pixel grande (o mesmo tamanho do pixel da textura dos vizinhos) e sem pontilhado: manchas do dorso
        vec3 tx = texel(vB * esc, TEXEL) / esc; float d = 1e9;
        for (int i = 0; i < NM; i++) d = min(d, length(tx - mc[i].xyz) / mc[i].w);
        if (d < 1.0) { a = ml; b = ms; }
        #ifdef FLANCO
        // lateral do corpo azul, com filete amarelo: fica atrás da coxa e do cotovelo quando ele senta
        { vec3 q = vec3(abs(tx.x), tx.yz), e; float k = 9.0; for (int i = 0; i < 4; i++) { e = fl[i + 1] - fl[i]; k = min(k, length(q - fl[i] - e * clamp(dot(q - fl[i], e) / dot(e, e), 0.0, 1.0)) / fr); } if (k < 0.62) { a = ml12; b = ml12; } else if (k < 1.0) { a = vec3(1.0, 0.925, 0.153); b = vec3(1.0, 0.639, 0.0); } }
        #endif
        #endif
        #ifdef PERNA
        // perna de perereca-de-olho-vermelho, no verde do corpo. Só a face de dentro da coxa é azul, com um filete amarelo: dobrada, some; esticada, aparece
        // as manchas do dorso continuam na coxa e na batata da perna (onde a peça é grossa), presas à peça e no mesmo pixel grande
        vec2 pg = (floor(vec2(atan(vB.x, vB.z) * 0.08, vB.y * 0.24) * TEXEL) + 0.5) / TEXEL, pm = vec2(pg.x / 0.08 * 1.1, pg.y / 0.24 * 4.2), pi = floor(pm), pf = fract(pm) - 0.5; float ph = hs2(pi + 3.0);
        if (ph > 0.5 && length(vB.xz) > 0.07 && length(pf - 0.16 * vec2(ph - 0.5, 0.5 - ph)) < 0.24 + 0.16 * ph) { a = vec3(0.0, 0.529, 0.318); b = vec3(0.114, 0.169, 0.325); }
        if (vDentro > 0.5) { a = ml; b = ms; }
        else if (vDentro > 0.3) { a = vec3(1.0, 0.925, 0.153); b = vec3(1.0, 0.639, 0.0); }
        #endif
        #if TIPO != 4
        if (fantasia > 0.5 && fantasia < 1.5) {
          // mímico: cara branca com losango preto no olho, camiseta listrada, calça preta, luva branca; o resto vira cinza
          const vec3 BR = vec3(1.0, 0.945, 0.91), CI = vec3(0.761, 0.765, 0.78), ES = vec3(0.373, 0.341, 0.31), PR = vec3(0.0);
          #if TIPO == 1
          a = BR; b = CI; if (vB.y < -0.0052) v += 0.22; vec2 ol = vec2(abs(vB.y + 0.0106), 0.0112 - vB.z);   // lágrima preta em ponta embaixo de cada olho
          if (vB.y > -0.0052) { bool li = fract(vB.y * 330.0) < 0.5; a = li ? PR : BR; b = li ? PR : CI; }
          else if (abs(vB.x) > 0.0024 && ol.y > 0.0 && ol.x * 2.0 + ol.y * 0.7 < 0.0032) { a = PR; b = PR; }
          #elif TIPO == 2
          a = ES; b = PR;
          #elif TIPO == 3
          a = BR; b = CI;
          #else
          float la = dot(a, vec3(0.3, 0.6, 0.1)); a = la > 0.62 ? BR : la > 0.42 ? CI : la > 0.2 ? ES : PR; b = la > 0.62 ? CI : la > 0.42 ? ES : PR;
          #endif
        } else if (fantasia > 4.5) {   // roupa do catálogo: as cores e o desenho vêm da receita
          #ifdef PELE
          if (vB.y > -0.0052) { a = tc[0]; b = tc[1]; vec3 q = vec3(vB.x, vB.z, -vB.y) * 50.0;
            if (tf.y > 0.5) pelagem(vec2(q.x * 2.6 + q.y * 0.7, q.z * 2.6) * 2.3, clamp(1.0 - abs(q.x) * 4.0, 0.0, 1.0), v, a, b);
            else { bool d = desenhoEm(q), e = desenhoEm(q + vec3(0.0, 0.01, 0.014)); if (d) { a = tc[10]; b = tc[11]; } if (d != e || hs3(floor(q * 30.0)) > 0.93) a = b; } }   // relevo na beirada do desenho e um salpicado miúdo
          else if (tf.x < 0.5) { a = tc[12]; b = tc[13]; }
          #elif defined(BARRIGA)
          if (tf.x < 0.5 || vB.y > -0.0052) { a = tc[2]; b = tc[3]; }
          #elif TIPO == 1
          a = tc[4]; b = tc[5];
          #elif TIPO == 2
          a = tc[4]; b = tc[5]; if (tf.y > 0.5) pelagem(vec2(atan(vB.x, vB.z) * 1.3, vB.y * 5.0), 0.3, v, a, b); else if (tp.w > 0.5) { if (tp.x > 3.5 && tp.x < 4.5 ? sin(vB.y * 9.0 + atan(vB.x, vB.z)) > 0.45 : tp.x > 4.5 && tp.x < 6.5 ? abs(fract(vB.y * 5.0 + 0.5 * abs(sin(atan(vB.x, vB.z) * 2.0))) - 0.5) < 0.1 : fract(vB.y * 3.0) < tp.z) { a = tc[10]; b = tc[11]; } }
          #elif TIPO == 3
          a = tc[6]; b = tc[7];
          #endif
        } else if (fantasia > 1.5) {
          const vec3 BR = vec3(1.0, 0.945, 0.91), CI = vec3(0.761, 0.765, 0.78), LI = vec3(0.514, 0.463, 0.612), LA = vec3(1.0, 0.639, 0.0), AM = vec3(1.0, 0.925, 0.153), MR = vec3(0.671, 0.322, 0.212), AZ = vec3(0.161, 0.678, 1.0), AE = vec3(0.114, 0.169, 0.325);
          if (fantasia < 2.5) {   // galinha: penas em escama, bochecha rosada, canela amarela e pé laranja
            #if TIPO == 1
            a = BR; b = CI; vec2 e = vec2(vB.x * 300.0, vB.y * 230.0); e.x += 0.5 * mod(floor(e.y), 2.0); float r = length(vec2(fract(e.x) - 0.5, (fract(e.y) - 0.05) * 0.8));
            if (vB.y > -0.0062) { if (r > 0.42 && r < 0.58) { a = CI; b = LI; } } else if (length(vec2(abs(vB.x) - 0.0036, (vB.z - 0.0082) * 0.9)) < 0.0011) { a = vec3(1.0, 0.467, 0.659); b = a; }
            #elif defined(PERNA)
            float gr = length(vB.xz) + 0.006 * sin(atan(vB.x, vB.z) * 5.0); if (gr > 0.05) { a = BR; b = CI; if (gr < 0.054) a = CI; } else { a = AM; b = LA; if (fract(vB.y * 9.0) < 0.2) a = LA; }   // coxa emplumada, canela amarela com anéis
            #elif TIPO == 2
            a = BR; b = CI;
            #elif TIPO == 3
            a = LA; b = MR;
            #endif
          } else if (fantasia < 3.5) {   // fantasma: o que o lençol não cobre continua branco; os pés, não: são de sapo
            #if TIPO == 1 || TIPO == 2
            a = BR; b = CI;
            #endif
          } else {   // astronauta: macacão branco com faixas; dentro do aquário, a cara de sempre
            #if TIPO == 1
            if (vB.y > -0.0052) { a = BR; b = CI; float f = fract(vB.y * 150.0); if (f < 0.16) { a = LA; b = MR; } else if (f < 0.24) { a = CI; b = LI; } }
            #elif TIPO == 2
            a = BR; b = CI; if (fract(vB.y * 160.0) < 0.2) { a = CI; b = LI; }
            #elif TIPO == 3
            a = AZ; b = AE;
            #else
            float la = dot(a, vec3(0.3, 0.6, 0.1)); a = la > 0.42 ? BR : CI; b = la > 0.42 ? CI : LI;
            #endif
          }
        }
        #endif
        #ifdef OLHO
        if (fantasia > 4.5) { a = tc[8]; b = tc[9]; }
        #endif
        #if !defined(PUPILA) && !defined(OLHO)
        // contorno das míticas: a luz da skin pega a beirada do corpo, em xadrez
        if (tf.y > 0.5 && fantasia > 4.5 && xz && dot(n, normalize(cameraPosition - vW)) < 0.4) { a = tc[14]; b = a; }
        #endif
        #ifdef PUPILA
        if (dorme > 0.5) discard;
        #endif
        #ifdef OLHO
        if (dorme > 0.5) {   // pálpebra: a cor da pele, com o risco do olho fechado
          bool br = fantasia > 0.5 && fantasia < 3.5; a = br ? vec3(1.0, 0.945, 0.91) : vec3(0.0, 0.894, 0.212); b = br ? vec3(0.761, 0.765, 0.78) : vec3(0.0, 0.529, 0.318); if (fantasia > 4.5 && tf.x < 0.5) { a = tc[12]; b = tc[13]; }
          if (abs(vB.z - 0.0119 + 60.0 * (vB.y + 0.0105) * (vB.y + 0.0105)) < 0.00032) { a = vec3(0.0); b = a; }
        }
        #endif
        #ifdef ANTIGA
        {   // em pixel grande e preso à pedra: musgo por cima, rachadura fina e veio de ouro
          #if ANTIGA == 1
          vec3 q = floor(vec3(vB.x, vB.y * 0.3, vB.z) * 46.0) / 46.0;
          #else
          vec3 q = floor(vB * 50.0 * 46.0) / 46.0;
          #endif
          float g = ruido(q.xz * 9.0 + q.y * 5.0) * 0.65 + ruido(q.yx * 17.0 + q.z * 11.0) * 0.35;
          #if ANTIGA == 2
          // placas de ouro no peito, como uma couraça; a boca fica de pedra clara
          if (vB.y > -0.0092 && n.y < 0.3) { float fx = fract(vW.y * 3.4); a = fx > 0.82 ? vec3(0.671, 0.322, 0.212) : vec3(1.0, 0.925, 0.153); b = fx > 0.82 ? a : vec3(1.0, 0.639, 0.0); v += 0.2; }
          else if (g > 0.68) a = vec3(0.761, 0.765, 0.78);
          #elif ANTIGA == 3
          if (fract(vB.y * 2.2) < 0.05) { a = vec3(0.0); b = a; } else if (n.y * 0.5 + (g - 0.5) * 1.6 > 0.42) { a = vec3(0.0, 0.529, 0.318); b = vec3(0.114, 0.169, 0.325); }
          #else
          float m = n.y * 0.62 + (g - 0.5) * 1.35; if (abs(ruido(q.xy * 7.0 + q.z * 6.0 + 3.0) - 0.5) < 0.035) { a = vec3(0.514, 0.463, 0.612); b = vec3(0.0); v -= 0.15; }
          if (m > 0.5) { a = m > 0.9 && g > 0.7 ? vec3(0.0, 0.894, 0.212) : vec3(0.0, 0.529, 0.318); b = vec3(0.373, 0.341, 0.31); }   // sombra nunca azul-escura: é a cor do céu, e o braço sumia nele
          #endif
        }
        #endif
        vec3 c = v > lim.x ? a : (v > lim.y ? (xz ? b : a) : b);
        #ifdef PECAS
        if (vClaro > 5.0) c = vL;
        #else
        if (claro > 5.0) c = cl;
        #endif
        if (fundo > 0.0) {
          // imersão: a cor da pele vira verde-azulada (luz: verde-água, sombra: azul-escuro), pontilhada pela profundidade;
          // mais fundo, o corpo se desfaz na cor da própria água. As linhas da água passam por cima dele.
          float b = bayer(p), re = relevo(naAgua);
          if (anelEm(naAgua) > b * 0.8 || (fundo > 0.05 && re > 1.3 && re < 1.3 + traco(naAgua))) discard;
          #ifdef PE
          const float some = 0.3;   // os dedos ficam mais inteiros: esticados no nado, são eles que desenham o pé
          #else
          const float some = 0.62;
          #endif
          if (b < clamp((fundo - 0.1) * 1.5, 0.0, some)) discard;
          float lc = dot(c, vec3(0.3, 0.6, 0.1));
          vec3 agua = lc > 0.42 ? vec3(0.0, 0.529, 0.318) : vec3(0.114, 0.169, 0.325);
          if (fantasia > 0.5) {   // com roupa a pele não é verde: a mesma cor vista através da água (mais escura e azulada, ainda uma das 16)
            vec3 t = c * vec3(0.62, 0.78, 0.86) + vec3(0.0, 0.03, 0.09), m = c; float md = 9.0; for (int i = 0; i < 16; i++) { vec3 e = (pico[i] - t) * vec3(0.8, 1.1, 0.8); float q = dot(e, e); if (q < md) { md = q; m = pico[i]; } }
            if (bayer(p + vec2(2.0, 1.0)) < clamp(0.35 + fundo * 3.0, 0.0, 0.88)) c = fundo > 0.26 && xz ? vec3(0.114, 0.169, 0.325) : m;
          } else {
          #ifdef PE
          c = lc > 0.72 ? vec3(0.0, 0.894, 0.212) : (lc > 0.4 || xz ? vec3(0.0, 0.529, 0.318) : agua);
          #else
          if (bayer(p + vec2(2.0, 1.0)) < clamp(0.3 + fundo * 6.0, 0.0, 1.0)) c = fundo > 0.22 && xz ? vec3(0.114, 0.169, 0.325) : agua;
          #endif
          }
          // linha d'água: um fio claro e quebrado onde a pele fura a superfície
          if (abs(n.y) < 0.75 && fundo < 0.014 + 0.01 * sin(vW.x * 21.0 + vW.z * 17.0 + tempo * 3.0)) c = xz ? vec3(1.0, 0.945, 0.91) : vec3(0.161, 0.678, 1.0);
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

// ── água: cor pela profundidade, marola que escorre, anéis do sapo, espuma que lambe a margem; pixel puro ──
// rasa: profundidade em que a água começa a escurecer
export function materialAgua({ rasa = 0.9 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { tempo: uniformes.tempo, aneis: uniformes.aneis, aneisDir: uniformes.aneisDir, aneisCaixa: uniformes.aneisCaixa, rasa: { value: rasa },
      ...luzDoCeu,
      luzCeu: uniformes.luzCeu, corReflexo: uniformes.corReflexo, molhado: uniformes.molhado },
    transparent: false,
    vertexShader: `attribute float aProf; attribute float aVel; varying float vP; varying float vV; varying vec3 vW;
      void main(){ vP = aProf; vV = aVel; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
#include <hash_seguro>
#include <ceu_luz>
uniform vec4 luzCeu; uniform vec3 corReflexo; uniform vec2 molhado;
varying float vP; varying float vV; varying vec3 vW; uniform float rasa;
      ${BAYER}
      ${AGUA}
      void main(){
        if (vP < 0.035) discard;
        vec2 p = floor(gl_FragCoord.xy);
        const vec3 fundo = vec3(0.114, 0.169, 0.325), azul = vec3(0.161, 0.678, 1.0), branco = vec3(1.0, 0.945, 0.910), verde = vec3(0.0, 0.529, 0.318), lav = vec3(0.514, 0.463, 0.612);
        float b = bayer(p), dcam = length(cameraPosition - vW);
        vec2 q = (floor(vW.xz * 24.0) + 0.5) / 24.0;   // pixel preso à água
        float re = relevo(q), esc = clamp((vP - rasa + re * 0.05) * 1.5 / rasa, 0.0, 0.75);
        bool escura = b < esc; vec3 c = escura ? fundo : azul;
        // perto da margem o fundo aparece esverdeado
        if (vP < 0.3 && b < (0.3 - vP) * 1.5) c = verde;
        // marola: crista clara e, do lado de baixo dela, um fio de sombra; ao longe vira pontilhado e some
        float longe = 1.0 - smoothstep(12.0, 26.0, dcam);
        if (bayer(p + vec2(1.0, 3.0)) < longe) {
          float tr = traco(q);
          if (re > 1.3 && re < 1.3 + tr) c = esc > 0.2 ? azul : branco;
          else if (re < -1.35 && re > -1.35 + tr) c = esc > 0.35 ? fundo : (mod(p.x + p.y, 2.0) > 0.5 ? lav : azul);
        }
        // brilho do sol: pedacinhos das cristas mais altas piscam
        if (re > 1.95) { vec2 cel = floor(vW.xz * vec2(5.0, 9.0)); float h = hs2(cel); if (h < 0.16 && sin(tempo * 1.7 + h * 90.0) > 0.35) c = branco; }
        // correnteza: riscos de espuma que descem com ela
        if (vV > 1.1 && b < clamp((vV - 1.1) * 0.6, 0.0, 0.8)) c = branco;
        c = graduar(c, true, p);
        // caminho de luz do sol baixo ou da lua: riscos deitados que tremem com a marola
        if (luzCeu.w > 0.0) {
          vec3 rf = reflect(normalize(vW - cameraPosition), vec3(0.0, 1.0, 0.0));
          vec2 a = normalize(rf.xz), l = normalize(luzCeu.xz + 1e-4); float lado = abs(a.x * l.y - a.y * l.x), alto = abs(rf.y - luzCeu.y);
          float f = step(0.0, dot(a, l)) * (1.0 - smoothstep(0.0, 0.16, lado + 0.02 * re)) * (1.0 - smoothstep(0.1, 0.55, alto)) * luzCeu.w;
          if (f > 0.0 && b < f * (fract(q.y * 3.0 + re * 0.35) < 0.6 ? 1.1 : 0.35)) c = corReflexo;
        }
        // pingos de chuva: um anel que abre em cada casa da grade, cada um na sua hora
        if (molhado.y > 0.01 && dcam < 22.0) for (int k = 0; k < 2; k++) {
          vec2 g = vW.xz * 2.2 + float(k) * 7.3, cl = floor(g); float h = hs2(cl), t = tempo * 1.3 + h * 7.0, u = fract(t), s = hs2(cl + floor(t) * 1.7);
          if (s < molhado.y && abs(length(fract(g) - 0.3 - 0.4 * vec2(h, s)) - u * 0.34) < 0.05 && b > u * 0.8) c = u < 0.6 ? branco : graduar(azul, true, p);
        }
        // anéis e esteira do sapo
        float an = anelEm(vW.xz); if (an > 0.0 && b < an * 1.5) c = an > 0.35 ? branco : graduar(azul, true, p);
        // espuma da margem: uma língua que vai e volta, com um segundo fio mais fraco que se solta dela
        float vai = sin(tempo * 1.1 + sin(q.x * 0.9) * 1.6 + sin(q.y * 1.1) * 1.4), roi = 0.03 * sin(q.x * 7.0 + q.y * 5.0 + tempo * 0.7);
        float li = 0.058 + 0.014 * vai + roi * 0.4, s2 = 0.15 + 0.045 * vai + roi, fio = min(fwidth(vP) * 1.1, 0.03);
        if (vP < li) c = branco; else if (abs(vP - s2) < fio && hs2(floor(q * 6.0)) < 0.62) c = branco;
        c = enevoar(c, dcam, p);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

// ── bolha da mochila: sabão em pixel. Borda clara (fresnel), miolo quase todo vazado, reflexo de janela e um arco-íris
// curto que escorre pela borda; a casca treme de leve, como bolha de verdade ──
export function materialBolha() {
  return new THREE.ShaderMaterial({
    uniforms: { tempo: uniformes.tempo },
    vertexShader: `uniform float tempo; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 n = normalize(position);
        float o = sin(n.x * 3.0 + tempo * 3.1) * sin(n.y * 4.0 - tempo * 2.3) + 0.6 * sin(n.z * 5.0 + n.y * 2.0 + tempo * 4.2);
        vec4 v = modelViewMatrix * vec4(position * (1.0 + 0.045 * o), 1.0);
        vN = normalize(normalMatrix * n); vV = -v.xyz; gl_Position = projectionMatrix * v;
      }`,
    fragmentShader: `uniform float tempo; varying vec3 vN; varying vec3 vV;
      ${BAYER}
      void main(){
        vec2 p = floor(gl_FragCoord.xy); vec3 n = normalize(vN); float f = 1.0 - max(dot(n, normalize(vV)), 0.0), b = bayer(p);
        const vec3 azul = vec3(0.161, 0.678, 1.0), branco = vec3(1.0, 0.945, 0.910), rosa = vec3(1.0, 0.467, 0.659), amarelo = vec3(1.0, 0.925, 0.153);
        vec3 c;
        // reflexo do céu: janelinha em cima e à esquerda, com um pingo menor embaixo dela; contraluz fino do outro lado
        vec2 j = n.xy - vec2(-0.38, 0.5); j = vec2(j.x + j.y * 0.5, j.y);
        if (abs(j.x) < 0.2 && abs(j.y) < 0.13) c = branco;
        else if (length(n.xy - vec2(-0.58, 0.16)) < 0.085) c = branco;
        else if (f > 0.56) { float g = sin(atan(n.y, n.x) * 2.0 + tempo * 0.9); c = g > 0.72 ? rosa : (g < -0.8 ? amarelo : branco); if (f < 0.68 && b > 0.5) c = azul; }
        else if (f > 0.18 && b < (f - 0.18) * 1.1 + 0.06) c = azul;
        else if (dot(n.xy, vec2(0.6, -0.6)) > 0.62 && b < 0.4) c = branco;
        else discard;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

// ── partículas de pixel (1–3 px; tamanho 4 ou 5: bolhinha vazada; 6: peninha; 7: nuvenzinha), só PICO-8 ──
export function materialParticulas() {
  // aExtra: o tipo (0 ponto e desenhos, 1 poeira, 2 brilho, 3 cisco ou gota, 4 folha), a opacidade e a semente. A poeira é medida em metros; o resto, em pixels do jogo
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    uniforms: { paleta: { value: coresFixas(PICO8.map((_, i) => i)) }, escPx: uniformes.escPx, altura: { value: 390 } },
    vertexShader: `uniform float escPx, altura; attribute float aCor; attribute float aTam; attribute vec3 aExtra; varying float vC; varying float vT; varying vec3 vE;
      void main(){ vC = aCor; vE = aExtra; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); float w = max(gl_Position.w, 0.3), t = aTam;
        if (aExtra.x > 0.5 && aExtra.x < 1.5) { t = min(aTam * altura * projectionMatrix[1][1] / w / escPx, 26.0); vE.y *= smoothstep(0.5, 1.8, w); if (t < 1.5 && aTam > 0.0) t = 1.5; }
        else if (aExtra.x > 1.5 && aExtra.x < 2.5) t = aTam * clamp(9.0 / w, 0.5, 1.25);
        vT = t; gl_PointSize = aTam < 0.02 ? 0.0 : max(1.0, floor(t * escPx + 0.5)); }`,
    fragmentShader: `uniform vec3 paleta[16]; varying float vC; varying float vT; varying vec3 vE;
      void main(){ float al = vE.y; vec3 c3 = paleta[int(vC + 0.5)];
        float n = max(1.0, floor(vT + 0.5)); vec2 g = (floor(gl_PointCoord * n) + 0.5) / n * 2.0 - 1.0;   // cada desenho anda na grade de pixels do jogo
        if (vE.x > 0.5 && vE.x < 1.5) {   // poeira: tufo de beirada irregular, que se desfaz de fora para dentro
          float a = atan(g.y, g.x), r = length(g) * (1.0 + 0.16 * sin(a * 3.0 + vE.z * 40.0) + 0.1 * sin(a * 5.0 - vE.z * 23.0)); al *= 1.0 - smoothstep(0.35, 0.98, r); c3 = mix(c3, vec3(1.0, 0.945, 0.91), 0.28 * smoothstep(0.5, -0.8, g.y + 0.5 * g.x)); }
        else if (vE.x > 1.5 && vE.x < 2.5) {   // brilho: miolo aceso e quatro pontas que afinam
          if (n > 2.5) { vec2 q = abs(g); float m = max(q.x, q.y), k = min(q.x, q.y), miolo = 1.0 - smoothstep(0.2, 0.62, length(g)), ponta = (1.0 - m) * step(k, 0.9 / n); al *= clamp(miolo + ponta * 0.9, 0.0, 1.0); c3 = mix(c3, vec3(1.0, 0.945, 0.91), 0.75 * miolo); } }
        else if (vE.x > 2.5 && vE.x < 3.5) { if (n > 2.5) al *= 1.0 - smoothstep(0.6, 1.15, length(g)); }   // cisco e gota: redondos
        else if (vE.x > 3.5) { float a = vE.z * 6.283; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * g; if (n > 2.5 && abs(q.y) > 0.62 * (1.0 - q.x * q.x)) discard; }
        else if (vT > 5.5) { vec2 q = floor(gl_PointCoord * vT); if (vT < 6.5) { float d = q.x + q.y - 5.0; if (abs(d) > 1.5 || (abs(d) > 0.5 && (q.x > 4.5 || q.y > 4.5 || q.x < 0.5 || q.y < 0.5))) discard; } else { vec2 c = abs(q - 3.0); if (c.x + c.y > 4.5 || (c.x + c.y > 2.5 && mod(q.x + q.y, 2.0) > 0.5)) discard; } }
        else if (vT > 3.5) { vec2 q = floor(gl_PointCoord * vT), m = min(q, vT - 1.0 - q); if (m.x + m.y < 0.5) discard; if (min(m.x, m.y) > 0.5 && !(q.x < 1.5 && q.y < 1.5)) discard; }
        else if (vT > 2.5 && abs(gl_PointCoord.x - 0.5) > 0.2) discard;
        if (al < 0.03) discard; gl_FragColor = vec4(c3, al); }`,
  });
}
