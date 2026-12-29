// Vizinhos feitos à mão (Chefe do Correio, Luminho, Vovó Mariposa, Dona Aranha, Seu Preguiça): cada um é uma malha só (um
// desenho por quadro) com um esqueletinho de peças rígidas. Aqui também mora a "vida" de todos os vizinhos: piscar, seguir o
// sapo com a cabeça, mexer a boca na fala e comemorar a carta.
import { alisar } from './liso.js';
import * as THREE from 'three';
import { solta, mat4 } from './geo.js';
import { materialBicho } from './material.js';

export const OSSO = { corpo: 0, cabeca: 1, palpebra: 2, boca: 3, bracoE: 4, bracoD: 5, asaE: 6, asaD: 7 };
const PAI = [-1, 0, 1, 1, 0, 0, 0, 0];

const _e = new THREE.Euler(0, 0, 0, 'YXZ'), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _m = new THREE.Matrix4();
/** matriz que gira (rx, ry, rz), estica (sx, sy, sz) e desloca (dy) em volta do pivô */
export function emVolta(out, p, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, dy = 0) {
  out.compose(_v.set(p[0], p[1] + dy, p[2]), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  return out.multiply(_m.makeTranslation(-p[0], -p[1], -p[2]));
}

/** monta: b.p(osso, geometria, matriz, rampa seca, rampa viva). Pivôs por osso em `pivos`. */
export function criarBicho(pivos, montar, regiao = 0) {
  const nomes = [], pcs = [], id = (n) => { let i = nomes.indexOf(n); if (i < 0) i = nomes.push(n) - 1; return i; };
  const b = {
    p(osso, g, m, seca, viva = seca, olho = null) { const s = solta(g, m), q = [s.attributes.position.array, OSSO[osso], id(seca), id(viva)]; if (olho) q[6] = olho; pcs.push(q); return b; },   // olho: { o: [x, y, z, tipo], v: [giro, fecha, inclina] }
    /** pele que dobra: cada ponto acompanha um osso com um peso (o que falta é do corpo). ossos e pesos: um por ponto */
    pele(pos, ossos, pesos, seca, viva = seca) { pcs.push([Float32Array.from(pos), 0, id(seca), id(viva), ossos, pesos]); return b; },
    /** olho redondo: branco, íris, pupila e brilho; e a pálpebra (meia casca da cor da pele) que desce para piscar */
    olho(x, y, z, r, pele, peleViva = pele, { iris = 'iris', pupila = 0.5, vesgo = 0 } = {}) {
      b.p('cabeca', new THREE.SphereGeometry(r, 9, 6), mat4(x, y, z), 'olho');
      b.p('cabeca', new THREE.SphereGeometry(r * (pupila + 0.14), 8, 5), mat4(x - vesgo, y, z + r * 0.52, 0, 1, 1, 0.8), iris);
      b.p('cabeca', new THREE.SphereGeometry(r * pupila, 8, 5), mat4(x - vesgo, y, z + r * 0.66, 0, 1, 1, 0.8), 'preto');
      b.p('cabeca', new THREE.BoxGeometry(r * 0.3, r * 0.3, r * 0.1), mat4(x - vesgo + r * 0.22, y + r * 0.26, z + r * 1.05), 'lustro');
      return b.p('palpebra', new THREE.SphereGeometry(r * 1.16, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(x, y, z), pele, peleViva);
    },
  };
  montar(b);
  if (nomes.length > 24) throw new Error('bicho com rampas demais');
  const n = pcs.reduce((s, q) => s + q[0].length / 3, 0), g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), at = { aRampa: new Float32Array(n), aRampaViva: new Float32Array(n), aRegiao: new Float32Array(n).fill(regiao), aOsso: new Float32Array(n) };
  // pivos.peso(x, y, z) → [osso, peso]: dobra o que está preso no corpo; pivos.papo { c, r }: a bola que incha em volta de c
  const dobra = !!(pivos.papo || pivos.peso || pcs.some((q) => q[4])); if (dobra) { at.aPeso = new Float32Array(n).fill(1); at.aPapo = new Float32Array(n); }
  const olhos = pcs.some((q) => q[6]); if (olhos) { at.aOlho = new Float32Array(n * 4); at.aVira = new Float32Array(n * 3); }
  let o = 0; for (const [a, os, s, v, ossos, pesos, olho] of pcs) {
    if (olho) for (let i = 0; i < a.length / 3; i++) { at.aOlho.set(olho.o, (o + i) * 4); at.aVira.set(olho.v, (o + i) * 3); }
    pos.set(a, o * 3); const k = a.length / 3; at.aOsso.fill(os, o, o + k);
    if (ossos) for (let i = 0; i < k; i++) { at.aOsso[o + i] = OSSO[ossos[i]]; at.aPeso[o + i] = pesos[i]; }
    else if (pivos.peso && os === 0) for (let i = 0; i < k; i++) { const q = pivos.peso(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]); if (q) { at.aOsso[o + i] = OSSO[q[0]]; at.aPeso[o + i] = q[1]; } }
    if (pivos.papo) { const { c, r } = pivos.papo; for (let i = 0; i < k; i++) { const u = 1 - Math.hypot((a[i * 3] - c[0]) * 0.75, a[i * 3 + 1] - c[1], a[i * 3 + 2] - c[2]) / r; at.aPapo[o + i] = u > 0 ? u * u * (3 - 2 * u) : 0; } }
    at.aRampa.fill(s, o, o + k); at.aRampaViva.fill(v, o, o + k); o += k; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); for (const k in at) g.setAttribute(k, new THREE.BufferAttribute(at[k], at[k].length / n));
  alisar(g); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.25;
  const mat = materialBicho(nomes), M = mat.uniforms.osso.value, mesh = new THREE.Mesh(g, mat), pai = PAI.map((q, i) => (pivos.pai?.[Object.keys(OSSO)[i]] ? OSSO[pivos.pai[Object.keys(OSSO)[i]]] : q)), P = PAI.map((_, i) => pivos[Object.keys(OSSO)[i]] ?? [0, 0, 0]);
  if (dobra) { mat.defines.DOBRA = ''; mat.uniforms.papo = { value: new THREE.Vector4(...(pivos.papo?.c ?? [0, 0, 0]), 0) }; }
  if (olhos) { mat.defines.OLHOS = ''; mat.uniforms.pisca = { value: 0 }; mat.uniforms.olhar = { value: new THREE.Vector2() }; }
  return {
    mesh, nomes,
    /** pose: { corpo: [rx, ry, rz, dy, sy], cabeca: [rx, ry, rz], pisca 0–1, boca 0–1, bracoE/bracoD/asaE/asaD: [rx, ry, rz, tamanho, dx, dy, dz], papo 0–1, olhar: [lado, baixo] } */
    posar(q) {
      if (olhos) { mat.uniforms.pisca.value = q.pisca ?? 0; mat.uniforms.olhar.value.set(q.olhar?.[0] ?? 0, q.olhar?.[1] ?? 0); }
      const c = q.corpo ?? [], sy = c[4] ?? 1;
      emVolta(M[0], P[0], c[0], c[1], c[2], 1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy), c[3] ?? 0);
      if (dobra) mat.uniforms.papo.value.w = q.papo ?? 0;
      for (let i = 1; i < 8; i++) {
        const k = q[Object.keys(OSSO)[i]] ?? [];
        if (i === 2 && !q.palpebra) emVolta(M[i], P[i], -1.25 + 2.1 * (q.pisca ?? 0)); else if (i === 3) emVolta(M[i], P[i], 0, 0, 0, 1 - 0.25 * (q.boca ?? 0), 0.25 + (q.boca ?? 0), 1);
        else emVolta(M[i], P[i], k[0], k[1], k[2], k[3] ?? 1, k[3] ?? 1, k[3] ?? 1);
        if (k.length > 4) { const e = M[i].elements; e[12] += k[4]; e[13] += k[5]; e[14] += k[6] ?? 0; }
        M[i].premultiply(M[pai[i]]);
      }
    },
  };
}

/** vários bichos parados num desenho só. lista: [{ c, g, m }] (bicho, geometria, matriz do lugar). Cada um continua com a pose dele: `c.posar` e depois `levar(i)` */
export function juntarBichos(lista) {
  const nomes = [...new Set(lista.flatMap((q) => q.c.nomes))], n = lista.reduce((s, q) => s + q.g.attributes.position.count, 0), out = new THREE.BufferGeometry(), caixa = new THREE.Box3();
  const JEITO = { position: 3, normal: 3, aRampa: 1, aRampaViva: 1, aRegiao: 1, aOsso: 1, aPeso: 1, aPapo: 1, aOlho: 4, aVira: 3 };
  for (const nome in JEITO) { const it = JEITO[nome], v = new Float32Array(n * it); let o = 0;
    lista.forEach(({ c, g }, i) => { const a = g.attributes[nome], k = g.attributes.position.count, rampa = nome === 'aRampa' || nome === 'aRampaViva', de = rampa ? c.nomes.map((q) => nomes.indexOf(q)) : null;
      if (!a) { if (nome === 'aPeso') v.fill(1, o * it, (o + k) * it); } else for (let j = 0; j < k; j++) for (let e = 0; e < it; e++) { const w = a.getComponent(j, e); v[(o + j) * it + e] = rampa ? de[Math.round(w)] : nome === 'aOsso' ? w + i * 8 : w; } o += k; });
    out.setAttribute(nome, new THREE.BufferAttribute(v, it)); }
  for (const { g, m } of lista) { g.computeBoundingBox(); caixa.union(g.boundingBox.clone().applyMatrix4(m)); } out.boundingSphere = caixa.getBoundingSphere(new THREE.Sphere()); out.boundingSphere.radius += 0.7;
  const mat = materialBicho(nomes, lista.length), u = mat.uniforms, mesh = new THREE.Mesh(out, mat);
  return { mesh, levar(i) { const { c, m } = lista[i], w = c.mesh.material.uniforms; for (let k = 0; k < 8; k++) u.osso.value[i * 8 + k].multiplyMatrices(m, w.osso.value[k]); if (w.papo) u.papos.value[i].copy(w.papo.value); if (w.pisca) u.olhos.value[i].set(w.olhar.value.x, w.olhar.value.y, w.pisca.value); } };
}

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** o que todo vizinho faz: devolve { pisca, boca, yaw, pitch, aceno, feliz, pulo } já suavizado.
 *  o = { frente (rumo do corpo), x, y, z (cabeça), sapo, falando, sono 0–1, alcance } */
let _vidas = 0;
/** quem toca as vozes diz aqui quanto a boca está aberta agora: a boca do morador acompanha o som de verdade */
export const VOZ = { nivel: null };
// Gestos: cada um tem preparação (vai um tiquinho para o lado contrário), golpe, espera e volta. Nada fica balançando sem parar.
// canais: cabeça (cx, cy, cz), corpo (px inclina, pz tomba, py estica) e braços (bE, bD: negativo levanta)
const FALANDO = [
  { c: { cx: 0.22, px: 0.05 }, t: [0.12, 0.14, 0.1, 0.3] },                      // sim com a cabeça
  { c: { bE: -1.15, cz: 0.1, px: 0.07 }, t: [0.18, 0.2, 0.75, 0.4] },            // aponta
  { c: { bE: -0.6, bD: -0.6, py: 0.05, cx: -0.12 }, t: [0.2, 0.22, 0.5, 0.45] }, // abre os braços
  { c: { cz: -0.2, cy: 0.16 }, t: [0.12, 0.28, 0.6, 0.45] },                     // tomba a cabeça
  { c: { px: 0.14, cx: -0.1 }, t: [0.16, 0.26, 0.55, 0.5] },                     // chega para a frente
  { c: { bD: -0.95, cz: -0.08, cx: 0.08 }, t: [0.18, 0.2, 0.5, 0.4] },
];
const QUIETO = [
  { c: { pz: 0.07, cz: -0.06 }, t: [0.2, 0.6, 1.8, 0.8] }, { c: { pz: -0.07, cz: 0.06 }, t: [0.2, 0.6, 1.6, 0.8] },   // troca o peso de lado
  { c: { cy: 0.5, cx: -0.05 }, t: [0.1, 0.35, 1.1, 0.5] }, { c: { cy: -0.5, cz: 0.06 }, t: [0.1, 0.35, 0.9, 0.5] },      // olha em volta
  { c: { py: 0.07, cx: -0.2 }, t: [0.25, 0.7, 0.3, 0.7] },                       // suspira
  { c: { bE: -1.5, cx: 0.16, cz: 0.12 }, t: [0.2, 0.35, 0.9, 0.5] },             // coça o queixo
];
const CANAIS = ['cx', 'cy', 'cz', 'px', 'pz', 'py', 'bE', 'bD'];
const passaGesto = (g, t) => {   // -0,16 na preparação, 1 com um tiquinho de sobra no golpe, 0 no fim
  const [a, b, c, d] = g.t, s = (u) => u * u * (3 - 2 * u); if (t < a) return -0.16 * s(t / a); t -= a;
  if (t < b) { const u = t / b - 1; return -0.16 + 1.16 * (1 + 2.4 * u * u * u + 1.4 * u * u); } t -= b; if (t < c) return 1; t -= c; return t < d ? 1 - s(t / d) : null;
};
export function criarVida(semente = (++_vidas * 0.618) % 1) {
  // sorteio próprio: piscar não pode mexer no acaso do resto do jogo
  let sd = Math.floor(semente * 233279) + 7; const acaso = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const V = { pisca: 0, boca: 0, yaw: 0, pitch: 0, aceno: 0, feliz: 0, pulo: 0, conversa: 0, alegria: 0 }; for (const k of CANAIS) V[k] = 0; let ges = null, gesT = 0, pausa = 1 + semente * 2, ult = -1, eraFala = false, bocaV = 0, slb = 0, slbV = 0; let prox = 1 + semente * 3, tp = 9, t = semente * 20;
  /** chegou carta (ou outra boa notícia): alguns segundos de festa */
  V.festejar = (s = 2.4) => { V.alegria = s; };
  V.passo = (dt, o) => {
    t += dt; tp += dt; if ((prox -= dt) <= 0) { tp = 0; prox = acaso() < 0.2 ? 0.28 : 2.2 + acaso() * 3.2; }
    const dx = o.sapo.x - o.x, dz = o.sapo.z - o.z, d = Math.hypot(dx, dz), k = 1 - Math.exp(-dt * 6), perto = d < (o.alcance ?? 5);
    const falta = volta(Math.atan2(dx, dz) - o.frente), alvoY = perto && Math.abs(falta) < 2.2 ? lim(falta, -0.8, 0.8) : Math.sin(t * 0.5) * 0.25;
    const alvoP = perto ? lim(Math.atan2(o.y - (o.sapo.y + 0.5), Math.max(0.6, d)), -0.5, 0.5) : Math.sin(t * 0.37) * 0.06;
    V.alegria = Math.max(0, V.alegria - dt); const f = V.alegria > 0 ? 1 : 0;
    V.feliz += (f - V.feliz) * k; V.conversa += ((o.falando ? 1 : 0) - V.conversa) * k; V.yaw += (alvoY - V.yaw) * k * 0.7; V.pitch += (alvoP - V.pitch) * k * 0.7;
    const b = tp < 0.18 ? Math.sin(tp / 0.18 * Math.PI) : 0;
    V.pisca = Math.max(b, o.sono ?? 0, V.feliz * 0.72);
    // gestos: conversando, um atrás do outro com respiros desiguais; quieto, de vez em quando
    if (!!o.falando !== eraFala) { eraFala = !!o.falando; if (eraFala) pausa = Math.min(pausa, 0.15); else pausa = 1.5 + acaso() * 3; }
    if (!ges && (pausa -= dt) <= 0 && !(o.sono > 0.3) && !f) { const l = o.falando ? FALANDO : QUIETO; let n = Math.floor(acaso() * l.length); if (n === ult) n = (n + 1) % l.length; ult = n; ges = l[n]; gesT = 0; V.lado = acaso() < 0.5 ? -1 : 1; }
    let kg = 0; if (ges) { gesT += dt; kg = passaGesto(ges, gesT); if (kg === null) { ges = null; kg = 0; pausa = o.falando ? 0.12 + acaso() * acaso() * 1.3 : 2.5 + acaso() * 5; } }
    for (const q of CANAIS) V[q] = ges ? (ges.c[q] ?? 0) * kg : V[q] * (1 - k);
    // boca: abre com o som que está tocando; sem som, abre e fecha em sílabas de tamanhos diferentes
    const nv = o.falando ? VOZ.nivel?.() ?? null : 0; if ((slb -= dt) <= 0) { slb = 0.07 + acaso() * 0.13; slbV = acaso() < 0.3 ? 0 : 0.35 + acaso() * 0.65; }
    bocaV += ((nv === null ? slbV : nv) - bocaV) * (1 - Math.exp(-dt * 26)); V.fala = o.falando ? bocaV : 0;
    V.boca = Math.max(V.conversa * bocaV, V.feliz * 0.8);
    V.aceno = V.cx + V.conversa * bocaV * -0.05; V.pulo = V.feliz * Math.abs(Math.sin(t * 9)) * 0.16; V.t = t;
    return V;
  };
  return V;
}

const S = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), T = (r, e, n = 10, arco) => new THREE.TorusGeometry(r, e, 4, n, arco);
const LADOS = [[-1, 'bracoE', 'asaE'], [1, 'bracoD', 'asaD']];

/** Chefe do Correio: sapo-boi velhinho de bigode branco, óculos e quepe, com a prancheta do treino */
export const chefe = () => criarBicho({ cabeca: [0, 0.86, 0.02], palpebra: [0, 1.2, 0.2], boca: [0, 0.87, 0.36], bracoE: [-0.36, 0.76, 0.04], bracoD: [0.36, 0.76, 0.04], asaE: [0, 0.86, 0.2] }, (b) => {
  // papo de sapo-boi: fica escondido no peito e incha quando ele fala (usa o osso da asa, que o Chefe não tem)
  b.p('asaE', S(0.19, 9, 7), mat4(0, 0.8, 0.26, 0, 1.25, 0.95, 1), 'papo');
  // banquinho de ripas com pés
  for (const k of [-1, 0, 1]) b.p('corpo', B(0.2, 0.06, 0.52), mat4(k * 0.215, 0.27, 0), 'madeira');
  for (const x of [-0.25, 0.25]) for (const z of [-0.18, 0.18]) b.p('corpo', C(0.035, 0.045, 0.27, 5), mat4(x, 0.12, z, 0, 1, 1, 1, z * 0.4, -x * 0.4), 'tronco');
  b.p('corpo', S(0.42, 10, 8), mat4(0, 0.62, 0, 0, 1, 0.85, 0.95), 'casco').p('corpo', S(0.33, 9, 7), mat4(0, 0.58, 0.16, 0, 1, 0.92, 0.84), 'papo');
  // gola do uniforme com botão dourado, e a correia da bolsa
  b.p('corpo', C(0.29, 0.35, 0.09, 10), mat4(0, 0.84, 0.05), 'uniforme').p('corpo', S(0.035, 6, 4), mat4(0, 0.83, 0.39), 'bandeira');
  for (const s of [-1, 1]) b.p('corpo', new THREE.ConeGeometry(0.08, 0.13, 3), mat4(s * 0.08, 0.8, 0.36, s * 0.3, 1, 1, 0.5, 0, s * 1.57), 'bandeira');   // gravatinha
  b.p('cabeca', S(0.33, 10, 8), mat4(0, 1.02, 0.08, 0, 1.05, 0.8, 0.95), 'casco').p('cabeca', S(0.27, 9, 6), mat4(0, 0.95, 0.15, 0, 1.12, 0.62, 0.92), 'papo');
  b.p('boca', B(0.24, 0.1, 0.05), mat4(0, 0.87, 0.385), 'boca').p('boca', B(0.12, 0.03, 0.052), mat4(0, 0.835, 0.388), 'bochecha');
  // bigodão em tufos que caem e enrolam na ponta
  for (const s of [-1, 1]) { [[0.05, 0.955, 0.42, 0.13, 0.085, 0.1, -0.05], [0.15, 0.94, 0.4, 0.13, 0.075, 0.09, -0.3], [0.235, 0.9, 0.35, 0.11, 0.06, 0.08, -0.55], [0.295, 0.885, 0.3, 0.07, 0.05, 0.06, 0.7]].forEach(([x, y, z, w, h, d, rz]) => b.p('cabeca', B(w, h, d), mat4(s * x, y, z, s * 0.25, 1, 1, 1, 0, s * rz), 'nuvemViva'));
    b.p('cabeca', B(0.05, 0.02, 0.03), mat4(s * 0.045, 1.01, 0.39), 'cinto');   // narinas
    b.p('cabeca', S(0.055, 6, 4), mat4(s * 0.27, 0.99, 0.27, 0, 1, 0.8, 0.5), 'bochecha');
    b.olho(s * 0.15, 1.18, 0.2, 0.115, 'casco', 'casco', { pupila: 0.42 });
    b.p('cabeca', T(0.115, 0.017, 10), mat4(s * 0.15, 1.18, 0.31), 'bandeira').p('cabeca', B(0.015, 0.015, 0.26), mat4(s * 0.265, 1.2, 0.18), 'bandeira');
    b.p('cabeca', B(0.15, 0.04, 0.05), mat4(s * 0.16, 1.315, 0.31, 0, 1, 1, 1, 0, s * -0.22), 'nuvemViva'); }   // sobrancelhas
  b.p('cabeca', B(0.07, 0.016, 0.02), mat4(0, 1.2, 0.315), 'bandeira');
  // quepe: copa mais larga em cima, fita, aba curva e distintivo
  b.p('cabeca', C(0.25, 0.26, 0.09, 10), mat4(0, 1.325, 0.02), 'escuro').p('cabeca', C(0.315, 0.25, 0.12, 10), mat4(0, 1.43, 0.01), 'uniforme').p('cabeca', C(0.262, 0.262, 0.025, 10), mat4(0, 1.365, 0.02), 'bandeira');
  b.p('cabeca', new THREE.CylinderGeometry(0.33, 0.31, 0.025, 10, 1, false, -1.0, 2.0), mat4(0, 1.3, 0.1, 0, 1, 1, 1, 0.16), 'escuro');
  b.p('cabeca', B(0.1, 0.075, 0.03), mat4(0, 1.43, 0.31), 'bandeira').p('cabeca', B(0.036, 0.036, 0.035), mat4(0, 1.425, 0.315, 0, 1, 1, 1, 0, 0.78), 'caixa');
  // braços com manga e punho; pernas dobradas com pés de três dedos
  for (const [s, br] of LADOS) {
    b.p(br, C(0.1, 0.085, 0.24, 7), mat4(s * 0.41, 0.67, 0.08, 0, 1, 1, 1, -0.35, s * 0.35), 'uniforme').p(br, C(0.075, 0.065, 0.26, 7), mat4(s * 0.385, 0.53, 0.26, 0, 1, 1, 1, -1.25, s * -0.35), 'casco').p(br, C(0.09, 0.09, 0.03, 7), mat4(s * 0.43, 0.57, 0.15, 0, 1, 1, 1, -1.0, s * -0.1), 'bandeira');
    for (const k of [-1, 0, 1]) b.p(br, B(0.035, 0.035, 0.11), mat4(s * 0.31 + k * 0.03, 0.51 + k * 0.035, 0.41, -s * 0.5), 'papo');
    b.p('corpo', S(0.17, 8, 5), mat4(s * 0.27, 0.36, 0.2, s * 0.3, 0.85, 0.75, 1.35), 'casco');
    for (const k of [-1, 0, 1]) b.p('corpo', C(0.02, 0.035, 0.2, 5), mat4(s * 0.27 + k * 0.07, 0.29, 0.5, k * 0.35, 1, 1, 1, 1.45), 'papo').p('corpo', S(0.03, 5, 3), mat4(s * 0.27 + k * 0.105, 0.28, 0.59), 'papo');
  }
  // prancheta: madeira, papel com linhas e quadradinhos marcados, prendedor; lápis na outra mão
  const M = (x, y, z) => mat4(0.06, 0.5, 0.47, 0, 1, 1, 1, -0.45).multiply(mat4(x, y, z));
  b.p('corpo', B(0.38, 0.32, 0.03), M(0, 0, 0), 'madeira').p('corpo', B(0.32, 0.26, 0.02), M(0, -0.015, 0.02), 'nuvemViva').p('corpo', B(0.12, 0.04, 0.04), M(0, 0.14, 0.025), 'bandeira');
  for (const k of [0, 1, 2]) b.p('corpo', B(0.17, 0.016, 0.01), M(0.04, 0.07 - k * 0.075, 0.034), 'escuro').p('corpo', B(0.035, 0.035, 0.01), M(-0.105, 0.07 - k * 0.075, 0.034), k < 2 ? 'capimMeio' : 'caixa');
  b.p('bracoE', C(0.012, 0.012, 0.2, 5), mat4(-0.3, 0.6, 0.45, 0, 1, 1, 1, 0.5, 0.5), 'flAmarela').p('bracoE', new THREE.ConeGeometry(0.014, 0.04, 5), mat4(-0.35, 0.695, 0.5, 0, 1, 1, 1, 0.5, 0.5), 'bochecha');
});

/** Luminho: o vaga-lume chefe; o bumbum acende junto com o bosque (rampa viva) */
export const luminho = (reg) => criarBicho({ corpo: [0, 0.2, 0], cabeca: [0, 0.24, 0.02], palpebra: [0, 0.31, 0.25], boca: [0, 0.165, 0.29], bracoE: [-0.15, 0.17, 0.08], bracoD: [0.15, 0.17, 0.08], asaE: [-0.07, 0.36, -0.06], asaD: [0.07, 0.36, -0.06] }, (b) => {
  b.p('cabeca', S(0.2, 10, 7), mat4(0, 0.26, 0.12), 'vagalume', 'vagalume').p('corpo', S(0.13, 8, 5), mat4(0, 0.2, -0.03, 0, 1, 1, 1.1), 'escuro');
  b.p('corpo', S(0.17, 10, 7), mat4(0, 0.17, -0.2, 0, 1, 1, 1.3), 'bumbumNoite', 'bumbum').p('corpo', new THREE.ConeGeometry(0.07, 0.1, 6), mat4(0, 0.17, -0.44, 0, 1, 1, 1, -1.57), 'bumbumNoite', 'bumbum');
  b.p('corpo', T(0.15, 0.025, 10), mat4(0, 0.21, 0.0), 'trico', 'trico').p('corpo', B(0.06, 0.15, 0.03), mat4(0.09, 0.1, 0.05, 0, 1, 1, 1, 0.1, 0.2), 'trico', 'trico');   // cachecolzinho
  b.p('boca', B(0.13, 0.07, 0.04), mat4(0, 0.165, 0.295), 'boca').p('cabeca', B(0.14, 0.018, 0.03), mat4(0, 0.2, 0.312), 'flRosa');
  for (const [s, br, asa] of LADOS) {
    b.olho(s * 0.09, 0.31, 0.25, 0.08, 'vagalume', 'vagalume', { iris: 'bandeira' });
    b.p('cabeca', B(0.075, 0.02, 0.03), mat4(s * 0.1, 0.42, 0.26, 0, 1, 1, 1, 0, s * -0.2), 'lilas').p('cabeca', S(0.032, 6, 4), mat4(s * 0.155, 0.225, 0.235), 'bochecha');
    b.p('cabeca', C(0.01, 0.014, 0.13, 4), mat4(s * 0.07, 0.49, 0.15, 0, 1, 1, 1, 0.1, -s * 0.25), 'escuro').p('cabeca', C(0.008, 0.01, 0.12, 4), mat4(s * 0.115, 0.6, 0.185, 0, 1, 1, 1, 0.4, -s * 0.55), 'escuro').p('cabeca', S(0.042, 7, 5), mat4(s * 0.15, 0.66, 0.215), 'lanterna');
    b.p(br, C(0.018, 0.022, 0.13, 5), mat4(s * 0.19, 0.12, 0.1, 0, 1, 1, 1, -0.3, s * 0.7), 'escuro').p(br, S(0.03, 6, 4), mat4(s * 0.24, 0.075, 0.12), 'nuvemViva');
    for (const k of [-1, 1]) b.p('corpo', C(0.016, 0.02, 0.1, 4), mat4(s * 0.07, 0.03, -0.03 + k * 0.06), 'escuro');
    // élitro (casca) e asa de vidro com nervura
    b.p(asa, new THREE.SphereGeometry(0.15, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(s * 0.11, 0.33, -0.16, s * -0.35, 0.7, 0.5, 1.35, 0, s * -0.5), 'noitePedra', 'caixa');
    b.p(asa, new THREE.CircleGeometry(0.17, 7), mat4(s * 0.26, 0.4, -0.1, s * -0.3, 1.25, 0.62, 1, -1.35, s * 0.25), 'teia').p(asa, B(0.3, 0.012, 0.012), mat4(s * 0.24, 0.405, -0.1, s * -0.3, 1, 1, 1, 0, s * 0.25), 'lilas');
  }
}, reg);

/** Vovó Mariposa: cadeira de balanço, xale rosa de tricô, óculos e antenas de pluma */
export const mariposa = (reg) => criarBicho({ cabeca: [0, 1.0, 0.02], palpebra: [0, 1.16, 0.22], boca: [0, 1.03, 0.25], bracoE: [-0.24, 0.86, 0.08], bracoD: [0.24, 0.86, 0.08], asaE: [-0.1, 0.95, -0.14], asaD: [0.1, 0.95, -0.14] }, (b) => {
  const mad = ['noiteTronco', 'madeira'];
  b.p('corpo', B(0.7, 0.07, 0.6), mat4(0, 0.4, 0), ...mad).p('corpo', B(0.74, 0.09, 0.09), mat4(0, 1.12, -0.31), ...mad).p('corpo', B(0.56, 0.08, 0.44), mat4(0, 0.47, 0.02), 'tricoNoite', 'trico');
  for (let k = -2; k <= 2; k++) b.p('corpo', B(0.07, 0.68, 0.04), mat4(k * 0.145, 0.77, -0.3), ...mad);   // encosto de ripas
  for (const s of [-1, 1]) { b.p('corpo', new THREE.TorusGeometry(0.42, 0.04, 4, 9, Math.PI * 0.6), mat4(s * 0.32, 0.42, 0, Math.PI / 2, 1, 1, 1, 0, Math.PI * 1.2), ...mad); for (const z of [-0.24, 0.24]) b.p('corpo', C(0.03, 0.035, 0.36, 5), mat4(s * 0.31, 0.22, z), ...mad); b.p('corpo', B(0.08, 0.05, 0.5), mat4(s * 0.36, 0.68, 0.0), ...mad).p('corpo', C(0.025, 0.025, 0.26, 5), mat4(s * 0.36, 0.55, 0.2), ...mad); }
  const pel = ['pelugemNoite', 'pelugem'], tri = ['tricoNoite', 'trico'];
  b.p('corpo', S(0.29, 9, 7), mat4(0, 0.72, 0.02, 0, 1, 1.2, 1), ...pel).p('cabeca', S(0.23, 10, 7), mat4(0, 1.13, 0.05), ...pel);
  // xale em duas voltas com franja e broche
  b.p('corpo', C(0.23, 0.36, 0.17, 10), mat4(0, 0.93, 0.02), ...tri).p('corpo', C(0.36, 0.39, 0.09, 10), mat4(0, 0.81, 0.02), ...tri).p('corpo', S(0.04, 6, 4), mat4(0, 0.89, 0.33), 'lanterna');
  for (let k = 0; k < 12; k++) { const a = k * 0.524 + 0.2; b.p('corpo', B(0.03, 0.09, 0.02), mat4(Math.sin(a) * 0.375, 0.73, 0.02 + Math.cos(a) * 0.375, a), ...tri); }
  b.p('boca', B(0.09, 0.05, 0.04), mat4(0, 1.03, 0.265), 'boca').p('cabeca', B(0.1, 0.016, 0.03), mat4(0, 1.058, 0.28), 'petala');
  for (let k = 0; k < 7; k++) { const a = -0.9 + k * 0.3; b.p('cabeca', new THREE.ConeGeometry(0.045, 0.12, 4), mat4(Math.sin(a) * 0.13, 1.33, 0.06 + Math.cos(a) * 0.08, a, 1, 1, 1, 0.5, 0), ...pel); }   // topete de pelinhos
  for (const [s, br, asa] of LADOS) {
    b.olho(s * 0.092, 1.16, 0.215, 0.075, ...pel, { iris: 'lilas' });
    b.p('cabeca', T(0.088, 0.014, 12), mat4(s * 0.094, 1.155, 0.295), 'bandeira').p('cabeca', B(0.012, 0.012, 0.2), mat4(s * 0.185, 1.17, 0.2), 'bandeira').p('cabeca', S(0.036, 6, 4), mat4(s * 0.16, 1.07, 0.215), 'bochecha');
    // antena de pluma: haste curva com barbas dos dois lados
    for (let k = 0; k < 6; k++) { const u = k / 5, x = s * (0.07 + u * 0.17), y = 1.32 + u * 0.27, z = 0.12 - u * 0.08; b.p('cabeca', B(0.018, 0.075, 0.018), mat4(x, y, z, 0, 1, 1, 1, 0, -s * 0.55), 'rosto', 'palha'); const w = 0.13 * Math.sin(0.5 + u * 2.3); b.p('cabeca', B(w, 0.014, 0.014), mat4(x, y, z, 0, 1, 1, 1, 0, s * 0.55), 'rosto', 'palha'); }
    b.p(br, C(0.05, 0.045, 0.28, 6), mat4(s * 0.27, 0.74, 0.17, 0, 1, 1, 1, -0.7, s * -0.1), ...pel).p(br, S(0.05, 6, 4), mat4(s * 0.24, 0.65, 0.28), 'lilas');
    // asas de cima e de baixo, com borda e olho-de-pavão
    const as = ['asaMarNoite', 'asaMar'];
    b.p(asa, new THREE.CircleGeometry(0.46, 9), mat4(s * 0.46, 1.12, -0.2, s * -0.35, 1.05, 0.8, 1, 0, s * 0.45), ...as).p(asa, new THREE.CircleGeometry(0.31, 8), mat4(s * 0.38, 0.72, -0.23, s * -0.35, 1, 1.05, 1), ...as);
    b.p(asa, new THREE.RingGeometry(0.43, 0.485, 9), mat4(s * 0.46, 1.12, -0.21, s * -0.35, 1.05, 0.8, 1, 0, s * 0.45), 'petala', 'flRosa');
    b.p(asa, new THREE.CircleGeometry(0.13, 8), mat4(s * 0.52, 1.16, -0.165, s * -0.35), 'flBranca').p(asa, new THREE.CircleGeometry(0.075, 7), mat4(s * 0.52, 1.16, -0.15, s * -0.35), 'cinto').p(asa, new THREE.CircleGeometry(0.07, 6), mat4(s * 0.4, 0.68, -0.2, s * -0.35), 'flBranca');
  }
}, reg);

/** Dona Aranha: redondinha, oito perninhas de dois gomos, tricotando sem parar */
export const aranha = (reg) => criarBicho({ corpo: [0, 0.3, 0], cabeca: [0, 0.58, 0.12], palpebra: [0, 0.7, 0.5], boca: [0, 0.475, 0.535], bracoE: [-0.2, 0.46, 0.4], bracoD: [0.2, 0.46, 0.4], asaE: [-0.24, 0.42, 0.05], asaD: [0.24, 0.42, 0.05] }, (b) => {
  const cor = ['corpoAranhaNoite', 'corpoAranha'], per = ['noiteTronco', 'lilas'];
  b.p('corpo', S(0.4, 11, 8), mat4(0, 0.58, -0.2, 0, 1, 0.92, 1.1), ...cor).p('cabeca', S(0.27, 10, 7), mat4(0, 0.6, 0.3), ...cor);
  // coração nas costas (a marca dela) e fiozinhos no bumbum
  for (const s of [-1, 1]) b.p('corpo', S(0.09, 7, 5), mat4(s * 0.065, 0.93, -0.27, 0, 1, 0.5, 1, 0.2), 'flVermelha', 'caixa');
  b.p('corpo', new THREE.ConeGeometry(0.135, 0.2, 5), mat4(0, 0.925, -0.4, 0, 1, 1, 0.45, -1.35), 'flVermelha', 'caixa').p('corpo', new THREE.ConeGeometry(0.06, 0.12, 6), mat4(0, 0.5, -0.67, 0, 1, 1, 1, -1.8), 'petala');
  // coque com agulha
  b.p('cabeca', S(0.1, 7, 5), mat4(0, 0.88, 0.22), ...per).p('cabeca', C(0.008, 0.012, 0.3, 4), mat4(0, 0.9, 0.22, 0, 1, 1, 1, 0, 1.1), 'madeira').p('cabeca', S(0.025, 5, 4), mat4(-0.135, 0.965, 0.22), 'bandeira');
  b.p('boca', B(0.13, 0.07, 0.04), mat4(0, 0.475, 0.535), 'boca').p('cabeca', B(0.16, 0.02, 0.03), mat4(0, 0.515, 0.55), 'flRosa');
  for (const [s, br, perna] of LADOS) {
    b.olho(s * 0.105, 0.7, 0.49, 0.08, ...cor, { iris: 'gota' }).olho(s * 0.195, 0.6, 0.48, 0.042, ...cor, { iris: 'gota' });
    b.p('cabeca', B(0.1, 0.022, 0.03), mat4(s * 0.12, 0.81, 0.5, 0, 1, 1, 1, 0, s * -0.2), 'cinto').p('cabeca', S(0.036, 6, 4), mat4(s * 0.14, 0.545, 0.52, 0, 1, 0.8, 0.5), 'bochecha');
    // pernas: coxa sobe, canela desce, meia colorida na ponta (três pares andam; o da frente tricota)
    for (let k = 0; k < 3; k++) { const a = -0.75 + k * 0.62, dx = s * Math.cos(a), dz = Math.sin(a) * 0.9, H = (u) => [dx * (0.24 + u * 0.24), 0.45 + u * 0.24, 0.02 + dz * (0.24 + u * 0.24)], J = (u) => [dx * (0.48 + u * 0.18), 0.69 - u * 0.66, 0.02 + dz * (0.48 + u * 0.18)];
      const gomo = (p, q, r, c) => { const A = new THREE.Vector3(...p), D = new THREE.Vector3(...q).sub(A), h = D.length(); b.p(perna, C(r * 0.8, r, h, 5), new THREE.Matrix4().compose(A.clone().addScaledVector(D, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize()), new THREE.Vector3(1, 1, 1)), ...c); };
      gomo(H(0), H(1), 0.04, per); gomo(J(0), J(0.62), 0.034, per); gomo(J(0.6), J(1), 0.042, k % 2 ? ['flVermelha', 'caixa'] : ['tricoNoite', 'trico']); b.p(perna, S(0.045, 6, 4), mat4(...J(0)), ...per); }
    b.p(br, C(0.032, 0.036, 0.26, 5), mat4(s * 0.22, 0.4, 0.5, 0, 1, 1, 1, -1.1, s * 0.3), ...per).p(br, S(0.038, 6, 4), mat4(s * 0.17, 0.35, 0.61), ...per).p(br, C(0.009, 0.012, 0.36, 4), mat4(s * 0.09, 0.4, 0.64, 0, 1, 1, 1, 0.2, s * 0.9), 'madeira').p(br, S(0.022, 5, 4), mat4(s * 0.235, 0.29, 0.61), 'bandeira');
  }
  // o tricô pendurado nas agulhas e o novelo
  b.p('corpo', B(0.2, 0.24, 0.025), mat4(0, 0.3, 0.66, 0, 1, 1, 1, 0.12), 'tricoNoite', 'trico').p('corpo', S(0.12, 8, 6), mat4(0.34, 0.12, 0.62), 'flVermelha', 'caixa').p('corpo', T(0.122, 0.012, 9), mat4(0.34, 0.12, 0.62, 0.5, 1, 1, 1, 0.6), 'petala').p('corpo', T(0.122, 0.012, 9), mat4(0.34, 0.12, 0.62, -0.7, 1, 1, 1, 1.2), 'petala').p('corpo', B(0.26, 0.012, 0.012), mat4(0.2, 0.02, 0.66), 'petala');
}, reg);

/** Seu Preguiça: pendurado de cabeça para baixo, máscara clara, olheiras e muito, muito sono. Pivô do corpo no galho. */
export const preguica = (reg) => criarBicho({ cabeca: [0, -0.92, 0.02], palpebra: [0, -1.135, 0.375], boca: [0, -1.265, 0.37], bracoE: [-0.24, -0.1, 0.05], bracoD: [0.24, -0.1, 0.05] }, (b) => {
  const pe = ['peloNoite', 'pelo'];
  b.p('corpo', S(0.4, 10, 8), mat4(0, -0.6, 0, 0, 1, 1.22, 0.92), ...pe).p('corpo', S(0.3, 9, 6), mat4(0, -0.62, 0.17, 0, 0.9, 1.2, 0.72), 'papo').p('cabeca', S(0.28, 10, 8), mat4(0, -1.15, 0.12), ...pe);
  b.p('cabeca', S(0.215, 9, 6), mat4(0, -1.17, 0.265, 0, 1, 0.86, 0.6), 'rosto');
  for (let k = 0; k < 9; k++) { const a = k * 0.7; b.p('cabeca', new THREE.ConeGeometry(0.05, 0.16, 4), mat4(Math.sin(a) * 0.17, -1.4, 0.1 + Math.cos(a) * 0.12, a, 1, 1, 1, Math.PI - 0.5), ...pe); }   // cabelo caindo para o chão
  for (let k = 0; k < 10; k++) { const a = k * 0.63; b.p('corpo', new THREE.ConeGeometry(0.07, 0.2, 4), mat4(Math.sin(a) * 0.36, -0.86, Math.cos(a) * 0.33, a, 1, 1, 0.6, Math.PI - 0.35), ...pe); }   // barra de pelo na barriga
  b.p('corpo', S(0.09, 6, 4), mat4(0.2, -0.42, -0.28, 0, 1.4, 0.7, 0.8), 'noiteMusgo', 'musgo').p('corpo', S(0.07, 6, 4), mat4(-0.14, -0.62, -0.34, 0, 1.4, 0.7, 0.6), 'noiteMusgo', 'musgo');   // musguinho nas costas (preguiça de verdade tem)
  b.p('cabeca', S(0.05, 7, 5), mat4(0, -1.2, 0.4, 0, 1.3, 0.8, 0.8), 'preto').p('cabeca', B(0.02, 0.014, 0.01), mat4(0.02, -1.18, 0.44), 'lustro').p('boca', B(0.11, 0.07, 0.04), mat4(0, -1.275, 0.378), 'boca');
  b.p('cabeca', B(0.1, 0.016, 0.03), mat4(0, -1.262, 0.39), 'cinto');
  for (const s of [-1, 1]) b.p('cabeca', B(0.05, 0.016, 0.03), mat4(s * 0.068, -1.25, 0.382, 0, 1, 1, 1, 0, s * 0.5), 'cinto');   // sorrisinho
  for (const [s, br] of LADOS) {
    b.p('cabeca', S(0.085, 7, 5), mat4(s * 0.115, -1.145, 0.34, 0, 1.25, 0.85, 0.6, 0, s * 0.5), 'cinto');   // olheira
    b.olho(s * 0.098, -1.135, 0.375, 0.055, 'rosto', 'rosto', { pupila: 0.55 }).p('cabeca', S(0.05, 6, 4), mat4(s * 0.265, -1.12, 0.08, 0, 0.6, 1, 1), ...pe);
    // braço e perna compridos, com três garras cada, agarrados no galho
    for (const [o, x, z, inc] of [[br, 0.24, 0.1, 0.22], ['corpo', 0.2, -0.17, 0.18]]) { b.p(o, C(0.065, 0.1, 0.62, 7), mat4(s * x, -0.24, z, 0, 1, 1, 1, z * -0.6, s * inc), ...pe); for (const k of [-1, 0, 1]) b.p(o, new THREE.TorusGeometry(0.07, 0.014, 4, 6, Math.PI), mat4(s * x * 0.72 + k * 0.045, 0.07, 0, Math.PI / 2, 1.6, 1.4, 1), 'pelugemNoite', 'pelugem'); }
  }
}, reg);
