// Figuras da wiki e das páginas do site (site/img/), feitas com os modelos e as artes do próprio jogo:
//   node tools/sapo/fotos-site.mjs <pasta do jogo> <pasta de saída> [retratos,peixes,roupas,lugares]
// retratos: cada morador sozinho, fundo transparente. peixes: a figura do álbum. roupas: o sapo com cada roupa. lugares: quadros da zona pedida, para escolher.
// capitulo-3 e capitulo-4 saíram de lugares; capitulo-5 e capitulo-6, da câmera livre de estudio-fotos.mjs. No site as figuras têm no máximo 64 cores e vão em WebP sem perda (site/img/*.webp).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz = '.', saida = 'site/img', quais = 'retratos,peixes,roupas,lugares', zonas = 'pantano,serra'] = process.argv.slice(2), faz = quais.split(',');
mkdirSync(saida, { recursive: true });
const grava = (r) => { for (const k in r) { if (r[k]?.startsWith?.('data:')) writeFileSync(`${saida}/${k}.png`, Buffer.from(r[k].split(',')[1], 'base64')); else console.log(k, r[k]); } };
const SALVO = { fase: 'fim', final: true, vidaVale: [1, 1, 1, 1], tutFeito: 2, ventosas: true, vida: 3, fome: 95, c2: { fase: 'fim' }, ceu: { h: 10, d: 2, c: 'limpo', r: 300 } };

if (faz.includes('retratos') || faz.includes('peixes')) {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 320, height: 240 }, dpr: 1, salvo: SALVO });
  if (faz.includes('peixes')) grava(await p.evaluate(async () => { const { PEIXES } = await import('./js/pesca.js'), { figuraPeixe } = await import('./js/peixes-arte.js'), o = {}; for (const id in PEIXES) o[`peixe-${id}`] = figuraPeixe(id).toDataURL('image/png'); return o; }));
  if (faz.includes('retratos')) grava(await p.evaluate(async () => {
    const THREE = await import('three'), I = (f) => import(`./js/${f}.js`), P = await I('pantano-moradores'), S = await I('serra-moradores'), N = await I('ninho-moradores'), V = await I('vizinhos-novos'), { uniformes } = await I('material');
    await P.carregarBases('./assets/'); await S.carregarSerra('./assets/'); window.__desenhar = true; __jogo.irBosque(true); __quadros(60);
    const W = 144, o = {}, ren = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); ren.setClearColor(0, 0); ren.setSize(W, W, false); ren.setPixelRatio(1); uniformes.corteAgua.value = -9999;
    const foto = (id, g, giro = 0.55, solto) => { const cena = new THREE.Scene(); g.traverse((m) => { m.frustumCulled = false; m.visible = true; }); cena.add(g); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g, true), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), R = Math.max(s.y, Math.hypot(s.x, s.z) * 0.8) * 0.56;
      const cam = new THREE.PerspectiveCamera(24, 1, 0.05, 80), a = 0.14, d = R / Math.tan(0.2094); cam.position.set(c.x + Math.sin(giro) * Math.cos(a) * d, c.y + Math.sin(a) * d, c.z + Math.cos(giro) * Math.cos(a) * d); cam.lookAt(c); ren.render(cena, cam); o[`retrato-${id}`] = ren.domElement.toDataURL('image/png'); };
    const um = (id, f, giro) => { try { const q = f(), g = new THREE.Group(); q.posar?.({}); g.add(q.mesh); foto(id, g, giro); } catch (e) { o['erro-' + id] = e.message; } };
    for (const k of ['maestro', 'cururu', 'rita', 'pim', 'ladislau', 'jaca', 'girinos']) um(k, () => P[k]());
    for (const k of ['alva', 'lala', 'zum', 'nina', 'bento', 'eco']) um(k, () => S[k](0, k === 'zum' ? false : undefined));
    for (const k of ['cegonha', 'urbano', 'ventinho', 'teca']) um(k, () => (k === 'cegonha' ? N.cegonha(0, 1, true) : N[k](0)));
    for (const k of ['nena', 'tonico', 'zuzu', 'sapao', 'pipoca', 'lara', 'otto']) um(k, () => V[k](0));
    const B = __motor.bosque.npcs; for (const k in B) try { const g = B[k].g.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); foto(k, g); } catch (e) { o['erro-' + k] = e.message; }
    const L = await I('vale-moradores'); for (const k of ['tatu', 'tartaruga', 'coruja', 'grilo']) um(k, () => L[k](0));
    return o;
  }));
  if (erros.length) console.log('ERROS', erros.slice(0, 4)); await fechar();
}

if (faz.includes('roupas')) {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 3, tela: { width: 640, height: 640 }, salvo: SALVO, opcoes: { grafico: 1, graficoAuto: false } });
  grava(await p.evaluate(async () => {
    const J = __jogo, M = __motor, s = J.sapo, R = M.renderer, { SKINS } = await import('./js/catalogo.js'), THREE = await import('three'), o = {}; J.irParaJogo?.(); __quadros(30); s.colocar(-6, 52); __quadros(60);
    const W = 144, cam = new THREE.PerspectiveCamera(24, 1, 0.1, 60), pai = s.corpo.parent, est = new THREE.Scene(), rt = new THREE.WebGLRenderTarget(W, W), px = new Uint8Array(W * W * 4), cor = new THREE.Color();
    for (const id of Object.keys(SKINS)) {
      J.est.skins[id] = 'teste'; J.divertido.vestir(id); J.est.falas.length = 0; __quadros(50); const f = new THREE.Vector3().setFromMatrixPosition(s.corpo.matrixWorld), r = s.rumo + 0.55;
      cam.position.set(f.x + Math.sin(r) * 2.75, f.y + 1.1, f.z + Math.cos(r) * 2.75); cam.lookAt(f.x, f.y + 0.36, f.z); cam.updateMatrixWorld(); const pernas = pai.getObjectByName('pernasSapo'); est.add(s.corpo, pernas);
      window.__desenhar = true; R.getClearColor(cor); const al = R.getClearAlpha(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(est, cam); R.render(est, cam); R.readRenderTargetPixels(rt, 0, 0, W, W, px); R.setRenderTarget(null); R.setClearColor(cor, al); window.__desenhar = false; pai.add(s.corpo, pernas);
      const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), im = g.createImageData(W, W); for (let y = 0; y < W; y++) for (let x = 0; x < W * 4; x++) im.data[(W - 1 - y) * W * 4 + x] = px[y * W * 4 + x]; g.putImageData(im, 0, 0); o[`roupa-${id}`] = c.toDataURL('image/png');
    }
    return o;
  }));
  if (erros.length) console.log('ERROS', erros.slice(0, 4)); await fechar();
}

if (faz.includes('lugares')) {   // um quadro de cada capítulo do Passe, com a câmera do jogo, sem botões
  const COROADO = JSON.parse(readFileSync(new URL('./saves-antigos/11-lago-coroado.json', import.meta.url), 'utf8'));   // o mundo inteiro aberto
  for (const zona of zonas.split(',')) {
    const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 640, height: 360 }, salvo: COROADO, opcoes: { grafico: 2, graficoAuto: false } });
    grava(await p.evaluate(async (zona) => {
      const J = __jogo, espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); J.irParaJogo?.(); __quadros(60); if (zona === 'pantano') J.irPantano(); if (zona === 'serra') await J.irSerra();
      for (let k = 0; k < 2500 && (J.est.zona !== zona || J.est.trans || J.est.montando); k++) { __quadros(1); J.est.falas.length = 0; await espera(); }
      const o = {}; for (let v = 0; v < 4; v++) { J.cam.yaw += 1.57; for (let k = 0; k < 40; k++) { __quadros(1); J.est.falas.length = 0; J.est.aviso = null; } window.__desenhar = true; __motor.renderer.render(__motor.cenaAtual(), __motor.camera); __quadros(1); o[`${zona}-${v}`] = document.getElementById('tela').toDataURL('image/png'); window.__desenhar = false; }
      o['nota-' + zona] = [J.est.zona, J.sapo.x | 0, J.sapo.z | 0].join(' '); return o; }, zona));
    if (erros.length) console.log('ERROS', zona, erros.slice(0, 3)); await fechar();
  }
}
