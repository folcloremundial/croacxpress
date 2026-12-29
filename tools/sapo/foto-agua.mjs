// Fotos do sapo na água (lagoinha do treino, lagoa e riacho do vale), sempre no mesmo quadro: node tools/sapo/foto-agua.mjs <pasta> <prefixo de saída>
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais = 'treino,perto,vale'] = process.argv.slice(2);
// nome, x, z, rumo, câmera em volta do sapo, altura, distância, quadros nadando (0 = boiando)
const CENAS = {
  treino: [['lagoinha-boiando', -407.2, -1.6, 2.2, 0.9, 0.42, 3.2, 0], ['lagoinha-nadando', -409.6, -3.6, 0.8, 2.6, 0.5, 3.4, 62]],
  perto: [['perto-boiando', -408.6, -1.4, 2.4, 1.1, 0.35, 1.9, 0], ['perto-nadando', -409.6, -3.8, 0.3, 2.4, 0.5, 2.1, 50]],
  vale: [['lagoa-nadando', 4, 27, 0.9, 2.5, 0.42, 3.6, 95], ['lagoa-perfil', 5, 30, 2.4, 1.5, 0.22, 2.8, 70], ['margem', 1, 33.5, -0.9, 0.6, 0.55, 5.2, 0], ['riacho', null, 0, 0, 0.5, 0.5, 3.8, 45]],
};
await Promise.all(quais.split(',').map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, salvo: area === 'vale' ? { fase: 'fim', final: true } : {} });
  for (const [nome, x, z, rumo, giro, pitch, dist, n] of CENAS[area]) {
    const info = await p.evaluate(([area, x, z, rumo, giro, pitch, dist, n]) => {
      const { sapo, cam, est, controle, patio } = __jogo; est.falas = []; controle.teclas.clear(); __semear(5); window.__pular = true;
      if (area !== 'vale') { est.fase = 'tutorial'; est.zona = 'patio'; patio.cena.add(sapo.corpo); }
      if (area === 'vale' && !window.__cheio) { window.__cheio = true; est.vidaAlvo = [1, 1, 1, 1, 0]; for (let k = 0; k < 6000; k++) __ag.passo(1 / 60); }
      if (x === null) { let m = 0; for (let zz = -20; zz < 14; zz += 0.5) for (let xx = -20; xx < 15; xx += 0.5) { const d = __ag.profundidade(xx, zz); if (d > m) { m = d; x = xx; z = zz; } } const v = __ag.velocidade(x, z); rumo = Math.atan2(-v.x, -v.z); }
      sapo.colocar(x, z); sapo.vx = sapo.vz = sapo.vy = 0; sapo.rumo = sapo.rumoAlvo = rumo; cam.dist = dist;
      const passo = (q) => { for (let i = 0; i < q; i++) { est.falas = []; est.aviso = null; est.trans = null; cam.yaw = rumo + Math.PI; cam.pitch = pitch; __quadros(1); } };
      passo(70); if (n) { controle.teclas.add('c'); passo(n); controle.teclas.clear(); }
      cam.yaw = rumo + giro; cam.pitch = pitch; cam.dAt = dist; cam.alvo.set(sapo.x, sapo.y + 0.3, sapo.z); __quadros(1); cam.yaw = rumo + giro; cam.pitch = pitch;
      window.__pular = false; return { nadando: sapo.nadando, prof: +(area === 'vale' ? __ag.profundidade(sapo.x, sapo.z) : 0).toFixed(2), x: +sapo.x.toFixed(1), z: +sapo.z.toFixed(1) };
    }, [area, x, z, rumo, giro, pitch, dist, n]);
    const im = await p.evaluate(() => { __quadros(1); return document.getElementById('tela').toDataURL(); });
    writeFileSync(`${saida}${nome}.png`, Buffer.from(im.split(',')[1], 'base64')); console.log(nome, JSON.stringify(info));
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}));
