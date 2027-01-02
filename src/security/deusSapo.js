// O Deus Sapo de perto: o mesmo modelo e a mesma pose agachada do sapo carteiro aprovado (menu-sapo.js), quatro vezes maior, no trono. Pele de pedra antiga com musgo,
// peito e boca de ouro, coroa grande que cintila e olhos acesos. Ele respira, ergue o peito, inclina-se para julgar e aponta: é um rei, não uma estátua parada.
import * as THREE from 'three';
import { criarSapoMenu } from '../../js/menu-sapo.js';
import { materialSapo } from '../../js/material.js';
import { facetas } from '../../js/liso.js';
const lin = (h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace), cor = (h) => new THREE.MeshBasicMaterial({ color: lin(h) }), liso = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const ESC = 3.5, TRONO = 0.95, SOME = new Set(['Bolsa', 'Tampa', 'Costura', 'Correia', 'Fivela', 'Bolso', 'Argola', 'Carta', 'Lacre', 'Selo', 'Alca', 'Quepe', 'Aba', 'Distintivo', 'Petala', 'Miolo', 'Coroa', 'Gema', 'GemaAzul', 'Brilho']);
/** halo de pixel em volta do olho: círculos em xadrez, sem transparência */
const halo = (r, h, h2) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ uniforms: { forca: { value: 0 }, c1: { value: lin(h) }, c2: { value: lin(h2) } }, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec2 vU; uniform float forca; uniform vec3 c1, c2; void main(){ float r = length(vU) / max(0.01, forca); vec2 p = floor(gl_FragCoord.xy); if (r > 1.0) discard; if (r < 0.62 ? mod(p.x + p.y, 2.0) < 0.5 : (mod(p.x, 2.0) > 0.5 || mod(p.y + (mod(floor(p.x * 0.5), 2.0)), 2.0) > 0.5)) discard; gl_FragColor = vec4(r < 0.62 ? c1 : c2, 1.0); }' })); m.renderOrder = 3; return m; };
/** brilho da coroa: uma cruz de pixel que abre e fecha devagar */
const faisca = (r) => { const g = new THREE.Group(); for (const [a, b] of [[1, 0.2], [0.2, 1], [0.42, 0.42]]) g.add(new THREE.Mesh(new THREE.BoxGeometry(r * a, r * b, 0.01), cor(0xfff1e8))); return g; };

export async function criarDeusSapo(cena, manchas) {
  const g = new THREE.Group(), pai = new THREE.Group(); cena.add(g); g.add(pai); pai.position.y = TRONO;
  const s = await criarSapoMenu(cena, pai, manchas); pai.scale.setScalar(ESC); cena.updateMatrixWorld(true);   // montado no tamanho do carteiro e só então ampliado: as pernas são medidas na montagem
  const olhos = [], corpo = [];
  s.corpo.traverse((o) => { const n = o.userData.nomeM; if (!o.isMesh || !n) return; if (SOME.has(n)) { o.visible = false; return; } if (n === 'Black' || n === 'Linha') olhos.push(o); o.material = materialSapo(n === 'Yellow' ? 'OuroRei' : 'PedraRei'); corpo.push(o); });
  s.tamanho(ESC); s.por(0, 0, 0, 0); s.apontar(); s.atualizar(0); cena.traverse((o) => { if (o.userData.pernaSapo && !o.userData.deus) { o.userData.deus = true; o.material = materialSapo('PedraPerna'); } }); cena.updateMatrixWorld(true);
  // ── rosto: no modelo os olhos olham para os lados; um rei encara. Tudo medido no modelo, para servir se ele mudar ──
  const caixa = new THREE.Box3(), raio = new THREE.Raycaster(), rosto = new THREE.Group(); for (const o of olhos) caixa.expandByObject(o); const M = caixa.getCenter(new THREE.Vector3()), L = caixa.getSize(new THREE.Vector3()).x, R0 = L * 0.19, acesos = [], halos = [], sobr = []; cena.add(rosto);
  const frente = (x, y) => { raio.set(new THREE.Vector3(x, y, 20), new THREE.Vector3(0, 0, -1)); return raio.intersectObjects(corpo, false)[0]?.point.z ?? M.z; };
  const por = (pai, geo, mat, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => { const m = new THREE.Mesh(mat.isShaderMaterial ? facetas(geo.index ? geo.toNonIndexed() : geo, 24) : geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.z = rz; pai.add(m); return m; };
  const pedra = materialSapo('Pedra'), ouro = materialSapo('Coroa');
  for (const l of [-1, 1]) {
    const x = M.x + l * L * 0.28, y = M.y + R0 * 0.15, z = frente(x, y - R0 * 0.5) - R0 * 0.3, I = (r) => new THREE.IcosahedronGeometry(r, 2);
    por(rosto, I(R0 * 1.06), pedra, x, y, z); acesos.push(por(rosto, I(R0 * 0.86), cor(0x000000), x, y - R0 * 0.02, z + R0 * 0.26));   // fechado, o olho é só pedra: buraco preto assusta
   
    acesos.push(por(rosto, I(R0 * 0.68), cor(0xffa300), x - l * R0 * 0.06, y - R0 * 0.1, z + R0 * 0.5), por(rosto, I(R0 * 0.52), cor(0xffec27), x - l * R0 * 0.08, y - R0 * 0.12, z + R0 * 0.74), por(rosto, new THREE.BoxGeometry(R0 * 0.6, R0 * 0.17, 0.04), cor(0x000000), x - l * R0 * 0.1, y - R0 * 0.16, z + R0 * 1.28), por(rosto, new THREE.BoxGeometry(R0 * 0.16, R0 * 0.16, 0.04), cor(0xfff1e8), x - R0 * 0.3, y + R0 * 0.12, z + R0 * 1.24));
    const h = halo(R0 * 2.1, 0xffec27, 0xffa300); h.position.set(x, y, z + R0 * 0.2); rosto.add(h); halos.push(h);
    const q = new THREE.Group(); por(q, new THREE.BoxGeometry(R0 * 2.2, R0 * 0.6, R0 * 1.3), cor(0x5f574f), 0, 0, 0); por(q, new THREE.BoxGeometry(R0 * 2.24, R0 * 0.22, R0 * 1.34), cor(0xffa300), 0, R0 * 0.26, 0); por(q, new THREE.BoxGeometry(R0 * 2.26, R0 * 0.1, R0 * 1.36), cor(0xffec27), 0, R0 * 0.38, 0); q.position.set(x, y + R0 * 0.78, z + R0 * 0.66); rosto.add(q); sobr.push(q);
  }
  { const y = M.y - R0 * 1.6, zz = Math.max(...[-4, -2, 0, 2, 4].map((k) => frente(M.x + k * L * 0.083, y))); for (let k = -4; k <= 4; k++) { const x = M.x + k * L * 0.083, yy = y - R0 * 0.045 * k * k; por(rosto, new THREE.BoxGeometry(L * 0.1, R0 * 0.2, 0.16), cor(0x000000), x, yy, Math.max(frente(x, yy), zz - 0.05 * k * k) + 0.03, 1, 1, 1, -k * 0.11); } }
  // ── a coroa: alta, de ouro facetado, com gemas grandes ──
  const coroa = new THREE.Group(), r = L * 0.36, faiscas = []; por(coroa, new THREE.CylinderGeometry(r * 1.02, r * 0.94, r * 0.46, 12), ouro, 0, r * 0.2, 0); por(coroa, new THREE.CylinderGeometry(r * 1.08, r * 1.04, r * 0.15, 12), cor(0xab5236), 0, 0, 0); por(coroa, new THREE.CylinderGeometry(r * 1.07, r * 1.07, r * 0.09, 12), cor(0xffec27), 0, r * 0.45, 0);
  for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, alto = k % 2 ? 0.62 : 1.05, sx = Math.sin(a), cz = Math.cos(a); por(coroa, new THREE.ConeGeometry(r * 0.3, r * alto, 4), ouro, sx * r * 0.9, r * (0.46 + alto / 2), cz * r * 0.9); por(coroa, new THREE.IcosahedronGeometry(r * (k % 2 ? 0.1 : 0.14), 1), cor(k % 2 ? 0xfff1e8 : 0xffec27), sx * r * 0.92, r * (0.5 + alto), cz * r * 0.92); por(coroa, new THREE.OctahedronGeometry(r * (k % 2 ? 0.1 : 0.17), 0), materialSapo(k % 2 ? 'GemaAzul' : 'Gema'), sx * r * 1.06, r * 0.22, cz * r * 1.06, 1, 1.2, 0.6); if (cz > -0.2) { const f = faisca(r * 0.62); f.position.set(sx * r * 0.95, r * (0.5 + alto), cz * r * 0.92 + r * 0.16); f.visible = false; coroa.add(f); faiscas.push(f); } }
  coroa.position.set(M.x, caixa.max.y + R0 * 0.6, M.z - R0 * 0.1); coroa.rotation.x = 0.06; rosto.add(coroa);
  s.cabeca.attach(rosto); s.cabeca.traverse((o) => { if (o.isMesh && o.material.isMeshBasicMaterial && !rosto.getObjectById(o.id)) o.visible = false; });   // o papo cor de pele e a boca do carteiro
  // ── o trono: degraus, encosto com arco e colunas, ouro e musgo nas quinas ──
  const pr = materialSapo('PedraTrono'), T = new THREE.Group(); g.add(T); const B = (x, y, z, a, b, c, m = pr, ry = 0) => { const o = por(T, new THREE.BoxGeometry(x, y, z), m, a, b, c); o.rotation.y = ry; return o; };
  por(T, new THREE.CylinderGeometry(1.6, 1.72, 0.5, 8), pr, 0, TRONO - 0.25, 0).rotation.y = 0.39; por(T, new THREE.CylinderGeometry(1.66, 1.66, 0.1, 8), ouro, 0, TRONO - 0.07, 0).rotation.y = 0.39; por(T, new THREE.CylinderGeometry(1.95, 2.1, 0.46, 8), pr, 0, 0.23, 0).rotation.y = 0.39;
  B(2.9, 2.7, 0.4, 0, TRONO + 1.3, -1.55); for (const l of [-1, 1]) { B(0.5, 3.5, 0.62, l * 1.6, TRONO + 1.55, -1.5); B(0.64, 0.16, 0.74, l * 1.6, TRONO + 3.3, -1.5, ouro); por(T, new THREE.ConeGeometry(0.36, 0.62, 4), ouro, l * 1.6, TRONO + 3.66, -1.5).rotation.y = 0.785; }
  for (let k = -2; k <= 2; k++) { const a = k * 0.42, p = B(0.72, 0.52, 0.42, Math.sin(a) * 1.5, TRONO + 2.35 + Math.cos(a) * 0.72, -1.52); p.rotation.z = -a; }
  const chao = por(g, new THREE.CylinderGeometry(9, 9, 0.1, 10), cor(0x1d2b53), 0, -0.06, 0), ilha = por(g, new THREE.CylinderGeometry(3.9, 4.3, 0.1, 9), pr, 0, -0.04, 0.5); ilha.rotation.y = 0.3; void chao;

  const mira = new THREE.Vector3(), D = { s, grupo: g, juiz: 0, zerar() { D.juiz = 0; s.aceno = 0; },
    /** n: qual aviso (1, 2 ou 3). Ele começa de cabeça erguida, olhando de cima; depois se inclina, aponta e volta a erguer o peito */
    passo(dt, t, n) {
      const abre = liso(0.9, 1.6, t), pulsa = 0.5 + 0.5 * Math.sin(t * 2.1); for (const o of acesos) o.visible = abre > 0.02; for (const o of acesos) o.scale.y = Math.max(0.02, abre); for (const h of halos) h.material.uniforms.forca.value = abre * (0.74 + 0.22 * pulsa);
      const c = (t - 1.5) % 5.2, fala = t > 1.5 ? liso(0, 0.55, c) * (1 - liso(3.3, 4.2, c)) : 0; D.juiz = fala; s.porte = 0.1 * liso(0.1, 1.1, t) * (1 - 0.95 * fala); s.abaixa.alvo = 0;
      for (const [i, q] of sobr.entries()) q.rotation.z = (i ? 1 : -1) * (0.08 + 0.34 * liso(1.1, 1.8, t) + 0.06 * fala);
      s.aceno += ((t > 1.4 ? 0.25 + 0.75 * fala : 0) - s.aceno) * Math.min(1, dt * 4.5); if (s.aceno < 0.002 && t < 1.4) s.aceno = 0; const nao = n < 3 ? Math.sin(t * 5.4) * fala : 0; if (s.dedo) s.dedo.giro += (-nao * 0.5 - s.dedo.giro) * Math.min(1, dt * 12);
      mira.set(-1.3 * fala + nao * 0.5, TRONO + 1.35 - 1.1 * fala, 4.2); s.alvo = mira; s.atualizar(dt);
      faiscas.forEach((f, k) => { const q = (t * 0.55 + k * 0.37) % 1, v = q < 0.34 ? Math.sin(q / 0.34 * Math.PI) : 0; f.visible = t > 0.6 && v > 0.12; f.scale.setScalar(Math.round(v * 4) / 4 || 0.25); });
    } };
  return D;
}
