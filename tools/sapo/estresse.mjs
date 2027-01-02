// Teste de estresse no perfil do Redmi Note 13 Pro 5G (Snapdragon 7s Gen 2, Adreno 710, 2712 x 1220 a 120 Hz): a mesma tela e o processador 4 vezes mais lento.
// Mede por mapa o tempo de JavaScript de cada quadro, os desenhos, os triângulos, o que sobe para a placa e a memória gasta por quadro. A placa de vídeo do
// aparelho não existe aqui: o que se controla dela é a conta de pixels, desenhos e triângulos.
//   node tools/sapo/estresse.mjs [mapa,mapa] [--perfil] [--raiz=pasta] [--grafico=0]      --perfil: mostra quem gasta tempo e memória
import { resolve } from 'node:path';
import { abrir } from './bancada.mjs';
const A = process.argv.slice(2), quais = A.find((a) => !a.startsWith('--')) ?? 'patio,vale,bosque,copas,pantano,ceu,serra,ninho,lago', PERFIL = A.includes('--perfil'), raiz = resolve(A.find((a) => a.startsWith('--raiz='))?.slice(7) ?? 'sapo'), GRAFICO = +(A.find((a) => a.startsWith('--grafico='))?.slice(10) ?? 1);
const LENTO = 4, META = { meio: 11, p95: 16.7, pior: 50, lixo: 80, desenhos: 330, tri: 300000 };   // ms por quadro (cabe em 60 por segundo com folga para a placa), KB por quadro
let falhas = 0; const J0 = { patio: { salvo: { fase: undefined, tutFeito: 0, vistos: {} }, menu: true } };
// ceu: o Pântano com a neblina toda aberta. copas: a Vila das Copas, no Bosque
const DENTRO = { ceu: 'pantano', copas: 'bosque' };
for (const nome of quais.split(',')) {
  const z = DENTRO[nome] ?? nome;
  const b = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 904, height: 407 }, dpr: 3, opcoes: { grafico: GRAFICO, graficoAuto: false }, args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'], ...J0[z] }), { p } = b, c = await p.context().newCDPSession(p);
  await p.evaluate(async ([z, nome]) => {
    const J = window.J = __jogo, e = J.est, espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    if (z === 'patio') J.irParaJogo(); else if (z === 'bosque') J.irBosque(); else if (z === 'pantano') J.irPantano(); else if (z === 'serra') J.irSerra(); else if (z === 'ninho') J.entrarNoNinho({}, 0); else if (z === 'lago') J.entrarNoLago({}, 'cais');
    for (let k = 0; k < 6000 && (e.zona !== z || e.trans || e.montando); k++) { __quadros(1); if (e.montando || k % 20 === 0) await espera(); } e.falas = [];
    if (nome === 'ceu') { J.pantano.abrirQuartos(4, true); J.sapo.colocar(800, 9.6); J.cam.yaw = Math.PI / 4; __quadros(10); } if (nome === 'copas') { const G = Object.values(J.bosque.mata?.G ?? {})[0]; if (G) { J.sapo.colocar(G.x + 2.2, G.z + 0.5, G.y + 0.1); __quadros(10); } }
    const ev = (t, k) => dispatchEvent(new KeyboardEvent(t, { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); window.tecla = (k, v) => ev(v ? 'keydown' : 'keyup', k);
    const real = () => Performance.prototype.now.call(performance);
    /** joga sem parar: anda em curva, pula, coaxa e, no Ninho, plana dentro do vento */
    window.joga = (n, medir) => { const T = [], F = [], I = __motor.renderer.info.render, D = [], Q = [], g0 = { ...__gl }, m0 = performance.memory.usedJSHeapSize; let lixo = 0, ant = m0;
      tecla('w', 1); for (let i = 0; i < n; i++) { e.falas = []; J.sapo.stamina = 100; J.cam.yaw += 0.012; if (i % 70 === 0) tecla(' ', 1); if (i % 70 === (z === 'ninho' ? 60 : 4)) tecla(' ', 0); if (i % 150 === 75) tecla('c', 1); if (i % 150 === 80) tecla('c', 0);
        const a = real(); __quadros(1); const g = real() - a; if (medir) { T.push(g); F.push([+g.toFixed(0), i]); } D.push(I.calls); Q.push(I.triangles); const m = performance.memory.usedJSHeapSize; if (m > ant) lixo += m - ant; ant = m; }
      for (const k of ['w', ' ', 'c']) tecla(k, 0); T.sort((x, y) => x - y); const q = (f) => +T[Math.min(T.length - 1, Math.floor(T.length * f))]?.toFixed(1);
      return { ...(window.mostraPiores ? { piores: F.sort((x, y) => y[0] - x[0]).slice(0, 6).map((x) => x.join('ms@')).join(' ') } : null), meio: q(0.5), p95: q(0.95), pior: q(1), lixo: +(lixo / n / 1024).toFixed(1), desenhos: Math.max(...D), tri: Math.max(...Q), abaixo30: +(T.filter((t) => t > 33.4).length / n * 100).toFixed(1), enviaKB: +((__gl.envio - g0.envio) / n / 1024).toFixed(1) }; };
  }, [z, nome]);
  await c.send('Emulation.setCPUThrottlingRate', { rate: LENTO });
  if (PERFIL) await p.evaluate(() => { window.mostraPiores = true; });
  const chega = await p.evaluate(() => joga(60, true)); if (PERFIL) { console.log('  chegada:', chega.piores); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 400 }); await c.send('HeapProfiler.enable'); await c.send('Profiler.start'); await c.send('HeapProfiler.startSampling', { samplingInterval: 8192, includeObjectsCollectedByMinorGC: true, includeObjectsCollectedByMajorGC: true }); }
  const r = await p.evaluate(() => joga(420, true)), tela = await p.evaluate(() => [__motor.renderer.domElement.width, __motor.renderer.domElement.height, __motor.renderer.info.programs.length]);
  const ruim = Object.entries(META).filter(([k, v]) => r[k] > v).map(([k]) => k); if (ruim.length) falhas++;
  console.log(ruim.length ? 'ACIMA ' : 'ok    ', nome.padEnd(8), JSON.stringify(r), 'chegada (pior quadro):', chega.pior, 'tela 3D:', tela.join(' '), ruim.length ? 'passou da meta em: ' + ruim.join(', ') : '');
  if (PERFIL) {
    const nome = (f) => `${f.functionName || '(sem nome)'} ${f.url.split('/').pop()}:${f.lineNumber + 1}`, { profile: P } = await c.send('Profiler.stop'), S = new Map(), dt = P.timeDeltas, N = new Map(P.nodes.map((n) => [n.id, n]));
    P.samples.forEach((id, i) => { const k = nome(N.get(id).callFrame); S.set(k, (S.get(k) ?? 0) + dt[i]); }); const tot = [...S.values()].reduce((a, v) => a + v, 0);
    console.log('  tempo:  ' + [...S].sort((a, v) => v[1] - a[1]).slice(0, 22).map(([k, v]) => `${k} ${(v / tot * 100).toFixed(1)}%`).join('\n          '));
    const { profile: H } = await c.send('HeapProfiler.stopSampling'), M = new Map(); (function anda(n) { if (n.selfSize) { const k = nome(n.callFrame); M.set(k, (M.get(k) ?? 0) + n.selfSize); } n.children.forEach(anda); })(H.head);
    console.log('  memória: ' + [...M].sort((a, v) => v[1] - a[1]).slice(0, 16).map(([k, v]) => `${k} ${(v / 420 / 1024).toFixed(1)}KB/q`).join('\n           '));
  }
  await b.fechar();
}
console.log(falhas ? `${falhas} MAPA(S) ACIMA DA META` : 'TUDO DENTRO DA META'); process.exit(falhas ? 1 : 0);
