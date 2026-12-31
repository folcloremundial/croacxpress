// Nada pode flutuar: mede cada peça de cada skin do catálogo contra o corpo do sapo (sentado, na pose do jogo) e reprova a que não
// encosta nele, nem direto nem por outra peça. Também mostra onde fica a boca, para dente e bico caírem no lugar.
//   node tools/sapo/conferir-skins.mjs <raiz> [ids separados por vírgula]
import { abrir } from './bancada.mjs';
const [raiz, quais = ''] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, salvo: { final: true, vidaVale: [1, 1, 1, 1], fase: 'fim', c2: { fase: 'fim' } } });
const r = await p.evaluate(async (quais) => {
  const J = window.__jogo, { RECEITAS } = await import('./js/catalogo.js'), { costurar } = await import('./js/receitas.js'), s = J.sapo, X = J.divertido.receitas, V = s.corpo.position.constructor, M4 = s.corpo.matrixWorld.constructor;
  J.irParaJogo?.(); __quadros(30); s.colocar(-6, 52); const PASSO = 0.012, C = 0.02, chave = (x, y, z) => `${Math.floor(x / C)},${Math.floor(y / C)},${Math.floor(z / C)}`;
  const amostra = (pos, fim) => { for (let i = 0; i + 8 < pos.length; i += 9) { const a = pos.slice(i, i + 9), l = Math.max(Math.hypot(a[3] - a[0], a[4] - a[1], a[5] - a[2]), Math.hypot(a[6] - a[0], a[7] - a[1], a[8] - a[2]), Math.hypot(a[6] - a[3], a[7] - a[4], a[8] - a[5])), n = Math.max(1, Math.min(60, Math.ceil(l / PASSO))); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const b = u / n, c = v / n, d = 1 - b - c; fim(a[0] * d + a[3] * b + a[6] * c, a[1] * d + a[4] * b + a[7] * c, a[2] * d + a[5] * b + a[8] * c); } } };
  const nuvem = (pos) => { const g = new Map(); amostra(pos, (x, y, z) => { const k = chave(x, y, z); if (!g.has(k)) g.set(k, []); const l = g.get(k); if (l.length < 6) l.push([x, y, z]); }); return g; };
  const perto = (A, B, max) => { const n = Math.ceil(max / C); let m = Infinity; for (const [k, l] of A) { const [i, j, q] = k.split(',').map(Number); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let c = -n; c <= n; c++) { const o = B.get(`${i + a},${j + b},${q + c}`); if (o) for (const P of l) for (const Q of o) { const d = Math.hypot(P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]); if (d < m) m = d; } if (m < 0.006) return m; } } return m; };
  const saida = [];
  for (const [id, f] of Object.entries(RECEITAS)) {
    if (quais && !quais.split(',').includes(id)) continue; J.est.skins[id] = 'teste'; J.divertido.vestir(id); J.est.falas.length = 0; __quadros(80); s.corpo.updateMatrixWorld(true); const inv = s.corpo.matrixWorld.clone().invert(), corpo = [], v = new V();
    for (const n of ['Green', 'Yellow', 'Red']) for (const m of s.partes[n]) { const g = m.geometry, I = g.index, N = I ? I.count : g.attributes.position.count; for (let i = 0; i < N; i++) { m.getVertexPosition(I ? I.getX(i) : i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); corpo.push(v.x, v.y, v.z); } }
    const NC = nuvem(corpo), ossos = ['Head', 'Torso', 'Hips'].map((n, i) => new M4().multiplyMatrices(inv, s.osso(n).matrixWorld).multiply(X.deRepouso[i]));
    const soltas = []; let total = 0;
    // parado e nos extremos do balanço (subida, queda, corrida, curva) e da asa: a mesma conta do shader em material.js
    for (const [pose, dx, dy, dz, bate, FOLGA] of [['parado', 0, 0, 0, 0, 0.02], ['subindo', 0, -0.17, -0.05, 1.2, 0.035], ['caindo', 0, 0.2, 0.05, -0.6, 0.035], ['correndo', 0, 0, -0.13, 0, 0.035], ['curva', 0.13, 0, 0, 0, 0.035]]) {
    const pecas = []; f.pecas.forEach((q, i) => { for (const lado of q[0].endsWith('2') ? [1, -1] : [1]) { const c = [...q]; c[0] = q[0][0]; if (lado < 0) { c[3] = [-q[3][0], q[3][1], q[3][2]]; c[5] = q[5] ? [q[5][0], -(q[5][1] ?? 0), -(q[5][2] ?? 0)] : null; if ('ho'.includes(c[0])) c[4] = [-q[4][0], q[4][1], q[4][2]]; } const g = costurar([c], X.base, X.paraParado), A = g.attributes.position, O = g.attributes.aOnde, W = g.attributes.aMov, pos = []; for (let k = 0; k < A.count; k++) { v.fromBufferAttribute(A, k); const fl = Math.max(0, Math.abs(v.x) - 0.15) * O.getZ(k) * bate, w = W.getX(k); v.y += fl + dy * w; v.x += dx * w - Math.sign(v.x) * Math.abs(fl) * 0.35; v.z += dz * w; v.applyMatrix4(ossos[O.getX(k)]); pos.push(v.x, v.y, v.z); } pecas.push({ i, nome: `${i}:${q[0]} ${q[1]} ${q[2]} [${c[3].map((x) => +x.toFixed(3))}]`, n: nuvem(pos) }); } });
    const presa = pecas.map((q) => perto(q.n, NC, FOLGA) <= FOLGA); let mudou = true; while (mudou) { mudou = false; pecas.forEach((q, i) => { if (!presa[i] && pecas.some((o, j) => presa[j] && perto(q.n, o.n, FOLGA) <= FOLGA)) presa[i] = mudou = true; }); }
    total = pecas.length; soltas.push(...pecas.filter((q, i) => !presa[i]).map((q) => `${pose} ${q.nome} a ${(perto(q.n, NC, 0.2) * 100).toFixed(0)} cm`)); }
    saida.push([id, total, soltas]);
  }
  J.divertido.vestir(null); __quadros(80); const inv = s.corpo.matrixWorld.clone().invert(), v = new V(), Y = [], G = []; for (const [n, l] of [['Green', G], ['Yellow', Y]]) for (const m of s.partes[n]) for (let i = 0; i < m.geometry.attributes.position.count; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); if (v.z > 0.15 && v.y > 0.2) l.push(v.toArray()); }
  const boca = []; for (let z = 0.2; z < 0.48; z += 0.04) { const g = G.filter((q) => Math.abs(q[2] - z) < 0.022), y = Y.filter((q) => Math.abs(q[2] - z) < 0.022); if (g.length && y.length) boca.push(`z ${z.toFixed(2)}: beirada de cima ${Math.min(...g.map((q) => q[1])).toFixed(3)}, queixo ate ${Math.max(...y.map((q) => q[1])).toFixed(3)}, meia largura ${Math.max(...y.map((q) => Math.abs(q[0]))).toFixed(3)}`); }
  return { saida, boca };
}, quais);
let ruim = 0; for (const [id, n, l] of r.saida) { ruim += l.length; console.log(`${l.length ? 'FALHOU' : 'ok'} ${id}: ${n} peças${l.length ? `, ${l.length} soltas` : ', todas presas'}`); for (const s of l) console.log('   ' + s); }
console.log(r.boca.join('\n')); if (erros.length) console.log('ERRO', erros.slice(0, 3)); await fechar(); process.exit(ruim || erros.length ? 1 : 0);
