// Grava sapo/assets/quadros.png + sapo/js/quadros.js: os desenhos 2D da tela de carregamento, dos cartões de lição e dos cartões
// de capítulo. Nada é desenhado à mão: tudo é o modelo 3D do jogo (sapo-carteiro.glb e as peças do cenário) fotografado
// em baixa resolução, sem suavização, nas 16 cores do PICO-8, sobre um bloquinho de terra (docs/referencia-visual/ESTILO.md).
//   node tools/sapo/gravar-quadros.mjs [pasta de saída]
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { servir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = new URL('../../sapo/', import.meta.url).pathname, SAI = process.argv[2] ?? RAIZ + 'assets';

const PAGINA = `<!DOCTYPE html><script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three';
import { carregarSapo } from './js/sapo.js';
import { uniformes, materialMundo, PICO8, R } from './js/material.js';
import { peca, juntar, mat4, rng } from './js/geo.js';
import { altura } from './js/terreno.js';
import { pedraFacetada, cogumelo, tufo, touceira } from './js/natureza.js';
import { montarCasa } from './js/casas.js';
import { caixaDeCorreio } from './js/enfeites.js';
import { carregarBases, pindaiba, cocada } from './js/pantano-moradores.js';
const X0 = -397, Z0 = 6, Y0 = altura(X0, Z0), PI = Math.PI;
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), D = (r) => new THREE.DodecahedronGeometry(r, 0);
const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setClearColor(0, 0);
const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60);
const sapo = await carregarSapo(cena, 'assets/sapo-carteiro.glb', await (await fetch('assets/manchas.json')).json());
const NIVEL = Y0 + 0.55, seca = { superficie: () => -99, profundidade: () => 0, velocidade: () => ({ x: 0, z: 0 }), perturbar() {} }, molhada = { ...seca, superficie: () => NIVEL, profundidade: () => 1.2 };
const col = { apoio: () => -Infinity, empurrar: (x, z) => ({ x, z, bateu: false }), adicionar() {}, todos: [] };
uniformes.vida.value = [1, 1, 1, 1, 1]; uniformes.sombra.value.w = -99;
const mat = materialMundo(), saida = [];
const PAL = PICO8.map((c) => { const q = new THREE.Color(); const n = typeof c === 'number' ? c : parseInt(String(c).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; });
// foto: w × h pixels, k pixels por metro, câmera girada 'a' e olhando de cima 'e'; o ponto (X0, y, Z0) cai em (w/2, pe)
function foto(nome, w, h, k, a, e, y, pe, esfarela = 0) {
  renderer.setSize(w, h, false); cam.left = -w / 2 / k; cam.right = w / 2 / k; cam.top = h / 2 / k; cam.bottom = -h / 2 / k; cam.updateProjectionMatrix();
  const alvo = new THREE.Vector3(X0, y, Z0), dir = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), cima = new THREE.Vector3(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e));
  alvo.addScaledVector(cima, (pe - h / 2) / k); cam.position.copy(alvo).addScaledVector(dir, 20); cam.up.set(0, 1, 0); cam.lookAt(alvo); uniformes.projCam.value.copy(cam.projectionMatrix);
  renderer.render(cena, cam);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(renderer.domElement, 0, 0); const d = g.getImageData(0, 0, w, h).data, px = [];
  for (let i = 0; i < w * h; i++) { if (d[i * 4 + 3] < 128) { px.push(-1); continue; } let m = 1e9, q = 0; PAL.forEach((p, j) => { const v = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2; if (v < m) { m = v; q = j; } }); px.push(q); }
  // borda de baixo do bloco esfarelada em xadrez, como a base da Mula
  if (esfarela) for (let x = 0; x < w; x++) { let y = h - 1; while (y >= 0 && px[y * w + x] < 0) y--; for (let j = 0; j < esfarela && y - j > 0; j++) if ((x + y - j) & 1 && (j < esfarela - 1 || x % 3)) px[(y - j) * w + x] = -1; }
  saida.push({ nome, w, h, pe, px });
}
const andar = (dt, f = 0, agua = seca) => { sapo.stamina = 100; sapo.atualizar(dt, { x: 0, z: f, f }, { agua, cogumelos: [], lirios: [], col }); sapo.marcha.levar(X0 - sapo.x, Z0 - sapo.z); sapo.x = X0; sapo.z = Z0; sapo.rumo = sapo.rumoAlvo = 0; };
const correr = (seg, f, agua) => { for (let i = 0; i < Math.round(seg * 120); i++) andar(1 / 120, f, agua); };
const zerar = () => { sapo.nadando = false; sapo.estado = 'chao'; sapo.rola = 0; sapo.grudado = null; sapo.colocar(X0, Z0); sapo.rumo = sapo.rumoAlvo = 0; uniformes.corteAgua.value = -9999; correr(0.6, 0); };

// ── o sapo, de 3/4, virado para a direita ──
const LADO = -1.02, ALTO = 0.3, EK = 34, W = 44, H = 40, PE = 33;
const bicho = (nome, y = sapo.y, pe = PE) => foto(nome, W, H, EK, LADO, ALTO, y, pe);
zerar(); correr(1, 0.32);
{ // acha o passo: a volta em que a imagem mais se repete
  const q = []; for (let i = 0; i < 100; i++) { foto('t', W, H, EK, LADO, ALTO, Y0, PE); q.push(saida.pop()); andar(1 / 60, 0.32); }
  let m = 1e9, P = 20; for (let p = 14; p < 60; p++) { let s = 0; for (let j = 0; j < 36; j += 4) for (let i = 0; i < W * H; i++) s += q[j].px[i] !== q[j + p].px[i]; if (s < m) { m = s; P = p; } }
  for (let k = 0; k < 6; k++) saida.push({ ...q[Math.round(k * P / 6)], nome: 'anda' + k }); window.__passo = [P, m];
}
zerar(); bicho('lado0');
sapo.coaxar(); sapo.papoMudo = false; correr(0.09, 0); bicho('coaxa0'); correr(0.12, 0); bicho('coaxa1');
zerar(); sapo.boca = 1; for (let i = 0; i < 6; i++) { sapo.boca = 1; andar(1 / 120, 0); } bicho('boca0'); sapo.boca = 0;
zerar(); sapo.segurar(); correr(0.7, 0); bicho('agacha0'); sapo.soltar(0, 1, 0.3);
zerar(); sapo.pular(0, 1, 0.6);
{ let i = 0; while (sapo.estado === 'ar' || i < 60) { andar(1 / 120, 0.6); i++; if (i > 400) break; if (i === 1) window.__vy = []; window.__vy.push(+sapo.vy.toFixed(1)); const f = sapo.vy; if (!saida.some((q) => q.nome === 'pula0') && sapo.estado === 'ar' && f < 4.2) bicho('pula0'); if (!saida.some((q) => q.nome === 'pula1') && sapo.estado === 'ar' && f < 0.3) bicho('pula1'); if (!saida.some((q) => q.nome === 'pula2') && sapo.estado === 'ar' && f < -3) bicho('pula2'); } }
zerar(); sapo.pular(0, 1, 0.6); for (let i = 0; i < 20; i++) andar(1 / 120, 0.6); sapo.rola = 9; for (let i = 0; i < 30; i++) andar(1 / 120, 0.6);
{ const g0 = sapo.giroAr ?? 0; let k = 0; for (let i = 0; i < 300 && k < 6; i++) { sapo.vy = 1; sapo.rola = 9; andar(1 / 240, 0.6); if (((sapo.giroAr ?? 0) - g0) >= k * PI / 3) { foto('bola' + k, 48, 52, EK, LADO, ALTO, sapo.y + 0.3, 26); k++; } } }
zerar(); sapo.sy = sapo.y = NIVEL - 0.3; correr(1.2, 0.6, molhada); for (let k = 0; k < 6; k++) { correr(0.14, 0.6, molhada); foto('nada' + k, W, H, EK, LADO, ALTO, NIVEL, 27); const d = saida.at(-1); for (let i = 29 * W; i < W * H; i++) d.px[i] = -1; }
// de frente, para o guarda-roupa, a câmera e o diploma
zerar(); for (const c of ['quepe', 'flor', 'coroa']) { sapo.vestir(c); for (let i = 0; i < 4; i++) andar(1 / 120, 0); foto(c + '0', W, H, EK, -0.42, ALTO, Y0, PE); } sapo.vestir('quepe');
// de costas subindo a parede: a pose de escalada, vista de lado
zerar(); sapo.y = sapo.sy = Y0 + 2; sapo.estado = 'ar'; sapo.t = 0.3; sapo.vy = 0;
try { sapo.grudado = { nx: 0, nz: -1, t: 0, solido: { x: X0, z: Z0 + 2, r: 1.6, base: -9, topo: 99, tipo: 'muro' }, sobe: 0, dedo: false }; for (let i = 0; i < 60; i++) sapo.posar(1 / 120, X0, Y0 + 2, Z0, 'ar', Y0); foto('gruda0', 48, 52, EK, -1.35, 0.2, Y0 + 1.95, 26); } catch (e) { window.__gruda = String(e); }
sapo.grudado = null; zerar();

// ── bloquinhos de cenário ──
let atual = null; const s = rng(5);
function monta(f) { if (atual) { cena.remove(atual); atual.geometry.dispose(); } const l = []; f((g, m, c) => l.push(peca(g, m, c)), l); const g = juntar(l.map((q) => { const a = q.attributes; if (!a.aRegiao) q.setAttribute('aRegiao', new THREE.BufferAttribute(new Float32Array(a.position.count), 1)); return q; })); g.translate(X0, Y0, Z0); atual = new THREE.Mesh(g, mat); atual.frustumCulled = false; cena.add(atual); }
/** bloco de terra com tampo de capim: x × z metros, o tampo em y = 0 */
function bloco(q, l, x, z, { h = 0.34, tampo = R.capimVivo, lado = R.terra, tufos = 6 } = {}) {
  q(B(x, h, z), mat4(0, -0.07 - h / 2, 0), lado); q(B(x * 0.86, h * 0.5, z * 0.86), mat4(0, -0.07 - h * 1.2, 0), lado); q(B(x + 0.04, 0.09, z + 0.04), mat4(0, -0.045, 0), tampo);
  for (let i = 0; i < tufos; i++) { const a = s() * 6.28, r = 0.4 + s() * 0.06; const t = touceira(tufo(i + 3, 5, 0.1, 0.2, 0.035), [R.capimPe, R.capimPe], [R.capimPonta, R.capimPonta], [R.capimMeio, R.capimMeio]); t.applyMatrix4(mat4(Math.cos(a) > 0 ? x * r : -x * r, 0, (s() - 0.5) * z * 0.8, a)); l.push(t); }
}
const arvore = (q, x, z, e = 1, copa = R.copaViva) => { q(C(0.09 * e, 0.14 * e, 0.9 * e, 5), mat4(x, 0.45 * e, z), R.tronco); q(D(0.55 * e), mat4(x, 1.25 * e, z, 0.4), copa); q(D(0.38 * e), mat4(x + 0.34 * e, 1.0 * e, z + 0.1, 1.2), copa); q(D(0.34 * e), mat4(x - 0.3 * e, 1.05 * e, z - 0.1, 2.2), copa); };
// o pote de vaga-lumes (js/pote.js) em peças cheias, para foto: contorno de neon, vidro claro, rolha, laço e os triângulos lá dentro
const pote = (q, x, y, z, r) => { const p = (g, m, c) => q(g, mat4(x, y + r, z, 0, r).multiply(m), c); p(C(1.18, 1.02, 2.0, 10), mat4(0, -0.05, -0.55, 0, 1, 1, 0.1), R.junco); p(C(1.0, 0.92, 1.7, 10), mat4(0, -0.12, 0), R.escuro); p(C(0.8, 0.98, 0.26, 10), mat4(0, 0.84, 0), R.brilho); p(B(0.12, 1.0, 0.1), mat4(-0.72, -0.1, 0.68, -0.8), R.brilho); p(C(0.8, 0.8, 0.13, 10), mat4(0, 1.02, 0), R.lanterna); p(C(0.68, 0.6, 0.34, 8), mat4(0, 1.24, 0), R.palha);
  for (const [a, b, e] of [[-0.45, 0.3, 1], [0.35, 0.05, 1.2], [-0.15, -0.45, 1.1], [0.5, -0.6, 0.8], [0.1, 0.5, 0.8]]) p(new THREE.ConeGeometry(0.2 * e, 0.34 * e, 3), mat4(a, b, 1.02, PI / 2, 0.4, 1, 1), R.flAmarela); for (const t of [-1, 1]) p(K(0.2, 0.36, 3), mat4(t * 0.22, 0.88, 0.95, 0, 1, 1, 0.4, 0, t * 1.57), R.flVermelha); };
const correio = (q, x, z, ry = 0.4, e = 1) => { const M = mat4(x, 0, z, ry, e), p = (g, m, c) => q(g, M.clone().multiply(m), c); p(C(0.05, 0.06, 0.75, 5), mat4(0, 0.37, 0), R.madeira); const T = mat4(0, 0.9, 0); caixaDeCorreio((g, m, c) => p(g, T.clone().multiply(m), c), 0.36, 0.26, 0.5); p(B(0.03, 0.28, 0.03), mat4(0.23, 1.12, 0), R.bandeira); p(B(0.03, 0.1, 0.16), mat4(0.23, 1.22, 0.07), R.bandeira); };

// a mesa giratória: o carteiro parado no bloquinho dele, uma volta em 24 fotos
sapo.colocar(X0, Z0); zerar(); monta((q, l) => { bloco(q, l, 1.4, 1.4, { tufos: 0 }); for (const [x, z, k] of [[0.55, 0.55, 1], [-0.57, 0.47, 2], [-0.52, -0.56, 3], [0.57, -0.42, 4]]) { const t = touceira(tufo(k, 6, 0.14, 0.26, 0.04), [R.capimPe, R.capimPe], [R.capimPonta, R.capimPonta], [R.capimMeio, R.capimMeio]); t.applyMatrix4(mat4(x, 0, z, k)); l.push(t); } q(D(0.09), mat4(0.57, 0.03, 0.1), R.pedra); });
for (let k = 0; k < 24; k++) { andar(1 / 60, 0); foto('giro' + k, 120, 100, 54, -0.5 - k / 24 * 2 * PI, 0.42, Y0, 58, 3); }
sapo.raizVisivel?.(false); const some = []; cena.traverse((o) => { if (o.isMesh && o !== atual && o.visible) { some.push(o); } }); some.forEach((o) => { o.visible = false; });

// chão das lições (vistos de lado, 3/4 leve): 122 pixels de largura, com o chão dos pés na linha do pé do desenho
const licao = (nome, f) => { monta(f); foto(nome, 122, 72, EK, 0, ALTO, Y0, 58, 2); };
licao('campo', (q, l) => bloco(q, l, 3.3, 1.2, { tufos: 8 }));
licao('caixote', (q, l) => { bloco(q, l, 3.3, 1.2); q(B(0.62, 0.62, 0.62), mat4(1.1, 0.31, 0, 0.1), R.tabua); for (const y of [0.06, 0.56]) q(B(0.68, 0.09, 0.68), mat4(1.1, y, 0, 0.1), R.madeira); });
licao('muros', (q, l) => { bloco(q, l, 3.3, 1.2, { tufos: 2 }); for (const x of [-0.85, 1.0]) { q(B(0.36, 1.5, 0.9), mat4(x, 0.75, -0.05), R.rochedo); q(B(0.44, 0.1, 0.98), mat4(x, 1.48, -0.05), R.musgo); q(B(0.42, 0.24, 0.96), mat4(x, 0.12, -0.05), R.matacaoPe); } });
licao('alto', (q, l) => { bloco(q, l, 3.3, 1.2, { tufos: 4 }); q(B(0.95, 0.72, 1.0), mat4(-1.15, 0.36, 0), R.rochedo); q(B(1.02, 0.1, 1.08), mat4(-1.15, 0.72, 0), R.capimVivo); });
licao('cogumelo', (q, l) => { bloco(q, l, 3.3, 1.2); l.push(cogumelo(1.15, 4, [[R.lamela, R.lamela], [R.chapeu, R.chapeu], [R.lamela, R.lamela], [R.flBranca, R.flBranca]], mat4(0, 0, 0), null, { lados: 8, pintas: 6, forma: 2, cabo: [0.16, 0.12] })); });
licao('lago', (q, l) => { bloco(q, l, 3.3, 1.2, { tampo: R.gota, tufos: 0 }); q(B(3.36, 0.12, 0.1), mat4(0, -0.03, -0.6), R.capimVivo); for (const x of [-1.5, 1.45]) { q(C(0.03, 0.04, 0.6, 4), mat4(x, 0.3, -0.45), R.junco); q(C(0.05, 0.05, 0.16, 5), mat4(x, 0.56, -0.45), R.taboa); } q(C(0.24, 0.24, 0.05, 9), mat4(-1.1, 0.02, -0.3), R.lirio); });
licao('correio', (q, l) => { bloco(q, l, 3.3, 1.2); correio(q, 1.2, 0, -0.9, 0.95); });
licao('pote', (q, l) => { bloco(q, l, 3.3, 1.2); pote(q, 1.2, 0.02, 0, 0.23); });

// os lugares dos capítulos, cada um no seu bloco, girando devagar de um lado para o outro (9 fotos)
const NC = 9, lugar = (nome, f) => { monta(f); for (let k = 0; k < NC; k++) foto(nome + k, 156, 150, 25, -0.38 + (k / (NC - 1) - 0.5) * 1.0, 0.5, Y0, 100, 3); foto('mini-' + nome, 72, 66, 11.5, -0.38, 0.5, Y0, 46, 2); };
lugar('treino', (q, l) => { bloco(q, l, 3.7, 3.7, { tufos: 10 }); q(B(3.75, 0.02, 0.9), mat4(0, 0.01, 0.5), R.trilha);
  for (let i = 0; i < 8; i++) for (const [x, z] of [[-1.72 + i * 0.49, -1.72], [-1.72, -1.72 + i * 0.49]]) q(B(0.13, 0.6, 0.13), mat4(x, 0.3, z), R.cerca); q(B(3.6, 0.09, 0.05), mat4(0, 0.42, -1.72), R.cerca); q(B(0.05, 0.09, 3.6), mat4(-1.72, 0.42, 0), R.cerca);
  q(B(1.5, 1.0, 1.1), mat4(-0.55, 0.5, -0.85), R.tetoClaro); q(new THREE.CylinderGeometry(0.02, 1.15, 0.75, 4, 1), mat4(-0.55, 1.37, -0.85, PI / 4, 1, 1, 0.85), R.telhado); q(B(0.34, 0.62, 0.06), mat4(-0.55, 0.31, -0.28), R.tabua); for (const x of [-1.0, -0.1]) q(B(0.24, 0.24, 0.06), mat4(x, 0.62, -0.28), R.janela);
  q(C(0.04, 0.05, 2.1, 5), mat4(1.3, 1.05, -1.2), R.madeira); q(B(0.62, 0.36, 0.04), mat4(1.62, 1.88, -1.2), R.bandeira); correio(q, 1.25, 1.2, 0.5); q(B(0.5, 0.5, 0.5), mat4(-1.1, 0.25, 1.25, 0.3), R.tabua); });
lugar('vale', (q, l) => { bloco(q, l, 3.7, 3.7, { tufos: 14 }); for (let i = 0; i < 6; i++) q(B(0.75, 0.02, 0.7), mat4(-1.5 + i * 0.6, 0.012 + i * 0.001, 0.95 - Math.sin(i * 0.9) * 0.45, i), R.trilha);
  const p = []; const e = 0.36; montarCasa(p, col, { tipo: 'toca', x: X0, z: Z0 }, 0); for (const g of p) { g.translate(-X0, -Y0, -Z0); g.applyMatrix4(mat4(-0.5, 0, -0.7, 0.2, e)); l.push(g); }
  arvore(q, 1.25, -1.15, 1.15); arvore(q, -1.45, 1.35, 0.62); correio(q, 0.75, 0.3, 0.5, 0.85); for (const [x, z, c] of [[1.4, 0.9, R.flRosa], [1.1, 1.5, R.flAmarela], [-0.3, 1.5, R.flBranca], [0.4, 1.55, R.flRosa]]) q(D(0.1), mat4(x, 0.12, z), c); });
lugar('bosque', (q, l) => { bloco(q, l, 3.7, 3.7, { tampo: R.noiteCopa, lado: R.noiteTronco, tufos: 8 });
  for (const [x, z, r, h] of [[-0.75, -0.85, 0.36, 2.2], [1.2, -1.25, 0.26, 1.7], [1.45, 0.6, 0.18, 1.2]]) { q(C(r * 0.72, r, h, 7), mat4(x, h / 2, z), R.tronco); for (let k = 0; k < 4; k++) q(K(r * 0.5, r * 2.2, 4), mat4(x + Math.cos(k * 1.57 + 0.5) * r, r * 0.4, z + Math.sin(k * 1.57 + 0.5) * r, 0), R.tronco); q(D(r * 2.3), mat4(x, h + r, z, k(x)), R.musgo); q(D(r * 1.7), mat4(x + r * 1.6, h * 0.94, z + r, 1), R.copaViva); q(D(r * 1.5), mat4(x - r * 1.5, h, z + r * 0.8, 2), R.musgo); }
  function k(x) { return x; }
  q(C(0.05, 0.09, 1.3, 4), mat4(-0.15, 2.12, -0.45, -0.6, 1, 1, 1, 0, -1.5), R.tronco); q(C(0.02, 0.02, 0.9, 4), mat4(0.35, 1.7, -0.1), R.madeira); pote(q, 0.35, 0.8, -0.1, 0.24);
  for (const [x, z, e, c] of [[-1.35, 0.75, 0.95, 1], [0.55, 1.25, 0.6, 2], [-0.7, 1.45, 0.45, 3]]) l.push(cogumelo(e, c, [[R.lamela, R.lamela], [R.botao, R.botao], [R.lamela, R.lamela], [R.flBranca, R.flBranca]], mat4(x, 0, z), null, { forma: 0, cabo: [0.13, 0.09] })); });
lugar('pantano', (q, l) => { bloco(q, l, 3.7, 3.7, { tampo: R.leitoMolhado, lado: R.escuro, tufos: 0 });
  const raizes = (x, z, h, e) => { for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.3; q(C(0.035 * e, 0.05 * e, h * 1.25, 4), mat4(x + Math.cos(a) * 0.24 * e, h * 0.5, z + Math.sin(a) * 0.24 * e, 0, 1, 1, 1, -Math.sin(a) * 0.45 * -1 * -1, Math.cos(a) * 0.45), R.pedra); } q(C(0.13 * e, 0.17 * e, 1.0 * e, 6), mat4(x, h + 0.45 * e, z), R.pedra); q(D(0.62 * e), mat4(x, h + 1.15 * e, z, 0.3, 1, 0.62, 1), R.musgo); q(D(0.42 * e), mat4(x + 0.5 * e, h + 0.95 * e, z + 0.15, 1, 1, 0.6, 1), R.musgo); q(D(0.4 * e), mat4(x - 0.48 * e, h + 1.0 * e, z + 0.1, 2, 1, 0.6, 1), R.musgo); };
  raizes(-0.7, -0.75, 0.55, 1.15); raizes(1.2, -1.2, 0.4, 0.75);
  for (const [x, z, e] of [[1.2, 0.35, 0.36], [-1.45, 0.8, 0.26], [1.5, 1.3, 0.2]]) l.push(pedraFacetada(e, e * 1.3, 7, [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.musgo, R.musgo]], mat4(x, -0.03, z)));
  for (let i = 0; i < 4; i++) q(B(0.24, 0.07, 0.9), mat4(-0.42 + i * 0.27, 0.13, 1.2), R.tabua); for (const x of [-0.55, 0.52]) q(C(0.05, 0.05, 0.5, 5), mat4(x, 0.12, 1.62), R.tronco);
  for (const [x, z, r] of [[0.4, 0.2, 0.26], [-0.45, 0.35, 0.2], [0.1, -0.5, 0.17]]) q(C(r, r, 0.04, 8), mat4(x, 0.03, z), R.lirio); q(K(0.09, 0.2, 5), mat4(0.4, 0.13, 0.2), R.flRosa);
  for (const [x, z] of [[-1.6, -0.1], [-1.5, 0.1], [0.7, -1.6], [0.85, -1.55]]) { q(C(0.02, 0.03, 0.8, 4), mat4(x, 0.4, z), R.junco); q(C(0.045, 0.045, 0.2, 5), mat4(x, 0.75, z), R.taboa); } });

lugar('serra', (q, l) => { bloco(q, l, 3.7, 3.7, { tampo: R.capimVivo, lado: R.rochedoSombra, tufos: 9 });
  const pedra = (x, z, r, h, k) => l.push(pedraFacetada(r, h, k, [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.musgo, R.musgo]], mat4(x, -0.05, z)));
  q(B(3.5, 1.9, 1.15), mat4(0, 0.93, -1.2), R.rochedo); q(B(1.2, 0.75, 0.95), mat4(-1.1, 2.2, -1.28), R.rochedo); q(B(0.85, 1.25, 0.85), mat4(1.22, 2.35, -1.3, 0.12), R.rochedoClaro); q(B(3.6, 0.13, 1.25), mat4(0, 1.92, -1.2), R.capimVivo); q(B(1.28, 0.12, 1.03), mat4(-1.1, 2.6, -1.28), R.capimVivo); q(B(0.93, 0.12, 0.93), mat4(1.22, 3.0, -1.3, 0.12), R.musgo);
  q(B(0.8, 0.05, 1.3), mat4(0.1, 2.0, -1.2), R.gota); q(B(0.8, 2.0, 0.12), mat4(0.1, 0.98, -0.58), R.gota); for (const x of [-0.16, 0.12, 0.36]) q(B(0.07, 1.96, 0.14), mat4(x, 0.98, -0.57), R.flBranca);
  q(C(1.0, 1.0, 0.05, 11), mat4(0.1, 0.02, 0.25, 0, 1, 1, 0.8), R.gota); for (const [x, z, r] of [[-0.35, -0.3, 0.17], [0.1, -0.2, 0.2], [0.5, -0.32, 0.15]]) q(D(r), mat4(x, 0.08, z, x), R.flBranca); q(B(0.62, 0.05, 1.0), mat4(0.35, 0.015, 1.4, 0.2), R.gota);
  for (const [x, z, y] of [[1.5, 0.2, 0.62], [1.3, 0.85, 0.32]]) { q(C(0.36, 0.42, y, 8), mat4(x, y / 2, z), R.rochedo); q(C(0.27, 0.27, 0.04, 8), mat4(x, y + 0.01, z), R.gota); }
  pedra(-1.35, 0.1, 0.3, 0.55, 5); pedra(-1.05, 1.45, 0.2, 0.3, 8); for (const [x, z, h, i] of [[-1.62, -0.42, 0.75, 0.16], [-1.36, -0.36, 0.5, -0.2]]) q(K(0.11, h, 5), mat4(x, h / 2, z, 0, 1, 1, 1, 0, i), R.flRosa); correio(q, -0.75, 1.1, 0.4, 0.8); });
lugar('ninho', (q, l) => { bloco(q, l, 3.5, 3.5, { tampo: R.nuvemViva, lado: R.nuvemSeca, tufos: 0 });
  for (let k = 0; k < 18; k++) { const a = k * 0.349, u = Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))); q(new THREE.IcosahedronGeometry(0.34 + (k % 3) * 0.07, 1), mat4(Math.sin(a) / u * 1.6, -0.12, Math.cos(a) / u * 1.6, a), R.nuvemViva); }
  const COR = [R.tronco, R.madeira, R.tabua, R.cerca]; for (let k = 0; k < 22; k++) for (let c = 0; c < 4; c++) { const a = k * 0.2856 + c * 0.13, d = 1.12 + [0.02, 0.12, 0.05, 0.16][c]; q(C(0.055, 0.07, 0.75, 5), mat4(Math.sin(a) * d, 0.14 + c * 0.15, Math.cos(a) * d, a + PI / 2, 1, 1, 1, PI / 2 + ((k + c) % 3 - 1) * 0.2), COR[(k + c * 2) % 4]); }
  q(C(1.12, 1.12, 0.3, 14), mat4(0, 0.2, 0), R.palha); for (const a of [0.7, 2.4, 4.6]) q(new THREE.TorusGeometry(0.36, 0.035, 4, 9), mat4(Math.sin(a) * 1.2, 0.34, Math.cos(a) * 1.2, a + PI / 2), R.flVermelha);
  for (const [a, c] of [[0.1, R.gota], [1.4, R.flVermelha], [-1.1, R.lanterna], [3.1, R.gota]]) { q(B(0.4, 0.34, 0.05), mat4(Math.sin(a) * 1.36, 0.42, Math.cos(a) * 1.36, a, 1, 1, 1, 0.1, 0.15), R.flBranca); q(B(0.29, 0.23, 0.06), mat4(Math.sin(a) * 1.37, 0.42, Math.cos(a) * 1.37, a, 1, 1, 1, 0.1, 0.15), c); }
  for (let k = 0; k < 9; k++) { const a = k * 2.4, d = 0.24 * Math.sqrt(k); q(B(0.4, 0.05, 0.27), mat4(0.35 + Math.sin(a) * d, 0.42 + (9 - k) * 0.035, 0.1 + Math.cos(a) * d, a, 1, 1, 1, 0.12), R.flBranca); q(B(0.09, 0.07, 0.09), mat4(0.35 + Math.sin(a) * d, 0.43 + (9 - k) * 0.035, 0.1 + Math.cos(a) * d, a, 1, 1, 1, 0.12), R.flVermelha); }
  correio(q, -0.45, -0.3, 0.5, 1.25); });

// ── cartões de painel: a bolsa do carteiro, a mesa dos cocos, os sacos e o quadro de cada bilhete ──
const solto = (nome, w, h, k, a, e, pe, f, esfarela = 0) => { monta(f); foto(nome, w, h, k, a, e, Y0, pe, esfarela); };
const moedinha = (q, x, y, z, a = 0, e = 1, tomba = 0) => { q(C(0.1 * e, 0.1 * e, 0.04 * e, 9), mat4(x, y, z, a, 1, 1, 1, 0.3 * Math.sin(a * 3) + tomba, 0.22 * Math.cos(a * 2)), R.lanterna); q(C(0.055 * e, 0.055 * e, 0.052 * e, 7), mat4(x, y, z, a, 1, 1, 1, 0.3 * Math.sin(a * 3) + tomba, 0.22 * Math.cos(a * 2)), R.casco); };
for (const [n, m] of [[0, 9], [1, 20], [2, 38]]) solto('bolsa' + n, 200, 110, 60, -0.25, 0.42, 76, (q, l) => {
  bloco(q, l, 3.0, 1.35, { tufos: 10 }); q(D(0.13), mat4(-1.3, 0.05, 0.45), R.pedra); q(D(0.09), mat4(-1.12, 0.03, 0.55, 1), R.rochedoClaro);
  const x = -0.35; q(B(1.05, 0.52, 0.56), mat4(x, 0.27, 0), R.taboa); q(B(1.11, 0.08, 0.62), mat4(x, 0.05, 0), R.tronco); for (const t of [-1, 1]) { q(B(0.05, 0.1, 0.62), mat4(x + t * 0.53, 0.55, 0), R.casco); q(B(1.1, 0.1, 0.05), mat4(x, 0.55, t * 0.29), R.casco); } q(B(1.0, 0.03, 0.5), mat4(x, 0.5, 0), R.escuro);   // corpo, sola, boca aberta
  q(B(1.08, 0.5, 0.06), mat4(x, 0.78, -0.4, 0, 1, 1, 1, -0.38), R.tronco); q(B(0.96, 0.4, 0.03), mat4(x, 0.79, -0.36, 0, 1, 1, 1, -0.38), R.taboa);   // aba jogada para trás
  for (let k = 0; k < 9; k++) q(B(0.055, 0.02, 0.015), mat4(x - 0.44 + k * 0.11, 0.14, 0.285), R.palha); for (const t of [-0.47, 0.47]) for (let k = 0; k < 4; k++) q(B(0.02, 0.05, 0.015), mat4(x + t, 0.2 + k * 0.08, 0.285), R.palha);   // costura
  q(B(0.24, 0.2, 0.05), mat4(x, 0.36, 0.3), R.lanterna); q(B(0.12, 0.09, 0.02), mat4(x, 0.36, 0.33), R.escuro); q(B(0.34, 0.2, 0.012), mat4(x + 0.3, 0.3, 0.288, 0, 1, 1, 1, 0, 0.08), R.flBranca); q(B(0.05, 0.05, 0.016), mat4(x + 0.3, 0.3, 0.292), R.flVermelha);   // fivela e a carta costurada
  for (let k = 0; k < m; k++) { const a = k * 2.4, c = Math.sqrt((k + 0.5) / m); moedinha(q, x + Math.cos(a) * 0.42 * c, 0.53 + (1 - c) * 0.012 * m + 0.02 * (k % 3), Math.sin(a) * 0.19 * c, a); } if (n) moedinha(q, 0.38, 0.03, 0.42, 0.4); if (n > 1) moedinha(q, -1.05, 0.03, 0.3, 1.3); }, 3);
for (let k = 0; k < 8; k++) solto('moeda' + k, 24, 24, 78, k * PI / 8, 0.18, 12, (q) => { q(C(0.12, 0.12, 0.05, 11), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), R.lanterna); q(C(0.075, 0.075, 0.062, 9), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), R.casco); q(B(0.03, 0.08, 0.07), mat4(0, 0, 0), R.lanterna); });
solto('mesa', 330, 100, 70, 0, 0.5, 50, (q, l) => {
  for (let k = 0; k < 3; k++) q(B(4.2, 0.12, 0.44), mat4((k % 2) * 0.05, 0.02, -0.46 + k * 0.46), k % 2 ? R.madeira : R.cerca); for (const x of [-1.95, 1.95]) q(B(0.09, 0.03, 1.36), mat4(x, 0.09, 0), R.taboa); for (const x of [-1.95, 1.95]) for (const z of [-0.46, 0, 0.46]) q(C(0.025, 0.025, 0.05, 6), mat4(x, 0.11, z), R.pedra);
  q(B(4.0, 0.1, 0.05), mat4(0, -0.09, 0.66), R.taboa); for (let k = 0; k < 17; k++) q(K(0.13, 0.3, 3), mat4(-1.92 + k * 0.24, -0.22, 0.7, 0, 1, 1, 0.2, PI), k % 2 ? R.flVermelha : R.flBranca); });
const coco = (q, inteiro) => { q(new THREE.SphereGeometry(0.32, 10, 5, 0, 2 * PI, 0, PI / 2), mat4(0, 0, 0, 0.3, 1, 1.02, 1), R.tronco); q(C(0.325, 0.325, 0.05, 12), mat4(0, 0.02, 0), R.flBranca); q(C(0.332, 0.332, 0.02, 12), mat4(0, 0.055, 0), R.casco); for (let k = 0; k < 9; k++) { const a = k * 0.7, b = 0.5 + (k % 3) * 0.28; q(B(0.02, 0.13, 0.02), mat4(Math.sin(a) * Math.sin(b) * 0.33, Math.cos(b) * 0.33, Math.cos(a) * Math.sin(b) * 0.33, a, 1, 1, 1, b + 1.2), R.casco); } for (const [x, y] of [[-0.075, 0.2], [0.075, 0.2], [0, 0.12]]) q(D(0.032), mat4(x, y, Math.sqrt(0.33 ** 2 - x * x - y * y)), R.escuro); };
solto('coco0', 60, 50, 70, 0, 0.5, 34, (q) => coco(q)); solto('pedrinha', 26, 24, 70, 0.3, 0.5, 15, (q) => { q(new THREE.IcosahedronGeometry(0.105, 1), mat4(0, 0.09, 0), R.gota); q(B(0.03, 0.03, 0.02), mat4(-0.03, 0.15, 0.07), R.nuvemViva); });
const saco = (q, fita) => { q(new THREE.IcosahedronGeometry(0.25, 1), mat4(0, 0.2, 0, 0.3, 1, 0.86, 0.92), R.palha); q(C(0.075, 0.15, 0.12, 7), mat4(0, 0.42, 0), R.palha); q(C(0.15, 0.075, 0.1, 7), mat4(0, 0.52, 0), R.palha); q(C(0.092, 0.092, 0.045, 7), mat4(0, 0.47, 0), fita); q(B(0.19, 0.15, 0.02), mat4(0, 0.2, 0.225, 0, 1, 1, 1, -0.08), R.flBranca); q(B(0.05, 0.05, 0.026), mat4(0, 0.2, 0.228, 0, 1, 1, 1, -0.08, 0.785), R.flVermelha); q(B(0.17, 0.02, 0.12), mat4(0.03, 0.6, 0, 0.4, 1, 1, 1, 0, 1.2), R.flBranca); };
solto('saco', 30, 36, 46, -0.35, 0.3, 31, (q) => saco(q, R.flVermelha)); solto('sacoOuro', 30, 36, 46, -0.35, 0.3, 31, (q) => { saco(q, R.lanterna); moedinha(q, 0.2, 0.04, 0.2, 0.5, 0.7); });
solto('mata', 372, 120, 34, 0, 0.12, 112, (q) => { for (let k = 0; k < 15; k++) { const x = -5.6 + k * 0.8 + s() * 0.3, z = -1.6 + (k % 3) * 0.5, r = 0.11 + s() * 0.1; q(C(r * 0.8, r * 1.3, 3.4, 6), mat4(x, 1.5, z, k), R.noiteTronco); q(D(0.62 + s() * 0.3), mat4(x, 3.0 + s() * 0.3, z, k), R.noiteCopa); q(D(0.4 + s() * 0.3), mat4(x + 0.4, 0.1, z + 0.4, k * 2), R.noiteFolha ?? R.noiteCopa); } }, 0);
licao('redes', (q, l) => { bloco(q, l, 3.3, 1.2); for (const x of [-1.0, 1.0]) { q(C(0.07, 0.1, 1.15, 6), mat4(x, 0.55, -0.1), R.tronco); q(D(0.3), mat4(x, 1.2, -0.1, x), R.copaViva); } for (let k = 0; k < 9; k++) { const u = (k + 0.5) / 9 * 2 - 1; q(B(0.24, 0.05, 0.5), mat4(u * 0.93, 0.42 + u * u * 0.4, 0, 0, 1, 1, 1, 0, u * 0.75), k % 2 ? R.flVermelha : R.flBranca); } });
licao('colinas', (q, l) => { bloco(q, l, 3.3, 1.2, { tufos: 4 }); for (const [x, y, w] of [[0.55, 0.14, 1.9], [0.75, 0.4, 1.3], [0.95, 0.64, 0.8]]) { q(B(w, 0.28, 0.95), mat4(x, y, 0), R.terra); q(B(w + 0.05, 0.07, 1.0), mat4(x, y + 0.15, 0), R.capimVivo); } q(C(0.025, 0.03, 0.6, 5), mat4(1.2, 1.1, -0.1), R.madeira); q(B(0.3, 0.17, 0.03), mat4(1.06, 1.3, -0.1), R.flVermelha); });
licao('pedraolho', (q, l) => { bloco(q, l, 3.3, 1.2); l.push(pedraFacetada(0.42, 0.7, 7, [[R.rochedo, R.rochedo], [R.rochedoClaro, R.rochedoClaro], [R.rochedoSombra, R.rochedoSombra], [R.musgo, R.musgo]], mat4(0.9, -0.03, 0))); for (const x of [0.76, 1.02]) { q(D(0.1), mat4(x, 0.42, 0.38), R.flBranca); q(D(0.05), mat4(x - 0.03, 0.42, 0.47), R.escuro); } });
licao('palco', (q, l) => { bloco(q, l, 3.3, 1.2, { tufos: 0 }); q(B(2.2, 0.16, 0.95), mat4(0, 0.08, 0), R.madeira); q(B(2.3, 1.25, 0.06), mat4(0, 0.75, -0.42), R.escuro); for (const t of [-1, 1]) for (let k = 0; k < 3; k++) q(C(0.09, 0.12, 1.2, 6), mat4(t * (1.02 - k * 0.15), 0.72, -0.28 + k * 0.03), k % 2 ? R.botao : R.telhado); for (let k = 0; k < 9; k++) q(K(0.14, 0.26, 3), mat4(-1.0 + k * 0.25, 1.26, -0.22, 0, 1, 1, 0.3, PI), R.telhado); });
// os dois malandros: só eles, em cima do nada; quem desenha o chão é o cartão
if (atual) atual.visible = false; await carregarBases('./assets/');
const pose = (b, nome, w, h, a, e, pe, poses, k2 = 60) => { cena.add(b.mesh); b.mesh.frustumCulled = false; b.mesh.position.set(X0, Y0, Z0); poses.forEach((P, k) => { b.posar(P); foto(nome + k, w, h, k2, a, e, Y0, pe); }); cena.remove(b.mesh); };
pose(pindaiba(), 'pinda', 110, 110, 0.72, 0.42, 84, [{ olhar: [-0.2, -0.1] }, { corpo: [0.14, -0.15, 0, 0, 1], cabeca: [0.1, -0.12, 0.08], olhar: [-0.25, -0.2] }, { corpo: [0.26, -0.25, 0, 0, 0.98], cabeca: [0.12, -0.2, 0.12], bracoD: [0.25, 0, 0.1], boca: 0.35, olhar: [-0.25, -0.2] }, { pisca: 1 }]);
pose(pindaiba(), 'foge', 70, 60, -1.1, 0.25, 48, [{ corpo: [0.1, 0, 0, 0, 1.06], boca: 0.5, olhar: [0.25, 0] }, { corpo: [-0.12, 0, 0, 0, 0.92], cabeca: [0.15, 0, 0], olhar: [0.25, 0] }], 34);
pose(cocada(), 'cocada', 110, 110, 0, 0.3, 84, [{}, { cabeca: [0.12, 0.25, 0.08], olhar: [0.2, -0.2] }, { cabeca: [0.12, -0.25, -0.08], olhar: [-0.2, -0.2] }, { boca: 0.9, cabeca: [-0.12, 0, 0.1], bracoD: [-0.3, 0, 0.15] }, { boca: 0.5, cabeca: [0.2, 0, -0.14], pisca: 0.6, corpo: [0.08, 0, 0, 0, 0.95] }, { pisca: 1 }]);
window.__saida = saida; window.__pronto = true;
</script>`;

const srv = await servir(RAIZ), nav = await chromium.launch(), p = await nav.newPage(), erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall/.test(m.text())) erros.push(m.text().slice(0, 300)); });
await p.route('**/quadros.html', (r) => r.fulfill({ contentType: 'text/html', body: PAGINA })); await p.goto(srv.url + 'quadros.html');
try { await p.waitForFunction('window.__pronto', null, { timeout: 90000 }); } catch { console.error('não terminou', erros); await nav.close(); srv.fechar(); process.exit(1); }
const q = await p.evaluate(() => window.__saida); console.log('passo', await p.evaluate(() => [window.__passo, window.__gruda]), erros.slice(0, 4)); await nav.close(); srv.fechar();
// cada desenho é aparado e encaixado em prateleiras; a posição do pé (ox, oy) vai no quadros.js
const L = 512, itens = q.map((d) => { let x0 = d.w, x1 = -1, y0 = d.h, y1 = -1; d.px.forEach((c, i) => { if (c < 0) return; const x = i % d.w, y = (i / d.w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); if (x1 < 0) { console.error('vazio:', d.nome); x0 = y0 = x1 = y1 = 0; } return { ...d, x0, y0, l: x1 - x0 + 1, a: y1 - y0 + 1 }; });
let x = 0, y = 0, alto = 0; const pos = {}; for (const d of [...itens].sort((a, b) => b.a - a.a)) { if (x + d.l > L) { x = 0; y += alto + 1; alto = 0; } d.X = x; d.Y = y; x += d.l + 1; alto = Math.max(alto, d.a); pos[d.nome] = [d.X, d.Y, d.l, d.a, Math.round(d.w / 2) - d.x0, d.pe - d.y0]; }
const Hh = y + alto, PAL = ['000000', '1d2b53', '7e2553', '008751', 'ab5236', '5f574f', 'c2c3c7', 'fff1e8', 'ff004d', 'ffa300', 'ffec27', '00e436', '29adff', '83769c', 'ff77a8', 'ffccaa'], buf = Buffer.alloc(L * Hh, 16);
for (const d of itens) for (let j = 0; j < d.a; j++) for (let i = 0; i < d.l; i++) { const c = d.px[(j + d.y0) * d.w + i + d.x0]; if (c >= 0) buf[(d.Y + j) * L + d.X + i] = c; }
execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nim=Image.frombytes('P',(${L},${Hh}),sys.stdin.buffer.read())\nim.putpalette(bytes.fromhex('${PAL.join('')}ff00ff'))\nim.save(sys.argv[1],transparency=16,optimize=True,bits=5)`, SAI + '/quadros.png'], { input: buf });
writeFileSync((process.argv[2] ?? RAIZ + 'js') + '/quadros.js', `// gerado por tools/sapo/gravar-quadros.mjs: nome → [x, y, largura, altura, pé x, pé y] em assets/quadros.png\nwindow.__desenhos = ${JSON.stringify(pos)};\n`); console.log(itens.length, 'desenhos', L, Hh);
