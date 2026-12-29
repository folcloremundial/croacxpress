// Capítulo 4: a Galeria dos Vaga-lumes, o pedaço da Serra que pede o que o Bosque ensinou. Mesma regra de lá: o coaxo acorda um enxame,
// ele segue o carteiro, fica na primeira lanterna apagada que encontra e só depois dá para levar o próximo. No escuro o sapo não vai:
// leva um susto e pula de volta para o claro. A lanterna acesa ilumina o trecho dela para sempre, e assim se atravessa até o outro lado.
// A LUZ NÃO USA NENHUMA LUZ DE VERDADE: as 3 lanternas e o enxame são 4 pontos somados dentro de um único material (uniform `lz`).
// A rocha é uma malha só, os vaga-lumes são outra (instanciada) e os clarões outra: 3 desenhos. Longe da galeria, nenhum.
import * as THREE from 'three';
import { alturaChao as Y, GALERIA, GAL_BOCAS, GAL_CHAO, naGaleria, noCaminhoGal, tetoGaleria, passarPorBaixo, SERRA, raiz } from './serra-forma.js';
import { uniformes, luzDoCeu, R } from './material.js';
import { vivaGruta } from './serra-setores.js';
import { peca, mat4 } from './geo.js';
import { criarPotes } from './pote.js';

const SX = SERRA.x, SZ = SERRA.z, COMP = GALERIA.at(-1).s, BOCA = 6, NV = 9, NF = 60, CEL = 0.9;
export const ALCANCE_L = 8;   // até onde a lanterna deixa ver
const em = (s, lado = 0) => { let p = GALERIA[0]; for (const q of GALERIA) if (q.s <= s) p = q; return [p.u - p.dv * lado, p.v + p.du * lado]; };
/** [metros desde a boca da Gruta, para que lado] */
export const LANTERNAS_G = [[11.5, 1.25], [23, -1.2], [34, 1.8]].map(([s, l]) => em(s, l));
export const ENXAMES_G = [[26.2, -20.9], em(16.8, 2), em(27.5, -1.3)];
const T = { parede: 0, chao: 1, pedra: 2, cogu: 3, raiz: 4, vidro: 5, olho: 6, ferro: 7 };
const FRAG = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 pico[16]; uniform float gT; uniform vec3 gOnda; uniform vec4 lz[4]; uniform float gF;
  varying vec3 vW; varying vec3 vN2; varying vec3 vI;
  const int TOM[40] = int[40](0,1,2,4,15,  0,1,2,4,9,  0,1,5,4,15,  1,3,3,11,10,  0,2,2,4,9,  0,0,0,0,0,  0,0,0,0,0,  0,0,1,5,6);
  float rs(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs2(i), hs2(i + vec2(1.0, 0.0)), f.x), mix(hs2(i + vec2(0.0, 1.0)), hs2(i + vec2(1.0, 1.0)), f.x), f.y); }
  void main(){
    vec2 p = floor(gl_FragCoord.xy); vec3 n = normalize(vN2), k; int tp = int(vI.x + 0.5); float b = bac(p), dist = distance(vW, cameraPosition), t = vI.y * (0.75 + 0.35 * n.y) + gF * (0.9 + 0.25 * n.y + 0.12 * sin(gT * 1.1 + vW.x * 0.6 + vW.z * 0.4));
    for (int i = 0; i < 4; i++) { vec3 d = lz[i].xyz - vW; float l = length(d), q = max(0.0, 1.0 - l / (i < 3 ? 9.5 : 7.5)); t += lz[i].w * q * (0.45 + 0.75 * max(0.0, dot(n, d / max(l, 0.01)))) * (1.6 + 2.2 * q); }
    float luz = t, oa = distance(vW.xz, gOnda.xy) - gOnda.z * 9.0, onda = gOnda.z < 2.4 ? exp(-oa * oa * (oa > 0.0 ? 3.0 : 0.5)) * (1.0 - gOnda.z / 2.4) : 0.0;
    if (tp == ${T.olho}) { float pisca = fract(gT * 0.23 + vI.z * 0.37); if (luz > 0.55 || pisca > 0.93 || dist < 2.5) discard; k = pico[7]; }
    else if (tp == ${T.vidro}) { float a = lz[int(vI.z + 0.5)].w; k = a > 0.5 ? pico[b < 0.35 + 0.3 * sin(gT * 3.0 + vW.y * 9.0) ? 7 : 10] : pico[n.y + n.x > 0.3 ? 13 : 1]; }
    else {
      t += 0.55 * (rs(vW.xz * 0.55 + vW.y * 0.7) - 0.5) * min(1.0, t + 0.2) + 0.2 * dot(n, vec3(0.5, 0.4, 0.3)) * min(1.0, t); if (tp == ${T.cogu}) t = max(t, 0.75 + 0.35 * sin(gT * 0.9 + vI.z)) + onda;
      t = clamp(t, 0.0, 3.999); float c = floor(t); int i = int(c) + (b < smoothstep(0.3, 0.7, t - c) ? 1 : 0);
      if (onda > 0.12 && t < 1.6 && tp != ${T.cogu}) { float e = onda * (0.7 + 0.6 * abs(dot(n, vec3(0.6, 0.2, 0.77)))); k = pico[b < e * 0.8 ? 12 : b < e * 2.0 ? 13 : 1]; }   // o coaxo desenha a pedra por um instante
      else k = pico[TOM[tp * 5 + i]];
    }
    gl_FragColor = vec4(enevoar(k, dist, gl_FragCoord.xy), 1.0); }`;

export function criarGaleria({ cena, mat, col, part, setores, falar }) {
  const ev = [], pos = [], inf = [], onda = (u, v, k) => Math.sin(u * 1.7 + k) * Math.cos(v * 1.9 + k * 2.3);
  // ── a rocha: chão, paredes e teto tirados do mesmo contorno que segura o sapo ──
  const bocaEm = (u, v) => Math.max(0, 1 - Math.max(0, raiz(u - GAL_BOCAS[0].u, v - GAL_BOCAS[0].v) - 0.5) / 5.5) * 1.5 + Math.max(0, 1 - Math.max(0, raiz(u - GAL_BOCAS[1].u, v - GAL_BOCAS[1].v) - 0.5) / 7) * 2.3;
  const tri = (a, b, c, tp, k = 0) => { for (const q of [a, b, c]) { pos.push(SX + q[0], q[1], SZ + q[2]); inf.push(tp, bocaEm(q[0], q[2]), k); } };
  const dGal = (u, v) => naGaleria(u, v) + 0.22 * onda(u * 0.9, v * 0.9, 1), topo = (u, v) => tetoGaleria(dGal(u, v)) + 0.28 * onda(u, v, 4), dentroR = (u, v, h) => Y(u, v) > h;
  for (let u0 = -11; u0 < 29; u0 += CEL) for (let v0 = -31; v0 < -9; v0 += CEL) {
    const Q = [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => { const u = u0 + a * CEL, v = v0 + b * CEL; return [u, v, dGal(u, v)]; }); if (Q.every((q) => q[2] > 0)) continue;
    const L = []; Q.forEach((a, i) => { const b = Q[(i + 1) % 4]; if (a[2] <= 0) L.push([a[0], a[1], 0]); if (a[2] <= 0 !== b[2] <= 0) { const f = a[2] / (a[2] - b[2]); L.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 1]); } }); if (L.length < 3) continue;
    const mu = L.reduce((s, q) => s + q[0], 0) / L.length, mv = L.reduce((s, q) => s + q[1], 0) / L.length, H = Y(mu, mv), cima = (q) => [q[0], topo(q[0], q[1]), q[1]], baixo = (q) => [q[0], GAL_CHAO - 0.03, q[1]];
    if (H > 5.25) for (let i = 1; i < L.length - 1; i++) tri(baixo(L[0]), baixo(L[i]), baixo(L[i + 1]), T.chao);
    if (H > 9.2) for (let i = 1; i < L.length - 1; i++) tri(cima(L[0]), cima(L[i + 1]), cima(L[i]), T.parede);
    if (H > 6.4) L.forEach((a, i) => { const b = L[(i + 1) % L.length]; if (!a[2] || !b[2]) return; const N = (q) => { const e = 0.2, x = naGaleria(q[0] + e, q[1]) - naGaleria(q[0] - e, q[1]), z = naGaleria(q[0], q[1] + e) - naGaleria(q[0], q[1] - e), l = raiz(x, z) || 1; return [x / l, z / l]; }, meio = (q, y, k) => { const n = N(q), o = 0.12 + 0.22 * onda(q[0] * 1.4, q[1] * 1.4, k); return [q[0] + n[0] * o, y, q[1] + n[1] * o]; };
      const F = [[a, b].map((q) => [q[0], GAL_CHAO - 0.1, q[1]]), [a, b].map((q) => meio(q, 5.8, 2)), [a, b].map((q) => meio(q, 6.6, 7)), [a, b].map(cima)]; for (let k = 0; k < 3; k++) { const [p, q] = F[k], [r, s] = F[k + 1]; tri(p, r, q, T.parede); tri(q, r, s, T.parede); } });
  }
  const P = (g, m, tp, k = 0) => { const q = (g.index ? g.toNonIndexed() : g).applyMatrix4(m).attributes.position.array; for (let i = 0; i < q.length; i += 3) { pos.push(q[i], q[i + 1], q[i + 2]); inf.push(tp, bocaEm(q[i] - SX, q[i + 2] - SZ), k); } };
  const M = (u, y, v, ...r) => mat4(SX + u, y, SZ + v, ...r); let sm = 77; const s = () => { sm = (sm * 16807) % 2147483647; return sm / 2147483647; };
  // pingentes, pedras no pé da parede, raízes que atravessaram o teto e cogumelos que brilham fraquinho: a pista de por onde vai o caminho
  for (let i = 4; i < GALERIA.length - 4; i++) { const p = GALERIA[i], lado = i % 2 ? 1 : -1, na = (f) => [p.u - p.dv * p.w * f * lado, p.v + p.du * p.w * f * lado];
    if (i % 2 === 0) { const [u, v] = na(0.35 + s() * 0.45), h = 0.5 + s() * 0.8; P(new THREE.ConeGeometry(0.13 + s() * 0.1, h, 5), M(u, topo(u, v) - h / 2 + 0.1, v, s() * 6, 1, 1, 1, Math.PI), T.pedra); }
    if (i % 3 === 0) { const [u, v] = na(1.02), h = 0.35 + s() * 0.45; P(new THREE.IcosahedronGeometry(1, 0), M(u, GAL_CHAO + h * 0.2, v, s() * 6, 0.4 + s() * 0.25, h, 0.4), T.pedra); }
    if (i % 5 === 2) { const [u, v] = na(0.93); for (let k = 0; k < 3; k++) { const a = s() * 6, e = 0.6 + s() * 0.7, x = u + Math.cos(a) * 0.2 * k, z = v + Math.sin(a) * 0.2 * k; P(new THREE.CylinderGeometry(0.035 * e, 0.05 * e, 0.3 * e, 5), M(x, GAL_CHAO + 0.13 * e, z), T.raiz); P(new THREE.ConeGeometry(0.17 * e, 0.16 * e, 6), M(x, GAL_CHAO + 0.34 * e, z, a), T.cogu, i); } }
    if (i % 7 === 3) { const [u, v] = na(0.6), y = topo(u, v), l = 0.9 + s() * 0.7; P(new THREE.CylinderGeometry(0.05, 0.015, l, 4), M(u, y - l / 2 + 0.1, v, s() * 6, 1, 1, 1, 0.2), T.raiz); P(new THREE.CylinderGeometry(0.035, 0.01, l * 0.6, 4), M(u + 0.18, y - l * 0.3 + 0.1, v, s() * 6, 1, 1, 1, -0.3), T.raiz); }
    // olhinhos no escuro: somem quando a luz chega (eram só os cogumelos... ou não)
    if (i % 4 === 1 && i > 9 && i < GALERIA.length - 9) { const [u, v] = na(0.86), g = Math.atan2(p.dv * lado, -p.du * lado) , rumo = Math.atan2(p.u - u, p.v - v), y = GAL_CHAO + 0.35 + s() * 1.3, e = 0.045 + s() * 0.03; for (const k of [-1, 1]) P(new THREE.CircleGeometry(e, 6), M(u + Math.cos(rumo) * k * e * 1.9, y, v - Math.sin(rumo) * k * e * 1.9, rumo), T.olho, i); } }
  // as lanternas do Bosque, agora na pedra: poste e o pote de vaga-lumes em cima (pote.js)
  const lan = LANTERNAS_G.map(([u, v], i) => { const y = GAL_CHAO; P(new THREE.CylinderGeometry(0.09, 0.14, 1.45, 6), M(u, y + 0.7, v, i), T.raiz); P(new THREE.CylinderGeometry(0.3, 0.4, 0.25, 7), M(u, y + 0.08, v, i), T.pedra); P(new THREE.CylinderGeometry(0.25, 0.2, 0.1, 7), M(u, y + 1.45, v), T.ferro); 
    col.adicionar({ x: SX + u, z: SZ + v, r: 0.22, base: y - 0.2, topo: y + 1.6, tipo: 'cerca' }); return { i, x: SX + u, y: y + 1.75, z: SZ + v, acesa: false }; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('info', new THREE.Float32BufferAttribute(inf, 3)); g.computeVertexNormals();
  const lz = { value: [0, 1, 2, 3].map((i) => new THREE.Vector4(lan[i]?.x ?? 0, lan[i]?.y ?? 0, lan[i]?.z ?? 0, 0)) }, gF = { value: 0 }, grupo = new THREE.Group(); cena.add(grupo); const potes = criarPotes(grupo, 3); lan.forEach((l, i) => potes.por({ x: l.x, y: l.y + 0.04, z: l.z, r: 0.27, ry: i, fonte: () => l.acesa }));   // gF: a galeria inteira acesa
  const rocha = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, ...vivaGruta, pico: uniformes.pico, lz, gF }, vertexShader: 'attribute vec3 info; varying vec3 vW; varying vec3 vN2; varying vec3 vI; void main(){ vI = info; vN2 = normal; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: FRAG })); rocha.userData.semSombra = true; rocha.renderOrder = -5; grupo.add(rocha);   // primeiro de todos: o que a rocha tapa nem é pintado
  // caixa preta por trás da rocha: com o resto da Serra escondido, nenhuma fresta mostra o céu
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(70, 24, 60), new THREE.MeshBasicMaterial({ color: 0, side: THREE.BackSide })); fundo.position.set(SX + 10, 8, SZ - 20); fundo.visible = false; fundo.userData.semSombra = true; grupo.add(fundo);
  // clarão pontilhado em volta de cada luz: 4 quadradinhos virados para a câmera
  { const p = [], c = []; for (let i = 0; i < 4; i++) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(0, 0, 0); c.push(a, b, i); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('canto', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ depthWrite: false, uniforms: { ...luzDoCeu, gT: vivaGruta.gT, pico: uniformes.pico, lz }, vertexShader: 'attribute vec3 canto; uniform vec4 lz[4]; uniform float gT; varying vec2 vC; varying float vL; void main(){ vC = canto.xy; vec4 l = lz[int(canto.z + 0.5)], q = viewMatrix * vec4(l.xyz, 1.0); q.xy += canto.xy * l.w * (1.15 + 0.08 * sin(gT * 2.3 + canto.z * 2.0)); vL = -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: '#include <hash_seguro>\n#include <ceu_luz>\nuniform vec3 pico[16]; varying vec2 vC; varying float vL; void main(){ float d = 1.0 - length(vC); if (d <= 0.0 || bac(floor(gl_FragCoord.xy)) > d * d * 0.55 * smoothstep(0.8, 3.0, vL)) discard; gl_FragColor = vec4(pico[d > 0.55 ? 10 : 9], 1.0); }' })); m.frustumCulled = false; m.renderOrder = 5; m.userData.semSombra = true; grupo.add(m); }
  // o arco de pedra das duas bocas, do material da Serra: esconde a emenda do recorte
  const arco = []; GAL_BOCAS.forEach((b, i) => { for (let k = 0; k <= 8; k++) { const a = Math.PI * k / 8, d = Math.cos(a) * (b.w + 0.3), y = k === 0 || k === 8 ? 5.4 : 6.65 + Math.sin(a) * 2.05, e = 0.5 + 0.18 * Math.sin(k * 2.7 + i * 2), dd = i ? 0.55 : 0.75; for (const y1 of k === 0 || k === 8 ? [5.3, 6.3] : [y]) arco.push(peca(new THREE.IcosahedronGeometry(1, 0), M(b.u + (i ? d : dd), y1, b.v + (i ? dd : d), k * 1.7 + y1, e, e * 0.95, e, 0, k), k % 3 ? R.rochedoClaro : R.rochedo, k % 3 ? R.rochedoClaro : R.rochedo, () => 4)); } });
  // ── os vaga-lumes: 3 enxames de 9 e os 60 da festa, todos numa chamada só ──
  const mV = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.055, 0), new THREE.ShaderMaterial({ uniforms: { pico: uniformes.pico, gT: vivaGruta.gT }, vertexShader: 'uniform float gT; varying float vB; void main(){ vec4 c = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); vB = sin(gT * 5.0 + c.x * 9.0 + float(gl_InstanceID)); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 pico[16]; varying float vB; void main(){ gl_FragColor = vec4(pico[vB > 0.75 ? 7 : vB > -0.6 ? 10 : 9], 1.0); }' }), 3 * NV + NF); mV.frustumCulled = false; mV.userData.semSombra = true; grupo.add(mV);
  const enx = ENXAMES_G.map(([u, v], i) => ({ i, x: SX + u, y: GAL_CHAO + 0.65, z: SZ + v, x0: SX + u, y0: GAL_CHAO + 0.65, z0: SZ + v, estado: 'escondido', fase: i * 2, lanterna: -1 }));
  // a cara de sapo que eles desenham quando a galeria inteira acende
  const cara = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; cara.push([Math.cos(a) * 1.15, Math.sin(a) * 0.78]); } for (const q of [-1, 1]) for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; cara.push([q * 0.62 + Math.cos(a) * 0.3, 0.92 + Math.sin(a) * 0.3]); } for (let i = 0; i < 12; i++) { const f = i / 11 * 2 - 1; cara.push([f * 0.72, -0.32 + f * f * 0.3]); }
  const casa = cara.map((_, i) => { const p = GALERIA[3 + (i * 7) % (GALERIA.length - 6)], l = (s() - 0.5) * 1.5 * p.w; return [SX + p.u - p.dv * l, 6.9 + s() * 1.2, SZ + p.v + p.du * l, s() * 6]; });
  let seguindo = null, festa = -1, giro = 0, claro = null, medo = 0, susto = null, dica = false, funda = false, sombra = 0; const d = new THREE.Object3D();
  let [hu, hv] = [GALERIA.find((p) => p.s > 33).u, GALERIA.find((p) => p.s > 33).v];
  /** dá para ver alguma coisa aqui? Fora da galeria, perto das bocas, perto de lanterna acesa ou com o enxame junto */
  const enxerga = (x, z) => { const u = x - SX, v = z - SZ; if (naGaleria(u, v) > 0.6) return true; const p = noCaminhoGal(u, v); if (p.s < 4 + BOCA || p.s > COMP - 2 - BOCA) return true; if (seguindo && raiz(seguindo.x - x, seguindo.z - z) < 5) return true; return lan.some((l) => l.acesa && raiz(l.x - x, l.z - z) < ALCANCE_L); };
  const PESO = pos.length / 9 + 20 + (3 * NV + NF) * 8, X = {
    arco, eventos: ev, lanternas: lan, enxames: enx, enxerga, grupo, get seguindo() { return seguindo; }, get susto() { return susto; }, get festa() { return festa; }, get funda() { return funda; }, peso: PESO,
    /** o coaxo acorda um enxame perto: um de cada vez, como no Bosque */
    cantar(sapo, raio) { const e = enx.find((q) => q.estado === 'escondido' && raiz(q.x - sapo.x, q.z - sapo.z) < raio + 0.8 && Math.abs(q.y - sapo.y) < 3); if (!e) return; if (seguindo) { ev.push({ tipo: 'umDeCada' }); return; } e.estado = 'seguindo'; seguindo = e; ev.push({ tipo: 'enxame', i: e.i }); },
    /** no lugar da física normal: o pulo de susto, de costas, até o último ponto claro */
    recuar(dt, sapo) { const S = susto; if (S.x !== undefined && raiz(sapo.x - S.x, sapo.z - S.z) > 1) { susto = null; return; } S.t += dt; const f = Math.min(1, Math.max(0, S.t - 0.22) / S.dur), w = f * f * (3 - 2 * f), treme = S.t < 0.22 ? 0.04 * Math.sin(S.t * 90) : 0, i = w * (S.via.length - 1), a = S.via[Math.floor(i)], b = S.via[Math.ceil(i)], q = i % 1; S.x = a[0] + (b[0] - a[0]) * q + treme; S.z = a[1] + (b[1] - a[1]) * q;
      const h = Math.abs(Math.sin(f * Math.PI * S.pulos)) * 0.55; sapo.rumo = sapo.rumoAlvo = S.rumo; sapo.posar(dt, S.x, GAL_CHAO + h, S.z, h > 0.03 ? 'ar' : 'chao', GAL_CHAO); if (f === 1) { susto = null; sapo.estado = 'pouso'; sapo.t = 0; sapo.sqv = (sapo.sqv ?? 0) + 3; ev.push({ tipo: 'recuou' }); } },
    passo(dt, sapo) {
      const u = sapo.x - SX, v = sapo.z - SZ, dG = naGaleria(u, v), baixo = sapo.y < 9.6 && dG < 4, p = baixo ? noCaminhoGal(u, v) : null; passarPorBaixo(baixo);
      // só existe para quem está por perto e embaixo; no fundo, o resto da Serra é que não precisa ser desenhado
      const ve = sapo.y < 15 && (dG < 4 || GAL_BOCAS.some((b) => raiz(u - b.u, v - b.v) < 30)); if (ve !== grupo.visible) { grupo.visible = ve; setores.info.resto += ve ? PESO : -PESO; }
      funda = !!p && dG < 0 && p.s > 22 && p.s < 28.5; fundo.visible = funda; if (!ve) { if (seguindo) { seguindo.estado = 'escondido'; Object.assign(seguindo, { x: seguindo.x0, y: seguindo.y0, z: seguindo.z0 }); seguindo = null; lz.value[3].w = 0; ev.push({ tipo: 'voltaram' }); } return; }
      const t = vivaGruta.gT.value; let nI = 0; potes.atualizar(dt);
      for (const e of enx) { e.fase += dt; if (e.estado === 'seguindo') { const k = 1 - Math.exp(-dt * 3), tx = sapo.x - Math.sin(sapo.rumo) * 0.6, tz = sapo.z - Math.cos(sapo.rumo) * 0.6; e.x += (tx - e.x) * k; e.z += (tz - e.z) * k; e.y += (sapo.y + 1.15 - e.y) * k;
          const L = lan.find((q) => !q.acesa && raiz(q.x - sapo.x, q.z - sapo.z) < 2.6 && Math.abs(q.y - sapo.y - 1.2) < 2.4); if (L) { L.acesa = true; e.estado = 'entregue'; e.lanterna = L.i; seguindo = null; const n = lan.filter((q) => q.acesa).length; ev.push({ tipo: 'luz', n }); for (let i = 0; i < 16; i++) { const a = i * 0.39; part.emitir({ x: L.x, y: L.y, z: L.z, vx: Math.cos(a) * 1.4, vy: 0.6 + (i % 3) * 0.4, vz: Math.sin(a) * 1.4, vida: 0.8, cores: [7, 10, 9], tam: 2 }); } if (n === 3) { festa = 0; let m = 9; for (const l of [-1.9, 1.9]) for (const f of [1.6, 0.8]) { const a = u + Math.sin(sapo.rumo) * f + Math.cos(sapo.rumo) * l, b = v + Math.cos(sapo.rumo) * f - Math.sin(sapo.rumo) * l, q = naGaleria(a, b) - 0.5 * raiz(a + SX - L.x, b + SZ - L.z); if (q < m) { m = q; hu = a; hv = b; } } giro = sapo.rumo + Math.PI; ev.push({ tipo: 'festa' }); } } }
        for (let k = 0; k < NV; k++) { const seg = e.estado === 'seguindo', a = e.fase * (seg ? 2.2 : 0.7) + k * 0.698, r = seg ? 0.55 + 0.15 * Math.sin(t * 3 + k) : 0.35; let x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r, y = e.y + 0.25 * Math.sin(t * 2.1 + k * 1.3), q = 1; if (e.estado === 'escondido') { y = e.y - 0.15 + 0.12 * Math.sin(t * 1.3 + k); q = Math.sin(t * 1.7 + k * 2.1) > 0.55 ? 1 : 0.35; } else if (e.estado === 'entregue') { const L = lan[e.lanterna], ab = 0.18 + 0.5 * Math.max(0, Math.sin(t * 0.7 + k * 2.4)) ** 6; x = L.x + Math.cos(a * 1.5) * ab; z = L.z + Math.sin(a * 1.5) * ab; y = L.y + 0.1 * Math.sin(t * 3 + k); q = 0.7; }
          d.position.set(x, y, z); d.rotation.set(t * 2 + k, t * 3, 0); d.scale.setScalar(q); d.updateMatrix(); mV.setMatrixAt(nI++, d.matrix); } }
      if (festa >= 0) { festa += dt; const f1 = Math.min(1, festa / 1.8), a = f1 * f1 * (3 - 2 * f1), q = Math.max(0, Math.min(1, (festa - 7.5) / 3)), b = q * q * (3 - 2 * q), L = lan[2], cx = Math.cos(giro), cz = -Math.sin(giro); cara.forEach(([x, y], i) => { const [ex, ey, ez, ef] = casa[i], w = 0.05 * Math.sin(t * 3 + i), px = SX + hu + x * cx, py = 6.25 + y + w + 0.1 * Math.sin(festa * 2.5), pz = SZ + hv + x * cz, ax = L.x + (px - L.x) * a, ay = L.y + (py - L.y) * a, az = L.z + (pz - L.z) * a; d.position.set(ax + (ex + 0.5 * Math.sin(t * 0.5 + ef) - ax) * b, ay + (ey + 0.25 * Math.sin(t * 0.8 + ef) - ay) * b, az + (ez + 0.5 * Math.cos(t * 0.43 + ef) - az) * b); d.rotation.set(t + i, t * 2, 0); d.scale.setScalar(b < 0.5 ? 1.8 - b : 0.5 + 0.5 * Math.max(0, Math.sin(t * 1.3 + ef * 3))); d.updateMatrix(); mV.setMatrixAt(nI++, d.matrix); }); }
      mV.count = nI; mV.instanceMatrix.needsUpdate = true;
      lan.forEach((l, i) => { const q = lz.value[i]; q.w += ((l.acesa ? 1 + 0.04 * Math.sin(t * 2.1 + i) : 0) - q.w) * (1 - Math.exp(-dt * 3)); }); { const q = lz.value[3]; if (seguindo) q.set(seguindo.x, seguindo.y + 0.1, seguindo.z, q.w + (1 + 0.05 * Math.sin(t * 7) - q.w) * (1 - Math.exp(-dt * 5))); else q.w *= Math.exp(-dt * 5); }
      gF.value += ((lan.every((l) => l.acesa) ? 1 : 0) - gF.value) * (1 - Math.exp(-dt * 0.8));
      // o sapo também escurece: menos luz, mais sombra no corpo dele
      let luz = 1; if (p && dG < 0.3) { luz = Math.min(1, bocaEm(u, v) + gF.value * 0.6); for (const q of lz.value) luz = Math.max(luz, q.w * (1.25 - raiz(q.x - sapo.x, q.z - sapo.z) / 8)); luz = Math.max(0, Math.min(1, luz)); } const alvo = 1 - luz, antes = sombra; sombra += (alvo - sombra) * (1 - Math.exp(-dt * 4)); if (sombra < 0.01) sombra = 0; if (sombra || antes) uniformes.lim.value.set(0.55 + 0.5 * sombra, 0.2 + 0.5 * sombra);
      // no breu ele não vai
      if (susto || !p) { medo = 0; if (!p) claro = null; return; } if (enxerga(sapo.x, sapo.z)) { medo = 0; if (dG < 0) claro = p; return; } medo += dt; if (sapo.estado === 'ar' || medo < 0.25) return;
      medo = 0; const iA = GALERIA.indexOf(p); let iB = claro ? GALERIA.indexOf(claro) : iA < GALERIA.length / 2 ? 0 : GALERIA.length - 1; if (!enxerga(SX + GALERIA[iB].u, SZ + GALERIA[iB].v)) iB = iA < GALERIA.length / 2 ? 6 : GALERIA.length - 6; const passo = iB < iA ? -1 : 1, via = [[sapo.x, sapo.z]]; for (let i = iA + passo; i !== iB + passo * 2 && GALERIA[i]; i += passo) via.push([SX + GALERIA[i].u, SZ + GALERIA[i].v]); if (via.length < 2) via.push([SX + GALERIA[iB].u, SZ + GALERIA[iB].v]);
      const pulos = Math.max(1, Math.round(via.length * 0.75 / 2.4)); susto = { t: 0, via, pulos, dur: 0.42 * pulos, rumo: Math.atan2(GALERIA[iA].du * -passo, GALERIA[iA].dv * -passo) }; sapo.carga = null; sapo.grudado = sapo.guiado = sapo.parede = null; sapo.puloPendente = null; sapo.vx = sapo.vz = sapo.vy = 0; falar('breu'); ev.push({ tipo: 'susto', dica: !dica }); dica = true;
    },
    reiniciar() { for (const l of lan) l.acesa = false; for (const e of enx) Object.assign(e, { x: e.x0, y: e.y0, z: e.z0, estado: 'escondido', lanterna: -1 }); for (const q of lz.value) q.w = 0; gF.value = 0; seguindo = susto = claro = null; festa = -1; medo = 0; dica = false; ev.length = 0; },
    /** para testes e, mais tarde, para o progresso guardado */
    acender(n = 3) { lan.slice(0, n).forEach((l, i) => { l.acesa = true; enx[i].estado = 'entregue'; enx[i].lanterna = i; }); seguindo = null; },
  };
  return X;
}
