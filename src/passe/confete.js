// Confete dourado da festa do passe: papéis e estrelas chapados, em 3D, com as cores da paleta (creme, amarelo, laranja, marrom). Cada um gira
// e muda de cor conforme a face pega a luz, sem degradê. Uma malha só (InstancedMesh), com teto fixo de peças.
import * as THREE from 'three';
const TETO = 190, TONS = [0xfff1e8, 0xffec27, 0xffa300, 0xab5236].map((h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace)), { random: R, PI } = Math;
export function criarConfete(cena) {
  const estrela = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.48 : 1.15; estrela[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const malha = (g, n) => { const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); m.frustumCulled = false; m.count = 0; m.setColorAt(0, TONS[0]); cena.add(m); return { m, n, v: [] }; };
  const tipos = [malha(new THREE.PlaneGeometry(1.5, 1), TETO - 40), malha(new THREE.ShapeGeometry(estrela), 40)], o = new THREE.Object3D(), n = new THREE.Vector3(), luz = new THREE.Vector3(0.35, 0.75, 0.56).normalize();
  const C = {
    /** estoura em volta do sapo, em leque para fora e para cima. forca: 1 = o pouso */
    estourar(quantos, forca = 1) {
      for (let k = 0; k < quantos; k++) { const T = tipos[k % 5 ? 0 : 1]; if (T.v.length >= T.n) T.v.shift(); const a = R() * 2 * PI, sai = (0.5 + R() * 1.5) * forca, e = T === tipos[1] ? 0.03 + R() * 0.018 : 0.02 + R() * 0.018;
        T.v.push({ x: Math.cos(a) * 0.32, y: 0.12 + R() * 0.25, z: Math.sin(a) * 0.32 - 0.05, vx: Math.cos(a) * sai, vy: (1.7 + R() * 2.3) * forca, vz: Math.sin(a) * sai * 0.7, rx: R() * 6, ry: R() * 6, rz: R() * 6, g: 5 + R() * 7, e, f: R() * 6, t: 0, vida: 2.2 + R() * 1.3 }); }
    },
    atualizar(dt, camera) {
      for (const T of tipos) {
        T.v = T.v.filter((p) => (p.t += dt) < p.vida); T.m.count = T.v.length; if (!T.v.length) continue; const freio = Math.exp(-1.9 * dt);
        T.v.forEach((p, i) => {   // sobe rápido, perde força e desce planando de um lado para o outro
          p.vx *= freio; p.vz *= freio; p.vy = Math.max(-0.55, p.vy * freio - 3.4 * dt); p.x += (p.vx + 0.28 * Math.sin(p.t * 4 + p.f)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.g * dt; p.ry += p.g * 0.6 * dt;
          o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx, p.ry, p.rz); o.scale.setScalar(p.e * Math.min(1, (p.vida - p.t) * 4)); o.updateMatrix(); T.m.setMatrixAt(i, o.matrix);
          n.set(0, 0, 1).applyQuaternion(o.quaternion); if (n.dot(camera.position) < 0) n.negate(); const l = n.dot(luz); T.m.setColorAt(i, TONS[l > 0.8 ? 0 : l > 0.3 ? 1 : l > -0.15 ? 2 : 3]);
        }); T.m.instanceMatrix.needsUpdate = true; T.m.instanceColor.needsUpdate = true;
      }
    },
  };
  return C;
}
