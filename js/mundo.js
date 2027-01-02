// Mundo do Vale do Brejo: chão com relevo (patamares do morro, riacho, lagoa), céu, árvores, pedras, capim, flores,
// taboas, troncos caídos, cogumelos-trampolim, casas e caixas de correio dos bichos, gotas escondidas e o presente
// do topo. Tudo em low poly com o material picoCAD (2 tons por face), seco ou vivo conforme a vida de cada região.
import * as THREE from 'three';
import * as EN from './enfeites.js';
import { criarTaboas } from './taboas.js';
import { caixaDe, CAIXAS } from './entregas.js';
import { criarPotes } from './pote.js';
import { RAIO_CASA, montarCasa, montarCorreio } from './casas.js';
import { banco, emLugar } from './quintal.js';
import { MARCOS, criarMarcos } from './marcos.js';
import { altura, normal, regiao, distRio, RIO, MEIO, LADO, LAGOA, LEITO, LIM, NASCENTE, NASCER, POCO } from './terreno.js';
import { malhaVitoria } from './vitoria.js';
import { materialMundo, pintar, R, uniformes } from './material.js';
import { peca, fino, juntar, disco, mat4, rng, solta, corte, pontasDaTora } from './geo.js';
import { criarMalhao, quadrados, comLonge, gradeLarga } from './juntos.js';
import { criarRecorte } from './vegetacao.js';
import { criarColisao } from './colisao.js';
import { CASA_SAPO } from './casa.js';
import { criarChao, campo, torta, ruido, PINTURA } from './chao.js';
import { pedraFacetada, cogumelo, touceira, touceiraLonge, tufo, raiz } from './natureza.js';

// casas dos moradores (as cartas da bolsa vão para elas). Cada um agradece e conta o que a seca fez com ele: é assim
// que o carteiro descobre que o vale inteiro está sofrendo.
export const CASAS = [
  { id: 'lesma', nome: 'DONA LESMA', x: 33, z: 34, tipo: 'concha',
    fala: ['DONA LESMA: UMA CARTA? QUE ALEGRIA! FAZ TEMPO QUE NINGUÉM ME ESCREVE.', 'MAS OLHA... SEM UMIDADE EU NÃO ANDO. SÓ ESCORREGO PRA TRÁS!', 'E AINDA POR CIMA O VENTO LEVOU 3 MEIAS DO MEU VARAL. SE VOCÊ ACHAR, ME TRAZ?'] },
  { id: 'tatu', nome: 'SEU TATU', x: -58, z: 12, tipo: 'toca',
    fala: ['SEU TATU: SNIF, SNIF... ESSE CHEIRO É CARTA DA MINHA PRIMA! OBRIGADO, CARTEIRO.', 'SÓ QUE MINHA HORTA DE MINHOCAS SECOU INTEIRA. A TERRA VIROU PEDRA.'] },
  { id: 'tartaruga', nome: 'DONA TARTARUGA', x: 55, z: -2, tipo: 'casco', presente: 'flor',
    fala: ['DONA TARTARUGA: AI, QUE CARTEIRO RÁPIDO! MAIS QUE EU, PELO MENOS.', 'O LAGUINHO ONDE EU ME REFRESCAVA VIROU LAMA... TOME ESTA FLOR, PELO MENOS ELA FICA BONITA EM VOCÊ.'] },
  { id: 'grilos', nome: 'OS GRILOS', x: 46, z: -50, tipo: 'pedra',
    fala: ['OS GRILOS: CRI! CRI! UM CONVITE PRO BAILE DA LAGOA!', 'SÓ QUE SEM ÁGUA NÃO TEM BAILE... E SEM BAILE A GENTE NEM CANTA.'] },
  { id: 'coruja', nome: 'DONA CORUJA', x: -44, z: -44, tipo: 'ninho',
    fala: ['DONA CORUJA: UH-UH! É A LETRA DO MEU NETO! ELE APRENDEU A VOAR.', 'AS ÁRVORES DO BOSQUE ESTÃO PERDENDO AS FOLHAS. ISSO NÃO É NORMAL, CARTEIRO.'] },
];
// o Deus Sapo dorme numa estátua de pedra no alto das montanhas
export const DEUS = { x: -8, z: -103 };
export const CORREIO = { x: -14, z: 62 };   // na vila do brejo, perto da lagoa
export const PRESENTE_COROA = { x: -15, z: -90 };

// ── trilhas de terra batida: do correio até a porta de cada morador, até a casa do sapo e até a ponte ──
// (curvinhas suaves, nada de régua: parece caminho que os bichos foram gastando de tanto andar)
const PONTES = [{ x: -6.6, z: 25.2, dx: 0.9245, dz: -0.3782, comp: 9 }, { x: -0.1, z: -45.2, dx: 0.737, dz: -0.676, comp: 9 }];
const ponta = (p, s) => [p.x + s * p.dx * (p.comp / 2 + 0.4), p.z + s * p.dz * (p.comp / 2 + 0.4)];
export const TRILHAS = (() => {
  const fr = Math.atan2(LAGOA.x - CORREIO.x, LAGOA.z - CORREIO.z), ini = [CORREIO.x + Math.sin(fr) * 2.8, CORREIO.z + Math.cos(fr) * 2.8];
  const porta = (id) => { const c = CASAS.find((q) => q.id === id), f = Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z); return [c.x + Math.sin(f) * (RAIO_CASA[c.tipo] + 0.9), c.z + Math.cos(f) * (RAIO_CASA[c.tipo] + 0.9)]; };
  const fs = Math.atan2(CORREIO.x - CASA_SAPO.x, CORREIO.z - CASA_SAPO.z), [p1, p2] = PONTES;
  // a rede de caminhos: passa pelas pontes, liga um morador ao outro e tem desvios que levam às descobertas
  const linhas = [
    [ini, [CASA_SAPO.x + Math.sin(fs) * 3.3, CASA_SAPO.z + Math.cos(fs) * 3.3]],
    [ini, [-9, 51], [-15, 39], ponta(p1, -1)], [ponta(p1, 1), [8, 25], [20, 32], porta('lesma')],
    [[8, 25], [20, 8], [38, 5], porta('tartaruga')], [[38, 5], [56, -16], [44, -32], porta('grilos')],
    [[-15, 39], [-35, 31], porta('tatu')], [[-35, 31], [-41, 6], [-35, -20], porta('coruja')],
    [porta('coruja'), [-22, -39], ponta(p2, -1)], [ponta(p2, 1), [22, -53], porta('grilos')],
    [[-35, -20], [-60, -27], [-81, -32.5]], [[-22, -39], [-33, -60], [-27, -78], [-17, -86]],
    [[20, 32], [44, 48], [68, 62], [84, 60]], [porta('tatu'), [-72, 26], [-78, 38]], [[56, -16], [74, -18], [88, -34]], [porta('grilos'), [54, -66], [58, -78]],
  ];
  const segs = [];
  linhas.forEach((pts, li) => {
    // curva suave pelos pontos (Catmull-Rom) e um serpenteio leve por cima
    let ant = pts[0];
    for (let i = 0; i + 1 < pts.length; i++) {
      const p0 = pts[Math.max(0, i - 1)], a = pts[i], b = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 2.5)), px = -(b[1] - a[1]) / L, pz = (b[0] - a[0]) / L;
      for (let k = 1; k <= n; k++) {
        const u = k / n, c = (q) => 0.5 * (2 * a[q] + (b[q] - p0[q]) * u + (2 * p0[q] - 5 * a[q] + 4 * b[q] - p3[q]) * u * u + (3 * a[q] - p0[q] - 3 * b[q] + p3[q]) * u * u * u), w = Math.sin(Math.PI * u) * 0.8 * Math.sin(u * 9 + li * 1.7 + i);
        const q = [c(0) + px * w, c(1) + pz * w]; segs.push([ant[0], ant[1], q[0], q[1]]); ant = q;
      }
    }
  });
  return segs;
})();
// metros até o meio da trilha mais perto (só até 2 m; além disso, "longe"). Os trechos ficam numa grade de 8 m
const TR_CEL = 8, TR_N = LADO / TR_CEL, trechos = Array.from({ length: TR_N * TR_N }, () => null);
for (const s of TRILHAS) {
  const c = (v) => Math.max(0, Math.min(TR_N - 1, Math.floor((v + MEIO) / TR_CEL))), [ax, az, bx, bz] = s;
  for (let j = c(Math.min(az, bz) - 2); j <= c(Math.max(az, bz) + 2); j++) for (let i = c(Math.min(ax, bx) - 2); i <= c(Math.max(ax, bx) + 2); i++) (trechos[j * TR_N + i] ??= []).push(s);
}
export function distTrilha(x, z) {
  const i = Math.floor((x + MEIO) / TR_CEL), j = Math.floor((z + MEIO) / TR_CEL), l = i < 0 || j < 0 || i >= TR_N || j >= TR_N ? null : trechos[j * TR_N + i]; if (!l) return 1e9;
  let m = 1e9;
  for (const s of l) {
    const ax = s[0], az = s[1], dx = s[2] - ax, dz = s[3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
}
const CAPINZAIS = [[-27.0671, -5.6451, 2.9113], [27.1866, -32.9957, 2.3077], [21.9848, 38.0008, 2.3304], [-8.5156, 36.1645, 2.0931], [26.5757, -29.1512, 2.1795], [8.8139, -22.1941, 1.7581], [-8.3658, 6.4531, 2.9689], [-9.1796, 34.0533, 2.1316],
  [-12.875, -35.8022, 3.1502], [11.0141, -25.5609, 2.8573], [-13.7073, -24.2351, 2.2944], [-30.294, -32.2398, 1.9037], [22.6572, -23.8433, 2.3896], [15.9898, -6.9007, 1.6091], [-25.3147, -11.2133, 2.4462], [23.3183, 16.2773, 2.7274],
  [-25.0369, -35.653, 2.0172], [-15.9793, -1.1611, 2.8498], [-4.3448, 37.874, 2.8144], [28.403, 38.2314, 3.0982], [-11.3859, -9.0035, 1.7173], [-17.6592, -29.8464, 2.207]].flatMap(([x, z, r], i) => [[x * 2.5, z * 2.5, r * 1.35], [((x * 2.5 + 61 + i * 7) % 190) - 95, ((z * -2.2 + 300 + i * 11) % 196) - 98, r * 1.2]]);
export function criarMundo(cena) {
  const mat = materialMundo(), cogumelos = [];
  const recorte = criarRecorte(-MEIO, -MEIO, LADO);   // capim, flores e seixos: só o que a câmera vê e até a distância de cada um
  const sorte = rng(7);
  const col = criarColisao();   // tudo que é construído entra aqui com sua forma de colisão
  const arvores = [], pedras = [], moitas = [], tocos = [];   // (guardados para o chão pintado e para as touceiras)
  const COR_PEDRA = [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.liquen, R.musgoPedra]];
  const COR_COGU = [[R.palha, R.palha], [R.chapeu, R.chapeu], [R.lamela, R.lamela], [R.pinta, R.pinta]], COR_COGU2 = [[R.palha, R.palha], [R.palhaPonta, R.palhaPonta], [R.lamela, R.lamela], [R.pinta, R.pinta]];

  // ── chão ──
  const pos = [];
  const P = (x, z) => [x, altura(x, z), z];
  const PASSO = 0.75, NG = LADO / PASSO;   // grade de 0,75 m (a mesma de GRADES.vale)
  const BLOCO = 12, NB = LADO / BLOCO, QB = BLOCO / PASSO;   // o chão sai em blocos de 12 m: bloco fora da câmera não é desenhado, e de longe a grade é mais larga (juntos.js)
  for (let bz = 0; bz < NB; bz++) for (let bx = 0; bx < NB; bx++) for (let jz = 0; jz < QB; jz++) for (let jx = 0; jx < QB; jx++) {
    const ix = bx * QB + jx, iz = bz * QB + jz, x0 = -MEIO + ix * PASSO, z0 = -MEIO + iz * PASSO, x1 = x0 + PASSO, z1 = z0 + PASSO;
    const a = P(x0, z0), b = P(x1, z0), c = P(x1, z1), d = P(x0, z1);
    // diagonal alternada: o relevo não fica listrado
    if ((ix + iz) % 2) pos.push(...a, ...d, ...b, ...b, ...d, ...c); else pos.push(...a, ...d, ...c, ...a, ...c, ...b);
  }
  // o chão inteiro leva as cores do mapa pintado (chao.js); as paredes também são marcadas nele, com o contorno liso (ver `parede`, na pintura)
  const doChao = (l) => pintar(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), () => [R.chao, R.chao], regiao);
  /** inclinação do chão desenhado (metros de subida por metro) e altura dele, lidas da grade com mistura */
  const NH = NG + 1, HG = new Float32Array(NH * NH), IG = new Float32Array(NH * NH); for (let k = 0; k < pos.length; k += 3) HG[Math.round((pos[k + 2] + MEIO) / PASSO) * NH + Math.round((pos[k] + MEIO) / PASSO)] = pos[k + 1];
  for (let b = 0; b < NH; b++) for (let a = 0; a < NH; a++) { const a0 = Math.max(0, a - 1), a1 = Math.min(NG, a + 1), b0 = Math.max(0, b - 1), b1 = Math.min(NG, b + 1); IG[b * NH + a] = Math.hypot((HG[b * NH + a1] - HG[b * NH + a0]) / ((a1 - a0) * PASSO), (HG[b1 * NH + a] - HG[b0 * NH + a]) / ((b1 - b0) * PASSO)); }
  const daGrade = (G, x, z) => { const a = Math.min(NG - 1, Math.max(0, (x + MEIO) / PASSO | 0)), b = Math.min(NG - 1, Math.max(0, (z + MEIO) / PASSO | 0)), u = (x + MEIO) / PASSO - a, v = (z + MEIO) / PASSO - b, k = b * NH + a; return (G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + NH] * (1 - u) + G[k + NH + 1] * u) * v; };
  const larga = gradeLarga({ altura, passo: PASSO, n: QB, pinta: doChao });
  const blocosChao = Array.from({ length: NB * NB }, (_, k) => { const x0 = -MEIO + (k % NB) * BLOCO, z0 = -MEIO + Math.floor(k / NB) * BLOCO; return comLonge(doChao(pos.slice(k * QB * QB * 18, (k + 1) * QB * QB * 18)), larga(x0, z0, 0.14), larga(x0, z0, 0.45)); });

  // ── céu: domo com faixas pontilhadas (azul em cima, claro no horizonte) + nuvens ──
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(150, 16, 10), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',
    fragmentShader: `varying vec3 vD;
      void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5;
        vec3 azul = vec3(0.161, 0.678, 1.0), claro = vec3(1.0, 0.945, 0.910), cinza = vec3(0.761, 0.765, 0.780);
        float y = vD.y; vec3 c = y > 0.28 ? azul : (y > 0.16 ? (xz ? azul : claro) : (y > 0.05 ? claro : (xz ? claro : cinza)));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  ceu.name = 'ceu'; ceu.frustumCulled = false; ceu.renderOrder = -1; cena.add(ceu);

  const pecas = [], brotos = [];
  // ── árvores: tronco + copa em blocos (seca no começo, volta a ficar verde) ──
  const arvore = (x, z, esc = 1) => {
    if (z < DEUS.z + 1 && Math.hypot(x - DEUS.x, z - DEUS.z) < 10) x = DEUS.x + (x < DEUS.x ? -9.5 : 9.5);   // nenhuma copa atrás do Deus Sapo: a silhueta dele é contra o céu
    const y = altura(x, z) - 0.2, rg = () => regiao(x, z), giro = sorte() * 6;
    { const m = mat4(x, y + 2.1, z, giro, esc), t = (n) => peca(new THREE.CylinderGeometry(0.28, 0.47, 4.2, n, 1, true), m, R.tronco, R.tronco, rg); pecas.push(comLonge(peca(new THREE.CylinderGeometry(0.28, 0.45, 4.2, 6, 1, true), m, R.tronco, R.tronco, rg), t(4), t(3))); }
    const tr = col.adicionar({ x, z, r: 0.42 * esc + 0.04, base: y, topo: y + 4.2 * esc, tipo: 'arvore', casca: { n: 6, giro, y0: y + 2.1 - 2.1 * esc, y1: y + 2.1 + 2.1 * esc, r0: 0.45 * esc, r1: 0.28 * esc } });   // casca: o desenho do tronco, para as patas de quem sobe
    // copa: dá pra subir pelo tronco e andar em cima dela
    col.adicionar({ x, z, r: 1.35 * esc, base: y + 4.0 * esc, topo: y + 4.75 * esc, tipo: 'copa', soApoio: true });
    arvores.push(tr);
    for (let k = 0; k < 3; k++) pecas.push(comLonge(raiz(x, z, k * 2.1 + x, 0.26 * esc, 0.5 * esc, 0.42 * esc, altura, [R.tronco, R.tronco], rg, 0.25).g, null));   // pé do tronco abre em raízes
    // Três tufos distribuídos ao redor do tronco: evita que o sorteio deixe o topo descoberto.
    const a0 = sorte() * 6.28;
    for (let k = 0; k < 3; k++) {
      const a = a0 + k * 2.094 + (k ? sorte() - 0.5 : 0) * 0.7;
      const r = (0.62 + sorte() * 0.22) * esc;
      const h = [4.95, 4.45, 4.6][k] + (sorte() - 0.5) * 0.3;
      const g = sorte() * 6;
      const tufo = (raio, angulo, distancia, alturaTufo) => peca(
        new THREE.IcosahedronGeometry(raio * esc, 0),
        mat4(x + Math.cos(angulo) * distancia, y + alturaTufo * esc, z + Math.sin(angulo) * distancia, g, 1, 0.8),
        R.copaSeca, R.copaViva, rg
      );
      const cheia = tufo(1.4, a, r, h);
      pecas.push(comLonge(cheia, cheia, k < 2 ? tufo(1.5, a0 + k * Math.PI, r, h) : null, k ? null : tufo(1.75, 0, 0, 4.7)));
    }
  };
  const pedra = (x, z, e) => {
    { const dx = x - POCO.x, dz = z - POCO.z, d = Math.hypot(dx, dz), m = 3 + e; if (d < m) { x = POCO.x + (dx / d) * m; z = POCO.z + (dz / d) * m; } }   // encosta para o lado: o sorteio das outras não muda
    const y = altura(x, z), ry = sorte() * 6, sy = 0.6 + sorte() * 0.3;
    const h = e * 0.25 + e * sy * 0.85;
    const g = pedraFacetada(e, h, 1000 + pedras.length, COR_PEDRA, mat4(x, y, z, ry), (a, b) => regiao(a, b)); pecas.push(g); pedras.push({ x, z, e });
    // dá pra subir nas pedras: o topo vira chão
    col.adicionar({ x, z, r: e * 0.82, base: y - 0.5, topo: y + h, tipo: 'pedra', faces: g.userData.faces, rv: e * 1.1 });
  };
  const LOMBO = { rt: 0.1, ro: 0.27, rb: 0.4, qo: 0.11, qb: 0.36 };   // lombo redondo do tronco deitado (para as patas)
  const tronco = (x, z, ry) => {
    const y = altura(x, z);
    { const M = mat4(x, y + 0.25, z, ry, 1, 1, 1, 0, Math.PI / 2); pecas.push(peca(new THREE.CylinderGeometry(0.38, 0.42, 4, 7, 1, true), M, R.tronco, R.tronco), ...pontasDaTora(M, 4, 0.38, 0.42, { semente: x })); }
    // tronco deitado: uma fileira de cilindros ao longo dele (o sapo sobe com um pulo e anda em cima)
    for (let k = -4; k <= 4; k++) { const px = x + Math.cos(ry) * k * 0.45, pz = z - Math.sin(ry) * k * 0.45; col.adicionar({ x: px, z: pz, r: 0.4, base: altura(px, pz) - 0.3, topo: y + 0.25 + 0.4, tipo: 'tronco', perfil: LOMBO }); }
  };

  const livre = (x, z, folga = 2.2) => distRio(x, z) > folga + 1.2 && Math.hypot(x - LAGOA.x, z - LAGOA.z) > 10 * LAGOA.k && Math.abs(x) < LIM.x && Math.abs(z) < LIM.z && !MARCOS.some((m) => Math.abs(m.x - x) < m.r && Math.hypot(m.x - x, m.z - z) < m.r)
    && !CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 8) && Math.hypot(x - CORREIO.x, z - CORREIO.z) > 7;
  // bosque denso, campo com árvores esparsas, brejo com poucas
  for (let i = 0; i < 1100; i++) {
    const x = -LIM.x + sorte() * 2 * LIM.x, z = -LIM.z + sorte() * 2 * LIM.z, r = regiao(x, z);
    const dens = [0.12, 0.18, 0.85, 0.2][r];
    if (sorte() > dens || !livre(x, z, 3) || CASAS.some((c) => Math.hypot(c.x - x, c.z - z) < 13) || MARCOS.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + 3) || normal(x, z)[1] < 0.8) continue;
    arvore(x, z, r === 2 ? 1 + sorte() * 0.5 : 0.8 + sorte() * 0.3);
  }
  for (let i = 0; i < 560; i++) { const x = -LIM.x + sorte() * 2 * LIM.x, z = -LIM.z + sorte() * 2 * LIM.z; if (livre(x, z, 1.5)) pedra(x, z, 0.4 + sorte() * 1.1); }
  // arbustos (moitas de 3 a 5 blocos) e samambaias
  for (let i = 0; i < 700; i++) {
    const x = -LIM.x + sorte() * 2 * LIM.x, z = -LIM.z + sorte() * 2 * LIM.z; if (!livre(x, z, 2) || normal(x, z)[1] < 0.8) continue;
    const y = altura(x, z), n = 3 + Math.floor(sorte() * 3), rg = (a, b) => regiao(a, b);
    const blocos = []; for (let k = 0; k < n; k++) { const e = 0.45 + sorte() * 0.3, m = mat4(x + (sorte() - 0.5) * 1.1, y + 0.3 + sorte() * 0.3, z + (sorte() - 0.5) * 1.1, sorte() * 6, 1, 0.75), cheia = peca(new THREE.IcosahedronGeometry(e, 0), m, R.copaSeca, R.copaViva, rg), q = m.elements; blocos.push({ x: q[12], y: q[13], z: q[14], e }); pecas.push(comLonge(cheia, cheia, k < 2 ? cheia : null, k ? null : cheia)); }
    moitas.push({ x, z, blocos, s: col.adicionar({ x, z, r: 0.85, base: y, topo: y + 1.0, tipo: 'moita' }) });
  }
  for (let i = 0; i < 440; i++) {
    const x = -LIM.x + sorte() * 2 * LIM.x, z = -100 + sorte() * 80; if (!livre(x, z, 2)) continue;
    const y = altura(x, z);
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + sorte() * 0.3, g = peca(new THREE.ConeGeometry(0.14, 1.0, 3), mat4(x + Math.cos(a) * 0.35, y + 0.3, z + Math.sin(a) * 0.35, -a, 1, 1, 1, 0, 1.0), R.folhaSeca, R.musgo, () => regiao(x, z)); pecas.push(comLonge(g, k % 3 === 2 ? null : g, k % 3 ? null : g, null)); }
  }
  // seixos na beira do riacho
  for (let i = 0; i < 2600; i++) {
    const x = -LIM.x + sorte() * 2 * LIM.x, z = -LIM.z + sorte() * 2 * LIM.z, dr = distRio(x, z); if (dr < 1.9 || dr > 3.9) continue;
    pecas.push(peca(new THREE.DodecahedronGeometry(0.12 + sorte() * 0.14, 0), mat4(x, altura(x, z) + 0.04, z, sorte() * 6, 1, 0.6), R.rocha, R.rocha));
  }
  for (const [x, z, ry] of [[-20, 30, 0.4], [30, 15, 1.2], [-31, -12, 2.2], [22, -66, 0.8], [65, 25, 2.8], [-70, 60, 0.9], [84, 6, 2.0], [-86, -52, 0.3], [40, 62, 1.7], [14, -20, 2.6], [70, -58, 0.5]]) tronco(x, z, ry);

  // ── casas e caixas de correio ──
  // cada morador tem a caixa adaptada ao jeito dele de pegar a carta (entregas.js)
  const caixaCorreio = (x, z, viradaPara, id = null) => {
    const y = altura(x, z), por = (g, m, s, v) => pecas.push(peca(g, m, s, v)), q = EN.local(por, x, y, z, viradaPara);
    col.adicionar({ x, z, r: 0.2, base: y, topo: y + CAIXAS[id].topo, tipo: 'caixa' }); caixaDe(id, q); if (id !== 'tatu') EN.pe(q, 0.16, x);
  };
  const bandeiras = [];
  const casa = (c) => {
    const y = altura(c.x, c.z);
    const frente = Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z);
    const mx = c.x + Math.sin(frente) * (RAIO_CASA[c.tipo] + 2) + Math.cos(frente) * 1.9, mz = c.z + Math.cos(frente) * (RAIO_CASA[c.tipo] + 2) - Math.sin(frente) * 1.9;   // ao lado do caminho, sem tapar a porta
    caixaCorreio(mx, mz, frente, c.id); c.frente = frente;
    c.caixa = { x: mx, z: mz, y: altura(mx, mz) }; if (c.id === 'lesma') c.lar = { x: c.x + Math.cos(frente) * 4.3 + Math.sin(frente) * 2.7, z: c.z - Math.sin(frente) * 4.3 + Math.cos(frente) * 2.7 };   // onde a tina dela fica
    // bandeirinha da caixa: sobe quando a carta chega
    const b = new THREE.Mesh(peca(new THREE.BoxGeometry(0.06, 0.4, 0.22), mat4(0, 0.2, 0.11), R.bandeira), mat);
    b.position.set(mx - Math.cos(frente) * 0.31, altura(mx, mz) + CAIXAS[c.id].y - 0.1, mz + Math.sin(frente) * 0.31); b.rotation.y = frente; b.rotation.x = Math.PI / 2;
    cena.add(b); bandeiras.push(b); c.bandeira = b;
    montarCasa(pecas, col, c, frente, () => regiao(c.x, c.z));
  };
  for (const c of CASAS) casa(c);
  const marcos = criarMarcos({ pecas, col, cena, mat, regiao, cogumelos });
  // correio: casinha de madeira na vila do brejo, com telhado vermelho, porta, janela, placa com envelope,
  // caixa de correio e bandeira; banco e postes de luz em volta
  {
    const cx = CORREIO.x, cz = CORREIO.z, y = altura(cx, cz), fr = Math.atan2(LAGOA.x - cx, LAGOA.z - cz);
    const L = (dx, dz) => [cx + Math.cos(fr) * dx + Math.sin(fr) * dz, cz - Math.sin(fr) * dx + Math.cos(fr) * dz];
    const P = (g, dx, dy, dz, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => { const [px, pz] = L(dx, dz); return mat4(px, y + dy, pz, fr + ry, sx, sy, sz, rx, rz); };
    montarCorreio(pecas, col, cx, cz, fr, () => regiao(cx, cz));   // a casinha (casas.js)
    // banco e postes de luz
    banco(emLugar((g, m, a, b) => pecas.push(peca(g, m, a, b)), P(null, -2.9, 0, 2.2)), 1.7);
    for (const [dx, dz] of [[2.8, 2.6], [-3.6, -0.8]]) {
      pecas.push(peca(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 5), P(null, dx, 1.2, dz), R.escuro));
      pecas.push(peca(new THREE.BoxGeometry(0.3, 0.35, 0.3), P(null, dx, 2.55, dz), R.bandeira));
      { const por = (g, m, s, v) => pecas.push(peca(g, m, s, v)), [px, pz] = L(dx, dz), q = EN.local(por, px, y + 2.55, pz, fr);   // poste do correio: chapéu, cantoneiras, aro e base
        for (const a of [-1, 1]) for (const b of [-1, 1]) q(fino(new THREE.BoxGeometry(0.045, 0.37, 0.045)), mat4(a * 0.15, 0, b * 0.15), R.escuro);
        q(new THREE.ConeGeometry(0.3, 0.2, 4), mat4(0, 0.28, 0, Math.PI / 4), R.caixa); q(fino(new THREE.SphereGeometry(0.05, 6, 4)), mat4(0, 0.41, 0), R.bandeira); q(fino(new THREE.BoxGeometry(0.38, 0.05, 0.38)), mat4(0, -0.19, 0), R.escuro);
        for (const a of [-1, 1]) { q(fino(new THREE.BoxGeometry(0.12, 0.16, 0.31)), mat4(a * 0.1, 0.02, 0, 0, 0.5, 1, 1), R.flBranca); }
        q(fino(new THREE.CylinderGeometry(0.1, 0.16, 0.22, 6)), mat4(0, -2.45, 0), R.pedra); q(fino(new THREE.CylinderGeometry(0.115, 0.115, 0.05, 6)), mat4(0, -1.2, 0), R.bandeira);
        q(fino(new THREE.BoxGeometry(0.42, 0.04, 0.04)), mat4(0, -0.42, 0), R.escuro); }
      const [px, pz] = L(dx, dz); col.adicionar({ x: px, z: pz, r: 0.12, base: y, topo: y + 2.7, tipo: 'poste' });
    }
    for (const d of [-0.55, 0, 0.55]) { const [px, pz] = L(-2.9 + d, 2.2); col.adicionar({ x: px, z: pz, r: 0.3, base: y, topo: y + 0.46, tipo: 'banco' }); }
    { const [mx, mz] = L(1.9, 2.4); caixaCorreio(mx, mz, fr); }
  }
  // presente do topo (a coroa do Rei Sapo) num pedestal de pedra
  const yP = altura(PRESENTE_COROA.x, PRESENTE_COROA.z);
  pecas.push(peca(new THREE.CylinderGeometry(0.6, 0.8, 0.6, 6), mat4(PRESENTE_COROA.x, yP + 0.2, PRESENTE_COROA.z), R.rocha));
  col.adicionar({ x: PRESENTE_COROA.x, z: PRESENTE_COROA.z, r: 0.75, base: yP - 0.2, topo: yP + 0.5, tipo: 'pedestal' });
  const presente = new THREE.Group();
  presente.add(new THREE.Mesh(peca(new THREE.BoxGeometry(0.6, 0.5, 0.6), mat4(0, 0.25, 0), R.caixa), mat));
  presente.add(new THREE.Mesh(peca(new THREE.BoxGeometry(0.64, 0.52, 0.14), mat4(0, 0.25, 0), R.bandeira), mat));
  presente.add(new THREE.Mesh(peca(new THREE.BoxGeometry(0.14, 0.52, 0.64), mat4(0, 0.25, 0), R.bandeira), mat));
  presente.position.set(PRESENTE_COROA.x, yP + 0.5, PRESENTE_COROA.z); cena.add(presente);

  // ── mais coisas para explorar (todas com colisão): ponte, pedras de travessia, tocos, cercas e cogumelinhos ──
  const sorte2 = rng(77);
  const ponte = (cx, cz, dirX, dirZ, comp) => {
    // tábuas atravessando o riacho, apoiadas nas duas margens
    const ry = Math.atan2(dirX, dirZ), hA = altura(cx - dirX * comp / 2, cz - dirZ * comp / 2), hB = altura(cx + dirX * comp / 2, cz + dirZ * comp / 2);
    const nT = Math.ceil(comp / 0.42);
    for (let k = 0; k < nT; k++) {
      // tábua na altura da margem nas pontas e num arco suave no meio (entra sem degrau)
      const d = -comp / 2 + 0.21 + k * 0.42, px = cx + dirX * d, pz = cz + dirZ * d, u = (d + comp / 2) / comp;
      const topo = Math.max(altura(px, pz) + 0.12, hA + (hB - hA) * u + 0.12 + 0.35 * Math.sin(Math.PI * u));
      pecas.push(peca(new THREE.BoxGeometry(1.5, 0.12, 0.36), mat4(px, topo - 0.06, pz, ry + (sorte2() - 0.5) * 0.05), R.madeira));
      col.adicionar({ x: px, z: pz, r: 0.55, base: topo - 1.5, topo, tipo: 'ponte' });
      for (const lado of [-1, 1]) {   // corrimão: um pedaço por tábua, acompanhando o arco
        const qx = px + Math.cos(ry) * lado * 0.78, qz = pz - Math.sin(ry) * lado * 0.78;
        pecas.push(peca(new THREE.BoxGeometry(0.08, 0.08, 0.44), mat4(qx, topo + 0.62, qz, ry), R.madeira));
      }
      if (k % 3 === 0 || k === nT - 1) for (const lado of [-1, 1]) {
        const qx = px + Math.cos(ry) * lado * 0.78, qz = pz - Math.sin(ry) * lado * 0.78;
        pecas.push(peca(new THREE.BoxGeometry(0.12, 0.7, 0.12), mat4(qx, topo + 0.3, qz, ry), R.tronco));
        col.adicionar({ x: qx, z: qz, r: 0.1, base: topo - 0.3, topo: topo + 0.65, tipo: 'cerca' });
      }
    }

  };
  for (const p of PONTES) ponte(p.x, p.z, p.dx, p.dz, p.comp);
  // pedras de travessia: dá pra cruzar o riacho pulando de pedra em pedra
  for (const [i, t] of [[1, 0.5], [4, 0.6], [6, 0.45], [8, 0.5]]) {
    const [ax, az] = RIO[i], [bx, bz] = RIO[i + 1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const cx = ax + (bx - ax) * t, cz = az + (bz - az) * t, margem = altura(cx - uz * 4, cz + ux * 4);
    for (let k = -2.5; k <= 2.5; k += 1) {
      const px = cx - uz * k * 1.15 + (sorte2() - 0.5) * 0.3, pz = cz + ux * k * 1.15 + (sorte2() - 0.5) * 0.3, r = 0.42 + sorte2() * 0.12;
      const topo = margem - 0.12 - sorte2() * 0.1, base = altura(px, pz);
      pecas.push(peca(new THREE.CylinderGeometry(r, r * 1.2, topo - base + 0.1, 6), mat4(px, (topo + base) / 2 - 0.05, pz, sorte2() * 6), R.pedra));
      col.adicionar({ x: px, z: pz, r: r * 0.95, base: base - 0.2, topo, tipo: 'pedra' });
    }
  }
  // tocos no bosque e no campo (degraus naturais) e cogumelinhos em volta
  for (let i = 0, n = 0; i < 2000 && n < 190; i++) {
    const x = -95 + sorte2() * 190, z = -95 + sorte2() * 150; if (!livre(x, z, 2.5) || normal(x, z)[1] < 0.85) continue;
    if (col.apoio(x, z, 99, 1.2, 0) > -Infinity) continue;   // não em cima de outra coisa
    const y = altura(x, z), r = 0.32 + sorte2() * 0.22, h = 0.28 + sorte2() * 0.35; n++;
    const giroT = sorte2() * 6; pecas.push(peca(new THREE.CylinderGeometry(r, r * 1.25, h + 0.2, 7, 1, true), mat4(x, y + h / 2 - 0.1, z, giroT), R.tronco), ...corte(r, mat4(x, y + h, z, giroT), { semente: n }));
    col.adicionar({ x, z, r: r * 1.05, base: y - 0.3, topo: y + h, tipo: 'toco', rv: r * 0.9 }); tocos.push({ x, z, r });
    for (let k = 0; k < 3; k++) {
      const a = sorte2() * 6.28, d = r + 0.25 + sorte2() * 0.3, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = altura(px, pz), e = 0.6 + sorte2() * 0.6;
      // família de cogumelos: um grande e os filhotes, cada um com a sua forma de chapéu
      const s = 3000 + n * 10 + k, E = k ? 0.3 + e * 0.22 : 0.45 + e * 0.32;
      pecas.push(cogumelo(E, s, n % 3 ? COR_COGU : COR_COGU2, mat4(px, py - 0.02, pz, a), null, { forma: (n + (k ? 1 : 0)) % 3, pintas: k ? 3 : 5, lados: k ? 6 : 8 }));
      if (!k) { const qx = px + Math.cos(a + 1.2) * 0.2, qz = pz + Math.sin(a + 1.2) * 0.2; pecas.push(cogumelo(E * 0.45, s + 5, n % 3 ? COR_COGU : COR_COGU2, mat4(qx, altura(qx, qz) - 0.02, qz), null, { forma: 1, pintas: 0, lados: 5 })); }
    }
  }
  // cercas baixas de estacas em volta das casas (com um vão na frente, virado pro correio)
  for (const c of CASAS) {
    if (c.tipo === 'nuvem') continue;
    const frente = Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z);
    for (let k = 0; k < 18; k++) {
      const a = frente + 0.55 + k * (2 * Math.PI - 1.1) / 17, px = c.x + Math.sin(a) * 3.4, pz = c.z + Math.cos(a) * 3.4, y = altura(px, pz);
      pecas.push(peca(new THREE.BoxGeometry(0.12, 0.62, 0.12), mat4(px, y + 0.26, pz, a), R.madeira));
      col.adicionar({ x: px, z: pz, r: 0.12, base: y - 0.2, topo: y + 0.58, tipo: 'cerca' });
    }
  }

  // ── pedidos do Deus Sapo: potes de vaga-lume no bosque (acendem quando o sapo coaxa perto) e pedras do coral dos
  // grilos no campo (cantam de volta) ──
  const sorte3 = rng(91);
  const ponto = (rg, folga = 3) => { for (let k = 0; k < 600; k++) { const x = -90 + sorte3() * 180, z = -95 + sorte3() * 180; if (regiao(x, z) === rg && livre(x, z, folga) && normal(x, z)[1] > 0.85 && col.apoio(x, z, 99, 1.0, 0) === -Infinity) return { x, z }; } return { x: 0, z: 0 }; };
  const vagalumes = [], potes = criarPotes(cena);
  for (let i = 0; i < 6; i++) {
    const p = ponto(2), y = altura(p.x, p.z);
    const toco = juntar([peca(new THREE.CylinderGeometry(0.32, 0.4, 0.5, 7, 1, true), mat4(0, 0.2, 0), R.tronco), ...corte(0.32, mat4(0, 0.45, 0), { semente: i })]);
    const m = new THREE.Mesh(toco, mat); m.position.set(p.x, y, p.z); cena.add(m);
    col.adicionar({ x: p.x, z: p.z, r: 0.42, base: y - 0.2, topo: y + 0.98, tipo: 'pote' });
    vagalumes.push({ x: p.x, z: p.z, y: y + 0.7, aceso: false }); { const v = vagalumes.at(-1); potes.por({ x: p.x, y: y + 0.7, z: p.z, r: 0.23, ry: i * 1.1, fonte: () => v.aceso }); }
  }
  const pedrasCoral = [];
  for (let i = 0; i < 4; i++) {
    const p = ponto(1), y = altura(p.x, p.z);
    const g = juntar([peca(new THREE.DodecahedronGeometry(0.7, 0), mat4(0, 0.35, 0, i, 1, 0.75, 1), R.pedra),
      peca(new THREE.BoxGeometry(0.08, 0.38, 0.05), mat4(0.05, 0.62, 0.55), R.escuro), peca(new THREE.BoxGeometry(0.22, 0.12, 0.05), mat4(-0.04, 0.45, 0.56), R.escuro)]); // nota musical entalhada
    const m = new THREE.Mesh(g, mat); m.position.set(p.x, y, p.z); m.rotation.y = Math.atan2(CORREIO.x - p.x, CORREIO.z - p.z); cena.add(m);
    col.adicionar({ x: p.x, z: p.z, r: 0.62, base: y - 0.2, topo: y + 0.85, tipo: 'pedra' });
    pedrasCoral.push({ x: p.x, z: p.z, y: y + 0.9, cantou: false, nota: [523, 659, 784, 1047][i], malha: m });
  }
  const extras = { vagalumes, pedrasCoral, marcos };


  // ── capim, flores e taboas (instâncias) ──
  // `longe`: até onde o tipo aparece (m). No fim da distância ele teria ~2 pixels e já vem encolhendo desde 75% dela.
  const sorteV = rng(2024);
  // folga de peso em volta da casa da Dona Tartaruga (a vista mais cheia do Vale): parte da planta repetida é pulada DEPOIS do sorteio, então nada mais
  // no mapa muda de lugar. Metade perto da casa, nada a partir de 40 m; o capinzal fica inteiro, porque muda o andar do sapo
  const CHEIO = CASAS.find((c) => c.id === 'tartaruga'), ralo = (p, i) => { const d = Math.hypot(p.x - CHEIO.x, p.z - CHEIO.z), q = 0.5 * Math.min(1, Math.max(0, (40 - d) / 16)); return q > 0 && (i * 0.618034) % 1 < q; };
  const inst = (geo, n, tipo, longe, colocar, leve = null, inteiro = false) => {
    const material = materialMundo({ ...tipo, longe, miudo: true });
    const m = new THREE.InstancedMesh(geo, material, n), reg = new Float32Array(n), d = new THREE.Object3D(); let k = 0, saiu = 0;
    for (let i = 0; i < n * 6 && k + saiu < n; i++) {
      const p = colocar(); if (!p) continue; const giro = sorteV() * 6.28; if (!inteiro && ralo(p, k + saiu)) { saiu++; continue; }
      d.position.set(p.x, altura(p.x, p.z) - 0.02, p.z); d.rotation.set(0, giro, 0); d.scale.set(p.s ?? 1, (p.s ?? 1) * (p.h ?? 1), p.s ?? 1); d.updateMatrix();
      m.setMatrixAt(k, d.matrix); reg[k] = regiao(p.x, p.z); k++;
    }
    m.count = k; geo.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(reg, 1));
    m.frustumCulled = false; cena.add(m); recorte.plantar(m, longe, leve, true); return m;
  };
  const VENTO = { vento: true }, BROTA = { brota: true, vento: true }, PARADO = {};
  // lâmina: [ângulo, afastamento, altura, meia largura, tombo, escura?]
  const seco = [R.palhaPe, R.capimPe], claro = [R.palhaPonta, R.capimPonta], escuro = [R.palhaPe, R.capimMeio];
  const campoLivre = (x, z, f = 1.3) => livre(x, z, f) && distTrilha(x, z) > 0.95 && normal(x, z)[1] > 0.8 && Math.hypot(x - NASCER.x, z - NASCER.z) > 3;
  // onde o capim nasce: encostado nas pedras, na beira da água e em moitas pelo campo (não espalhado por igual)
  const pontoCampo = () => {
    const q = sorteV(); let x, z, h = 0.7 + sorteV() * 0.5;
    if (q < 0.26) { const p = pedras[Math.floor(sorteV() * pedras.length)], a = sorteV() * 6.28, d = p.e * 0.9 + 0.04 + sorteV() * sorteV() * 0.8; x = p.x + Math.cos(a) * d; z = p.z + Math.sin(a) * d; h = 0.9 + sorteV() * 0.65; }
    else {
      x = -LIM.x + sorteV() * 2 * LIM.x; z = -LIM.z + sorteV() * 2 * LIM.z;
      if (q < 0.5) { const dr = distRio(x, z); if (dr > 4.6) { const dl = Math.hypot(x - LAGOA.x, z - LAGOA.z); if (dl > 12.5 * LAGOA.k) return null; } h = 0.95 + sorteV() * 0.55; }
      else if (ruido(x * 0.28 + 50, z * 0.28) + (sorteV() - 0.5) * 0.25 < 0.5) return null;
    }
    return campoLivre(x, z) ? { x, z, s: 0.5 + sorteV() * 0.4, h } : null;
  };
  const capim = (f) => [touceira, touceiraLonge].map((t) => t(f, seco, claro, escuro)), alto = capim(tufo(3, 6, 0.4, 1.0, 0.044)), rasteira = capim(tufo(8, 4, 0.22, 0.45, 0.036)), capinzal = capim(tufo(5, 7, 0.7, 1.4, 0.052, 0.85));   // [de perto, de longe]
  inst(alto[0], 25000, VENTO, 34, pontoCampo, alto[1]);
  // grama rasteira bem densa, capim com sementes e trevos; e capinzais altos (o sapo passa por dentro, o capim abre e
  // farfalha, e ele anda um pouco mais devagar)
  inst(rasteira[0], 74000, VENTO, 21, () => { const x = -LIM.x + sorteV() * 2 * LIM.x, z = -LIM.z + sorteV() * 2 * LIM.z; return ruido(x * 0.5, z * 0.5 + 70) > 0.18 + sorteV() * 0.22 && livre(x, z, 0.8) && distTrilha(x, z) > 0.8 && normal(x, z)[1] > 0.78 ? { x, z, s: 0.6 + sorteV() * 0.6, h: 0.7 + sorteV() * 0.7 } : null; }, rasteira[1]);
  const semente = () => { const g = [peca(new THREE.CylinderGeometry(0.015, 0.02, 0.9, 3, 1, true), mat4(0, 0.45, 0, 0, 1, 1, 1, 0.12), R.palha, R.tufoVivo), peca(new THREE.ConeGeometry(0.05, 0.22, 4, 1, true), mat4(0.05, 0.95, 0, 0, 1, 1, 1, 0.12), R.palha, R.flAmarela)]; const j = juntar(g); j.deleteAttribute('aRegiao'); return j; };
  inst(semente(), 5600, VENTO, 34, pontoCampo);
  const trevo = () => { const g = []; for (let k = 0; k < 3; k++) g.push(peca(disco(0.07, 5), mat4(Math.cos(k * 2.1) * 0.07, 0.06, Math.sin(k * 2.1) * 0.07, 0, 1, 1, 1, -Math.PI / 2), R.musgo, R.capimVivo)); const j = juntar(g); j.deleteAttribute('aRegiao'); return j; };
  inst(trevo(), 11000, VENTO, 18, () => { const x = -LIM.x + sorteV() * 2 * LIM.x, z = -LIM.z + sorteV() * 2 * LIM.z; return livre(x, z, 0.6) && distTrilha(x, z) > 0.8 ? { x, z, s: 0.8 + sorteV() * 0.8 } : null; });
  // lugares fixos: o capinzal muda o andar do sapo, então não depende do sorteio das plantas [x, z, raio]
  const capinzais = CAPINZAIS.map(([x, z, r]) => ({ x, z, r }));
  let ci = 0;
  // no meio do capinzal as folhas são mais altas; na beirada vão baixando até a grama
  inst(capinzal[0], 6400, VENTO, 44, () => { const c = capinzais[ci++ % capinzais.length], a = sorteV() * 6.28, u = Math.sqrt(sorteV()), r = u * c.r * 1.08; return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, s: 0.8 + sorteV() * 0.35, h: (1.12 - 0.6 * u * u) * (0.85 + sorteV() * 0.4) }; }, capinzal[1], true);
  const flor = (cor) => {
    const g = [peca(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 3, 1, true), mat4(0, 0.35, 0), R.capimVivo),
      peca(disco(0.22, 5), mat4(0, 0.72, 0, 0, 1, 1, 1, -Math.PI / 2 + 0.25), cor),
      peca(new THREE.ConeGeometry(0.08, 0.08, 4, 1, true), mat4(0, 0.76, 0), R.flAmarela)];
    const j = juntar(g); j.deleteAttribute('aRegiao'); return j;
  };
  for (const c of [R.flVermelha, R.flBranca, R.flRosa, R.flAmarela]) inst(flor(c), 1900, BROTA, 42, pontoCampo);
  const taboas = criarTaboas(cena, Array.from({ length: 260 }, () => { const a = sorteV() * 6.28, r = (7 + sorteV() * 4) * LAGOA.k, x = LAGOA.x + Math.cos(a) * r, z = LAGOA.z + Math.sin(a) * r / 1.15, s = 0.8 + sorteV() * 0.5; return { x, z, y: altura(x, z) - 0.02, s, giro: sorteV() * 6.28, reg: regiao(x, z) }; }));

  // ── capricho no caminho: margaridas na beira da trilha, seixos, folhas caídas sob as árvores, placas e lanternas ──
  const sorteD = rng(53), decor = [];
  const beiraTrilha = (dmin, dmax) => { for (let k = 0; k < 40; k++) { const [ax, az, bx, bz] = TRILHAS[Math.floor(sorteD() * TRILHAS.length)], t = sorteD(), lado = sorteD() < 0.5 ? -1 : 1, L = Math.hypot(bx - ax, bz - az), d = dmin + sorteD() * (dmax - dmin); const x = ax + (bx - ax) * t - (bz - az) / L * d * lado, z = az + (bz - az) * t + (bx - ax) / L * d * lado; if (distTrilha(x, z) > dmin * 0.9 && livre(x, z, 0.5)) return { x, z }; } return null; };
  for (const c of [R.petala, R.flBranca, R.flAmarela]) inst(flor(c), 420, BROTA, 32, () => { const p = beiraTrilha(1.0, 1.7); return p && { ...p, s: 0.4 + sorteD() * 0.3 }; });
  const seixo = () => { const j = pedraFacetada(0.12, 0.09, 5, [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.rochedoClaro, R.rochedoClaro]]); j.deleteAttribute('aRegiao'); for (const q in j.attributes) { const o = j.attributes[q], n = 36; j.setAttribute(q, new THREE.BufferAttribute(o.array.slice(n * o.itemSize), o.itemSize, o.normalized)); } j.boundingSphere = null; return j; };   // sem o anel de baixo, que mora enterrado
  // pedrinhas: metade na beirada da trilha, metade em volta das pedras grandes (lascas que caíram delas)
  inst(seixo(), 3600, PARADO, 17, () => { if (sorteD() < 0.5) { const q = pedras[Math.floor(sorteD() * pedras.length)], a = sorteD() * 6.28, d = q.e * 0.95 + sorteD() * 0.5; return { x: q.x + Math.cos(a) * d, z: q.z + Math.sin(a) * d, s: 0.5 + sorteD() * 1.3 }; } const p = beiraTrilha(0.5, 1.05); return p && { ...p, s: 0.6 + sorteD() * 1.1 }; });
  const folhaCaida = (seca, viva) => { const j = peca(disco(0.11, 4), mat4(0, 0.03, 0, 0, 1.6, 1, 1, -Math.PI / 2), seca, viva); j.deleteAttribute('aRegiao'); return j; };
  for (const [sc, vv] of [[R.copaSeca, R.copaViva], [R.folhaSeca, R.flAmarela]]) inst(folhaCaida(sc, vv), 5000, PARADO, 26, () => { const a = arvores[Math.floor(sorteD() * arvores.length)]; if (!a) return null; const an = sorteD() * 6.28, r = 0.6 + Math.sqrt(sorteD()) * 2.6, x = a.x + Math.cos(an) * r, z = a.z + Math.sin(an) * r; return livre(x, z, 0.4) ? { x, z, s: 0.7 + sorteD() * 0.7 } : null; });
  // placa de setas na saída do correio, cada seta apontando pra uma casa (o nome entalhado é só um risquinho de faca)
  {
    const fr = Math.atan2(LAGOA.x - CORREIO.x, LAGOA.z - CORREIO.z), px = CORREIO.x + Math.sin(fr + 0.9) * 3.4, pz = CORREIO.z + Math.cos(fr + 0.9) * 3.4, y = altura(px, pz);
    decor.push(peca(new THREE.BoxGeometry(0.16, 2.1, 0.16), mat4(px, y + 1.0, pz), R.tronco));
    decor.push(peca(new THREE.ConeGeometry(0.13, 0.2, 4), mat4(px, y + 2.15, pz, 0.78), R.madeira));
    [...CASAS.slice(0, 4), { x: CASA_SAPO.x, z: CASA_SAPO.z }].forEach((c, k) => {
      const a = Math.atan2(c.x - px, c.z - pz) - Math.PI / 2, hy = y + 1.85 - k * 0.3, cx = px + Math.sin(a + Math.PI / 2) * 0.42, cz = pz + Math.cos(a + Math.PI / 2) * 0.42;
      decor.push(peca(new THREE.BoxGeometry(0.75, 0.2, 0.05), mat4(cx, hy, cz, a), k === 4 ? R.caixa : R.madeira));
      decor.push(peca(new THREE.ConeGeometry(0.14, 0.2, 3), mat4(px + Math.sin(a + Math.PI / 2) * 0.88, hy, pz + Math.cos(a + Math.PI / 2) * 0.88, a, 1, 1, 0.36, 0, -Math.PI / 2), k === 4 ? R.caixa : R.madeira));
      const q = EN.local((g, m, s, v) => decor.push(peca(g, m, s, v)), cx, hy, cz, a);
      q(fino(new THREE.BoxGeometry(0.3, 0.025, 0.062)), mat4(0.06, 0.035, 0), R.escuro); q(fino(new THREE.BoxGeometry(0.2, 0.025, 0.062)), mat4(0.01, -0.03, 0), R.escuro);   // nome entalhado
      for (const s of [-1, 1]) q(fino(new THREE.BoxGeometry(0.76, 0.03, 0.07)), mat4(0, s * 0.1, 0), k === 4 ? R.nuvemViva : R.tronco);   // filetes de cima e de baixo
      q(fino(new THREE.BoxGeometry(0.1, 0.1, 0.07)), mat4(-0.24, 0, 0, 0, 1, 1, 1, 0, 0.78), [R.flAmarela, R.copaViva, R.flRosa, R.gota, R.flBranca][k]);   // a cor de cada casa
      q(fino(new THREE.BoxGeometry(0.03, 0.03, 0.08)), mat4(-0.35, 0.06, 0), R.bandeira); q(fino(new THREE.BoxGeometry(0.03, 0.03, 0.08)), mat4(-0.35, -0.06, 0), R.bandeira);
    });
    EN.pe(EN.local((g, m, s, v) => decor.push(peca(g, m, s, v)), px, y, pz, 0.4), 0.17, 2);
    col.adicionar({ x: px, z: pz, r: 0.14, base: y - 0.2, topo: y + 2.2, tipo: 'cerca' });
  }
  // lanternas de vaga-lume penduradas em postes ao longo da trilha (o mesmo pote de pote.js)
  const lanternas = [];
  {
    let acum = 3, lado = 1;
    for (const [ax, az, bx, bz] of TRILHAS) {
      const L = Math.hypot(bx - ax, bz - az); acum += L;
      if (acum < 9) continue;
      acum = 0; lado = -lado;
      const ux = (bx - ax) / L, uz = (bz - az) / L, x = (ax + bx) / 2 - uz * 1.35 * lado, z = (az + bz) / 2 + ux * 1.35 * lado;
      if (!livre(x, z, 0.6) || col.apoio(x, z, 99, 0.5, 0) > -Infinity || lanternas.some((l) => Math.hypot(l.x - x, l.z - z) < 5)) continue;
      const y = altura(x, z), ry = Math.atan2(-uz * lado, ux * lado);
      decor.push(peca(new THREE.BoxGeometry(0.12, 1.75, 0.12), mat4(x, y + 0.85, z, ry), R.tronco));
      decor.push(peca(new THREE.BoxGeometry(0.5, 0.08, 0.08), mat4(x + Math.cos(ry) * 0.2, y + 1.7, z - Math.sin(ry) * 0.2, ry), R.madeira));
      const lx = x + Math.cos(ry) * 0.4, lz = z - Math.sin(ry) * 0.4;
      decor.push(peca(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 3), mat4(lx, y + 1.6, lz), R.escuro));
      potes.por({ x: lx, y: y + 1.36, z: lz, r: 0.135, ry, fonte: () => uniformes.janelas.value > 0.5 });   // de dia eles dormem; de noite o pote acende
      { const por = (g, m, s, v) => decor.push(peca(g, m, s, v)); const q = EN.local(por, x, y, z, ry);
        q(fino(new THREE.BoxGeometry(0.4, 0.05, 0.05)), mat4(0.17, 1.53, 0, 0, 1, 1, 1, 0, 0.75), R.tronco); q(fino(new THREE.ConeGeometry(0.1, 0.12, 4)), mat4(0, 1.78, 0, 0.78), R.madeira); EN.pe(q, 0.12, x + z, false); }
      col.adicionar({ x, z, r: 0.12, base: y - 0.2, topo: y + 1.75, tipo: 'cerca' });
      lanternas.push({ x: lx, y: y + 1.4, z: lz });
    }
  }
  // borboletas: voam em oitos preguiçosos perto das flores, batendo as asinhas
  const borboletas = [], mBorb = [];
  for (const [k, cor] of [R.flAmarela, R.flBranca, R.petala].entries()) {
    const g = peca(new THREE.PlaneGeometry(0.2, 0.15), mat4(0.1, 0, 0.02, 0, 1, 1, 1, -Math.PI / 2), cor, cor);
    g.deleteAttribute('aRegiao'); const n = 16;
    g.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 1));
    const m = new THREE.InstancedMesh(g, mat, n * 2); m.frustumCulled = false; cena.add(m); mBorb.push(m);
    for (let i = 0; i < n; i++) { let p = null; for (let q = 0; q < 40 && !p; q++) { const x = -90 + sorteD() * 180, z = -95 + sorteD() * 190; if (livre(x, z, 1)) p = { x, z }; } if (p) borboletas.push({ ...p, m, i, fase: sorteD() * 6.28, raio: 1.5 + sorteD() * 2.5, vel: 0.3 + sorteD() * 0.25 }); }
  }
  const dB = new THREE.Object3D(); let vistas = false;
  function atualizarBorboletas(t, de) {   // de: o sapo. A mais de 50 m elas nem aparecem na tela: ficam onde estavam
    for (const b of borboletas) {
      if (vistas && de && Math.abs(b.x - de.x) + Math.abs(b.z - de.z) > 50) continue;
      const u = t * b.vel + b.fase, x = b.x + Math.sin(u) * b.raio, z = b.z + Math.sin(u * 2) * b.raio * 0.5;
      const y = altura(x, z) + 0.7 + Math.sin(u * 3.1) * 0.35 + Math.abs(Math.sin(t * 9 + b.fase)) * 0.06;
      const rumo = Math.atan2(Math.cos(u) * b.raio, Math.cos(u * 2) * b.raio), bat = Math.sin(t * 16 + b.fase * 3) * 0.9 + 0.2;
      for (const lado of [0, 1]) {
        dB.position.set(x, y, z); dB.rotation.set(0, rumo + Math.PI / 2 + lado * Math.PI, 0, 'YXZ'); dB.rotateZ(bat); dB.updateMatrix();
        b.m.setMatrixAt(b.i * 2 + lado, dB.matrix);
      }
    }
    vistas = true; for (const m of mBorb) m.instanceMatrix.needsUpdate = true;
  }

  // ── cogumelos-trampolim ──
  for (const [x, z] of [[-30, 44], [36, 24], [-66, -8], [22, -40], [-50, -64], [62, -72], [-4, -76], [76, 8], [-74, 56], [70, 40], [84, -44], [-80, -44], [30, -88], [-22, 8], [54, 64]]) {
    const y = altura(x, z), g = cogumelo(1, 60 + cogumelos.length, [[R.palha, R.palha], [R.chapeu, R.chapeu], [R.lamela, R.lamela], [R.pinta, R.pinta]], null, null, { lados: 10, pintas: 9, cabo: [0.4, 0.29], perfil: [[1.02, 0.98], [0.9, 1.26], [0.5, 1.49], [0, 1.56]], tamPinta: 2.6 });
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); cena.add(m);
    cogumelos.push({ x, z, topo: y + 1.55, r: 1.0, malha: m, mola: 0 });
    col.adicionar({ x, z, r: 0.4, base: y, topo: y + 1.0, tipo: 'cogumelo' });                 // cabo
    col.adicionar({ x, z, r: 1.0, base: y + 0.95, topo: y + 1.55, tipo: 'chapeu-cogumelo', soApoio: true });   // chapéu (o pulo quica)
  }

  // ── gotas escondidas: a seca assustou as gotas, que se esconderam. Nada solto pelo chão: cada uma está num
  // esconderijo que precisa de um jeito certo para abrir (e há esconderijos falsos com surpresas engraçadas):
  // · botão de flor rosa: abre com cantoria (coaxo perto)
  // · pedra rachada: racha de vez com um tombo forte do lado (mega pulo, queda alta ou cambalhota)
  // · monte de folhas secas: a língua ou uma cambalhota espalham as folhas
  // · lugares altos: em cima dos cogumelos (precisa quicar) e nas copas das árvores (precisa de ventosas)
  const gotas = [], esconderijos = [], sorteG = rng(31);
  const longe = (x, z, d = 6) => !esconderijos.some((e) => Math.hypot(e.x - x, e.z - z) < d);
  const pontoG = (regs) => {
    for (let k = 0; k < 900; k++) {
      const x = -92 + sorteG() * 184, z = -96 + sorteG() * 192;
      if (!regs.includes(regiao(x, z)) || !livre(x, z, 2.2) || normal(x, z)[1] < 0.86 || !longe(x, z) || Math.hypot(x - NASCER.x, z - NASCER.z) < 9 || distTrilha(x, z) < 2.2) continue;
      if (col.apoio(x, z, 99, 0.9, 0) > -Infinity) continue;
      return { x, z };
    }
    return null;
  };
  // peças dos esconderijos (montadas na origem, cada uma vira uma malha)
  const gBotao = juntar([
    peca(new THREE.CylinderGeometry(0.035, 0.045, 0.75, 4), mat4(0, 0.37, 0), R.musgo, R.junco),
    peca(new THREE.ConeGeometry(0.09, 0.42, 3), mat4(0.12, 0.2, 0, 0, 1, 1, 0.35, 0, -0.9), R.musgo, R.capimVivo),
    peca(new THREE.ConeGeometry(0.09, 0.42, 3), mat4(-0.12, 0.28, 0.02, 0.4, 1, 1, 0.35, 0, 0.9), R.musgo, R.capimVivo),
    peca(new THREE.IcosahedronGeometry(0.15, 0), mat4(0, 0.78, 0, 0, 1, 1.1, 1), R.musgo, R.capimVivo),
    peca(new THREE.ConeGeometry(0.15, 0.42, 5), mat4(0, 1.0, 0, 0.3), R.botao, R.botao),
  ]);
  const gFlorAberta = juntar([
    peca(new THREE.CylinderGeometry(0.035, 0.045, 0.75, 4), mat4(0, 0.37, 0), R.musgo, R.junco),
    peca(new THREE.ConeGeometry(0.09, 0.42, 3), mat4(0.12, 0.2, 0, 0, 1, 1, 0.35, 0, -0.9), R.musgo, R.capimVivo),
    ...Array.from({ length: 6 }, (_, k) => peca(new THREE.IcosahedronGeometry(0.17, 0), mat4(Math.cos(k * 1.047) * 0.2, 0.8, Math.sin(k * 1.047) * 0.2, -k * 1.047, 1.3, 0.35, 0.7, 0, 0.5), R.petala, R.petala)),
    peca(new THREE.IcosahedronGeometry(0.1, 0), mat4(0, 0.82, 0, 0, 1, 0.6, 1), R.flAmarela, R.flAmarela),
  ]);
  const gPedra = juntar([
    peca(new THREE.DodecahedronGeometry(0.6, 0), mat4(0, 0.3, 0, 0.4, 1.15, 0.72, 1), R.pedra, R.pedra),
    peca(new THREE.BoxGeometry(0.06, 0.06, 0.5), mat4(0.1, 0.72, 0.05, 0.5), R.escuro, R.escuro),
    peca(new THREE.BoxGeometry(0.06, 0.06, 0.32), mat4(-0.08, 0.7, 0.3, -0.7), R.escuro, R.escuro),
    peca(new THREE.BoxGeometry(0.06, 0.3, 0.06), mat4(-0.02, 0.5, 0.62), R.escuro, R.escuro),
    peca(new THREE.IcosahedronGeometry(0.16, 0), mat4(-0.38, 0.55, -0.2, 0, 1, 0.5, 1), R.musgo, R.capimVivo),
  ]);
  const gCacos = juntar(Array.from({ length: 6 }, (_, k) => peca(new THREE.DodecahedronGeometry(0.17 + (k % 3) * 0.05, 0), mat4(Math.cos(k * 1.1) * 0.55, 0.08, Math.sin(k * 1.1) * 0.55, k, 1, 0.7, 1), R.pedra, R.pedra)));
  const gFolhas = juntar(Array.from({ length: 14 }, (_, k) => { const a = k * 2.4, r = 0.12 + (k % 5) * 0.08; return peca(new THREE.PlaneGeometry(0.34, 0.2), mat4(Math.cos(a) * r, 0.05 + (13 - k) * 0.022, Math.sin(a) * r, a, 1, 1, 1, -Math.PI / 2 + 0.3 * Math.sin(k), 0.25 * Math.cos(k * 1.3)), k % 3 ? R.copaSeca : R.folhaSeca, k % 3 ? R.copaSeca : R.folhaSeca); }));
  const gRestoFolhas = juntar(Array.from({ length: 6 }, (_, k) => peca(new THREE.PlaneGeometry(0.3, 0.18), mat4(Math.cos(k * 1.1) * 0.7, 0.02, Math.sin(k * 1.1) * 0.7, k, 1, 1, 1, -Math.PI / 2), R.copaSeca, R.copaSeca)));
  const SURPRESAS = {
    flor: ['SÓ PERFUME. CHEIRINHO DE DOMINGO.', 'UMA ABELHA DORMINDO LÁ DENTRO. "...MAIS CINCO MINUTINHOS."', 'A FLOR ABRIU E FEZ "TCHARAM!". SÓ ISSO MESMO.', 'UMA JOANINHA DE PIJAMA. ELA FECHOU A FLOR DE NOVO.'],
    pedra: ['UM BESOURO DE CAPACETE: "OBRA! PASSE PELO OUTRO LADO."', 'DENTRO DA PEDRA... OUTRA PEDRA. MENOR. DECEPÇÃO EM CAMADAS.', 'UMA MINHOCA FAZENDO ACADEMIA. "NÃO OLHA, TÔ SUADA!"'],
    folhas: ['UMA MINHOCA DE ÓCULOS: "COM LICENÇA, ESTOU LENDO."', 'SÓ FOLHA. E UMA MEIA PERDIDA... NÃO, ERA FOLHA TAMBÉM.', 'UM CARAMUJO TOMANDO SOL: "SAI DA FRENTE DO MEU SOL, SAPO!"'],
  };
  const esconder = (tipo, p, real) => {
    const y = altura(p.x, p.z), ry = sorteG() * 6.28, rg = regiao(p.x, p.z);
    const geoF = { flor: gBotao, pedra: gPedra, folhas: gFolhas }[tipo], geoA = { flor: gFlorAberta, pedra: gCacos, folhas: gRestoFolhas }[tipo];
    const mk = (g) => { const gg = g.clone(); gg.attributes.aRegiao.array.fill(rg); const m = new THREE.Mesh(gg, mat); m.position.set(p.x, y - 0.02, p.z); m.rotation.y = ry; cena.add(m); return m; };
    const e = { tipo, x: p.x, z: p.z, y, gi: -1, aberto: false, fechado: mk(geoF), abertoM: mk(geoA), tremor: 0, surpresa: real ? null : SURPRESAS[tipo][esconderijos.filter((q) => q.tipo === tipo && q.gi < 0).length % SURPRESAS[tipo].length] };
    e.abertoM.visible = false;
    if (real) { e.gi = gotas.length; gotas.push({ x: p.x, z: p.z, y: y + { flor: 0.95, pedra: 0.5, folhas: 0.4 }[tipo], pega: false, aberta: false, tipo }); }
    esconderijos.push(e);
  };
  // altas (já à vista, o desafio é chegar): 4 em cima dos cogumelos e 3 nas copas
  for (let i = 0; i < 4; i++) { const c = cogumelos[i * 2]; gotas.push({ x: c.x, z: c.z, y: c.topo + 3.2, pega: false, aberta: true, tipo: 'alto' }); }
  for (const a of arvores) { if (gotas.filter((g) => g.tipo === 'copa').length >= 3) break; if (gotas.some((g) => Math.hypot(g.x - a.x, g.z - a.z) < 14)) continue; gotas.push({ x: a.x, z: a.z, y: a.topo + 0.95, pega: false, aberta: true, tipo: 'copa' }); }
  for (const [tipo, regs, n, falsos] of [['flor', [0, 1], 6, 5], ['pedra', [2, 3, 1], 6, 3], ['folhas', [2, 1], 5, 3]]) {
    for (let k = 0; k < n + falsos; k++) { const p = pontoG(regs); if (p) esconder(tipo, p, k < n); }
  }
  // as gotas das copas e dos cogumelos: um ninhozinho/folha para elas não flutuarem no nada
  for (const g of gotas) if (g.tipo === 'copa') decor.push(peca(new THREE.TorusGeometry(0.28, 0.1, 3, 7), mat4(g.x, g.y - 0.3, g.z, 0, 1, 1, 1, Math.PI / 2), R.folhaSeca, R.folhaSeca));
  const gGota = peca(new THREE.OctahedronGeometry(0.17, 0), mat4(0, 0, 0, 0, 1, 1.45, 1), R.gota);
  gGota.deleteAttribute('aRegiao'); gGota.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(new Float32Array(gotas.length), 1));
  const mGotas = new THREE.InstancedMesh(gGota, mat, gotas.length); mGotas.frustumCulled = false; cena.add(mGotas);
  /** abre um esconderijo (troca a malha) e libera a gota, se tiver */
  function abrir(e) { if (e.aberto) return; e.aberto = true; e.fechado.visible = false; e.abertoM.visible = true; if (e.gi >= 0) gotas[e.gi].aberta = true; }

  // vitórias-régias: boiam na lagoa e sobem e descem com a água (o sapo pode pousar nelas)
  const lirios = [];
  let nLirio = 0;
  for (const [x, z, ry, e] of [[11.4208, 28.5533, 0.836, 1.1207], [5.9437, 29.7634, 4.037, 1.1525], [4.9162, 28.9075, 3.862, 1.2953], [0.7294, 28.6932, 4.54, 1.369], [1.627, 28.6316, 2.207, 1.0151], [5.0675, 26.1755, 2.223, 1.1707], [7.3827, 23.1299, 4.53, 1.1837], [9.1315, 25.5452, 2.644, 0.8646], [8.2633, 27.6437, 3.486, 1.0417]].flatMap(([x, z, ry, e], i) => { const u = x - 6, v = z - 28; return [[LAGOA.x + u * 1.75, LAGOA.z + v * 1.75, ry, e * 1.1], [LAGOA.x - v * 1.5, LAGOA.z + u * 1.35, ry + 2, e * 0.95]]; })) {
    const m = malhaVitoria(0.75 * e, [0, 1, 0, 2, 0][nLirio % 5], nLirio++ % 3); m.rotation.y = ry; cena.add(m);
    lirios.push({ x, z, x0: x, z0: z, y: 0, r: 0.75 * m.scale.x, malha: m, peso: 0 });
  }
  // as folhas se encostam, mas não entram uma na outra
  const separar = (kx, kz, q) => { for (let i = 0; i < lirios.length; i++) for (let j = 0; j < i; j++) { const a = lirios[i], b = lirios[j], dx = a[kx] - b[kx], dz = a[kz] - b[kz], l = Math.hypot(dx, dz) || 0.01, f = (a.r + b.r) * 1.09 - l; if (f > 0) { const u = f * q / l; a[kx] += dx * u; a[kz] += dz * u; b[kx] -= dx * u; b[kz] -= dz * u; } } };
  for (let k = 0; k < 80; k++) separar('x0', 'z0', 0.3); for (const l of lirios) { l.x = l.x0; l.z = l.z0; }
  const d = new THREE.Object3D();
  function atualizarLirios(ag, dt) {
    separar('x', 'z', 0.1);
    for (const l of lirios) {
      const v = ag.velocidade(l.x, l.z), prof = ag.profundidade(l.x, l.z);
      if (l.bx || l.bz) {   // empurrada pelo sopro: desliza e para antes do raso
        const nx = l.x + l.bx * dt, nz = l.z + l.bz * dt, f = Math.exp(-dt * 0.7); if (ag.profundidade(nx + Math.sign(l.bx) * l.r * 0.6, nz + Math.sign(l.bz) * l.r * 0.6) > 0.2) { l.x = nx; l.z = nz; l.bx *= f; l.bz *= f; } else l.bx = l.bz = 0; if (Math.hypot(l.bx, l.bz) < 0.04) l.bx = l.bz = 0;
      }
      if (prof > 0.15) { l.x += v.x * dt * 0.6 + (l.x0 - l.x) * dt * 0.08; l.z += v.z * dt * 0.6 + (l.z0 - l.z) * dt * 0.08; }
      const alvo = prof > 0.12 ? ag.superficie(l.x, l.z) + 0.05 - l.peso * 0.06 : altura(l.x, l.z) + 0.03;
      l.y += (alvo - l.y) * (1 - Math.exp(-dt * 6)); l.peso *= Math.exp(-dt * 3);
      l.malha.position.set(l.x, l.y - 0.012, l.z); l.malha.rotation.z = l.peso * 0.05 * Math.sin(uniformes.tempo.value * 7 + l.x); l.visivel = prof > 0.12; l.malha.visible = true;
    }
  }
  function atualizar(t, dt, de) {
    uniformes.tempo.value = t;
    for (let i = 0; i < gotas.length; i++) {
      const g = gotas[i];
      d.position.set(g.x, g.y + Math.sin(t * 1.3 + i) * 0.04, g.z); d.rotation.set(0, t * 0.5 + i, 0); d.scale.setScalar(g.pega || !g.aberta ? 0 : 1); d.updateMatrix();
      mGotas.setMatrixAt(i, d.matrix);
    }
    mGotas.instanceMatrix.needsUpdate = true;
    for (const e of esconderijos) if (e.tremor > 0) { e.tremor = Math.max(0, e.tremor - dt * 1.4); e.fechado.rotation.z = Math.sin(t * 38) * 0.09 * e.tremor; e.fechado.rotation.x = Math.cos(t * 31) * 0.06 * e.tremor; }
    atualizarBorboletas(t, de); potes.atualizar(dt);
    presente.rotation.y = t * 0.8; presente.position.y = yP + 0.55 + Math.sin(t * 2) * 0.08;
    for (const c of cogumelos) { c.mola *= Math.exp(-dt * 6); c.malha.scale.set(1 + c.mola * 0.25, 1 - c.mola * 0.35, 1 + c.mola * 0.25); }
    for (const c of CASAS) if (c.bandeira) { const alvo = c.entregue ? 0 : Math.PI / 2; c.bandeira.rotation.x += (alvo - c.bandeira.rotation.x) * (1 - Math.exp(-dt * 5)); }
    const nv = CASAS.find((c) => c.tipo === 'nuvem'); if (nv?.malha) nv.malha.position.y = altura(nv.x, nv.z) + Math.sin(t * 0.7) * 0.25;
  }
  // chão, árvores, pedras, casas e enfeites viram uma malha só, com versões leves para longe (juntos.js)
  // pintura do chão: mato → trilha → beira d'água, e depois a sombra de contato de cada coisa assentada nele
  const dT = campo(-MEIO, -MEIO, LADO, distTrilha), dR = campo(-MEIO, -MEIO, LADO, distRio), hC = campo(-MEIO, -MEIO, LADO, (x, z) => (Math.hypot(x - LAGOA.x, z - LAGOA.z) < 17 * LAGOA.k ? (altura(x, z) + 1.12) / 0.34 : 9));
  const chao = criarChao(-MEIO, -MEIO, LADO, (x, z, i, j) => {
    PINTURA.mato(x, z, i, j);
    const d = dT(x, z), m = Math.min(dR(x, z) - LEITO, hC(x, z));
    if (d < 1.7) PINTURA.trilha(torta(d, x, z), i, j);
    if (m < 1.8) PINTURA.margem(m < 0 ? m : Math.max(0.01, torta(m, x, z, 0.7)), i, j);
    if (m > 0.1 && daGrade(IG, x, z) > 0.86) PINTURA.parede(daGrade(HG, x, z) > 11 && Math.abs(x) < 106 && Math.abs(z) < 110);   // o barranco e, no alto do morro, a rocha
  });
  for (const a of arvores) { chao.folhas(a.x, a.z, 2.3); chao.contato(a.x, a.z, 0.5, 0.55); }
  for (const p of pedras) chao.contato(p.x, p.z, p.e * 0.95, 0.32);
  for (const m of moitas) chao.contato(m.x, m.z, 0.8, 0.45);
  for (const q of tocos) chao.contato(q.x, q.z, q.r * 1.2, 0.28);
    const malhao = criarMalhao(cena, materialMundo({ chao: chao.uniformes }), quadrados([...blocosChao, ...pecas, ...decor], BLOCO), { nivel: [12, 29, 46] });   // o detalhe cheio entra 4 m mais perto: folga para o que se abre na volta (retorno.js)
  // com tudo plantado, cada bloco de folhas ganha o próprio sólido, do tamanho desenhado (o cilindro único só guardava o lugar)
  for (const m of moitas) { col.remover(m.s); for (const { x, y, z, e } of m.blocos) col.adicionar({ x, z, r: e * 0.93, base: y - 0.7 * e, topo: y + 0.68 * e, tipo: 'moita', perfil: { rt: 0.25 * e, ro: 0.7 * e, rb: 0.95 * e, qo: 0.24 * e, qb: 0.66 * e } }); }
  recorte.fechar();
  return { recorte, malhao, taboas, lanternas, gotas, esconderijos, abrir, cogumelos, lirios, presente, atualizar, atualizarLirios, ceu, col, arvores, capinzais, ...extras };
}
