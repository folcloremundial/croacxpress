// Grava o sapo que vive no site, fora da abertura: o pulo da cortina entre as páginas, o pulinho da barra de leitura e o sapo do rodapé (aceno com a carta e coaxo).
//   node tools/sapo/gravar-sapinho-site.mjs [pasta do jogo] [pasta de saída]
// É o modelo do jogo, com a animação do jogo (o pulo) e os gestos de gestos-sapo.mjs. Cada arquivo é uma fila de quadros lado a lado, nas 16 cores.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { abrir } from './bancada.mjs';
import { QUADROS, gestos } from './gestos-sapo.mjs';
const [raiz = '.', saida = 'site/img'] = process.argv.slice(2); mkdirSync(saida, { recursive: true });
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 600, height: 300 }, salvo: { fase: 'fim', final: true, vidaVale: [1, 1, 1, 1], tutFeito: 2, fome: 95, vida: 3, c2: { fase: 'fim' }, ceu: { h: 10, d: 2, c: 'limpo', r: 300 } }, opcoes: { grafico: 3, graficoAuto: false } });
const { fora, log } = await p.evaluate(async ([src, QUADROS]) => {
  const THREE = await import('three'), { uniformes, materialMundo, R: COR } = await import('./js/material.js'), { peca, juntar, mat4 } = await import('./js/geo.js'), J = __jogo, s = J.sapo, R = __motor.renderer, { sin, cos, PI } = Math, fora = {}, log = {};
  J.irParaJogo?.(); __quadros(60); const limpa = (n) => { for (let i = 0; i < n; i++) { __quadros(1); J.est.falas.length = 0; J.est.aviso = null; } }; s.colocar(-6, 52); limpa(200);
  const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), carta = new THREE.Mesh(juntar([peca(B(0.3, 0.2, 0.012), mat4(), COR.nuvemViva), ...[-1, 1].map((q) => peca(B(0.186, 0.016, 0.016), mat4(q * 0.072, 0.04, 0, 0, 1, 1, 1, 0, q * 0.62), COR.pedra)), peca(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), COR.caixa)]), materialMundo()); carta.scale.setScalar(0.62); carta.visible = false;
  const G = (0, eval)(`(${src})`)(THREE, s, uniformes, carta), pai = s.corpo.parent, pernas = pai.getObjectByName('pernasSapo'), v = new THREE.Vector3();
  const foto = (cam, W, H) => { const rt = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), cena = new THREE.Scene(), gr = uniformes.grade.value.clone(), luz = uniformes.luz.value.clone(), ag = uniformes.corteAgua.value; cena.add(s.corpo, pernas, carta); uniformes.grade.value.set(0, 0, 0, 0); uniformes.corteAgua.value = -9999; uniformes.luz.value.copy(cam.userData.luz);
    window.__desenhar = true; R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(cena, cam); R.clear(); R.render(cena, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); R.setClearColor(0x29adff, 1); window.__desenhar = false; uniformes.grade.value.copy(gr); uniformes.luz.value.copy(luz); uniformes.corteAgua.value = ag; pai.add(s.corpo, pernas); rt.dispose();
    for (let y = 0; y < H; y++) for (let x = 0; x < W * 4; x++) im.data[(H - 1 - y) * W * 4 + x] = (x & 3) === 3 ? (px[y * W * 4 + x] > 127 ? 255 : 0) : px[y * W * 4 + x]; g.putImageData(im, 0, 0); return c.toDataURL('image/png'); };
  /** câmera quase reta: largura em metros que cabe no quadro, ang = de que lado (0 = de frente), pe = quanto do quadro fica abaixo do chão */
  const mira = (W, H, larg, ang, x, y, z, baixo = 0.04, desce = 0.12) => { const d = 8, alt = larg * H / W, c = new THREE.PerspectiveCamera(2 * Math.atan(alt / 2 / d) * 180 / PI, W / H, 1, 30), a = s.rumo + ang, m = y + alt / 2 - baixo; c.position.set(x + sin(a) * d, m + desce * d, z + cos(a) * d); c.lookAt(x, m, z); c.updateProjectionMatrix(); c.updateMatrixWorld(); c.userData.luz = new THREE.Vector3(sin(a + 0.6), 1.2, cos(a + 0.6)).normalize(); return c; };
  // 1. o sapo do rodapé, de três quartos, sentado
  v.setFromMatrixPosition(s.corpo.matrixWorld); const pe = v.clone(), l = 'R', c34 = mira(112, 92, 1.16, -0.62, pe.x, pe.y, pe.z, 0.1); carta.rotation.order = 'YXZ';
  for (const t of ['coaxo', 'aceno']) for (let i = 0; i < QUADROS[t]; i++) { G.quadro(t, i, QUADROS[t], l); carta.rotation.set(-0.1, s.rumo - 0.55, carta.userData.tomba ?? 0); fora[`${t}-${i}`] = foto(c34, 112, 92); }
  G.posa(null);
  // 2. o pulo de verdade, de lado: um toque no botão com o analógico para a frente. A câmera vai junto; a altura é contada à parte
  const tecla = (k, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key: k, code: k === ' ' ? 'Space' : 'KeyW', bubbles: true })), serie = []; J.cam.yaw = s.rumo + PI; const y0 = s.y;
  tecla('w', true); tecla(' ', true); limpa(1); tecla(' ', false);
  for (let i = 0; i < 70; i++) { limpa(1); v.setFromMatrixPosition(s.corpo.matrixWorld); const ar = s.estado === 'ar'; serie.push([s.estado, +(v.y - s.chaoY).toFixed(3)]); if (i > 18) tecla('w', false); if (i % 2) continue;
    const y = v.y; fora[`salto-${i / 2}`] = foto(mira(120, 92, 1.5, -PI / 2, v.x, y, v.z, 0.34), 120, 92); fora[`mini-${i / 2}`] = foto(mira(42, 32, 1.283, -PI / 2, v.x, y, v.z, 0.24, 0.05), 42, 32);
    s.encena = () => { G.braco('R', G.ponto(-0.2, 0.34, -0.3), 1, G.rumo(-1, 0.6, 0)); return { FrontR: 1 }; }; s.seguir(0, s.mundoDele()); s.encena = null; fora[`puxa-${i / 2}`] = foto(mira(120, 92, 1.5, -PI / 2, v.x, y, v.z, 0.34), 120, 92); }
  log.serie = serie.map((q) => q.join(':')).join(' '); return { fora, log };
}, [gestos.toString(), QUADROS]);
console.log(log.serie, erros.slice(0, 3)); await fechar();
const tmp = process.env.TMPSAPO ?? `${tmpdir()}/sapinho-${process.pid}`; mkdirSync(tmp, { recursive: true }); for (const k in fora) writeFileSync(`${tmp}/${k}.png`, Buffer.from(fora[k].split(',')[1], 'base64'));
console.log(execFileSync('python3', ['-', tmp, saida], { input: `
import sys, os
from PIL import Image
pal = [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in '000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa'.split()]
perto = {}
def cor(p):
    if p[3] < 128: return (0, 0, 0, 0)
    q = p[:3]
    if q not in perto: perto[q] = min(pal, key=lambda c: sum((a - b) ** 2 for a, b in zip(c, q))) + (255,)
    return perto[q]
tmp, sai = sys.argv[1:3]
# quais quadros de cada gravação entram na fila: agacha, estica, voa, junta as pernas, pousa, amassa e volta
PULO = [0, 2, 3, 4, 5, 7, 10, 13, 15, 16, 17, 18, 2, 0]
for arq, nome, quais in (('sapo-coaxo', 'coaxo', range(12)), ('sapo-aceno', 'aceno', range(20)), ('sapo-cortina', 'puxa', PULO[1:-1]), ('sapo-pulinho', 'mini', PULO)):
    I = [Image.open(f'{tmp}/{nome}-{i}.png').convert('RGBA') for i in quais]; w, h = I[0].size; t = Image.new('RGBA', (w * len(I), h))
    for k, i in enumerate(I): i.putdata([cor(i.getpixel((x, y))) for y in range(h) for x in range(w)]); t.paste(i, (k * w, 0))
    a = f'{sai}/{arq}.webp'; t.save(a, lossless=True, quality=100, method=6); print(a, len(I), 'quadros de', w, 'x', h, os.path.getsize(a))
` }).toString()); process.exit(0);
