// Treino do carteiro — o quintal fechado da Escola do Correio, numa cena própria (como o bosque e a sala da casa).
// O vale não aparece daqui: uma sebe alta e árvores redondas fecham o quintal. Cada lição tem a sua estação, ligadas
// por uma trilha de terra que dá a volta no quintal: placa, pedras, capinzal, caixote, paredões de pedra do pulo de parede,
// cogumelo, pote de vaga-lumes, lagoinha com uma carta boiando e a caixa de correio. O Chefe do Correio (um sapo-boi
// velhinho, de bigode e quepe) acompanha da varanda. No diploma, o portão da sebe abre para o vale.
import * as THREE from 'three';
import { relevoDe } from './colisao.js';
import { malhaVitoria } from './vitoria.js';
import { alturaPatio as alt, PATIO } from './terreno.js';
import { materialAgua, materialMundo, pintar, R } from './material.js';
import { peca, juntar, mat4, rng, corte } from './geo.js';
import { caixote as engradado, emLugar } from './quintal.js';
import * as BI from './bichos.js';
import { chefe as chefe3d } from './primeiros.js';
import { criarPotes } from './pote.js';
import * as EN from './enfeites.js';
import { criarColisao } from './colisao.js';
import { criarChao, campo, torta, PINTURA } from './chao.js';
import { pedraFacetada, touceira, tufo } from './natureza.js';
import { criarTaboas } from './taboas.js';
import { criarParticulas } from './particulas.js';
import { criarInsetos } from './insetos.js';

const PX = PATIO.x, PZ = PATIO.z, LAGO = PATIO.lago;
const P = (g, m, seca, viva = seca) => peca(g, m, seca, viva);
const W = (u, v) => ({ x: PX + u, z: PZ + v });
// estações (u, v em volta do centro; v negativo = fundo do quintal, onde fica a escola)
export const EST = {
  escola: { u: 0, v: -11 }, nascer: { u: 0, v: -8.2 }, placa: { u: 0.2, v: -5.6 },
  pedras: [[2.6, -5.2], [3.9, -4.3], [5.3, -5.0], [6.8, -4.2]],
  capim: { u: 9.4, v: -0.6 }, bandeira: { u: 9.4, v: 2.8 },
  caixote: { u: 7.2, v: 6.2 },
  toras: { u: 2.4, v: 8.4 },          // duas fileiras ao longo de u, de 1,65 m de vão
  cogumelo: { u: -3.2, v: 8.6 }, pote: { u: -6.6, v: 4.6 }, caixa: { u: -4.2, v: -7.4 }, portao: { u: 6.2, v: -13.6 },
  chefe: { u: -2.1, v: -8.9 },
};
// trilha: a volta do quintal, estação por estação
const TRILHA = [[0, -8.6], [0.2, -5.6], [3, -4.8], [6.8, -4.2], [9.2, -1.5], [9.4, 2.8], [7.2, 5.4], [4.5, 7.1], [0.6, 7.2], [-3.2, 8], [-6.4, 4.8],
  [-8.6, 1.2], [-8, -6.5], [-4.2, -7.4], [-0.6, -8.4], [3.5, -10.5], [6.2, -12.6]];
function distTrilha(u, v) {
  let m = 1e9;
  for (let i = 0; i < TRILHA.length - 1; i++) {
    const [au, av] = TRILHA[i], [bu, bv] = TRILHA[i + 1], du = bu - au, dv = bv - av, L = du * du + dv * dv;
    const t = Math.max(0, Math.min(1, ((u - au) * du + (v - av) * dv) / L)); m = Math.min(m, Math.hypot(u - au - du * t, v - av - dv * t));
  }
  return m;
}

export function criarPatio() {
  const cena = new THREE.Scene();
  const mat = materialMundo(), matVento = materialMundo({ vento: true });
  const col = criarColisao(), sorte = rng(31), pecas = [];
  const Y = (u, v) => alt(PX + u, PZ + v);

  // ── céu de dia: degradê pontilhado com nuvens gordinhas presas ao céu ──
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(150, 16, 10), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { tempo: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',
    fragmentShader: `varying vec3 vD; uniform float tempo;
      void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5;
        vec3 azul = vec3(0.161, 0.678, 1.0), claro = vec3(0.514, 0.463, 0.612), branco = vec3(1.0, 0.945, 0.91), creme = vec3(1.0, 0.8, 0.667);
        float y = vD.y; vec3 c = y > 0.22 ? azul : (y > 0.1 ? (xz ? azul : branco) : (y > 0.0 ? branco : (xz ? branco : creme)));
        // nuvens: manchas redondas que andam devagar
        float a = atan(vD.z, vD.x) + tempo * 0.004, e = y;
        float n = sin(a * 5.0) * 0.5 + sin(a * 11.0 + 1.3) * 0.3 + sin(a * 23.0 + 0.4) * 0.15;
        float faixa = 1.0 - abs(e - 0.32) * 9.0;
        if (faixa + n * 0.9 > 0.75) c = (faixa + n * 0.9 > 0.95 || xz) ? branco : claro;
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  ceu.position.set(PX, 0, PZ); ceu.frustumCulled = false; ceu.renderOrder = -1; cena.add(ceu);

  // ── chão: grade de 0,5 m pintada (trilha de terra, capim com textura, musgo, barranco de pedra) ──
  const PASSO = 0.5, EXT = 24, N = Math.ceil(EXT * 2 / PASSO), pos = [], Q = (u, v) => [PX + u, Y(u, v), PZ + v];
  for (let iz = 0; iz < N; iz++) for (let ix = 0; ix < N; ix++) {
    const u0 = -EXT + ix * PASSO, v0 = -EXT + iz * PASSO, u1 = u0 + PASSO, v1 = v0 + PASSO;
    if (Math.hypot(u0 + PASSO / 2, v0 + PASSO / 2) > 23) continue;
    const a = Q(u0, v0), b = Q(u1, v0), c = Q(u1, v1), d = Q(u0, v1);
    if ((ix + iz) % 2) pos.push(...a, ...d, ...b, ...b, ...d, ...c); else pos.push(...a, ...d, ...c, ...a, ...c, ...b);
  }
  const gChao = new THREE.BufferGeometry(); gChao.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pa = gChao.attributes.position.array;
  pintar(gChao, (t) => {
    const mu = (pa[t * 9] + pa[t * 9 + 3] + pa[t * 9 + 6]) / 3 - PX, mv = (pa[t * 9 + 2] + pa[t * 9 + 5] + pa[t * 9 + 8]) / 3 - PZ, my = (pa[t * 9 + 1] + pa[t * 9 + 4] + pa[t * 9 + 7]) / 3;
    return my < -0.35 && Math.hypot(mu - LAGO.u, mv - LAGO.v) < LAGO.r ? [R.leitoMolhado, R.leitoMolhado] : [R.chao, R.chao];
  });
  const dT = campo(PX - EXT, PZ - EXT, EXT * 2, (x, z) => distTrilha(x - PX, z - PZ));
  const chao = criarChao(PX - EXT, PZ - EXT, EXT * 2, (x, z, i, j) => { PINTURA.mato(x, z, i, j); const d = dT(x, z); if (d < 1.7) PINTURA.trilha(torta(d, x, z, 0.4) * 1.1, i, j); const m = Math.hypot(x - PX - LAGO.u, z - PZ - LAGO.v) - LAGO.r - 0.25; if (m < 0.9) PINTURA.areia(torta(m, x, z, 0.5), i, j); });
  cena.add(new THREE.Mesh(gChao, materialMundo({ chao: chao.uniformes })));

  // ── água da lagoinha (nível fixo) ──
  const NIVEL = -0.55;
  const agua = {
    superficie: (x, z) => (Math.hypot(x - PX - LAGO.u, z - PZ - LAGO.v) < LAGO.r + 0.6 ? NIVEL : -99),
    profundidade: (x, z) => Math.max(0, agua.superficie(x, z) - alt(x, z)),
    velocidade: () => ({ x: 0, z: 0 }), perturbar() {},
  };
  const gAgua = new THREE.PlaneGeometry(LAGO.r * 2 + 1.2, LAGO.r * 2 + 1.2, 22, 22).rotateX(-Math.PI / 2);
  { const q = gAgua.attributes.position, pf = new Float32Array(q.count);   // profundidade em cada ponto (a mesma conta do nado)
    for (let i = 0; i < q.count; i++) pf[i] = NIVEL - alt(PX + LAGO.u + q.getX(i), PZ + LAGO.v + q.getZ(i));
    gAgua.setAttribute('aProf', new THREE.BufferAttribute(pf, 1)); gAgua.setAttribute('aVel', new THREE.BufferAttribute(new Float32Array(q.count), 1)); }
  const aguaM = new THREE.Mesh(gAgua, materialAgua({ rasa: 0.42 }));
  aguaM.position.set(PX + LAGO.u, NIVEL, PZ + LAGO.v); cena.add(aguaM);
  // taboas e pedrinhas na margem
  const juncos = [];
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * 6.28 + sorte() * 0.3, r = LAGO.r + 0.4 + sorte() * 0.5, u = LAGO.u + Math.cos(a) * r, v = LAGO.v + Math.sin(a) * r, y = Y(u, v);
    if (k % 3 === 0) { pecas.push(P(new THREE.DodecahedronGeometry(0.22 + sorte() * 0.12, 0), mat4(PX + u, y + 0.05, PZ + v, a, 1, 0.6, 1), R.pedra)); continue; }
let h = 0; for (let j = 0; j < 3; j++) h = Math.max(h, 0.7 + sorte() * 0.5); juncos.push({ x: PX + u, y: y - 0.03, z: PZ + v, s: h * 0.85, giro: a * 3 });
  }
  const taboas = criarTaboas(cena, juncos, { longe: 40 });
  // vitória-régia com a carta da lição de nado
  const T = {};
  { const u = LAGO.u - 0.4, v = LAGO.v - 0.3; T.boia = { x: PX + u, z: PZ + v, y: NIVEL };
    T.boiaM = new THREE.Mesh(juntar([P(new THREE.BoxGeometry(0.38, 0.035, 0.26), mat4(0, 0.045, 0, 0.4), R.nuvemViva), P(new THREE.BoxGeometry(0.09, 0.04, 0.09), mat4(0, 0.07, 0, 0.4 + 0.78), R.caixa)]), mat);
    T.boiaM.add(malhaVitoria(0.42)); T.boiaM.position.set(T.boia.x, NIVEL + 0.02, T.boia.z); cena.add(T.boiaM); }
  const lirios = [];
  for (const [u, v] of [[LAGO.u + 1.6, LAGO.v + 0.9], [LAGO.u - 1.4, LAGO.v + 1.6]]) { const m = malhaVitoria(0.62, u > LAGO.u ? 1 : 2, u > LAGO.u ? 0 : 1); m.position.set(PX + u, NIVEL + 0.01, PZ + v); m.rotation.y = u; cena.add(m); lirios.push({ x: PX + u, z: PZ + v, y: NIVEL + 0.03, r: 0.62, visivel: true, peso: 0, malha: m }); }

  // ── escola do correio: paredes grossas e fechadas (nenhuma placa fina), telhado com beiral, varanda e chaminé ──
  { const e = EST.escola, x = PX + e.u, z = PZ + e.v, y = Y(e.u, e.v) - 0.05, Lg = 4.4, Pf = 3.2, H = 2.3, esp = 0.22;
    const B = (w, h, d, dx, dy, dz, rampa, ry = 0, rx = 0, rz = 0) => pecas.push(P(new THREE.BoxGeometry(w, h, d), mat4(x + dx, y + dy, z + dz, ry, 1, 1, 1, rx, rz), rampa));
    B(Lg + 0.3, 0.3, Pf + 0.3, 0, 0.15, 0, R.pedra);                                 // alicerce de pedra
    B(Lg, H, esp, 0, 0.3 + H / 2, -Pf / 2 + esp / 2, R.tabua);                        // fundo
    B(esp, H, Pf, -Lg / 2 + esp / 2, 0.3 + H / 2, 0, R.tabua); B(esp, H, Pf, Lg / 2 - esp / 2, 0.3 + H / 2, 0, R.tabua);   // lados
    B(Lg, H, esp, 0, 0.3 + H / 2, Pf / 2 - esp / 2, R.tabua);                         // frente (inteira: a porta é por cima)
    B(Lg - 0.4, H - 0.2, Pf - 0.4, 0, 0.3 + H / 2, 0, R.escuro);                      // miolo (nunca dá pra ver através)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(0.3, H + 0.1, 0.3, sx * (Lg / 2 - 0.05), 0.3 + H / 2, sz * (Pf / 2 - 0.05), R.tronco);   // quinas de tronco
    // porta, batente, maçaneta, degraus e a plaquinha com o envelope
    B(0.95, 1.65, 0.08, 0, 0.3 + 0.83, Pf / 2 + 0.02, R.madeira); B(1.15, 0.14, 0.12, 0, 0.3 + 1.72, Pf / 2 + 0.03, R.tronco);
    for (const sx of [-1, 1]) B(0.1, 1.7, 0.12, sx * 0.54, 0.3 + 0.85, Pf / 2 + 0.03, R.tronco);
    B(0.08, 0.08, 0.08, 0.3, 0.3 + 0.85, Pf / 2 + 0.08, R.bandeira);
    B(1.4, 0.15, 0.6, 0, 0.12, Pf / 2 + 0.35, R.madeira); B(1.4, 0.15, 0.4, 0, -0.02, Pf / 2 + 0.75, R.madeira);
    B(0.9, 0.42, 0.07, 0, 0.3 + 2.0 + 0.05, Pf / 2 + 0.05, R.caixa); B(0.42, 0.26, 0.05, 0, 0.3 + 2.05, Pf / 2 + 0.1, R.nuvemViva); B(0.11, 0.11, 0.05, 0, 0.3 + 2.05, Pf / 2 + 0.13, R.caixa, 0, 0, 0.78);
    // janelas com moldura e floreira
    for (const sx of [-1, 1]) {
      B(0.8, 0.7, 0.06, sx * 1.4, 0.3 + 1.35, Pf / 2 + 0.01, R.janela); B(0.92, 0.1, 0.1, sx * 1.4, 0.3 + 1.74, Pf / 2 + 0.04, R.tronco);
      B(0.92, 0.1, 0.1, sx * 1.4, 0.3 + 0.96, Pf / 2 + 0.04, R.tronco); B(0.06, 0.7, 0.08, sx * 1.4, 0.3 + 1.35, Pf / 2 + 0.04, R.tronco);
      B(0.86, 0.2, 0.22, sx * 1.4, 0.3 + 0.82, Pf / 2 + 0.12, R.madeira);
      for (let k = 0; k < 4; k++) B(0.12, 0.12, 0.12, sx * 1.4 - 0.3 + k * 0.2, 0.3 + 0.97, Pf / 2 + 0.12, [R.flVermelha, R.flAmarela, R.flRosa, R.flBranca][(k + (sx > 0 ? 1 : 0)) % 4]);
      B(0.6, 0.6, 0.06, sx * (Lg / 2 + 0.01), 0.3 + 1.35, 0, R.janela, Math.PI / 2);
    }
    // telhado: duas águas grossas com beiral, cumeeira e chaminé
    const telha0 = pecas.length, ang = 0.55, meia = (Pf / 2 + 0.45) / Math.cos(ang);
    for (const sz of [-1, 1]) B(Lg + 0.8, 0.18, meia, 0, 0.3 + H + Math.tan(ang) * (Pf / 4 + 0.22) - 0.05, sz * (Pf / 4 + 0.22), R.telhado, 0, sz * ang);
    B(Lg + 0.9, 0.2, 0.25, 0, 0.3 + H + Math.tan(ang) * (Pf / 2 + 0.45) - 0.05, 0, R.tronco);
    col.telhado(relevoDe(pecas.slice(telha0)));   // o piso é o próprio telhado, inclinado
    // empena (triângulo das pontas, sólido)
    for (const sx of [-1, 1]) { const g = new THREE.BufferGeometry(), hy = Math.tan(ang) * Pf / 2, X = x + sx * (Lg / 2 - 0.02), Y0 = y + 0.3 + H;
      const tri = [X, Y0, z - Pf / 2, X, Y0, z + Pf / 2, X, Y0 + hy, z]; g.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); pecas.push(pintar(g, () => [R.tabua, R.tabua])); }
    B(0.5, 1.1, 0.5, 1.2, 0.3 + H + 0.9, -0.6, R.pedra); B(0.6, 0.12, 0.6, 1.2, 0.3 + H + 1.48, -0.6, R.rocha);
    T.fumaca = { x: x + 1.2, y: y + 0.3 + H + 1.6, z: z - 0.6 };
    // lanterna e banquinho do chefe
    B(0.08, 1.4, 0.08, -1.0, 0.3 + 1.0, Pf / 2 + 0.5, R.tronco); B(0.24, 0.3, 0.24, -1.0, 0.3 + 1.8, Pf / 2 + 0.5, R.lanterna);
    { const q = EN.local((g, m, s, v) => pecas.push(P(g, m, s, v)), x - 1.0, y + 0.3 + 1.8, z + Pf / 2 + 0.5, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) q(new THREE.BoxGeometry(0.035, 0.32, 0.035), mat4(a * 0.12, 0, b * 0.12), R.escuro);
      q(new THREE.ConeGeometry(0.24, 0.16, 4), mat4(0, 0.23, 0, Math.PI / 4), R.caixa); q(new THREE.BoxGeometry(0.3, 0.04, 0.3), mat4(0, -0.16, 0), R.escuro); q(new THREE.BoxGeometry(0.1, 0.14, 0.25), mat4(0, 0, 0), R.flBranca); }
    // colisão: as paredes como uma fileira de cilindros (o sapo não entra)
    for (let k = 0; k <= 8; k++) for (const [a, b] of [[-Lg / 2 + k * Lg / 8, -Pf / 2], [-Lg / 2 + k * Lg / 8, Pf / 2]]) col.adicionar({ x: x + a, z: z + b, r: 0.35, base: y - 0.5, topo: y + 0.3 + H, tipo: 'parede' });
    for (let k = 1; k < 6; k++) for (const a of [-Lg / 2, Lg / 2]) col.adicionar({ x: x + a, z: z - Pf / 2 + k * Pf / 6, r: 0.35, base: y - 0.5, topo: y + 0.3 + H, tipo: 'parede' });
    col.adicionar({ x, z, r: 1.6, base: y - 0.5, topo: y + 0.3 + H, tipo: 'parede' }); for (let k = 0; k < 6; k++) col.adicionar({ x: x - 1.9 + k * 0.76, z, r: 0.5, base: y + 0.3 + H - 0.2, topo: y + 0.3 + H + 0.85, tipo: 'miolo' });   // paredes até o beiral; o miolo fecha o vão embaixo da cumeeira
    col.adicionar({ x: x + 1.2, z: z - 0.6, r: 0.36, base: y + 0.3 + H, topo: y + 0.3 + H + 1.54, tipo: 'chamine' });
  }

  // ── o Chefe do Correio: sapo-boi velhinho, bigode branco, óculos e quepe; senta na varanda e acompanha tudo ──
  const chefe = (() => {
    const g = new THREE.Group(), bicho = BI.comNiveis((q) => chefe3d(q)); g.add(bicho.mesh);
    const e = EST.chefe, x = PX + e.u, z = PZ + e.v; g.position.set(x, Y(e.u, e.v), z); cena.add(g);
    col.adicionar({ x, z, r: 0.45, base: Y(e.u, e.v), topo: Y(e.u, e.v) + 1.4, tipo: 'poste' });
    return { g, bicho, vida: BI.criarVida(0.4), falando: false, x, z, y: Y(e.u, e.v), olhar: 0, pulo: 0, papo: 0 };
  })();

  // ── placa "TREINO" ──
  { const p = W(EST.placa.u, EST.placa.v), y = Y(EST.placa.u, EST.placa.v); T.placa = { ...p, y };
    pecas.push(P(new THREE.BoxGeometry(0.12, 1.1, 0.12), mat4(p.x, y + 0.55, p.z), R.tronco));
    pecas.push(P(new THREE.BoxGeometry(1.0, 0.55, 0.08), mat4(p.x, y + 1.1, p.z), R.madeira));
    pecas.push(P(new THREE.BoxGeometry(0.44, 0.28, 0.1), mat4(p.x, y + 1.1, p.z), R.nuvemViva));
    pecas.push(P(new THREE.BoxGeometry(0.12, 0.12, 0.11), mat4(p.x, y + 1.1, p.z, 0, 1, 1, 1, 0, 0.78), R.caixa));
    { const por = (g, m, s, v) => pecas.push(P(g, m, s, v)); EN.moldura(EN.local(por, p.x, y + 1.1, p.z, 0), 1.0, 0.55, 0.12); const q = EN.local(por, p.x, y, p.z, 0); EN.pe(q, 0.14, 1);
      for (const s of [-1, 1]) q(new THREE.BoxGeometry(0.2, 0.02, 0.112), mat4(s * 0.09, 1.16, 0, 0, 1, 1, 1, 0, s * 0.5), R.pedra);   // aba do envelope
      for (const s of [-1, 1]) q(new THREE.ConeGeometry(0.05, 0.12, 3), mat4(s * 0.36, 1.1, 0.045, 0, 1, 1, 0.5, 0, s * -1.57), R.caixa); q(new THREE.ConeGeometry(0.1, 0.1, 4), mat4(0, 1.43, 0, 0.78), R.tronco); }
    col.adicionar({ x: p.x, z: p.z, r: 0.14, base: y, topo: y + 1.4, tipo: 'poste' }); }

  // ── pedras de pular, cada uma um pouco mais alta ──
  T.pedras = EST.pedras.map(([u, v], i) => {
    const p = W(u, v), y = Y(u, v), h = 0.3 + i * 0.07;
    pecas.push(P(new THREE.CylinderGeometry(0.44, 0.52, h + 0.3, 7), mat4(p.x, y + h / 2 - 0.15, p.z, i), R.pedra));
    pecas.push(P(new THREE.CylinderGeometry(0.38, 0.44, 0.05, 7), mat4(p.x, y + h + 0.02, p.z, i), R.musgo));
    col.adicionar({ x: p.x, z: p.z, r: 0.46, base: y - 0.3, topo: y + h, tipo: 'pedra-treino' });
    return { ...p, topo: y + h };
  });

  // ── capinzal alto (dobra quando o sapo passa) e a bandeirinha do outro lado ──
  const capinzais = [{ x: PX + EST.capim.u, z: PZ + EST.capim.v, r: 1.9 }];
  for (let k = 0; k < 80; k++) sorte();   // (os sorteios das plantas antigas: o resto do quintal continua no lugar)
  /** moitas de folhas em arco, todas num desenho só: lista de [u, v, tamanho, altura] */
  const plantarCapim = (laminas, lista) => { const g = touceira(laminas, [R.capimPe, R.capimPe], [R.capimPonta, R.capimPonta], [R.capimMeio, R.capimMeio]), m = new THREE.InstancedMesh(g, matVento, lista.length), d = new THREE.Object3D(); g.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(new Float32Array(lista.length), 1));
    lista.forEach(([u, v, s, h], i) => { d.position.set(PX + u, Y(u, v) - 0.02, PZ + v); d.rotation.set(0, i * 2.4, 0); d.scale.set(s, s * h, s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.frustumCulled = false; cena.add(m); };
  plantarCapim(tufo(5, 7, 0.7, 1.4, 0.052, 0.85), Array.from({ length: 210 }, (_, i) => { const q = Math.sqrt((i + 0.5) / 210), a = i * 2.39996; return [EST.capim.u + Math.cos(a) * q * 1.95, EST.capim.v + Math.sin(a) * q * 2.5, 0.8 + (i * 7 % 10) * 0.03, (1.08 - 0.55 * q * q) * (0.85 + (i * 3 % 7) * 0.05)]; }));
  { const p = W(EST.bandeira.u, EST.bandeira.v), y = Y(EST.bandeira.u, EST.bandeira.v); T.bandeira = { ...p, y };
    pecas.push(P(new THREE.CylinderGeometry(0.035, 0.035, 1.3, 4), mat4(p.x, y + 0.65, p.z), R.madeira));
    pecas.push(P(new THREE.BoxGeometry(0.45, 0.26, 0.04), mat4(p.x + 0.22, y + 1.12, p.z), R.flAmarela));
    col.adicionar({ x: p.x, z: p.z, r: 0.08, base: y, topo: y + 1.3, tipo: 'poste' }); }

  // ── caixote alto (pulo alto) ──
  { const p = W(EST.caixote.u, EST.caixote.v), y = Y(EST.caixote.u, EST.caixote.v), h = 1.0; T.caixote = { ...p, topo: y + h };
    engradado(emLugar((g, m, c) => pecas.push(P(g, m, c)), mat4(p.x, y, p.z, 0.3, 1.6, h / 0.55, 1.6)));
    col.adicionar({ x: p.x, z: p.z, r: 0.64, base: y - 0.1, topo: y + h, tipo: 'caixote' }); }

  // ── paredões de pedra do pulo de parede: dois muros naturais (pedras empilhadas, musgo, samambaia e cipó) com
  //    1,2 m de vão; o sapo gruda numa, pula para a outra e vai subindo. O envelope fica no alto do primeiro ──
  { const ESP = 0.6, C = 3.2, VAO = 2.45, muros = [];   // o do envelope tem 4,2 m; o de trás passa dele, então a subida termina sempre no topo certo
    for (const lado of [0, 1]) {
      const H = lado ? 5.0 : 4.2, v = EST.toras.v + lado * VAO, u0 = EST.toras.u - C / 2, yb = Y(EST.toras.u, v) - 0.15;
      { const p = W(EST.toras.u, v); pecas.push(P(new THREE.BoxGeometry(C - 0.1, H, ESP * 0.75), mat4(p.x, yb + H / 2, p.z), R.rochaAlta)); }   // miolo de terra e pedra (sem frestas vazadas)
      let fila = 0;
      for (let yy = 0; yy < H - 0.05; fila++) {
        const hf = 0.36 + ((fila * 7 + lado * 3) % 4) * 0.05, hh = Math.min(hf, H - yy);
        for (let uu = (fila % 2) * -0.25; uu < C - 0.02;) {
          const w0 = 0.42 + sorte() * 0.32, w = Math.min(w0, C - uu); if (w < 0.12) break;
          const uc = u0 + Math.max(0, uu) + (w - Math.max(0, -uu)) / 2, wr = w - Math.max(0, -uu);
          const p = W(uc, v), enc = 1 - yy / H * 0.12;   // vai afinando um pouco para cima (fica mais natural)
          const rampa = (fila * 3 + Math.floor(uu * 3)) % 4 === 0 ? R.rocha : R.pedra;
          const musgo = sorte() < 0.16;   // pedras redondas e irregulares (não tijolo), algumas cobertas de musgo
          pecas.push(P(new THREE.DodecahedronGeometry(0.5, 0), mat4(p.x, yb + yy + hh / 2, p.z + (sorte() - 0.5) * 0.08, sorte() * 6.28, wr * 1.05, hh * 1.2, ESP * enc * (1 + sorte() * 0.25), (sorte() - 0.5) * 0.3, (sorte() - 0.5) * 0.3), musgo ? R.musgo : rampa));
          if (sorte() < 0.28) pecas.push(P(new THREE.BoxGeometry(wr * 0.7, 0.05, ESP * enc + 0.04), mat4(p.x, yb + yy + hh - 0.02, p.z, 0), R.musgo));   // musgo nas frestas
          uu += w;
        }
        yy += hh;
      }
      // topo: almofada de musgo, samambaias, florzinhas e cipós caindo pelos lados
      { const p = W(EST.toras.u, v); pecas.push(P(new THREE.BoxGeometry(C + 0.06, 0.12, ESP + 0.08), mat4(p.x, yb + H + 0.04, p.z), R.musgo)); }
      for (let k = 0; k < 9; k++) {
        const uc = u0 + 0.15 + k * (C - 0.3) / 8, p = W(uc, v + (sorte() - 0.5) * 0.3), y = yb + H + 0.1;
        if (k % 3 === 1) { pecas.push(P(new THREE.BoxGeometry(0.1, 0.05, 0.1), mat4(p.x, y + 0.12, p.z, k), [R.flRosa, R.flAmarela, R.flBranca][k % 3])); pecas.push(P(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 3), mat4(p.x, y + 0.06, p.z), R.capimVivo)); }
        else for (let f = 0; f < 4; f++) { const a = f * 1.57 + k; pecas.push(P(new THREE.ConeGeometry(0.05, 0.38, 3), mat4(p.x + Math.cos(a) * 0.08, y + 0.15, p.z + Math.sin(a) * 0.08, a, 1, 1, 1, Math.cos(a) * 0.6, Math.sin(a) * 0.6), f % 2 ? R.tufoVivo : R.capimVivo)); }
      }
      for (let k = 0; k < 5; k++) {   // cipós na face de fora
        const uc = u0 + 0.3 + k * 0.5 + sorte() * 0.2, lv = 0.6 + sorte() * 1.3, fora = lado ? 1 : -1, p = W(uc, v + fora * (ESP / 2 + 0.02));
        pecas.push(P(new THREE.BoxGeometry(0.04, lv, 0.03), mat4(p.x, yb + H - lv / 2, p.z), R.capimVivo));
        for (let f = 0; f < 3; f++) pecas.push(P(new THREE.BoxGeometry(0.1, 0.06, 0.03), mat4(p.x + (f % 2 ? 0.05 : -0.05), yb + H - 0.2 - f * lv / 3, p.z, 0, 1, 1, 1, 0, f % 2 ? 0.5 : -0.5), R.tufoVivo));
      }
      // colisão: fileira de cilindros ao longo do muro (o tipo "parede" deixa o sapo grudar)
      for (let k = 0; k <= 9; k++) { const p = W(u0 + 0.15 + k * (C - 0.3) / 9, v); col.adicionar({ x: p.x, z: p.z, r: ESP / 2 + 0.02, base: yb - 0.3, topo: yb + H + 0.1, tipo: 'parede' }); }
      muros.push({ ...W(EST.toras.u, v), topo: yb + H + 0.1 });
    }
    const a = muros[0]; T.alto = { x: a.x, z: a.z, y: a.topo }; T.envelope = { x: a.x, z: a.z, y: a.topo + 0.3 };
    T.envelopeM = new THREE.Mesh(juntar([P(new THREE.BoxGeometry(0.42, 0.28, 0.05), mat4(0, 0, 0), R.nuvemViva), P(new THREE.BoxGeometry(0.1, 0.1, 0.06), mat4(0, 0, 0, 0, 1, 1, 1, 0, 0.78), R.caixa)]), mat);
    T.envelopeM.position.set(T.envelope.x, T.envelope.y, T.envelope.z); cena.add(T.envelopeM); }

  // ── cogumelo-trampolim ──
  const cogumelos = [];
  { const p = W(EST.cogumelo.u, EST.cogumelo.v), y = Y(EST.cogumelo.u, EST.cogumelo.v);
    const pint = []; for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 0.6 : 0; pint.push(P(new THREE.BoxGeometry(0.2, 0.08, 0.2), mat4(Math.cos(a) * r, 1.0 + (k ? 0.42 : 0.56), Math.sin(a) * r, a), R.nuvemViva)); }
    const m = new THREE.Mesh(juntar([P(new THREE.CylinderGeometry(0.3, 0.38, 1.1, 6), mat4(0, 0.55, 0), R.madeira),
      P(new THREE.SphereGeometry(1.0, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, 1.0, 0, 0, 1, 0.55, 1), R.cogumelo), ...pint]), mat);
    m.position.set(p.x, y, p.z); cena.add(m);
    cogumelos.push({ x: p.x, z: p.z, topo: y + 1.55, r: 1.0, malha: m, mola: 0 });
    col.adicionar({ x: p.x, z: p.z, r: 0.4, base: y, topo: y + 1.0, tipo: 'cogumelo' });
    col.adicionar({ x: p.x, z: p.z, r: 1.0, base: y + 0.95, topo: y + 1.55, tipo: 'chapeu-cogumelo', soApoio: true });
    T.cogumelo = { x: p.x, z: p.z, y: y + 1.55 }; }

  // ── pote de vaga-lumes num toco ──
  const potes = criarPotes(cena, 1);
  { const p = W(EST.pote.u, EST.pote.v), y = Y(EST.pote.u, EST.pote.v);
    pecas.push(P(new THREE.CylinderGeometry(0.32, 0.38, 0.5, 7, 1, true), mat4(p.x, y + 0.25, p.z), R.tronco), ...corte(0.32, mat4(p.x, y + 0.5, p.z), { semente: 2 }));
    T.potePos = { x: p.x, z: p.z, y: y + 0.75 };
    potes.por({ x: p.x, y: y + 0.74, z: p.z, r: 0.225, ry: 0.5, fonte: () => T.aceso });
    col.adicionar({ x: p.x, z: p.z, r: 0.38, base: y, topo: y + 0.92, tipo: 'pote' }); }

  // ── caixa de correio de treino ──
  { const p = W(EST.caixa.u, EST.caixa.v), y = Y(EST.caixa.u, EST.caixa.v); T.caixa = { x: p.x, z: p.z, y: y + 1.0 };
    pecas.push(P(new THREE.BoxGeometry(0.1, 0.9, 0.1), mat4(p.x, y + 0.45, p.z), R.madeira));
    pecas.push(P(new THREE.BoxGeometry(0.46, 0.32, 0.34), mat4(p.x, y + 1.05, p.z, 0.6), R.caixa));
    pecas.push(P(new THREE.CylinderGeometry(0.17, 0.17, 0.46, 8, 1, false, 0, Math.PI), mat4(p.x, y + 1.2, p.z, 0.6, 1, 1, 1, 0, Math.PI / 2), R.caixa));
    T.bandeirinha = new THREE.Mesh(juntar([P(new THREE.BoxGeometry(0.04, 0.26, 0.04), mat4(0, 0.13, 0), R.madeira), P(new THREE.BoxGeometry(0.04, 0.1, 0.14), mat4(0, 0.22, 0.07), R.bandeira)]), mat);
    T.bandeirinha.position.set(p.x + Math.cos(0.6) * 0.24, y + 1.0, p.z - Math.sin(0.6) * 0.24); T.bandeirinha.rotation.y = 0.6; cena.add(T.bandeirinha);
    col.adicionar({ x: p.x, z: p.z, r: 0.26, base: y, topo: y + 1.25, tipo: 'caixa' }); }

  // ── sebe alta e cerca de estacas em volta; árvores redondas atrás; o portão do vale na sebe ──
  const portao = W(EST.portao.u, EST.portao.v), angP = Math.atan2(EST.portao.v, EST.portao.u);
  T.portao = { x: portao.x, z: portao.z, y: Y(EST.portao.u, EST.portao.v) };
  const sebe = [];
  for (let k = 0; k < 64; k++) {
    const a = k / 64 * Math.PI * 2, da = Math.abs(((a - angP + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const r = PATIO.raio + 0.9, u = Math.cos(a) * r, v = Math.sin(a) * r, y = Y(u, v), p = W(u, v);
    if (da < 0.07) continue;   // vão do portão
    const h = 1.5 + 0.3 * Math.sin(k * 2.3) * Math.sin(k * 0.7);
    for (let j = 0; j < 3; j++) sebe.push(P(new THREE.DodecahedronGeometry(0.85 + 0.15 * Math.sin(k + j), 0), mat4(p.x + Math.cos(a) * j * 0.3, y + 0.35 + j * (h / 3), p.z + Math.sin(a) * j * 0.3, k + j, 1.1, 0.75, 1.1), j === 2 && k % 5 === 0 ? R.flRosa : R.sebe));
    col.adicionar({ x: p.x, z: p.z, r: 0.95, base: y - 1, topo: y + h + 1, tipo: 'mureta' });
    // estacas da cerca na frente da sebe
    const rc = PATIO.raio - 0.1, uc = Math.cos(a) * rc, vc = Math.sin(a) * rc, yc = Y(uc, vc), q = W(uc, vc);
    if (da > 0.12) { pecas.push(P(new THREE.BoxGeometry(0.12, 0.8, 0.12), mat4(q.x, yc + 0.35, q.z, a), R.cerca)); pecas.push(P(new THREE.ConeGeometry(0.09, 0.14, 4), mat4(q.x, yc + 0.8, q.z, a + 0.78), R.cerca)); }
    if (k % 2 === 0 && da > 0.14) { const b = a + Math.PI / 64; const rr = rc, q2 = W(Math.cos(b) * rr, Math.sin(b) * rr); pecas.push(P(new THREE.BoxGeometry(0.06, 0.08, 1.5), mat4(q2.x, yc + 0.55, q2.z, -b), R.cerca)); }
  }
  cena.add(new THREE.Mesh(juntar(sebe), mat));
  // portão de madeira (fechado até o diploma) com duas colunas e um arco de flores
  { const p = portao, y = T.portao.y, fr = -angP + Math.PI / 2;
    const arco = [P(new THREE.BoxGeometry(0.3, 2.6, 0.3), mat4(p.x + Math.cos(angP + Math.PI / 2) * 1.0, y + 1.3, p.z + Math.sin(angP + Math.PI / 2) * 1.0), R.tronco),
      P(new THREE.BoxGeometry(0.3, 2.6, 0.3), mat4(p.x - Math.cos(angP + Math.PI / 2) * 1.0, y + 1.3, p.z - Math.sin(angP + Math.PI / 2) * 1.0), R.tronco),
      P(new THREE.BoxGeometry(2.4, 0.3, 0.35), mat4(p.x, y + 2.6, p.z, fr), R.tronco)];
    for (let k = 0; k < 9; k++) arco.push(P(new THREE.BoxGeometry(0.18, 0.18, 0.18), mat4(p.x + Math.cos(angP + Math.PI / 2) * (-1.1 + k * 0.27), y + 2.8 + Math.sin(k) * 0.05, p.z + Math.sin(angP + Math.PI / 2) * (-1.1 + k * 0.27), k), [R.flRosa, R.flAmarela, R.flBranca][k % 3]));
    pecas.push(...arco);
    const folha = (s) => { const g = new THREE.Group(); const m = new THREE.Mesh(juntar([P(new THREE.BoxGeometry(0.9, 1.5, 0.1), mat4(s * 0.45, 0.85, 0), R.madeira), P(new THREE.BoxGeometry(0.9, 0.12, 0.14), mat4(s * 0.45, 0.5, 0), R.tronco), P(new THREE.BoxGeometry(0.9, 0.12, 0.14), mat4(s * 0.45, 1.25, 0), R.tronco)]), mat); g.add(m); return g; };
    T.folhas = [folha(1), folha(-1)];
    T.folhas.forEach((g, i) => { const s = i ? -1 : 1; g.position.set(p.x - Math.cos(angP + Math.PI / 2) * s * 0.95, y, p.z - Math.sin(angP + Math.PI / 2) * s * 0.95); g.rotation.y = fr; g.userData.base = fr; cena.add(g); });
    T.portaoCol = { x: p.x, z: p.z, r: 1.0, base: y - 1, topo: y + 3, tipo: 'mureta' }; col.adicionar(T.portaoCol); }
  // árvores redondas atrás da sebe (moldura; o vale fica escondido)
  for (let k = 0; k < 26; k++) {
    const a = k / 26 * 6.28 + 0.1, r = PATIO.raio + 4.5 + (k % 3) * 1.6, u = Math.cos(a) * r, v = Math.sin(a) * r, p = W(u, v), y = Y(u, v), h = 2.5 + (k % 4) * 0.7;
    pecas.push(P(new THREE.CylinderGeometry(0.3, 0.45, h, 6), mat4(p.x, y + h / 2, p.z, k), R.tronco));
    for (let j = 0; j < 3; j++) pecas.push(P(new THREE.DodecahedronGeometry(1.7 - j * 0.35, 0), mat4(p.x + Math.sin(k + j) * 0.5, y + h + 0.6 + j * 1.0, p.z + Math.cos(k * 2 + j) * 0.5, k + j), k % 6 === 0 ? R.flAmarela : R.sebe));
  }

  // ── chão vivo: florzinhas, tufos, pedrinhas e borboletas ──
  const livre = (u, v) => distTrilha(u, v) > 1.0 && Math.hypot(u - LAGO.u, v - LAGO.v) > LAGO.r + 1 && Math.hypot(u, v) < PATIO.raio - 0.8 && Math.hypot(u - EST.escola.u, v - EST.escola.v) > 3.2;
  const tufinhos = [];
  for (let k = 0; k < 260; k++) {
    const u = (sorte() - 0.5) * 30, v = (sorte() - 0.5) * 30; if (!livre(u, v)) continue;
    const p = W(u, v), y = Y(u, v), t = sorte();
    if (t < 0.45) { const c = [R.flAmarela, R.flBranca, R.flRosa, R.flVermelha][Math.floor(sorte() * 4)];
      pecas.push(P(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 3), mat4(p.x, y + 0.12, p.z), R.capimVivo));
      pecas.push(P(new THREE.BoxGeometry(0.12, 0.05, 0.12), mat4(p.x, y + 0.26, p.z, k), c)); pecas.push(P(new THREE.BoxGeometry(0.05, 0.06, 0.05), mat4(p.x, y + 0.27, p.z, k), R.bandeira)); }
    else if (t < 0.85) { let h = 0; for (let j = 0; j < 4; j++) h += sorte(); tufinhos.push([u, v, 0.7 + h * 0.12, 0.7 + h * 0.15]); }
    else pecas.push(P(new THREE.DodecahedronGeometry(0.12 + sorte() * 0.12, 0), mat4(p.x, y + 0.04, p.z, k, 1, 0.55, 1), R.pedra));
  }
  plantarCapim(tufo(8, 5, 0.25, 0.5, 0.04), tufinhos);
  cena.add(new THREE.Mesh(juntar(pecas), mat));

  const part = criarParticulas(cena, alt);
  const dentro = (x, z) => Math.hypot(x - PX, z - PZ) < PATIO.raio - 1 && Math.hypot(x - PX - LAGO.u, z - PZ - LAGO.v) > LAGO.r;
  const insetos = criarInsetos(cena, {
    area: { x0: PX - 14, w: 28, z0: PZ - 14, d: 28 }, semente: 12,
    tipos: {
      mosca: { n: 10, fome: 10, cor: [R.nuvemViva, R.escuro], vel: 1.0, alt: [0.5, 1.6], onde: dentro, nome: 'MOSCA' },
      borboleta: { n: 6, fome: 14, cor: [R.flAmarela, R.escuro], vel: 0.7, alt: [0.6, 2.2], onde: dentro, nome: 'BORBOLETA' },
    },
  });

  T.acender = () => { T.aceso = true; };
  const nascer = { ...W(EST.nascer.u, EST.nascer.v), rumo: 0 };
  let tempo = 0, abrindo = 0;
  function atualizar(t, dt, sapo) {
    potes.atualizar(dt); tempo = t; ceu.material.uniforms.tempo.value = t;
    // o chefe olha para o sapo, respira e dá pulinhos de alegria quando alguém comemora
    const alvo = Math.atan2(sapo.x - chefe.x, sapo.z - chefe.z); let d = alvo - chefe.olhar; d = Math.atan2(Math.sin(d), Math.cos(d));
    chefe.olhar += d * Math.min(1, dt * 3); chefe.g.rotation.y = chefe.olhar;
    chefe.pulo = Math.max(0, chefe.pulo - dt);
    const V = chefe.vida.passo(dt, { frente: chefe.olhar, x: chefe.x, y: chefe.y + 1.1, z: chefe.z, sapo, falando: chefe.falando, alcance: 30 }), F = V.feliz, S = Math.sin;
    // respira fundo e devagar (enche depressa, solta devagar); os gestos vêm prontos do `vida`; o papo incha com a voz
    const rr = (t * 0.32) % 1, ar = rr < 0.35 ? rr / 0.35 : Math.pow(1 - (rr - 0.35) / 0.65, 1.6); chefe.papo += (V.fala - chefe.papo) * (1 - Math.exp(-dt * (V.fala > chefe.papo ? 16 : 6)));
    chefe.bicho.posar({ corpo: [V.px, V.yaw * 0.12, V.pz, chefe.pulo > 0 ? Math.abs(S(chefe.pulo * 10)) * 0.25 : 0, 1 + 0.028 * ar + V.py + chefe.papo * 0.015], cabeca: [V.pitch * 0.5 + V.aceno - ar * 0.03, V.yaw * 0.75 + V.cy, V.cz], pisca: V.pisca, boca: V.boca, bracoE: [V.bE - F * 1.7, 0, V.bE * 0.12], bracoD: [V.bD * 0.55 - F * 1.7 - ar * 0.04, 0, 0], asaE: [0, 0, 0, 0.55 + 0.75 * chefe.papo], chao: -chefe.olhar });
    if (abrindo > 0) { abrindo = Math.max(0, abrindo - dt); const a = (1 - abrindo / 1.2) * 1.5; T.folhas[0].rotation.y = T.folhas[0].userData.base - a; T.folhas[1].rotation.y = T.folhas[1].userData.base + a; }
  }
  return {
    cena, col, part, insetos, agua, cogumelos, lirios, capinzais, taboas, treino: T, chefe, nascer, atualizar,
    comemorar: () => { chefe.pulo = 1.0; chefe.vida.festejar(1.6); },
    abrirPortao: () => { abrindo = 1.2; T.portaoCol.topo = -99; },
    reiniciar: () => { T.envelopeM.visible = true; T.boiaM.visible = true; T.aceso = false; T.bandeirinha.rotation.z = 0;
      T.folhas[0].rotation.y = T.folhas[0].userData.base; T.folhas[1].rotation.y = T.folhas[1].userData.base; T.portaoCol.topo = T.portao.y + 3; },
  };
}
