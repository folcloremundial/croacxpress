// Moradores do vale: tatu, tartaruga, coruja, três grilos e a lesma andam perto de casa, olham para o sapo quando ele chega e falam em balões.
// Os corpos do tatu, da tartaruga, da coruja e dos grilos são os de vale-moradores.js (feitos à mão, três níveis de detalhe); aqui está o jeito de cada um se mexer.
// A Dona Lesma vem de uma malha pronta (jeremy, CC-BY 3.0, créditos em CREDITOS.md) e a textura dela é pintada no shader, em cima das cores PICO-8 de cada face.
import { buscar } from './rede-segura.js';
import { alisar, LISA } from './liso.js';
import * as THREE from 'three';
import { altura } from './terreno.js';
import { coresFixas, PICO8, luzDoCeu, uniformes, rgb3, FUNDO_COR, BRILHO_COR } from './material.js';
import { solta, mat4 } from './geo.js';
import { criarVida } from './bichos.js';
import { tatu, tartaruga, coruja, grilo } from './vale-moradores.js';

const JEITO = {   // velocidade (m/s), jeito de andar, raio de colisão (m), raio de passeio
  tatu: { vel: 0.8, anda: 'gingado', r: 0.45, passeio: 2.4 },
  tartaruga: { vel: 0.3, anda: 'lento', r: 0.6, passeio: 1.8 },
  coruja: { vel: 0.7, anda: 'pulinho', r: 0.35, passeio: 1.6 },
  grilo: { vel: 1.0, anda: 'pulinho', r: 0.25, passeio: 2.2 },
  lesma: { vel: 0.16, anda: 'estica', r: 0.4, passeio: 1.4 },
};
const FALAS = {
  'SEU TATU': { seca: ['SNIF, SNIF... NÃO SINTO CHEIRO DE MINHOCA NENHUMA.', 'ÔPA, CARTEIRO! TEM CARTA PRA MIM?', 'CAVO, CAVO E SÓ ACHO TERRA SECA. MINHAS UNHAS QUE O DIGAM.', 'SE EU ME ASSUSTO, VIRO BOLA. NÃO REPARA.'], chuva: ['A TERRA TÁ MOLINHA! CAVEI TRÊS TÚNEIS ANTES DO CAFÉ.', 'SNIF, SNIF! MINHOCA PRA TODO LADO! OBA!', 'MINHA CASCA TÁ BRILHANDO DE LAMA. CHIQUE, NÉ?'] },
  'DONA TARTARUGA': { seca: ['DEVAGAR SE VAI AO LONGE... MAS COM SEDE, NÃO.', 'EU SAÍ DE CASA HOJE CEDO. QUER DIZER, A CASA VEIO JUNTO.', 'COM ESSE SOL, MEU CASCO PARECE UMA FRIGIDEIRA.', 'TENHO CENTO E DOIS ANOS E NUNCA CHEGUEI ATRASADA. NEM CEDO.'], chuva: ['VOU NADAR NO LAGUINHO! CHEGO LÁ ATÉ QUINTA.', 'PINGO NO CASCO: TIC, TIC, TIC. A MELHOR MÚSICA.', 'ESTIQUEI O PESCOÇO SÓ PRA TE VER, CARTEIRO.'] },
  'DONA CORUJA': { seca: ['UH-UH. O VALE ESTÁ TRISTE. DAQUI DE CIMA EU VEJO TUDO.', 'JÁ LEU O LIVRO DAS LENDAS? EU LI TRÊS VEZES. NO ESCURO.', 'UH-UH. DE DIA EU COCHILO, VIU? COM UM OLHO SÓ.', 'GIREI A CABEÇA PRA TE VER CHEGAR. O CORPO FICOU ONDE ESTAVA.'], chuva: ['O BOSQUE VOLTOU A CANTAR. UH-UH!', 'SÁBIA ESCOLHA, A SUA. E DE SABEDORIA CORUJA ENTENDE.', 'AS FOLHAS VOLTARAM. MEU GALHO TEM SOMBRA DE NOVO!'] },
  'OS GRILOS': { seca: ['CRI... SEM ÁGUA NÃO TEM BAILE.', 'CRI CRI! A GENTE CANTA COM A ASA. E VOCÊ, COM O PAPO?', 'NOSSAS ASAS TÃO DESAFINADAS DE SEDE.', 'CRI? ...DESCULPA, QUANDO ALGUÉM CHEGA PERTO A GENTE SE CALA.'], chuva: ['CRI CRI! O BAILE VOLTOU!', 'DANÇA COM A GENTE, CARTEIRO! É SÓ PULAR, VOCÊ SABE!', 'CRI CRI CRI! QUE NOITE LINDA VAI SER!'] },
  'DONA LESMA': { seca: ['SEM UMIDADE EU ESCORREGO PRA TRÁS...', 'OI, QUERIDO! QUE PRESSA É ESSA?', 'VOCÊ VIU MINHAS MEIAS POR AÍ? TENHO UM PÉ SÓ, MAS SINTO FRIO.', 'SE SE PERDER, SEGUE O MEU RASTRO BRILHANTE. TERMINA AQUI.'], chuva: ['OLHA EU ANDANDO PRA FRENTE!', 'TÔ RAPIDINHA HOJE, HEIN? JÁ FIZ UM PALMO!', 'CHUVA BOA, ANTENINHA EM PÉ, LESMA FELIZ.'] },
};

// Detalhes por cima das malhas (medidas na unidade de cada malha): pálpebras que piscam, boca, bochechas e um ou outro
// acessório. Tudo entra na mesma malha do morador: nenhum desenho a mais por quadro.
// cabeca: pivô e onde o pescoço começa e termina [eixo principal, segundo eixo] (a malha dobra ali, sem esqueleto)
const S = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n);
const EXTRA = {
  lesma: { pivo: [7, 1.8, 0], eixo: [1, 0, 0], a: [5.95, 6.5], b: [1.5, 6.5], olhos: [[7.43, 7.77, 0.85, 1.08]], pele: [14, 2], monta(p) {
    for (const s of [-1, 1]) { p(S(0.42, 7, 4), mat4(8.35, 0.95, s * 1.15, 0, 0.5, 0.8, 1), [14, 14]); p(B(0.3, 0.2, 1.15), mat4(7.9, 9.0, s * 0.9, 0, 1, 1, 1, s * -0.22), [2, 1]);
      p(C(1.9, 2.3, 0.7, 9), mat4(-1.4, 6.2, s * 2.85, 0, 1, 1, 1, s * 1.57), [9, 4]); p(C(1.0, 1.4, 0.7, 8), mat4(-1.4, 6.2, s * 3.25, 0, 1, 1, 1, s * 1.57), [15, 9]); p(S(0.55, 7, 5), mat4(-1.4, 6.2, s * 3.55), [4, 2]); }   // miolo da concha em relevo
    p(B(0.35, 1.9, 0.95), mat4(6.05, 1.5, 1.45, 0, 1, 1, 1, -0.12), [12, 1]); p(B(0.38, 0.28, 0.97), mat4(6.07, 1.0, 1.51, 0, 1, 1, 1, -0.12), [7, 6]); p(S(0.5, 6, 4), mat4(5.95, 2.5, 1.35), [12, 1]);   // ponta do cachecol
  }, boca: [8.62, 0.62, 0, 0.7, 0.22] },
};
/** pos, cor: os da malha; devolve os dois com os extras no fim e aParte (centro + tipo: 1 pálpebra, 2 boca) */
function comExtras(arq, pos, cor, d) {
  const X = EXTRA[arq], pcs = [], lat = arq === 'lesma', cx = (v) => new THREE.Vector4(...v);
  const p = (g, m, c, parte = [0, 0, 0, 0]) => pcs.push([solta(g, m).attributes.position.array, c.length > 2 ? c : [...c, 255, 255], parte]);
  X.monta(p);
  for (const [x, y, z, r] of X.olhos) for (const s of [-1, 1]) { const c = lat ? [x, y, z * s] : [x * s, y, z]; p(new THREE.SphereGeometry(r, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(...c), X.pele, [...c, 1]); }
  { const [x, y, z, w, h] = X.boca; p(lat ? B(0.16, h, w) : B(w, h, w * 0.35), mat4(x, y, z), [2, 2], [x, y, z, 2]); }
  for (const b of d.brilhos) p(B(d.L * 0.012, d.L * 0.012, d.L * 0.012), mat4(...b), [7, 7]);
  const n0 = pos.length / 3, n = n0 + pcs.reduce((s, q) => s + q[0].length / 3, 0), P = new Float32Array(n * 3), A = new Float32Array(n * 4), T = new Float32Array(n * 4);
  P.set(pos); A.set(cor); let o = n0;
  for (const [a, c, k] of pcs) { P.set(a, o * 3); for (let i = 0; i < a.length / 3; i++, o++) { A.set(c, o * 4); T.set(k, o * 4); } }
  return { P, A, T };
}

/** versão de longe de um morador: junta os vértices vizinhos numa grade (passo `p`) e joga fora os triângulos que sumiram.
 *  Pálpebra, boca e brilho do olho nem entram: a essa distância têm menos de um pixel. Cores e molas são as mesmas */
function simplificar({ P, A, T }, p, fim) {
  const n = fim * 3, Q = new Float32Array(n), soma = new Map(), ch = new Array(fim), cx = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), nova = [], cor = [];
  for (let i = 0; i < fim; i++) { const k = ch[i] = `${Math.round(P[i * 3] / p)},${Math.round(P[i * 3 + 1] / p)},${Math.round(P[i * 3 + 2] / p)}`; const s = soma.get(k) ?? [0, 0, 0, 0]; s[0] += P[i * 3]; s[1] += P[i * 3 + 1]; s[2] += P[i * 3 + 2]; s[3]++; soma.set(k, s); }
  for (let i = 0; i < fim; i++) { const s = soma.get(ch[i]); for (let c = 0; c < 3; c++) Q[i * 3 + c] = s[c] / s[3]; }
  const vistos = new Set();
  for (let t = 0; t < fim; t += 3) {
    if (T[t * 4 + 3] > 0.5 || ch[t] === ch[t + 1] || ch[t + 1] === ch[t + 2] || ch[t] === ch[t + 2]) continue;
    const id = [ch[t], ch[t + 1], ch[t + 2]].sort().join('|'); if (vistos.has(id)) continue; vistos.add(id);
    nova.push(...Q.subarray(t * 3, t * 3 + 9)); cor.push(...A.subarray(t * 4, t * 4 + 12));
  }
  const g = new THREE.BufferGeometry(), v = nova.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nova), 3)); g.setAttribute('aCor', new THREE.BufferAttribute(new Float32Array(cor), 4)); g.setAttribute('aParte', new THREE.BufferAttribute(new Float32Array(v * 4), 4));
  return alisar(g, 80);
}
const LONGE = [20, 22];   // m da câmera: volta ao modelo inteiro / passa ao de longe

function materialMorador(arq, L) {
  const X = EXTRA[arq];
  const pal = coresFixas(PICO8.map((_, i) => i));
  return new THREE.ShaderMaterial({
    uniforms: { ...luzDoCeu, luz: uniformes.luz, lim: uniformes.lim, pal: { value: pal }, L: { value: L }, fundo: { value: coresFixas(FUNDO_COR) }, claroCor: { value: coresFixas(BRILHO_COR) },
      cab: { value: new THREE.Matrix3() }, pisca: { value: 0 }, boca: { value: 0 }, pivo: { value: new THREE.Vector3(...X.pivo) }, eixo: { value: new THREE.Vector3(...X.eixo) }, faixa: { value: new THREE.Vector4(...X.a, ...(X.b ?? [-99, -98])) } },
    vertexShader: `attribute vec4 aCor; attribute vec4 aParte; uniform mat3 cab; uniform float pisca; uniform float boca; uniform vec3 pivo; uniform vec3 eixo; uniform vec4 faixa; varying vec3 vW; varying vec3 vP; varying vec3 vN; flat varying vec4 vC;
      void main(){ vP = position; vC = aCor; vec3 q = position, nn = aParte.w > 0.5 && aParte.w < 1.5 ? vec3(0.0) : normal;
        if (aParte.w > 1.5) q.y = aParte.y + (q.y - aParte.y) * (0.2 + 1.6 * boca);
        else if (aParte.w > 0.5) {   // pálpebra: gira em volta do olho (aberta, fica recolhida atrás dele)
          float g = -1.25 + 2.1 * pisca, cg = cos(g), sg = sin(g); vec3 e = q - aParte.xyz;
          q = aParte.xyz + (eixo.x > 0.5 ? vec3(cg * e.x + sg * e.y, cg * e.y - sg * e.x, e.z) : vec3(e.x, cg * e.y - sg * e.z, sg * e.y + cg * e.z)); }
        // cabeça: a malha dobra no pescoço
        float m = smoothstep(faixa.x, faixa.y, dot(eixo, aParte.w > 0.5 ? aParte.xyz : position)) * smoothstep(faixa.z, faixa.w, aParte.w > 0.5 ? aParte.y : position.y);
        q = mix(q, pivo + cab * (q - pivo), m); nn = mat3(modelMatrix) * mix(nn, cab * nn, m); vN = dot(nn, nn) > 1e-14 ? normalize(nn) : vec3(0.0);
        vec4 w = modelMatrix * vec4(q, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `
#include <hash_seguro>
#include <ceu_luz>
uniform vec3 luz; uniform vec2 lim; uniform vec3 pal[16]; uniform float L; uniform vec3 fundo[16]; uniform vec3 claroCor[16]; const int BAY[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
      varying vec3 vW; varying vec3 vP; flat varying vec4 vC;
      ${LISA}
      float faixas(float v, float f, float l){ return abs(fract(v * f) - 0.5) / l; }
      float pintas(vec3 P, float passo, float r, float s){
        vec3 g = floor(P / passo); float h = hs3(g + vec3(s));
        vec3 c = (g + 0.25 + 0.5 * h) * passo; return length(P - c) / r * (h > 0.45 ? 1.0 : 9.0); }
      float campo(vec3 P){
        return P.y < 3.2 ? pintas(P, L * 0.04, L * 0.01, 9.0) : faixas(atan(P.y - 6.0, P.x + 1.5), 7.0 / 3.14159265, 0.06);
      }
      void main(){
        vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5;
        vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(n, cameraPosition - vW) < 0.0) n = -n;
        float v = dot(lisa(n), luz);
        bool claro = v > lim.x, meio = v > lim.y && !claro;
        bool usaLuz = claro || (meio && !xz);
        float i = usaLuz ? vC.x : vC.y;
        bool det = false;
        if (vC.z < 254.5) { float d = campo(vP); if (d < 1.0 || (d < 1.2 && xz)) { i = usaLuz ? vC.z : vC.w; det = true; } }
        // volume: mais um tom pontilhado no fundo da sombra e outro onde o sol bate em cheio
        int k = int(i + 0.5); ivec2 bq = ivec2(p) & 3; float b = (float(BAY[bq.x + bq.y * 4]) + 0.5) / 16.0; vec3 c = pal[k];
        if (!det && vC.x != vC.y) { if (v < -0.15 && b < min(0.5, (-0.15 - v) * 0.9)) c = fundo[k]; else if (v > 0.84 && b < (v - 0.84) * 3.0) c = claroCor[k]; }
        c = enevoar(graduar(c, usaLuz, p), length(cameraPosition - vW), p);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

// ── os quatro feitos à mão: corpo, tamanho, altura do balão e o jeito de cada um ──
const sen = Math.sin, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, onda = (t, a, b, c, d) => suave(a, b, t) * (1 - suave(c, d, t));
const FEITOS = { tatu: { faz: tatu, esc: 0.88, H: 0.6 }, tartaruga: { faz: tartaruga, esc: 0.95, H: 0.8 }, coruja: { faz: coruja, esc: 0.95, H: 1.4 }, grilo: { faz: grilo, esc: 0.85, H: 0.58 } };
/** os três níveis de um deles, num grupo só */
function corpoFeito(arq, qual = 0, quais = [0, 1, 2]) {
  const { faz, esc } = FEITOS[arq], g = new THREE.Group(); g.scale.setScalar(esc);
  const niveis = quais.map((q) => { const c = faz(q, qual); c.mesh.visible = false; c.mesh.name = arq + q; g.add(c.mesh); return c; }); niveis[0].mesh.visible = true; return { g, niveis };
}
/** jeito(n, V, o): o = { anda, ac: afazer, p: pose que o evento pediu, cp, cy, cr: cabeça, t, perto } → pose dos ossos */
const MEXE = {
  // Seu Tatu: anda gingando nas quatro patas; parado, fareja o chão e dá umas cavadas; rolando, encolhe tudo dentro da carapaça
  tatu(n, V, { anda, ac, p, cp, cy, cr, t }) {
    const c = (t + n.semente * 11) % 11, livre = ac || p ? 0 : 1 - anda, fareja = livre * onda(c, 2, 2.5, 4.4, 5) * (1 - V.conversa), cava = ac === 'cavar' ? 1 : livre * onda(c, 7, 7.3, 8.8, 9.2) * (1 - V.conversa), b = p?.bola ?? 0, f = n.fase * 9, u = t * 13;
    const pata = (s, k) => [anda * sen(f + k) * 0.55 - cava * (0.35 + 0.55 * sen(u + (s > 0 ? PI : 0))) + (s < 0 ? V.bE : V.bD) * 0.35, 0, 0, 1 - 0.65 * b, 0, 0.14 * b + anda * 0.03 * Math.max(0, Math.cos(f + k)) + cava * 0.03 * Math.max(0, sen(u + (s > 0 ? PI : 0))), 0];
    return { corpo: [0.05 * cava, 0, 0, 0, 1 + 0.012 * sen(t * 2.1)], cabeca: [cp + 0.34 * fareja + 0.05 * fareja * sen(t * 21) + 0.22 * cava + 1.25 * b, cy * (1 - fareja) + 0.22 * fareja * sen(t * 2.3), cr, 1 - 0.25 * b, 0, 0, -0.12 * b], bracoE: pata(-1, 0), bracoD: pata(1, PI),
      asaE: [anda * sen(f + PI) * 0.5, 0, 0, 1 - 0.65 * b, 0, 0.14 * b, 0], asaD: [anda * sen(f) * 0.5, 0, 0, 1 - 0.65 * b, 0, 0.14 * b, 0], palpebra: [0.06 * sen(t * 1.7) + 0.15 * V.feliz - 1.3 * b, 0.22 * sen(t * 1.3) + V.feliz * 0.5 * sen(t * 13) + 0.2 * anda * sen(f), 0, 1 - 0.4 * b] };
  },
  // Dona Tartaruga: tudo sem pressa. De vez em quando estica o pescoço para espiar, ou encolhe a cabeça e cochila um instante
  tartaruga(n, V, { anda, ac, p, cp, cy, cr, t }) {
    const c = (t + n.semente * 17) % 17, livre = (p ? 0 : 1) * (1 - V.conversa), espia = livre * onda(c, 3, 4.6, 6.4, 8), cochila = livre * (1 - anda) * onda(c, 10.5, 12.2, 14.2, 15.8), f = n.fase * (p?.anda ? 15 : 3.4), k = p?.anda ? 0.75 : 0.5, e = (q) => [anda * 0.12 * Math.max(0, Math.cos(f + q)), anda * k * sen(f + q), 0], N = V.feliz;
    return { corpo: [0, 0, 0, 0, 1 + 0.014 * sen(t * 1.2)], cabeca: [cp - 0.1 * espia + 0.3 * cochila, cy + 0.3 * espia * sen(t * 0.9), cr + 0.05 * sen(t * 0.7), 1, 0, 0.05 * espia - 0.05 * cochila, 0.06 * espia - 0.11 * cochila + 0.05 * (p?.boca ?? 0)], sono: 0.85 * cochila,
      bracoE: [...e(0).slice(0, 2), -0.35 * N * Math.max(0, sen(t * 6)) + V.bE * 0.25], bracoD: [e(PI)[0], -e(PI)[1], 0.35 * N * Math.max(0, -sen(t * 6)) - V.bD * 0.25], asaE: e(PI), asaD: [e(0)[0], -e(0)[1], 0], palpebra: [0.1 * sen(t * 1.6), 0.4 * sen(t * 2.2) * (0.4 + N), 0] };
  },
  // Dona Coruja: a cabeça gira e tomba como a de coruja, os penachos dizem o humor, ela ajeita as asas; no voo elas abrem inteiras
  coruja(n, V, { anda, ac, p, cp, cy, cr, t }) {
    const c = (t + n.semente * 13) % 13, livre = (p ? 0 : 1) * (1 - V.conversa), tomba = livre * (onda(c, 2, 2.25, 4, 4.3) - onda(c, 4.6, 4.85, 6.2, 6.5)), vira = livre * (ac ? 0 : 1) * onda(c, 8, 8.35, 9.6, 10) * (n.perto ? 0 : 1.5), ajeita = livre * onda(c, 10.8, 11, 11.9, 12.2), voa = p?.voa ?? 0, a = Math.max(0.1 * ajeita + 0.12 * ajeita * sen(t * 26), 0.55 * V.feliz * (0.6 + 0.4 * sen(t * 17)), (p?.asas ?? 0) * (0.5 + 0.3 * sen(t * 19)), voa * (1.45 + 0.62 * sen(t * 15)));
    const asa = (s) => [0.18 * voa, s * 0.25 * voa, s * (a + 0.012 * sen(t * 1.5)) - s * 0.5 * (s < 0 ? V.bE : V.bD) * 0.6];
    return { corpo: [0, 0, 0, 0, 1 + 0.014 * sen(t * 1.6)], cabeca: [cp, cy + vira, cr + 0.34 * tomba], asaE: asa(-1), asaD: asa(1), bracoE: [-0.5 * voa + 0.05 * sen(t * 1.6), 0.12 * ajeita * sen(t * 22), 0], palpebra: [-0.28 * V.feliz + 0.5 * (ac === 'ler' ? 1 : 0) * 0.4 + 0.03 * sen(t * 0.9) - 0.1 * V.conversa, 0, 0] };
  },
  // Os Grilos: cada um no seu instrumento. Quietos, dedilham baixinho; no palco e na festa, tocam com o corpo todo e as asas tremem
  grilo(n, V, { anda, ac, p, cp, cy, cr, t }) {
    const c = (t + n.qual * 1.3) % 8, solo = onda(c, 1, 1.4, 5.4, 6), toca = ac === 'tocar' ? 1 : (p ? 0.25 : Math.max(0.35 + 0.35 * solo, V.feliz)) * (1 - 0.6 * V.conversa), b = t * 8, s = sen(b), bat = Math.abs(sen(b / 2)), w = toca * 0.16 * sen(t * 60 + n.qual), M = [
      { bracoE: [0.03 * s * toca, 0, 0], bracoD: [0.24 * sen(b * 2) * toca, 0.1 * sen(b * 2) * toca, 0.06 * s * toca] },
      { bracoE: [0, 0.12 * s * toca, 0.12 * s * toca, 1, -0.032 * (0.5 + 0.5 * s) * toca, 0, 0], bracoD: [0, -0.12 * s * toca, -0.12 * s * toca, 1, 0.032 * (0.5 + 0.5 * s) * toca, 0, 0] },
      { bracoE: [-0.2 * toca * bat + 0.05 * sen(t * 40) * solo * toca, 0.1 * s * toca, 0.12 * s * toca], bracoD: [0, 0.75 * toca * (bat - 0.35), -0.2 * toca * bat] }][n.qual];
    return { corpo: [0.04 * toca * s, 0, 0.05 * toca * sen(b / 2 + n.qual), 0, 1 - 0.05 * toca * bat + 0.012 * sen(t * 2.4)], cabeca: [cp + 0.1 * toca * s, cy, cr + 0.09 * toca * sen(b / 2)], ...M, asaE: [0.1 * Math.abs(w), 0, -0.05 - 0.3 * toca * 0.6 - w - 0.5 * anda * Math.abs(sen(t * 40))], asaD: [0.1 * Math.abs(w), 0, 0.05 + 0.3 * toca * 0.6 + w + 0.5 * anda * Math.abs(sen(t * 40))], palpebra: [-0.12 + 0.1 * sen(t * 2.3 + n.qual) - 0.12 * toca * s, 0, 0.07 * sen(t * 1.7)] };
  },
};
const PI = Math.PI, PASSOS = [[8.5, 9.5], [16, 18]];   // m da câmera: volta ao nível de antes / passa ao seguinte
/** um morador do Vale fora do Vale (a cena final do Ninho): { g, posar({ cabeca: [x, y, z], pisca, boca }) } */
export async function moradorSolto(arq) {
  const { g, niveis } = corpoFeito(arq, 0, [0]), casa = new THREE.Group(); casa.add(g); let t = 0; const n = { fase: 0, semente: 0.3, qual: 0 }, V = { bE: 0, bD: 0, feliz: 0, conversa: 0 };
  return { g: casa, H: FEITOS[arq].H, posar(p) { t += 1 / 60; const [cp = 0, cy = 0, cr = 0] = p.cabeca ?? [], q = MEXE[arq](n, V, { anda: 0, cp, cy, cr, t }); q.pisca = Math.max(p.pisca ?? 0, q.sono ?? 0); q.boca = p.boca ?? 0; niveis[0].posar(q); } };
}
export async function criarMoradores(cena, casas, correio, col, afazeres = {}, part = null, som = null) {
  const idx = await buscar('assets/moradores.json');
  const buf = await buscar('assets/moradores.bin', 'arrayBuffer');
  const N = idx._.vertices, P = new Float32Array(buf, 0, N * 3), A = new Uint8Array(buf, idx._.bytesPos, N * 4);
  const malha = {};
  for (const [arq, d] of Object.entries(idx)) {
    if (arq === '_') continue;
    const g = new THREE.BufferGeometry();
    const x = comExtras(arq, P.subarray(d.off * 3, (d.off + d.n) * 3), A.subarray(d.off * 4, (d.off + d.n) * 4), d);
    g.setAttribute('position', new THREE.BufferAttribute(x.P, 3)); g.setAttribute('aCor', new THREE.BufferAttribute(x.A, 4)); g.setAttribute('aParte', new THREE.BufferAttribute(x.T, 4)); alisar(g);
    g.computeBoundingSphere();
    const gl = simplificar(x, d.L * 0.035, x.P.length / 3 - d.brilhos.length * 36); gl.boundingSphere = g.boundingSphere;
    malha[arq] = { g, gl, d };
  }
  const lista = [];
  const criar = (arq, nome, lar, qual = 0) => {
    const corpo = new THREE.Group(), giro = new THREE.Group(); corpo.add(giro); cena.add(corpo); let so, H;
    if (FEITOS[arq]) { const c = corpoFeito(arq, qual); giro.add(c.g); H = FEITOS[arq].H; so = { niveis: c.niveis, nivel: 0, qual, semente: (lista.length * 0.618) % 1, olhar: [0, 0], vago: [0, 0], mira: 0 }; }
    else { const { g, gl, d } = malha[arq], m = materialMorador(arq, d.L), mesh = new THREE.Mesh(g, m); mesh.scale.setScalar(d.esc); mesh.rotation.y = d.giro; giro.add(mesh); H = d.H * d.esc; so = { malha: mesh, inteira: g, longe: gl, u: m.uniforms }; }
    const n = { ...so, vida: criarVida(), afazeres: [], acao: null, acaoT: 0, fala: !lista.some((o) => o.nome === nome), arq, nome, corpo, giro, lar, x: lar.x, z: lar.z, rumo: Math.random() * 6, alvo: null, espera: Math.random() * 3, fase: Math.random() * 9, balao: null, balaoT: 0, calado: 0, H, ...JEITO[arq] };
    lista.push(n);
  };
  const ID = { lesma: 'lesma', tatu: 'tatu', tartaruga: 'tartaruga', grilos: 'grilo', coruja: 'coruja' };
  for (const c of casas) {
    const arq = ID[c.id]; if (!arq) continue;
    const fr = Math.atan2(correio.x - c.x, correio.z - c.z), lado = fr + Math.PI / 2;
    const base = { x: c.caixa.x + Math.sin(fr) * 1.0 + Math.sin(lado) * 1.6, z: c.caixa.z + Math.cos(fr) * 1.0 + Math.cos(lado) * 1.6 };
    const af = arq === 'lesma' ? [] : afazeres[c.id] ?? [];   // a Dona Lesma não sai da tina (entregas.js): fica fresca e úmida
    if (arq === 'grilo') for (let k = 0; k < 3; k++) { criar(arq, c.nome, { x: base.x + Math.sin(k * 2.1) * 0.9, z: base.z + Math.cos(k * 2.1) * 0.9 }, k); lista[lista.length - 1].afazeres = af.length ? [af[k % af.length]] : []; }
    else { criar(arq, c.nome, c.lar ?? base); if (c.lar) lista[lista.length - 1].passeio = 0; lista[lista.length - 1].afazeres = af; }
  }
  const _eu = new THREE.Euler(), _m4 = new THREE.Matrix4();
  const livre = (x, z, r) => !col.bate(x, z, r, altura(x, z), 0.3, 0.6);

  function atualizar(t, dt, sapo, fase, conversando) {
    const baloes = [];
    for (const n of lista) {
      const dx = sapo.x - n.x, dz = sapo.z - n.z, ds = Math.hypot(dx, dz);
      n.fase += dt; n.calado -= dt;
      let anda = 0, pose = null;
      if (n.ctrl) { pose = n.ctrl(n, dt) || {}; anda = pose.anda ?? 0; }   // um evento está mandando neste morador
      else if (ds < 3.2 && !(n.acao && n.acao.fixo)) {
        // o sapo chegou: para e vira para ele (quem está na cadeira de balanço só olha de lá)
        n.alvo = null; if (n.acao) n.acaoT = Math.max(n.acaoT, 3); const r = Math.atan2(dx, dz); let d = r - n.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); n.rumo += d * Math.min(1, dt * 4);
      } else if (n.alvo) {
        const ax = n.alvo.x - n.x, az = n.alvo.z - n.z, da = Math.hypot(ax, az);
        if (da < 0.15) {
          if (n.alvo.af) { n.acao = n.alvo.af; n.acaoT = 7 + Math.random() * 8; n.x = n.alvo.x; n.z = n.alvo.z; }
          n.alvo = null; n.espera = 1.5 + Math.random() * 4;
        }
        else {
          const r = Math.atan2(ax, az); let d = r - n.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); n.rumo += d * Math.min(1, dt * 3);
          const v = n.vel * (fase === 'fim' && n.arq === 'lesma' ? 3 : 1) * Math.max(0, Math.cos(d));
          const nx = n.x + Math.sin(n.rumo) * v * dt, nz = n.z + Math.cos(n.rumo) * v * dt;
          if ((n.alvo.af && da < 1.4) || livre(nx, nz, n.r)) { n.x = nx; n.z = nz; anda = v / n.vel; n.preso = 0; }
          else {
            // contorna o obstáculo: tenta desviar para os lados antes de desistir
            let ok = false;
            for (const g of [0.7, -0.7, 1.3, -1.3]) { const a2 = n.rumo + g * (n.lado ?? 1), mx = n.x + Math.sin(a2) * n.vel * dt * 1.2, mz = n.z + Math.cos(a2) * n.vel * dt * 1.2; if (livre(mx, mz, n.r)) { n.x = mx; n.z = mz; n.rumo += g * (n.lado ?? 1) * dt * 2; anda = 1; ok = true; break; } }
            n.preso = (n.preso ?? 0) + dt; if (!ok || n.preso > Math.max(6, 2.5 / n.vel)) { n.alvo = null; n.espera = 0.5; n.preso = 0; n.lado = -(n.lado ?? 1); }
          }
        }
      } else if (n.acao) {
        // fazendo uma coisa de casa: vira para o lugar certo e trabalha um tempinho
        let d = n.acao.rumo - n.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); n.rumo += d * Math.min(1, dt * 3);
        if ((n.acaoT -= dt) <= 0) { n.acao = null; n.espera = 1 + Math.random() * 2; }
      } else if ((n.espera -= dt) <= 0) {
        // escolhe: um afazer de casa (na maioria das vezes) ou um passeio curtinho
        const livres = n.afazeres.filter((a) => !lista.some((o) => o !== n && (o.acao === a || o.alvo?.af === a)));
        if (livres.length && Math.random() < 0.7) { const a = livres[Math.floor(Math.random() * livres.length)]; n.alvo = { x: a.x, z: a.z, af: a }; }
        else for (let k = 0; k < 6; k++) { const a = Math.random() * 6.28, rr = Math.random() * n.passeio, x = n.lar.x + Math.cos(a) * rr, z = n.lar.z + Math.sin(a) * rr; if (livre(x, z, n.r)) { n.alvo = { x, z }; break; } }
        if (!n.alvo && !n.acao) n.espera = 1;
      }
      // jeito de andar (sem esqueleto: o corpo todo balança, pula ou estica)
      const ac = n.acao?.acao, yA = n.acao?.y; const y = pose?.y ?? yA ?? altura(n.x, n.z); let py = 0, rz = 0, sz = 1, sy = 1, rx = 0;
      if (ac) {
        const f2 = n.fase;
        if (ac === 'balancar') rx = Math.sin(f2 * 1.6) * 0.14;
        else if (ac === 'regar') { rx = 0.18 + Math.sin(f2 * 2) * 0.04; if (part && Math.random() < dt * 14) part.emitir({ x: n.x + Math.sin(n.rumo) * 0.6, y: y + n.H * 0.7, z: n.z + Math.cos(n.rumo) * 0.6, vx: Math.sin(n.rumo) * 0.6, vy: 0.2, vz: Math.cos(n.rumo) * 0.6, grav: 9, vida: 0.5, cores: [12, 12, 7], tam: 1, morreNoChao: true }); }
        else if (ac === 'cavar') { rx = 0.25 + Math.abs(Math.sin(f2 * 5)) * 0.15; if (part && Math.random() < dt * 8) part.emitir({ x: n.x + Math.sin(n.rumo) * 0.5, y: y + 0.1, z: n.z + Math.cos(n.rumo) * 0.5, vx: (Math.random() - 0.5) * 1.4, vy: 1.6, vz: (Math.random() - 0.5) * 1.4, grav: 9, vida: 0.6, cores: [4, 4, 2], tam: 1, morreNoChao: true }); }
        else if (ac === 'podar') { rz = Math.sin(f2 * 6) * 0.1; if (part && Math.random() < dt * 5) part.emitir({ x: n.x + Math.sin(n.rumo) * 0.55, y: y + 0.6, z: n.z + Math.cos(n.rumo) * 0.55, vx: (Math.random() - 0.5) * 0.8, vy: 0.6, vz: (Math.random() - 0.5) * 0.8, grav: 3, vida: 1.0, cores: [11, 3], tam: 1, morreNoChao: true }); }
        else if (ac === 'ler') { rx = 0.12 + Math.sin(f2 * 0.8) * 0.03; rz = Math.sin(f2 * 0.5) * 0.04; }
        else if (ac === 'luneta') { rx = -0.25; }
        else if (ac === 'tocar') { py = Math.abs(Math.sin(f2 * 4 + n.x)) * 0.06; rz = Math.sin(f2 * 4) * 0.12; if (part && Math.random() < dt * 2.5) part.emitir({ x: n.x, y: y + n.H + 0.2, z: n.z, vx: (Math.random() - 0.5) * 0.3, vy: 0.5, vz: (Math.random() - 0.5) * 0.3, grav: 0, vida: 1.6, cores: [10, 14, 7], tam: 2 }); if (som && ds < 9 && Math.random() < dt * 1.2) som.violino([523, 587, 659, 784, 880][Math.floor(Math.random() * 5)]); }
      }
      const f = n.fase * (n.anda === 'pulinho' ? 7 : n.anda === 'gingado' ? 9 : n.anda === 'estica' ? 2.5 : 3);
      if (n.anda === 'pulinho') py = anda > 0.1 ? Math.abs(Math.sin(f)) * 0.12 : 0;
      else if (n.anda === 'gingado') rz = Math.sin(f) * 0.08 * anda;
      else if (n.anda === 'lento') { rz = Math.sin(f) * 0.04 * anda; py = Math.abs(Math.sin(f)) * 0.02 * anda; }
      else { sz = 1 + Math.sin(f) * 0.08 * anda; sy = 1 - Math.sin(f) * 0.04 * anda; }
      let sx = 1; if (pose) { rx = pose.rx ?? rx; rz = pose.rz ?? rz; py = pose.py ?? py; sx = pose.sx ?? 1; sy = pose.sy ?? sy; sz = pose.sz ?? sz; }
      // expressão: pisca, segue o sapo com a cabeça, fala com a boca e com a cabeça, comemora quando recebe carta
      let est = 1;
      if (ds < 32) {
        const V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: y + n.H * 0.8, z: n.z, sapo, falando: api.falando === n.nome || (n.balao && n.balaoT > 2.2), alcance: 7, sono: ac === 'balancar' || (n.arq === 'coruja' && ds > 7) ? 0.45 : 0 });
        if (!n.ctrl && !ac) { rx += V.px * 0.7; rz += V.pz * 0.8; } const cy = V.yaw * (n.arq === 'coruja' ? 1.2 : 0.7) * (pose ? 0.4 : 1) + V.cy * 0.6 + (pose?.cy ?? 0), cp = (pose?.cp ?? 0) + V.pitch * 0.45 + V.aceno * 1.6 + (ac === 'ler' ? 0.18 : 0), cr = Math.sin(n.fase * 0.8) * 0.05 + V.cz;
        if (n.u) { _eu.set(cr, cy, -cp, 'YXZ'); n.u.cab.value.setFromMatrix4(_m4.makeRotationFromEuler(_eu)); n.u.pisca.value = V.pisca; n.u.boca.value = Math.max(V.boca, pose?.boca ?? 0); }
        else {   // os olhos olham primeiro, a cabeça vem atrás
          n.perto = ds < 7; n.mira -= dt; if (n.mira <= 0) { n.mira = 0.7 + Math.random() * 2.2; n.vago = n.perto ? [0, 0] : [(Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.2]; }
          const k = 1 - Math.exp(-dt * 22), P = MEXE[n.arq](n, V, { anda: Math.min(1, anda), ac, p: n.ctrl ? pose : null, cp, cy, cr, t: n.fase }); n.olhar[0] += (lim(V.yaw * 0.4 + n.vago[0], -0.34, 0.34) - n.olhar[0]) * k; n.olhar[1] += (lim(V.pitch * 0.35 + n.vago[1], -0.2, 0.2) - n.olhar[1]) * k;
          P.olhar = n.olhar; P.pisca = Math.max(V.pisca, P.sono ?? 0); P.boca = Math.max(V.boca, pose?.boca ?? 0); n.niveis[n.nivel].posar(n.pose = P);
        }
        const ritmo = n.anda === 'lento' || n.anda === 'estica' ? 0.45 : 1;   // a tartaruga e a lesma comemoram no tempo delas
        if (!n.ctrl) { py += V.pulo * n.H * 0.9 * ritmo; rz += V.feliz * Math.sin(n.fase * 9 * ritmo) * 0.09; } est = 1 + V.feliz * Math.sin(n.fase * 18 * ritmo) * 0.05 + V.py * 0.7 + V.fala * 0.02;
      }
      const resp = est * (1 + Math.sin(n.fase * 2.2) * 0.018);   // respirando, mesmo parado
      n.corpo.position.set(n.x, y + py, n.z); n.corpo.rotation.y = n.rumo; n.giro.rotation.z = rz; n.giro.rotation.x = rx; n.giro.scale.set(sx, sy * resp, sz);
      // rolando (roda): gira em volta do meio do corpo, e não dos pés · eleva: quanto a tina levanta a Dona Lesma
      { const h = n.H * 0.5 * sy; n.giro.position.set(0, n.eleva ?? 0, 0); if (pose?.roda) { n.giro.rotation.x = pose.roda; n.giro.position.y += h * (1 - Math.cos(pose.roda)); n.giro.position.z = -h * Math.sin(pose.roda); } }
      // empurra o sapo para fora do morador
      if (ds < n.r + 0.3 && ds > 1e-3 && sapo.estado !== 'ar') { const k = (n.r + 0.3) / ds; sapo.x = n.x + dx * k; sapo.z = n.z + dz * k; }
      // balão de fala quando o sapo chega perto
      if (n.balaoT > 0) n.balaoT -= dt; else n.balao = null;
      if (n.fala && !conversando && ds < 4 && !n.balao && n.calado <= 0) {
        const l = FALAS[n.nome]?.[fase === 'fim' ? 'chuva' : 'seca'] ?? ['...'], ex = api.falaExtra && (api.apressa?.() || Math.random() < 0.45) ? api.falaExtra(n) : null;
        n.balao = ex ?? l[Math.floor(Math.random() * l.length)]; n.balaoT = 4.2; n.calado = 11 + Math.random() * 6; n.novo = true;
      }
      if (n.balao && !conversando) baloes.push({ x: n.x, y: y + n.H + 0.35 + (n.eleva ?? 0), z: n.z, texto: n.balao, quem: n.nome, novo: n.novo }), n.novo = false;
    }
    return baloes;
  }
  /** troca pela versão de longe conforme a câmera (chamado antes de desenhar) */
  const detalhar = (camera) => { for (const n of lista) { const d = Math.hypot(n.x - camera.position.x, n.z - camera.position.z);
    if (n.niveis) { let q = n.nivel; if (q < 2 && d > PASSOS[q][1]) q++; else if (q > 0 && d < PASSOS[q - 1][0]) q--; if (q !== n.nivel || !n.posto) { n.nivel = q; n.posto = true; n.niveis.forEach((c, i) => { c.mesh.visible = i === q; }); n.niveis[q].posar(n.pose ?? {}); } continue; }
    const l = n.malha.geometry === n.longe; if (l ? d < LONGE[0] : d > LONGE[1]) n.malha.geometry = l ? n.inteira : n.longe; } };
  const api = { lista, atualizar, detalhar, livre, falaExtra: null, falando: null, festejar: (nome) => { for (const n of lista) if (n.nome === nome) n.vida.festejar(2.6); } };
  return api;
}
