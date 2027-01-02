// Tela inicial: o pôr do sol no Lago Real. Cena própria (não é o pátio do tutorial): céu de entardecer pintado em pixel (degradê com xadrez,
// sol listrado, estrelas, nuvens fofas em camadas, montanhas com a estátua do Deus Sapo, a vila acesa na outra margem) refletido no lago.
// A cena conta uma historinha que não para: a câmera desce do céu, o sapo carteiro chega pulando de folha em folha e senta na vitória-régia dele, ao
// lado da caixa de correio com um pote de vaga-lumes pendurado. Daí em diante, uma coisa de cada vez: vem uma carta dourada planando feito folha seca, ele
// acompanha com os olhos, se encolhe, LANÇA A LÍNGUA, segura a carta na boca, todo orgulhoso, e joga na caixa, que engole e levanta a bandeirinha;
// um vaga-lume pousa no nariz dele e ele espirra; ele acena para quem está olhando; um peixe pula e ele vira para ver.
// Tocar no sapo faz ele coaxar e pular. O sapo é um boneco de molas (menu-sapo.js), sem clipe pronto. Só cores do PICO-8, 2 tons por face.
import * as THREE from 'three';
import { coresFixas, uniformes, PICO8, R, materialMundo } from './material.js';
import { peca, fino, juntar, mat4, rng } from './geo.js';
import { criarParticulas } from './particulas.js';
import { malhaVitoria, TOPO_V } from './vitoria.js';
import { taboaParada } from './taboas.js';
import { touceira } from './natureza.js';
import { criarPotes } from './pote.js';
import { criarSapoMenu, mola } from './menu-sapo.js';
import * as EN from './enfeites.js';

const BAYER = `float bayer(vec2 p){ vec2 q = mod(p, 4.0); int i = int(q.x) + int(q.y) * 4;
  int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i]) + 0.5) / 16.0; }`;

// céu e lago desenhados direto na tela (pixel a pixel, na resolução do jogo)
const FUNDO_FRAG = `
#include <hash_seguro>

  uniform vec3 pal[16]; uniform vec2 res; uniform float hz; uniform float tempo; uniform vec2 sol; uniform float un;
  ${BAYER}
  float hash(vec2 p){ return hs2(p); }
  float risco(vec2 p, vec2 a, vec2 b){ vec2 e = b - a, q = p - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0)); }
  // céu, montanhas e margem em (x, y) de tela; devolve o índice da cor do PICO-8
  int ceu(vec2 p, bool comSol){
    float ar = res.x / un;   // largura da tela em unidades de altura (posições acompanham a tela em pé ou deitada)
    vec2 q = floor(p);
    float b = bayer(q);
    float t = clamp((p.y - hz) / max(1.0, res.y - hz), 0.0, 1.0);
    // degradê do pôr do sol: amarelo no horizonte → laranja → rosa → lilás → ameixa → azul da noite
    int c = 10;
    if (t > 0.04 + (b - 0.5) * 0.05) c = 9;
    if (t > 0.13 + (b - 0.5) * 0.06) c = 14;
    if (t > 0.27 + (b - 0.5) * 0.07) c = 13;
    if (t > 0.45 + (b - 0.5) * 0.08) c = 2;
    if (t > 0.66 + (b - 0.5) * 0.09) c = 1;
    // estrelas piscando no alto
    if (t > 0.5) { float h = hash(q); if (h > 0.9955) c = sin(tempo * (1.5 + h * 3.0) + h * 90.0) > -0.2 ? 7 : 6; }
    float u = (p.x - res.x * 0.5) / un, v = (p.y - hz) / un;   // unidades presas à altura da tela
    // raios do sol girando devagar, só pontilhados por cima do céu
    if (comSol) { vec2 e = p - sol; float R2 = length(e) / un, an = atan(e.y, e.x) + tempo * 0.05; if (R2 < 0.52 && sin(an * 14.0) > 0.35 && b < 0.42 * (1.0 - R2 / 0.52)) c = c == 1 ? 2 : c == 2 ? 13 : c == 13 ? 14 : c == 14 ? 15 : 10; }
    // estrela cadente, uma a cada 7 s
    if (t > 0.42) { float ciclo = tempo / 7.0, n = floor(ciclo), f = fract(ciclo) * 7.0; if (f < 0.7) { vec2 o = vec2((0.1 + 0.75 * hash(vec2(n, 3.0))) * ar, 0.0), q2 = vec2(p.x / un, (p.y - hz) / max(1.0, res.y - hz)); vec2 cab = vec2(o.x + f * 0.55, 0.97 - f * 0.45), dir = normalize(vec2(0.55, -0.45)), z = q2 - cab; float ao = -dot(z, dir), lado = abs(dot(z, vec2(-dir.y, dir.x))); if (ao > 0.0 && ao < 0.16 && lado < 0.0045 * (1.0 - ao / 0.16) + 0.0015) c = ao < 0.05 ? 7 : (b < 0.6 ? 15 : c); } }
    // sol listrado (metade de baixo cortada em faixas, como nos cartazes antigos)
    if (comSol) {
      vec2 d = p - sol; float R = un * 0.085, dd = length(d);
      if (dd < R * 1.55 && b < (1.55 - dd / R) * 0.9 && c != 10) c = 9;
      if (dd < R) {
        float abaixo = (sol.y - p.y) / R;
        bool corte = abaixo > 0.05 && fract(abaixo * 3.2) < abaixo * 0.55;
        if (!corte) c = (p.y > sol.y + R * 0.35) ? ((p.y > sol.y + R * 0.55 || b < 0.5) ? 7 : 10) : 10;
      }
    }
    // nuvens fofas: gomos redondos em cima, barriga reta, acesas por baixo (a luz vem do sol); três camadas em velocidades diferentes
    for (int k = 0; k < 3; k++) {
      float yc = k == 0 ? 0.36 : (k == 1 ? 0.24 : 0.135), tam = k == 0 ? 1.0 : (k == 1 ? 0.8 : 0.5), passo = 0.62 * tam, x = u + tempo * (k == 0 ? 0.0075 : (k == 1 ? 0.0045 : 0.0022)) + float(k) * 3.37, n = floor(x / passo);
      for (int j = -1; j <= 1; j++) {
        float id = n + float(j), h1 = hash(vec2(id, float(k) + 5.0)), h2 = hash(vec2(id, float(k) + 9.0)); if (h1 < 0.3) continue;
        vec2 o = vec2(x - (id + 0.3 + 0.4 * h2) * passo, v - yc - (h1 - 0.6) * 0.05); o /= tam * (0.75 + 0.5 * h2);
        if (o.y < -0.004 || abs(o.x) > 0.17) continue;
        float topo = 0.0; for (int g = 0; g < 5; g++) { float gx = (float(g) - 2.0) * 0.052, gr = 0.028 + 0.024 * hash(vec2(id * 3.0 + float(g), float(k))) - abs(float(g) - 2.0) * 0.004, gd = o.x - gx; if (abs(gd) < gr) topo = max(topo, sqrt(gr * gr - gd * gd) + 0.012 * (1.0 - abs(float(g) - 2.0) * 0.4)); }
        if (topo <= 0.0 || o.y > topo) continue;
        float f = o.y / max(topo, 0.008), luzN = f + (b - 0.5) * 0.35;
        c = k == 0 ? (luzN < 0.28 ? 14 : luzN < 0.72 ? 2 : 13) : k == 1 ? (luzN < 0.3 ? 15 : luzN < 0.7 ? 14 : 13) : (luzN < 0.4 ? 10 : luzN < 0.8 ? 15 : 14);
      }
    }
    // montanhas de longe (lilás) e de perto (ameixa), com contorno aceso pelo sol
    #define MONTE(x) (0.045 + 0.028 * sin((x) * 4.1 + 0.5) + 0.016 * abs(sin((x) * 9.3 + 2.0)) + 0.006 * sin((x) * 23.0))
    float hl = MONTE(u);
    // o Deus Sapo no pico da esquerda: montanha sentada, joelhos para os lados, cabeça baixa nos ombros e as árvores secas no lugar da coroa
    float u0 = -0.3 * ar; vec2 ds = (vec2(u - u0, v - MONTE(u0) + 0.006)) / 1.25, da = vec2(abs(ds.x), ds.y);
    bool estatua = false; if (da.x < 0.06 && ds.y > -0.012 && ds.y < 0.13) {
      estatua = length(da * vec2(1.0, 0.92) - vec2(0.0, 0.018)) < 0.027 || length((da - vec2(0.03, 0.009)) * vec2(0.78, 1.0)) < 0.0125 || length((da - vec2(0.0, 0.047)) * vec2(0.52, 1.0)) < 0.0105 || length(da - vec2(0.0135, 0.0555)) < 0.0062;
      float gs = min(min(risco(da, vec2(0.014, 0.058), vec2(0.026, 0.083)), risco(da, vec2(0.026, 0.083), vec2(0.0285, 0.108))), min(risco(da, vec2(0.024, 0.079), vec2(0.039, 0.095)), min(risco(da, vec2(0.006, 0.056), vec2(0.0095, 0.08)), risco(da, vec2(0.02, 0.054), vec2(0.036, 0.069))))); estatua = estatua || gs < (ds.y < 0.08 ? 0.0019 : 0.0013);
    }
    if (v < hl || estatua) c = (v > hl - 0.004 && !estatua && comSol) ? 14 : (b < 0.25 ? 2 : 13);
    if (estatua && v >= hl) c = ds.y < 0.014 && b < 0.5 ? 13 : 2;   // os pés somem na névoa
    { float r = length(da - vec2(0.0135, 0.0535)), pulsa = 0.5 + 0.5 * sin(tempo * 0.55); if (v >= hl && r < 0.0034) c = pulsa > 0.12 ? 12 : 13; else if (estatua && r < 0.004 + 0.0055 * pulsa && b < 0.42 * pulsa) c = 12; }   // os olhos azuis acendem e apagam devagar
    float hp = 0.022 + 0.014 * sin(u * 5.7 + 1.0) + 0.008 * sin(u * 13.0 + 3.0);
    if (v < hp) c = (v > hp - 0.004 && comSol) ? 9 : 2;
    // a outra margem: mato escuro, árvores e a vila com as janelas acesas
    float hm = 0.012 + 0.016 * max(0.0, sin(u * 37.0) * sin(u * 11.0 + 1.0));
    if (v < hm) c = 1;
    for (int k = 0; k < 4; k++) {
      float cx = ar * (k == 0 ? 0.1 : (k == 1 ? 0.2 : (k == 2 ? 0.32 : -0.18)));
      float dx = u - cx;
      if (abs(dx) < 0.009 && v < 0.014) c = 1;
      if (v >= 0.014 && v < 0.014 + (0.012 - abs(dx)) && abs(dx) < 0.012) c = 1;
      if (abs(dx - 0.002) < 0.0026 && abs(v - 0.007) < 0.0026) c = sin(tempo * 1.3 + float(k) * 2.0) > -0.85 ? 10 : 9;
    }
    return c;
  }
  void main(){
    vec2 p = floor(gl_FragCoord.xy) + 0.5;
    int c;
    if (p.y >= hz) c = ceu(p, true);
    else {
      // lago: o céu refletido em lâminas largas que deslizam (mais abertas perto), um tom mais escuro
      float dy = hz - p.y, k = dy / max(1.0, hz), fundo = 1.0 / (k + 0.05), lam = floor(fundo * 2.4 + 0.35 * sin(fundo * 1.3 - tempo * 0.8));
      float xo = p.x + sin(lam * 1.9 + tempo * 1.25) * (0.8 + k * 9.0) + sin(p.x * 0.035 + tempo * 0.5 + lam) * k * 6.0;
      int r = ceu(vec2(xo, hz + dy * 1.4 + 1.0), false);
      c = r == 7 ? 10 : r == 10 ? 9 : r == 9 ? 4 : r == 14 ? 2 : r == 13 ? 1 : r == 15 ? 9 : r == 2 ? 1 : r;
      float b = bayer(floor(p));
      // brilhos de crista: riscos curtos que acendem, escorregam e apagam, cada um na sua hora
      float cel = 1.0 + floor(k * 9.0), alt = 3.0 + floor(k * 5.0), lin = floor(p.y / alt), px2 = p.x + tempo * (2.0 + k * 9.0) * (mod(lin, 2.0) < 0.5 ? 1.0 : -1.0), lar = 22.0 + k * 46.0, ci = floor(px2 / lar), hc = hash(vec2(ci, lin)), cx = (fract(px2 / lar) - 0.5) * lar, vida = sin(tempo * (0.7 + hc) + hc * 40.0);
      if (hc > 0.45 && vida > 0.25 && mod(p.y, alt) < 1.0 && abs(cx) < (2.0 + k * 12.0) * (vida - 0.25)) c = c == 1 ? 13 : (c == 2 ? 14 : (c == 4 ? 9 : c));
      // o reflexo do sol: tracinhos que brilham numa coluna que abre para perto
      float w = un * 0.05 * (0.6 + k * 1.3), dx = abs(p.x - sol.x + sin(lam * 1.9 + tempo * 1.25) * (1.0 + k * 7.0));
      float tr = hash(vec2(floor(p.y / 2.0), floor(tempo * 2.2 + hash(vec2(floor(p.y / 2.0), 1.0)) * 7.0)));
      float apaga = smoothstep(0.35, 0.9, k);
      if (dx < w * (0.35 + 0.75 * tr) && tr > 0.2 + apaga * 0.55) c = dx < w * 0.25 && tr > 0.75 ? 7 : (tr > 0.5 ? 10 : 9);
      // o lago escurece para perto (e os botões ficam legíveis por cima)
      if (k > 0.5 && b < (k - 0.5) * 1.4) c = 1;
    }
    gl_FragColor = vec4(pal[c], 1.0);
  }`;

const { sin, cos, PI, min, max, abs, random } = Math, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
const liso = (a, b, x) => { const u = max(0, min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

export async function criarMenu(manchas) {
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 0.5, 0.1, 80);
  const fundoMat = new THREE.ShaderMaterial({
    uniforms: { pal: { value: coresFixas(PICO8.map((_, i) => i)) }, res: { value: new THREE.Vector2(200, 400) }, hz: { value: 200 }, tempo: { value: 0 }, sol: { value: new THREE.Vector2(120, 210) }, un: { value: 400 } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: FUNDO_FRAG, depthTest: false, depthWrite: false,
  });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fundoMat); fundo.frustumCulled = false; fundo.renderOrder = -10; cena.add(fundo);
  const mat = materialMundo(), sorte = rng(7), palco = new THREE.Group(); cena.add(palco);   // palco: o sapo, as folhas dele e a caixa de correio
  const M = (l) => new THREE.Mesh(juntar(l), mat), V = () => new THREE.Vector3(), _v = V(), _w = V();

  // ── folhas ── a do sapo e as duas por onde ele chega; as outras pelo lago. Todas afundam e balançam com mola
  const folhas = [];
  const folha = (pai, x, z, r, flor, tipo, giro) => { const m = malhaVitoria(r, flor, tipo), g = new THREE.Group(); m.rotation.y = giro; g.add(m); g.position.set(x, 0, z); pai.add(g); const f = { g, x, z, r, f: sorte() * 6.28, y: mola(1.15, 0.22), rx: mola(0.9, 0.2), rz: mola(0.9, 0.2) }; folhas.push(f); return f; };
  const CASA = folha(palco, 0, 0, 0.7, 0, 0, 2.5), CHEGA = [folha(palco, -2.0, -3.6, 0.5, 0, 1, 1), folha(palco, -0.95, -1.75, 0.46, 0, 2, 4)];
  for (const [x, z, r, flor, tipo] of [[1.75, -2.4, 0.34, 1, 0], [2.6, -4.4, 0.42, 0, 1], [-2.9, -5.6, 0.4, 2, 0], [0.5, -4.6, 0.3, 1, 2], [-0.6, -6.4, 0.36, 0, 0], [3.6, -6.6, 0.4, 1, 1], [-4.2, -7.6, 0.44, 0, 2], [1.7, -8.2, 0.36, 2, 0]]) folha(cena, x, z, r, flor, tipo, sorte() * 6);
  const FRENTE = [folha(cena, -0.55, 1.2, 0.24, 1, 0, 5.4), folha(cena, 0.52, 1.0, 0.17, 0, 1, 1)]; FRENTE.forEach((f) => { f.frente = true; });

  // ── a caixa de correio (a mesma do vale) num poste torto saindo da água, com o pote de vaga-lumes pendurado num galho ──
  const caixa = new THREE.Group(), cofre = new THREE.Group(), bandeira = new THREE.Group(), galho = new THREE.Group(), lampiao = new THREE.Group(); palco.add(caixa); caixa.position.set(0.73, 0, -0.72); caixa.rotation.y = -0.42;
  {
    const l = [], q = (g, m, a, b) => l.push(peca(g, m, a, b));
    q(C(0.05, 0.07, 0.95, 7), mat4(0, 0.42, 0, 0, 1, 1, 1, 0, 0.04), R.madeira); for (const [y, z] of [[0.18, 0], [0.24, 0.6]]) q(new THREE.TorusGeometry(0.066, 0.016, 4, 9), mat4(0.006, y, 0, z, 1, 1, 1, PI / 2), R.palha); q(B(0.24, 0.05, 0.36), mat4(-0.02, 0.9, 0), R.tronco); for (const s of [-1, 1]) q(fino(B(0.04, 0.04, 0.22)), mat4(-0.01, 0.8, s * 0.09, 0, 1, 1, 1, s * -0.75), R.tronco);
    for (let i = 0; i < 5; i++) q(new THREE.DodecahedronGeometry(0.06 + (i % 3) * 0.02, 0), mat4(sin(i * 1.3) * 0.1, 0.01, cos(i * 1.3) * 0.1, i, 1.2, 0.7, 1), i % 2 ? R.pedra : R.rochedoClaro); q(new THREE.IcosahedronGeometry(0.075, 1), mat4(0.03, 0.5, 0.045, 0, 0.8, 1.1, 0.5), R.musgo, R.capimVivo);
    caixa.add(M(l)); const o = [], c = (g, m, a, b) => o.push(peca(g, m, a, b)); c(B(0.3, 0.23, 0.42), mat4(0, 0, 0), R.caixa); EN.caixaDeCorreio(c, 0.3, 0.23, 0.42); cofre.add(M(o)); cofre.position.set(-0.02, 1.05, 0); caixa.add(cofre);
    bandeira.add(M([peca(B(0.022, 0.24, 0.022), mat4(0, 0.1, 0), R.tronco), peca(B(0.022, 0.09, 0.14), mat4(0, 0.18, 0.07), R.bandeira)])); bandeira.position.set(-0.18, 0.02, -0.04); cofre.add(bandeira);
    galho.add(M([peca(C(0.018, 0.03, 0.42, 5), mat4(0.19, 0.06, 0, 0, 1, 1, 1, 0, -1.25), R.tronco), peca(C(0.01, 0.016, 0.14, 4), mat4(0.26, 0.14, 0, 0, 1, 1, 1, 0, -0.5), R.tronco), peca(new THREE.IcosahedronGeometry(0.05, 0), mat4(0.3, 0.2, 0, 0, 1.2, 0.5, 1), R.capimMeio, R.capimVivo)])); galho.position.set(-0.03, 0.8, 0); galho.rotation.y = PI; caixa.add(galho);
    lampiao.position.set(0.39, 0.115, 0); galho.add(lampiao); lampiao.add(M([peca(C(0.007, 0.007, 0.13, 3), mat4(0, -0.065, 0), R.palha)]));
  }
  const potes = criarPotes(lampiao, 1), BOCA = () => cofre.localToWorld(_w.set(0, 0.06, 0.24)); potes.por({ x: 0, y: -0.26, z: 0, r: 0.1, aceso: true });

  // ── taboas nos cantos: cada pé verga sozinho, e a rajada passa de uma para a outra ──
  const taboaG = [0, 1, 2].map((k) => { const l = [], q = (g, m, a, b = a) => l.push(peca(g, m, a, b)), h = [1.05, 0.86, 1.2][k]; taboaParada(q, mat4(0, 0, 0), h); if (k !== 1) taboaParada(q, mat4(0.11, 0, -0.07, 0, 1, 1, 1, 0.03, -0.1), h * 0.7, { e: 0.8 });
    const g = juntar(l), f = touceira([[0.6 + k, 0.04, 1.15, 0.036, 0.36], [2.7 + k, 0.05, 0.9, 0.036, 0.5], [4.4 + k, 0.05, 1.05, 0.034, 0.44], [5.6 + k, 0.05, 0.7, 0.034, 0.62]], [R.capimPe, R.capimPe], [R.capimPonta, R.capimVivo], [R.capimMeio, R.capimMeio]); return [g, f]; });
  const taboas = Array.from({ length: 16 }, (_, i) => { const g = new THREE.Group(), [a, b] = taboaG[i % 3], h = new THREE.Mesh(a, mat), f = new THREE.Mesh(b, mat); g.add(h, f); g.rotation.order = 'YXZ'; cena.add(g); return { g, h, f, lado: i % 2 ? 1 : -1, k: i >> 1, dx: (sorte() - 0.5) * 0.36, dz: (sorte() - 0.5) * 0.5, giro: sorte() * 6, s: 0.8 + sorte() * 0.35, m: mola(0.75 + sorte() * 0.3, 0.16), n: mola(1.3 + sorte() * 0.4, 0.2) }; });

  // ── cartas planando no céu, a carta dourada e o peixe ──
  const envelope = (w, h, papel, risco) => juntar([peca(B(w, h, 0.012), mat4(), papel), ...[-1, 1].map((s) => peca(fino(B(w * 0.62, 0.016, 0.016)), mat4(s * w * 0.24, h * 0.2, 0, 0, 1, 1, 1, 0, s * 0.62), risco)), ...[-1, 1].map((s) => peca(fino(B(w * 0.36, 0.012, 0.016)), mat4(s * w * 0.32, -h * 0.26, 0, 0, 1, 1, 1, 0, s * -0.7), risco)), peca(C(0.03, 0.03, 0.02, 8), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), R.caixa)]);
  const envG = envelope(0.3, 0.2, R.nuvemViva, R.pedra), cartas = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(envG, mat); m.rotation.order = 'YXZ'; cena.add(m); return { m, f: i * 2.3, y: 2.3 + (i * 5 % 6) * 0.42, z: -7.5 - (i * 3 % 4) * 1.3, v: 0.42 + (i % 3) * 0.12 }; });
  const dourada = new THREE.Mesh(envelope(0.27, 0.18, R.flAmarela, R.lanterna), mat); dourada.visible = false; dourada.rotation.order = 'YXZ'; cena.add(dourada);
  const peixe = new THREE.Mesh(juntar([peca(new THREE.IcosahedronGeometry(0.11, 1), mat4(0, 0, 0, 0, 1.6, 0.85, 0.5), R.flVermelha), peca(new THREE.IcosahedronGeometry(0.075, 0), mat4(0.05, -0.03, 0, 0, 1.4, 0.7, 0.62), R.flBranca), peca(new THREE.ConeGeometry(0.09, 0.14, 4), mat4(-0.21, 0, 0, 0, 1, 1, 0.35, 0, -PI / 2), R.lanterna), peca(new THREE.ConeGeometry(0.05, 0.09, 3), mat4(-0.01, 0.1, 0, 0, 1.4, 1, 0.3), R.lanterna), peca(B(0.025, 0.025, 0.12), mat4(0.12, 0.025, 0), R.preto)]), mat); peixe.visible = false; cena.add(peixe);
  // o vaga-lume amigo: três triângulos e um rastro
  const lume = new THREE.Group(), asas = []; { const t = (cor, pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color().setHex(cor, THREE.LinearSRGBColorSpace), side: THREE.DoubleSide })); }; lume.add(t(0xffec27, [-0.028, -0.03, 0, 0.028, -0.03, 0, 0, 0.034, 0])); for (const s of [-1, 1]) { const w = t(0xfff1e8, [0, 0, 0, s * 0.055, 0.012, 0, s * 0.036, 0.05, 0]); asas.push(w); lume.add(w); } cena.add(lume); }

  // ondinhas (anéis que abrem e somem)
  const aneis = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(peca(new THREE.RingGeometry(0.95, 1.0, 26), mat4(0, 0, 0, 0, 1, 1, 1, -PI / 2), R.nuvemViva), materialMundo({ fade: true })); m.visible = false; cena.add(m); return { m, t: 9 }; });
  const onda = (x, z, r0 = 0.3, abre = 0.9, espera = 0) => { const a = aneis.find((q) => q.t > 1) ?? aneis[0]; a.t = -espera; a.r0 = r0; a.abre = abre; a.m.position.set(x, 0.012, z); };

  const boneco = await criarSapoMenu(cena, palco, manchas), sapo = boneco.corpo;
  const part = criarParticulas(cena, () => 0), LUZ = new THREE.Vector3(0.35, 0.75, 0.8).normalize();   // luz de frente: o rosto dele claro contra o pôr do sol
  const est = { t: 0, larg: 200, alt: 400, abre: 0, proxOnda: 1, pisca: 2.5, cena: null, proxCena: 4.6, fila: 0, chegou: false, coaxo: -9, peixe: -1, pitch: 0, ty: 1, y0: 0, D: 4, rajada: 5, olhaPeixe: 0 }, gula = mola(3.1, 0.24), porta = mola(1.6, 0.35), penduro = mola(0.8, 0.12), treme = mola(3, 0.3);
  const estouro = (p, n, cores, f = 1, grav = 1.6, tam = 2) => { for (let k = 0; k < n; k++) { const a = random() * 6.283, v = (0.3 + random() * 0.7) * f; part.emitir({ x: p.x, y: p.y, z: p.z, vx: cos(a) * v, vy: (0.3 + random() * 0.9) * f, vz: sin(a) * v * 0.6, grav, vida: 0.5 + random() * 0.7, tam: tam + (random() < 0.4 ? 1 : 0), cores }); } };
  const pisar = (f, forca, x = 0, z = 0) => { f.y.d -= forca; f.rx.d += z * forca * 1.6; f.rz.d -= x * forca * 1.6; f.g.getWorldPosition(_v); const r = f.r * f.g.getWorldScale(_w).x; onda(_v.x, _v.z, r * 1.02, 0.7); onda(_v.x, _v.z, r * 1.02, 0.45, 0.16); };
  const respinga = (f, n) => { f.g.getWorldPosition(_v); for (let k = 0; k < n; k++) { const a = random() * 6.28; part.emitir({ x: _v.x + cos(a) * f.r, y: 0.04, z: _v.z + sin(a) * f.r, vx: cos(a) * 0.5, vy: 0.7 + random() * 0.8, vz: sin(a) * 0.4, grav: 4, vida: 0.6, tam: 2, cores: [7, 12, 12] }); } };
  const irPara = (f, alto, dura, rumo) => boneco.pular(f.x, TOPO_V, f.z, { alto, dura, rumo, aoSair: () => { if (est.sobre) pisar(est.sobre, 0.5); }, aoCair: () => { est.sobre = f; pisar(f, 0.85, 0.2, 0.25); respinga(f, 12); if (f === CASA) treme.d += 0.35; } });
  const saltito = (alto = 0.36) => irPara(est.sobre ?? CASA, alto, 0.5, null);
  boneco.por(CHEGA[0].x, TOPO_V, CHEGA[0].z, 0.55); est.sobre = CHEGA[0];

  function redimensionar(w, h) {
    est.larg = w; est.alt = h; camera.aspect = w / h;
    const deitada = w > h * 1.15;
    camera.fov = deitada ? 46 : 52; camera.updateProjectionMatrix();
    // o horizonte fica a 36% do topo (em pé) ou 44% (deitada): o título no céu, o sapo grande logo abaixo
    const ndc = deitada ? 0.12 : 0.28, ty = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), pitch = Math.atan(ndc * ty);
    const D = deitada ? 4.0 : 3.4, ang = pitch + Math.atan((deitada ? 0.1 : 0.06) * ty);
    camera.position.set(0, 0.35 + D * Math.tan(ang), D); camera.rotation.set(-pitch, 0, 0);
    est.pitch = pitch; est.ty = ty; est.y0 = camera.position.y; est.D = D; est.sx = w * (deitada ? 0.26 : 0.68);
    const tx = ty * camera.aspect; est.tx = tx;
    palco.position.x = deitada ? -0.48 * tx * D : -0.1; palco.scale.setScalar(deitada ? 1.25 : 1.06);
    // taboas emoldurando os cantos, das mais perto às mais longe
    for (const q of taboas) { const z = [0.75, 0.35, -0.5, -1.3, -2.4, -3.6, -5, -6.6][q.k] + q.dz, y = q.k < 2 ? 0.62 : 1; q.g.position.set(q.lado * (tx * (D - z) * (q.k < 2 ? 0.95 : deitada ? 0.9 : 1) + (deitada ? 0.06 : 0.14)) + q.dx, -0.05, z); q.g.scale.setScalar(q.s * y); }
    fundoMat.uniforms.res.value.set(w, h); fundoMat.uniforms.un.value = h; fundoMat.uniforms.hz.value = h * (0.5 + ndc * 0.5); fundoMat.uniforms.sol.value.set(est.sx, h * (0.5 + ndc * 0.5) + h * 0.075);
  }

  function coaxar(som) {
    if (est.t - est.coaxo < 1.2) return false;
    est.coaxo = est.t; som?.coaxar(null); boneco.coaxar(); if (som && est.chegou && !est.cena?.ocupa && !boneco.pulo) est.salta = est.t + 0.55;
    boneco.pontaBoca(_v); for (let k = 0; k < 3; k++) part.emitir({ x: _v.x, y: _v.y + 0.25, z: _v.z, vx: (random() - 0.5) * 0.4, vy: 0.5 + random() * 0.3, vida: 1.4, tam: 3, cores: [12, 12, 7, 6] });
    if (est.sobre) { est.sobre.g.getWorldPosition(_v); onda(_v.x, _v.z, 0.72, 1.1); } return true;
  }

  // ── as cenas: cada uma é uma função do tempo dela; devolve true quando acaba ──
  const d = dourada.position, de = V(), ate = V(), alvo = V(), lumeP = V(), lumeV = V(), doPalco = (x, y, z) => palco.localToWorld(ate.set(x, y, z));
  const CENAS = {
    // a carta dourada: plana, língua, boca, caixa
    carta: { ocupa: true, passo(e, dt) {
      const t = e.t, PEGA = 3.15, ALVO = () => doPalco(0.62, 0.92, 0.62);
      if (t < PEGA) { // folha seca: desce em zigue-zague, deitando para o lado que vai
        dourada.visible = true; dourada.scale.setScalar(palco.scale.x); const u = t / PEGA, k = 1 - u, z = sin(t * 2.5 + 0.4), vz = cos(t * 2.5 + 0.4); ALVO(); d.set(ate.x + (2.1 * k * k + 0.42 * z * min(1, k * 1.7)), ate.y + 1.75 * k ** 1.25 + 0.1 * z * z * min(1, k * 2), ate.z - 1.7 * k); dourada.rotation.set(-0.35 + 0.3 * sin(t * 2.5 + 1.2), 0.4 * z, -0.62 * vz * min(1, k * 1.5 + 0.25)); alvo.copy(d); boneco.alvo = alvo;
        if (t > PEGA - 0.5) { const a = liso(PEGA - 0.5, PEGA - 0.12, t); boneco.frente.v += (-0.055 * a - boneco.frente.v) * min(1, dt * 14); boneco.abaixa.v += (-0.045 * a - boneco.abaixa.v) * min(1, dt * 14); }   // encolhe, mirando
        if (t > PEGA - 0.09) { boneco.boca = 1; boneco.pontaBoca(de); boneco.lingua(_v.lerpVectors(de, d, liso(PEGA - 0.09, PEGA, t))); }
        if (random() < dt * 14) part.emitir({ x: d.x, y: d.y, z: d.z, vx: (random() - 0.5) * 0.15, vy: -0.08, vida: 0.8, tam: 2, cores: [7, 10, 9, 4] }); return false; }
      if (!e.pegou) { e.pegou = true; e.de = d.clone(); boneco.sq.d += 1.5; boneco.frente.d += 1.1; boneco.pitch.d += 1.0; estouro(d, 9, [7, 10, 15], 0.8, 1); }
      const u = t - PEGA, NA = 0.26, SOLTA = 1.45, VOA = 0.72;
      if (u < NA) { const k = liso(0.05, NA, u); boneco.pontaBoca(de); d.lerpVectors(e.de, de, k * 0.94); d.y += 0.16 * sin(PI * k); boneco.lingua(d); boneco.boca = 1; dourada.rotation.z += dt * 9; alvo.copy(d); return false; }
      if (u < SOLTA) { // na boca, orgulhoso: olha para a gente, olha para a caixa
        boneco.lingua(null); boneco.boca = 0.35; if (!e.papou) { e.papou = true; boneco.sq.d -= 1.8; } boneco.pontaBoca(d); sapo.getWorldQuaternion(dourada.quaternion); const g = sapo.rotation.y + boneco.yawC.v * 0.9; d.x += sin(g) * 0.05; d.z += cos(g) * 0.05; d.y -= 0.05; dourada.scale.setScalar(palco.scale.x * 0.72); dourada.rotation.set(0.12, g, 0.06 * sin(t * 7)); if (u < 0.85) { camera.getWorldPosition(alvo); alvo.x += 1.3; alvo.y += 0.3; } else BOCA() && alvo.copy(_w).setY(_w.y + 0.25);
        if (u > SOLTA - 0.22) { boneco.abaixa.v += (-0.04 - boneco.abaixa.v) * min(1, dt * 16); boneco.pitC.v += (0.28 - boneco.pitC.v) * min(1, dt * 14); } return false; }
      if (!e.jogou) { e.jogou = true; e.de.copy(d); boneco.boca = 0.6; boneco.sq.d += 1.9; boneco.abaixa.d += 0.7; boneco.pitC.d -= 5; boneco.pitch.d -= 1.4; }
      if (u < SOLTA + VOA) { const k = (u - SOLTA) / VOA; BOCA(); d.lerpVectors(e.de, _w, k); d.y += 4 * k * (1 - k) * 0.55; dourada.rotation.set(0.2, 0.5 * (1 - k), -k * PI * 4); dourada.scale.setScalar(palco.scale.x * (0.72 + 0.28 * liso(0, 0.3, k) - 0.55 * liso(0.75, 1, k))); alvo.copy(d); boneco.boca = 0.6 * (1 - k); porta.alvo = 0; if (random() < dt * 30) part.emitir({ x: d.x, y: d.y, z: d.z, vida: 0.6, tam: 2, cores: [7, 10, 9] }); return false; }
      if (!e.caiu) { e.caiu = true; dourada.visible = false; boneco.boca = 0; gula.d += 6.5; porta.alvo = 1; porta.d += 9; penduro.d += 2.2; BOCA(); estouro(_w, 16, [7, 10, 14, 8], 1.1, 1.4); }
      if (u > SOLTA + VOA + 0.35 && !e.festa) { e.festa = true; saltito(0.42); BOCA(); for (let k = 0; k < 4; k++) part.emitir({ x: _w.x + (random() - 0.5) * 0.3, y: _w.y + 0.25, z: _w.z, vx: (random() - 0.5) * 0.2, vy: 0.45 + random() * 0.2, vida: 1.5, tam: 3, cores: [14, 8, 14] }); }
      if (u > SOLTA + VOA + 1.6) { boneco.alvo = null; porta.alvo = 0; return true; } return false; } },
    // o vaga-lume pousa no nariz: olha torto, o nariz coça, espirra
    nariz: { ocupa: true, passo(e, dt) {
      boneco.pontaBoca(_v); const g = sapo.rotation.y + boneco.yawC.v * 0.9; _v.x += sin(g) * 0.1; _v.z += cos(g) * 0.1; _v.y += 0.13 * palco.scale.x; const u = e.t;
      if (u < 3.4) { const k = liso(0.2, 1.3, u); lumeP.lerp(_v, min(1, dt * (2 + 26 * k))); est.cena.quieto = k; boneco.alvo = alvo.copy(lumeP); if (u > 1.5 && !e.v1) { e.v1 = true; boneco.rolC.d += 1.6; } if (u > 2.3) { const a = liso(2.3, 3.3, u); boneco.sopro = a * 0.8; boneco.pitC.v += (-0.42 * a - boneco.pitC.v) * min(1, dt * 7); boneco.boca = 0.4 * a; boneco.abaixa.v += (0.03 * a - boneco.abaixa.v) * min(1, dt * 7); } est.fecha = u > 2.7; return false; }
      if (!e.foi) { e.foi = true; est.fecha = true; boneco.sopro = 0; boneco.boca = 1; boneco.pitC.d += 9; boneco.pitch.d += 3.6; boneco.sq.d -= 3; boneco.frente.d += 1.2; pisar(CASA, 0.55, 0, 0.3); lumeV.set(1.5, 1.9, 0.6); for (let k = 0; k < 14; k++) part.emitir({ x: _v.x, y: _v.y - 0.08, z: _v.z, vx: sin(g) * (0.8 + random()) + (random() - 0.5) * 0.7, vy: 0.1 + random() * 0.5, vz: cos(g) * (0.8 + random()), grav: 1.2, vida: 0.5 + random() * 0.3, tam: 2, cores: [7, 12, 6] }); }
      if (u > 3.75) { est.fecha = false; boneco.boca = 0; } if (u > 4.0) boneco.alvo = alvo.copy(lumeP); if (u > 5.6) { boneco.alvo = null; return true; } return false; } },
    // acena para quem está olhando
    aceno: { passo(e) { const u = e.t; camera.getWorldPosition(alvo); alvo.x += 1.5; boneco.alvo = alvo; boneco.aceno = liso(0.35, 0.75, u) * (1 - liso(2.2, 2.6, u)); if (u > 0.9 && !e.c) { e.c = true; coaxar(null); } if (u > 3) { boneco.alvo = null; boneco.aceno = 0; return true; } return false; } },
    // um peixe salta; ele vira para ver
    peixe: { passo(e, dt) {
      const u = (e.t - 0.25) / 1.0; if (!e.ini) { e.ini = true; e.lado = random() < 0.5 ? -1 : 1; doPalco(e.lado > 0 ? 1.35 : -1.45, 0, -1.7); e.x = ate.x; e.z = ate.z; onda(e.x, e.z, 0.08, 0.4); } peixe.visible = u > 0 && u < 1; if (u > 0 && !e.sai) { e.sai = true; onda(e.x, e.z, 0.12); estouro(_v.set(e.x, 0.03, e.z), 10, [7, 12, 6], 1.1, 3); }
      const w = max(0, min(1, u)); peixe.position.set(e.x + e.lado * -0.75 * w, 4 * w * (1 - w) * 0.85 - 0.08, e.z); peixe.rotation.set(0.25 * sin(e.t * 24), e.lado > 0 ? PI : 0, (0.5 - w) * 2.3); if (u < 1.1) { boneco.alvo = alvo.copy(peixe.position); if (peixe.visible && random() < dt * 24) part.emitir({ x: peixe.position.x, y: peixe.position.y, z: peixe.position.z, vx: 0, vy: 0.1, grav: 4, vida: 0.5, tam: 2, cores: [7, 12] }); }
      if (u >= 1 && !e.cai) { e.cai = true; const x = peixe.position.x; onda(x, e.z, 0.14); onda(x, e.z, 0.14, 0.6, 0.2); estouro(_v.set(x, 0.03, e.z), 14, [7, 12, 6], 1.3, 3.4); } if (u > 1.9) { boneco.alvo = null; return true; } return false; } },
  }, ORDEM = ['carta', 'peixe', 'aceno', 'carta', 'nariz', 'peixe'];

  function atualizar(dt) {
    dt = min(dt, 0.1); est.t += dt; const t = est.t; uniformes.luz.value.copy(LUZ); fundoMat.uniforms.tempo.value = t;
    // abertura: a câmera começa no céu e desce até o lago; depois passeia de leve, e sente o pouso dele
    est.abre = min(1, est.abre + dt / 2.8);
    { const k = est.abre, a = 1 - (1 - k) ** 3 * (1 + 3 * k * (1 - k) * 0.4), tr = treme.passo(dt), olha = (1 - a) * 0.36 + sin(t * 0.41) * 0.007 * a + tr * 0.05, ps = est.pitch - olha; camera.rotation.set(-ps, sin(t * 0.23) * 0.012 * a, 0); camera.position.set(sin(t * 0.27) * 0.1 * a, est.y0 + (1 - a) * 0.5 + sin(t * 0.36) * 0.015, est.D + (1 - a) * 0.9 - 0.05 * sin(t * 0.19)); const hz = Math.round(est.alt * (0.5 + Math.tan(ps) / est.ty * 0.5)); fundoMat.uniforms.hz.value = hz; fundoMat.uniforms.sol.value.set(est.sx - sin(t * 0.23) * 0.012 * a * est.alt, hz + est.alt * 0.075); }
    // chegada, de folha em folha
    if (!est.chegou && !boneco.pulo) { if (est.sobre === CHEGA[0] && t > 0.7) irPara(CHEGA[1], 0.62, 0.62, 0.5); else if (est.sobre === CHEGA[1] && t > 1.95) irPara(CASA, 0.66, 0.64, 0.5); else if (est.sobre === CASA) { est.chegou = true; est.proxCena = t + 1.9; est.coaxaJa = t + 0.75; } }
    if (est.coaxaJa && t > est.coaxaJa) { est.coaxaJa = 0; coaxar(null); }
    if (est.salta && t > est.salta) { est.salta = 0; if (!est.cena?.ocupa) saltito(); }
    // uma coisa de cada vez
    if (est.cena) { est.cena.t += dt; if (CENAS[est.cena.nome].passo(est.cena, dt)) { est.cena = null; est.proxCena = t + 1.3 + random() * 1.6; } }
    else if (est.chegou && t > est.proxCena && !boneco.pulo && est.sobre === CASA) { const nome = ORDEM[est.fila++ % ORDEM.length]; est.cena = { nome, t: 0, ocupa: CENAS[nome].ocupa }; }

    // folhas: boiam, afundam e voltam
    for (const f of folhas) { f.y.passo(dt); f.rx.passo(dt); f.rz.passo(dt); f.g.position.y = 0.012 * sin(t * 1.15 + f.f) + max(-0.09, min(0.06, f.y.v * 0.22)); f.g.rotation.set(0.018 * sin(t * 0.9 + f.f) + f.rx.v * 0.12, 0.05 * sin(t * 0.3 + f.f), 0.018 * sin(t * 0.8 + f.f * 1.7) + f.rz.v * 0.12); }
    palco.updateMatrixWorld(true);
    // o sapo; pisca (e às vezes pisca duas vezes)
    if (t > est.pisca + 0.12) est.pisca = t + (random() < 0.25 ? 0.16 : 1.6 + random() * 2.8); const r = boneco.atualizar(dt, est.sobre && !boneco.pulo ? est.sobre.g.position.y : 0); uniformes.dorme.value = t > est.pisca || est.fecha || r.infla > 0.7 ? 1 : 0;

    // vento: rajadas que atravessam a tela da esquerda para a direita
    if (t > est.rajada + 3.2) est.rajada = t + 3.5 + random() * 4; const sopra = (x) => { const u = t - est.rajada - (x + 3) * 0.16; return u > 0 && u < 1.6 ? sin(PI * u / 1.6) ** 2 : 0; };
    for (const q of taboas) { const p = q.g.position, w = 0.055 * sin(t * 1.15 + p.x * 0.9 + p.z * 0.5) + 0.025 * sin(t * 2.3 + q.giro) + 0.26 * sopra(p.x); q.m.alvo = w; q.n.alvo = w * 1.25; q.m.passo(dt); q.n.passo(dt); q.g.rotation.set(0.35 * q.m.v, 0, -q.m.v); q.h.rotation.y = q.giro; q.f.rotation.set(0, q.giro, 0); q.f.scale.set(1, 1 - abs(q.n.v) * 0.12, 1); if (q.k < 4 && sopra(p.x) > 0.75 && random() < dt * 1.6) part.emitir({ x: p.x, y: 0.95 * q.g.scale.y, z: p.z, vx: 0.5 + random() * 0.4, vy: 0.12 + random() * 0.15, vz: (random() - 0.5) * 0.2, grav: -0.02, vida: 2.5 + random() * 2, tam: 2, cores: [7, 15, 7, 15] }); }
    // caixa: engole a carta amassando e a bandeirinha sobe; o pote balança
    { const g = max(-0.3, min(0.3, gula.passo(dt))); cofre.scale.set(1 - g * 0.5, 1 + g, 1 - g * 0.5); cofre.position.y = 1.05 + g * 0.1; cofre.rotation.z = 0.05 * g; bandeira.rotation.x = 1.35 * (1 - max(-0.1, min(1.25, porta.passo(dt)))); penduro.alvo = 0.09 * sin(t * 1.3) + 0.35 * sopra(1); lampiao.rotation.z = -penduro.passo(dt); lampiao.rotation.x = 0.05 * sin(t * 1.7); galho.rotation.z = -0.05 * penduro.v + g * 0.08; potes.atualizar(dt); }
    // o vaga-lume amigo passeia em oitos em volta deles; o rastro fica para trás
    if (!(est.cena?.nome === 'nariz' && est.cena.t < 3.4)) { doPalco(0.35 + 1.05 * sin(t * 0.52), 0.98 + 0.3 * sin(t * 1.04 + 0.6) + 0.08 * sin(t * 2.7), 0.12 + 0.55 * cos(t * 0.52)); if (lumeP.lengthSq() === 0) lumeP.copy(ate); lumeV.addScaledVector(_v.subVectors(ate, lumeP), dt * 5).multiplyScalar(Math.exp(-dt * 2.6)); lumeP.addScaledVector(lumeV, dt); }
    else lumeV.set(0, 0, 0);
    lume.position.copy(lumeP); lume.quaternion.copy(camera.quaternion); lume.scale.setScalar(1.25); const bate = 0.35 + 0.65 * abs(sin(t * (est.cena?.quieto > 0.9 ? 5 : 27))); for (const w of asas) w.scale.set(bate, 1, 1); if (random() < dt * 12) part.emitir({ x: lumeP.x, y: lumeP.y, z: lumeP.z - 0.02, vx: (random() - 0.5) * 0.05, vy: -0.03, vida: 0.9, tam: random() < 0.4 ? 2 : 1, cores: [10, 10, 11, 3] });
    // cartas do céu: planam subindo e descendo, deitando para onde vão
    for (const c of cartas) { const L = est.tx * (est.D - c.z) + 1.2, x = ((c.f * 2.7 + t * c.v) % (2 * L)) - L, z = sin(t * 1.4 + c.f); c.m.position.set(x, c.y + 0.24 * z + 0.6 * sopra(x), c.z); c.m.rotation.set(-0.5 + 0.35 * cos(t * 1.4 + c.f), 0.5 * sin(t * 0.6 + c.f), 0.42 * cos(t * 1.4 + c.f + 0.5)); }
    // ondinhas
    if (t > est.proxOnda) { est.proxOnda = t + 0.7 + random() * 1.3; const f = folhas[(random() * folhas.length) | 0]; f.g.getWorldPosition(_v); onda(_v.x, _v.z, f.r * f.g.getWorldScale(_w).x * 1.02, 0.35); }
    for (const a of aneis) { if (a.t > 1) { a.m.visible = false; continue; } a.t += dt / 2.2; if (a.t < 0) { a.m.visible = false; continue; } a.m.visible = true; const u = max(0, a.t), s = a.r0 + a.abre * (1 - (1 - u) ** 2); a.m.scale.set(s, 1, s); a.m.material.uniforms.fade.value = min(1, u); }
    // vaga-lumes de longe: acendem e apagam devagar, subindo e vagando
    if (random() < dt * 9) { const z = 1 - random() * 7, x = (random() * 2 - 1) * est.tx * (est.D - z); part.emitir({ x, y: 0.15 + random() * 1.4, z, vx: (random() - 0.5) * 0.12, vy: 0.04 + random() * 0.08, vz: (random() - 0.5) * 0.1, vida: 2.5 + random() * 2, tam: random() < 0.3 ? 2 : 1, cores: [9, 10, 11, 10, 10, 11, 10, 9] }); }
    part.atualizar(dt);
  }

  /** onde o sapo está na tela (x, y lógicos) */
  function posTela() { const v = V(); sapo.getWorldPosition(v); v.y += 0.3; v.project(camera); return { x: (v.x * 0.5 + 0.5) * est.larg, y: (0.5 - v.y * 0.5) * est.alt }; }
  /** o toque caiu em cima do sapo? (x, y lógicos) */
  function noSapo(p) { const q = posTela(); return Math.hypot(p.x - q.x, p.y - q.y) < est.alt * 0.12; }
  return { cena, camera, redimensionar, atualizar, coaxar, noSapo, posTela, est };
}
