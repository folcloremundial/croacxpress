// Treino: sobe os muros com toques de verdade (dedo parado no analógico, como quem joga), confere fôlego, linha do pulo, escorregão,
// ROLAR e o recomeço da lição, e o meio-termo do analógico. Uso: node testar-treino.mjs [pasta] [saida]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', saida] = process.argv.slice(2); if (saida) mkdirSync(saida, { recursive: true });
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 2 });
let ruim = 0, nf = 0; const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'ERRO', n, x); if (!c) ruim++; };
const q = (n) => p.evaluate((n) => __quadros(n), n);
const foto = async (n) => { if (!saida) return; await p.evaluate(() => { window.__desenhar = true; for (const x of document.body.children) if (!x.querySelector('canvas') && x.tagName !== 'CANVAS') x.style.display = 'none'; __quadros(1); }); await p.screenshot({ path: `${saida}/${String(++nf).padStart(2, '0')}-${n}.png` }); await p.evaluate(() => { window.__desenhar = false; }); };
const dedo = (tipo, id, x, y) => p.evaluate(([tipo, id, x, y]) => { const k = innerWidth / __jogo.tela.larg; document.querySelector('canvas').dispatchEvent(new PointerEvent(tipo, { pointerId: id, clientX: x * k, clientY: y * k, bubbles: true, cancelable: true, pointerType: 'touch' })); }, [tipo, id, x, y]);
const est = () => p.evaluate(() => { const s = __jogo.sapo, e = __jogo.est, T = __jogo.patio.treino; return { x: s.x + 400, y: s.y, z: s.z, vy: s.vy, estado: s.estado, gr: !!s.grudado, gu: !!s.guiado, st: s.stamina, prev: s.previa && { n: s.previa.pts.length, parede: s.previa.parede, pode: s.previa.pode, y: s.previa.fim.y }, perigo: s.perigo, rola: s.rola, tonto: s.tonto, passo: e.tut.passo, tombos: e.tut.tombos, rolou: e.tut.rolou, alto: T.alto.y, env: T.envelopeM.visible, f: __jogo.controle.ler().f, trans: !!e.trans, zona: e.zona }; });
const calar = () => p.evaluate(() => { __jogo.est.falas = []; });
const licao = async (t, x, z, y) => { await p.evaluate(([t, x, z, y]) => { const J = __jogo, e = J.est, C = J.patio.cena; e.fase = 'tutorial'; e.zona = 'patio'; C.add(J.sapo.corpo); J.patio.reiniciar(); e.trans = null; e.tut = { passo: t, iniciado: false, comidas: 0 }; J.sapo.colocar(x - 400, z, y); J.sapo.rumo = J.sapo.rumoAlvo = 0; J.cam.yaw = Math.PI / 2; J.sapo.stamina = 100; }, [t, x, z, y]); await q(4); await calar(); await q(30); };
const seta = async () => { const b = await p.evaluate(() => { const t = __jogo.tela; return [t.larg - (t.margem?.d ?? 0) - 22, t.alt - (t.margem?.b ?? 0) - 24]; }); await dedo('pointerdown', 3, ...b); await q(3); await dedo('pointerup', 3, ...b); };
// o analógico fica travado no canto: o dedo encosta no meio dele, onde o jogo o desenha
const [JX, JY] = await p.evaluate(() => { const l = __jogo.controle.lugar(); return [l.x, l.y]; });
/** aponta o analógico para uma direção do mundo (força 0 a 1) e deixa o dedo lá */
const aponta = async (dx, dz, px = 40) => { const [a, b] = await p.evaluate(([dx, dz]) => { const y = __jogo.cam.yaw, c = Math.cos(y), n = Math.sin(y); return [dx * c - dz * n, dx * n + dz * c]; }, [dx, dz]); await dedo('pointerup', 1, JX, JY); await dedo('pointerdown', 1, JX, JY); await dedo('pointermove', 1, JX + a * px, JY + b * px); };

// ── analógico: três distâncias, sem trocar de modo no meio-termo ──
await licao(4, 0, -7);
{ const f = []; await dedo('pointerdown', 1, JX, JY); for (const d of [4, 13, 24, 25, 26, 24, 21, 19, 34, 43]) { await dedo('pointermove', 1, JX, JY - d); f.push((await est()).f); } await dedo('pointerup', 1, JX, JY);
  ok('analógico: anda até 25 px, pula depois, e volta só abaixo de 20', f.slice(0, 4).every((v) => v < 0.5) && f[4] >= 0.5 && f[5] >= 0.5 && f[6] >= 0.5 && f[7] < 0.5 && f[8] > 0.6 && f[9] === 1, f.map((v) => v.toFixed(2)).join(' ')); }

// ── subir os muros: o dedo fica o tempo todo apontado para o primeiro muro ──
await licao(6, 2.4, 9.6); let e = await est();
await aponta(0, -1, 14); await q(2); await seta(); const sobe = []; let pulos = 0, fotos = 0, soltou = 0, minimo = 100;
for (let k = 0; k < 700; k++) { await q(1); e = await est(); if (e.env === false) break; minimo = Math.min(minimo, e.st);
  if (e.gr && e.prev) { if (!sobe.length || Math.abs(sobe[sobe.length - 1] - e.y) > 0.4) { sobe.push(e.y); await q(22); e = await est(); if (!e.gr) soltou++; if (fotos++ < 4) await foto('grudado'); await seta(); pulos++; for (let i = 0; i < 9 && fotos < 4; i++) { await q(2); if (i === 4) await foto('voando'); } } }
  if (e.estado === 'chao' && pulos > 1 && e.y < 1) break; }
ok('sobe até o envelope com o dedo parado', e.env === false || e.y > 3.5, `alturas ${sobe.map((v) => v.toFixed(2)).join(' → ')} · fim ${e.y.toFixed(2)} · ${pulos} toques · fôlego mínimo ${minimo.toFixed(0)}`); ok('não solta sozinho da pedra', soltou === 0); await foto('no-alto'); await dedo('pointerup', 1, JX, JY);

// ── fôlego: grudado gasta; acabou, escorrega até o chão sem cair tonto ──
await licao(6, 2.4, 9.6); await aponta(0, -1, 14); await q(2); await seta(); await q(40); let a = await est(); await q(60); let b = await est(); ok('grudado gasta fôlego e fica firme', a.gr && b.gr && b.st < a.st && Math.abs(a.y - b.y) < 0.02, `${a.st.toFixed(0)} → ${b.st.toFixed(0)}`);
await p.evaluate(() => { __jogo.sapo.stamina = 20; }); await q(60); await foto('folego-baixo'); await q(200); e = await est(); ok('sem fôlego escorrega até o chão', !e.gr && e.y < 0.6 && !(e.tonto > 0), e.y.toFixed(2)); await dedo('pointerup', 1, JX, JY);

// ── cambalhota ──
await licao(7, 0, 5); await q(200); e = await est(); ok('a lição começa no alto do muro', e.y > e.alto - 0.1, e.y.toFixed(2)); await calar(); await q(20); await foto('alto');
const pula = async () => { await aponta(0, -1, 40); await seta(); let n = 0; for (; n < 200; n++) { await q(1); e = await est(); if (e.perigo || e.estado !== 'ar' && n > 30) break; } await dedo('pointerup', 1, JX, JY); return e; };
e = await pula(); ok('o botão aparece', e.perigo, `y ${e.y.toFixed(2)}`); let nq = 0; for (; nq < 400 && (await est()).perigo; nq++) { await q(1); if (nq === 25) await foto('botao-rolar'); } ok('tempo para tocar', nq > 60, `${(nq / 60).toFixed(1)} s`); await q(30); e = await est(); ok('sem tocar: fica tonto e tenta de novo', e.tombos === 1); await foto('tonto'); await q(200); e = await est(); ok('volta para o alto', e.y > e.alto - 0.1 && e.passo === 7);
await pula(); await q(15); await dedo('pointerdown', 3, 260, 70); await dedo('pointerup', 3, 260, 70); await q(8); await foto('bolinha'); for (let k = 0; k < 200 && (await est()).passo === 7; k++) await q(1); e = await est(); ok('um toque em qualquer lugar da direita rola', e.passo === 8 && !(e.tonto > 0)); await q(8); await foto('rolou');
ok('sem erros', !erros.length, erros.join(' | ')); console.log(ruim ? `${ruim} ERROS` : 'TUDO CERTO'); await fechar(); process.exit(ruim ? 1 : 0);
