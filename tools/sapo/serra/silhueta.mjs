// Leitura de longe: cada morador nos três níveis, em 64, 32 e 18 pontos de altura, contra céu claro, névoa, céu azul, rocha e o escuro da Gruta.
// node tools/sapo/serra/silhueta.mjs <saida.png> [nomes]
import { writeFileSync } from 'node:fs'; import { abrir } from '../bancada.mjs';
const [saida, quais = 'alva,zum,bento,lala,nina,eco'] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(new URL('../../../sapo', import.meta.url).pathname, { virtual: true, tela: { width: 320, height: 240 }, dpr: 1 });
const r = await p.evaluate(async (quais) => {
  const THREE = await import('three'), M = await import('./js/serra-moradores.js'); await M.carregarSerra('./assets/'); window.__desenhar = true;
  const T = [64, 32, 18], F = [['#fff1e8', '#c2c3c7', 0.25], ['#fff1e8', '#29adff', 0.5], ['#29adff', '#29adff', 0], ['#c2c3c7', '#83769c', 0.3], ['#1d2b53', '#000000', 0.4]], C = 132, cv = document.createElement('canvas'); cv.width = C * 15; cv.height = C * quais.length; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  quais.forEach((n, j) => { for (let q = 0; q < 3; q++) { const c = M[n](q), g = new THREE.Scene(); g.add(c.mesh); if (n === 'bento') c.mesh.rotation.z = Math.PI; c.posar({}); c.mesh.frustumCulled = false; g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g, true), m = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3()), raio = Math.max(s.y, s.x, s.z) * 0.54, ren = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }), P = T[q]; ren.setPixelRatio(1); ren.setSize(P, P, false); ren.setClearColor(0, 0);
    const y = n === 'alva' ? 1.0 : 0.7, cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60), d = raio / Math.tan(0.1745); cam.position.set(m.x + Math.sin(y) * d, m.y + d * 0.12, m.z + Math.cos(y) * d); cam.lookAt(m); ren.render(g, cam);
    F.forEach(([a, b, k], f) => { const t = document.createElement('canvas'); t.width = t.height = P; const u = t.getContext('2d'); for (let i = 0; i < P * P; i++) { const px = i % P, py = (i / P) | 0; u.fillStyle = ((px + py * 2) % 4) / 4 < k ? b : a; u.fillRect(px, py, 1, 1); } u.drawImage(ren.domElement, 0, 0); x.drawImage(t, (f * 3 + q) * C + 2, j * C + 2, 128, 128); }); ren.dispose(); } });
  return cv.toDataURL();
}, quais.split(','));
writeFileSync(saida, Buffer.from(r.split(',')[1], 'base64')); if (erros.length) console.log(erros.slice(0, 3)); await fechar();
