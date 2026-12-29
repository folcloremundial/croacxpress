// Versões leves do corpo de sapo para a Nina: junta arestas pelo erro quadrático (fica sempre num ponto que já existia, então os pesos e as
// cores continuam valendo). node tools/sapo/serra/emagrecer.mjs → sapo/assets/serra-bases.{json,bin}
import { readFileSync, writeFileSync } from 'node:fs';
const A = new URL('../../../sapo/assets/', import.meta.url).pathname, j = JSON.parse(readFileSync(A + 'pantano-bases.json')).sapo, b = readFileSync(A + 'pantano-bases.bin');
const I = new Int16Array(b.buffer.slice(b.byteOffset + j.off, b.byteOffset + j.off + j.n * 6)), ex = b.subarray(j.off + j.n * 6, j.off + j.n * 6 + j.n * j.passo);
const id = new Map(), P = [], W = [], F = [], Q = [];
for (let t = 0; t < j.n; t += 3) { const f = []; for (let k = t; k < t + 3; k++) { const c = `${I[k * 3]},${I[k * 3 + 1]},${I[k * 3 + 2]}`; if (!id.has(c)) { id.set(c, P.length); P.push([I[k * 3], I[k * 3 + 1], I[k * 3 + 2]].map((v) => v / 32767 * j.esc)); W.push([...ex.subarray(k * 4, k * 4 + 3)]); } f.push(id.get(c)); } if (new Set(f).size === 3) F.push([...f, ex[t * 4 + 3]]); }
const sub = (a, b) => a.map((v, i) => v - b[i]), cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const plano = (n, d, w) => [n[0] * n[0], n[0] * n[1], n[0] * n[2], n[0] * d, n[1] * n[1], n[1] * n[2], n[1] * d, n[2] * n[2], n[2] * d, d * d].map((v) => v * w), soma = (a, b) => { for (let i = 0; i < 10; i++) a[i] += b[i]; };
const erro = (q, [x, y, z]) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
const normal = (f, p = (v) => P[v]) => cruz(sub(p(f[1]), p(f[0])), sub(p(f[2]), p(f[0])));
P.forEach(() => Q.push(new Array(10).fill(0))); const ar = new Map();
for (const f of F) { const n = normal(f), l = Math.hypot(...n) || 1e-9, u = n.map((v) => v / l), q = plano(u, -dot(u, P[f[0]]), l); for (let k = 0; k < 3; k++) { soma(Q[f[k]], q); const a = f[k], c = f[(k + 1) % 3], e = a < c ? `${a},${c}` : `${c},${a}`; (ar.get(e) ?? ar.set(e, []).get(e)).push({ f, u }); } }
for (const [e, l] of ar) if (l.length === 1 || l[0].f[3] !== l[1].f[3]) { const [a, c] = e.split(',').map(Number), d = sub(P[c], P[a]), n = cruz(d, l[0].u), m = Math.hypot(...n) || 1e-9, u = n.map((v) => v / m), q = plano(u, -dot(u, P[a]), dot(d, d) * (l.length === 1 ? 20 : 3)); soma(Q[a], q); soma(Q[c], q); }   // a divisa entre as cores fica no lugar
const de = P.map(() => new Set()); F.forEach((f, i) => { for (let k = 0; k < 3; k++) de[f[k]].add(i); }); const vivo = new Set(F.keys()), saidas = {};
const custo = (a, c) => { const q = Q[a].map((v, i) => v + Q[c][i]); return erro(q, P[c]) + 1e-7 * dot(sub(P[a], P[c]), sub(P[a], P[c])); };
const pode = (a, c) => { for (const i of de[a]) { const f = F[i]; if (f.includes(c)) continue; const n = normal(f), m = normal(f, (v) => P[v === a ? c : v]); if (dot(n, m) < 0.25 * Math.hypot(...n) * Math.hypot(...m)) return false; } return true; };
const guarda = (nome) => { const L = [...vivo].map((i) => F[i]), n = L.length * 3, pos = new Int16Array(n * 3), e = new Uint8Array(n * 4); L.forEach((f, t) => { for (let k = 0; k < 3; k++) { P[f[k]].forEach((v, c) => { pos[(t * 3 + k) * 3 + c] = Math.round(v / j.esc * 32767); }); e.set([...W[f[k]], f[3]], (t * 3 + k) * 4); } }); saidas[nome] = { n, pos, e }; };
const metas = [['nina0', +(process.argv[2] ?? 2050)], ['nina1', 820], ['nina2', 300]];
let heap = []; const poe = (a) => { let m = null, d = 1e9; for (const i of de[a]) for (const c of F[i].slice(0, 3)) if (c !== a) { const q = custo(a, c); if (q < d && pode(a, c)) { d = q; m = c; } } return m === null ? null : [d, a, m]; };
const melhor = P.map((_, a) => poe(a));
for (const [nome, meta] of metas) { while (vivo.size > meta) {
  let b = null; for (const q of melhor) if (q && (!b || q[0] < b[0])) b = q; if (!b) break; const [, a, c] = b, viz = new Set();
  for (const i of [...de[a]]) { const f = F[i]; for (let k = 0; k < 3; k++) viz.add(f[k]); if (f.includes(c)) { vivo.delete(i); for (let k = 0; k < 3; k++) de[f[k]].delete(i); } else { f[f.indexOf(a)] = c; de[c].add(i); } }
  soma(Q[c], Q[a]); de[a].clear(); melhor[a] = null; for (const i of de[c]) for (let k = 0; k < 3; k++) viz.add(F[i][k]); viz.delete(a); for (const v of viz) melhor[v] = de[v].size ? poe(v) : null;
} guarda(nome); }
const J = {}, partes = []; let off = 0; for (const k in saidas) { const s = saidas[k]; J[k] = { off, n: s.n, esc: j.esc, passo: 4 }; for (const x of [Buffer.from(s.pos.buffer), Buffer.from(s.e.buffer)]) { partes.push(x); off += x.length; } if (off % 2) { partes.push(Buffer.alloc(1)); off++; } console.log(k, s.n / 3, 'triângulos'); }
writeFileSync(A + 'serra-bases.json', JSON.stringify(J)); writeFileSync(A + 'serra-bases.bin', Buffer.concat(partes)); console.log(off, 'bytes');
