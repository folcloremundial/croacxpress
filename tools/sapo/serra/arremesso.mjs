// O Arremesso de Carta da Serra:  node tools/sapo/serra/arremesso.mjs [caixas|erros|botao|camera|tudo] [pasta das fotos]
import { abrir } from '../bancada.mjs';
const PARTE = process.argv[2] ?? 'tudo', FOTOS = process.argv[3], faz = (n) => PARTE === 'tudo' || PARTE === n, C4 = { fase: 'eco', cartas: ['lala', 'nina', 'bento'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, corrida: {} };
const salvo = { fase: 'fim', final: true, ventosas: true, vida: 3, moedas: 50, selos: 4, fome: 90, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9 }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau'], bolha: 3 }, c4: C4 };
const { p, erros, fechar } = await abrir(new URL('../../../sapo', import.meta.url).pathname, { virtual: true, desenhar: !!FOTOS, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo });
await p.evaluate(async () => {
  window.J = __jogo; window.avisos = []; const espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); if (J.est.aviso && avisos.at(-1) !== J.est.aviso) avisos.push(J.est.aviso); J.est.falas = []; } };
  window.tecla = (k, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); anda(n); dispatchEvent(new KeyboardEvent('keyup', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); anda(1); };
  window.vai = (u, v, r = 0, y) => { J.serra.trilho = null; J.sapo.colocar(1200 + u, v, y); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; J.sapo.stamina = 100; J.sapo.tonto = 0; anda(4); };
  window.onde = () => [+(J.sapo.x - 1200).toFixed(1), +J.sapo.z.toFixed(1), +J.sapo.y.toFixed(1), J.sapo.estado, Math.round(J.sapo.stamina)];
  window.A = () => J.serra.arremesso; window.dedo = (baixo) => dispatchEvent(new KeyboardEvent(baixo ? 'keydown' : 'keyup', { key: 'v', code: 'KeyV', bubbles: true }));
  window.diante = (id, r = 0) => { const c = A().caixas.find((q) => q.id === id); vai(...c.de, Math.atan2(c.x - 1200 - c.de[0], c.z - c.de[1]) + r); anda(20); return c; };
  /** segura até o arco ficar certo (ou o tanto pedido) e solta */
  window.joga = (n) => { dedo(1); anda(1); let k = 1; if (n) { anda(n); } else while (k++ < 260 && !A().linha(J.sapo)?.certo) anda(1); dedo(0); anda(1); return k; };
  window.fimDoVoo = () => { let k = 0; while (A().voando && k++ < 700) anda(1); return k; };
  await J.subirSerra(); for (let i = 0; i < 9000 && (J.est.zona !== 'serra' || J.est.trans || J.est.montando); i++) { anda(1); await espera(); } anda(60);
});
let falhas = 0; const conta = (L) => { for (const [n, v, x] of L) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const foto = async (n) => { const c = await p.evaluate(() => J.cam.alvo.x + J.cam.alvo.y + J.cam.alvo.z + J.cam.yaw); if (!Number.isFinite(c)) { falhas++; console.log('FALHOU câmera perdida em', n); } if (FOTOS) { await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^fps |^\d+ quadros|tri \d/.test(e.textContent)) e.style.display = 'none'; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const testa = (f, x) => p.evaluate(`((x) => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok, x); return o; })(${JSON.stringify(x ?? null)})`).then(conta);
// 1. cada caixa: aparece o botão, o arco fica verde, a carta entra, a bandeirinha sobe, prêmio uma vez só
if (faz('caixas')) {
for (const [i, id] of ['rio', 'poco', 'roda', 'mirante', 'pico'].entries()) {
  await testa((ok, id) => { diante(id); ok(`${id}: na mira, com botão`, A().alvoAgora?.id === id && !!J.est.arremesso, [onde(), A().alvoAgora?.id]); if (id === 'rio') ok('aviso da primeira vez', avisos.some((a) => /ENVELOPE/.test(a)), avisos.slice(-2)); }, id); await foto(`${i * 3 + 1}-${id}`);
  await testa((ok, id) => { dedo(1); anda(1); let k = 0; while (k++ < 260 && !A().linha(J.sapo)?.certo) anda(1); window.q = k; ok(`${id}: arco verde a tempo`, k < 150, k); anda(1); const q = J.est.arremesso.alvo; ok(`${id}: caixa na tela mirando`, q && !q.acima, q); }, id); await foto(`${i * 3 + 2}-${id}-mira`);
  await testa((ok, id) => { const m = J.est.moedas; dedo(0); anda(14); ok(`${id}: voando`, A().voando); window.m0 = m; }, id); await foto(`${i * 3 + 3}-${id}-voa`);
  await testa((ok, id) => { fimDoVoo(); anda(60); ok(`${id}: entrou`, J.est.c4.caixas.includes(id), J.est.c4.caixas); ok(`${id}: bandeirinha`, A().caixas.find((c) => c.id === id).ergue > 0.9); }, id);
  await p.waitForTimeout(id === 'rio' ? 1900 : 1000);
  await testa((ok, id) => { anda(1); ok(`${id}: 6 moedas`, J.est.moedas === m0 + 6, [m0, J.est.moedas]); }, id);
}
await testa((ok) => { ok('cinco de cinco', J.est.c4.caixas.length === 5 && avisos.some((a) => /TODAS AS CAIXAS/.test(a)), J.est.c4.caixas); diante('rio'); window.m0 = J.est.moedas; joga(); fimDoVoo(); anda(30); ok('repetir: no alvo', avisos.includes('NO ALVO DE NOVO!')); }); await p.waitForTimeout(1000);
await testa((ok) => { anda(1); ok('repetir não paga de novo', J.est.moedas === m0 && J.est.c4.caixas.length === 5, [m0, J.est.moedas]); });
}
// 2. errar: curta e comprida; a carta volta sozinha e nada se perde
if (faz('erros')) {
await testa((ok) => { const v = J.est.vida, m = J.est.moedas; diante('rio'); J.sapo.stamina = 80; J.sapo.descanso = 9; const f = J.sapo.stamina; joga(8); let cai = 0; while (A().voando && cai++ < 700 && !avisos.at(-1).startsWith('CURTA')) anda(1); ok('curta: avisa', avisos.at(-1).startsWith('CURTA'), avisos.at(-1)); ok('sem perder nada', J.est.vida === v && J.est.moedas === m && J.sapo.stamina >= f - 0.01, [J.est.vida, J.est.moedas, J.sapo.stamina]); }); await foto('16-caiu');
await testa((ok) => { anda(45); ok('voltando', A().voando); }); await foto('17-volta');
await testa((ok) => { const k = fimDoVoo(); ok('voltou para a mão', !A().voando && k < 200 && Math.hypot(A().carta.x - J.sapo.x, A().carta.z - J.sapo.z) < 0.5, k); anda(2); ok('dá para jogar de novo', !!A().alvoAgora); joga(106); ok('comprida: voa', A().voando); fimDoVoo(); ok('comprida: avisa', avisos.some((a) => a.startsWith('PASSOU')), avisos.slice(-2));
  diante('poco'); joga(6); const x = J.sapo.x; dispatchEvent(new KeyboardEvent('keydown', { key: 'a', code: 'KeyA', bubbles: true })); anda(50); dispatchEvent(new KeyboardEvent('keyup', { key: 'a', code: 'KeyA', bubbles: true })); ok('anda enquanto ela voa', Math.abs(J.sapo.x - x) > 0.5, J.sapo.x - x); fimDoVoo(); ok('e ela acha o sapo', Math.hypot(A().carta.x - J.sapo.x, A().carta.z - J.sapo.z) < 0.6); });
// 3. a força sobe, enche e volta; mirando ele fica parado e os outros botões esperam; o sistema tirou o dedo: guarda a carta
await testa((ok) => { diante('rio'); const q = onde(); dedo(1); const F = []; dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); for (let k = 0; k < 9; k++) { anda(24); F.push(+A().forca.toFixed(2)); } dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW', bubbles: true })); ok('força vai e volta', Math.max(...F) > 0.85 && F.at(-1) < 0.2, F); ok('parado mirando', Math.hypot(onde()[0] - q[0], onde()[1] - q[1]) < 0.3, [q, onde()]);
  tecla(' '); tecla('f'); tecla('c'); anda(5); ok('pulo, língua e coaxo esperam', A().mirando && J.sapo.estado !== 'ar' && !J.est.lingua, onde()); dedo(0); anda(3); ok('soltou: nada preso', !A().mirando); fimDoVoo(); });
}
// 4. toque de verdade no botão
if (faz('botao')) {
const bot = await p.evaluate(() => { diante('rio'); const b = J.ui.botoes().carta, r = document.querySelector('canvas').getBoundingClientRect(); return b && { x: b.x / J.tela.larg * innerWidth, y: b.y / J.tela.alt * innerHeight, b }; });
conta([['botão na tela, sem encostar nos outros', !!bot, bot]]);
if (bot) { await p.mouse.move(bot.x, bot.y); await p.mouse.down(); await testa((ok) => { anda(1); ok('dedo segura', A().mirando); let k = 0; while (k++ < 200 && !A().linha(J.sapo)?.certo) anda(1); }); await p.mouse.up(); await testa((ok) => { anda(1); ok('dedo solta: joga', A().voando); fimDoVoo(); ok('dedo acertou', /ALVO|NA CAIXA/.test(avisos.at(-1)), avisos.at(-1)); });
  await p.evaluate(() => { anda(40); }); await p.mouse.down(); await testa((ok) => { anda(10); ok('mira de novo', A().mirando); dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 })); anda(2); ok('sistema tomou o dedo: guarda a carta', !A().mirando && !A().voando); }); await p.mouse.up(); }
}
// 5. longe, de costas, na corrida: sem botão. A câmera volta à altura que estava
if (faz('camera')) {
await testa((ok) => { diante('rio', Math.PI); ok('de costas: sem botão', !A().alvoAgora && !J.est.arremesso); vai(-20, 60, 1); anda(5); ok('longe: sem botão', !J.est.arremesso, A().alvoAgora?.id);
  diante('mirante'); anda(200); J.cam.pitch = 0.42; anda(5); const a = J.cam.pitch; joga(); fimDoVoo(); anda(240); ok('câmera volta à altura de antes', Math.abs(J.cam.pitch - a) < 0.05, [a, J.cam.pitch]);
  const C = J.cap4.corrida; vai(-20, -33); C.comecar(); for (let i = 0; i < 900 && C.estado()?.fase !== 'corre'; i++) anda(1); diante('rio'); ok('na corrida: sem botão', C.correndo() && !J.est.arremesso); dedo(1); anda(3); dedo(0); ok('na corrida: não joga', !A().ocupado); C.desistir(); anda(30); diante('rio'); ok('depois da corrida volta', !!J.est.arremesso); });
// 6. a câmera não dá tranco: mira, joga, erra, volta e ainda gira com o dedo, nas cinco caixas
await testa((ok) => { for (const { id } of A().caixas) for (const erra of [0, 1]) { diante(id); anda(30); let pior = 0, ant = null, perdeu = 0; const v = J.cam.alvo.clone(), mede = (n) => { for (let k = 0; k < n; k++) { anda(1); const c = J.camera.position, q = J.camera.quaternion.clone(); if (![c.x, c.y, c.z].every(Number.isFinite)) perdeu = 99; if (ant) pior = Math.max(pior, ant.angleTo(q)); ant = q; v.set(J.sapo.x, J.sapo.y + 0.3, J.sapo.z).project(J.camera); if (Math.abs(v.x) > 0.95 || Math.abs(v.y) > 0.98) perdeu++; } };
    dedo(1); mede(1); let k = 0; if (erra) mede(12); else while (k++ < 200 && !A().linha(J.sapo)?.certo) mede(1); dedo(0); mede(30); if (erra) J.controle.inclina = 0.1; mede(220); ok(`câmera ${id}${erra ? ' errando' : ''}: suave e com o sapo na tela`, pior < 0.06 && !perdeu, [+pior.toFixed(3), perdeu]); } });
}
if (erros.length) { falhas++; console.log('ERROS', erros.slice(0, 5)); } await fechar(); console.log(falhas ? `${falhas} FALHAS` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
