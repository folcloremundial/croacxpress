// Quanto a câmera se mexe SOZINHA (ninguém encosta na metade direita): node tools/sapo/medir-camera.mjs <pasta do jogo> [pasta das fotos]
// O sapo corre um caminho pelo Vale, entre árvores, pedras e barrancos, com o analógico sempre mirando o próximo ponto.
// giro: soma do que ela girou sem dedo · trancos: vezes acima de 60°/s · sobe e desce: soma da mudança de altura da vista · rumo: quanto ela
// torceu a direção do analógico. Depois, com o dedo: quanto gira o mesmo arrasto em centímetros em telas diferentes.
import { mkdir } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [raiz, fotos] = process.argv.slice(2); if (fotos) await mkdir(fotos, { recursive: true });
const PONTOS = [[-10, 60], [-3, 26], [8, 14], [25, 13], [38, -8], [20, -30], [-4, -40], [-28, -30], [-45, -12], [-30, 8], [-12, 20]];
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 844, height: 390 }, dpr: 2 });
const m = await p.evaluate(async (PONTOS) => {
  const J = __jogo, { sapo, cam, est, controle, camera } = J, v = (a) => Math.atan2(Math.sin(a), Math.cos(a)); window.__semear(7); est.falas = []; sapo.colocar(...PONTOS[0]); cam.yaw = 0; cam.pitch = 0.36; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); __quadros(60);
  const ler = controle.ler; let alvo = 1, st = 0, parado = 0; controle.ler = () => { const y = cam.yaw + (cam.lado ?? 0), dx = PONTOS[alvo][0] - sapo.x, dz = PONTOS[alvo][1] - sapo.z, l = Math.hypot(dx, dz) || 1, a = Math.cos(y), n = Math.sin(y); return { x: (dx * a - dz * n) / l, y: -(dx * n + dz * a) / l, f: 1 }; };
  const R = { giro: 0, trancos: 0, vista: 0, quadros: 0, pontos: 0, dmin: 99, dmax: 0, tapa: 0, picos: 0 }; let ya = null, ea = 0, em = false;
  for (let i = 0; i < 60 * 75 && alvo < PONTOS.length; i++) { est.falas = []; est.fome = 100; sapo.stamina = 100; __quadros(1); const c = camera.position, m = camera.matrixWorld.elements, h = Math.hypot(m[8], m[10]), y = Math.atan2(m[8], m[10]), e = Math.atan2(m[9], h), d = Math.hypot(c.x - sapo.marcha.x, c.y - sapo.marcha.y - 0.5, c.z - sapo.marcha.z);
    if (ya !== null) { const g = Math.abs(v(y - ya)); R.giro += g; R.vista += Math.abs(e - ea); R.picos = Math.max(R.picos, g * 60); const t = g * 60 > 1.05; if (t && !em) R.trancos++; em = t; } ya = y; ea = e; R.quadros++; R.dmin = Math.min(R.dmin, d); R.dmax = Math.max(R.dmax, d); if (J.uniformes?.tapa?.value > 0.2) R.tapa++;
    if (Math.hypot(PONTOS[alvo][0] - sapo.x, PONTOS[alvo][1] - sapo.z) < 1.5) { alvo++; R.pontos++; parado = 0; } else if (++parado > 900) { sapo.colocar(...PONTOS[alvo]); parado = 0; R.presos = (R.presos ?? 0) + 1; } }
  controle.ler = ler; const g = 180 / Math.PI, min = R.quadros / 3600;
  return { 'segundos': +(R.quadros / 60).toFixed(0), 'pontos': R.pontos, 'presos': R.presos ?? 0, 'giro °/min': Math.round(R.giro * g / min), 'pico °/s': Math.round(R.picos * g), 'trancos/min': +(R.trancos / min).toFixed(1), 'sobe e desce °/min': Math.round(R.vista * g / min), 'distância': `${R.dmin.toFixed(1)} a ${R.dmax.toFixed(1)}` };
}, PONTOS);
console.log(JSON.stringify(m)); if (erros.length) console.log('ERROS', erros.slice(0, 3)); await fechar();
// o mesmo arrasto de dedo (150 pontos de tela, uns 2,4 cm) em três telas
for (const [n, tela, dpr] of [['celular deitado', { width: 844, height: 390 }, 3], ['dentro do app, janela baixa', { width: 780, height: 270 }, 2.75], ['tablet', { width: 1180, height: 820 }, 2]]) {
  const b = await abrir(raiz, { virtual: true, desenhar: false, tela, dpr }), r = await b.p.evaluate(() => { const J = __jogo, c = document.querySelector('canvas'), W = innerWidth, H = innerHeight, ev = (t, x, y) => { const e = new PointerEvent(t, { pointerId: 7, clientX: x, clientY: y, bubbles: true, cancelable: true }); (t === 'pointerdown' ? c : window).dispatchEvent(e); }; J.est.falas = []; __quadros(30);
    const faz = (dx, dy) => { const y = J.cam.yaw, i = J.cam.pitch; ev('pointerdown', W * 0.6, H * 0.4); for (let k = 1; k <= 18; k++) { ev('pointermove', W * 0.6 + dx * k / 18, H * 0.4 + dy * k / 18); __quadros(1); } ev('pointerup', W * 0.6 + dx, H * 0.4 + dy); __quadros(40); return [Math.abs(J.cam.yaw - y), J.cam.pitch - i].map((q) => Math.round(q * 57.3)); };
    J.cam.pitch = 0.4; const a = faz(150, 0); J.cam.pitch = 0.4; const s = faz(150, 25); return { giro: a[0], 'dedo meio torto sobe': s[1] }; }); console.log(n, JSON.stringify(r)); await b.fechar(); }
