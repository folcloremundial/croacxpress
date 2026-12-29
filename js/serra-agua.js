// A água da Serra: rio, poças, fios da Escadaria, a grande queda, a névoa e o arco-íris do pé dela. Só desenho: o nível e a correnteza que mexem
// com o sapo continuam em serra.js. A corrente é medida em SEGUNDOS de viagem, não em metros: onde a ladeira aperta, o desenho estica e corre
// mais, e na queda ele acelera como água caindo de verdade. Uma malha para a água, uma para a névoa.
import * as THREE from 'three';
import { alturaUV as Y, raiz, SERRA, GRUTA, QUEDA, CUME, POCAS, DEGRAUS, RIOS, RIO_W, PASSAGENS, TOBOGA, bocaDoRio, pocaEm, rioEm } from './serra-forma.js';
import { AGUA, BAYER, uniformes, luzDoCeu } from './material.js';

const SX = SERRA.x, SZ = SERRA.z, POCO = POCAS[0], NASCENTE = POCAS[DEGRAUS.length + 1], ALTO = QUEDA.topo - POCO.nivel, CAI = Math.sqrt(2 * ALTO / 9.81), DO_CUME = { u: CUME.u, v: CUME.beico, topo: 36.62, alcance: CUME.alcance, alto: 36.62 - NASCENTE.nivel, cai: Math.sqrt(2 * (36.62 - NASCENTE.nivel) / 9.81) };   // segundos que uma gota leva da beirada ao Poço
export const VAO = { alto: 5.2, dura: 7 };   // o Coaxo de Eco abre a cortina: até que altura e por quantos segundos
// tipos: 0 lagoa (corre = para onde a poça anda), 1 rio (a fração do tipo é a espuma de onde a ladeira quebra), 2 queda, 3 espuma em volta da pedra,
// 4 fios soltos na frente da queda, 6 a queda do cume (sem registro e sem vão), 5 o pé de uma quedinha: a água ferve e solta anéis
const FRAG = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 cai; uniform vec3 quem; uniform vec2 vao; uniform vec3 corta; varying vec3 vW; varying vec4 vC; varying float vP;
  ${BAYER}
  ${AGUA}
  float liso(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i), hs2(i + vec2(1.0, 0.0)), f.x), mix(hs2(i + vec2(0.0, 1.0)), hs2(i + vec2(1.0, 1.0)), f.x), f.y); }
  /** espuma levada pela corrente: riscos em raias; s em segundos de viagem, l em metros de lado, quanto = parte da água coberta. 0 nada, 1 cabeça, 2 rastro */
  float raias(float s, float l, float quanto){
    float r = floor(l / 0.13), h = hs2(vec2(r, 3.7)), u = s * 1.05 + h * 23.0, k = floor(u), f = u - k, a = hs2(vec2(r * 1.7 + 0.3, k)), c = 0.22 + 0.5 * h;
    return a > quanto || f > c ? 0.0 : f > c * 0.45 ? 1.0 : 2.0; }   // a cabeça do risco vai na frente (rio abaixo) e o rastro se desfaz atrás
  void main(){
    vec2 p = floor(gl_FragCoord.xy); float b = bayer(p), dcam = length(cameraPosition - vW), tipo = floor(vC.z + 0.5);
    const vec3 fundo = vec3(0.114, 0.169, 0.325), azul = vec3(0.161, 0.678, 1.0), branco = vec3(1.0, 0.945, 0.910), verde = vec3(0.0, 0.529, 0.318), lav = vec3(0.514, 0.463, 0.612), claro = vec3(0.761, 0.765, 0.780);
    vec3 c;
    if (tipo == 2.0 || tipo == 4.0 || tipo == 6.0) {
      // o sapo atrás da queda: a cortina se abre em pontilhado entre ele e a câmera
      vec3 r = quem - cameraPosition; float t = dot(vW - cameraPosition, r) / dot(r, r), perto = distance(vW, cameraPosition + r * t);
      if (t > 0.0 && t < 0.97 && perto < 1.5 * t + 0.35 * b && (perto < 1.1 * t || mod(p.x + p.y, 2.0) < 0.5)) discard;
      if (corta.x >= 0.0 && tipo != 6.0) { float q = ${CAI.toFixed(3)} * sqrt(vC.w) + 0.12 * liso(vec2(vC.y * 5.0, 2.0)) - 0.06; if (q < corta.x && q > corta.y) discard; }   // registro fechado: a última água cai e o ar vem atrás
      float f = vC.w, x = floor(vC.y * 14.0) / 14.0, s = vC.x - tempo;   // f: 0 na beirada, 1 no Poço; s: segundos de queda
      float larga = liso(vec2(x * 1.7 + 3.0, s * 2.3)), fina = liso(vec2(x * 6.5, s * 5.0 + x)), n = larga * 0.55 + fina * 0.45;
      float beira = abs(vC.y) / vP + (liso(vec2(s * 4.0, sign(vC.y) * 7.0)) - 0.5) * (0.12 + 0.3 * f);
      if (tipo == 4.0 ? n < 0.63 + 0.1 * abs(beira) : beira > 1.0 - 0.14 * f) discard;
      // o vão que o Coaxo de Eco abre: a água se afasta para os dois lados
      float h = (1.0 - f) * ${ALTO.toFixed(2)}; if (vao.y > 0.0 && tipo != 6.0 && h < ${VAO.alto.toFixed(1)}) { float g = vao.y * 1.75 * sqrt(max(0.0, 1.0 - h / ${VAO.alto.toFixed(1)})) + 0.12 * sin(s * 9.0 + h * 3.0), e = abs(vC.y - vao.x); if (e < g) discard; if (e < g + 0.16) n = 1.2; }
      // o sapo debaixo da água: ela bate nele, espirra branca em volta e deixa uma sombra seca embaixo
      { vec2 q = vW.xz - quem.xz; float al = vW.y - quem.y, l = length(q), m = 0.34 + 0.22 * max(0.0, -al) + 0.1 * sin(s * 13.0 + al * 5.0); if (l < 2.0 && al < 0.45 && al > -2.6) { if (al < 0.1 && l < m) discard; if (l < m + 0.24) n = 1.3; } }
      float w = 0.12 + 0.3 * smoothstep(0.0, 0.5, f) + (n - 0.5) * 1.75 + (b - 0.5) * 0.16 + (tipo == 4.0 ? 0.3 : 0.0);
      c = w > 0.6 ? branco : w > 0.42 ? claro : w > 0.08 ? azul : f < 0.3 ? fundo : lav;
      if (f < 0.035) c = w > 0.5 ? branco : azul;   // a dobra na beirada: ainda inteira e lisa
      c = graduar(c, true, p);
    } else if (tipo == 3.0) {
      // pedra no rio: um colar de espuma que respira e duas linhas que se abrem rio abaixo
      vec2 q = floor(vec2(vC.x, vC.y) * 14.0) / 14.0; float d = length(q), o = 0.08 * sin(tempo * 2.3 + q.y * 6.0) + 0.1 * (liso(q * 5.0 - vec2(tempo * 1.5, 0.0)) - 0.5);
      float v = abs(abs(q.y) - 0.62 - q.x * 0.33 + o), some = 1.0 - q.x / 3.4; bool cauda = q.x > 0.3 && v < 0.085 * some && liso(vec2(q.x * 2.2 - tempo * 2.6, sign(q.y) * 3.0)) > 0.28 + 0.4 * (1.0 - some), colar = abs(d - 1.02 + o) < 0.075 && q.x < 0.75;
      if (!cauda && !colar) discard; c = graduar(branco, true, p);
    } else if (tipo == 5.0) {
      // pé da quedinha: miolo que ferve, anéis quebrados que se abrem e somem
      vec2 q = floor(vC.xy * 16.0) / 16.0; float d = length(q) / vP, n = liso(q * 4.2 + vec2(vC.w * 7.0, -tempo * 2.1)) * 0.6 + liso(q * 8.0 + vec2(tempo * 1.7, vC.w)) * 0.4, o = fract(d * 1.5 - tempo * 0.8 + 0.3 * n);
      bool miolo = n > 0.3 + d * 0.95, anel = d > 0.35 && d < 1.0 && o < 0.2 * (1.05 - d) + 0.03 && liso(q * 2.6 + 5.0) > 0.18 + 0.4 * d;
      if (!miolo && !anel) discard; c = graduar(miolo && n < 0.42 + d * 0.8 ? claro : branco, true, p);
    } else {
      if (corta.x > 0.0 && corta.y <= 0.0 && vW.y > ${(QUEDA.topo - 0.2).toFixed(1)} && vW.z > ${(SZ + QUEDA.v - 4.2).toFixed(1)}) discard;
      bool rio = tipo == 1.0; float corre = rio ? vC.w : 0.0, quebra = rio ? clamp((vC.z - 1.0) * 2.5, 0.0, 1.0) : 0.0, desce = vC.x - tempo;
      if (rio && b > vC.x * 1.6) discard;   // o começo do rio nasce de dentro da lagoa, pontilhado: sem emenda reta   // 0 manso, 1 corredeira
      vec2 g = (floor(vW.xz * 24.0) + 0.5) / 24.0, q = rio ? vec2((floor(vC.x * 20.0) / 20.0 - tempo) * 1.25, floor(vC.y * 24.0) / 24.0 * 1.05) : g - vC.xy * tempo;
      float re = relevo(q), prof = vP + 0.02 * sin(tempo * 1.1 + g.x * 0.9 + sin(g.y * 1.1)) + (rio ? (liso(vec2(desce * 2.6, sign(vC.y) * 5.0 + vC.x * 0.8)) - 0.55) * (0.1 + 0.16 * corre) : 0.0), esc = clamp((prof - 0.62 + re * 0.05) * 1.3, 0.0, 0.75);
      if (prof < 0.0) discard;
      bool escura = b < esc; c = escura ? fundo : azul; if (prof < 0.24 && b < (0.24 - prof) * 2.4) c = verde;
      float longe = 1.0 - smoothstep(16.0, 38.0, dcam), tr = traco(q) + 0.12 * corre;
      if (bayer(p + vec2(1.0, 3.0)) < longe) { if (re > 1.3 && re < 1.32 + tr) c = esc > 0.2 && corre < 0.4 ? azul : branco; else if (re < -1.35 && re > -1.35 + tr) c = esc > 0.35 ? fundo : (mod(p.x + p.y, 2.0) > 0.5 ? lav : azul); }
      else if (re > 1.75) c = esc > 0.2 ? azul : claro;
      if (re > 1.95) { float h = hs2(floor(vW.xz * vec2(5.0, 9.0))); if (h < 0.16 && sin(tempo * 1.7 + h * 90.0) > 0.35) c = branco; }
      // a corrente que se vê: riscos de espuma em raias que descem com a água, mais cheios onde ela aperta; e a espuma fervendo onde a ladeira quebra
      if (rio) {
        float perto = 1.0 - smoothstep(26.0, 60.0, dcam), k = raias(desce, vC.y, (0.13 + 0.42 * corre + 0.25 * quebra) * perto);
        if (corre > 0.15 && raias(desce + 31.0, vC.y + 9.1, 0.3 * corre * perto) > 0.5) c = fundo;
        if (k == 1.0) c = branco; else if (k == 2.0) c = b < 0.5 ? claro : c;
        float ferve = liso(vec2(desce * 3.1, vC.y * 3.4)) * 0.6 + liso(vec2(desce * 7.0 + tempo * 1.3, vC.y * 7.0)) * 0.4; if (quebra > 0.02 && ferve + b * 0.14 > 1.02 - 0.62 * quebra) c = ferve > 0.86 - 0.42 * quebra ? branco : claro;
      } else if (dot(vC.xy, vC.xy) > 0.001 && dcam < 45.0) {   // poça de passagem: a espuma da quedinha de cima atravessa até a saída
        float v = length(vC.xy); vec2 d = vC.xy / v; float k = raias(dot(g, d) / v - tempo, dot(g, vec2(-d.y, d.x)), 0.1 + 0.06 * smoothstep(0.3, 0.8, v)); if (k == 1.0) c = branco; else if (k == 2.0 && b < 0.5) c = claro;
      }
      if (!rio && vC.w > 0.0) {   // o Poço embaixo da queda: a água ferve no pé e as ondas saem em anel
        float d = distance(g, cai.xy) + 0.35 * (liso(g * 1.6 + tempo * 0.3) - 0.5), o = fract(d * 0.62 - tempo * 0.75), forca = (1.0 - d / cai.z) * corta.z;
        float ferve = liso(g * 3.2 + vec2(0.0, tempo * 1.3)) + liso(g * 5.5 - vec2(tempo, 0.0)) * 0.6;
        if (d < 5.2 * corta.z && ferve + b * 0.25 > 0.22 + d * 0.2) c = ferve > 0.62 + d * 0.06 || d < 1.6 ? branco : claro;
        else if (forca > 0.0 && o < 0.17 * forca + 0.04 && liso(g * 1.3 + 9.0) > 0.36 - 0.3 * forca) c = forca > 0.35 ? branco : azul; else if (forca > 0.2 && o > 0.13 && o < 0.24 && b < 0.5) c = fundo;
      }
      c = graduar(c, true, p);
      float an = anelEm(vW.xz); if (an > 0.0 && b < an * 1.5) c = an > 0.35 ? branco : graduar(azul, true, p);
      // a beira: uma língua de espuma que vai e volta, com um fio que se solta dela
      float vai = sin(tempo * 1.1 + sin(g.x * 0.9) * 1.6 + sin(g.y * 1.1) * 1.4), roi = 0.02 * sin(g.x * 7.0 + g.y * 5.0 + tempo * 0.7), li = 0.04 + 0.014 * vai + roi * 0.6 + 0.05 * corre, s2 = 0.13 + 0.03 * vai + roi, fio = min(fwidth(vP) * 1.1, 0.03);
      if (prof < li) c = graduar(branco, true, p); else if (abs(prof - s2) < fio && hs2(floor(g * 6.0)) < 0.62) c = graduar(branco, true, p);
    }
    gl_FragColor = vec4(enevoar(c, dcam, p), 1.0); }`;
// névoa do pé da queda (tufos que nascem, crescem e somem) e o arco-íris, em pontilhado
const FRAG_NEVOA = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 pico[16]; uniform vec3 corta; varying vec2 vQ; varying vec3 vI; varying vec3 vW; ${BAYER}
  void main(){ vec2 p = floor(gl_FragCoord.xy); float b = bayer(p), r = length(vQ), d = length(cameraPosition - vW); vec3 c;
    if (vI.x < 0.0) { float a = (r - 0.78) / 0.22; if (a < 0.0 || a > 1.0 || vQ.y < 0.0) discard; float k = floor(a * 6.0), forte = 0.42 * smoothstep(0.0, 0.35, vQ.y) * smoothstep(9.0, 17.0, d) * vI.y * corta.z; if (b >= forte) discard; c = k < 1.0 ? pico[14] : k < 2.0 ? pico[12] : k < 3.0 ? pico[11] : k < 4.0 ? pico[10] : k < 5.0 ? pico[9] : pico[8]; }
    else if (vI.x > 1.5) { if (d > 34.0) discard; c = vI.z - floor(vI.z) < 0.6 ? pico[7] : pico[12]; }
    else { float n = hs2(floor(vQ * 5.0) + vI.z * 7.0) * 0.25, a = (1.0 - r - n) * vI.y * corta.z * smoothstep(1.5, 5.0, d); if (b >= a) discard; c = b < a * 0.6 ? pico[7] : pico[6]; }
    gl_FragColor = vec4(enevoar(graduar(c, true, p), d, p), 1.0); }`;

export function criarAguaSerra(cena) {
  const P = [], C = [], F = [], por = (...v) => { for (const [q, c, f] of v) { P.push(SX + q[0], q[1], SZ + q[2]); C.push(...c); F.push(f); } };
  /** costura duas fileiras de pontos [posição, corre, prof] */
  const faixa = (A, B) => { for (let i = 0; i < A.length - 1; i++) por(A[i], B[i], A[i + 1], A[i + 1], B[i], B[i + 1]); };
  // lagoas e poças: anéis que vão até embaixo da margem, para a espuma seguir a beira de verdade
  for (const [iq, q] of POCAS.entries()) { const i0 = iq - 1, para = q === NASCENTE ? [RIOS[0][3].u, RIOS[0][3].v] : i0 >= 0 && i0 < DEGRAUS.length ? DEGRAUS[i0 - 1] ?? [44.4, 0.6] : null, lp = para && raiz(para[0] - q.u, para[1] - q.v), vp = q === NASCENTE ? 0.42 : 0.8, anda = para ? [(para[0] - q.u) / lp * vp, (para[1] - q.v) / lp * vp] : [0, 0];
    const g = q.ru > 3, n = g ? 40 : 14, K = g ? [0.001, 0.4, 0.7, 0.88, 1, 1.12] : [0.001, 0.62, 0.95, 1.28], anel = (k) => Array.from({ length: n + 1 }, (_, i) => { const a = -i / n * 6.28318, u = q.u + Math.cos(a) * q.ru * k, v = q.v + Math.sin(a) * q.rv * k; return [[u, q.nivel, v], [...anda, 0, q.baixo ? 1 : 0], q.nivel - Y(u, v)]; }); let A = anel(K[0]); for (const k of K.slice(1)) { const B = anel(k); faixa(B, A); A = B; } }
  /** uma corrente: L = [u, v, y] em ordem rio abaixo; w = meia largura; col = colunas. A pressa vem da ladeira */
  const corrente = (L, w, col, fundo = null, t0 = 0) => {
    let t = t0, A = null, ant = null, br = 0, dAnt = 0, qb = 0; L.forEach((q, i) => {
      const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], du = b[0] - a[0], dv = b[1] - a[1], l = raiz(du, dv) || 1, desce = Math.max(0, (a[2] - b[2]) / l), vel = 1.3 + Math.min(4.5, desce * 7); qb = Math.max(qb * Math.exp(-raiz(q[0] - (ant ?? q)[0], q[1] - (ant ?? q)[1]) / 2.4), Math.min(1, Math.max(0, dAnt - desce - 0.02) * 5)); dAnt = desce; br += (Math.min(1, Math.max(0, desce - 0.1) * 2.6) - br) * (ant ? 0.6 : 1);
      if (ant) t += raiz(q[0] - ant[0], q[1] - ant[1], q[2] - ant[2]) / vel; ant = q; const W = typeof w === 'function' ? w(i / (L.length - 1)) : w;
      const B = Array.from({ length: col + 1 }, (_, k) => { const s = (k / col * 2 - 1) * W, u = q[0] - dv / l * s, v = q[1] + du / l * s; return [[u, q[2], v], [t, s, 1 + 0.4 * qb, br], typeof fundo === 'function' ? fundo(q[2] - Y(u, v), s / W, i / (L.length - 1)) : fundo ?? q[2] - Y(u, v)]; }); if (A) faixa(A, B); A = B; });
    return t;
  };
  const canal = (x) => 0.1 + 1.1 * Math.max(0, 1 - x * x);   // perto da laje o rio é raso para o sapo passar, mas a cor segue a do leito fundo
  /** o rio começa lá dentro da lagoa, um fio acima da água dela, e abre a boca ao sair */
  const deDentro = (R, q) => { const a = R[0], l = raiz(a.u - q.u, a.v - q.v), n = 5; return [...Array.from({ length: n }, (_, k) => { const f = 0.25 + 0.75 * k / n; return [q.u + (a.u - q.u) * f, q.v + (a.v - q.v) * f, q.nivel + 0.012]; }), ...R.map((p, i) => [p.u, p.v, i < 5 ? Math.max(p.y, q.nivel + 0.012 - (i / 5) * Math.max(0, q.nivel - R[5].y)) : p.y])]; };
  const doRio = RIOS.map((R, n) => { const L = deDentro(R, n ? POCO : NASCENTE), N = L.length - 1; return corrente(L, (f) => RIO_W * (1.16 + 0.5 * bocaDoRio(f * N - 5)), 6, n ? null : (d, x, f) => (f > 0.8 && d > 0 ? Math.max(d, canal(x * 1.16)) : d)); });
  { const a = RIOS[0].at(-1); corrente([[a.u, a.v, a.y], [a.u, GRUTA.v - 7.6, GRUTA.topo + 0.1], [a.u, GRUTA.v, GRUTA.topo + 0.09], [QUEDA.u, QUEDA.v - 2, QUEDA.topo], [QUEDA.u, QUEDA.v, QUEDA.topo - 0.04]], (f) => RIO_W * (1.05 - 0.14 * f), 6, (d, x, f) => canal(x) * (1 - 0.35 * f), doRio[0]); }   // por cima da laje até a beirada
  // os fios da Escadaria: colados na pedra, de uma poça para a outra
  const pes = [], q0 = (b) => pocaEm(b[0], b[1])?.nivel ?? Y(b[0], b[1]);
  const fio = (a, b, w) => { const l = raiz(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(l / 0.28)), nu = -(b[1] - a[1]) / l * w, nv = (b[0] - a[0]) / l * w, L = []; for (let k = 0; k <= n; k++) { const f = k / n, u = a[0] + (b[0] - a[0]) * f, v = a[1] + (b[1] - a[1]) * f, q = pocaEm(u, v); L.push([u, v, Math.max(Y(u, v), Y(u + nu, v + nv), Y(u - nu, v - nv), q && raiz(u - q.u, v - q.v) < 1.8 ? q.nivel : -9) + 0.05]); } corrente(L, (f) => w * (1.12 + 0.62 * f), 4, (d, x) => 0.02 + 0.46 * (1 - x * x), L[0][0] % 7); pes.push([b[0], q0(b), b[1], w * 2.1]); };
  for (let i = DEGRAUS.length - 1; i > 0; i--) { const a = DEGRAUS[i], b = DEGRAUS[i - 1], f = 1.35 / raiz(b[0] - a[0], b[1] - a[1]), m = (p, q) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; fio(m(a, b), m(b, a), 0.5); }
  fio(DEGRAUS[0], [44.4, 0.6], 0.5);
  corrente(TOBOGA.filter((_, i) => i % 5 === 0 || i === TOBOGA.length - 1).map((p) => [p.u, p.v, p.y + 0.03]), 0.36, 1, 0.3);
  { const b = TOBOGA.at(-1), q = pocaEm(b.u, b.v); if (q) pes.push([b.u, q.nivel, b.v, 0.9]); }
  pes.push([CUME.u, NASCENTE.nivel, CUME.beico + CUME.alcance, 2.7]);
  pes.forEach(([u, y, v, r], i) => { const a = (s, l) => [[u + s * r, y + 0.03, v + l * r], [s * r, l * r, 5, i * 0.37 % 1], r]; faixa([a(-1, -1), a(-1, 1)], [a(1, -1), a(1, 1)]); });
  // a queda: sai lisa da beirada, faz o arco e se desfia. O tempo de queda é que marca o desenho
  const cortina = (x, w0, w1, frente, tipo, col, n = 24, Q = { ...QUEDA, alto: ALTO, cai: CAI }) => { let A = null; for (let k = 0; k <= n; k++) { const f = k / n, w = w0 + (w1 - w0) * f, B = Array.from({ length: col + 1 }, (_, c) => { const l = c / col * 2 - 1; return [[Q.u + x + l * w, Q.topo - Q.alto * f - 0.02, Q.v + (Q.alcance + frente) * Math.sqrt(f) - 0.4 * l * l * f], [Q.cai * Math.sqrt(f) + (tipo - 2) * 3.7 + frente, l * w, tipo, f], w]; }); if (A) faixa(A, B); A = B; } };
  cortina(0, 2.5, 3.2, 0, 2, 6); cortina(0, 2.3, 3.6, 0.55, 4, 4); for (const [x, w] of [[-2.85, 0.24], [2.95, 0.16], [3.2, 0.1]]) cortina(x, w, w * 2.2, -0.5, 2, 1, 14);
  // o cume: do olho d'água até a beirada, e a queda que enche a Nascente
  corrente([[CUME.u, -143, 36.73], [CUME.u, -141.9, 36.72], [CUME.u, -140.6, 36.69], [CUME.u, CUME.beico, 36.62]], (f) => 1.35 - 0.2 * f, 4, (d, x) => 0.1 + 0.5 * (1 - x * x), 3);
  cortina(0, 1.15, 1.7, 0, 6, 4, 16, DO_CUME); cortina(0.2, 1, 1.9, 0.4, 6, 3, 16, DO_CUME); cortina(-1.6, 0.14, 0.3, -0.3, 6, 1, 12, DO_CUME);
  for (const p of PASSAGENS) { const r = rioEm(p.u, p.v), l = raiz(r.du, r.dv); for (const k of [-1.75, 0, 1.75]) { const u = p.u - r.dv / l * k, v = p.v + r.du / l * k, ponto = (a, s) => [[u + (r.du * a - r.dv * s) / l, p.y + r.dy / l * a + 0.035, v + (r.dv * a + r.du * s) / l], [a, s, 3, 0], 1]; faixa([ponto(-1.35, -1.7), ponto(-1.35, 1.7)], [ponto(3.2, -1.7), ponto(3.2, 1.7)]); } }

  const quem = new THREE.Vector3(0, -99, 0), vao = new THREE.Vector2(0, 0), corta = new THREE.Vector3(-1, -1, 1), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('corre', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('prof', new THREE.Float32BufferAttribute(F, 1));
  const pe = new THREE.Vector3(SX + QUEDA.u, SZ + QUEDA.v + QUEDA.alcance, 9);
  const malha = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...luzDoCeu, tempo: uniformes.tempo, aneis: uniformes.aneis, aneisDir: uniformes.aneisDir, aneisCaixa: uniformes.aneisCaixa, cai: { value: pe }, quem: { value: quem }, vao: { value: vao }, corta: { value: corta } },
    vertexShader: 'attribute vec4 corre; attribute float prof; varying vec3 vW; varying vec4 vC; varying float vP; void main(){ vC = corre; vP = prof; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }', fragmentShader: FRAG })); malha.name = 'aguaSerra'; malha.frustumCulled = false; malha.renderOrder = 1; cena.add(malha);

  // ── névoa e arco-íris: placas que olham para a câmera; tudo no material, sem trabalho por quadro ──
  const N = 22, q = [], I = [], O = []; for (let i = 0; i <= N; i++) { const arco = i === N, a = i * 2.4, r = arco ? 0 : 0.6 + (i * 0.37 % 1) * 3.2; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { q.push(x, y, 0); I.push(arco ? -1 : i / N, i * 0.618 % 1, i); O.push(pe.x + Math.cos(a) * r * 1.2, POCO.nivel + (arco ? 0.2 : 0.35), pe.y + (arco ? 1.6 : Math.sin(a) * r * 0.7 + 0.4)); } }
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.4 + (i * 0.37 % 1) * 1.6; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { q.push(x, y, 0); I.push(i / 8, i * 0.618 % 1, i); O.push(SX + CUME.u + Math.cos(a) * r, NASCENTE.nivel + 0.2, SZ + CUME.beico + CUME.alcance + Math.sin(a) * r * 0.6); } }
  pes.forEach(([u, y, v, r], i) => { for (let k = 0; k < 6; k++) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { q.push(a, b, 0); I.push(2, (i * 0.29 + k * 0.618) % 1, i * 5 + k * 2.4); O.push(SX + u, y, SZ + v); } });   // gotas que saltam do pé de cada quedinha
  const gn = new THREE.BufferGeometry(); gn.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); gn.setAttribute('id', new THREE.Float32BufferAttribute(I, 3)); gn.setAttribute('onde', new THREE.Float32BufferAttribute(O, 3)); gn.boundingSphere = new THREE.Sphere(new THREE.Vector3(SX + 45, 18, SZ - 60), 110);
  const nevoa = new THREE.Mesh(gn, new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, tempo: uniformes.tempo, pico: uniformes.pico, corta: { value: corta } }, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: `attribute vec3 id; attribute vec3 onde; uniform float tempo; varying vec2 vQ; varying vec3 vI; varying vec3 vW;
      void main(){ vQ = position.xy; vec3 d = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); vec3 w = onde; vI = id;
        if (id.x < 0.0) { w += vec3(position.x * 8.5, position.y * 8.5, 0.0); vI.y = 0.75 + 0.25 * sin(tempo * 0.5); }
        else if (id.x > 1.5) { float t = fract(tempo * 1.25 + id.y), a = id.z + floor(tempo * 1.25 + id.y) * 2.4; w += vec3(cos(a) * (0.12 + 0.5 * t), 0.06 + 2.3 * t * (1.0 - t), sin(a) * (0.12 + 0.5 * t)) + (d * position.x + vec3(0.0, position.y, 0.0)) * 0.035; vI.y = 1.0; }
        else { float t = fract(tempo * 0.22 + id.y), k = 0.7 + 1.9 * t; vI.y = 0.85 * sin(3.1416 * pow(t, 0.7)); w += vec3(sin(id.z) * t * 1.1, t * 2.6, t * 1.5) + d * position.x * k * 1.25 + vec3(0.0, position.y * k * 0.85, 0.0); }
        vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`, fragmentShader: FRAG_NEVOA })); nevoa.name = 'nevoaDaQueda'; nevoa.renderOrder = 2; cena.add(nevoa);

  let resta = 0, fechou = -1, abriu = -1;   // segundos desde que o registro fechou e desde que abriu
  return { malha, nevoa, quem, vao, pe,
    /** o coaxo passou pela cortina neste ponto: ela se abre */
    abrir(u) { vao.x = THREE.MathUtils.clamp(u - QUEDA.u, -1.5, 1.5); resta = VAO.dura; },
    aberta: () => resta > 0, fechar() { resta = 0; vao.y = 0; fechou = abriu = -1; corta.set(-1, -1, 1); },
    fecharAgua() { fechou = 0; abriu = -1; }, abrirAgua() { if (fechou >= 0) abriu = 0; }, seca: () => fechou > CAI && abriu < CAI * 0.8,
    passo(dt, sapo) { quem.set(sapo.x, sapo.y + 0.45, sapo.z); resta = Math.max(0, resta - dt); vao.y += ((resta > 0 ? 1 : 0) - vao.y) * (1 - Math.exp(-dt * (resta > 0 ? 9 : 2.5))); if (vao.y < 0.01 && !resta) vao.y = 0;
      if (fechou >= 0) { fechou += dt; if (abriu >= 0 && (abriu += dt) > CAI + 0.3) fechou = abriu = -1; } corta.x = fechou; corta.y = abriu; const cai = fechou < 0 || fechou < CAI || abriu > CAI; corta.z += ((cai ? 1 : 0) - corta.z) * (1 - Math.exp(-dt * 1.6)); },
    /** o sapo está dentro de uma queda? Devolve quanto (0 a 1) e para onde ela o empurra */
    ducha(x, y, z) { for (const [Q, w] of [[{ ...QUEDA, alto: ALTO }, 2.9], [DO_CUME, 1.5]]) { if (Q !== DO_CUME && corta.z < 0.5) continue; const f = (Q.topo - y - 0.4) / Q.alto; if (f < 0.02 || f > 1.02 || Math.abs(x - SX - Q.u) > w) continue; if (Q !== DO_CUME && vao.y > 0.3 && Math.abs(x - SX - Q.u - vao.x) < 1.6) continue; const d = Math.abs(z - SZ - Q.v - Q.alcance * Math.sqrt(f)); if (d < 0.75) return { q: 1 - d / 0.75, f }; } return null; },
    /** quanto se ouve a água daqui: a queda enche a bacia, o rio é um fio ao lado (0 a 1) */
    volume(x, y, z) { const d = raiz(x - pe.x, (y - POCO.nivel) * 0.7, z - pe.y), u = x - SX, v = z - SZ; const dc = raiz(u - CUME.u, (y - NASCENTE.nivel) * 0.7, v - CUME.beico); let r = Math.max(0, 0.7 - dc / 34) || (rioEm(u, v) || pocaEm(u, v) ? 0.3 : 0); for (const [a, b] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (!r && rioEm(u + a, v + b)) r = 0.2; return Math.max(r, Math.min(1, Math.max(0, 1.15 - d / 42) ** 2) * corta.z); } };
}
