// O carteiro chegou! Com carta para uma casa do Vale, o morador percebe o carteiro vindo, larga o que está fazendo e corre para a caixa
// de correio; entregue a carta, cada um pega do seu jeito (quase ninguém aqui tem mão), comemora, lê e volta para casa com ela.
//   Seu Tatu       vem rolando feito bola e enfia o focinho na toca da caixa
//   Dona Tartaruga vem no turbo dela e abre a boca no fim da calha: a carta escorrega até lá
//   Dona Coruja    voa até o poleiro da caixa alta e puxa a carta com o bico
//   Os Grilos      fazem uma torre, um em cima do outro, e a torre sempre cai
//   Dona Lesma     vem na tina de rodinhas, sem sair da água, e a carta gruda na cara dela
// Só desenho: a entrega vale no mesmo instante de sempre, e o jogador não espera nada disto. Cada caixa é montada em `caixaDe` (mundo.js).
import * as THREE from 'three';
import { altura } from './terreno.js';
import { materialMundo, R } from './material.js';
import { peca, fino, juntar, mat4 } from './geo.js';
import * as EN from './enfeites.js';

const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 8, ab = false) => new THREE.CylinderGeometry(a, b, h, n, 1, ab), D = (r) => new THREE.DodecahedronGeometry(r, 0), T = (r, e, n = 10) => new THREE.TorusGeometry(r, e, 4, n);
const { sin, cos, PI, min, max, abs, hypot, atan2, random } = Math, liso = (a, b, x) => { const u = max(0, min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

// ── as caixas: y = meio da caixa, topo = até onde vai o corpo, boca = [para o lado, altura] por onde a carta sai (o morador fica desse lado) ──
export const CAIXAS = {
  tatu: { y: 0.52, topo: 0.95, boca: [0.34, 0.36] }, tartaruga: { y: 1.45, topo: 1.85, boca: [0.34, 1.36] }, coruja: { y: 2.35, topo: 2.75, boca: [0.34, 2.32] },
  grilos: { y: 0.98, topo: 1.38, boca: [0.34, 0.95] }, lesma: { y: 0.78, topo: 1.18, boca: [0.34, 0.74] }, null: { y: 1.45, topo: 1.85, boca: [0.34, 1.4] },
};
/** monta a caixa de correio de uma casa. q: em volta do pé dela (x = lado do morador, z = frente) */
export function caixaDe(id, q) {
  const { y } = CAIXAS[id] ?? CAIXAS.null, f = (g, m, a, b) => q(fino(g), m, a, b), M = mat4(0, y, 0);
  q(B(0.16, y - 0.15, 0.16), mat4(0, (y - 0.15) / 2, 0), R.madeira); q(B(0.55, 0.42, 0.75), M, R.caixa); EN.caixaDeCorreio((g, m, a, b) => q(g, M.clone().multiply(m), a, b), 0.55, 0.42, 0.75);
  if (y > 0.9) { for (const s of [-1, 1]) f(B(0.07, 0.07, 0.36), mat4(0, y - 0.33, s * 0.17, 0, 1, 1, 1, s * -0.75), R.tronco); f(B(0.2, 0.06, 0.2), mat4(0, y * 0.3, 0), R.tronco); }
  if (id === 'tatu') {   // meio enterrada, com uma boca de toca do lado: é de focinho que ele pega
    for (const [x, z, r] of [[0, 0, 0.62], [-0.3, 0.34, 0.36], [0.05, -0.42, 0.4], [-0.38, -0.2, 0.34]]) q(new THREE.IcosahedronGeometry(r, 1), mat4(x, -0.02, z, x * 5, 1, 0.42, 1), R.barranco);
    q(C(0.19, 0.19, 0.12, 9), mat4(0.3, 0.38, 0, 0, 1, 1, 1, 0, PI / 2), R.tronco); q(T(0.19, 0.05, 9), mat4(0.37, 0.38, 0, PI / 2), R.madeira); q(C(0.15, 0.15, 0.02, 9), mat4(0.365, 0.38, 0, 0, 1, 1, 1, 0, PI / 2), R.escuro);
    for (let i = 0; i < 5; i++) q(D(0.07 + (i % 2) * 0.03), mat4(0.42 + sin(i * 2) * 0.1, 0.05, -0.34 + i * 0.17, i, 1, 0.7, 1), i % 2 ? R.pedra : R.rochedoClaro); for (let i = 0; i < 4; i++) f(new THREE.ConeGeometry(0.03, 0.2, 3), mat4(-0.45 + i * 0.09, 0.2, 0.3 - i * 0.16, i, 1, 1, 1, 0.2), R.capimPe, R.capimVivo);
  } else if (id === 'tartaruga') {   // calha de madeira: a carta desce sozinha até a altura da boca
    const a = [0.3, 1.27], b = [1.12, 0.62], L = hypot(b[0] - a[0], b[1] - a[1]), g = atan2(b[1] - a[1], b[0] - a[0]), m = (dy, dz) => mat4((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dz, 0, 1, 1, 1, 0, g).multiply(mat4(0, dy, 0));
    q(B(L, 0.05, 0.36), m(0, 0), R.madeira); for (const s of [-1, 1]) q(B(L, 0.13, 0.05), m(0.05, s * 0.19), R.tronco); for (let i = 0; i < 4; i++) f(B(0.04, 0.02, 0.34), mat4(a[0] + (b[0] - a[0]) * (0.15 + i * 0.24), a[1] + (b[1] - a[1]) * (0.15 + i * 0.24) + 0.035, 0, 0, 1, 1, 1, 0, g), R.palha);
    for (const s of [-1, 1]) q(B(0.08, 0.66, 0.08), mat4(1.02, 0.3, s * 0.17, 0, 1, 1, 1, s * -0.06), R.tronco); q(B(0.1, 0.09, 0.44), mat4(1.14, 0.6, 0), R.flVermelha); q(D(0.12), mat4(0.3, 1.32, 0.0), R.tronco);
  } else if (id === 'coruja') {   // alta, com poleiro; os degraus são para o carteiro
    for (let i = 0; i < 6; i++) q(B(0.42, 0.06, 0.08), mat4(0, 0.3 + i * 0.28, 0.1), R.tronco); q(C(0.05, 0.05, 1.4, 6), mat4(0.68, 1.45, 0, 0, 1, 1, 1, 0, PI / 2), R.madeira); q(C(0.045, 0.045, 0.66, 6), mat4(1.22, 1.46, 0, 0, 1, 1, 1, PI / 2), R.tronco); q(B(0.06, 0.06, 0.62), mat4(0.3, 1.24, 0, PI / 2, 1, 1, 1, 0.75), R.tronco);
    q(T(0.15, 0.04, 8), mat4(0.3, y - 0.02, 0, PI / 2), R.madeira); q(C(0.13, 0.13, 0.02, 8), mat4(0.295, y - 0.02, 0, 0, 1, 1, 1, 0, PI / 2), R.escuro); for (let i = 0; i < 5; i++) q(B(0.34, 0.03, 0.05), mat4(-0.05 + cos(i * 1.3) * 0.16, y + 0.4 + (i % 2) * 0.03, sin(i * 1.3) * 0.2, i * 1.3), R.palha);   // ninho no telhadinho
    // o poleiro: corda enrolada onde ela pousa, pontas torneadas, um galhinho com folhas e o sino de avisar que chegou carta
    for (let i = 0; i < 5; i++) f(T(0.052, 0.014, 6), mat4(1.22, 1.46, -0.16 + i * 0.08), i % 2 ? R.palha : R.casco); for (const s of [-1, 1]) q(new THREE.OctahedronGeometry(0.075, 0), mat4(1.22, 1.46, s * 0.35), R.bandeira);
    f(C(0.012, 0.018, 0.2, 4), mat4(1.02, 1.56, 0.05, 0, 1, 1, 1, 0.3, -0.5), R.tronco); for (const [x, y, z, r] of [[1.09, 1.66, 0.09, 0.6], [1.0, 1.63, 0.1, -0.7]]) f(new THREE.OctahedronGeometry(0.075, 0), mat4(x, y, z, 0.4, 0.55, 1, 0.25, 0, r), R.capimVivo);
    f(B(0.012, 0.16, 0.012), mat4(1.22, 1.35, 0.26), R.madeira); q(C(0.03, 0.075, 0.1, 7), mat4(1.22, 1.23, 0.26), R.bandeira); f(D(0.025), mat4(1.22, 1.165, 0.26), R.flVermelha);
  } else if (id === 'grilos') {   // folha de telhado, notas de música e uma escadinha que quebrou (daí a torre)
    q(new THREE.IcosahedronGeometry(0.5, 1), mat4(0, y + 0.44, 0, 0, 1.05, 0.2, 1.1, 0, 0.08), R.copaSeca, R.capimVivo); q(T(0.13, 0.035, 8), mat4(0.3, y - 0.03, 0, PI / 2), R.bandeira); q(C(0.11, 0.11, 0.02, 8), mat4(0.295, y - 0.03, 0, 0, 1, 1, 1, 0, PI / 2), R.escuro);
    for (const s of [-1, 1]) q(B(0.04, 0.62, 0.04), mat4(0.34, 0.28, -0.42 + s * 0.09, 0, 1, 1, 1, 0, 0.35), R.madeira); for (let i = 0; i < 2; i++) f(B(0.03, 0.03, 0.2), mat4(0.42 - i * 0.07, 0.12 + i * 0.17, -0.42, 0, 1, 1, 1, i ? 0.6 : 0), R.palha);
    for (const [z, h] of [[0.52, 0.2], [0.66, 0.3]]) { q(new THREE.SphereGeometry(0.06, 6, 4), mat4(-0.1, h, z, 0, 1.2, 0.8, 1), R.preto); f(B(0.025, 0.24, 0.025), mat4(-0.05, h + 0.12, z), R.preto); }
  } else if (id === 'lesma') {   // baixinha, com almofada molhada (a carta gruda) e uma bica de bambu que enche a tina
    q(B(0.08, 0.3, 0.42), mat4(0.3, y - 0.04, 0), R.lanterna); f(B(0.03, 0.2, 0.3), mat4(0.345, y - 0.04, 0), R.flAmarela); for (let i = 0; i < 4; i++) f(new THREE.SphereGeometry(0.035, 5, 4), mat4(0.35, y - 0.15 + i * 0.07, -0.13 + (i * 5 % 4) * 0.09), R.gota);
    q(C(0.06, 0.08, 1.75, 6), mat4(0.42, 0.85, -0.62), R.junco); for (let i = 0; i < 3; i++) f(C(0.085, 0.085, 0.05, 6), mat4(0.42, 0.4 + i * 0.5, -0.62), R.palhaPonta); q(C(0.05, 0.06, 0.95, 6), mat4(0.84, 1.6, -0.42, -0.45, 1, 1, 1, 0, PI / 2 - 0.12), R.junco); q(D(0.13), mat4(0.5, 0.04, -0.72), R.pedra); q(D(0.1), mat4(0.3, 0.03, -0.75), R.rochedoClaro);
    q(new THREE.TorusGeometry(0.12, 0.05, 5, 9, PI * 1.6), mat4(0, y + 0.52, 0, 0.3), R.conchaCreme); q(new THREE.SphereGeometry(0.07, 6, 4), mat4(0, y + 0.52, 0), R.flRosa);
  }
}

/** a tina da Dona Lesma: aduelas, arcos de ferro, rodinhas, água e espuma. Vai junto com ela para todo lado */
export function criarTina() {
  const A = 0.86, L = 0.52, ALTO = 0.36, g = new THREE.Group(), mat = materialMundo(), l = [], q = (geo, m, a, b) => l.push(peca(geo, m, a, b)), N = 18;
  q(C(1, 1, 0.05, N), mat4(0, 0.15, 0, 0, L * 0.92, 1, A * 0.92), R.tronco);
  for (let i = 0; i < N; i++) { const a = i / N * PI * 2, x = sin(a) * L, z = cos(a) * A, n = atan2(sin(a) / L, cos(a) / A); q(B(0.232, ALTO + (i % 3) * 0.025, 0.055), mat4(x, 0.13 + ALTO / 2, z, n, 1, 1, 1, 0.13), i % 2 ? R.madeira : R.palha); }
  for (const [y, e] of [[0.2, 0.985], [0.42, 1.045]]) { const t = []; for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * PI * 2, x = sin(a) * L * e, z = cos(a) * A * e, n = atan2(sin(a) / L, cos(a) / A); t.push([x, z, n]); } for (const [x, z, n] of t) q(B(0.25, 0.05, 0.07), mat4(x, y, z, n, 1, 1, 1, 0.13), R.escuro); }
  for (const s of [-1, 1]) { q(B(0.07, 0.24, 0.07), mat4(s * 0.17, 0.56, -A - 0.06), R.tronco); } q(C(0.03, 0.03, 0.44, 6), mat4(0, 0.67, -A - 0.06, 0, 1, 1, 1, 0, PI / 2), R.madeira);   // puxador
  q(B(0.3, 0.3, 0.04), mat4(0, 0.54, -A - 0.1, 0, 1, 1, 1, 0.08), R.flRosa); q(B(0.31, 0.05, 0.045), mat4(0, 0.46, -A - 0.108, 0, 1, 1, 1, 0.08), R.nuvemViva);   // toalha
  g.add(new THREE.Mesh(juntar(l), mat));
  const roda = juntar([peca(C(0.15, 0.15, 0.07, 10), mat4(0, 0, 0, 0, 1, 1, 1, 0, PI / 2), R.madeira), peca(C(0.05, 0.05, 0.1, 6), mat4(0, 0, 0, 0, 1, 1, 1, 0, PI / 2), R.bandeira), peca(B(0.085, 0.05, 0.27), mat4(0, 0, 0), R.tronco), peca(B(0.085, 0.27, 0.05), mat4(0, 0, 0), R.tronco)]);
  const rodas = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { const m = new THREE.Mesh(roda, mat); m.position.set(x * (L * 0.86), 0.15, z * 0.5); g.add(m); return m; });
  const agua = new THREE.Mesh(peca(C(1, 1, 0.02, 16), mat4(0, 0, 0, 0, L * 0.97, 1, A * 0.97), R.gota), mat); g.add(agua);
  // espuma: bolhas que incham e encolhem na beirada
  const bola = peca(new THREE.IcosahedronGeometry(1, 1), mat4(0, 0, 0), R.nuvemViva);
  const espuma = Array.from({ length: 11 }, (_, i) => { const a = i * 0.571 + 0.3, m = new THREE.Mesh(bola, mat), k = 0.84 + (i % 3) * 0.05; m.position.set(sin(a) * L * k, 0.4, cos(a) * A * k); m.userData.r = 0.06 + (i * 7 % 5) * 0.017; g.add(m); return m; });
  // bolhas de sabão: um aro fino e o brilhinho, sempre de frente para a câmera; saem da água, sobem balançando e estouram
  const aro = juntar([peca(new THREE.RingGeometry(0.84, 1, 12), mat4(0, 0, 0), R.nuvemViva), peca(new THREE.CircleGeometry(0.17, 4), mat4(-0.42, 0.42, 0.01), R.nuvemViva), peca(new THREE.RingGeometry(0.62, 0.74, 5, 1, -1.3, 1.2), mat4(0, 0, 0.01), R.gota)]);
  const bolhas = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(aro, mat); m.userData.u = i / 8; m.userData.semSombra = true; g.add(m); return m; }), inv = new THREE.Quaternion();
  return { g,  ELEVA: 0.2, AGUA: 0.4, bolhas,
    /** t: relógio · passo: quanto andou (m) · agito: 0 quieta, 1 correndo */
    atualizar(t, passo, agito, dt, camera, estourou) {
      g.getWorldQuaternion(inv).invert(); bolhas.forEach((m, i) => { const u = m.userData; u.u += dt * (0.24 + (i % 3) * 0.05) * (1 + agito * 0.8); if (u.u >= 1) { estourou(m); u.u = 0; u.a = random() * 6.28; u.k = 0.3 + random() * 0.6; u.r = 0.045 + random() * 0.075; }
        const a = u.a ?? i * 2.4, k = u.k ?? 0.7, s = sin(t * 2.2 + i * 1.7) * 0.07 * u.u; m.position.set(sin(a) * L * k + s, 0.42 + u.u * (0.95 + (i % 4) * 0.12), cos(a) * A * k + s * 0.6); m.scale.setScalar((u.r ?? 0.08) * min(1, u.u * 6)); m.quaternion.copy(inv).multiply(camera.quaternion); });
      for (const r of rodas) r.rotation.x += passo / 0.15; agua.position.y = 0.4 + 0.012 * sin(t * 2.1) + 0.02 * agito * sin(t * 15); agua.rotation.x = 0.03 * agito * sin(t * 13);
      espuma.forEach((m, i) => { m.scale.setScalar(m.userData.r * (1 + 0.22 * sin(t * 1.7 + i * 2.1))); m.position.y = agua.position.y + 0.02 + 0.02 * sin(t * 2.3 + i); }); } };
}

// ── quem vem buscar: pos = distância da caixa em que para, vel (m/s), carta = [para a frente, altura] onde ela fica presa ──
const JEITO = {
  tatu: { pos: 0.98, vel: 2.7, carta: [0.74, 0.27], vem: ['CHEIRO DE CARTA! LÁ VOU EU ROLANDO!', 'SNIF! É O CARTEIRO!'] }, tartaruga: { pos: 1.98, vel: 1.15, carta: [0.87, 0.5], vem: ['ESPERA AÍ! LIGUEI O TURBO!', 'CARTA? CORRENDO! QUER DIZER... INDO!'] },
  coruja: { pos: 1.22, vel: 3.4, carta: [0.41, 0.84], vem: ['UH-UH! VI VOCÊ LÁ DE LONGE!', 'UH-UH! CORREIO AÉREO!'] }, grilo: { pos: 0.62, vel: 2.4, carta: [0.34, 0.27], vem: ['CRI! O CARTEIRO! FAZ A TORRE!', 'CRI CRI! EU FICO EM CIMA!'] },
  lesma: { pos: 1.36, vel: 1.4, carta: [0.64, 0.86], vem: ['VRUM! ABRE CAMINHO QUE A TINA VEM!', 'CARTEIRO! JÁ VOU, SEM SAIR DO BANHO!'] },
};
const DURA = { tatu: 2.3, tartaruga: 2.5, coruja: 2.3, grilo: 3.3, lesma: 2.6 }, SAI = { tatu: 1.2, tartaruga: 1.35, coruja: 1.45, grilo: 1.5, lesma: 0.85 };   // em que segundo a carta sai da caixa

/** temCarta(c): o carteiro traz carta para esta casa agora? */
export function criarEntregas({ cena, casas, moradores, emitir, som, temCarta }) {
  const mat = materialMundo(), geoCarta = juntar([peca(B(0.4, 0.27, 0.03), mat4(0, 0, 0), R.nuvemViva), peca(B(0.25, 0.022, 0.035), mat4(-0.1, 0.06, 0.004, 0, 1, 1, 1, 0, -0.5), R.pedra), peca(B(0.25, 0.022, 0.035), mat4(0.1, 0.06, 0.004, 0, 1, 1, 1, 0, 0.5), R.pedra), peca(C(0.045, 0.045, 0.045, 7), mat4(0, 0, 0.004, 0, 1, 1, 1, PI / 2), R.caixa)]);
  const ID = { lesma: 'lesma', tatu: 'tatu', tartaruga: 'tartaruga', grilos: 'grilo', coruja: 'coruja' };
  const lista = casas.filter((c) => ID[c.id]).map((c) => {
    const f = c.frente, S = [cos(f), -sin(f)], F = [sin(f), cos(f)], em = (x, z = 0) => ({ x: c.caixa.x + S[0] * x + F[0] * z, z: c.caixa.z + S[1] * x + F[1] * z }), carta = new THREE.Mesh(geoCarta, mat); carta.visible = false; cena.add(carta);
    return { c, arq: ID[c.id], ns: moradores.lista.filter((n) => n.nome === c.nome), J: JEITO[ID[c.id]], K: CAIXAS[c.id], em, olha: f - PI / 2, carta, fase: null, t: 0, tc: 0, naCaixa: false, voa: -1, some: 0 };
  });
  const lesma = lista.find((e) => e.arq === 'lesma'), tina = lesma?.ns[0] ? criarTina() : null; let tx = 0, tz = 0, agito = 0, relogio = 0;
  if (tina) { const n = lesma.ns[0]; n.corpo.add(tina.g); n.eleva = tina.ELEVA; n.r = 0.66; tx = n.x; tz = n.z; }
  const po = (x, y, z, n, cores, forca = 1, grav = 4, tam = 1) => { for (let k = 0; k < n; k++) { const a = random() * 6.28; emitir({ x, y, z, vx: cos(a) * forca * random(), vy: (0.5 + random()) * forca, vz: sin(a) * forca * random(), grav, vida: 0.5 + random() * 0.7, cores, tam }); } };
  const gira = (n, alvo, k) => { let d = alvo - n.rumo; d = atan2(sin(d), cos(d)); n.rumo += d * min(1, k); };
  /** anda até (x, z) desviando do que houver; preso por muito tempo, passa por cima. Devolve o quanto falta */
  function ir(n, x, z, vel, dt) {
    const dx = x - n.x, dz = z - n.z, d = hypot(dx, dz); if (d < 0.06) return 0; gira(n, atan2(dx, dz), dt * 9); const p = min(d, vel * min(1, 0.35 + d) * dt);
    for (const g of (n.teimoso ?? 0) > 0.7 || d < 1.3 ? [0] : [0, 0.6, -0.6, 1.2, -1.2]) { const a = atan2(dx, dz) + g * (n.lado ?? 1), mx = n.x + sin(a) * p, mz = n.z + cos(a) * p; if ((n.teimoso ?? 0) > 0.7 || d < 1.3 || moradores.livre(mx, mz, n.r)) { n.x = mx; n.z = mz; if (g) n.teimoso = (n.teimoso ?? 0) + dt * 0.4; return d - p; } }
    n.teimoso = (n.teimoso ?? 0) + dt; return d;
  }
  const chama = (e, fala = true) => { e.fase = 'vem'; e.t = 0; e.ns.forEach((n, i) => { Object.assign(n, { alvo: null, acao: null, teimoso: 0, chegou: false, vo: null }); n.ctrl = (m, dt) => pose(e, m, i, dt); }); const n = e.ns[0]; if (fala && n && !n.balao) { n.balao = e.J.vem[Math.floor(random() * e.J.vem.length)]; n.balaoT = 3; n.novo = true; n.calado = 9; } };
  const solta = (e) => { e.fase = null; e.naCaixa = false; for (const n of e.ns) { n.ctrl = null; n.espera = 0.6; if (n.arq !== 'lesma') n.alvo = { x: n.lar.x, z: n.lar.z }; } };

  /** o corpo de um morador neste quadro. i: qual dos grilos */
  function pose(e, n, i, dt) {
    const { J, K } = e, t = e.t, a = n.arq, P = e.em(J.pos + (a === 'grilo' && e.fase === 'vem' ? i * 0.34 : 0), a === 'grilo' && e.fase === 'vem' ? (i - 1) * 0.3 : 0), chao = altura(n.x, n.z), hop = (v, h) => abs(sin((n.fase + i * 0.3) * v)) * h;
    if (e.fase === 'vem') {
      if (a === 'coruja') {
        if (!n.vo) n.vo = { x: n.x, z: n.z, y: chao, u: 0, d: max(1.5, hypot(P.x - n.x, P.z - n.z)) }; const v = n.vo; v.u = min(1, v.u + dt * J.vel / v.d); const u = liso(0, 1, v.u), alvo = e.c.caixa.y + 1.5; n.x = v.x + (P.x - v.x) * u; n.z = v.z + (P.z - v.z) * u; gira(n, v.u < 0.85 ? atan2(P.x - v.x, P.z - v.z) : e.olha, dt * 8);
        if (v.u < 1 && random() < dt * 9) emitir({ x: n.x, y: v.y + 1 + random(), z: n.z, vx: random() - 0.5, vy: 0.1, vz: random() - 0.5, grav: 0.5, vida: 1.6, cores: [15, 4, 15], tam: 2 }); n.chegou = v.u >= 1;
        return { y: v.y + (alvo - v.y) * u + sin(PI * u) * 1.1, rx: v.u < 1 ? 0.35 * sin(PI * u) : 0, rz: v.u < 1 ? sin(n.fase * 7) * 0.05 : sin(n.fase * 3) * 0.04, py: v.u < 1 ? 0.05 * sin(n.fase * 15 + 2) : 0, voa: liso(0, 0.12, v.u) * (1 - liso(0.88, 1, v.u)) };
      }
      const falta = n.chegou ? 0 : ir(n, P.x, P.z, J.vel, dt); if (falta < 0.09) { n.chegou = true; gira(n, e.olha, dt * 7); }
      if (n.chegou) return a === 'lesma' ? { rz: sin(n.fase * 4) * 0.05, cp: -0.1 } : a === 'tartaruga' ? { rx: -0.03, py: 0, cp: -0.25 + 0.1 * sin(n.fase * 3) } : { py: hop(7, a === 'grilo' ? 0.16 : 0.07), cp: -0.15 };   // esperando, sem parar quieto
      if (a === 'tatu') { const b = liso(0.5, 1.2, falta); if (random() < dt * 14) po(n.x, chao + 0.08, n.z, 1, [4, 15, 4], 0.8, 5, 2); return { bola: b, anda: 1 - b, roda: n.roda = (n.roda ?? 0) * (b > 0.02 ? 1 : 0) + dt * 13 * b, sz: 1 - 0.48 * b, sy: 1 + 0.35 * b, py: b * hop(11, 0.05), rz: 0 }; }
      if (a === 'tartaruga') { if (random() < dt * 16) emitir({ x: n.x - sin(n.rumo) * 0.8, y: chao + 0.1, z: n.z - cos(n.rumo) * 0.8, vx: -sin(n.rumo) * 1.2, vy: 0.5, vz: -cos(n.rumo) * 1.2, grav: 1, vida: 0.7, cores: [15, 6, 6], tam: 2 }); return { anda: 1, rx: -0.13 + 0.03 * sin(n.fase * 24), rz: sin(n.fase * 20) * 0.07, py: hop(16, 0.04) }; }
      if (a === 'grilo') return { py: hop(9, 0.42), rx: -0.12 };
      if (random() < dt * 22) { const s = random() < 0.5 ? -1 : 1; emitir({ x: n.x + cos(n.rumo) * 0.5 * s, y: chao + 0.45, z: n.z - sin(n.rumo) * 0.5 * s, vx: cos(n.rumo) * s, vy: 1.4, vz: -sin(n.rumo) * s, grav: 7, vida: 0.6, cores: [12, 7, 12], tam: 2 }); }
      return { rx: 0.05 * sin(n.fase * 9), rz: sin(n.fase * 11) * 0.06, py: hop(13, 0.03), cp: -0.12, sz: 1.05 };
    }
    gira(n, e.olha, dt * 8); const s = SAI[a], depois = max(0, t - s), curte = e.fase === 'curte', le = curte ? liso(1.1, 1.5, t) * (1 - liso(3.2, 3.6, t)) : 0, festa = curte ? 1 - liso(0.9, 1.3, t) : 0;
    if (a === 'coruja') {
      const y = e.c.caixa.y + 1.5; if (curte) return { y, py: festa * hop(9, 0.18), rz: festa * sin(n.fase * 18) * 0.12, cp: le * 0.45, asas: festa, rx: le * 0.08 };
      const b = liso(0, 0.45, t) * (1 - liso(s, s + 0.2, t)), puxa = t > 0.6 && t < s ? sin(t * 26) : 0; return { y, asas: 0.5 * abs(puxa) + liso(s, s + 0.12, t) * (1 - liso(s + 0.2, s + 0.8, t)), rx: 0.26 * b - 0.35 * liso(s, s + 0.12, t) * (1 - liso(s + 0.2, s + 0.7, t)) + puxa * 0.06, cp: 0.2 * b, rz: puxa * 0.07, py: 0 };
    }
    if (a === 'grilo') {
      // a torre: 1.º fica embaixo, os outros pulam para cima; a carta sai, a torre balança e desaba
      const topo = i * 0.5, sobe = liso(0.1 + (i - 1) * 0.42, 0.42 + (i - 1) * 0.42, t), cai = i ? liso(s + 0.5, s + 1.15, t) : 0, Pp = e.em(J.pos + (i ? (1 - sobe) * i * 0.34 : 0) + cai * (0.45 + i * 0.25), (i ? (1 - sobe) * (i - 1) * 0.3 : 0) + cai * (i === 1 ? -0.65 : 0.6)), bal = t < s + 0.5 && t > 0.9 ? sin(t * 9) * 0.035 * i * liso(0.9, 1.6, t) : 0; n.x = Pp.x + cos(n.rumo) * bal; n.z = Pp.z - sin(n.rumo) * bal;
      if (curte) return { py: festa * hop(10, 0.35) + (1 - festa) * hop(3, 0.02), cp: le * 0.35, rx: 0 };
      return { y: e.c.caixa.y, py: (i ? topo * sobe * (1 - cai) + sin(PI * sobe) * 0.35 * (sobe < 1 ? 1 : 0) + (cai > 0 && cai < 1 ? sin(PI * cai) * 0.45 : 0) : 0) + 0.01, roda: cai > 0 && cai < 1 ? -cai * PI * 2 : undefined, rz: -bal * 2.5, rx: i === 2 && t > 0.9 && t < s ? 0.12 : 0 };
    }
    if (a === 'tatu') { if (curte) return { py: festa * hop(9, 0.2), rz: festa * sin(n.fase * 14) * 0.1, cp: le * 0.3, rx: 0 }; const b = liso(0, 0.3, t) * (1 - liso(s, s + 0.15, t)); const Q = e.em(J.pos - 0.1 * b + 0.2 * liso(s, s + 0.3, t)); n.x = Q.x; n.z = Q.z; if (b > 0.5 && random() < dt * 20) po(n.x + sin(n.rumo) * 0.5, chao + 0.15, n.z + cos(n.rumo) * 0.5, 1, [4, 2, 4], 1.5, 7, 2); return { rx: 0.1 * b, rz: b * sin(t * 24) * 0.13, py: sin(PI * liso(s, s + 0.45, t)) * 0.3, cp: 0.12 * b }; }
    if (a === 'tartaruga') { if (curte) return { py: festa * hop(5, 0.1), rz: festa * sin(n.fase * 7) * 0.06, cp: le * 0.3, rx: 0 }; const b = liso(0.4, s, t) * (1 - liso(s + 0.15, s + 0.5, t)); return { rx: -0.05 * b, sz: 1 + 0.13 * b, cp: -0.3 * (1 - liso(0.3, s, t)), py: sin(PI * liso(s, s + 0.35, t)) * 0.08, boca: b }; }
    if (curte) return { rz: festa * sin(n.fase * 12) * 0.12, py: festa * hop(6, 0.06), cp: le * 0.2 };
    const b = liso(0.1, s, t) * (1 - liso(s, s + 0.25, t)), sac = liso(s + 0.35, s + 0.5, t) * (1 - liso(s + 1.35, s + 1.6, t)); if (sac > 0.5 && random() < dt * 26) po(n.x, chao + 0.7, n.z, 1, [12, 7], 1.6, 7, 2); return { rx: 0.1 * b, sz: 1 + 0.14 * b, rz: sac * sin(t * 21) * 0.16, cy: sac * sin(t * 21) * 0.5 };
  }

  const v = new THREE.Vector3(), w = new THREE.Vector3();
  function moverCarta(e, dt) {
    const m = e.carta; if (e.voa >= 0) {   // da mão do carteiro para a caixa
      e.voa += dt / 0.55; const u = min(1, e.voa), k = liso(0, 1, u); w.set(e.c.caixa.x, e.c.caixa.y + e.K.y + 0.1, e.c.caixa.z); m.visible = true; m.position.lerpVectors(e.de, w, k); m.position.y += sin(PI * u) * 0.7; m.rotation.set(u * 5, u * 7, 0); m.scale.setScalar(1 - 0.5 * liso(0.8, 1, u));
      if (u >= 1) { e.voa = -1; e.naCaixa = true; m.visible = false; som.toque?.(); po(w.x, w.y + 0.3, w.z, 6, [7, 15, 10], 1.1, 3, 2); } return; }
    if (e.fase !== 'pega' && e.fase !== 'curte' && e.some <= 0) { m.visible = false; return; }
    const n = e.ns[e.arq === 'grilo' ? 2 : 0], s = SAI[e.arq], t = e.fase === 'pega' ? e.t : 99, [bx, by] = e.K.boca, le = e.fase === 'curte' ? liso(1.1, 1.5, e.t) * (1 - liso(3.2, 3.6, e.t)) : 0;
    const [f, alto] = e.J.carta; w.set(n.x + sin(n.rumo) * (f + 0.1 * le), n.corpo.position.y + (e.arq === 'lesma' ? 0.05 : 0) + alto - (e.arq === 'lesma' ? 0.32 * le : 0.1 * le), n.z + cos(n.rumo) * (f + 0.1 * le));
    if (e.arq === 'tartaruga' && t < s) { const u = liso(0.15, s - 0.1, t), P = e.em(bx + (1.12 - bx) * u); m.visible = t > 0.15; m.position.set(P.x, e.c.caixa.y + by + (0.72 - by) * u + 0.02, P.z); m.rotation.set(-PI / 2 + 0.6, e.olha + PI, 0, 'YXZ'); m.scale.setScalar(0.85); return; }
    const u = liso(s - 0.12, s + 0.14, t); if (u <= 0) { m.visible = false; return; } const P = e.em(bx); v.set(P.x, e.c.caixa.y + by, P.z); m.visible = true; m.position.lerpVectors(v, w, u); m.rotation.set(le * -0.5, n.rumo + PI * (1 - le) * (e.arq === 'lesma' ? 0 : 1) + (e.arq === 'lesma' ? 0 : PI * le), e.arq === 'lesma' ? 0.12 * sin(e.t * 21) * (e.fase === 'pega' ? 1 : 0) : 0.08 * sin(n.fase * 6), 'YXZ');
    m.scale.setScalar((e.arq === 'grilo' ? 0.62 : e.arq === 'tatu' ? 0.8 : 0.95) * (e.some > 0 && !e.fase ? min(1, e.some * 2) : 1));
  }
  return {
    lista, tina,
    /** a carta desta casa acabou de ser entregue pelo sapo */
    entregou(c, sapo) { const e = lista.find((q) => q.c.id === c.id); if (!e || !e.ns.length) return; for (const n of e.ns) n.vida.festejar(1.1); e.voa = 0; e.de = new THREE.Vector3(sapo.x, sapo.y + 0.6, sapo.z); e.pediu = true; e.some = 0; if (e.fase !== 'vem' && e.ns.every((n) => !n.ctrl || e.fase)) chama(e, false); },
    atualizar(dt, sapo, camera) {
      relogio += dt;
      for (const e of lista) {
        const d = hypot(sapo.x - e.c.caixa.x, sapo.z - e.c.caixa.z); e.t += dt; if (e.some > 0) e.some -= dt;
        if (!e.fase) { if ((e.pediu || (temCarta(e.c) && d < 12)) && e.ns.length && e.ns.every((n) => !n.ctrl)) chama(e, !e.pediu); }
        else if (e.fase === 'vem') { if (e.pediu && e.naCaixa && (e.ns.every((n) => n.chegou) || e.t > 14)) { e.fase = 'pega'; e.t = 0; e.pediu = false; } else if (!e.pediu && (d > 19 || !temCarta(e.c))) solta(e); }
        else if (e.fase === 'pega') { const s = SAI[e.arq]; if (e.t >= s && e.t - dt < s) { const [bx, by] = e.K.boca, P = e.em(bx); som.toque?.(); po(P.x, e.c.caixa.y + by, P.z, 9, e.arq === 'lesma' ? [12, 7, 12] : [7, 10, 15], 1.4, 3, 2); } if (e.t > DURA[e.arq]) { e.fase = 'curte'; e.t = 0; for (const n of e.ns) n.vida.festejar(1.4); } }
        else if (e.fase === 'curte') { if (random() < dt * (e.t < 1.2 ? 12 : 1.5)) { const n = e.ns[Math.floor(random() * e.ns.length)]; emitir({ x: n.x + (random() - 0.5) * 0.7, y: n.corpo.position.y + n.H + 0.2, z: n.z + (random() - 0.5) * 0.7, vx: (random() - 0.5) * 0.3, vy: 0.7, vz: (random() - 0.5) * 0.3, grav: 0, vida: 1.1, cores: [14, 8, 14], tam: 2 }); } if (e.t > 3.9) { solta(e); e.some = 5; } }
        moverCarta(e, dt);
      }
      if (tina) { const n = lesma.ns[0], p = hypot(n.x - tx, n.z - tz), perto = hypot(n.x - sapo.x, n.z - sapo.z) < 26; tx = n.x; tz = n.z; agito += ((dt > 0 && p / dt > 0.1 ? 1 : 0) - agito) * min(1, dt * 5); if (!perto) return; tina.atualizar(relogio, p, agito, dt, camera, (m) => { m.getWorldPosition(v); po(v.x, v.y, v.z, 5, [7, 12], 0.7, 1.5); });
        // bolhas de sabão subindo da água, balançando até estourar
        if (random() < dt * (2 + 8 * agito)) { const a = random() * 6.28, k = random() * 0.8, lx = sin(a) * 0.46 * k, lz = cos(a) * 0.8 * k; emitir({ x: n.x + cos(n.rumo) * lx + sin(n.rumo) * lz, y: n.corpo.position.y + 0.45, z: n.z - sin(n.rumo) * lx + cos(n.rumo) * lz, vx: 0.12 + (random() - 0.5) * 0.3, vy: 0.35 + random() * 0.35, vz: 0.08 + (random() - 0.5) * 0.3, grav: -0.06, vida: 1.4 + random() * 1.6, cores: random() < 0.3 ? [7, 14, 14] : [7, 12, 12], tam: random() < 0.55 ? 4 : 5 }); } }
    },
  };
}
