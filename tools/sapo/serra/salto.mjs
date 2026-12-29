// Mede SALTOS na imagem: o sapo anda por uma trilha da Serra e cada quadro é comparado com o anterior. O que muda de repente na vista
// (setor trocando de nível, planta surgindo) aparece como um pico acima do movimento normal da câmera.
//   node tools/sapo/serra/salto.mjs [pasta do sapo] [trilha] [de] [até] [pasta para guardar as fotos dos piores saltos]
import { abrir } from '../bancada.mjs'; import fs from 'node:fs';
const [,, pasta = 'sapo', tr = '0', de = '0', ate = '40', fotos] = process.argv;
const { p, erros, fechar } = await abrir(pasta, { virtual: true, desenhar: false, dpr: 1, tela: { width: 640, height: 296 }, busca: '&serra=1' });
await p.evaluate(async () => { __jogo.irSerra(); for (let i = 0; i < 6000 && __jogo.est.zona !== 'serra'; i++) { __quadros(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } __quadros(20); });
const r = await p.evaluate(async ([tr, de, ate, guarda]) => {
  const F = await import('./js/serra-forma.js'), T = F.TRILHAS[tr], J = __jogo, I = J.serra.setores, V = [], c2 = document.createElement('canvas'); c2.width = 213; c2.height = 98; const g2 = c2.getContext('2d', { willReadFrequently: true });
  const em = (s) => { let i = T.findIndex((q) => q.s > s); if (i < 1) i = T.length - 1; const a = T[i - 1], b = T[i], f = (s - a.s) / (b.s - a.s); return [1200 + a.u + (b.u - a.u) * f, a.v + (b.v - a.v) * f]; };
  let ant = null, antURL = null, rumo = null, antN = null; const piores = [];
  for (let s = de; s < ate; s += 0.12) {
    const [x, z] = em(s), [X, Z] = em(s + 5), R = Math.atan2(X - x, Z - z); rumo = rumo === null ? R : rumo + Math.atan2(Math.sin(R - rumo), Math.cos(R - rumo)) * 0.04; J.est.falas = [];
    J.sapo.colocar(x, z); J.sapo.rumo = J.sapo.rumoAlvo = rumo; J.cam.yaw = rumo + Math.PI; J.cam.pitch = 0.3; if (s === de) __quadros(40);
    window.__desenhar = true; __quadros(1); window.__desenhar = false; const tela = [...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0]; g2.drawImage(tela, 0, 0, 213, 98); const d = g2.getImageData(0, 0, 213, 98).data;
    const n = I.setores.map((q) => q.usa), url = guarda ? tela.toDataURL() : null;
    if (ant) { let m = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - ant[i]) + Math.abs(d[i + 1] - ant[i + 1]) + Math.abs(d[i + 2] - ant[i + 2]) > 90) m++; V.push(m / (213 * 98)); piores.push({ s: +s.toFixed(2), m: m / (213 * 98), trocas: n.filter((q, i) => q !== antN[i]).length, a: antURL, b: url }); }
    ant = d.slice(); antURL = url; antN = n;
  }
  const o = [...V].sort((a, b) => a - b), med = o[o.length >> 1]; piores.forEach((q, i) => { const viz = V.slice(Math.max(0, i - 4), i + 5).sort((a, b) => a - b); q.pico = q.m - viz[viz.length >> 1]; }); piores.sort((a, b) => b.pico - a.pico);
  return { quadros: V.length, mediana: med, piores: piores.slice(0, 6), acima3: piores.filter((q) => q.pico > 0.03).length, tri: Math.round(I.info.tri + I.info.resto), aperto: I.info.aperto };
}, [+tr, +de, +ate, !!fotos]);
if (fotos) { fs.mkdirSync(fotos, { recursive: true }); r.piores.forEach((q, i) => { for (const k of ['a', 'b']) fs.writeFileSync(`${fotos}/${i}${k}.png`, Buffer.from(q[k].split(',')[1], 'base64')); }); }
console.log(`trilha ${tr}, ${de} a ${ate} m: ${r.quadros} quadros; mudança normal ${(r.mediana * 100).toFixed(1)}% da tela; saltos acima de 3%: ${r.acima3}; triângulos ${r.tri}`);
for (const q of r.piores) console.log(`  em ${q.s} m: salto de ${(q.pico * 100).toFixed(1)}% da tela, ${q.trocas} setores trocaram`);
if (erros.length) console.log('ERROS', erros.slice(0, 5)); await fechar();
