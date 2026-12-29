// Fotos do chão e das plantas (vale vivo, vale seco e bosque), sempre no mesmo quadro:
//   node tools/sapo/foto-terreno.mjs <pasta do jogo> <prefixo de saída> [vale,seco,bosque] [nomes]
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais = 'vale,seco,bosque', so] = process.argv.slice(2);
// nome, ponto (x, z ou "tipo:índice" de um objeto), afastamento dele, rumo do sapo, câmera em volta, altura, distância
const CENAS = {
  vale: [['trilha', -4.5, 17.5, 0, 2.6, 2.7, 0.42, 4.2], ['sol', 10, 5, 0, 2.2, 1.2, 0.5, 2.8], ['grama-alta', 'capim:1', 0, 1.9, 0.6, 2.9, 0.4, 4.6], ['pedras', 'pedra:3', 0, 1.9, 2.6, 2.4, 0.42, 4],
    ['cogumelos', 'toco:4', 0, 1.2, 0.8, 0.5, 0.45, 3], ['lagoa', -5.6, 27, 0, 0.9, 0.2, 0.4, 5], ['riacho', -4.6, 8.2, 0, 2, 2.3, 0.5, 5], ['barranco', -14, -24, 0, 0.4, 2.8, 0.35, 5], ['trampolim', 'trampolim:4', 0, 2.4, 2.8, 2.2, 0.35, 4.6]],
  seco: [['seco-trilha', -4.5, 17.5, 0, 2.6, 2.7, 0.42, 4.2], ['seco-campo', 10, 5, 0, 2.2, 2.5, 0.45, 4]],
  bosque: [['bosque-trilha', 402.5, 9, 0, 0.5, 2.7, 0.42, 4.2], ['bosque-pedras', 'pedraB:4', 0, 1.7, 2.6, 2.4, 0.5, 3.6], ['bosque-cogumelos', 420.6, -9.2, 0, 2.4, 2.7, 0.42, 4], ['bosque-raiz', 'arvoreB:2', 0, 3.1, 2.6, 2.3, 0.38, 4.4]],
};
await Promise.all(quais.split(',').map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, salvo: area === 'vale' ? { fase: 'fim', final: true } : {} });
  for (const [nome, X, Z, af, rumo, giro, pitch, dist] of CENAS[area]) {
    if (so && !so.split(',').includes(nome)) continue;
    const info = await p.evaluate(([area, X, Z, af, rumo, giro, pitch, dist]) => {
      const J = __jogo, { sapo, cam, est, controle } = J; est.falas = []; controle.teclas.clear(); __semear(5); window.__pular = true;
      if (area === 'vale' && !window.__cheio) { window.__cheio = true; est.vidaAlvo = [1, 1, 1, 1, 0]; for (let k = 0; k < 6000; k++) __ag.passo(1 / 60); }
      if (area === 'bosque' && est.zona !== 'bosque') J.irBosque(true);
      let x = X, z = Z;
      if (typeof X === 'string') {
        const [t, i] = X.split(':'), C = J.mundo.col.todos, B = J.bosque.col.todos;
        const L = { capim: J.mundo.capinzais, pedra: C.filter((o) => o.tipo === 'pedra' && o.r > 0.75 && Math.abs(o.x) < 30 && o.z < 22 && o.z > -24), toco: C.filter((o) => o.tipo === 'toco'), trampolim: J.mundo.cogumelos, pedraB: B.filter((o) => o.tipo === 'pedra' && o.r > 0.6 && o.r < 0.95), arvoreB: B.filter((o) => o.tipo === 'arvore') }[t];
        const o = L[i]; x = o.x + Math.sin(rumo + 2.2) * af; z = o.z + Math.cos(rumo + 2.2) * af;
      }
      sapo.colocar(x, z); sapo.vx = sapo.vz = sapo.vy = 0; sapo.rumo = sapo.rumoAlvo = rumo; cam.dist = dist;
      const passo = (q) => { for (let i = 0; i < q; i++) { est.falas = []; est.aviso = null; est.trans = null; cam.yaw = rumo + giro; cam.pitch = pitch; __quadros(1); } };
      passo(150); window.__pular = false; return [+sapo.x.toFixed(1), +sapo.z.toFixed(1), sapo.estado];
    }, [area, X, Z, af, rumo, giro, pitch, dist]);
    const im = await p.evaluate(() => { __quadros(1); return document.getElementById('tela').toDataURL(); });
    writeFileSync(`${saida}${nome}.png`, Buffer.from(im.split(',')[1], 'base64')); console.log(nome, JSON.stringify(info));
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}));
