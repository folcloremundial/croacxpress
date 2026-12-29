// Banho: o sapo tira a mochila (ela fica no chão, do lado da tina), pula para dentro, relaxa e sai molhado, sacudindo a água.
// Serve para qualquer banheira do jogo: as tinas do Spa (Pântano) e a banheira de concha da casa dele.
// Vale na jogada: relaxar até o fim dá o poder daquele banho; cada esfregada deixa o poder 30 s mais comprido; mergulhar
// acha coisas no fundo. tina: { x, z, chao, agua (altura da água), r, sal, id, frente (rumo fixo, na casa) }
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

export const RELAXA = 5, FUNDO = 0.06;   // segundos de molho até o poder; quanto o corpo fica abaixo da água
const T = { tira: 0.75, entra: 0.62, sai: 0.55, sacode: 0.75, veste: 0.6 }, volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), suave = (u) => u * u * (3 - 2 * u);

/** J: sapo, som, vibrar, avisar, cena(), col(), altura(x, z), rumoCamera(), emitir(particula), pronto(tina, extra), achou(tina) */
export function criarBanho(J) {
  const { sapo, som } = J, m = sapo.mochila, B = { agora: null };
  const mat = materialMundo(), O = (r) => new THREE.IcosahedronGeometry(r, 0), P = (lista) => { const o = new THREE.Mesh(juntar(lista.map(([g, k, c]) => peca(g, k, c))), mat); o.visible = false; return o; };
  const patinho = P([[O(0.12), mat4(0, 0.05, 0, 0, 1, 0.75, 1.25), R.flAmarela], [O(0.075), mat4(0, 0.17, 0.08), R.flAmarela], [new THREE.ConeGeometry(0.03, 0.07, 4), mat4(0, 0.16, 0.17, 0, 1, 1, 1, Math.PI / 2), R.lanterna], [new THREE.ConeGeometry(0.05, 0.1, 4), mat4(0, 0.1, -0.15, 0, 1, 1, 1, -0.9), R.flAmarela],
    [O(0.016), mat4(0.05, 0.19, 0.12), R.escuro], [O(0.016), mat4(-0.05, 0.19, 0.12), R.escuro]]);
  // espuma: um colar em volta do pescoço e um chapéu, que crescem a cada esfregada
  const colar = P(Array.from({ length: 11 }, (_, k) => { const a = k / 11 * 6.283; return [O(0.085 + 0.035 * (k % 3)), mat4(Math.sin(a) * 0.4, 0.01 + 0.02 * (k % 2), Math.cos(a) * 0.4, k), k % 4 === 1 ? R.brilho : R.pinta]; }));
  const chapeu = P([[O(0.13), mat4(0, 0.05, 0, 0, 1.25, 0.8, 1.1), R.pinta], [O(0.1), mat4(0.09, 0.09, 0.03, 1), R.pinta], [O(0.1), mat4(-0.08, 0.1, -0.02, 2), R.brilho], [O(0.085), mat4(0.01, 0.19, 0, 3), R.pinta], [O(0.045), mat4(0.03, 0.28, 0, 1), R.pinta]]);
  const v3 = () => new THREE.Vector3(), pA = v3(), pB = v3(), eA = v3(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), M = new THREE.Matrix4(), eu = new THREE.Euler();
  const nasCostas = () => { const c = m.casa; c.pai.updateWorldMatrix(true, false); M.compose(c.p, c.q, c.e).premultiply(c.pai.matrixWorld).decompose(pB, qB, eA); };
  const gota = (n, cores, alto = 1, r = 0.35) => { const b = B.agora.tina; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = r * (0.6 + Math.random() * 0.5); J.emitir({ x: b.x + Math.cos(a) * k, y: b.agua + 0.06, z: b.z + Math.sin(a) * k, vx: Math.cos(a) * alto * 0.8, vy: 1 + Math.random() * 1.6 * alto, vz: Math.sin(a) * alto * 0.8, grav: 7, vida: 0.7, cores, tam: 1 + (i % 2) }); } };
  const bolha = (n = 1) => { const b = B.agora.tina; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = b.r * (0.35 + Math.random() * 0.35); J.emitir({ x: b.x + Math.cos(a) * k, y: b.agua + 0.08, z: b.z + Math.sin(a) * k, vx: (Math.random() - 0.5) * 0.2, vy: 0.35 + Math.random() * 0.35, vz: (Math.random() - 0.5) * 0.2, grav: -0.15, vida: 1.6, cores: [7, 12, 7, 14], tam: 2 }); } };

  /** lugar da mochila no chão, encostada na tina: na frente, um pouco para o lado (a câmera vê), onde não bata em nada */
  function lugarDaMochila(b) {
    const col = J.col(), ang = b.frente ?? J.rumoCamera();
    for (const r of [b.r + 0.3, b.r + 0.45]) for (const d of [1.1, -1.1, 1.3, -1.3, 0.85, -0.85, 1.55, -1.55, 0.6, -0.6, 1.9, -1.9, 2.4, -2.4]) {
      const a = ang + d, x = b.x + Math.sin(a) * r * (b.lx ?? 1), z = b.z + Math.cos(a) * r * (b.lz ?? 1);
      if (!col.bate(x, z, 0.17, b.chao, 0.05, 0.4) && Math.abs(J.altura(x, z) - b.chao) < 0.12) return [x, z];
    }
    return [sapo.x, sapo.z];
  }
  B.entrar = (tina) => {
    if (B.agora) return;
    const ang = Math.atan2(sapo.x - tina.x, sapo.z - tina.z), [mx, mz] = lugarDaMochila(tina), cena = J.cena();
    sapo.vx = sapo.vy = sapo.vz = 0; sapo.carga = sapo.miudo = null; sapo.nadando = false; sapo.perigo = false; sapo.rola = 0;
    B.agora = { tina, fase: 'tira', t: 0, de: { x: sapo.x, y: sapo.y, z: sapo.z }, mx, mz, ang, molho: 0, espuma: 0, mergulho: 0, poder: false, quer: 0, foi: 0 };
    m.tirar(cena); pA.copy(m.g.position); B.agora.p0 = pA.clone(); B.agora.q0 = m.g.quaternion.clone();
    for (const o of [patinho, colar, chapeu]) { o.visible = false; cena.add(o); }
    sapo.sqv -= 2; som.toque();
  };
  B.sair = () => { const A = B.agora; if (A?.fase === 'dentro' && A.t > 0.4) { A.fase = 'sai'; A.t = 0; som.pulo(); gota(10, [7, 12, 6]); } };
  B.esfregar = () => {
    const A = B.agora; if (A?.fase !== 'dentro' || A.mergulho > 0) return;
    A.espuma++; sapo.ladoV += (A.espuma % 2 ? 1 : -1) * 3; sapo.sqv += 1.5; som.espuma(); J.vibrar(12); bolha(7);
    if (A.espuma <= 3) J.avisar(['ESFREGA AQUI... +30S DE PODER', 'ATRÁS DA ORELHA... SAPO TEM ORELHA? +30S', 'CHAPÉU DE ESPUMA! +30S. CHIQUE!'][A.espuma - 1], 2);
    else if (A.espuma === 7) J.avisar('CHEGA! VOU ESCORREGAR DE TÃO LIMPO.', 2);
  };
  B.mergulhar = () => { const A = B.agora; if (A?.fase !== 'dentro' || A.mergulho > 0) return; A.mergulho = 1.7; A.subiu = false; A.vezes = (A.vezes ?? 0) + 1; if (A.espuma) A.espuma = 0; som.ploft(); J.vibrar(15); gota(12, [7, 12, 6]); };
  B.pato = () => { const A = B.agora; if (!patinho.visible || !A) return; A.patoPula = 0.5; som.patinho(); };
  B.temPato = () => patinho.visible;
  /** larga tudo na hora (menu, recomeçar) */
  B.cancelar = () => { if (!B.agora) return; m.por(); for (const o of [patinho, colar, chapeu]) { o.visible = false; o.removeFromParent(); } sapo.estado = 'chao'; B.agora = null; };

  B.passo = (dt, entrada) => {
    const A = B.agora, b = A.tina; A.t += dt;
    const yDentro = b.agua - FUNDO, u = Math.min(1, A.t / (T[A.fase] ?? 1));
    let { x, y, z } = sapo, estado = 'chao';
    if (A.fase === 'tira' || A.fase === 'veste') {   // a mochila voa num arco: das costas para o chão, ou do chão para as costas
      const tira = A.fase === 'tira', k = suave(Math.min(1, tira ? u / 0.8 : u)); nasCostas();
      eu.set(0, (b.frente ?? Math.atan2(A.mx - b.x, A.mz - b.z)) + 0.2, 0); qA.setFromEuler(eu); pA.set(A.mx, b.chao + 0.005, A.mz);
      const [p0, q0, p1, q1] = tira ? [A.p0, A.q0, pA, qA] : [pA, qA, pB, qB];
      m.g.position.lerpVectors(p0, p1, k); m.g.position.y += Math.sin(k * Math.PI) * 0.55; m.g.quaternion.slerpQuaternions(q0, q1, k);
      if (tira) sapo.rumo = sapo.rumo + volta(A.ang + Math.PI - sapo.rumo) * (1 - Math.exp(-dt * 9));
      if (tira && u >= 0.8 && !A.caiu) { A.caiu = true; som.pouso(0.35); m.v += 5; J.vibrar(10); }
      if (u >= 1) {
        if (tira) { A.fase = 'entra'; A.t = 0; som.pulo(); sapo.sqv -= 3; }
        else { m.por(); m.v += 6; sapo.sqv += 2.5; som.quique(); J.vibrar(12); for (const o of [patinho, colar, chapeu]) { o.visible = false; o.removeFromParent(); } sapo.rumoAlvo = sapo.rumo; B.agora = null; sapo.posar(dt, x, y, z, 'chao'); J.fim?.(b); return; }
      }
    } else if (A.fase === 'entra' || A.fase === 'sai') {
      const k = A.fase === 'entra' ? u : 1 - u, H = Math.max(b.agua + 0.55, yDentro + 0.6) - A.de.y;
      const anda = suave(Math.min(1, k * 1.05)); x = A.de.x + (b.x - A.de.x) * anda; z = A.de.z + (b.z - A.de.z) * anda;
      const y1 = yDentro - A.de.y, c = 2 * H - y1 + 2 * Math.sqrt(Math.max(0, H * (H - y1))); y = A.de.y + c * k - (c - y1) * k * k; estado = 'ar';   // parábola que passa por cima da borda
      sapo.vy = (y - sapo.y) / Math.max(dt, 1e-3); sapo.vy0 = 4; sapo.alto = true;
      const alvo = A.fase === 'entra' ? A.ang + Math.PI : A.ang; sapo.rumo += volta(alvo - sapo.rumo) * (1 - Math.exp(-dt * 12));
      if (u >= 1) {
        sapo.vy = 0;
        if (A.fase === 'entra') { A.fase = 'dentro'; A.t = 0; x = b.x; z = b.z; y = yDentro; som.agua(0.7); J.vibrar([20, 30, 20]); gota(26, b.lama ? [4, 15, 2, 7] : [7, 12, 6, 7], 1.3, b.r * 0.7); sapo.sqv += 4; J.avisar(b.oi ?? 'AAAAH... QUE DELÍCIA.', 2); }
        else { A.fase = 'sacode'; A.t = 0; ({ x, y, z } = A.de); som.pouso(0.4); sapo.sqv += 3; }
      }
    }
    if (A.fase === 'dentro') {
      A.foi += ((A.mergulho > 0 && A.mergulho > 0.35 ? 1 : 0) - A.foi) * (1 - Math.exp(-dt * 9)); estado = 'banho';
      x = b.x; z = b.z; y = yDentro + 0.018 * Math.sin(A.t * 2.1) - A.foi * 0.62;
      const rumo = b.frente ?? J.rumoCamera(); sapo.rumo += volta(rumo - sapo.rumo) * (1 - Math.exp(-dt * 3.5));   // vira de frente para quem joga
      if (A.mergulho > 0) {
        A.mergulho -= dt; if (Math.random() < dt * 16) bolha();
        if (A.mergulho <= 0.35 && !A.subiu) { A.subiu = true; som.agua(0.4); gota(16, [7, 12, 6]); sapo.sqv -= 4; const o = J.achou(b, A.vezes); if (o === 'pato') { patinho.visible = true; A.patoPula = 0.6; som.patinho(); } }
      } else {
        A.molho += dt; if (Math.random() < dt * 2.2) bolha();
        sapo.stamina = Math.min(sapo.folegoMax, sapo.stamina + dt * 45);
        if (A.molho > RELAXA && !A.poder) { A.poder = true; som.presente(); J.vibrar([20, 40, 20]); gota(14, [10, 7, 14], 1.2); }
      }
      A.quer = entrada.f > 0.55 && A.t > 1 ? A.quer + dt : 0; if (A.quer > 0.22) B.sair();   // empurrar o analógico também sai
    }
    if (A.fase === 'sacode') {   // sai da água e se sacode que nem cachorro
      ({ x, y, z } = A.de); sapo.balancoAlvo = 0; sapo.ladoV = Math.sin(A.t * 42) * 5.5 * (1 - u);
      if (Math.random() < dt * 60 * (1 - u)) { const a = Math.random() * 6.283; J.emitir({ x: x + Math.cos(a) * 0.25, y: y + 0.45, z: z + Math.sin(a) * 0.25, vx: Math.cos(a) * 2.2, vy: 1.2, vz: Math.sin(a) * 2.2, grav: 8, vida: 0.5, cores: b.lama ? [7, 15, 4] : [7, 12, 6], tam: 1 }); }
      if (!A.sacudiu) { A.sacudiu = true; som.sacode(); }
      if (u >= 1) { if (A.poder) J.pronto(b, Math.min(3, A.espumaMax ?? 0) * 30); A.fase = 'veste'; A.t = 0; }
    }
    A.espumaMax = Math.max(A.espumaMax ?? 0, A.espuma);
    sapo.posar(dt, x, y, z, estado, A.fase === 'dentro' ? b.agua - 0.1 : null);
    // espuma e patinho acompanham a água
    const dentro = A.fase === 'dentro' && A.foi < 0.4, e = dentro ? Math.min(3, A.espuma) : 0;
    A.eC = (A.eC ?? 0) + ((e ? 0.55 + 0.15 * e : 0) - (A.eC ?? 0)) * (1 - Math.exp(-dt * 8)); A.eH = (A.eH ?? 0) + ((e > 2 ? 1 : 0) - (A.eH ?? 0)) * (1 - Math.exp(-dt * 8));
    colar.visible = A.eC > 0.05; colar.scale.set(A.eC * (b.lx ?? 1), A.eC, A.eC * (b.lz ?? 1)); colar.position.set(b.x, b.agua, b.z); colar.rotation.y += dt * 0.15;
    chapeu.visible = A.eH > 0.05; if (chapeu.visible) { sapo.topo(pA); chapeu.position.copy(pA); chapeu.rotation.set(0, sapo.rumo, sapo.balanco); chapeu.scale.setScalar(Math.max(0.01, A.eH)); }
    if (patinho.visible) { const a = A.t * 0.35 + 1, r = b.r * 0.6; A.patoPula = Math.max(0, (A.patoPula ?? 0) - dt); patinho.position.set(b.x + Math.sin(a) * r * (b.lx ?? 1), b.agua + 0.01 * Math.sin(A.t * 3) + Math.sin(Math.min(1, A.patoPula * 2) * Math.PI) * 0.25, b.z + Math.cos(a) * r * (b.lz ?? 1)); patinho.rotation.set(0.06 * Math.sin(A.t * 2.6), a + 1.6, 0.08 * Math.sin(A.t * 2.1)); }
  };
  return B;
}
