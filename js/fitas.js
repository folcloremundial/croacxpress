// As fitas de vento (Ninho das Nuvens, Lago Real e o Cume): fios finos, curvos e translúcidos que correm no sentido do ar, nascem e somem aos poucos.
import * as THREE from 'three';
import { uniformes } from './material.js';

// a fita fica sempre de frente para a câmera e nunca mais fina que um pixel do jogo; colada na câmera ela some, em vez de virar uma placa na tela
const VERT = `uniform vec4 nitido; varying vec3 vN; attribute vec3 tang; attribute float lado; attribute float larg; varying vec2 vU; varying float vA; varying float vL;
  void ergue(vec3 p, float alfa){ vec4 v = modelViewMatrix * vec4(p, 1.0); vec3 t = normalize(mat3(modelViewMatrix) * tang + 1e-5), n = cross(t, normalize(v.xyz)); float m = length(n); n = m > 0.05 ? n / m : vec3(1.0, 0.0, 0.0);
    float meia = max(larg * 0.5, 0.0088 * -v.z / projectionMatrix[1][1]); v.xyz += n * lado * meia; vL = smoothstep(0.12, 0.4, larg); vA = alfa * mix(smoothstep(1.2, 4.2, -v.z), smoothstep(1.4, 5.0, -v.z), vL) * smoothstep(0.02, 0.3, m) * min(1.0, 0.45 + larg * 0.5 / meia); vec3 sv = (viewMatrix * vec4(nitido.xyz, 1.0)).xyz; vN = vec3((v.xy / -v.z - sv.xy / -sv.z) * -sv.z, v.z - sv.z); gl_Position = projectionMatrix * v; }`;
// o quanto sobra do vento neste ponto: pouco na frente do sapo, tudo na beirada da coluna. É por ponto da tela, então a passagem é macia
const LIMPO = `uniform vec4 nitido; varying vec3 vN; float limpo(){ return mix(1.0, mix(0.07, 1.0, smoothstep(0.55, 1.9, length(vN.xy * vec2(1.0, 0.72)))), nitido.w * smoothstep(-1.2, 0.2, vN.z)); }`;
/** onde está quem voa (xyz) e quanto o ar se abre em volta dele (w, 0 a 1): entre a câmera e o sapo o vento fica quase transparente */
const nitido = { value: new THREE.Vector4() };
const cor = (c) => { const v = new THREE.Color(c).convertLinearToSRGB(); return new THREE.Vector3(v.r, v.g, v.b); };
const RUIDO = `float hv(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float rv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hv(i), hv(i + vec2(1.0, 0.0)), f.x), mix(hv(i + vec2(0.0, 1.0)), hv(i + 1.0), f.x), f.y); }`;
const material = (o) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, ...o, uniforms: { ...o.uniforms, nitido } });

/** fita de vento ao longo de uma linha de pontos. larg: a largura do rastro na parte mais cheia (m) */
export function fita(pts, larg) {
  const pos = [], tang = [], lado = [], uv = [], N = pts.length - 1, t = new THREE.Vector3(); let s = 0; const T = pts.map((_, i) => t.copy(pts[Math.min(N, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize().toArray());
  for (let i = 0; i < N; i++) { const d = pts[i].distanceTo(pts[i + 1]); for (const [j, l] of [[0, -1], [0, 1], [1, -1], [1, -1], [0, 1], [1, 1]]) { pos.push(...pts[i + j].toArray()); tang.push(...T[i + j]); lado.push(l); uv.push(l, s + d * j); } s += d; }
  const fim = s; return { pos, tang, lado, uv, larg, fim };
}
/** cores: [o miolo claro, a beirada] · forca: { value } de 0 (parado, nada aparece) a 1 · passo: velocidade do ar (m/s) */
export function malhaDeFitas(lista, cores, forca, passo) {
  const g = new THREE.BufferGeometry(), A = { position: [3, []], tang: [3, []], uv: [2, []], lado: [1, []], larg: [1, []], fase: [2, []] };
  lista.forEach((f, i) => { for (const k of ['tang', 'uv', 'lado']) for (const v of f[k]) A[k][1].push(v); for (const v of f.pos) A.position[1].push(v); for (let k = 0; k < f.lado.length; k++) { A.larg[1].push(f.larg); A.fase[1].push(i * 0.377 % 1, f.fim); } });
  for (const [k, [n, v]] of Object.entries(A)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  const m = new THREE.Mesh(g, material({ uniforms: { tempo: uniformes.tempo, forca, passo: { value: passo }, a: { value: cor(cores[0]) }, b: { value: cor(cores[1]) } },
    vertexShader: `${VERT} attribute vec2 fase; uniform float tempo; varying vec2 vF; void main(){ vU = uv; vF = fase; float q = uv.y * 0.75 - tempo * 1.1 + fase.x * 19.0;   // o fio ondula de leve em volta do caminho
        vec3 p = position + vec3(sin(q), 0.6 * sin(q * 0.7 + 1.0), cos(q * 0.9)) * 0.13; ergue(p, smoothstep(0.0, 1.6, uv.y) * (1.0 - smoothstep(fase.y - 2.2, fase.y, uv.y))); }`,
    // cada rastro cresce, engrossa no meio e se desfaz; o comprimento e a hora de passar variam, então nunca vira um desenho repetido
    fragmentShader: `varying vec2 vU, vF; varying float vA, vL; uniform float tempo, forca, passo; uniform vec3 a, b; ${RUIDO} ${LIMPO}
      void main(){
        if (vL > 0.5) {   // o véu: ar encorpado, com fios de várias grossuras correndo por dentro
          float y = vU.y - tempo * passo * 0.8, l = rv(vec2(vU.x * 5.0 + vF.x * 31.0 + 0.6 * sin(vU.y * 0.8), y * 0.42)), f = rv(vec2(vU.x * 13.0 - vF.x * 17.0, y * 0.7 + 9.0)), g = rv(vec2(vF.x * 7.0, y * 0.16)), fio = smoothstep(0.5, 0.82, l) * 0.6 + smoothstep(0.62, 0.9, f) * 0.45;
          float alfa = vA * min(1.0, forca) * (1.0 - vU.x * vU.x) * smoothstep(0.22, 0.6, g) * (0.13 + fio) * limpo(); if (alfa < 0.02) discard; gl_FragColor = vec4(mix(b, a, min(1.0, fio * 1.3)), min(0.8, alfa)); return; }
         float c = 6.2 + 3.0 * vF.x, q = (vU.y - tempo * passo * (0.62 + 0.25 * vF.x)) / c + vF.x * 7.0, s = fract(q), n = fract(sin(floor(q) * 12.9898 + vF.x * 78.2) * 43758.5);
        float corpo = smoothstep(0.0, 0.55, s) * (1.0 - smoothstep(0.6, 1.0, s)), d = abs(vU.x) / max(0.12, corpo), alfa = vA * corpo * (0.5 + 0.5 * n) * (1.0 - smoothstep(0.55, 1.0, d)) * min(1.0, forca) * 0.92 * limpo();
        if (alfa < 0.02) discard; gl_FragColor = vec4(mix(a, b, min(1.0, smoothstep(0.1, 0.5, d) + 0.6 * (1.0 - corpo))), alfa); }` })); m.renderOrder = 4; m.userData.semSombra = true; return m;
}
/** linha em rosca em volta de um eixo, de y0 a y1, abrindo um pouco para cima */
export const helice = (x, z, voltas, r, y0, y1, f, n = 64) => Array.from({ length: n + 1 }, (_, i) => { const k = i / n, a = f + k * voltas * 6.283; return new THREE.Vector3(x + Math.cos(a) * r * (0.75 + 0.25 * k), y0 + (y1 - y0) * k, z + Math.sin(a) * r * (0.75 + 0.25 * k)); });

/** o ar em volta de quem plana: o rastro das pontas da folha, rajadas largas, caracóis de vento e, com `mat`, folhinhas que a corrente leva. Duas malhas ao todo */
const SOPRO = [['rajada', 0.3], ['caracol', 0.075], ['fio', 0.06], ['caracol', 0.06], ['rajada', 0.22], ['fio', 0.05], ['caracol', 0.075], ['fio', 0.06], ['rajada', 0.3], ['caracol', 0.06]];
export function criarBrisa(cena, mat = null) {
  const PONTAS = 2, NP = 26, NS = 36, V = (PONTAS * NP + SOPRO.length * NS) * 2, g = new THREE.BufferGeometry(), B = {}, idx = []; let vivo = 0, tp = 0, ts = 0, vez = 0, rel = 0;
  for (const [k, n] of [['position', 3], ['tang', 3], ['lado', 1], ['larg', 1], ['alfa', 1]]) { const a = new THREE.BufferAttribute(new Float32Array(V * n), n); if (k !== 'lado') a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); B[k] = a; }
  const linhas = [...Array(PONTAS).fill(NP), ...SOPRO.map(() => NS)]; let o = 0; const inicio = linhas.map((n) => { const i0 = o; for (let i = 0; i < n; i++) { for (const l of [0, 1]) B.lado.array[(o + i) * 2 + l] = l * 2 - 1; if (i < n - 1) { const v = (o + i) * 2; idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); } } o += n; return i0; }); g.setIndex(idx);
  const m = new THREE.Mesh(g, material({ uniforms: { a: { value: cor(0xffffff) }, b: { value: cor(0x6fc3f7) } }, vertexShader: `${VERT} attribute float alfa; void main(){ vU = vec2(lado, 0.0); ergue(position, alfa); }`,
    fragmentShader: `varying vec2 vU; varying float vA, vL; uniform vec3 a, b; ${LIMPO} void main(){ float d = abs(vU.x), f = vA * limpo() * (1.0 - smoothstep(mix(0.55, 0.1, vL), 1.0, d)); if (f < 0.02) discard; gl_FragColor = vec4(mix(a, b, min(1.0, smoothstep(0.1, 0.55, d) + 0.8 * (1.0 - min(1.0, vA * 1.3)))), f); }` })); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.userData.semSombra = true; m.name = 'brisa'; cena.add(m);
  // folhinhas: rodam em volta da corrente mais próxima, tombando, e umas poucas passam junto de quem plana
  const NF = 18, bits = mat && new THREE.InstancedMesh((() => { const p = []; for (const [c, w] of [[[0, 0, 0.11], 0.05], [[0, 0, -0.1], 0.05]]) for (const l of [-1, 1]) p.push(0, 0.016, 0, l * w, 0, 0, ...c); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return q; })(), new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: 'varying float vI; varying vec3 vP; void main(){ vI = float(gl_InstanceID); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `varying float vI; varying vec3 vP; uniform vec3 c[6]; void main(){ vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); int i = int(mod(vI, 3.0) + 0.5) * 2; gl_FragColor = vec4(abs(n.y) > 0.45 ? c[i] : c[i + 1], 1.0); }`, uniforms: { c: { value: [0x00e436, 0x008751, 0xffec27, 0xffa300, 0xff77a8, 0x7e2553].map(cor) } } }), NF); if (bits) { bits.frustumCulled = false; bits.visible = false; bits.userData.semSombra = true; bits.name = 'folhinhas'; cena.add(bits); }
  const P = Array.from({ length: PONTAS }, () => []), S = SOPRO.map(([tipo, larg]) => ({ tipo, larg, t: 9, dur: 1, w: 0, d: new THREE.Vector3(), pts: Array.from({ length: NS }, () => new THREE.Vector3()) })), v = new THREE.Vector3(), t = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), U = new THREE.Vector3(), suave = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, ale = (a, b) => a + Math.random() * (b - a);
  const poe = (i, p, tg, a, l = 0.05) => { for (const e of [0, 1]) { const k = i * 2 + e; B.position.setXYZ(k, p.x, p.y, p.z); B.tang.setXYZ(k, tg.x, tg.y, tg.z); B.alfa.array[k] = a; B.larg.array[k] = l; } };
  function nasce(s, sapo, w, vh) {
    s.t = 0; s.w = w; s.dur = s.tipo === 'caracol' ? ale(1.15, 1.6) : ale(0.85, 1.3); const dx = vh > 0.3 ? sapo.vx / vh : Math.sin(sapo.rumo), dz = vh > 0.3 ? sapo.vz / vh : Math.cos(sapo.rumo), y0 = sapo.y + 0.9, e = Math.random() * 6.283, l = Math.random() < 0.5 ? -1 : 1, r = ale(0.9, 1.9), L = s.tipo === 'rajada' ? ale(3.4, 5) : ale(2.4, 3.6);
    if (w > 0.4) s.d.set(0, 3.2, 0); else s.d.set(-dx, 0.1, -dz).multiplyScalar(0.9);
    for (let k = 0; k < NS; k++) { const u = k / (NS - 1);
      if (w > 0.4) {   // no vento que sobe: em rosca, para cima; o caracol fecha a volta no alto
        const c = s.tipo === 'caracol' ? u : 0, a = e + l * (c ? c * 7.4 : u * 3), q = r * (1 - 0.68 * c * c) * (1 + 0.1 * Math.sin(u * 6 + e)); s.pts[k].set(sapo.x + Math.cos(a) * q, y0 - 1.3 + L * (c ? 0.5 * u + 0.3 * u * u : 0.8 * u), sapo.z + Math.sin(a) * q);
      } else {   // voando: corre ao lado, da frente para trás. O caracol enrola na ponta, virado para quem olha de trás
        const lx = Math.cos(e) * r * 1.15, ly = Math.abs(Math.sin(e)) * r * 0.75 - 0.35; let f = 2.2 - u * L, x = lx + 0.16 * Math.sin(u * 5 + e), y = ly + 0.14 * Math.sin(u * 6.5 + e * 2);
        if (s.tipo === 'caracol') { const c = Math.max(0, (u - 0.42) / 0.58), a = c * 8.2, q = 0.46 * (1 - 0.68 * c), m = Math.min(1, c * 5); f = 2.2 - Math.min(u, 0.42) * L - 0.42 * c; x = lx + 0.7 * l * (Math.min(u, 0.42) / 0.42 - 1) + m * l * Math.sin(a) * q; y = ly + 0.12 * Math.sin(Math.min(u, 0.42) * 7) + (c > 0 ? 0.46 - Math.cos(a) * q - 0.0 * m : 0); }
        s.pts[k].set(sapo.x + dx * f + dz * x, y0 + y, sapo.z + dz * f - dx * x); } }
  }
  return { malha: m, folhinhas: bits, zerar() { nitido.value.w = 0; for (const l of P) l.length = 0; for (const s of S) s.t = 9; m.visible = false; vivo = 0; if (bits) bits.visible = false; },
    /** pontas: as duas pontas da folha no mundo · w: 0 a 1, quanto do vento que sobe ele pega · colunas: [{ x, z, r, base, topo, forca }] perto dele */
    passo(dt, sapo, aberta, pontas, w = 0, colunas = null) {
      rel += dt; { const n = nitido.value; n.x = sapo.x; n.y = sapo.y + 0.85; n.z = sapo.z; n.w += ((aberta ? 0.35 + 0.65 * Math.min(1, w * 1.5) : 0) - n.w) * (1 - Math.exp(-dt * 5)); } if (bits) { const c = colunas?.length ? colunas.reduce((a, b) => (Math.hypot(b.x - sapo.x, b.z - sapo.z) < Math.hypot(a.x - sapo.x, a.z - sapo.z) ? b : a)) : null, perto = c && Math.hypot(c.x - sapo.x, c.z - sapo.z) < 32; bits.visible = !!perto && c.forca > 0.02;
        if (bits.visible) { for (let i = 0; i < NF; i++) { const u = (i * 0.618 + rel * (0.1 + 0.04 * (i % 4)) * (12 / (c.topo - c.base + 4))) % 1, a = i * 2.4 + rel * (1.5 + 0.35 * (i % 3)), r = c.r * (0.45 + 0.12 * (i % 5)) * (0.8 + 0.3 * u) + 0.12 * Math.sin(rel * 2 + i), k = suave(0, 0.08, u) * (1 - suave(0.86, 1, u)) * c.forca * (1.25 + 0.6 * (i % 3) / 2); Q.setFromEuler(E.set(rel * (2.1 + i % 3) + i, -a, rel * (1.6 + (i % 4) * 0.5))); bits.setMatrixAt(i, M.compose(U.set(c.x + Math.cos(a) * r, c.base + (c.topo - c.base) * u, c.z + Math.sin(a) * r), Q, v.set(k, k, k).addScalar(1e-4))); } bits.instanceMatrix.needsUpdate = true; } }
      if (aberta) vivo = 1.7; else if ((vivo -= dt) <= 0) { if (m.visible) { m.visible = false; for (const l of P) l.length = 0; } return; } if (dt <= 0) return; m.visible = true;
      const vh = Math.hypot(sapo.vx, sapo.vz), forte = suave(0.8, 3.6, vh + 2.6 * w); tp += dt; const novo = tp > 0.04; if (novo) tp = 0;
      P.forEach((l, i) => {   // o rastro da ponta: engrossa, balança e se desfaz
        for (const q of l) { q.t += dt; q.y += dt * (0.12 + 1.6 * w * Math.max(0, 1 - q.t)); q.x += dt * 0.26 * Math.sin(q.t * 4 + q.f); q.z += dt * 0.26 * Math.cos(q.t * 3.4 + q.f); }
        if (aberta && l.length && !novo) { const c = pontas[i]; l[0].x = c.x; l[0].y = c.y; l[0].z = c.z; } else if (aberta && novo) { l.unshift({ x: pontas[i].x, y: pontas[i].y, z: pontas[i].z, t: 0, f: sapo.tt * 2 + i * 2.4, a: forte }); if (l.length > NP) l.pop(); }
        for (let k = 0; k < NP; k++) { const q = l[Math.min(k, l.length - 1)]; if (!q) { poe(inicio[i] + k, v.set(0, -999, 0), t.set(0, 1, 0), 0); continue; } const a = l[Math.max(0, Math.min(k, l.length - 1) - 1)], b = l[Math.min(l.length - 1, k + 1)]; t.set(a.x - b.x, a.y - b.y, a.z - b.z); poe(inicio[i] + k, q, t, k < l.length - 1 ? 0.9 * q.a * suave(0, 0.1, k / NP) * (1 - suave(0.2, 0.98, q.t)) : 0, 0.045 + 0.08 * suave(0, 0.35, q.t) * (1 - suave(0.4, 1, q.t))); } });
      ts -= dt; if (aberta && ts <= 0 && forte > 0.08) { ts = ale(0.1, 0.17); for (let k = 0; k < S.length; k++) { const s = S[vez = (vez + 1) % S.length]; if (s.t >= s.dur) { nasce(s, sapo, w, vh); break; } } }
      S.forEach((s, j) => { const i0 = inicio[PONTAS + j], u = s.t / s.dur; s.t += dt; if (u >= 1) { for (let k = 0; k < NS; k++) poe(i0 + k, s.pts[k], t.set(0, 1, 0), 0); return; } for (const q of s.pts) q.addScaledVector(s.d, dt);
        const larga = s.tipo === 'rajada', cauda = s.tipo === 'caracol' ? 0.62 : 0.55, c = u * (1.25 + cauda) - 0.05;   // a ponta corre pela linha e a cauda se apaga atrás dela
        for (let k = 0; k < NS; k++) { const x = k / (NS - 1), a = s.pts[Math.max(0, k - 1)], b = s.pts[Math.min(NS - 1, k + 1)], z = (c - x) / cauda, e = suave(0, 0.16, z) * (1 - suave(0.35, 1, z)); t.set(b.x - a.x, b.y - a.y, b.z - a.z); poe(i0 + k, s.pts[k], t, (larga ? 0.42 : 0.85) * e * suave(0, 0.1, x) * (larga ? 1 - suave(0.8, 1, x) : 1), s.larg * (0.35 + 0.65 * e)); } });
      for (const k of ['position', 'tang', 'alfa', 'larg']) B[k].needsUpdate = true;
    } };
}
