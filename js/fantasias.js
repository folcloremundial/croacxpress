// Fantasias: roupa que muda o jeito do sapo e o jeito como o Brejo trata ele. Só enfeite: nenhuma dá força, velocidade ou moeda.
// Cada fantasia tem: aparência (tinta no shader do sapo e acessório na cabeça), coaxo, fala, mania quando fica parado e o que os
// vizinhos dizem. Skin nova NÃO entra aqui: é uma receita em catalogo.js.
import { alisar } from './liso.js';
import * as THREE from 'three';
import { materialSapo } from './material.js';
import { SKINS_NOVAS, MIMICO_PANTANO } from './skins.js';
import { RECEITAS } from './catalogo.js';

// o mímico não fala: ele mostra. A primeira regra que combina com a frase vale
const GESTOS = [[/CART|ENTREG|ENVELOPE|SELO/, 'DESENHA UM ENVELOPE NO AR, LAMBE O SELO E FAZ CARETA'], [/COM[EI]|FOME|BARRIGA|SOPA|PRATO|NHAM/, 'MASTIGA UMA MOSCA INVISÍVEL E LIMPA A BOCA COM UM GUARDANAPO QUE NÃO EXISTE'], [/DORM|SONO|CAMA|SONH/, 'DEITA A CABEÇA NAS MÃOS E RONCA SEM SOM'],
  [/ÁGUA|CHUVA|LAGOA|NAD|BANHO/, 'ABRE UM GUARDA-CHUVA INVISÍVEL. ELE VOA. O SAPO VAI ATRÁS'], [/MEDO|ESCUR|NEBLINA|SUSTO/, 'BATE NUMA PAREDE INVISÍVEL E PROCURA A MAÇANETA'], [/MOEDA|COMPR|PREÇO/, 'CONTA MOEDAS INVISÍVEIS E PERDE A CONTA'], [/\?/, 'COÇA O QUEIXO, LEVANTA UM DEDO, DESISTE'], [/!/, 'JOGA FLORES INVISÍVEIS PARA A PLATEIA E FAZ UMA REVERÊNCIA'],
  [/./, 'PUXA UMA CORDA INVISÍVEL. DO OUTRO LADO, ALGUÉM PUXA DE VOLTA']];
export const FANTASIAS = {
  mimico: {
    nome: 'MÍMICO', tinta: 1, detalhe: 'COAXA EM SILÊNCIO', oi: '...', tchau: 'UFA! QUANTA COISA EU TINHA PRA FALAR.',
    diz: { coaxo: 'COAXA EM SILÊNCIO', pulo: 'O DE SEMPRE, MAS COM DRAMA', gente: 'NINGUÉM ACHA A PAREDE' },
    ribbits: ['( RIBBIT )', '. . .', '( CROAC? )', '( SILÊNCIO )'],
    fala: (t) => `*${GESTOS.find(([r]) => r.test(t))[1]}*`,
    manias: ['parede', 'corda', 'vento'],
    vizinhos: {
      'CHEFE DO CORREIO': 'CARTEIRO? POR QUE VOCÊ ESTÁ BRANCO? ...FALA ALGUMA COISA! ...ISSO É UMA PAREDE? NÃO TEM PAREDE AÍ!',
      'SEU TATU': 'ELE ESTÁ PRESO NUMA CAIXA! AGUENTA FIRME, VOU CAVAR UM TÚNEL!', 'DONA CORUJA': 'TRÊS PALAVRAS... PRIMEIRA PALAVRA... É UM LIVRO? É UM FILME?', 'DONA ARANHA': 'EU TAMBÉM TRABALHO COM FIO INVISÍVEL, QUERIDO.',
      'DONA TARTARUGA': 'ENFIM, UM JOVEM QUE SABE FICAR QUIETO.', 'DONA LESMA': 'VOCÊ ESTÁ PÁLIDO... COMEU SAL?', 'SEU PREGUIÇA': 'NEM FALAR ELE PRECISA... QUE INVEJA.', 'OS GRILOS': 'ELE ESTÁ MUDO! ENTÃO A GENTE CANTA POR ELE! CRI!',
      'VOVÓ MARIPOSA': 'QUE BRANCO LINDO! PARECE UMA LÂMPADA.', LUMINHO: 'EU PISCO E VOCÊ NÃO FALA. A GENTE SE ENTENDE.', ...MIMICO_PANTANO,
    },
    outros: ['ELE ESTÁ PRESO NUMA CAIXA DE VIDRO!', 'QUE FOI? O GATO COMEU SUA LÍNGUA COMPRIDA?', 'BRAVO! BRAVO! ...O QUE ERA MESMO?', 'NÃO TEM PAREDE AÍ. ...TEM?'],
  },
  ...SKINS_NOVAS,
  ...Object.fromEntries(Object.entries(RECEITAS).map(([id, f]) => [id, { ...f, tinta: 5 }])),
};
/** boina do mímico, presa na cabeça como os chapéus (o lenço está em EXTRAS, no catalogo.js) */
export function acessorios(sapo) {
  const g = { mimico: new THREE.Group() }, m = {}, mat = (n) => (m[n] ??= materialSapo(n)), por = (p, geo, n, x, y, z, rx = 0, rz = 0, sy = 1) => { const o = new THREE.Mesh(alisar(geo.index ? geo.toNonIndexed() : geo), mat(n)); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.scale.y = sy; o.frustumCulled = false; p.add(o); };
  por(g.mimico, new THREE.CylinderGeometry(0.172, 0.125, 0.055, 24), 'Boina', 0.02, -0.02, -0.035, 0, -0.16); por(g.mimico, new THREE.IcosahedronGeometry(0.192, 2), 'Boina', 0.04, 0.014, -0.035, 0, -0.2, 0.36); por(g.mimico, new THREE.CylinderGeometry(0.012, 0.016, 0.06, 4), 'Boina', 0.045, 0.09, -0.035, 0, -0.3);
  por(g.mimico, new THREE.CylinderGeometry(0.008, 0.01, 0.13, 4), 'Caule', -0.1, 0.082, 0.015, 0.1, 0.35); por(g.mimico, new THREE.IcosahedronGeometry(0.042, 1), 'Lacre', -0.122, 0.152, 0.021);   // uma flor vermelha: a única cor
  for (const o of Object.values(g)) { o.scale.setScalar(0.84); sapo.naCabeca(o, 0, 0.055, -0.02); o.visible = false; }
  return g;
}

/** chapéu Vitória-Régia (prêmio do Capítulo 3): folha redonda de borda virada, com nervuras, corte e flor cor-de-rosa. Parado, uma libélula às vezes pousa nele */
export function chapeuVitoria(sapo) {
  const g = new THREE.Group(), L = {}, por = (geo, n, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const b = (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz))); (L[n] ??= []).push(b.attributes.position.array); };
  const CORTE = 0.2, T = Math.PI * 2 - CORTE * 2, N = 22, r = (a) => 0.27 * (1 + 0.025 * Math.sin(a * 5)), aro = (n, f0, f1) => { const P = []; for (let i = 0; i < N; i++) { const a = CORTE + T * i / N, b = CORTE + T * (i + 1) / N, [p, q, s, t] = [f0(a), f0(b), f1(a), f1(b)], V = (v, w) => [Math.sin(w) * v[0], v[1], Math.cos(w) * v[0]]; P.push(...V(p, a), ...V(s, a), ...V(q, b), ...V(q, b), ...V(s, a), ...V(t, b)); } (L[n] ??= []).push(new Float32Array(P)); };
  const alto = (a) => 0.052 + 0.012 * Math.sin(a * 3 + 1);
  aro('FolhaV', () => [0.001, 0.03], (a) => [r(a) * 0.6, 0.014]); aro('FolhaV', (a) => [r(a) * 0.6, 0.014], (a) => [r(a), 0.006]); aro('BordaV', (a) => [r(a), 0.006], (a) => [r(a) * 1.07, alto(a)]); aro('AvessoV', (a) => [r(a) * 1.085, alto(a)], (a) => [r(a) * 1.01, -0.008]); aro('AvessoV', (a) => [r(a) * 1.01, -0.008], () => [0.02, -0.004]);
  for (let k = 0; k < 9; k++) { const a = CORTE + T * (k + 0.5) / 9; por(new THREE.BoxGeometry(0.009, 0.007, 0.2), 'BordaV', Math.sin(a) * 0.145, 0.022, Math.cos(a) * 0.145, 0.05, a); }
  const fx = 0.13, fz = -0.06; for (const [n, c, l, abre, y] of [[7, 0.115, 0.03, 1.15, 0.03], [6, 0.1, 0.026, 0.75, 0.035], [5, 0.075, 0.02, 0.32, 0.04]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283 + abre, d = Math.sin(abre) * c * 0.5; por(new THREE.OctahedronGeometry(1, 0), 'PetalaV', fx + Math.sin(a) * d, y + Math.cos(abre) * c * 0.5, fz + Math.cos(a) * d, abre, a, 0, l, c * 0.55, 0.012); }
  por(new THREE.IcosahedronGeometry(0.02, 0), 'Miolo', fx, 0.075, fz);
  const malha = (n, P) => { const q = new THREE.BufferGeometry(), t = P.reduce((s, a) => s + a.length, 0), v = new Float32Array(t); let o = 0; for (const a of P) { v.set(a, o); o += a.length; } q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const mt = materialSapo(n); mt.side = THREE.DoubleSide; const m = new THREE.Mesh(q, mt); m.frustumCulled = false; return m; };
  for (const n in L) g.add(malha(n, L[n]));
  // libélula: corpo fino, olhos e quatro asas
  const lib = new THREE.Group(), asas = [], caixa = (n, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz).toNonIndexed(), materialSapo(n)); m.position.set(x, y, z); m.frustumCulled = false; return m; };
  lib.add(caixa('CorpoV', 0.012, 0.012, 0.11, 0, 0, -0.045), caixa('CorpoV', 0.022, 0.022, 0.035, 0, 0.002, 0.02), caixa('Lacre', 0.03, 0.018, 0.016, 0, 0.004, 0.042)); for (const s of [-1, 1]) for (const z of [0.028, 0.004]) { const e = new THREE.Group(), a = caixa('AsaV', 0.085, 0.003, 0.018, s * 0.046, 0, 0); a.rotation.y = s * (z > 0.01 ? -0.22 : 0.22); e.add(a); e.position.set(0, 0.012, z); e.lado = s; lib.add(e); asas.push(e); }
  lib.visible = false; g.add(lib); g.rotation.set(0.05, 0.5, -0.1); g.scale.setScalar(0.92); sapo.naCabeca(g, 0, 0.03, -0.02); g.visible = false; sapo.chapeusFeitos.vitoria = g; if (sapo.chapeu === 'vitoria') g.visible = true;
  let parado = 0, voo = 0, t = 0, vez = 5;
  return { g, lib, passo(dt) {
    if (!g.visible) { parado = voo = 0; lib.visible = false; return; }
    t += dt; const mexe = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0) > 0.25 || sapo.estado === 'ar' || sapo.nadando; parado = mexe ? 0 : parado + dt; if (mexe && voo < 0.01) vez = 4 + Math.random() * 6;
    voo = Math.max(0, Math.min(1, voo + (parado > vez ? dt / 1.8 : -dt / 0.7))); lib.visible = voo > 0.001; if (!lib.visible) return; const l = 1 - voo * voo * (3 - 2 * voo);   // desce em espiral, pousa na folha e some quando ele anda
    lib.position.set(-0.1 + l * (0.7 + 0.25 * Math.sin(t * 5)), 0.05 + l * 0.75 + l * 0.06 * Math.sin(t * 9), 0.07 + l * 0.5 * Math.cos(t * 4)); lib.rotation.y = 0.8 + l * 2.5; for (const a of asas) a.rotation.z = a.lado * (l > 0.02 ? 0.7 * Math.sin(t * 60) : 0.12 + 0.1 * Math.max(0, Math.sin(t * 1.3)));
  } };
}

/** Capacete de obra: casco amarelo com três frisos, aba, lanterninha na frente e um band-aid. Pula um tiquinho a cada pouso */
export function capaceteObra(sapo) {
  const g = new THREE.Group(), L = {}, soma = (geo, n, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => (L[n] ??= []).push((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz))).attributes.position.array), B = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  soma(new THREE.SphereGeometry(0.21, 10, 5, 0, 7, 0, Math.PI / 2), 'Ret2', 0, 0.04, 0, 0, 0, 0, 1, 0.92, 1.08); soma(new THREE.CylinderGeometry(0.245, 0.255, 0.025, 12), 'Ret2', 0, 0.035, 0.012, 0, 0, 0, 1, 1, 1.1); soma(B(0.24, 0.022, 0.12), 'Ret2', 0, 0.033, 0.25, 0.12);
  for (const x of [-0.085, 0, 0.085]) for (let k = 0; k < 6; k++) { const a = -1.15 + k * 0.46, r = 0.205 - Math.abs(x) * 0.2; soma(B(0.03, 0.024, 0.1), 'Ret2', x, 0.045 + Math.cos(a) * r * 0.94, Math.sin(a) * r * 1.1, a); }
  soma(new THREE.CylinderGeometry(0.045, 0.05, 0.05, 8), 'Metal', 0, 0.125, 0.225, Math.PI / 2); soma(new THREE.CylinderGeometry(0.033, 0.033, 0.02, 8), 'Ret5', 0, 0.125, 0.253, Math.PI / 2); soma(B(0.1, 0.012, 0.038), 'Ponto', 0.145, 0.165, 0.07, 0.4, 0.5, -0.75); soma(B(0.1, 0.012, 0.038), 'Ponto', 0.145, 0.166, 0.07, 0.4, 2.07, -0.75);
  for (const n in L) { const q = new THREE.BufferGeometry(), v = new Float32Array(L[n].reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of L[n]) { v.set(a, o); o += a.length; } q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const m = new THREE.Mesh(q, materialSapo(n)); m.frustumCulled = false; g.add(m); }
  g.rotation.set(-0.1, 0, -0.07); const casa = new THREE.Group(); casa.add(g); sapo.naCabeca(casa, 0, 0, -0.01); casa.visible = false; sapo.chapeusFeitos.capacete = casa; if (sapo.chapeu === 'capacete') casa.visible = true;
  let y = 0, vy = 0, ant = 0; return { g, passo(dt, s) { if (!casa.visible) return; if (ant < -2 && s.estado !== 'ar') vy = 0.5; ant = s.estado === 'ar' ? s.vy : 0; vy -= dt * 5; y = Math.max(0, y + vy * dt); if (!y) vy = 0; g.position.y = y; } };
}

/** Gorro do Cururu: oito gomos de retalhos costurados, barra dobrada e um pompom teimoso, que balança com cada pulo */
export function gorroCururu(sapo) {
  const g = new THREE.Group(), L = {}, soma = (geo, n, m) => { const b = (geo.index ? geo.toNonIndexed() : geo).applyMatrix4(m); (L[n] ??= []).push(b.attributes.position.array); }, M = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)), I = new THREE.Matrix4();
  // copa: anéis [raio, altura, quanto cai para trás]; cada quadrado é um retalho de outra cor
  const AN = [[0.205, 0.03, 0], [0.212, 0.1, 0], [0.18, 0.18, -0.01], [0.115, 0.245, -0.035], [0.03, 0.275, -0.06]], N = 8, em = (k, i, f = 0) => { const [r, y, z] = AN[k], a = i / N * 6.283; return [Math.sin(a) * (r + f), y + f * 0.5, Math.cos(a) * (r + f) + z]; };
  const tri = (n, ...v) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); soma(q, n, I); };
  for (let k = 0; k < 4; k++) for (let i = 0; i < N; i++) { const n = 'Ret' + ((i * 5 + k * 2 + (i >> 2)) % 6), a = em(k, i), b = em(k, i + 1), c = em(k + 1, i + 1), d = em(k + 1, i); tri(n, a, b, c, a, c, d); }
  // pespontos nas emendas: risquinhos claros, em pé e deitados
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const a = em(k, i, 0.003), d = em(k + 1, i, 0.003), h = i / N * 6.283, tomba = Math.atan2(Math.hypot(a[0], a[2]) - Math.hypot(d[0], d[2]), d[1] - a[1]); for (const u of [0.3, 0.72]) soma(new THREE.BoxGeometry(0.03, 0.009, 0.008), 'Ponto', M(a[0] + (d[0] - a[0]) * u, a[1] + (d[1] - a[1]) * u, a[2] + (d[2] - a[2]) * u, -tomba, h)); if (k) { const b = em(k, i + 0.5, -0.004); soma(new THREE.BoxGeometry(0.009, 0.03, 0.008), 'Ponto', M(b[0], b[1], b[2], -0.2, (i + 0.5) / N * 6.283)); } }
  // barra de tricô dobrada: costelas alternadas
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; soma(new THREE.BoxGeometry(0.07, 0.078, 0.034), i % 2 ? 'Ret3' : 'Ret5', M(Math.sin(a) * 0.218, 0.02, Math.cos(a) * 0.218, 0, a)); }
  const malha = (n, P) => { const q = new THREE.BufferGeometry(), t = P.reduce((s, a) => s + a.length, 0), v = new Float32Array(t); let o = 0; for (const a of P) { v.set(a, o); o += a.length; } q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const mt = materialSapo(n); mt.side = THREE.DoubleSide; const m = new THREE.Mesh(q, mt); m.frustumCulled = false; return m; };
  for (const n in L) g.add(malha(n, L[n]));
  // pompom na ponta de um fio: mola com peso
  const fio = new THREE.Group(), bola = new THREE.Group(), P = []; for (let k = 0; k < 22; k++) { const u = (k + 0.5) / 22 * 2 - 1, r = Math.sqrt(1 - u * u), a = k * 2.4, b = new THREE.BoxGeometry(0.034, 0.034, 0.05).toNonIndexed().applyMatrix4(M(Math.cos(a) * r * 0.045, u * 0.045, Math.sin(a) * r * 0.045, -Math.asin(u), Math.atan2(Math.cos(a), Math.sin(a)))); P.push(b.attributes.position.array); }
  bola.add(malha('Pompom', P)); bola.position.y = 0.075; fio.add(malha('Ponto', [new THREE.BoxGeometry(0.02, 0.07, 0.02).toNonIndexed().applyMatrix4(M(0, 0.03, 0)).attributes.position.array]), bola); fio.position.set(0, 0.265, -0.06); g.add(fio);
  g.rotation.set(-0.12, 0, 0.09); sapo.naCabeca(g, 0, 0.0, -0.02); g.visible = false; sapo.chapeusFeitos.gorro = g; if (sapo.chapeu === 'gorro') g.visible = true;
  let ax = 0, az = 0, wx = 0, wz = 0, ay = 0, wy = 0, vy = 0, vf = 0, rum = sapo.rumo ?? 0;
  return { g, fio, passo(dt) {
    if (!g.visible || dt <= 0) return; const v = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), y = sapo.y, alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, dv = alt - vy, df = v - vf, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); vy = alt; vf = v; rum = r;
    wx += -df * 1.6 - dv * 0.35; wz += dr * 3.2; wy += -dv * 0.05;   // arrancada joga para trás, freada para a frente, subida achata, queda estica
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { wx += (-ax * 120 - wx * 5) * h; ax += wx * h; wz += (-az * 120 - wz * 5) * h; az += wz * h; wy += (-ay * 160 - wy * 7) * h; ay += wy * h; } const lim = (q, m) => Math.max(-m, Math.min(m, q)); ax = lim(ax, 1.25); az = lim(az, 1.25); ay = lim(ay, 0.045);
    fio.rotation.set(-0.35 + ax, 0, az); fio.scale.y = 1 + ay * 5; bola.scale.set(1 - ay * 3, 1 / fio.scale.y * (1 + ay * 3), 1 - ay * 3);
  } };
}
