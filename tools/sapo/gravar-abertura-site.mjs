// Grava a imagem de abertura do site (site/img/abre-*.webp) em camadas, com os modelos, as luzes e o Vale do próprio jogo. Nada é desenhado à mão.
//   node tools/sapo/gravar-abertura-site.mjs [pasta do jogo] [pasta de saída] [celular,largo]
// Camadas: ceu (céu e lua), morros (o Vale do outro lado da lagoa), cartas (no vento), sapo (na vitória-régia) e frente (taboas). abre-<tamanho>.webp é a cena achatada.
// A lua é desenhada por lua_abertura.py (crateras, luz e halo em xadrez, nuvens na frente), no lugar da lua lisa do jogo.
// Junto saem as beiradas das seções (beira-grama, beira-taboas, beira-agua: emendam de lado).
// Cada ponto do desenho vale 2 pixels na tela: quem amplia é o site, com image-rendering: pixelated.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrir } from './bancada.mjs';
import { QUADROS, gestos } from './gestos-sapo.mjs';
const [raiz = '.', saida = 'site/img', quais = 'celular,largo'] = process.argv.slice(2);
mkdirSync(saida, { recursive: true });
const CENAS = {   // w, h: pontos do desenho. fov: abertura do sapo. sx, sy: onde o sapo fica (-1 a 1). lua: onde a lua fica. giro: para onde a câmera do Vale olha
  celular: { w: 200, h: 170, d: 3.3, sx: -0.1, sy: -0.16, lua: [0.16, 0.34], ceuFov: 27, giro: 4.71, valeFov: 27, sobe: 1.5, cartas: [[-0.66, 0.66, 0.9, 1], [0.78, 0.1, 0.8, 2], [-0.84, 0.16, 0.6, 3], [-0.2, 0.84, 0.55, 4]], taboas: [[-1.02, 1.15, 0], [-0.84, 0.72, 1], [0.9, 0.85, 2], [1.06, 1.2, 0]] },
  largo: { w: 580, h: 290, d: 3.0, sx: -0.5, sy: -0.26, lua: [-0.36, 0.3], ceuFov: 27, giro: 4.47, valeFov: 31, sobe: 1.6, cartas: [[-0.86, 0.62, 1, 1], [0.1, 0.66, 0.9, 2], [0.3, 0.12, 0.7, 3], [0.36, 0.8, 0.6, 4], [0.72, 0.5, 0.7, 5], [-0.62, 0.84, 0.55, 6]], taboas: [[-1.0, 1.25, 0], [-0.93, 0.9, 1], [-0.85, 0.6, 2], [0.86, 0.75, 2], [0.94, 1.05, 0], [1.02, 1.3, 1]] },
};
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 600, height: 300 }, salvo: { fase: 'fim', final: true, vidaVale: [1, 1, 1, 1], tutFeito: 2, fome: 95, vida: 3, c2: { fase: 'fim' }, ceu: { h: 22, d: 2, c: 'limpo', r: 300 } }, opcoes: { grafico: 3, graficoAuto: false } });
const fotos = await p.evaluate(async ([CENAS, src, QUADROS]) => {
  const I = (f) => import(`./js/${f}.js`), J = __jogo, M = __motor, R = M.renderer, s = J.sapo, THREE = await import('three'), { materialMundo, uniformes, R: COR } = await I('material'), { peca, juntar, mat4 } = await I('geo'), { taboaParada } = await I('taboas'), { touceira } = await I('natureza'), { malhaVitoria, TOPO_V } = await I('vitoria'), { criarCeuNoite, uCeu } = await I('ceu-noite');
  J.irParaJogo?.(); __quadros(60); J.est.vidaAlvo = [1, 1, 1, 1, 0]; s.colocar(-6, 52); s.vestir('quepe'); for (let i = 0; i < 200; i++) { __quadros(1); J.est.falas.length = 0; J.est.aviso = null; }
  const noite = uniformes.grade.value.clone(), deDia = (f) => { uniformes.grade.value.set(0, 0, 0, 0); const u = f(); uniformes.grade.value.copy(noite); return u; };   // o sapo e as cartas ficam com a cor cheia, para saltar do escuro
  window.__desenhar = true; const cn = M.cenaAtual(), mat = materialMundo(), fora = {}, { sin, cos, tan, abs, PI } = Math, B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const foto = (cena, cam, W, H) => { const rt = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), cor = new THREE.Color(), al = R.getClearAlpha(); R.getClearColor(cor);
    cam.aspect = W / H; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(cena, cam); R.clear(); R.render(cena, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px); R.setRenderTarget(null); R.setClearColor(cor, al);
    for (let y = 0; y < H; y++) for (let x = 0; x < W * 4; x++) im.data[(H - 1 - y) * W * 4 + x] = (x & 3) === 3 ? (px[y * W * 4 + x] > 127 ? 255 : 0) : px[y * W * 4 + x]; g.putImageData(im, 0, 0); return c.toDataURL('image/png'); };
  const envelope = juntar([peca(B(0.3, 0.2, 0.012), mat4(), COR.nuvemViva), ...[-1, 1].map((q) => peca(B(0.186, 0.016, 0.016), mat4(q * 0.072, 0.04, 0, 0, 1, 1, 1, 0, q * 0.62), COR.pedra)), peca(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 8), mat4(0, 0, 0, 0, 1, 1, 1, PI / 2), COR.caixa)]);
  const pe = new THREE.Vector3().setFromMatrixPosition(s.corpo.matrixWorld), pai = s.corpo.parent, pernas = pai.getObjectByName('pernasSapo');
  // na abertura o sapo fica como no menu: sem o contorno e sem o tom aceso que ele ganha na grama (contorno.js)
  const { RAMPAS_SAPO } = await I('material'); for (const g of [s.corpo, pernas]) g.traverse((m) => { if (!m.isMesh) return; m.onAfterRender = () => {}; const c = RAMPAS_SAPO[m.material.name]; if (c && m.material.uniforms?.claro) m.material.uniforms.claro.value = c[2]; });
  const G = (0, eval)(`(${src})`)(THREE, s, uniformes, null);
  for (const [nome, k] of Object.entries(CENAS)) {
    const cam = new THREE.PerspectiveCamera(k.ceuFov, k.w / k.h, 0.1, 400);
    // céu: a abóbada da noite estrelada do jogo, com a lua no lugar pedido
    { const cena = new THREE.Scene(), az = -0.6, alto = 0.34; const abobada = criarCeuNoite({ noite: 1, morros: 0 }); cena.add(abobada); abobada.material.fragmentShader = abobada.material.fragmentShader.replace('floor(d * 90.0)', 'floor(d * 380.0)').replace('1.0 - (0.01 + 0.014 * noite)', '1.0 - 0.0055');   // de perto assim, as estrelas do jogo virariam blocos
      cam.position.set(0, 0, 0); cam.lookAt(cos(az), alto, sin(az)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const t = tan(k.ceuFov * PI / 360), velha = uCeu.lua.value.clone(); uCeu.lua.value.set(k.lua[0] * t * k.w / k.h, k.lua[1] * t, -1).normalize().applyQuaternion(cam.quaternion); const tp = uniformes.tempo.value; uniformes.tempo.value = 5; fora[`${nome}-ceu`] = foto(cena, cam, k.w, k.h); uniformes.tempo.value = tp; uCeu.lua.value.copy(velha); }
    // o Vale do outro lado da lagoa, sem o céu
    { const ceu = cn.getObjectByName('ceu'); ceu.visible = false; s.corpo.visible = pernas.visible = false; const n = (J.mundo.lirios?.[0]?.y ?? 0), y = n + k.sobe; cam.fov = k.valeFov; cam.position.set(15, y, 70); cam.lookAt(15 + sin(k.giro) * 20, y + 1.5, 70 + cos(k.giro) * 20); cam.updateMatrixWorld(); J.mundo.recorte?.atualizar?.(cam); fora[`${nome}-morros`] = foto(cn, cam, k.w, k.h); ceu.visible = s.corpo.visible = pernas.visible = true; }
    // o sapo sentado na vitória-régia, visto de baixo, olhando para o horizonte
    const r = s.rumo - 0.72, alvo = [pe.x, pe.y + 0.3, pe.z], mira = (c) => { c.fov = 24; c.near = 0.1; c.aspect = k.w / k.h; c.updateProjectionMatrix(); c.position.set(alvo[0] + sin(r) * k.d, pe.y + 0.42, alvo[2] + cos(r) * k.d); c.lookAt(...alvo); c.setViewOffset(k.w, k.h, -k.sx * k.w / 2, k.sy * k.h / 2, k.w, k.h); };
    { const cena = new THREE.Scene(); cena.add(s.corpo, pernas);
      for (const [x, y, z, a, e] of [[0.07, 0.345, -0.26, 0.2, 0.42], [-0.04, 0.365, -0.29, -0.16, 0.44], [0.05, 0.385, -0.35, 0.42, 0.42]]) { const m = new THREE.Mesh(envelope, mat); m.position.set(pe.x + x * cos(s.rumo) + z * sin(s.rumo), pe.y + y, pe.z - x * sin(s.rumo) + z * cos(s.rumo)); m.rotation.set(-0.35, s.rumo - 0.5, a, 'YXZ'); m.scale.setScalar(e); cena.add(m); }   // a bolsa cheia
      for (const [x, z, raio, flor, tipo, g] of [[0, 0, 0.78, 0, 0, 2.4 + r], [0.72, 0.52, 0.3, 1, 1, 4.6 + r], [-0.86, 0.3, 0.26, 0, 2, 1]]) { const m = malhaVitoria(raio, flor, tipo), a = r; m.position.set(pe.x + x * cos(a) + z * sin(a), pe.y - TOPO_V, pe.z - x * sin(a) + z * cos(a)); m.rotation.y = g; cena.add(m); } mira(cam); const sol = uniformes.luz.value.clone(); uniformes.luz.value.set(sin(r - 0.9), 1.1, cos(r - 0.9)).normalize(); uniformes.corteAgua.value = -9999; fora[`${nome}-sapo`] = deDia(() => foto(cena, cam, k.w, k.h)); for (const t of ['quepe', 'coaxo']) for (let i = 1; i < QUADROS[t]; i++) { G.quadro(t, i, QUADROS[t], 'R'); fora[`${nome}-${t}-${i}`] = deDia(() => foto(cena, cam, k.w, k.h)); } G.posa(null); uniformes.luz.value.copy(sol); pai.add(s.corpo, pernas); cam.clearViewOffset(); }
    // cartas soltas no vento e as taboas da frente: câmera reta
    const reta = new THREE.OrthographicCamera(-k.w / k.h, k.w / k.h, 1, -1, 0.1, 50), X = 15, Z = 60, Y = 3; reta.position.set(X, Y, Z + 10); reta.lookAt(X, Y, Z);
    { const cena = new THREE.Scene(); for (const [x, y, e, f] of k.cartas) { const m = new THREE.Mesh(envelope, mat); m.position.set(X + x * k.w / k.h, Y + y, Z); m.rotation.set(-0.5 + 0.35 * cos(f * 2), 0.5 * sin(f * 3), 0.5 * sin(f * 1.7), 'YXZ'); m.scale.setScalar(e * 0.62); cena.add(m); } fora[`${nome}-cartas`] = deDia(() => foto(cena, reta, k.w, k.h)); }
    { const cena = new THREE.Scene(); for (const [x, h, q] of k.taboas) { const l = [], por = (g, m, a, b = a) => l.push(peca(g, m, a, b)); taboaParada(por, mat4(0, 0, 0), h, { e: 0.8 }); taboaParada(por, mat4(0.13, 0, -0.07, 0, 1, 1, 1, 0.03, -0.1), h * 0.72, { e: 0.66 }); const g = new THREE.Group(); g.add(new THREE.Mesh(juntar(l), mat), new THREE.Mesh(touceira([[0.6 + q, 0.04, 1.15, 0.036, 0.36], [2.7 + q, 0.05, 0.9, 0.036, 0.5], [4.4 + q, 0.05, 1.05, 0.034, 0.44], [5.6 + q, 0.05, 0.7, 0.034, 0.62]], [COR.capimPe, COR.capimPe], [COR.capimPonta, COR.capimVivo], [COR.capimMeio, COR.capimMeio]), mat)); g.position.set(X + x * k.w / k.h, Y - 1.04, Z); g.rotation.z = -x * 0.05; cena.add(g); } fora[`${nome}-frente`] = foto(cena, reta, k.w, k.h); }
  }
  // as beiradas: uma faixa que se repete de lado. O que passa da borda é desenhado de novo do outro lado, então a emenda não aparece
  const P = 160, faixa = (H, monta) => { const cena = new THREE.Scene(), u = H / 1, c = new THREE.OrthographicCamera(0, P / u, 1, 0, 0.1, 50), X = 15, Z = 60, Y = 3; c.position.set(X, Y, Z + 10); c.lookAt(X, Y, Z); monta((g, x, z = 0, e = 1, r = 0) => { for (const d of [-1, 0, 1]) { const o = new THREE.Mesh(g, mat); o.position.set(X + x * P / u + d * P / u, Y - 0.03, Z + z); o.scale.setScalar(e); o.rotation.y = r; cena.add(o); } }); return foto(cena, c, P, H); };
  const capim = [0, 1, 2].map((q) => touceira([[0.6 + q, 0.04, 1.15, 0.06, 0.5], [2.7 + q, 0.05, 0.9, 0.06, 0.7], [4.4 + q, 0.05, 1.05, 0.055, 0.6], [5.6 + q, 0.05, 0.7, 0.055, 0.9]], [COR.capimPe, COR.capimPe], [COR.capimPonta, COR.capimVivo], [COR.capimMeio, COR.capimMeio]));
  fora['beira-grama'] = deDia(() => faixa(18, (poe) => { for (let i = 0; i < 26; i++) poe(capim[i % 3], (i + 0.5) / 26, (i % 2) * -0.5, 0.5 + 0.32 * abs(sin(i * 2.4)), i * 1.7); }));
  fora['beira-taboas'] = deDia(() => faixa(44, (poe) => { for (let i = 0; i < 11; i++) { const l = [], h = 0.45 + 0.42 * abs(sin(i * 2.1 + 0.6)); taboaParada((g, m, a, b = a) => l.push(peca(g, m, a, b)), mat4(0, 0, 0, 0, 1, 1, 1, 0.03, 0.06 * sin(i * 3)), h, { e: 0.5 }); poe(juntar(l), (i + 0.5) / 11, -0.2); } for (let i = 0; i < 18; i++) poe(capim[i % 3], (i + 0.3) / 18, 0.3, 0.3 + 0.2 * abs(sin(i * 1.9)), i); }));
  return fora;
}, [Object.fromEntries(quais.split(',').map((q) => [q, CENAS[q]])), gestos.toString(), QUADROS]);
if (erros.length) console.log('ERROS', erros.slice(0, 4)); await fechar();
const tmp = `${tmpdir()}/abre-${process.pid}`; mkdirSync(tmp); for (const k in fotos) writeFileSync(`${tmp}/${k}.png`, Buffer.from(fotos[k].split(',')[1], 'base64'));
// 16 cores, nada no meio do caminho; a cena achatada junta as camadas na ordem
console.log(execFileSync('python3', ['-', tmp, saida, quais, dirname(fileURLToPath(import.meta.url))], { input: `
import sys, os
sys.dont_write_bytecode = True; sys.path.insert(0, sys.argv[4])
from PIL import Image, ImageChops
from lua_abertura import trocar
LUA = ${JSON.stringify(Object.fromEntries(Object.entries(CENAS).map(([k, v]) => [k, v.lua])))}
pal = [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in '000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa'.split()]
perto = {}
def cor(p):
    if p[3] < 128: return (0, 0, 0, 0)
    q = p[:3]
    if q not in perto: perto[q] = min(pal, key=lambda c: sum((a - b) ** 2 for a, b in zip(c, q))) + (255,)
    return perto[q]
def pontos(i): return [i.getpixel((x, y)) for y in range(i.height) for x in range(i.width)]
tmp, sai, quais = sys.argv[1:4]
for n in ('beira-grama', 'beira-taboas'):
    i = Image.open(f'{tmp}/{n}.png').convert('RGBA'); i.putdata([cor(p) for p in pontos(i)]); a = f'{sai}/{n}.webp'; i.save(a, lossless=True, quality=100, method=6); print(a, i.size, os.path.getsize(a))
# a beira d'água: três ondas que se repetem a cada 32 pontos
onda = [0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 2, 2, 1, 1, 0, 0]; i = Image.new('RGBA', (32, 16))
for x in range(32):
    for y in range(16):
        a, b = 1 + onda[x % 16], 7 + onda[(x + 8) % 16]
        i.putpixel((x, y), (0, 0, 0, 0) if y < a else pal[7] + (255,) if y == a else pal[12] + (255,) if y < b - ((x + y) % 2) else pal[13 if y == b else 1] + (255,))
i.save(f'{sai}/beira-agua.webp', lossless=True, quality=100, method=6)
for n in quais.split(','):
    junto = None
    for c in ('ceu', 'morros', 'cartas', 'sapo', 'frente'):
        i = Image.open(f'{tmp}/{n}-{c}.png').convert('RGBA'); i.putdata([cor(p) for p in pontos(i)])
        if c == 'ceu': trocar(i, *LUA[n])
        junto = i.copy() if junto is None else Image.alpha_composite(junto, i)
        a = f'{sai}/abre-{n}-{c}.webp'; i.save(a, lossless=True, quality=100, method=6); print(a, i.size, os.path.getsize(a))
    # os gestos do sapo da abertura: só o pedaço da camada que muda, numa fila de quadros. O site abre uma janela nesse pedaço e toca a fila por cima
    base = Image.open(f'{tmp}/{n}-sapo.png').convert('RGBA'); base.putdata([cor(p) for p in pontos(base)]); F, cx = {}, None
    for t, q in (('quepe', ${QUADROS.quepe}), ('coaxo', ${QUADROS.coaxo})):
        F[t] = [base]
        for k in range(1, q):
            i = Image.open(f'{tmp}/{n}-{t}-{k}.png').convert('RGBA'); i.putdata([cor(p) for p in pontos(i)]); F[t].append(i); d = ImageChops.difference(i, base); b = Image.merge('RGB', d.split()[:3]).getbbox(); b2 = d.split()[3].getbbox()
            for b in (b, b2):
                if b: cx = b if cx is None else (min(cx[0], b[0]), min(cx[1], b[1]), max(cx[2], b[2]), max(cx[3], b[3]))
    for t in F:
        w, h = cx[2] - cx[0], cx[3] - cx[1]; f = Image.new('RGBA', (w * len(F[t]), h))
        for k, i in enumerate(F[t]): f.paste(i.crop(cx), (k * w, 0))
        a = f'{sai}/abre-{n}-{t}.webp'; f.save(a, lossless=True, quality=100, method=6); print(a, 'janela', cx, f.size, os.path.getsize(a))
    if n == 'largo': junto.convert('RGB').crop((0, 0, 550, 288)).resize((1100, 576), 0).quantize(16).save(f'{sai}/abre-largo.png', optimize=True)   # a prévia das redes sociais
    a = f'{sai}/abre-{n}.webp'; junto.convert('RGB').resize((junto.width * 2, junto.height * 2), 0).save(a, lossless=True, quality=100, method=6); print(a, junto.size, os.path.getsize(a), 'cores', len(junto.getcolors(999)))
` }).toString()); process.exit(0);
