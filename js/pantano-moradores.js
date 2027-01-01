// Moradores do Pântano: Maestro Boi, Tio Cururu, Rita Rã, Pim, os Trigêmeos Girino, Ladislau e Seu Jaca.
// Os corpos saem de malhas prontas (o próprio sapo carteiro parado no jogo, caranguejo e crocodilo do OpenGameArt, todas CC0; ver CREDITOS.md),
// deformadas aqui para cada um ter o seu porte; olhos, roupas e objetos entram por cima. Mesmo material dos outros vizinhos.
import { buscar } from './rede-segura.js';
import * as THREE from 'three';
import { solta, mat4 } from './geo.js';
import { criarBicho } from './bichos.js';
import { olhoFino as olho, sobrancelha, varaFina as vara } from './moldes.js';

const S = (r, a = 8, b = 6) => new THREE.SphereGeometry(r, a, b), B = (x, y, z) => new THREE.BoxGeometry(x, y, z), C = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 5) => new THREE.ConeGeometry(r, h, n), T = (r, e, n = 10, arco) => new THREE.TorusGeometry(r, e, 4, n, arco);
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mist = (a, b, t) => a + (b - a) * t;
const geoDe = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); return g; };

let BASES = null, vindo = null;
/** baixa uma vez só, mesmo que o Pântano e os malandros peçam ao mesmo tempo */
export const carregarBases = (pasta) => (vindo ??= baixar(pasta).catch((e) => { vindo = null; throw e; }));
async function baixar(pasta = './assets/') { BASES = await lerBases(pasta + 'pantano-bases.json', pasta + 'pantano-bases.bin'); }
/** outras bases no mesmo formato (as versões leves da Serra) entram na mesma lista */
export async function maisBases(json, bin, pasta = './assets/') { const mais = await lerBases(pasta + json, pasta + bin); await carregarBases(pasta); Object.assign(BASES, mais); }
async function lerBases(json, bin) {   // nomes sempre inteiros no código: é por eles que o build sabe o que levar
  const [j, b] = await Promise.all([buscar(json), buscar(bin, 'arrayBuffer')]);
  const L = {}; for (const k in j) { const q = j[k], I = new Int16Array(b, q.off, q.n * 3); L[k] = { n: q.n, passo: q.passo, pos: Float32Array.from(I, (v) => v / 32767 * q.esc), ex: new Uint8Array(b, q.off + q.n * 6, q.n * q.passo) }; }
  return L;
}

/** põe uma malha base no bicho: mexe(p, extra) muda cada ponto; tinta(centro original, normal, extra, centro novo) → rampa (ou null para tirar a face); pesos(original, extra, novo) → [osso, peso] de cada ponto */
function malha(b, nome, mexe, tinta, pesos = () => null) {
  const lista = [], { n, pos, ex, passo } = BASES[nome], grupos = new Map(), O = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], N = O.map((v) => v.clone()), nn = new THREE.Vector3(), u = new THREE.Vector3(), c0 = new THREE.Vector3(), c1 = new THREE.Vector3();
  for (let t = 0; t < n; t += 3) {
    const es = [0, 1, 2].map((k) => ex.subarray((t + k) * passo, (t + k + 1) * passo));
    for (let k = 0; k < 3; k++) { O[k].fromArray(pos, (t + k) * 3); mexe(N[k].copy(O[k]), es[k]); }
    nn.subVectors(N[1], N[0]).cross(u.subVectors(N[2], N[0])).normalize(); c0.copy(O[0]).add(O[1]).add(O[2]).divideScalar(3); c1.copy(N[0]).add(N[1]).add(N[2]).divideScalar(3);
    const r = tinta(c0, nn, es, c1); if (!r) continue; let g = grupos.get(r); if (!g) grupos.set(r, (g = { p: [], o: [], w: [] }));
    for (let k = 0; k < 3; k++) { const v = N[k], q = pesos(O[k], es[k], v) ?? ['corpo', 1]; g.p.push(v.x, v.y, v.z); g.o.push(q[0]); g.w.push(q[1]); lista.push(v.x, v.y, v.z); }
  }
  for (const [r, g] of grupos) b.pele(g.p, g.o, g.w, r);
  return lista;
}

/** onde um raio encosta primeiro na pele (lista de triângulos): devolve [ponto, normal] */
const _R = new THREE.Ray(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _h = new THREE.Vector3();
function toca(l, ox, oy, oz, dx, dy, dz) {
  _R.origin.set(ox, oy, oz); _R.direction.set(dx, dy, dz).normalize(); let m = 1e9, r = null;
  for (let i = 0; i < l.length; i += 9) { _a.fromArray(l, i); _b.fromArray(l, i + 3); _c.fromArray(l, i + 6); if (!_R.intersectTriangle(_a, _b, _c, false, _h)) continue; const d = _h.distanceTo(_R.origin); if (d < m) { m = d; const n = _b.clone().sub(_a).cross(_c.clone().sub(_a)).normalize(); if (n.dot(_R.direction) > 0) n.negate(); r = [_h.clone(), n]; } }
  return r;
}
/** boca larga desenhada na pele, de canto a canto: (y, z) = centro da cabeça; ri = quanto os cantos sobem */
function sorriso(b, l, y, z, { arco = 1.05, ri = 0.06, e = 0.016, cor = 'cinto', n = 12 } = {}) {
  let ant = null; for (let k = 0; k <= n; k++) { const a = -arco + 2 * arco * k / n, q = toca(l, Math.sin(a) * 3, y + ri * (a / arco) ** 2, z + Math.cos(a) * 3, -Math.sin(a), 0, -Math.cos(a)); if (!q) { ant = null; continue; }
    const p = q[0].addScaledVector(q[1], e * 0.3); if (ant) { const d = p.clone().sub(ant), m = p.clone().add(ant).multiplyScalar(0.5); b.p('cabeca', B(e * 1.3, e * 1.5, d.length() + e), new THREE.Matrix4().compose(m, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), new THREE.Vector3(1, 1, 1)), cor); } ant = p; }
}
/** cola uma peça na pele, virada para fora */
function cola(b, l, de, para, g, cor, osso = 'corpo', afunda = 0) { const q = toca(l, ...de, para[0] - de[0], para[1] - de[1], para[2] - de[2]); if (q) b.p(osso, g, new THREE.Matrix4().compose(q[0].addScaledVector(q[1], -afunda), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), q[1]), new THREE.Vector3(1, 1, 1)), cor); }
/** bastão entre dois pontos */

/** ruga, lábio ou dobra desenhada na pele: pontos [ângulo, altura] em volta do eixo da cabeça (zc = fundo da cabeça) */
function risco(b, l, pts, zc, e, cor, osso = 'cabeca') {
  let ant = null; for (const [a, y] of pts) { const q = toca(l, Math.sin(a) * 3, y, zc + Math.cos(a) * 3, -Math.sin(a), 0, -Math.cos(a)); if (!q) { ant = null; continue; }
    const p = q[0].addScaledVector(q[1], e * 0.25); if (ant) { const d = p.clone().sub(ant), m = p.clone().add(ant).multiplyScalar(0.5); b.p(osso, B(e * 1.2, e, d.length() + e * 0.8), new THREE.Matrix4().compose(m, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()), new THREE.Vector3(1, 1, 1)), cor); } ant = p; }
}
/** curva de n pontos entre dois cantos, com barriga (+ para cima) */
const arcada = (a0, a1, y, barriga, n = 5) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [a0 + (a1 - a0) * t, y + barriga * 4 * t * (1 - t)]; });
/** sobrancelha deitada na curva do olho: de dentro (ângulo a0, altura h0) até fora (a1, h1), em radianos; de tufos ou lisa */
/** narina com beirinha levantada */
function narina(b, l, s, x, y, r, aro) { cola(b, l, [s * x, y, 3], [s * x * 0.7, y, 0], S(r * 1.7, 7, 4).scale(1.15, 0.8, 0.5), aro, 'cabeca'); cola(b, l, [s * x, y, 3], [s * x * 0.7, y, 0], S(r, 6, 4).scale(1.2, 0.7, 0.4), 'preto', 'cabeca', -r * 0.75); }

/** corpo de sapo. f: esc (m por unidade), gordo, sobe (peito erguido), cab (tamanho da cabeça), fino (pernas), curto */
function forma(f) {
  const PES = [0, 1.32, 0.6];
  const F = (p, e = [255, 0, 0]) => {
    const h = e[0] / 255, a = e[1] / 255, l = e[2] / 255, t = Math.max(0, 1 - h - a - l), lado = Math.sign(p.x);
    p.z = PES[2] + (p.z - PES[2]) * mist(1, f.cab, h); p.x *= mist(1, f.cab, h); p.y = 1.3 + (p.y - 1.3) * mist(1, f.cab, h) + h * (f.queixo ?? 0);
    const g = f.gordo * (t + h * 0.45), m = Math.sin(Math.PI * Math.max(0, Math.min(1, (p.z + 1.6) / 3))); p.x += p.x * g * m + lado * f.gordo * 0.5 * (a * 0.8 + l * 0.5) * suave(0, 0.35, Math.abs(p.x)); p.y = p.y < 0.85 && t > 0.3 ? mist(p.y, Math.max(0.05, p.y - (f.barriga ?? 0)), t) : p.y + g * 0.16 * m;
    const k = suave(-1.3, 1.3, p.z); p.y *= 1 + f.sobe * k; p.z = p.z * (1 - (f.curto ?? 0)) - f.sobe * 0.22 * Math.max(0, p.y - 0.6);
    p.y += h * (f.pescoco ?? 0); return p.multiplyScalar(f.esc);
  };
  if (!f.ergue) return F;
  const O = F(new THREE.Vector3(f.ergue.s * 0.56, 1.28, 0.5), [0, 255, 0]), q = new THREE.Quaternion();   // um braço para cima: gira em volta do ombro
  const G = (p, e = [255, 0, 0]) => { const s = Math.sign(p.x), a = e[1] / 255; F(p, e); if (s === f.ergue.s && a > 0) p.sub(O).applyQuaternion(q.setFromEuler(new THREE.Euler(f.ergue.x * a, 0, f.ergue.z * a))).add(O); return p; };
  G.ombro = { s: f.ergue.s, osso: f.ergue.s > 0 ? 'bracoD' : 'bracoE', p: O.toArray() }; return G;
}
/** pinta o sapo: dorso e barriga; pernas do protagonista (por fora a cor do dorso, por dentro outra cor com listras), dedos, membrana e ventosas */
const pele = (c) => (o, n, es) => {
  const q = es[0][3]; if (q === 1) return c.barriga; if (q === 0) return c.dorso; if (q === 3) return c.dedos; if (q === 4) return c.teia ?? c.dedos; if (q === 5) return c.ventosa ?? c.dedos;
  const dentro = n.y < -0.15 || n.x * Math.sign(o.x) < -0.45; if (!dentro) return c.dorso; const u = (es[0][1] > 99 ? o.y * 3.2 : Math.hypot(o.x, o.z) * 3.4) % 1; return u < 0.36 ? c.listra : c.dentro;
};
const pontoOlho = (F, s) => F(new THREE.Vector3(s * 0.42, 1.5, 1.0)), ponto = (F, x, y, z, e) => F(new THREE.Vector3(x, y, z), e);
const PEITO = [0, 0, 0];

const pivos = (F, E, { papo = 0.3, yBoca = 0 } = {}) => {
  const c = ponto(F, 0, 0.78, 0.95), P = { cabeca: ponto(F, 0, 1.3, 0.6).toArray(), palpebra: [0, E.y, E.z], boca: [0, yBoca || ponto(F, 0, 1.2, 1.6).y, 0], papo: { c: [0, c.y, c.z - papo * 0.35], r: papo } };
  if (F.ombro) P[F.ombro.osso] = F.ombro.p; return P;
};
/** a cabeça vira com o pescoço esticando, e o braço erguido gira no ombro */
const juntas = (F) => (o, e) => { const a = e[1] / 255; return F.ombro && Math.sign(o.x) === F.ombro.s && a > 0.02 ? [F.ombro.osso, a] : ['cabeca', e[0] / 255]; };
/** boca que abre: um remendo escuro colado na pele, espremido na linha do sorriso até alguém falar (osso boca) */
function bocao(b, l, y, z, { arco = 0.6, h = 0.12 } = {}) {
  const n = 8, m = 4, P = [], lin = [], G = (i, j) => { const u = -1 + 2 * i / n, v = j / m, a = u * arco, q = toca(l, Math.sin(a) * 3, y - v * h * Math.sqrt(Math.max(0, 1 - u * u)), z + Math.cos(a) * 3, -Math.sin(a), 0, -Math.cos(a)); return q ? q[0].addScaledVector(q[1], 0.014).toArray() : null; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = G(i, j), c = G(i + 1, j), d = G(i + 1, j + 1), e = G(i, j + 1); if (a && c && d && e) (j >= 2 && i > 1 && i < n - 2 ? lin : P).push(...a, ...e, ...d, ...a, ...d, ...c); }
  if (P.length) b.p('boca', geoDe(P), new THREE.Matrix4(), 'boca'); if (lin.length) b.p('boca', geoDe(lin), new THREE.Matrix4(), 'bochecha');
}

/** Maestro Boi: sapo-boi enorme, de casaca, gravata-borboleta, cabeleira branca e batuta de taboa */
export const maestro = () => {
  const F = forma({ esc: 0.52, gordo: 1.0, sobe: 0.38, cab: 1.2, curto: 0.12, barriga: 0.22, ergue: { s: 1, x: -0.5, z: 1.75 } }), E = pontoOlho(F, 1), ey = E.y + 0.06;
  return criarBicho(pivos(F, E, { papo: 0.5, yBoca: 0.77 }), (b) => {
    const PM = pele({ dorso: 'boiPele', dentro: 'boiPapo', listra: 'escuro', dedos: 'boiPele', teia: 'escuro', ventosa: 'boiPapo' }), l = malha(b, 'sapo', F, (o, n, es, w) => { const q = es[0][3], v = (k) => es[0][k] + es[1][k] + es[2][k], braco = v(1) > 380 && q >= 2; if (braco && q === 2) return o.y > 0.34 ? 'fraque' : 'pelugem'; if (q >= 2) return PM(o, n, es); if (v(0) > 330) return q || o.y < 1.08 ? 'boiPapo' : 'boiPele'; return q && Math.abs(w.x) < 0.24 ? 'pelugem' : 'fraque'; }, juntas(F));
    const tz = (toca(l, 0, 0.42, 3, 0, 0, -1)?.[0].z ?? 0.5) + 0.03;   // a gravata encosta no peito
    sorriso(b, l, 0.77, 0.3, { arco: 1.2, ri: 0.07, e: 0.022 });
    bocao(b, l, 0.77, 0.3, { arco: 0.75, h: 0.17 });
    risco(b, l, arcada(-0.6, 0.6, 0.835, 0.02, 8), 0.3, 0.016, 'boiPapo'); for (const [y, a] of [[1.0, 0.2], [1.035, 0.15]]) risco(b, l, arcada(-a, a, y, 0.015, 4), 0.2, 0.013, 'escuro');   // lábio de cima e rugas da testa
    for (const s of [-1, 1]) {
      olho(b, s * E.x, ey, E.z, 0.17, 'boiPele', { giro: 0.42, iris: 'bandeira', forma: [1.35, 0.8], sup: 0.36, inf: -0.52, inclina: -0.16, baixo: 'boiPapo', olheira: 'boiPele' });
      sobrancelha(b, s, [s * E.x, ey, E.z], 0.17, [-0.25, 1.12], [1.05, 0.82], 0.046, 'cabelo', { n: 5 });   // sobrancelha de quem sofre pela arte
      risco(b, l, arcada(s * 0.22, s * 0.62, 0.69, -0.03), 0.3, 0.014, 'escuro'); for (const [a, y, r] of [[0.72, 0.9, 0.022], [0.86, 0.85, 0.016], [0.62, 0.85, 0.014]]) cola(b, l, [Math.sin(s * a) * 3, y, 0.3 + Math.cos(a) * 3], [0, y, 0.3], S(r, 6, 4), 'boiPapo', 'cabeca');   // covinha do queixo e pintas da bochecha
      cola(b, l, [s * 2, 0.84, 0.02], [0, 0.84, 0.12], new THREE.CircleGeometry(0.085, 9), 'papo', 'cabeca', -0.012); cola(b, l, [s * 2, 0.84, 0.02], [0, 0.84, 0.12], new THREE.CircleGeometry(0.045, 8), 'cinto', 'cabeca', -0.02);   // tímpano grande de sapo-boi
      narina(b, l, s, 0.08, 0.935, 0.022, 'boiPapo');
      b.p('corpo', K(0.12, 0.2, 4), mat4(s * 0.1, 0.42, tz, 0, 1, 1, 0.55, 0, s * 1.57), 'flVermelha');   // gravata-borboleta
      b.p('corpo', K(0.13, 0.5, 4), mat4(s * 0.17, 0.2, -0.78, 0, 1, 1, 0.35, -1.25, 0), 'fraque');   // as duas abas da casaca
    }
    b.p('corpo', S(0.05, 7, 5), mat4(0, 0.42, tz + 0.02), 'flVermelha'); for (const y of [0.32, 0.22]) cola(b, l, [0, y, 3], [0, y, 0], S(0.028, 6, 4), 'bandeira');
    // cabeleira: tufos que saem da nuca e caem para os lados
    for (let k = 0; k < 9; k++) { const a = -1.8 + k * 0.45, r = 0.04 * ((k * 7) % 3); b.p('cabeca', S(0.13, 7, 5), mat4(Math.sin(a) * 0.34, 1.07 + Math.cos(a) * 0.25, 0.03), 'cabelo'); b.p('cabeca', K(0.13, 0.3 + r, 5), mat4(Math.sin(a) * 0.43, 1.07 + Math.cos(a) * 0.34, 0.0 - Math.abs(Math.cos(a)) * 0.02, 0, 1, 1, 1, -0.55, -a), 'cabelo'); }
    for (const [x, y, z, r] of [[0, 1.17, 0.14, 0.17], [-0.17, 1.12, 0.06, 0.15], [0.17, 1.12, 0.06, 0.15], [0, 1.23, 0.25, 0.09]]) b.p('cabeca', S(r, 7, 5), mat4(x, y, z), 'cabelo');
    const m = ponto(F, 0.93, 0.05, 1.0, [0, 255, 0]); vara(b, 'bracoD', [m.x - 0.02, m.y - 0.12, m.z], [m.x + 0.12, m.y + 0.62, m.z + 0.2], 0.018, 0.014, 'lirio'); vara(b, 'bracoD', [m.x + 0.075, m.y + 0.36, m.z + 0.13], [m.x + 0.105, m.y + 0.53, m.z + 0.176], 0.045, 0.045, 'taboa', 7);
  });
};

/** Tio Cururu: sapo-cururu velhinho e friorento, verrugas, gorro com pompom e cachecol de tricô */
export const cururu = () => {
  const F = forma({ esc: 0.36, gordo: 0.85, sobe: 0.1, cab: 1.25, curto: 0.18, barriga: 0.2 }), E = pontoOlho(F, 1), ey = E.y + 0.03;
  return criarBicho(pivos(F, E, { papo: 0.3, yBoca: 0.455 }), (b) => {
    const l = malha(b, 'sapo', F, pele({ dorso: 'cururuPele', barriga: 'cururuBarriga', dentro: 'cururuBarriga', listra: 'pelo', dedos: 'cururuPele', teia: 'pelo', ventosa: 'cururuBarriga' }), juntas(F));
    sorriso(b, l, 0.455, 0.25, { arco: 1.15, ri: -0.02, e: 0.018 });
    bocao(b, l, 0.455, 0.25, { arco: 0.7, h: 0.1 });
    for (const [y, a] of [[0.572, 0.2], [0.592, 0.15]]) risco(b, l, arcada(-a, a, y, -0.008, 4), 0.2, 0.009, 'pelo');   // testa franzida
    for (const s of [-1, 1]) {
      olho(b, s * E.x, ey, E.z, 0.115, 'cururuPele', { giro: 0.45, iris: 'casco', forma: [1.35, 0.8], sup: 0.36, inf: -0.44, inclina: -0.2, borda: 'pelo', baixo: 'cururuBarriga', olheira: 'pelo' }); sobrancelha(b, s, [s * E.x, ey, E.z], 0.115, [-0.1, 0.95], [1.15, 0.8], 0.034, 'nuvemViva', { n: 5 });
      for (const [a, y, r] of [[0.62, 0.5, 0.017], [0.75, 0.475, 0.013], [0.7, 0.525, 0.011], [0.42, 0.415, 0.012]]) cola(b, l, [Math.sin(s * a) * 3, y, 0.25 + Math.cos(a) * 3], [0, y, 0.25], S(r, 6, 4), 'cururuVerruga', 'cabeca');   // verrugas da cara
      risco(b, l, arcada(s * 0.5, s * 0.8, 0.43, -0.022, 4), 0.25, 0.009, 'pelo');
      b.p('cabeca', S(0.1, 7, 5), mat4(s * 0.29, 0.53, 0.13, s * -0.3, 0.7, 0.62, 1.25), 'cururuVerruga');   // glândula atrás do olho, a marca do sapo-cururu
      narina(b, l, s, 0.05, 0.535, 0.015, 'bochecha'); cola(b, l, [s * 1.2, 0.47, 1.2], [0, 0.45, 0.3], new THREE.CircleGeometry(0.035, 7), 'bochecha', 'cabeca', -0.008);
    }
    let sd = 7; const ac = () => (sd = (sd * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < 26; k++) { const a = (ac() - 0.5) * 2.9, z = -0.42 + ac() * 0.48; cola(b, l, [Math.sin(a) * 2, 0.25 + Math.cos(a) * 2, z], [0, 0.25, z], S(0.017 + ac() * 0.017, 5, 3), 'cururuVerruga'); }
    const gz = (toca(l, 0.03, 0.49, 3, 0, 0, -1)?.[0].z ?? 0.55) + 0.008; b.p('cabeca', S(0.024, 6, 4), mat4(0.03, 0.49, gz, 0, 0.8, 1.2, 0.8), 'gota').p('cabeca', K(0.014, 0.03, 5), mat4(0.03, 0.525, gz - 0.003), 'gota');   // gotinha no nariz
    // gorro: barra dobrada, copa e pompom caído
    b.p('cabeca', new THREE.SphereGeometry(0.185, 11, 5, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, 0.625, 0.22, 0, 1, 1.05, 1, -0.2), 'la').p('cabeca', C(0.198, 0.205, 0.07, 11), mat4(0, 0.63, 0.22, 0, 1, 1, 1, -0.2), 'laClara').p('cabeca', S(0.068, 7, 5), mat4(0.07, 0.835, 0.15), 'laClara');
    // cachecol: três voltas tortas e duas pontas com franja
    b.p('corpo', T(0.235, 0.058, 13), mat4(0, 0.335, 0.2, 0, 1.2, 1.05, 1.05, 1.0, 0.05), 'la').p('corpo', T(0.225, 0.052, 13), mat4(0, 0.265, 0.215, 0, 1.2, 1.05, 1.02, 1.1, -0.08), 'laClara');
    for (const [x, h, c] of [[0.1, 0.18, 'la'], [0.2, 0.14, 'laClara']]) { b.p('corpo', B(0.1, h, 0.035), mat4(x, 0.285 - h * 0.5, 0.4, 0.25, 1, 1, 1, -0.2, 0.1), c); for (const k of [-1, 0, 1]) b.p('corpo', B(0.018, 0.05, 0.02), mat4(x + k * 0.034 + 0.01, 0.27 - h, 0.425, 0.25, 1, 1, 1, -0.2, 0.1), 'laClara'); }
  });
};

/** Rita Rã: a soprano dona do Spa, dourada, de turbante de toalha, colar de pérolas, batom e pepino */
export const rita = () => {
  const F = forma({ esc: 0.36, gordo: 0.14, sobe: 0.5, cab: 1.12, curto: 0.1, ergue: { s: -1, x: -0.7, z: -2.05 } }), E = pontoOlho(F, 1), ey = E.y + 0.03;
  return criarBicho(pivos(F, E, { papo: 0.3, yBoca: 0.62 }), (b) => {
    const l = malha(b, 'sapo', F, pele({ dorso: 'ritaPele', barriga: 'ritaPapo', dentro: 'toalha', listra: 'flRosa', dedos: 'flRosa', teia: 'toalha', ventosa: 'flVermelha' }), juntas(F));
    sorriso(b, l, 0.625, 0.2, { arco: 0.62, ri: 0.03, e: 0.032, cor: 'flVermelha', n: 8 }); sorriso(b, l, 0.627, 0.2, { arco: 1.05, ri: 0.05, e: 0.014 });
    bocao(b, l, 0.61, 0.2, { arco: 0.5, h: 0.11 });
    risco(b, l, arcada(0.1, 0.26, 0.618, -0.002, 2), 0.2, 0.011, 'lustro'); cola(b, l, [Math.sin(-0.5) * 3, 0.7, 0.2 + Math.cos(0.5) * 3], [0, 0.7, 0.2], S(0.012, 6, 4), 'preto', 'cabeca');   // brilho do batom e pinta de estrela
    for (const s of [-1, 1]) {
      olho(b, s * E.x, ey, E.z, 0.112, 'sombraOlho', { giro: 0.42, iris: 'lirio', sup: 0.66, inf: -0.62, inclina: -0.06, borda: 'preto', bordaBaixo: 'flVermelha', dobra: 'flVermelha', baixo: 'ritaPele', cilios: 4, cilinhos: 3 });
      cola(b, l, [s * 0.9, 0.67, 1.2], [0, 0.66, 0.25], new THREE.CircleGeometry(0.04, 8), 'bochecha', 'cabeca', -0.008); narina(b, l, s, 0.045, 0.748, 0.011, 'ritaPele');
      cola(b, l, [Math.sin(s * 0.13) * 3, 0.652, 0.2 + Math.cos(0.13) * 3], [0, 0.652, 0.2], S(0.028, 7, 5).scale(1.7, 0.75, 0.55), 'flVermelha', 'cabeca');   // o coração do lábio de cima
      { const q = toca(l, s * 3, 0.66, 0.06, -s, 0, 0); if (q) { const [X, Y, Z] = [q[0].x + s * 0.012, 0.63, 0.06]; b.p('cabeca', S(0.022, 7, 5), mat4(X, Y, Z), 'bandeira').p('cabeca', S(0.034, 8, 6), mat4(X, Y - 0.05, Z), 'lustro'); } }   // brincos de pérola
    }
    // lama do spa: uma mancha na testa e outra nas costas
    cola(b, l, [0.05, 2, 1.0], [0.03, 0.72, 0.36], new THREE.CircleGeometry(0.055, 6), 'pelo', 'cabeca', -0.006); for (const [x, z, r] of [[0.06, -0.2, 0.08], [-0.05, -0.08, 0.06], [0.02, -0.32, 0.05]]) cola(b, l, [x, 2, z], [x, 0, z], new THREE.CircleGeometry(r, 7), 'pelo', 'corpo', -0.008);
    // turbante de toalha: voltas cruzadas, nó torcido e uma rodela de pepino
    b.p('cabeca', S(0.17, 10, 7), mat4(0, 0.92, 0.12, 0, 1.05, 0.95, 1.05), 'toalha'); for (const [y, r, rz] of [[0.86, 0.165, 0.22], [0.905, 0.17, -0.22], [0.965, 0.14, 0.18]]) b.p('cabeca', T(r, 0.045, 12), mat4(0, y, 0.13, 0, 1, 1, 1.1, 1.45, rz), 'toalha');
    b.p('cabeca', S(0.085, 8, 5), mat4(0, 1.07, 0.09, 0, 1, 0.9, 1), 'toalha').p('cabeca', K(0.06, 0.17, 6), mat4(0.045, 1.15, 0.06, 0, 1, 1, 1, -0.3, -0.5), 'toalha');
    b.p('cabeca', C(0.062, 0.062, 0.022, 10), mat4(0.05, 0.94, 0.33, 0.15, 1, 1, 1, 1.4), 'lirio').p('cabeca', C(0.048, 0.048, 0.026, 9), mat4(0.05, 0.941, 0.333, 0.15, 1, 1, 1, 1.4), 'pepino');
    for (let k = 0; k < 15; k++) { const a = -2.1 + k * 0.3, q = toca(l, Math.sin(a) * 2, 0.47 - Math.cos(a) * 0.05, 0.13 + Math.cos(a) * 2, -Math.sin(a), 0, -Math.cos(a)); if (q && Math.abs(q[0].x) < 0.2) b.p('corpo', S(0.03, 6, 4), mat4(...q[0].addScaledVector(q[1], 0.012).toArray()), 'lustro'); }   // colar
  });
};

/** Pim: a rãzinha tímida, azul como os irmãos girinos, abraçada ao caderninho, com uma folha de chapéu */
export const pim = () => {
  const F = forma({ esc: 0.19, gordo: 0.3, sobe: 0.3, cab: 1.6, curto: 0.2 }), E = pontoOlho(F, 1), ey = E.y + 0.02;
  return criarBicho(pivos(F, E, { papo: 0.16 }), (b) => {
    const l = malha(b, 'sapo', F, pele({ dorso: 'pimPele', barriga: 'pelugem', dentro: 'pelugem', listra: 'lilas', dedos: 'pimPele', teia: 'girinoPele', ventosa: 'lilas' }), juntas(F)), y = ponto(F, 0, 1.19, 1.6).y;
    sorriso(b, l, y, 0.12, { arco: 0.5, ri: 0.012, e: 0.01, n: 6 });
    bocao(b, l, y, 0.12, { arco: 0.4, h: 0.05 });
    for (const s of [-1, 1]) { for (const k of [0, 1]) risco(b, l, [[s * (0.62 + k * 0.09), y + 0.04], [s * (0.66 + k * 0.09), y + 0.018]], 0.12, 0.006, 'flVermelha'); olho(b, s * E.x, ey, E.z, 0.092, 'pimPele', { giro: 0.32, iris: 'lilas', pupila: 0.56, tamIris: 0.86, sup: 0.85, inf: -0.8, inclina: -0.1, borda: 'girinoPele' }); sobrancelha(b, s, [s * E.x, ey, E.z], 0.092, [0.0, 1.3], [0.75, 1.08], 0.011, 'girinoPele', { n: 4, lisa: true }); narina(b, l, s, 0.022, y + 0.052, 0.007, 'lilas'); cola(b, l, [s * 0.7, y + 0.03, 0.8], [0, y + 0.02, 0.12], new THREE.CircleGeometry(0.03, 7), 'bochecha', 'cabeca', -0.006); for (const [dx, dy] of [[0, 0], [0.022, 0.016], [0.02, -0.012]]) cola(b, l, [s * (0.055 + dx) * 2.2, y + 0.075 + dy, 1], [s * (0.055 + dx), y + 0.07 + dy, 0.12], B(0.009, 0.009, 0.006), 'escuro', 'cabeca'); }
    // folha de vitória-régia de chapéu, com nervuras e cabinho
    const H = (x, h, z) => mat4(0.02, ey + 0.1, 0.12, 0.4, 1, 1, 1, 0.12, -0.16).multiply(mat4(x, h, z)); b.p('cabeca', new THREE.CylinderGeometry(0.15, 0.165, 0.016, 11, 1, false, 0.3, 5.7), H(0, 0, 0), 'lirio').p('cabeca', new THREE.CylinderGeometry(0.168, 0.15, 0.012, 11, 1, false, 0.3, 5.7), H(0, -0.012, 0), 'capimMeio'); for (let k = 0; k < 5; k++) { const a = 1.2 + k; b.p('cabeca', B(0.008, 0.008, 0.12), H(Math.sin(a) * 0.075, 0.009, Math.cos(a) * 0.075).multiply(mat4(0, 0, 0, a)), 'capimMeio'); } b.p('cabeca', C(0.008, 0.011, 0.07, 4), H(0, 0.04, 0).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0.3, 0.3)), 'capimMeio');
    // caderninho aberto encostado no peito, com pauta e uma notinha; lápis atrás
    const M = (x, h, z) => mat4(0, 0.085, 0.3, 0, 1, 1, 1, -0.5).multiply(mat4(x, h, z)); b.p('corpo', B(0.25, 0.165, 0.014), M(0, 0, -0.014), 'flVermelha'); for (const s of [-1, 1]) { b.p('corpo', B(0.112, 0.145, 0.014), M(s * 0.058, 0, 0, 0).multiply(mat4(0, 0, 0, s * -0.12)), 'nuvemViva'); for (const k of [0, 1, 2]) b.p('corpo', B(0.08, 0.007, 0.004), M(s * 0.058, 0.04 - k * 0.036, 0.011).multiply(mat4(0, 0, 0, s * -0.12)), 'escuro'); }
    b.p('corpo', S(0.014, 5, 4), M(0.05, -0.05, 0.016), 'preto').p('corpo', B(0.006, 0.05, 0.005), M(0.062, -0.026, 0.016), 'preto'); vara(b, 'chao', [0.2, 0.014, 0.19], [0.18, 0.014, 0.37], 0.011, 0.011, 'flAmarela', 5); b.p('chao', K(0.012, 0.03, 5), mat4(0.178, 0.014, 0.384, -0.1, 1, 1, 1, 1.57), 'rosto');
  });
};

/** Ladislau: caranguejo do lodo que cuida do cais; chapéu de palha, apito e uma pinça enorme */
export const ladislau = () => criarBicho({ corpo: [0, 0.35, 0], bracoE: [-0.33, 0.47, 0.36], bracoD: [0.33, 0.47, 0.36], asaE: [0, 0.4, 0], asaD: [0, 0.4, 0], cabeca: [0, 0.6, 0.2], palpebra: [0, 1.04, 0.4], boca: [0, 0.5, 0.45] }, (b) => {
  const garra = { 4: 0, 5: 0, 6: 0, 11: 1, 12: 1, 13: 1 };
  const l = malha(b, 'caranguejo', (p, [e]) => {
    const s = Math.sign(p.x) || 1;
    if (e === 14) { p.y = 0.3 + (p.y - 0.25) * 1.15; p.x *= 0.95; p.z *= 1.05; return p.multiplyScalar(0.9); }
    if (e in garra) {   // braço curto e grosso, aberto para o lado, com a pinça grande de quem acena para os troncos
      const g = garra[e], d = p.z > 1.03 ? p.z - 1.06 : 0, mao = e % 7 !== 6; if (e % 7 === 5) { const w = -s * 0.42, X = p.x - s * 0.225, Z = p.z - 1.15; p.x = s * 0.225 + X * Math.cos(w) + Z * Math.sin(w); p.z = 1.15 - X * Math.sin(w) + Z * Math.cos(w); } let x = p.x - s * 0.255, y = p.y - 0.4, z = p.z - 0.35;
      if (mao) { const k = g ? 2.9 : 1.9; x = (p.x - s * 0.24) * k * 1.15; y *= k * 1.7; z = 0.42 + (p.z - 1.09) * k * 0.72; const X = x; x = X * 0.35 + y * 0.94; y = -s * X * 0.94 * s * -s + y * 0.35; } else { x *= 2.3; y *= 2.4; z *= 0.62; }
      const a = s * 0.75, c = Math.cos(a), q = Math.sin(a), sobe = g ? 0.85 : 0.45; p.set(s * 0.36 + x * c + z * q, 0.5 + y + z * sobe, 0.4 - x * q + z * c); return p.multiplyScalar(0.9);
    }
    const o = Math.abs(p.x), d = Math.max(0, o - 0.38), u = d / 1.4, arco = u < 0.42 ? u / 0.42 : 1 - (u - 0.42) / 0.58 * 1.75; p.x = s * (0.4 + d * 0.62); p.y = 0.42 + (p.y - 0.4) * (0.9 - u * 0.35) + 0.24 * arco; p.z = p.z * 1.05 + (p.z - 0.02) * d * 0.35; return p.multiplyScalar(0.9);
  }, (o, n, [q]) => q[0] > 14 ? null : q[0] === 14 ? (o.y < 0.42 ? 'papo' : 'cascoLodo') : q[0] in garra ? (o.z > 1.05 ? 'garraLodo' : 'pataLodo') : Math.abs(o.x) > 1.35 ? 'escuro' : 'pataLodo', (o, [e]) => (e === 14 ? null : e in garra ? [o.x < 0 ? 'bracoE' : 'bracoD', 1] : [(e % 7 + (o.x < 0 ? 1 : 0)) % 2 ? 'asaE' : 'asaD', suave(0.3, 0.6, Math.abs(o.x))]));
  let m = [[-0.13, 0.47], [-0.07, 0.445], [0, 0.435], [0.07, 0.445], [0.13, 0.47]]; m.slice(1).forEach(([x, y], k) => { const [x0, y0] = m[k]; cola(b, l, [(x + x0) / 2, (y + y0) / 2 + 0.02, 3], [(x + x0) / 2, (y + y0) / 2 + 0.02, 0], B(0.085, 0.026, 0.02), 'cinto', 'cabeca'); });
  for (const s of [-1, 1]) {
    vara(b, 'cabeca', [s * 0.13, 0.7, 0.33], [s * 0.17, 0.96, 0.4], 0.04, 0.034, 'pataLodo', 6); olho(b, s * 0.17, 1.03, 0.41, 0.105, 'cascoLodo', { giro: 0.22, iris: 'gota', sup: 0.34, inf: -0.6, inclina: -0.1, borda: 'pataLodo', olheira: 'pataLodo' }); sobrancelha(b, s, [s * 0.17, 1.03, 0.41], 0.105, [-0.5, 1.0], [0.75, 0.9], 0.027, 'pelo', { n: 5 });
    for (const [k, h] of [[0, 0.17], [1, 0.14], [2, 0.1]]) { const x = 0.035 + k * 0.05, q = toca(l, s * x, 0.5, 3, 0, 0, -1); if (q) b.p('cabeca', K(0.034, h, 5), mat4(s * (x + 0.035), 0.485 - k * 0.004, q[0].z + 0.025, 0, 1, 1, 0.8, 0.2, s * (1.95 - k * 0.12)), 'garraLodo'); }   // bigode de caranguejo: são as peças da boca dele
    for (const [x, y] of [[0.2, 0.47], [0.24, 0.5], [0.22, 0.44], [0.17, 0.42]]) cola(b, l, [s * x, y, 3], [s * x * 0.9, y, 0], B(0.014, 0.014, 0.01), 'escuro', 'cabeca');
    cola(b, l, [s * 0.27, 0.56, 3], [s * 0.22, 0.56, 0], new THREE.CircleGeometry(0.045, 7), 'bochecha', 'cabeca', -0.008);
  }
  for (const [x, z] of [[0.32, -0.12], [-0.3, -0.2], [0.08, -0.36], [-0.42, 0.1], [0.44, 0.12]]) cola(b, l, [x, 3, z], [x, 0, z], S(0.035, 6, 4), 'cascoLodo');
  // chapéu de palha de canoeiro: aba larga, copa baixa e fita azul
  const H = (h) => mat4(-0.02, 0.79 + h, -0.03, 0, 1, 1, 1, -0.16, 0.14); b.p('cabeca', C(0.4, 0.41, 0.03, 13), H(0), 'palha').p('cabeca', C(0.23, 0.25, 0.17, 12), H(0.095), 'palha').p('cabeca', C(0.25, 0.255, 0.06, 12), H(0.045), 'uniforme');
  // apito no cordão
  for (const s of [-1, 1]) vara(b, 'corpo', [s * 0.3, 0.44, 0.42], [0, 0.31, 0.52], 0.011, 0.011, 'nuvemViva', 4); b.p('corpo', C(0.045, 0.045, 0.05, 8), mat4(0, 0.27, 0.53, 0, 1, 1, 1, 0, 1.57), 'bandeira').p('corpo', B(0.05, 0.035, 0.08), mat4(0, 0.295, 0.58), 'bandeira');
});

/** Seu Jaca: jacaré gigante, vegetariano e educadíssimo, deitado no lodo; o dorso parece um tronco e já tem planta em cima */
const dobraJaca = (x, y, z) => (z > 1.5 ? ['cabeca', suave(1.5, 2.4, z)] : z < -0.9 ? ['asaD', suave(-0.9, -2.6, z)] : null);   // a pele e as placas dobram juntas
export const jaca = () => criarBicho({ corpo: [0, 0, 0], asaD: [0.1, 0.3, -0.9], peso: dobraJaca, cabeca: [0, 0.6, 1.9], palpebra: [0, 1.02, 2.5], boca: [0, 0.4, 4] }, (b) => {
  const k = 0.82, F = (p) => {
    const u = suave(2.9, 4.5, p.z); if (p.z > 3.1) p.y += p.y > 1.02 ? -(p.z - 3.1) * 0.235 : (p.z - 3.1) * 0.13;   // boca fechada
    if (p.y < 0.5) { p.x *= 1 + (0.5 - p.y) * 0.75; p.y = 0.5 + (p.y - 0.5) * 0.12; } p.y = Math.max(0, p.y - 0.42);   // barriga no chão, patas abertas
    p.x *= 1.35 + 0.75 * u; p.y *= 1.12; if (p.z < -0.8) p.x += Math.sin((p.z + 0.8) * 0.62) * 0.0 + ((p.z + 0.8) ** 2) * 0.075;   // focinho largo e rabo enrolado
    return p.multiplyScalar(k);
  };
  const l = malha(b, 'jacare', F, (o, n, es, w) => { const cab = o.z > 2.7; if (cab) return o.y < 1.02 ? 'jacaBarriga' : 'jacaPele'; if (o.y < 0.5) return 'jacaPele'; return n.y > 0.45 ? 'jacaDorso' : o.y < 0.7 ? 'jacaBarriga' : 'jacaPele'; }, (o, x, v) => dobraJaca(v.x, v.y, v.z));
  // fileiras de placas nas costas e serrilha do rabo
  for (let q = 0; q < 17; q++) { const z = 2.0 - q * 0.33; for (const c of z > -0.9 ? [-0.42, -0.14, 0.14, 0.42] : [0]) { const mx = z < -0.65 ? ((z / k + 0.8) ** 2) * 0.075 * k : 0, f = Math.max(0.35, z > -0.9 ? 1 - Math.abs(z - 0.4) * 0.12 : 1.1 - (-0.9 - z) * 0.2), x = mx + c * f, t = toca(l, x, 4, z, 0, -1, 0); if (t) b.p('corpo', K(0.1 * f + 0.02, 0.13 * f + 0.03, 4), mat4(t[0].x, t[0].y + 0.05 * f, t[0].z, 0.78, 0.8, 1, 1.35, -0.25), (q * 3 + Math.round(c * 9)) % 4 === 0 ? 'musgoJaca' : 'jacaDorso'); } }
  for (const s of [-1, 1]) {
    const y = 0.99, z = 2.5; b.p('cabeca', S(0.2, 8, 6), mat4(s * 0.33, y - 0.09, z - 0.05, 0, 1, 0.8, 1.2), 'jacaPele'); olho(b, s * 0.35, y + 0.02, z + 0.02, 0.17, 'jacaPele', { giro: 0.3, iris: 'bandeira', forma: [0.42, 1.35], sup: 0.4, inf: -0.5, inclina: -0.12, baixo: 'jacaBarriga', olheira: 'jacaPele' });
    sobrancelha(b, s, [s * 0.35, y + 0.02, z + 0.02], 0.17, [-0.3, 1.05], [1.1, 0.85], 0.04, 'musgoJaca', { n: 6 }); b.p('cabeca', S(0.075, 7, 5), mat4(s * 0.12, 0.72, 3.66, 0, 1, 0.8, 1.1), 'jacaPele').p('cabeca', S(0.034, 7, 4), mat4(s * 0.12, 0.765, 3.7, s * 0.4, 1.2, 0.6, 1), 'preto');
    for (let q = 0; q < 6; q++) { const zz = 2.78 + q * 0.14, xx = 0.1 + (q % 2) * 0.05, t = toca(l, s * xx, 4, zz, 0, -1, 0); if (t) b.p('cabeca', K(0.045 - q * 0.003, 0.05, 4), mat4(s * xx, t[0].y + 0.012, zz, 0.78, 1, 1, 1), q % 3 ? 'jacaPele' : 'musgoJaca'); }   // escamas do focinho
    for (const [zz, h] of [[3.05, 0.07], [3.22, 0.085], [3.62, 0.08]]) cola(b, l, [s * 3, 0.5, zz], [0, 0.5, zz], K(0.026, h, 4).rotateX(Math.PI).translate(0, -h * 0.3, 0.012), 'nuvemViva', 'cabeca');   // dentinhos por fora da boca fechada
    cola(b, l, [s * 3, 0.62, 2.9], [0, 0.62, 2.7], new THREE.CircleGeometry(0.1, 8), 'bochecha', 'cabeca', -0.015); for (const zz of [3.5]) cola(b, l, [s * 3, 0.5, zz], [0, 0.5, zz], K(0.028, 0.09, 4).rotateX(-1.57).rotateX(1.57).rotateZ(Math.PI), 'nuvemViva', 'cabeca', 0.01);
for (let q = 0; q < 6; q++) { const z0 = 2.95 + q * 0.13, y0 = 0.5 + 0.1 * ((5 - q) / 5) ** 2; cola(b, l, [s * 3, y0, z0], [0, y0, z0], B(0.05, 0.035, 0.15).rotateY(1.57), 'cinto', 'cabeca'); }
  }
  { const x = 0.35 + Math.sin(0.3) * 0.17, z = 2.52 + Math.cos(0.3) * 0.17; b.p('cabeca', T(0.17, 0.02, 14), mat4(x, 1.0, z, 0.3), 'bandeira'); vara(b, 'cabeca', [x + 0.16, 0.95, z - 0.04], [0.62, 0.55, 2.35], 0.01, 0.01, 'bandeira', 4); }   // monóculo com correntinha
  // o jardim em cima: broto, cogumelos, florzinha e musgo; margarida no canto da boca
  const top = (x, z) => toca(l, x, 4, z, 0, -1, 0)?.[0].y ?? 0.8; for (const [x, z, r] of [[0.28, 1.2, 0.2], [-0.3, 0.3, 0.24], [0.2, -0.3, 0.18]]) cola(b, l, [x, 4, z], [x, 0, z], new THREE.CircleGeometry(r, 8), 'musgoJaca', 'corpo', -0.02);
  { const x = -0.05, z = 0.62, y = top(x, z); vara(b, 'corpo', [x, y, z], [x + 0.05, y + 0.34, z], 0.03, 0.02, 'madeira'); for (const [a, h] of [[0.5, 0.32], [2.6, 0.24], [4.4, 0.36]]) b.p('corpo', S(0.13, 6, 4), mat4(x + 0.04 + Math.sin(a) * 0.13, y + h, z + Math.cos(a) * 0.13, a, 0.55, 0.22, 1, -0.5), 'lirio'); }
  for (const [x, z, h] of [[0.3, 0.1, 0.17], [0.4, 0.24, 0.12]]) { const y = top(x, z); b.p('corpo', C(0.03, 0.04, h, 6), mat4(x, y + h / 2, z), 'nuvemViva').p('corpo', new THREE.SphereGeometry(0.095, 8, 3, 0, 6.29, 0, 1.57), mat4(x, y + h - 0.02, z), 'chapeu'); }
  vara(b, 'cabeca', [0.24, 0.47, 3.5], [0.75, 0.62, 3.75], 0.014, 0.014, 'capimMeio', 4); b.p('cabeca', S(0.05, 6, 4), mat4(0.78, 0.635, 3.77), 'bandeira'); for (let q = 0; q < 7; q++) { const a = q * 0.9; b.p('cabeca', S(0.05, 5, 3), mat4(0.78 + Math.cos(a) * 0.075, 0.635 + Math.sin(a) * 0.075, 3.765, 0, 1, 1, 0.4), 'nuvemViva'); }
});

/** Os Trigêmeos Girino: dois irmãos num pote de vidro (com etiqueta de três) */
export const girinos = () => {
  const q = criarBicho({ bracoE: [-0.105, 0.36, 0.075], bracoD: [0.115, 0.225, 0.06], asaE: [-0.13, 0.36, -0.02], asaD: [0.15, 0.225, -0.02], pai: { asaE: 'bracoE', asaD: 'bracoD' }, corpo: [0, 0, 0], cabeca: [0, 0.3, 0], palpebra: [0, 0.35, 0.1], boca: [0, 0.3, 0.2] }, (b) => {
    b.p('corpo', C(0.3, 0.27, 0.035, 14), mat4(0, 0.02, 0), 'vidro').p('corpo', C(0.262, 0.262, 0.05, 14), mat4(0, 0.062, 0), 'areia'); for (const [x, z, r] of [[0.12, 0.08, 0.035], [-0.1, 0.13, 0.03], [0.02, -0.1, 0.045]]) b.p('corpo', S(r, 6, 4), mat4(x, 0.09, z), 'rochedoClaro');
    b.p('corpo', new THREE.TorusGeometry(0.262, 0.02, 5, 16), mat4(0, 0.6, 0, 0, 1, 1, 1, 1.57), 'lustro').p('corpo', new THREE.TorusGeometry(0.27, 0.022, 5, 16), mat4(0, 0.555, 0, 0, 1, 1, 1, 1.57), 'madeira');   // boca do pote e barbante
    b.p('corpo', new THREE.RingGeometry(0.2, 0.272, 16), mat4(0, 0.5, 0, 0, 1, 1, 1, -1.57), 'agua');
    for (const [a, y, h] of [[1.05, 0.38, 0.18], [1.05, 0.24, 0.05], [-0.95, 0.42, 0.1]]) b.p('corpo', B(0.022, h, 0.008), mat4(Math.sin(a) * 0.294, y, Math.cos(a) * 0.294, a), 'lustro');   // brilhos no vidro
    for (const [x, h] of [[-0.2, 0.24], [-0.16, 0.32], [0.19, 0.2]]) vara(b, 'corpo', [x, 0.08, -0.1], [x * 0.9, 0.08 + h, -0.12], 0.016, 0.005, 'lirio', 4);
    // os dois: um curioso, outro desconfiado
    for (const [x, y, z, g, r, cor, ti] of [[-0.105, 0.36, 0.075, 0.25, 0.105, 'pimPele', 0.05], [0.115, 0.225, 0.06, -0.35, 0.095, 'girinoPele', 0.35]]) {
      const eu = ti < 0.2 ? 'bracoE' : 'bracoD', rabo = ti < 0.2 ? 'asaE' : 'asaD', M = (u, v, w) => mat4(x, y, z, g).multiply(mat4(u, v, w)); b.p(eu, S(r, 10, 7), M(0, 0, 0).multiply(mat4(0, 0, 0, 0, 1, 0.92, 1.1)), cor).p(eu, S(r * 0.6, 8, 5), M(0, -r * 0.42, r * 0.24), 'pelugem');
      for (let k = 0; k < 4; k++) b.p(rabo, S(r * (0.62 - k * 0.12), 6, 4), M(Math.sin(k * 1.1) * 0.03, 0.015 * k, -r * (0.95 + k * 0.42)).multiply(mat4(0, 0, 0, 0, 0.3, 1.15, 1)), cor);
      for (const s of [-1, 1]) { const e = new THREE.Vector3(s * r * 0.5, r * 0.32, r * 0.74).applyMatrix4(M(0, 0, 0)); olho(b, e.x, e.y, e.z, r * 0.42, cor, { osso: eu, lado: s, giro: { fixo: g + s * 0.25 }, iris: ti > 0.2 ? 'areia' : 'pimPele', pupila: 0.58, tamIris: 0.84, sup: ti > 0.2 ? 0.36 : 0.9, inf: ti > 0.2 ? -0.5 : -0.85, inclina: ti > 0.2 ? 0.12 : -0.05, dobra: null, grossa: 0.055 });
        b.p(eu, S(r * 0.15, 5, 3), M(s * r * 0.72, -r * 0.08, r * 0.78), 'bochecha'); }
      for (const s of [-1, 1]) { b.p(eu, B(r * 0.42, r * 0.09, r * 0.08), M(s * r * 0.5, r * (ti > 0.2 ? 0.76 : 0.88), r * (ti > 0.2 ? 1.05 : 0.92)).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 0, s * (ti > 0.2 ? 0.32 : -0.22))), 'escuro'); for (const [u, v] of [[0.42, -0.02], [0.52, 0.03]]) b.p(eu, B(r * 0.05, r * 0.05, r * 0.04), M(s * r * u, r * (v - 0.1), r * 1.0), 'escuro'); }   // sobrancelhas e sardas
      if (ti < 0.2) b.p(eu, B(r * 0.17, r * 0.15, r * 0.06), M(r * 0.07, -r * 0.29, r * 1.07), 'lustro'); else for (const q of [-1, 1]) b.p(eu, B(r * 0.4, r * 0.13, r * 0.05), M(r * 0.42, r * 0.92, r * 0.62).multiply(mat4(0, 0, 0, 0.3, 1, 1, 1, -0.75, q * 0.7)), 'areia');   // um tem dentinho; o outro, um curativo
      b.p(eu, B(r * (ti > 0.2 ? 0.4 : 0.5), r * 0.1, r * 0.1), M(0, -r * 0.2, r * 1.08), 'cinto'); if (ti < 0.2) for (const s of [-1, 1]) b.p(eu, B(r * 0.1, r * 0.14, r * 0.1), M(s * r * 0.27, -r * 0.13, r * 1.06), 'cinto');
    }
    // etiqueta: 3, com um risquinho de cada irmão
    const L = (u, v, w) => mat4(0.0, 0.135, 0, 0.0).multiply(mat4(u, v, 0.298 + w)); b.p('corpo', B(0.2, 0.13, 0.012), L(0, 0, 0), 'nuvemViva'); for (const [u, v, w, h] of [[-0.035, 0.04, 0.05, 0.014], [-0.03, 0, 0.04, 0.014], [-0.035, -0.04, 0.05, 0.014], [-0.012, 0.0, 0.014, 0.09]]) b.p('corpo', B(w, h, 0.006), L(u, v, 0.008), 'escuro'); for (const k of [0, 1, 2]) b.p('corpo', B(0.01, 0.05, 0.006), L(0.03 + k * 0.022, -0.005, 0.008), k === 2 ? 'flRosa' : 'escuro');
  });
  // o vidro: só o lado de dentro, do outro lado do pote (dá para ver os dois por qualquer lado)
  const v = criarBicho({}, (b) => b.p('corpo', new THREE.CylinderGeometry(0.29, 0.29, 0.43, 16, 1, true), mat4(0, 0.285, 0), 'agua').p('corpo', new THREE.CylinderGeometry(0.262, 0.29, 0.1, 16, 1, true), mat4(0, 0.55, 0), 'vidro'));
  v.mesh.material.side = THREE.BackSide; v.posar({}); v.mesh.frustumCulled = false; q.mesh.add(v.mesh); return q;
};

// ── os malandros (malandros.js): moram no Vale e no Bosque, mas o corpo sai da mesma base ──
/** Seu Pindaíba: magrelo, pano remendado na cabeça e caneca estendida. A camisa listrada aparece por baixo do poncho: quem repara, repara.
 *  de Doutor Bigode: a mesma camisa, cartola pequena demais, óculos sem lente e um bigode que não para no lugar (osso asaD) */
export const pindaiba = (disfarce = false) => {
  const F = forma({ esc: 0.34, gordo: -0.06, sobe: 0.42, cab: 1.22, curto: 0.12, ergue: { s: 1, x: -0.75, z: 0.7 } }), E = pontoOlho(F, 1), ey = E.y + 0.03, yb = ponto(F, 0, 1.2, 1.6).y + 0.01, P = pivos(F, E, { papo: 0.22, yBoca: yb }); P.asaD = [0, yb + 0.03, 0.52];
  return criarBicho(P, (b) => {
    const PM = pele({ dorso: 'lilas', barriga: 'nuvemViva', dentro: 'nuvemViva', listra: 'bochecha', dedos: 'lilas', teia: 'bochecha', ventosa: 'nuvemViva' });
    const l = malha(b, 'sapo', F, (o, n, es, w) => { const q = es[0][3], v = (k) => es[0][k] + es[1][k] + es[2][k]; if (q >= 2 || v(0) > 330) return PM(o, n, es); if (q) return Math.floor(o.y * 5.2 + 40) % 2 ? 'preto' : 'nuvemViva'; return disfarce ? 'fraque' : 'taboa'; }, juntas(F));   // listras na barriga; por cima, o poncho (ou a casaca)
    sorriso(b, l, yb, 0.2, { arco: 0.95, ri: disfarce ? 0.05 : -0.035, e: 0.014 }); bocao(b, l, yb, 0.2, { arco: 0.55, h: 0.1 });
    cola(b, l, [0.14, yb - 0.012, 3], [0.12, yb - 0.012, 0], B(0.034, 0.036, 0.016), 'lanterna', 'cabeca', -0.004);   // um dente de ouro. Coitado.
    for (const s of [-1, 1]) {
      olho(b, s * E.x, ey, E.z, 0.112, 'lilas', { giro: 0.4, iris: 'lanterna', pupila: 0.5, sup: 0.5, inf: -0.52, inclina: disfarce ? 0.1 : -0.3, borda: 'escuro', baixo: 'nuvemViva', olheira: 'bochecha' });
      sobrancelha(b, s, [s * E.x, ey, E.z], 0.112, disfarce ? [-0.2, 0.8] : [-0.15, 1.25], disfarce ? [1.05, 1.15] : [1.1, 0.72], 0.026, 'escuro', { n: 5 }); narina(b, l, s, 0.04, yb + 0.085, 0.011, 'bochecha');
      if (!disfarce && s > 0) cola(b, l, [s * 0.5, yb + 0.12, 3], [s * 0.42, yb + 0.115, 0.2], S(0.034, 6, 4).scale(0.8, 1.35, 0.6), 'gota', 'cabeca');   // lágrima de um lado só
    }
    const topo = (x, h, z, rz = 0, k = 1) => mat4(0, ey + 0.09, E.z - 0.19, 0, 1, 1, 1, -0.14).multiply(mat4(x, h, z, 0, k, k, k, 0, rz));
    if (!disfarce) {
      b.p('cabeca', new THREE.SphereGeometry(0.17, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), topo(0, -0.05, 0), 'folhaSeca').p('cabeca', T(0.165, 0.03, 11), topo(0, -0.045, 0).multiply(mat4(0, 0, 0, 0, 1, 1, 1, 1.57)), 'copaSeca').p('cabeca', K(0.07, 0.17, 5), topo(0.13, 0.05, -0.06, -1.9), 'folhaSeca');   // gorro mole, com a ponta caída
      b.p('cabeca', B(0.09, 0.08, 0.02), topo(-0.05, 0.05, 0.135).multiply(mat4(0, 0, 0, 0, 1, 1, 1, -0.6, 0.1)), 'capimMeio'); for (const s of [-1, 1]) b.p('cabeca', B(0.022, 0.008, 0.022), topo(-0.05 + s * 0.045, 0.055, 0.142), 'nuvemViva');   // remendo com ponto torto
      const m = ponto(F, 0.93, 0.05, 1.0, [0, 255, 0]); b.p('bracoD', new THREE.CylinderGeometry(0.085, 0.07, 0.13, 9, 1, true), mat4(m.x, m.y + 0.1, m.z + 0.02), 'pedra').p('bracoD', C(0.07, 0.07, 0.02, 9), mat4(m.x, m.y + 0.045, m.z + 0.02), 'escuro').p('bracoD', T(0.086, 0.011, 10), mat4(m.x, m.y + 0.165, m.z + 0.02, 0, 1, 1, 1, 1.57), 'matacaoLuz').p('bracoD', T(0.038, 0.012, 7), mat4(m.x + 0.1, m.y + 0.1, m.z + 0.02), 'pedra');   // caneca de lata
    } else {
      b.p('cabeca', C(0.13, 0.13, 0.016, 12), topo(0.03, -0.01, 0, -0.2), 'escuro').p('cabeca', C(0.09, 0.08, 0.15, 11), topo(0.045, 0.07, 0, -0.2), 'escuro').p('cabeca', C(0.088, 0.086, 0.03, 11), topo(0.034, 0.018, 0, -0.2), 'flVermelha');   // cartola de boneca
      for (const s of [-1, 1]) b.p('cabeca', T(0.105, 0.012, 11), mat4(s * E.x + s * 0.045, ey, E.z + 0.1, s * 0.4), 'lanterna'); b.p('cabeca', B(0.09, 0.014, 0.014), mat4(0, ey, E.z + 0.12), 'lanterna');
      for (const s of [-1, 1]) for (const [k, r] of [[0, 0.05], [1, 0.045], [2, 0.034], [3, 0.022]]) { const a = s * (0.07 + k * 0.17), q = toca(l, Math.sin(a) * 3, yb + 0.03, 0.2 + Math.cos(a) * 3, -Math.sin(a), 0, -Math.cos(a)); if (q) b.p('asaD', S(r, 6, 4), mat4(q[0].x, q[0].y - 0.012 + (k > 1 ? (k - 1) * 0.024 : 0), q[0].z + 0.018, a, 1.25, 0.8, 0.75), 'taboa'); }   // bigode de vassoura
    }
  });
};
export const doutorBigode = () => pindaiba(true);

/** Mestre Cocada: gorducho, chapéu de palha, gravata de fibra e um sorriso de quem já sabe onde está a pedrinha */
export const cocada = () => {
  const F = forma({ esc: 0.36, gordo: 0.62, sobe: 0.4, cab: 1.15, curto: 0.12, barriga: 0.12, ergue: { s: 1, x: -0.55, z: 1.1 } }), E = pontoOlho(F, 1), ey = E.y + 0.03, yb = ponto(F, 0, 1.2, 1.6).y;
  return criarBicho(pivos(F, E, { papo: 0.32, yBoca: yb }), (b) => {
    const l = malha(b, 'sapo', F, pele({ dorso: 'gota', barriga: 'nuvemViva', dentro: 'nuvemViva', listra: 'bandeira', dedos: 'gota', teia: 'lanterna', ventosa: 'nuvemViva' }), juntas(F));
    sorriso(b, l, yb, 0.22, { arco: 1.2, ri: 0.085, e: 0.018 }); bocao(b, l, yb, 0.22, { arco: 0.65, h: 0.12 });
    for (const s of [-1, 1]) {
      olho(b, s * E.x, ey, E.z, 0.118, 'gota', { giro: 0.42, iris: 'copaViva', sup: s > 0 ? 0.24 : 0.52, inf: s > 0 ? -0.3 : -0.55, inclina: 0.12, borda: 'escuro', baixo: 'nuvemViva' });   // um olho sempre meio fechado
      sobrancelha(b, s, [s * E.x, ey, E.z], 0.118, [-0.1, s > 0 ? 0.75 : 1.2], [1.1, s > 0 ? 0.9 : 1.3], 0.03, 'pelo', { n: 5 }); narina(b, l, s, 0.05, yb + 0.1, 0.014, 'gota'); cola(b, l, [s * 1.1, yb + 0.05, 1.4], [0, yb + 0.03, 0.25], new THREE.CircleGeometry(0.04, 8), 'bochecha', 'cabeca', -0.008);
      b.p('corpo', K(0.1, 0.17, 4), mat4(s * 0.085, 0.36, (toca(l, 0, 0.36, 3, 0, 0, -1)?.[0].z ?? 0.4) + 0.03, 0, 1, 1, 0.5, 0, s * 1.57), 'palha');   // gravata de fibra de coco
    }
    const H = (x, h, z) => mat4(0.02, ey + 0.09, E.z - 0.2, 0, 1, 1, 1, -0.2, -0.1).multiply(mat4(x, h, z));
    b.p('cabeca', C(0.3, 0.33, 0.022, 13), H(0, 0, 0), 'palha').p('cabeca', C(0.15, 0.19, 0.13, 11), H(0, 0.07, 0), 'palha').p('cabeca', C(0.187, 0.192, 0.035, 11), H(0, 0.028, 0), 'flVermelha'); for (const k of [0, 1, 2]) b.p('cabeca', K(0.022, 0.16, 4), H(0.16, 0.1, 0.05).multiply(mat4(0, 0, 0, k, 1, 1, 1, 0.5, -0.4 + k * 0.4)), 'lirio');   // folhinha de coqueiro na fita
    { const m = ponto(F, 0.93, 0.05, 1.0, [0, 255, 0]); b.p('bracoD', S(0.035, 7, 5), mat4(m.x, m.y + 0.07, m.z), 'lustro'); }   // a pedrinha, à vista de todos
  });
};
// peças que os moradores da Serra (serra-moradores.js) também usam
export { risco, arcada, malha, toca, sorriso, bocao, cola, vara, olho, sobrancelha, narina, forma, pele, pontoOlho, ponto, pivos, juntas };
