// Acima da Neblina (Fase 3): o que ficou no alto do Pântano, visível desde cedo e só alcançável por quem voltou da Serra dos Ecos. Quatro argolas em raízes
// de mangue sobem do Pedregal, atravessam o canal e chegam ao mirante de pedra, onde os trigêmeos penduraram um balanço de vitória-régia. Dali se salta para
// o jirau no telhado do Tio Cururu, com a coleção de meias. Uma das duas caixas está dentro de um restinho de neblina teimosa: só aparece com o sopro. Até o
// fim da história da Serra: argolas recolhidas, caixas pregadas e uma lona cinzenta por cima das meias. Tudo opcional; cair dali não machuca.
import * as THREE from 'three';
import { criarGancho } from './serra-gancho.js';
import { criarArremesso } from './serra-arremesso.js';
import { coresFixas, materialMundo, luzDoCeu, uniformes, R } from './material.js';
import { alturaPantano, PANTANO } from './terreno.js';
import { peca, juntar, mat4, rng } from './geo.js';
import { malhaVitoria } from './vitoria.js';
import { NEBLINA } from './altos-nomes.js';

export const TOPO = 9;   // altura do mirante

export function criarPantanoAlto(pantano) {
  const { cena, col, part } = pantano, mat = materialMundo({ clareira: true }), sorte = rng(4107), REG = () => 4, PX = PANTANO.x, PZ = PANTANO.z, pecas = [], P = (g, m, c) => pecas.push(peca(g, m, c, c, REG));
  const Y = (u, v) => alturaPantano(PX + u, PZ + v), mundo = (u, v) => ({ x: PX + u, z: PZ + v }), B = (...a) => new THREE.BoxGeometry(...a), C = (...a) => new THREE.CylinderGeometry(...a), D = (r) => new THREE.DodecahedronGeometry(r, 0), solido = (u, v, r, y0, y1, tipo = 'poste', mais = {}) => col.adicionar({ ...mundo(u, v), r, base: y0, topo: y1, tipo, ...mais });
  /** vareta de a até b, em metros do mundo */
  const vara = (a, b, r0, r1, c, n = 6) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), l = d.length(); P(C(r1, r0, l, n, 1, true), new THREE.Matrix4().compose(A.addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)), c); };

  // ── o mirante: matacões empilhados pela enchente, como os do Pedregal, com uma laje larga em cima ──
  const MU = -24.2, MV = -12.6, chao = Y(MU, MV);
  { const L = [[1.75, 1.95, 2.4, 0, 0], [1.45, 1.75, 2.3, 0.14, -0.1], [1.25, 1.5, 2.2, -0.12, 0.1], [1.55, 1.2, 1.9, 0.06, 0.04]]; let y = chao - 0.5; const total = L.reduce((s, q) => s + q[2], 0), k = (TOPO - 0.35 - y) / total;
    L.forEach(([rt, rb, h, x, z], i) => { h *= k; P(C(rt * 0.96, rb, h + 0.1, 8, 1, true), mat4(PX + MU + x, y + h / 2, PZ + MV + z, sorte() * 6, 1, 1, 1, (sorte() - 0.5) * 0.08, (sorte() - 0.5) * 0.08), [R.matacaoPe, R.matacao, R.matacaoLuz, R.matacao][i]); if (i) P(C(rb * 1.03, rb * 0.95, 0.26, 8, 1, true), mat4(PX + MU + x, y + 0.05, PZ + MV + z, sorte() * 6), R.musgoPedra); solido(MU + x, MV + z, Math.max(rt, rb) * 0.94, y, Math.min(y + h, TOPO - 0.4), 'rochedo'); y += h; });
    P(C(2.35, 2.15, 0.42, 10), mat4(PX + MU, TOPO - 0.24, PZ + MV, 0.3), R.matacaoLuz); P(C(2.22, 2.3, 0.06, 10), mat4(PX + MU, TOPO - 0.03, PZ + MV, 0.3), R.musgoPedra); solido(MU, MV, 2.25, TOPO - 0.45, TOPO, 'laje', { soApoio: true });
    for (let i = 0; i < 3; i++) { const a = 2.2 + i * 1.7; P(new THREE.IcosahedronGeometry(0.22 + sorte() * 0.14, 0), mat4(PX + MU + Math.cos(a) * 2, TOPO + 0.06, PZ + MV + Math.sin(a) * 2, sorte() * 6, 1.2, 0.7, 1), i % 2 ? R.matacao : R.musgoPedra); } }

  // ── o balanço: uma raiz que nasce na laje faz o arco, e a vitória-régia pende dela por três cordas ──
  const BU = MU - 1.0, BV = MV + 0.95, K = [[-2.0, -0.55, -0.35], [-2.15, -0.1, 1.3], [-1.75, 0.45, 2.45], [-1.0, 0.95, 2.75], [-0.35, 1.35, 2.5]].map(([u, v, h]) => [PX + MU + u, TOPO + h, PZ + MV + v]);
  for (let i = 0; i < 4; i++) { vara(K[i], K[i + 1], 0.2 - i * 0.035, 0.17 - i * 0.035, i % 2 ? R.musgoPedra : R.tronco, 7); if (i < 2) solido((K[i][0] + K[i + 1][0]) / 2 - PX, (K[i][2] + K[i + 1][2]) / 2 - PZ, 0.2, K[i][1], K[i + 1][1]); }
  const balanco = new THREE.Group(); balanco.position.set(PX + BU, TOPO + 2.72, PZ + BV); cena.add(balanco); let folha = null, placa = null;   // de longe a vitória-régia é só um disco
  { const l = [], p = (g, m, c) => l.push(peca(g, m, c, c, REG)); for (let k = 0; k < 3; k++) { const a = k * 2.094, T = Math.hypot(2.1, 0.5); p(C(0.02, 0.02, T, 4), mat4(Math.cos(a) * 0.25, -1.05, Math.sin(a) * 0.25, -a, 1, 1, 1, 0, Math.atan2(0.5, 2.1)), R.palha); p(D(0.05), mat4(Math.cos(a) * 0.5, -2.08, Math.sin(a) * 0.5), R.palhaPonta); }
    p(C(0.68, 0.6, 0.06, 9), mat4(0, -2.2, 0), R.musgo); balanco.add(new THREE.Mesh(juntar(l), mat)); const f = malhaVitoria(0.72, 1, 1, { reg: () => 4, clareira: true }); f.position.y = -2.14; balanco.add(f); folha = f; solido(BU, BV, 0.55, TOPO, TOPO + 1); }
  { const x = PX + BU + 0.95, z = PZ + BV + 0.75, l = [], m = (g, a, c) => l.push(peca(g, mat4(x - PX - BU, -2.72, z - PZ - BV, 0.85).multiply(a), c, c, REG)); m(B(0.06, 0.6, 0.06), mat4(0, 0.3, -0.04), R.tronco); m(B(0.52, 0.3, 0.05), mat4(0, 0.58, 0), R.palha); for (const [a, b, w] of [[-0.12, 0.64, 0.2], [0.08, 0.64, 0.12], [0, 0.55, 0.36]]) m(B(w, 0.035, 0.02), mat4(a, b, 0.035), R.escuro); placa = new THREE.Mesh(juntar(l), mat); placa.position.set(PX + BU, TOPO + 2.72, PZ + BV); cena.add(placa); }   // a plaquinha

  // ── o jirau no telhado do Tio Cururu: tábuas no cume, meias sem par num barbante e o baú de lã ──
  const HU = -28, HV = -6.2, HR = 0.49, casa = Y(HU, HV), jirau = casa + 3.6, q = (g, m, c, l = pecas) => l.push(peca(g, mat4(PX + HU, casa, PZ + HV, HR).multiply(m), c, c, REG)), h = (x, z) => [HU + Math.cos(HR) * x + Math.sin(HR) * z, HV - Math.sin(HR) * x + Math.cos(HR) * z];
  for (let k = 0; k < 6; k++) q(B(3.1 + (k % 2) * 0.14, 0.07, 0.3), mat4(0, 3.56, -1.12 + k * 0.31), k % 2 ? R.tabua : R.madeira); for (const x of [-1.35, 1.35]) { q(B(0.1, 0.1, 1.9), mat4(x, 3.48, -0.34), R.tronco); q(B(0.1, 0.9, 0.1), mat4(x, 3.05, 0.45, 0, 1, 1, 1, 0.35), R.tronco); q(B(0.1, 0.7, 0.1), mat4(x, 3.15, -1.05, 0, 1, 1, 1, -0.35), R.tronco); q(B(0.08, 1.15, 0.08), mat4(x, 4.15, -1.1), R.tronco); }
  const soltas = [], lona = []; q(B(2.7, 0.025, 0.025), mat4(0, 4.64, -1.1), R.palha, soltas);
  [R.caixa, R.brilho, R.lanterna, R.flRosa, R.junco, R.lilas, R.nuvemViva].forEach((c, k) => { const x = (k - 3) * 0.37, y = 4.6 - (k % 2) * 0.03; q(B(0.16, 0.36, 0.06), mat4(x, y - 0.18, -1.1), c, soltas); q(B(0.16, 0.12, 0.24), mat4(x, y - 0.38, -1.02), c, soltas); q(B(0.18, 0.08, 0.08), mat4(x, y, -1.1), k === 6 ? R.caixa : R.nuvemViva, soltas); });
  q(B(0.62, 0.3, 0.42), mat4(0.95, 3.75, -0.62, -0.25), R.tabua); for (const e of [-0.2, 0.2]) q(B(0.07, 0.32, 0.45), mat4(0.95 + e, 3.75, -0.62, -0.25), R.tronco); [[0.8, R.flRosa], [1.0, R.brilho], [1.12, R.lanterna]].forEach(([x, c], k) => q(B(0.2, 0.14, 0.28), mat4(x, 3.93, -0.6 + (k % 2) * 0.06, k), c, soltas)); q(B(0.22, 0.16, 0.03), mat4(0.95, 3.76, -0.39, -0.25), R.pinta, soltas); solido(...h(0.95, -0.62), 0.3, jirau - 0.1, jirau + 0.5);
  q(B(2.9, 0.06, 0.62), mat4(0, 4.7, -1.1), R.rochedoClaro, lona); for (const s of [-1, 1]) q(B(2.9, 1.08, 0.06), mat4(0, 4.2, -1.1 + s * 0.34, 0, 1, 1, 1, s * -0.12), s > 0 ? R.rochedo : R.rochedoClaro, lona); q(B(3.0, 0.05, 0.05), mat4(0, 4.3, -0.68), R.tabua, lona); q(B(0.72, 0.1, 0.52), mat4(0.95, 3.95, -0.62, -0.25), R.rochedo, lona);
  const meias = new THREE.Mesh(juntar(soltas), mat), coberta = new THREE.Mesh(juntar(lona), mat); cena.add(meias, coberta);

  // ── argolas e caixas ──
  const comum = { ox: PX, oz: PZ, Y, REG, solo: (x, z, y) => Math.max(alturaPantano(x, z), col.apoio(x, z, y + 0.1)), bate: (x, y, z) => col.bate(x, z, 0.05, y - 0.1, 0, 0.2, 0.6) };
  const gancho = criarGancho({ cena, mat, col, part, ilha: () => 0, lugar: { longe: 22, ...comum, lista: [
    { id: 'raiz1', p: [-11.4, -18.9, 3.7], pe: [-12.6, -20.9], raiz: true, atalho: true, pousos: [] },
    { id: 'raiz2', p: [-15.3, -17.4, 6.4], pe: [-15, -19.9], raiz: true, atalho: true, pousos: [] },
    { id: 'raiz3', p: [-19.2, -15.6, 8.6], pe: [-20.8, -17.9], raiz: true, atalho: true, pousos: [] },
    { id: 'raiz4', p: [-21.3, -13.6, 11], pe: [-22.9, -14.35, TOPO], raiz: true, atalho: true, pousos: [[-23.5, -12.7, TOPO]] },
  ] } });
  const lista = [{ id: 'tronco', p: [-14.5, -5.5], h: 10.2, de: [MU, MV], acima: 3.5 }, { id: 'bruma', p: [-26.5, 7.6], h: 4.4, de: [-19, 9] }];
  { const [u, v] = lista[0].p, { x, z } = mundo(u, v), y = Y(u, v), H = lista[0].h - 0.75; P(C(0.2, 0.55, H, 7), mat4(x, y + H / 2 - 0.2, z), R.tronco); for (let k = 0; k < 3; k++) { const a = k * 2.3 + 1; vara([x + Math.cos(a) * 0.2, y + H * (0.4 + k * 0.17), z + Math.sin(a) * 0.2], [x + Math.cos(a) * 1.2, y + H * (0.4 + k * 0.17) + 0.7, z + Math.sin(a) * 1.2], 0.1, 0.04, R.tronco, 5); } solido(u, v, 0.55, y - 0.5, y + H * 0.45); }
  const arremesso = criarArremesso({ cena, mat, col, part, nivel: (x, z) => pantano.agua.superficie(x, z), lugar: { ...comum, lista } }), [lista0, bruma] = arremesso.caixas;
  const partes = { mirante: [], casa: [], tronco: [] }; for (const g of pecas) { g.computeBoundingBox(); const x = (g.boundingBox.min.x + g.boundingBox.max.x) / 2 - PX, z = (g.boundingBox.min.z + g.boundingBox.max.z) / 2 - PZ; partes[x > -18 ? 'tronco' : z > -9 ? 'casa' : 'mirante'].push(g); }
  for (const L of Object.values(partes)) cena.add(new THREE.Mesh(juntar(L), mat));   // três malhas: o que está fora da tela não é desenhado

  // ── neblina que não foi embora: um anel no pescoço do mirante e o novelo que esconde a caixa. Pontilhada, como a do Pântano ──
  const fiapos = (L) => { const uni = { ...luzDoCeu, tempo: uniformes.tempo, forca: { value: 0 }, pal: { value: coresFixas([7, 6, 13]) } }, g = juntar(L.map(([x, y, z, r]) => peca(new THREE.SphereGeometry(r, 6, 4), mat4(x, y, z, sorte() * 6, 1, 0.66, 1), 0, 0, REG)));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni,
      vertexShader: 'uniform float tempo; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.x += 0.22 * sin(tempo * 0.5 + w.y * 1.3 + w.z); w.y += 0.1 * sin(tempo * 0.7 + w.x); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: '#include <hash_seguro>\n#include <ceu_luz>\nuniform float forca; uniform vec3 pal[3]; varying vec3 vW; void main(){ vec2 p = gl_FragCoord.xy; float a = forca * smoothstep(1.2, 4.0, distance(vW, cameraPosition)); if (bac(p + vec2(2.0, 3.0)) >= a) discard; vec3 n = normalize(cross(dFdx(vW), dFdy(vW))); float k = n.y * 0.5 + 0.5, b = bac(p); gl_FragColor = vec4(k > 0.62 + b * 0.3 ? pal[0] : k > 0.12 + b * 0.35 ? pal[1] : pal[2], 1.0); }' })); m.frustumCulled = true; cena.add(m); return { m, f: uni.forca }; };
  const anel = fiapos(Array.from({ length: 7 }, (_, i) => { const a = i * 0.898 + sorte() * 0.2, r = 2.6 + sorte() * 0.9; return [PX + MU + Math.cos(a) * r, 4.9 + sorte() * 0.9, PZ + MV + Math.sin(a) * r, 1.0 + sorte() * 0.45]; }));
  const novelo = fiapos([...Array.from({ length: 6 }, (_, i) => { const a = i * 2.4; return [Math.cos(a) * 1.35, -1.4 + i * 0.52, Math.sin(a) * 1.35, 1.35 + sorte() * 0.3]; })].map(([x, y, z, r]) => [bruma.x + x, bruma.y + y, bruma.z + z, r]));
  let fecha = 1, viuAbrir = false, abriu = false, dicaT = -99, t = 0;   // fecha: 1 = o novelo tapa a caixa, 0 = o sopro abriu

  let aberto = null; const abrir = (v) => { if (v === aberto) return; aberto = v; meias.visible = v; coberta.visible = !v; };
  const salas = [{ ...NEBLINA[0], p: mundo(MU + 0.2, MV + 1.35), y: TOPO }, { ...NEBLINA[1], p: mundo(...h(0, -0.45)), y: jirau }], X = {
    id: 'neblina', menu: 'acimaNeblina', nome: 'ACIMA DA NEBLINA', solta: 'AS ARGOLAS DO PÂNTANO SE SOLTARAM! TEM UMA NO PEDREGAL', gancho, arremesso, salas, total: 4, get aberto() { return !!aberto; }, topo: TOPO, jirau, M: mundo(MU, MV), H: mundo(...h(0, -0.3)), bruma, get fecha() { return fecha; },
    /** o novelo de neblina: abre com o sopro, fica aberto enquanto se mira ali e não volta depois que a carta chega. Com o Pântano ainda na neblina, é ela que esconde a caixa */
    passo(dt, f, s) {
      t += dt; const longe = (x, z, d) => Math.hypot(x - s.x, z - s.z) > d;   // peça miúda some de longe, como o resto do detalhe do mapa: o Pântano aberto já é o lugar mais pesado do jogo
      meias.visible = !!aberto && !longe(PX + HU, PZ + HV, 22); coberta.visible = !aberto && !longe(PX + HU, PZ + HV, 22); balanco.visible = !longe(PX + BU, PZ + BV, 34); folha.visible = placa.visible = !longe(PX + BU, PZ + BV, 12); lista0.m.visible = lista0.poste.visible = !longe(lista0.x, lista0.z, 23); const ceu = pantano.quartos > 3, entregue = f.caixas.includes('bruma'), sopro = pantano.soproEm(bruma.x, bruma.z), livre = !ceu || entregue || sopro || arremesso.ocupado && arremesso.alvoAgora === bruma;
      if (ceu && sopro && fecha > 0.9) { abriu = true; for (let k = 0; k < 26; k++) { const a = k * 2.4; part.emitir({ x: bruma.x + Math.cos(a) * 1.4, y: bruma.y - 0.8 + k * 0.1, z: bruma.z + Math.sin(a) * 1.4, vx: Math.cos(a) * 2, vy: 0.6, vz: Math.sin(a) * 2, grav: 0, vida: 1, cores: [7, 6, 13], tam: 3 }); } }
      fecha += ((livre ? 0 : 1) - fecha) * (1 - Math.exp(-dt * (livre ? 5 : 1.6))); const some = ceu && fecha > 0.85; bruma.m.visible = bruma.poste.visible = !some && !longe(bruma.x, bruma.z, 23); bruma.oculta = ceu && fecha > 0.5;
      novelo.f.value = fecha * 0.97; novelo.m.visible = ceu && fecha > 0.02 && !longe(bruma.x, bruma.z, 30); anel.f.value = 0.62; anel.m.visible = ceu && !longe(PX + MU, PZ + MV, 34); balanco.rotation.set(0.07 * Math.sin(t * 1.1), 0.12 * Math.sin(t * 0.43), 0.06 * Math.sin(t * 0.9 + 1));
    },
    /** o que avisar agora: a neblina estranha de perto, e a surpresa quando ela abre */
    dica(s, f, agora) {
      if (abriu) { abriu = false; if (!viuAbrir && !f.caixas.includes('bruma')) { viuAbrir = true; return aberto ? 'TINHA UMA CAIXA ESCONDIDA NA NEBLINA!' : 'UMA CAIXA PREGADA, ESCONDIDA NA NEBLINA'; } }
      if (!viuAbrir && pantano.quartos > 3 && fecha > 0.9 && agora - dicaT > 40 && Math.hypot(s.x - bruma.x, s.z - bruma.z) < 11) { dicaT = agora; return 'UM RESTINHO DE NEBLINA TEIMOSA. SERÁ QUE SOPRANDO SAI?'; } return null;
    },
    /** perto da subida, do mirante e do telhado, cair não machuca */
    macio: (s) => { if (!aberto) return false; const u = s.x - PX, v = s.z - PZ, L = [[-9, -19], [-15.3, -17.4], [-19.2, -15.6], [MU, MV], [HU, HV]]; for (let i = 0; i < 4; i++) { const [a, b] = L[i], [c, d] = L[i + 1], f = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); if (Math.hypot(u - a - (c - a) * f, v - b - (d - b) * f) < 7) return true; } return false; },
    sala: (s) => (aberto ? salas.find((k) => Math.abs(s.y - k.y) < 0.6 && Math.hypot(k.p.x - s.x, k.p.z - s.z) < 1.2) : null) ?? null,
    feitos: (f) => f.caixas.length + f.segredos.length, abrir,
  };
  abrir(false); return X;
}
