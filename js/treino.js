// Pátio de treino do carteiro (atrás do correio): placa de começo, caixote alto, duas paliçadas de toras para o pulo
// de parede com um envelope lá em cima, e um pote de vaga-lumes de treino. É onde o tutorial apresenta tudo.
import * as THREE from 'three';
import { altura, LAGOA } from './terreno.js';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

export function criarTreino(cena, correio, col, mundo = null) {
  const mat = materialMundo(), pecas = [];
  const fr = Math.atan2(LAGOA.x - correio.x, LAGOA.z - correio.z);
  const L = (dx, dz) => ({ x: correio.x + Math.cos(fr) * dx + Math.sin(fr) * dz, z: correio.z - Math.sin(fr) * dx + Math.cos(fr) * dz });
  const T = {};
  // placa "TREINO DO CARTEIRO"
  const pl = L(-2.6, -3.2), yp = altura(pl.x, pl.z); T.placa = { ...pl, y: yp };
  pecas.push(peca(new THREE.BoxGeometry(0.1, 1.0, 0.1), mat4(pl.x, yp + 0.5, pl.z), R.tronco));
  pecas.push(peca(new THREE.BoxGeometry(0.9, 0.5, 0.07), mat4(pl.x, yp + 1.05, pl.z, fr), R.madeira));
  pecas.push(peca(new THREE.BoxGeometry(0.4, 0.26, 0.08), mat4(pl.x, yp + 1.05, pl.z, fr), R.nuvemViva));
  pecas.push(peca(new THREE.BoxGeometry(0.1, 0.1, 0.09), mat4(pl.x, yp + 1.05, pl.z, fr + 0.78), R.caixa));
  col.adicionar({ x: pl.x, z: pl.z, r: 0.12, base: yp, topo: yp + 1.3, tipo: 'poste' });
  // caixote alto (pulo alto)
  const cx = L(-4.0, -2.4), yc = altura(cx.x, cx.z), hC = 1.0; T.caixote = { ...cx, topo: yc + hC };
  pecas.push(peca(new THREE.BoxGeometry(1.1, hC, 1.1), mat4(cx.x, yc + hC / 2, cx.z, fr), R.madeira, R.madeira));
  for (const k of [-0.35, 0, 0.35]) pecas.push(peca(new THREE.BoxGeometry(1.12, 0.08, 0.08), mat4(cx.x, yc + 0.2 + (k + 0.35) * 1.0, cx.z, fr), R.tronco));
  col.adicionar({ x: cx.x, z: cx.z, r: 0.62, base: yc - 0.1, topo: yc + hC, tipo: 'caixote' });
  // duas paliçadas de toras (pulo de parede entre elas); o envelope fica no alto da primeira
  const H = 3.5, toras = [];
  for (const lado of [0, 1]) for (let k = 0; k < 5; k++) {
    const p = L(-6.0 - lado * 1.65, -3.2 + k * 0.52), y = altura(p.x, p.z), h = H + (k % 2) * 0.12;
    pecas.push(peca(new THREE.CylinderGeometry(0.28, 0.3, h, 6), mat4(p.x, y + h / 2 - 0.2, p.z, k), R.tronco));
    pecas.push(peca(new THREE.ConeGeometry(0.3, 0.25, 6), mat4(p.x, y + h - 0.08, p.z, k), R.madeira));
    col.adicionar({ x: p.x, z: p.z, r: 0.3, base: y - 0.3, topo: y + h - 0.2, tipo: 'parede' }); toras.push({ ...p, topo: y + h - 0.2, lado });
  }
  const alvo = toras.find((t) => t.lado === 0 && t === toras[2]); T.envelope = { x: alvo.x, z: alvo.z, y: alvo.topo + 0.25 };
  T.envelopeM = new THREE.Mesh(juntar([peca(new THREE.BoxGeometry(0.42, 0.28, 0.05), mat4(0, 0, 0), R.nuvemViva), peca(new THREE.BoxGeometry(0.1, 0.1, 0.06), mat4(0, 0, 0, 0, 1, 1, 1, 0, 0.78), R.caixa)]), mat);
  T.envelopeM.position.set(T.envelope.x, T.envelope.y, T.envelope.z); cena.add(T.envelopeM);
  // pote de vaga-lumes de treino
  const po = L(-4.4, 0.9), ypo = altura(po.x, po.z);
  pecas.push(peca(new THREE.CylinderGeometry(0.3, 0.34, 0.5, 6), mat4(po.x, ypo + 0.25, po.z), R.tronco));
  T.potePos = { x: po.x, z: po.z, y: ypo + 0.75 };
  const vidro = (cor) => new THREE.Mesh(juntar([peca(new THREE.CylinderGeometry(0.17, 0.2, 0.38, 6), mat4(0, 0, 0), cor), peca(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 6), mat4(0, 0.22, 0), R.madeira)]), mat);
  T.poteApagado = vidro(R.lirio); T.poteAceso = vidro(R.flAmarela); T.poteAceso.visible = false;
  for (const m of [T.poteApagado, T.poteAceso]) { m.position.set(po.x, ypo + 0.7, po.z); cena.add(m); }
  col.adicionar({ x: po.x, z: po.z, r: 0.36, base: ypo, topo: ypo + 0.9, tipo: 'pote' });
  // ── estações novas do treino ──
  // pedras de pular: 4 pedras baixas em fila (pulinho curto e pulo comprido)
  T.pedras = [];
  const W = (x, z) => ({ x, z });   // lugares fixos no mapa, em volta do correio
  for (const [px, pz] of [[-7.6, 31.0], [-6.2, 31.7], [-4.8, 31.0], [-3.3, 31.8]]) {
    const p = W(px, pz), y = altura(p.x, p.z), h = 0.28 + T.pedras.length * 0.06;
    pecas.push(peca(new THREE.CylinderGeometry(0.42, 0.5, h + 0.3, 7), mat4(p.x, y + h / 2 - 0.15, p.z, T.pedras.length), R.pedra));
    pecas.push(peca(new THREE.CylinderGeometry(0.36, 0.42, 0.05, 7), mat4(p.x, y + h + 0.02, p.z, T.pedras.length), R.musgo));
    col.adicionar({ x: p.x, z: p.z, r: 0.45, base: y - 0.3, topo: y + h, tipo: 'pedra-treino' });
    T.pedras.push({ ...p, topo: y + h });
  }
  // capinzal alto do treino (dobra quando o sapo passa) com a bandeirinha do outro lado
  const capim = materialMundo({ vento: true });
  for (let k = 0; k < 26; k++) {
    const p = W(-6.6 + (k % 6) * 0.48 + Math.sin(k * 7.1) * 0.15, 19.8 - Math.floor(k / 6) * 0.45 + Math.cos(k * 3.3) * 0.12), y = altura(p.x, p.z), lam = [];
    for (let j = 0; j < 5; j++) { const a = j * 1.26 + k, h = 0.7 + ((k * 7 + j * 3) % 5) * 0.1; lam.push(peca(new THREE.ConeGeometry(0.05, h, 3), mat4(Math.cos(a) * 0.08, h / 2, Math.sin(a) * 0.08, a, 1, 1, 1, Math.cos(a) * 0.25, Math.sin(a) * 0.25), j % 2 ? R.capimVivo : R.junco)); }
    const m = new THREE.Mesh(juntar(lam), capim); m.position.set(p.x, y, p.z); cena.add(m);
  }
  const bd = W(-5.2, 17.0), yb = altura(bd.x, bd.z); T.bandeira = { ...bd, y: yb };
  pecas.push(peca(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 4), mat4(bd.x, yb + 0.6, bd.z), R.madeira));
  pecas.push(peca(new THREE.BoxGeometry(0.4, 0.24, 0.03), mat4(bd.x + 0.2, yb + 1.05, bd.z, fr), R.flAmarela));
  col.adicionar({ x: bd.x, z: bd.z, r: 0.08, base: yb, topo: yb + 1.2, tipo: 'poste' });
  // cogumelo-trampolim do treino, com uma carta flutuando lá no alto
  if (mundo) {
    const c = W(-20.5, 28.5), y = altura(c.x, c.z);
    const m = new THREE.Mesh(juntar([peca(new THREE.CylinderGeometry(0.3, 0.38, 1.1, 6), mat4(0, 0.55, 0), R.madeira),
      peca(new THREE.SphereGeometry(1.0, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, 1.0, 0, 0, 1, 0.55, 1), R.cogumelo)]), mat);
    m.position.set(c.x, y, c.z); cena.add(m);
    mundo.cogumelos.push({ x: c.x, z: c.z, topo: y + 1.55, r: 1.0, malha: m, mola: 0 });
    col.adicionar({ x: c.x, z: c.z, r: 0.4, base: y, topo: y + 1.0, tipo: 'cogumelo' });
    col.adicionar({ x: c.x, z: c.z, r: 1.0, base: y + 0.95, topo: y + 1.55, tipo: 'chapeu-cogumelo', soApoio: true });
    T.cogumelo = { x: c.x, z: c.z, y: y + 1.55 };
  }
  // caixa de correio de treino (a primeira entrega, que paga as primeiras moedas)
  const cx2 = W(-8.0, 24.2), yx = altura(cx2.x, cx2.z); T.caixa = { x: cx2.x, z: cx2.z, y: yx + 1.0 };
  pecas.push(peca(new THREE.BoxGeometry(0.1, 0.9, 0.1), mat4(cx2.x, yx + 0.45, cx2.z), R.madeira));
  pecas.push(peca(new THREE.BoxGeometry(0.46, 0.3, 0.32), mat4(cx2.x, yx + 1.05, cx2.z, fr), R.caixa));
  pecas.push(peca(new THREE.BoxGeometry(0.04, 0.24, 0.04), mat4(cx2.x + 0.2, yx + 1.25, cx2.z, fr), R.bandeira));
  col.adicionar({ x: cx2.x, z: cx2.z, r: 0.25, base: yx, topo: yx + 1.2, tipo: 'caixa' });
  // envelope boiando na lagoa (lição de nado)
  const nivel = altura(LAGOA.x, LAGOA.z) + 2.0, xb = LAGOA.x - 4.0, zb = LAGOA.z - 1.5;
  T.boia = { x: xb, z: zb, y: nivel };
  T.boiaM = new THREE.Mesh(juntar([peca(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 8), mat4(0, 0, 0), R.lirio), peca(new THREE.BoxGeometry(0.36, 0.03, 0.24), mat4(0, 0.04, 0, 0.4), R.nuvemViva), peca(new THREE.BoxGeometry(0.08, 0.035, 0.08), mat4(0, 0.06, 0, 0.4), R.caixa)]), mat);
  T.boiaM.position.set(xb, nivel + 0.02, zb); cena.add(T.boiaM);
  cena.add(new THREE.Mesh(juntar(pecas), mat));
  T.acender = () => { T.poteApagado.visible = false; T.poteAceso.visible = true; T.aceso = true; };
  return T;
}
