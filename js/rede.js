// Rede de dormir: o sapo tira a mochila, pula de costas na rede e cochila de barriga para cima. Poucas no mundo.
// Vale na jogada: dormindo o dia anda depressa (dá para esperar a noite, a chuva passar ou as cartas novas) e quem acorda
// descansado ganha fôlego rápido.
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

const T = { tira: 0.7, entra: 0.65, sai: 0.5, veste: 0.55 }, volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), suave = (u) => u * u * (3 - 2 * u);
const EIXO = 1.22, FUNDO = 0.44, MEIO = 1.05, POSTE = 1.62;   // altura do gancho, fundo do pano, meio comprimento do pano, distância do poste ao meio
export const DESCANSA = 6;   // segundos de cochilo até acordar descansado

/** monta uma rede. rumo: para onde aponta o eixo (de poste a poste); y: chão */
export function criarRede(cena, { id, nome = '', x, z, y, rumo = 0, col, reg = null, altura = null }) {
  const mat = materialMundo(), L = [], q = (g, m, c) => L.push(peca(g, m, c, c, reg)), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), B = (w, h, d) => new THREE.BoxGeometry(w, h, d), sx = Math.sin(rumo), cx = Math.cos(rumo);
  for (const s of [-1, 1]) {
    const pz = s * POSTE, dy = altura ? altura(x + sx * pz, z + cx * pz) - y : 0;
    q(C(0.075, 0.1, 1.9), mat4(0, 0.7 + dy / 2, pz, s, 1, 1, 1, s * 0.06), R.tronco); q(C(0.1, 0.1, 0.1), mat4(0, EIXO, pz * 1.02), R.palha);
    q(new THREE.DodecahedronGeometry(0.16, 0), mat4(0.1, dy + 0.04, pz * 1.04, 1, 1, 0.6, 1), R.rochedo);
    for (let k = 0; k < 5; k++) { const a = k * 1.257 + s; q(B(0.13, 0.02, 0.5), mat4(Math.sin(a) * 0.2, 1.66, pz * 1.04 + Math.cos(a) * 0.2, a, 1, 1, 1, 0.45), k % 2 ? R.capimMeio : R.lirio); }   // chapeuzinho de folhas
    col?.adicionar({ x: x + sx * pz, z: z + cx * pz, r: 0.12, base: y - 0.3, topo: y + 1.8, tipo: 'poste' });
  }
  // plaquinha
  q(B(0.05, 0.34, 0.05), mat4(0.62, 0.15, POSTE), R.madeira); q(B(0.44, 0.24, 0.04), mat4(0.62, 0.4, POSTE, 0, 1, 1, 1, 0, 0.06), R.palha);
  for (const [k, e] of [[-0.12, 0.05], [0, 0.065], [0.12, 0.08]]) for (const l of [-1, 1]) { const m = mat4(0.62 + k, 0.4, POSTE + l * 0.024, 0, e / 0.08); for (const [w, h, py, rz] of [[0.08, 0.018, 0.036, 0], [0.09, 0.018, 0, 0.8 * l], [0.08, 0.018, -0.036, 0]]) q(B(w, h, 0.01), m.clone().multiply(mat4(0, py, 0, 0, 1, 1, 1, 0, rz)), R.escuro); }
  const fixo = new THREE.Mesh(juntar(L.splice(0)), mat); fixo.position.set(x, y, z); fixo.rotation.y = rumo; cena.add(fixo);
  // pano: tiras que fazem barriga nos dois sentidos, listradas; cordas em leque até o gancho
  const N = 10, em = (k) => { const u = (k / N) * 2 - 1; return [u * MEIO, FUNDO + 0.42 * u * u - EIXO]; }, cor = [R.caixa, R.nuvemViva, R.caixa, R.bandeira, R.caixa];
  for (let k = 0; k < N; k++) {
    const [z0, y0] = em(k), [z1, y1] = em(k + 1), l = Math.hypot(z1 - z0, y1 - y0) * 1.06, inc = -Math.atan2(y1 - y0, z1 - z0), u = Math.abs((k + 0.5) / N * 2 - 1), w = 0.36 - 0.1 * u * u;
    q(B(w, 0.025, l), mat4(0, (y0 + y1) / 2, (z0 + z1) / 2, 0, 1, 1, 1, inc), cor[k % 5]);
    for (const s of [-1, 1]) { q(B(0.25, 0.025, l), mat4(s * (w / 2 + 0.1), (y0 + y1) / 2 + 0.075, (z0 + z1) / 2, 0, 1, 1, 1, inc, s * 0.62), cor[k % 5]); if (k % 2) q(B(0.02, 0.09, 0.02), mat4(s * (w / 2 + 0.2), (y0 + y1) / 2 + 0.08, (z0 + z1) / 2), R.nuvemViva); }
  }
  for (const s of [-1, 1]) for (const d of [-0.26, -0.09, 0.09, 0.26]) { const a = new THREE.Vector3(d, FUNDO + 0.42 - EIXO + Math.abs(d) * 0.4, s * MEIO), b = new THREE.Vector3(0, 0, s * POSTE), v = b.clone().sub(a), m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()), new THREE.Vector3(1, 1, 1)); q(C(0.012, 0.012, v.length(), 3), m, R.palha); }
  const pano = new THREE.Mesh(juntar(L), mat); pano.position.set(x, y + EIXO, z); pano.rotation.order = 'YXZ'; pano.rotation.y = rumo; cena.add(pano);
  return { id, nome, x, z, y, rumo, pano, a: 0, v: 0, r: 0.75 };
}

/** J: sapo, som, vibrar, avisar, cena(), rumoCamera(), emitir, dormindo(dt, rede), acordou(rede, descansado) */
export function criarCochilo(J) {
  const { sapo, som } = J, m = sapo.mochila, B = { agora: null }, pA = new THREE.Vector3(), pB = new THREE.Vector3(), eA = new THREE.Vector3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), M = new THREE.Matrix4();
  const nasCostas = () => { const c = m.casa; c.pai.updateWorldMatrix(true, false); M.compose(c.p, c.q, c.e).premultiply(c.pai.matrixWorld).decompose(pB, qB, eA); };
  B.entrar = (r) => {
    if (B.agora) return;
    const lado = Math.sign((sapo.x - r.x) * Math.cos(r.rumo) - (sapo.z - r.z) * Math.sin(r.rumo)) || 1, f = [Math.cos(r.rumo) * lado, -Math.sin(r.rumo) * lado];
    sapo.medirFocinho(); sapo.vx = sapo.vy = sapo.vz = 0; sapo.carga = sapo.miudo = null; sapo.perigo = false; sapo.rola = 0;
    B.agora = { rede: r, fase: 'tira', t: 0, lado, f, de: { x: sapo.x, y: sapo.y, z: sapo.z }, mx: r.x + f[0] * 0.55 + Math.sin(r.rumo) * 1.15, mz: r.z + f[1] * 0.55 + Math.cos(r.rumo) * 1.15, sono: 0, quer: 0, deita: 0, ronco: 2.5 };
    m.tirar(J.cena()); B.agora.p0 = m.g.position.clone(); B.agora.q0 = m.g.quaternion.clone(); som.toque();
  };
  B.sair = () => { const A = B.agora; if (A?.fase !== 'dentro' || A.t < 0.4) return; A.fase = 'sai'; A.t = 0; som.pulo(); A.rede.v += A.lado * 1.4; };
  /** sonâmbulo: dorme numa rede e aparece dormindo em outra, com a mochila no pé dela */
  B.mudar = (r, altura) => {
    const A = B.agora; if (A?.fase !== 'dentro') return; A.rede = r; A.f = [Math.cos(r.rumo) * A.lado, -Math.sin(r.rumo) * A.lado]; const x = r.x + A.f[0] * 0.95, z = r.z + A.f[1] * 0.95; A.de = { x, y: altura(x, z), z };
    A.mx = r.x + A.f[0] * 0.55 + Math.sin(r.rumo) * 1.15; A.mz = r.z + A.f[1] * 0.55 + Math.cos(r.rumo) * 1.15; m.g.position.set(A.mx, altura(A.mx, A.mz) + 0.005, A.mz); m.g.rotation.set(0, Math.atan2(A.f[0], A.f[1]), 0); A.t = 0.5; r.v += A.lado * 1.6; sapo.rumo = r.rumo;
  };
  // ronco: letras Z que sobem balançando e a bolha no nariz, que cresce quando ele puxa o ar
  const gz = juntar([[0.13, 0.034, 0.06, 0], [0.15, 0.034, 0, 0.8], [0.13, 0.034, -0.06, 0]].map(([w, h, py, rz]) => peca(new THREE.BoxGeometry(w, h, 0.03), mat4(0, py, 0, 0, 1, 1, 1, 0, rz), R.nuvemViva))), zs = [0, 1, 2].map(() => new THREE.Mesh(gz, materialMundo())), bolha = new THREE.Mesh(juntar([peca(new THREE.IcosahedronGeometry(0.06, 1), mat4(), R.gota), peca(new THREE.IcosahedronGeometry(0.018, 0), mat4(-0.03, 0.035, 0.035), R.nuvemViva)]), materialMundo()), pz = new THREE.Vector3();
  function roncar(A) {
    const on = A && A.fase === 'dentro' && A.t > 1.4; for (const o of [...zs, bolha]) { if (!on) o.removeFromParent(); else if (o.parent !== J.cena()) J.cena().add(o); } if (!on) return;
    sapo.topo(pz); const t = A.t, c = J.rumoCamera(); zs.forEach((o, i) => { const k = (t / 3.1 + i / 3) % 1; o.position.set(pz.x + Math.sin(k * 7 + i) * 0.1 + k * 0.25, pz.y + 0.12 + k * 1.05, pz.z); o.rotation.set(0, c, Math.sin(t * 2 + i) * 0.25); o.scale.setScalar((0.45 + k * 1.1) * Math.min(1, (1 - k) * 5)); });
    sapo.focinho(bolha.position); bolha.scale.setScalar(0.35 + 0.95 * (0.5 + 0.5 * Math.sin(sapo.tt * 2.03)));
  }
  B.balancar = () => { const A = B.agora; if (A?.fase !== 'dentro') return; A.rede.v += (A.rede.v < 0 ? -1 : 1) * 1.1; som.rangido?.(); J.vibrar(10); if (++A.empurra === 8) J.avisar('SE EU CAIR, A CULPA É DO VENTO.', 2); };
  B.cancelar = () => { if (!B.agora) return; m.por(); sapo.deitado = 0; sapo.estado = 'chao'; B.agora = null; };
  /** todas as redes balançam, com ou sem sapo */
  B.balanca = (dt, redes, t) => { roncar(B.agora); for (const r of redes) { r.v += (-r.a * 7.5 - r.v * 0.22 + 0.05 * Math.sin(t * 0.7 + r.x)) * dt; r.a = Math.max(-0.75, Math.min(0.75, r.a + r.v * dt)); r.pano.rotation.z = r.a; } };
  B.passo = (dt, entrada) => {
    const A = B.agora, r = A.rede, u = Math.min(1, (A.t += dt) / (T[A.fase] ?? 1)); let { x, y, z } = sapo, estado = 'chao';
    // onde o corpo fica na rede, já com o balanço
    const d = EIXO - FUNDO - 0.02, bx = r.x + Math.cos(r.rumo) * Math.sin(r.a) * d, bz = r.z - Math.sin(r.rumo) * Math.sin(r.a) * d, by = r.y + EIXO - Math.cos(r.a) * d + 0.07;
    if (A.fase === 'tira' || A.fase === 'veste') {
      const tira = A.fase === 'tira', k = suave(u); nasCostas(); qA.setFromEuler(new THREE.Euler(0, Math.atan2(A.f[0], A.f[1]), 0)); pA.set(A.mx, r.y + 0.005, A.mz);
      const [p0, q0, p1, q1] = tira ? [A.p0, A.q0, pA, qA] : [pA, qA, pB, qB]; m.g.position.lerpVectors(p0, p1, k); m.g.position.y += Math.sin(k * Math.PI) * 0.5; m.g.quaternion.slerpQuaternions(q0, q1, k);
      if (u >= 1) { if (tira) { som.pouso(0.35); m.v += 5; A.fase = 'entra'; A.t = 0; som.pulo(); } else { m.por(); m.v += 6; sapo.sqv += 2.5; som.quique(); sapo.rumoAlvo = sapo.rumo; B.agora = null; sapo.posar(dt, x, y, z, 'chao'); return; } }
    } else if (A.fase === 'entra' || A.fase === 'sai') {
      const k = A.fase === 'entra' ? u : 1 - u; x = A.de.x + (bx - A.de.x) * k; z = A.de.z + (bz - A.de.z) * k; y = A.de.y + (by - A.de.y) * k + Math.sin(k * Math.PI) * 0.75; estado = 'ar'; sapo.vy = A.fase === 'entra' ? 2 - 5 * u : -2; sapo.vy0 = 4;
      if (u >= 1) { sapo.vy = 0; if (A.fase === 'entra') { A.fase = 'dentro'; A.t = 0; A.empurra = 0; r.v += A.lado * -1.9; som.pouso(0.5); J.vibrar([15, 25, 15]); sapo.sqv += 4; J.avisar('SÓ CINCO MINUTINHOS...', 2); } else { ({ x, y, z } = A.de); som.pouso(0.4); sapo.sqv += 3; J.acordou(r, A.sono >= DESCANSA); A.fase = 'veste'; A.t = 0; } }
    }
    if (A.fase === 'dentro') {
      x = bx; y = by; z = bz; estado = 'banho';
      if (A.t > 1.4) { A.sono += dt; J.dormindo(dt, r); if ((A.ronco -= dt) <= 0) { A.ronco = 3.1; som.ronco?.(); sapo.sqv += 1.6; } }
      if (Math.abs(r.a) < 0.16 && Math.abs(r.v) < 0.5) r.v += (r.v < 0 ? -1 : 1) * dt * 0.8;   // a rede não para de embalar
      A.quer = entrada.f > 0.55 && A.t > 1 ? A.quer + dt : 0; if (A.quer > 0.25) B.sair();
    }
    const dentro = A.fase === 'dentro' || (A.fase === 'entra' && u > 0.25) ? 1 : 0; A.deita += (dentro - A.deita) * (1 - Math.exp(-dt * 9)); sapo.deitado = A.deita < 0.005 ? 0 : A.deita;
    const alvo = A.fase === 'veste' ? sapo.rumo : A.fase === 'tira' ? Math.atan2(-A.f[0], -A.f[1]) : r.rumo; sapo.rumo += volta(alvo - sapo.rumo) * (1 - Math.exp(-dt * 10));
    sapo.posar(dt, x, y, z, estado, r.y);
  };
  return B;
}
