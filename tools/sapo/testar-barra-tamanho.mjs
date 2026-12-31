// A barra de notificação do Android descendo e subindo: o jogo não se remonta (nem pixel, nem câmera, nem botões mudam), só diminui um
// pouco inteiro e centrado enquanto ela está lá, e volta igual. Em tela cheia no celular, a borda de cima fica livre de botões para ela.
//   node tools/sapo/testar-barra-tamanho.mjs [raiz] [pasta das fotos]  (o testar-barra.mjs confere o gesto de puxar)
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz = '.', FOTOS] = process.argv.slice(2); if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v || x === '' ? '' : JSON.stringify(x)); };
for (const [nome, tela, barra] of [['deitado 844x390', { width: 844, height: 390 }, { width: 844, height: 362 }], ['em pé 360x800', { width: 360, height: 800 }, { width: 360, height: 772 }], ['em pé 412x915', { width: 412, height: 915 }, { width: 412, height: 887 }]]) {
  const a = await abrir(raiz, { virtual: true, desenhar: false, tela, dpr: 2, toque: true }), { p } = a, ev = (f, x) => p.evaluate(f, x);
  await ev(() => { __jogo.irParaJogo(); __quadros(120); __jogo.est.falas.length = 0; __jogo.est.cartao = null; __quadros(240); __jogo.est.falas.length = 0; document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; });
  const medir = () => ev(() => { const T = __jogo.tela, c = T.canvas.getBoundingClientRect(), u = document.querySelectorAll('#game-container canvas')[1]?.getBoundingClientRect(), v = innerWidth, h = innerHeight; return { fator: T.fator, larg: T.larg, alt: T.alt, larg3: T.larg3, alt3: T.alt3, aspecto: __motor.camera.aspect, cabe: c.left >= -0.5 && c.top >= -0.5 && c.right <= v + 2 && c.bottom <= h + 2, c: [c.left, c.top, c.width, c.height].map(Math.round), encolhida: !!T.encolhida }; });
  const foto = async (k) => { if (FOTOS) { await ev(() => { window.__desenhar = true; __quadros(2); window.__desenhar = false; }); await p.screenshot({ path: `${FOTOS}/${k}-${nome.split(' ').at(-1)}.png` }); } };
  const antes = await medir(); await foto('antes');
  await p.setViewportSize(barra); await p.waitForTimeout(300); const com = await medir(); await foto('com-barra');
  const igual = (x, y) => ['fator', 'larg', 'alt', 'larg3', 'alt3', 'aspecto'].every((k) => x[k] === y[k]);
  await ev(() => { document.hasFocus = () => false; });
  ok(`${nome}: a barra desceu e o jogo não se remontou (pixel, câmera e botões iguais)`, igual(antes, com), { antes, com });
  ok(`${nome}: o jogo inteiro cabe na tela que sobrou, sem nada embaixo da barra`, com.cabe && com.encolhida, com);
  await p.setViewportSize(tela); await p.waitForTimeout(300); const volta = await medir();
  ok(`${nome}: a barra subiu e o jogo voltou igual ao de antes`, igual(antes, volta) && !volta.encolhida && JSON.stringify(volta.c) === JSON.stringify(antes.c), { antes, volta });
  for (let i = 0; i < 6; i++) { await p.setViewportSize(i % 2 ? tela : barra); await p.waitForTimeout(120); }
  ok(`${nome}: puxar e soltar a barra várias vezes não remonta nada`, igual(antes, await medir()));
  await ev(() => { document.hasFocus = () => true; }); await p.setViewportSize(barra); await p.waitForTimeout(300); await ev(() => __quadros(360)); const fica = await medir();
  ok(`${nome}: se a tela ficou menor de vez (saiu da tela cheia), depois de 5 s o jogo usa o espaço todo`, !fica.encolhida && fica.cabe && fica.alt3 * fica.larg3 < antes.alt3 * antes.larg3 + 1, fica);
  await p.setViewportSize(tela); await p.waitForTimeout(300);
  const m = await ev(() => { const T = __jogo.tela, D = window.__deitado, s = D.semBarra; const sem = { ...T.margem }; D.semBarra = () => true; T.ajustar(); const com = { ...T.margem }; D.semBarra = s; T.ajustar(); return { sem, com, girada: T.girada, r: Math.ceil(28 * T.dpr / T.fator) }; });
  const lado = m.girada ? 'e' : 'c';
  ok(`${nome}: em tela cheia no celular, a borda de cima do aparelho fica livre para a barra`, m.com[lado] >= m.r && m.sem[lado] < m.r, m);
  if (FOTOS) { await ev(() => { window.__deitado.semBarra = () => true; __jogo.tela.ajustar(); }); await foto('tela-cheia-margem'); }
  ok(`${nome}: sem erros`, !a.erros.length, a.erros.slice(0, 3)); await a.fechar();
}
console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
