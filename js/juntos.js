// Peso dos mapas: muita coisa parada (ou quase) num desenho só, e o que está longe com menos triângulos.
//   criarMalhao: chão, árvores, pedras e casas de um mapa inteiro numa malha. O mapa é dividido em quadrados; a cada quadro só os que a
//     câmera vê, e que a névoa ainda não cobriu, vão para a placa, numa chamada (multi_draw). Cada quadrado tem 4 níveis de detalhe
//     e, à parte, os detalhes miúdos (marcados com `fino`), que somem a CORTE metros. A colisão não passa por aqui: nada muda para as patas.
//   juntarSoltos: os objetos soltos da cena (tocos, bandeirinhas, cogumelos que quicam, flores que abrem...) continuam sendo malhas comuns,
//     que o jogo move e esconde como sempre; na hora de desenhar, um espelho deles sai numa chamada só.
import * as THREE from 'three';
import { alcance, uniformes } from './material.js';
import { juntar, versaoLonge } from './geo.js';

export const NIVEL = [18, 40, 60], CORTE = 16;   // metros da câmera ao quadrado em que entram os níveis 1, 2 e 3 (gráfico MÉDIO)

/** o que roda logo antes de a cena ser desenhada (com a câmera daquele desenho) e logo depois */
export function aoDesenhar(cena, antes, depois = null) {
  const A = cena.userData.aoDesenhar ??= [], D = cena.userData.aposDesenhar ??= []; A.push(antes); if (depois) D.unshift(depois);
  cena.onBeforeRender = (rd, cn, cam) => { for (const f of A) f(cam); }; cena.onAfterRender = (rd, cn, cam) => { for (const f of D) f(cam); };
}
/** a peça tem versões prontas para longe: uma geometria pintada, ou null quando ela some naquele nível */
export const comLonge = (g, media, longe = media, fundo = longe) => { g.userData.longe = [media, longe, fundo]; return g; };

const raio = (g) => { if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius; };
/** a peça no nível 1, 2 ou 3: a versão dela, se tiver; senão ela mesma, simplificada quando dá. O que teria menos de 2 pixels fica de fora */
export function noNivel(g, n) {
  const L = g.userData.longe; if (L) return L[n - 1]; const r = raio(g), tri = g.attributes.position.count / 3;
  if (r < [0.13, 0.33, 0.6][n - 1]) return null; if (tri < (n === 1 ? 24 : 14) || (n === 1 && r > 1.1)) return g;
  const v = versaoLonge(g, n === 1 ? r * 0.32 : Math.min(0.75, r * 0.55)); return v.attributes.position.count ? v : null;
}
/** peças (geometrias pintadas) → quadrados de `tam` metros, prontos para o malhão */
export function quadrados(lista, tam) {
  const m = new Map(); for (const g of lista) { raio(g); const c = g.boundingSphere.center, k = `${Math.floor(c.x / tam)},${Math.floor(c.z / tam)}`; (m.get(k) ?? m.set(k, []).get(k)).push(g); }
  return [...m.values()].map((l) => {
    const grosso = l.filter((g) => !g.userData.fino), miudo = l.filter((g) => g.userData.fino), junta = (q) => (q.length ? juntar(q) : null);
    return { niveis: [junta(grosso), ...[1, 2, 3].map((n) => junta(grosso.map((g) => noNivel(g, n)).filter(Boolean)))], fino: junta(miudo) };
  });
}
/** o chão de longe: a grade mais larga (`vezes` a de perto) de um quadrado de n x n quadros cujo erro não passa de `erro` metros, com uma
 *  barra enterrada onde ela não casa com a do vizinho. cabe: quais quadros existem (mapa redondo) */
export const gradeLarga = ({ altura, passo, n: QB, pinta, vezes = [4, 2], cabe = null }) => (x0, z0, erro) => {
  const LADO = passo * QB, P = (x, z) => [x, altura(x, z), z];
  for (const q of vezes) {
    const n = QB / q, e = passo * q, H = (ix, iz) => altura(x0 + ix * passo, z0 + iz * passo), tem = (jx, jz) => !cabe || cabe(x0 + (jx + 0.5) * e, z0 + (jz + 0.5) * e); let pior = 0;
    for (let jz = 0; jz <= QB && pior <= erro; jz++) for (let jx = 0; jx <= QB; jx++) { const A = Math.min(n - 1, Math.floor(jx / q)), B = Math.min(n - 1, Math.floor(jz / q)); if (!tem(A, B)) continue; const a = A * q, b = B * q, u = (jx - a) / q, v = (jz - b) / q; pior = Math.max(pior, Math.abs(H(jx, jz) - (H(a, b) * (1 - u) * (1 - v) + H(a + q, b) * u * (1 - v) + H(a, b + q) * (1 - u) * v + H(a + q, b + q) * u * v))); }
    if (pior > erro && q > vezes.at(-1)) continue; const o = [];
    for (let jz = 0; jz < n; jz++) for (let jx = 0; jx < n; jx++) { if (!tem(jx, jz)) continue; const X = x0 + jx * e, Z = z0 + jz * e, a = P(X, Z), b = P(X + e, Z), c = P(X + e, Z + e), d = P(X, Z + e); if ((jx + jz) % 2) o.push(...a, ...d, ...b, ...b, ...d, ...c); else o.push(...a, ...d, ...c, ...a, ...c, ...b); }
    for (let k = 0; k < n; k++) for (const [p, r, ok] of [[P(x0 + k * e, z0), P(x0 + (k + 1) * e, z0), tem(k, 0)], [P(x0 + k * e, z0 + LADO), P(x0 + (k + 1) * e, z0 + LADO), tem(k, n - 1)], [P(x0, z0 + k * e), P(x0, z0 + (k + 1) * e), tem(0, k)], [P(x0 + LADO, z0 + k * e), P(x0 + LADO, z0 + (k + 1) * e), tem(n - 1, k)]]) {
      if (!ok) continue; let f = 0; for (let t = 1; t < q; t++) { const u = t / q; f = Math.max(f, Math.abs(altura(p[0] + (r[0] - p[0]) * u, p[2] + (r[2] - p[2]) * u) - p[1] - (r[1] - p[1]) * u)); }
      if (f > 0.05) { const m = [(p[0] + r[0]) / 2, Math.min(p[1], r[1]) - f - 0.3, (p[2] + r[2]) / 2]; o.push(...p, ...m, ...r); }
    }
    return o.length ? pinta(o) : null;
  }
};
/** as peças de um quadrado em 4 níveis, cada um das peças grandes para as miúdas. some(g) = até quantos metros da câmera a peça aparece;
 *  sempre(g) = nunca é simplificada (letra de placa). Dentro de um nível o malhão corta a ponta da lista (`fatias`), sem outra chamada */
export function fatiado(l, { some, sempre = () => false, nivel = NIVEL }) {
  const L = l.map((g) => { raio(g); return [g, some(g)]; }).sort((a, b) => b[1] - a[1]);
  return { niveis: [0, 1, 2, 3].map((n) => {
    const q = L.filter(([, m]) => !n || m > nivel[n - 1] - 1.5).map(([g, m]) => [n && !sempre(g) ? noNivel(g, n) : g, m]).filter(([g]) => g); if (!q.length) return null;
    const g = juntar(q.map((t) => t[0])), F = []; for (const [p, m] of q) { if (F.at(-1)?.[1] === m) F.at(-1)[0] += p.attributes.position.count; else F.push([p.attributes.position.count, m]); } g.userData.fatias = F; return g;
  }), fino: null };
}
/** vista: metros que se enxerga, quando não é a névoa comum que manda. fatiar(): as peças miúdas dos quadrados `fatiado` somem com a distância? Um quadrado com `coberto` (a neblina o tapa) não é desenhado */
export function criarMalhao(cena, material, blocos, { nivel = NIVEL, corte = CORTE, fatiar = () => true, vista = null } = {}) {
  const partes = [], T = [], ja = new Map(); let v = 0; const entra = (g) => { if (!g) return [0, 0]; if (ja.has(g)) return ja.get(g); const n = g.attributes.position.count, r = [v, n, g.userData.fatias]; ja.set(g, r); partes.push(g); v += n; return r; };
  for (const b of blocos) {
    const caixa = new THREE.Box3(); for (const g of [...b.niveis, b.fino]) if (g) { g.computeBoundingBox(); caixa.union(g.boundingBox); }
    let cFino = null; if (b.fino) cFino = b.fino.boundingBox.clone();
    T.push({ n: b.niveis.map(entra), fino: entra(b.fino), caixa, cFino, esf: caixa.getBoundingSphere(new THREE.Sphere()), corpo: caixa.clone().expandByScalar(0.5), usa: 0, coberto: false, perto: false });
  }
  const g = new THREE.BufferGeometry(), A = partes[0].attributes;
  for (const k in A) { const it = A[k].itemSize, a = new A[k].array.constructor(v * it); let o = 0; for (const p of partes) { a.set(p.attributes[k].array, o); o += p.attributes[k].array.length; } g.setAttribute(k, new THREE.BufferAttribute(a, it, A[k].normalized)); }
  g.computeBoundingSphere();
  const mt = material.clone(); mt.uniforms = material.uniforms; mt.userData = { ...material.userData };   // cópia com os mesmos uniforms: o three guarda um programa para cada jeito de desenhar
  const m = new THREE.Mesh(g, mt), cap = T.length * 2; m.name = 'malhao'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.userData.malhao = true; m.isBatchedMesh = true;
  Object.assign(m, { _multiDrawStarts: new Int32Array(cap), _multiDrawCounts: new Int32Array(cap), _multiDrawCount: 0, _multiDrawInstances: null, _matricesTexture: null, _indirectTexture: null, _colorsTexture: null });
  const frusto = new THREE.Frustum(), M = new THREE.Matrix4(), olho = new THREE.Vector3(), info = { tri: 0, trechos: 0 };
  m.onBeforeRender = (rd, cn, cam) => {
    frusto.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); olho.setFromMatrixPosition(cam.matrixWorld); const foto = cam.isOrthographicCamera, K = alcance.k, nevoa = vista ?? uniformes.nevoaD.value.y + 3; let k = -1, fim = -1, tri = 0; const fatia = fatiar();
    const manda = ([a, n, F], d = 0) => { if (F && fatia) { n = 0; for (const [q, m] of F) { if (d > m * K) break; n += q; } } if (!n) return; tri += n / 3; if (a === fim) m._multiDrawCounts[k] += n; else { m._multiDrawStarts[++k] = a; m._multiDrawCounts[k] = n; } fim = a + n; };
    for (const t of T) {
      if (foto) { if (frusto.intersectsSphere(t.esf)) manda(t.n[0]); continue; }   // foto das sombras: tudo inteiro
      if (t.coberto) continue; const d = t.caixa.distanceToPoint(olho); if (d > nevoa || !frusto.intersectsSphere(t.esf) || !frusto.intersectsBox(t.corpo)) continue;   // corpo: a caixa com folga para o vento
      const u = t.usa, f = (i) => nivel[i] * K + (u > i ? -1.5 : 1.5); t.usa = d > f(2) ? 3 : d > f(1) ? 2 : d > f(0) ? 1 : 0; manda(t.n[t.usa], d);   // folga de 3 m: não fica trocando na divisa
      if (t.cFino) { t.perto = t.cFino.distanceToPoint(olho) < corte * K + (t.perto ? 1 : -1); if (t.perto && !t.usa) manda(t.fino); }
    }
    m._multiDrawCount = k + 1; info.tri = tri; info.trechos = k + 1;
  };
  cena.add(m); return { malha: m, info, blocos: T };
}

/** junta o desenho dos objetos soltos da cena que usam o material comum do mundo. `fora`: raízes que ficam como estão (o sapo).
 *  Quem trocar de geometria ou de material, ou for refeito, volta sozinho a ter o desenho próprio */
export function juntarSoltos(cena, { fora = [], some = 0, de = 'mundo' } = {}) {   // de: o material comum da cena (o do Pântano é 'brejo')
  const lista = [], pula = new Set(), geos = new Map(); for (const r of fora) r.traverse((o) => pula.add(o));
  cena.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || pula.has(o) || o.material.userData?.comum !== de || o.renderOrder || o.name === 'bloco' || o.geometry.index || o.geometry.drawRange.count !== Infinity || !o.geometry.attributes.aRegiao) return;
    if (Object.hasOwn(o, 'onBeforeRender')) return; lista.push({ o, g: o.geometry, mat: o.material, p: o.geometry.attributes.position, v: o.geometry.attributes.position.version, m: new Float32Array(16).fill(NaN), mask: 1, meu: false });
  });
  if (!lista.length) return null;
  const NOMES = [['position', 3], ['aRampa', 1], ['aRampaViva', 1], ['aRegiao', 1]], NG = new Map(); let nv = 0;
  for (const q of lista) if (!geos.has(q.g)) { geos.set(q.g, null); nv += q.p.count; if (q.p.count > 90) { const l = versaoLonge(q.g, raio(q.g) * 0.26); if (l.attributes.position.count > 30 && l.attributes.position.count < q.p.count * 0.8) { NG.set(q.g, l); nv += l.attributes.position.count; } } }
  const mat = lista[0].mat.clone(); mat.uniforms = lista[0].mat.uniforms; mat.userData = { ...lista[0].mat.userData }; mat.defines = { ...mat.defines, SOLTOS: '' };
  const B = new THREE.BatchedMesh(lista.length, nv, 0, mat); B.sortObjects = false; B.frustumCulled = false; B.userData.semSombra = true; B.name = 'soltos'; B.boundingSphere = new THREE.Sphere();   // sem isto o motor mede peça por peça no primeiro quadro do mapa
  const entra = (g) => {
    const c = new THREE.BufferGeometry(); for (const [n] of NOMES) c.setAttribute(n, g.attributes[n]);
    c.setAttribute('normal', g.attributes.normal?.itemSize === 4 ? g.attributes.normal : new THREE.BufferAttribute(new Int8Array(g.attributes.position.count * 4), 4, true)); return B.addGeometry(c);
  };
  for (const g of geos.keys()) { const a = entra(g); geos.set(g, [a, NG.has(g) ? entra(NG.get(g)) : a]); }   // [de perto, de longe]
  for (const q of lista) { q.gs = geos.get(q.g); q.id = B.addInstance(q.gs[0]); q.l = 0; B.setVisibleAt(q.id, false); q.ve = false; if (!q.g.boundingSphere) q.g.computeBoundingSphere(); q.r = q.g.boundingSphere.radius + q.g.boundingSphere.center.length(); }
  cena.add(B); const M = new THREE.Matrix4();
  const aVista = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === cena) return true; } return false; };
  aoDesenhar(cena, (cam) => {
    B.visible = !cam.isOrthographicCamera; if (!B.visible) return; const e = cam.matrixWorld.elements, nevoa = Math.min(1e4, some || uniformes.nevoaD.value.y + 3);
    for (const q of lista) {
      const o = q.o, w = o.matrixWorld.elements; q.meu = o.layers.mask !== 0 && o.geometry === q.g && o.material === q.mat && q.p.version === q.v && !o.renderOrder; let ve = q.meu && aVista(o);
      if (ve) { const esc = Math.max(Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10])) * q.r; const d = Math.hypot(w[12] - e[12], w[14] - e[14]) - esc; ve = esc > 0 && d < nevoa; if (q.gs[0] !== q.gs[1]) { const l = d > (18 + esc * 6) * alcance.k - q.l * 2 ? 1 : 0; if (l !== q.l) { q.l = l; B.setGeometryIdAt(q.id, q.gs[l]); } } }
      if (ve) { let igual = true; for (let i = 0; i < 16; i++) if (q.m[i] !== Math.fround(w[i])) { igual = false; q.m[i] = w[i]; } if (!igual) B.setMatrixAt(q.id, M.fromArray(w)); }
      if (ve !== q.ve) { q.ve = ve; B.setVisibleAt(q.id, ve); }
      if (q.meu) { q.mask = o.layers.mask; o.layers.mask = 0; }
    }
  }, () => { if (B.visible) for (const q of lista) if (q.meu) { q.o.layers.mask = q.mask; q.meu = false; } B.visible = true; });
  return { malha: B, lista };
}

/** as folhas de vitória-régia (malhas soltas, com três pinturas diferentes) num desenho por modelo. Elas seguem balançando e afundando cada uma por si;
 *  além de LONGE_F metros saem com menos triângulos */
const LONGE_F = 13;
export function juntarFolhas(cena) {
  const G = new Map(), lista = []; cena.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.material.userData?.folha || Object.hasOwn(o, 'onBeforeRender')) return; const g = o.geometry, k = g.uuid + o.material.uuid; if (!G.has(k)) G.set(k, { g, mat: o.material, L: [] }); const q = { o, g, mat: o.material, longe: false, meu: false, mask: 1 }; G.get(k).L.push(q); lista.push(q);
  });
  if (lista.length < 3) return null;
  for (const t of G.values()) t.m = [t.g, t.g.userData.longe ??= versaoLonge(t.g, 0.09)].map((g) => { const m = new THREE.InstancedMesh(g, t.mat, t.L.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.userData.semSombra = true; m.name = 'folhas'; m.count = 0; cena.add(m); return m; });
  const frusto = new THREE.Frustum(), M = new THREE.Matrix4(), esf = new THREE.Sphere(), aVista = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === cena) return true; } return false; };
  aoDesenhar(cena, (cam) => {
    const foto = cam.isOrthographicCamera; frusto.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const t of G.values()) {
      const n = [0, 0]; for (const q of t.L) {
        const o = q.o, longeG = t.m[1].geometry; q.meu = !foto && o.layers.mask !== 0 && (o.geometry === q.g || o.geometry === longeG) && o.material === q.mat; if (!q.meu) continue; q.mask = o.layers.mask; o.layers.mask = 0; if (!aVista(o)) continue;
        const w = o.matrixWorld, e = w.elements, d = Math.hypot(e[12] - cam.position.x, e[14] - cam.position.z); esf.center.set(e[12], e[13], e[14]); esf.radius = 1.3 * Math.max(1, Math.hypot(e[0], e[1], e[2])); if (d > uniformes.nevoaD.value.y + 3 || !frusto.intersectsSphere(esf)) continue;
        q.longe = d > LONGE_F * alcance.k - (q.longe ? 1 : 0); const k = q.longe ? 1 : 0; t.m[k].setMatrixAt(n[k]++, w);
      }
      for (const k of [0, 1]) { const m = t.m[k]; m.count = n[k]; m.visible = n[k] > 0; if (n[k]) m.instanceMatrix.needsUpdate = true; }
    }
  }, () => { for (const q of lista) if (q.meu) { q.o.layers.mask = q.mask; q.meu = false; } for (const t of G.values()) for (const m of t.m) m.visible = true; });
  return { lista, grupos: G };
}
