// Quanto a vitrine da loja manda para a placa por quadro, olhando o Guardião do Luar com o Dragão vestido (perfil ALTO).
//   node tools/sapo/medir-vitrine.mjs [raiz]
import { abrir } from './bancada.mjs';
const a = await abrir(process.argv[2] ?? '.', { virtual: true, desenhar: false, dpr: 1, busca: '&loja', opcoes: { grafico: 2, graficoAuto: false } });
const r = await a.p.evaluate(() => { window.q = (n = 1) => __quadros(n); const J = __jogo, D = J.divertido; J.irParaJogo(); q(200); J.est.falas.length = 0;
  J.est.skins = { cerejeira: 1, dragao: 1, luar: 1 }; D.vestir('dragao'); q(20);
  D.abrirLoja(); const P = J.est.painel; P.irPara('mitica'); P.sel = 2; P.escolher(); q(30);
  const e0 = __gl.envio; q(120);
  return { kbPorQuadro: +((__gl.envio - e0) / 120 / 1024).toFixed(1) }; });
console.log(JSON.stringify(r), a.erros.slice(0, 2)); await a.fechar();
