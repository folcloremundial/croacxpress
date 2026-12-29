// Extras do Pântano: o cobertor de retalhos do Tio Cururu, o Rali do Ladislau e os segredos novos (o tronco que pisca, a bacia de
// lavar os pés, o arroto de bolha e a última página do livro do girino).
// Progresso em est.c3: retalhos: [índices achados], pediu, cobertor: true quando entregue, rali: melhor tempo (s), raliPremio
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { lamaPantano } from './terreno.js';

/** cores dos 8 retalhos: [pano, desenho]. A mesma ordem veste a manta do Tio Cururu */
const PANOS = [['caixa', 'pinta'], ['flRosa', 'lanterna'], ['lanterna', 'caixa'], ['gota', 'pinta'], ['junco', 'lanterna'], ['pinta', 'caixa'], ['casco', 'gota'], ['lilas', 'pinta']];
/** tempos do rali, em segundos: [até, nome, cor] do melhor para o pior */
export const TEMPOS = [[17, 'A JATO', 10], [24, 'LIGEIRO', 7], [36, 'DE LADO', 9]];
const FINO = 60, SEGUIDAS = 14, sen = Math.sin, cosn = Math.cos;   // voz fininha (s); tempo máximo entre uma bolha e a próxima (s)

export function criarExtras(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, pantano, gente, S, dist, livre, depois, PANTANO, segredo } = K, X = {}, { x: PX, z: PZ } = PANTANO, G = gente.npcs;
  const REG = () => 4, B = (a, b, c) => new THREE.BoxGeometry(a, b, c), mat = materialMundo({ clareira: true });
  const brilhos = (x, y, z, cores, n = 14, v = 1.6) => { for (let k = 0; k < n; k++) { const a = k * 2.4; emitir({ x, y, z, vx: cosn(a) * v, vy: 0.8 + (k % 4) * 0.5, vz: sen(a) * v, grav: 3.5, vida: 0.8, cores, tam: 1 + (k % 2) }); } };

  // ── cobertor: cada retalho é um paninho costurado, preso por um nó ──
  const desenho = [
    (q) => { for (const [x, y] of [[-0.08, 0.07], [0.08, 0.07], [0, -0.02], [-0.08, -0.11], [0.08, -0.11]]) q(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 6), mat4(x, y, 0, 0, 1, 1, 1, Math.PI / 2)); },
    (q) => { for (const y of [-0.1, -0.01, 0.08]) q(B(0.3, 0.035, 0.03), mat4(0, y, 0)); },
    (q) => { q(B(0.06, 0.24, 0.03), mat4(0, -0.01, 0)); q(B(0.24, 0.06, 0.031), mat4(0, -0.01, 0)); },
    (q) => { for (const [x, y] of [[-0.075, 0.065], [0.075, -0.085]]) q(B(0.15, 0.15, 0.03), mat4(x, y, 0)); },
    (q) => { for (const s of [-1, 1]) q(B(0.09, 0.09, 0.03), mat4(s * 0.045, 0.03, 0, 0, 1, 1, 1, 0, 0.785)); q(B(0.1, 0.1, 0.031), mat4(0, -0.03, 0, 0, 1, 1, 1, 0, 0.785)); },
  ];
  const pano = (i) => {
    const [c, d] = PANOS[i], L = [], q = (g, m, cor = d) => L.push(peca(g, m, R[cor], R[cor], REG));
    q(B(0.38, 0.36, 0.022), mat4(0, -0.01, 0), c); desenho[i % 5](q);
    for (let k = 0; k < 5; k++) { const u = (k - 2) * 0.08; for (const s of [-1, 1]) { q(B(0.036, 0.012, 0.028), mat4(u, -0.01 + s * 0.16, 0), 'palha'); q(B(0.012, 0.036, 0.028), mat4(s * 0.172, u - 0.01, 0), 'palha'); } }   // pespontos
    for (const s of [-1, 1]) { q(new THREE.DodecahedronGeometry(0.035, 0), mat4(s * 0.17, 0.185, 0), c); q(B(0.03, 0.1, 0.02), mat4(s * 0.2, 0.22, 0, 0, 1, 1, 1, 0, -s * 0.7), c); }   // nós das pontas
    const m = new THREE.Mesh(juntar(L), mat); m.rotation.order = 'YXZ'; pantano.cena.add(m); return m;
  };
  const RET = pantano.presos.map((p, i) => ({ ...p, i, m: pano(i), vento: 0, brilho: 0 }));
  const tem = (i) => !!S().retalhos?.includes(i), faltam = () => RET.filter((r) => !tem(r.i)).length;
  X.retalhos = RET; X.achados = () => S().retalhos?.length ?? 0;
  function pegar(r) {
    const c = S(); if (tem(r.i)) return; (c.retalhos ??= []).push(r.i); const n = c.retalhos.length; r.m.visible = false; salvar();
    som.gota(); if (n === 8) som.carta(); vibrar([15, 20, 25]); brilhos(r.x, r.y, r.z, [10, 7, 14, 12], 18);
    avisar(n === 8 ? 'OS 8 RETALHOS! LEVE AO TIO CURURU' : `RETALHO ${n}/8`, n === 8 ? 3 : 2);
    if (n === 1 && !c.pediu && livre()) falar(['CARTEIRO: UM RETALHO COSTURADO À MÃO, PRESO AQUI NO MEIO DO NADA.', 'CARTEIRO: TEM CHEIRO DE VOVÔ. DE QUEM SERÁ?']);
  }
  /** manta nas costas dele: segue o corpo que ele já tem, com uma folga de pano */
  let manta = null;
  function vestirManta() {
    const n = G.cururu; if (manta) return; const p = (n.malhas.find((q) => q.o === n.mesh)?.perto ?? n.mesh.geometry).attributes.position.array, NA = 6, NZ = 4, Z0 = -0.47, Z1 = 0.1, A = 1.35, CY = 0.12, raio = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NA; i++) { const z = Z0 + (Z1 - Z0) * j / NZ, a = -A + 2 * A * i / NA; let m = 0.12; for (let k = 0; k < p.length; k += 3) { if (Math.abs(p[k + 2] - z) > 0.075) continue; const x = p[k], y = p[k + 1] - CY; if (Math.abs(Math.atan2(x, y) - a) < 0.24) m = Math.max(m, Math.hypot(x, y)); } raio.push(Math.min(m, 0.5) + 0.03); }
    const em = (i, j, f = 0) => { const z = Z0 + (Z1 - Z0) * j / NZ, a = -A + 2 * A * i / NA, q = (k, l) => raio[l * (NA + 1) + k], i0 = Math.min(NA - 1, Math.floor(i)), j0 = Math.min(NZ - 1, Math.floor(j)), u = i - i0, v = j - j0, r = (q(i0, j0) * (1 - u) + q(i0 + 1, j0) * u) * (1 - v) + (q(i0, j0 + 1) * (1 - u) + q(i0 + 1, j0 + 1) * u) * v + f; return [sen(a) * r, Math.max(0.02, CY + cosn(a) * r), z]; };
    const L = [], tri = (P, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); L.push(peca(g, mat4(), R[c], R[c], REG)); }, quad = (a, b, c, d) => [...a, ...c, ...b, ...a, ...d, ...c, ...a, ...b, ...c, ...a, ...c, ...d];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NA; i++) { const [c, d] = PANOS[(i * 3 + j * 5) % 8]; tri(quad(em(i, j), em(i + 1, j), em(i + 1, j + 1), em(i, j + 1)), c); if ((i + j) % 2) tri(quad(em(i + 0.35, j + 0.35, 0.008), em(i + 0.65, j + 0.35, 0.008), em(i + 0.65, j + 0.65, 0.008), em(i + 0.35, j + 0.65, 0.008)), d); }
    for (let j = 0; j <= NZ; j++) for (let i = 0; i < NA; i++) for (const u of [0.25, 0.75]) { const [x, y, z] = em(i + u, j, 0.006); L.push(peca(B(0.034, 0.012, 0.014), mat4(x, y, z, 0, 1, 1, 1, 0, -(-A + 2 * A * (i + u) / NA)), R.palha, R.palha, REG)); }
    // de frente: as duas pontas caem pelos ombros, três retalhos de cada lado, com franja
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const [c, d] = PANOS[(k * 3 + (s > 0 ? 1 : 4)) % 8], M = mat4(s * (0.25 + k * 0.012), 0.36 - k * 0.12, 0.17 + k * 0.035, s * 0.55, 1, 1, 1, -0.22); L.push(peca(B(0.15, 0.125, 0.03), M, R[c], R[c], REG)); L.push(peca(B(0.06, 0.05, 0.036), M, R[d], R[d], REG)); if (k === 2) for (const u of [-0.055, -0.018, 0.018, 0.055]) L.push(peca(B(0.014, 0.05, 0.014), M.clone().multiply(mat4(u, -0.085, 0)), R.palha, R.palha, REG)); }
    manta = new THREE.Mesh(juntar(L), mat); manta.rotation.order = 'YXZ'; manta.frustumCulled = false; n.g.add(manta);
  }
  const passoManta = () => { const n = G.cururu, tem = !!S().cobertor; n.coberto = tem; if (tem) vestirManta(); if (!manta) return; manta.visible = tem; const P = n.pose?.corpo; if (P) { manta.rotation.set(P[0], P[1], P[2]); manta.position.y = P[3] ?? 0; manta.scale.y = P[4] ?? 1; } };
  const entregar = () => {
    const c = S(), n = G.cururu; c.cobertor = true; if (!est.chapeus.includes('gorro')) est.chapeus.push('gorro'); salvar(); passoManta(); n.vida.festejar?.(3); som.presente(); vibrar([30, 30, 60]); brilhos(n.x, n.y + 0.6, n.z, [10, 14, 12, 7, 11], 34, 2.2);
    falar(['TIO CURURU: OS OITO?! ATÉ O DA MINHA PRIMEIRA NAMORADA! ELA NEM SABIA COSTURAR.', 'TIO CURURU: AH... QUENTINHO. AGORA EU NÃO TENHO MAIS FRIO. VOU TER QUE ARRANJAR OUTRO ASSUNTO.', 'TIO CURURU: SOBROU PANO. FIZ UM GORRO PRA VOCÊ. O POMPOM É MEIO TEIMOSO.']);
    depois(0.6, () => { K.ganharSelos(3, 'COBERTOR'); K.ganharMoedas(30); depois(3.6, () => { if (!est.fantasia) sapo.vestir('gorro'); salvar(); avisar('CHAPÉU NOVO: GORRO DO CURURU', 2.8); }); });
  };
  let longe = true;
  function passoCobertor(dt) {
    const c = S(), n = G.cururu, d = dist(n); passoManta();
    if (d > 6) longe = true;
    if (!c.cobertor && c.quem?.includes('cururu') && !['ensina', 'grande'].includes(c.fase) && livre() && d < 2.7 && sapo.estado !== 'ar') {
      if (!faltam()) entregar();
      else if (!c.pediu && longe) { c.pediu = true; salvar(); falar(['TIO CURURU: A VOZ VOLTOU, MAS O FRIO FICOU. MEU COBERTOR VOOU NO TERCEIRO DIA DO CONCURSO.', 'TIO CURURU: ERAM OITO RETALHOS. CADA UM FOI PARAR NUM GALHO OU NUM JUNCO POR AÍ.', ...(X.achados() ? ['CARTEIRO: ENTÃO É SEU! JÁ ACHEI ' + (X.achados() > 1 ? 'UNS.' : 'UM.')] : []), 'TIO CURURU: A NEBLINA ESCONDE, MAS UM BOM SOPRO SACODE O PANO. NÃO TENHO PRESSA. TENHO FRIO.']); }
      longe = false;
    }
    for (const r of RET) {
      if (tem(r.i)) { r.m.visible = false; continue; }
      r.vento = Math.max(0, r.vento - dt * 0.45); const t = est.t + r.i * 1.7, f = 0.1 + 0.9 * r.vento; r.m.visible = Math.hypot(r.x - sapo.x, r.z - sapo.z) < 24 && !pantano.esconde(r.x, r.z, 0.3, sapo); if (!r.m.visible) continue;
      r.m.position.set(r.x, r.y, r.z); r.m.rotation.set(0.22 * f * sen(t * (2 + 9 * r.vento)) - 0.5 * r.vento, r.ry + 0.12 * f * sen(t * 1.3), 0.16 * f * sen(t * (1.7 + 7 * r.vento)));
      const l = Math.hypot(r.x - sapo.x, r.z - sapo.z); if (l < 7 && (r.brilho -= dt) <= 0) { r.brilho = 1.3 + Math.random(); emitir({ x: r.x + (Math.random() - 0.5) * 0.4, y: r.y + 0.1, z: r.z + (Math.random() - 0.5) * 0.3, vx: 0, vy: 0.35, vz: 0, grav: 0, vida: 0.8, cores: [7, 10], tam: 2 }); }
      if (l < 0.85 && r.y > sapo.y - 0.2 && r.y < sapo.y + 1.05 && !est.falas.length) pegar(r);
    }
  }

  // ── bolhas de lama: sobem perto de quem está na beira e dá para comer com a língua ──
  const bolhas = [0, 1, 2].map(() => { const e = new THREE.SphereGeometry(0.16, 8, 6), m = new THREE.Mesh(juntar([peca(e, mat4(), R.madeira, R.madeira, REG), peca(B(0.05, 0.07, 0.03), mat4(-0.06, 0.07, 0.125), R.pinta, R.pinta, REG), peca(B(0.05, 0.07, 0.03), mat4(0.06, 0.07, -0.125), R.pinta, R.pinta, REG)]), mat); m.visible = false; pantano.cena.add(m); return { m, viva: false, t: 0, x: 0, y: 0, z: 0 }; });
  let espera = 1, comidas = 0, ultima = -99; X.bolhas = bolhas; X.comidas = () => comidas;
  const some = (b) => { b.viva = false; b.m.visible = false; };
  function passoBolhas(dt) {
    if (comidas && est.t - ultima > SEGUIDAS) { comidas = 0; }
    espera -= dt;
    if (espera <= 0 && !rali && S().fase !== 'chegou' && !sapo.naLama) {
      espera = 0.25; const b = bolhas.find((q) => !q.viva), a = Math.random() * 6.283, r = 1.3 + Math.random() * 1.7, x = sapo.x + sen(a) * r, z = sapo.z + cosn(a) * r;
      if (b && lamaPantano(x - PX, z - PZ) < -0.3 && pantano.lama.em(x, z) && !pantano.lirios.some((l) => Math.hypot(l.x - x, l.z - z) < l.r + 0.35) && Math.abs(sapo.y - pantano.lama.nivel) < 1) { Object.assign(b, { viva: true, t: 0, x, z, y: pantano.lama.nivel }); espera = 1.1 + Math.random() * 1.4; }
    }
    for (const b of bolhas) {
      if (!b.viva) continue; b.t += dt; const s = Math.min(1, b.t / 0.7), sobe = Math.max(0, Math.min(1, (b.t - 0.5) / 1.6)); b.y = pantano.lama.nivel + 0.02 + 0.62 * sobe * (2 - sobe) + 0.04 * sen(b.t * 3); b.m.position.set(b.x + 0.05 * sen(b.t * 1.7), b.y, b.z); b.m.scale.set(s * (1 + 0.06 * sen(b.t * 5)), s * (1 - 0.06 * sen(b.t * 5)), s); b.m.rotation.y = est.camYaw ?? 0; b.m.visible = true;
      if (b.t > 7 || Math.hypot(b.x - sapo.x, b.z - sapo.z) > 6) { emitir({ x: b.x, y: b.y, z: b.z, vx: 0, vy: 0.6, vz: 0, grav: 3, vida: 0.3, cores: [15, 4], tam: 2 }); some(b); }
    }
  }
  /** o que a língua alcança: bolha de lama ou retalho */
  X.alvoLingua = () => {
    const fx = sen(sapo.rumo), fz = cosn(sapo.rumo), da = (o, max) => { const ex = o.x - sapo.x, ez = o.z - sapo.z, d = Math.hypot(ex, ez); return d < max && Math.abs(o.y - sapo.y) < 1.9 && ((ex * fx + ez * fz) / (d || 1) > 0.35 || d < 1.9) ? d : 99; };
    let m = null, dm = 99; for (const b of bolhas) if (b.viva && b.t > 0.5) { const d = da(b, 3.4); if (d < dm) { dm = d; m = b; } } for (const r of RET) if (!tem(r.i)) { const d = da(r, 2.8); if (d < dm) { dm = d; m = r; } }
    if (!m) return null; sapo.rumo = sapo.rumoAlvo = Math.atan2(m.x - sapo.x, m.z - sapo.z);
    return { x: m.x, y: m.y, z: m.z, pegar() { if (m.m && m.viva === undefined) return pegar(m); if (!m.viva) return; some(m); comidas = est.t - ultima < SEGUIDAS ? comidas + 1 : 1; ultima = est.t; som.comer(); som.lama(0.6); vibrar(12); brilhos(m.x, m.y, m.z, [15, 4], 6, 0.8); avisar(['BLUP. GOSTO DE BARRO', 'BLUP, BLUP. GOSTO DE MAIS BARRO', 'BLUP! A BARRIGA ESTÁ BORBULHANDO...'][Math.min(3, comidas) - 1], 1.8); sapo.sqv += 1.5 * comidas; } };
  };
  /** antes de o som sair: com três bolhas na barriga, a voz sai fininha */
  X.antesDoCoaxo = () => {
    if (est.zona === 'pantano' && comidas >= 3) { comidas = 0; fino = est.t + FINO; som.fino = 2.1; for (let k = 0; k < 14; k++) { const a = Math.random() * 6.283; emitir({ x: sapo.x + sen(sapo.rumo) * 0.4, y: sapo.y + 0.5, z: sapo.z + cosn(sapo.rumo) * 0.4, vx: sen(sapo.rumo) + cosn(a) * 0.5, vy: 0.5 + Math.random(), vz: cosn(sapo.rumo) + sen(a) * 0.5, grav: -0.4, vida: 1.2, cores: [15, 7, 4], tam: 2 }); } depois(0.7, () => segredo('arroto', ['CARTEIRO: *HIC!* ...ESSA VOZ É MINHA?', 'CARTEIRO: PARECE QUE EU ENGOLI UM GRILO. NUNCA MAIS COMO BARRO. ...HOJE.'])); }
    else if (comidas && est.zona === 'pantano') comidas = 0;
  };
  let fino = -1; X.fino = () => fino > est.t; X.passoFino = () => { if (fino > 0 && est.t > fino) { fino = -1; som.fino = 1; avisar('HAM, HAM. A VOZ ENGROSSOU DE VOLTA', 2); } };

  // ── bacia de lavar os pés: entrar é fácil, ficar é que são elas ──
  const bacia = pantano.bacia; let dentro = false, vezes = 0, tBacia = -99, nela = 0;
  function passoBacia(dt) {
    const d = Math.hypot(bacia.x - sapo.x, bacia.z - sapo.z), em = d < bacia.r - 0.06 && sapo.y < bacia.y + 0.45 && sapo.estado !== 'ar';
    if (em) nela += dt;
    if (em && !dentro) { dentro = true; nela = 0; if (est.t - tBacia > 40) vezes = 0; tBacia = est.t; som.agua(0.15); vibrar(10); for (let k = 0; k < 12; k++) { const a = k * 0.524; emitir({ x: bacia.x + cosn(a) * 0.3, y: bacia.y + 0.2, z: bacia.z + sen(a) * 0.3, vx: cosn(a) * 0.9, vy: 1.5, vz: sen(a) * 0.9, grav: 7, vida: 0.5, cores: [12, 7, 6], tam: 1 + (k % 2) }); } }
    else if (dentro && d > bacia.r + 0.18) {
      dentro = false; if (nela > 9) { vezes = 0; gente.diz('rita', 'OLHA! LAVOU! EU VOU EMOLDURAR ESSA ÁGUA.', 3.6); return; }   // ficou de molho: lavou de verdade
      vezes++; tBacia = est.t; if (est.segredos?.naolava && vezes > 2) { vezes = 0; return; }
      if (vezes === 1) gente.diz('rita', 'E OS PÉS, QUERIDO? NEM MOLHOU!', 3.4); else if (vezes === 2) gente.diz('rita', 'DE NOVO? SÃO SÓ QUATRO PÉS!', 3.4);
      else { vezes = 0; G.rita.bal.texto = null; segredo('naolava', ['RITA RÃ: O SAPO NÃO LAVA O PÉ! NÃO LAVA PORQUE NÃO QUER!', 'CARTEIRO: EU MORO LÁ NA LAGOA. ELES JÁ VIVEM DE MOLHO.', 'RITA RÃ: MAS QUE CHULÉ!']); }
    }
  }

  // ── o tronco que pisca ── sentar quietinho no Seu Jaca antes de saber quem ele é. Quem já o conhece precisa esperar mais
  let quieto = 0;
  function passoPisca(dt) {
    const n = G.jaca, c = S(); if (est.segredos?.pisca) return; quieto = n.em && n.senta > 0 && !est.falas.length ? quieto + dt : 0;
    const conhece = c.cartas?.includes('jaca') || c.quem?.includes('maestro') || c.boi === 2; if (quieto < (conhece ? 14 : 1.9)) return; quieto = 0;
    segredo('pisca', conhece ? ['CARTEIRO: ...', 'SEU JACA: (...)', 'CARTEIRO: O SENHOR PISCOU!', 'SEU JACA: (O SENHOR PISCOU PRIMEIRO...)'] : ['CARTEIRO: QUE TRONCO CONFORTÁVEL. MORNINHO. ATÉ RESPIRA.', 'CARTEIRO: ...', 'CARTEIRO: O TRONCO PISCOU.', 'CARTEIRO: TRONCO NÃO PISCA.']);
  }

  // ── Rali do Ladislau: ida num tronco a jato, volta no outro ──
  const Rl = pantano.rali, [TA, TB] = Rl.troncos; let rali = null; X.rali = () => rali; X.correndo = () => !!rali; X.livro = K.livro; X.TEMPOS = TEMPOS;
  const zera = () => { for (const T of [TA, TB]) { T.s = T.vv = T.vazio = 0; } }, seg = (t) => t.toFixed(1).replace('.', ',');
  X.podeRali = () => !rali && !!S().sopro && !['chegou', 'cururu', 'levando', 'ensina', 'grande'].includes(S().fase) && !K.ocupada() && gente.podeApitar(sapo) && !est.trans;
  X.comecarRali = () => {
    if (rali || est.trans) return; const c = S(), novo = c.rali === undefined && !c.raliViu; if (novo) { c.raliViu = true; salvar(); }
    const vai = () => K.trocar(null, () => { zera(); rali = { fase: 'conta', t: 0, volta: false }; pantano.raliAtivo = true; K.colocar(PX + Rl.u0, PZ + Rl.vCais, Math.PI, 0.42); sapo.stamina = sapo.folegoMax ?? 100; });
    if (!novo) { vai(); return; }
    falar(['LADISLAU: RALI DE TRONCO A JATO! VAI NUM ATÉ A BANDEIRA, PULA PRO OUTRO E VOLTA. EU CONTO O TEMPO, QUE TENHO PINÇA DE SOBRA.', `LADISLAU: ATÉ ${TEMPOS[2][0]} SEGUNDOS É "DE LADO". ATÉ ${TEMPOS[1][0]} É "LIGEIRO". ATÉ ${TEMPOS[0][0]}... ISSO NINGUÉM NUNCA FEZ. NEM DE FRENTE.`]); espRali = vai;
  };
  let espRali = null;
  X.desistir = () => { if (rali?.fase === 'corre' || rali?.fase === 'conta') fim(null); };
  const medalha = (t) => TEMPOS.findIndex(([m]) => t <= m);
  X.medalha = () => (S().rali ? medalha(S().rali) : -1);
  function fim(t) {
    const c = S(), i = t === null ? -1 : medalha(t), rec = t !== null && (c.rali === undefined || t < c.rali); rali = { ...rali, fase: 'fim', fim: 0, tempo: t, i, rec };
    if (t !== null) { if (rec) { c.rali = t; salvar(); } som.presente(); vibrar([30, 30, 60]); brilhos(sapo.x, sapo.y + 0.6, sapo.z, i === 0 ? [10, 7, 9] : [11, 7, 12], 40, 2.4); avisar(`${seg(t)} S${i >= 0 ? ` - ${TEMPOS[i][1]}!` : ''}${rec && i !== 0 ? ' RECORDE!' : ''}`, 2.8); } else som.toque();
  }
  function acaba() {
    const { tempo: t, i } = rali, c = S(); K.trocar(null, () => { rali = null; pantano.raliAtivo = false; zera(); K.colocar(PX + 0.35, PZ + 25.6, Math.PI / 2); G.ladislau.bal.calado = 8;
      if (t === null) { falar(['LADISLAU: DESISTIR TAMBÉM É ANDAR DE LADO. VOLTE QUANDO QUISER.']); return; }
      const premio = i === 0 && !c.raliPremio; if (premio) { c.raliPremio = true; salvar(); }
      falar([premio ? `LADISLAU: ${seg(t)} SEGUNDOS! ...EU DEIXEI CAIR A PINÇA. TOMA O PRÊMIO, ANTES QUE EU PENSE MELHOR.` : i === 0 ? `LADISLAU: ${seg(t)} SEGUNDOS! ASSIM O TRONCO PEDE ADICIONAL DE VELOCIDADE.` : i === 1 ? `LADISLAU: ${seg(t)} SEGUNDOS. LIGEIRO! FALTOU SÓ SOPRAR SEM PENSAR.` : i === 2 ? `LADISLAU: ${seg(t)} SEGUNDOS. DE LADO, COMO EU GOSTO. MAS DÁ PRA MAIS.` : `LADISLAU: ${seg(t)} SEGUNDOS. O MEU AVÔ FAZIA EM MENOS. E ELE ERA UMA CONCHA.`]);
      if (premio) depois(0.6, () => { K.ganharSelos(2, 'RALI'); K.ganharMoedas(40); }); });
  }
  function passoRali(dt) {
    if (espRali && !est.falas.length && !est.trans) { const f = espRali; espRali = null; f(); }
    if (!rali) { est.cronos = null; return; } if (est.trans) return; const u = sapo.x - PX;
    if (rali.fase === 'conta') { const a = rali.t; rali.t += dt; for (const [s, txt] of [[0.3, '3'], [1.1, '2'], [1.9, '1']]) if (a < s && rali.t >= s) { avisar(txt, 0.75); som.toque(); vibrar(12); } if (rali.t >= 2.7) { rali = { fase: 'corre', t: 0, volta: false }; avisar('VALENDO!', 1); som.apito(); vibrar(40); } }
    else if (rali.fase === 'corre') {
      rali.t += dt;
      if (!rali.volta && u > Rl.u1 - 1.9) { rali.volta = true; som.notaPedra(831); vibrar(25); avisar('BANDEIRA! PULE NO OUTRO TRONCO', 1.8); brilhos(PX + Rl.u1 + 1.5, 1.9, PZ + Rl.vBandeira, [8, 10, 7], 16); }
      else if (rali.volta && u < Rl.chegada && sapo.sobre?.tronco === TB) fim(Math.round(rali.t * 10) / 10);
      else if (rali.t > 120) fim(null);
    } else if ((rali.fim += dt) > (rali.tempo === null ? 0.2 : 2.6)) acaba();
    est.cronos = rali ? { t: rali.fase === 'conta' ? 0 : rali.tempo ?? rali.t, metas: TEMPOS, melhor: S().rali, fim: rali.fase === 'fim' } : null;
  }

  // ── o que a história chama ──
  X.passo = (dt) => { passoRali(dt); if (!rali) { passoCobertor(dt); passoBacia(dt); passoPisca(dt); } else passoManta(); passoBolhas(dt); };
  X.soprou = (dx, dz, alc) => { for (const r of RET) { if (tem(r.i)) continue; const ex = r.x - sapo.x, ez = r.z - sapo.z, d = Math.hypot(ex, ez); if (d < 14 * alc && (ex * dx + ez * dz) / (d || 1) > 0.8) { r.vento = 1; som.farfalhar(); for (let k = 0; k < 6; k++) emitir({ x: r.x, y: r.y, z: r.z, vx: dx * 2 + (Math.random() - 0.5), vy: 0.6 + Math.random(), vz: dz * 2 + (Math.random() - 0.5), grav: 1.5, vida: 0.7, cores: [10, 7, 14], tam: 2 }); } } };
  X.preso = () => rali?.fase === 'conta';
  X.saiu = () => { rali = null; espRali = null; est.cronos = null; pantano.raliAtivo = false; comidas = 0; dentro = false; for (const b of bolhas) some(b); };
  X.entrou = () => { X.saiu(); zera(); vezes = 0; longe = false; passoManta(); for (const r of RET) r.m.visible = false; };
  X.alvo = () => {
    if (rali) return rali.fase === 'fim' ? null : rali.volta ? { nome: 'CHEGADA', x: PX + Rl.chegada - 0.4, z: PZ + Rl.vChegada, y: 2 } : { nome: 'BANDEIRA', x: PX + Rl.u1 + 1.5, z: PZ + Rl.vBandeira, y: 1.6 };
    if (!S().cobertor && !faltam() && S().quem?.includes('cururu')) return { nome: 'TIO CURURU', x: G.cururu.x, z: G.cururu.z, y: G.cururu.y }; return null;
  };
  X.missao = () => {
    if (rali) return rali.fase === 'conta' ? 'PULE NO TRONCO QUANDO VALER' : rali.fase === 'fim' ? null : !sapo.sobre?.tronco ? 'SUBA NO TRONCO DE FAIXA VERMELHA' : rali.volta ? (sapo.sobre.tronco === TB ? 'SOPRE PARA TRÁS ATÉ A CHEGADA' : 'PULE NO OUTRO TRONCO') : 'SOPRE PARA TRÁS ATÉ A BANDEIRA';
    if (S().cobertor || !S().quem?.includes('cururu')) return null; return faltam() ? null : 'LEVE OS RETALHOS AO TIO CURURU';
  };
  /** quando não há mais nada urgente na missão: quantos retalhos faltam */
  X.resto = () => { const c = S(); return !c.cobertor && (c.pediu || X.achados()) ? `RETALHOS ${X.achados()}/8` : null; };
  return X;
}
