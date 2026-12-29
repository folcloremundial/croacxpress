// Arremesso de Carta: caixas de correio em lugares onde o sapo não chega. Perto de uma, aparece o botão do envelope: SEGURAR vira o sapo para a caixa e
// estica o arco; SOLTAR joga. A direção é automática, a força é do jogador (cheia, ela volta a diminuir). Errou, a carta volta voando: não gasta
// fôlego, moeda nem tempo. Só estado e desenho; botão, som e avisos ficam em main.js, pelos eventos. Desligado durante a Corrida.
import * as THREE from 'three';
import { NA_SERRA } from './serra-gancho.js';
import { peca, juntar, mat4 } from './geo.js';
import { caixaDeCorreio } from './enfeites.js';
import { R } from './material.js';
import { criarCarta } from './carta.js';

const raio = Math.hypot, E = 2;   // E: as caixas são gigantes, para se ver de longe e com a boca larga
export const PERTO = 5, LONGE = 23, D0 = 3, D1 = 27, CARGA = 1.8;              // metros: de onde dá para jogar; menor e maior arremesso; segundos até a força cheia
/** as caixas: [u, v], altura do poste, de onde se joga (a frente olha para lá) */
export const CAIXAS = [
  { id: 'rio', p: [34.4, 106], h: 3.6, de: [22, 99] },         // ilhada no rio do Vale
  { id: 'poco', p: [25.5, 0], h: 3.8, de: [42, 12.5] },          // no meio do Poço, diante da cachoeira
  { id: 'roda', p: [84, 90.2], h: 1, de: [84, 73] },         // em cima do barranco, atrás da Roda de Pedras
  { id: 'mirante', p: [-84, -44], h: 1.9, de: [-67, -44] },    // no espinhaço, do outro lado do Mirante
  { id: 'pico', p: [-55.5, -112], h: 1.8, de: [-40, -110.5] }, // no degrau acima do Pico do Ninho
];
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), grampo = (v, a, b) => Math.max(a, Math.min(b, v));

/** lugar: o mesmo da Língua-Gancho. A caixa `oculta` não entra na mira. A caixa com `acima` fica tão alta que só se acerta de cima: o sapo não pode estar mais que isso abaixo dela */
export function criarArremesso({ cena, mat, col, part, nivel, lugar = {} }) {
  const { lista = CAIXAS, ox: SX, oz: SZ, Y, REG, bate = () => false } = { ...NA_SERRA, ...lugar };
  let abertas = true; const L = lista.map((c) => { const [u, v] = c.p, chao = Y(u, v); return { ...c, x: SX + u, z: SZ + v, chao, y: chao + c.h, rumo: Math.atan2(c.de[0] - u, c.de[1] - v), feita: false, ergue: 0, treme: 0, abre: 0 }; }), eventos = [];
  let M = null, V = null, naMira = null, fim = 0, ultimo = null, t = 0;   // M: mirando; V: carta no ar

  // ── as caixas ── a mesma dos bichos, maior, num poste com escora. A bandeirinha sobe quando a carta chega
  for (const c of L) {
    const l = [], q = (g, m, a, b) => l.push(peca(g, m, a, b, REG)), cx = (g, m, a) => q(g, mat4(0, 0, 0, 0, E).multiply(m), a, a), B = (...a) => new THREE.BoxGeometry(...a);
    cx(B(0.55, 0.42, 0.75), mat4(), R.caixa); caixaDeCorreio(cx, 0.55, 0.42, 0.75);
    // a boca: moldura funda e escura, com friso de latão; a porta desce quando ele mira e fecha com a carta dentro
    cx(B(0.47, 0.37, 0.03), mat4(0, 0.02, 0.425), R.preto); for (const s of [-1, 1]) { cx(B(0.05, 0.47, 0.17), mat4(s * 0.255, 0.02, 0.45), R.caixa); cx(B(0.56, 0.05, 0.17), mat4(0, 0.02 + s * 0.21, 0.45), R.caixa); cx(B(0.022, 0.4, 0.02), mat4(s * 0.24, 0.02, 0.538), R.bandeira); cx(B(0.5, 0.022, 0.02), mat4(0, 0.02 + s * 0.195, 0.538), R.bandeira); }
    { const d = [], g = (a, m, k) => d.push(peca(a, mat4(0, 0, 0, 0, E).multiply(m), k, k, REG)); g(B(0.45, 0.36, 0.035), mat4(0, 0.18, 0), R.flVermelha); g(B(0.24, 0.15, 0.02), mat4(0, 0.2, 0.024), R.nuvemViva); for (const s of [-1, 1]) g(B(0.13, 0.014, 0.012), mat4(s * 0.055, 0.225, 0.037, 0, 1, 1, 1, 0, s * 0.55), R.pedra); g(B(0.045, 0.045, 0.014), mat4(0, 0.195, 0.038, 0, 1, 1, 1, 0, 0.785), R.telhado); g(B(0.12, 0.03, 0.035), mat4(0, 0.33, 0.03), R.bandeira); for (const s of [-1, 1]) g(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 6), mat4(s * 0.17, 0, 0, 0, 1, 1, 1, 0, Math.PI / 2), R.bandeira);
      /* fechada, a porta é parte da caixa: um desenho só */ c.gB = juntar(l); l.push(...d.map((x) => x.clone().translate(0, -0.16 * E, 0.55 * E))); c.p = new THREE.Mesh(juntar(d), mat); c.p.visible = false; c.p.position.set(0, -0.16 * E, 0.55 * E); }
    c.m = new THREE.Mesh(juntar(l), mat); c.m.position.set(c.x, c.y, c.z); c.m.rotation.y = c.rumo; cena.add(c.m);
    const po = [], w = (g, m, a) => po.push(peca(g, m, a, a, REG)), alto = c.h + 0.5; w(new THREE.CylinderGeometry(0.13, 0.17, alto, 6), mat4(0, -alto / 2 - 0.4, 0), R.tronco); for (const s of [-1, 1]) w(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 5), mat4(0, -0.76, s * 0.3, 0, 1, 1, 1, s * 0.8), R.madeira); w(B(0.95, 0.1, 1.35), mat4(0, -0.5, 0), R.madeira);
    c.gA = c.m.geometry; if (lugar.lista) { const f = [], g = (a, m, k) => f.push(peca(a, mat4(0, 0, 0, 0, E).multiply(m), k, k, REG)); g(B(0.55, 0.42, 0.75), mat4(), R.rochedo); g(new THREE.CylinderGeometry(0.275, 0.275, 0.75, 8, 1, false, -Math.PI / 2, Math.PI), mat4(0, 0.21, 0, 0, 1, 1, 1, -Math.PI / 2), R.rochedoClaro); for (const s of [-1, 1]) g(B(0.08, 0.62, 0.05), mat4(0, 0, 0.39, 0, 1, 1, 1, 0, s * 0.8), R.tabua); c.gF = juntar(f); }   // fechada: cinzenta, com a porta pregada
    const p = new THREE.Mesh(juntar(po), mat); p.position.copy(c.m.position); p.rotation.y = c.rumo; cena.add(p); c.poste = p;
    c.b = new THREE.Mesh(juntar([peca(B(0.07, 0.75, 0.07), mat4(0, 0.37, 0), R.pinta, R.pinta, REG), peca(B(0.07, 0.28, 0.42), mat4(0, 0.62, 0.22), R.bandeira, R.bandeira, REG)]), mat); c.b.position.set(0.33 * E, 0.05, -0.2); c.m.add(c.b); c.m.add(c.p);
    col.adicionar({ x: c.x, z: c.z, r: 0.22, base: c.chao - 0.5, topo: c.y - 0.5, tipo: 'poste' }); col.adicionar({ x: c.x, z: c.z, r: 0.59, base: c.y - 0.55, topo: c.y + 0.93, tipo: 'poste' });   // o poste fino e a caixa em cima
  }
  const papel = criarCarta(cena, mat, REG), { carta } = papel;

  const chao = (x, z) => Math.max(Y(x - SX, z - SZ), nivel(x, z));
  /** o arco: sai da mão, chega a D metros na altura da caixa. f passa de 1: a carta segue caindo */
  const arco = (o, D, f) => { const s = D * f; return { x: o.x + o.dx * s, y: o.y + (o.cy - o.y) * Math.min(f, 1.15) + 4 * (0.9 + D * 0.065) * f * (1 - f), z: o.z + o.dz * s }; };
  const saida = (sapo, c) => { const dx = c.x - sapo.x, dz = c.z - sapo.z, d = raio(dx, dz) || 1; return { x: sapo.x, y: sapo.y + 0.9, z: sapo.z, dx: dx / d, dz: dz / d, d, cy: c.y + 0.12 }; };
  /** a carta chega nesta caixa sem bater em nada? */
  const livre = (o) => { for (let i = 1; i < 14; i++) { const q = arco(o, o.d, i / 14); if (Y(q.x - SX, q.z - SZ) > q.y - 0.25 || bate(q.x, q.y, q.z)) return false; } return true; };
  const forca = () => { const k = (M.t / CARGA) % 2; return k > 1 ? 2 - k : k; };
  const folga = (d) => (2.3 + d * 0.1) * M.ajuda;   // quanto a força pode errar e a carta ainda entra na boca (m)

  const X = {
    caixas: L, eventos, get mirando() { return !!M; }, get voando() { return !!V; }, get ocupado() { return !!(M || V); }, get alvoAgora() { return M?.c ?? naMira; }, get forca() { return M ? forca() : null; }, get carta() { return carta.position; },
    /** a caixa que dá para tentar daqui: a que está mais perto do centro da câmera */
    alvo(sapo, olho) { let m = null, n = 0.55; if (abertas) for (const c of L) { if (c.oculta || c.acima !== undefined && sapo.y < c.y - c.acima) continue; const o = saida(sapo, c); if (o.d < PERTO || o.d > LONGE || Math.abs(c.y - sapo.y) > 14) continue; const cos = Math.max(-o.dx * Math.sin(olho) - o.dz * Math.cos(olho), (o.dx * Math.sin(sapo.rumo) + o.dz * Math.cos(sapo.rumo)) * 0.9); if (cos > n && livre(o)) { n = cos; m = c; } } return m; },
    /** apertou o botão. ajuda: 0,7 a 1,4, a mira automática das opções */
    mirar(sapo, c, ajuda = 1) { if (M || V || !c) return false; M = { c, t: 0, ajuda, x: sapo.x, z: sapo.z }; return true; },
    cancelar() { if (!M) return; M = null; carta.visible = false; },
    /** a linha: { pts, fim, certo } */
    linha(sapo) { if (!M) return null; const o = saida(sapo, M.c), D = D0 + (D1 - D0) * forca(), certo = Math.abs(D - o.d) < folga(o.d), dd = certo ? o.d : D, pts = []; for (let i = 1; i < 16; i++) pts.push(arco(o, dd, i / 16)); return { pts, fim: arco(o, dd, 1), certo }; },
    soltar(sapo) {
      if (!M) return false; const o = saida(sapo, M.c), D = D0 + (D1 - D0) * forca(), certo = Math.abs(D - o.d) < folga(o.d);
      V = { c: M.c, o, D: certo ? o.d : D, certo, curta: D < o.d, f: 0, T: 0.4 + (certo ? o.d : D) * 0.034, fase: 'vai', t: 0 }; M = null; carta.visible = true; ultimo = V.c; fim = 0.9; eventos.push({ tipo: 'lancou' }); return true;
    },
    /** para onde a câmera olha enquanto mira e enquanto a carta voa */
    olhar(sapo) { const c = M?.c ?? (V && V.fase !== 'volta' || fim > 0 ? ultimo : null); if (!c) return null; const o = saida(sapo, c); return { rumo: Math.atan2(o.dx, o.dz) + Math.PI + 0.16, pitch: grampo(0.32 - Math.atan2(c.y - sapo.y, o.d) * 0.95, -0.2, 0.6), ergue: grampo((c.y - sapo.y - 3) * 0.2, 0, 1.1), dist: 4.6, x: c.x, z: c.z, k: 1.4 / o.d }; },
    /** pode: dá para jogar agora (no chão, sem conversa, fora da corrida); feitas: as ids que já receberam */
    passo(dt, sapo, olho, pode, feitas, abre = true) {
      if (abre !== abertas) { abertas = abre; for (const c of L) if (c.gF) { c.m.geometry = abre ? c.gA : c.gF; c.b.visible = abre; c.abre = 0; c.p.visible = false; } }
      t += dt; naMira = pode && !M && !V ? X.alvo(sapo, olho) : null; if (fim > 0 && (!V || V.fase === 'volta')) fim -= dt;
      if (M) {
        if (!pode || raio(sapo.x - M.x, sapo.z - M.z) > 2.5) X.cancelar();
        else { const o = saida(sapo, M.c), alto = sapo.estado === 'ar'; if (!alto) { const a = (M.t / CARGA) % 2; M.t += dt; if (a < 1 && a + dt / CARGA >= 1) eventos.push({ tipo: 'cheia' }); } M.x = sapo.x; M.z = sapo.z; sapo.rumoAlvo = Math.atan2(o.dx, o.dz); if (sapo.estado === 'chao') sapo.rumo += ang(sapo.rumoAlvo - sapo.rumo) * (1 - Math.exp(-dt * 10)); carta.visible = true; carta.position.set(sapo.x + o.dx * 0.42, sapo.y + 0.95 + 0.04 * Math.sin(t * 14), sapo.z + o.dz * 0.42); carta.rotation.set(-0.5 - forca() * 0.5, sapo.rumo, 0); }
      } else if (V) {
        V.t += dt; const P = carta.position;
        if (V.fase === 'vai') {
          V.f += dt / V.T; const q = arco(V.o, V.D, V.certo ? Math.min(1, V.f) : V.f), h = chao(q.x, q.z); P.set(q.x, q.y, q.z); carta.rotation.set(0.25 * Math.sin(V.t * 9), V.t * 15, 0.2);
          if (Math.random() < dt * 16) part.emitir({ x: q.x, y: q.y, z: q.z, vx: (Math.random() - 0.5) * 0.7, vy: 0.3, vz: (Math.random() - 0.5) * 0.7, grav: 0.9, vida: 0.8, cores: [7, 15], tam: 2 });   // pedacinhos de papel
          if (V.certo && V.f >= 1) { const c = V.c, novo = !feitas.includes(c.id); c.treme = 1; carta.visible = false; for (let k = 0; k < 26; k++) { const a = k * 2.4; part.emitir({ x: c.x, y: c.y + 0.7, z: c.z, vx: Math.cos(a) * 2.2, vy: 2 + Math.random() * 2.4, vz: Math.sin(a) * 2.2, grav: 6, vida: 0.9, cores: novo ? [10, 9, 14, 7] : [7, 6], tam: 3 }); } eventos.push({ tipo: 'acertou', c, novo }); V = null; }
          else if (!V.certo && (q.y < h + 0.06 || V.f > 2.6)) { P.y = Math.max(P.y, h + 0.08); V.fase = 'caiu'; V.t = 0; const agua = nivel(q.x, q.z) >= h - 0.01 && h > Y(q.x - SX, q.z - SZ) + 0.05; for (let k = 0; k < 10; k++) { const a = k * 0.63; part.emitir({ x: P.x, y: P.y, z: P.z, vx: Math.cos(a) * 1.2, vy: 1.4, vz: Math.sin(a) * 1.2, grav: 7, vida: 0.5, cores: agua ? [7, 12] : [6, 5], tam: 2 }); } eventos.push({ tipo: 'errou', curta: V.curta, agua }); }
        } else if (V.fase === 'caiu') { carta.rotation.set(0, carta.rotation.y, 0); P.y += 0.25 * Math.max(0, V.t - 0.25) * dt * 8; if (V.t > 0.45) { V.fase = 'volta'; V.t = 0; V.o = { x: P.x, y: P.y, z: P.z }; V.T = 0.7 + raio(P.x - sapo.x, P.z - sapo.z) * 0.022; } }
        else { // volta batendo o papel como asa, até a mão dele onde ele estiver
          const f = Math.min(1, V.t / V.T), k = f * f * (3 - 2 * f); P.set(V.o.x + (sapo.x - V.o.x) * k, V.o.y + (sapo.y + 0.9 - V.o.y) * k + 3 * Math.sin(Math.PI * f), V.o.z + (sapo.z - V.o.z) * k); P.y = Math.max(P.y, Y(P.x - SX, P.z - SZ) + 0.3); carta.rotation.set(0.5 * Math.sin(V.t * 26), Math.atan2(sapo.x - V.o.x, sapo.z - V.o.z), 0.15 * Math.sin(V.t * 13)); if (f === 1) { V = null; carta.visible = false; eventos.push({ tipo: 'voltou' }); } }
      }
      for (const c of L) { const ok = feitas.includes(c.id); c.ergue += ((ok ? 1 : 0) - c.ergue) * (1 - Math.exp(-dt * 6)); c.b.rotation.x = (1 - c.ergue) * 1.75; const boca = c === M?.c || c === V?.c && V.fase === 'vai' ? 1 : c === naMira ? 0.35 : 0; c.abre += (boca - c.abre) * (1 - Math.exp(-dt * (boca ? 9 : 16))); { const on = c.abre > 0.01; if (on !== c.p.visible && abertas) { c.p.visible = on; c.m.geometry = on ? c.gB : c.gA; } } c.p.rotation.x = c.abre * 2.3; c.treme *= Math.exp(-dt * 4); c.m.rotation.z = 0.22 * c.treme * Math.sin(t * 32); const s = c === X.alvoAgora ? 1.05 + 0.05 * Math.sin(t * 7) : 1; c.m.scale.setScalar(s); }
      papel.rastro(dt, !!V && V.fase !== 'caiu');
    },
    reiniciar() { M = V = naMira = null; fim = 0; papel.limpar(); eventos.length = 0; for (const c of L) c.treme = 0; },
  };
  return X;
}
