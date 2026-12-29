// Os seis segredos da Serra, um por um: node tools/sapo/serra/segredos.mjs
import { abrir } from '../bancada.mjs'; import { fileURLToPath } from 'node:url';
const { p, erros, fechar } = await abrir(fileURLToPath(new URL('../../../sapo', import.meta.url)), { virtual: true, desenhar: false, dpr: 1, tela: { width: 422, height: 195 }, busca: '&serra=1' });
await p.evaluate(async () => { __jogo.irSerra(); for (let i = 0; i < 6000 && __jogo.est.zona !== 'serra'; i++) { __quadros(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } __quadros(30); });
const r = await p.evaluate(() => {
  const J = __jogo, S = J.serra, Z = S.segredos, s = J.sapo, L = Z.lugares, R = {}, ok = /^[A-ZÀ-Ü0-9 .,!?:\-/'()]*$/, ditas = [];
  const vai = (u, v) => { s.colocar(1200 + u, v); J.est.falas = []; __quadros(6); }, q = (n) => __quadros(n, () => { for (const f of J.est.falas) if (!ditas.includes(f)) ditas.push(f); });
  vai(L.REGISTRO.u, L.REGISTRO.v - 1.1); s.y = s.sy = s.marcha.y = 19.6; s.estado = 'ar'; s.vy = 0; __quadros(30); R.pe = +s.y.toFixed(2); const a = Z.acoes(s); R.acao = a.map((x) => x.rot); a[0].f(); q(150); R.secou = S.queda.seca(); J.est.falas = []; q(60 * 27); R.voltou = !S.queda.seca(); R.registro = Z.achados.has('registro');
  vai(L.NINHO.u + 1, L.NINHO.v + 3.2); q(60); R.ovoSozinho = Z.achados.has('ovo'); J.est.falas = []; S.toque(s); q(40); R.ovoDeNovo = J.est.falas.length;
  vai(L.garrafa.x - 1200 + 1, L.garrafa.z); const b = Z.acoes(s); R.garrafa = b.map((x) => x.rot); b[0].f(); q(30);
  vai(84, 72); q(60 * 5); R.rodaMostrou = true; for (const i of [5, 4, 2, 0]) { const o = L.roda[i], c = [84, 72], d = Math.hypot(o.u - c[0], o.v - c[1]); vai(c[0] + (o.u - c[0]) / d * 5, c[1] + (o.v - c[1]) / d * 5); S.toque(s); q(20); } R.roda = Z.achados.has('roda');
  vai(-62, -44); q(60 * 5); R.apressado = Z.achados.has('apressado'); J.est.falas = []; S.toque(s); q(80);
  vai(33, -25); s.rumo = s.rumoAlvo = 0; q(5); S.eco(s, 0, 1, 1); q(120); R.cortina = Z.achados.has('cortina'); R.vao = S.queda.aberta();
  const G = Z.achados.size === Z.total; R.tudo = G; R.achados = Z.achados.size + '/' + Z.total; R.textosRuins = ditas.filter((t) => !ok.test(t)); R.ditas = ditas; return R;
});
console.log(JSON.stringify(r, null, 1), erros.slice(0, 5)); await fechar();
