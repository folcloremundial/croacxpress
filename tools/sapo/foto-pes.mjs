// Fotos de perto das patas no relevo (ladeira, beira de barranco, pedra, margem, raiz), sempre no mesmo quadro:
//   node tools/sapo/foto-pes.mjs <pasta do jogo> <prefixo de saída>
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida] = process.argv.slice(2);
await Promise.all(['vale', 'bosque'].map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, salvo: area === 'vale' ? { fase: 'fim', final: true } : {} });
  for (const nome of area === 'vale' ? ['ladeira', 'ladeira-lado', 'barranco', 'pedra', 'pedra-beira', 'margem'] : ['raiz']) {
    const info = await p.evaluate(async ([area, nome]) => {
      const T = await import('./js/terreno.js'), J = __jogo, { sapo, cam, est, controle } = J; est.falas = []; controle.teclas.clear(); __semear(5); window.__pular = true; if (area === 'bosque') J.irBosque(true);
      const col = (area === 'bosque' ? J.bosque : J.mundo).col; let x, z, y = null, rumo = 0, giro = 1.57;
      if (nome.startsWith('pedra')) { const o = col.todos.filter((q) => q.tipo === 'pedra' && q.r > 0.7 && q.z < 20 && Math.abs(q.x) < 30)[nome === 'pedra' ? 5 : 8]; x = o.x + (nome === 'pedra' ? 0 : o.r * 0.8); z = o.z; y = o.topo; rumo = 1.9; }
      else if (nome === 'raiz') { const o = col.todos.filter((q) => q.tipo === 'arvore')[3]; x = o.x + o.r * 1.3 + 0.75; z = o.z + 0.35; rumo = 0.2; giro = 1.0; }
      else { const quer = { ladeira: [0.8, 0.86], 'ladeira-lado': [0.8, 0.86], barranco: [0.86, 0.95], margem: [0.85, 0.95] }[nome]; let achou = false;
        for (let i = -30; i < 30 && !achou; i += 0.37) for (let k = -36; k < 14; k += 0.41) { const n = T.normal(i, k), dr = T.distRio(i, k); if (n[1] < quer[0] || n[1] > quer[1] || (nome === 'margem' ? dr < 1.5 || dr > 1.9 : dr < 3.5) || col.apoio(i, k, 99, 3, 0) > -1e9 || col.bate(i, k, 1.4, T.altura(i, k), 0, 0.6) || J.mundo.capinzais.some((c) => Math.hypot(c.x - i, c.z - k) < c.r + 2)) continue; const m2 = T.normal(i - n[0] * 0.5, k - n[2] * 0.5)[1]; if (nome === 'barranco' && m2 > 0.75) continue; if (nome !== 'barranco' && m2 < 0.75) continue; x = i; z = k; rumo = Math.atan2(-n[0], -n[2]) + (nome === 'ladeira-lado' ? 1.57 : 0); if (nome === 'ladeira-lado') giro = 3.1; achou = true; break; } }
      sapo.nadando = false; sapo.estado = 'chao'; sapo.vx = sapo.vz = sapo.vy = 0; sapo.colocar(x, z); if (y !== null) sapo.y = sapo.sy = sapo.chaoY = y; sapo.rumo = sapo.rumoAlvo = rumo; cam.dist = 1.7;
      __quadros(90, () => { est.falas = []; est.aviso = null; est.trans = null; cam.yaw = rumo + giro; cam.pitch = 0.2; });
      cam.dAt = 1.7; cam.alvo.set(sapo.x, sapo.y + 0.25, sapo.z); window.__pular = false; return [+sapo.x.toFixed(2), +sapo.z.toFixed(2), sapo.estado];
    }, [area, nome]);
    const im = await p.evaluate(() => { __quadros(1); return document.getElementById('tela').toDataURL(); });
    writeFileSync(`${saida}${nome}.png`, Buffer.from(im.split(',')[1], 'base64')); console.log(nome, JSON.stringify(info));
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}));
