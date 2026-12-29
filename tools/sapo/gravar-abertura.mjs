// Grava as duas imagens da tela de abertura: sapo/assets/abertura-logo.png (o logo do jogo, de logo.js) e sapo/assets/abertura.png
// (o sapo pulando, a caixa de correio e as taboas da margem à noite). Nada é desenhado à mão: tudo sai do logo e dos modelos do jogo.
//   node tools/sapo/gravar-abertura.mjs [pasta do jogo] [pasta de saída]
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { servir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = process.argv[2] ?? new URL('../../sapo/', import.meta.url).pathname, SAI = process.argv[3] ?? RAIZ + '/assets';
const PAGINA = `<!DOCTYPE html><script src="js/quadros.js"></script><script src="js/papel.js"></script><script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script><script type="module">
import * as THREE from 'three'; import { criarLogo } from './js/logo.js'; import { uniformes, materialMundo } from './js/material.js'; import { peca, juntar, mat4, rng } from './js/geo.js'; import { altura } from './js/terreno.js'; import { taboaParada } from './js/taboas.js'; import { touceira } from './js/natureza.js'; import { R } from './js/material.js';
const P = window.__papel, PAL = P.PAL.map((c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16))), tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
const indices = (g, w, h) => { const d = g.getImageData(0, 0, w, h).data, o = []; for (let i = 0; i < w * h; i++) { if (d[i * 4 + 3] < 128) { o.push(16); continue; } let m = 1e9, q = 0; PAL.forEach((p, j) => { const v = (p[0] - d[i * 4]) ** 2 + (p[1] - d[i * 4 + 1]) ** 2 + (p[2] - d[i * 4 + 2]) ** 2; if (v < m) { m = v; q = j; } }); o.push(q); } return o; };
{ const [, g] = tela(236, 84); criarLogo(214).desenhar(g, 111, 57); window.__logo = { w: 236, h: 84, px: indices(g, 236, 84) }; }
const [, g] = tela(224, 132); await new Promise((r) => { const i = new Image(); i.onload = r; i.src = 'assets/quadros.png'; }); await new Promise((r) => setTimeout(r, 300));
['agacha0', 'pula0', 'pula1', 'pula2', 'lado0'].forEach((n, k) => { g.save(); g.beginPath(); g.rect(k * 40, 0, 40, 32); g.clip(); P.quadro(g, n, k * 40 + 20, 23); g.restore(); });   // o pé cai em (20, 23) de cada quadro
{ const q = window.__desenhos.correio, im = new Image(); await new Promise((r) => { im.onload = r; im.src = 'assets/quadros.png'; }); g.drawImage(im, q[0] + 85, q[1], 24, 32, 200, 0, 24, 32); }
// as taboas do brejo no escuro: o modelo do jogo, com as cores caindo para o preto
const [X0, Z0] = [-397, 6], Y0 = altura(X0, Z0), W = 112, H = 96, r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setClearColor(0, 0); r.setSize(W, H, false);
uniformes.vida.value = [1, 1, 1, 1, 1]; uniformes.sombra.value.w = -99; const cena = new THREE.Scene(), l = [], q = (geo, m, a, b = a) => l.push(peca(geo, m, a, b)), s = rng(11);
for (let k = 0; k < 8; k++) { const u = k / 7, x = -1.5 + u * 2.5 + s() * 0.12, h = 1.75 - u * 1.15 + s() * 0.2; taboaParada(q, mat4(x, 0, (k % 3) * 0.2, 0, 1.5, 1, 1.5, 0.03, (s() - 0.4) * -0.12), h, { e: 0.85 }); }
const mat = materialMundo(), poe = (g, x, z, e, a = 0) => { const m = new THREE.Mesh(g, mat); m.position.set(X0 + x, Y0, Z0 + z); m.rotation.y = a; m.scale.setScalar(e); m.frustumCulled = false; cena.add(m); };
for (let k = 0; k < 9; k++) poe(touceira([[0.6 + k, 0.04, 1.15, 0.045, 0.36], [2.7 + k, 0.05, 0.9, 0.045, 0.5], [4.4 + k, 0.05, 1.05, 0.04, 0.44], [5.6 + k, 0.05, 0.7, 0.04, 0.62]], [R.capimPe, R.capimPe], [R.capimPonta, R.capimVivo], [R.capimMeio, R.capimMeio]), -1.5 + k * 0.32, 0.4 + (k % 2) * 0.3, 1.25 - k * 0.09, k);
poe(juntar(l), 0, 0, 1);
const K = 34, cam = new THREE.OrthographicCamera(-W / 2 / K, W / 2 / K, H / 2 / K, -H / 2 / K, 0.1, 60); cam.position.set(X0, Y0 + H / 2 / K - 0.05, Z0 + 20); cam.lookAt(X0, Y0 + H / 2 / K - 0.05, Z0); cam.updateMatrixWorld(); uniformes.projCam?.value.copy(cam.projectionMatrix); r.render(cena, cam); g.drawImage(r.domElement, 0, 36);
const px = indices(g, 224, 132), NOITE = { 11: 3, 3: 0, 10: 3, 4: 2, 2: 0, 9: 4, 15: 4, 13: 0, 5: 0, 6: 5, 7: 5, 1: 0 }; for (let i = 36 * 224; i < px.length; i++) px[i] = NOITE[px[i]] ?? px[i];
window.__pecas = { w: 224, h: 132, px }; window.__pronto = true;
</script>`;
const srv = await servir(RAIZ), nav = await chromium.launch(), p = await nav.newPage(); p.on('pageerror', (e) => console.error(String(e)));
await p.route('**/abertura.html', (r) => r.fulfill({ contentType: 'text/html', body: PAGINA })); await p.goto(srv.url + 'abertura.html'); await p.waitForFunction('window.__pronto', null, { timeout: 50000 });
const PAL = '0000001d2b537e2553008751ab52365f574fc2c3c7fff1e8ff004dffa300ffec2700e43629adff83769cff77a8ffccaaff00ff';
for (const [n, q] of [['abertura-logo', await p.evaluate(() => __logo)], ['abertura', await p.evaluate(() => __pecas)]]) execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nim=Image.frombytes('P',(${q.w},${q.h}),sys.stdin.buffer.read())\nim.putpalette(bytes.fromhex('${PAL}'))\nim.save(sys.argv[1],transparency=16,optimize=True)`, `${SAI}/${n}.png`], { input: Buffer.from(q.px) });
await nav.close(); srv.fechar(); process.exit();
