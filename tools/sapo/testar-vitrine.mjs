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
// dentro de casa: se a prévia de um quadro falhar, a janela repete a última prévia boa do mesmo item ou fica no fundo da vitrine,
// e nunca mostra a sala por trás (vídeo do celular, 30/12: a janela alternava entre a mítica e a sala da casa)
const c = await ev(async () => { const J = __jogo, D = J.divertido, T = J.tela, gl = __motor.renderer.getContext();
  const { SALA } = await import('./js/terreno.js'); J.est.dentro = true; __motor.casa.sala.add(J.sapo.corpo); J.sapo.colocar(SALA.x, SALA.z + SALA.d / 2 - 0.9); q(30); J.est.falas.length = 0;
  const P = J.est.painel; P.irPara('mitica'); P.sel = 1; q(5);
  const ler = () => { const r = P.recorte, kx = T.fator / T.f3, H = T.alt3 / kx, j = [r.x * kx, (H - r.y - r.h) * kx, r.w * kx, r.h * kx].map(Math.round), b = new Uint8Array(j[2] * j[3] * 4); gl.readPixels(j[0], j[1], j[2], j[3], gl.RGBA, gl.UNSIGNED_BYTE, b); return b; };
  const quadro = () => { window.__desenhar = true; __quadros(1); window.__desenhar = false; return ler(); };
  const iguais = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 2) n++; return n; };
  const fundo = __motor.casa.previa.cena.background, cor = [fundo.r, fundo.g, fundo.b].map((v) => Math.round(v * 255));
  const foraDoFundo = (a) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - cor[0]) > 2 || Math.abs(a[i + 1] - cor[1]) > 2 || Math.abs(a[i + 2] - cor[2]) > 2) n++; return n; };
  const boa = quadro(), outra = quadro(); const vitrine = P.vitrine; P.vitrine = () => { throw new Error('teste: prévia falhou'); };
  const w = console.warn; console.warn = () => {};
  const falhou = quadro(); P.sel = 0; q(1); const outroItem = quadro(); P.vitrine = vitrine; console.warn = w;
  return { px: boa.length / 4, mexe: iguais(boa, outra), repete: iguais(boa, falhou), fundo: foraDoFundo(outroItem), temMitica: foraDoFundo(boa) };
});
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, x); };
ok('a vitrine não troca a comida nem o tema do mapa a cada quadro', r.por30quadros.comida === 0 && r.por30quadros.mitico === 0, r.por30quadros);
ok('as pegadas da mítica vestida continuam no chão com a loja aberta', r.pegadasNaLoja === r.pegadasAntes && r.pegadasAntes > 0 && r.vestido === 'dragao', r);
ok('dentro de casa a janela mostra a mítica', c.temMitica > c.px * 0.2, c);
ok('quadro em que a prévia falha repete a última prévia boa (não a sala)', c.repete <= c.mexe + c.px * 0.02, c);
ok('item novo cuja prévia falha deixa a janela no fundo da vitrine', c.fundo === 0, c);
ok('sem erros', !a.erros.length, a.erros.slice(0, 3).join(' | ')); await a.fechar(); process.exit(ruim ? 1 : 0);
