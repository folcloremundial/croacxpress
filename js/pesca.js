// Pesca: o sapo joga a boia na água em frente, espera a fisgada e puxa. Cada água tem os seus peixes; o tamanho é sorteado
// e manda em tudo: quanto maior, mais o peixe corre, mais a linha estica e mais ele vale no Correio.
import * as THREE from 'three';
import { materialMundo, R, rgb3 } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { ARTE, W, H, pintarPeixe, rgbaPeixe, lacoMucum, raioMucum } from './peixes-arte.js';

export const RARO = { comum: { nome: 'COMUM', cor: 7, peso: 60 }, incomum: { nome: 'INCOMUM', cor: 11, peso: 26 }, raro: { nome: 'RARO', cor: 12, peso: 11 }, lenda: { nome: 'LENDÁRIO', cor: 10, peso: 3 } };
// cm: [menor, maior]; preco: o de um peixe de tamanho médio. A aparência de cada um está em peixes-arte.js
export const PEIXES = {
  lambari: { nome: 'LAMBARI BANGUELA', agua: 'lagoa', raro: 'comum', cm: [6, 14], preco: 4, frase: 'ELE SORRIU PRA MIM. SEM NENHUM DENTE.' },
  carpa: { nome: 'CARPA DE BIGODE', agua: 'lagoa', raro: 'comum', cm: [22, 48], preco: 9, frase: 'QUE BIGODE! PARECE O CHEFE.' },
  traira: { nome: 'TRAÍRA FOFOQUEIRA', agua: 'lagoa', raro: 'incomum', cm: [25, 55], preco: 20, frase: 'ELA ME CONTOU TUDO SOBRE O SEU TATU.' },
  dourado: { nome: 'DOURADO EXIBIDO', agua: 'lagoa', raro: 'raro', cm: [45, 90], preco: 60, frase: 'PEDIU PRA EU FOTOGRAFAR O LADO BOM DELE.' },
  bagre: { nome: 'BAGRE-VOVÔ', agua: 'lagoa', raro: 'lenda', cm: [90, 160], preco: 170, frase: 'ELE DISSE QUE NO TEMPO DELE A LAGOA ERA MAIS FUNDA.' },
  piaba: { nome: 'PIABA APRESSADA', agua: 'riacho', raro: 'comum', cm: [5, 12], preco: 4, frase: 'ESTAVA ATRASADA PRA ALGUMA COISA.' },
  cascudo: { nome: 'CASCUDO RABUGENTO', agua: 'riacho', raro: 'incomum', cm: [15, 34], preco: 18, frase: 'RECLAMOU DA ÁGUA, DO ANZOL E DE MIM.' },
  truta: { nome: 'TRUTA DE TOPETE', agua: 'riacho', raro: 'raro', cm: [30, 65], preco: 55, frase: 'O TOPETE NEM MOLHOU. COMO?' },
  mudo: { nome: 'LAMBARI MUDO', agua: 'pantano', raro: 'comum', cm: [6, 15], preco: 5, frase: '...' },
  piranha: { nome: 'PIRANHA BANGUELA', agua: 'pantano', raro: 'comum', cm: [14, 30], preco: 10, frase: 'ME MORDEU. FEZ CÓCEGA.' },
  mucum: { nome: 'MUÇUM ENROLADO', agua: 'pantano', raro: 'incomum', cm: [40, 85], preco: 24, frase: 'LEVEI UM TEMPÃO PRA ACHAR O FIM DELE.' },
  pirarucu: { nome: 'PIRARUCU DE PIJAMA', agua: 'pantano', raro: 'lenda', cm: [110, 210], preco: 200, frase: 'ACORDEI ELE. DESCULPA, SENHOR.' },
};
const TRALHA = [{ nome: 'BOTA FURADA', frase: 'PÉ 44. E EU NEM USO SAPATO.' }, { nome: 'CARTA PERDIDA', frase: 'UMA CARTA DE 1987! O CORREIO TARDA MAS NÃO FALHA.', moedas: 8 }, { nome: 'OUTRA BOTA FURADA', frase: 'AGORA TENHO O PAR.' }];
/** 0 a 1: quanto o peixe luta. Quem manda é o tamanho dele de verdade, não o nome */
export const forcaDe = (cm) => Math.min(1, Math.max(0.03, Math.pow(cm / 235, 0.6)));
export const precoDe = (id, cm) => { const P = PEIXES[id], m = (P.cm[0] + P.cm[1]) / 2; return Math.max(1, Math.round(P.preco * Math.pow(cm / m, 1.4))); };
/** sorteia o que mordeu. sorte > 1 (chuva, noite) puxa os raros */
export function sortearPeixe(agua, sorte = 1, r = Math.random) {
  const l = Object.entries(PEIXES).filter(([, p]) => p.agua === agua), w = l.map(([, p]) => RARO[p.raro].peso * (p.raro === 'raro' || p.raro === 'lenda' ? sorte : 1)); let k = r() * w.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (k -= w[i]) > 0) i++;
  const [id, P] = l[i], t = (r() + r()) / 2; return { id, cm: Math.round(P.cm[0] + (P.cm[1] - P.cm[0]) * t) };
}
/** quanto tempo a boia fica afundada esperando o toque: o peixe grande puxa mais depressa (de 1,35 s no lambari a 0,9 s no pirarucu) */
export const janelaDe = (f) => 1.35 - 0.45 * f;
/** a partir daqui a barra da linha fica vermelha (ui.js) e o celular treme: soltando no vermelho, com reação de gente (~0,25 s), a linha não arrebenta */
export const VERMELHO = 0.62;
/** um passo da briga (só contas): b = { tensao, dist, corre, troca, f } */
export function brigar(b, dt, segura, r = Math.random) {
  if ((b.troca -= dt) <= 0) { b.corre = !b.corre; b.troca = b.corre ? (0.45 + r() * 0.6) * (0.6 + b.f) : (0.9 + r() * 1.2) * (1.15 - 0.55 * b.f); }
  if (segura) { b.dist -= dt * (0.42 - 0.215 * b.f) * (b.corre ? 0.2 : 1); b.tensao += dt * (0.3 + 0.34 * b.f) * (b.corre ? 2.1 : 1); }
  else { b.tensao -= dt * 1.15; b.dist += dt * (0.02 + 0.058 * b.f) * (b.corre ? 1.7 : 0.4); }
  b.tensao = Math.max(0, b.tensao); return b.tensao >= 1 ? 'linha' : b.dist >= 1.25 ? 'longe' : b.dist <= 0 ? 'pegou' : null;
}
const geos = {};
/** o peixe em 3D (de lado, olhando para +X), feito da ficha dele */
export function geoPeixe(id) {
  if (geos[id]) return geos[id];
  const L = [], q = (g, m, c) => L.push(peca(g, m, R[c] ?? c)), O = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), K = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), PI = Math.PI;
  if (id === 'bota') { q(B(0.2, 0.42, 0.2), mat4(-0.1, 0.1, 0), 'tronco'); q(B(0.42, 0.16, 0.2), mat4(0.02, -0.14, 0), 'tronco'); q(B(0.46, 0.05, 0.22), mat4(0.02, -0.24, 0), 'escuro'); q(B(0.23, 0.05, 0.23), mat4(-0.1, 0.31, 0), 'palha'); q(O(0.05), mat4(0.12, -0.08, 0.1), 'escuro'); return (geos[id] = juntar(L)); }
  if (id === 'carta') { q(B(0.5, 0.32, 0.04), mat4(0, 0, 0, 0, 1, 1, 1, 0, 0.1), 'nuvemViva'); q(B(0.1, 0.1, 0.05), mat4(0, -0.01, 0.01, 0, 1, 1, 1, 0, 0.9), 'caixa'); return (geos[id] = juntar(L)); }
  // peixe: poucos lados, vestindo a mesma figura do álbum (o corpo ganha volume; nadadeiras e enfeites são uma chapa só)
  const A = ARTE[id], D = pintarPeixe(id), E = 0.0078, V = [], U = [], I = [], p = (x, y, z) => { V.push((x - W / 2) * E, (H / 2 - y) * E, z * E); U.push(x / W, y / H); return V.length / 3 - 1; }, lados = A.enrolado ? 6 : 8;
  const anel = (cx, cy, nx, ny, r, g) => { const i0 = V.length / 3; for (let k = 0; k < lados; k++) { const a = k / lados * PI * 2; p(cx + nx * Math.sin(a) * r, cy + ny * Math.sin(a) * r, g[1] + Math.cos(a) * r * g[0]); } return i0; };
  const casca = (l) => { for (let i = 0; i + 1 < l.length; i++) for (let k = 0; k < lados; k++) { const a = l[i] + k, b = l[i] + (k + 1) % lados, c = l[i + 1] + k, d = l[i + 1] + (k + 1) % lados; I.push(a, b, c, b, d, c); } for (const [o, s] of [[l[0], 1], [l[l.length - 1], -1]]) for (let k = 1; k + 1 < lados; k++) I.push(o, o + (s > 0 ? k + 1 : k), o + (s > 0 ? k : k + 1)); };
  if (A.enrolado) { const l = []; for (let i = 0; i <= 22; i++) { const s = i / 22, [x, y] = lacoMucum(s), [x1, y1] = lacoMucum(Math.min(1, s + 0.01)), [x0, y0] = lacoMucum(Math.max(0, s - 0.01)), d = Math.hypot(x1 - x0, y1 - y0); l.push(anel(x, y, (y1 - y0) / d, -(x1 - x0) / d, raioMucum(s) * 0.9, [1, 6 * Math.cos(Math.min(1, Math.max(0, (s - 0.2) / 0.5)) * PI)])); } casca(l); }
  else {
    casca([0.015, 0.07, 0.16, 0.28, 0.42, 0.58, 0.75, 0.9, 0.99].map((s) => { const y0 = D.Y0 - D.topo(s) * D.L, y1 = D.Y0 - D.base(s) * D.L, x = D.X0 - s * D.L; return anel(x, (y0 + y1) / 2, 0, -1, (y1 - y0) / 2 - 0.6, [(A.grosso ?? 0.6) * (1 - 0.55 * s * s), 0]); }));
    const a = p(0, 0, 0), b = p(W, 0, 0), c = p(0, H, 0), d = p(W, H, 0); I.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return (geos[id] = g);
}
const peles = {};
/** a pele pintada (uma textura pequena, sem conta de luz); o rabo abana */
export function pelePeixe(id) {
  if (peles[id]) return peles[id]; const m = new THREE.DataTexture(new Uint8Array(rgbaPeixe(id).buffer), W, H); m.minFilter = m.magFilter = THREE.NearestFilter; m.needsUpdate = true;
  return (peles[id] = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { mapa: { value: m }, t: { value: 0 } }, vertexShader: 'uniform float t; varying vec2 u; void main(){ u = uv; vec3 p = position; float k = clamp(0.35 - p.x, 0.0, 1.0); p.z += 0.16 * k * k * sin(t * 13.0 - k * 3.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'uniform sampler2D mapa; varying vec2 u; void main(){ vec4 c = texture2D(mapa, u); if (c.a < 0.5) discard; gl_FragColor = vec4(c.rgb, 1.0); }' }));
}

const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim01 = (v) => Math.max(0, Math.min(1, v));
const suave = (v) => { v = lim01(v); return v * v * (3 - 2 * v); }, saida = (v) => 1 - Math.pow(1 - lim01(v), 3);
/** a vara no arremesso, só pelo relógio (sem perseguir alvo, então sem tranco): puxa para trás (antecipação), chicoteia para a frente e assenta balançando */
export const dobraDoArremesso = (u) => u < 0.28 ? -0.42 * saida(u / 0.28) : u < 0.42 ? -0.42 + 0.8 * suave((u - 0.28) / 0.14) : 0.38 * Math.exp(-(u - 0.42) * 6) * Math.cos((u - 0.42) * 15);
/** J: sapo, som, vibrar, avisar, cena(), agua() → {superficie, profundidade, perturbar, nome(x, z)}, livre(x, z, y), sorte(), emitir, pegou({ id, cm } | tralha) */
export function criarPesca(J) {
  const { sapo, som } = J, S = { agora: null }, mat = materialMundo(), P = (l) => new THREE.Mesh(juntar(l.map(([g, m, c]) => peca(g, m, c))), mat), cil = (a, b, h, n = 5) => new THREE.CylinderGeometry(a, b, h, n);
  // vara de bambu em quatro gomos (cada um dobra um pouco mais) e carretel
  const vara = new THREE.Group(), gomos = []; { let pai = vara; for (let k = 0; k < 4; k++) { const g = new THREE.Group(), m = P([[cil(0.02 - k * 0.004, 0.024 - k * 0.004, 0.46), mat4(0, 0.23, 0), k % 2 ? R.palha : R.lanterna], [cil(0.028 - k * 0.004, 0.028 - k * 0.004, 0.03), mat4(0, 0.45, 0), R.folhaSeca], ...(k ? [] : [[cil(0.06, 0.06, 0.05, 7), mat4(0.05, 0.14, 0, 0, 1, 1, 1, 0, Math.PI / 2), R.caixa]])]); if (k) g.position.y = 0.46; g.add(m); pai.add(g); gomos.push(g); pai = g; } }
  const ponta = new THREE.Object3D(); ponta.position.y = 0.46; gomos[3].add(ponta);
  const boia = P([[new THREE.IcosahedronGeometry(0.075, 1), mat4(0, 0, 0), R.caixa], [new THREE.IcosahedronGeometry(0.07, 1), mat4(0, -0.03, 0), R.nuvemViva], [cil(0.012, 0.012, 0.12, 4), mat4(0, 0.1, 0), R.escuro]]);
  const cor = (i) => new THREE.ShaderMaterial({ uniforms: { c: { value: rgb3(i) } }, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }' });
  const NL = 12, linha = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array((NL + 1) * 3), 3)), cor(7)); linha.frustumCulled = false;
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.5, 9).rotateX(-Math.PI / 2), cor(1)), peixe = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  const pt = new THREE.Vector3(), topo = new THREE.Vector3(), tudo = [vara, boia, linha, sombra, peixe], anel = (n, f = 1) => { const A = S.agora; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283; J.emitir({ x: A.bx + Math.cos(a) * 0.1, y: A.sup + 0.04, z: A.bz + Math.sin(a) * 0.1, vx: Math.cos(a) * 1.1 * f, vy: 1.2 * f + Math.random() * f, vz: Math.sin(a) * 1.1 * f, grav: 7, vida: 0.55, cores: [7, 12, 6], tam: 1 + (i % 2) }); } };
  /** a água em frente, a um arremesso: { x, z, agua } ou null */
  S.lugar = () => {
    if (S.agora || sapo.nadando || sapo.estado !== 'chao' || sapo.naLama) return null; const ag = J.agua(); if (!ag) return null; let m = null;
    for (const da of [0, 0.4, -0.4]) { for (const d of [1.7, 2.2, 2.8, 3.3]) { const x = sapo.x + Math.sin(sapo.rumo + da) * d, z = sapo.z + Math.cos(sapo.rumo + da) * d, s = ag.superficie(x, z); if (ag.profundidade(x, z) > 0.4 && sapo.y - s < 1.6 && sapo.y - s > -0.3 && J.livre(x, z, s)) m = { x, z, agua: ag.nome(x, z) }; } if (m) return m; } return null;
  };
  S.comecar = () => { const l = S.lugar(); if (!l) return; sapo.vx = sapo.vz = 0; sapo.carga = sapo.miudo = null; S.agora = { fase: 'joga', t: 0, bx: l.x, bz: l.z, agua: l.agua, sup: J.agua().superficie(l.x, l.z), px: sapo.x, py: sapo.y, pz: sapo.z, sobre: sapo.sobre, segura: false, dobra: 0, belisca: 0, briga: null, ph: 0, fq: 3, gs: 0, barriga: 0.45, vb: null, giro: Math.atan2(l.x - sapo.x, l.z - sapo.z) }; for (const o of tudo) { J.cena().add(o); o.visible = o === vara; } som.lancar(); };
  const espera = () => { const A = S.agora; A.fase = 'espera'; A.t = 0; A.falsas = Math.floor(Math.random() * 3); A.falta = 1.4 + Math.random() * 2.2; };
  S.sair = () => { if (!S.agora) return; for (const o of tudo) o.removeFromParent(); sapo.sobre = null; sapo.rumoAlvo = sapo.rumo; S.agora = null; sapo.puxa = 0; };
  S.apertar = () => {
    const A = S.agora; if (!A) return; A.segura = true;
    if (A.fase === 'fisgou') { A.fase = 'briga'; A.t = 0; const f = A.isca.tralha ? 0.08 : forcaDe(A.isca.cm); A.briga = { f, tensao: 0.25, dist: 0.5 + 0.4 * f, corre: false, troca: 0.8 }; som.fisgar(); J.vibrar([20, 20, 40]); sapo.sqv -= 3; anel(12, 1.3); }
    else if (A.fase === 'espera' && A.t > 0.6) { som.toque(); J.avisar('CEDO DEMAIS! ESPERE A BOIA AFUNDAR', 1.6); anel(4, 0.6); espera(); }
    else if (A.fase === 'mostra' && A.t > 0.8) S.sair();
  };
  S.soltar = () => { if (S.agora) S.agora.segura = false; };
  S.passo = (dt) => {
    const A = S.agora, ag = J.agua(); if (A.sobre) { A.px += A.sobre.x - (A.lx ?? A.sobre.x); A.pz += A.sobre.z - (A.lz ?? A.sobre.z); A.lx = A.sobre.x; A.lz = A.sobre.z; A.py = A.sobre.y + 0.03; A.sobre.peso = Math.max(A.sobre.peso, 0.4); }
    A.t += dt; const u = A.t; A.sup = ag.superficie(A.bx, A.bz); let by = A.sup + 0.02 + 0.012 * Math.sin(u * 3), alvoDobra = 0.05, bx = A.bx, bz = A.bz; sombra.visible = false;
    if (A.fase === 'joga') { const k = Math.min(1, Math.max(0, (u - 0.35) / 0.55)); boia.visible = linha.visible = u > 0.35; alvoDobra = A.dobra = dobraDoArremesso(u); vara.position.set(sapo.x, sapo.y, sapo.z); ponta.getWorldPosition(topo); bx = topo.x + (A.bx - topo.x) * k; bz = topo.z + (A.bz - topo.z) * k; by = topo.y + (A.sup - topo.y) * k + Math.sin(k * Math.PI) * 0.9; if (k >= 1) { som.agua(0.2); anel(8); ag.perturbar(A.bx, A.bz, -0.04, 1); espera(); } }
    else if (A.fase === 'espera') {
      A.belisca = Math.max(0, A.belisca - dt * 3); by -= A.belisca * 0.06;
      const chega = Math.max(0, 1 - A.falta / 1.4); if (A.falsas === 0 && A.isca && chega > 0) { sombra.visible = true; const d = (1 - chega) * 1.6; sombra.position.set(A.bx + Math.sin(A.lado) * d, A.sup + 0.015, A.bz + Math.cos(A.lado) * d); sombra.rotation.y = A.lado + Math.PI / 2; }
      if (!A.isca && A.falsas === 0) { const certo = J.certo?.(A.agua); A.isca = certo ? { id: certo, cm: Math.round(PEIXES[certo].cm[0] + (PEIXES[certo].cm[1] - PEIXES[certo].cm[0]) * (Math.random() + Math.random()) / 2) } : Math.random() < 0.09 ? { tralha: TRALHA[Math.floor(Math.random() * TRALHA.length)] } : sortearPeixe(A.agua, J.sorte()); A.lado = Math.random() * 6.28; const c = A.isca.tralha ? 0.35 : 0.22 + A.isca.cm / 130; sombra.scale.set(c, 1, c * 0.38); }
      if ((A.falta -= dt) <= 0) { if (A.falsas-- > 0) { A.belisca = 1; A.falta = 0.7 + Math.random() * 1.8; som.belisca(); J.vibrar(6); anel(3, 0.5); if (!A.falsas) A.falta = Math.max(1.4, A.falta); } else { A.fase = 'fisgou'; A.t = 0; som.fisgou(); J.vibrar([30, 30, 30]); anel(14, 1.2); ag.perturbar(A.bx, A.bz, -0.08, 1); } }
    } else if (A.fase === 'fisgou') { by -= 0.16 * saida(u / 0.12); alvoDobra = 0.3; if (u > janelaDe(A.isca.tralha ? 0.08 : forcaDe(A.isca.cm))) { J.avisar('ESCAPOU! TOQUE ASSIM QUE A BOIA AFUNDAR', 2); A.isca = null; espera(); } }
    else if (A.fase === 'briga') {
      const b = A.briga, r = brigar(b, dt, A.segura), k = Math.max(0, Math.min(1, b.dist)), z0 = 0.65; A.fq += ((b.corre ? 9 : 3) - A.fq) * (1 - Math.exp(-dt * 6)); A.ph += dt * A.fq; A.gs += dt * A.fq * 0.55; const lado = Math.sin(A.ph) * 0.35 * k; bx = sapo.x + (A.bx - sapo.x) * (z0 + (1 - z0) * k) + Math.cos(A.giro) * lado; bz = sapo.z + (A.bz - sapo.z) * (z0 + (1 - z0) * k) - Math.sin(A.giro) * lado;
      if (ag.profundidade(bx, bz) < 0.15) { bx = A.bx; bz = A.bz; } by = A.sup - 0.1; alvoDobra = 0.18 + b.tensao * 0.5; sapo.puxa = b.tensao; sombra.visible = true; sombra.position.set(bx, A.sup + 0.015, bz); sombra.rotation.y = A.gs;
      if (b.corre && Math.random() < dt * 22) { const c = [A.bx, A.bz]; [A.bx, A.bz] = [bx, bz]; anel(2, 1); [A.bx, A.bz] = c; }
      if ((A.tique = (A.tique ?? 0) - dt) <= 0) { A.tique = b.corre ? 0.07 : 0.13; if (A.segura) som.carretel(b.tensao); if (b.tensao > 0.86) { J.vibrar(18); anel(1, 0.6); } else if (b.tensao > VERMELHO) J.vibrar(8); }
      if (r === 'pegou') { A.fase = 'mostra'; A.t = 0; const T = A.isca.tralha; peixe.geometry = T ? geoPeixe(T.moedas ? 'carta' : 'bota') : geoPeixe(A.isca.id); peixe.material = T ? mat : pelePeixe(A.isca.id); A.tam = T ? 0.9 : 0.55 + Math.min(1.15, A.isca.cm / 110); peixe.visible = true; A.de = [bx, A.sup, bz]; [A.bx, A.bz] = [bx, bz]; anel(24, 1.6); som.agua(0.8); J.vibrar([15, 30, 15, 30, 40]); boia.visible = linha.visible = false; J.pegou(A.isca); }
      else if (r) { som.estala(); J.avisar(r === 'linha' ? 'A LINHA ARREBENTOU! SOLTE QUANDO FICAR VERMELHO' : 'ELE NADOU PRA LONGE! SEGURE MAIS', 2.6); J.vibrar(60); sapo.sqv += 4; sapo.inclV -= 4; A.isca = null; sapo.puxa = 0; A.fase = 'joga'; A.t = 0; return; }
    } else if (A.fase === 'mostra') { const k = Math.min(1, u / 0.6), kh = saida(k); sapo.topo(pt); peixe.position.set(A.de[0] + (pt.x - A.de[0]) * kh, A.de[1] + (pt.y + 0.28 - A.de[1]) * kh + Math.sin(k * Math.PI) * 1.1, A.de[2] + (pt.z - A.de[2]) * kh); peixe.scale.setScalar(A.tam); if (peixe.material !== mat) peixe.material.uniforms.t.value = u * (u < 2.5 ? 1 : 0.55); peixe.rotation.set(0, J.rumoCamera() + 2 * Math.PI * suave(k) + Math.sin(Math.max(0, u - 0.6) * 2.4) * 0.45 * suave((u - 0.6) / 0.4), Math.sin(u * 17) * 0.13 * Math.max(0, 1 - u / 3)); alvoDobra = 0; sapo.puxa = 0; if (u > 4.5) { S.sair(); return; } }
    // o sapo fica no lugar, virado para a boia; a vara dobra com a força do peixe
    sapo.rumo += volta((A.fase === 'mostra' ? J.rumoCamera() + 0.3 : A.giro) - sapo.rumo) * (1 - Math.exp(-dt * 8)); sapo.posar(dt, A.px, A.py, A.pz, 'chao');
    A.dobra += (alvoDobra - A.dobra) * (1 - Math.exp(-dt * 12)); const sr = Math.sin(sapo.rumo), cr = Math.cos(sapo.rumo); vara.visible = A.fase !== 'mostra';
    vara.position.set(sapo.x + sr * 0.3 + cr * 0.2, sapo.y + 0.24, sapo.z + cr * 0.3 - sr * 0.2); vara.rotation.set(0.62 + (A.fase === 'joga' ? A.dobra : -A.dobra * 0.5), sapo.rumo, 0, 'YXZ'); for (let k = 1; k < 4; k++) gomos[k].rotation.x = A.dobra * (0.35 + k * 0.3);
    // a boia desenhada segue a conta com uma mola curta: troca de fase, fisgada e corrida do peixe nunca a teleportam (no voo do arremesso vai direto)
    if (A.fase === 'joga' || !A.vb) A.vb = { x: bx, y: by, z: bz }; else { const m = 1 - Math.exp(-dt * (A.fase === 'briga' ? 16 : 22)); A.vb.x += (bx - A.vb.x) * m; A.vb.y += (by - A.vb.y) * m; A.vb.z += (bz - A.vb.z) * m; } bx = A.vb.x; by = A.vb.y; bz = A.vb.z;
    boia.position.set(bx, by, bz); boia.rotation.z = 0.2 * Math.sin(u * 2.3);
    if (linha.visible) { vara.updateMatrixWorld(true); ponta.getWorldPosition(topo); const a = linha.geometry.attributes.position; A.barriga += ((A.fase === 'briga' ? 0.25 * (1 - A.briga.tensao) : 0.45) - A.barriga) * (1 - Math.exp(-dt * 10)); const barriga = A.barriga; for (let i = 0; i <= NL; i++) { const k = i / NL; a.setXYZ(i, topo.x + (bx - topo.x) * k, topo.y + (by + 0.1 - topo.y) * k - Math.sin(k * Math.PI) * barriga * 0.6, topo.z + (bz - topo.z) * k); } a.needsUpdate = true; }
  };
  /** o que a tela mostra */
  S.tela = () => { const A = S.agora; return A && { fase: A.fase, t: A.t, segura: A.segura, tensao: A.briga?.tensao ?? 0, dist: Math.max(0, Math.min(1, (A.briga?.dist ?? 1) / 1.2)), corre: !!A.briga?.corre, forca: A.briga?.f ?? 0 }; };
  return S;
}
