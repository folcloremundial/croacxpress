// Controles no computador (teclado nos menus, painéis e falas; câmera) e celular que recusa o áudio.
// node tools/sapo/testar-pc-audio.mjs [raiz do jogo] [teclado|audio] [pasta das fotos]
import { abrir } from './bancada.mjs';
const [raiz = '.', parte = 'tudo', fotos] = process.argv.slice(2); let ruins = 0;
const ok = (n, v, extra = '') => { if (!v) ruins++; console.log((v ? 'ok     ' : 'FALHOU ') + n, extra === '' ? '' : JSON.stringify(extra)); };
const opcoes = { grafico: 0, graficoAuto: false };
if (parte !== 'audio') {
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
if (parte !== 'teclado') {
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
