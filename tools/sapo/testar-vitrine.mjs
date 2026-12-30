// Vitrine da loja olhando uma mítica com outra mítica vestida: o tema, as pegadas e a comida dos insetos ficam com a vestida.
//   node tools/sapo/testar-vitrine.mjs [raiz]
import { abrir } from './bancada.mjs';
const a = await abrir(process.argv[2] ?? '.', { virtual: true, desenhar: false, dpr: 1, busca: '&loja' });
const { p } = a; const ev = (f, x) => p.evaluate(f, x);
const r = await ev(() => { window.q = (n = 1) => __quadros(n); const J = __jogo, D = J.divertido; J.irParaJogo(); q(200); J.est.falas.length = 0;
  J.est.skins = { cerejeira: 1, dragao: 1, luar: 1 }; D.vestir('dragao'); q(10);
  const conta = { tema: 0, comida: 0, mitico: 0 }; const embrulha = (o, k, n) => { const f = o[k]; o[k] = function (...x) { conta[n]++; return f.apply(this, x); }; };
  embrulha(window.__papel, 'tema', 'tema'); embrulha(D.comidas, 'vestir', 'comida'); embrulha(D.mitico, 'vestir', 'mitico');
  // deixa pegadas com a mítica vestida
  for (let i = 0; i < 40; i++) { J.sapo.x += 0.1; q(1); }
  const antes = D.mitico.estado().marcas;
  D.abrirLoja(); const P = J.est.painel; P.irPara('mitica'); P.sel = 2; P.escolher(); q(2); for (const k in conta) conta[k] = 0;
  window.__desenhar = true; q(30); window.__desenhar = false;
  return { por30quadros: conta, pegadasAntes: antes, pegadasNaLoja: D.mitico.estado().marcas, vestido: D.mitico.estado().id };
});
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, x); };
ok('a vitrine não troca a comida nem o tema do mapa a cada quadro', r.por30quadros.comida === 0 && r.por30quadros.mitico === 0, r.por30quadros);
ok('as pegadas da mítica vestida continuam no chão com a loja aberta', r.pegadasNaLoja === r.pegadasAntes && r.pegadasAntes > 0 && r.vestido === 'dragao', r);
ok('sem erros', !a.erros.length, a.erros.slice(0, 3).join(' | ')); await a.fechar(); process.exit(ruim ? 1 : 0);
