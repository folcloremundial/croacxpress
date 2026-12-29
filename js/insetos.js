// Insetos para o sapo comer com a língua: cada tipo tem cor, lugar e jeito de voar próprios, e volta a aparecer
// um tempo depois de comido. Moscas zumbem perto da água, libélulas cruzam a lagoa em linha reta, mariposas
// voam devagar no bosque, besouros andam no chão do campo e vaga-lumes brilham nas moitas.
import * as THREE from 'three';
import { altura, regiao, LAGOA, distRio } from './terreno.js';
import { materialMundo, R } from './material.js';
import { peca, juntar, rng } from './geo.js';

export const TIPOS = {
  mosca: { n: 14, fome: 8, cor: [R.preto, R.escuro], vel: 2.2, alt: [0.5, 1.4], onde: (x, z) => Math.hypot(x - LAGOA.x, z - LAGOA.z) < 32 || distRio(x, z) < 5, nome: 'MOSCA' },
  libelula: { n: 8, fome: 14, cor: [R.gota, R.lirio], vel: 3.5, alt: [0.6, 1.6], onde: (x, z) => Math.hypot(x - LAGOA.x, z - LAGOA.z) < 26, nome: 'LIBÉLULA' },
  mariposa: { n: 10, fome: 12, cor: [R.nuvemViva, R.palha], vel: 1.1, alt: [0.8, 2.2], onde: (x, z) => regiao(x, z) === 2, nome: 'MARIPOSA' },
  besouro: { n: 10, fome: 18, cor: [R.lirio, R.escuro], vel: 0.6, alt: [0.05, 0.05], chao: true, onde: (x, z) => regiao(x, z) === 1, nome: 'BESOURO' },
  joaninha: { n: 8, fome: 10, cor: [R.caixa, R.preto], vel: 0.8, alt: [0.3, 1.0], onde: (x, z) => regiao(x, z) <= 1, nome: 'JOANINHA' },
};

// ── formas dos bichinhos ── poucas faces, com a luz fazendo a curva (liso.js): e bolinha · g pedrinha · b caixa · k cone · l cilindro · T argola · a meia bolinha · c gota de fogo
const FORMA = {
  e: (r) => new THREE.IcosahedronGeometry(1, r < 0.055 ? 0 : 1), g: () => new THREE.OctahedronGeometry(1, 0), b: () => new THREE.BoxGeometry(1, 1, 1), k: () => new THREE.ConeGeometry(1, 1, 6),
  l: () => new THREE.CylinderGeometry(1, 1, 1, 6), T: () => new THREE.TorusGeometry(1, 0.16, 4, 14), a: () => new THREE.SphereGeometry(1, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2),
  c: () => new THREE.LatheGeometry([[0, -1], [0.72, -0.72], [1, -0.3], [0.52, 0.32], [0, 1]].map((q) => new THREE.Vector2(...q)), 7),
};
/** junta as peças [forma, cor, [x, y, z], [tamanho], [giro]] numa malha só */
export function bichinho(pecas) {
  const Q = new THREE.Quaternion(), E = new THREE.Euler();
  return juntar(pecas.map(([f, cor, p, [x, y = x, z = x], g]) => peca(FORMA[f](Math.max(x, y, z)), new THREE.Matrix4().compose(new THREE.Vector3(...p), Q.setFromEuler(E.set(...(g ?? [0, 0, 0]))), new THREE.Vector3(x, y, z)), typeof cor === 'string' ? R[cor] : cor)));
}
const LADOS = [1, -1], olhos = (x, y, z, r, cor = 'caixa') => LADOS.map((s) => ['e', cor, [s * x, y, z], [r]]), asa = (cor, x, y, z, t, giro, rola) => LADOS.map((s) => ['g', cor, [s * x, y, z], t, [0, s * giro, s * rola]]);
const DESENHO = {
  mosca: (c1, c2) => [['e', c2, [0, 0, -0.03], [0.04, 0.038, 0.055]], ['e', c2, [0, 0.006, 0.04], [0.032]], ...olhos(0.022, 0.016, 0.055, 0.02), ...asa('flBranca', 0.055, 0.035, -0.03, [0.058, 0.006, 0.03], 0.5, 0.35)],
  libelula: (c1, c2) => [['e', c2, [0, 0, 0.05], [0.036, 0.036, 0.044]], ['k', c2, [0, 0, -0.1], [0.024, 0.26, 0.024], [-1.57, 0, 0]], ['e', c2, [0, 0.004, 0.105], [0.03]], ...olhos(0.022, 0.012, 0.118, 0.021), ...asa(c1, 0.115, 0.03, 0.07, [0.11, 0.006, 0.028], -0.2, 0.18), ...asa(c1, 0.105, 0.03, 0.01, [0.1, 0.006, 0.03], 0.25, 0.18)],
  borboleta: (c1, c2) => [['e', c2, [0, 0, 0], [0.018, 0.02, 0.065]], ...asa(c1, 0.07, 0.03, 0.03, [0.075, 0.007, 0.055], -0.5, 0.45), ...asa(c1, 0.055, 0.022, -0.04, [0.055, 0.007, 0.042], 0.5, 0.4), ...asa('caixa', 0.085, 0.043, 0.04, [0.024, 0.007, 0.02], 0, 0.45)],
  mariposa: (c1, c2) => [['e', c2, [0, 0, -0.01], [0.032, 0.034, 0.075]], ...olhos(0.018, 0.018, 0.055, 0.015, 'preto'), ...asa(c1, 0.09, 0.028, 0.01, [0.095, 0.008, 0.07], -0.35, 0.3), ...asa(c1, 0.06, 0.018, -0.06, [0.06, 0.008, 0.045], 0.6, 0.25), ...asa('copaSeca', 0.105, 0.043, 0.02, [0.025, 0.008, 0.02], 0, 0.3)],
  besouro: (c1, c2) => [['a', c1, [0, 0.012, -0.015], [0.084, 0.088, 0.112]], ['b', c2, [0, 0.058, -0.03], [0.009, 0.092, 0.14]], ['e', c2, [0, 0.03, 0.1], [0.044, 0.036, 0.034]], ['k', c2, [0, 0.07, 0.135], [0.014, 0.08, 0.014], [0.5, 0, 0]], ...[-0.06, 0, 0.055].map((z) => ['b', c2, [0, 0.008, z], [0.215, 0.012, 0.016]])],
  joaninha: (c1, c2) => [['a', c1, [0, 0, -0.01], [0.07, 0.066, 0.078]], ['b', c2, [0, 0.03, -0.015], [0.007, 0.078, 0.11]], ['e', c2, [0, 0.016, 0.062], [0.036, 0.03, 0.026]], ...LADOS.flatMap((s) => [['e', c2, [s * 0.036, 0.047, 0.012], [0.016]], ['e', c2, [s * 0.042, 0.036, -0.045], [0.015]]]), ...olhos(0.02, 0.028, 0.078, 0.009, 'flBranca')],
};

export function criarInsetos(cena, cfg = {}) {
  const TT = cfg.tipos ?? TIPOS, A = cfg.area ?? { x0: -98, w: 196, z0: -100, d: 200 }, muitos = cfg.area ? 1 : 3;
  const mat = cfg.mat ?? materialMundo(), sorte = rng(cfg.semente ?? 55), lista = [];
  const forma = (tipo) => bichinho(DESENHO[tipo](...TT[tipo].cor));
  const lugar = (tipo) => {
    for (let k = 0; k < 400; k++) { const x = A.x0 + sorte() * A.w, z = A.z0 + sorte() * A.d; if (TT[tipo].onde(x, z)) return { x, z }; }
    return { x: A.x0 + A.w / 2, z: A.z0 + A.d / 2 };
  };
  for (const tipo of Object.keys(TT)) {
    const t = TT[tipo], geo = forma(tipo);   // a mesma malha para todos do tipo
    for (let i = 0; i < t.n * muitos; i++) {
      const p = lugar(tipo), m = new THREE.Mesh(geo, mat); m.userData.geo = m.geometry; cena.add(m);
      lista.push({ tipo, m, x: p.x, z: p.z, cx: p.x, cz: p.z, y: 0, fase: sorte() * 99, vivo: true, volta: 0, rumo: sorte() * 6 });
    }
  }
  // comida das míticas (comidas.js): outro desenho no mesmo bichinho; gira devagar em vez de bater asa
  let outra = false; const servir = (geoDe) => { outra = !!geoDe; for (const b of lista) b.m.geometry = geoDe?.(b.tipo) ?? b.m.userData.geo; };
  function atualizar(t, dt, sapo) {
    for (const b of lista) {
      if (!b.vivo) { b.volta -= dt; if (b.volta <= 0) { const p = lugar(b.tipo); Object.assign(b, { x: p.x, z: p.z, cx: p.x, cz: p.z, vivo: true }); b.m.visible = true; } continue; }
      const T = TT[b.tipo]; b.fase += dt;
      if (T.chao) {
        // anda em zigue-zague pelo chão e foge um pouquinho do sapo
        b.rumo += Math.sin(b.fase * 1.3) * dt * 1.5;
        const fuga = Math.hypot(b.x - sapo.x, b.z - sapo.z) < 1.2 ? 2 : 1;
        b.x += Math.sin(b.rumo) * T.vel * fuga * dt; b.z += Math.cos(b.rumo) * T.vel * fuga * dt;
        if (Math.hypot(b.x - b.cx, b.z - b.cz) > 3) b.rumo = Math.atan2(b.cx - b.x, b.cz - b.z);
        b.y = altura(b.x, b.z) + 0.03;
        b.m.position.set(b.x, b.y, b.z); b.m.rotation.set(0, b.rumo, 0);
      } else {
        // voo em laços em volta do ponto de origem (libélula: retas rápidas com paradas)
        const f = b.fase * (T.vel / 1.6), r = b.tipo === 'libelula' ? 3.5 : 1.6;
        const tx = b.cx + Math.sin(f * 0.9 + b.cx) * r + Math.sin(f * 2.3) * 0.3, tz = b.cz + Math.cos(f * 0.7 + b.cz) * r + Math.cos(f * 2.9) * 0.3;
        const passo = b.tipo === 'libelula' ? (Math.sin(f * 1.7) > 0.3 ? 1 : 0.05) : 1;
        b.x += (tx - b.x) * Math.min(1, dt * 3 * passo); b.z += (tz - b.z) * Math.min(1, dt * 3 * passo);
        const h0 = altura(b.x, b.z), [a0, a1] = T.alt;
        b.y = h0 + a0 + (a1 - a0) * (0.5 + 0.5 * Math.sin(f * 1.3 + b.cz));
        b.m.position.set(b.x, b.y, b.z);
        b.m.rotation.set(0, Math.atan2(tx - b.x, tz - b.z), Math.sin(t * 40 + b.fase) * 0.25);
        b.m.scale.set(1, 1, 1 + 0.15 * Math.sin(t * 50 + b.fase));
        if (outra) { b.m.rotation.z = 0.2 * Math.sin(b.fase * 2.2); if (b.tipo !== 'libelula') b.m.rotation.y = b.fase * 1.6; b.m.scale.set(1, 1, 1); }
      }
    }
  }
  /** inseto mais fácil de pegar: dentro do alcance e num cone à frente do sapo (mira automática gentil) */
  function alvo(sapo, alcance = 4.2) {
    let melhor = null, nota = 1e9;
    const fx = Math.sin(sapo.rumo), fz = Math.cos(sapo.rumo);
    for (const b of lista) {
      if (!b.vivo) continue;
      const dx = b.x - sapo.x, dz = b.z - sapo.z; if (dx * dx + dz * dz > alcance * alcance * 1.001) continue; const dy = b.y - (sapo.y + 0.3), d = Math.hypot(dx, dz, dy);
      if (d > alcance) continue;
      const cos = (dx * fx + dz * fz) / (Math.hypot(dx, dz) || 1);
      if (cos < 0.35 && d > 1.2) continue;
      const n = d * (2 - cos); if (n < nota) { nota = n; melhor = b; }
    }
    return melhor;
  }
  function comer(b) { b.vivo = false; b.m.visible = false; b.volta = 18 + Math.random() * 14; return TT[b.tipo]; }
  /** traz n insetos de um tipo para voarem perto de (x, z) (o tutorial usa para as moscas de treino) */
  function chamar(x, z, n, tipo = 'mosca') {
    for (const b of lista.filter((q) => q.tipo === tipo).slice(0, n)) { const a = Math.random() * 6.28; Object.assign(b, { cx: x + Math.cos(a) * 1.5, cz: z + Math.sin(a) * 1.5, x: x + Math.cos(a) * 1.5, z: z + Math.sin(a) * 1.5, vivo: true }); b.m.visible = true; }
  }
  /** inseto vivo mais perto em qualquer direção (a língua gira o sapo para ele) */
  function perto(sapo, r = 2.6) { let m = null, dm = r; for (const b of lista) { if (!b.vivo) continue; const dx = b.x - sapo.x, dz = b.z - sapo.z; if (dx * dx + dz * dz > dm * dm * 1.001) continue; const d = Math.hypot(dx, dz, b.y - (sapo.y + 0.3)); if (d < dm) { dm = d; m = b; } } return m; }
  /** esconde ou mostra todos (os do Pântano só aparecem quando alguém pede) */
  const mostrar = (on) => { for (const b of lista) b.m.visible = on && b.vivo; };
  return { lista, atualizar, alvo, perto, comer, chamar, servir, mostrar };
}
