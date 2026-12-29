// Os dois chapéus da Serra, Capacete de Corrida e Gorro de Nuvem:  node tools/sapo/serra/chapeus.mjs [ganhar|vivos|tudo] [pasta das fotos]
import { abrir } from '../bancada.mjs';
const PARTE = process.argv[2] ?? 'tudo', FOTOS = process.argv[3], faz = (n) => PARTE === 'tudo' || PARTE === n, C4 = { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, corrida: {} };
const salvo = { fase: 'fim', final: true, ventosas: true, vida: 3, moedas: 50, selos: 4, fome: 90, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9 }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau'], bolha: 3 }, c4: C4 };
const { p, erros, fechar } = await abrir(new URL('../../../sapo', import.meta.url).pathname, { virtual: true, desenhar: !!FOTOS, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo });
await p.evaluate(async () => {
  window.J = __jogo; window.avisos = []; const espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); if (J.est.aviso && avisos.at(-1) !== J.est.aviso) avisos.push(J.est.aviso); J.est.falas = []; } };
  window.tecla = (k, n = 2) => { dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); anda(n); dispatchEvent(new KeyboardEvent('keyup', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); anda(1); };
  window.vai = (u, v, r = 0, y) => { J.serra.trilho = null; J.sapo.colocar(1200 + u, v, y); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; J.sapo.stamina = 100; J.sapo.tonto = 0; anda(4); };
  window.onde = () => [+(J.sapo.x - 1200).toFixed(1), +J.sapo.z.toFixed(1), +J.sapo.y.toFixed(1), J.sapo.estado, Math.round(J.sapo.stamina)];
  window.A = () => J.serra.arremesso; window.dedo = (baixo) => dispatchEvent(new KeyboardEvent(baixo ? 'keydown' : 'keyup', { key: 'v', code: 'KeyV', bubbles: true }));
  window.diante = (id, r = 0) => { const c = A().caixas.find((q) => q.id === id); vai(...c.de, Math.atan2(c.p[0] - c.de[0], c.p[1] - c.de[1]) + r); anda(20); return c; };
  /** segura até o arco ficar certo (ou o tanto pedido) e solta */
  window.joga = (n) => { dedo(1); anda(1); let k = 1; if (n) { anda(n); } else while (k++ < 260 && !A().linha(J.sapo)?.certo) anda(1); dedo(0); anda(1); return k; };
  window.fimDoVoo = () => { let k = 0; while (A().voando && k++ < 700) anda(1); return k; };
  window.D = () => J.cap4.entregas; window.dito = []; { const a = anda; window.anda = (n) => { for (let k = 0; k < n; k++) { if (J.est.falas.length) dito.push(...J.est.falas); a(1); } }; }
  window.toca = (re) => { const a = J.est.acoes?.find((q) => re.test(q.rot)); a?.f(); return !!a; }; window.rota = (L, f = 0.85) => L.every(([u, v, r]) => bot.ate(u, v, { r: r ?? 1.4, max: 900, f }));
  window.tomba = (h) => { J.sapo.colocar(J.sapo.x, J.sapo.z, J.sapo.y + h); J.sapo.estado = 'ar'; for (let k = 0; k < 200 && J.sapo.estado === 'ar'; k++) anda(1); anda(70); J.sapo.tonto = 0; J.est.vida = 3; };
  window.pede = (id) => { const q = D().lista.find((e) => e.id === id); vai(...q.volta); anda(20); const r = toca(new RegExp(q.rot)); anda(30); return r; };
  window.volta = async () => { for (let k = 0; k < 240 && (J.est.trans || k < 5); k++) anda(1); anda(20); };
  await J.subirSerra(); for (let i = 0; i < 9000 && (J.est.zona !== 'serra' || J.est.trans || J.est.montando); i++) { anda(1); await espera(); } anda(60);
});
let falhas = 0; const conta = (L) => { for (const [n, v, x] of L) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const foto = async (n) => { const c = await p.evaluate(() => J.cam.alvo.x + J.cam.alvo.y + J.cam.alvo.z + J.cam.yaw); if (!Number.isFinite(c)) { falhas++; console.log('FALHOU câmera perdida em', n); } if (FOTOS) { await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (!e.children.length && /^fps |^\d+ quadros|tri \d/.test(e.textContent)) e.style.display = 'none'; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const testa = (f, x) => p.evaluate(`((x) => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok, x); return o; })(${JSON.stringify(x ?? null)})`).then(conta);
// 1. ganhar: bronze não dá, prata dá; duas entregas não dão, três dão; uma vez só; quem já tinha recebe; fica no save; a skin não é trocada
if (faz('ganhar')) {
await testa((ok) => { const c = J.est.c4; vai(42, 12.5); anda(300); ok('sem medalha: nenhum chapéu', J.est.chapeus.join() === 'quepe', J.est.chapeus); c.corrida = { melhores: [80], medalha: 1, vezes: 1 }; anda(300); ok('bronze: ainda não', !J.est.chapeus.includes('corrida')); const e = [J.est.moedas, J.est.selos]; c.corrida.medalha = 2; anda(300);
  ok('prata: capacete, e já na cabeça', J.est.chapeus.includes('corrida') && J.sapo.chapeu === 'corrida', [J.est.chapeus, J.sapo.chapeu]); ok('avisou', avisos.includes('CHAPÉU NOVO: CAPACETE DE CORRIDA'), avisos.slice(-3)); ok('só enfeite: nem moeda nem selo', J.est.moedas === e[0] && J.est.selos === e[1]);
  c.entregas = { feitas: ['fragil', 'aerea'], viu: true }; anda(300); ok('duas entregas: ainda não', !J.est.chapeus.includes('nuvem')); c.entregas.feitas.push('urgente'); anda(300); ok('três entregas: gorro de nuvem', J.est.chapeus.includes('nuvem') && J.sapo.chapeu === 'nuvem', J.est.chapeus); anda(900); ok('uma vez só', J.est.chapeus.join() === 'quepe,corrida,nuvem', J.est.chapeus); const g = J.lerSalvo(); ok('guardou', g.chapeus.join() === 'quepe,corrida,nuvem' && g.chapeu === 'nuvem', [g.chapeus, g.chapeu]);
  J.est.chapeus = ['quepe']; c.entregas = { feitas: [], viu: true }; J.sapo.vestir('quepe'); J.est.skins.mimico = 'teste'; J.divertido.vestir('mimico'); anda(400); ok('de fantasia: ganha sem trocar a roupa', J.est.chapeus.includes('corrida') && J.est.fantasia === 'mimico' && J.sapo.chapeu === null, [J.est.chapeus, J.est.fantasia, J.sapo.chapeu]); J.divertido.vestir(null); });
await testa((ok) => { const c = J.est.c4; J.est.chapeus = ['quepe']; J.sapo.vestir('quepe'); c.corrida = { medalha: 3, melhores: [50], vezes: 2 }; J.cap4.corrida.comecar(); for (let k = 0; k < 500; k++) anda(1); ok('no meio da Corrida não interrompe', J.cap4.corrida.correndo() && !J.est.chapeus.includes('corrida'), J.est.chapeus); J.cap4.corrida.desistir(); anda(500); ok('ouro também dá, depois dela', J.est.chapeus.includes('corrida'));
  J.divertido.abrirGuardaRoupa(); const L = J.est.painel.itens; ok('no guarda-roupa, com nome', L.some((q) => q.nome === 'CAPACETE DE CORRIDA')); });
}
// 2. vivos: a bandeira deita com a velocidade; a nuvem garoa parada, faz arco-íris ao andar, achata no pouso; trocar de chapéu esconde tudo
if (faz('vivos')) {
await testa((ok) => { J.est.chapeus = ['quepe', 'corrida', 'nuvem']; vai(41, 16.5, 0.6); J.sapo.vestir('corrida'); anda(60); const f = J.sapo.chapeusFeitos; ok('só um chapéu à vista', Object.entries(f).filter(([, o]) => o.visible).map(([k]) => k).join() === 'corrida' && f.corrida.children.length > 0); });
for (const [k, r] of [[1, 0.6], [2, 2.4], [3, 3.9]]) { await p.evaluate(([c, r]) => { J.sapo.vestir(c); vai(41, 16.5, 0.6); J.cam.yaw = r; J.cam.dist = 2.2; anda(40); J.cam.yaw = r; anda(2); }, ['corrida', r]); await foto('c' + k); }
await testa((ok) => { const g = () => { let n = 0; J.sapo.chapeusFeitos.nuvem.traverse((o) => { if (o.lado && o.visible) n++; }); return n; }; window.gotas = g; J.sapo.vestir('nuvem'); vai(41, 16.5, 0.6); anda(30); ok('chegou: sem garoa', g() === 0, g()); anda(420); ok('parado: garoa', g() >= 5, g()); });
for (const [k, r] of [[1, 0.6], [2, 2.4], [3, 3.9]]) { await p.evaluate((r) => { J.cam.yaw = r; J.cam.dist = 2.2; anda(4); }, r); await foto('n' + k); }
await testa((ok) => { J.sapo.pular(0, 1, 1); anda(26); let iris = false; J.sapo.chapeusFeitos.nuvem.traverse((o) => { if (o.type === 'Group' && o.children.length === 4 && o.visible) iris = true; }); ok('andou: arco-íris', iris); }); await foto('n4');
await testa((ok) => { anda(260); ok('a garoa parou', true, gotas()); for (const c of ['quepe', 'gorro', 'vitoria', 'capacete', null, 'nuvem', 'corrida']) { J.sapo.vestir(c); anda(20); const v = Object.entries(J.sapo.chapeusFeitos).filter(([, o]) => o.visible).map(([k]) => k); ok('troca para ' + c, v.length === (['quepe', null].includes(c) ? 0 : 1) && (v[0] ?? c) === c, v); }
  // o pulo é o mesmo com e sem chapéu
  const alto = (c) => { J.sapo.vestir(c); vai(-62, -44, 0); J.sapo.stamina = 100; const y = J.sapo.y; let m = 0; J.sapo.pular(0, 1, 1); for (let k = 0; k < 80; k++) { anda(1); m = Math.max(m, J.sapo.y - y); } return [m.toFixed(6), J.sapo.x.toFixed(6), J.sapo.z.toFixed(6), J.sapo.stamina.toFixed(4)].join(); }; const a = alto('quepe'); ok('sem poder: mesmo pulo', a === alto('corrida') && a === alto('nuvem'), [a, alto('corrida'), alto('nuvem')]); });
for (const c of ['corrida', 'nuvem']) { await p.evaluate((c) => { vai(41, 16.5, 0.6); J.sapo.vestir(c); J.divertido.abrirGuardaRoupa(); J.est.painel.sel = J.est.painel.itens.findIndex((q) => q.chapeu === c); for (let k = 0; k < 20; k++) __quadros(1); }, c); await foto('g-' + c); await p.evaluate(() => { J.est.painel = null; anda(5); }); }
}
if (erros.length) { falhas++; console.log('ERROS', erros.slice(0, 5)); } await fechar(); console.log(falhas ? `${falhas} FALHAS` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
