// O atalho de conta de sapo/js/veloz.js tem de devolver exatamente os mesmos bits do navegador.   node tools/sapo/testar-veloz.mjs
import { abrir } from './bancada.mjs';
const b = await abrir(new URL('../../sapo', import.meta.url).pathname, { virtual: true, desenhar: false }), r = await b.p.evaluate(async () => {
  const f = document.createElement('iframe'); document.body.appendChild(f); const O = f.contentWindow.Math.hypot, N = Math.hypot, R = Math.random; let dif = 0, ex = null; const v = () => { const e = R(); return e < 0.03 ? 0 : (R() - 0.5) * 10 ** (e * 9 - 4); };
  const ve = (...a) => { const x = O(...a), y = N(...a); if (!Object.is(x, y)) { dif++; ex ??= [a, x, y]; } };
  for (let i = 0; i < 1500000; i++) { const a = v(), c = v(), d = v(); ve(a, c); ve(a, c, d); } for (const a of [0, -0, NaN, Infinity, -Infinity, 1e-320, 1e300, undefined, null, '3']) for (const c of [0, -0, 1, NaN, Infinity, 1e-320, null]) { ve(a, c); ve(a, c, 2); ve(c, 2, a); } ve(); ve(5); ve(1, 2, 3, 4);
  return { trocou: O !== N && String(N).includes('raiz'), dif, ex };
});
const certo = r.trocou && !r.dif && !b.erros.length; console.log(certo ? 'TUDO CERTO' : 'FALHOU', JSON.stringify(r), b.erros.slice(0, 3)); await b.fechar(); process.exit(certo ? 0 : 1);
