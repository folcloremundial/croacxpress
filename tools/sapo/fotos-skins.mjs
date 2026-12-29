// Folha de fotos das skins do catálogo, com o modelo do jogo: node tools/sapo/fotos-skins.mjs <raiz> <saida.png> [ids separados por vírgula, ou uma faixa] [px por foto] [modo]
// Cada skin sai de frente, de lado e de costas. modo: parado (padrão) ou ar (no meio do pulo).
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais = '', px = '150', modo = 'parado', grafico = '1'] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 3, salvo: { final: true, vidaVale: [1, 1, 1, 1], fase: 'fim', c2: { fase: 'fim' } }, opcoes: { grafico: +grafico, graficoAuto: false } });
const url = await p.evaluate(async ({ quais, N, modo }) => {
  const J = window.__jogo, { SKINS, daFaixa, FAIXAS } = await import('./js/catalogo.js'), M = window.__motor, s = J.sapo, R = M.renderer; J.irParaJogo?.(); __quadros(30);
  const ids = !quais ? Object.keys(SKINS) : FAIXAS[quais] ? daFaixa(quais) : quais.split(','), col = Math.min(ids.length, 7), c = document.createElement('canvas'); c.width = col * N; c.height = Math.ceil(ids.length / col) * (N * 3 + 12); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1d2b53'; g.fillRect(0, 0, c.width, c.height);
  s.colocar(-6, 52); __quadros(60); const cam = M.camera.clone(), T = Math.min(R.domElement.width, R.domElement.height), V = s.corpo.position.constructor, pai = s.corpo.parent, est = new (M.cenaAtual().constructor)(); est.background = M.casa.previa.cena.background.clone().set('#5b8aa0').convertLinearToSRGB();   // estúdio liso, só o sapo
  for (const [i, id] of ids.entries()) {
    J.est.skins[id] = 'teste'; J.divertido.vestir(id); J.est.falas.length = 0; __quadros(50); if (modo === 'ar') { s.eventos.length = 0; s.vy = 7; s.vy0 = 7; s.alto = true; s.estado = 'ar'; s.y += 0.1; __quadros(14); }
    const x = (i % col) * N, y = Math.floor(i / col) * (N * 3 + 12), f = new V().setFromMatrixPosition(s.corpo.matrixWorld);
    for (const [k, a] of [[0, 0.55], [1, 1.57], [2, 2.6]]) { const r = s.rumo + a; cam.fov = 24; cam.aspect = 1; cam.near = 0.1; cam.updateProjectionMatrix(); cam.position.set(f.x + Math.sin(r) * 2.9, f.y + 1.15, f.z + Math.cos(r) * 2.9); cam.lookAt(f.x, f.y + 0.42, f.z); cam.updateMatrixWorld();
      const pernas = pai.getObjectByName('pernasSapo'); est.add(s.corpo, pernas); window.__desenhar = true; R.setRenderTarget(null); R.setScissorTest(false); const P = R.getPixelRatio(); R.setViewport(0, 0, T / P, T / P); R.render(est, cam); R.render(est, cam); window.__desenhar = false; pai.add(s.corpo, pernas); g.drawImage(R.domElement, 0, R.domElement.height - T, T, T, x, y + k * N, N, N); }
    window.__papel.texto(g, id, x + 3, y + N * 3 + 3, 7); R.setViewport(0, 0, R.domElement.width / R.getPixelRatio(), R.domElement.height / R.getPixelRatio());
  }
  return c.toDataURL('image/png');
}, { quais, N: +px, modo });
await writeFile(saida, Buffer.from(url.split(',')[1], 'base64')); console.log(erros.length ? erros.slice(0, 5) : 'sem erros', saida); await fechar();
