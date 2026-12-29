// Olhos dos moradores do Pântano: fechados, nada do globo, da íris ou do brilho pode aparecer, de nenhum lado; abertos, os dois aparecem.
// (Câmera dentro de outro olho não conta.) Compara a foto normal com outra em que o olho nem existe: têm de ser iguais.   node tools/sapo/testar-olhos.mjs [pasta do jogo]
import { abrir } from './bancada.mjs';
const { p, erros, fechar } = await abrir(process.argv[2] ?? 'sapo', { virtual: true, tela: { width: 320, height: 240 }, dpr: 1 }); let ruim = 0; const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'ERRO', n, x); if (!c) ruim++; };
const r = await p.evaluate(async () => {
  const THREE = await import('three'), M = await import('./js/pantano-moradores.js'), { versaoLonge } = await import('./js/geo.js'); await M.carregarBases('./assets/'); window.__desenhar = true;
  const W = 160, ren = new THREE.WebGLRenderer({ antialias: false }), gl = ren.getContext(); ren.setSize(W, W, false); ren.setPixelRatio(1); const out = {};
  const sem = (g) => { const o = g.attributes.aOlho.array, f = []; for (let i = 0; i < g.attributes.position.count; i += 3) if (![2, 3].includes(Math.floor(o[i * 4 + 3]))) f.push(i, i + 1, i + 2); const n = g.clone(); n.setIndex(f); return n; };
  for (const id of ['maestro', 'cururu', 'rita', 'pim', 'girinos', 'ladislau', 'jaca']) {
    const q = M[id](), cena = new THREE.Scene(); cena.background = new THREE.Color(0xff00ff); q.mesh.frustumCulled = false; cena.add(q.mesh); const g = q.mesh.geometry, o = g.attributes.aOlho.array, olhos = new Map(); for (let i = 0; i < o.length; i += 4) if (o[i + 3] === 3) { const P = g.attributes.position.array, k = i / 4 * 3, e = [o[i], o[i + 1], o[i + 2]], c = e.map((v) => v.toFixed(3)).join(); olhos.set(c, { e, r: Math.max(olhos.get(c)?.r ?? 0, Math.hypot(P[k] - e[0], P[k + 1] - e[1], P[k + 2] - e[2])) }); }
    const res = out[id] = { olhos: olhos.size, fura: 0, furaLonge: 0, aberto: 1e9, tri: g.attributes.position.count / 3 }, perto = [g, sem(g)], l = versaoLonge(g, 0.07), longe = [l, sem(l)], a = new Uint8Array(W * W * 4), b = new Uint8Array(W * W * 4);
    const difere = ([g1, g2], pose, e, rr, y, x) => { q.posar(pose); const cam = new THREE.PerspectiveCamera(24, 1, 0.02, 80), d = rr * 7; cam.position.set(e[0] + Math.sin(y) * Math.cos(x) * d, e[1] + Math.sin(x) * d, e[2] + Math.cos(y) * Math.cos(x) * d); for (const k of olhos.values()) if (cam.position.distanceTo(new THREE.Vector3(...k.e)) < k.r * 1.5) return 0; cam.lookAt(...e); const v = [a, b]; [g1, g2].forEach((gg, i) => { q.mesh.geometry = gg; ren.render(cena, cam); gl.readPixels(0, 0, W, W, gl.RGBA, gl.UNSIGNED_BYTE, v[i]); }); let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) n++; return n; };
    for (const { e, r } of olhos.values()) { for (const x of [-0.35, 0.1, 0.6, 1.1]) for (let k = 0; k < 8; k++) for (const olhar of [[0, 0], [0.34, -0.2], [-0.34, 0.2]]) { const c = [{ pisca: 1, olhar }, e, r, k * Math.PI / 4, x]; res.fura = Math.max(res.fura, difere(perto, ...c)); if (!olhar[0]) res.furaLonge = Math.max(res.furaLonge, difere(longe, ...c)); }
      res.aberto = Math.min(res.aberto, difere(perto, { pisca: 0 }, e, r, 0, 0.1)); }
  }
  return out;
});
for (const [id, v] of Object.entries(r)) { ok(`${id}: ${v.olhos} olhos fecham de verdade, vistos de todos os lados`, v.fura === 0 && v.furaLonge === 0, `pontos de olho aparecendo: ${v.fura} de perto, ${v.furaLonge} na versão de longe`); ok(`${id}: abertos, aparecem`, v.aberto > 300, `${v.aberto} pontos · ${v.tri} triângulos`); }
ok('sem erros', !erros.length, erros.slice(0, 2).join(' | ')); await fechar(); console.log(ruim ? `ERROS: ${ruim}` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
