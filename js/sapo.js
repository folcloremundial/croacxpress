// O sapo carteiro: malha com pele (sapo-carteiro.glb), animações Idle e Jump da base.
// Anda como sapo de verdade (referências do Caio, 21/12): pulos separados com uma pausinha entre eles. Cada pulo:
// agacha (antecipação, o corpo amassa) → impulso (pernas de trás esticam para trás, o corpo estica e o nariz sobe)
// → arco alto → desce de nariz para baixo com os braços à frente e as pernas recolhendo → pousa amassando e volta
// com uma molinha. Dedo leve = pulinho curto; dedo no fim = pulo longo; botão = pulo alto.
// Poderes: encostado num tronco com o dedo empurrando, agarra e sobe a árvore (lá em cima anda nas copas);
// batendo numa parede no ar (tronco, pedra alta, barranco), o botão dá o pulo de parede para o lado oposto.
// Tudo que é construído tem colisão (colisao.js): o baixo vira degrau, o alto barra; dá pra pousar em cima.
import { abrirGlb } from './rede-segura.js';
import { alisar, caixaMacia } from './liso.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { materialSapo, materialBolha, uniformes, CHAPEUS } from './material.js';
import { BORDA_ANEL } from './anel-lugares.js';
import { alturaMalha, altura, PATIO, PANTANO, SERRA } from './terreno.js';
import { montarPernas, encurtarPatas } from './pernas.js';
import { contornar } from './contorno.js';
import { criarMarcha, ARCO } from './marcha.js';
import { FISICA, tempoNoAr } from '../src/config/fisica.js';
import { autorizarTeleporte, autorizarImpulso } from '../src/security/fisica.js';

export const ESCALA = 0.3;
const PAPO_ANCORA = [0, 0.268, 0.3];   // debaixo da mandíbula (medido na malha em descanso: fundo da cabeça em y≈0,25 para z 0,28–0,36)          // a malha mede ~3,4 de comprimento → ~1 m de jogo
// a física (gravidade, pulos, andar, nado) mora em src/config/fisica.js, selada
const { G, G_QUEDA, PULO_ALTO, MEGA, QUIQUE, PULINHO, SALTINHO, ANDAR, VEL_ANDAR, PAREDE, GUIADO, NADO_IMP, NADO_MAX } = FISICA;
// postura sentada: tronco (linha Back→Shoulders, que já tem 21° no modelo) a ~37° de nariz para cima, quadril a
// 10 cm do chão; patas da frente apoiadas à frente
const SENTADO = { incl: -0.035, quadril: 0.096 };
// subida do pulo: o tronco (que no modelo já tem 21°) não passa de ~55° (0,59 rad + 21° = 55°): nada de sapo em pé
const INCL_SUBIDA = 0.59;
const RAIO = 0.32, DEGRAU = 0.32, ALTURA_CORPO = 0.6;
const GRUDA_ALTO = 0.75, GRUDA_PAUSA = 0.35;   // só gruda na parede com os pés a esta altura do chão; depois de soltar, espera este tempo (s) para grudar de novo
const BORDA = 0.62;                   // no ar, descendo, o sapo se agarra numa borda até este tanto acima dos pés e sobe
export const FOLEGO_SEG = 25;         // a barra de fôlego é em gomos de 25: começa com 4 (o mega pulo gasta 4 gomos)
const CUSTO = { pulo: 25, parede: 15, mega: 100, grudar: 7 }, QUEDA = 4.6;   // fôlego por pulo; altura de queda que deixa tonto
const T_AGACHA = 0.08, T_AGACHA_ALTO = 0.13, T_POUSO = 0.12, T_POUSO_ALTO = 0.22, T_CARGA = 0.6;
const PIVO = 0.2;
// nado de rã em 3 fases (s): recolhe as pernas sem acelerar → chuta (o impulso entra no 1º quadro) → desliza esticado
const NADO = { SWIM_GATHER: 0.35, SWIM_KICK: 0.25, SWIM_GLIDE: 0.55 };   // ciclo ~45% mais longo: braçada calma
const NADO_ARRASTO = { SWIM_GATHER: 2.6, SWIM_KICK: 0.5, SWIM_GLIDE: 1.8 };   // arrasto da água (1/s) em cada fase
const AGUA_ENTRA = 0.3, AGUA_SAI = 0.18;   // histerese da margem: começa a nadar acima de 0,30 m e só põe o pé no chão abaixo de 0,18 m
const NADO_PITCH = -0.22, NADO_AFUNDA = 0.13;   // ~12° de nariz para cima: desliza alinhado na superfície no impulso
const easeOut = (u) => 1 - (1 - u) ** 3, easeIn = (u) => u ** 3;                   // centro do corpo (para inclinar e amassar em volta dele, não dos pés)
// marcas da animação Jump (s), medidas na base: 0 → 0,3 agacha, 0,4 pernas no máximo (impulso),
// 0,62 recolhendo para o pouso, 0,875 de volta à pose de descanso (igual ao quadro 0 e ao Idle)
export async function carregarSapo(cena, url, manchas) {
  const gltf = await abrirGlb(new GLTFLoader(), url);
  const raiz = gltf.scene;
  const partes = {};
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    const nome = o.material.name;
    o.material = materialSapo(nome, manchas); alisar(o.geometry);
    o.userData.nome = nome;
    o.frustumCulled = false;
    (partes[nome] ??= []).push(o);
  });
  // corpo (posição e rumo) → pivô no meio do corpo (inclina e amassa) → malha
  const corpo = new THREE.Group(), pivo = new THREE.Group();
  pivo.position.y = PIVO; raiz.position.y = -PIVO; pivo.add(raiz); corpo.add(pivo); raiz.scale.setScalar(ESCALA);
  cena.add(corpo);
  encurtarPatas(raiz, gltf.animations);
  const mixer = new THREE.AnimationMixer(raiz);
  const clip = (n) => gltf.animations.find((a) => a.name.endsWith(n));
  // animações do Duet (cofre/Evolução gráfica): todas no lugar, com a perna sempre presa no pé. O ciclo de andar e o
  // de nadar e os pulos são tocados pelo tempo do jogo (passo, braçada, fase do pulo), então pé e chão casam.
  const acao = (n, livre) => { const a = mixer.clipAction(clip(n)); a.play(); a.setEffectiveWeight(0); a.paused = !livre; return a; };
  const AN = { idle: acao('Frog_Idle', true), nada: acao('Frog_Swim'), pulinho: acao('Frog_Hop'),
    pulo: acao('Frog_Jump'), coaxa: acao('Frog_Croak'), gruda: acao('Frog_Cling', true) };
  const POSE = []; raiz.traverse((o) => { if (o.isBone) POSE.push([o, o.quaternion.clone(), o.position.clone(), o.scale.clone()]); });
  const pesos = { idle: 1, nada: 0, pulinho: 0, pulo: 0, coaxa: 0, gruda: 0 };

  const s = {
    corpo, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rumo: 0, estado: 'chao', t: 0, nadando: false, sy: 0, chaoY: 0,
    pesoPulo: 0, vy0: 1, chapeu: null, eventos: [], alto: false, sq: 0, sqv: 0, sqAlvo: 0, incl: 0,
    stamina: 100, folegoMax: 100, descanso: 0, nivelPulo: 1, ventosas: false, tonto: 0, rola: 0, yTopo: 0,
    carga: null, coiote: 0, lado: 0, balanco: 0, megaFator: 1, puloFator: 1, regen: 1,
  };
  s.fundoLama = 0.1; s.naLama = false; s.atolado = false; s.passosLama = 0; s.meioPasso = 0; s.afundado = 0; s.sopro = null;   // capítulo 3: lama e Coaxo de Sopro (0 a 1 enquanto o papo enche)
  const MA = s.marcha = criarMarcha(s);   // o andar desenhado (marcha.js): corpo macio e passos em arco por cima da física
  /** a alça no peito: some debaixo da fantasia (toda fantasia pinta ou cobre o peito) */
  s.alca = (sim) => raiz.traverse((o) => { if (o.isSkinnedMesh && ['Alca', 'Fivela'].includes(o.userData.nome)) o.visible = sim; });
  s.boca = 0;   // 0 fechada … 1 aberta (para a língua)
  {
    const g = new THREE.Group(), fora = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), new THREE.MeshBasicMaterial({ color: 0x7e2553 }));
    const dentro = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 4), new THREE.MeshBasicMaterial({ color: 0xff77a8 }));
    fora.scale.set(0.11, 1, 0.05); dentro.scale.set(0.075, 0.7, 0.04); dentro.position.z = 0.012; g.add(fora, dentro);
    g.position.set(0, 0.277 - PIVO, 0.425); g.scale.y = 0.0001; pivo.add(g); s.bocaMalha = g;
  }
  // papo: a bolsa de som debaixo do queixo; respira devagar parado e enche duas vezes no coaxo ("ri-bbit")
  {
    const papo = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color().setHex(0xffccaa, THREE.LinearSRGBColorSpace) }));
    const brilho = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 4), new THREE.MeshBasicMaterial({ color: 0xfff1e8 }));
    brilho.position.set(0.25, 0.35, 0.55); papo.add(brilho);
    // a origem da malha é a face de cima (encosta na mandíbula): inflando, cresce só para baixo e para a frente
    papo.geometry.translate(0, -1, 0.4); brilho.position.set(0.25, -0.65, 0.95);
    papo.position.set(0, PAPO_ANCORA[1] - PIVO, PAPO_ANCORA[2]); pivo.add(papo); s.papo = papo;
    s.corPapo = (cor) => papo.material.color.setRGB(cor.x, cor.y, cor.z);   // com fantasia, o papo tem a cor do peito dela
    // preso direto ao osso Head na pose de descanso: attach guarda a posição no mundo e devolve a escala local que
    // compensa a escala do esqueleto (o osso é minúsculo dentro do armature)
    const cab = (() => { let h = null; raiz.traverse((o) => { if (o.isBone && o.name === 'Head') h = o; }); return h; })();
    // a boca também: presa ao pivô ela ficava parada enquanto o clipe do coaxo erguia a cabeça
    if (cab) { AN.idle.setEffectiveWeight(1); mixer.update(0); corpo.updateMatrixWorld(true); s.bocaMalha.scale.y = 1; cab.attach(papo); cab.attach(s.bocaMalha); AN.idle.setEffectiveWeight(0); }
    s.papoBase = papo.scale.clone(); papo.scale.setScalar(0.0001); s.bocaBase = s.bocaMalha.scale.clone(); s.bocaMalha.scale.y = 0.0001;
  }
  s.coaxoT = -9; s.tt = 0; s.inclV = 0; s.ladoV = 0; s.olhar = 0; s.olharAlvo = 0; s.ocio = 0; s.proxOcio = 3; s.ajeita = 0;
  s.coaxar = () => { s.coaxoT = s.tt; s.sqv -= 1.5; };
  s.chapeusFeitos = {};   // chapéus montados por código (fantasias.js), presos na cabeça
  s.vestir = (qual) => {
    for (const [k, nomes] of Object.entries(CHAPEUS)) for (const n of nomes) for (const m of partes[n] ?? []) m.visible = k === qual;
    for (const [k, o] of Object.entries(s.chapeusFeitos)) o.visible = k === qual;
    s.chapeu = qual;
  };
  s.vestir('quepe');
  s.mochila = montarMochila(raiz, corpo, partes);
  s.deitado = 0; s.puxa = 0;   // rede (0 em pé … 1 de barriga para cima) e força do peixe na vara (0 a 1)
  /** prende um acessório na cabeça, assentado onde o quepe assenta (medido na pose de agora); x, y, z = ajuste a partir dali */
  // corpo orgânico: molas da cabeça (tombo), da espinha, do recuo do quadril e do boné; ver animarJa
  const ORG = { qV: 0, esp: 0, espV: 0, rec: 0, recV: 0, tomba: 0, tombaV: 0, olha: 0, vyAnt: 0, est: 'chao', r: 0, ab: 0, pe: 0, rema: 0, tr: [0, 0, 0], bone: [0, 0, 0], boneV: [0, 0, 0] }; s.org = ORG;
  /** mola em passos curtos: [x, v] */
  const molar = (x, v, alvo, k, c, dt) => { const n = Math.max(1, Math.ceil(dt / 0.005)), h = dt / n; for (let i = 0; i < n; i++) { v += (k * (alvo - x) - c * v) * h; x += v * h; } return [x, v]; };
  // o boné ganha um osso filho da cabeça: as malhas dele seguem esse osso, que balança por mola (as peças são rígidas, todas na cabeça)
  const osBone = new THREE.Bone(); let casaBone = null;
  function montarBone() {
    const cab = s.osso('Head'); if (!cab) return; const b = s.baseCabeca(); corpo.updateMatrixWorld(true); osBone.position.set(...b); corpo.add(osBone); corpo.updateMatrixWorld(true); cab.attach(osBone); osBone.updateMatrixWorld(true);
    casaBone = { p: osBone.position.clone(), q: osBone.quaternion.clone(), e: osBone.scale.clone() };
    const m = new THREE.Matrix4().copy(osBone.matrixWorld).invert();
    for (const n of ['Quepe', 'Aba', 'Distintivo']) for (const o of partes[n] ?? []) { if (!o.isSkinnedMesh) continue; o.skeleton.update(); const P = o.geometry.attributes.position, N = o.geometry.attributes.normal, L = new Float32Array(P.count * 3), v = new THREE.Vector3(); o.updateMatrixWorld(true);
      for (let i = 0; i < P.count; i++) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld).applyMatrix4(m); L.set([v.x, v.y, v.z], i * 3); }
      const g = o.geometry.clone(), si = new Uint16Array(P.count * 4), sw = new Float32Array(P.count * 4); for (let i = 0; i < P.count; i++) sw[i * 4] = 1; g.setAttribute('position', new THREE.BufferAttribute(L, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); if (N) g.computeVertexNormals(); g.boundingSphere = g.boundingBox = null;
      o.geometry = g; o.bind(new THREE.Skeleton([osBone], [new THREE.Matrix4()]), new THREE.Matrix4()); }
  }
  s.osso = (nome) => { let h = null; raiz.traverse((b) => { if (b.isBone && b.name === nome) h = b; }); return h; };
  s.partes = partes; s.encena = null; s.gesto = null;   // encena: as ferramentas que gravam o sapo para o site mexem nos ossos aqui, depois da pose pronta; devolve as patas soltas do chão
    // gesto: jeito próprio de pular e de ficar parado das skins míticas (só desenho, chamado em animar)
  s.baseCabeca = () => {
    corpo.updateMatrixWorld(true); const cx = new THREE.Box3(), v = new THREE.Vector3(), inv = corpo.matrixWorld.clone().invert();
    for (const m of partes.Quepe ?? []) { m.skeleton?.update(); const n = m.geometry.attributes.position.count; for (let i = 0; i < n; i++) cx.expandByPoint(m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); }
    return [(cx.min.x + cx.max.x) / 2, cx.min.y, (cx.min.z + cx.max.z) / 2];
  };
  s.naCabeca = (o, x = 0, y = 0, z = 0) => { const b = s.baseCabeca(); corpo.add(o); o.position.set(b[0] + x, b[1] + y, b[2] + z); corpo.updateMatrixWorld(true); s.osso('Head')?.attach(o); contornar(o); };

  /** prende um enfeite num osso (ou, sem osso, no corpo que amassa e estica), na posição x, y, z do corpo na pose de agora */
  s.prender = (o, osso, x, y, z) => { let h = null; if (osso) raiz.traverse((b) => { if (b.isBone && b.name === osso) h = b; }); corpo.add(o); o.position.set(x, y, z); corpo.updateMatrixWorld(true); (h ?? pivo).attach(o); o.base = o.rotation.clone(); o.e = o.scale.clone(); contornar(o); };

  montarBone(); contornar(corpo);
  const soltarDaLama = () => { s.atolado = false; s.passosLama = s.meioPasso = 0; };
  const preso = (c) => { s.puloPendente = null; s.ladoV += (s.puxa = -(s.puxa ?? 1)) * 2.2; s.sqv += 2; s.eventos.push({ tipo: 'preso', carga: c }); return false; };   // atolado: puxa as patas e não sai
  // monta um pulo: altura h e distância d (m) na direção (dirX, dirZ); a velocidade sai da física (g fixa)
  function prepararPulo(dirX, dirZ, h, d, alto, tipo = null) {
    if (s.naLama) {   // a lama segura as pernas: pulo murcho, que conta como um passo; bem carregado, arranca o sapo dela
      if (s.arranca) { d *= 0.7; soltarDaLama(); } else { h *= 0.32; d *= 0.35; if (alto) s.passosLama++; }
    }
    s.arranca = false;
    d *= (s.fomeFator ?? 1) * (s.capimFator ?? 1) * (s.puloFator ?? 1);   // com fome, pulos mais curtos (é só comer um inseto)
    if (!alto && !tipo) { const v = 0.92 + Math.random() * 0.16; h *= v; d *= 0.96 + Math.random() * 0.08; }   // pulinhos nunca iguais: bicho, não metrônomo
    const vy = Math.sqrt(2 * G * h), T = tempoNoAr(h);
    s.estado = 'agacha'; s.ocio = 0; s.t = 0; s.alto = alto; s.tipoPulo = tipo; s.miudo = null; s.pvy = vy; s.pvx = dirX * d / T; s.pvz = dirZ * d / T;
    if (Math.hypot(dirX, dirZ) > 0.05) s.rumoAlvo = Math.atan2(dirX, dirZ);
    s.sqv += alto ? 1.4 : 0.9; s.sqAlvo = alto ? 0.36 : 0.22;   // antecipação: amassa agachando (a mola chega a ~metade disso antes do impulso)
  }
  // ── parede: grudar, mirar a pedra da frente e pular guiado até ela ──
  const SOBE_PAREDE = 1.0, G2 = G * G_QUEDA;
  const tempoTopo = (vy) => vy / G + Math.sqrt(2 * 0.4 / G2);
  /** onde o pulo de parede vai dar: o topo da própria pedra (se está logo ali), a pedra da frente 1 m mais alto, ou em cima dela.
   *  O dedo só inclina a mira; sem nada ao alcance devolve null (pulo solto, como sempre foi) */
  function alvoDaParede(g, ex = 0, ez = 0) {
    const col = mundoAtual?.col; if (!col) return null;
    const topo = g.solido?.topo ?? 99, monta = (o, T, vy) => ({ ...o, T, vy });
    const emCima = (x, z, y) => { const vy = Math.sqrt(2 * G * (Math.max(0, y - s.y) + 0.4)); return monta({ x, z, y, emCima: true, nx: g.nx, nz: g.nz }, tempoTopo(vy), vy); };
    if (topo - s.y < 1.0) { const r = Math.min(0.75, g.solido.r + 0.1), x = s.x - g.nx * (RAIO + r * 0.7), z = s.z - g.nz * (RAIO + r * 0.7); return emCima(x, z, Math.max(topo, col.apoio(x, z, topo, 0, 0.6))); }
    let a0 = Math.atan2(g.nx, g.nz); const f = Math.hypot(ex, ez);
    if (f > 0.3 && (ex * g.nx + ez * g.nz) / f > 0.35) { let d = Math.atan2(ex, ez) - a0; a0 += Math.atan2(Math.sin(d), Math.cos(d)) * 0.6; }
    const y = s.y + SOBE_PAREDE;
    for (const da of [0, 0.25, -0.25, 0.5, -0.5]) for (let d = 0.6; d < 3.4; d += 0.15) {
      const x = s.x + Math.sin(a0 + da) * d, z = s.z + Math.cos(a0 + da) * d, r = col.empurrar(x, z, RAIO, y, DEGRAU, ALTURA_CORPO);
      if (r.bateu) { if (!GRUDA.has(r.solido.tipo) || r.nx * g.nx + r.nz * g.nz > 0.3) break; const T = THREE.MathUtils.clamp(d / 4.2, 0.3, 0.62); return monta({ x: r.x - r.nx * 0.04, z: r.z - r.nz * 0.04, y, nx: r.nx, nz: r.nz }, T, SOBE_PAREDE / T + G * T / 2); }
      const ap = d > 0.75 ? col.apoio(x, z, y, 0) : -Infinity; if (ap > s.y + 0.1) return emCima(x + Math.sin(a0 + da) * 0.15, z + Math.cos(a0 + da) * 0.15, ap);
    }
    return null;
  }
  /** pontos do arco (mundo) a partir de uma velocidade: até bater no chão ou até o tempo acabar */
  function arco(vx, vy, vz, T) {
    const pts = [], h = T ? T / 12 : 0.045; let x = s.x, y = s.y, z = s.z;
    for (let k = 0; k < (T ? 12 : 40); k++) {
      for (let i = 0; i < 3; i++) { vy -= (vy < 0 ? G2 : G) * h / 3; x += vx * h / 3; y += vy * h / 3; z += vz * h / 3; }
      if (!T) { const c = chaoEm(x, z, y); if (y <= c) { pts.push({ x, y: c, z }); break; } }
      pts.push({ x, y, z });
    }
    return pts;
  }
  /** a linha pontilhada que mostra até onde o pulo vai (grudado na pedra ou carregando o mega pulo) */
  let previaT = 0;
  function atualizarPrevia(dt, e) {
    const gr = s.grudado, carrega = s.carga !== null && s.carga > 0.22 && !s.atolado;
    if (!gr && !carrega) { s.previa = null; previaT = 0; return; }
    if ((previaT -= dt) > 0) return; previaT = 0.06;
    if (gr) { const a = gr.t > 0.05 ? alvoDaParede(gr, e.x, e.z) : null; s.previa = a ? { pts: arco((a.x - s.x) / a.T, a.vy, (a.z - s.z) / a.T, a.T), fim: a, parede: !a.emCima, pode: s.stamina >= CUSTO.parede } : null; return; }
    const forca = e.f > 0.05 ? e.f : 0.3, dx = e.f > 0.05 ? e.x / e.f : Math.sin(s.rumo), dz = e.f > 0.05 ? e.z / e.f : Math.cos(s.rumo), { h, d } = medidasDaCarga(s.carga, forca);
    const T = tempoNoAr(h), k = d * (s.fomeFator ?? 1) * (s.capimFator ?? 1) * (s.puloFator ?? 1) / T, pts = arco(dx * k, Math.sqrt(2 * G * h), dz * k); s.previa = { pts, fim: pts[pts.length - 1], pode: true };
  }
  function medidasDaCarga(c, forca) {
    const k = (c - 0.22) / 0.78, n = s.nivelPulo - 1, h0 = PULO_ALTO.h + n * 0.2, d0 = PULO_ALTO.dist + n * 0.25;
    return { k, h: h0 + (MEGA.h * s.megaFator - h0) * k, d: (d0 + (MEGA.dist * s.megaFator - d0) * k) * Math.max(0.12, forca) };
  }
  // ── queda alta ──
  const limite = () => s.limiteQueda ?? QUEDA;
  /** quantos metros ele vai cair a partir do ponto mais alto deste pulo (água não conta: cai nadando) */
  function quedaPrevista() {
    if (mundoAtual.agua.profundidade(s.x, s.z) > AGUA_ENTRA) return 0;
    return Math.max(s.yTopo, s.y + Math.max(0, s.vy) ** 2 / (2 * G)) - chaoEm(s.x, s.z, s.y);
  }
  /** segundos até encostar no chão, no arco em que ele está */
  const ateOChao = () => { const h = Math.max(0, s.y - chaoEm(s.x, s.z, s.y)), sobe = Math.max(0, s.vy) / G; return s.vy > 0 ? sobe + Math.sqrt(2 * (h + s.vy * s.vy / (2 * G)) / G2) : (s.vy + Math.sqrt(s.vy * s.vy + 2 * G2 * h)) / G2; };
  // a cambalhota é planejada na hora: voltas inteiras que cabem no tempo de queda, devagar no começo e no fim
  const enrolar = () => { s.rola = 9; s.giroU = 0; s.voltas = Math.max(1, Math.round((ateOChao() - 0.1) / 0.85)); s.sqv -= 2; s.inclV -= 3; s.eventos.push({ tipo: 'enrola' }); return true; };
  const podePular = () => s.nadando || s.estado === 'chao' || s.estado === 'pouso' || (s.estado === 'agacha' && !s.alto) || (s.estado === 'ar' && ((s.coiote > 0 && !s.alto) || !!s.miudo));   // no ar de um saltinho do andar: pula na hora
  function puloDeParede() {
    if (s.grudado) {
      // antecipação: encolhe na pedra um instante e aí dispara (ver o ramo do grudado)
      if (s.stamina < CUSTO.parede) { s.eventos.push({ tipo: 'semFolego' }); return true; }
      s.grudado.prep ??= 0.07; return true;
    }
    if (!(((s.estado === 'ar' && s.parede && s.parede.t > 0 && !s.guiado) || s.estado === 'escala') && s.stamina >= CUSTO.parede)) return false;
    s.stamina -= CUSTO.parede; s.descanso = 0.6; autorizarImpulso();
    const n = s.estado === 'escala' ? { nx: Math.sin(s.angulo), nz: Math.cos(s.angulo) } : s.parede;
    s.estado = 'ar'; s.t = 0; s.alto = true; s.vx = n.nx * PAREDE.vh; s.vz = n.nz * PAREDE.vh; s.vy = s.vy0 = PAREDE.vy;
    s.rumo = s.rumoAlvo = Math.atan2(n.nx, n.nz); s.parede = null; s.arv = null; s.sqv -= 4; s.coiote = 0; s.grudado = null; s.descolou = 0.18;
    s.eventos.push({ tipo: 'parede' }); s.puloPendente = null; return true;
  }
  /** pulo alto do botão (toque rápido); dir = direção do dedo (forca 0: pula no lugar, pra cima) */
  // funciona andando: no chão/agachado pula na hora; no meio de um pulinho fica guardado e sai no pouso
  s.pular = (dirX, dirZ, forca) => {
    if (s.perigo && !s.grudado) return enrolar();   // caindo de alto, o botão é sempre a cambalhota
    if (puloDeParede()) return true;
    if (podePular()) {
      if (s.atolado) return preso(0);
      if (s.nadando) { s.nadando = false; s.sy = s.y; }
      if (s.stamina < CUSTO.pulo) { s.eventos.push({ tipo: 'semFolego' }); s.puloPendente = null; return false; }
      s.stamina -= CUSTO.pulo; s.descanso = 0.5; s.coiote = 0;
      const n = s.nivelPulo - 1;
      prepararPulo(dirX, dirZ, PULO_ALTO.h + n * 0.2, (PULO_ALTO.dist + n * 0.25) * Math.max(0.15, forca), true);
      s.puloPendente = null; return true;
    }
    if (s.estado === 'ar' && !s.guiado && !(s.rola > 0) && s.t > 0.12 && quedaPrevista() > limite() * 0.85) return enrolar();   // até subindo: se a queda vai ser alta, o toque já prepara a cambalhota
    s.puloPendente = { dirX, dirZ, forca, t: 0.3 }; return false;
  };
  // mega pulo: segurando o botão o sapo agacha fundo e treme; soltando, sai um pulo enorme. Carga cheia gasta 4 gomos
  // (a barra inicial inteira); carga parcial gasta proporcional. Sem fôlego, a carga para onde der.
  s.segurar = () => {
    if ((s.estado === 'ar' && !s.miudo) || s.estado === 'escala') return s.pular(Math.sin(s.rumo), Math.cos(s.rumo), 0.3);
    if (!podePular() || s.nadando) return false;
    if (s.stamina < CUSTO.pulo) { s.eventos.push({ tipo: 'semFolego' }); return false; }
    s.carga = 0; s.estado = 'chao'; s.vx *= 0.3; s.vz *= 0.3; return true;
  };
  s.soltar = (dirX, dirZ, forca) => {
    if (s.carga === null) return;
    const c = s.carga; s.carga = null;
    if (s.atolado && c < mundoAtual.lama.saida) { preso(c); return; }
    if (c < 0.22) { s.pular(dirX, dirZ, forca); return; }
    if (s.naLama && c >= mundoAtual.lama.saida) { s.arranca = true; s.eventos.push({ tipo: 'arranca' }); }
    const { k, h, d } = medidasDaCarga(c, forca), custo = CUSTO.pulo + (CUSTO.mega - CUSTO.pulo) * k;
    s.stamina = Math.max(0, s.stamina - custo); s.descanso = 1.0;
    prepararPulo(dirX, dirZ, h, d, true, k > 0.95 ? 'mega' : 'carregado');
    s.t = T_AGACHA_ALTO;   // já está agachado: sai na hora
    s.eventos.push({ tipo: 'mega', forca: k });
  };
  // carga máxima que o fôlego atual permite (0 a 1)
  const cargaMax = () => Math.min(1, 0.22 + 0.78 * Math.max(0, (s.stamina - CUSTO.pulo) / (CUSTO.mega - CUSTO.pulo)));

  let mundoAtual = null;
  const temLama = (x, z) => !!mundoAtual.lama && mundoAtual.lama.em(x, z);   // no Pântano há lama e há água: cada canto é de uma
  const chaoEm = (x, z, yPe, degrau = DEGRAU) => {
    const { col, lirios = [] } = mundoAtual;
    let g = altura(x, z); if (temLama(x, z)) g = Math.max(g, mundoAtual.lama.nivel - s.fundoLama);
    if (col) g = Math.max(g, col.apoio(x, z, yPe, RAIO * 2.2, degrau));
    for (const l of lirios) if (l.visivel && Math.hypot(x - l.x, z - l.z) < l.r && yPe >= l.y - 0.4) g = Math.max(g, l.y + 0.03);
    return g;
  };
  s.pisoEm = chaoEm;   // a luz do alvo nasce no mesmo chão em que o sapo pisa
  // ── chão das patas (só imagem: a física acima não usa) ──
  // altura do chão DESENHADO sob um ponto: a malha do terreno (não a curva de altura()) e o topo de pedra, toco, raiz…
  const ALCANCE = [0.2, 0.24];   // quanto uma pata alcança abaixo e acima do plano do corpo (m)
  const soloEm = (x, z, y) => {
    const { col, lirios = [] } = mundoAtual ?? {}; if (!col?.sobPata) return y;   // estúdio: chão liso
    let g = Math.max(alturaMalha(x, z), col.sobPata(x, z, y)); if (temLama(x, z)) g = Math.max(g, mundoAtual.lama.nivel - s.fundoLama);
    for (const l of lirios) if (l.visivel && Math.hypot(x - l.x, z - l.z) < l.r && y >= l.y - 0.4) g = Math.max(g, l.y + 0.03);
    return g;
  };
  const baseY = () => (s.estado === 'ar' ? s.chaoY ?? s.y : s.y);
  /** o plano do corpo (corpo-local y = 0) na vertical de (x, z) */
  const planoY = (x, z) => corpo.position.y - (_np.x * (x - corpo.position.x) + _np.z * (z - corpo.position.z)) / _np.y;
  const _np = new THREE.Vector3(0, 1, 0); s.assento = { px: 0, pz: 0, dy: 0, perto: 0, sobe: 0 };
  /** mola de segunda ordem sem balanço: sai e chega com velocidade zero (a de primeira ordem dava um tranco na partida) */
  function mola2(m, n, alvo, w, dt) {
    if (m[n] === undefined || !(dt > 0)) { m[n] = alvo; m[n + 'V'] = 0; return alvo; }
    const d = m[n] - alvo, v = m[n + 'V'] ?? 0, t = (v + w * d) * dt, e = Math.exp(-w * dt); m[n + 'V'] = (v - w * t) * e; return (m[n] = alvo + (d + t) * e);
  }
  /** o chão sob uma pata, já contando com o degrau que vem logo à frente dela (a pata sobe antes de encostar nele) */
  const ADIANTE = 0.07;
  function erguer(v, m, folga, dt) {
    const x = v.x + s.vx * ADIANTE, z = v.z + s.vz * ADIANTE, quer = Math.max(0, pisoEm(x, z) + folga - v.y, pisoEm(v.x, v.z) + folga - v.y);
    // a pose que chega já pode trazer a subida de antes (pata que soltou a trava, corpo que agarrou a margem): o que ela subiu
    // sozinha sai da mola, senão a mesma subida conta duas vezes e a pata salta acima do chão (era o tranco na saída da lagoa)
    const veio = v.y - (m.y0 ?? v.y); m.y0 = v.y; if (veio > 0 && m.l > quer) m.l = Math.max(quer, m.l - veio);
    v.y = Math.max(v.y + mola2(m, 'l', quer, 30, dt), pisoEm(v.x, v.z) + folga - 0.12 - s.assento.sobe);   // atraso da mola: no máximo 12 cm dentro da beirada, mais o que o corpo ainda está subindo
  }
  /** o mesmo plano encostado no chão: no ar, desce até onde o sapo vai pousar (senão a pata "acha" o chão antes da hora) */
  const planoChao = (x, z) => planoY(x, z) + s.assento.sobe - (s.estado === 'ar' ? Math.max(0, corpo.position.y - baseY() - s.assento.dy) : 0);
  /** põe um ponto de apoio (mundo) no chão que se vê, mantendo a folga dele sobre o plano do corpo. Se ali é buraco ou
   *  parede (beirada de pedra, barranco), a pata vem para mais perto do corpo até achar onde pisar. m guarda o recuo (u) e
   *  a altura (dy) de cada pata, que andam com mola: trocar de apoio é um passinho, não um salto */
  function pisar(v, m, dt) {
    const x0 = v.x, z0 = v.z, b = baseY(), forca = s.assento.perto;
    // para onde a pata recua: o corpo, ou (corpo passando da beirada) o meio da pedra que segura o sapo
    let cx = s.x, cz = s.z; const q = soloEm(cx, cz, b) < b - ALCANCE[0] ? mundoAtual?.col?.qualApoio?.(cx, cz, b) : null; if (q) { cx += (q.x - cx) * 0.6; cz += (q.z - cz) * 0.6; }
    const erro = (u) => { const x = cx + (x0 - cx) * u, z = cz + (z0 - cz) * u; return soloEm(x, z, b) - planoChao(x, z); }, serve = (d) => d >= -ALCANCE[0] && d <= ALCANCE[1];
    let u = 1; if (forca > 0) { let n = 0; while (n <= 6 && !serve(erro(1 - n * 0.13))) n++; if (n <= 6) u = 1 - n * 0.13; }
    mola2(m, 'u', u, 22, dt);
    const d = erro(m.u); mola2(m, 'dy', (serve(d) ? d * forca : 0) + s.assento.sobe * forca, 22, dt);
    const folga = v.y - planoY(x0, z0), x = cx + (x0 - cx) * m.u, z = cz + (z0 - cz) * m.u; v.set(x, planoY(x, z) + folga + m.dy, z);
  }
  /** altura do chão sob um ponto, só se estiver ao alcance; senão o plano do corpo encostado no chão */
  function pisoEm(x, z) { const p = planoChao(x, z), g = soloEm(x, z, baseY()); return g >= p - ALCANCE[0] && g <= p + ALCANCE[1] ? g : p - (g < p ? ALCANCE[0] : 0); }
  // inclinação do chão embaixo do corpo: quatro pontos em cruz; o corpo tomba junto com a ladeira (com mola, sem degrau)
  const _apoio = (a, b) => { const c = Math.cos(MA.r), n = Math.sin(MA.r), y = baseY(), h = soloEm(MA.x + a * c + b * n, MA.z - a * n + b * c, y) - y; return h < -0.3 || h > 0.36 ? null : h; };
  function assentar(dt) {
    const solto = s.nadando || s.estado === 'escala' || s.estado === 'banho' || s.grudado || s.rolando > 0 || s.rola > 0;
    const perto = solto ? 0 : s.estado === 'ar' && !MA.on ? 1 - THREE.MathUtils.smoothstep(s.y - (s.chaoY ?? s.y), 0.04, 0.5) : 1;
    let px = 0, pz = 0, dy = 0;
    if (!solto && perto < 0.8 && mundoAtual?.ingreme) {   // na Serra o morro continua embaixo do pulinho: o corpo vai no ar com a mesma inclinação, em vez de se endireitar e tombar de novo a cada pouso
      const c = Math.cos(MA.r), n = Math.sin(MA.r), h = (a, b) => altura(MA.x + a * c + b * n, MA.z - a * n + b * c), L = THREE.MathUtils.clamp, alto = 0.8 * (1 - THREE.MathUtils.smoothstep(s.y - altura(s.x, s.z), 0.8, 2.4)), f = h(0, -0.27) - h(0, 0.27), l = h(0.24, 0) - h(-0.24, 0);
      if (Math.abs(f) < 0.6 && Math.abs(l) < 0.55) { px = L(Math.atan2(f, 0.54), -0.5, 0.5) * alto; pz = L(Math.atan2(l, 0.48), -0.4, 0.4) * alto; }
    } else if (perto > 0) {
      const c = _apoio(0, 0) ?? 0, f = _apoio(0, 0.27) ?? c, t = _apoio(0, -0.27) ?? c, e = _apoio(0.24, 0) ?? c, d = _apoio(-0.24, 0) ?? c, L = THREE.MathUtils.clamp;
      px = L(Math.atan2(t - f, 0.54), -0.5, 0.5) * perto; pz = L(Math.atan2(e - d, 0.48), -0.4, 0.4) * perto;
      dy = L(Math.max(c, (f + t + e + d + 2 * c) / 6), -0.12, 0.12) * perto;
    }
    const A = s.assento, k = dt > 0 ? 1 - Math.exp(-dt * 14) : 1;
    A.perto += (perto - A.perto) * (dt > 0 ? 1 - Math.exp(-dt * 24) : 1); A.px += (px - A.px) * k; A.pz += (pz - A.pz) * k; A.dy += (dy - A.dy) * k;
    // subiu um degrau de uma vez (agarrou a beirada, pisou no patamar): o corpo desenhado leva uns quadros para chegar lá
    const pulou = s.y - (s.yDes ?? s.y); s.yDes = s.y; A.sobe *= dt > 0 ? Math.exp(-dt * 20) : 0;
    if (dt > 0 && !solto && !MA.on && s.estado !== 'ar' && pulou > 0.05 && pulou < 0.8) A.sobe = Math.min(0.6, A.sobe + pulou);
  }
  // anda (x, z) com o corpo nos pés yPe: degrau baixo sobe, barranco/objeto alto barra e o sapo desliza junto.
  // No ar (descendo ou perto do alto do pulo) o degrau vira BORDA: a borda até 0,62 m acima dos pés não empurra,
  // e o pouso logo em seguida sobe o sapo para cima dela (agarrar a beirada, como gato).
  function mover(dx, dz, yPe, agua, degrau = DEGRAU) {
    const rocha = mundoAtual.ingreme;   // só na serra: na rocha lisa e íngreme não dá para agarrar a beirada nem pular de parede
    const tenta = (nx, nz) => (chaoEm(nx, nz, yPe, degrau) <= yPe + degrau && !(rocha && altura(nx, nz) > yPe + 0.02 && rocha(nx, nz, yPe))) || (agua.superficie(nx, nz) > yPe - 0.1 && agua.profundidade(nx, nz) > AGUA_ENTRA);
    let nx = s.x + dx, nz = s.z + dz;
    if (!tenta(nx, nz)) {
      // barranco: guarda a parede (normal para fora do morro) para o pulo de parede
      const gx = altura(nx + 0.2, nz) - altura(nx - 0.2, nz), gz = altura(nx, nz + 0.2) - altura(nx, nz - 0.2), gl = Math.hypot(gx, gz) || 1;
      if (!rocha) s.parede = { nx: -gx / gl, nz: -gz / gl, t: 0.3, solido: null };
      if (tenta(nx, s.z)) { nz = s.z; s.vz *= 0.5; } else if (tenta(s.x, nz)) { nx = s.x; s.vx *= 0.5; } else { nx = s.x; nz = s.z; s.vx *= 0.3; s.vz *= 0.3; }
    }
    const { col } = mundoAtual;
    if (col) {
      const r = col.empurrar(nx, nz, RAIO, yPe, degrau, ALTURA_CORPO);
      if (r.bateu) { nx = r.x; nz = r.z; s.parede = { nx: r.nx, nz: r.nz, t: 0.3, solido: r.solido }; const vn = s.vx * r.nx + s.vz * r.nz; if (vn < 0) { s.vx -= vn * r.nx; s.vz -= vn * r.nz; } }
    }
    s.x = nx; s.z = nz;
  }
  // tronco ao alcance: o mais perto encostado no sapo, na altura do corpo
  function troncoPerto() {
    const col = mundoAtual?.col; if (!col) return null;
    let m = null, md = 1e9;
    for (const o of col.todos) {
      if (o.tipo !== 'arvore' || s.y < o.base - 0.2 || s.y > o.topo - 0.5) continue;
      const d = Math.hypot(s.x - o.x, s.z - o.z) - o.r - RAIO;
      if (d < 0.16 && d < md) { md = d; m = o; }
    }
    return m;
  }

  let passoN = 0;   // conta os passos: diz se ele pisava na folha ou no tronco no passo anterior
  s.atualizar = (dt, entrada, mundo) => {
    mundoAtual = mundo; passoN++;
    const { agua, cogumelos, lirios = [] } = mundo;
    s.t += dt;
    // fôlego: volta quando ele descansa no chão (ou boiando); escalar gasta aos poucos
    if (s.descanso > 0) s.descanso -= dt;
    else if (s.estado !== 'ar' && s.estado !== 'escala' && (s.carga === null || s.atolado)) s.stamina = Math.min(s.folegoMax, s.stamina + dt * 40 * s.regen);
    if (s.estado === 'escala') { s.stamina = Math.max(0, s.stamina - dt * 9); s.descanso = 0.5; if (s.stamina <= 0) { s.estado = 'ar'; s.vy = s.vy0 = 1; s.vx = Math.sin(s.angulo) * 1.5; s.vz = Math.cos(s.angulo) * 1.5; s.arv = null; s.soltou = 1; s.eventos.push({ tipo: 'semFolego' }); } }
    // tonto depois de uma queda alta sem rolar: fica parado um instante, com estrelinhas (nunca se machuca)
    if (s.tonto > 0) { s.tonto -= dt; entrada = { x: 0, z: 0, f: 0 }; s.carga = null; }
    if (s.calmo > 0) { s.calmo -= dt; entrada = { x: 0, z: 0, f: 0 }; }   // chegando na copa: assenta antes de obedecer o dedo de novo
    if (s.rola > 0) s.rola -= dt;
    if (mundo.lama) {
      // lama grossa: não se nada. Ele anda pesado e afunda um pouco a cada passo (dois saltinhos da física = um passo que
      // se vê); no último passo atola: vira para mirar, mas só sai com o mega pulo carregado até lama.saida
      const L = mundo.lama, firme = s.estado !== 'ar' && s.sobre == null;
      s.naLama = L.em(s.x, s.z) && altura(s.x, s.z) < L.nivel - 0.06 && (firme ? s.sy < L.nivel + 0.04 : s.naLama && s.estado === 'ar' && !!s.miudo);   // no meio do saltinho ele continua na lama
      if (s.naLama) {
        if (!s.atolado && s.passosLama >= L.passos) { s.atolado = true; s.vx = s.vz = 0; s.eventos.push({ tipo: 'atolou' }); }
        const teto = s.atolado ? 0.1 : 0.3; if (entrada.f > teto) { const k = teto / entrada.f; entrada = { x: entrada.x * k, z: entrada.z * k, f: teto }; }
      } else if (s.estado !== 'ar') soltarDaLama();
      s.afundado += ((s.naLama ? Math.min(1, s.passosLama / L.passos) : 0) - s.afundado) * (1 - Math.exp(-dt * 5));
      s.fundoLama = 0.1 + 0.2 * s.afundado - (s.atolado ? 0.12 * (s.carga ?? 0) : 0);   // carregando o pulo ele força para cima: nunca some na lama
    } else { s.naLama = false; s.atolado = false; s.passosLama = 0; }
    if (s.nadando || s.estado === 'escala' || s.grudado) s.miudo = null;
    s.andando = !!s.miudo;
    if (s.coiote > 0) s.coiote -= dt;
    if (s.estado !== 'ar') s.yTopo = s.y; else s.yTopo = Math.max(s.yTopo, s.y);
    if (s.puloPendente && s.estado !== 'ar' && s.estado !== 'agacha' && (s.puloPendente.t -= dt) <= 0) s.puloPendente = null;
    if (s.parede && (s.parede.t -= dt) <= 0) s.parede = null;
    if (s.descolou > 0) s.descolou -= dt;
    if (s.estado !== 'ar') s.grudado = s.guiado = null;
    if (s.soltou > 0) s.soltou -= dt;
    // agarrar o tronco: encostado na árvore (no chão ou no ar) com o dedo empurrando para ela
    if (!s.nadando && s.estado !== 'escala' && !(s.soltou > 0) && entrada.f > 0.3 && s.carga === null) {
      const arv = troncoPerto();
      const para = arv ? (entrada.x * (arv.x - s.x) + entrada.z * (arv.z - s.z)) / (entrada.f * (Math.hypot(arv.x - s.x, arv.z - s.z) || 1)) : 0;
      if (arv && para > 0.5) {
        if (!s.ventosas) { if (!(s.avisoVentosa > 0)) { s.eventos.push({ tipo: 'semVentosa' }); s.avisoVentosa = 4; } }
        else {
          s.agarra = (s.agarra ?? 0) + dt;
          if (s.agarra > (s.estado === 'ar' ? 0.02 : 0.1)) { s.estado = 'escala'; s.arv = arv; s.angulo = Math.atan2(s.x - arv.x, s.z - arv.z); s.vx = s.vz = s.vy = 0; s.agarra = 0; s.subida = 0; s.eventos.push({ tipo: 'agarra' }); }
        }
      } else s.agarra = 0;
    } else s.agarra = 0;
    if (s.avisoVentosa > 0) s.avisoVentosa -= dt;
    const vel = Math.hypot(s.vx, s.vz);
    // rumo: o corpo vira suave para onde está indo (ou para onde o dedo aponta, se ainda está parado)
    if (s.guiado) s.rumoAlvo = s.guiado.rumo;
    else if (s.estado === 'ar' && vel > 0.3) s.rumoAlvo = Math.atan2(s.vx, s.vz);
    else if (entrada.f > 0.05) s.rumoAlvo = Math.atan2(entrada.x, entrada.z);
    // num quadro longo (engasgo) o corpo não vira de uma vez: o giro conta no máximo 1/30 s por quadro
    if (s.rumoAlvo !== undefined) { let d = s.rumoAlvo - s.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); s.rumo += d * (1 - Math.exp(-Math.min(dt, 1 / 30) * ((s.estado === 'agacha' && !s.miudo) || s.carga !== null || s.guiado ? 13 : s.estado === 'ar' ? 5 : 7.5))); }

    if (s.estado === 'escala') {
      // subindo o tronco: empurrar para a árvore sobe, puxar desce, de lado dá a volta no tronco
      const a = s.arv, rx = Math.sin(s.angulo), rz = Math.cos(s.angulo), rr = a.r + RAIO * 0.7;
      const sobe = entrada.f > 0.05 ? -(entrada.x * rx + entrada.z * rz) : 0, lado = entrada.f > 0.05 ? (entrada.x * rz - entrada.z * rx) : 0;
      // outro sólido encostado no tronco (moita, pedra) não deixa passar: tenta só subir, senão fica parado
      const livre = (ang, y) => { const x = a.x + Math.sin(ang) * rr, z = a.z + Math.cos(ang) * rr;
        return !(mundoAtual?.col?.todos ?? []).some((o) => o !== a && !o.soApoio && o.topo - o.base > 0.3 && y + 0.5 > o.base && y < o.topo && Math.abs(x - o.x) < 3 && Math.hypot(x - o.x, z - o.z) < o.r + RAIO * 0.8); };
      let ang = s.angulo + lado * 2.0 * dt / rr, ny = s.y + sobe * 2.5 * dt;
      if (!livre(ang, ny)) { ang = s.angulo; if (!livre(ang, ny)) ny = s.y; }
      s.preso = ang === s.angulo && ny === s.y && entrada.f > 0.3 ? (s.preso ?? 0) + dt : 0;
      if (s.preso > 0.4) {
        // sem caminho pelo tronco: solta e cai para longe da árvore
        s.estado = 'ar'; s.t = 0; s.alto = false; s.vy = s.vy0 = 1.5; s.vx = Math.sin(s.angulo) * 2; s.vz = Math.cos(s.angulo) * 2; s.arv = null; s.preso = 0; s.soltou = 1.2;
        s.eventos.push({ tipo: 'pulo', alto: false });
      }
      if (s.estado === 'escala') {
        s.y = ny; s.angulo = ang; s.subida = (s.subida ?? 0) + Math.abs(sobe) * dt * 2.6 + Math.abs(lado) * dt * 1.5;
        s.x = a.x + Math.sin(s.angulo) * rr; s.z = a.z + Math.cos(s.angulo) * rr;
        s.rumo = s.rumoAlvo = Math.atan2(-Math.sin(s.angulo), -Math.cos(s.angulo));
        const chao = altura(s.x, s.z);
        if (s.y <= chao && sobe < 0) { s.y = s.sy = chao; s.estado = 'chao'; s.arv = null; s.soltou = 0.5; }
        else if (s.y >= a.topo - 0.25) {
          // chegou lá em cima: um pulinho calculado que cai em cima da copa, perto do meio (nunca erra)
          const copa = (mundoAtual.col.todos.find((o) => o.tipo === 'copa' && Math.abs(o.x - a.x) < 0.01 && Math.abs(o.z - a.z) < 0.01));
          const yAlvo = copa ? copa.topo : a.topo, h = Math.max(0.3, yAlvo - s.y + 0.35), vy = Math.sqrt(2 * G * h);
          const T = vy / G + Math.sqrt(2 * 0.35 / (G * G_QUEDA)), dx = a.x - s.x, dz = a.z - s.z, dd = Math.hypot(dx, dz) || 1, ir = Math.max(0, dd - (copa ? copa.r * 0.25 : 0)) + (copa ? copa.r * 0.15 : 0);
          s.estado = 'ar'; s.t = 0; s.alto = false; s.vy = s.vy0 = vy; s.vx = dx / dd * ir / T; s.vz = dz / dd * ir / T; s.arv = null; s.soltou = 0.6; s.calmo = T + 0.35;
          s.eventos.push({ tipo: 'pulo', alto: false });
        }
      }
      s.sy = s.y;
    } else if (s.nadando) {
      // braçada por impulso (nado de peito): só o chute acelera; recolher e deslizar perdem velocidade no arrasto.
      // O arrasto é relativo à água, então a correnteza ainda leva o sapo.
      const v = agua.velocidade(s.x, s.z), nd = (s.nado ??= { fase: 'SWIM_GLIDE', t: 9, parado: 9 });
      const quer = entrada.f > 0.1;
      nd.t += dt; nd.parado = quer ? 0 : nd.parado + dt;
      if (nd.fase === 'SWIM_GLIDE' && nd.t >= NADO.SWIM_GLIDE && quer) { nd.fase = 'SWIM_GATHER'; nd.t = 0; }
      else if (nd.fase === 'SWIM_GATHER' && nd.t >= NADO.SWIM_GATHER) {
        nd.fase = 'SWIM_KICK'; nd.t = 0;
        // pico do impulso no 1º quadro do chute, na direção em que o corpo aponta (o rumo já segue o dedo)
        const imp = NADO_IMP[0] + NADO_IMP[1] * Math.min(1, entrada.f);
        s.vx += Math.sin(s.rumo) * imp; s.vz += Math.cos(s.rumo) * imp;
        const sp = Math.hypot(s.vx - v.x, s.vz - v.z); if (sp > NADO_MAX) { s.vx = v.x + (s.vx - v.x) * NADO_MAX / sp; s.vz = v.z + (s.vz - v.z) * NADO_MAX / sp; }
        s.sqv -= 1.5;   // o corpo estica no chute
        agua.perturbar(s.x, s.z, -0.05, 1); s.eventos.push({ tipo: 'bracada' });
      } else if (nd.fase === 'SWIM_KICK' && nd.t >= NADO.SWIM_KICK) { nd.fase = 'SWIM_GLIDE'; nd.t = 0; }
      const kd = Math.exp(-dt * NADO_ARRASTO[nd.fase]);
      s.vx = v.x * 0.9 + (s.vx - v.x * 0.9) * kd; s.vz = v.z * 0.9 + (s.vz - v.z * 0.9) * kd;
      mover(s.vx * dt, s.vz * dt, s.y - 0.3, agua, DEGRAU + 0.06);   // folga para o barranco não travar antes de chegar ao raso (AGUA_SAI)
      s.nivelAgua = agua.superficie(s.x, s.z); const alvoY = s.nivelAgua - 0.18;
      s.y += (alvoY - s.y) * (1 - Math.exp(-dt * 6));
      // de cara com um deque, tábua ou pedra baixa: insistindo nessa direção, ele sai da água sozinho num pulinho
      const cN = mundoAtual?.col, eN = entrada.f || 1, dN = entrada.x / eN, hN = entrada.z / eN, qx = s.x + dN * 0.65, qz = s.z + hN * 0.65, bordo = quer && cN ? cN.apoio(qx, qz, s.y, 0, 0.85) : -Infinity;
      // vitória-régia: não se atravessa nadando. Ela cede um pouco, segura o corpo e, insistindo, ele sobe
      const lv = lirios.find((q) => q.visivel && (!q.tronco || q.tronco.bosque || q.tronco.rio) && Math.hypot(s.x - q.x, s.z - q.z) < q.r + 0.3);
      if (lv) {
        const lx = s.x - lv.x, lz = s.z - lv.z, ld = Math.hypot(lx, lz) || 1, contra = quer && dN * lx + hN * lz < -0.3 * ld; s.x = lv.x + lx / ld * (lv.r + 0.3); s.z = lv.z + lz / ld * (lv.r + 0.3); lv.peso = Math.max(lv.peso, 0.25);
        s.naFolha = contra ? (s.naFolha ?? 0) + dt : 0;
        if (s.naFolha > 0.22) { s.naFolha = 0; s.nadando = false; s.sy = s.y; const k = Math.min(1.05, lv.r * 0.7 + 0.3); prepararPulo(-lx / ld, -lz / ld, lv.y - s.y + 0.4, k, true); s.daAgua = true; }
      } else s.naFolha = 0;
      s.noBordo = bordo > s.y + 0.32 ? (s.noBordo ?? 0) + dt : 0;
      if (!s.nadando) { /* subiu na folha */ }
      else if (s.noBordo > 0.35 && !cN.bate(qx, qz, 0.2, bordo + 0.02)) { s.noBordo = 0; s.nadando = false; s.sy = s.y; prepararPulo(dN, hN, bordo - s.y + 0.35, 0.95, true); s.daAgua = true; }
      else if (agua.profundidade(s.x, s.z) < AGUA_SAI) { s.nadando = false; s.estado = 'chao'; s.sy = Math.max(s.y, altura(s.x, s.z)); s.y = s.sy; }
    } else if (s.estado === 'chao' || s.estado === 'pouso' || s.estado === 'agacha') {
      // no chão o embalo some rápido; com o dedo empurrando, o próximo pulinho já começa (encadeado, sem parar)
      const liso = s.liso = mundo.piso && s.sobre == null && s.sy < altura(s.x, s.z) + 0.1 ? mundo.piso(s.x, s.z) : 0;
      const k = Math.exp(-dt * (liso ? 0.8 : s.estado === 'pouso' ? 7 : 12)); s.vx *= k; s.vz *= k;
      if (liso) {   // pedra molhada: o embalo continua e a ladeira puxa para baixo
        const gx = (altura(s.x + 0.4, s.z) - altura(s.x - 0.4, s.z)) / 0.8, gz = (altura(s.x, s.z + 0.4) - altura(s.x, s.z - 0.4)) / 0.8, gm = Math.hypot(gx, gz), q = 9 * Math.min(1, 1.2 / Math.max(gm, 1e-6)); if (gm > 0.06) { s.vx -= gx * q * dt; s.vz -= gz * q * dt; }
        const v = Math.hypot(s.vx, s.vz); if (v > 4.5) { s.vx *= 4.5 / v; s.vz *= 4.5 / v; }
      }
      // andar: dedo perto do meio do círculo; o sapo vai em saltinhos e para no pouso em que o dedo já soltou
      const querAndar = s.carga === null && entrada.f > 0.12 && entrada.f < ANDAR;
      if (Math.abs(s.vx) + Math.abs(s.vz) > 0.01) mover(s.vx * dt, s.vz * dt, s.sy, agua);
      // primeiro vai junto com o que o carrega, depois confere se ainda está em cima: na ordem contrária, o tronco a jato escapava de quem estava
      // na pontinha. Só vale para quem pisava nele no passo anterior: `sobre` continua marcado durante o pulo, e o tronco anda enquanto isso
      const leva = s.sobre; if (leva && s.pisouEm === passoN - 1 && Math.hypot(s.x - s.lx, s.z - s.lz) < leva.r) { if (!leva.regia && !leva.tronco?.rio && Math.abs(leva.x - s.lx) + Math.abs(leva.z - s.lz) > 0.2) autorizarTeleporte(); s.x += leva.x - s.lx; s.z += leva.z - s.lz; }
      const l = lirios.find((q) => q.visivel && Math.hypot(s.x - q.x, s.z - q.z) < q.r && Math.abs(s.sy - q.y) < 0.35);
      if (l) { s.sobre = l; s.lx = l.x; s.lz = l.z; s.pisouEm = passoN; l.peso = Math.max(l.peso, 0.4); } else s.sobre = null;
      s.embalo = l?.vz || l?.vx ? { x: l.vx ?? 0, z: l.vz ?? 0 } : null;   // em cima de um tronco que anda: o pulo sai com a velocidade dele
      const g = chaoEm(s.x, s.z, s.sy);
      const sup = agua.superficie(s.x, s.z), prof = agua.profundidade(s.x, s.z);
      if (s.estado !== 'agacha') s.daAgua = false;
      if (s.daAgua) s.y = s.sy;   // agachando na flor d'água para subir no deque: não volta a nadar no meio
      else if (prof > AGUA_ENTRA && sup > g + 0.25 && !l) { s.nadando = true; s.estado = 'nada'; s.nado = { fase: 'SWIM_GLIDE', t: 0, parado: 0 }; s.carga = null; s.eventos.push({ tipo: 'agua', forca: 0.3 }); }
      else if (g < s.sy - 0.55) { s.estado = 'ar'; s.vy = 0; s.vy0 = 4; s.alto = false; s.miudo = null; s.y = s.sy; s.coiote = 0.14; s.carga = null; }   // borda: cai (mas ainda dá pra pular um instante)
      else { s.sy += (g - s.sy) * (1 - Math.exp(-dt * 20)); s.y = s.sy; }
      // carregando o mega pulo: agacha cada vez mais fundo e treme quando enche
      if (s.carga !== null) {
        s.carga = Math.min(cargaMax(), s.carga + dt / T_CARGA);
        s.sqAlvo = 0.12 + 0.2 * s.carga; if (s.carga >= cargaMax() - 1e-3 && s.carga > 0.3) s.sqv += Math.sin(s.t * 90) * 2.5;
      }
      const corrente = s.estado === 'pouso' && !s.alto && entrada.f >= ANDAR;   // pulinhos em fila: emenda direto no pouso
      if (s.estado === 'pouso' && (s.t >= (s.miudo ? s.miudo.po : s.alto ? T_POUSO_ALTO : T_POUSO) || (corrente && s.t >= 0.06))) { s.estado = 'chao'; s.t = 0; }
      if (s.estado === 'chao' && s.miudo && !querAndar) s.miudo = null;
      if (s.estado === 'chao' && querAndar && !s.puloPendente) {
        // próximo saltinho: altura e ritmo pelo dedo; o voo é balístico (G), o resto do ciclo fica no chão
        const f = (entrada.f - 0.12) / (ANDAR - 0.12), h = SALTINHO.alt[0] + (SALTINHO.alt[1] - SALTINHO.alt[0]) * f;
        const hz = SALTINHO.hz[0] + (SALTINHO.hz[1] - SALTINHO.hz[0]) * f, T = tempoNoAr(h), noChao = Math.max(0.07, 1 / hz - T);
        s.miudo = { f, h, T, d: (VEL_ANDAR[0] + (VEL_ANDAR[1] - VEL_ANDAR[0]) * f) / hz, ag: noChao * SALTINHO.agacha, po: noChao * (1 - SALTINHO.agacha) };
        s.estado = 'agacha'; s.t = 0; s.alto = false; s.tipoPulo = null; s.pvy = Math.sqrt(2 * G * h);
      }
      if ((s.estado === 'chao' || s.estado === 'pouso') && s.puloPendente && s.carga === null) {
        const p = s.puloPendente, f = entrada.f > 0.05;
        s.puloPendente = null; s.pular(f ? entrada.x / entrada.f : p.dirX, f ? entrada.z / entrada.f : p.dirZ, f ? entrada.f : p.forca);
      }
      if (s.estado === 'chao' && entrada.f >= ANDAR && s.carga === null) {
        const f = Math.min(1, (entrada.f - ANDAR) / (0.95 - ANDAR));
        prepararPulo(entrada.x / entrada.f, entrada.z / entrada.f, PULINHO.h0 + (PULINHO.h1 - PULINHO.h0) * f, PULINHO.d0 + (PULINHO.d1 - PULINHO.d0) * f, false);
      }
      if (s.estado === 'agacha' && s.miudo && s.t >= s.miudo.ag) {
        if (!querAndar) { s.estado = 'chao'; s.t = 0; s.miudo = null; }   // soltou o dedo agachado: só senta de novo
        else {
          // impulso do saltinho: na direção em que o corpo aponta (o rumo já segue o dedo); virando muito, pula quase
          // no lugar enquanto vira. No ar a velocidade horizontal fica constante (arco balístico de verdade)
          let d = Math.atan2(entrada.x, entrada.z) - s.rumo; d = Math.atan2(Math.sin(d), Math.cos(d));
          const frente = THREE.MathUtils.smoothstep(Math.cos(d), 0.2, 0.8), sp = s.miudo.d * frente / s.miudo.T;
          s.estado = 'ar'; s.t = 0; s.vx = Math.sin(s.rumo) * sp; s.vz = Math.cos(s.rumo) * sp; s.vy = s.vy0 = s.pvy;
        }
      }
      if (s.estado === 'agacha' && !s.miudo && s.t >= (s.alto ? T_AGACHA_ALTO : T_AGACHA)) {
        // pulinho: a direção acompanha o dedo até o último instante (responde na hora)
        if (!s.alto && entrada.f > 0.12) { const sp = Math.hypot(s.pvx, s.pvz); s.pvx = entrada.x / entrada.f * sp; s.pvz = entrada.z / entrada.f * sp; }
        s.estado = 'ar'; s.t = 0; s.vx = s.pvx + s.vx * 0.25; s.vz = s.pvz + s.vz * 0.25; s.vy = s.vy0 = s.pvy;
        s.sqAlvo = 0; s.sqv -= s.alto ? (s.tipoPulo ? 7 : 6) : 4;   // impulso: o corpo estica
        if (!s.alto) s.ladoV += (s.pePulo = -(s.pePulo ?? 1)) * 0.75;   // pulinhos em fila gingam de um lado para o outro
        s.eventos.push({ tipo: 'pulo', alto: s.alto, mega: s.tipoPulo === 'mega' });
      }
    } else if (s.estado === 'ar' && s.grudado) {
      // grudado na pedra (ventosas dos dedos): chegou subindo, o embalo ainda leva um pouco; depois segura firme enquanto
      // houver fôlego (gasta devagar) e só escorrega quando ele acaba. A seta pula para o alvo que a linha mostra
      const gr = s.grudado; gr.t += dt;
      if (gr.sobe > 0) { gr.sobe = (gr.solido.topo ?? 99) > s.y + 0.4 ? Math.max(0, gr.sobe - G * dt) : 0; s.vy = gr.sobe; gr.desce = 0; }
      else if (s.stamina >= CUSTO.parede) { s.vy = 0; if (gr.t > 0.35) s.stamina -= dt * CUSTO.grudar; }
      else { if (!gr.desce) s.eventos.push({ tipo: 'semFolego' }); gr.desce = Math.min(1.8, (gr.desce || 0.2) + dt * 1.2); s.vy = -gr.desce; }
      s.descanso = 0.5;
      if (gr.prep !== undefined && (gr.prep -= dt) <= 0) {
        const a = alvoDaParede(gr, entrada.x, entrada.z); s.stamina -= CUSTO.parede; s.descanso = 0.6; s.t = 0; s.alto = true; s.grudado = null; s.parede = null; s.coiote = 0; s.sqv -= 4.5; s.puloPendente = null;
        if (a) { s.vy = s.vy0 = a.vy; s.guiado = { ...a, t: 0, rumo: a.emCima && a.nx === gr.nx && (a.x - s.x) * gr.nx + (a.z - s.z) * gr.nz < 0 ? Math.atan2(-gr.nx, -gr.nz) : Math.atan2(a.x - s.x, a.z - s.z) }; s.descolou = a.T * 0.6; }
        else { s.vx = gr.nx * PAREDE.vh; s.vz = gr.nz * PAREDE.vh; s.vy = s.vy0 = PAREDE.vy; s.rumoAlvo = Math.atan2(gr.nx, gr.nz); s.descolou = 0.18; }
        s.eventos.push({ tipo: 'parede' }); s.y += s.vy * dt; animar(dt); return;
      }
      s.vx = -gr.nx * 0.6; s.vz = -gr.nz * 0.6; s.yTopo = s.y;
      s.rumo = s.rumoAlvo = Math.atan2(-gr.nx, -gr.nz);
      mover(s.vx * dt, s.vz * dt, s.y, agua, DEGRAU); s.y += s.vy * dt;
      // a parede é uma fileira de sólidos: passar de um para o vizinho, do mesmo lado, é a mesma parede (antes ele soltava e grudava sem parar)
      if (s.parede?.solido && s.parede.solido !== gr.solido && s.parede.t > 0.28 && s.parede.solido.tipo === gr.solido.tipo && s.parede.nx * gr.nx + s.parede.nz * gr.nz > 0.6) gr.solido = s.parede.solido;
      if (s.parede?.solido === gr.solido) { gr.longe = 0; s.parede.t = 0.3; } else gr.longe = (gr.longe ?? 0) + dt;
      // largar: puxar o dedo para longe da pedra. Quem chegou com o dedo já apontando para lá (veio pulando da outra) não solta sem querer
      const puxa = entrada.f > 0.5 && (entrada.x * gr.nx + entrada.z * gr.nz) / entrada.f > 0.6; if (!puxa) { gr.dedo = true; gr.puxa = 0; } else if (gr.dedo) gr.puxa = (gr.puxa ?? 0) + dt;
      const solta = gr.longe > 0.12 || gr.puxa > 0.16;
      if (solta) { s.grudado = null; s.descolou = GRUDA_PAUSA; s.vx = gr.nx * 1.2; s.vz = gr.nz * 1.2; s.parede = { nx: gr.nx, nz: gr.nz, t: 0.25, solido: gr.solido }; }
      const ch = chaoEm(s.x, s.z, s.y);
      if (s.y <= ch) { s.grudado = null; s.descolou = GRUDA_PAUSA; s.y = s.sy = ch; s.estado = 'pouso'; s.t = 0; s.vx = s.vz = s.vy = 0; s.eventos.push({ tipo: 'pouso', forca: 0.2, alto: false }); s.sqv += 2; }
    } else if (s.estado === 'ar') {
      const voa = !!mundo.planar?.(dt, s, entrada);   // capítulo 5: com a folha aberta, quem manda na velocidade é o voo (ninho.js)
      if (voa) autorizarImpulso(); else s.vy -= G * (s.vy < 0 ? G_QUEDA : 1) * dt;
      const gu = s.guiado;
      if (gu) { gu.t += dt; const r = Math.max(gu.T - gu.t, dt); s.vx = (gu.x - s.x) / r; s.vz = (gu.z - s.z) / r; const v = Math.hypot(s.vx, s.vz); if (v > GUIADO) { s.vx *= GUIADO / v; s.vz *= GUIADO / v; } if (gu.t > gu.T + 0.12) { s.guiado = null; s.vx *= 0.3; s.vz *= 0.3; } }   // voando para o alvo: o dedo não desvia
      if (!voa && !gu && entrada.f > 0.05 && !s.miudo) {
        // no ar corrige a direção (mais no pulo alto, que é mais longo)
        const a = 1 - Math.exp(-dt * (s.alto ? 2.6 : 1.6)), v = Math.max(Math.hypot(s.vx, s.vz), s.alto ? 2.2 : 1.6);
        s.vx += (entrada.x / entrada.f * v - s.vx) * a; s.vz += (entrada.z / entrada.f * v - s.vz) * a;
      }
      const agarraBorda = s.vy < 2.5 && !s.miudo;   // perto do alto do pulo ou descendo: borda baixa vira apoio (saltinho do andar: só degrau)
      if (s.embalo) mover((s.vx + s.embalo.x) * dt, (s.vz + s.embalo.z) * dt, s.y, agua, agarraBorda ? BORDA : DEGRAU);
      else mover(s.vx * dt, s.vz * dt, s.y, agua, agarraBorda ? BORDA : DEGRAU);
      s.y += s.vy * dt;
      // encostou numa parede de pedra no ar: gruda (de frente para ela, braços e pernas abertos)
      // (na subida gruda no contato e o embalo leva até o alto; dedo apontando para longe da pedra não gruda)
      const pq = s.parede?.solido, para = pq && entrada.f > 0.2 && !s.guiado ? -(entrada.x * s.parede.nx + entrada.z * s.parede.nz) / entrada.f : 1;
      if (pq && GRUDA.has(pq.tipo) && !(s.rola > 0) && !s.miudo && para > (s.vy < 2 ? -0.2 : 0.3) && (pq.topo ?? 99) > s.y + 0.45 + (s.vy < 2 ? 0 : s.vy * s.vy / (2 * G)) && (s.descolou ?? 0) <= 0 && s.y > chaoEm(s.x, s.z, s.y) + GRUDA_ALTO) {
        s.grudado = { nx: s.parede.nx, nz: s.parede.nz, t: 0, solido: pq, sobe: Math.max(0, s.vy), dedo: entrada.f < 0.5 || para > -0.2 && !s.guiado }; s.guiado = null; s.vy = 0; s.sqv += 3.2; s.eventos.push({ tipo: 'agarra' });
      }
      for (const c of cogumelos) {
        if (s.vy < 0 && Math.hypot(s.x - c.x, s.z - c.z) < c.r && s.y <= c.topo && s.y > c.topo - 0.6) {
          autorizarImpulso(); s.y = c.topo; s.vy = s.vy0 = QUIQUE; c.mola = 1; s.eventos.push({ tipo: 'quique' });
        }
      }
      const ch = chaoEm(s.x, s.z, s.y, agarraBorda ? BORDA : DEGRAU);
      const supAqui = agua.superficie(s.x, s.z), profAqui = agua.profundidade(s.x, s.z);
      const lir = lirios.find((l) => l.visivel && Math.hypot(s.x - l.x, s.z - l.z) < l.r);
      if (lir && s.vy < 0 && s.y <= lir.y + 0.05 && s.y > lir.y - 0.5) {
        s.sqv += 3; s.y = s.sy = lir.y + 0.03; s.estado = 'pouso'; s.t = 0; lir.peso = 1; s.sobre = lir; s.lx = lir.x; s.lz = lir.z; s.pisouEm = passoN;
        agua.perturbar(lir.x, lir.z, -0.08, 1.2); s.eventos.push({ tipo: 'lirio' }); s.vx *= 0.3; s.vz *= 0.3; s.vy = 0;
      } else if (profAqui > AGUA_ENTRA && s.y <= supAqui && s.vy < 0) {
        s.nadando = true; s.estado = 'nada'; s.nado = { fase: 'SWIM_GLIDE', t: 0, parado: 0 }; s.eventos.push({ tipo: 'agua', forca: Math.min(1, -s.vy / 8) });
        agua.perturbar(s.x, s.z, -0.25 * Math.min(1, -s.vy / 6), 1.5); s.vy = 0;
      } else if (s.y <= ch && s.vy <= 0.5 && s.miudo) {
        // pouso do saltinho: as patas seguram o corpo no lugar um instante (sem deslizar) e amassa de leve
        if (temLama(s.x, s.z) && altura(s.x, s.z) < mundoAtual.lama.nivel - 0.06 && ch < mundoAtual.lama.nivel + 0.04 && !lir && ++s.meioPasso >= 2) { s.meioPasso = 0; s.passosLama++; s.eventos.push({ tipo: 'passoLama' }); }
        s.eventos.push({ tipo: 'passo', poça: profAqui > 0.04 });
        const m = mundo.piso?.(s.x, s.z) ? 0.8 : 0; s.y = s.sy = ch; s.estado = 'pouso'; s.t = 0; s.vx *= m; s.vz *= m; s.vy = 0; s.forcaPouso = 0.1;
      } else if (s.y <= ch && s.vy <= 0.5) {
        const subiu = ch - s.y > 0.08;   // agarrou uma beirada: sobe com um empurrãozinho
        const queda = s.yTopo - ch;
        if (queda > limite()) {
          if (s.rola > 0) { s.rolando = 0.45; s.sqv += 2.4; s.eventos.push({ tipo: 'rola' }); }
          else { s.tonto = 1.2; s.eventos.push({ tipo: 'tonto', queda }); }
        }
        s.rola = 0; s.guiado = null;
        s.eventos.push({ tipo: 'pouso', forca: Math.min(1, -s.vy / 12), poça: profAqui > 0.04, alto: s.alto, borda: subiu });
        s.sqv += subiu ? 3 : 1.5 + (s.alto ? 3.3 : 2.5) * Math.min(1, -s.vy / 12);   // pouso: o tranco; o amasso do LAND é segurado em animar()
        s.ladoV += (Math.random() - 0.5) * 2;   // o corpo balança de leve (o nariz que mergulha já vem no clipe do pouso)
        s.forcaPouso = Math.min(1, -s.vy / 12); s.y = s.sy = ch; s.estado = 'pouso'; s.t = 0; { const m = mundo.piso?.(s.x, s.z) ? 0.8 : 0; s.vx *= m; s.vz *= m; s.vy = 0; }   // o contato segura o deslocamento: o próximo pulo sai do lugar
      }
    }
    // queda alta à vista: a interface troca a seta pelo botão ROLAR (já perto do alto do pulo, não só no fim da queda)
    s.perigo = s.estado === 'ar' && !s.grudado && !s.guiado && !s.miudo && s.vy < 2.5 && !(s.rola > 0) && quedaPrevista() > limite();
    if (s.perigo) { const h = Math.max(0, s.y - chaoEm(s.x, s.z, s.y)); s.tempoQueda = (s.vy + Math.sqrt(s.vy * s.vy + 2 * G2 * h)) / G2; if (s.rolaSozinho && s.vy < 0) enrolar(); }
    atualizarPrevia(dt, entrada);
    if (s.estado !== 'ar') s.rola = 0;
    // no ar: o chão de verdade embaixo dele (não a altura de onde saiu: caindo de um tronco ou de uma borda, os pés
    // ficariam presos lá em cima e o corpo pularia para baixo no pouso)
    s.chaoY = s.nadando || s.estado === 'escala' ? s.y : s.estado === 'ar' ? chaoEm(s.x, s.z, s.y) : s.sy;
    if (s.x < -200) { const u = s.x - PATIO.x, v = s.z - PATIO.z, r = Math.hypot(u, v); if (r > PATIO.raio - 0.6) { s.x = PATIO.x + u / r * (PATIO.raio - 0.6); s.z = PATIO.z + v / r * (PATIO.raio - 0.6); } }
    if (s.x > 1700) { /* o Ninho se fecha sozinho: quem passa das ilhas cai no mar de nuvens e volta */ }
    else if (s.x > 1000) { s.x = Math.max(SERRA.x + SERRA.u0 + 1, Math.min(SERRA.x + SERRA.u0 + SERRA.lu - 1, s.x)); s.z = Math.max(SERRA.z + SERRA.v0 + 1, Math.min(SERRA.z + SERRA.v0 + SERRA.lv - 1, s.z)); }   // a Serra é aberta: quem fecha é a encosta, o rio e o despenhadeiro
    else if (s.x > 600) { const u = s.x - PANTANO.x, v = s.z - PANTANO.z, r = Math.hypot(u, v), m = BORDA_ANEL; if (r > m) { s.x = PANTANO.x + u / r * m; s.z = PANTANO.z + v / r * m; } }
    else if (s.z < 121 && s.x < 200 && s.x > -200) { s.x = Math.max(-114, Math.min(114, s.x)); s.z = Math.max(-117, Math.min(117, s.z)); }
    else if (s.x > 200) { const u = s.x - 400, v = s.z, r = Math.hypot(u, v); if (r > 97) { s.x = 400 + u / r * 97; s.z = v / r * 97; } }
    animar(dt);
  };

  // animação (pelas referências): agacha = Jump 0 → 0,3; impulso = pernas de trás esticam para trás (0,3 → 0,42);
  // subida com o corpo esticado; do alto para baixo as pernas recolhem e os braços vão à frente (0,44 → 0,62);
  // pouso amassa (0,62 → 0,875 = pose de descanso). O corpo inclina com a velocidade (nariz sobe na subida e desce
  // na descida) e amassa/estica numa molinha em volta do meio do corpo. Parado, funde com o Idle.
  // cabeça viva: vira antes do corpo nas curvas (puxa o olhar), olha em volta parada e balança um tiquinho no ar
  let osCabeca = null, osPescoco = null; raiz.traverse((o) => { if (o.isBone && o.name === 'Head') osCabeca = o; if (o.isBone && o.name === 'Neck') osPescoco = o; });
  const _q = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _eixo = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0), LADO = new THREE.Vector3(1, 0, 0);
  const _eixo2 = new THREE.Vector3(), _q2 = new THREE.Quaternion();
  let rumoAnt = 0, cab = 0, cabV = 0, cabX = 0, cabXV = 0;
  function girarNoMundo(osso, eixoMundo, ang) {
    if (!osso || Math.abs(ang) < 1e-4) return;
    osso.parent.getWorldQuaternion(_qp); _eixo.copy(eixoMundo).applyQuaternion(_qp.invert()).normalize();
    _q.setFromAxisAngle(_eixo, ang); osso.quaternion.premultiply(_q);
  }
  /** superfícies em que as ventosas dos dedos grudam no ar (árvore tem a escalada própria) */
  const GRUDA = new Set(['parede', 'pedra', 'casa', 'mureta', 'poco', 'rocha', 'muro', 'toca', 'pedestal', 'palco']);
  const ossoPorNome = {}; raiz.traverse((o) => { if (o.name) ossoPorNome[o.name] = o; });
  const PES_OSSOS = ['FrontFootL', 'FrontFootR', 'BackFootL', 'BackFootR'].map((n) => ossoPorNome[n]).filter(Boolean), _pe = new THREE.Vector3();
  // pernas novas em peças (pernas.js); ?pernas=velhas mostra as do modelo, para comparar
  const pernas = typeof __PRODUCAO__ === 'undefined' && new URLSearchParams(location.search).get('pernas') === 'velhas' ? null : montarPernas(cena, raiz, ossoPorNome); if (pernas) { s.pernas = pernas.grupo; pernas.grupo.userData.aoJuntar = contornar; contornar(pernas.grupo); Object.defineProperty(s, 'maoFechada', { get: () => pernas.segurando }); }   // vai de mapa em mapa ao lado do corpo: quem limpa a memória dos mapas não pode levar
  /** dorso: curva agachando, arqueia no impulso, dobra e volta no pouso (as patas têm alvo próprio e não saem do lugar) */
  function espinhaViva() { if (Math.abs(ORG.esp) < 1e-3) return; const x = LADO.clone().applyQuaternion(pivo.getWorldQuaternion(_q2)); girarNoMundo(ossoPorNome.Shoulders, x, ORG.esp * 0.7); girarNoMundo(ossoPorNome.Hips, x, -ORG.esp * 0.6); girarNoMundo(osPescoco, x, -ORG.esp * 0.45); corpo.updateMatrixWorld(true); }
  function cabecaViva(dt) {
    if (!osCabeca || dt <= 0) return;
    let dr = s.rumoAlvo !== undefined ? s.rumoAlvo - MA.r : 0; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
    // olha para onde vai antes de o corpo chegar lá; andando, a cabeça segura o olhar enquanto o tronco ginga
    // a cabeça vira primeiro (e um pouco além); o tronco chega depois, puxado
    const alvo = THREE.MathUtils.clamp(dr * 0.95, -0.8, 0.8) + s.olhar * 0.8 - MA.ginga * 0.8;
    const alvoX = MA.on ? 0.05 * MA.cab : s.estado === 'ar' ? THREE.MathUtils.clamp(-s.vy * 0.03, -0.18, 0.18) : 0;
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { cabV += (85 * (alvo - cab) - 9.6 * cabV) * h; cab += cabV * h; cabXV += (95 * (alvoX - cabX) - 9 * cabXV) * h; cabX += cabXV * h; }
    corpo.updateMatrixWorld(true);
    _eixo.set(0, 1, 0); const cimaCorpo = CIMA.clone().applyQuaternion(pivo.getWorldQuaternion(new THREE.Quaternion()));
    const ladoCorpo = LADO.clone().applyQuaternion(pivo.getWorldQuaternion(new THREE.Quaternion()));
    // peso da cabeça: no impulso e no pouso ela fica para trás (o nariz desce) e volta passando um pouco
    if (!MA.on) cabXV += THREE.MathUtils.clamp(ORG.dvy ?? 0, -5, 11) * 0.2;
    [ORG.tomba, ORG.tombaV] = molar(ORG.tomba, ORG.tombaV, -(s.lado + s.balanco) * 0.65 - cab * 0.12, 70, 9, dt);
    girarNoMundo(osCabeca, _eixo2.set(0, 0, 1).applyQuaternion(pivo.getWorldQuaternion(_q2)), ORG.tomba);
    cabX = THREE.MathUtils.clamp(cabX, -0.4, 0.42);
    girarNoMundo(osPescoco, cimaCorpo, cab * 0.4); girarNoMundo(osCabeca, cimaCorpo, cab * 0.6); girarNoMundo(osCabeca, ladoCorpo, cabX);
    if (MA.w > 0.01) girarNoMundo(osCabeca, _eixo2.set(0, 0, 1).applyQuaternion(pivo.getWorldQuaternion(_q2)), -MA.rola * 0.6);   // a cabeça tomba menos que o corpo
    // tronco inclinado (sentado, nariz para cima): pescoço e cabeça devolvem ~60% da inclinação, o olhar fica quase
    // na horizontal (sapo sentado olha para a frente, não para o céu)
    // sentado e andando (IDLE/WALK) abaixa mais ~13°: olha o horizonte à frente; o giro para o rumo e o olhar (s.olhar) seguem por cima
    const chao = !s.nadando && s.estado !== 'escala' && !s.grudado && (s.miudo || (s.estado === 'chao' && s.carga === null)) ? 1 : 0;
    s.nivelaW = THREE.MathUtils.damp(s.nivelaW ?? chao, chao, 6, dt);
    const nivela = (-0.6 * Math.min(0, s.incl) + 0.08 * s.nivelaW) * (s.wP ?? 1);
    girarNoMundo(osPescoco, ladoCorpo, nivela * 0.4); girarNoMundo(osCabeca, ladoCorpo, nivela * 0.6);   // o pescoço leva parte do giro: curva macia
  }
  // quadros dos pulos (24 por segundo): agachado, sai do chão, no alto, braços prontos, encosta, fim
  const Q = { pulo: [7, 9, 13, 18, 19, 24], pulinho: [5, 6, 8.5, 11, 11.5, 15] };
  const entre = (a, b, u) => (a + (b - a) * THREE.MathUtils.clamp(u, 0, 1)) / 24;
  // Teto das juntas da perna de trás: os clipes do Duet mandam na pose; só quando uma junta do meio passaria da linha
  // lateral do tronco ela desce, deslizando pelo círculo em volta do eixo entre as juntas vizinhas (as pontas não
  // saem do lugar), pelo lado de fora (±X). Nunca sobe acima das costas. Medido no estúdio: BackUpLeg quase não se
  // mexe (fica perto do quadril); quem sobe até o dorso no SWIM_GATHER e no pouso é BackLowLeg (o joelho que se vê).
  // A linha lateral é o meio entre dorso e barriga, medida na malha em descanso por faixa de z (coordenadas do pivô).
  const LINHA_LATERAL = [[-0.4, -0.067], [-0.3, -0.033], [-0.2, 0.018], [-0.1, 0.044], [0, 0.08], [0.1, 0.087]];
  const tetoJoelho = (z) => { const T = LINHA_LATERAL; if (z <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (z <= T[i][0]) return THREE.MathUtils.mapLinear(z, T[i - 1][0], T[i][0], T[i - 1][1], T[i][1]); return T[T.length - 1][1]; };
  // cadeias (raiz que gira, junta limitada, ponta fixa): primeiro BackUpLeg (entre quadril e BackLowLeg), depois
  // BackLowLeg (entre BackUpLeg e o alvo do pé, BackFoot, que não é filho da perna e por isso não se mexe)
  const JOELHOS = ['L', 'R'].flatMap((l) => [[`BackLeg${l}`, `BackUpLeg${l}`, `BackLowLeg${l}`], [`BackUpLeg${l}`, `BackLowLeg${l}`, `BackFoot${l}`]]
    .map(([a, b, c]) => ({ lado: l === 'L' ? 1 : -1, quadril: ossoPorNome[a], joelho: ossoPorNome[b], tornozelo: ossoPorNome[c] })))
    .filter((j) => j.quadril && j.joelho && j.tornozelo);
  // a direita espelha a escolha da esquerda (giro oposto em volta do eixo espelhado): as duas pernas iguais no chute
  for (const j of JOELHOS) if (j.lado < 0) j.par = JOELHOS.find((o) => o.lado > 0 && o.joelho.name === j.joelho.name.replace(/R$/, 'L'));
  const _h = new THREE.Vector3(), _k = new THREE.Vector3(), _t = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3(), _w = new THREE.Vector3(), _c = new THREE.Vector3();
  const _mi = new THREE.Matrix4();
  function limitarJoelhos(dt = 0) {
    if (!JOELHOS.length) return;
    corpo.updateMatrixWorld(true); _mi.copy(pivo.matrixWorld).invert();
    // o giro do teto segue o alvo por uma mola com velocidade máxima (aplicarTeto): antes ia direto ao alvo e o alvo
    // trocava de solução de um quadro para o outro (no pulinho: −24° → +80° na decolagem, +28° → −13° no pouso;
    // andando, ligava e desligava até 9° a cada meio passo). Com a mola, 1 passada; parado no tempo (dt 0), 2.
    const anda = 0;   // (no chão as patas são procedurais; o teto só age no tronco e na parede)
    const passadas = dt > 0 ? JOELHOS : [...JOELHOS, ...JOELHOS];
    for (const j of passadas) {
      j.th = 0;
      j.quadril.getWorldPosition(_h).applyMatrix4(_mi); j.joelho.getWorldPosition(_k).applyMatrix4(_mi); j.tornozelo.getWorldPosition(_t).applyMatrix4(_mi);
      const teto = tetoJoelho(_k.z);
      _u.subVectors(_t, _h); if (_u.lengthSq() < 1e-8) continue; _u.normalize();
      if (_k.y <= teto) { aplicarTeto(j, 0, anda, dt); continue; }
      _c.copy(_h).addScaledVector(_u, _r.subVectors(_k, _h).dot(_u));   // centro do círculo do joelho
      _r.subVectors(_k, _c); _w.crossVectors(_u, _r);                    // joelho(θ) = c + r·cosθ + w·senθ
      const a = _r.y, b = _w.y, R = Math.hypot(a, b); if (R < 1e-4) continue;
      const phi = Math.atan2(b, a), cmax = (teto - _c.y) / R;
      let th;
      if (cmax <= -1) th = phi + Math.PI;                                   // nem o ponto mais baixo cabe: vai para ele
      else {
        // das duas saídas: as que não puxam para dentro; entre elas, a que vai para trás (-Z) se não custar muito
        // mais giro que a menor (movimento contínuo, sem estalo)
        const d = Math.acos(Math.min(1, cmax)), minFora = Math.min(_h.x * j.lado, _k.x * j.lado) - 0.02;
        const op = [phi + d, phi - d].map((t) => Math.atan2(Math.sin(t), Math.cos(t))).map((t) => ({ t,
          fora: (_c.x + _r.x * Math.cos(t) + _w.x * Math.sin(t)) * j.lado, z: _c.z + _r.z * Math.cos(t) + _w.z * Math.sin(t) }));
        const boas = op.filter((o) => o.fora >= minFora); const lista = boas.length ? boas : op;
        lista.sort((p, q) => Math.abs(p.t) - Math.abs(q.t));
        const tras = lista.reduce((m, o) => (o.z < m.z ? o : m));
        // com a mola andando (thS), a solução mais perto do giro já aplicado: o alvo não troca de lado no meio do
        // caminho (a troca fazia a mola atravessar o zero com o joelho no alto)
        const ja = dt > 0 && j.thS != null && Math.abs(j.thS) > 0.02 ? j.thS : null;
        th = j.par ? op.reduce((m, o) => (Math.abs(o.t + j.par.th) < Math.abs(m.t + j.par.th) ? o : m)).t
          : ja != null ? lista.reduce((m, o) => (Math.abs(o.t - ja) < Math.abs(m.t - ja) ? o : m)).t
          : Math.abs(tras.t) <= Math.abs(lista[0].t) + 0.8 ? tras.t : lista[0].t;
      }
      th = Math.atan2(Math.sin(th), Math.cos(th)); j.th = th;
      _u.transformDirection(pivo.matrixWorld);                              // eixo no mundo
      aplicarTeto(j, th, anda, dt);
    }
  }
  /** gira a cadeia do joelho em volta do eixo quadril→tornozelo (_u, no mundo), pelo valor amortecido */
  const TETO_MOLA = 45, TETO_VMAX = 12;   // 1/s e rad/s (até ~11° por quadro a 60 fps)
  function aplicarTeto(j, alvo, anda, dt) {
    if (!(dt > 0) || j.thS == null) j.thS = alvo;
    else {
      const prox = THREE.MathUtils.damp(j.thS, alvo, TETO_MOLA, dt), lim = TETO_VMAX * dt;
      j.thS += THREE.MathUtils.clamp(prox - j.thS, -lim, lim);
    }
    const th = j.thS;
    if (Math.abs(th) < 1e-4) return false;
    if (alvo === 0) _u.transformDirection(pivo.matrixWorld);
    girarNoMundo(j.quadril, _u, th); j.quadril.updateMatrixWorld(true);
    if (j.tornozelo.parent === j.joelho) { girarNoMundo(j.tornozelo, _u, -th); j.tornozelo.updateMatrixWorld(true); }   // a peça seguinte volta à direção do clipe
    return true;
  }
  // ── braçada: rotações locais simples por cima do Frog_Swim (o clipe segue dobrando joelho e tornozelo) ──
  // quadril: vai para a frente/fora recolhendo, para trás no chute e volta no deslize (gira em volta do "cima" do corpo,
  // então a altura do joelho não muda); cotovelo aberto a ~135° (45° de dobra para a frente); ombro balança solto e vai
  // para trás com a velocidade (arrasto). Os alvos dos pés (fora da cadeia) vão para a ponta de cada perna.
  const BRACO = ['L', 'R'].map((l) => ({ lado: l === 'L' ? 1 : -1, ombro: ossoPorNome[`FrontUpLeg${l}`], cotovelo: ossoPorNome[`FrontLowLeg${l}`], ponta: ossoPorNome[`FrontLowLeg${l}_end`], pe: ossoPorNome[`FrontFoot${l}`] }));
  const PERNA = ['L', 'R'].map((l) => ({ lado: l === 'L' ? 1 : -1, quadril: ossoPorNome[`BackLeg${l}`], joelho: ossoPorNome[`BackUpLeg${l}`], tornozelo: ossoPorNome[`BackLowLeg${l}`], ponta: ossoPorNome[`BackLowLeg${l}_end`], pe: ossoPorNome[`BackFoot${l}`] }));
  const _b1 = new THREE.Vector3(), _b2 = new THREE.Vector3(), _b3 = new THREE.Vector3(), _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bq = new THREE.Quaternion();
  const COTOVELO = 135 * Math.PI / 180;
  /** gira o osso em volta da própria junta para a peça (osso → filho) apontar para dir (mundo), com força k */
  function mirar(osso, filho, dir, k) {
    if (k < 1e-3) return;
    osso.getWorldPosition(_b1); filho.getWorldPosition(_b2); _b2.sub(_b1); if (_b2.lengthSq() < 1e-10) return;
    _b2.normalize(); _b3.crossVectors(_b2, dir); const sn = _b3.length(); if (sn < 1e-6) return;
    girarNoMundo(osso, _b3.divideScalar(sn), Math.atan2(sn, _b2.dot(dir)) * k); osso.updateMatrixWorld(true);
  }
  const _dir = new THREE.Vector3(), _b4 = new THREE.Vector3();
  // alvos da braçada amortecidos em cadeia: quadril reage primeiro, depois coxa, canela e pé, cada um um pouco
  // mais devagar (follow-through: a perna ondula do quadril para a ponta em vez de mudar de pose de uma vez)
  const SUAVE = { h: 26, coxa: 22, canela: 17, pe: 13, peRec: 13, cola: 12, fora: 12 }, ns = {};
  function suave(k, alvo, dt, snap) { ns[k] = snap || ns[k] == null ? alvo : THREE.MathUtils.damp(ns[k], alvo, SUAVE[k], dt); return ns[k]; }
  // nado: as duas pernas juntas. Recolhe (calcanhares perto do quadril, joelhos para fora, pé virado para fora) → empurra em arco,
  // abrindo para os lados e fechando atrás → desliza com as pernas retas e juntas. As mãos fazem o contrário: vão à frente por baixo do
  // peito enquanto as pernas recolhem e remam para os lados e para trás no chute. O pé atrasa em relação à perna (chicote).
  const _nH = new THREE.Vector3(), _nA = new THREE.Vector3(), _nT = new THREE.Vector3(), _nD = new THREE.Vector3(), _nK = new THREE.Vector3(), _nP = new THREE.Vector3();
  function nadoDeRa(dt = 0) {
    const w = pesos.nada; if (w < 0.01) { ORG.novoNado = true; return; }
    const nd = s.nado ?? { fase: 'SWIM_GLIDE', t: 9 }, u = THREE.MathUtils.clamp(nd.t / NADO[nd.fase], 0, 1), S = THREE.MathUtils.smoothstep, vel = S(Math.hypot(s.vx, s.vz), 0.1, 0.6), g = nd.fase === 'SWIM_GATHER', c = nd.fase === 'SWIM_KICK';
    const boia = (1 - vel) * (0.45 + 0.12 * Math.sin(s.tt * 1.9)), r0 = Math.max(g ? S(u, 0, 0.95) : c ? 1 - S(u, 0, 0.8) : 0, boia), ab0 = g ? 0.35 * S(u, 0.3, 1) : c ? 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.25)) : 0.35 * (1 - S(u, 0, 0.35)), m0 = Math.max(g ? S(u, 0.1, 1) : c ? 1 - 0.62 * S(u, 0.05, 1) : 0.38 * (1 - S(u, 0, 0.45)), boia * 0.9);
    const novo = !(dt > 0) || ORG.novoNado; ORG.novoNado = false; const d = (x, y, k) => (novo ? y : THREE.MathUtils.damp(x, y, k, dt)); ORG.r = d(ORG.r, r0, 26); ORG.ab = d(ORG.ab, ab0, 18); ORG.pe = d(ORG.pe, ORG.r, 11); ORG.rema = d(ORG.rema, m0, 15); ORG.puxa = d(ORG.puxa ?? 0, c || (nd.fase === 'SWIM_GLIDE' && u < 0.45) ? 1 : 0, 14);
    // onda no tronco: ombros, dorso e quadril curvam um depois do outro
    corpo.updateMatrixWorld(true); pivo.getWorldQuaternion(_bq); const on = ORG.tr; on[0] = d(on[0], ORG.r - 0.35, 14); on[1] = d(on[1], on[0], 10); on[2] = d(on[2], on[1], 9);
    _bx.set(1, 0, 0).applyQuaternion(_bq); girarNoMundo(ossoPorNome.Shoulders, _bx, (-0.2 * on[0] + 0.03 * Math.sin(s.tt * 2.4)) * w); girarNoMundo(ossoPorNome.Back, _bx, 0.12 * on[1] * w); girarNoMundo(ossoPorNome.Hips, _bx, 0.17 * on[2] * w); girarNoMundo(osPescoco, _bx, 0.13 * on[1] * w);
    corpo.updateMatrixWorld(true); _mpi.copy(pivo.matrixWorld).invert(); _qpv.copy(_bq);
    for (const p of PERNA) {
      if (!p.quadril || !p.joelho || !p.tornozelo || !p.ponta) continue; const l = p.lado, H = p.quadril.getWorldPosition(_nH), a = H.distanceTo(p.joelho.getWorldPosition(_b1)), b = _b1.distanceTo(p.tornozelo.getWorldPosition(_b2)), f = _b2.distanceTo(p.ponta.getWorldPosition(_b3));
      const r = ORG.r, th = 0.09 + 1.12 * r + 0.62 * ORG.ab * (1 - 0.7 * r), ro = (a + b) * (0.99 - 0.5 * r - 0.03 * ORG.ab);
      _nA.copy(H).applyMatrix4(_mpi); _nA.x += Math.sin(th) * ro * l; _nA.z -= Math.cos(th) * ro; _nA.y -= (0.10 + 0.10 * r) * ro; _nA.applyMatrix4(pivo.matrixWorld);
      const vira = THREE.MathUtils.smoothstep(ORG.pe, 0.05, 0.75); _nD.set((0.10 + 0.95 * vira) * l, -0.2 + 0.04 * vira, -1 + 0.95 * vira).normalize().applyQuaternion(_bq);
      ik2(H, a, b, _nA, _nP.set(l, 0.02, 0.55).normalize().applyQuaternion(_bq), true, _nK, p.nAnt); p.nAnt = (p.nAnt ?? new THREE.Vector3()).copy(_nK).applyMatrix4(_mpi);
      aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, _nK, _nA, _nT.copy(_nA).addScaledVector(_nD, f), w);
    }
    for (const q of BRACO) {
      if (!q.ombro || !q.cotovelo || !q.ponta) continue; const l = q.lado, H = q.ombro.getWorldPosition(_nH), a = H.distanceTo(q.cotovelo.getWorldPosition(_b1)), b = _b1.distanceTo(q.ponta.getWorldPosition(_b2));
      const m = ORG.rema, psi = (1 - m) * 2.85 + 0.1, meio = Math.sin(psi), x = ORG.puxa, ro = (a + b) * (0.9 - (1 - x) * 0.34 * meio);
      _nA.copy(H).applyMatrix4(_mpi); _nA.x += (0.12 + meio * (0.35 + 0.6 * x)) * ro * l; _nA.z += Math.cos(psi) * ro * 0.93; _nA.y -= (0.16 + 0.32 * meio * (1 - 0.4 * x)) * ro; _nA.applyMatrix4(pivo.matrixWorld);
      ik2(H, a, b, _nA, _nP.set(0.8 * l, 0.35, -0.5).normalize().applyQuaternion(_bq), false, _nK);
      mirar(q.ombro, q.cotovelo, _nD.subVectors(_nK, q.ombro.getWorldPosition(_b4)).normalize(), w); mirar(q.cotovelo, q.ponta, _nD.subVectors(_nA, q.cotovelo.getWorldPosition(_b4)).normalize(), w);
      if (q.pe) { q.ponta.getWorldPosition(_b4); q.pe.parent.worldToLocal(_b4); q.pe.position.lerp(_b4, w); q.pe.updateMatrixWorld(true); }
    }
  }
  function bracadaLocal(dt = 0) {
    const w = pesos.nada; if (w < 0.01) return;
    const snap = !(dt > 0) || (w < 0.05 && w >= (ns.wAnt ?? 0)); ns.wAnt = w;   // começa no lugar; sumindo (saiu da água), sem pular
    const nd = s.nado ?? { fase: 'SWIM_GLIDE', t: 9 }, u = THREE.MathUtils.clamp(nd.t / NADO[nd.fase], 0, 1);
    // 1 = quadril todo à frente (recolhido), -1 = todo para trás (fim do chute), 0 = solto
    const h = suave('h', nd.fase === 'SWIM_GATHER' ? THREE.MathUtils.smoothstep(u, 0, 1) : nd.fase === 'SWIM_KICK' ? 1 - 1.8 * easeOut(u) : -0.8 * (1 - THREE.MathUtils.smoothstep(u, 0, 0.8)), dt, snap);
    corpo.updateMatrixWorld(true); pivo.getWorldQuaternion(_bq);
    _by.set(0, 1, 0).applyQuaternion(_bq); _bx.set(1, 0, 0).applyQuaternion(_bq);
    const vel = Math.min(1, Math.hypot(s.vx, s.vz) / 2.5);
    // chute e deslize: canela e pé esticados para trás, em paralelo (V estreito visto de trás, BackLowLeg ~170°), pés
    // apontando para trás. Recolhendo, solta para a dobra do clipe; boiando parado, relaxa de volta ao meio dobrado.
    const esticaAlvo = (nd.fase === 'SWIM_GATHER' ? 1 - THREE.MathUtils.smoothstep(u, 0, 0.35) : nd.fase === 'SWIM_KICK' ? THREE.MathUtils.smoothstep(u, 0, 0.4) : 1)
      * THREE.MathUtils.smoothstep(Math.hypot(s.vx, s.vz), 0.12, 0.5) * w;
    const eCoxa = suave('coxa', esticaAlvo, dt, snap), eCanela = suave('canela', esticaAlvo, dt, snap);
    const ePe = suave('pe', esticaAlvo, dt, snap);
    const recolhePe = suave('peRec', (nd.fase === 'SWIM_GATHER' ? THREE.MathUtils.smoothstep(u, 0.05, 0.45) : nd.fase === 'SWIM_KICK' ? 1 - THREE.MathUtils.smoothstep(u, 0.05, 0.4) : 0) * w, dt, snap);
    for (const p of PERNA) {
      if (!p.quadril) continue;
      girarNoMundo(p.quadril, _by, -p.lado * 0.4 * h * w); p.quadril.updateMatrixWorld(true);
      if (p.joelho && p.tornozelo && p.ponta) {
        // coxa: do quadril ao joelho em diagonal para trás, perto da linha central (metade da abertura lateral);
        // só o recolhimento (estica → 0) deixa os joelhos abertos para os lados
        mirar(p.quadril, p.joelho, _dir.set(0.45 * p.lado, -0.42, -1).normalize().applyQuaternion(_bq), eCoxa);
        mirar(p.joelho, p.tornozelo, _dir.set(0.04 * p.lado, -0.12, -1).normalize().applyQuaternion(_bq), eCanela);
        mirar(p.tornozelo, p.ponta, _dir.set(0.02 * p.lado, -0.26, -1).normalize().applyQuaternion(_bq), ePe);
        // recolhimento e começo do chute: o pé aponta para trás/fora, nunca para o outro pé (sem "lótus" embaixo da barriga)
        mirar(p.tornozelo, p.ponta, _dir.set(0.1 * p.lado, -0.2, -1).normalize().applyQuaternion(_bq), recolhePe);
      }
      if (p.pe && p.ponta) { p.ponta.getWorldPosition(_b1); p.pe.parent.worldToLocal(_b1); p.pe.position.lerp(_b1, w); p.pe.updateMatrixWorld(true); }
    }
    // braços: com velocidade no chute e no deslize, colados ao longo das laterais do corpo (hidrodinâmicos); recolhendo
    // ou boiando parado, voltam para a frente/lados com o cotovelo dobrado
    const cola = suave('cola', (nd.fase === 'SWIM_GATHER' ? 1 - THREE.MathUtils.smoothstep(u, 0, 0.5) : nd.fase === 'SWIM_KICK' ? THREE.MathUtils.smoothstep(u, 0, 0.18) : 1)
      * THREE.MathUtils.smoothstep(Math.hypot(s.vx, s.vz), 0.1, 0.6) * w, dt, snap);
    const fora = suave('fora', nd.fase === 'SWIM_KICK' ? 1 - THREE.MathUtils.smoothstep(u, 0.15, 0.6) : 0, dt, snap);
    for (const b of BRACO) {
      if (!b.ombro || !b.cotovelo || !b.ponta) continue;
      girarNoMundo(b.ombro, _bx, (0.3 * vel + 0.08 * Math.sin(s.tt * 2.2 + b.lado)) * w); b.ombro.updateMatrixWorld(true);
      // abre o cotovelo até ~135°: gira o antebraço no plano do braço
      b.ombro.getWorldPosition(_b1); b.cotovelo.getWorldPosition(_b2); b.ponta.getWorldPosition(_b3);
      const up = _b1.sub(_b2).normalize(), fo = _b3.sub(_b2).normalize(), ang = Math.acos(THREE.MathUtils.clamp(up.dot(fo), -1, 1));
      const eixo = _b3.crossVectors(up, fo); if (eixo.lengthSq() > 1e-8) { girarNoMundo(b.cotovelo, eixo.normalize(), (COTOVELO - ang) * w); b.cotovelo.updateMatrixWorld(true); }
      // no começo do chute o braço passa por fora (para o lado, quase na horizontal) a caminho de trás, nunca
      // apontando para o fundo; depois cola ao longo do corpo
      mirar(b.ombro, b.cotovelo, _dir.set(0.3 * b.lado, -0.25, -1).normalize().lerp(_b4.set(b.lado, -0.08, 0.1).normalize(), fora).normalize().applyQuaternion(_bq), cola);
      mirar(b.cotovelo, b.ponta, _dir.set(0.22 * b.lado, -0.2, -1).normalize().lerp(_b4.set(0.9 * b.lado, -0.12, -0.4).normalize(), fora).normalize().applyQuaternion(_bq), cola);
      if (b.pe) { b.ponta.getWorldPosition(_b1); b.pe.parent.worldToLocal(_b1); b.pe.position.lerp(_b1, w); b.pe.updateMatrixWorld(true); }
    }
  }

  // ── patas procedurais (no chão e nos pulos; fora d'água e fora do tronco/parede) ──
  // Cada pata é uma IK de 2 ossos (quadril→joelho→tornozelo; ombro→cotovelo→mão) mais o pé, com alvos por fase:
  //   SENTADO  traseiras em Z (coxa para fora/frente ~45°, canela para trás, pé longo para a frente) e mãos no chão à
  //            frente do ombro; o tronco a 35° e o quadril a 10 cm do chão (o corpo é posto pela altura do quadril)
  //   TRAVADO  antecipação, impulso e pouso: pés (e mãos) presos no mundo onde estavam; o quadril desce/sobe e a perna
  //            dobra/estica sozinha até esticar toda (aí o pé solta do chão)
  //   VOO      depois de soltar: perna esticada para trás e para baixo → recolhe em Z até o alto → desce já na pose de
  //            sentar; braços vão para trás no impulso, dobram embaixo do peito e esticam à frente para o pouso
  const _pH = new THREE.Vector3(), _pA = new THREE.Vector3(), _pT = new THREE.Vector3(), _pK = new THREE.Vector3(), _pS = new THREE.Vector3();
  const _pF = new THREE.Vector3(), _pG = new THREE.Vector3(), _pu = new THREE.Vector3(), _pe1 = new THREE.Vector3(), _pe2 = new THREE.Vector3(), _pX = new THREE.Vector3();
  const _mc = new THREE.Matrix4(), _mp = new THREE.Matrix4(), _mpi = new THREE.Matrix4(), _qpv = new THREE.Quaternion();
  const ss = THREE.MathUtils.smoothstep, lerpV = (a, b, t) => a.lerp(b, t);
  const doCorpo = (v) => v.applyMatrix4(corpo.matrixWorld), paraCorpo = (v) => v.applyMatrix4(_mc);   // corpo-local (chão em y = 0) ↔ mundo
  const doPivo = (v) => v.applyMatrix4(pivo.matrixWorld), paraPivo = (v) => v.applyMatrix4(_mpi);
  const VIRA = 0.38, _mp3 = new THREE.Matrix4();
  /** joelho/cotovelo de uma IK de 2 ossos (mundo); o alvo fica no alcance. Com teto, o joelho fica abaixo da linha lateral */
  function ik2(R, a, b, alvo, polo, comTeto, out, ant = null) {
    _pu.subVectors(alvo, R); let d = _pu.length(); if (d < 1e-6) { _pu.set(0, -1, 0); d = 1e-3; } else _pu.divideScalar(d);
    d = THREE.MathUtils.clamp(d, Math.abs(a - b) + 1e-3, (a + b) * 0.999); alvo.copy(R).addScaledVector(_pu, d);
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    _pe1.copy(polo).addScaledVector(_pu, -polo.dot(_pu)); if (_pe1.lengthSq() < 1e-8) _pe1.set(1, 0, 0).addScaledVector(_pu, -_pu.x); _pe1.normalize();
    _pe2.crossVectors(_pu, _pe1);
    const ponto = (t, v) => v.copy(R).addScaledVector(_pu, x).addScaledVector(_pe1, h * Math.cos(t)).addScaledVector(_pe2, h * Math.sin(t));
    if (!comTeto) return ponto(0, out);
    // sem estalo: nota contínua (mais perto do polo, multa por passar da linha lateral do tronco)
    // ant: onde o joelho estava no quadro anterior (no pivô); longe dele custa, para não trocar de lado de um quadro para o outro
    const nota = (t) => { ponto(t, _pX).applyMatrix4(_mpi); return Math.cos(t) - 25 * Math.max(0, _pX.y - tetoJoelho(_pX.z)) - (ant ? 3 * _pX.distanceTo(ant) : 0); };
    let bt = 0, bn = nota(0);
    for (let i = 1; i < 32; i++) { const t = (i / 32) * 2 * Math.PI - Math.PI, n = nota(t); if (n > bn) { bn = n; bt = t; } }
    for (let i = -4; i <= 4; i++) { const t = bt + i * Math.PI / 128, n = nota(t); if (n > bn + 1e-9) { bn = n; bt = t; } }
    // mesmo com a multa, a melhor nota às vezes trocava de lado de uma vez (o joelho pulava ~0,5 m num quadro só, no alto do pulo e ao soltar do
    // tronco): agora ele dá a volta no círculo dele, no máximo VIRA rad por quadro
    if (ant) { _pX.copy(ant).applyMatrix4(_mp3.copy(_mpi).invert()).sub(R).addScaledVector(_pu, -x); const c = _pX.dot(_pe1), q = _pX.dot(_pe2); if (h > 1e-3 && c * c + q * q > 1e-5) { const ta = Math.atan2(q, c), g = Math.atan2(Math.sin(bt - ta), Math.cos(bt - ta)); if (Math.abs(g) > VIRA) bt = ta + Math.sign(g) * VIRA; } }
    return ponto(bt, out);
  }
  /** põe a cadeia nos pontos: raiz→meio→fim e fim→ponta (o pé), com força w; devolve onde o fim e a ponta ficaram */
  function aplicarCadeia(o1, o2, o3, o4, alvoPe, K, A, T, w) {
    mirar(o1, o2, _pF.subVectors(K, o1.getWorldPosition(_pG)).normalize(), w);
    mirar(o2, o3, _pF.subVectors(A, o2.getWorldPosition(_pG)).normalize(), w);
    mirar(o3, o4, _pF.subVectors(T, o3.getWorldPosition(_pG)).normalize(), w);
    if (alvoPe) { o4.getWorldPosition(_pG); alvoPe.parent.worldToLocal(_pG); alvoPe.position.lerp(_pG, w); alvoPe.updateMatrixWorld(true); }
  }
  // troca de modo de uma pata (encolhida, travada, pouso, voo, sentada): por 0,12 s sai da última pose (guardada no
  // pivô, então acompanha o corpo) em vez de pular para a nova
  function trocaMacia(c, modo, dt, alvo, dir) {
    if (c.modo && modo !== c.modo && c.ult) c.de = { A: c.ult.A.clone(), D: c.ult.D?.clone(), t: 0 };
    c.modo = modo;
    if (c.de) {
      c.de.t += dt; const r = ss(c.de.t, 0, 0.12);
      if (r >= 1) c.de = null;
      else { alvo.copy(doPivo(c.de.A.clone()).lerp(alvo, r)); if (dir && c.de.D) dir.copy(c.de.D.clone().applyQuaternion(_qpv).lerp(dir, r).normalize()); }
    }
  }
  const guardar = (c, alvo, dir) => { c.ult = { A: paraPivo(alvo.clone()), D: dir ? dir.clone().applyQuaternion(_qpv.clone().invert()) : null }; };
  function patas(dt, giro) {
    const alvoW = s.nadando || s.estado === 'escala' || s.estado === 'banho' || s.grudado ? 0 : 1;
    s.wP = dt > 0 && s.wP != null ? THREE.MathUtils.damp(s.wP, alvoW, 10, dt) : alvoW;
    const w = s.wP; if (w < 0.01 || !PERNA[0].quadril) { for (const c of [...PERNA, ...BRACO]) { c.ult = null; c.modo = null; c.de = null; c.kAnt = null; c.dobraAnt = null; } return; }
    // hodômetro: o que a física andou (x, z). Um ponto travado no chão fica onde estava mesmo se o sapo for posto em
    // outro lugar (esteira do estúdio, troca de cena): mundo = captura + (posição − posição na captura) − (andado desde então)
    s.odoX = (s.odoX ?? 0) + s.vx * dt; s.odoZ = (s.odoZ ?? 0) + s.vz * dt;
    // e gira junto com o rumo (virando parado, os pés giram em volta dele; presos no mundo, as pernas se cruzariam)
    const travar = (v) => ({ v: v.clone(), x: s.x, z: s.z, ox: s.odoX, oz: s.odoZ, r: MA.r });
    const travado = (t) => {
      const v = t.v.clone().add(_pX.set((s.x - t.x) - (s.odoX - t.ox), 0, (s.z - t.z) - (s.odoZ - t.oz)));
      const g = MA.r - t.r; if (Math.abs(g) < 1e-6) return v;
      const dx = v.x - MA.x, dz = v.z - MA.z, c = Math.cos(g), sn = Math.sin(g);
      v.x = MA.x + dx * c + dz * sn; v.z = MA.z - dx * sn + dz * c; return v;
    };
    // altura do corpo: o quadril a s.quadril do chão (amortecido); rolando (cambalhota) o corpo gira em volta do pivô
    // pernas com mola: no pouso o quadril afunda, passa do ponto e volta (joelho que amortece); andando, a suavização de antes
    if (!(dt > 0) || s.quadril == null) { s.quadril = s.quadrilAlvo ?? SENTADO.quadril; ORG.qV = 0; } else if (MA.w > 0.02 || s.miudo) { s.quadril = THREE.MathUtils.damp(s.quadril, s.quadrilAlvo ?? SENTADO.quadril, MA.w > 0.02 ? 10 : 25, dt); ORG.qV = 0; }
    else { const e = s.estado, K = e === 'agacha' || s.carga !== null ? 520 : e === 'ar' ? 300 : 210, C = 2 * Math.sqrt(K) * (e === 'agacha' || e === 'ar' ? 0.85 : 0.5); [s.quadril, ORG.qV] = molar(s.quadril, ORG.qV, s.quadrilAlvo ?? SENTADO.quadril, K, C, dt); if (s.quadril < 0.014) { s.quadril = 0.014; ORG.qV = Math.max(0, ORG.qV); } if (s.quadril > 0.24) s.quadril = 0.24; }
    const rolando = giro !== 0;
    const y0 = pivo.position.y; pivo.position.y = 0; corpo.updateMatrixWorld(true); _mc.copy(corpo.matrixWorld).invert();
    _pH.set(0, 0, 0); for (const p of PERNA) _pH.add(p.quadril.getWorldPosition(_pG)); paraCorpo(_pH.multiplyScalar(0.5));
    pivo.position.y = THREE.MathUtils.lerp(y0, s.quadril - _pH.y + MA.sobe, rolando ? 0 : w); corpo.updateMatrixWorld(true);
    _mp.copy(pivo.matrixWorld); _mpi.copy(_mp).invert(); pivo.getWorldQuaternion(_qpv);
    // fase
    const marcha = MA.on, e = marcha ? 'chao' : s.estado, voo = e === 'ar', miudo = !!s.miudo && !marcha;
    const k = voo ? THREE.MathUtils.clamp(0.5 - s.vy / (2 * Math.max(1, s.vy0)), 0, 1) : 0;
    // voo que saiu de uma antecipação (pulo, saltinho): os pés seguem travados até a perna esticar. Caindo de uma
    // borda, do tronco ou da parede, não há impulso: sem trava
    if (voo && s.estAntP !== 'ar') s.lancado = s.estAntP === 'agacha' || !!s.travaAntP;   // (o mega sai direto da carga)
    s.estAntP = e;
    const trava = e === 'agacha' || e === 'pouso' || s.carga !== null || (voo && s.lancado && !s.soltouPe && !rolando);
    s.travaAntP = trava;
    const chaveP = !trava ? null : e === 'pouso' ? 'po' : 'ag', chaveB = e === 'pouso' ? 'po' : e === 'agacha' || s.carga !== null ? 'ag' : null;
    if (!voo) { s.soltouPe = false; s.tSolta = null; s.lancado = false; for (const p of PERNA) p.solta = null; }
    const uP = e === 'pouso' ? THREE.MathUtils.clamp(s.t / (miudo ? s.miudo.po : s.alto ? T_POUSO_ALTO : T_POUSO), 0, 1) : 0;
    const amp = miudo ? 0.35 : 1;   // o saltinho do andar usa as mesmas fases, menores
    s.dobraW = dt > 0 ? THREE.MathUtils.damp(s.dobraW ?? 1, voo || rolando ? 0 : 1, 14, dt) : s.dobraW ?? 1;
    for (const p of PERNA) {
      if (!p.joelho || !p.tornozelo || !p.ponta) continue;
      const l = p.lado, H = p.quadril.getWorldPosition(new THREE.Vector3());
      const a = H.distanceTo(p.joelho.getWorldPosition(_pG)), b = _pG.distanceTo(p.tornozelo.getWorldPosition(_pX)), c = _pX.distanceTo(p.ponta.getWorldPosition(_pG));
      // SENTADO (corpo-local, chão em y = 0): tornozelo ao lado e um pouco atrás do quadril, rente ao chão; pé para a frente
      const Hc = paraCorpo(H.clone());
      const sentA = doCorpo(new THREE.Vector3(Hc.x + 0.07 * l, 0.04, Hc.z - 0.035)), sentDir = doCorpo(new THREE.Vector3(-0.02 * l, -0.18, 1).normalize().add(Hc)).sub(doCorpo(Hc.clone()));
      // calcanhar e ponta do pé, cada um no chão que há embaixo dele
      { const pt = sentA.clone().addScaledVector(sentDir, c); pt.y = Math.max(pt.y, planoY(pt.x, pt.z) + 0.002); const a0 = sentA.clone(); pisar(sentA, p.mA ??= {}, dt); pisar(pt, p.mT ??= {}, dt); if (a0.distanceToSquared(sentA) > 1e-12 || pt.y > planoY(pt.x, pt.z) + 0.05 || Math.abs(pt.y - planoY(pt.x, pt.z)) > 0.004) sentDir.subVectors(pt, sentA).normalize(); }
      if (p.outA && chaveP && chaveP !== p.chave) {
        // trava sempre no chão (pulo pedido no ar de um saltinho: o corpo desce ao chão neste quadro). Ainda voltando de
        // outra animação (escalada, nado: peso baixo), a pose de verdade é uma mistura: trava na pose de sentar
        const ok = w > 0.9, tA = ok ? p.outA.clone() : sentA.clone(), tT = ok ? p.outT.clone() : sentA.clone().addScaledVector(sentDir, c);
        { const g = pisoEm(tA.x, tA.z); tA.y = g + THREE.MathUtils.clamp(tA.y - g, 0.02, 0.06); tT.y = pisoEm(tT.x, tT.z) + 0.003; }
        p.lkA = travar(tA); p.lkT = travar(tT);
      }
      p.chave = chaveP;
      if (p.lkA) { p.travaA = travado(p.lkA); p.travaT = travado(p.lkT); }
      let A, D;   // tornozelo e direção do pé (mundo)
      if (rolando || (s.bola && voo)) { A = doPivo(paraPivo(H.clone()).add(new THREE.Vector3(0.15 * l, -0.125, -0.1))); D = new THREE.Vector3(0.3 * l, -0.05, 1).normalize().applyQuaternion(_qpv); }
      else if (trava && p.travaA && e !== 'pouso') { A = p.travaA.clone(); D = _pF.subVectors(p.travaT, p.travaA).normalize().clone(); }   // pé inteiro preso: o dedo fica no lugar
      else if (e === 'pouso' && p.travaA) {
        const u = ss(uP, 0.45, 1); A = p.travaA.clone().lerp(sentA, u); D = _pF.subVectors(p.travaT, p.travaA).normalize().lerp(sentDir, u).normalize().clone();
      } else if (voo) {
        // depois de soltar o chão: da perna esticada para trás e para baixo (onde o impulso a deixou, presa ao corpo)
        // recolhe em Z até o alto do pulo; descendo, vai para a pose de sentar (pronta para o pouso)
        const Hp = paraPivo(H.clone()), tuckA = Hp.clone().add(s.ensaio ? new THREE.Vector3(0.17 * l, -0.17, -0.06) : new THREE.Vector3(0.15 * l, -0.125, -0.1)), tuckD = (s.ensaio ? new THREE.Vector3(0.35 * l, -0.85, 0.35) : new THREE.Vector3(0.3 * l, -0.05, 1)).normalize();   // na vitrine ele sobe reto: os pés pendem soltos em vez de apontar para a frente
        let pA = tuckA, pD = tuckD;
        if (p.solta) {
          const estica = s.ensaio || miudo ? 0 : s.alto ? 1 : 0.6, solto = s.t - s.tSolta, reta = Hp.clone().addScaledVector(new THREE.Vector3(0.1 * l, -0.2 - 0.12 * THREE.MathUtils.clamp(s.vy / Math.max(1, s.vy0), -1, 1), -1).normalize(), (a + b) * 0.985), retaD = new THREE.Vector3(0.1 * l, -0.22, -1).normalize();
          const u0 = ss(solto, 0, Math.max(0.1, s.vy0 / G - s.tSolta)), vai = ss(solto, 0, 0.13), volta = Math.max(ss(k + 0.012 * l, 0.36, 0.74), ss(solto, 0.1, 0.24) * (1 - ss(s.y - Math.max(s.chaoY, pisoEm(s.x + s.vx * 0.14, s.z + s.vz * 0.14)), 0.12, 0.4)));   // as duas quase juntas, uma um tico antes da outra
          pA = p.solta.A.clone().lerp(tuckA, u0).lerp(p.solta.A.clone().lerp(reta, vai).lerp(tuckA, volta), estica); pD = p.solta.D.clone().lerp(tuckD, u0).lerp(p.solta.D.clone().lerp(retaD, vai).lerp(tuckD, Math.max(volta * 0.8, ss(k + 0.012 * l, 0.46, 0.84))), estica).normalize();
        }
        A = doPivo(pA); D = pD.applyQuaternion(_qpv);
        const desce = ss(k, 0.55, 0.92); A.lerp(sentA, s.ensaio ? 0.5 * desce : desce); D.lerp(sentDir, desce).normalize();
      } else if (marcha) {
        const T = sentA.clone().addScaledVector(sentDir, c); A = sentA;
        MA.pata(l > 0 ? 'BackL' : 'BackR', A, T, p.outA && w > 0.9 ? { A: p.outA, T: p.outT } : null, pisoEm, 0.035, [ARCO.calcanhar, ARCO.ponta], dt); D = T.sub(A).normalize();
      } else { A = sentA; D = sentDir; }
      trocaMacia(p, rolando || (s.bola && voo) ? 'rola' : trava && p.travaA && e !== 'pouso' ? 'trava' : e === 'pouso' && p.travaA ? 'pouso' : voo ? 'voo' : marcha ? 'marcha' : 'sent', dt, A, D);
      // nada abaixo do chão (senão a trava de "pé na terra" levantaria o corpo todo)
      const naBola = rolando || (s.bola && voo);   // encolhido girando: a bolinha rola por cima das patas
      if (marcha) p.eA = p.eT = undefined; else if (!naBola) erguer(A, p.eA ??= {}, 0.01, dt);
      const polo = new THREE.Vector3(l * (1 - 0.95 * s.dobraW), 0.1 + 0.9 * s.dobraW, 0.7).normalize().applyQuaternion(_qpv);   // no ar, joelho para a frente e ~45° para fora; no chão, para cima e para a frente: coxa e canela fecham em Z rente ao corpo
      const K = ik2(H, a, b, A, polo, true, new THREE.Vector3(), w > 0.9 ? p.kAnt : null);
      p.kAnt = paraPivo(K.clone());
      const T = A.clone().addScaledVector(D, c);   // travado: D aponta para o dedo preso (o pé inteiro fica no lugar)
      if (!naBola && !marcha) erguer(T, p.eT ??= {}, 0.002, dt);
      // no impulso o pé solta quando a perna estica toda (ou passou o tempo de empurrar): guarda a pose (no corpo)
      if (voo && trava && (s.soltouPe || H.distanceTo(p.travaA) > (a + b) * 0.97 || s.t > (miudo ? 0.035 : 0.14))) {
        s.soltouPe = true; if (s.tSolta == null) s.tSolta = s.t;
        p.solta = { A: paraPivo(A.clone()), D: _pF.subVectors(T, A).normalize().applyQuaternion(_qpv.clone().invert()).clone() };
      }
      guardar(p, A, D);
      aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, K, A, T, w);
      p.outA = p.tornozelo.getWorldPosition(p.outA ?? new THREE.Vector3()); p.outT = p.ponta.getWorldPosition(p.outT ?? new THREE.Vector3());
    }
    s.poloW = THREE.MathUtils.damp(s.poloW ?? 0, voo && !rolando && k < 0.72 ? amp : 0, voo ? 18 : 24, dt);   // sem estalo ao sair/voltar do chão
    for (const bq of BRACO) {
      if (!bq.ombro || !bq.cotovelo || !bq.ponta) continue;
      const l = bq.lado, S = bq.ombro.getWorldPosition(new THREE.Vector3());
      const a = S.distanceTo(bq.cotovelo.getWorldPosition(_pG)), b = _pG.distanceTo(bq.ponta.getWorldPosition(_pX));
      const Sc = paraCorpo(S.clone()), Sp = paraPivo(S.clone());
      const sent = doCorpo(new THREE.Vector3(Sc.x - 0.01 * l, 0.003, Sc.z + 0.12)); pisar(sent, bq.mS ??= {}, dt);
      if (bq.outM && chaveB && chaveB !== bq.chave) { const t = (w > 0.9 ? bq.outM : sent).clone(); t.y = pisoEm(t.x, t.z) + 0.003; bq.lk = travar(t); }
      bq.chave = chaveB;
      if (bq.lk) bq.trava = travado(bq.lk);
      let M;
      if (rolando || (s.bola && voo)) M = doPivo(Sp.clone().add(new THREE.Vector3(0.08 * l, -0.25, 0.12)));
      else if (chaveB === 'ag' && bq.trava) M = bq.trava.clone();
      else if (chaveB === 'po' && bq.trava) { const u = ss(uP, 0.35, 1); M = bq.trava.clone().lerp(sent, u); M.y += 0.05 * Math.sin(Math.PI * u) * (1 - (miudo ? 0.6 : 0)); }
      else if (voo) {
        // impulso: braços para trás ao longo do corpo → dobrados embaixo do peito no alto → esticados à frente/baixo
        // alcance até ~0,92 do braço: cotovelo sempre um pouco dobrado (~135–145°), nunca reto
        const tras = doPivo(Sp.clone().addScaledVector(new THREE.Vector3(0.3 * l, -0.3, -1).normalize(), (a + b) * 0.88));
        const dobra = doPivo(Sp.clone().add(new THREE.Vector3(0.1 * l, -0.28, 0.14)));
        const frente = doCorpo(Sc.clone().addScaledVector(new THREE.Vector3(0.12 * l, -1, 0.6).normalize(), (a + b) * 0.92)); frente.y = Math.max(frente.y, s.y + 0.003);
        M = tras.lerp(dobra, ss(k, 0.1, 0.5)).lerp(frente, ss(k, 0.5, 0.85));
        M = sent.clone().lerp(M, amp);
        if (bq.trava && s.lancado) M = bq.trava.clone().lerp(M, ss(s.t, 0, 0.12));
        // a mão que sai do chão no impulso vem junto: o braço nunca estica todo (fica em ~140°)
        const dM = _pF.subVectors(M, S), lim = (a + b) * 0.94; if (dM.length() > lim) M = S.clone().addScaledVector(dM.normalize(), lim);
      } else if (marcha) { M = sent; MA.pata(l > 0 ? 'FrontL' : 'FrontR', M, null, bq.outM && w > 0.9 ? { A: bq.outM } : null, pisoEm, 0.003, [ARCO.mao], dt); }
      else M = sent;
      trocaMacia(bq, rolando || (s.bola && voo) ? 'rola' : chaveB === 'ag' && bq.trava ? 'trava' : chaveB === 'po' && bq.trava ? 'pouso' : voo ? 'voo' : marcha ? 'marcha' : 'sent', dt, M, null);
      guardar(bq, M, null);
      // no voo o cotovelo abre ~18° para fora do plano do corpo; no chão, como antes (~45°, apoiado)
      // pólo do voo montado em volta da reta ombro→mão: dobra para trás/cima no plano do corpo, girada 18° para fora
      const u = paraPivo(M.clone()).sub(Sp).normalize(), dobraV = _pH.set(1, 0, 0).cross(u);
      // lado da dobra: o mesmo do quadro anterior (contínuo; o braço varre de trás até a frente e nenhuma referência fixa
      // serve para todo o arco); sem histórico, para trás/cima
      if (dobraV.dot(bq.dobraAnt ?? _pX.set(0, 0.4, -1)) < 0) dobraV.negate();
      bq.dobraAnt = (bq.dobraAnt ?? new THREE.Vector3()).copy(dobraV).normalize();
      const lat = new THREE.Vector3(1, 0, 0).addScaledVector(u, -u.x).normalize().multiplyScalar(l);
      const poloVoo = dobraV.normalize().multiplyScalar(Math.cos(0.31)).addScaledVector(lat, Math.sin(0.31));
      const polo = new THREE.Vector3(0.85 * l, e === 'pouso' || (voo && k > 0.7) ? 0.2 : -0.05, -1).normalize().lerp(poloVoo, s.poloW).normalize().applyQuaternion(_qpv);
      const E = ik2(S, a, b, M, polo, false, new THREE.Vector3());
      mirar(bq.ombro, bq.cotovelo, _pF.subVectors(E, bq.ombro.getWorldPosition(_pG)).normalize(), w);
      mirar(bq.cotovelo, bq.ponta, _pF.subVectors(M, bq.cotovelo.getWorldPosition(_pG)).normalize(), w);
      if (bq.pe) { bq.ponta.getWorldPosition(_pG); bq.pe.parent.worldToLocal(_pG); bq.pe.position.lerp(_pG, w); bq.pe.updateMatrixWorld(true); }
      bq.outM = bq.ponta.getWorldPosition(bq.outM ?? new THREE.Vector3());
    }
    MA.fimPatas();
  }
  // Grudado na pedra, como uma perereca no vidro: palmas acima dos ombros, pés espalmados ao lado do quadril e joelhos para
  // fora. As mãos chegam antes dos pés; escorregando, cada pata segura um instante e se solta de novo, alternadas.
  const _gn = new THREE.Vector3(), _gt = new THREE.Vector3(), _gc = new THREE.Vector3(), SOBE = new THREE.Vector3(0, 1, 0);
  /** deitado na rede, de barriga para cima: uma mão atrás da cabeça, a outra na barriga (de vez em quando coça), pernas cruzadas com o
   *  pé de cima balançando, cabeça caída de lado e a respiração na barriga. Alvos no pivô: −Y é o lado da barriga (para cima) */
  const _rx = [0, 1, 2, 3, 4].map(() => new THREE.Vector3()), relax = { w: 0, coca: 0, prox: 4, cab: 0 };
  function relaxar(dt) {
    relax.w = s.deitado > 0.6 ? THREE.MathUtils.damp(relax.w, 1, 3.2, dt) : THREE.MathUtils.damp(relax.w, 0, 16, dt); s.dorme = relax.w;
    if (relax.w < 0.01 || !PERNA[0].ponta) { relax.w = s.deitado > 0.6 ? relax.w : 0; relax.prox = 4; return; }
    const w = relax.w, t = s.tt, resp = Math.sin(t * 2.03), [H, A, K, T, D] = _rx; corpo.updateMatrixWorld(true); pivo.getWorldQuaternion(_qpv);
    if ((relax.prox -= dt) <= 0) { relax.prox = 7 + Math.random() * 6; relax.coca = 1.6; } relax.coca = Math.max(0, relax.coca - dt);
    const dir = (x, y, z) => D.set(x, y, z).normalize().applyQuaternion(_qpv), em = (v, x, y, z) => doPivo(v.set(x, y, z)), dist = (a, b) => a.getWorldPosition(_pG).distanceTo(b.getWorldPosition(_pX));
    // cabeça: tomba para o lado devagar, vira uma vez ou outra
    relax.cab = THREE.MathUtils.damp(relax.cab, Math.sin(t * 0.23) > -0.35 ? 0.5 : -0.35, 1.1, dt);
    if (osCabeca) { girarNoMundo(osPescoco, _eixo2.copy(LADO).applyQuaternion(_qpv), 0.5 * w); girarNoMundo(osCabeca, _eixo2.set(0, 0, 1).applyQuaternion(_qpv), relax.cab * w); girarNoMundo(osCabeca, _eixo2.copy(LADO).applyQuaternion(_qpv), (0.55 + 0.05 * resp) * w); osCabeca.updateMatrixWorld(true); }
    const coca = relax.coca > 0 ? Math.sin(t * 24) * Math.min(1, relax.coca * 3) : 0;
    for (const b of BRACO) {
      if (!b.ponta) continue; const nuca = b.lado < 0, a = dist(b.ombro, b.cotovelo), c = dist(b.cotovelo, b.ponta); b.ombro.getWorldPosition(H);
      if (nuca) em(A, -0.14, 0.17, 0.3); else em(A, 0.03 + 0.045 * coca, -0.2 - 0.012 * resp, -0.02 + 0.03 * coca);
      ik2(H, a, c, A, dir(nuca ? -1 : 1, nuca ? -0.1 : 0.15, nuca ? 0.5 : -0.35), false, K);
      mirar(b.ombro, b.cotovelo, T.subVectors(K, b.ombro.getWorldPosition(_pG)).normalize(), w); mirar(b.cotovelo, b.ponta, T.subVectors(A, b.cotovelo.getWorldPosition(_pG)).normalize(), w);
      if (b.pe) { b.ponta.getWorldPosition(_pG); b.pe.parent.worldToLocal(_pG); b.pe.position.lerp(_pG, w); b.pe.updateMatrixWorld(true); }
    }
    const joelho = new THREE.Vector3();
    for (const p of [PERNA[1], PERNA[0]]) {   // primeiro a de baixo, dobrada; depois a de cima, com o tornozelo no joelho dela
      if (!p.joelho || !p.tornozelo) continue; const baixo = p.lado < 0, a = dist(p.quadril, p.joelho), c = dist(p.joelho, p.tornozelo), f = dist(p.tornozelo, p.ponta); p.quadril.getWorldPosition(H);
      if (baixo) em(A, -0.13, -0.24, -0.5); else A.copy(joelho).addScaledVector(dir(0.2, -1, 0), 0.075);
      ik2(H, a, c, A, baixo ? dir(-0.35, -1, 0) : dir(1, -0.75, 0.1), false, K); if (baixo) joelho.copy(K);
      if (baixo) dir(-0.1, 0.35, -1); else dir(-0.8, 0.15 + 0.4 * Math.sin(t * 2.7), -0.6); T.copy(A).addScaledVector(D, f);
      aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, K, A, T, w);
    }
  }
  /** pendurado na língua (serra-gancho.js): pernas soltas e dobradas, cada uma atrasada do balanço no seu tempo, braços moles na frente do peito, cabeça erguida e a boca
   *  esticada para a argola. s.pendura = { o: ângulo do balanço, w: velocidade dele, k: 0 a 1, quanto da pose } */
  const pende = { w: 0, k: 1, L: [0, 1, 2, 3].map(() => [0, 0]) }, _dx = [0, 1, 2, 3, 4].map(() => new THREE.Vector3());
  function pendurar(dt) {
    const q = s.pendura; pende.w = q ? THREE.MathUtils.damp(pende.w, q.k, 11, dt) : dt > 0 ? THREE.MathUtils.damp(pende.w, 0, 16, dt) : 0; if (q) pende.o = q.o;
    s.bocaMalha.scale.z = s.bocaBase.z * (1 + 1.9 * pende.w); if (pende.w < 0.01 || !PERNA[0].ponta) { pende.w = q ? pende.w : 0; for (const m of pende.L) m[0] = m[1] = 0; return; }
    const w = pende.w, t = s.tt, [H, A, K, T, D] = _dx; corpo.updateMatrixWorld(true); pivo.getWorldQuaternion(_qpv); const qc = corpo.quaternion, dir = (v, x, y, z) => v.set(x, y, z).normalize().applyQuaternion(qc), dist = (a, b) => a.getWorldPosition(_pG).distanceTo(b.getWorldPosition(_pX));
    if (osCabeca) { girarNoMundo(osCabeca, _eixo2.copy(LADO).applyQuaternion(_qpv), -0.3 * w); osCabeca.updateMatrixWorld(true); }
    // a boca fica na linha da argola: o corpo recua até a língua sair reta para ela
    { const sr = Math.sin(s.rumo), cr = Math.cos(s.rumo); s.bocaMalha.getWorldPosition(_pG); const d = (_pG.x - s.x) * sr + (_pG.z - s.z) * cr + 0.5 * Math.sin(pende.o ?? 0); corpo.position.x -= sr * d * w; corpo.position.z -= cr * d * w; corpo.updateMatrixWorld(true); }
    // cada membro é um pêndulo pequeno puxado pelo balanço (chega depois dele)
    pende.L.forEach((m, i) => { const alvo = THREE.MathUtils.clamp(-(q?.w ?? 0) * (i < 2 ? 0.3 : 0.2), -0.6, 0.6) + (i < 2 ? 0.14 : 0.1) * Math.sin(t * (2.1 + 0.23 * i) + i * 2.2); [m[0], m[1]] = molar(m[0], m[1], alvo, i % 2 ? 42 : 55, 5, dt); });
    PERNA.forEach((p, i) => {
      if (!p.joelho || !p.tornozelo || !p.ponta) return; const l = p.lado, g = pende.L[i][0], a = dist(p.quadril, p.joelho), b = dist(p.joelho, p.tornozelo), c = dist(p.tornozelo, p.ponta); p.quadril.getWorldPosition(H);
      A.copy(H).addScaledVector(dir(D, 0.3 * l, -1, 0.1 + g), (a + b) * (i ? 0.7 : 0.62)); ik2(H, a, b, A, dir(_eixo2, 0.75 * l, 0.25, 1), false, K);
      T.copy(A).addScaledVector(dir(D, 0.25 * l, -0.9, 0.55 + g * 0.8), c); aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, K, A, T, w);
    });
    BRACO.forEach((q, i) => {
      if (!q.ombro || !q.cotovelo || !q.ponta) return; const l = q.lado, g = pende.L[i + 2][0], a = dist(q.ombro, q.cotovelo), b = dist(q.cotovelo, q.ponta); q.ombro.getWorldPosition(H);
      A.copy(H).addScaledVector(dir(D, 0.32 * l, -0.8, 0.62 + g), (a + b) * 0.8); ik2(H, a, b, A, dir(_eixo2, 0.8 * l, -0.5, -0.5), false, K);
      mirar(q.ombro, q.cotovelo, _pF.subVectors(K, q.ombro.getWorldPosition(_pG)).normalize(), w); mirar(q.cotovelo, q.ponta, _pF.subVectors(A, q.cotovelo.getWorldPosition(_pG)).normalize(), w);
      if (q.pe) { q.ponta.getWorldPosition(_pG); q.pe.parent.worldToLocal(_pG); q.pe.position.lerp(_pG, w); q.pe.updateMatrixWorld(true); }
    });
  }
  /** planando com a folha (ninho.js, planador.js e a subida do Cume): as duas mãos no cabo, uma acima da outra, a cabeça olhando para onde vai e as pernas soltas, levadas pelo ar.
   *  s.plana = { F: a folha (folha.js), gira: quanto tomba na curva (rad), v: velocidade (m/s), vento: 0 a 1 no vento que sobe } */
  const pl = { w: 0, cx: 0, cy: 0, gira: 0, v: 0, vento: 0, F: null, vyA: 0, L: [0, 1].map(() => [0, 0, 0, 0]) }, FOLHA0 = new THREE.Vector3(0, 0.3, 0.12), _pl = [0, 1, 2].map(() => new THREE.Vector3()), _cabo = { cima: new THREE.Vector3(), L: new THREE.Vector3(), R: new THREE.Vector3(), aperto: [1, 1] };
  function planar(dt) {
    const q = s.plana, noCorpo = (f) => f.parent === corpo; if (q) { pl.F = q.F; const k = 1 - Math.exp(-dt * 6); pl.gira += (q.gira - pl.gira) * k; pl.v += (THREE.MathUtils.clamp(q.v / 4.7, 0, 1) - pl.v) * k; pl.vento += (q.vento - pl.vento) * k; }
    pl.w = q ? THREE.MathUtils.damp(pl.w, 1, 13, dt) : dt > 0 ? THREE.MathUtils.damp(pl.w, 0, 15, dt) : 0; const F = pl.F?.folha; s.planaW = pl.w;
    if (pl.w < 0.01 || !PERNA[0].ponta || !F || !noCorpo(F)) { if (!q) { pl.w = 0; for (const m of pl.L) m.fill(0); if (F && noCorpo(F)) F.position.copy(FOLHA0); pl.F = null; } return; }
    const w = pl.w, t = s.tt, [H, A, K, T, D] = _dx, [G, S, P] = _pl, qc = corpo.quaternion, dir = (v, x, y, z) => v.set(x, y, z).normalize().applyQuaternion(qc), dist = (a, b) => a.getWorldPosition(_pG).distanceTo(b.getWorldPosition(_pX));
    corpo.updateMatrixWorld(true); pivo.getWorldQuaternion(_qpv);
    // a cabeça desce o nariz (o corpo está de pé), vira para dentro da curva e olha em volta de vez em quando
    pl.cy = THREE.MathUtils.damp(pl.cy, -pl.gira * 1.1 + 0.1 * Math.sin(t * 0.9), 4, dt); if (osCabeca) { girarNoMundo(osCabeca, _eixo2.copy(LADO).applyQuaternion(_qpv), (0.62 - 0.22 * pl.v - 0.2 * pl.vento) * w); girarNoMundo(osCabeca, _eixo2.set(0, 1, 0), pl.cy * w); osCabeca.updateMatrixWorld(true); }
    // a folha vai para onde as mãos alcançam: na frente do peito e acima da cabeça, com o cotovelo um pouco dobrado
    const Q = pl.F.PEGA, copa = pl.F.copa; S.set(0, 0, 0); let alc = 0; for (const b of BRACO) { S.add(b.ombro.getWorldPosition(_pG)); alc += (dist(b.ombro, b.cotovelo) + dist(b.cotovelo, b.ponta)) / 2; } paraCorpo(S.multiplyScalar(0.5));
    G.set(0, 0.86 + 0.02 * Math.sin(t * 2.2), 0.7).normalize().multiplyScalar(alc * (0.72 + 0.035 * Math.sin(t * 1.5) + 0.05 * pl.v - 0.05 * pl.vento)).add(S); P.set(...Q[1]).add(_pX.set(...Q[0])).multiplyScalar(0.5 * copa.scale.x).add(copa.position).applyQuaternion(F.quaternion); F.position.copy(FOLHA0).lerp(G.sub(P), w); F.updateWorldMatrix(false, true);
    // o cabo dentro das mãos: de tempos em tempos uma delas afrouxa, sobe um dedinho no cabo e aperta de novo
    let erro = 0; _cabo.cima.set(...Q[0]).sub(_pX.set(...Q[1])).transformDirection(copa.matrixWorld);
    BRACO.forEach((b, i) => {
      if (!b.ombro || !b.cotovelo || !b.ponta) return; const l = b.lado, a = dist(b.ombro, b.cotovelo), c = dist(b.cotovelo, b.ponta), u = ((t + i * 1.35) % 2.7) / 0.5, solta = u < 1 ? Math.sin(Math.PI * u) : 0, G1 = i ? _cabo.R : _cabo.L; b.ombro.getWorldPosition(H);
      _cabo.aperto[i] = 1 - solta; G1.set(Q[i][0], Q[i][1] + 0.035 * solta + 0.006 * Math.sin(t * 3.1 + i * 2), Q[i][2]).applyMatrix4(copa.matrixWorld);
      A.copy(G1).addScaledVector(dir(D, 0.75 * l, -0.25, -0.65), 0.062); T.copy(A);   // o pulso fica do lado de fora do cabo, atrás dele
      ik2(H, a, c, A, dir(_eixo2, l, -0.35 + 0.12 * Math.sin(t * 1.9 + i), -0.25), false, K); erro = Math.max(erro, T.distanceTo(A));
      mirar(b.ombro, b.cotovelo, _pF.subVectors(K, b.ombro.getWorldPosition(_pG)).normalize(), w); mirar(b.cotovelo, b.ponta, _pF.subVectors(A, b.cotovelo.getWorldPosition(_pG)).normalize(), w);
      if (b.pe) { b.ponta.getWorldPosition(_pG); b.pe.parent.worldToLocal(_pG); b.pe.position.lerp(_pG, w); b.pe.updateMatrixWorld(true); }
    }); s.pegaErro = erro;
    // cada perna é um pêndulo com o seu tempo: fica para trás com a velocidade, sai para fora na curva e bate de leve no ar
    const dvy = dt > 0 ? THREE.MathUtils.clamp((s.vy - pl.vyA) / dt, -14, 14) : 0; pl.vyA = s.vy;
    PERNA.forEach((p, i) => {
      if (!p.joelho || !p.tornozelo || !p.ponta) return; const l = p.lado, m = pl.L[i], f = 1 + 0.6 * pl.vento, a = dist(p.quadril, p.joelho), b = dist(p.joelho, p.tornozelo), c = dist(p.tornozelo, p.ponta);
      const atras = -0.12 - 0.62 * pl.v + (0.13 + 0.05 * pl.vento) * Math.sin(t * (2.3 + 0.35 * i) * f + i * 2.5) + 0.05 * Math.sin(t * 5.1 * f + i), fora = 0.24 * l + pl.gira * 0.9 + 0.06 * Math.sin(t * 1.7 + i * 1.9);
      [m[0], m[1]] = molar(m[0], m[1], atras, i ? 34 : 42, 5, dt); [m[2], m[3]] = molar(m[2], m[3], fora, i ? 38 : 32, 5, dt);
      const cheio = (i ? 0.8 : 0.7) + 0.1 * Math.sin(t * (1.5 + 0.2 * i) + i * 2) - 0.012 * dvy - 0.1 * pl.vento; p.quadril.getWorldPosition(H);
      A.copy(H).addScaledVector(dir(D, m[2], -1, m[0]), (a + b) * THREE.MathUtils.clamp(cheio, 0.5, 0.93)); ik2(H, a, b, A, dir(_eixo2, 0.6 * l, 0.2, 1), false, K);
      T.copy(A).addScaledVector(dir(D, m[2] + 0.12 * l, -0.85, m[0] * 1.15 + 0.12 * Math.sin(t * 3.7 * f + i * 1.4)), c); aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, K, A, T, w);
    });
  }
  function agarrar(dt) {
    const gr = s.grudado; for (const [k, v] of [['wGm', 30], ['wGp', 15]]) s[k] = gr ? THREE.MathUtils.damp(s[k] ?? 0, 1, v, dt) : 0;
    if (!gr || !PERNA[0].quadril) { for (const c of [...PERNA, ...BRACO]) c.lapa = null; return; }
    corpo.updateMatrixWorld(true); _gn.set(gr.nx, 0, gr.nz); _gt.set(-gr.nz, 0, gr.nx);   // para fora da pedra; para a direita dela
    _gc.set(MA.x, 0, MA.z).addScaledVector(_gn, -RAIO + 0.015);   // um ponto da face da pedra
    // barriga colada: o corpo chega na pedra até o quadril ficar ao alcance dos pés
    { let d = 0; for (const p of PERNA) d += p.quadril.getWorldPosition(_pG).sub(_gc).dot(_gn) / 2; corpo.position.addScaledVector(_gn, -THREE.MathUtils.clamp(d - 0.15, 0, 0.3) * s.wGp); corpo.updateMatrixWorld(true); }
    const naPedra = (v) => v.addScaledVector(_gn, _gc.dot(_gn) - v.dot(_gn));
    const patada = (c, R, ladoS, dl, dy, i) => {   // lugar da pata na pedra: fica preso até o corpo se afastar demais dele
      const ideal = naPedra(R.clone()).addScaledVector(_gt, ladoS * dl).addScaledVector(SOBE, dy + (i % 2 ? 0.035 : -0.02));
      if (!c.lapa) c.lapa = { v: ideal.clone(), de: ideal.clone(), t: 1 };
      const L = c.lapa; if (L.t >= 1 && L.v.distanceTo(ideal) > (gr.sobe > 0 ? 0.03 : 0.11)) { L.de.copy(L.v); L.t = 0; }
      if (L.t < 1) { L.t = Math.min(1, L.t + dt * (gr.sobe > 0 ? 30 : 11)); L.v.copy(L.de).lerp(ideal, ss(L.t, 0, 1)).addScaledVector(_gn, Math.sin(Math.PI * L.t) * 0.03); }
      return L.v.clone();
    };
    PERNA.forEach((p, i) => {
      if (!p.joelho || !p.tornozelo || !p.ponta) return;
      const H = p.quadril.getWorldPosition(new THREE.Vector3()), a = H.distanceTo(p.joelho.getWorldPosition(_pG)), b = _pG.distanceTo(p.tornozelo.getWorldPosition(_pX)), c = _pX.distanceTo(p.ponta.getWorldPosition(_pG));
      const lado = Math.sign(_pX.copy(H).sub(corpo.position).dot(_gt)) || p.lado;
      const A = patada(p, H, lado, 0.17, -0.13, i), D = _gt.clone().multiplyScalar(lado * 0.75).addScaledVector(SOBE, 0.45).normalize();
      A.addScaledVector(_gn, 0.03); const polo = _gt.clone().multiplyScalar(lado).addScaledVector(SOBE, 0.55).addScaledVector(_gn, 0.35).normalize();
      const K = ik2(H, a, b, A, polo, false, new THREE.Vector3()), T = naPedra(A.clone().addScaledVector(D, c));
      aplicarCadeia(p.quadril, p.joelho, p.tornozelo, p.ponta, p.pe, K, A, T, s.wGp);
    });
    BRACO.forEach((q, i) => {
      if (!q.ombro || !q.cotovelo || !q.ponta) return;
      const O = q.ombro.getWorldPosition(new THREE.Vector3()), a = O.distanceTo(q.cotovelo.getWorldPosition(_pG)), b = _pG.distanceTo(q.ponta.getWorldPosition(_pX));
      const lado = Math.sign(_pX.copy(O).sub(corpo.position).dot(_gt)) || q.lado, M = patada(q, O, lado, 0.1, 0.13, i + 1);
      const polo = _gt.clone().multiplyScalar(lado).addScaledVector(SOBE, -0.6).addScaledVector(_gn, 0.4).normalize(), E = ik2(O, a, b, M, polo, false, new THREE.Vector3()), w = s.wGm;
      mirar(q.ombro, q.cotovelo, _pF.subVectors(E, q.ombro.getWorldPosition(_pG)).normalize(), w); mirar(q.cotovelo, q.ponta, _pF.subVectors(M, q.cotovelo.getWorldPosition(_pG)).normalize(), w);
      if (q.pe) { q.ponta.getWorldPosition(_pG); q.pe.parent.worldToLocal(_pG); q.pe.position.lerp(_pG, w); q.pe.updateMatrixWorld(true); }
    });
  }
  /** raio da casca desenhada, naquele lado e naquela altura: o tronco é um cone de facetas (casca, no colisor da árvore) */
  function raioCasca(a, ang, y) {
    const c = a.casca; if (!c) return a.r; const p = Math.PI / c.n, f = (((ang - c.giro) % (2 * p)) + 2 * p) % (2 * p) - p;
    return THREE.MathUtils.lerp(c.r0, c.r1, THREE.MathUtils.clamp((y - c.y0) / (c.y1 - c.y0), 0, 1)) * Math.cos(p) / Math.cos(f);
  }
  // Subindo o tronco: ele abraça a árvore. Mão de um lado e pé do outro ficam presos na casca enquanto o outro par avança; quem marca o
  // passo é a distância andada (sobe, desce ou dá a volta), então a pata presa não escorrega. Parado, as quatro assentam.
  const ESC = { w: 0, arv: null, passo: 0, da: 0, dy: 0, bal: 0 }, PASSADA = 0.5, _ea = new THREE.Vector3(), _et = new THREE.Vector3(), _ek = new THREE.Vector3(), _eh = new THREE.Vector3(), _ep = new THREE.Vector3();
  const MEMBROS = [[BRACO[0], 0, 0], [PERNA[1], 0, 1], [BRACO[1], 1, 0], [PERNA[0], 1, 1]].map(([c, par, pe]) => ({ c, par, pe, a: 0, y: 0, a0: 0, y0: 0, no: false, A: new THREE.Vector3(), T: new THREE.Vector3() }));
  const naCasca = (a, ang, y, fora, v) => { const r = raioCasca(a, ang, y) + fora; return v.set(a.x + Math.sin(ang) * r, y, a.z + Math.cos(ang) * r); };
  function escalar(dt) {
    const a = s.estado === 'escala' ? s.arv : null; s.noTronco = null;
    s.escada = a ? MEMBROS : null;   // para o teste (tools/sapo/testar-escalada.mjs)
    ESC.w = a ? THREE.MathUtils.damp(ESC.w, 1, 16, dt) : dt > 0 ? THREE.MathUtils.damp(ESC.w, 0, 22, dt) : 0; if (!PERNA[0].ponta || !BRACO[0].ponta || ESC.w < 0.02) { if (!a) { ESC.w = 0; ESC.arv = null; } return; }
    corpo.updateMatrixWorld(true); const w = ESC.w;
    if (a) {
      const nova = ESC.arv !== a, R = raioCasca(a, s.angulo, s.y + 0.3); if (nova) { ESC.arv = a; ESC.passo = 0; ESC.da = ESC.dy = 0; ESC.ang = s.angulo; ESC.y = s.y; }
      let va = s.angulo - ESC.ang; va = Math.atan2(Math.sin(va), Math.cos(va)); const vy = s.y - ESC.y, anda = Math.hypot(va * R, vy); ESC.ang = s.angulo; ESC.y = s.y;
      // para onde ele vai (a pata livre pousa adiantada nesse sentido)
      const k = 1 - Math.exp(-dt * 14); if (anda > 1e-5) { ESC.da += (va / anda - ESC.da) * k; ESC.dy += (vy / anda - ESC.dy) * k; } else { ESC.da -= ESC.da * k; ESC.dy -= ESC.dy * k; }
      const antes = ESC.passo; ESC.passo += anda / PASSADA; if (anda <= 1e-5) { const meio = Math.ceil(ESC.passo * 2 - 1e-6) / 2; ESC.passo = Math.min(meio, ESC.passo + dt * 3.2); }
      ESC.bal = THREE.MathUtils.damp(ESC.bal, anda > 1e-5 ? 1 : 0, 10, dt);
      // barriga na casca, com o corpo gingando para o lado da mão que segura
      _gn.set(Math.sin(s.angulo), 0, Math.cos(s.angulo)); let d = 0, h = 0; for (const p of PERNA) { p.quadril.getWorldPosition(_pG); d += ((_pG.x - a.x) * _gn.x + (_pG.z - a.z) * _gn.z) / 2; h += _pG.y / 2; }
      corpo.position.addScaledVector(_gn, THREE.MathUtils.clamp(raioCasca(a, s.angulo, h) + QUADRIL_CASCA - d, -0.5, 0.5) * w); corpo.position.y += 0.018 * Math.cos(ESC.passo * 4 * Math.PI) * ESC.bal * w; corpo.updateMatrixWorld(true);
      const PATAS = (s.noTronco = { nx: _gn.x, nz: _gn.z, patas: ESC.patas ??= {} }).patas;
      for (const m of MEMBROS) {
        const { c, pe } = m, lado = -c.lado, L = pe ? c.tornozelo.getWorldPosition(_pG).distanceTo(c.ponta.getWorldPosition(_pX)) : 0, daT = lado * L * 0.6 / R;   // L: o comprimento do pé, que deita na casca para cima e para fora
        // o lugar de descanso: mãos acima dos ombros, pés ao lado do quadril, os dois dando a volta no tronco até onde o braço ou a perna alcança
        const casaA = s.angulo + lado * Math.min(pe ? 0.95 : 1.05, (pe ? ABRE_PE : ABRE_MAO) / R), casaY = Math.max(s.y + (pe ? ALTO_PE : ALTO_MAO), altura(s.x, s.z) + 0.05), u0 = ESC.passo + m.par * 0.5, u = (u0 - Math.floor(u0)) * 2;
        const vaiA = casaA + ESC.da * PASSADA * 0.25, vaiY = casaY + ESC.dy * PASSADA * 0.25, livre = u > 1e-6 && u < 1;
        if (nova) { m.a = m.a0 = casaA; m.y = m.y0 = casaY; m.no = false; }
        if (livre) { if (!m.no) { m.no = true; m.a0 = m.a; m.y0 = m.y; } const q = ss(u, 0, 0.92); let g = vaiA - m.a0; g = Math.atan2(Math.sin(g), Math.cos(g)); m.a = m.a0 + g * q; m.y = m.y0 + (vaiY - m.y0) * q; }
        else if (m.no) { m.no = false; m.a = vaiA; m.y = vaiY; }
        const ergue = livre ? Math.sin(Math.PI * Math.min(1, u / 0.92)) * 0.07 : 0;
        naCasca(a, m.a, m.y, (pe ? 0.05 : 0.012) + ergue, m.A); if (pe) naCasca(a, m.a + daT, m.y + L * 0.78, 0.012 + ergue * 1.3, m.T);
        const g = pe ? m.a + daT : m.a; (PATAS[(pe ? 'Back' : 'Front') + (c.lado > 0 ? 'L' : 'R')] ??= new THREE.Vector3()).set(Math.sin(g), 0, Math.cos(g));   // para onde a sola olha
        m.la = corpo.worldToLocal((m.la ?? new THREE.Vector3()).copy(m.A)); m.lt = corpo.worldToLocal((m.lt ?? new THREE.Vector3()).copy(m.T));
      }
    } else for (const m of MEMBROS) { corpo.localToWorld(m.A.copy(m.la)); corpo.localToWorld(m.T.copy(m.lt)); }   // largou o tronco: a pose se desfaz com o corpo, sem estalo
    s.cascaErro = 0; _ep.set(Math.sin(s.angulo), 0, Math.cos(s.angulo)); _et.set(-_ep.z, 0, _ep.x);
    for (const m of MEMBROS) {
      const { c, pe } = m, o = pe ? [c.quadril, c.joelho, c.tornozelo] : [c.ombro, c.cotovelo, c.ponta], H = o[0].getWorldPosition(_eh), l1 = H.distanceTo(o[1].getWorldPosition(_pG)), l2 = _pG.distanceTo(o[2].getWorldPosition(_pX));
      _eixo2.copy(_et).multiplyScalar(c.lado).addScaledVector(SOBE, pe ? 0.55 : -0.55).addScaledVector(_ep, pe ? 0.55 : 0.7).normalize(); _ea.copy(m.A);
      ik2(H, l1, l2, _ea, _eixo2, false, _ek); s.cascaErro = Math.max(s.cascaErro, _ea.distanceTo(m.A));
      if (pe) aplicarCadeia(c.quadril, c.joelho, c.tornozelo, c.ponta, c.pe, _ek, _ea, m.T, w);
      else { mirar(c.ombro, c.cotovelo, _pF.subVectors(_ek, H).normalize(), w); mirar(c.cotovelo, c.ponta, _pF.subVectors(_ea, c.cotovelo.getWorldPosition(_pG)).normalize(), w); if (c.pe) { c.ponta.getWorldPosition(_pG); c.pe.parent.worldToLocal(_pG); c.pe.position.lerp(_pG, w); c.pe.updateMatrixWorld(true); } }
    }
  }
  const QUADRIL_CASCA = 0.1, ABRE_MAO = 0.27, ABRE_PE = 0.19, ALTO_MAO = 0.5, ALTO_PE = -0.33;   // m: do quadril à casca; quanto cada pata abre para o lado; altura dela a partir dos pés do sapo
  /** os 8 estados de animação (mais CLING agarrado), a partir do estado da física */
  function faseAtual() {
    if (s.nadando) return s.nado?.fase ?? 'SWIM_GLIDE';
    if (s.estado === 'escala' || (s.estado === 'ar' && s.grudado)) return 'CLING';
    if (s.miudo) return 'WALK';   // saltinhos do andar (agacha → voo → pouso pequenos)
    if (s.estado === 'agacha' || s.carga !== null) return 'JUMP_PREP';
    if (s.estado === 'ar') return 'JUMP_AIR';
    if (s.estado === 'pouso') return 'LAND';
    return s.andando ? 'WALK' : 'IDLE';
  }
  /** ensaio (vitrine da loja): faz a pose de um pulo sem sair do lugar. s.ensaio = { estado, t, alto (m), vy }. A física lê tudo de volta igual */
  function animar(dt) {
    const e = s.ensaio; s.ensaiando = 0;
    if (!e || s.estado !== 'chao' || s.nadando || s.carga !== null || s.atolado || s.deitado > 0 || s.grudado || s.rolando > 0) return animarJa(dt);
    const g = [s.estado, s.t, s.y, s.vy, s.vy0, s.alto, s.miudo, s.rola, s.forcaPouso, s.calmo];
    if (e.estado === 'ar' && s.ensaioAnt !== 'ar') s.sqv -= 5.5;
    [s.estado, s.t, s.y, s.vy, s.vy0, s.alto, s.miudo, s.rola, s.forcaPouso] = [e.estado, e.t, s.y + e.alto, e.vy, e.vy0, true, null, 0, 0.1]; s.ensaioAnt = e.estado; s.ensaiando = e.alto;
    animarJa(dt);
    [s.estado, s.t, s.y, s.vy, s.vy0, s.alto, s.miudo, s.rola, s.forcaPouso, s.calmo] = g;
  }
  function animarJa(dt) {
    MA.passo(dt);
    // tomba para dentro da curva, pela velocidade da virada desenhada (nadando também)
    s.lado = dt > 0 ? THREE.MathUtils.damp(s.lado, THREE.MathUtils.clamp(-MA.vrMundo * 0.06, -0.3, 0.3), 9, dt) : 0;
    let alvoIncl = 0, alvoQuadril = SENTADO.quadril;
    s.balancoAlvo = 0;
    const alvo = { idle: 0, nada: 0, pulinho: 0, pulo: 0, coaxa: 0, gruda: 0 };
    const tipo = s.alto ? 'pulo' : 'pulinho', fq = Q[tipo], tc = s.tt - s.coaxoT;
    if (s.nadando) {
      // Frog_Swim dá a dobra das pernas (medida: o joelho que se vê, BackLowLeg, vai de 142° no quadro 0 a 23° no 12).
      // Só os quadros 0–12 são usados (do 13 ao 18 o clipe sobe o joelho acima do dorso):
      //   recolhe 3 → 12 (fecha, pés perto da barriga) · chute 12 → 0 rápido (estende) · deslize 0 → 3 (meio dobrado)
      const nd = s.nado ?? { fase: 'SWIM_GLIDE', t: 9, parado: 9 }, u = THREE.MathUtils.clamp(nd.t / NADO[nd.fase], 0, 1);
      const qn = nd.fase === 'SWIM_GATHER' ? 3 + 9 * THREE.MathUtils.smoothstep(u, 0, 1)
        : nd.fase === 'SWIM_KICK' ? 12 * (1 - easeOut(u)) : 3 * THREE.MathUtils.smoothstep(u, 0, 0.7);
      // o quadro do clipe segue o alvo amortecido (sem pontas secas na virada recolhe → chute → desliza)
      s.qnSuave = dt > 0 && s.qnSuave != null && pesos.nada > 0.05 ? THREE.MathUtils.damp(s.qnSuave, qn, 20, dt) : qn;
      alvo.nada = 1; AN.nada.time = s.qnSuave / 24;
      alvoIncl = NADO_PITCH - 0.13 * (ORG.r - 0.35);   // boiando com o nariz para cima; ergue o peito recolhendo e deita no chute
    } else if (s.estado === 'chao' && s.carga !== null) { alvo.pulo = 1; AN.pulo.time = entre(2, 7, 0.4 + 0.6 * s.carga); alvoIncl = SENTADO.incl - 0.12 * s.carga; alvoQuadril = 0.045 - 0.028 * s.carga; }
    else if (MA.on) {
      // andando: o corpo continua agachado, só um tico acima do chão; quem sobe, desce e inclina é a marcha;
      // parando, os alvos já são os da pose sentada e as molas levam o corpo até lá durante o passo de acerto
      alvo.idle = 1; alvoIncl = SENTADO.incl + MA.incl; alvoQuadril = SENTADO.quadril + (MA.andando ? 0.012 : 0);
    }
    else if ((s.estado === 'chao' || s.estado === 'banho') && tc < 0.62 && !s.papoMudo) { alvo.coaxa = 1; AN.coaxa.time = Math.max(0, tc); alvoIncl = SENTADO.incl; }
    else if (s.estado === 'chao') { alvo.idle = 1; alvoIncl = SENTADO.incl; }
    else if (s.estado === 'escala') { alvo.gruda = 1; alvoIncl = -1.2; }   // agarrado no tronco: a pose de grudar, de pé
    else if (s.estado === 'agacha') {
      // antecipação: o quadril desce com os pés travados no chão (dobra em Z acentuada) e o tronco mira a saída
      const uA = THREE.MathUtils.smoothstep(s.t / (s.alto ? T_AGACHA_ALTO : T_AGACHA), 0, 1);
      alvo[tipo] = 1; AN[tipo].time = entre(fq[0] * 0.35, fq[0], uA);
      alvoIncl = SENTADO.incl + (s.alto ? 0.17 : 0.05);   // o peito também abaixa; quem ergue o nariz é o impulso
      alvoQuadril = THREE.MathUtils.lerp(SENTADO.quadril, s.alto ? 0.018 : 0.045, uA);
    }
    else if (s.estado === 'ar' && s.grudado) { alvo.gruda = 1; alvoIncl = -1.42; }   // barriga na pedra, patas abertas
    else if (s.estado === 'ar' && s.pendura) { alvo.idle = 1; alvoIncl = -(1.02 + THREE.MathUtils.clamp(s.pendura.o, -0.5, 0.5) * 0.9) * s.pendura.k; s.balancoAlvo = 0.07 * Math.sin(s.tt * 1.9); }   // na língua: nariz para a argola, corpo caído embaixo, no ângulo do balanço
    else if (s.estado === 'ar' && s.plana) {   // planando: pendurado no cabo da folha, de pé quando vai devagar e deitando para a frente com a velocidade; tomba para dentro da curva
      const q = s.plana, v = THREE.MathUtils.clamp(q.v / 4.7, 0, 1); alvo.idle = 1; alvoIncl = -(1.02 - 0.42 * v + 0.12 * q.vento) + 0.035 * Math.sin(s.tt * 1.5); s.balancoAlvo = q.gira * 0.85 + 0.045 * Math.sin(s.tt * 1.9);
    }
    else if (s.estado === 'ar') {
      // fase do voo: 0 saída, 0,5 no alto, 1 de volta à altura da saída (caindo mais, fica com os braços prontos)
      const k = THREE.MathUtils.clamp(0.5 - s.vy / (2 * Math.max(1, s.vy0)), 0, 1);
      // caindo: mistura até 45% da pose de descanso (pernas recolhidas embaixo do corpo), para as traseiras não
      // descerem retas como palitos
      const recolhe = s.vy < 0 && !(s.rola > 0) ? 0.45 * THREE.MathUtils.smoothstep(-s.vy / Math.max(1, s.vy0), 0, 0.7) : 0;
      alvo[tipo] = 1 - recolhe; alvo.idle = recolhe; AN[tipo].time = k < 0.5 ? entre(fq[1], fq[2], k / 0.5) : entre(fq[2], fq[3], (k - 0.5) / 0.5);
      // tronco alinhado com a trajetória: sai inclinado como a postura (nariz para cima), deita no alto e mergulha o
      // nariz na descida, para as patas da frente chegarem primeiro ao chão
      alvoIncl = -THREE.MathUtils.clamp(Math.atan2(s.vy, Math.max(0.6, Math.hypot(s.vx, s.vz))) * 0.9, s.ensaio ? 0.05 : -0.4 + 0.3 * THREE.MathUtils.smoothstep(k, 0.6, 0.95), INCL_SUBIDA);
      if (mundoAtual?.ingreme) alvoIncl = THREE.MathUtils.clamp(alvoIncl - s.assento.px, -INCL_SUBIDA, 0.4);   // o corpo já vai inclinado com o morro: sem contar a subida duas vezes
      if (!(s.rola > 0)) { s.sqAlvo = -(s.miudo ? 0.07 : 0.15) * THREE.MathUtils.clamp(s.vy / Math.max(1, s.vy0), 0, 1); alvoQuadril += (s.miudo ? 0.01 : 0.055) * THREE.MathUtils.smoothstep(k, 0.62, 0.95); }   // estica subindo; descendo, chega com as pernas mais altas, prontas para dobrar
    } else if (s.estado === 'pouso') {
      const uP = THREE.MathUtils.clamp(s.t / (s.alto ? T_POUSO_ALTO : T_POUSO), 0, 1);
      alvo[tipo] = 1; AN[tipo].time = entre(fq[4], fq[5], uP);
      // contato: nariz baixo apoiado nas patas da frente, o quadril afunda (absorve) e o tronco volta à postura sentada
      alvoIncl = THREE.MathUtils.lerp(s.ensaio ? -0.4 : -0.02, SENTADO.incl, THREE.MathUtils.smoothstep(uP, 0.2, 1));
      alvoQuadril = SENTADO.quadril - (0.02 + 0.04 * (s.forcaPouso ?? 0.5)) * Math.sin(Math.PI * Math.min(1, uP * 1.3));
      // squash do pouso: segura amassado (mais forte quanto mais rápida a queda) e solta com ease-in até o fim do LAND
      s.sqAlvo = (0.05 + (s.alto ? 0.12 : 0.08) * (s.forcaPouso ?? 0.5)) * (1 - easeIn(uP));
    }
    else { alvo.idle = 1; alvoIncl = SENTADO.incl; }
    s.quadrilAlvo = alvoQuadril;
    // espinha (curva o dorso), recuo do quadril e variação da velocidade vertical (peso da cabeça, do boné e da bolsa)
    { const vy = s.estado === 'ar' && !s.grudado ? s.vy : 0; ORG.dvy = dt > 0 && !s.nadando && !s.miudo ? vy - ORG.vyAnt : 0; if (Math.abs(ORG.dvy) < 1.2) ORG.dvy *= 0.4; ORG.vyAnt = vy;
      const e = s.nadando ? 'nada' : s.estado, junta = e === 'agacha' || s.carga !== null, f = s.forcaPouso ?? 0.5, peq = s.miudo ? 0.3 : 1; if (e === 'pouso' && ORG.est === 'ar') { ORG.espV += 1.5 * f * peq; ORG.recV += 0.35 * f * peq; ORG.qV -= (0.35 + 0.95 * f) * peq; } if (e === 'ar' && ORG.est !== 'ar' && ORG.est !== 'nada') { ORG.espV -= 1.6 * peq; ORG.recV += 0.45 * peq; } ORG.est = e;
      if (dt > 0) { [ORG.esp, ORG.espV] = molar(ORG.esp, ORG.espV, junta ? 0.16 * peq : e === 'ar' ? -0.13 * peq * THREE.MathUtils.clamp(s.vy / Math.max(1, s.vy0) + 0.25, -0.8, 1) : e === 'chao' ? 0.018 * Math.sin(s.tt * 2.6) : 0, 110, 11, dt); [ORG.rec, ORG.recV] = molar(ORG.rec, ORG.recV, junta ? -0.05 * peq * (1 + 0.5 * (s.carga ?? 0)) : 0, 150, 13, dt); ORG.esp = THREE.MathUtils.clamp(ORG.esp, -0.3, 0.32); ORG.rec = THREE.MathUtils.clamp(ORG.rec, -0.09, 0.07); } }
    // troca macia entre animações; a soma dos pesos fica sempre 1 (sem vazar a pose de descanso)
    // saindo da água o nado some mais devagar (~0,2 s): a pose de pernas esticadas para trás vira a de sentar sem tranco
    let soma = 0; for (const k in pesos) { const v = k === 'nada' && alvo[k] < pesos[k] ? 5 : 14; pesos[k] += (alvo[k] - pesos[k]) * (1 - Math.exp(-dt * v)); soma += pesos[k]; }
    const ef = {}; for (const k in pesos) ef[k] = dt > 0 ? pesos[k] / soma : alvo[k];
    for (const k in pesos) AN[k].setEffectiveWeight(ef[k]);
    s.pesoPulo = pesos.pulo + pesos.pulinho;
    s.fase = faseAtual();
    // o mixer só reescreve um osso quando o valor do clipe muda (PropertyMixer guarda o último que aplicou): com trilha
    // constante (o Neck no andar), o giro procedural do quadro anterior ficava e somava, até a cabeça dar a volta.
    // Antes do mixer, todo osso volta à pose que o mixer deixou no quadro anterior; os ajustes partem sempre dela.
    for (const [o, q, p, e] of POSE) { o.quaternion.copy(q); o.position.copy(p); o.scale.copy(e); }
    mixer.update(dt);
    for (const [o, q, p, e] of POSE) { q.copy(o.quaternion); p.copy(o.position); e.copy(o.scale); }
    // saindo da água a braçada vai sumindo com o peso do nado (antes parava de uma vez: a mão pulava ~60 cm)
    cabecaViva(dt); espinhaViva(); if (s.nadando || pesos.nada > 0.01) nadoDeRa(dt); else ORG.novoNado = true; if (!s.nadando && (s.wP ?? 0) < 0.5) limitarJoelhos(dt);   // fora do chão (tronco, parede): o teto   // na água o teto não age (torcia a canela)
    // mochila: inércia pela variação de velocidade no corpo (frente/trás e lados), além da vertical do pulo
    { const mvx = MA.on ? MA.vx : s.vx, mvz = MA.on ? MA.vz : s.vz, dvx = mvx - (s.vxAnt ?? mvx), dvz = mvz - (s.vzAnt ?? mvz); s.vxAnt = mvx; s.vzAnt = mvz;
      const sr = Math.sin(s.rumo), cr = Math.cos(s.rumo);
      s.mochila?.atualizar(Math.min(dt, 0.05), s.estado === 'ar' && !MA.on ? s.vy : MA.on ? 0.9 * MA.bal : 0, dvx * sr + dvz * cr, dvx * cr - dvz * sr); }
    if (s.chovendo > 0) s.chovendo -= dt; s.mochila?.molhar(dt, s.nadando || s.chovendo > 0, s.tt); s.mochila?.tranco?.(ORG.dvy ?? 0);
    // boné: fica para trás subindo, levanta caindo, bate no pouso e tomba para fora da curva
    if (dt > 0) { const B = ORG.bone, V = ORG.boneV, ar = s.estado === 'ar' && !s.grudado, D = THREE.MathUtils.clamp(ORG.dvy ?? 0, -6, 10); V[0] -= D * 0.05; V[1] += D * 0.42; const A = [ar ? THREE.MathUtils.clamp(-s.vy * 0.006, -0.01, 0.05) : 0, ar ? THREE.MathUtils.clamp(s.vy * 0.012, -0.14, 0.1) : -cabX * 0.25, THREE.MathUtils.clamp(cabV * 0.05, -0.2, 0.2)]; for (let i = 0; i < 3; i++) { [B[i], V[i]] = molar(B[i], V[i], A[i], i ? 130 : 190, i ? 7.5 : 11, dt); } B[0] = THREE.MathUtils.clamp(B[0], 0, 0.08); B[1] = THREE.MathUtils.clamp(B[1], -0.24, 0.24); B[2] = THREE.MathUtils.clamp(B[2], -0.24, 0.24);
      if (casaBone) { osBone.quaternion.copy(casaBone.q).multiply(_q2.setFromEuler(new THREE.Euler(B[1], 0, B[2]))); osBone.position.copy(casaBone.p).add(_eixo2.set(0, B[0] * casaBone.e.x, 0).applyQuaternion(casaBone.q)); } }
    // molinha de amassar/esticar (sq > 0 amassa, < 0 estica) e inclinação suave
    const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (let i = 0; i < n; i++) { s.sqv += (140 * (s.sqAlvo - s.sq) - 11.5 * s.sqv) * h; s.sq += s.sqv * h; }
    s.sq = THREE.MathUtils.clamp(s.sq, -0.25, 0.3);
    if (s.estado !== 'agacha') s.sqAlvo = 0;
    // inclinação e balanço com mola (passa um pouquinho do ponto e volta): corpo de bicho, não de boneco
    { const n2 = Math.max(1, Math.ceil(dt / 0.005)), h2 = dt / n2;
      for (let i = 0; i < n2; i++) { s.inclV += (90 * (alvoIncl - s.incl) - 15 * s.inclV) * h2; s.incl += s.inclV * h2; s.ladoV += (120 * ((s.balancoAlvo ?? 0) - s.balanco) - 10 * s.ladoV) * h2; s.balanco += s.ladoV * h2; } }
    s.tt += dt;
    // parado: respira (o papo sobe e desce), olha em volta, ajeita as patas, coça a cabeça com a pata
    const parado = s.estado === 'chao' && !MA.on && s.carga === null && !s.nadando && s.pesoPulo < 0.1;
    AN.idle.timeScale = parado ? 0 : 1;   // parado, o tronco não balança: quem respira é o papo
    if (parado) s.ocio += dt; else { s.ocio = 0; s.olharAlvo = 0; }
    if (parado && s.ocio > s.proxOcio) {
      s.proxOcio = s.ocio + 2.2 + Math.random() * 3.5;
      const r = Math.random();
      if (r < 0.45) s.olharAlvo = (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.4);
      else if (r < 0.7) { s.olharAlvo = 0; s.ajeita = 0.35; s.sqv += 2.2; }
      else if (r < 0.85) { s.coaxoT = s.tt - 0.05; s.papoMudo = true; }   // papo enche sozinho, sem som (só respirando fundo)
      else { s.olharAlvo = 0; s.inclV -= 3.5; }   // espia o céu
    }
    s.olhar += (s.olharAlvo - s.olhar) * (1 - Math.exp(-dt * 7));
    if (s.ajeita > 0) { s.ajeita -= dt; s.ladoV += Math.sin(s.ajeita * 40) * dt * 12; }
    // papo: respiração + duas infladas no coaxo
    // ("ri-bbit"): cada inflada enche rápido (ease-out) e esvazia acelerando (ease-in). O papo é filho do osso Head e
    // a face de cima é a origem da malha, então ele nunca descola da mandíbula, nem com a cabeça virando ou no pulo.
    { const tc = s.tt - s.coaxoT; let k = parado || MA.on || s.estado === 'chao' ? 0.5 + 0.17 * Math.sin(s.tt * 3.4) : 0.3;
      const inflada = (t0, dur, amp) => { const u = (tc - t0) / dur; if (u < 0 || u > 1) return 0; const a = 0.3; return amp * (u < a ? easeOut(u / a) : 1 - easeIn((u - a) / (1 - a))); };
      if (tc < 0.5) k = Math.max(k, (s.papoMudo ? 0.75 : 1.25) * Math.max(inflada(0, 0.17, 1), inflada(0.2, 0.27, 1.1))); else s.papoMudo = false;
      if (s.sopro !== null) k = Math.max(k, 0.6 + 1.5 * easeOut(s.sopro) + (s.sopro >= 1 ? 0.08 * Math.sin(s.tt * 40) : 0));   // papo enchendo para o sopro
      const b = s.papoBase; s.papo.scale.set(b.x * 0.11 * k + 1e-4, b.y * 0.085 * k + 1e-4, b.z * 0.1 * k + 1e-4); s.papo.visible = !s.nadando || k > 0.5; }
    const q = s.sq + MA.amassa ;
    if (q >= 0) pivo.scale.set(1 + q * 0.45, 1 - q, 1 + q * 0.45); else pivo.scale.set(1 + q * 0.3, 1 + q * 0.3, 1 - q * 0.9);
    pivo.position.y = PIVO * pivo.scale.y;   // amassa em cima dos pés (os pés não saem do chão)
    // cambalhota: o giro segue o arco. u vai de 0 a 1 e chega a 1 um instante antes do chão (o tempo que falta é refeito a cada quadro, então
    // ladeira, telhado ou vento não estragam a conta); a curva começa e termina parada. No fim ele solta as patas e desce já alinhado, de pé
    const noGiro = s.estado === 'ar' && s.rola > 0; let giro = 0;
    if (noGiro) {
      if (dt > 0) s.giroU = Math.min(1, (s.giroU ?? 0) + (1 - (s.giroU ?? 0)) * Math.min(1, dt / Math.max(dt, ateOChao() - 0.09)));
      const u = s.giroU ?? 0; giro = 2 * Math.PI * (s.voltas ?? 1) * u * u * (3 - 2 * u); s.giroAr = giro;
      s.bola = u > 0.06 && u < 0.86; if (s.bola) s.sqAlvo = 0.16; if (u >= 1) giro = 0;
    } else {
      // pousou no meio da volta (queda curta demais): completa para a frente, freando; se faltava quase nada, só assenta
      s.bola = false; if (s.giroAr) { const r = ((s.giroAr % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); s.giroResto = r < 0.5 ? r : r - 2 * Math.PI; s.giroAr = 0; }
      if (s.giroResto) { s.giroResto *= Math.exp(-dt * 13); if (Math.abs(s.giroResto) < 0.02) s.giroResto = 0; giro = s.giroResto; }
    }
    if (s.rolando > 0) s.rolando -= dt;
    pivo.rotation.x = s.incl - s.boca * 0.12 + giro - s.deitado * 2.02 - s.puxa * 0.2; pivo.rotation.z = s.lado + s.balanco + MA.rola; ORG.olha += (s.olhar - ORG.olha) * (1 - Math.exp(-dt * 2.6)); pivo.rotation.y = ORG.olha * 0.34 + MA.ginga; pivo.position.z = ORG.rec + MA.frente; pivo.position.x = MA.lado;   // abrindo a boca, a cabeça sobe um pouquinho
    s.gesto?.(dt, pivo);
    const ronca = s.dorme > 0.5 ? 0.1 + 0.16 * Math.max(0, Math.sin(s.tt * 2.03)) : 0; uniformes.dorme.value = s.dorme > 0.5 ? 1 : 0;
    s.bocaMalha.scale.y = Math.max(0.0001, s.bocaBase.y * Math.max(s.boca, ronca) * 0.06); s.bocaMalha.visible = Math.max(s.boca, ronca) > 0.01;
    // nadando: só a cabeça (e a bolha da bolsa) fora d'água; o corpo afunda devagar e balança na marola
    s.afunda = (s.afunda ?? 0) + ((s.nadando ? NADO_AFUNDA + 0.01 * Math.sin(s.tt * 2.4) + (s.mergulho ?? 0) : 0) - (s.afunda ?? 0)) * (1 - Math.exp(-dt * 6));
    assentar(dt);
    corpo.position.set(MA.x, MA.y - s.afunda + s.assento.dy - s.assento.sobe, MA.z); corpo.rotation.set(s.assento.px, MA.r, s.assento.pz, 'YXZ');
    _np.set(0, 1, 0).applyQuaternion(corpo.quaternion);
    patas(dt, giro); agarrar(dt); escalar(dt); relaxar(dt); pendurar(dt); planar(dt);
    // nenhum pé entra na terra (nem saindo do chão no pulo): a mola de inclinação do corpo não pode afundar as patas
    if (!s.nadando && !s.grudado && s.estado !== 'escala' && s.estado !== 'banho' && !(s.rola > 0)) {
      corpo.updateMatrixWorld(true); let sobe = 0;
      for (const o of PES_OSSOS) { o.getWorldPosition(_pe); sobe = Math.max(sobe, pisoEm(_pe.x, _pe.z) - _pe.y); }
      sobe -= s.assento.sobe;
      if (sobe > 0) { corpo.position.y += Math.min(sobe, 0.15); corpo.updateMatrixWorld(true); }
    }
    // dedos: soltos no ar (depois que o pé larga o chão) e na água, apoiados no resto. Só desenho, nenhum osso muda
    { const solto = s.nadando || (s.estado === 'ar' && !MA.on && (s.soltouPe || !s.lancado)) && !s.grudado ? 1 : 0; s.peLivre = relax.w > 0.05 ? 1 : dt > 0 && s.peLivre != null ? THREE.MathUtils.damp(s.peLivre, solto, solto ? 16 : 45, dt) : solto; }
    pernas?.segurar(s.plana && pl.w > 0.6 ? _cabo : null); s.plana = null; s.pendura = null;   // vale por um quadro: quem guia (serra-gancho.js) avisa de novo
    pernas?.atualizar(corpo, s.peLivre, true, mundoAtual?.col?.sobPata && !s.nadando && s.estado !== 'escala' && s.estado !== 'banho' && !s.grudado ? pisoEm : null, s.encena?.() ?? (MA.on ? MA.solta : null), s.grudado || s.noTronco);
  }
  /** outro sistema manda no sapo (banho): põe na posição e só anima. chao = altura que a câmera segue */
  s.posar = (dt, x, y, z, estado = 'chao', chao = null) => { autorizarTeleporte(); s.x = x; s.y = s.sy = y; s.z = z; s.chaoY = chao ?? (estado === 'ar' ? s.chaoY : y); s.yTopo = y; s.vx = s.vz = 0; s.estado = estado; s.perigo = false; s.sobre = null; animar(dt); };
  /** o alto da cabeça, no mundo */
  let nariz = null; const _qN = new THREE.Quaternion();
  /** ponta do focinho no mundo (medida uma vez, com o sapo em pé) */
  s.focinho = (v) => { if (!osCabeca) return s.topo(v); osCabeca.getWorldPosition(v); osCabeca.getWorldQuaternion(_qN); return v.add(_eixo.copy(nariz ?? CIMA).applyQuaternion(_qN)); };
  s.medirFocinho = () => { if (osCabeca && !nariz) { osCabeca.getWorldQuaternion(_qN); pivo.getWorldQuaternion(_qpv); nariz = new THREE.Vector3(0, 0.1, 0.17).applyQuaternion(_qpv).applyQuaternion(_qN.invert()); } };
  s.topo = (v) => { v.setFromMatrixPosition(s.papo.matrixWorld); v.y += 0.2; return v; };
  /** o sapo do amigo (amigo.js): sem física, só a animação do estado que chegou pela ligação, no mesmo chão do meu sapo */
  s.seguir = (dt, mundo) => { mundoAtual = mundo; passoN++; animar(dt); };
  s.pisoDe = (x, z, y, mundo) => { mundoAtual = mundo; return chaoEm(x, z, y); }; s.mundoDele = () => mundoAtual;
  s.colocar = (x, z, y = altura(x, z)) => { autorizarTeleporte(); s.x = x; s.z = z; s.y = s.sy = s.chaoY = s.yTopo = y; s.vx = s.vz = s.vy = 0; s.grudado = s.guiado = null; if (s.estado === 'ar') s.estado = 'chao'; animar(0); };
  return s;
}

// ── mochila de carteiro: caixas fechadas (sem placa fina, nunca fica vazada), maior e por cima das costas,
// presa ao osso do tronco (acompanha o pulo) e com um balanço de mola próprio ──
function montarMochila(raiz, corpo, partes) {
  const mats = {}, mat = (n) => (mats[n] ??= materialSapo(n));
  const g = new THREE.Group(), mola = new THREE.Group(); g.add(mola);
  const poe = (n, geo, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat(n)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.frustumCulled = false; mola.add(m); return m; };
  const caixa = (n, w, h, d, x, y, z, rx = 0, rz = 0) => poe(n, Math.min(w, h, d) > 0.03 ? alisar(caixaMacia(w, h, d, 0.28)) : new THREE.BoxGeometry(w, h, d), x, y, z, rx, rz);
  /** couro costurado: o contorno de lado [z, y] puxado pela largura w, com as duas pontas arredondadas */
  const couro = (n, P, w, b = 0.022) => {
    const V = [], cz = P.reduce((s, q) => s + q[0], 0) / P.length, cy = P.reduce((s, q) => s + q[1], 0) / P.length, K = P.length, enc = (q, f) => { const l = Math.hypot(q[0] - cz, q[1] - cy) || 1; return [q[0] - (q[0] - cz) / l * f, q[1] - (q[1] - cy) / l * f]; };
    const A = [[-w / 2, b], [-w / 2 + b * 0.35, b * 0.3], [-w / 2 + b, 0], [w / 2 - b, 0], [w / 2 - b * 0.35, b * 0.3], [w / 2, b]].map(([x, f]) => P.map((q) => { const [z, y] = enc(q, f); return [x, y, z]; }));
    for (let i = 0; i + 1 < A.length; i++) for (let k = 0; k < K; k++) { const l = (k + 1) % K; V.push(...A[i][k], ...A[i][l], ...A[i + 1][l], ...A[i][k], ...A[i + 1][l], ...A[i + 1][k]); }
    for (const [a, s] of [[A[0], 1], [A[A.length - 1], 0]]) for (let k = 1; k + 1 < K; k++) V.push(...a[0], ...a[s ? k + 1 : k], ...a[s ? k : k + 1]);
    return poe(n, alisar(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(V, 3))));
  };
  // bojo: fundo que abraça o lombo, barriga cheia atrás e boca mais estreita em cima. z cresce para trás do sapo
  couro('Bolsa', [[-0.088, 0.02], [-0.05, 0.004], [0.04, 0.004], [0.086, 0.02], [0.104, 0.065], [0.094, 0.125], [0.07, 0.15], [-0.062, 0.15], [-0.088, 0.11]], 0.29);
  // tampa: uma folha só de couro que nasce na frente, passa por cima e cai atrás, com a ponta arredondada, e o debrum claro na beirada
  couro('Tampa', [[-0.092, 0.118], [-0.072, 0.157], [-0.02, 0.172], [0.05, 0.17], [0.092, 0.148], [0.113, 0.1], [0.116, 0.07], [0.102, 0.07], [0.098, 0.105], [0.078, 0.138], [-0.06, 0.14]], 0.306, 0.012);
  couro('Tampa', [[0.1, 0.075], [0.116, 0.075], [0.117, 0.056], [0.112, 0.046], [0.102, 0.046]], 0.24, 0.02);
  caixa('Costura', 0.226, 0.007, 0.006, 0, 0.054, 0.1165); for (const sx of [-1, 1]) caixa('Costura', 0.007, 0.058, 0.006, sx * 0.14, 0.1, 0.1185, -0.12);
  // correia, fivela de latão vazada e a ponta da correia passando por ela
  caixa('Correia', 0.042, 0.085, 0.01, 0, 0.098, 0.1185, -0.12); caixa('Correia', 0.036, 0.04, 0.01, 0, 0.024, 0.108, 0.3);
  for (const sx of [-1, 1]) caixa('Fivela', 0.011, 0.046, 0.013, sx * 0.027, 0.056, 0.121); for (const sy of [-1, 1]) caixa('Fivela', 0.065, 0.011, 0.013, 0, 0.056 + sy * 0.02, 0.121); caixa('Fivela', 0.01, 0.034, 0.008, 0, 0.056, 0.127);
  // bolsos dos lados, com aba e botão; no direito, um rolo de mapa amarrado
  for (const sx of [-1, 1]) { caixa('Bolso', 0.046, 0.085, 0.12, sx * 0.158, 0.052, 0.008); caixa('Tampa', 0.05, 0.03, 0.126, sx * 0.159, 0.087, 0.008); caixa('Argola', 0.01, 0.018, 0.018, sx * 0.187, 0.078, 0.01); }
  poe('Carta', alisar(new THREE.CylinderGeometry(0.019, 0.019, 0.15, 6)), -0.155, 0.1, 0.0, 0.16, 0.1); poe('Lacre', new THREE.CylinderGeometry(0.021, 0.021, 0.014, 6), -0.152, 0.115, 0.003, 0.16, 0.1);
  // cartas espiando pela boca da bolsa: envelopes em leque, com a dobra, o lacre e o selo virados para trás
  const carta = (x, y, z, rx, rz, w, h, selo) => { const e = new THREE.Group(); e.position.set(x, y, z); e.rotation.set(rx, 0, rz); e.updateMatrix(); const q = (n, a, b, c, dx, dy, dz, r = 0) => { const m = caixa(n, a, b, c, dx, dy, dz, 0, r); m.updateMatrix(); m.matrix.premultiply(e.matrix).decompose(m.position, m.quaternion, m.scale); };
    q('Carta', w, h, 0.01, 0, 0, 0); if (selo) { q('Selo', 0.026, 0.03, 0.005, w * 0.3, h * 0.2, 0.0065); q('Costura', w * 0.4, 0.005, 0.004, -w * 0.14, h * 0.22, 0.006); q('Costura', w * 0.28, 0.005, 0.004, -w * 0.2, h * 0.08, 0.006); }
    else if (selo === false) { const a = Math.atan2(h * 0.42, w / 2); for (const s of [-1, 1]) q('Costura', Math.hypot(w / 2, h * 0.42), 0.005, 0.004, s * w / 4, h * 0.29, 0.006, s * a); q('Lacre', 0.024, 0.024, 0.008, 0, h * 0.08, 0.0075, 0.785); } };
  carta(-0.07, 0.162, -0.03, -0.1, 0.2, 0.125, 0.088, false); carta(0.062, 0.165, -0.045, -0.06, -0.17, 0.12, 0.09, true); carta(0, 0.168, -0.066, 0.02, 0.03, 0.13, 0.1);
  // nada disso se mexe em separado: uma malha por cor em vez de uma por pedaço (menos desenhos na placa, a mesma bolsa)
  { const por = new Map(); for (const m of [...mola.children]) (por.get(m.material) ?? por.set(m.material, []).get(m.material)).push(m);
    for (const [material, L] of por) { if (L.length < 2) continue; const V = [], N = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3();
      for (const m of L) { m.updateMatrix(); n3.getNormalMatrix(m.matrix); const g2 = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g2.attributes.position, q = g2.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrix); V.push(v.x, v.y, v.z); v.fromBufferAttribute(q, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } mola.remove(m); }
      const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const m = new THREE.Mesh(g2, material); m.frustumCulled = false; mola.add(m); } }
  // põe nas costas (coordenadas do corpo na pose de descanso) e prende ao osso do tronco sem mudar onde está
  corpo.add(g); g.position.set(0, 0.274, -0.228); g.rotation.set(-0.52, Math.PI, 0, 'YXZ'); g.scale.setScalar(0.8);
  corpo.updateMatrixWorld(true);
  let torso = null; raiz.traverse((o) => { if (o.isBone && o.name === 'Torso') torso = o; });
  if (torso) torso.attach(g);
  // bolha de sabão em volta da bolsa quando o sapo nada: as cartas dos moradores não molham (desenho em materialBolha)
  const bolha = new THREE.Mesh(new THREE.SphereGeometry(0.215, 18, 12), materialBolha());
  bolha.renderOrder = 5; bolha.frustumCulled = false; bolha.position.set(0, 0.09, 0.01); bolha.scale.setScalar(0.0001); bolha.visible = false; mola.add(bolha);
  const m = { g, mola, a: 0, v: 0, bolha, b: 0, casa: null };
  /** tira das costas (a bolsa passa a ser da cena, no mesmo lugar) e põe de volta */
  m.tirar = (cena) => { if (m.casa) return; m.casa = { pai: g.parent, p: g.position.clone(), q: g.quaternion.clone(), e: g.scale.clone() }; cena.attach(g); };
  m.por = () => { const c = m.casa; if (!c) return; c.pai.add(g); g.position.copy(c.p); g.quaternion.copy(c.q); g.scale.copy(c.e); m.casa = null; };
  m.molhar = (dt, nadando, t) => { m.b += ((nadando ? 1 : 0) - m.b) * (1 - Math.exp(-dt * (nadando ? 7 : 4))); const o = 0.035 * Math.sin(t * 3.7) + 0.02 * Math.sin(t * 6.1), k = Math.max(0.0001, m.b); bolha.scale.set(k * (1 + o), k * (1 - o), k * (1 + o * 0.6)); bolha.visible = m.b > 0.02; };
  /** balanço de mola: a bolsa atrasa um pouco quando o sapo sobe e bate quando ele pousa */
  // X: frente/trás (subida do pulo + arrancada/freada); Z: lados (curvas, empurrão lateral). A variação de velocidade
  // entra como impulso na mola (a bolsa fica para trás na arrancada e balança para a frente na freada)
  m.z = 0; m.vz = 0;
  /** tranco vertical: no impulso e no pouso a bolsa fica para trás e balança */
  m.tranco = (dvy) => { m.v -= THREE.MathUtils.clamp(dvy, -5, 10) * 0.3; };
  m.atualizar = (dt, vy, dvFrente = 0, dvLado = 0) => {
    m.v += THREE.MathUtils.clamp(dvFrente, -4, 4) * 1.2; m.vz -= THREE.MathUtils.clamp(dvLado, -4, 4) * 1.0;
    const alvo = Math.max(-0.35, Math.min(0.35, -vy * 0.03)), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n; i++) { m.v += ((alvo - m.a) * 125 - m.v * 8) * h; m.a += m.v * h; m.vz += (-m.z * 120 - m.vz * 10) * h; m.z += m.vz * h; }
    m.a = THREE.MathUtils.clamp(m.a, -0.45, 0.45); m.z = THREE.MathUtils.clamp(m.z, -0.4, 0.4);
    mola.rotation.x = m.a; mola.rotation.z = m.z; mola.position.y = Math.max(-0.02, -m.a * 0.04);
  };
  return m;
}
