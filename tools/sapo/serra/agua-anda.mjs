// node tools/sapo/serra/agua-anda.mjs [saida]   a água da Serra se mexe de verdade? Câmera e sapo parados; conta quantos pixels de água mudam em 0,2 s.
// Existe porque uma vez o relógio da água ficou congelado na Serra e as fotos paradas não mostraram. Com 'saida' grava 4 quadros de cada vista.
import { abrir } from '../bancada.mjs';
const sai = process.argv[2], { p, erros, fechar } = await abrir(new URL('../../../sapo', import.meta.url).pathname, { virtual: true, desenhar: false, dpr: 1, tela: { width: 640, height: 296 }, busca: '&serra=1' });
await p.evaluate(async () => { __jogo.irSerra(); for (let i = 0; i < 6000 && __jogo.est.zona !== 'serra'; i++) { __quadros(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } __quadros(30); });
await p.addStyleTag({ content: 'body>pre,body>div:not(:has(canvas)){display:none!important}' });
const V = (process.env.V ?? 'queda:44,12,3.9,0.2,6|poco:47,3,4.3,0.5,5|rio:41,34,-1.6,0.45,5|escadaria:57,4,0.9,0.4,5|nascente:20,-116,2.4,0.45,6').split('|'); let mau = 0;
for (const q of V) { const [nome, r] = q.split(':'), a = r.split(',').map(Number), fotos = [];
  await p.evaluate(([u, v, rumo, pitch, dist]) => { const J = __jogo; J.est.falas = []; J.sapo.colocar(1200 + u, v); J.sapo.rumo = J.sapo.rumoAlvo = rumo; J.cam.yaw = rumo + Math.PI; J.cam.pitch = pitch; J.cam.dist = dist; __quadros(150); window.__desenhar = true; }, a);
  for (let i = 0; i < 4; i++) { await p.evaluate(() => __quadros(12)); fotos.push(await p.screenshot(sai ? { path: `${sai}-${nome}-${i}.png` } : {})); }
  const r2 = await p.evaluate(async (F) => { const D = []; for (const f of F) { const b = await createImageBitmap(await (await fetch('data:image/png;base64,' + f)).blob()), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d'); x.drawImage(b, 0, 0); D.push(x.getImageData(0, 0, b.width, b.height).data); }
    let agua = 0, muda = 0; for (let k = 1; k < D.length; k++) for (let i = 0; i < D[0].length; i += 4) { const azul = (d) => d[i + 2] > 180 && d[i + 2] > d[i] + 60 && d[i + 1] < 200, br = (d) => d[i] > 240 && d[i + 1] > 230 && d[i + 2] > 220; const y = (i / 4 / 640) | 0; if (y < 60) continue; if (azul(D[k]) || br(D[k]) || azul(D[k - 1]) || br(D[k - 1])) { agua++; if (Math.abs(D[k][i] - D[k - 1][i]) + Math.abs(D[k][i + 1] - D[k - 1][i + 1]) + Math.abs(D[k][i + 2] - D[k - 1][i + 2]) > 60) muda++; } } return [agua, muda]; }, fotos.map((f) => f.toString('base64')));
  const pc = 100 * r2[1] / Math.max(1, r2[0]); if (pc < 8) mau++; console.log(nome, 'água', r2[0], 'muda', pc.toFixed(1) + '%', pc < 8 ? 'PARADA' : 'ok'); await p.evaluate(() => { window.__desenhar = false; }); }
console.log(erros.slice(0, 3)); await fechar(); process.exit(mau ? 1 : 0);
