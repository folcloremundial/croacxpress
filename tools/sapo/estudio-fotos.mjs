// Estúdio das fotos de divulgação: abre o jogo de verdade num mapa e fotografa só o canvas do 3D (#tela), sem botões, textos nem analógico.
// A câmera é livre: a do jogo é trocada só na hora do desenho. Nada em sapo/ muda.
import { readFile, writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
/** zona: vale | bosque | ninho | lago. tela e nitidez: a grade do pixel (canvas = tela / fator) */
export async function estudio(zona, { tela = { width: 1920, height: 1080 }, fator = 3, save = '11-lago-coroado', mais = {}, local = 'cais', antes = null } = {}) {
  const salvo = { ...JSON.parse(await readFile(new URL(`./saves-antigos/${save}.json`, import.meta.url), 'utf8')), ...mais };
  const b = await abrir('sapo', { virtual: true, desenhar: false, dpr: 1, tela, salvo, opcoes: { grafico: 3, graficoAuto: false }, antes }), { p } = b;
  await p.evaluate(async ([zona, local, fator]) => {
    { const p0 = performance.now(), d0 = Date.now(); Date.now = () => d0 + performance.now() - p0; }
    const J = window.J = __jogo, S = window.S = J.sapo; window.espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); J.est.falas.length = 0; J.est.aviso = null; } }; J.irParaJogo?.(); anda(60); for (let k = 0; k < 600 && J.est.trans; k++) anda(1);
    if (zona === 'ninho') await J.entrarNoNinho(structuredClone(J.est.c5), 0); if (zona === 'lago') await J.entrarNoLago(structuredClone(J.est.c6), local); if (zona === 'bosque') J.irBosque(true); if (zona === 'vale' && J.est.zona !== 'vale') J.irVale(true);
    for (let k = 0; k < 9000 && (J.est.zona !== zona || J.est.trans || J.est.montando); k++) { anda(1); await espera(); } anda(60);
    window.THREE = await import(new URL('vendor/three/build/three.module.js', location.href).href); window.C = null; const r = J.renderer, f0 = r.render.bind(r);
    r.render = (cn, cam) => { if (!C || cam !== J.camera) return f0(cn, cam); const G = [cam.position.clone(), cam.quaternion.clone(), cam.fov, cam.up.clone()]; cam.position.set(...C.de); cam.up.set(Math.sin(C.gira ?? 0), Math.cos(C.gira ?? 0), 0); cam.lookAt(...C.para); cam.fov = C.fov ?? 45; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); C.antes?.(cn, cam); f0(cn, cam); cam.position.copy(G[0]); cam.quaternion.copy(G[1]); cam.fov = G[2]; cam.up.copy(G[3]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
    J.tela.nitidez = 99; const T = J.tela, w = document.documentElement.clientWidth, h = document.documentElement.clientHeight, m = Math.min(w, h), ft = Math.max(1, Math.round(m / 230)); T.nitidez = ft / fator; T.ajustar();
    window.ev = (t, k) => dispatchEvent(new KeyboardEvent(t, { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); window.tecla = (k, v) => ev(v ? 'keydown' : 'keyup', k);
    window.poe = (x, y, z, rumo) => { S.colocar(x, z, y); S.vx = S.vz = 0; S.rumo = S.rumoAlvo = rumo; J.cam.yaw = rumo + Math.PI; J.cam.alvo.set(x, y + 0.6, z); S.stamina = 100; anda(12); };
  }, [zona, local, fator]);
  /** fotografa; cam: { de, para, fov, gira } em metros do mundo. escala: quantas vezes cada pixel aparece no arquivo */
  b.foto = async (arq, cam) => { const d = await p.evaluate((cam) => { if (cam) C = cam; window.__desenhar = true; __gl.tri = __gl.des = 0; __quadros(2); const u = document.getElementById('tela').toDataURL(); window.__desenhar = false; return [u, J.tela.larg3, J.tela.alt3, __gl.tri | 0]; }, cam ?? null); await writeFile(arq, Buffer.from(d[0].split(',')[1], 'base64')); return d.slice(1); };
  b.roda = (f, x) => p.evaluate(`(async (x) => { return await (${f})(x); })(${JSON.stringify(x ?? null)})`);
  return b;
}
