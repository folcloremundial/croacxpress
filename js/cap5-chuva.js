// Capítulo 5, a chuva de envelopes: o sapo salta do Ninho com a bolsa cheia, o vento conduz a espiral, e ele solta as cartas em cima de quatro luzes (os mapas,
// desenhados no mar de nuvens: nenhum mapa é carregado). Não dá para perder: carta torta, o Ventinho ajeita. Depois, um palco de cada vez com quem recebe.
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { fita, helice, malhaDeFitas } from './fitas.js';
import { criarVida } from './bichos.js';
import { chefe, luminho, aranha } from './primeiros.js';
import { carregarBases, cururu, rita } from './pantano-moradores.js';
import { carregarSerra, lala, eco } from './serra-moradores.js';
import { moradorSolto } from './moradores.js';
import { envelope } from './cap5-missao.js';
import { CESTA_NOME, CHUVA } from './cap5-textos.js';

const VOLTA = 6.283 / 360, TOTAL = 470, T = 29, RAIO = 13.5, MAPAS = [['vale', 90], ['bosque', 185], ['pantano', 280], ['serra', 375]], ADIANTE = 38, N_CARTAS = 60, POR_VEZ = 15;
const COR = { vale: 11, bosque: 13, pantano: 3, serra: 12 }, PICO = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'];
/** a espiral (u de 0 a 1), em volta do meio do mapa: sai da beira do Ninho, dá um pulinho e desce em volta das ilhas */
export const espiral = (u) => { const g = TOTAL * u * VOLTA, a = Math.min(1, u / 0.1), r = 5.7 + (RAIO - 5.7) * a * a * (3 - 2 * a); return { x: Math.sin(g) * r, z: Math.cos(g) * r, y: 25 + 1.6 * Math.sin(Math.PI * Math.min(1, u / 0.09)) * (u < 0.09 ? 1 : 0) - 21 * Math.max(0, u - 0.03) ** 0.78, rumo: g + Math.PI / 2 }; };

export function criarChuva(X) {
  const { est, sapo, som, vibrar, avisar, falar, emitir, N, G, livre } = X, C = {}; let P = null, V = null, palco = null, vidas = []; const _o = new THREE.Object3D();
  C.ativa = () => !!V;
  function montar() {
    const n = N(); P = { n }; const w = 72, c = document.createElement('canvas'); c.width = w * 4; c.height = w; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    MAPAS.forEach(([id], i) => { const cx = i * w + w / 2; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x + 0.5 - w / 2, y + 0.5 - w / 2); if (d > 35) continue; g.fillStyle = PICO[d > 33 ? 7 : d > 30 ? 10 : d > 28 ? 1 : (x + y) % 2 && d > 20 ? 1 : COR[id]]; g.fillRect(i * w + x, y, 1, 1); } window.__papel?.quadro(g, 'mini-' + id, cx, w / 2 + 26); });
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; const pos = [], uv = [], qual = [];
    MAPAS.forEach(([, a], i) => { const g0 = (a + ADIANTE) * VOLTA, x = Math.sin(g0) * RAIO, z = Math.cos(g0) * RAIO, k = 4.6, r = a * VOLTA + Math.PI / 2, dx = Math.sin(r), dz = Math.cos(r); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) { const f = (v * 2 - 1) * k, l = (1 - u * 2) * k; pos.push(x + dx * f + dz * l, 0, z + dz * f - dx * l); uv.push((i + u) / 4, v); qual.push(i); } });
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setAttribute('qual', new THREE.Float32BufferAttribute(qual, 1));
    P.discos = new THREE.Mesh(q, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { m: { value: t }, vez: { value: 0 }, pulsa: { value: 0 } }, vertexShader: 'attribute float qual; uniform float vez, pulsa; varying vec2 vU; varying float vA; void main(){ vU = uv; vA = abs(qual - vez) < 0.5 ? pulsa : 0.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D m; varying vec2 vU; varying float vA; void main(){ vec4 c = texture2D(m, vU); if (c.a < 0.5) discard; vec2 p = floor(gl_FragCoord.xy); if (vA > 0.5 && mod(p.x + p.y, 2.0) > 0.5) c.rgb = mix(c.rgb, vec3(1.0, 0.925, 0.153), 0.45); gl_FragColor = vec4(c.rgb, 1.0); }' }));
    P.discos.position.set(n.X0, n.tetoDoMar.superficie() + 0.75, n.Z0); P.luz = malhaDeFitas([0, 2.09, 4.19].map((f) => fita(helice(0, 0, 0.8, 4.2, 0, 10, f), 0.3)), [0xffec27, 0xffa300], { value: 1 }, 7);
    P.cartas = new THREE.InstancedMesh(envelope(0.95), n.mat, N_CARTAS); P.cartas.frustumCulled = false; P.voa = Array.from({ length: N_CARTAS }, () => null); n.cena.add(P.discos, P.luz, P.cartas); esconde();
  }
  const esconde = () => { for (const m of [P.discos, P.luz, P.cartas]) m.visible = false; P.voa.fill(null); };
  const disco = (i) => { const g = (MAPAS[i][1] + ADIANTE) * VOLTA; return { x: N().X0 + Math.sin(g) * RAIO, z: N().Z0 + Math.cos(g) * RAIO, y: P.discos.position.y }; };
  function chove(de, para, r, T0, torto) { let k = POR_VEZ; for (let i = 0; i < N_CARTAS && k; i++) if (!P.voa[i]) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; P.voa[i] = { t: -Math.random() * 0.9, T: T0 * (0.85 + Math.random() * 0.3), a: { x: de.x + (Math.random() - 0.5) * (de.l ?? 0.6), y: de.y + Math.random() * 0.4, z: de.z + (Math.random() - 0.5) * (de.l ?? 0.6) }, b: { x: para.x + Math.sin(a) * d, y: para.y + 0.12, z: para.z + Math.cos(a) * d }, f: Math.random() * 6, torto }; k--; } }
  const passoCartas = (dt, rel) => {
    P.cartas.visible = false; for (let i = 0; i < N_CARTAS; i++) { const e = P.voa[i]; _o.scale.setScalar(0); if (e && (e.t += dt) > 0) { P.cartas.visible = true; const u = Math.min(1, e.t / e.T), k = u * u * 0.6 + u * 0.4, b = (1 - u) * 0.9, s = e.torto ? Math.sin(Math.PI * u) * 5 * (u < 0.5 ? 1 : 1 - (u - 0.5) * 1.2) : 0; _o.position.set(e.a.x + (e.b.x - e.a.x) * u + Math.sin(rel * 3 + e.f) * b + s, e.a.y + (e.b.y - e.a.y) * k, e.a.z + (e.b.z - e.a.z) * u + Math.cos(rel * 2.6 + e.f) * b); _o.rotation.set(u < 1 ? Math.sin(rel * 4 + e.f) * 0.8 : 0, e.f + (u < 1 ? rel * 2 : 0), u < 1 ? Math.cos(rel * 3.4 + e.f) * 0.6 : 0); _o.scale.setScalar(1); if (e.t > e.T + (e.fica ?? 5)) P.voa[i] = null; } _o.updateMatrix(); P.cartas.setMatrixAt(i, _o.matrix); } P.cartas.instanceMatrix.needsUpdate = true;
  };

  C.comecar = () => {
    if (V || est.trans) return; if (P?.n !== N()) montar(); const n = N(), p = espiral(0); V = { fase: 'salta', t: 0, u: 0, i: 0, certas: 0, dx: sapo.x - n.X0 - p.x, dy: sapo.y - p.y, dz: sapo.z - n.Z0 - p.z, rel: 0, x: p.x, z: p.z, y: p.y }; P.voa.fill(null); P.discos.visible = P.luz.visible = true; som.farfalhar(); vibrar([15, 20, 40]); falar(CHUVA.salta);
  };
  C.parar = () => { if (!V) return; V = null; sapo.corpo.visible = true; if (N()) N().conduz = null; if (P) esconde(); soltaPalco(); };
  const decola = () => { V.fase = 'voa'; Object.assign(sapo, { estado: 'ar', nadando: false, t: 0, vy: 3, vx: 0, vz: 0, alto: true, tipoPulo: null, miudo: null, carga: null, grudado: null, guiado: null }); som.presente();
    N().conduz = (dt, s) => { if (!V) return false; if (V.fase !== 'voa') { s.vx = s.vz = s.vy = 0; return true; } V.u = Math.min(1, V.u + dt / T); const n = N(), p = espiral(V.u), k = Math.max(0, 1 - V.u * T / 1.6) ** 2; if (dt > 0) { s.vx = (n.X0 + p.x + V.dx * k - s.x) / dt; s.vz = (n.Z0 + p.z + V.dz * k - s.z) / dt; s.vy = (p.y + V.dy * k - s.y) / dt; } s.rumo = s.rumoAlvo = p.rumo; V.rumo = p.rumo; s.stamina = s.folegoMax; return true; }; };
  const grau = () => TOTAL * V.u;
  const soltar = (sozinha = false) => {
    if (!V || V.fase !== 'voa' || V.i >= 4) return; const [id, a] = MAPAS[V.i], e = grau() - a, certo = !sozinha && Math.abs(e) < 15, d = disco(V.i); chove(sapo, d, 3.6, certo ? 2.4 : 3.4, !certo); som.carta(); vibrar([15, 20, 30]); V.i++; if (certo) { V.certas++; som.presente(); avisar(CHUVA.certo, 1.6); } else { som.farfalhar(); avisar(CHUVA.torto, 2); V.sopra = 1.6; V.alvo = d; }
    if (V.i === 4) V.fim = 4.2;
  };
  C.acoes = () => (V?.fase === 'voa' && V.i < 4 && grau() > 40 ? [{ rot: `SOLTAR: ${CESTA_NOME[MAPAS[V.i][0]][0]}`, icone: 'carta', cor: Math.abs(grau() - MAPAS[V.i][1]) < 15 ? 10 : 7, f: () => soltar() }] : []);
  C.missao = () => (V.fase === 'palco' || V.i >= 4 ? null : V.fase === 'salta' ? 'O CORREIO DAS NUVENS VAI SAIR!' : Math.abs(grau() - MAPAS[V.i][1]) < 15 ? 'AGORA! SOLTE AS CARTAS!' : `ESPERE A LUZ: ${CESTA_NOME[MAPAS[V.i][0]][0]}`);
  C.olhar = () => { if (V?.fase !== 'voa' || V.rumo === undefined) return null; const k = Math.min(1, V.u * T / 3); return { rumo: V.rumo + Math.PI, pitch: 0.4 + 0.24 * k, dist: 4.5 + 3 * k, x: sapo.x + Math.sin(V.rumo) * 2, z: sapo.z + Math.cos(V.rumo) * 2, k: 1 }; };

  // ── o palco: um pedacinho de cada lugar e dois moradores que o jogador já conhece ──
  const LUGAR = {
    vale: { chao: 'capimVivo', beira: 'terra', morro: ['copaViva', 'capimMeio'], quem: [['CHEFE DO CORREIO', () => chefe(), -1.1, 0, 1], ['DONA TARTARUGA', 'tartaruga', 1.2, 0, 1]] },
    bosque: { chao: 'musgo', beira: 'tronco', morro: ['lilas', 'copaViva'], quem: [['DONA ARANHA', () => aranha(0, 4), -1.1, 0, 1.15], ['LUMINHO', () => luminho(0, 4), 1.1, 0.75, 1.3]] },
    pantano: { chao: 'taboa', beira: 'escuro', morro: ['junco', 'tronco'], quem: [['TIO CURURU', () => cururu(), -1.1, 0, 1.1], ['RITA RÃ', () => rita(), 1.15, 0, 1]] },
    serra: { chao: 'rochedoClaro', beira: 'rochedo', morro: ['rochedo', 'nuvemViva'], quem: [['LALÁ', () => lala(0), -1.1, 0, 1.2], ['ECO', () => eco(0, 0), 1.2, 0, 1.2]] },
  }, ORDEM = MAPAS.map(([id]) => id);
  async function montarPalco() {
    await Promise.all([carregarBases(), carregarSerra()]); const n = N(), REG = () => 4; palco = new THREE.Group(); palco.position.set(n.X0, 0, n.Z0 + 420); vidas = [];
    for (let i = 0; i < 4; i++) {
      const L = LUGAR[ORDEM[i]], l = [], p = (g, m, c) => l.push(peca(g, m, R[c], R[c], REG)), g = new THREE.Group(); g.position.x = i * 70; palco.add(g); p(new THREE.CylinderGeometry(9, 8.4, 0.5, 20), mat4(0, -0.25, 0), L.chao); p(new THREE.CylinderGeometry(8.6, 5, 2, 12), mat4(0, -1.4, 0), L.beira);
      for (let k = 0; k < 11; k++) { const a = Math.PI + (k - 5) * 0.3, d = 6.9 + (k % 2) * 0.9, h = 1.6 + (k * 37 % 10) / 6; if (i === 0 || i === 1) { p(new THREE.CylinderGeometry(0.16, 0.24, h, 5), mat4(Math.sin(a) * d, h / 2, Math.cos(a) * d), 'tronco'); p(new THREE.IcosahedronGeometry(1.25, 1), mat4(Math.sin(a) * d, h + 0.8, Math.cos(a) * d, k), L.morro[k % 2]); } else if (i === 2) { p(new THREE.CylinderGeometry(0.05, 0.07, h + 1, 5), mat4(Math.sin(a) * d, h / 2 + 0.5, Math.cos(a) * d), 'junco'); p(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 6), mat4(Math.sin(a) * d, h + 1, Math.cos(a) * d), 'tronco'); p(new THREE.IcosahedronGeometry(1.1, 1), mat4(Math.sin(a + 0.14) * (d + 1), 0.4, Math.cos(a + 0.14) * (d + 1), k), L.morro[0]); } else { p(new THREE.ConeGeometry(1.5, h * 2.3, 6), mat4(Math.sin(a) * d, h * 1.1, Math.cos(a) * d, k), 'rochedo'); p(new THREE.ConeGeometry(0.62, h * 0.95, 6), mat4(Math.sin(a) * d, h * 1.8, Math.cos(a) * d, k), 'nuvemViva'); } }
      // a caixa de correio, aberta e transbordando
      p(new THREE.CylinderGeometry(0.07, 0.09, 1, 6), mat4(0, 0.5, -0.9), 'tabua'); p(new THREE.BoxGeometry(0.62, 0.46, 0.8), mat4(0, 1.2, -0.9), 'caixa'); p(new THREE.BoxGeometry(0.5, 0.34, 0.04), mat4(0, 1.2, -0.49), 'escuro'); for (let k = 0; k < 4; k++) p(new THREE.BoxGeometry(0.4, 0.04, 0.27), mat4(0.03 * (k % 2), 1.08 + k * 0.07, -0.42, 0.2 * k - 0.3), k % 2 ? 'conchaPele' : 'nuvemViva');
      g.add(new THREE.Mesh(juntar(l), n.mat)); const quem = [];
      for (const [nome, faz, x, y, tam] of L.quem) { const b = typeof faz === 'string' ? await moradorSolto(faz) : faz(), m = b.g ?? b.mesh; if (b.mesh) b.mesh.geometry.attributes.aRegiao?.array.fill(4); const c = new THREE.Group(); c.position.set(x, y, 0.3); c.rotation.y = -x * 0.25; c.scale.setScalar(tam); m.traverse((o) => { o.frustumCulled = false; }); c.add(m); g.add(c); quem.push({ nome, b, c, y, vida: criarVida() }); }
      vidas.push(quem); g.visible = false; await new Promise((r) => { const q = new MessageChannel(); q.port1.onmessage = r; q.port2.postMessage(0); });
    }
    n.cena.add(palco);
  }
  const soltaPalco = () => { if (!palco) return; palco.removeFromParent(); palco.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== N()?.mat) o.material.dispose?.(); }); palco = null; vidas = []; };
  const abre = (i) => {
    V.fase = 'palco'; V.i = 9; V.cena = i; V.t = 0; V.disse = false; palco.children.forEach((g, k) => { g.visible = k === i; }); P.voa.fill(null); P.discos.visible = P.luz.visible = false; sapo.corpo.visible = false; const x = palco.position.x + i * 70, z = palco.position.z; sapo.colocar(x, z + 1, -4.5); Object.assign(sapo, { estado: 'ar', vx: 0, vy: 0, vz: 0, alto: true, miudo: null });
    chove({ x, y: 8, z: z + 0.4, l: 6 }, { x, y: 0, z: z + 0.4 }, 3.4, 2.6, false); chove({ x, y: 11, z: z + 0.2, l: 7 }, { x, y: 0, z: z + 0.6 }, 4.4, 3.6, false); som.carta(); for (const q of vidas[i]) q.vida.festejar?.(5);
  };
  /** a câmera do palco: { de, para } */
  C.camera = () => { if (V?.fase !== 'palco' || !palco) return null; const x = palco.position.x + V.cena * 70, z = palco.position.z, k = Math.min(1, V.t / 7), s = V.cena % 2 ? -1 : 1; return { de: [x + s * (0.9 - 1.8 * k), 1.9, z + 6 - 0.7 * k], para: [x, 1.25, z] }; };
  const troca = (meio, preparo) => { const [x, y] = X.meio(); est.trans = { t: 0, dur: 1.3, x, y, meio, preparo }; };
  const passoPalco = (dt) => {
    V.t += dt; const fala = X.quemFala(), i = V.cena;
    for (const q of vidas[i]) { const c = q.c, w = { x: palco.position.x + i * 70 + c.position.x, z: palco.position.z + c.position.z }, L = q.vida.passo(dt, { frente: c.rotation.y, x: w.x, y: 1, z: w.z, sapo: { x: w.x * 0.4 + (palco.position.x + i * 70) * 0.6, y: 0, z: w.z + 4 }, falando: fala === q.nome, alcance: 9 }), olha = Math.max(0, 1 - V.t / 3), pulo = Math.abs(Math.sin(V.t * 5 + c.position.x)) * 0.12 * (fala ? 0.3 : 1); c.position.y = q.y + pulo + (q.y ? 0.06 * Math.sin(V.rel * 3) : 0); q.b.posar({ corpo: [L.px * 0.5, 0, L.pz * 0.5, 0, 1 + L.py * 0.5], cabeca: [L.pitch * 0.4 + L.aceno - 0.3 * olha, L.yaw * 0.5 + L.cy, L.cz], pisca: L.pisca, boca: Math.max(L.boca, 0.4 * olha), asaE: [0, 0, 0], asaD: [0, 0, 0] }); }
    if (est.trans) return; if (!V.disse && V.t > 1.3) { V.disse = true; falar(CHUVA[ORDEM[i]]); } else if (V.disse && !est.falas.length && V.t > 2.6 && !V.vai) { V.vai = true; if (i < 3) troca(() => { V.vai = false; abre(i + 1); }); else troca(() => { V = null; sapo.corpo.visible = true; N().conduz = null; esconde(); soltaPalco(); X.voltarAoNinho(); }); }
  };
  C.passo = (dt) => {
    if (!V) return; if (V.fase !== 'salta' && !N().conduz) return C.parar(); V.rel += dt; passoCartas(dt, V.rel); if (V.fase === 'palco') return passoPalco(dt);
    if (V.fase === 'salta') { if (livre()) decola(); return; }
    P.discos.material.uniforms.vez.value = V.i; P.discos.material.uniforms.pulsa.value = V.i < 4 && Math.floor(V.rel * (Math.abs(grau() - MAPAS[V.i][1]) < 15 ? 6 : 2)) % 2 ? 1 : 0; const d = V.i < 4 ? disco(V.i) : null; P.luz.visible = !!d; if (d) P.luz.position.set(d.x, d.y, d.z);
    if (V.i < 4 && grau() > MAPAS[V.i][1] + 22) soltar(true);
    // o Ventinho vai junto, do lado de fora; quando a carta sai torta, ele mergulha para ajeitar
    { const n = G().npcs.ventinho, r = V.rumo ?? 0, k = V.sopra > 0 ? Math.sin(Math.PI * Math.min(1, V.sopra / 1.6)) : 0; V.sopra = Math.max(0, (V.sopra ?? 0) - dt); let x = sapo.x + Math.sin(r) * 1.6 - Math.cos(r) * 2.4, y = sapo.y + 0.2 + 0.3 * Math.sin(V.rel * 2.4), z = sapo.z + Math.cos(r) * 1.6 + Math.sin(r) * 2.4; if (k && V.alvo) { x += (V.alvo.x - x) * k * 0.6; y += (V.alvo.y + 4 - y) * k * 0.6; z += (V.alvo.z - z) * k * 0.6; } const s = 1 - Math.exp(-dt * 4); G().ar('ventinho', n.x + (x - n.x) * s, n.y + (y - n.y) * s, n.z + (z - n.z) * s, r + 0.5); if (Math.random() < dt * 20) emitir({ x: n.x, y: n.y + 0.5, z: n.z, vida: 0.7, cores: [12, 7, 11], tam: 2 }); }
    if (V.fim !== undefined && (V.fim -= dt) <= 0 && !est.trans && !V.vai) { V.vai = true; troca(() => { V.vai = false; abre(0); }, montarPalco); }
  };
  C.debug = () => V; return C;
}
