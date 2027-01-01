// Folha do sapo carteiro, com o modelo e as luzes do jogo: node tools/sapo/folha-sapo.mjs <raiz> <saida.png> [px por foto] [skin] [chapéu]
// Frente, 3/4, lado, costas, 3/4 de costas e de cima; embaixo, do tamanho que aparece no celular. Conta os triângulos do sapo.
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [raiz, saida, px = '300', skin = '', chapeu = 'quepe'] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 3, salvo: { final: true, vidaVale: [1, 1, 1, 1], fase: 'fim', c2: { fase: 'fim' } }, opcoes: { grafico: 1, graficoAuto: false } });
const [url, tri] = await p.evaluate(({ N, skin, chapeu }) => {
  const J = window.__jogo, M = window.__motor, s = J.sapo, R = M.renderer; J.irParaJogo?.(); __quadros(30); s.colocar(-6, 52);
  if (skin) { J.est.skins[skin] = 'teste'; J.divertido.vestir(skin); } s.vestir(chapeu === 'nada' ? null : chapeu); J.est.falas.length = 0; __quadros(60);
  const cam = M.camera.clone(), T = Math.min(R.domElement.width, R.domElement.height), pai = s.corpo.parent, est = new (M.cenaAtual().constructor)(); est.background = M.casa.previa.cena.background.clone().set('#5b8aa0').convertLinearToSRGB();
  const c = document.createElement('canvas'); c.width = N * 3; c.height = N * 2 + 110; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#5b8aa0'; g.fillRect(0, 0, c.width, c.height);
  const f = new s.corpo.position.constructor().setFromMatrixPosition(s.corpo.matrixWorld), pernas = pai.getObjectByName('pernasSapo');
  const V = [[0, 0.5], [0.6, 0.6], [1.57, 0.45], [3.14, 0.9], [2.45, 0.8], [3.14, 2.6]];
  V.forEach(([a, alt], i) => { const r = s.rumo + a, d = alt > 2 ? 0.6 : 2.3; cam.fov = 24; cam.aspect = 1; cam.near = 0.1; cam.updateProjectionMatrix(); cam.position.set(f.x + Math.sin(r) * d, f.y + 0.28 + alt, f.z + Math.cos(r) * d); cam.lookAt(f.x, f.y + 0.3, f.z); cam.updateMatrixWorld();
    est.add(s.corpo, pernas); window.__desenhar = true; R.setRenderTarget(null); R.setScissorTest(false); const P = R.getPixelRatio(); R.setViewport(0, 0, T / P, T / P); R.render(est, cam); R.render(est, cam); window.__desenhar = false; pai.add(s.corpo, pernas);
    g.drawImage(R.domElement, 0, R.domElement.height - T, T, T, (i % 3) * N, Math.floor(i / 3) * N, N, N); g.drawImage(R.domElement, 0, R.domElement.height - T, T, T, 10 + i * 100, N * 2 + 8, 90, 90); });
  let n = 0; const partes = {}; for (const r of [s.corpo, pernas]) r.traverseVisible((o) => { if (!o.isMesh) return; const q = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; n += q; const k = o.userData.nome ?? o.name ?? '?'; partes[k] = (partes[k] ?? 0) + q; });
  return [c.toDataURL('image/png'), [n, partes]];
}, { N: +px, skin, chapeu });
await writeFile(saida, Buffer.from(url.split(',')[1], 'base64')); console.log('triângulos do sapo:', JSON.stringify(tri), erros.length ? erros.slice(0, 4) : 'sem erros'); await fechar();
