// O esqueletinho de todos os vizinhos: cada um é uma malha só (um desenho por quadro) com peças rígidas e pele que dobra. Os corpos ficam
// em primeiros.js, vale-moradores.js, mata-moradores.js e nos outros *-moradores.js. Aqui também mora a "vida" de todos os vizinhos: piscar, seguir o
// sapo com a cabeça, mexer a boca na fala e comemorar a carta.
import { alisar } from './liso.js';
import * as THREE from 'three';
import { solta, mat4 } from './geo.js';
import { materialBicho } from './material.js';

export const OSSO = { corpo: 0, cabeca: 1, palpebra: 2, boca: 3, bracoE: 4, bracoD: 5, asaE: 6, asaD: 7, chao: 8 };   // chao: fica parado no lugar; não gira, não pula e não respira com o dono (banquinho, novelo)
const PAI = [-1, 0, 1, 1, 0, 0, 0, 0];   // o do chão não tem pai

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
      if (q.chao !== undefined) M[8].makeRotationY(q.chao);   // quem vira o corpo todo (o Chefe) desvira aqui o que é do chão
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
      if (!a) { if (nome === 'aPeso') v.fill(1, o * it, (o + k) * it); } else for (let j = 0; j < k; j++) for (let e = 0; e < it; e++) { const w = a.getComponent(j, e); v[(o + j) * it + e] = rampa ? de[Math.round(w)] : nome === 'aOsso' ? w + i * 9 : w; } o += k; });
    out.setAttribute(nome, new THREE.BufferAttribute(v, it)); }
  for (const { g, m } of lista) { g.computeBoundingBox(); caixa.union(g.boundingBox.clone().applyMatrix4(m)); } out.boundingSphere = caixa.getBoundingSphere(new THREE.Sphere()); out.boundingSphere.radius += 0.7;
  const mat = materialBicho(nomes, lista.length), u = mat.uniforms, mesh = new THREE.Mesh(out, mat);
  return { mesh, levar(i) { const { c, m } = lista[i], w = c.mesh.material.uniforms; for (let k = 0; k < 9; k++) u.osso.value[i * 9 + k].multiplyMatrices(m, w.osso.value[k]); if (w.papo) u.papos.value[i].copy(w.papo.value); if (w.pisca) u.olhos.value[i].set(w.olhar.value.x, w.olhar.value.y, w.pisca.value); } };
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

/** um vizinho com os três níveis de detalhe: quem está mais longe troca sozinho para o mais leve. faz(nível) → bicho. Serve no lugar de um bicho só */
export function comNiveis(faz, passos = [0, 9, 17]) {
  const mesh = new THREE.LOD(), l = passos.map((d, q) => { const c = faz(q); mesh.addLevel(c.mesh, d, 0.08); return c; });
  return { mesh, niveis: l, nomes: l[0].nomes, posar(q) { for (const c of l) c.posar(q); } };
}
