// Desempenho no celular: modo leve automático abaixo de 40 quadros por segundo, teto do passo, partículas, desenhos do sapo e o jogo empacotado.
//   node tools/sapo/testar-celular.mjs        (o pacote de sapo/dist precisa estar pronto: npm --prefix sapo run build)
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { abrir } from './bancada.mjs';
let falhas = 0; const ok = (n, v, d = '') => { console.log(v ? 'ok     ' : 'FALHOU ', n, v ? '' : JSON.stringify(d)); if (!v) falhas++; };
const abre = (toque, auto = true) => abrir(resolve('sapo'), { virtual: true, desenhar: false, toque, tela: { width: 844, height: 390 }, dpr: 3, opcoes: { grafico: 1, graficoAuto: auto } });
const prepara = (p) => p.evaluate(() => { const g = __jogo.graficos; window.corre = (s, ms) => { for (let t = 0; t < s * 1000; t += typeof ms === 'function' ? 28 : ms) { __jogo.est.falas = []; __quadros(1, null, typeof ms === 'function' ? ms(t) : ms); } return { alivio: g.alivio, nivel: g.nivel, part: +__jogo.uniformes.fracaoPart.value.toFixed(2) }; }; window.zera = () => { g.aplicar(1, g.estilo); __jogo.opc.grafico = 1; g.usa = 1; g.avisou = false; g.lento = null; g.medidor.recomecar(); }; __jogo.uniformes ??= __motor.uniformes; });
await Promise.all([(async () => {
  const b = await abre(true), { p } = b; await prepara(p); let r;
  r = await p.evaluate(() => { zera(); return corre(8, 1000 / 60); }); ok('a 60: nada muda', !r.alivio && r.nivel === 1 && r.part === 0.5, r);
  r = await p.evaluate(() => { zera(); return corre(5.2, (t) => (t % 84 < 28 ? 34 : 25)); }); ok('a 36 por 3 s: entra o modo leve', r.alivio && r.nivel === 1 && r.part === 0.3, r);
  r = await p.evaluate(() => corre(5, (t) => (t % 84 < 28 ? 34 : 25))); ok('continuou abaixo de 40 no modo leve: cai para o BÁSICO', r.nivel === 0, r);
  r = await p.evaluate(() => { zera(); return corre(14, 1000 / 30); }); ok('travado em 30 pela economia de bateria: só o modo leve', r.alivio && r.nivel === 1, r);
  r = await p.evaluate(() => { zera(); corre(60, 1000 / 60); return corre(6, (t) => (t % 84 < 28 ? 34 : 25)); }); ok('esquentou depois de um minuto: o modo leve ainda entra', r.alivio, r);
  r = await p.evaluate(() => { zera(); corre(2, 1000 / 60); __quadros(1, null, 600); return corre(4, 1000 / 60); }); ok('um engasgo sozinho não muda nada', !r.alivio && r.nivel === 1, r);
  r = await p.evaluate(() => { corre(0.2, 16); const a = __jogo.est.t; __quadros(1, null, 400); return __jogo.est.t - a; }); ok('um engasgo de 0,4 s anda no máximo 0,05 s', r > 0.01 && r <= 0.0501, r);
  r = await p.evaluate(() => { let n = 0; __jogo.sapo.corpo.parent.getObjectByName('pernasSapo').children.forEach((o) => n++); __quadros(1); return [n, __motor.renderer.info.render.calls]; }); ok('pernas e pés em 4 desenhos', r[0] === 4 && r[1] < 80, r);
  r = await p.evaluate(async () => { __jogo.irSerra(); const espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); for (let k = 0; k < 6000 && (__jogo.est.zona !== 'serra' || __jogo.est.trans || __jogo.est.montando); k++) { __quadros(1); if (__jogo.est.montando || k % 20 === 0) await espera(); } return __jogo.sapo.pernas.children.map((o) => o.geometry.attributes.position.array.length); });
  ok('na Serra (memória dos outros mapas solta) as pernas continuam lá', r.length === 4 && r.every((n) => n > 0), r);
  ok('sem erros', !b.erros.length, b.erros); await b.fechar();
})(), (async () => {
  const b = await abre(true, false), { p } = b; await prepara(p);
  let r = await p.evaluate(() => { zera(); return corre(9, 45); }); ok('qualidade escolhida à mão: só avisa', !r.alivio && r.nivel === 1, r); await b.fechar();
  const c = await abre(false); await prepara(c.p);
  r = await c.p.evaluate(() => { zera(); return corre(5.2, (t) => (t % 84 < 28 ? 34 : 25)); }); ok('computador: como antes', !r.alivio && r.part === 0.75, r); await c.fechar();
})()]);
const pronto = await readFile(resolve('sapo/dist/js/main.js'), 'utf8').catch(() => ''); ok('o pacote publicado leva o veloz.js', /Math\.hypot\s*=/.test(pronto) && /\.pulou\s*=|\.dono\s*=/.test(pronto));
console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
