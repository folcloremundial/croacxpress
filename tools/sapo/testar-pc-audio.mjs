// Controles no computador (teclado nos menus, painéis e falas; câmera) e celular que recusa o áudio.
// node tools/sapo/testar-pc-audio.mjs [raiz do jogo] [teclado|toque|audio] [pasta das fotos]
import { abrir } from './bancada.mjs';
const [raiz = '.', parte = 'tudo', fotos] = process.argv.slice(2); let ruins = 0;
const ok = (n, v, extra = '') => { if (!v) ruins++; console.log((v ? 'ok     ' : 'FALHOU ') + n, extra === '' ? '' : JSON.stringify(extra)); };
const opcoes = { grafico: 0, graficoAuto: false };
if (parte === 'tudo' || parte === 'teclado') {
  const { p, erros, fechar } = await abrir(raiz, { tela: { width: 1280, height: 720 }, dpr: 1, opcoes, menu: true });
  const J = (f, a) => p.evaluate(f, a), dorme = (t) => p.waitForTimeout(t), tecla = async (k, t = 350) => { await p.keyboard.press(k, { delay: 60 }); await dorme(t); }, foto = (n) => fotos && p.screenshot({ path: `${fotos}/${n}.png` });
  const est = () => J(() => { const e = __jogo.est; return { titulo: e.titulo, menu: e.menu?.nome, trans: !!e.trans, foco: __jogo.ui.cartoes.foco ?? null, painel: e.painel?.titulo ?? null, sel: e.painel?.sel, falas: e.falas.length }; });
  const rot = () => J(() => { const e = __jogo.est, f = __jogo.ui.cartoes.foco; return f ? e.menu.itens[f.i].rot : null; });
  // olha onde está o botão procurado e aperta a seta daquele lado
  const ir = async (alvo) => { for (let n = 0; n < 12; n++) { const k = await J((alvo) => { const I = __jogo.ui.itens(), m = __jogo.est.menu, f = __jogo.ui.cartoes.foco, r = I.find((q) => m.itens[q.i].rot === alvo), a = f?.nome === m.nome && I.find((q) => q.i === f.i); if (!r || !a) return 'ArrowDown'; if (a === r) return null; const dx = r.x + r.w / 2 - a.x - a.w / 2, dy = r.y + r.h / 2 - a.y - a.h / 2; return Math.abs(dy) > 5 ? (dy > 0 ? 'ArrowDown' : 'ArrowUp') : dx > 0 ? 'ArrowRight' : 'ArrowLeft'; }, alvo); if (!k) return true; await tecla(k, 150); } return false; };
  const yaw = () => J(() => { const e = __motor.camera.matrixWorld.elements; return Math.atan2(e[8], e[10]); }), gira = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), pos = () => J(() => [__jogo.sapo.x, __jogo.sapo.y, __jogo.sapo.z]);
  await dorme(900); await tecla('ArrowDown'); ok('tela inicial: a seta mostra o escolhido', !!(await est()).foco, await rot()); await foto('pc-inicio');
  ok('tela inicial: as setas chegam em OPÇÕES', await ir('OPÇÕES'), await rot()); await tecla('Enter', 500); ok('Enter abre as opções', (await est()).menu === 'opcoes', await est()); await foto('pc-opcoes');
  ok('chega em SOM', await ir('SOM'), await rot()); await tecla('Enter', 500); const v0 = await J(() => __jogo.est.menu.itens[0].val); await tecla('ArrowDown'); await ir(await J(() => __jogo.est.menu.itens[0].rot)); await tecla('ArrowLeft'); const v1 = await J(() => __jogo.est.menu.itens[0].val); ok('seta para o lado muda o volume', v0 !== v1, [v0, v1]);
  await tecla('Escape'); await tecla('Escape'); ok('Esc volta até a tela inicial', (await est()).menu === 'principal', await est()); await tecla('Escape'); ok('na tela inicial o Esc não faz nada', (await est()).titulo);
  await J(() => { __jogo.est.trans = null; __jogo.entrar(); __jogo.est.falas = []; }); await dorme(1200);
  await tecla('Escape'); ok('Esc pausa', (await est()).menu === 'pausa' && (await est()).titulo); ok('a moldura acompanha a tela nova', (await est()).foco?.nome === 'pausa'); await foto('pc-pausa'); const a0 = await pos(); await p.keyboard.down('KeyS'); await dorme(500); await p.keyboard.up('KeyS'); await tecla('Escape'); await dorme(300); const a1 = await pos();
  ok('Esc de novo volta ao jogo', !(await est()).titulo); ok('tecla do menu não anda o sapo', Math.hypot(a1[0] - a0[0], a1[2] - a0[2]) < 0.1);
  await tecla('KeyP'); ok('P pausa', (await est()).titulo); await tecla('KeyP');
  await J(() => { __jogo.est.falas = ['CHEFE DO CORREIO: UMA FALA DE TESTE BEM COMPRIDA PARA O TECLADO PASSAR.', 'CHEFE DO CORREIO: A SEGUNDA.']; __jogo.est.falaT = 0; }); await dorme(200); await tecla('Enter'); await tecla('Enter'); ok('Enter passa a fala', (await est()).falas === 1, (await est()).falas); await J(() => { __jogo.est.falas = []; });
  await J(() => __jogo.trofeus.abrir()); await dorme(300); const s0 = (await est()).sel; await tecla('ArrowDown'); ok('painel: a seta troca o escolhido', (await est()).sel === s0 + 1, await est()); await tecla('Escape'); ok('painel: Esc fecha', !(await est()).painel);
  { const y = await yaw(); await p.keyboard.down('KeyE'); await dorme(500); await p.keyboard.up('KeyE'); await dorme(200); const d = gira(y, await yaw()); const y2 = await yaw(); await p.mouse.move(900, 300); await p.mouse.down(); for (let i = 1; i < 9; i++) { await p.mouse.move(900 + i * 15, 300); await dorme(16); } await p.mouse.up(); await dorme(400); const m = gira(y2, await yaw()); ok('E gira para o mesmo lado do mouse à direita', d < -0.2 && m < -0.2, [d, m]);
    const y3 = await yaw(); await p.keyboard.down('KeyQ'); await dorme(500); await p.keyboard.up('KeyQ'); await dorme(200); ok('Q gira para o outro', gira(y3, await yaw()) > 0.2); }
  { const a = await pos(); await p.keyboard.down('KeyW'); await dorme(900); await p.keyboard.up('KeyW'); const b = await pos(); ok('W anda', Math.hypot(b[0] - a[0], b[2] - a[2]) > 1); await dorme(400); const y0 = (await pos())[1]; let m = 0; await p.keyboard.press('Space', { delay: 100 }); for (let i = 0; i < 8; i++) { await dorme(70); m = Math.max(m, (await pos())[1] - y0); } ok('Espaço pula', m > 0.5, m); }
  { await dorme(800); const a = await pos(); await p.keyboard.down('Control'); await p.keyboard.down('KeyD'); await dorme(500); await p.keyboard.up('KeyD'); await p.keyboard.up('Control'); const b = await pos(); ok('Ctrl+D é do navegador, não do sapo', Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.1); }
  await tecla('KeyP'); await p.mouse.click(4, 716); await dorme(200); ok('voltou para o mouse: a moldura some', !(await est()).foco); await tecla('KeyP');
  ok('nenhum erro', !erros.length, erros); await fechar();
}
if (parte === 'tudo' || parte === 'toque') {
  // joystick e botões de toque: somem no computador, voltam com um toque na tela do notebook e nunca saem do celular
  const pinta = (p, k) => p.evaluate((k) => { const J = __jogo, T = J.tela, b = J.ui.botoes()[k] ?? { x: 49, y: T.alt - 50, r: 35 }, q = T.ui.getImageData(Math.round(b.x - 4), Math.round(b.y - 4), 9, 9).data; let n = 0; for (let i = 3; i < q.length; i += 4) if (q[i]) n++; return n; }, k);
  const estado = (p) => p.evaluate(() => ({ toque: __jogo.controle.toque, anel: !!__jogo.controle.anel() })), quatro = async (p) => { const r = {}; for (const k of ['pulo', 'canto', 'lingua', 'chapeu', 'som']) r[k] = await pinta(p, k); return r; };
  const entra = async (p) => { await p.evaluate(() => { __jogo.est.trans = null; __jogo.entrar(); __jogo.est.falas = []; }); await p.waitForTimeout(1500); await p.evaluate(() => { __jogo.est.falas = []; __jogo.est.avisoT = 0; }); await p.waitForTimeout(400); };
  for (const [w, h] of [[1366, 768], [1920, 1080]]) {
    const { p, erros, fechar } = await abrir(raiz, { tela: { width: w, height: h }, dpr: 1, opcoes, menu: true }); await entra(p);
    const d = await quatro(p), e = await estado(p); ok(`PC ${w}x${h}: sem joystick nem botões de toque`, !e.toque && !e.anel && !d.pulo && !d.canto && !d.lingua, [e, d]); ok('PC: coroa e pausa continuam', d.chapeu && d.som, d);
    if (fotos) await p.screenshot({ path: `${fotos}/jogo-${w}x${h}.png` });
    if (w === 1366) {
      const lugar = (k) => p.evaluate((k) => { const J = __jogo, b = J.ui.botoes()[k], z = innerWidth / J.tela.larg; return [b.x * z, b.y * z]; }, k), y0 = await p.evaluate(() => __jogo.sapo.y);
      await p.mouse.click(...await lugar('pulo')); await p.waitForTimeout(250); ok('PC: clicar onde ficava a seta não pula', await p.evaluate((y) => __jogo.sapo.estado === 'chao' && Math.abs(__jogo.sapo.y - y) < 0.1, y0));
      const a = await p.evaluate(() => [__jogo.sapo.x, __jogo.sapo.z, __jogo.controle.giroTotal ?? 0]); await p.mouse.move(150, h - 150); await p.mouse.down(); await p.mouse.move(250, h - 150, { steps: 6 }); await p.waitForTimeout(300); await p.mouse.up(); await p.waitForTimeout(200);
      const b = await p.evaluate(() => [__jogo.sapo.x, __jogo.sapo.z, __jogo.controle.giroTotal ?? 0]); ok('PC: arrastar onde ficava o joystick gira a câmera e não anda', Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.1 && Math.abs(b[2] - a[2]) > 0.1, [a, b]);
      await p.evaluate(() => __jogo.abrirMenu('como')); await p.waitForTimeout(700); const l = await p.evaluate(() => __jogo.est.menu.linhas.join(' / ')); ok('PC: Como jogar mostra as teclas', /ESPAÇO/.test(l) && /ESC/.test(l) && !/DEDO|TOQUE/.test(l), l); if (fotos) await p.screenshot({ path: `${fotos}/como-${w}x${h}.png` });
    }
    ok('nenhum erro', !erros.length, erros); await fechar();
  }
  { // primeira conversa e as outras lições do treino
    const { p, erros, fechar } = await abrir(raiz, { tela: { width: 1366, height: 768 }, dpr: 1, opcoes, menu: true, salvo: { fase: undefined, tutFeito: 0, vistos: {} } }); await p.evaluate(() => { __jogo.est.trans = null; __jogo.entrar(); });
    await p.waitForFunction(() => __jogo.est.fase === 'tutorial' && __jogo.est.falas.length && !__jogo.est.trans, null, { timeout: 60000 }).catch(() => {}); await p.evaluate(() => { while (__jogo.est.falas.length > 1) { __jogo.est.falas.shift(); } __jogo.est.falaT = 0; }); await p.waitForTimeout(600); await p.keyboard.press('Enter', { delay: 60 }); await p.waitForTimeout(700);
    const f = await p.evaluate(() => __jogo.est.falaTexto); ok('PC: a primeira conversa do treino diz as teclas', /W, A, S, D/.test(f) && /ESPAÇO/.test(f), f); if (fotos) await p.screenshot({ path: `${fotos}/tutorial-1366x768.png` });
    await p.keyboard.press('Enter', { delay: 60 }); await p.waitForTimeout(1800); if (fotos) await p.screenshot({ path: `${fotos}/licao-1366x768.png` }); ok('nenhum erro', !erros.length, erros); await fechar(); }
  { // notebook com tela de toque: o mouse é o principal, mas o dedo também vale
    const { p, erros, fechar } = await abrir(raiz, { tela: { width: 1366, height: 768 }, dpr: 1, opcoes, menu: true }); await entra(p); const c = await p.context().newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    const toca = async (x, y) => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.waitForTimeout(80); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(400); };
    ok('notebook: começa sem os botões', !(await estado(p)).toque); await toca(683, 300); let d = await quatro(p), e = await estado(p); ok('notebook: um toque na tela traz tudo de volta', e.toque && e.anel && d.pulo && d.canto && d.lingua, [e, d]); if (fotos) await p.screenshot({ path: `${fotos}/notebook-toque.png` });
    await p.keyboard.press('KeyW', { delay: 60 }); await p.waitForTimeout(300); d = await quatro(p); e = await estado(p); ok('notebook: voltou ao teclado, some de novo', !e.toque && !d.pulo, [e, d]); ok('nenhum erro', !erros.length, erros); await fechar(); }
  { const { p, erros, fechar } = await abrir(raiz, { toque: true, opcoes, menu: true }); await entra(p); const d = await quatro(p), e = await estado(p); ok('celular: joystick e botões no lugar', e.toque && e.anel && d.pulo && d.canto && d.lingua, [e, d]);
    await p.keyboard.press('KeyW', { delay: 60 }); await p.waitForTimeout(200); ok('celular: um teclado ligado não tira os botões', (await estado(p)).toque); await p.evaluate(() => __jogo.abrirMenu('como')); ok('celular: Como jogar continua falando do dedo', await p.evaluate(() => /DEDO/.test(__jogo.est.menu.linhas.join()))); ok('nenhum erro', !erros.length, erros); await fechar(); }
}
if (parte === 'tudo' || parte === 'audio') {
  // o celular recusa o áudio nas primeiras vezes e depois libera
  const { p, erros, fechar } = await abrir(raiz, { toque: true, opcoes, args: ['--autoplay-policy=user-gesture-required'], antes: () => {
    const r = AudioContext.prototype.resume; window.__recusa = true; window.__pedidos = 0; AudioContext.prototype.resume = function () { window.__ctx = this; __pedidos++; return __recusa ? Promise.reject(new DOMException('Failed to start the audio device', 'InvalidStateError')) : r.call(this); }; } });
  const visivel = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await p.touchscreen.tap(400, 60); await p.waitForTimeout(400); await visivel(true); await p.waitForTimeout(400); await visivel(false); await p.waitForTimeout(400);
  const faixa = await p.evaluate(() => { const a = document.getElementById('aviso'); return a.hidden ? null : a.textContent; }); if (fotos) await p.screenshot({ path: `${fotos}/audio-recusado.png` });
  ok('o celular recusou o áudio mesmo', await p.evaluate(() => __pedidos > 0)); ok('nenhuma faixa de erro na tela', faixa === null, faixa); ok('nenhum erro solto', !erros.length, erros);
  await p.evaluate(() => { window.__recusa = false; }); await p.touchscreen.tap(400, 60); await p.waitForTimeout(500); ok('o próximo toque liga o som', await p.evaluate(() => window.__ctx?.state === 'running'), await p.evaluate(() => window.__ctx?.state));
  await fechar();
}
console.log(ruins ? `${ruins} PROBLEMA(S)` : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
