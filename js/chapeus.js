// Os nomes de todos os chapéus e os dois da Serra: Capacete de Corrida (medalha de prata) e Gorro de Nuvem (as três Entregas Especiais).
// Só enfeite: nenhum dá força, velocidade ou moeda.
import * as THREE from 'three';
import { alisar } from './liso.js';
import { materialSapo } from './material.js';

export const CHAPEUS_NOMES = { quepe: ['QUEPE DE CARTEIRO', 'O UNIFORME DE SEMPRE'], flor: ['FLOR NA CABEÇA', 'PRESENTE DE UM VIZINHO'], coroa: ['COROA', 'REI SAPO!'], vitoria: ['VITÓRIA-RÉGIA', 'AS LIBÉLULAS ADORAM'], gorro: ['GORRO DO CURURU', 'O POMPOM É TEIMOSO'], capacete: ['CAPACETE DE OBRA', 'TRÊS TRONCOS DEPOIS'], corrida: ['CAPACETE DE CORRIDA', 'A BANDEIRA CHEGA DEPOIS'], bone: ['BONÉ DE CARTEIRO', 'PRESENTE DA DONA NENA'], mergulho: ['ÓCULOS DE MERGULHO', 'PRESENTE DO TIO OTTO'], nuvem: ['GORRO DE NUVEM', 'PARADO, ELE GAROA'], cartola: ['CARTOLA DO RATINHO', 'DE DOMINGO, TAMANHO RATO'], antigo: ['QUEPE ANTIGO', 'DO PRIMEIRO CARTEIRO'], estrela: ['PONTA DE ESTRELA', 'FAÇA UM PEDIDO'] };

const B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n);
/** junta as peças por cor: por(geometria, cor, x, y, z, giros, tamanhos); malhas() entrega uma malha por cor */
function pilha() {
  const L = {}, por = (geo, n, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { (L[n] ??= []).push((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz))).attributes.position.array); return por; };
  por.malhas = () => { const g = new THREE.Group(); for (const n in L) { const q = new THREE.BufferGeometry(), v = new Float32Array(L[n].reduce((s, a) => s + a.length, 0)); let o = 0; for (const a of L[n]) { v.set(a, o); o += a.length; } q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const m = new THREE.Mesh(q, materialSapo(n)); m.frustumCulled = false; g.add(m); } return g; };
  return por;
}
const veste = (sapo, id, g, y, z) => { const casa = new THREE.Group(); casa.add(g); sapo.naCabeca(casa, 0, y, z); casa.visible = sapo.chapeu === id; sapo.chapeusFeitos[id] = casa; return casa; };

/** Capacete de Corrida: casco vermelho de faixa branca, óculos levantados e uma bandeirinha quadriculada numa haste de mola, que deita com a velocidade */
export function capaceteCorrida(sapo) {
  const q = pilha(), casco = (r) => new THREE.SphereGeometry(r, 14, 6, 0, 7, 0, Math.PI / 2);
  q(casco(0.215), 'Ret0', 0, 0.03, 0, 0, 0, 0, 1, 0.95, 1.08)(C(0.222, 0.226, 0.03, 14), 'Ret5', 0, 0.035, 0, 0, 0, 0, 1, 1, 1.08);
  for (let k = 0; k < 9; k++) { const a = -1.4 + k * 0.35; q(B(0.075, 0.016, 0.092), 'Ret5', 0, 0.03 + Math.cos(a) * 0.207, Math.sin(a) * 0.234, a); }   // a faixa, da testa à nuca
  q(C(0.222, 0.224, 0.034, 14), 'Aba', 0, 0.082, -0.004, -0.06, 0, 0, 0.985, 1, 1.06);   // tira dos óculos
  for (const s of [-1, 1]) q(C(0.064, 0.064, 0.04, 10), 'Metal', s * 0.071, 0.112, 0.224, Math.PI / 2 - 0.35, s * 0.28)(C(0.05, 0.05, 0.02, 10), 'CorpoV', s * 0.0755, 0.117, 0.244, Math.PI / 2 - 0.35, s * 0.28)(B(0.034, 0.009, 0.006), 'Ret5', s * 0.077 - 0.012, 0.132, 0.254, -0.35, s * 0.28, 0.6);
  q(B(0.03, 0.018, 0.02), 'Metal', 0, 0.114, 0.242); const g = q.malhas(); g.rotation.set(-0.08, 0, 0);
  // haste e bandeira em três dobras, para o pano ondular
  const haste = new THREE.Group(), h = pilha(); h(C(0.007, 0.01, 0.25, 5), 'Metal', 0, 0.125, 0)(C(0.02, 0.026, 0.025, 6), 'Ret2', 0, 0.008, 0)(new THREE.IcosahedronGeometry(0.016, 0), 'Ret2', 0, 0.256, 0); haste.add(h.malhas()); haste.position.set(0.1, 0.165, -0.13); g.add(haste);
  const dobras = []; let pai = haste; for (let k = 0; k < 3; k++) { const d = new THREE.Group(), p = pilha(); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) p(B(0.008, 0.0305, 0.031), (i + j + k * 2) % 2 ? 'Boina' : 'Ret5', 0, 0.046 - j * 0.03, -0.0155 - i * 0.03); d.add(p.malhas()); d.position.set(0, k ? 0 : 0.19, k ? -0.06 : -0.006); pai.add(d); pai = d; dobras.push(d); }
  const casa = veste(sapo, 'corrida', g, 0, -0.01); let ax = 0, az = 0, wx = 0, wz = 0, vf = 0, vy = 0, rum = sapo.rumo ?? 0, t = 0;
  return { g, haste, dobras, passo(dt) {
    if (!casa.visible || dt <= 0) return; const v = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); wx += -(v - vf) * 0.9 - (alt - vy) * 0.2; wz += dr * 2.4; vf = v; vy = alt; rum = r;
    const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { wx += (-ax * 170 - wx * 7) * p; ax += wx * p; wz += (-az * 170 - wz * 7) * p; az += wz * p; } ax = Math.max(-0.7, Math.min(0.5, ax)); az = Math.max(-0.7, Math.min(0.7, az)); haste.rotation.set(-0.12 + ax, 0, az);
    const f = Math.min(1, v / 5); t += dt * (2.2 + f * 13); dobras.forEach((d, k) => { d.rotation.y = Math.sin(t - k * 1.1) * (0.16 + 0.24 * f); d.rotation.x = -(1 - f) * (k ? 0.12 : 0.2); });   // parado o pano cai um pouco; correndo, estica e tremula
  } };
}

/** Gorro de Nuvem: uma nuvenzinha gorda sobre uma barra de tricô. Parado um tempo, garoa em volta; quando ele anda de novo, sai um arco-íris curto */
export function gorroNuvem(sapo) {
  const q = pilha(), I = (r) => new THREE.IcosahedronGeometry(r, 1); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; q(B(0.074, 0.06, 0.034), i % 2 ? 'Ret3' : 'AsaV', Math.sin(a) * 0.207, 0.022, Math.cos(a) * 0.207, 0, a); } const g = q.malhas(), nuvem = new THREE.Group(), n = pilha();
  for (const [r, x, y, z] of [[0.115, 0.17, 0.1, 0.03], [0.125, -0.165, 0.1, 0.02], [0.105, 0.075, 0.1, 0.165], [0.11, -0.075, 0.095, 0.16], [0.12, 0.09, 0.1, -0.15], [0.115, -0.09, 0.105, -0.155], [0.15, 0.035, 0.175, 0], [0.115, -0.1, 0.18, 0.02], [0.095, 0.12, 0.185, -0.03]]) n(I(r), 'Pompom', x, y, z, x * 3, z * 5);
  nuvem.add(n.malhas()); g.add(nuvem); g.rotation.set(-0.08, 0, 0.05);
  const pingo = pilha()(C(0.001, 0.013, 0.03, 5), 'CorpoV', 0, 0.018, 0)(new THREE.IcosahedronGeometry(0.0135, 0), 'CorpoV').malhas(), gotas = Array.from({ length: 6 }, (_, k) => { const m = pingo.clone(), a = 0.9 + k * 0.9; m.visible = false; m.lado = [Math.sin(a) * 0.29, Math.cos(a) * 0.29]; m.f = k * 0.37 % 1; g.add(m); return m; });   // nenhum pingo cai na frente do rosto
  const arco = pilha(); ['Ret0', 'Ret2', 'Ret4', 'Ret3'].forEach((c, i) => arco(new THREE.TorusGeometry(0.3 - i * 0.021, 0.0115, 4, 16, Math.PI), c, 0, 0.09, -0.05)); const iris = arco.malhas(); iris.visible = false; g.add(iris);
  const casa = veste(sapo, 'nuvem', g, 0, -0.015); let parado = 0, chuva = 0, luz = 0, y = 0, w = 0, vy = 0, t = 0;
  return { g, nuvem, gotas, iris, passo(dt) {
    if (!casa.visible) { parado = chuva = luz = 0; iris.visible = false; for (const m of gotas) m.cai = m.visible = false; return; } if (dt <= 0) return; t += dt; const anda = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0) > 0.25 || sapo.estado === 'ar' || sapo.nadando, alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0; w += (alt - vy) * -0.05; vy = alt;
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { w += (-y * 130 - w * 6) * h; y += w * h; } y = Math.max(-0.2, Math.min(0.2, y)); const inc = 0.018 * Math.sin(t * 1.7); nuvem.scale.set(1 - y * 0.5 + inc, 1 + y - inc, 1 - y * 0.5 + inc);   // incha devagar, achata no pouso, estica no salto
    if (anda) { if (chuva > 0.9) luz = 3.2; parado = 0; } else parado += dt; chuva = Math.max(0, Math.min(1, chuva + (parado > 3.5 ? dt : -dt * 3)));
    for (const m of gotas) { m.f += dt * 1.5; if (m.f >= 1) { m.f -= 1; m.cai = chuva > 0.5; } m.visible = !!m.cai; if (m.cai) m.position.set(m.lado[0], 0.05 - m.f * m.f * 0.42, m.lado[1]); }
    luz = Math.max(0, luz - dt); iris.visible = luz > 0; if (iris.visible) iris.scale.setScalar(Math.max(0.01, Math.min(1, (3.2 - luz) * 4, luz * 3)));
  } };
}

/** Boné de Carteiro: seis gomos em azul e branco, aba curva comprida e um selo de cartinha na frente. A aba balança no pouso; a fitinha de trás, no vento */
export function boneCarteiro(sapo) {
  const q = pilha(), S = (r, a, b) => new THREE.SphereGeometry(r, 4, 6, a, b, 0, Math.PI / 2);
  for (let k = 0; k < 6; k++) q(S(0.212, k * 1.0472 - 0.5236, 1.0472), k === 4 || k === 5 || k === 3 ? 'Quepe' : 'Ret5', 0, 0.02, 0, 0, 0, 0, 1, 0.86, 1.06);   // gomos da frente azuis, os de trás brancos
  for (let k = 0; k < 6; k++) { const a = k * 1.0472; for (let i = 0; i < 5; i++) { const b = 0.2 + i * 0.3; q(B(0.009, 0.012, 0.062), 'Aba', Math.sin(a) * Math.sin(b) * 0.212, 0.02 + Math.cos(b) * 0.1835, Math.cos(a) * Math.sin(b) * 0.2245, b, a); } }   // as costuras
  q(C(0.215, 0.217, 0.026, 18), 'Aba', 0, 0.024, 0, 0, 0, 0, 1, 1, 1.06)(new THREE.IcosahedronGeometry(0.021, 1), 'Ret0', 0, 0.206, 0);
  // o selo: cartinha branca com o fecho e o lacre vermelho, na testa
  q(B(0.098, 0.066, 0.012), 'Ret5', 0, 0.102, 0.206, -0.52)(B(0.108, 0.076, 0.008), 'Aba', 0, 0.1, 0.203, -0.52); for (const s of [-1, 1]) q(B(0.055, 0.008, 0.006), 'Aba', s * 0.024, 0.114, 0.2065, -0.52, 0, -s * 0.5); q(new THREE.IcosahedronGeometry(0.0125, 1), 'Ret0', 0, 0.103, 0.216);
  const g = q.malhas(), aba = new THREE.Group(), a = pilha(); for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, w = Math.sqrt(1 - u * u * 0.86); a(B(0.043, 0.015, 0.165 * w), 'Quepe', u * 0.158, -0.036 * u * u, 0.075 * w, 0.1, 0, -u * 0.42)(B(0.043, 0.017, 0.016), 'Ret0', u * 0.158, -0.036 * u * u - 0.008 * w, 0.158 * w, 0.1, 0, -u * 0.42); }   // a aba curva, com o friso vermelho na ponta
  aba.add(a.malhas()); aba.position.set(0, 0.03, 0.188); g.add(aba);
  const fita = new THREE.Group(), f = pilha(); f(B(0.05, 0.012, 0.016), 'Ret0', 0, 0, 0)(B(0.02, 0.085, 0.006), 'Ret0', -0.013, -0.045, -0.004, 0.1, 0, -0.14)(B(0.02, 0.07, 0.006), 'Ret0', 0.014, -0.038, -0.004, 0.1, 0, 0.16); fita.add(f.malhas()); fita.position.set(0, 0.032, -0.232); g.add(fita);
  g.rotation.set(-0.12, 0, 0); const casa = veste(sapo, 'bone', g, 0, -0.012); let y = 0, w = 0, vy = 0, t = 0;
  return { g, aba, fita, passo(dt) {
    if (!casa.visible || dt <= 0) return; const v = Math.min(1, Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0) / 5), alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0; w += (alt - vy) * -0.35; vy = alt; const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { w += (-y * 210 - w * 11) * p; y += w * p; }
    y = Math.max(-0.22, Math.min(0.22, y)); aba.rotation.x = y; t += dt * (3 + v * 12); fita.rotation.x = 0.25 + v * 0.9 + 0.12 * Math.sin(t); fita.rotation.z = 0.1 * Math.sin(t * 0.7);
  } };
}

/** Óculos de Mergulho: duas lentes grandes na testa, tira larga, respirador de lado. De vez em quando sai uma bolha do cano; dentro d'água, várias */
export function oculosMergulho(sapo) {
  const q = pilha(), T = (r, t, a = 16) => new THREE.TorusGeometry(r, t, 6, a); q(new THREE.CylinderGeometry(0.206, 0.212, 0.052, 20, 1, true), 'Aba', 0, 0.062, 0, -0.1, 0, 0, 1, 1, 1.06)(B(0.07, 0.034, 0.02), 'Metal', 0.205, 0.058, -0.06, 0, 1.3);
  for (const s of [-1, 1]) q(C(0.077, 0.082, 0.05, 14), 'Aba', s * 0.081, 0.108, 0.212, Math.PI / 2 - 0.42, s * 0.24)(T(0.07, 0.0145), 'Ret2', s * 0.0865, 0.12, 0.236, -0.42, s * 0.24)(C(0.061, 0.061, 0.016, 14), 'CorpoV', s * 0.0855, 0.118, 0.232, Math.PI / 2 - 0.42, s * 0.24)(B(0.012, 0.05, 0.005), 'Ret5', s * 0.0885 - 0.022, 0.134, 0.2475, -0.42, s * 0.24, 0.5)(B(0.008, 0.024, 0.005), 'Ret5', s * 0.0885 - 0.002, 0.142, 0.246, -0.42, s * 0.24, 0.5);
  q(B(0.034, 0.026, 0.03), 'Ret2', 0, 0.112, 0.244, -0.42);   // a ponte entre as lentes
  const g = q.malhas(), cano = new THREE.Group(), c = pilha(); c(C(0.0165, 0.0165, 0.23, 9), 'Ret2', 0, 0.115, 0)(C(0.021, 0.021, 0.055, 9), 'Ret0', 0, 0.235, 0)(C(0.013, 0.013, 0.012, 9), 'Aba', 0, 0.266, 0)(T(0.034, 0.0165, 10), 'Ret2', 0, 0.002, 0.034, 0, Math.PI / 2)(B(0.03, 0.022, 0.05), 'Aba', 0, 0.09, 0, 0, 0, 0); cano.add(c.malhas()); cano.position.set(-0.232, 0.03, 0.02); cano.rotation.set(-0.16, 0, 0.1); g.add(cano);
  const b0 = pilha()(new THREE.IcosahedronGeometry(0.02, 1), 'CorpoV')(new THREE.IcosahedronGeometry(0.008, 0), 'Ret5', -0.009, 0.01, 0.013).malhas(), bolhas = [0, 1, 2].map((k) => { const m = b0.clone(); m.visible = false; m.f = -1; m.r = k * 0.4; g.add(m); return m; });
  const casa = veste(sapo, 'mergulho', g, 0, -0.012); let y = 0, w = 0, vy = 0, falta = 2;
  return { g, cano, bolhas, passo(dt) {
    if (!casa.visible) { for (const m of bolhas) { m.visible = false; m.f = -1; } return; } if (dt <= 0) return; const alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0; w += (alt - vy) * -0.3; vy = alt; const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { w += (-y * 190 - w * 8) * p; y += w * p; } y = Math.max(-0.2, Math.min(0.2, y)); cano.rotation.x = -0.16 + y; cano.rotation.z = 0.1 + y * 0.6;
    if ((falta -= dt) <= 0) { const m = bolhas.find((o) => o.f < 0); if (m) m.f = 0; falta = sapo.nadando ? 0.45 : 2.6; }
    for (const m of bolhas) { if (m.f < 0) continue; m.f += dt * 0.9; m.visible = m.f < 1; if (m.f >= 1) { m.f = -1; m.visible = false; continue; } const s = Math.min(1, m.f * 6) * (0.7 + m.r * 0.5); m.scale.setScalar(s); m.position.set(-0.262 + 0.02 * Math.sin(m.f * 11 + m.r * 9), 0.3 + m.f * 0.34, -0.02 + 0.015 * Math.cos(m.f * 9)); }
  } };
}

/** O quepe torto do carteiro atrapalhado (o castigo do Croac): caído de lado, amassado, com um remendo, o distintivo pendurado e uma carta molhada saindo pelo
 *  furo. Não entra na lista de chapéus: ninguém ganha nem escolhe. A carta e o distintivo balançam com o passo */
export function quepeTorto(sapo) {
  const q = pilha(); q(C(0.2, 0.206, 0.06, 12), 'Aba', 0, 0.03, 0, 0, 0, 0, 1, 1, 1.06)(C(0.262, 0.204, 0.085, 12), 'Quepe', 0, 0.1, 0, 0, 0, 0, 1, 1, 1.06)(C(0.15, 0.262, 0.05, 12), 'Quepe', -0.018, 0.166, 0.01, 0.1, 0, 0.16, 1, 1, 1.06)(C(0.11, 0.13, 0.014, 8), 'Aba', 0.045, 0.176, -0.03, 0, 0, -0.16);   // a faixa, o corpo, o tampo caído e o amassado
  for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, w = Math.sqrt(1 - u * u * 0.8); q(B(0.046, 0.014, 0.13 * w), 'Aba', u * 0.165, 0.004 - 0.05 * u * u - (k > 6 ? 0.022 : 0), 0.2 + 0.05 * w - 0.03 * u * u, 0.34, 0, -u * 0.5); }   // a aba, com a ponta dobrada
  q(B(0.075, 0.06, 0.012), 'Ret2', -0.125, 0.1, 0.205, -0.1, -0.55, 0.2); for (const [x, y] of [[-0.157, 0.125], [-0.1, 0.128], [-0.152, 0.074], [-0.096, 0.077]]) q(B(0.012, 0.012, 0.01), 'Ret5', x, y, 0.2165 + x * 0.12, -0.1, -0.55, 0.2);   // o remendo e os pontos
  const g = q.malhas(), carta = new THREE.Group(), c = pilha(); c(B(0.15, 0.1, 0.012), 'Ret5', 0, 0.05, 0)(B(0.16, 0.11, 0.007), 'Ret3', 0, 0.05, -0.004)(new THREE.IcosahedronGeometry(0.014, 1), 'Ret0', 0, 0.05, 0.009); for (const s of [-1, 1]) c(B(0.084, 0.008, 0.005), 'Ret3', s * 0.036, 0.072, 0.008, 0, 0, s * 0.55); carta.add(c.malhas()); carta.position.set(0.1, 0.165, -0.05); g.add(carta);
  const dist = new THREE.Group(), d = pilha(); d(C(0.033, 0.033, 0.012, 6), 'Distintivo', 0, -0.036, 0, Math.PI / 2)(B(0.007, 0.02, 0.006), 'Metal', 0, -0.006, 0); dist.add(d.malhas()); dist.position.set(0.035, 0.1, 0.262); g.add(dist);
  g.rotation.set(-0.1, 0.16, -0.34); g.position.set(0.045, 0.01, 0); const casa = veste(sapo, 'torto', g, 0, -0.01); let x = 0, w = 0, z = 0, wz = 0, vy = 0, rum = sapo.rumo ?? 0, t = 0;
  return { g, passo(dt) {
    if (!casa.visible || dt <= 0) return; t += dt; const alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); w += (alt - vy) * -0.3; wz += dr * 2.6 + (alt - vy) * 0.25; vy = alt; rum = r;
    const n = Math.max(1, Math.ceil(dt / 0.008)), p = dt / n; for (let k = 0; k < n; k++) { w += (-x * 120 - w * 7) * p; x += w * p; wz += (-z * 60 - wz * 4) * p; z += wz * p; } x = Math.max(-0.4, Math.min(0.4, x)); z = Math.max(-0.9, Math.min(0.9, z));
    carta.rotation.set(x, 0, -0.3 + x * 0.6 + 0.05 * Math.sin(t * 2.1)); dist.rotation.z = 0.3 + z + 0.1 * Math.sin(t * 1.6);
  } };
}

/** os três chapéus dos mistérios (misterios.js). Cada um balança numa mola: dobra para trás quando ele acelera, pula com o pulo e assenta */
const mola = (sapo, casa, { k = 150, a = 7, lim = 0.35, f }) => { let x = 0, z = 0, wx = 0, wz = 0, vf = 0, vy = 0, rum = sapo.rumo ?? 0, t = 0; return (dt) => {
  if (!casa.visible || dt <= 0) return; t += dt; const v = Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), alt = sapo.estado === 'ar' ? sapo.vy ?? 0 : 0, r = sapo.rumo ?? 0, dr = Math.atan2(Math.sin(r - rum), Math.cos(r - rum)); wx += -(v - vf) * 0.5 - (alt - vy) * 0.22; wz += dr * 1.9; vf = v; vy = alt; rum = r;
  const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { wx += (-x * k - wx * a) * h; x += wx * h; wz += (-z * k - wz * a) * h; z += wz * h; } x = Math.max(-lim, Math.min(lim, x)); z = Math.max(-lim, Math.min(lim, z)); f(x, z, t, Math.min(1, v / 5)); }; };
/** Cartola do Ratinho: pequenina, de lado, fita vermelha com fivela, um queijinho na fita e uma pena que treme */
export function cartolaRatinho(sapo) {
  const q = pilha(); q(C(0.152, 0.146, 0.018, 14), 'Aba', 0, 0.012, 0); for (let k = 0; k < 14; k++) { const a = k * 0.4488; q(B(0.066, 0.013, 0.022), 'Alca', Math.sin(a) * 0.148, 0.021, Math.cos(a) * 0.148, 0, a); }   // a aba, com o debrum virado
  q(C(0.112, 0.094, 0.165, 12), 'Boina', 0, 0.102, 0)(C(0.1, 0.112, 0.014, 12), 'Aba', 0, 0.19, 0)(C(0.101, 0.096, 0.04, 12), 'Ret0', 0, 0.042, 0)(B(0.048, 0.044, 0.014), 'Fivela', 0, 0.042, 0.096)(B(0.026, 0.022, 0.016), 'Aba', 0, 0.042, 0.097);
  q(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 3), 'Coroa', -0.078, 0.064, 0.07, Math.PI / 2, -0.85, 0.3)(new THREE.IcosahedronGeometry(0.008, 0), 'Fivela', -0.09, 0.07, 0.09)(new THREE.IcosahedronGeometry(0.006, 0), 'Fivela', -0.074, 0.056, 0.098);
  const g = q.malhas(), pena = new THREE.Group(), p = pilha(); p(C(0.004, 0.006, 0.17, 4), 'Ret5', 0, 0.085, 0); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) p(B(0.008, 0.012, 0.042 - k * 0.003), 'PenaG', 0, 0.055 + k * 0.021, s * 0.02, s * -0.6); pena.add(p.malhas()); pena.position.set(0.094, 0.045, -0.02); g.add(pena);
  g.rotation.set(-0.1, 0, -0.2); g.position.set(0.055, 0.012, 0.02); const casa = veste(sapo, 'cartola', g, 0, -0.01);
  return { g, pena, passo: mola(sapo, casa, { f: (x, z, t, v) => { g.rotation.set(-0.1 + x * 0.3, 0, -0.2 + z * 0.3); pena.rotation.set(-0.25 + x - v * 0.35, 0, -0.2 + z + 0.05 * Math.sin(t * (2 + v * 9))); } }) };
}
/** Quepe Antigo: lona desbotada, cinta de couro, aba gasta com um canto comido, a corneta do correio no distintivo e um remendo costurado */
export function quepeAntigo(sapo) {
  const q = pilha(); q(C(0.2, 0.207, 0.058, 14), 'Bolsa', 0, 0.029, 0, 0, 0, 0, 1, 1, 1.06)(C(0.262, 0.203, 0.086, 14), 'Costura', 0, 0.1, 0, 0, 0, 0, 1, 1, 1.06)(C(0.232, 0.262, 0.03, 14), 'Costura', 0, 0.157, 0, 0, 0, 0, 1, 1, 1.06)(C(0.2, 0.226, 0.01, 14), 'Ponto', 0, 0.176, 0, 0, 0, 0, 1, 1, 1.06);
  for (let k = 0; k < 14; k++) { const a = k * 0.4488 + 0.22; q(B(0.03, 0.007, 0.008), 'Bico', Math.sin(a) * 0.206, 0.045, Math.cos(a) * 0.218, 0, a); }   // a costura da cinta
  for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, w = Math.sqrt(1 - u * u * 0.8) * (k === 7 ? 0.72 : 1); q(B(0.046, 0.013, 0.13 * w), 'Correia', u * 0.165, 0.004 - 0.05 * u * u, 0.2 + 0.05 * w - 0.03 * u * u, 0.32, 0, -u * 0.5); }
  const R0 = 0.228; q(new THREE.TorusGeometry(0.03, 0.0085, 5, 12), 'Distintivo', -0.005, 0.1, R0, -0.55)(C(0.025, 0.008, 0.034, 7), 'Distintivo', 0.044, 0.114, R0 + 0.006, 0, 0, -1.15)(C(0.007, 0.007, 0.026, 5), 'Distintivo', -0.045, 0.106, R0 + 0.004, 0, 0, 1.3); for (const s of [-1, 1]) q(B(0.007, 0.034, 0.006), 'Ret0', s * 0.01, 0.058, R0 - 0.014, -0.3, 0, s * 0.3);   // a corneta e a fitinha
  q(B(0.062, 0.052, 0.01), 'Ret3', 0.17, 0.108, 0.152, -0.45, 0.85, 0.12); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q(B(0.01, 0.01, 0.01), 'Ret5', 0.17 + a * 0.016, 0.108 + b * 0.02, 0.16 - a * 0.018, -0.45, 0.85, 0.12);
  const g = q.malhas(), carta = new THREE.Group(), c = pilha(); c(B(0.1, 0.07, 0.009), 'Ret5', 0, 0.03, 0)(B(0.108, 0.078, 0.005), 'Ponto', 0, 0.03, -0.004)(B(0.02, 0.022, 0.006), 'Ret0', 0.032, 0.046, 0.005); carta.add(c.malhas()); carta.position.set(-0.19, 0.055, 0.075); carta.rotation.set(0, -1.15, 0.2); g.add(carta);   // um selo velho preso na cinta
  g.rotation.set(-0.1, 0, 0.05); const casa = veste(sapo, 'antigo', g, 0, -0.01);
  return { g, carta, passo: mola(sapo, casa, { k: 190, a: 9, f: (x, z) => { carta.rotation.x = x * 0.7; carta.rotation.z = 0.2 + z * 0.8; } }) };
}
/** Ponta de Estrela: uma tiara com a estrela numa molinha e duas faíscas dando a volta nela */
export function pontaEstrela(sapo) {
  const q = pilha(); for (let k = 0; k < 15; k++) { const a = -1.5 + k * 0.2143; q(B(0.048, 0.02, 0.032), k % 3 === 1 ? 'Ret2' : 'Quepe', Math.sin(a) * 0.214, 0.008 + Math.cos(a) * 0.05 + 0.006, Math.cos(a) * 0.03 - 0.0, 0, 0, -a * 0.35); } q(C(0.03, 0.036, 0.022, 8), 'Distintivo', 0, 0.072, 0.03);
  const g = q.malhas(), ponta = new THREE.Group(), m = pilha(); for (let k = 0; k < 9; k++) m(new THREE.TorusGeometry(0.014, 0.0035, 4, 7), 'Metal', 0, 0.006 + k * 0.0085, 0, Math.PI / 2 + 0.22); ponta.add(m.malhas());
  const e = new THREE.Group(), s = pilha(), P = [], v = (k) => { const a = k * Math.PI / 5, r = k % 2 ? 0.05 : 0.108; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }; for (let k = 0; k < 10; k++) { const a = v(k), b = v((k + 1) % 10); P.push(0, 0, 0.042, ...b, ...a, 0, 0, -0.042, ...a, ...b); } const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s(eg, 'Coroa', 0, 0, 0); for (const l of [-1, 1]) s(B(0.012, 0.02, 0.008), 'Black', l * 0.022, 0.006, 0.036)(B(0.014, 0.008, 0.006), 'Ret1', l * 0.038, -0.012, 0.029); s(B(0.014, 0.006, 0.006), 'Ret0', 0, -0.014, 0.037); e.add(s.malhas()); e.position.y = 0.17; ponta.add(e); ponta.position.set(0, 0.078, 0.03); g.add(ponta);
  const faisca = pilha()(new THREE.OctahedronGeometry(0.015, 0), 'Coroa', 0, 0, 0, 0, 0, 0, 0.6, 1.3, 0.6).malhas(), F = [0, 1].map(() => { const o = faisca.clone(); g.add(o); return o; });
  const casa = veste(sapo, 'estrela', g, 0, -0.03);
  return { g, ponta, passo: mola(sapo, casa, { k: 95, a: 4, lim: 0.6, f: (x, z, t) => { ponta.rotation.set(x, 0, z); e.rotation.set(x * 0.5, 0.25 * Math.sin(t * 1.3), z * 0.5); F.forEach((o, i) => { const a = t * 1.9 + i * Math.PI; o.position.set(Math.cos(a) * 0.17, 0.25 + 0.035 * Math.sin(t * 2.3 + i * 2), 0.03 + Math.sin(a) * 0.1); o.rotation.y = t * 3; }); } }) };
}
export const chapeusDeMisterio = (sapo) => [cartolaRatinho(sapo), quepeAntigo(sapo), pontaEstrela(sapo)];
