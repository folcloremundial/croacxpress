// Grava sapo/assets/abertura-lua.png, a lua da tela de abertura: a lua cheia modelada em 3D (relevo, crateras e mares nos lugares da lua de verdade),
// o clarão em volta e as duas nuvens que passam na frente. Só as 16 cores do PICO-8, com pontilhado na passagem entre os tons.
//   node tools/sapo/gravar-lua.mjs [pasta do jogo] [pasta de saída]
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { servir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = process.argv[2] ?? new URL('../../sapo/', import.meta.url).pathname, SAI = process.argv[3] ?? RAIZ + '/assets';
const PAGINA = `<!DOCTYPE html><script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js"}}</script><script type="module">
import * as THREE from 'three';
const W = 136, H = 176, LUA = 136, RAIO = 40, px = new Array(W * H).fill(16), BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5], b4 = (x, y) => (BAYER[(x & 3) + (y & 3) * 4] + 0.5) / 16, passo = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const r = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setClearColor(0, 0); r.outputColorSpace = THREE.LinearSRGBColorSpace;
// luz por face: vermelho = claridade, verde = quanto a face é de mar (rocha escura)
const mat = (luz, ambiente) => new THREE.ShaderMaterial({ uniforms: { luz: { value: new THREE.Vector3(...luz).normalize() } }, vertexShader: 'attribute float mar; varying vec3 v; varying float m; void main(){ v = (modelViewMatrix * vec4(position, 1.0)).xyz; m = mar; gl_Position = projectionMatrix * vec4(v, 1.0); }',
  fragmentShader: 'uniform vec3 luz; varying vec3 v; varying float m; void main(){ vec3 n = normalize(cross(dFdx(v), dFdy(v))); gl_FragColor = vec4(clamp(dot(n, luz), 0.0, 1.0) * ' + (1 - ambiente).toFixed(2) + ' + ' + ambiente.toFixed(2) + ', m, 0.0, 1.0); }' });
function render(geo, m, w, h, meia) { r.setSize(w, h, false); const c = new THREE.Scene(); c.add(new THREE.Mesh(geo, m)); const k = new THREE.OrthographicCamera(-w / 2 / meia, w / 2 / meia, h / 2 / meia, -h / 2 / meia, 0.1, 20); k.position.z = 6; r.render(c, k); const d = new Uint8Array(w * h * 4), gl = r.getContext(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); return (x, y) => { const i = ((h - 1 - y) * w + x) * 4; return d[i + 3] ? [d[i] / 255, d[i + 1] / 255] : null; }; }
// ── relevo: [x, y, raio] no disco visto da Terra (norte para cima) ──
const no = ([x, y, R]) => [new THREE.Vector3(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))), R];
const MARES = [[-0.25, 0.53, 0.33], [-0.66, 0.3, 0.27], [-0.72, 0.03, 0.2], [-0.42, 0.12, 0.2], [0.42, 0.47, 0.2], [0.56, 0.15, 0.24], [0.88, 0.12, 0.13], [0.72, -0.12, 0.15], [0.53, -0.34, 0.11], [-0.2, -0.2, 0.2], [-0.6, -0.2, 0.13], [0.08, 0.2, 0.1], [-0.05, 0.84, 0.1], [0.16, 0.82, 0.1]].map(no);
const CRATERAS = [[-0.24, -0.56, 0.115, 1], [-0.2, 0.31, 0.1, 1], [-0.5, 0.31, 0.06, 1], [0.12, -0.36, 0.11, 0], [0.33, -0.62, 0.12, 0], [-0.5, -0.5, 0.09, 0], [0.02, -0.8, 0.1, 0], [0.62, -0.58, 0.09, 0], [0.26, -0.12, 0.08, 0], [0.7, 0.55, 0.08, 0], [-0.1, 0.79, 0.055, 0], [0.12, -0.03, 0.055, 0], [-0.72, -0.4, 0.07, 0], [0.4, -0.86, 0.07, 0], [-0.3, -0.82, 0.07, 0], [0.24, 0.68, 0.055, 0]].map((q) => [...no(q), q[3]]);
const ruido = (p, e) => (Math.sin(p.x * e + 1.3) * Math.sin(p.y * e * 1.1 + 4.1) + Math.sin(p.y * e * 1.9 + p.x * e * 0.8) * Math.sin(p.z * e * 1.7 + 2.2) * 0.7) / 1.7;
const TYCHO = CRATERAS[0][0], eixo = new THREE.Vector3(0, 1, 0).cross(TYCHO).normalize(), outro = TYCHO.clone().cross(eixo);
const g = new THREE.IcosahedronGeometry(1, 19), P = g.attributes.position, mar = new Float32Array(P.count), v = new THREE.Vector3();
for (let i = 0; i < P.count; i++) {
  v.fromBufferAttribute(P, i).normalize(); let h = ruido(v, 9) * 0.006 + ruido(v, 21) * 0.004, m = 0, claro = 0;
  for (const [c, R] of MARES) m = Math.max(m, 1 - passo(R * 0.82, R * 1.08, v.distanceTo(c) + ruido(v, 13) * 0.05)); h *= 1 - m * 0.8; h -= m * 0.012;
  for (const [c, R, novo] of CRATERAS) { const d = v.distanceTo(c) / R; if (d < 1.7) { h += d < 1 ? -0.42 * R * (1 - d * d) + 0.2 * R * d * d : 0.2 * R * (1 - passo(1, 1.7, d)); if (d < 0.25 && R > 0.08) h += 0.2 * R; } if (novo) claro = Math.max(claro, 1 - passo(1, 2.1, d + ruido(v, 17) * 0.4)); }
  { const d = v.distanceTo(TYCHO), a = Math.atan2(v.dot(outro), v.dot(eixo)), f = Math.pow(Math.abs(Math.cos(a * 3.5 + 0.6)), 14); if (d > 0.1) claro = Math.max(claro, f * (1 - passo(0.45, 0.95, d))); }   // os raios de Tycho
  mar[i] = 0.5 + 0.5 * m * (1 - claro) - 0.5 * claro * (1 - m); v.multiplyScalar(1 + h); P.setXYZ(i, v.x, v.y, v.z);
}
g.setAttribute('mar', new THREE.BufferAttribute(mar, 1));
const L = render(g, mat([-0.42, 0.46, 0.78], 0.12), LUA, LUA, RAIO), TONS = [1, 2, 13, 6, 15, 7], CORTE = [0.03, 0.17, 0.4, 0.56, 0.78];
for (let y = 0; y < LUA; y++) for (let x = 0; x < LUA; x++) {
  const q = L(x, y), b = b4(x, y);
  if (q) { const val = q[0] * (1.08 - 0.56 * Math.max(0, q[1] - 0.5) * 2 + 0.2 * Math.max(0, 0.5 - q[1]) * 2) + (b - 0.5) * 0.11; let k = 0; while (k < 5 && val > CORTE[k]) k++; px[y * W + x] = TONS[k]; continue; }
  // clarão: colado na lua, um anel mais cheio; depois some no pontilhado
  const d = Math.hypot(x - LUA / 2 + 0.5, y - LUA / 2 + 0.5) - RAIO; if (d > 1.2 && b < 0.62 * Math.pow(Math.max(0, 1 - d / 27), 1.7)) px[y * W + x] = 13;
}
// ── nuvens: bolas achatadas de poucas faces, com a beirada de cima acesa pela lua ──
const nuvem = (bolas, x0, y0, w, h) => {
  const l = []; for (const [x, y, R, e] of bolas) { const s = new THREE.IcosahedronGeometry(R, 2), p = s.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, x + p.getX(i) * e, Math.max(-h / 2 + 1, y + p.getY(i) * 0.8), p.getZ(i) * 0.6); l.push(...p.array); }
  const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(l.map((q) => q / 30), 3)); n.setAttribute('mar', new THREE.BufferAttribute(new Float32Array(l.length / 3), 1));
  const N = render(n, mat([0.1, 0.95, 0.3], 0), w, h, 30), T = [1, 2, 13, 6], C = [0.12, 0.5, 0.86]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = N(x, y); if (!q) continue; const val = q[0] + (b4(x, y) - 0.5) * 0.3; let k = 0; while (k < 3 && val > C[k]) k++; px[(y0 + y) * W + x0 + x] = T[k]; }
};
nuvem([[-30, -5, 6, 1.6], [-18, -2, 9, 1.3], [-4, 1, 11, 1.2], [11, -2, 9, 1.3], [25, -5, 6, 1.7]], 0, 138, 84, 26);
nuvem([[-14, -3, 4, 1.6], [-4, -1, 6, 1.3], [7, -2, 5, 1.4], [15, -4, 3, 1.8]], 88, 144, 46, 16);
window.__folha = { w: W, h: H, px }; window.__pronto = true;
</script>`;
const srv = await servir(RAIZ), nav = await chromium.launch(), p = await nav.newPage(); p.on('pageerror', (e) => console.error(String(e))); p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 600)));
await p.route('**/lua.html', (q) => q.fulfill({ contentType: 'text/html', body: PAGINA })); await p.goto(srv.url + 'lua.html'); await p.waitForFunction('window.__pronto', null, { timeout: 50000 });
const PAL = '0000001d2b537e2553008751ab52365f574fc2c3c7fff1e8ff004dffa300ffec2700e43629adff83769cff77a8ffccaaff00ff', q = await p.evaluate(() => __folha);
execFileSync('python3', ['-c', `import sys\nfrom PIL import Image\nim=Image.frombytes('P',(${q.w},${q.h}),sys.stdin.buffer.read())\nim.putpalette(bytes.fromhex('${PAL}'))\nim.save(sys.argv[1],transparency=16,optimize=True)`, `${SAI}/abertura-lua.png`], { input: Buffer.from(q.px) });
await nav.close(); srv.fechar(); process.exit();
