// Capítulo 4: a Serra desenhada em setores de 24 m com 4 níveis de detalhe, tudo numa malha e numa chamada só.
// O que garante que nada muda de forma nem de cor na frente do jogador:
//   FORMA: cada nível é a mesma superfície simplificada pelo ERRO em metros (triângulos grandes só onde o chão é reto). A troca mexe centímetros.
//   COR E LUZ: trilha, rocha, capim e facetas saem de dois mapas presos ao mundo (mapasDoChao), iguais em qualquer nível.
//   CAPIM: a ponta desce até o chão com a distância; quando o nível troca, ele já está no zero.
//   CÂMERA: o nível depende só da distância. Virar a câmera nunca troca nada; o que estoura o TETO encurta o alcance devagar, sempre pelo longe.
// Os níveis 1 a 3 do mapa todo ficam prontos na entrada. O nível 0 só existe em volta do sapo, em VAGAS reaproveitadas conforme ele anda.
import * as THREE from 'three';
import { alturaChao as Y, GAL_BOCAS, peDaParede, CUME, mapasDoChao, dentro, ladeira as ladeiraEm, ateTrilha, rioEm, pocaEm, naGruta, molhada, raiz, SERRA, GRUTA, TOBOGA, PAREDAO, DEGRAUS, TRILHAS } from './serra-forma.js';
import { uniformes, R, alcance, materialMundo } from './material.js';
import { relevoDe } from './colisao.js';

const ladeira = (u, v) => ladeiraEm(u, v, Y);   // o cenário é sempre o relevo, mesmo com o sapo embaixo dele
export const TETO = 84000;             // triângulos por quadro do cenário INTEIRO: chão, plantas, água, queda, Gruta e tobogã (o que não é setor entra em info.resto)
export const PLANTAS = { arvores: 18, pedras: 7, capim: 560, altos: 30 };   // sorteios por setor: a densidade do estudo de tamanho. Não aumentar sem medir (tools/sapo/serra/percurso.mjs orc)
const TAM = 24, CEL = 32, PASSO = TAM / CEL, ERRO = [0, 0.11, 0.3, 0.9], LIM = [16, 44, 95], SOLO = 250, VAGAS = 14, CABE = 13000 * 3, FOLGA = 2, PREPARA = 12;
const MARGEM = 4;   // metros em volta do setor: as copas passam da divisa. Fora disso, o que está fora do cone de visão não é desenhado
const rng = (s) => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pontos = (g) => (g.index ? g.toNonIndexed() : g).attributes.position.array;
const REDONDA = pontos(new THREE.IcosahedronGeometry(1, 1)), VINTE = pontos(new THREE.IcosahedronGeometry(1.06, 0)), OITO = pontos(new THREE.OctahedronGeometry(1.15, 0));   // a de 20 faces é um tico maior: mesma silhueta
const TRONCO = [[5, 1], [5, 1], [3, 1], [3, 1]].map(([l, a]) => pontos(new THREE.CylinderGeometry(0.6, 1, 1, l, a, true)));
/** entorta uma bola pela direção de cada ponta: a mesma conta em todos os níveis, então a silhueta não muda de longe */
const torta = (P, k) => { const Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], e = 1 + 0.17 * Math.sin(2.7 * x + 1.9 * y + k * 2.1) + 0.13 * Math.sin(3.4 * z - 2.2 * y + k * 3.7); Q[i] = x * e; Q[i + 1] = y * (0.5 + 0.5 * e); Q[i + 2] = z * e; } return Q; };
const TORTAS = [0, 1, 2, 3].map((k) => [REDONDA, VINTE, OITO].map((P) => torta(P, k)));   // [forma][0 redonda, 1 vinte faces, 2 oito faces]
// as árvores: cada bola da copa é [x, altura, z, raio, achatada, qual malha usar em cada nível (null = some de longe)]; al = quanto o tronco cresce
const ESPECIES = [
  { al: 1, topo: 1.25, meio: 1.35, base: -1.3, copa: [[0, 0, 0, 1.6, 0.82, [0, 0, 1, 1]], [1, -0.65, 0.4, 1.15, 0.85, [1, 1, 1, 2]], [-0.85, -0.45, -0.6, 1.2, 0.85, [1, 1, 2, null]]] },   // mangueira redonda
  { al: 1.25, topo: 2.3, meio: 1, base: -1.9, copa: [[0, -0.8, 0, 1.2, 1.05, [0, 0, 1, 1]], [0.25, 0.55, -0.1, 0.95, 1.05, [1, 1, 1, 2]], [-0.05, 1.6, 0.05, 0.55, 1.3, [1, 1, 2, null]]] },   // alta e fina
  { al: 1.55, topo: 0.85, meio: 1.6, base: -0.4, copa: [[0, 0, 0, 2, 0.3, [0, 0, 1, 1]], [0.15, 0.62, 0, 1.25, 0.32, [1, 1, 1, 2]], [-0.1, -0.75, 0.1, 0.95, 0.28, [1, 1, 2, null]]] },   // araucária: taça em andares
  { al: 0.7, topo: 0.8, meio: 1.6, base: -1, copa: [[-0.3, 0, 0, 1.7, 0.6, [0, 0, 1, 1]], [1.25, -0.35, 0.3, 1.1, 0.7, [1, 1, 1, 2]], [-1.1, -0.4, 0.8, 0.9, 0.7, [1, 1, 2, null]]] },   // baixa e larga
];
const solto = (a, k) => { const x = Math.sin(a * 91.7 + k * 47.3) * 4371.5; return x - Math.floor(x); };   // sorteio tirado do próprio número da planta: não mexe na fila do sorteio do setor

/** os cristais grandes da Gruta: [u, v, altura, raio, inclinação, giro]. A luz azul da caverna sai deles */
export const CRISTAIS_G = [[-1, -14.6, 3.5, 0.86, 0.1, 0], [-2.2, -14.9, 2.5, 0.58, -0.42, 1], [0.3, -15, 2.7, 0.6, 0.46, 2], [5, -14.6, 2.3, 0.52, 0.3, 1], [-5.7, -13.4, 2.4, 0.55, -0.3, 2]].map(([u, v, ...r]) => [u * 1.3 + GRUTA.u, v + 11 + GRUTA.v - 0.6, ...r]);
const fx = (v) => v.toFixed(3), troca = (m, k, a, b) => { if (!m[k].includes(a)) throw new Error('o material do mundo mudou: ' + a); m[k] = m[k].replace(a, b); };
/** a poça rasa da Gruta [u, v, raio em u, raio em v] e onde pingam as gotas do teto [u, v, atraso]; uma gota cai a cada PINGO_T segundos */
export const POCINHA = [GRUTA.u - 4.6, GRUTA.v + 0.3, 2.7, 1.9], PINGO_T = 2.6, PINGOS = [[-5.5, 0.9, 0], [-3.6, -0.3, 0.9], [-4.7, 1.3, 1.75]].map(([u, v, a]) => [GRUTA.u + u, GRUTA.v + v, a]);
/** a Gruta viva: onda = o coaxo correndo pelas paredes (x, z, segundos desde o coaxo); quem = onde estão as patas */
export const vivaGruta = { gT: uniformes.tempo, gOnda: { value: new THREE.Vector3(0, 0, 99) }, gQuem: { value: new THREE.Vector3() } };
/** a pintura da Serra, usada pelo chão, pelas plantas e pelas peças de pedra: nada de pontinhos soltos. Manchas largas e suaves,
 *  passagem pontilhada estreita entre os tons e, dentro da Gruta, só a luz dos cristais e a da boca */
const PINTURA = `uniform vec3 pico[16]; uniform float gT; uniform vec3 gOnda; uniform vec3 gQuem;
  float rs(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i), hs2(i + vec2(1.0, 0.0)), f.x), mix(hs2(i + vec2(0.0, 1.0)), hs2(i + vec2(1.0, 1.0)), f.x), f.y); }
  float mancha(vec2 q){ return rs(q * 0.16) * 0.6 + rs(q * 0.47 + 9.0) * 0.4; }
  vec3 tons(float t, int a, int b, int c, int d, vec2 p){ t = clamp(t, 0.0, 2.999); float k = floor(t), f = smoothstep(0.3, 0.7, t - k); int i = int(k) + (bac(p) < f ? 1 : 0); return pico[i < 1 ? a : i < 2 ? b : i < 3 ? c : d]; }
  float naCova(vec3 w){ if (w.y > ${fx(GRUTA.teto + 0.3)} || w.y < ${fx(GRUTA.chao - 1.5)}) return -1.0; return 1.0 - length((w.xz - vec2(${fx(SERRA.x + GRUTA.u)}, ${fx(SERRA.z + GRUTA.v)})) / vec2(${fx(GRUTA.ru)}, ${fx(GRUTA.rv)})); }
  vec3 cova(vec3 w, vec3 n, vec2 p, float base){
    float t = base; vec3 d; float l;
    ${CRISTAIS_G.map(([u, v, h]) => `d = vec3(${fx(SERRA.x + u)}, ${fx(GRUTA.chao + h * 0.55)}, ${fx(SERRA.z + v)}) - w; l = length(d); t += ${fx(0.55 + h * 0.38)} * (0.25 + 0.75 * max(0.0, dot(n, d / l))) / (1.0 + l * l * 0.07);`).join('\n    ')}
    t += 1.15 * smoothstep(${fx(SERRA.z + GRUTA.v + 3.5)}, ${fx(SERRA.z + GRUTA.v + GRUTA.rv + 2.5)}, w.z) * (0.7 + 0.3 * n.y);
    t += 0.55 * dot(n, vec3(0.45, 0.35, 0.82)) + 0.5 * (mancha(w.xz * 2.0 + w.y) - 0.5);
    float oa = distance(w, vec3(gOnda.x, ${fx(GRUTA.chao + 0.5)}, gOnda.y)) - gOnda.z * 9.0, onda = gOnda.z < 3.0 ? exp(-oa * oa * (oa > 0.0 ? 3.0 : 0.35)) * (1.0 - gOnda.z / 3.0) : 0.0; t += onda * 1.1;
    // a poça rasa: espelha os cristais em riscos que tremem; as gotas do teto e as patas fazem anéis
    vec2 q = (w.xz - vec2(${fx(SERRA.x + POCINHA[0])}, ${fx(SERRA.z + POCINHA[1])})) / vec2(${fx(POCINHA[2])}, ${fx(POCINHA[3])}); float po = 1.0 - length(q) + 0.16 * (rs(w.xz * 1.7) - 0.5) - 0.05;
    if (n.y > 0.6 && w.y < ${fx(GRUTA.chao + 0.35)} && po > 0.0) {
      float an = 0.0; ${PINGOS.map(([u, v, a]) => `{ float ti = mod(gT + ${fx(a)}, ${fx(PINGO_T)}), dd = distance(w.xz, vec2(${fx(SERRA.x + u)}, ${fx(SERRA.z + v)})) - ti * 0.95; an = max(an, (1.0 - ti / 1.7) * step(abs(dd), 0.035 + 0.02 * ti)); an = max(an, (1.0 - ti / 1.1) * step(abs(dd + 0.3), 0.03)); }`).join(' ')}
      { float dq = distance(w.xz, gQuem.xy), an2 = step(abs(fract(dq * 1.6 - gT * 1.1) - 0.5), 0.05) * step(dq, 1.5) * (1.0 - dq / 1.5) * gQuem.z; an = max(an, an2); }
      float re = 0.0; ${CRISTAIS_G.map(([u, v, h, r]) => `re = max(re, ${fx(0.4 + h * 0.2)} * smoothstep(${fx(r + 0.35)}, 0.0, abs(w.x - ${fx(SERRA.x + u)} + (w.z - ${fx(SERRA.z + v)}) * ${fx((GRUTA.u - 1 - u) * 0.12)} + 0.13 * sin(w.z * 9.0 + gT * 2.4))));`).join(' ')}
      if (an > 0.12) return pico[7]; if (po < 0.05) return pico[12]; return tons(0.35 + re * 2.2 + 0.4 * rs(w.xz * vec2(2.0, 6.0) + gT * 0.4) + onda * 1.4, 1, 1, 12, 7, p); }
    // veios de cristal na pedra: um brilho anda por eles, e o coaxo acende todos
    float ve = abs(rs(vec2(w.x + w.z * 0.35, w.y * 1.2 + w.z * 0.8) * 0.75) - 0.5), ca = 0.5 + 0.5 * sin(gT * 1.4 - (w.x + w.y + w.z) * 0.7);
    if (ve < 0.009 + 0.008 * ca + 0.02 * onda && rs(w.xz * 0.3 + w.y * 0.2 + 4.0) > 0.42) return pico[ca + onda * 2.0 > 0.75 ? (onda > 0.3 ? 7 : 12) : 13];
    return tons(min(t < 1.5 ? t : 1.5 + (t - 1.5) * 0.45, onda > 0.25 ? 2.9 : 2.45), 0, 1, 13, 12, p);
  }`;
/** tira os pontinhos, aperta o recorte em volta do sapo e escurece a Gruta. Serve para qualquer peça de cenário da Serra */
export function pintarSerra(m) {
  Object.assign(m.uniforms, vivaGruta);
  // as duas bocas da galeria: um arco recortado na rocha (a galeria é outra malha, com a própria luz)
  const arco = (a, c, lado, w, de, ate) => `vW.${lado} > ${fx(de)} && vW.${lado} < ${fx(ate)} && length(vec2((vW.${a} - ${fx(c)}) / ${fx(w)}, max(0.0, vW.y - 6.7) / 1.75)) < 1.0`, [bg, bv] = GAL_BOCAS;
  troca(m, 'fragmentShader', 'void main(){', PINTURA + `\n  void main(){ if (vW.y > 5.3 && vW.y < 8.5 && ((${arco('z', SERRA.z + bg.v, 'x', bg.w, SERRA.x + bg.u - 2.4, SERRA.x + bg.u + 2.6)}) || (${arco('x', SERRA.x + bv.u, 'z', bv.w, SERRA.z + bv.v - 2, SERRA.z + bv.v + 1.6)}))) discard;`);
  troca(m, 'fragmentShader', 'if (dcam < 34.0 && bayer(p + vec2(1.0, 2.0)) > smoothstep(20.0, 34.0, dcam) && detalhe(tipoT(r), vW, n)) c =', `
    bool pedraS = r == ${R.rochedo} || r == ${R.rochedoClaro} || r == ${R.rochedoSombra} || r == ${R.matacao} || r == ${R.matacaoLuz} || r == ${R.matacaoPe} || r == ${R.liquen};
    if (naCova(vW) > -0.2 && (r == ${R.brilho} || r == ${R.flRosa})) { float oa = distance(vW.xz, gOnda.xy) - gOnda.z * 9.0, on = gOnda.z < 3.0 ? exp(-oa * oa * 0.3) * (1.0 - gOnda.z / 3.0) : 0.0, li = step(abs(fract((vW.x + vW.z) * 0.32 + vW.y * 0.5 - gT * 0.16) - 0.5), 0.035); c = r == ${R.brilho} ? tons(0.45 + v * 1.5 + 0.25 * smoothstep(0.0, 3.0, vW.y - ${fx(GRUTA.chao)}) + on * 1.4 + li * 1.5, 13, 12, 7, 7, p) : tons(0.3 + v * 1.7 + on * 1.4 + li * 1.5, 2, 13, 14, 7, p); }
    else if (naCova(vW) > -0.14 && r != ${R.brilho}) c = cova(vW, n, p, (r == ${R.rochedoSombra} ? 0.2 : 0.62) - (nivel == 2 && vW.y < ${fx(GRUTA.chao + 0.2)} ? 0.2 : 0.0));
    else if (r == ${R.brilho}) c = tons(0.55 + v * 1.5 + 0.3 * smoothstep(0.0, 3.0, vW.y - ${fx(GRUTA.chao)}), 13, 12, 7, 7, p);
    else if (pedraS) { c = tons(1.15 + v * 1.15 + 0.35 * (mancha(vW.xz * 1.5 + vW.y) - 0.5) - (nivel == 2 && v > lim.y ? 0.8 : 0.0) + (r == ${R.rochedoClaro} || r == ${R.liquen} || r == ${R.matacaoLuz} ? 0.5 : r == ${R.rochedoSombra} || r == ${R.matacaoPe} ? -0.6 : 0.0), 1, 5, 13, 6, p); float mg = mancha(vW.xz * 2.2); if (n.y > 0.72 && distance(vW.xz, vec2(${fx(SERRA.x + PAREDAO.u)}, ${fx(SERRA.z + PAREDAO.v)})) > ${fx(PAREDAO.r + 3)} && mg + (bac(p) - 0.5) * 0.1 > 0.6) c = tons(1.0 + 4.0 * (mg - 0.6) - (nivel == 2 ? 0.8 : 0.0), 1, 3, 11, 11, p); }
    else if (r == ${R.copaViva} || r == ${R.musgo}) c = tons(1.05 + v * 1.55 + 0.25 * n.y - (nivel == 2 && v > lim.y ? 0.8 : 0.0), 1, 3, 3, 11, p);
    else if (r == ${R.sebe}) c = tons(0.75 + v * 1.25 + 0.5 * (mancha(vW.xz * 4.0 + vW.y * 3.0) - 0.5) - (nivel == 2 && v > lim.y ? 0.8 : 0.0), 1, 3, 11, 11, p);
    else if (tipoT(r) > 3.5 && tipoT(r) < 4.5 && dcam < 34.0 && bayer(p + vec2(1.0, 2.0)) > smoothstep(20.0, 34.0, dcam) && detalhe(tipoT(r), vW, n)) c =`);
  // o recorte que mostra o sapo atrás de alguma coisa: justo nele, não na tela toda (folhagem abre o dobro: é macia e não estoura)
  troca(m, 'fragmentShader', 'smoothstep(0.45, 1.0, length(cw - cs * ts) / max(ts, 0.3))', `smoothstep(0.2, 0.44, length(cw - cs * ts) / max(ts, 0.3) / (abs(vR - ${R.sebe}.0) < 0.5 || abs(vR - ${R.copaViva}.0) < 0.5 ? 2.0 : 1.0))`);
  troca(m, 'fragmentShader', 'if (dc < 1.3 && bayer(p) > (dc - 0.55) / 0.75) discard;', 'if (dc < 0.9 && bayer(p) > (dc - 0.45) / 0.45) discard;');
  return m;
}
/** a trilha não é uma fita: serpenteia um pouco e muda de largura. A mesma conta no desenho e no plantio */
const serpenteia = (x, z) => [0.42 * Math.sin(z * 0.31 + 1) + 0.24 * Math.sin(x * 0.53 + z * 0.2), 0.42 * Math.sin(x * 0.29 + 2) + 0.24 * Math.sin(z * 0.57 - x * 0.17)];

/** o material do chão: o do mundo com a cor e a luz lidas dos mapas e o capim que encolhe com a distância */
function materialDaSerra() {
  const M = mapasDoChao(), tex = (d) => { const t = new THREE.DataTexture(d, M.nu, M.nv); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }, m = pintarSerra(materialMundo());
  Object.assign(m.uniforms, { chaoA: { value: tex(M.a) }, chaoB: { value: tex(M.b) }, alcanceK: { value: 1 } });
  troca(m, 'vertexShader', 'void main(){', 'attribute float aPonta; uniform float alcanceK;\n  void main(){');
  // a ponta do capim desce até sumir no chão: a moita rala vai mais longe (128 em diante), a cheia só existe bem perto
  troca(m, 'vertexShader', 'vW = w.xyz; vR', `if (aPonta > 0.5) { bool rala = aPonta > 127.5; float d = distance(w.xz, cameraPosition.xz) / alcanceK; w.y -= ((rala ? aPonta - 128.0 : aPonta) / 180.0 + 0.06) * (rala ? smoothstep(24.0, 41.0, d) : smoothstep(8.5, 15.0, d)); }\n    vW = w.xyz; vR`);
  troca(m, 'fragmentShader', 'void main(){', `uniform sampler2D chaoA; uniform sampler2D chaoB;
  vec2 noMapa(vec2 q){ return ((q - vec2(${fx(SERRA.x + SERRA.u0)}, ${fx(SERRA.z + SERRA.v0)})) / ${fx(M.passo)} + 0.5) / vec2(${fx(M.nu)}, ${fx(M.nv)}); }
  // facetas de triângulo presas ao mundo, um pouco tortas: devolve o meio da faceta
  vec2 faceta(vec2 q, float s){ q /= s; vec2 i = floor(q), g = q - i, c = mod(i.x + i.y, 2.0) > 0.5 ? (g.x + g.y < 1.0 ? vec2(0.333) : vec2(0.667)) : (g.x > g.y ? vec2(0.667, 0.333) : vec2(0.333, 0.667)); return (i + c) * s; }
  /** a normal da faceta: as pedras têm quinas, o capim é liso */
  vec3 normalSolo(vec2 q){ vec4 B = texture2D(chaoB, noMapa(q)); vec3 n; n.xz = (B.rg - 0.5) * 2.008; n.y = sqrt(max(0.02, 1.0 - dot(n.xz, n.xz))); return n; }
  /** pedrinha pintada: 0 nada, 1 luz, 2 corpo, 3 sombra embaixo (no máximo uma por quadrado de 6 pixels) */
  float pedrinhaS(vec2 q, float dens){ vec2 c = floor(q / 6.0); if (hs2(c + 51.0) > dens) return 0.0; float g = hs2(c + 63.0) > 0.55 ? 2.0 : 1.0; vec2 k = q - c * 6.0 - floor(vec2(hs2(c + 71.0) * (5.0 - g), hs2(c + 83.0) * (4.0 - g)));
    if (k.x < 0.0 || k.x > g || k.y < 0.0) return 0.0; if (k.y > g) return k.y < g + 1.5 ? 3.0 : 0.0; if (g > 1.5 && (k.x < 0.5 || k.x > 1.5) && (k.y < 0.5 || k.y > 1.5)) return k.y > 1.5 ? 3.0 : 0.0; return k.y < 0.5 || (k.x < 0.5 && k.y < g) ? 1.0 : 2.0; }
  vec3 pintaSolo(vec3 w, float d, int escuro, vec2 p){
    // de perto o chão é de pixels grandes presos ao mundo (12,5 cm), como o dos outros mapas; de longe ficam só as manchas
    vec2 z = w.xz - vec2(${fx(SERRA.x)}, ${fx(SERRA.z)}), px = floor(z * 8.0); bool pix = d < 34.0 && bayer(p + vec2(1.0, 2.0)) > smoothstep(20.0, 34.0, d) && texture2D(chaoB, noMapa(w.xz)).b * 3.1875 < 0.98 && naCova(w) <= -0.14;
    if (pix) { z = (px + 0.5) / 8.0; w.xz = z + vec2(${fx(SERRA.x)}, ${fx(SERRA.z)}); p = mod(px, 4.0); } vec4 A = texture2D(chaoA, noMapa(w.xz)), B = texture2D(chaoB, noMapa(w.xz));
    float mn = mancha(w.xz), mi = rs(w.xz * 1.1 + 31.0), inc = B.b * 3.1875 + (mi - 0.5) * 0.3 + (rs(w.xz * 3.1) - 0.5) * 0.22, sob = 0.9 * float(escuro) + 1.2 * (1.0 - B.a);
    vec2 torto = 0.7 * sin(w.zx * 0.7 + vec2(0.3, 1.9)) + w.y * vec2(0.3, -0.24), fc = faceta(w.xz + torto, 2.6) - torto; vec3 nf = normalSolo(fc), nl = normalSolo(w.xz);
    if (naCova(w) > -0.14) { float ch = rs(fc * 3.7 + 5.0); return cova(w, normalize(mix(nl, nf, 0.7) + vec3(ch - 0.5, 0.0, rs(fc * 2.9) - 0.5) * 1.3), p, 0.5 + 0.55 * (ch - 0.5) - 0.4 * float(escuro)); }
    float vf = dot(nf, luz), vl = dot(nl, luz);
    // pedra: tom de cada faceta, camadas largas e deitadas, musgo onde ela fica plana
    float camada = 0.4 * (rs(vec2(w.y * 0.75 + 0.5 * sin(w.x * 0.21 + w.z * 0.17), 3.0)) - 0.5), alto = smoothstep(9.0, 17.0, w.y + 4.0 * (mn - 0.5)), pd = 1.0 + vf * 1.35 + camada + 0.55 * alto - sob * 0.8;
    float mo = A.b + (mi - 0.5) * 0.14; if (A.g > 0.5 || mo > 0.52) return tons(1.35 + vl * 0.7 + 0.7 * (mi - 0.5) - sob * 0.6 + (mo > 0.52 ? 0.55 * rs(w.xz * vec2(2.4, 0.8)) : 0.0), 1, 5, 13, mo > 0.52 ? 12 : 13, p);
    if (inc > 0.94) {
      // paredão: bancos de rocha empilhados, cada um com o seu tom, a sombra da junta embaixo, o fio de luz na quina e rachaduras que não se alinham
      float alt2 = w.y + 0.34 * sin(w.x * 0.33 + w.z * 0.27) + 0.16 * sin(w.x * 0.9 - w.z * 0.7), banco = floor(alt2 / 1.15), f = fract(alt2 / 1.15), hb = hs2(vec2(banco, 7.3)), lado = abs(nl.x) > abs(nl.z) ? w.z : w.x, x = (lado + 0.22 * sin(w.y * 2.6)) / (1.7 + 1.5 * hb) + hb * 9.0, bl = floor(x), g = fract(x), hv = hs2(vec2(bl, banco + 3.0));
      float some = 1.0 - smoothstep(30.0, 62.0, d), ing = smoothstep(0.94, 1.5, inc) * some; pd += ing * (0.55 * (hb - 0.5) + 0.42 * (hv - 0.5));
      if (hv > 0.28) pd -= ing * (f < 0.09 ? 0.85 : f < 0.2 ? 0.3 : 0.0); if (hv > 0.5 && g < 0.045) pd -= ing * 0.75; if (f > 0.93 && hv > 0.36) pd += ing * 0.5;
      return tons(pd, 1, 5, 13, 6, p); }
    // trilha: chão batido claro no meio, terra na beira, e a beira se desmancha no capim
    vec2 st = vec2(0.42 * sin(z.y * 0.31 + 1.0) + 0.24 * sin(z.x * 0.53 + z.y * 0.2), 0.42 * sin(z.x * 0.29 + 2.0) + 0.24 * sin(z.y * 0.57 - z.x * 0.17));
    float tr = texture2D(chaoA, noMapa(w.xz + st)).r * 4.25 + 0.55 * (rs(w.xz * 0.9) - 0.5) + 0.35 * (rs(w.xz * 2.7) - 0.5), larg = 1.3 + 0.5 * rs(z * 0.13 + 4.0) + 0.5 * smoothstep(40.0, 120.0, d);
    float ac = hs2(px + 7.0), pe = pix ? pedrinhaS(px, tr < larg ? 0.13 : 0.09 + 0.3 * smoothstep(0.62, 0.8, mi)) : 0.0;
    if (tr < larg) { float tt = 1.0 + 0.72 * smoothstep(0.0, 0.7, larg - tr) + 1.3 * (mn - 0.44) + 0.5 * (mi - 0.5) - sob; if (pe > 0.5) return pico[pe < 1.5 ? 6 : pe < 2.5 ? 13 : 4]; if (pix) tt += (hs2(floor(px / vec2(2.0, 1.0)) + 3.0) < 0.06 ? -0.85 : 0.0) + (ac < 0.04 ? -1.0 : 0.0); return tons(tt, 2, 4, 15, 15, p); }
    float sala = distance(w.xz, vec2(${fx(SERRA.x + PAREDAO.u)}, ${fx(SERRA.z + PAREDAO.v)})) - ${fx(PAREDAO.r)} + 0.8 * (mi - 0.5); if (sala < 0.0) return tons(min(pd - 0.55 + 1.1 * (mi - 0.5), 2.25), 1, 5, 13, 6, p);
    // no alto da serra o capim vai dando lugar à laje de pedra, em ilhas
    if (pe > 0.5) return pico[pe < 1.5 ? 6 : pe < 2.5 ? 13 : 1];
    if (w.y + 7.0 * (mn - 0.5) > 28.6) return tons(1.6 + vl * 0.9 + 0.8 * (mi - 0.5) - sob * 0.8, 1, 5, 13, 6, p);
    float tm = 0.7 + 0.72 * vl + 1.9 * (mn - 0.5) + 0.35 * (mi - 0.5) - sob * 0.9 - 0.35 * smoothstep(0.55, 0.94, inc) - 0.35 * (1.0 - smoothstep(0.0, 0.7, tr - larg));
    // falhas de terra e retalhos de capim seco: mais deles quanto mais alto
    float fa = rs(z * 0.55 + 40.0) * 0.7 + rs(z * 1.9 + 3.0) * 0.3, sc = rs(z * 0.21 + 77.0) * 0.65 + rs(z * 0.8 + 5.0) * 0.35, al = smoothstep(4.0, 22.0, w.y);
    if (fa > 0.79 - 0.05 * al + (bac(p) - 0.5) * 0.06) return tons(1.0 + 0.55 * vl + 0.8 * (mi - 0.5) - sob + (pix && ac < 0.12 ? -0.9 : 0.0), 2, 4, 15, 15, p);
    bool seco = sc > 0.74 - 0.12 * al + (bac(p) - 0.5) * 0.12;
    if (pix) {   // traços de capim (colunas de 2 ou 3 pixels), folhinhas escuras e almofadas de musgo
      vec2 cl = vec2(px.x, floor((px.y + floor(hs2(vec2(px.x, 7.0)) * 3.0)) / 3.0)); float h = hs2(cl + 11.0), claro = tm > 1.5 ? 0.42 : tm < 0.75 ? 0.1 : 0.2;
      if (seco) return h < 0.4 ? pico[9] : h < 0.52 ? pico[4] : tons(tm, 1, 3, 11, 11, p);
      if (h < claro) tm += 1.0; else if (h > 0.94) tm -= 0.9; else if (hs2(floor(px / 2.0) + 21.0) < 0.05) tm -= 0.8; }
    else if (seco && bac(p + vec2(2.0, 1.0)) < 0.45) return pico[9];
    return tons(tm, 1, 3, 11, 11, p);
  }
  void main(){`);
  troca(m, 'fragmentShader', 'if (perto > 0.0)', `if (perto > 0.0 && vR < ${SOLO - 0.5})`);   // o chão perto da câmera não se desfaz em pontinhos: atrás dele não há nada para ver
  troca(m, 'fragmentShader', 'if (tapa > 0.0)', `if (tapa > 0.0 && vR < ${SOLO - 0.5})`);   // nem abre buraco: quem livra a vista da encosta é a câmera (encolhe, em serra.js)
  troca(m, 'fragmentShader', 'if (dot(n, cameraPosition - vW) < 0.0) n = -n;', `if (dot(n, cameraPosition - vW) < 0.0) n = -n;\n    bool chaoS = vR > ${SOLO - 0.5}; if (chaoS) n = normalSolo(vW.xz);`);
  troca(m, 'fragmentShader', 'int r = viva ?', 'int r = chaoS ? 0 : viva ?'); troca(m, 'fragmentShader', 'int nivel = v > lim.x', 'int nivel = chaoS || v > lim.x');
  troca(m, 'fragmentShader', 'bool pedraS =', 'if (chaoS) c = pintaSolo(vW, dcam, nivel, p); else {\n    bool pedraS ='); troca(m, 'fragmentShader', '(nivel == 1 && xz ? corT(3, r) : corT(2, r));\n    #ifdef CHAO', '(nivel == 1 && xz ? corT(3, r) : corT(2, r)); }\n    #ifdef CHAO');
  return { m, M };
}
// clareiras das vistas: nada de árvore na frente do horizonte [u, v, raio]
const VISTAS = [[-34, -22, 18], [8, -26, 20], [26, -118, 20], [34, -4, 21], [-52, -30, 14], [-34, 130, 9], [84, 72, 8], [-20, -28, 9], [62, -60, 10]];

/** o que nasce num setor, sempre igual (sorteio com semente) */
function sortear(i, j, u0, v0, mapa) {
  const s = rng(9176 + j * 131 + i * 7919), arvores = [], pedras = [], capim = [];
  for (let k = 0; k < PLANTAS.arvores; k++) {
    const u = u0 + s() * TAM, v = v0 + s() * TAM, a = s(), b = s(), m = dentro(u, v); if ((m > 5 && a > 0.16) || (m >= 1 && k % 2)) continue;
    if (m > -8 && (ateTrilha(u, v) < 3 || VISTAS.some(([p, q, r]) => raiz(u - p, v - q) < r)) || livre(u, v, 2.4)) continue;
    if (m > -4 && ladeira(u, v)) continue; const y = Y(u, v), q = solto(a, 1), w = solto(a, 2), oeste = u < -40, tipo = y > 17 ? (q < 0.55 ? 2 : q < 0.8 ? 1 : 3) : oeste ? (q < 0.4 ? 1 : q < 0.75 ? 0 : 3) : (q < 0.42 ? 0 : q < 0.62 ? 1 : q < 0.72 ? 2 : 3), E = ESPECIES[tipo];
    arvores.push({ u, v, a, b, tipo, giro: a * 40, e: 0.72 + a * 0.62 + (w > 0.86 ? 0.35 : 0), al: (2.7 + b * 2.2) * E.al, y, cor: w < 0.045 ? R.flAmarela : w < 0.085 ? R.flRosa : w < 0.4 ? R.sebe : R.copaViva });
  }
  for (let k = 0; k < PLANTAS.pedras; k++) { const u = u0 + s() * TAM, v = v0 + s() * TAM, a = s(), b = s(); if (ateTrilha(u, v) < 2.6 || livre(u, v, 1.4)) continue; pedras.push({ u, v, a, b, y: Y(u, v) }); }
  // capim em moitas: uns pés em volta de cada pedra e de cada tronco, o resto em touceiras; entre elas fica chão limpo
  const noChao = (u, v) => { const o = (Math.round((v - SERRA.v0) / PASSO) * mapa.nu + Math.round((u - SERRA.u0) / PASSO)) * 4, a = mapa.a; return a[o] < 102 || a[o + 1] > 90 || a[o + 2] > 90; };   // trilha (1,7 m), água e chão molhado já estão no mapa: ler é bem mais barato que medir de novo
  const semCapim = (u, v) => noChao(u, v) || naGruta(u, v) > -0.16 || raiz(u - PAREDAO.u, v - PAREDAO.v) < PAREDAO.r || ladeira(u, v);
  const touca = (u, v, n, l) => { for (let k = 0; k < n; k++) { const g = s() * 6.28, d = l * (0.35 + 0.65 * s()), p = u + Math.cos(g) * d, q = v + Math.sin(g) * d, a = s(), b = s(); if (!semCapim(p, q)) capim.push(p, q, a, b * (1.15 - 0.5 * d / (l + 0.01))); } };
  for (const p of pedras) if (p.a > 0.25) touca(p.u, p.v, 4, 0.55 + p.a); for (const p of arvores) touca(p.u, p.v, 4, 0.9);
  for (let k = 0; k < 90 && capim.length < PLANTAS.capim * 4; k++) touca(u0 + s() * TAM, v0 + s() * TAM, 5 + Math.floor(s() * 5), 0.5 + s() * 0.5);
  // a vegetação de altitude: sorteio próprio, em grupos; quanto mais alto, mais laje, canela-de-ema e sempre-viva
  const altos = [], r = rng(40961 + j * 577 + i * 3301); let gu = 0, gv = 0, gt = 'laje', gn = 0;
  for (let k = 0; k < PLANTAS.altos * 3 && altos.length < PLANTAS.altos; k++) {
    if (gn-- <= 0) { gu = u0 + r() * TAM; gv = v0 + r() * TAM; gn = 1 + Math.floor(r() * 4); const t = r(), h = Y(gu, gv) + 6 * (r() - 0.5); gt = h > 13 ? (t < 0.3 ? 'laje' : t < 0.5 ? 'ema' : t < 0.76 ? 'viva' : t < 0.88 ? 'dourado' : 'bromelia') : (t < 0.17 ? 'laje' : t < 0.42 ? 'dourado' : t < 0.6 ? 'urze' : t < 0.78 ? 'viva' : t < 0.92 ? 'bromelia' : 'ema'); if (gt === 'laje') gn = Math.min(gn, 1); }
    const d = r() * r() * 2.6, an = r() * 6.28, u = gu + Math.cos(an) * d, v = gv + Math.sin(an) * d, a = r(), b = r(), solido = gt === 'laje' || gt === 'urze' || gt === 'ema', raioP = gt === 'laje' ? 1.7 : 0.6;
    if (u < u0 || v < v0 || u >= u0 + TAM || v >= v0 + TAM || dentro(u, v) < -9 || semCapim(u, v) || livre(u, v, raioP + 0.3) || (solido && ateTrilha(u, v) < 1.9 + raioP)) continue;
    if (arvores.some((p) => raiz(p.u - u, p.v - v) < 0.7 + raioP) || pedras.some((p) => raiz(p.u - u, p.v - v) < 0.9 + p.a * 0.9 + raioP * 0.6) || (solido && altos.some((p) => raiz(p.u - u, p.v - v) < raioP + 0.5))) continue;
    let y = Y(u, v); if (gt === 'laje') { const l = [0, 1, 2, 3].map((q) => Y(u + Math.cos(q * 1.571) * 0.8, v + Math.sin(q * 1.571) * 0.8)); if (Math.max(...l) - Math.min(...l) > 0.4) continue; y = (Math.min(...l) + y) / 2; }
    altos.push({ tipo: gt, u, v, a, b, y });
  }
  return { arvores, pedras, capim, altos };
}
/** lugar que precisa ficar livre: água, Gruta, tobogã, Escadaria e Paredão, com r metros de folga */
function livre(u, v, r) {
  if (raiz(u - GAL_BOCAS[1].u, v - GAL_BOCAS[1].v - 1.5) < 3 + r) return true;   // a saída da galeria
  if (peDaParede(u, v) || raiz(u - CUME.u, v - CUME.v) < 10 || raiz(u - CUME.cogumelo[0], v - CUME.cogumelo[1]) < 3.4 + r) return true;
  if (rioEm(u, v) || rioEm(u + r, v) || rioEm(u - r, v) || pocaEm(u, v) || pocaEm(u + r, v) || pocaEm(u - r, v) || naGruta(u, v) > -0.35 || molhada(u, v)) return true;
  if (raiz(u - PAREDAO.u, v - PAREDAO.v) < 13 || (Math.abs(u - 69) < 7 && v > -55 && v < -26)) return true;
  if (u > -40 && u < 4 && v > -30 && v < 86) for (let i = 0; i < TOBOGA.length; i += 6) if (raiz(u - TOBOGA[i].u, v - TOBOGA[i].v) < 2.2 + r) return true;
  if (u > 40 && u < 88 && v > -34 && v < 20) for (const d of DEGRAUS) if (raiz(u - d[0], v - d[1]) < d[3] + r) return true;
  return false;
}

/** o que cresce na beira das trilhas: arbusto, samambaia, touceira, flor e pedra miúda, em grupos com falhas. Uma lista por setor */
function plantarMargens() {
  const L = new Map(), s = rng(5150), NI = SERRA.lu / TAM; let vez = 0;
  for (const T of TRILHAS) for (let i = 0; i < T.length - 1; i++) { const A = T[i], B = T[i + 1], c = raiz(B.u - A.u, B.v - A.v), n = Math.max(1, Math.round(c / 1.15)), nu = -(B.v - A.v) / c, nv = (B.u - A.u) / c;
    for (let k = 0; k < n; k++) for (const lado of [-1, 1]) { vez += 0.21; const cheio = 0.5 + 0.5 * Math.sin(vez * 0.9 + lado * 1.7) * Math.cos(vez * 0.37), x = s(), a = s(), b = s(), f = (k + s()) / n, d = lado * (1.95 + a * a * 1.9); if (x > 0.25 + 0.75 * cheio) continue;
      const u = A.u + (B.u - A.u) * f + nu * d, v = A.v + (B.v - A.v) * f + nv * d; if (ateTrilha(u, v) < 1.8 || livre(u, v, 0.7) || ladeira(u, v)) continue;
      const t = s(), tipo = t < 0.24 ? 'arbusto' : t < 0.5 ? 'samambaia' : t < 0.74 ? 'pedrinhas' : t < 0.85 ? 'flor' : 'touca', q = Math.floor((v - SERRA.v0) / TAM) * NI + Math.floor((u - SERRA.u0) / TAM); if (!L.has(q)) L.set(q, []); L.get(q).push({ tipo, u, v, a, b, y: Y(u, v) }); } }
  return L;
}

/** cria a malha. Montar é aos poucos: `pausa()` é esperada entre os setores para a tela de carregamento andar */
export async function criarSetores(col, pausa) {
  const { m: mat, M: mapa } = materialDaSerra();
  const SX = SERRA.x, SZ = SERRA.z, NI = SERRA.lu / TAM, NJ = SERRA.lv / TAM, S = [];
  let pos = new Float32Array(1 << 21), cor = new Uint8Array((1 << 21) / 3 * 4 | 0), n = 0, fim = Infinity;
  const v3 = (x, y, z, c, ponta = 0) => {
    if (n >= fim) return; if ((n + 1) * 3 > pos.length) { const p = new Float32Array(pos.length * 2); p.set(pos); pos = p; const q = new Uint8Array(cor.length * 2); q.set(cor); cor = q; }
    const k = n * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; const q = n * 4; cor[q] = cor[q + 1] = c; cor[q + 2] = 4; cor[q + 3] = ponta; n++;
  };
  const forma = (F, x, y, z, sx, sy, sz, r, c) => { const C = Math.cos(r), Q = Math.sin(r); for (let i = 0; i < F.length; i += 3) v3(x + (F[i] * C + F[i + 2] * Q) * sx, y + F[i + 1] * sy, z + (F[i + 2] * C - F[i] * Q) * sz, c); };
  // ── o chão: a grade de 0,75 m do setor, simplificada por metades de triângulo (RTIN). O erro de cada ponto já inclui o dos filhos: nunca fica buraco dentro do setor ──
  const W = CEL + 1, alt = new Float32Array(W * W), err = new Float32Array(W * W), pai = [];   // pai: todos os triângulos da árvore, dos maiores para os menores [ax, ay, bx, by, cx, cy]
  { let L = [[0, 0, CEL, CEL, CEL, 0], [CEL, CEL, 0, 0, 0, CEL]]; while (L.length) { const F = []; for (const t of L) { const [ax, ay, bx, by, cx, cy] = t, mx = (ax + bx) / 2, my = (ay + by) / 2; if (mx % 1 || my % 1) continue; pai.push(t); F.push([cx, cy, ax, ay, mx, my], [bx, by, cx, cy, mx, my]); } L = F; } }
  function medir(s) {
    const i0 = Math.round((s.u0 - SERRA.u0) / PASSO), j0 = Math.round((s.v0 - SERRA.v0) / PASSO); for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) alt[b * W + a] = Y(s.u0 + a * PASSO, s.v0 + b * PASSO); err.fill(0);
    for (let k = pai.length - 1; k >= 0; k--) { const [ax, ay, bx, by, cx, cy] = pai[k], mx = (ax + bx) / 2, my = (ay + by) / 2, m = my * W + mx; let e = Math.abs((alt[ay * W + ax] + alt[by * W + bx]) / 2 - alt[m]) * mapa.a[(Math.min(mapa.nv - 1, j0 + my) * mapa.nu + Math.min(mapa.nu - 1, i0 + mx)) * 4 + 3] / 100;
      const x1 = (ax + cx) / 2, y1 = (ay + cy) / 2, x2 = (bx + cx) / 2, y2 = (by + cy) / 2; if (!(x1 % 1) && !(y1 % 1)) e = Math.max(e, err[y1 * W + x1]); if (!(x2 % 1) && !(y2 % 1)) e = Math.max(e, err[y2 * W + x2]); err[m] = Math.max(err[m], e); }
  }
  function* solo(s, nv) {   // conta com medir(s) já feito, menos no nível 0, que é a grade inteira
    const X = SX + s.u0, Z = SZ + s.v0, p = (a, b) => v3(X + a * PASSO, alt[b * W + a], Z + b * PASSO, SOLO), beira = [[], [], [], []];
    if (!nv) {   // a diagonal é a mesma de alturaMalha (terreno.js): as patas pisam exatamente no que se vê
      for (let b = 0; b < W; b++) for (let a = 0; a < W; a++) alt[b * W + a] = Y(s.u0 + a * PASSO, s.v0 + b * PASSO);
      const A = Float32Array.from(alt), i0 = Math.round((s.u0 - SERRA.u0) / PASSO), j0 = Math.round((s.v0 - SERRA.v0) / PASSO), q = (a, b) => v3(X + a * PASSO, A[b * W + a], Z + b * PASSO, SOLO); yield;
      for (let b = 0; b < CEL; b++) { if (b % 2) yield; for (let a = 0; a < CEL; a++) if ((a + b + i0 + j0) % 2) { q(a, b); q(a, b + 1); q(a + 1, b); q(a + 1, b); q(a, b + 1); q(a + 1, b + 1); } else { q(a, b); q(a, b + 1); q(a + 1, b + 1); q(a, b); q(a + 1, b + 1); q(a + 1, b); } }
      for (const y of A) { s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y); } alt.set(A); for (let a = 0; a <= CEL; a++) for (const l of beira) l.push(a);
    } else {
      const E = ERRO[nv], desce = (ax, ay, bx, by, cx, cy) => { const mx = (ax + bx) / 2, my = (ay + by) / 2; if (!(mx % 1) && !(my % 1) && err[my * W + mx] > E) { desce(cx, cy, ax, ay, mx, my); desce(bx, by, cx, cy, mx, my); return; } p(ax, ay); p(bx, by); p(cx, cy); for (const [a, b] of [[ax, ay], [bx, by], [cx, cy]]) { if (!b) beira[0].push(a); if (b === CEL) beira[1].push(a); if (!a) beira[2].push(b); if (a === CEL) beira[3].push(b); } };
      desce(0, 0, CEL, CEL, CEL, 0); desce(CEL, CEL, 0, 0, 0, CEL);
    }
    // saia: tapa a fresta (de centímetros) entre setores de níveis diferentes
    beira.forEach((l, k) => { const L = [...new Set(l)].sort((a, b) => a - b), q = (t, h) => { const [a, b] = k === 0 ? [t, 0] : k === 1 ? [t, CEL] : k === 2 ? [0, t] : [CEL, t]; v3(X + a * PASSO, alt[b * W + a] - h, Z + b * PASSO, SOLO); }; for (let i = 0; i < L.length - 1; i++) { q(L[i], 0); q(L[i + 1], 0); q(L[i], 0.9); q(L[i + 1], 0); q(L[i + 1], 0.9); q(L[i], 0.9); } });
  }
  function* plantas(s, nv) {
    for (const { u, v, a, e, al, y, tipo, giro, cor: k } of s.arvores) {
      if (!nv) yield; const x = SX + u, z = SZ + v, C = Math.cos(giro), Q = Math.sin(giro), fora = nv < 2 && dentro(u, v) < -9; forma(TRONCO[nv], x, y + al * 0.5 - 0.2, z, 0.27 * e, al, 0.27 * e, a * 6, R.tronco);
      ESPECIES[tipo].copa.forEach(([dx, dy, dz, r, h, M], i) => { const q = M[fora ? 2 : nv]; if (q === null) return; if (i && nv > 2 && dentro(u, v) < -9) return; const rr = r * e * (0.88 + 0.24 * solto(a, i + 5)); forma(TORTAS[(i + Math.floor(a * 40)) % 4][q], x + (dx * C + dz * Q) * e, y + al + dy * e, z + (dz * C - dx * Q) * e, rr, rr * h, rr, giro + dx, k); });   // onde o sapo não chega, a copa nunca é vista de perto
    }
    if (nv < 3) for (const { u, v, a, b, y } of s.pedras) { const L = 0.4 + a, F = TORTAS[Math.floor(a * 91) % 4]; forma(F[nv < 2 && a > 0.5 ? 0 : nv > 1 && a < 0.5 ? 2 : 1], SX + u, y + 0.02, SZ + v, L, 0.42 + b * 0.72, 0.4 + a * 0.8, b * 6, a > 0.7 ? R.rochedoClaro : R.rochedo); if (a > 0.45 && nv < 2) for (const q of [0, 1]) { const g = b * 9 + q * 2.4, w = L * (0.95 + 0.25 * q), h = 0.16 + 0.2 * solto(a, q); forma(F[2 - (nv ? 0 : 1)], SX + u + Math.cos(g) * w, y + 0.03, SZ + v + Math.sin(g) * w, h * 1.4, h, h * 1.1, g, R.rochedo); } }   // as grandes vêm com lascas no pé
    if (nv < 3) for (const p of s.margem) { if (!nv) yield; margem(p, nv); }
    if (nv < 3) for (const p of s.altos) { if (!nv) yield; altitude(p, nv); }
    if (nv < 2) for (let k = 0; k < s.capim.length; k += nv ? 16 : 4) { if (!nv && !(k % 96)) yield; const [u, v, a, b] = [s.capim[k], s.capim[k + 1], s.capim[k + 2], s.capim[k + 3]]; tufo(u, v, Y(u, v), a, 0.24 + b * 0.36, nv ? 1 : 3, k % 16 ? 0 : 128); }
  }
  /** um pé de capim: folhas finas que abrem para fora, umas claras e outras escuras. longe = 128: esse vai até mais longe */
  function tufo(u, v, y, a, h, n, longe) { const x = SX + u, z = SZ + v; h = Math.min(h, 0.68); for (let l = 0; l < n; l++) { const r = a * 6 + l * 2.1, q = 0.085 + a * 0.045, C = Math.cos(r) * q, Q = Math.sin(r) * q, k = (l + Math.floor(a * 7)) % 3 ? R.capimPonta : R.capimMeio, t = h * (l ? 0.72 : 1), ab = 0.05 + h * 0.36; v3(x - C, y - 0.03, z - Q, k); v3(x + C, y - 0.03, z + Q, k); v3(x + Q / q * ab, y + t, z - C / q * ab, k, Math.round(t * 180) + (l ? 0 : longe)); } }
  /** uma folha fina em lança, do pé (x, y, z) para o rumo r, com a altura h e o alcance d; encolhe com a distância feito o capim */
  const lanca = (x, y, z, r, d, h, w, k, sobe = 0) => { const C = Math.cos(r), Q = Math.sin(r), m = sobe ? 0 : Math.round(Math.min(0.7, h) * 180) + 128; v3(x - Q * w, y, z + C * w, k); v3(x + Q * w, y, z - C * w, k); v3(x + C * d, y + h, z + Q * d, k, m); };
  /** a vegetação de altitude: laje de pedra com líquen, canela-de-ema, sempre-viva, bromélia, almofada de urze e capim dourado */
  function altitude({ tipo, u, v, a, b, y }, nv) {
    const x = SX + u, z = SZ + v, g = b * 20;
    if (tipo === 'laje') { const L = 0.75 + a * 0.75, F = TORTAS[Math.floor(b * 4)]; forma(F[nv ? 2 : 1], x, y - 0.03, z, L, 0.15, L * 0.72, g, a > 0.5 ? R.liquen : R.rochedoClaro); if (nv < 2) for (const q of [0, 1]) { const w = L * (0.98 + 0.2 * q), h = 0.13 + 0.12 * solto(a, q); forma(F[2], x + Math.cos(g + q * 2.3) * w, y + 0.02, z + Math.sin(g + q * 2.3) * w, h * 1.5, h, h * 1.2, g + q, q ? R.rochedo : R.rochedoClaro); } return; }
    if (tipo === 'urze') { const e = 0.26 + a * 0.2, k = a > 0.45 ? R.flRosa : R.sebe; forma(TORTAS[Math.floor(b * 4)][nv ? 2 : 1], x, y + e * 0.3, z, e * 1.2, e * 0.66, e * 1.05, g, R.sebe); if (nv < 2) for (let i = 0; i < (nv ? 2 : 5); i++) { const r = g + i * 1.3, X = x + Math.cos(r) * e * 0.8, Z = z + Math.sin(r) * e * 0.72, Y1 = y + e * (0.66 + 0.1 * (i % 2)); v3(X - 0.07, Y1, Z, k); v3(X + 0.06, Y1 + 0.02, Z + 0.05, k); v3(X, Y1 + 0.09, Z - 0.05, k); } return; }
    if (tipo === 'ema') {   // canela-de-ema: caule escuro que se divide, com um penacho de folhas em cada ponta
      const H = 0.5 + a * 0.45; for (let i = 0; i < (nv > 1 ? 1 : 2 + (a > 0.5)); i++) { const r = g + i * 2.2, d = 0.13 + 0.12 * i, h = H * (1 - i * 0.2), X = x + Math.cos(r) * d, Z = z + Math.sin(r) * d, e = 0.05; for (let q = 0; q < 3; q++) { const A = q * 2.094, B = A + 2.094, p = (t, w, hy, ox, oz) => v3(ox + Math.cos(t) * w, hy, oz + Math.sin(t) * w, R.tronco); p(A, e * 1.3, y - 0.05, x, z); p(A, e, y + h, X, Z); p(B, e * 1.3, y - 0.05, x, z); p(B, e * 1.3, y - 0.05, x, z); p(A, e, y + h, X, Z); p(B, e, y + h, X, Z); }
        for (let q = 0; q < (nv ? 4 : 9); q++) { const r2 = g + q * 2.4; lanca(X, y + h - 0.02, Z, r2, 0.3 - 0.012 * q, 0.1 + 0.032 * q, 0.045, q % 3 ? R.copaViva : R.capimPonta, 1); } if (!nv && b > 0.45) forma(OITO, X, y + h + 0.3, Z, 0.07, 0.1, 0.07, g, R.lilas); }
      return; }
    if (nv > 1) return;
    if (tipo === 'bromelia') { const n = nv ? 5 : 11, E = 0.26 + a * 0.2; for (let q = 0; q < n; q++) { const w = q / n, r = g + q * 2.4; lanca(x, y - 0.02, z, r, E * (1.25 - w * 0.9), E * (0.45 + w * 0.8), 0.06, q > n * 0.72 ? (b > 0.5 ? R.flVermelha : R.flRosa) : q % 3 ? R.sebe : R.capimMeio); } return; }
    if (tipo === 'dourado') { for (let q = 0; q < (nv ? 4 : 11); q++) { const r = g + q * 2.4; lanca(x + Math.cos(r) * 0.05 * (q % 4), y - 0.03, z + Math.sin(r) * 0.05 * (q % 4), r, 0.12 + 0.24 * solto(b, q), 0.36 + 0.3 * solto(a, q), 0.036, q % 4 === 1 ? R.palhaPe : q % 4 === 3 ? R.capimPonta : R.palhaPonta); } return; }
    for (let q = 0; q < (nv ? 3 : 7); q++) {   // sempre-viva: hastes finas, cada uma com o seu botão claro
      const r = g + q * 2.4, d = 0.05 + 0.05 * q, h = 0.3 + 0.3 * solto(a, q), X = x + Math.cos(r) * d * 1.5, Z = z + Math.sin(r) * d * 1.5, m = Math.round(h * 180) + 128, k = b < 0.5 ? R.flBranca : b < 0.8 ? R.flAmarela : R.lilas, C = Math.cos(r + 1.57) * 0.02, Q = Math.sin(r + 1.57) * 0.02, e = 0.062;
      v3(x + Math.cos(r) * d - C, y - 0.03, z + Math.sin(r) * d - Q, R.capimMeio); v3(x + Math.cos(r) * d + C, y - 0.03, z + Math.sin(r) * d + Q, R.capimMeio); v3(X, y + h, Z, R.capimMeio, m);
      for (const [p, s] of [[0, 1], [1.57, 1]]) { const c = Math.cos(r + p) * e * s, o = Math.sin(r + p) * e * s; v3(X - c, y + h, Z - o, k, m); v3(X + c, y + h, Z + o, k, m); v3(X, y + h + 0.09, Z, k, m); } v3(X - e, y + h, Z - e * 0.6, k, m); v3(X + e, y + h, Z - e * 0.6, k, m); v3(X, y + h, Z + e, k, m); }
    if (!nv) for (let q = 0; q < 5; q++) lanca(x, y - 0.02, z, g + q * 1.26, 0.17, 0.06, 0.035, R.capimMeio);
  }
  function margem({ tipo, u, v, a, b, y }, nv) {
    const x = SX + u, z = SZ + v, g = b * 20;
    if (tipo === 'arbusto') { const e = 0.3 + a * 0.26, k = b > 0.5 ? R.sebe : R.copaViva; forma(TORTAS[Math.floor(b * 4)][nv < 2 ? 1 : 2], x, y + e * 0.42, z, e * 1.15, e * 0.85, e, g, k); if (nv < 2) forma(TORTAS[Math.floor(b * 40) % 4][nv ? 2 : 1], x + Math.cos(g) * e, y + e * 0.24, z + Math.sin(g) * e, e * 0.72, e * 0.6, e * 0.7, g, k); return; }
    if (tipo === 'pedrinhas') { for (let i = 0; i < (nv ? nv < 2 ? 2 : 1 : 3); i++) { const h = (0.3 - i * 0.07) * (0.7 + a * 0.6), d = i * 0.36; forma(TORTAS[(i + Math.floor(b * 9)) % 4][nv ? 2 : 1], x + Math.cos(g + i * 2) * d, y + h * 0.12, z + Math.sin(g + i * 2) * d, h * 1.35, h * 0.8, h, g + i, i % 2 ? R.rochedoClaro : R.rochedo); } return; }
    if (nv > 1) return; const longe = 128;
    if (tipo === 'samambaia') { const n = nv ? 4 : 7, L = 0.42 + a * 0.3; for (let i = 0; i < n; i++) { const r = g + i / n * 6.28, C = Math.cos(r), Q = Math.sin(r), q = 0.085, h = L * (0.62 + 0.2 * (i % 2)), k = i % 3 ? R.capimMeio : R.capimPonta, m = Math.round(h * 180) + longe, f = Math.round(h * 0.55 * 180) + longe; v3(x, y, z, k); v3(x + C * L * 0.55 - Q * q, y + h, z + Q * L * 0.55 + C * q, k, m); v3(x + C * L * 0.55 + Q * q, y + h, z + Q * L * 0.55 - C * q, k, m); v3(x + C * L * 0.55 - Q * q, y + h, z + Q * L * 0.55 + C * q, k, m); v3(x + C * L * 1.15, y + h * 0.55, z + Q * L * 1.15, k, f); v3(x + C * L * 0.55 + Q * q, y + h, z + Q * L * 0.55 - C * q, k, m); } return; }
    for (let i = 0; i < (nv ? 2 : 5); i++) tufo(u + Math.cos(g + i * 2.4) * 0.13 * i, v + Math.sin(g + i * 2.4) * 0.13 * i, y, (b * 7 + i * 0.37) % 1, 0.3 + a * 0.3 - i * 0.02, nv ? 1 : 3, longe);
    if (tipo === 'flor') for (let i = 0; i < (nv ? 1 : 3); i++) { const d = 0.2 * i, h = 0.4 + 0.1 * ((i * 2) % 3), X = x + Math.cos(g + i * 2) * d, Z = z + Math.sin(g + i * 2) * d, m = Math.round(h * 180) + longe, k = b < 0.35 ? R.flAmarela : b < 0.7 ? R.flBranca : R.flRosa, C = Math.cos(g + i * 2 + 1.57) * 0.028, Q = Math.sin(g + i * 2 + 1.57) * 0.028, X0 = x + (X - x) * 0.45, Z0 = z + (Z - z) * 0.45; v3(X0 - C, y - 0.04, Z0 - Q, R.capimMeio); v3(X0 + C, y - 0.04, Z0 + Q, R.capimMeio); v3(X, y + h + 0.01, Z, R.capimMeio, m);   // o caule, do chão até a flor
      v3(X - 0.09, y + h, Z, k, m); v3(X + 0.09, y + h, Z, k, m); v3(X, y + h + 0.04, Z - 0.13, k, m); v3(X - 0.09, y + h, Z, k, m); v3(X, y + h + 0.04, Z + 0.13, k, m); v3(X + 0.09, y + h, Z, k, m); }
  }
  /** a sombra do que está plantado vai para o mapa do chão: nada parece solto em cima do capim */
  function sombrear(u, v, r, k) { const { nu, nv, b } = mapa, i0 = (u + r * 0.3 - SERRA.u0) / PASSO, j0 = (v - r * 0.3 - SERRA.v0) / PASSO, q = r / PASSO; for (let j = Math.max(0, Math.ceil(j0 - q)); j <= Math.min(nv - 1, j0 + q); j++) for (let i = Math.max(0, Math.ceil(i0 - q)); i <= Math.min(nu - 1, i0 + q); i++) { const d = raiz(i - i0, j - j0) / q; if (d < 1) { const o = (j * nu + i) * 4 + 3; b[o] = Math.max(70, b[o] - 255 * k * (1 - d * d)); } } }
  // ── entrada: sorteio, colisores e os níveis 1 a 3 do mapa todo ──
  const margens = plantarMargens();
  for (let j = 0; j < NJ; j++) { for (let i = 0; i < NI; i++) {
    const u0 = SERRA.u0 + i * TAM, v0 = SERRA.v0 + j * TAM; let m = -99; for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) m = Math.max(m, dentro(u0 + a * 6, v0 + b * 6)); if (m < -26) continue;
    const s = { u0, v0, x: SX + u0 + TAM / 2, z: SZ + v0 + TAM / 2, y0: 1e9, y1: -1e9, niv: [null], nv: 3, d: 0, margem: margens.get(j * NI + i) ?? [], ...sortear(i, j, u0, v0, mapa) };
    for (const p of s.arvores) sombrear(p.u, p.v, 1.75 * p.e, 0.62); for (const p of s.pedras) sombrear(p.u, p.v, 1 + p.a, 0.5); for (const p of s.margem) if (p.tipo === 'arbusto') { sombrear(p.u, p.v, 1, 0.4); if (dentro(p.u, p.v) > -9) col.adicionar({ x: SX + p.u, z: SZ + p.v, r: 0.26 + p.a * 0.2, base: p.y - 0.4, topo: p.y + (0.3 + p.a * 0.26) * 1.1, tipo: 'pedra' }); }
    for (const p of s.arvores) if (dentro(p.u, p.v) > -9) { const x = SX + p.u, z = SZ + p.v; const E = ESPECIES[p.tipo]; col.adicionar({ x, z, r: 0.27 * p.e + 0.05, base: p.y - 0.5, topo: p.y + p.al, tipo: 'arvore', casca: { n: 5, giro: p.a * 6, y0: p.y - 0.2, y1: p.y + p.al - 0.2, r0: 0.27 * p.e, r1: 0.162 * p.e } }); col.adicionar({ x, z, r: E.meio * p.e, base: p.y + p.al + E.base * p.e, topo: p.y + p.al + E.topo * p.e, tipo: 'copa', soApoio: true }); }
    for (const p of s.pedras) if (dentro(p.u, p.v) > -9) { const r = 0.4 + p.a * 0.9; col.adicionar({ x: SX + p.u, z: SZ + p.v, r: r * 0.88, base: p.y - 0.4, topo: p.y + 0.1 + (0.4 + p.b * 0.7) * 0.9, tipo: 'pedra' }); }
    for (const p of s.altos) { const x = SX + p.u, z = SZ + p.v; sombrear(p.u, p.v, p.tipo === 'laje' ? 1.5 : 0.8, p.tipo === 'laje' || p.tipo === 'urze' ? 0.42 : 0.26);
      if (p.tipo === 'laje') { const L = 0.75 + p.a * 0.75, F = TORTAS[Math.floor(p.b * 4)][1], C = Math.cos(p.b * 20), Q = Math.sin(p.b * 20), f = new Float32Array(F.length); for (let q = 0; q < F.length; q += 3) { f[q] = x + (F[q] * C + F[q + 2] * Q) * L; f[q + 1] = p.y - 0.03 + F[q + 1] * 0.15; f[q + 2] = z + (F[q + 2] * C - F[q] * Q) * L * 0.72; } col.telhado(relevoDe([{ attributes: { position: { array: f } } }]), 'laje'); }
      else if (p.tipo === 'urze') { const e = 0.26 + p.a * 0.2; col.adicionar({ x, z, r: e, base: p.y - 0.3, topo: p.y + e * 0.9, tipo: 'pedra' }); }
      else if (p.tipo === 'ema') col.adicionar({ x, z, r: 0.12, base: p.y - 0.3, topo: p.y + 0.5 + p.a * 0.45, tipo: 'cerca' }); }
    medir(s); for (let nv = 1; nv < 4; nv++) { const de = n; for (const _ of solo(s, nv)); for (const _ of plantas(s, nv)); s.niv.push([de, n - de]); }
    for (let b = 0; b <= 16; b++) for (let a = 0; a <= 16; a++) { const y = Y(u0 + a * 1.5, v0 + b * 1.5); s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y); }
    for (const p of s.arvores) s.y1 = Math.max(s.y1, p.y + p.al + 3);
    s.caixa = new THREE.Box3(new THREE.Vector3(SX + u0 - MARGEM, s.y0 - 7, SZ + v0 - MARGEM), new THREE.Vector3(SX + u0 + TAM + MARGEM, s.y1 + 1, SZ + v0 + TAM + MARGEM));
    // a caixa cresce até caber cada copa inteira (com a parte torta): nenhuma some na beira da tela
    for (const p of s.arvores) for (const [dx, dy, dz, r, h] of ESPECIES[p.tipo].copa) { const a = (raiz(dx, dz) + r * 1.46) * p.e, t = r * h * 1.3 * p.e; s.caixa.expandByPoint(new THREE.Vector3(SX + p.u - a, p.y + p.al + dy * p.e - t, SZ + p.v - a)); s.caixa.expandByPoint(new THREE.Vector3(SX + p.u + a, p.y + p.al + dy * p.e + t, SZ + p.v + a)); }
    S.push(s);
  } await pausa(j / NJ); }
  // ── as vagas do nível 0 ficam no fim da mesma malha ──
  const fixos = n, total = n + VAGAS * CABE; { const p = new Float32Array(total * 3); p.set(pos.subarray(0, n * 3)); pos = p; const c = new Uint8Array(total * 4); c.set(cor.subarray(0, n * 4)); cor = c; }
  const vagas = Array.from({ length: VAGAS }, (_, k) => ({ de: fixos + k * CABE, s: null })), g = new THREE.BufferGeometry(), aP = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage), bC = new THREE.InterleavedBuffer(cor, 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', aP); g.setAttribute('aRampa', new THREE.InterleavedBufferAttribute(bC, 1, 0)); g.setAttribute('aRampaViva', new THREE.InterleavedBufferAttribute(bC, 1, 1)); g.setAttribute('aRegiao', new THREE.InterleavedBufferAttribute(bC, 1, 2)); g.setAttribute('aPonta', new THREE.InterleavedBufferAttribute(bC, 1, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(SX, 0, SZ), 1e4);
  const malha = new THREE.Mesh(g, mat), info = { tri: 0, setores: 0, caiu: 0, prontos: 0, msPerto: 0, resto: 0 }; malha.frustumCulled = false; malha.userData.semSombra = true; malha.isBatchedMesh = true;
  Object.assign(malha, { _multiDrawStarts: new Int32Array(S.length), _multiDrawCounts: new Int32Array(S.length), _multiDrawCount: 0, _multiDrawInstances: null, _matricesTexture: null, _indirectTexture: null, _colorsTexture: null });
  let obra = null;   // o setor que está sendo montado: { s, q, passos, n }
  function* erguer(s) { yield* solo(s, 0); yield* plantas(s, 0); }
  function abrirObra(s) {   // pega uma vaga livre ou a do setor mais longe
    let q = null; for (const o of vagas) { if (!o.s) { q = o; break; } if (!q || o.s.d > q.s.d) q = o; } if (q.s) { if (q.s.d <= s.d + FOLGA) return false; q.s.niv[0] = null; q.s = null; }
    obra = { s, q, passos: erguer(s), n: q.de }; return true;
  }
  /** trabalha na obra por até `ms`; o setor só aparece quando fica inteiro */
  function trabalhar(ms) {
    const t = performance.now(), { s, q } = obra; n = obra.n; fim = q.de + CABE; let acabou = false; do acabou = obra.passos.next().done; while (!acabou && performance.now() - t < ms); obra.n = n; fim = Infinity; info.msPerto = Math.max(info.msPerto, performance.now() - t); if (!acabou) return;
    n -= (n - q.de) % 3; s.niv[0] = [q.de, n - q.de]; q.s = s; obra = null; aP.addUpdateRange(q.de * 3, (n - q.de) * 3); bC.addUpdateRange(q.de * 4, (n - q.de) * 4); aP.needsUpdate = true; bC.needsUpdate = true;
  }
  const dist = (s, p) => Math.max(0, raiz(s.x - p.x, s.z - p.z) - TAM * 0.6);
  /** a cada quadro: no máximo 2 ms de obra no setor de perto que falta (tudo = monta todos já, para a chegada) */
  function acompanhar(p, tudo = false) {
    for (const s of S) s.d = dist(s, p);
    do { if (!obra) { let m = null; for (const s of S) if (!s.niv[0] && s.d < LIM[0] + PREPARA && (!m || s.d < m.d)) m = s; if (!m || !abrirObra(m)) break; } trabalhar(tudo ? 1e9 : 2); } while (tudo);
    info.prontos = vagas.filter((q) => q.s).length;
  }
  const corpo = new THREE.Frustum(), M = new THREE.Matrix4(), ve = []; let aperto = 1;   // aperto: encurta o alcance se a vista pesar; volta bem devagar
  malha.onBeforeRender = (rd, cn, cam) => {
    corpo.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const k = Math.min(1, alcance.k), longe = cam.far; let tri = info.resto * 3; ve.length = 0; info.caiu = 0; 
    const mi = alcance.mi, l1 = LIM[1] * k * mi * (0.5 + 0.5 * aperto), l2 = Math.max(l1 + 16, LIM[2] * k * aperto), lim = [LIM[0] * k * mi, l1, l2]; mat.uniforms.alcanceK.value = Math.min(k, l1 / LIM[1]);
    for (const s of S) {
      // o nível é decidido para TODOS, vistos ou não: quem entra na tela ao virar a câmera já chega no nível certo
      const d = dist(s, cam.position); let nv = d < lim[0] ? 0 : d < l1 ? 1 : d < l2 ? 2 : 3; if (nv > s.nv && d < lim[s.nv] + FOLGA) nv = s.nv;   // folga: na divisa ele não fica trocando
      s.nv = nv; s.dc = d; if (d > longe || (!info.semCorte && !corpo.intersectsBox(s.caixa))) continue;   // atrás da câmera ou fora das bordas da tela: não é desenhado
      s.usa = nv || s.niv[0] ? nv : 1; tri += s.niv[s.usa][1]; ve.push(s);
    }
    ve.sort((a, b) => a.dc - b.dc);   // de perto para longe: o que está atrás nem chega a ser pintado
    if (info.semCorte); else if (tri > TETO * 3) aperto = Math.max(0.4, aperto - 0.01); else if (tri < TETO * 2.6) aperto = Math.min(1, aperto + 0.0003); info.aperto = aperto;
    // última trava, no mesmo quadro: cai primeiro o que está além do nível 1; se nem isso bastar, o resto, sempre do mais longe para o mais perto
    for (const min of [l1, lim[0], 4]) for (let nv = 2; nv >= (min > 4 ? 1 : 0) && tri > TETO * 3 && !info.semCorte; nv--) for (let i = ve.length - 1; i >= 0 && tri > TETO * 3; i--) if (ve[i].usa === nv && ve[i].dc > min) { tri += ve[i].niv[nv + 1][1] - ve[i].niv[nv][1]; ve[i].usa = nv + 1; info.caiu++; }
    let c = 0; for (const s of ve) { malha._multiDrawStarts[c] = s.niv[s.usa][0]; malha._multiDrawCounts[c++] = s.niv[s.usa][1]; } malha._multiDrawCount = c; info.tri = tri / 3 - info.resto; info.setores = c;
  };
  return { malha, acompanhar, info, setores: S, bytes: pos.byteLength + cor.byteLength };
}
