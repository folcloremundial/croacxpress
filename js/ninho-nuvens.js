// Capítulo 5, o Mar de Nuvens Moldáveis: os três tipos de nuvem da travessia entre o Mirante e o Grande Ninho. Posições em ninho-mapa.js (FOFAS, DOURADAS, CINZAS).
// · Fofa (branca): afunda com o peso; o mega pulo carregado em cima dela sai muito mais alto.
// · Dourada: pisou, ou a língua acertou, ela estica e vira ponte por alguns segundos; treme e volta ao tamanho dela.
// · Tempestade (cinza): pisou, ela faísca e treme, some, e volta logo depois. O chão acompanha o desenho o tempo todo. Um desenho por
// tipo de nuvem.
import { FISICA } from '../src/config/fisica.js';
import { autorizarImpulso } from '../src/security/fisica.js';
import * as THREE from 'three';
import { R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { FOFAS, DOURADAS, CINZAS } from './ninho-mapa.js';

/** os números das nuvens, todos aqui para ajustar depois do teste no celular */
export const NUVENS = {
  fofa: { peso: 0.16, carga: 0.42, lanca: FISICA.NUVEM },            // quanto afunda (m) parado e com o pulo carregado; velocidade de saída com carga pouca e cheia
  dourada: { estica: 0.55, dura: 8.5, treme: 1.8, volta: 0.6, lingua: 7 },   // segundos esticando, pronta (os últimos tremendo) e voltando; alcance da língua (m)
  cinza: { aviso: 1.0, some: 4 },                                 // segundos entre pisar e sumir, e até ela voltar
};
let menos = 0;   // 1 = a versão de longe, com menos lados
const REG = () => 4, I = (r, d = 1) => new THREE.IcosahedronGeometry(r, Math.max(0, d - menos)), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), lim = THREE.MathUtils.clamp, FORA = -60;

export function criarNuvensDoMar({ cena, mat, col, part, X0, Z0, eventos }) {
  const S = {}, _o = new THREE.Object3D(), p = (g, m, c) => peca(g, m, c, c, REG); let rel = 0;
  /** topo chato, para pisar: a bola é cortada em cima */
  const chata = (r, d = 2) => { const g = I(r, d), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) / r; q.setY(i, (y > 0.35 ? 0.35 + (y - 0.35) * 0.2 : y * 0.9) * r); } return g; };
  const poeira = (x, y, z, cores, n = 12, v = 1.3) => { for (let k = 0; k < n; k++) { const a = k / n * 6.283; part.emitir({ x: x + Math.sin(a) * 0.8, y: y + 0.05, z: z + Math.cos(a) * 0.8, vx: Math.sin(a) * v, vy: 0.7, vz: Math.cos(a) * v, grav: 0.9, vida: 0.8, cores, tam: 3 }); } };
  const emCima = (s, x, z, y, r) => s.estado !== 'ar' && Math.hypot(x - s.x, z - s.z) < r + 0.1 && Math.abs(y - s.y) < 0.35;

  /** a bochecha da frente (x, y, z, raio) e um ponto colado nela */
  const BO = [0, -0.46, 0.62, 0.62], cara = (x, y, giro = 0) => mat4(x, BO[1] + y, BO[2] + Math.sqrt(BO[3] ** 2 - x * x - y * y) - 0.005, Math.atan2(x, 0.6), 1, 1, 1, 0, giro);

  // ── fofas: gordas, brancas, com cara de quem acabou de acordar ──
  const gFofa = () => {
    const l = [p(chata(1), mat4(0, -0.48, 0, 0, 1.06, 1, 1.06), R.nuvemViva)]; for (let k = 0; k < 9; k++) { const a = k * 0.698 + 0.3, s = 0.34 + (k % 3) * 0.06; l.push(p(I(s), mat4(Math.sin(a) * 0.88, -0.38 - (k % 2) * 0.1, Math.cos(a) * 0.88, a, 1, 0.85, 1), k % 4 === 3 ? R.nuvemSeca : R.nuvemViva)); } for (let k = 0; k < 5; k++) l.push(p(I(0.4), mat4(Math.sin(k * 1.257) * 0.5, -0.86, Math.cos(k * 1.257) * 0.5, k, 1.1, 0.7, 1.1), R.nuvemSeca));
    // a cara fica numa bochecha da frente, encostada nela
    l.push(p(I(BO[3], 2), mat4(BO[0], BO[1], BO[2]), R.nuvemViva)); for (const s of [-1, 1]) l.push(p(B(0.16, 0.045, 0.06), cara(s * 0.2, 0.08, -s * 0.28), R.preto), p(B(0.14, 0.08, 0.05), cara(s * 0.33, -0.06), R.flRosa)); l.push(p(B(0.1, 0.05, 0.06), cara(0, -0.05), R.telhado)); return juntar(l);
  };
  const turmas = [], reune = (faz, n, L) => { const g = faz(); menos = 1; const leve = faz(); menos = 0; const m = new THREE.InstancedMesh(g, mat, n), c = new THREE.Vector3(); for (const q of L) c.add(new THREE.Vector3(X0 + q.x, q.y, Z0 + q.z)); c.divideScalar(L.length); m.boundingSphere = new THREE.Sphere(c, 3 + Math.max(...L.map((q) => c.distanceTo(new THREE.Vector3(X0 + q.x, q.y, Z0 + q.z)) + (q.n ?? 0) * (q.passo ?? 0)))); cena.add(m); turmas.push({ m, g, leve }); return m; };
  const mFofa = reune(gFofa, FOFAS.length, FOFAS), fofas = FOFAS.map((q, i) => { const x = X0 + q.x, z = Z0 + q.z; return { ...q, x, z, i, h: 0, v: 0, alvo: 0, em: false, s: col.adicionar({ x, z, r: q.r, base: q.y - 1.2, topo: q.y, tipo: 'nuvem' }) }; });
  function passoFofas(dt, sapo) {
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n, F = NUVENS.fofa;
    for (const o of fofas) {
      const em = emCima(sapo, o.x, o.z, o.s.topo, o.r), carga = em && sapo.carga ? sapo.carga : 0;
      // saiu dela com o pulo carregado: a nuvem devolve o que afundou
      if (o.em && sapo.estado === 'ar' && sapo.vy > 1 && ['mega', 'carregado'].includes(sapo.tipoPulo) && Math.hypot(o.x - sapo.x, o.z - sapo.z) < o.r + 0.6) { const k = lim(o.carga ?? 0, 0, 1); autorizarImpulso(); sapo.vy = sapo.vy0 = Math.max(sapo.vy, F.lanca[0] + (F.lanca[1] - F.lanca[0]) * k); sapo.tipoPulo = null; sapo.alto = true; o.v += 7; o.em = false; sapo.eventos.push({ tipo: 'quique' }); eventos.push({ tipo: 'fofa', k }); poeira(o.x, o.y, o.z, [7, 7, 6], 18, 2); }
      if (em && !o.em && sapo.estado === 'pouso') { o.v -= 2.6; eventos.push({ tipo: 'fofaPisou' }); poeira(o.x, o.y, o.z, [7, 6], 8); }
      if (em) { o.em = true; if (sapo.carga) o.carga = sapo.carga; else if (sapo.estado === 'chao') o.carga = 0; } else if (sapo.estado !== 'agacha' && !(sapo.estado === 'ar' && sapo.t < 0.05)) o.em = false;
      o.alvo = em ? -F.peso - F.carga * carga : 0; for (let k = 0; k < n; k++) { o.v += ((o.alvo - o.h) * 60 - o.v * 6) * h; o.h += o.v * h; } o.h = lim(o.h, -0.8, 0.5);
      const y = o.y + o.h + (em ? 0 : 0.03 * Math.sin(rel * 1.3 + o.i * 2)), e = lim(-o.h * 0.4, -0.18, 0.26), r = o.r / 1.12; o.s.topo = y; o.s.base = y - 1.2; _o.position.set(o.x, y, o.z); _o.scale.set(r * (1 + e * 0.6), r * (1 - e), r * (1 + e * 0.6)); _o.rotation.set(0, 0.7 + o.i + 0.06 * Math.sin(rel * 0.7 + o.i), 0); _o.updateMatrix(); mFofa.setMatrixAt(o.i, _o.matrix);
    } mFofa.instanceMatrix.needsUpdate = true;
  }

  // ── douradas: gomos guardados num só, que correm para a frente ──
  const gGomo = () => juntar([p(chata(1), mat4(0, -0.48, 0, 0, 1.04, 0.9, 1.04), R.bandeira), ...[0, 1, 2, 3, 4].map((k) => p(I(0.42), mat4(Math.sin(k * 1.257) * 0.72, -0.72, Math.cos(k * 1.257) * 0.72, k, 1, 0.8, 1), R.gota)), p(new THREE.TorusGeometry(0.5, 0.05, 4, 12), mat4(0, -0.13, 0, 0, 1, 1, 1, 1.5708), R.pinta)]);
  const GN = DOURADAS[0].n + 1, mGomo = reune(gGomo, DOURADAS.length * GN, DOURADAS), douradas = DOURADAS.map((q, i) => {
    const N = GN, x = X0 + q.x, z = Z0 + q.z, a = Math.atan2(X0 + q.para.x - x, Z0 + q.para.z - z);
    return { ...q, x, z, i, a, u: 0, vu: 0, t: 0, fase: 'mansa', descansa: 0, gomos: Array.from({ length: N }, (_, k) => ({ k, amassa: 0, s: col.adicionar({ x: x + Math.sin(a) * k * q.passo, z: z + Math.cos(a) * k * q.passo, r: k ? 1.02 : 1.15, base: FORA - 1, topo: FORA, tipo: 'nuvem' }) })) };   // o chão de cada gomo já nasce no lugar final e só vale quando ele chega lá (a grade da colisão não anda)
  });
  const esticar = (o) => { if (o.fase !== 'mansa' && o.fase !== 'volta') return false; o.fase = 'ponte'; o.t = 0; eventos.push({ tipo: 'dourada' }); poeira(o.x, o.y, o.z, [10, 7, 12], 16, 1.8); return true; };
  function passoDouradas(dt, sapo) {
    const D = NUVENS.dourada;
    for (const o of douradas) {
      const g0 = o.gomos[0], em0 = emCima(sapo, o.x, o.z, g0.s.topo, 1.15); o.descansa = Math.max(0, o.descansa - dt); if (em0 && o.fase === 'mansa' && o.descansa <= 0) esticar(o);
      if (o.fase === 'ponte') { o.t += dt; if (o.t > D.dura) { o.fase = 'volta'; eventos.push({ tipo: 'douradaVolta' }); } } const alvo = o.fase === 'ponte' ? 1 : 0;
      // estica com mola (passa um tiquinho e assenta) e volta de uma vez
      if (alvo) { o.vu += ((1 - o.u) * 90 - o.vu * 13) * Math.min(dt, 0.02); o.u = lim(o.u + o.vu * Math.min(dt, 0.02), 0, 1.06); } else { o.vu = 0; o.u = Math.max(0, o.u - dt / D.volta); if (o.fase === 'volta' && o.u <= 0) { o.fase = 'mansa'; o.descansa = 0.9; } }
      const treme = o.fase === 'ponte' && o.t > D.dura - D.treme ? 1 : 0; if (treme && !o.avisou) { o.avisou = true; eventos.push({ tipo: 'douradaTreme' }); } if (!treme) o.avisou = false;
      const sa = Math.sin(o.a), ca = Math.cos(o.a); for (const g of o.gomos) {
        const f = g.k * o.u, x = o.x + sa * f * o.passo, z = o.z + ca * f * o.passo, em = emCima(sapo, x, z, g.s.topo, 0.8); g.amassa += ((em ? 1 : 0) - g.amassa) * (1 - Math.exp(-dt * 9));
        const y = o.y + g.k * o.u * o.sobe + 0.03 * Math.sin(rel * 2 + g.k * 0.9) - 0.08 * g.amassa + (treme ? 0.035 * Math.sin(rel * 46 + g.k * 2) : 0), pronta = !g.k || o.fase === 'ponte' && o.u > 0.85, s = g.k ? 0.35 + 0.65 * Math.min(1, o.u * 1.3) : 1.18 - 0.16 * Math.min(1, o.u);
        g.s.topo = pronta ? y : FORA; g.s.base = pronta ? y - 0.9 : FORA - 1; _o.position.set(x, y - (g.k ? 0.012 * g.k : 0), z); _o.rotation.set(0, o.a + g.k * 0.8, 0); _o.scale.set(s * (1 + 0.1 * g.amassa), s * (1 - 0.14 * g.amassa), s * (1 + 0.1 * g.amassa)); _o.updateMatrix(); mGomo.setMatrixAt(o.i * GN + g.k, _o.matrix);
      }
      if (Math.random() < dt * (o.fase === 'mansa' ? 5 : 9)) { const f = Math.random() * o.gomos.length * o.u, w = Math.random() * 6.283; part.emitir({ x: o.x + sa * f * o.passo + Math.sin(w) * 0.9, y: o.y + 0.1, z: o.z + ca * f * o.passo + Math.cos(w) * 0.9, vy: 0.5, vida: 0.9, cores: treme ? [8, 9, 10] : [10, 7, 9], tam: 2 }); }
    } mGomo.instanceMatrix.needsUpdate = true;
  }

  // ── tempestade: cinza, com um raiozinho pendurado e cara de poucos amigos ──
  const gCinza = () => juntar([p(chata(1), mat4(0, -0.42, 0, 0, 1.02, 0.86, 1.02), R.nuvemSeca), p(I(0.95, 2), mat4(0, -0.62, 0, 0, 1.05, 0.62, 1.05), R.bumbumNoite),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = k * 0.785 + 0.39, r = 0.4 + (k % 3) * 0.05; return p(I(r, 2), mat4(Math.sin(a) * 0.82, -0.42 - (k % 2) * 0.1, Math.cos(a) * 0.82, a, 1, 0.92, 1), k % 2 ? R.bumbumNoite : R.nuvemSeca); }), ...[0, 1, 2, 3].map((k) => p(I(0.42, 2), mat4(Math.sin(k * 1.571) * 0.42, -0.98, Math.cos(k * 1.571) * 0.42, k, 1.1, 0.72, 1.1), R.bumbumNoite)),
    p(I(BO[3], 2), mat4(BO[0], BO[1], BO[2]), R.nuvemSeca), ...[-1, 1].flatMap((s) => [p(B(0.2, 0.055, 0.06), cara(s * 0.2, 0.2, s * 0.42), R.preto), p(B(0.09, 0.11, 0.05), cara(s * 0.18, 0.06), R.preto)]), p(B(0.2, 0.05, 0.05), cara(0, -0.12), R.preto),
    ...[[0.6, 0.2], [2.7, 0.25], [4.4, 0.1]].flatMap(([g, d]) => [[0.1, -1.3, 0.55], [-0.04, -1.55, -0.65], [0.08, -1.8, 0.55]].map(([x, y, r], k) => p(B(0.15 - k * 0.035, 0.34, 0.07), mat4(0, 0, 0, g).multiply(mat4(x + d, y, 0.35, 0, 1, 1, 1, 0, r)), R.bandeira)))]);
  const mCinza = reune(gCinza, CINZAS.length, CINZAS);
  const cinzas = CINZAS.map((q, i) => ({ ...q, x: X0 + q.x, z: Z0 + q.z, i, k: 1, t: 0, fase: 'mansa', s: col.adicionar({ x: X0 + q.x, z: Z0 + q.z, r: q.r, base: q.y - 0.9, topo: q.y, tipo: 'nuvem' }) }));
  function passoCinzas(dt, sapo) {
    const C = NUVENS.cinza;
    for (const o of cinzas) {
      const em = o.fase !== 'sumiu' && emCima(sapo, o.x, o.z, o.s.topo, o.r); if (em && o.fase === 'mansa') { o.fase = 'avisa'; o.t = 0; eventos.push({ tipo: 'trovoada' }); }
      if (o.fase === 'avisa') { o.t += dt; if (Math.random() < dt * 34) { const a = Math.random() * 6.283; part.emitir({ x: o.x + Math.sin(a) * o.r, y: o.y - 0.1, z: o.z + Math.cos(a) * o.r, vx: Math.sin(a) * 2, vy: 1 + Math.random(), vz: Math.cos(a) * 2, grav: 3, vida: 0.4, cores: [10, 7, 9], tam: Math.random() < 0.4 ? 3 : 2 }); } if (o.t > C.aviso) { o.fase = 'sumiu'; o.t = 0; eventos.push({ tipo: 'dissipou' }); poeira(o.x, o.y - 0.3, o.z, [6, 5, 13], 20, 1.9); } }
      else if (o.fase === 'sumiu') { o.t += dt; if (o.t > C.some && Math.hypot(o.x - sapo.x, o.z - sapo.z) > 0.2) { o.fase = 'mansa'; o.t = 0; } }
      o.k += ((o.fase === 'sumiu' ? 0 : 1) - o.k) * (1 - Math.exp(-dt * (o.fase === 'sumiu' ? 16 : 7))); const av = o.fase === 'avisa' ? 0.4 + 0.6 * o.t / C.aviso : 0, y = o.y + 0.04 * Math.sin(rel * 1.7 + o.i * 1.9) - (o.fase === 'avisa' ? 0.12 : 0), firme = o.fase !== 'sumiu' && o.k > 0.7; o.s.topo = firme ? y : FORA; o.s.base = firme ? y - 0.9 : FORA - 1;
      _o.position.set(o.x + 0.06 * av * Math.sin(rel * 61), y, o.z + 0.06 * av * Math.cos(rel * 53)); _o.rotation.set(0, 0.6 + o.i * 1.4 + 0.1 * Math.sin(rel * 0.9 + o.i), 0); _o.scale.setScalar(Math.max(0.001, o.k * o.r / 1.06)); _o.updateMatrix(); mCinza.setMatrixAt(o.i, _o.matrix);
      if (o.fase === 'mansa' && Math.random() < dt * 1.2) part.emitir({ x: o.x + (Math.random() - 0.5), y: o.y - 1.2, z: o.z + (Math.random() - 0.5), vy: -1.5, vida: 0.5, cores: [10, 7], tam: 2 });
    } mCinza.instanceMatrix.needsUpdate = true;
  }

  S.fofas = fofas; S.douradas = douradas; S.cinzas = cinzas; S.esticar = esticar;
  S.passo = (dt, sapo) => { rel += dt; for (const q of turmas) { const e = q.m.boundingSphere, d = Math.hypot(e.center.x - sapo.x, e.center.y - sapo.y, e.center.z - sapo.z) - e.radius; q.m.geometry = d > (q.m.geometry === q.leve ? 20 : 23) ? q.leve : q.g; } passoFofas(dt, sapo); passoDouradas(dt, sapo); passoCinzas(dt, sapo); };
  /** a língua acerta a dourada que está na frente (main.js: lingua) */
  S.alvoLingua = (sapo) => { let m = null, d = NUVENS.dourada.lingua; for (const o of douradas) { if (o.fase === 'ponte') continue; const x = o.x - sapo.x, z = o.z - sapo.z, l = Math.hypot(x, z); if (l > d || l < 0.6 || Math.abs(o.y - sapo.y) > 3.5 || x * Math.sin(sapo.rumo) + z * Math.cos(sapo.rumo) < l * 0.55) continue; d = l; m = o; } return m ? { x: m.x, y: m.y - 0.15, z: m.z, pegar: () => esticar(m) } : null; };
  S.zera = () => { for (const o of fofas) { o.h = o.v = 0; o.em = false; o.carga = 0; } for (const o of douradas) { o.fase = 'mansa'; o.u = o.vu = o.t = o.descansa = 0; } for (const o of cinzas) { o.fase = 'mansa'; o.k = 1; o.t = 0; } };
  return S;
}
