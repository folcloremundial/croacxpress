// Peças de geometria low poly (sem índice, só posição + rampas): base de todos os objetos do mundo.
import { alisar } from './liso.js';
import * as THREE from 'three';
import { pintar, R } from './material.js';

/** marca um detalhe miúdo: vai para o fim da malha do bloco e, de longe, não é desenhado (corte em vegetacao.js) */
export const fino = (g) => { g.userData.fino = true; return g; };
/** Converte uma geometria do three em triângulos soltos só com posição, já transformada por m (Matrix4). */
export function solta(g, m) {
  const s = (g.index ? g.toNonIndexed() : g);
  const p = new THREE.BufferGeometry(); p.setAttribute('position', s.getAttribute('position').clone());
  if (m) p.applyMatrix4(m);
  p.userData.fino = g.userData.fino;
  return p;
}
export const mat4 = (x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
/** Peça pintada: geometria do three + transformação + rampa seca/viva + função de região (x, z). */
export function peca(g, m, seca, viva = seca, regiaoFn = null) { return pintar(solta(g, m), () => [seca, viva], regiaoFn); }
/** Madeira cortada: a face de um toco ou a ponta de uma tora. Casca em volta, madeira clara, um anel de idade, o miolo fora do centro e uma
 *  rachinha. r = raio do cilindro naquela ponta; m = onde fica o corte (olhando para +y). O cilindro vai ABERTO ({ openEnded }): duas
 *  tampas na mesma altura piscavam uma na outra. Os lados e o giro têm que ser os do cilindro. */
export function corteCru(r, { lados = 7, semente = 0 } = {}) {
  const PI2 = Math.PI * 2, ex = Math.cos(semente * 2.4) * 0.12, ez = Math.sin(semente * 2.4) * 0.12, faixa = [[], []];   // [casca e anéis, madeira]
  const D = [[1, 0], [0.86, 0.045], [0.56, 0.055], [0.45, 0.056], [0.13, 0.062]], pt = (k, i) => {
    const a = (i % lados) / lados * PI2, w = k > 1 ? 1 + 0.07 * Math.sin(a * 2 + semente) + 0.05 * Math.sin(a * 3 - semente * 1.7) : 1, d = D[k][0] * w, f = k > 1 ? 1 - D[k][0] : 0;
    return [(Math.sin(a) * d + ex * f) * r, D[k][1] * r, (Math.cos(a) * d + ez * f) * r];
  };
  for (let k = 0; k < 4; k++) for (let i = 0; i < lados; i++) { const a = pt(k, i), b = pt(k, i + 1), c = pt(k + 1, i), d = pt(k + 1, i + 1); faixa[k % 2].push(...a, ...b, ...c, ...c, ...b, ...d); }
  for (let i = 0; i < lados; i++) faixa[0].push(...pt(4, i), ...pt(4, i + 1), ex * r, 0.063 * r, ez * r);
  { const a = semente * 1.9, q = (ang, d, y) => [Math.sin(ang) * d * r, y * r, Math.cos(ang) * d * r]; faixa[0].push(...q(a - 0.07, 0.85, 0.075), ...q(a + 0.07, 0.85, 0.075), ...q(a + 0.05, 0.36, 0.08)); }
  return faixa.map((v, k) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return [g, k ? R.palha : R.palhaPe]; });
}
export const corte = (r, m, { reg = null, ...o } = {}) => corteCru(r, o).map(([g, c]) => peca(g, m, c, c, reg));
/** as duas pontas de uma tora: M = matriz do cilindro, h = comprimento, rc e rb = raios de cima e de baixo */
export const pontasDaTora = (M, h, rc, rb, o = {}) => [...corte(rc, M.clone().multiply(mat4(0, h / 2, 0)), o), ...corte(rb, M.clone().multiply(mat4(0, -h / 2, 0, 0, 1, 1, 1, Math.PI)), { ...o, semente: (o.semente ?? 0) + 1.3 })];
/** Junta várias geometrias pintadas numa só (mesmos atributos). */
export function juntar(lista) {
  const nomes = ['position', 'aRampa', 'aRampaViva', 'aRegiao'];
  const tot = lista.reduce((s, g) => s + g.attributes.position.count, 0);
  const out = new THREE.BufferGeometry();
  for (const n of nomes) {
    const it = n === 'position' ? 3 : 1, arr = new Float32Array(tot * it); let o = 0;
    for (const g of lista) { arr.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
    out.setAttribute(n, new THREE.BufferAttribute(arr, it));
  }
  out.computeBoundingSphere();
  return alisar(out);
}
/** versão de longe de uma malha que se mexe: junta vértices vizinhos numa grade (passo `p`, em metros) e joga fora os triângulos que
 *  sumiram. Os outros atributos (cor, osso) vão junto, então ela se mexe igual. O olho fica inteiro: junto com a pele, a pálpebra furaria; só os detalhes miúdos dele (código quebrado, como 1,25) somem */
export function versaoLonge(g, p) {
  const P = g.attributes.position.array, O = g.attributes.aOlho?.array, n = P.length / 3, ch = new Int32Array(n), casas = new Map(), S = [], vistos = new Set(), fica = [];
  // cada casa da grade (ou ponto do olho) vira um número; S guarda a soma dos vértices dela
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = O?.[i * 4 + 3] ? `o${x},${y},${z}` : (Math.round(x / p) + 65536) * 17179869184 + (Math.round(y / p) + 65536) * 131072 + Math.round(z / p) + 65536;
    let c = casas.get(k); if (c === undefined) { casas.set(k, c = S.length / 4); S.push(0, 0, 0, 0); } ch[i] = c; S[c * 4] += x; S[c * 4 + 1] += y; S[c * 4 + 2] += z; S[c * 4 + 3]++;
  }
  const nc = S.length / 4;
  for (let t = 0; t < n; t += 3) {
    if (O?.[t * 4 + 3] % 1) continue; const a = ch[t], b = ch[t + 1], c = ch[t + 2]; if (a === b || b === c || a === c) continue;
    const u = Math.min(a, b, c), w = Math.max(a, b, c), id = (u * nc + (a + b + c - u - w)) * nc + w, k = O ? `${id}|${O[t * 4 + 3]}` : id; if (vistos.has(k)) continue; vistos.add(k); fica.push(t, t + 1, t + 2);
  }
  const out = new THREE.BufferGeometry(), m = fica.length;
  for (const nome in g.attributes) {
    const a = g.attributes[nome], A = a.array, it = a.itemSize, v = new A.constructor(m * it), pos = nome === 'position';
    for (let k = 0; k < m; k++) { const i = fica[k], c = ch[i] * 4; for (let e = 0; e < it; e++) v[k * it + e] = pos ? S[c + e] / S[c + 3] : A[i * it + e]; }
    out.setAttribute(nome, new THREE.BufferAttribute(v, it, a.normalized));
  }
  out.boundingSphere = g.boundingSphere?.clone() ?? null; return out;
}
/** Junta as peças em blocos quadrados de `tam` metros (pelo centro de cada uma): bloco fora da câmera não é desenhado. */
export function juntarBlocos(lista, tam) {
  const m = new Map();
  for (const g of lista) {
    g.computeBoundingSphere(); const c = g.boundingSphere.center, k = `${Math.floor(c.x / tam)},${Math.floor(c.z / tam)}`;
    const l = m.get(k); if (l) l.push(g); else m.set(k, [g]);
  }
  return [...m.values()].map((l) => {
    const miudo = l.filter((g) => g.userData.fino), out = juntar([...l.filter((g) => !g.userData.fino), ...miudo]);
    if (miudo.length) {   // onde os detalhes miúdos começam e o espaço que ocupam
      const caixa = new THREE.Box3(); let n = 0; for (const g of miudo) { g.computeBoundingBox(); caixa.union(g.boundingBox); n += g.attributes.position.count; }
      out.userData.corte = { caixa, base: out.attributes.position.count - n };
    }
    return out;
  });
}
/** disco pintado com o mínimo de triângulos (n lados, n - 2 triângulos), no lugar do CircleGeometry */
export function disco(r, n) { const P = [], p = (i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r, 0]; for (let i = 1; i < n - 1; i++) P.push(...p(0), ...p(i), ...p(i + 1)); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); }
/** Gerador aleatório com semente (o mundo sai igual sempre). */
export function rng(semente = 1) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
