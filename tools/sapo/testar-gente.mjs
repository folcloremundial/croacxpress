// Moradores do Pântano: cada um no seu lugar, se mexendo e falando do seu jeito; o tronco que vem no apito do Ladislau, a Pim que se
// esconde e volta, o Seu Jaca que acorda e abre a neblina. Uso: node tools/sapo/testar-gente.mjs [pasta do jogo] [pasta das fotos]
import { mkdirSync } from 'node:fs'; import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', saida = process.argv[3]; if (saida) mkdirSync(saida, { recursive: true });
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, contar: true, busca: '&pantano=1', dpr: 1 });
let ruim = 0; const ok = (nome, c, extra = '') => { console.log(c ? 'ok  ' : 'ERRO', nome, extra); if (!c) ruim++; };
const foto = async (n) => { if (!saida) return; await p.evaluate(() => { window.__desenhar = true; for (const x of document.body.children) if (!x.querySelector('canvas') && x.tagName !== 'CANVAS') x.style.display = 'none'; __quadros(1); }); await p.screenshot({ path: `${saida}/${n}.png` }); await p.evaluate(() => { window.__desenhar = false; }); };
await p.evaluate(() => {
  __jogo.irPantano(); __quadros(5); const j = __jogo, N = j.gente.npcs; j.est.falas = [];
  /** põe o sapo a d metros na frente (ou no lado a) do morador, olhando para ele */
  window.__ir = (id, d = 2.4, a = 0) => { const n = N[id], r = n.rumo + a, s = j.sapo; s.estado = 'chao'; s.vx = s.vy = s.vz = 0; s.colocar(n.x + Math.sin(r) * d, n.z + Math.cos(r) * d); s.rumo = s.rumoAlvo = r + Math.PI; j.cam.yaw = r; j.cam.pitch = 0.28; j.est.falas = []; };
  window.__ossos = (id) => N[id].mesh.material.uniforms.osso.value.map((m) => [...m.elements]).flat();
});
const r = await p.evaluate(() => {
  const j = __jogo, G = j.gente, out = {};
  for (const n of G.lista) { __ir(n.id, n.id === 'jaca' ? 4.2 : 2.4, n.id === 'pim' ? 0.4 : 0); __quadros(20); let placa = null, dito = null; const a = __ossos(n.id), var_ = a.map(() => 0); let max = 0;
    for (let k = 0; k < 420; k++) { __quadros(1); j.est.falas = []; const b = j.est.baloes.find((b) => b.quem === n.nome); if (b) { dito = b.texto; placa = b.placa; } if (k % 6 === 0) __ossos(n.id).forEach((v, i) => { max = Math.max(max, Math.abs(v - a[i])); if (!Number.isFinite(v)) max = NaN; }); }
    out[n.id] = { visto: n.visto, dito, placa, max, y: n.y - 0, d: Math.hypot(j.sapo.x - n.x, j.sapo.z - n.z) }; }
  return out;
});
for (const id in r) ok(`${id}: aparece e se mexe`, r[id].visto && r[id].max > (id === 'jaca' ? 0.004 : 0.04) && r[id].max < 3, `mexeu ${r[id].max.toFixed(2)}`);
for (const id of ['maestro', 'cururu', 'rita']) ok(`${id}: está mudo e levanta placa`, r[id].placa === true && !!r[id].dito, r[id].dito);
for (const id of ['ladislau', 'girinos']) ok(`${id}: fala`, r[id].placa === false && !!r[id].dito, r[id].dito);
ok('Seu Jaca finge de tronco até alguém mexer com ele', r.jaca.dito === null);
// o coral tenta responder ao coaxo
{ const q = await p.evaluate(() => { __ir('rita', 2.4); __quadros(80); __jogo.coaxar(); let papo = 0; for (let k = 0; k < 100; k++) { __quadros(1); papo = Math.max(papo, __jogo.gente.npcs.rita.mesh.material.uniforms.papo.value.w); } __quadros(30); return { papo, t: __jogo.est.baloes.find((b) => b.placa)?.texto }; }); ok('coaxo perto da Rita: o papo enche e sai só uma placa', q.papo > 0.6 && !!q.t, `${q.papo.toFixed(2)} ${q.t}`); await foto('rita-tenta'); }
// Ladislau chama o tronco
{ const q = await p.evaluate(() => { const T = __jogo.pantano.troncos[0]; let k = 0; for (; k < 1500 && !(T.s > T.fim - 0.1); k++) __quadros(1); __ir('ladislau', 2.2); __quadros(10); const a = __jogo.est.acoes.find((a) => /TRONCO/.test(a.rot)), s0 = T.s; a?.f(); __quadros(25); window.__s0 = s0; return { a: a?.rot, s0 }; }); await foto('apito'); const z = await p.evaluate(() => { const T = __jogo.pantano.troncos[0]; let k = 0; for (; k < 900 && T.s > 0.1; k++) __quadros(1); const chegou = k / 60; __quadros(300); return { chegou, s: T.s }; }); ok('apito: o tronco vem e espera no cais', q.a && q.s0 > 3 && z.chegou < 5 && z.s < 0.3, `estava a ${q.s0.toFixed(1)} m, chegou em ${z.chegou.toFixed(1)} s`); }
{ const q = await p.evaluate(() => { __ir('ladislau', 6); const n = __jogo.gente.npcs.ladislau, X = []; for (let k = 0; k < 900; k++) { __quadros(1); __jogo.est.falas = []; X.push(n.z); } return Math.max(...X) - Math.min(...X); }); ok('Ladislau faz a ronda de lado', q > 1.2 && q < 3, `${q.toFixed(1)} m`); }
{ const q = await p.evaluate(() => { const n = __jogo.gente.npcs.ladislau, s = __jogo.sapo; __ir('ladislau', 1.2); __quadros(5); let m = 9; for (let k = 0; k < 200; k++) { __quadros(1); m = Math.min(m, Math.hypot(s.x - n.x, s.z - n.z)); } return m; }); ok('ninguém atravessa ninguém', q > 0.6, `${q.toFixed(2)} m`); }
// Pim: some quando assusta, volta com calma
{ const q = await p.evaluate(() => { const n = __jogo.gente.npcs.pim; __ir('pim', 1.9, 0.4); __quadros(400); const calma = n.medo; __jogo.coaxar(); __quadros(40); const susto = n.medo; return { calma, susto }; }); await foto('pim-escondida'); const z = await p.evaluate(() => { __quadros(420); return __jogo.gente.npcs.pim.medo; }); await foto('pim-calma'); ok('Pim se esconde do coaxo e volta quando há calma', q.calma < 0.2 && q.susto > 0.85 && z < 0.2, `${q.calma.toFixed(2)} → ${q.susto.toFixed(2)} → ${z.toFixed(2)}`); }
// Seu Jaca: sentar nele
{ const q = await p.evaluate(() => { const j = __jogo, n = j.gente.npcs.jaca, s = j.sapo, d = n.dorso[9]; n.acordado = 0; j.pantano.clar.forEach((c) => { c.t = 99; }); s.colocar(d.x, d.z); s.y = n.y + 1.3; s.estado = 'ar'; s.vy = 0; j.cam.yaw = 0.5; j.cam.pitch = 0.35; __quadros(60); const y = s.y - n.y; __quadros(130); return { y, em: n.em, dito: j.est.baloes.map((b) => b.texto).join() }; }); await foto('jaca-acorda'); const z = await p.evaluate(() => { const j = __jogo; let k = 0; for (; k < 700 && !j.pantano.clar.some((c) => c.t < c.dur); k++) __quadros(1); __quadros(45); return { s: k / 60, raio: Math.max(...j.pantano.clar.map((c) => (c.t < c.dur ? c.r : 0))), em: j.gente.npcs.jaca.em, y: j.sapo.y - j.gente.npcs.jaca.y }; }); await foto('jaca-boceja');
  ok('Seu Jaca aguenta o sapo e acorda', q.em && q.y > 0.4 && /TESTA/.test(q.dito), `altura ${q.y.toFixed(2)} ${q.dito}`); ok('o bocejo dele abre a neblina', z.raio > 11 && z.em && z.y > 0.4, `${z.s.toFixed(1)} s, raio ${z.raio}`); }
ok('conheceu os 7 vizinhos', await p.evaluate(() => { __quadros(200); return __jogo.est.teste.vizinhos.length; }) === 7);
ok('sem erros no console', !erros.length, erros.slice(0, 4).join(' | '));
console.log(ruim ? `${ruim} FALHAS` : 'TUDO CERTO'); await fechar(); process.exit(ruim ? 1 : 0);
