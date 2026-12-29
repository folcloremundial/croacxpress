// A nuvem particular do Vale (só chove no sapo):  node tools/sapo/testar-nuvenzinha.mjs [pasta das fotos]
import { abrir } from './bancada.mjs';
const FOTOS = process.argv[2], salvo = { fase: 'cartas', tutFeito: 2, vida: 3, moedas: 20, selos: 1, fome: 60, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true } };
const { p, erros, fechar } = await abrir(new URL('../../sapo', import.meta.url).pathname, { virtual: true, desenhar: !!FOTOS, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo });
let falhas = 0; const testa = async (f) => { for (const [n, v, x] of await p.evaluate(`(() => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok); return o; })()`)) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^fps |^\d+ quadros|tri \d/.test(e.textContent)) e.style.display = 'none'; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
await p.evaluate(() => { window.J = __jogo; J.irParaJogo?.(); J.est.titulo = false; J.est.jaComecou = true; window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); J.est.falas.length = 0; } }; anda(40); J.sapo.colocar(-6, 52); anda(60);
  window.bolha = () => J.sapo.mochila.bolha.visible && J.sapo.mochila.b; window.chuva = () => J.eventos.chuva; });
await testa((ok) => { ok('no Vale, antes do fim da história', J.est.zona === 'vale' && J.est.fase !== 'fim'); ok('antes: sem chuva e sem bolha', !chuva().visible && !bolha()); J.eventos.forcar('nuvem'); ok('começou', J.eventos.ativo?.nome === 'nuvem'); anda(50); ok('a nuvem chega antes da chuva', !chuva().visible); anda(110); const U = chuva().material.uniforms;
  ok('chovendo forte', chuva().visible && U.forca.value === 1, U.forca.value); ok('a coluna está em cima do sapo', Math.hypot(U.nuvem.value.x - J.sapo.x, U.nuvem.value.z - J.sapo.z) < 0.4, [U.nuvem.value.x - J.sapo.x, U.nuvem.value.z - J.sapo.z]); ok('vai da nuvem até o chão', U.nuvem.value.y - U.chao.value > 1.4, U.nuvem.value.y - U.chao.value); ok('a bolha fechou na bolsa', bolha() > 0.9, bolha());
  const c = J.cam.camera ?? J.camera, v = U.nuvem.value.clone(); if (c) { v.project(c); ok('a nuvem cabe na tela', Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.95, [v.x, v.y]); } });
await foto('nv1');
await p.evaluate(() => { J.cam.yaw += 2.6; anda(30); }); await foto('nv2');
await testa((ok) => { const U = chuva().material.uniforms; dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); anda(70); ok('correndo, ela vem atrás', Math.hypot(U.nuvem.value.x - J.sapo.x, U.nuvem.value.z - J.sapo.z) < 0.6, Math.hypot(U.nuvem.value.x - J.sapo.x, U.nuvem.value.z - J.sapo.z)); });
await foto('nv3');
await testa((ok) => { dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW', bubbles: true })); const f = J.est.fome; let n = 0; while (J.eventos.ativo && n++ < 1200) anda(1); ok('acabou sozinha', !J.eventos.ativo && !chuva().visible, n); anda(6); });
await foto('nv4');
await testa((ok) => { anda(150); ok('a bolha abriu', !bolha(), J.sapo.mochila.b); J.eventos.forcar('nuvem'); anda(200); J.eventos.forcar('balao'); anda(150); ok('trocar de encontro apaga a chuva e a bolha', !chuva().visible && !bolha()); });
if (erros.length) { falhas++; console.log('ERRO', erros.slice(0, 3)); } await fechar(); console.log(falhas ? `${falhas} FALHAS` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
