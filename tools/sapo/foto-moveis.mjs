// Folha de contato dos móveis, um por um, de frente e de três quartos:
//   node tools/sapo/foto-moveis.mjs <pasta do jogo> <saida.png>
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, tela: { width: 480, height: 480 }, dpr: 1 });
const im = await p.evaluate(async () => {
  const M = __motor, T = await import('./js/terreno.js'), S = T.SALA, ids = Object.keys(M.casa.info).filter((i) => M.casa.info[i].grupo === 'movel'), col = 6, l = 260;
  const cv = document.createElement('canvas'); cv.width = col * l; cv.height = Math.ceil(ids.length / col) * l; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  M.renderer.setClearColor?.(0x29adff, 1);
  ids.forEach((id, k) => {
    M.casa.montar([{ id, x: 0, z: 0, r: 0 }]); const d = M.casa.info[id], t = Math.max(d.max[0] - d.min[0], d.max[1] - d.min[1], d.max[2] - d.min[2]) * 0.5, cy = S.y + (d.max[1] + d.min[1]) * 0.25;
    M.camera.fov = 30; M.camera.updateProjectionMatrix(); const q = t * 2.6 + 0.4; M.camera.position.set(S.x + q * 0.5, cy + q * 0.45, S.z + q * 0.85); M.camera.lookAt(S.x, cy, S.z); M.camera.updateMatrixWorld();
    M.casa.sala.updateMatrixWorld(true); M.renderer.render(M.casa.sala, M.camera); const e = document.getElementById('tela'), s = Math.min(e.width, e.height); c.drawImage(e, (e.width - s) / 2, (e.height - s) / 2, s, s, (k % col) * l, Math.floor(k / col) * l, l - 4, l - 4);
  });
  return cv.toDataURL();
});
writeFileSync(saida, Buffer.from(im.split(',')[1], 'base64')); if (erros.length) console.log('ERROS', erros); await fechar();
