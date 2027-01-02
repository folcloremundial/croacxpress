// Monta as skins do catálogo (catalogo.js) a partir da receita: nenhuma tem código próprio. Cada roupa é UMA malha só (um desenho
// na placa), feita na primeira vez que aparece; cor, osso e balanço vêm em cada ponto. As míticas trocam a malha do corpo por uma
// remodelada (mesmos ossos, nenhum desenho a mais) e ganham movimento, pegadas, clima e luz. Tudo é enfeite: a física não lê nada daqui.
import * as THREE from 'three';
import { materialSapo, rgb3, uniformes } from './material.js';
import { alisar, caixaMacia } from './liso.js';
import { RECEITAS, EXTRAS, CORES } from './catalogo.js';

const OSSOS = { c: 0, h: 0, t: 1, q: 2 }, NOME_OSSO = ['Head', 'Torso', 'Hips'], lim = (x, a, b) => Math.max(a, Math.min(b, x));
const suave = (u) => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
const SENTADO = [[-25.97, 14.481, 3.981, 0, -0.05, -8.036, 28.904, 0, 15.018, 25.015, 6.98, 0, -0.003, 0.433, 0.234, 1], [-29.988, -0.291, -0.786, 0, -0.815, 16.678, 24.924, 0, 0.195, 24.935, -16.679, 0, -0.003, 0.266, -0.072, 1]];   // cabeça e tronco, sentado
// quanto maior a peça, mais lados: a curva fica redonda onde se vê e as miudezas não pesam. g (pedra) é facetada de propósito
const recorte = (n, r) => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = r(a); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * k, Math.cos(a) * k); } return s; };
/** tubo de ponta fina que segue uma linha [x, y] com o raio de cada ponto */
function tubo(linha, raios, lados) {
  const P = [], anel = linha.map(([x, y], i) => { const a = linha[Math.max(0, i - 1)], b = linha[Math.min(linha.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; return Array.from({ length: lados }, (_, k) => { const q = k / lados * Math.PI * 2, c = Math.cos(q) * raios[i]; return [x + nx * c, y + ny * c, Math.sin(q) * raios[i]]; }); });
  for (let i = 0; i + 1 < anel.length; i++) for (let k = 0; k < lados; k++) { const n = (k + 1) % lados, [a, b, c, d] = [anel[i][k], anel[i][n], anel[i + 1][n], anel[i + 1][k]]; P.push(...a, ...d, ...c, ...a, ...c, ...b); } return pontos(P);
}
const pontos = (P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return g; };
/** pano de linhas e colunas: em(u, v) devolve o ponto, com u e v de 0 a 1 */
const pano = (nu, nv, em) => { const P = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = em(i / nu, j / nv), b = em((i + 1) / nu, j / nv), c = em((i + 1) / nu, (j + 1) / nv), d = em(i / nu, (j + 1) / nv); P.push(...a, ...d, ...c, ...a, ...c, ...b); } return pontos(P); };
const FORMA = {
  // tiradas do real, com a base em y = 0: h chifre em curva (para +x) · n barbatana inclinada para trás · w folha com vinco, que se curva para -z · u gomo comprido de ponta redonda (centrado)
  h: () => tubo([0, 0.25, 0.5, 0.75, 1].map((q) => [1 - Math.cos(q * 1.5), Math.sin(q * 1.5)]), [0.22, 0.19, 0.145, 0.085, 0.01], 6),
  n: () => { const F = [0, 0.3, 0.58, 0.82, 1].map((y) => [y, 0.5 - 1.0 * y ** 1.5, -0.5 - 0.22 * y ** 2 + 0.24 * Math.sin(y * Math.PI), 0.5 * (1 - y) ** 0.6]), P = []; for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const [y, a, b, e] = F[i], [Y, A, B, E] = F[i + 1], m = b + (a - b) * 0.55, M = B + (A - B) * 0.55; P.push(0, y, a, s * e, y, m, s * E, Y, M, 0, y, a, s * E, Y, M, 0, Y, A, s * e, y, m, 0, y, b, 0, Y, B, s * e, y, m, 0, Y, B, s * E, Y, M); } return pontos(P); },
  w: () => { const F = [[0, 0.22], [0.35, 0.5], [0.72, 0.36], [1, 0]], P = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const [y, l] = F[i], [Y, k] = F[i + 1], z = -y * y, Z = -Y * Y, c = [0, y, z + l * 0.3], C = [0, Y, Z + k * 0.3], q = [s * l, y, z], Q = [s * k, Y, Z]; P.push(...c, ...q, ...C); if (k) P.push(...q, ...Q, ...C); } return pontos(P); },
  u: () => new THREE.LatheGeometry([[0, -0.5], [0.72, -0.42], [1, -0.26], [1, 0.26], [0.72, 0.42], [0, 0.5]].map((q) => new THREE.Vector2(...q)), 10),
  // o casca de besouro (um quarto de bola, para +x e -z) · y cúpula de oito gomos · G gorro de dormir que tomba · H chapéu de bruxo de ponta caída · t aba de três bicos · q capa que abraça as costas · j gola alta, aberta na frente
  o: () => pano(6, 7, (u, v) => { const a = u * Math.PI / 2, b = (v - 0.5) * Math.PI; return [Math.sin(a) * Math.cos(b), -Math.sin(b), -Math.cos(a) * Math.cos(b)]; }), y: () => pano(32, 4, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI / 2, r = Math.sin(b) * (0.94 + 0.08 * Math.cos(a * 8)); return [Math.sin(a) * r, Math.cos(b), Math.cos(a) * r]; }),
  G: () => tubo([[0, 0], [0.04, 0.5], [0.3, 0.92], [0.85, 1], [1.3, 0.62], [1.45, 0.05]], [1, 0.9, 0.62, 0.4, 0.24, 0.1], 12), H: () => tubo([[0, 0], [0.03, 0.34], [0.12, 0.64], [0.38, 0.9], [0.85, 0.96]], [1, 0.66, 0.42, 0.24, 0.02], 14),
  t: () => pano(24, 2, (u, v) => { const a = u * Math.PI * 2, c = Math.cos(a * 3); return [Math.sin(a), Math.cos(a)].map((q) => q * (0.86 + v * (0.42 - 0.24 * c))).toSpliced(1, 0, v * v * (0.55 + 0.45 * c)); }),
  q: () => pano(12, 4, (u, v) => { const s = u * 2 - 1, d = Math.cos(s * Math.PI * 2.5) * 0.09 * v; return [s * (0.7 + 0.3 * v), -v + (v > 0.9 ? 0.1 * Math.abs(Math.sin(s * Math.PI * 1.5)) : 0), s * s * 0.75 - d]; }), j: () => pano(14, 1, (u, v) => { const a = Math.PI + (u - 0.5) * 3.9, k = Math.abs(u - 0.5) * 2, r = 0.8 + 0.3 * v; return [Math.sin(a) * r, v * (0.62 + 0.38 * k * k), Math.cos(a) * r]; }),
  // f flor de cinco pétalas e p pétala, chatas · m lua crescente, grossa
  f: () => new THREE.ShapeGeometry(recorte(20, (a) => 0.74 + 0.26 * Math.cos(a * 5))), p: () => new THREE.ShapeGeometry(new THREE.Shape([[0, -0.5], [0.4, -0.05], [0.42, 0.28], [0.18, 0.5], [0, 0.36], [-0.18, 0.5], [-0.42, 0.28], [-0.4, -0.05]].map((q) => new THREE.Vector2(...q)))),
  m: () => { const l = [], N = 9; for (let i = 0; i <= N; i++) { const a = -2.35 + 4.7 * i / N; l.push([Math.sin(a), -Math.cos(a)]); } for (let i = N - 1; i > 0; i--) { const a = -2.35 + 4.7 * i / N; l.push([Math.sin(a) * 0.74, -Math.cos(a) * 0.62 + 0.18]); } return new THREE.ExtrudeGeometry(new THREE.Shape(l.map((q) => new THREE.Vector2(...q))), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5); },
  b: ([x, y = x, z = x]) => (Math.min(x, y, z) < 0.018 ? new THREE.BoxGeometry(1, 1, 1) : caixaMacia(x, y, z).scale(1 / x, 1 / y, 1 / z)), e: (t, r) => new THREE.IcosahedronGeometry(1, r < 0.02 ? 0 : r < 0.075 ? 1 : 2), g: () => new THREE.OctahedronGeometry(1, 0), s: () => new THREE.SphereGeometry(1, 14, 9),
  k: (t, r) => new THREE.ConeGeometry(1, 1, r < 0.03 ? 6 : r < 0.09 ? 10 : 16), l: (t, r) => new THREE.CylinderGeometry(1, 1, 1, r < 0.016 ? 5 : r < 0.07 ? 10 : 22), L: () => new THREE.CylinderGeometry(1, 0.78, 1, 22), T: (t, r) => (r > 0.1 ? new THREE.TorusGeometry(1, 0.2, 8, 24) : new THREE.TorusGeometry(1, 0.2, 6, 14)),
  d: () => new THREE.CircleGeometry(1, 16), C: () => new THREE.ExtrudeGeometry(new THREE.Shape([[-0.3, 0.5], [-0.5, 0.18], [-0.3, -0.5], [0.3, -0.5], [0.5, 0.18], [0.3, 0.5]].map((q) => new THREE.Vector2(...q))), { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5), a: () => new THREE.SphereGeometry(1, 22, 7, 0, Math.PI * 2, 0, Math.PI / 2),
};
const TRAMA = { creme: 1, laranja: 1, vermelho: 1, vinho: 1, rosa: 1, azul: 1, lilas: 1, noite: 1, branco: 1, ouro: 2, cinza: 2, grafite: 2, marrom: 3, palha: 3, verde: 4, musgo: 4, petala: 5, lua: 5, flor: 5 };   // a trama de cada material (material.js)
/** a malha única da roupa. base: onde o quepe assenta, no corpo parado */
export function costurar(lista, base, paraParado) {
  const P = [], L = [], S = [], O = [], M = [], NO = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [formaN, onde, cor, pos, tam, giro, mov] of lista) for (const lado of formaN.endsWith('2') ? [1, -1] : [1]) {
    const g0 = FORMA[formaN[0]](tam, Math.max(tam[0], tam[2] ?? tam[0])), g = g0.index ? g0.toNonIndexed() : g0, [x, y, z] = pos, [sx, sy = sx, sz = sx] = tam, [rx = 0, ry = 0, rz = 0] = giro ?? [], [w0 = 0, w1 = 0, onda = 0, fase = 0, asa = 0] = mov ?? [];
    const b = onde === 'c' ? base : [0, 0, 0], [luz, som, brilho] = CORES[cor], a = rgb3(luz), c = rgb3(som), A = g.attributes.position;
    m.compose(v.set(lado * x + b[0], y + b[1], z + b[2]), q.setFromEuler(e.set(rx, lado * ry, lado * rz, 'YXZ')), new THREE.Vector3(lado * sx, sy, sz));
    g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = g.boundingBox.max.y - y0 || 1;
    for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); const w = w0 + (w1 - w0) * (v.y - y0) / yh; v.applyMatrix4(m); if (onde === 'c') v.applyMatrix4(paraParado); P.push(v.x, v.y, v.z); L.push(a.x, a.y, a.z); S.push(c.x, c.y, c.z); O.push(OSSOS[onde], brilho, asa); M.push(w, onda, fase, TRAMA[cor] ?? 0); }
    { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P.slice(-A.count * 3), 3)); const n = alisar(q).attributes.normal.array; for (let i = 0; i < n.length; i++) NO.push(n[i]); }
    g0.dispose(); if (g !== g0) g.dispose();
  }
  const g = new THREE.BufferGeometry(), por = (n, l, k = 3) => g.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); por('position', P); por('aLuz', L); por('aSom', S); por('aOnde', O); por('aMov', M, 4); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(NO), 4, true)); return g;
}

/** guarda a pose parada (chamar com o sapo recém-carregado) e devolve quem monta cada roupa. K: emitir, cena(), altura(x, z), molhado(x, z), livre() */
export function criarReceitas(sapo, K) {
  const base = sapo.baseCabeca(), corpo = sapo.corpo, osso = NOME_OSSO.map((n) => sapo.osso(n)); corpo.updateMatrixWorld(true);
  // as receitas são escritas com o sapo SENTADO, e o modelo nasce deitado: senta o corpo um instante só para tirar as medidas, e devolve
  const inv = corpo.matrixWorld.clone().invert(), noCorpo = (o) => new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), nasceu = noCorpo(osso[0]), pivo = corpo.children.find((o) => o.isGroup), antes = [pivo, osso[0], osso[1]].map((o) => [o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]);
  pivo.rotation.x -= 0.28; corpo.updateMatrixWorld(true); { const h = new THREE.Vector3().setFromMatrixPosition(noCorpo(osso[2])); pivo.position.y += 0.181 - h.y; pivo.position.z += -0.217 - h.z; corpo.updateMatrixWorld(true); }
  for (const i of [1, 0]) { new THREE.Matrix4().copy(osso[i].parent.matrixWorld).invert().multiply(corpo.matrixWorld).multiply(new THREE.Matrix4().fromArray(SENTADO[i])).decompose(osso[i].position, osso[i].quaternion, osso[i].scale); osso[i].updateMatrixWorld(true); }
  const deRepouso = osso.map((o) => noCorpo(o).invert()), paraParado = noCorpo(osso[0]).multiply(nasceu.invert());
  // pele parada, para remodelar o corpo das míticas: onde cada osso estava
  const PELE = ['Green', 'Yellow', 'Red', 'Black'].flatMap((n) => sapo.partes[n] ?? []).map((m) => ({ m, geo: m.geometry, ossos: m.skeleton.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).multiply(m.skeleton.boneInverses[i]).multiply(m.bindMatrix)) }));
  for (const [o, q, r, e] of antes) { o.position.copy(q); o.quaternion.copy(r); o.scale.copy(e); } corpo.updateMatrixWorld(true);
  const doSapo = Object.entries(RECEITAS), feitas = {}, corposFeitos = {}; let corpoDe = null;
  function remodelar(id) {
    return corposFeitos[id] ??= PELE.map(({ geo, ossos }) => {
      const g = geo.clone(), A = g.attributes.position, I = g.attributes.skinIndex, W = g.attributes.skinWeight, p = new THREE.Vector3(), v = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Matrix4(), i3 = new THREE.Matrix3();
      const novo = new Float32Array(A.count * 3);
      for (let i = 0; i < A.count; i++) {
        p.fromBufferAttribute(A, i); s.elements.fill(0); for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (w) { const o = ossos[I.getComponent(i, k)].elements; for (let j = 0; j < 16; j++) s.elements[j] += o[j] * w; } }
        v.copy(p).applyMatrix4(s); d.set(0, 0, 0);
        for (const [x, y, z, r, dx, dy, dz, e] of RECEITAS[id].molde) { const D = Math.hypot(Math.abs(v.x) - x, v.y - y, v.z - z), f = suave(1 - D / (r * 1.5)); if (f > 0) { d.x += (Math.sign(v.x) * dx + (v.x - 0) * (e - 1)) * f; d.y += (dy + (v.y - y) * (e - 1)) * f; d.z += (dz + (v.z - z) * (e - 1) * 0.5) * f; } }
        p.add(d.applyMatrix3(i3.setFromMatrix4(s).invert())); novo.set([p.x, p.y, p.z], i * 3);
      }
      g.setAttribute('position', new THREE.BufferAttribute(novo, 3)); return alisar(g);
    });
  }
  const vestirCorpo = (id) => { if (corpoDe === id) return; corpoDe = id; const gs = id ? remodelar(id) : null; PELE.forEach((q, i) => { q.m.geometry = gs ? gs[i] : q.geo; }); };
  // a bolsa das míticas é parte da roupa: a de sempre dá licença (a bolha do nado continua)
  const bolsa = (sim) => { for (const o of sapo.mochila?.mola?.children ?? []) if (o !== sapo.mochila.bolha) o.visible = sim; };

  function montar(id) {
    const f = RECEITAS[id] ?? { pecas: EXTRAS[id] }, own = { osso: { value: osso.map(() => new THREE.Matrix4()) }, atraso: { value: new THREE.Vector3() }, bate: { value: 0 } };
    const mat = materialSapo('Lencol', null, own); mat.side = THREE.DoubleSide; const malha = new THREE.Mesh(costurar(f.pecas, base, paraParado), mat); malha.frustumCulled = false; malha.visible = false; malha.name = 'roupa-' + id;
    malha.onBeforeRender = () => { osso.forEach((o, i) => own.osso.value[i].multiplyMatrices(o.matrixWorld, deRepouso[i])); mat.uniformsNeedUpdate = true; };
    corpo.add(malha);
    let t = 0, bt = 0; const v = new THREE.Vector3(), alvo = new THREE.Vector3(), pos = own.atraso.value, voa = id === 'abelha';
    return { partes: [malha], passo(dt, ar) {
      t += dt; const s = Math.sin(sapo.rumo), c = Math.cos(sapo.rumo), vx = sapo.vx ?? 0, vz = sapo.vz ?? 0;   // o enfeite atrasa em relação ao corpo: velocidade no espaço dele
      alvo.set(-(vx * c - vz * s) * 0.05, sapo.estado === 'ar' ? lim(-(sapo.vy ?? 0) * 0.028, -0.17, 0.2) : 0, -(vx * s + vz * c) * 0.035); alvo.x = lim(alvo.x, -0.13, 0.13); alvo.z = lim(alvo.z, -0.13, 0.13);
      const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { v.x += ((alvo.x - pos.x) * 95 - v.x * 9) * h; v.y += ((alvo.y - pos.y) * 95 - v.y * 9) * h; v.z += ((alvo.z - pos.z) * 95 - v.z * 9) * h; pos.addScaledVector(v, h); }
      const cai = ar && (sapo.vy ?? 0) < -1, q = voa ? 0.5 * Math.sin(t * 70) : !ar ? 0.09 * Math.sin(t * 2.4) : cai && f.gestos ? 0.55 + 0.1 * Math.sin(t * 9) : 0.35 + 0.95 * Math.sin(t * 24); bt += (q - bt) * (1 - Math.exp(-dt * (voa || ar ? 40 : 8))); own.bate.value = bt;
    } };
  }
  const novas = {}; for (const [id] of doSapo) Object.defineProperty(novas, id, { enumerable: true, get: () => (feitas[id] ??= montar(id)) });
  const extras = {};   // as peças a mais da galinha e do mímico
  function enfeitar(id) { for (const k in extras) extras[k].partes[0].visible = k === id; if (EXTRAS[id]) sapo.corPapo?.(rgb3(6)); if (EXTRAS[id]) (extras[id] ??= montar(id)).partes[0].visible = true; atual = extras[id] ?? null; } let atual = null;
  // cores da roupa para o corpo (uma tabela só: quem está vestido, ou na vitrine, escreve nela)
  function pintar(id) {
    const f = RECEITAS[id], mit = !!f?.molde; for (const k in feitas) feitas[k].partes[0].visible = k === id; if (id && f) novas[id].partes[0].visible = true;
    vestirCorpo(mit ? id : null); bolsa(!mit && !f?.semBolsa); sapo.corPapo?.(rgb3(f && !f.rosto ? f.cor.barriga[1] : 15)); if (!f) return false;
    const c = f.cor, P = f.padrao, l = [c.pele, c.barriga, c.perna, c.pe, c.olho, P?.[3] ?? c.pele, f.face ?? c.pele, [f.luz?.cor ?? 7, 7]].flat().slice(0, 15);
    l.forEach((i, k) => rgb3(i).toArray(uniformes.tc.value, k * 3)); uniformes.tp.value.set(P ? ['listras', 'bolas', 'gomos', 'manchas', 'escamas', 'estrelas', 'dorso', 'faixas'].indexOf(P[0]) + 1 : 0, P?.[1] || 1, P?.[2] ?? 0, P?.[4] ?? 0); uniformes.tf.value.set(f.rosto ? 1 : 0, mit ? 1 : 0); return true;
  }
  return { novas, pintar, enfeitar, passoExtra: (dt, ar) => atual?.passo(dt, ar), tem: (id) => !!RECEITAS[id], feitas, deRepouso, base, paraParado };
}

// ── efeito do pulo, tirado da receita: [cores, tamanho do pixel, quantos, força, peso] ──
let sorte = 11; const acaso = () => { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; };
const pingo = (s, [cores, tam, , forca, grav], k, n, f = 1) => { const a = k / n * 6.283 + acaso(), i = Math.floor(acaso() * cores.length), ro = cores.length > 1 ? [...cores.slice(i), ...cores.slice(0, i)] : cores; return { x: s.x + Math.cos(a) * 0.24, y: s.y + 0.1 + acaso() * 0.3, z: s.z + Math.sin(a) * 0.24, vx: Math.cos(a) * forca * f, vy: (0.6 + acaso()) * (grav < 1 ? 0.6 : 1.3) * f, vz: Math.sin(a) * forca * f, grav, vida: 0.7 + acaso() * 0.45, cores: ro.slice(0, 3), tam }; };
export const PULOS_RECEITA = Object.fromEntries(Object.entries(RECEITAS).map(([id, { pulo: p }]) => [id, { sai: (s) => Array.from({ length: Math.min(9, p[2]) }, (_, k) => pingo(s, p, k, p[2])), ar: (s) => [{ ...pingo(s, p, 0, 1, 0.3), y: s.y - 0.02 }], cada: 0.11, pousa: (s) => [0, 1, 2].map((k) => pingo(s, p, k, 3, 0.7)) }]));

// ── coaxo: o mesmo "ri-bbit" da garganta de sempre, no jeito e no tom da receita ──
const JEITO = { classico: [[0, 0.11, 350, 440, 1], [0.15, 0.32, 430, 320, 1.05]], curto: [[0, 0.075, 370, 450, 1], [0.105, 0.22, 440, 350, 1.05]], galope: [[0, 0.07, 360, 430, 0.9], [0.1, 0.17, 390, 450, 0.95], [0.21, 0.36, 430, 320, 1.1]], subida: [[0, 0.11, 340, 410, 0.95], [0.15, 0.38, 380, 520, 1.05]] };
export const coaxoDe = (id) => { const f = RECEITAS[id]; if (!f?.coaxo) return null; const [j, tom, bate, mais] = f.coaxo; return { notas: JEITO[j].map(([a, b, f0, f1, v]) => [a, b, f0 * tom, f1 * tom, v, [900 * (0.75 + 0.25 * tom), 1800 * (0.7 + 0.3 * tom), 0.65]]), bate, temperos: mais }; };

// ── o que cada mítica faz parada (e as duas manias das outras) ──
export const MANIAS_RECEITA = {
  pose: { txt: '( FAZ UMA POSE )', passo({ p, bate, u, sapo, som }) { if (bate(0.9)) { sapo.sqv -= 3.4; sapo.ladoV += (Math.floor(u * 0.9) % 2 ? 1 : -1) * 3; som.mimica(); for (let k = 0; k < 4; k++) p(Math.cos(k * 1.6) * 0.42, 0.5 + Math.sin(k * 1.6) * 0.3, 0.2, 0.3, 10); } } },
  olhada: { txt: '( CONFERE A ROUPA )', passo({ bate, u, sapo, som }) { if (bate(0.8)) { sapo.olharAlvo = Math.floor(u * 0.8) % 2 ? 0.75 : -0.75; sapo.inclV += 1.2; som.mimica(); } } },
  petala: { txt: '( UMA PÉTALA... AH... AH... )', passo({ p, u, sapo, som }, m) { if (u < 3.4) { const k = u / 3.4; p(0.32 * Math.sin(u * 3), 1.35 - 0.78 * k, 0.3 + 0.18 * k, 0.12, 14); } else if (!m.fez) { m.fez = true; m.txt('( ATCHIM! )'); sapo.inclV += 8; sapo.sqv -= 5; som.espirro(1); for (let k = 0; k < 10; k++) p(Math.cos(k) * 0.3, 0.5 + Math.sin(k * 2) * 0.25, 0.6 + 0.04 * k, 0.5, k % 2 ? 14 : 7); } } },
  ciranda: { txt: '( O VENTO TIRA PRA DANÇAR )', passo({ p, bate, u, sapo, som }) { for (let k = 0; k < 2; k++) { const a = u * 3.4 + k * 3.14; p(Math.cos(a) * 0.62, 0.2 + ((u * 0.3 + k * 0.5) % 1) * 0.8, Math.sin(a) * 0.62, 0.3, k ? 14 : 15); } if (bate(1.3)) { sapo.ladoV += (Math.floor(u * 1.3) % 2 ? 1 : -1) * 3.6; som.mimica(); } } },
  espirro: { txt: '( AH... AH... )', passo({ p, bate, u, sapo, som }, m) { if (u < 2.6) { if (bate(1.2)) { sapo.inclV -= 2.6; som.mimica(); } } else if (!m.fez) { m.fez = true; m.txt('( FUUUSH! DESCULPA. )'); sapo.inclV += 7; sapo.sqv -= 4; som.espirro(1); for (let k = 0; k < 14; k++) p((k % 5 - 2) * 0.035 * (k / 5), 0.42 + (k % 3) * 0.05, 0.62 + k * 0.06, 0.45, [10, 9, 8, 7][k % 4]); } else if (u < 4.4) p(0.06 * Math.sin(u * 5), 0.55 + (u - 2.6) * 0.3, 0.55, 0.3, 6); } },
  marshmallow: { txt: '( ASSA UM MARSHMALLOW )', passo({ p, bate, u, sapo, som }, m) { for (let k = 0; k < 5; k++) p(0.05 * k, 0.3 + 0.045 * k, 0.5 + 0.09 * k, 0.09, 4); const c = u < 1.8 ? 7 : u < 3.2 ? 15 : 9; if (u < 4.2) for (const [x, y] of [[0, 0], [0.04, 0], [0, 0.04], [0.04, 0.04]]) p(0.25 + x, 0.52 + y, 0.95, 0.09, c); else if (!m.fez) { m.fez = true; m.txt('( NHAM! )'); sapo.sqv += 4; som.mimica(); } if (bate(2)) p(0.27, 0.44, 0.95, 0.3, 10); } },
  estrela: { txt: '( ACENDE UMA ESTRELA )', passo({ p, u, sapo, som }, m) { const h = 0.75 + Math.min(1, u / 3) * 0.5; if (u < 3) { p(0, h, 0.35, 0.1, u % 0.3 < 0.15 ? 7 : 12); } else { if (!m.fez) { m.fez = true; m.txt('( PLIM. )'); som.cantarola?.(1); sapo.sqv -= 3; } for (const [x, y] of [[0, 0], [0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05], [0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) p(x, h + y, 0.35, 0.09, Math.abs(x) + Math.abs(y) > 0.07 ? 12 : 7); } } },
  mare: { txt: '( PUXA A MARÉ )', passo({ p, bate, u, sapo, som }) { const r = 0.4 + 0.35 * (0.5 + 0.5 * Math.sin(u * 1.8)); for (let k = 0; k < 4; k++) { const a = u * 1.2 + k * 1.571; p(Math.cos(a) * r, 0.05, Math.sin(a) * r, 0.35, k % 2 ? 12 : 13); } if (bate(0.57)) { sapo.inclV -= 2.4; som.bolha(); } } },
};

// ── MÍTICAS: movimento próprio, pegadas, clima e luz ──
const FORMAS = { flor: 0, brasa: 1, estrela: 2 }, N_PEG = 18;
/** uma malha para tudo que fica no chão: a luz em volta do sapo e as pegadas (um desenho só) */
function chaoMitico() {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const info = new THREE.InstancedBufferAttribute(new Float32Array((N_PEG + 1) * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aInfo', info);
  const mat = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.DoubleSide, uniforms: { agora: { value: 0 }, luzC: { value: rgb3(7) }, ca: { value: rgb3(7) }, cb: { value: rgb3(7) }, forca: { value: 0 } },
    vertexShader: 'attribute vec4 aInfo; varying vec2 vU; flat varying vec4 vI; void main(){ vU = uv * 2.0 - 1.0; vI = aInfo; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); gl_Position.z -= 0.0006 * gl_Position.w; }',
    fragmentShader: `uniform float agora; uniform vec3 luzC; uniform vec3 ca; uniform vec3 cb; uniform float forca; varying vec2 vU; flat varying vec4 vI;
      const int B[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
      void main(){ ivec2 q = ivec2(gl_FragCoord.xy) & 3; float b = (float(B[q.x + q.y * 4]) + 0.5) / 16.0;
        if (vI.y < 0.5) { float d = length(vU); if (d > 1.0 || b > forca * (1.0 - d * d) * 4.0) discard; gl_FragColor = vec4(luzC, 1.0); return; }
        float idade = (agora - vI.x) / vI.z; if (idade < 0.0 || idade > 1.0 || b < idade * 1.1 - 0.1) discard;
        vec2 u = (floor(vU * 5.5) + 0.5) / 5.5; float r = length(u), a = atan(u.y, u.x); vec3 c = ca;   // desenho em pixels grandes, como o resto do jogo
        if (vI.w < 0.5) { if (r > 0.55 + 0.38 * cos(a * 5.0)) discard; if (r < 0.28) c = cb; }
        else if (vI.w < 1.5) { if (r > 0.72 + 0.2 * sin(a * 3.0 + vI.x * 7.0)) discard; c = r < 0.42 && idade < 0.55 ? ca : cb; if (idade > 0.6) c = vec3(0.373, 0.341, 0.31); }
        else { vec2 k = abs(u); if (k.x * k.y > 0.028 || r > 1.0) discard; if (r > 0.5) c = cb; }
        gl_FragColor = vec4(c, 1.0); }` });
  const m = new THREE.InstancedMesh(g, mat, N_PEG + 1); m.frustumCulled = false; m.renderOrder = 1; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.visible = false; m.name = 'chao-mitico'; return { m, mat, info };
}
/** acrobacia no pulo, da completa para cima. As míticas trazem a delas na receita (com o mega pulo, a queda e o jeito de ficar parada) */
const GESTOS = { astronauta: { pulo: 'flutua' }, pavao: { pulo: 'desfile' }, dinossauro: { pulo: 'pisada' }, vampiro: { pulo: 'capa' } };
const gestosDe = (id) => RECEITAS[id]?.gestos ?? GESTOS[id] ?? null;
export function criarMitico(sapo, K) {
  const T = { f: null, id: null }, chao = chaoMitico(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1), N = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0), QY = new THREE.Quaternion();
  let t = 0, vez = 0, conta = 0, ux = 0, uz = 0, lado = 1, prox = 0, tipo = null, cai = 0, mega = false, quem = null, solto = 0, uSolto = 0, qual = null;
  const normal = (x, z) => { const e = 0.3, h = K.altura(x, z); if (Math.abs(h - sapo.chaoY) > 0.2) return CIMA; return N.set(K.altura(x - e, z) - K.altura(x + e, z), 2 * e, K.altura(x, z - e) - K.altura(x, z + e)).normalize(); };
  const poe = (i, x, y, z, tam, giro) => { Q.setFromUnitVectors(CIMA, normal(x, z)).multiply(QY.setFromAxisAngle(CIMA, giro)); chao.m.setMatrixAt(i, M4.compose(P.set(x, y, z), Q, E.setScalar(tam))); chao.m.instanceMatrix.needsUpdate = true; };
  const marca = (x, z, tam, vida = 5) => { if (K.molhado(x, z)) return; vez = vez % N_PEG + 1; poe(vez, x, sapo.chaoY + 0.03, z, tam, sapo.rumo + vez); chao.info.setXYZW(vez, t, 1, vida, FORMAS[T.f.pegada[0]]); chao.info.needsUpdate = true; };
  let demo; const mostra = () => { const g = demo !== undefined ? gestosDe(demo) : T.g ?? null; if (g === T.agora) return; T.agora = g; sapo.gesto = g ? gesto : null; solto = 0; tipo = qual = null; };
  /** vitrine: mexe-se como a skin que está à mostra. undefined = volta à que ele veste */
  T.demo = (id) => { if (id !== demo) { demo = id; mostra(); } };
  T.vestir = (id) => {
    const f = RECEITAS[id]?.molde ? RECEITAS[id] : null; T.f = f; T.id = f ? id : null; chao.m.visible = !!f; T.g = gestosDe(id); mostra(); if (!f) { chao.m.removeFromParent(); return; }
    if (quem !== id) { quem = id; chao.info.array.fill(0); for (let i = 1; i <= N_PEG; i++) chao.info.setXYZW(i, -99, 1, 1, 0); chao.info.needsUpdate = true; }
    const u = chao.mat.uniforms; u.luzC.value.copy(rgb3(f.luz.cor)); u.ca.value.copy(rgb3(f.pegada[1])); u.cb.value.copy(rgb3(f.pegada[2])); u.forca.value = f.luz.forca; ux = sapo.x; uz = sapo.z;
  };
  T.evento = (ev) => { if (ev.tipo === 'mega' || ev.mega) mega = true; else if (ev.tipo === 'pulo') mega = false; if (!T.f) { if (ev.tipo === 'pouso') mega = false; return; } if (ev.tipo === 'pouso' && ev.alto) { marca(sapo.x, sapo.z, mega ? 0.95 : 0.55, 6.5); if (mega) for (let k = 0; k < 6; k++) { const a = k * 1.047; marca(sapo.x + Math.cos(a) * 0.75, sapo.z + Math.sin(a) * 0.75, 0.3, 6); } mega = false; } };
  /** soma ao desenho do corpo, depois da física e antes das patas. Nunca toca em posição, velocidade nem colisão */
  function gesto(dt, pivo) {
    const g = T.agora; if (!g) return; const s = sapo, noAr = s.estado === 'ar' && !s.nadando && !s.grudado && !(s.rola > 0) && !(s.rolando > 0) && !s.guiado, parado = s.estado === 'chao' && !s.marcha.on && s.carga === null && !s.nadando && !(s.deitado > 0) && !s.atolado;
    if (!noAr) tipo = null; else if (!tipo && s.alto && s.vy0 > 1) tipo = g.pulo;
    const u = noAr && s.alto ? lim(0.5 - s.vy / (2 * Math.max(1, s.vy0)), 0, 1) : 0, forte = mega ? 1.3 : 1;
    // ninguém dá volta inteira (o corpo rígido girando virava de barriga para cima e batia a cabeça no chão): um balanço que começa e acaba em zero (e some depressa se o chão chegar antes)
    if (noAr && tipo) { uSolto = u; qual = tipo; } else if (qual === 'pisada' && !noAr && solto > 0.3) { s.sqv += 3.2; qual = 'fim'; }
    solto += ((noAr && tipo ? 1 : 0) - solto) * (1 - Math.exp(-dt * 18));
    if (solto > 0.01) { const k = Math.sin(Math.PI * uSolto) * solto, v = Math.sin(2 * Math.PI * uSolto) * solto;
      if (qual === 'flutua') { pivo.rotation.z += 0.34 * v; pivo.rotation.x -= 0.4 * k; pivo.rotation.y += 0.3 * k; }   // sem gravidade: tomba de leve para trás e para os lados
      else if (qual === 'desfile') { pivo.rotation.y += 0.85 * v; pivo.rotation.x -= 0.26 * k; pivo.scale.z *= 1 + 0.05 * k; }   // mostra um lado, mostra o outro, peito estufado
      else if (qual === 'pisada') { pivo.rotation.z += 0.17 * Math.sin(uSolto * 4 * Math.PI) * k; pivo.rotation.x -= 0.2 * k; pivo.scale.y *= 1 + 0.1 * k; }   // bamboleia, se estica todo e PUM
      else if (qual === 'voo') { pivo.rotation.x += (0.16 * (uSolto - 0.5) * 2 - 0.16) * k * forte; pivo.rotation.z += 0.2 * v * forte; }   // peito aberto na subida, plana inclinado na descida
      else if (qual === 'deriva') { pivo.rotation.x -= 0.2 * k * forte; pivo.rotation.z += 0.24 * v * forte; pivo.rotation.y += 0.22 * k; }   // sem peso: deita de leve para um lado e para o outro
      else if (qual === 'petala') { pivo.rotation.y += 0.5 * v * forte; pivo.rotation.z += 0.26 * Math.sin(uSolto * 3 * Math.PI) * k * forte; }   // cai como pétala, no vai e vem
      else if (qual === 'capa') { pivo.rotation.x += 0.24 * k; pivo.rotation.z += 0.42 * v; pivo.scale.x *= 1 + 0.08 * k; } }   // plana de capa aberta, uma curva para cada lado
    // queda comprida (do alto de uma pedra, ou passando da altura da saída): cada uma plana do seu jeito
    cai += ((noAr && s.vy < -2.5 && u > 0.88 ? 1 : 0) - cai) * (1 - Math.exp(-dt * 6));
    if (cai > 0.01) { if (g.queda === 'folha') { pivo.rotation.z += 0.42 * Math.sin(t * 5.2) * cai; pivo.rotation.y += 0.3 * Math.sin(t * 2.6) * cai; } else if (g.queda === 'planar') { pivo.rotation.x -= 0.28 * cai; pivo.rotation.z += 0.12 * Math.sin(t * 3) * cai; } else if (g.queda) { pivo.rotation.x -= 0.16 * cai; pivo.rotation.z += 0.16 * Math.sin(t * 2.2) * cai; } }
    if (parado && g.parado) { if (g.parado === 'brisa') { pivo.rotation.z += 0.055 * Math.sin(t * 1.5) + 0.02 * Math.sin(t * 3.7); pivo.rotation.y += 0.05 * Math.sin(t * 0.9); } else if (g.parado === 'fole') { const k = 0.035 * Math.sin(t * 2.1); pivo.scale.x *= 1 + k; pivo.scale.z *= 1 + k * 0.7; pivo.rotation.x -= k * 0.9; } else { s.quadrilAlvo += 0.045 + 0.022 * Math.sin(t * 1.35); pivo.rotation.z += 0.03 * Math.sin(t * 0.8); } }
  }
  T.passo = (dt, vivo) => {
    const f = T.f; if (!f || dt <= 0) return; t += dt; chao.mat.uniforms.agora.value = t; const c = K.cena(); if (chao.m.parent !== c) { c.add(chao.m); ux = sapo.x; uz = sapo.z; }
    const noChao = sapo.estado !== 'ar' || sapo.y - sapo.chaoY < 2.2; poe(0, sapo.x, (sapo.chaoY ?? sapo.y) + 0.022, sapo.z, noChao && !sapo.nadando ? f.luz.raio * 2 * (1 + 0.04 * Math.sin(t * 2.2)) : 0.0001, 0);
    if (!vivo) return;
    // pegadas: pata esquerda, pata direita, a cada passo; no pulinho pousam as duas
    if ((sapo.estado === 'chao' || sapo.estado === 'pouso') && !sapo.nadando) { const d = Math.hypot(sapo.x - ux, sapo.z - uz); if (d > 3) { ux = sapo.x; uz = sapo.z; } else if (d > 0.36) { ux = sapo.x; uz = sapo.z; const par = sapo.estado === 'pouso' ? 2 : 1; for (let i = 0; i < par; i++) { lado = -lado; marca(sapo.x + Math.cos(sapo.rumo) * 0.17 * lado, sapo.z - Math.sin(sapo.rumo) * 0.17 * lado, 0.27); } } }
    // clima: poucas partículas soltas em volta (o perfil gráfico já deixa passar só uma parte)
    const C = f.clima; if ((prox -= dt) <= 0) { prox = 1 / C.porSeg; T.soltou = (T.soltou ?? 0) + 1; const a = acaso() * 6.283, r = 0.45 + acaso() * C.raio, i = Math.floor(acaso() * C.cores.length), v = 0.6 * Math.sin(t * 0.7);
      K.emitir({ x: sapo.x + Math.cos(a) * r, y: sapo.y + C.alto[0] + acaso() * (C.alto[1] - C.alto[0]), z: sapo.z + Math.sin(a) * r, vx: C.vento * (v + acaso() - 0.5), vy: C.sobe * (0.7 + acaso() * 0.6), vz: C.vento * (acaso() - 0.5) * 1.6, grav: 0, vida: C.vida * (0.7 + acaso() * 0.5), cores: C.pisca ? C.cores : [C.cores[i], C.cores[(i + 1) % C.cores.length]], tam: C.tam });
      if (C.nevoa && ++conta % 3 === 0) K.emitir({ x: sapo.x + Math.cos(a) * r * 0.7, y: sapo.y + 0.08, z: sapo.z + Math.sin(a) * r * 0.7, vx: -Math.sin(a) * 0.2, vy: 0.04, vz: Math.cos(a) * 0.2, grav: 0, vida: 1.8, cores: C.nevoa, tam: 7 }); }
    // rastro do mega pulo: uma espiral na cor da skin
    if (sapo.estado === 'ar' && mega && solto > 0.3) for (const k of [0, 3.14]) { const a = uSolto * 19 + k; K.emitir({ x: sapo.x + Math.cos(a) * 0.55, y: sapo.y + 0.25, z: sapo.z + Math.sin(a) * 0.55, vx: Math.cos(a) * 0.5, vy: -0.4, vz: Math.sin(a) * 0.5, grav: 0, vida: 0.8, cores: f.pulo[0].slice(0, 3), tam: 2 }); }
  };
  T.estado = () => ({ id: T.id, tipo, cai, mega, soltou: T.soltou ?? 0, marcas: Array.from({ length: N_PEG }, (_, i) => chao.info.getX(i + 1)).filter((q) => q >= 0 && t - q < 7).length, malha: chao.m });
  return T;
}
