// Folha de fotos da comida das míticas: node tools/sapo/fotos-comidas.mjs <raiz> <saida.png> [mítica]. Em cima os insetos (o de sempre e o novo), embaixo os 11 pratos.
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [raiz, saida, id = 'dragao'] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 3, salvo: { final: true, vidaVale: [1, 1, 1, 1], fase: 'fim', c2: { fase: 'fim' } } });
const url = await p.evaluate(async (id) => {
  const J = window.__jogo, M = window.__motor, R = M.renderer, { malhaDe } = await import('./js/comidas.js'); J.irParaJogo?.(); __quadros(30); J.est.skins[id] = 'teste'; J.divertido.vestir(id); __quadros(5);
  const tri = (g) => (g.index?.count ?? g.attributes.position.count) / 3, N = 200, casa = M.casa, L = [], Me = J.sapo.mochila.mola.children[0].constructor, V = J.sapo.corpo.position.constructor, b0 = J.divertido.comidas, um = (t) => [...J.bichos(), ...[]].find((b) => b.tipo === t);
  for (const t of ['mosca', 'libelula', 'borboleta', 'mariposa', 'besouro', 'joaninha']) { const b = um(t); L.push([t, b.m.userData.geo, b.m.material], [b0.nome(t, t).split(' (')[0], malhaDe(id, t), b.m.material]); }
  for (const d of Object.values(casa.info)) if (d.grupo === 'comida') L.push([d.nome, casa.geo(d.id), casa.prato.material]);
  const col = 6, c = document.createElement('canvas'); c.width = col * N; c.height = Math.ceil(L.length / col) * (N + 12); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#1d2b53'; g.fillRect(0, 0, c.width, c.height);
  const cam = M.camera.clone(), T = Math.min(R.domElement.width, R.domElement.height), est = new (M.cenaAtual().constructor)(); est.background = casa.previa.cena.background.clone().set('#5b8aa0').convertLinearToSRGB(); const m = new Me(L[0][1], L[0][2]); est.add(m);
  L.forEach(([nome, geo, mat], i) => { m.geometry = geo; m.material = mat; geo.computeBoundingBox(); const q = geo.boundingBox.getCenter(new V()), s = geo.boundingBox.getSize(new V()), r = i < 12 ? 0.62 : Math.max(s.x, s.y, s.z) * 1.9; cam.fov = 24; cam.aspect = 1; cam.near = 0.02; cam.updateProjectionMatrix(); cam.position.set(q.x + r * 0.9, q.y + r * 0.9, q.z + r * 1.6); cam.lookAt(q); cam.updateMatrixWorld();
    window.__desenhar = true; R.setRenderTarget(null); R.setScissorTest(false); const P = R.getPixelRatio(); R.setViewport(0, 0, T / P, T / P); R.render(est, cam); R.render(est, cam); window.__desenhar = false; const x = (i % col) * N, y = Math.floor(i / col) * (N + 12); g.drawImage(R.domElement, 0, R.domElement.height - T, T, T, x, y, N, N); window.__papel.texto(g, nome.toUpperCase().normalize('NFC'), x + 3, y + N + 3, 7); });
  window.__tris = L.slice(0, 12).map(([n, g]) => `${n} ${tri(g)}`);
  return c.toDataURL('image/png');
}, id);
console.log((await p.evaluate(() => __tris)).join(", ")); await writeFile(saida, Buffer.from(url.split(',')[1], 'base64')); console.log(erros.length ? erros.slice(0, 5) : 'sem erros', saida); await fechar();
