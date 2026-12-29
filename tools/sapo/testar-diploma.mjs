// Fim do treino, do jeito do jogador: o diploma, as falas fechadas, a caminhada até o portão e a chegada no Vale, sem erro nem tela parada.
//   node tools/sapo/testar-diploma.mjs [pasta do jogo]
import { resolve } from 'node:path';
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ? resolve(process.argv[2]) : new URL('../../sapo', import.meta.url).pathname;
const b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, salvo: { fase: undefined, tutFeito: 0, vistos: {} }, menu: true });
const r = await b.p.evaluate(() => {
  const J = __jogo, e = J.est; J.irParaJogo(); let erro = null, quadros = 0; const anda = (n) => { for (let k = 0; k < n; k++) { try { __quadros(1); } catch (x) { erro ??= x.message; quadros++; } if (e.falas.length) e.falas = []; } };
  for (let k = 0; k < 900 && (e.zona !== 'patio' || e.trans); k++) anda(1); e.tut.passo = 99; anda(120); const parado = [erro, quadros, e.fase, e.zona];
  const P = { x: -400 + 6.2, z: -13.6 }; J.sapo.colocar(P.x, P.z + 0.6); anda(400); return { parado, zona: e.zona, vale: !!e.vistos.vale, erro };
});
console.log(!r.erro && r.zona === 'vale' ? 'TUDO CERTO' : 'FALHOU', JSON.stringify(r), b.erros.slice(0, 2)); await b.fechar(); process.exit(r.erro ? 1 : 0);
