// Fotos das pernas do sapo, sempre no mesmo quadro: sentado, pulo e nado, no estúdio (recorte de perto) e no jogo.
//   node tools/sapo/foto-pernas.mjs <pasta do jogo> <prefixo de saída> [estudio,jogo]
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { servir, abrir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [raiz, saida, quais = 'estudio,jogo'] = process.argv.slice(2);
// nome, modo do estúdio, câmera (rad em volta do sapo), altura da câmera, distância, condição do quadro
const CENAS = [
  ['sentado', 'parado', 2.36, 0.75, 1.75, () => true], ['sentado-frente', 'parado', 0.6, 0.6, 1.75, () => true], ['sentado-cima', 'parado', 3.0, 1.7, 1.2, () => true],
  ['impulso', 'pulo', 1.75, 0.25, 2.3, (s) => s.estado === 'ar' && s.t > 0.09], ['pulo-alto', 'alto', 2.0, -0.35, 2.2, (s) => s.estado === 'ar' && s.t > 0.2], ['pouso', 'pulo', 1.75, 0.3, 2.0, (s) => s.estado === 'ar' && s.vy < -2.2],
  ['nado-chute', 'nado', 2.5, 2.1, 1.9, (s) => s.nado?.fase === 'SWIM_GLIDE' && s.nado.t > 0.08], ['nado-recolhe', 'nado', 2.5, 2.1, 1.9, (s) => s.nado?.fase === 'SWIM_GATHER' && s.nado.t > 0.28],
];
async function estudio() {
  const srv = await servir(raiz), nav = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const p = await nav.newPage({ viewport: { width: 760, height: 520 } });
  p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('ERRO', m.text().slice(0, 300)));
  // a câmera do estúdio é uma só: nas fotos ela obedece a window.__cam (só na bancada)
  await p.route('**/js/estudio.js', async (r) => { const q = await r.fetch(); r.fulfill({ response: q, body: (await q.text()).replace('renderer.render(cena, camera);', 'if (window.__cam) window.__cam(camera, sapo); renderer.render(cena, camera);').replace('new THREE.WebGLRenderer({ canvas,', 'new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true,') }); });
  for (const [nome, modo, a, alt, d, cond] of CENAS) {
    await p.goto(`${srv.url}estudio.html?modo=${modo}&pausa=1`); await p.waitForFunction(() => window.__avancar, null, { timeout: 30000 });
    const im = await p.evaluate(([a, alt, d, cond]) => {
      const c = eval(cond), s = window.__sapo; window.__cam = (k) => { const y = s.y + 0.22; k.position.set(s.x + Math.sin(a) * d, y + alt, s.z + Math.cos(a) * d); k.lookAt(s.x, y, s.z - (s.nadando ? 0.42 : 0)); k.updateMatrixWorld(); };
      window.__avancar(1.6); for (let i = 0; i < 500 && !c(s); i++) window.__avancar(1 / 120); window.__avancar(1 / 120);
      return document.getElementById('tela').toDataURL();
    }, [a, alt, d, String(cond)]);
    writeFileSync(`${saida}${nome}.png`, Buffer.from(im.split(',')[1], 'base64'));
  }
  await nav.close(); srv.fechar();
}
async function jogo() {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true });
  for (const [nome, x, z, rumo, giro, pitch, dist, tipo] of [['jogo-terra', -400, 4, 2.2, 2.4, 0.4, 1.9, 'terra'], ['jogo-pulo', -400, 4, 2.2, 2.0, 0.12, 2.4, 'pulo'], ['jogo-agua', -409.6, -3.8, 0.3, 2.4, 0.6, 2.1, 'agua']]) {
    await p.evaluate(([x, z, rumo, giro, pitch, dist, tipo]) => {
      const { sapo, cam, est, controle, patio } = __jogo; est.fase = 'tutorial'; est.zona = 'patio'; patio.cena.add(sapo.corpo); controle.teclas.clear(); __semear(5); window.__pular = true;
      sapo.colocar(x, z); sapo.vx = sapo.vz = sapo.vy = 0; sapo.rumo = sapo.rumoAlvo = rumo; cam.dist = dist;
      const passo = (q, ate) => { for (let i = 0; i < q && !ate?.(); i++) { est.falas = []; est.aviso = null; est.trans = null; cam.yaw = rumo + Math.PI; cam.pitch = pitch; __quadros(1); } };
      passo(70); if (tipo === 'agua') { controle.teclas.add('c'); passo(50); controle.teclas.clear(); }
      if (tipo === 'pulo') { controle.teclas.add('c'); sapo.pular(Math.sin(rumo), Math.cos(rumo), 0.4); passo(60, () => sapo.estado === 'ar' && sapo.t > 0.12); controle.teclas.clear(); }
      cam.yaw = rumo + giro; cam.pitch = pitch; cam.dAt = dist; cam.alvo.set(sapo.x, sapo.y + 0.3, sapo.z); __quadros(1); cam.yaw = rumo + giro; cam.pitch = pitch; window.__pular = false;
    }, [x, z, rumo, giro, pitch, dist, tipo]);
    const im = await p.evaluate(() => { __quadros(1); return document.getElementById('tela').toDataURL(); });
    writeFileSync(`${saida}${nome}.png`, Buffer.from(im.split(',')[1], 'base64'));
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}
await Promise.all(quais.split(',').map((q) => (q === 'jogo' ? jogo() : estudio())));
