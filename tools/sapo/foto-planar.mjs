// O planeio com a folha, em fotos: reto, na curva e dentro do vento que sobe; de lado, de frente, de costas e na câmera do jogo. Mede também o que não pode mudar no voo.
//   node tools/sapo/foto-planar.mjs [pasta do jogo] [pasta das fotos] [reto,curva,vento,medida,soltar]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', FOTOS, quais = 'reto,curva,vento,medida,soltar'] = process.argv.slice(2); if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const SALVO = { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 } };
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo: SALVO });
await p.evaluate(async () => {
  const J = window.J = __jogo, s = J.sapo, M = __motor; J.irParaJogo?.(); __quadros(60); for (let k = 0; k < 600 && J.est.trans; k++) __quadros(1); await J.entrarNoNinho(); __quadros(150); { const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; } J.clima?.irParaHora?.(11);
  window.anda = (n, f) => { for (let k = 0; k < n; k++) { J.est.falas = []; __quadros(1); f?.(k); } }; window.tecla = (k, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true }));
  /** solta o sapo no ar, com a folha aberta, no ponto (x, z) do Ninho */
  window.solta = (x, z, y, rumo) => { const N = J.ninho; N.segurar(false); tecla('w', 0); N.reiniciar(s); s.colocar(N.X0 + x, N.Z0 + z, y); s.stamina = s.folegoMax; N.base = y; s.rumo = s.rumoAlvo = rumo; J.cam.yaw = rumo + Math.PI; J.cam.alvo.set(s.x, y + 0.6, s.z); Object.assign(s, { estado: 'ar', t: 0.3, vx: 0, vz: 0, vy: 1, vy0: 6, alto: true, miudo: null }); s.y = y; N.segurar(true); };
  /** foto de estúdio em volta do sapo: ângulo contado da frente dele */
  window.clique = (giro, dist, alto, fov = 34, mira = 0) => { window.__desenhar = true; if (giro === null) { __quadros(1); return; } __quadros(1); const C = M.camera.clone(), m = s.marcha, a = s.rumo + giro; C.fov = fov; C.near = 0.1; C.updateProjectionMatrix(); const y = m.y + 0.75 + mira; C.position.set(m.x + Math.sin(a) * dist, y + alto, m.z + Math.cos(a) * dist); C.lookAt(m.x, y, m.z); C.updateMatrixWorld(); M.renderer.setRenderTarget(null); M.renderer.render(M.cenaAtual(), C); };
});
const foto = async (n, a) => { if (!FOTOS) return; await p.evaluate((a) => clique(...a), a); await p.screenshot({ path: `${FOTOS}/${n}.png` }); await p.evaluate(() => { window.__desenhar = false; }); };
const CASOS = { reto: { x: 14, z: -34, y: 30, r: 2.4, n: 90 }, curva: { x: 14, z: -34, y: 30, r: 2.4, n: 70, vira: 1 }, vento: null };
for (const c of quais.split(',').filter((c) => c in CASOS)) {
  const r = await p.evaluate(([c, o]) => { const N = J.ninho, s = J.sapo; if (!o) { const q = N.VENTOS[0]; o = { x: q.x - 0.9, z: q.z, y: 0, r: 0.6, n: 70, parado: 1 }; } solta(o.x, o.z, o.y, o.r); anda(12); if (!o.parado) tecla('w', 1); anda(o.n); if (o.vira) { tecla('d', 1); anda(24); }
    const m = [s.vx, s.vy, s.vz, s.y].map((v) => +v.toFixed(3)); return { caso: c, aberta: N.aberta, noVento: !!N.noVento, m, peso: null }; }, [c, CASOS[c]]); console.log(JSON.stringify(r));
  for (const [n, a] of [['jogo', [null]], ['lado', [Math.PI / 2, 3.6, 0.1]], ['frente', [0.35, 3.6, 0.2]], ['costas', [2.7, 3.6, 0.9]], ['maos', [0.9, 1.7, 0.75, 34, 0.42]]]) { await foto(`${c}-${n}`, a); }
  await p.evaluate(() => { tecla('w', 0); tecla('d', 0); J.ninho.segurar(false); anda(20); });
}
// a pega e a suavidade: voa, vira para os dois lados, passa pelo vento, fecha e pousa. Nenhuma pata pode dar tranco
if (quais.includes('medida') || process.argv.length < 5) {
  const r = await p.evaluate(() => { const s = J.sapo, N = J.ninho, C = s.corpo, V = C.position.constructor, os = [], q = new V(); let ant = null, antv = null; C.traverse((b) => { if (b.isBone && /foot|hand|head|wrist|ankle|low/i.test(b.name)) os.push(b); }); const o = { pega: 0, tranco: 0, onde: '', membros: os.length };
    const olha = (fase) => () => { C.updateMatrixWorld(true); const P = os.map((b) => C.worldToLocal(b.getWorldPosition(q)).toArray()); if (s.planaW > 0.98) o.pega = Math.max(o.pega, s.pegaErro ?? 9); if (ant) { const v = P.map((a, i) => a.map((x, k) => x - ant[i][k])); if (antv) v.forEach((a, i) => { const d = Math.hypot(...a.map((x, k) => x - antv[i][k])); if (d > o.tranco) { o.tranco = d; o.onde = `${fase} ${os[i].name} ${s.estado}`; } }); antv = v; } ant = P; };
    solta(14, -34, 30, 2.4); anda(30); tecla('w', 1); anda(60, olha('reto')); tecla('d', 1); anda(50, olha('direita')); tecla('d', 0); tecla('a', 1); anda(50, olha('esquerda')); tecla('a', 0); tecla('w', 0); anda(60, olha('solto'));
    const w = N.VENTOS[0]; solta(w.x - 0.9, w.z, 0, 0.6); ant = antv = null; anda(30); anda(100, olha('vento')); const A = N.areas[0]; solta(A.u ?? 0, A.v ?? 0, A.y + 3, 0.6); ant = antv = null; anda(20); anda(400, () => { if (s.estado === 'ar') olha('pousando')(); }); N.segurar(false); anda(40); o.fim = { estado: s.estado, folha: N.folha.visible, lugar: N.folha.position.toArray().map((x) => +x.toFixed(2)), w: s.planaW }; o.pega = +o.pega.toFixed(4); o.tranco = +o.tranco.toFixed(4); return o; });
  const bom = r.pega < 0.02 && r.tranco < 0.06 && !r.fim.folha && r.fim.w < 0.01; if (!bom) erros.push('medida'); console.log(bom ? 'ok    ' : 'FALHOU', 'mãos no cabo, sem tranco e volta à pose no pouso', JSON.stringify(r));
}
// soltar quando quiser: em qualquer hora do voo e dentro do vento, a mão abre no mesmo instante e a folha fecha; segurou de novo, agarra outra vez
if (quais.includes('soltar') || process.argv.length < 5) {
  const r = await p.evaluate(() => { const s = J.sapo, N = J.ninho, o = [], w = N.VENTOS[0]; for (const [nome, x, z, y] of [['voando', 14, -34, 30], ['no vento', w.x - 0.9, w.z, 0]]) { solta(x, z, y, 2.4); anda(40); const a = s.maoFechada; N.segurar(false); anda(1); const b = s.maoFechada, c = N.aberta; anda(24); const vy = s.vy, some = !N.folha.visible; N.segurar(true); anda(30); o.push({ nome, fechou: a, abriuNoInstante: !b && !c, some, caiu: vy < -1, agarrouDeNovo: s.maoFechada && N.aberta }); N.segurar(false); anda(10); } return o; });
  for (const q of r) { const bom = q.fechou && q.abriuNoInstante && q.some && q.agarrouDeNovo; if (!bom) erros.push('soltar'); console.log(bom ? 'ok    ' : 'FALHOU', `soltar e agarrar de novo (${q.nome})`, JSON.stringify(q)); }
}
console.log(erros.length ? 'ERROS ' + JSON.stringify(erros.slice(0, 4)) : 'sem erros'); await fechar(); process.exit(erros.length ? 1 : 0);
