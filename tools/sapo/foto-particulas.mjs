// As partículas em fotos e em números: pulo, pouso, mega pulo, brilhos, folhas e fumaça no pátio do Vale; dica do planador e coluna de vento no Ninho.
//   node tools/sapo/foto-particulas.mjs [pasta do jogo] [pasta das fotos] [vale,dica]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', FOTOS, quais = 'vale,dica'] = process.argv.slice(2); if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const SALVO = { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 } };
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo: SALVO });
const conta = (bom, nome, o) => { if (!bom) erros.push(nome); console.log(bom ? 'ok    ' : 'FALHOU', nome, JSON.stringify(o)); };
await p.evaluate(() => { const J = window.J = __jogo; J.irParaJogo?.(); __quadros(60); for (let k = 0; k < 600 && J.est.trans; k++) __quadros(1); { const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; } J.clima?.irParaHora?.(11); window.anda = (n, f) => { for (let k = 0; k < n; k++) { J.est.falas = []; __quadros(1); f?.(k); } };
  window.nuvem = () => { let r = null; __motor.cenaAtual().traverse((m) => { if (m.isPoints && m.geometry.attributes.aExtra) r = m; }); return r; }; });
const foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { window.__desenhar = true; __quadros(1); window.__desenhar = false; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
if (quais.includes('vale')) {
  const mede = () => p.evaluate(() => { const g = nuvem().geometry, n = g.drawRange.count, a = g.attributes, o = { n, tipos: {}, tam: [9, 0], alfa: [9, 0] }; for (let i = 0; i < n; i++) { const t = a.aTam.array[i]; if (!t) continue; const k = a.aExtra.array[i * 3], f = a.aExtra.array[i * 3 + 1]; o.tipos[k] = (o.tipos[k] ?? 0) + 1; if (k === 1) { o.tam = [Math.min(o.tam[0], t), Math.max(o.tam[1], t)]; o.alfa = [Math.min(o.alfa[0], f), Math.max(o.alfa[1], f)]; } } o.tam = o.tam.map((x) => +x.toFixed(2)); o.alfa = o.alfa.map((x) => +x.toFixed(2)); return o; });
  const ev = (tipo, forca) => p.evaluate(([tipo, forca]) => { anda(60); J.sapo.eventos.push({ tipo, alto: true, forca }); anda(7); }, [tipo, forca]);
  for (const [n, t, f] of [['pulo', 'pulo', 0.4], ['pouso', 'pouso', 0.8], ['mega', 'mega', 1]]) { await ev(t, f); const m = await mede(); conta((m.tipos[1] ?? 0) >= (n === 'pulo' ? 4 : 8) && m.tam[1] > m.tam[0] * 1.3, `poeira do ${n}`, m); await foto(n); await p.evaluate(() => anda(9)); await foto(n + '-2'); }
  await p.evaluate(() => { anda(60); const s = J.sapo, E = __jogo.efx?.emitir; const P = [[[10, 7, 9], 0, 2, -1.1], [[11, 11, 3], 1.8, 1, 0], [[6, 6, 13], -0.1, 2, 1.1]]; if (E) for (let q = 0; q < 26; q++) { for (const [cores, grav, tam, dx] of P) E({ x: s.x + dx + (Math.random() - 0.5) * 0.7, y: s.y + 0.4 + Math.random(), z: s.z + (Math.random() - 0.5) * 0.5, vx: 0.1, vy: 0.4, vz: 0, grav, vida: 1.4, cores, tam }); anda(2); } window.__tem = !!E; });
  const m = await mede(); console.log('mistura', await p.evaluate(() => __tem), JSON.stringify(m)); await foto('mistura');
  await p.evaluate(() => anda(260)); const v = await mede(); console.log('sobra depois', JSON.stringify(v));
}
if (quais.includes('dica')) {
  const r = await p.evaluate(async () => { const s = J.sapo; await J.entrarNoNinho(); __quadros(150); const N = J.ninho, D = 'PULE DA BEIRA E, NO AR, SEGURE O PULO', o = {}, le = () => J.missao?.() ?? null; J.est.c5 ??= {}; const c = J.est.c5; c.lugares = ['varanda']; c.falou = ['urbano']; N.reiniciar(s); anda(20); o.chao = le();
    const alto = () => { s.y += 8; Object.assign(s, { estado: 'ar', t: 0.3, vx: 0, vz: 0, vy: 1, vy0: 6, alto: true, miudo: null }); N.segurar(true); }; alto(); anda(30); o.voando = le(); o.aberta = N.aberta; N.segurar(false); anda(12); o.soltou = le(); for (let k = 0; k < 600 && s.estado === 'ar'; k++) anda(1); anda(10); o.pousou = le(); o.D = D; return o; });
  conta(r.chao === r.D && r.aberta && r.voando !== r.D && r.soltou !== r.D && r.pousou === r.D, 'a dica some ao abrir a folha e volta no chão', r);
}
console.log(erros.length ? 'ERROS ' + JSON.stringify(erros.slice(0, 4)) : 'sem erros'); await fechar(); process.exit(erros.length ? 1 : 0);
