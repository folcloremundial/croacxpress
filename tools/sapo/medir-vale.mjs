// Mede o desempenho do jogo no Vale: node tools/sapo/medir-vale.mjs [pasta do jogo] [saida.json] [contas|fps|tudo]
// (o FPS precisa da máquina livre; as contas não dependem dela)
// 1) relógio virtual: draw calls, triângulos, consultas de terreno/colisão e bytes alocados por quadro (contagem exata)
// 2) relógio real: FPS, tempo de JS por quadro e o que mais pesa
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', saida = process.argv[3], parte = process.argv[4] ?? 'tudo';
// [nome, x, z, giro da câmera, andando]: a câmera fica em (sin yaw, cos yaw) atrás do sapo
const PONTOS = process.env.VALE_ANTIGO ? [
  ['correio (olhando o vale)', -8.6, 24.3, 0, false], ['correio andando', -8.6, 24.3, 0, true], ['campo', 10, 5, 0.6, false],
  ['lagoa (nadando)', 6, 28, 0, false], ['bosque do vale', 0, -16, 2.5, false], ['alto do morro', -6, -33, Math.PI, false],
] : [
  ['correio (olhando o vale)', -10.4, 63.4, 0, false], ['correio andando', -10.4, 63.4, 0, true], ['campo', 25, 13, 0.6, false],
  ['lagoa (nadando)', 15, 70, 0, false], ['bosque do vale', 0, -40, 2.5, false], ['alto do morro', -15, -88, Math.PI, false],
];
const por = (p, [, x, z, yaw]) => p.evaluate(([x, z, yaw]) => { const { sapo, cam, est, controle } = __jogo; est.falas = []; sapo.colocar(x, z); sapo.rumo = sapo.rumoAlvo = yaw + Math.PI; sapo.vx = sapo.vz = 0; cam.yaw = yaw; cam.pitch = 0.36; cam.alvo.set(x, sapo.y + 0.6, z); cam.dAt = cam.dist; controle.teclas.clear(); }, [x, z, yaw]);
const tecla = (p, on) => p.evaluate((on) => { const t = __jogo.controle.teclas; on ? t.add('c') : t.delete('c'); }, on);
const R = Object.fromEntries(PONTOS.map(([n]) => [n, {}]));
const somaAloc = (perfil) => { const m = new Map(); let tot = 0; const v = (n) => { const b = n.selfSize; tot += b; const k = `${n.callFrame.functionName || '(anônima)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`; m.set(k, (m.get(k) ?? 0) + b); n.children.forEach(v); }; v(perfil.head); return { tot, m }; };

if (parte !== 'fps') { // contagem exata
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, contar: true });
  const cdp = await p.context().newCDPSession(p);
  for (const P of PONTOS) {
    await por(p, P); await tecla(p, P[4]); await p.evaluate(() => __quadros(30));
    const N = 30;
    const c = await p.evaluate((N) => { Object.keys(__n).forEach((k) => (__n[k] = 0)); Object.keys(__gl).forEach((k) => (__gl[k] = 0)); __quadros(N); return { ...__n, ...__gl }; }, N);
    for (const k in c) c[k] = +(c[k] / N).toFixed(1);
    Object.assign(R[P[0]], c);
    // alocação: amostragem do heap contando também o que o coletor já levou
    const M = 60;
    await cdp.send('HeapProfiler.startSampling', { samplingInterval: 512, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
    await p.evaluate((M) => __quadros(M), M);
    const { profile } = await cdp.send('HeapProfiler.stopSampling'); const { tot, m } = somaAloc(profile);
    const d = R[P[0]]; d.alocKB = +(tot / M / 1024).toFixed(1); d.alocTop = [...m].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, b]) => `${k} ${(b / M / 1024).toFixed(1)}KB`);
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}
if (parte !== 'contas') { // tempo real
  const { p, erros, fechar } = await abrir(raiz);
  R.gpu = await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); });
  const cdp = await p.context().newCDPSession(p); await cdp.send('Profiler.enable');
  for (const P of PONTOS) {
    await por(p, P); await tecla(p, P[4]); await p.waitForTimeout(1000);
    const f = await p.evaluate(() => new Promise((ok) => { const t0 = performance.now(), d = []; let u = t0; const q = () => { const a = performance.now(); d.push(a - u); u = a; if (a - t0 < 4000) requestAnimationFrame(q); else { d.shift(); d.sort((x, y) => x - y); ok({ fps: +(d.length * 1000 / d.reduce((s, v) => s + v, 0)).toFixed(1), p95ms: +d[Math.floor(d.length * 0.95)].toFixed(1), n: d.length }); } }; requestAnimationFrame(q); }));
    await cdp.send('Profiler.start'); const n = await p.evaluate(() => new Promise((ok) => { const t0 = performance.now(); let k = 0; const q = () => { k++; performance.now() - t0 < 2000 ? requestAnimationFrame(q) : ok(k); }; requestAnimationFrame(q); }));
    const { profile } = await cdp.send('Profiler.stop'), por_ = new Map(), dt = (profile.endTime - profile.startTime) / profile.samples.length / 1000; let ocioso = 0, tot = 0;
    for (const q of profile.nodes) { const t = q.hitCount * dt, nm = q.callFrame.functionName; if (nm === '(idle)' || nm === '(program)') { ocioso += t; continue; } tot += t; const k = `${nm || '(anônima)'} ${q.callFrame.url.split('/').pop()}:${q.callFrame.lineNumber + 1}`; por_.set(k, (por_.get(k) ?? 0) + t); }
    Object.assign(R[P[0]], { ...f, jsMs: +(tot / n).toFixed(1), jsTop: [...por_].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, t]) => `${k} ${(t / n).toFixed(2)}ms`) });
  }
  if (erros.length) console.log('ERROS', erros); await fechar();
}
if (R.gpu) console.log('GPU:', R.gpu);
console.table(Object.fromEntries(PONTOS.map(([n]) => { const c = R[n]; return [n, { fps: c.fps, p95ms: c.p95ms, jsMs: c.jsMs, desenhos: c.des, tri: c.tri && Math.round(c.tri), 'desenhos másc.': c.desM, 'altura (pedidas)': c.altura, 'altura (calculadas)': c.alturaCalc || c.altura, 'colisão': c.altura && +(c.empurrar + c.bate + c.apoio).toFixed(1), 'passos água': c.passoAgua, 'envio KB': c.envio && Math.round(c.envio / 1024), 'aloc KB': c.alocKB }]; })));
for (const [n] of PONTOS.slice(0, 2)) console.log(n, '\n  JS:', R[n].jsTop?.join('\n      '), '\n  ALOC:', R[n].alocTop?.join('\n        '));
if (saida) await writeFile(saida, JSON.stringify(R, null, 1));
