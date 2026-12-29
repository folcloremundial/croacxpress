// A Régia Real: a vitória-régia coroada que vira barco no Lago Real. Subiu nela, o analógico guia a folha e o coaxo dá um impulso; nenhum botão novo.
// Para o sapo ela é uma folha como as outras (entra na lista de vitórias-régias, com vx/vz de verdade): ele pula dela com o embalo e a vigia desconta o que ela carrega.
// Encostou numa ilha com o dedo apontado para a terra, o sapo desembarca com um pulo. Longe dela: um coaxo chama; quem nada demais ou desce numa ilha a encontra por perto.
import * as THREE from 'three';
import { FISICA } from '../src/config/fisica.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { malhaVitoria } from './vitoria.js';

const F = FISICA.REGIA, REG = () => 4, lim = (v, a, b) => Math.max(a, Math.min(b, v)), volta = (a) => Math.atan2(Math.sin(a), Math.cos(a)), RAIO = 1.75;
/** a coroa da folha: aro de ouro, sete pontas com pedras, o lótus da popa com a lanterna e a flâmula do Correio */
function coroa() {
  const L = [], P = (g, m, c) => L.push(peca(g, m, c, c, REG)), T = (a, b, n = 28) => new THREE.TorusGeometry(a, b, 6, n), K = (r, h, n = 4) => new THREE.ConeGeometry(r, h, n), S = (r) => new THREE.SphereGeometry(r, 8, 6), C = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n), O = (r) => new THREE.OctahedronGeometry(r);
  P(T(1.8, 0.075, 34), mat4(0, 0.13, 0, 0, 1, 1, 1, 1.571), R.bandeira); P(T(1.72, 0.05, 34), mat4(0, 0.02, 0, 0, 1, 1, 1, 1.571), R.casco);
  for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + 0.224, x = Math.sin(a) * 1.8, z = Math.cos(a) * 1.8; if (k % 2) { P(K(0.13, 0.34), mat4(x, 0.31, z, a, 1, 1, 0.5, 0.18), R.bandeira); P(O(0.07), mat4(x * 1.03, 0.52, z * 1.03, a, 0.8, 1.2, 0.8), [R.papelVerm, R.papelAzul, R.papelAmar, R.capimVivo][(k >> 1) % 4]); } else P(S(0.075), mat4(x, 0.21, z), R.nuvemViva); }
  // a proa: um bico de pétalas com a estrela do Correio Real
  for (const [a, h, c] of [[-0.34, 0.5, R.flRosa], [0.34, 0.5, R.flRosa], [0, 0.72, R.petala]]) P(K(0.2, h, 5), mat4(Math.sin(a) * 1.98, 0.24, Math.cos(a) * 1.98, a, 1, 1, 0.5, 0.95), c); P(O(0.13), mat4(0, 0.3, 1.98, 0, 1, 1, 0.6), R.bandeira);
  // a popa: o lótus aberto, a haste com a lanterna e a flâmula
  for (const [n, r, h, inc, c] of [[8, 0.3, 0.46, 1.0, R.flRosa], [6, 0.17, 0.42, 0.55, R.petala], [5, 0.08, 0.34, 0.2, R.nuvemViva]]) for (let k = 0; k < n; k++) { const a = k / n * 6.283 + r * 5; P(K(0.13, h, 5), mat4(Math.sin(a) * r, 0.24, -1.72 + Math.cos(a) * r, a, 1, 1, 0.45, inc), c); }
  { const O = mat4(-1.18, 0, 0.42, 0, 1, 0.86, 1), P0 = P; { const P = (g, m, c) => P0(g, O.clone().multiply(m), c);
  P(C(0.04, 0.055, 1.55), mat4(0, 0.95, -1.72, 0, 1, 1, 1, -0.05), R.bandeira); P(T(0.13, 0.03, 12), mat4(0, 1.76, -1.77), R.bandeira); P(S(0.14), mat4(0, 1.52, -1.6, 0, 1, 1.2, 1), R.papelAmar); P(K(0.18, 0.14, 7), mat4(0, 1.72, -1.6), R.casco); P(C(0.11, 0.08, 0.05), mat4(0, 1.34, -1.6), R.casco); for (let k = 0; k < 4; k++) P(new THREE.BoxGeometry(0.02, 0.32, 0.02), mat4(Math.sin(k * 1.571) * 0.13, 1.52, -1.6 + Math.cos(k * 1.571) * 0.13), R.casco); } }
  return juntar(L);
}
function flamula() { const L = [], P = (x, w, h, c) => L.push(peca(new THREE.BoxGeometry(0.03, h, w), mat4(0, 0, -x), c, c, REG)); P(0.14, 0.28, 0.34, R.flVermelha); P(0.39, 0.24, 0.28, R.flVermelha); P(0.58, 0.16, 0.18, R.papelAmar); return juntar(L); }

export function criarRegia({ cena, mat, X0, Z0, obst, extra, ancoras, col, emitir, eventos, areas }) {
  const g = new THREE.Group(), folha = malhaVitoria(RAIO, 0, 0, { reg: REG }), ouro = new THREE.Mesh(coroa(), mat), pano = new THREE.Mesh(flamula(), mat); folha.scale.y = 2; folha.position.y = -0.05; ouro.position.y = 0.02; pano.position.set(-1.18, 1.48, -1.48); g.add(folha, ouro, pano); g.name = 'regia'; cena.add(g);
  const G = { regia: true, x: X0 + ancoras.cais[0], z: Z0 + ancoras.cais[1], y: 0.1, r: RAIO - 0.05, visivel: true, peso: 0, vx: 0, vz: 0, rumo: Math.PI, turbo: 0, recarga: 0, montada: false, toque: null };
  let rel = 0, desce = 0, mola = 0, inc = 0, lado = 0, vx = 0, vz = 0, encosta = 0, fora = 0, chama = 0, presa = 0, nado = 0, longe = 0, nasce = 1, antes = false, seg = 0;
  const vel = () => Math.hypot(vx, vz), bateEm = (x, z, folga = 0) => { let pior = null, m = 0; const v = (ox, oz, r) => { const d = Math.hypot(x - X0 - ox, z - Z0 - oz), e = r + RAIO + folga - d; if (e > m) { m = e; pior = { nx: (x - X0 - ox) / (d || 1), nz: (z - Z0 - oz) / (d || 1), e }; } }; for (const o of obst) v(o[0], o[1], o[2]); for (const o of extra()) v(o[0], o[1], o[2]); return pior; };
  const espirra = (n, forca = 1) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = (0.6 + Math.random()) * forca; emitir({ x: G.x + Math.sin(a) * RAIO, y: 0.1, z: G.z + Math.cos(a) * RAIO, vx: Math.sin(a) * v, vy: 1 + Math.random() * 1.8 * forca, vz: Math.cos(a) * v, grav: 8, vida: 0.6, cores: [7, 12, 6], tam: 2 }); } };
  const surgir = (x, z, rumo) => { G.x = x; G.z = z; if (rumo !== undefined) G.rumo = rumo; vx = vz = G.vx = G.vz = 0; nasce = 0; chama = presa = nado = longe = 0; espirra(26); };
  /** leva para o ancoradouro de um lugar. Devolve false se ela já está por ali */
  G.aportar = (id, ja = false) => { const a = ancoras[id]; if (!a) return false; if (!ja && Math.hypot(G.x - X0 - a[0], G.z - Z0 - a[1]) < 8) return false; const i = areas.find((q) => q.id === id); surgir(X0 + a[0], Z0 + a[1], i ? Math.atan2(X0 + a[0] - i.x, Z0 + a[1] - i.z) : undefined); return true; };
  /** um ponto de água livre perto do sapo */
  const perto = (s, d) => { for (let k = 0; k < 24; k++) { const a = s.rumo + (k % 2 ? 1 : -1) * k * 0.27, r = d + (k >> 3) * 1.5, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r; if (!bateEm(x, z, 0.1)) return [x, z]; } return null; };
  const andar = (dt) => {
    const x0 = G.x, z0 = G.z, n = Math.max(1, Math.ceil(vel() * dt / 0.4)); G.toque = null;
    for (let k = 0; k < n; k++) { G.x += vx * dt / n; G.z += vz * dt / n; for (let i = 0; i < 3; i++) { const b = bateEm(G.x, G.z); if (!b) break; G.x += b.nx * b.e; G.z += b.nz * b.e; const p = vx * b.nx + vz * b.nz; if (p < 0) { if (p < -2.6) { eventos.push({ tipo: 'bateu', forca: -p }); espirra(8, 0.8); } vx -= p * b.nx * 1.25; vz -= p * b.nz * 1.25; } G.toque = b; } }
    const cx = G.x - X0, cz = G.z - Z0 + 10, d = Math.hypot(cx, cz); if (d > F.LIMITE) { G.x -= cx / d * (d - F.LIMITE); G.z -= cz / d * (d - F.LIMITE); G.toque ??= { nx: -cx / d, nz: -cz / d, e: 0, fim: true }; }
    const m = F.IMPULSO * 1.12 * dt, q = Math.hypot(G.x - x0, G.z - z0); if (q > m) { G.x = x0 + (G.x - x0) * m / q; G.z = z0 + (G.z - z0) * m / q; } G.vx = dt > 0 ? (G.x - x0) / dt : 0; G.vz = dt > 0 ? (G.z - z0) / dt : 0;
  };
  /** o coaxo: em cima dela, impulso; longe, chama. k = 1 no toque; no sopro cheio passa de 1. Devolve o que fez */
  G.coaxo = (s, k = 1) => {
    if (G.montada) { if (G.trava || k <= 1 && G.recarga > 0) return null; G.turbo = 0.75 + 0.35 * k; G.recarga = F.RECARGA; const f = F.IMPULSO * Math.min(1, 0.82 + 0.18 * k), v = Math.max(vel(), f); vx = Math.sin(G.rumo) * v; vz = Math.cos(G.rumo) * v; mola += 1.1; espirra(22, 1.5); eventos.push({ tipo: 'impulso', forca: k }); return 'impulso'; }
    if (k > 1) return null; const d = Math.hypot(G.x - s.x, G.z - s.z); if (d < 4.5 || d > 70) return null; chama = 9; presa = 0; eventos.push({ tipo: 'chamou' }); return 'chamou';
  };
  /** um passo. dedo = o analógico como veio; entrada = o que iria para o sapo. Devolve o que sobra para ele */
  G.guiar = (dt, s, dedo, entrada, livre = true) => {
    rel += dt; G.recarga = Math.max(0, G.recarga - dt); G.turbo = Math.max(0, G.turbo - dt); nasce = Math.min(1, nasce + dt * 1.8);
    const em = G.montada = s.sobre === G && s.estado !== 'ar' && !s.nadando; if (em !== antes) { antes = em; if (em) { eventos.push({ tipo: 'embarcou' }); chama = 0; } else fora = 0; } let sai = entrada;
    if (em) {
      const f = livre && !G.trava ? Math.min(1, dedo.f) : 0, ux = f > 0.1 ? dedo.x / dedo.f : Math.sin(G.rumo), uz = f > 0.1 ? dedo.z / dedo.f : Math.cos(G.rumo), t = G.turbo > 0, alvo = t ? F.IMPULSO : F.VEL * lim((f - 0.1) / 0.75, 0, 1), k = 1 - Math.exp(-dt * (f > 0.1 ? t ? 3.2 : 2.1 : t ? 1 : 1.25));
      vx += (ux * alvo - vx) * k; vz += (uz * alvo - vz) * k; andar(dt); const quer = f > 0.1 ? Math.atan2(ux, uz) : G.rumo, giro = lim(volta(quer - G.rumo), -1, 1) * Math.min(1, dt * 3.6); G.rumo += giro; lado += (lim(-giro / Math.max(dt, 1e-3) * 0.07, -0.08, 0.08) - lado) * Math.min(1, dt * 5); if (f > 0.1) s.rumoAlvo = quer;
      // o sapo escorrega de leve para o meio da folha, para não ficar na pontinha nas curvas
      { const dx = G.x - s.x, dz = G.z - s.z, d = Math.hypot(dx, dz), a = Math.min(Math.max(0, d - 0.25), 0.9 * dt); if (d > 0.3) { s.x += dx / d * a; s.z += dz / d * a; } }
      // encostou em terra e o dedo insiste: desembarca com um pulo
      const b = G.toque, contra = b && !b.fim && f > 0.35 ? -(ux * b.nx + uz * b.nz) : 0; encosta = contra > 0.55 ? encosta + dt : 0; sai = { x: 0, z: 0, f: 0 };
      if (encosta > 0.2) { const h = [0.7, 1.2, 1.7].map((e) => col.apoio(s.x - b.nx * (RAIO + e), s.z - b.nz * (RAIO + e), 1.45, 0.3, 0.1)).find((q) => q > 0.2 && q < 1.5); if (h !== undefined) { encosta = -0.6; s.rumo = s.rumoAlvo = Math.atan2(-b.nx, -b.nz); s.pular(-b.nx, -b.nz, 0.92); eventos.push({ tipo: 'desembarcou' }); } }
      if (vel() > 1.6) { seg += dt * vel(); if (seg > 0.5) { seg = 0; const a = Math.atan2(vx, vz); for (const q of [-1, 1]) emitir({ x: G.x - Math.sin(a) * 1.2 + Math.cos(a) * q * 1.35, y: 0.08, z: G.z - Math.cos(a) * 1.2 - Math.sin(a) * q * 1.35, vx: Math.cos(a) * q * 0.9, vy: 0.7 + Math.random() * 0.8, vz: -Math.sin(a) * q * 0.9, grav: 5, vida: 0.7, cores: G.turbo > 0 ? [10, 7, 12] : [7, 12, 6], tam: G.turbo > 0 ? 3 : 2 }); } }
    } else {
      fora += dt; lado *= Math.exp(-dt * 3); const dx = s.x - G.x, dz = s.z - G.z, d = Math.hypot(dx, dz) || 1, noAr = s.estado === 'ar';
      nado = s.nadando ? nado + dt : 0; if (nado > 3 && d > 7 && chama <= 0) chama = 6;   // cansou de nadar: ela vem buscar
      if (chama > 0 && fora > 0.6) { chama -= dt; const para = d < (s.nadando ? RAIO + 0.6 : RAIO + 1.4) || !s.nadando && G.toque && d < 6, k = 1 - Math.exp(-dt * 2); if (para) chama = 0; else { vx += (dx / d * F.VEL * 1.25 - vx) * k; vz += (dz / d * F.VEL * 1.25 - vz) * k; G.rumo += volta(Math.atan2(dx, dz) - G.rumo) * Math.min(1, dt * 3); presa = vel() < 1.2 ? presa + dt : 0;
        if (presa > 1.2 || chama <= 0) { const id = s.nadando ? null : areas.filter((a) => ancoras[a.id]).sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z))[0]?.id, p = id ? null : perto(s, 5); if (id) G.aportar(id, true); else if (p) surgir(p[0], p[1], Math.atan2(s.x - p[0], s.z - p[1])); chama = 0; } } }
      const m = Math.exp(-dt * (noAr && fora < 1 ? 0.6 : 1.5)); if (chama <= 0) { vx *= m; vz *= m; } andar(dt);
      // desceu numa ilha e ela ficou longe: aparece no ancoradouro dali
      const a = !s.nadando && !noAr && s.sobre !== G ? areas.find((q) => ancoras[q.id] && Math.hypot(q.x - s.x, q.z - s.z) < q.r + 0.5) : null; longe = a && Math.hypot(G.x - X0 - ancoras[a.id][0], G.z - Z0 - ancoras[a.id][1]) > 24 && d > 24 ? longe + dt : 0; if (longe > 1.4) G.aportar(a.id, true);
    }
    // o corpo: afunda no peso, empina no impulso e tomba nas curvas
    mola += ((em ? 0.03 + G.peso * 0.08 : 0) - desce) * 70 * dt - mola * 7 * dt; desce += mola * dt; desce = Math.min(desce, 0.09); G.peso *= Math.exp(-dt * 5); inc += ((G.turbo > 0 ? -0.05 : -0.015 * Math.min(1, vel() / 4)) - inc) * Math.min(1, dt * 5); G.y = 0.17 - desce + 0.018 * Math.sin(rel * 1.3) + 1.8 * (Math.abs(inc) + Math.abs(lado));   // inclinada, ela sobe: a borda nunca entra na água
    g.position.set(G.x, G.y - 0.05, G.z); g.rotation.set(inc + 0.012 * Math.sin(rel * 1.1), G.rumo, lado + 0.014 * Math.sin(rel * 0.9), 'YXZ'); g.scale.setScalar(nasce < 1 ? Math.max(0.01, 1 - (1 - nasce) ** 3 * Math.cos(nasce * 7)) : 1); pano.rotation.y = 0.35 * Math.sin(rel * (3 + vel())) ; G.v = vel(); return sai;
  };
  /** põe a Régia num ponto, parada (a largada da Regata) */
  G.por = (x, z, rumo) => { surgir(x, z, rumo); nasce = 1; G.turbo = G.recarga = 0; };
  G.zerar = () => { surgir(X0 + ancoras.cais[0], Z0 + ancoras.cais[1], Math.PI); nasce = 1; G.trava = false; G.montada = antes = false; G.turbo = G.recarga = encosta = 0; }; G.malha = g; G.livreEm = (x, z) => !bateEm(x, z); return G;
}
