// Área de teste do Pântano (?pantano=1): conhece as 5 áreas do mapa com toques de verdade na tela (joystick, seta e nota),
// confere o toque curto, o sopro, o cancelamento, a lama que atola em 4 passos, a neblina que limpa no cais, e tira fotos. Uso: node testar-pantano.mjs [pasta] [saida] [1 = travessia e lama | 2 = passeio pelo mapa]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', saida = process.argv[3], parte = process.argv[4]; if (saida) mkdirSync(saida, { recursive: true });
const { p, erros, fechar } = await abrir(raiz, { virtual: true, contar: true, desenhar: false, busca: '&pantano=1', dpr: 2 });
let ruim = 0, nf = 0; const ok = (nome, c, extra = '') => { console.log(c ? 'ok  ' : 'ERRO', nome, extra); if (!c) ruim++; };
const foto = async (n) => { if (saida) { await p.evaluate(() => { window.__desenhar = true; for (const x of document.body.children) if (!x.querySelector('canvas') && x.tagName !== 'CANVAS') x.style.display = 'none'; __quadros(2); }); await p.screenshot({ path: `${saida}/${String(++nf).padStart(2, '0')}-${n}.png` }); await p.evaluate(() => { window.__desenhar = false; }); } };
const q = (n) => p.evaluate((n) => __quadros(n), n);
const est = () => p.evaluate(() => { const j = __jogo, s = j.sapo, P = j.pantano; return { x: s.x - 800, y: s.y, v: s.z, estado: s.estado, st: s.stamina, sopro: s.sopro, lama: s.naLama, passos: s.passosLama, atolado: s.atolado, carga: s.carga, sx: s.x, zf: P.zonas.map((z) => z.f), tr: s.sobre?.tronco ? P.troncos.indexOf(s.sobre.tronco) : -1, t1: P.troncos[0].v, t2: P.troncos[1].s, u: s.x - 800, nada: s.nadando, clar: P.clar.filter((c) => c.t < c.dur).length, ...j.est.teste, vida: j.est.vida, zona: j.est.zona, tri: __jogo.info?.() }; });
const salvoAntes = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
await p.evaluate(() => { __jogo.irPantano(); __jogo.est.falas = []; });
await q(5);
// dedos: cada um é um ponteiro com número próprio, como no celular
const dedo = (tipo, id, x, y) => p.evaluate(([tipo, id, x, y]) => { const e = new PointerEvent(tipo, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch' }); (document.querySelector('canvas') ?? document.body).dispatchEvent(e); }, [tipo, id, x, y]);
const bot = await p.evaluate(() => { const j = __jogo, t = j.tela, W = t.larg - (t.margem?.d ?? 0), H = t.alt - (t.margem?.b ?? 0), e = j.ui.escalaBotoes ?? 1, k = innerWidth / t.larg; return { nota: [(W - Math.round(50 * e)) * k, (H - Math.round(16 * e)) * k], pulo: [(W - Math.round(22 * e)) * k, (H - Math.round(24 * e)) * k], raio: 22 * k }; });
// o analógico fica travado no canto: o dedo encosta no meio dele, onde o jogo o desenha
const [JX, JY] = await p.evaluate(() => { const l = __jogo.controle.lugar(), k = innerWidth / __jogo.tela.larg; return [l.x * k, l.y * k]; });
// força pedida (0 a 1) → distância do dedo, pelas zonas do analógico (controle.js): miolo de 22 px anda, dali a 40 px pula
const px = (f) => (f < 0.15 ? f * 20 : f < 0.5 ? (f - 0.15) / 0.33 * 22 : 18.5 + (Math.min(1, f) - 0.5) * 2 * 19.9);
const joy = async (dx, dy) => { const f = Math.hypot(dx, dy) || 1, k = px(f) / f * bot.raio / 22; await dedo('pointermove', 1, JX + dx * k, JY + dy * k); };
const joyLiga = async () => dedo('pointerdown', 1, JX, JY), joySolta = async () => dedo('pointerup', 1, JX, JY);
const nota = async (quadros, fim = 'pointerup') => { await dedo('pointerdown', 2, ...bot.nota); await q(quadros); await dedo(fim, 2, ...bot.nota); await q(1); };
const pulo = async (quadros = 3) => { await dedo('pointerdown', 3, ...bot.pulo); await q(quadros); await dedo('pointerup', 3, ...bot.pulo); await q(1); };
/** anda até perto de um ponto, mirando com o joystick a partir do lado para onde a câmera olha */
const ir = async (u, v, perto = 0.25, max = 600, f = 0.4, pare = null) => { await joyLiga(); let r = null; for (let k = 0; k < max; k += 3) { const [a, b, d] = await p.evaluate(([u, v]) => { const s = __jogo.sapo, y = __jogo.cam.yaw, dx = u + 800 - s.x, dz = v - s.z, d = Math.hypot(dx, dz) || 1; const c = Math.cos(y), n = Math.sin(y); return [(dx * c - dz * n) / d, (dx * n + dz * c) / d, d]; }, [u, v]); if (d < perto) break; await joy(a * f, b * f); await q(3); if (pare) { r = await est(); if (pare(r)) break; } } await joySolta(); await q(2); return est(); };
const mirar = async (sz) => { const y = await p.evaluate(() => __jogo.cam.yaw); const c = Math.cos(y), n = Math.sin(y); await joyLiga(); await joy(-sz * n * 0.9, sz * c * 0.9); };

let e = await est();
if (parte !== '2') { ok('entrou na área de teste', e.zona === 'pantano' && Math.abs(e.v - 27.5) < 0.1); await q(30); await foto('chegada');
await nota(4); e = await est(); ok('toque curto: clareira, sem gastar fôlego', e.toques === 1 && e.sopros === 0 && e.clar === 1 && e.st === 100, JSON.stringify([e.toques, e.sopros, e.st])); await q(40); await foto('toque-clareira');
{ const f = () => p.evaluate(() => Math.max(...__jogo.pantano.clar.map((c) => c.t < c.dur ? Math.min(1, (c.dur - c.t) / (c.fim ?? 2.2)) : 0)));
  await q(250); const a = await f(); await q(65); const b = await f(); ok('clareira do coaxo: inteira até 5 s, fechada antes de 6 s', a === 1 && b === 0, `${a} ${b}`); await foto('neblina-voltou'); }
{ const na = () => p.evaluate(() => { const s = __jogo.sapo, c = __jogo.camera, v = new c.position.constructor(s.x, s.y + 0.4, s.z); v.set(s.x, s.y + 0.4, s.z).project(c); return [v.x, v.y, __jogo.cam.pitch]; });
  await dedo('pointerdown', 4, 520, 330); for (let k = 0; k < 20; k++) { await dedo('pointermove', 4, 520, 330 - k * 15); await q(1); } let r = await na(); await foto('camera-limite'); const r1 = r; for (let k = 20; k >= -2; k--) { await dedo('pointermove', 4, 520, 330 - k * 15); await q(1); } r = await na(); await dedo('pointerup', 4, 520, 330); await foto('camera-outro-limite');
  ok('câmera nos dois limites: o sapo continua na tela', [r1, r].every((v) => Math.abs(v[0]) < 0.3 && Math.abs(v[1]) < 0.6), JSON.stringify([r1, r].map((v) => v.map((x) => +x.toFixed(2))))); await p.evaluate(() => { __jogo.cam.pitch = 0.34; }); await q(20); }
await dedo('pointerdown', 2, ...bot.nota); await q(30); e = await est(); ok('segurando: papo enchendo', e.sopro > 0.3 && e.sopro < 1, e.sopro?.toFixed(2)); await foto('papo-enchendo'); await dedo('pointercancel', 2, ...bot.nota); await q(2); e = await est(); ok('dedo cancelado: não sopra nem gasta', e.sopros === 0 && e.sopro === null && e.st > 99, `${e.sopros} ${e.st}`);
await q(80); await nota(60); e = await est(); ok('segurar e soltar: sopro', e.sopros === 1 && e.clar >= 1 && e.st < 80, `fôlego ${e.st.toFixed(0)}`); await q(8); await foto('sopro'); await q(40); await foto('corredor');
}
if (parte !== '2') {
// lama: 4 passos e atola; toque e carga curta não soltam; 3/4 do mega pulo solta, mesmo sem fôlego nenhum ao atolar
e = await ir(3, 23.6, 0.3); ok('longe do cais a neblina não limpa', e.zf[0] === 0);
{ const conta = []; e = await ir(3, 15, 0.3, 1500, 0.9, (r) => { if (r.lama && conta.at(-1)?.n !== r.passos) conta.push({ n: r.passos, v: +r.v.toFixed(2) }); return r.atolado; });
  ok('atolou no 4º passo', e.atolado && e.passos === 4 && conta.map((c) => c.n).join() === '0,1,2,3,4', JSON.stringify(conta)); await q(30); await foto('atolado');
  const a = await est(); await ir(3, 15, 0.3, 120, 0.9); let b = await est(); ok('atolado não anda', b.atolado && Math.hypot(b.sx - a.sx, b.v - a.v) < 0.02, `andou ${(Math.hypot(b.sx - a.sx, b.v - a.v) * 100).toFixed(1)} cm`);
  await pulo(3); await q(40); b = await est(); ok('toque não solta', b.atolado && b.estado !== 'ar');
  await dedo('pointerdown', 3, ...bot.pulo); for (let k = 0; k < 90 && ((await est()).carga ?? 0) < 0.6; k++) await q(1); b = await est(); await foto('carga-curta'); await dedo('pointerup', 3, ...bot.pulo); await q(30); const c = await est(); ok('60% não solta nem gasta fôlego', c.atolado && c.estado !== 'ar' && c.st >= b.st, `carga ${b.carga?.toFixed(2)}`);
  await p.evaluate(() => { __jogo.sapo.stamina = 0; }); await q(60); await dedo('pointerdown', 3, ...bot.pulo); let n = 0; for (; n < 400 && ((await est()).carga ?? 0) < 0.76; n++) await q(1); b = await est(); ok('sem fôlego a carga ainda chega a 3/4', b.carga >= 0.75, `${((60 + n) / 60).toFixed(1)} s`); await foto('carga-boa');
  await mirar(1); await q(2); await dedo('pointerup', 3, ...bot.pulo); await q(12); b = await est(); await foto('saiu'); ok('3/4 solta', !b.atolado && b.estado === 'ar'); await joySolta(); await q(90); b = await est(); ok('mirando para a margem, pousou nela', !b.lama && b.passos === 0 && b.v > 22.3 && b.vida === 3, `v ${b.v.toFixed(2)}`); }
// canal 1: tronco manso
const esperar = async (f, max = 1500) => { let r; for (let k = 0; k < max; k += 5) { r = await est(); if (f(r)) return r; await q(5); } return r; };
e = await ir(0, 23.6, 0.3); e = await ir(0, 22, 0.2); ok('no cais 1', !e.lama && e.y > 0.3, `v ${e.v.toFixed(2)} y ${e.y.toFixed(2)}`); await q(45); e = await est(); ok('no cais a neblina do canal limpa', e.zf[0] === 1 && e.zf[1] === 0, JSON.stringify(e.zf)); await foto('cais');
await esperar((r) => r.t1 > 19.9 && Math.abs(r.t1 - 20.23) < 0.05); e = await ir(0, 20.2, 0.35, 400, 0.6, (r) => r.tr === 0); ok('pisou no tronco manso', e.tr === 0, `v ${e.v.toFixed(2)} tronco ${e.t1.toFixed(2)}`);
await esperar((r) => Math.abs(r.t1 - 18.5) < 0.3); await pulo(2); await q(70); e = await est(); ok('pulo parado em cima do tronco andando cai nele', e.tr === 0, `v ${e.v.toFixed(2)} tronco ${e.t1.toFixed(2)}`);
{ const d0 = e.v - e.t1; await q(120); await foto('tronco-manso'); e = await esperar((r) => r.t1 < 15.9); ok('o tronco carrega o sapo parado', e.tr === 0 && Math.abs(e.v - e.t1 - d0) < 0.12, `escorregou ${(Math.abs(e.v - e.t1 - d0) * 100).toFixed(1)} cm`); }
e = await ir(0, 12, 0.4, 600, 0.9); e = await ir(3.5, 11.3, 0.4, 600, 0.9); await q(360); e = await est(); ok('saindo do cais a neblina volta', e.zf[0] === 0 && !e.lama && !e.atolado, JSON.stringify(e.zf)); await foto('volta-da-concha');
}
if (parte !== '1') {   // o mapa: uma área por vez, andando pelos caminhos (na parte 2, já começa na volta da Concha)
if (parte === '2') { await p.evaluate(() => { __jogo.sapo.colocar(803.5, 11.3); }); await q(30); }
const tempo = () => p.evaluate(() => __jogo.est.t); let t0 = await tempo(); const marca = async (n) => { const t = await tempo(); console.log(`     ${n}: ${(t - t0).toFixed(1)} s`); t0 = t; };
const rota = async (pts, f = 0.9, pare = null) => { let r; for (const [u, v] of pts) { r = await ir(u, v, 0.45, 700, f, pare); if (pare?.(r)) break; if (Math.hypot(r.u - u, r.v - v) > 0.9) { console.log('     não chegou a', u, v, 'parou em', r.u.toFixed(2), r.v.toFixed(2)); break; } } return r; };
const anel = (a, b, n = 8) => Array.from({ length: n }, (_, k) => { const g = (a + (b - a) * (k + 1) / n) * Math.PI / 180; return [Math.sin(g) * 11.8, Math.cos(g) * 11.8]; });   // graus: 0 = sul, 90 = leste
// leste: tronco a jato até a ilha das banheiras
e = await rota([...anel(17, 90), [13.4, 0]]); await marca('cais até o Lamaçal'); await q(45); e = await est(); ok('no cais do Spa a neblina limpa', e.zf[1] === 1); await foto('spa');
e = await ir(15.3, 0, 0.35, 400, 0.6, (r) => r.tr === 1); ok('pisou no tronco a jato', e.tr === 1, `u ${e.u.toFixed(2)}`); await q(60); e = await est(); ok('sem sopro ele não anda', e.t2 < 0.05, e.t2.toFixed(2));
const mirarX = async (sx) => { const y = await p.evaluate(() => __jogo.cam.yaw); await joyLiga(); await joy(sx * Math.cos(y) * 0.9, sx * Math.sin(y) * 0.9); };
const jato = async (sx, chega) => { for (let k = 0; k < 6 && !chega(await est()); k++) { await dedo('pointerdown', 2, ...bot.nota); await q(12); await mirarX(sx); await q(45); await joySolta(); await dedo('pointerup', 2, ...bot.nota); await q(150); e = await est(); console.log('     sopro', k + 1, 'tronco em', e.t2.toFixed(2), 'fôlego', e.st.toFixed(0), 'em cima', e.tr === 1); } };
const fimT = await p.evaluate(() => __jogo.pantano.troncos[1].fim); await jato(-1, (r) => r.t2 > fimT - 0.4); await foto('spa-tronco');
e = await ir(23.6, 0, 0.4, 600, 0.9); await q(20); e = await est(); ok('Lamaçal do Spa', e.visitas.includes('LAMAÇAL DO SPA'), `u ${e.u.toFixed(2)} v ${e.v.toFixed(2)}`); await foto('spa-ilha'); await marca('travessia do Lamaçal');
e = await ir(21.6, 0, 0.3); e = await ir(20.2, 0, 0.3, 400, 0.6, (r) => r.tr === 1); await jato(1, (r) => r.t2 < 0.4); e = await rota([[13.2, 0], [11.8, 0]]); ok('voltou do Spa pelo mesmo tronco', Math.abs(e.u - 11.8) < 1 && !e.lama); await marca('volta do Spa');
// a pontinha do tronco a jato: quem está em cima, em qualquer lugar, vai junto (e a volta deixa tudo como estava)
{ const r = await p.evaluate(() => { const J = __jogo, s = J.sapo, T = J.pantano.troncos[1], de = [s.x, s.z], o = []; for (const lado of [-1, 1]) for (const off of [0, 0.82, 1.2, 1.3, 1.33]) { const sai = lado > 0 ? -1 : 1; T.s = sai < 0 ? T.fim : 0; T.vv = 0; __quadros(2); s.colocar(800 + T.u + off * lado, T.v, 0.4); __quadros(20); const em = s.sobre?.tronco === T; T.vv = sai * 3.2; __quadros(60); o.push([+(off * lado).toFixed(2), em, s.sobre?.tronco === T, +T.s.toFixed(1)]); } T.s = T.vv = 0; s.colocar(...de); __quadros(10); return o; }); ok('tronco a jato leva o sapo até na pontinha', r.every((x) => x[1] && x[2]), JSON.stringify(r)); }
// quem pulou do tronco para a terra pousa onde caiu, mesmo com o tronco já longe
{ const r = await p.evaluate(() => { const J = __jogo, s = J.sapo, T = J.pantano.troncos[1], de = [s.x, s.z]; T.s = T.fim; T.vv = 0; __quadros(2); s.colocar(800 + T.u, T.v, 0.4); __quadros(20); const em = s.sobre?.tronco === T; T.vv = -3.2; __quadros(5); s.pular(0, 1, 1); for (let k = 0; k < 60 && s.estado !== 'ar'; k++) __quadros(1); const voou = s.estado === 'ar'; s.x = 800 + 23.6; s.z = 0; s.vx = s.vz = 0; let salto = 0, x = s.x, z = s.z, n = 0; for (; n < 120; n++) { const noAr = s.estado === 'ar'; __quadros(1); if (!noAr || s.estado !== 'ar') salto = Math.max(salto, Math.hypot(s.x - x, s.z - z)); x = s.x; z = s.z; } const f = [em && voou, +(s.x - 800).toFixed(2), s.estado, +salto.toFixed(3), +(T.fim - T.s).toFixed(1)]; T.s = T.vv = 0; s.colocar(...de); __quadros(10); return f; }); ok('pulou do tronco para a terra: não é arrastado', r[0] && r[2] === 'chao' && r[3] < 0.08 && r[4] > 1, JSON.stringify(r)); }
// norte: labirinto. Salas (coluna, linha); entrada 3,0 e saída a leste 5,1
const sala = (c, l) => [-10.5 + (c + 0.5) * 3.5, -14 - (l + 0.5) * 3.5];
e = await rota([...anel(90, 176), [1.75, -14.4], sala(3, 0), sala(2, 0), sala(1, 0), sala(1, 1), sala(2, 1), sala(2, 2), sala(3, 2), sala(3, 1), sala(4, 1), sala(4, 2), sala(5, 2), sala(5, 3), sala(4, 3), sala(3, 3), sala(2, 3)], 0.8); await q(5); e = await est(); ok('Pedregal: chegou à sala do fundo', e.visitas.includes('PEDREGAL'), `u ${e.u.toFixed(2)} v ${e.v.toFixed(2)}`); await foto('pedregal'); await marca('Lamaçal até o fundo do Pedregal');
await nota(4); await q(45); await foto('pedregal-coaxo');
e = await rota([sala(3, 3), sala(4, 3), sala(5, 3), sala(5, 2), sala(4, 2), sala(4, 1), sala(5, 1), [12, -18.2], [13, -13], [9, -8]], 0.8); ok('Pedregal: saiu pelo outro lado', Math.abs(e.u - 9) < 1); await marca('saída do Pedregal');
// oeste: tronco manso na água, nado e casa do Tio Cururu
e = await rota([...anel(132, 270, 12), [-15, 0], [-18.6, 0]]); await marca('Pedregal até o Canal'); await q(40); await foto('canal'); 
let passou = 0; for (let k = 0; k < 2000 && !passou; k += 4) { passou = await p.evaluate(() => { const T = __jogo.pantano.troncos[2]; return Math.abs(T.v) < 0.35 && Math.abs(T.vv) > 0.3 ? 1 : 0; }); if (!passou) await q(4); }
e = await ir(-20.8, 0, 0.5, 300, 0.7, (r) => r.tr === 2 || r.nada); console.log('     no canal:', e.tr === 2 ? 'em cima do tronco' : e.nada ? 'nadando' : 'outro'); await foto('canal-tronco');
e = await rota([[-24, 0], [-25.4, -3]], 0.9); ok('Canal dos Troncos: outra margem', e.visitas.includes('CANAL DOS TRONCOS'), `u ${e.u.toFixed(2)} v ${e.v.toFixed(2)}`); await foto('casa-cururu');
e = await ir(-21.2, -8, 0.5, 500, 0.9, (r) => r.nada); ok('fora do tronco dá para nadar', e.nada); { await joySolta(); await q(150); const a = await est(); await q(90); const b = await est(); ok('a correnteza leva para o sul', b.v > a.v + 0.1, `${(b.v - a.v).toFixed(2)} m`); await foto('nadando'); }
e = await rota([[-17, -6], [-15, 0], [-11.8, 0]]); ok('saiu da água pela margem de cá', !e.nada && Math.abs(e.u + 11.8) < 1); await marca('ida e volta do Canal');
// centro: a Concha, pulando o fosso de cais a cais
e = await rota([...anel(270, 360), [0, 10.4], [0, 9.4]]); await foto('fosso'); e = await rota([[0, 8.2]], 0.5); await foto('pedra-do-fosso'); e = await rota([[0, 6]], 0.5); ok('andando pela pedra, atravessa o fosso', !e.lama && e.v < 7.5, `v ${e.v.toFixed(2)}`);
e = await rota([[0, 6], [0, 3]]); await pulo(3); await mirar(-1); await q(50); await joySolta(); e = await rota([[0, 1.2]]); await q(20); e = await est(); ok('Concha do Coral: as 5 áreas', e.visitas.length === 5 && e.fim > 0 && e.vozes === 5, `em ${e.fim} s, y ${e.y.toFixed(2)}`); await foto('concha'); await marca('Canal até a Concha');
await nota(4); await q(45); await foto('concha-coaxo');
// borda do mapa e ligação das áreas: por terra, sem lama nem água, quais pontos se alcançam
{ const r = await p.evaluate(async () => { const { alturaPantano: h, beiraPantano: b, PANTANO: P } = await import('./js/terreno.js'), col = __jogo.pantano.col, S = 0.25, N = 264, livre = (i, j) => { const u = i * S - 33, v = j * S - 33, y = h(800 + u, v); return Math.hypot(u, v) < 32 && b(u, v) > -0.2 && !col.bate(800 + u, v, 0.26, y); };
    const reg = new Int16Array(N * N), L = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (reg[j * N + i] || !livre(i, j)) continue; const id = L.length + 1, f = [[i, j]]; reg[j * N + i] = id; let n = 0, sai = false; while (f.length) { const [a, c] = f.pop(); n++; if (b(a * S - 33, c * S - 33) < 0 || Math.hypot(a * S - 33, c * S - 33.6) < 4) sai = true; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + x, q = c + y; if (p < 0 || q < 0 || p >= N || q >= N || reg[q * N + p] || !livre(p, q)) continue; reg[q * N + p] = id; f.push([p, q]); } } L.push({ sai, m2: +(n * S * S).toFixed(1), em: [i * S - 33, j * S - 33] }); }
    return L.filter((l) => l.m2 > 0.4).sort((a, b) => b.m2 - a.m2); }); console.log('     terra firme ligada (m²):', JSON.stringify(r)); ok('nenhum bolsão fechado de terra', r.every((l) => l.sai), `${r.length} pedaços`); }
}
ok('o jogo salvo não mudou', salvoAntes === await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())));
ok('sem erros no console', erros.length === 0, erros.slice(0, 3).join(' | ')); await fechar();
console.log(ruim ? `${ruim} PROBLEMA(S)` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
