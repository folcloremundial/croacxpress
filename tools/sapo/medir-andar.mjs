// Mede a animação do andar, da curva, da parada e do pulo no quintal de treino (relógio virtual) e, se pedir, tira fotos em sequência:
//   node tools/sapo/medir-andar.mjs <pasta do jogo> [prefixo das fotos]
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, fotos] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: fotos ? { width: 520, height: 400 } : { width: 422, height: 195 }, dpr: 1 });
await p.evaluate(() => {
  const J = __jogo, { sapo, cam, est, controle } = J, C = J.patio.cena; est.fase = 'tutorial'; est.zona = 'patio'; C.add(sapo.corpo);
  const pes = ['BackFootL', 'BackFootR', 'FrontFootL', 'FrontFootR'].map((n) => sapo.corpo.getObjectByName(n)), cab = sapo.corpo.getObjectByName('Head'), V = cam.alvo.clone(), Q = sapo.corpo.quaternion.clone(), t0 = {};
  window.__ini = (x = -400, z = 5, rumo = Math.PI) => { controle.j = null; controle.teclas.clear(); __semear(9); sapo.nadando = false; sapo.estado = 'chao'; sapo.miudo = null; sapo.vx = sapo.vz = sapo.vy = 0; sapo.colocar(x, z); sapo.rumo = sapo.rumoAlvo = rumo; sapo.colocar(x, z); __q(40); };
  // dedo: direção no mundo (rad) e força; a câmera fica presa para o rumo não mudar com ela
  window.__dedo = (rumo, f) => { if (!f) { controle.j = null; return; } controle.j = { id: 99, cx: 60, cy: 60, px: 60 + Math.sin(rumo) * f * 24, py: 60 + Math.cos(rumo) * f * 24 }; };
  window.__q = (n, cada) => __quadros(1 * n, (i) => { est.falas = []; est.trans = null; est.aviso = null; cam.yaw = 0; cada?.(i, foto()); });
  const foto = () => { sapo.corpo.updateMatrixWorld(true); const c = sapo.corpo.position; pes[0].getWorldPosition(V);
    const dir = V.clone().set(0, 0, 1).applyQuaternion(cab.getWorldQuaternion(Q)); cab.userData.r0 ??= null;
    return { x: c.x, y: c.y, z: c.z, r: sapo.corpo.rotation.y, cab: Math.atan2(dir.x, dir.z), rz: sapo.corpo.children[0].rotation.z, rx: sapo.corpo.children[0].rotation.x, ey: sapo.corpo.children[0].scale.y, hy: cab.getWorldPosition(V).y - sapo.chaoY, e: sapo.estado, fis: [sapo.x, sapo.z, sapo.rumo], p: pes.map((o) => { o.getWorldPosition(V); return [V.x, V.y - sapo.chaoY, V.z]; }) }; };
});
const G = await p.evaluate(() => { const o = {}, grava = (n) => { const l = []; __q(n, (i, q) => l.push(q)); return l; };
  for (const [k, f] of [['devagar', 0.2], ['meio', 0.32], ['rápido', 0.4]]) { __ini(); __dedo(Math.PI, f); __q(50); o[k] = grava(150); }
  __ini(); __dedo(Math.PI, 0.4); __q(60); __dedo(Math.PI / 2, 0.4); o.curva = grava(60);
  __ini(); __dedo(Math.PI, 0.4); __q(70); __dedo(0, 0); o.parar = grava(50);
  __ini(); __dedo(Math.PI, 0.8); __q(70); __dedo(0, 0); o['parar do pulinho'] = grava(60);
  __ini(); __jogo.sapo.pular(0, -1, 0.5); o.pulo = grava(60); return o; });
const graus = (a) => +(a * 57.3).toFixed(1), dt = 1 / 60, tab = {};
for (const k of ['devagar', 'meio', 'rápido']) {
  const L = G[k], v = L.slice(1).map((q, i) => Math.hypot(q.x - L[i].x, q.z - L[i].z) / dt), m = v.reduce((a, b) => a + b) / v.length;
  const linha = { 'vel m/s': +m.toFixed(2), 'tremor da vel %': Math.round(100 * Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) / m) };
  for (const [nome, i] of [['trás', 0], ['frente', 2]]) {
    const h = L.map((q) => q.p[i][1]), base = Math.min(...h); let passos = [], ini = null, desl = 0, nd = 0;
    for (let j = 1; j < L.length; j++) { const a = L[j - 1].p[i], b = L[j].p[i], chao = h[j] < base + 0.03 && h[j - 1] < base + 0.03; if (chao) { desl += Math.hypot(b[0] - a[0], b[2] - a[2]); nd++; } if (!chao && ini === null) ini = a; if (chao && ini) { passos.push(Math.hypot(b[0] - ini[0], b[2] - ini[2])); ini = null; } }
    passos = passos.filter((x) => x > 0.02);
    Object.assign(linha, { [`${nome}: passo cm`]: +(100 * passos.reduce((a, b) => a + b, 0) / (passos.length || 1)).toFixed(1), [`${nome}: levanta cm`]: +(100 * (Math.max(...h) - base)).toFixed(1), [`${nome}: passos/s`]: +(passos.length / (L.length * dt)).toFixed(1), [`${nome}: patina cm/s`]: +(100 * desl / Math.max(1, nd) / dt).toFixed(1) });
  }
  linha['ginga °'] = graus(Math.max(...L.map((q) => q.rz)) - Math.min(...L.map((q) => q.rz))); tab[k] = linha;
}
console.table(Object.fromEntries(Object.keys(tab.meio).map((c) => [c, Object.fromEntries(Object.keys(tab).map((k) => [k, tab[k][c]]))])));
const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), C = G.curva, r0 = C[0].r, off = dif(C[0].cab, C[0].r);
console.log('curva de 90° (a cada 0,05 s): corpo virou', C.filter((_, i) => i % 3 === 0).slice(0, 14).map((q) => Math.abs(graus(dif(q.r, r0)))).join(' '), '\n  cabeça à frente do corpo', C.filter((_, i) => i % 3 === 0).slice(0, 14).map((q) => graus(dif(q.cab, q.r) - off)).join(' '), '\n  tombo', C.filter((_, i) => i % 3 === 0).slice(0, 14).map((q) => graus(q.rz)).join(' '));
for (const k of ['parar', 'parar do pulinho', 'pulo']) { const L = G[k]; let vp = 0, ac = 0; for (let j = 2; j < L.length; j++) { vp = Math.max(vp, ...L[j].p.map((b, i) => Math.hypot(...b.map((c, n) => c - L[j - 1].p[i][n])) / dt)); ac = Math.max(ac, Math.abs(L[j].rx - 2 * L[j - 1].rx + L[j - 2].rx) / dt / dt); }
  console.log(`${k}: pata mais rápida ${vp.toFixed(2)} m/s, tranco do tronco ${ac.toFixed(0)} rad/s², altura do corpo ${Math.min(...L.map((q) => q.ey)).toFixed(2)}–${Math.max(...L.map((q) => q.ey)).toFixed(2)}`); }
{ const L = G.pulo.filter((q) => q.e === 'agacha'), h0 = G.pulo[0].hy; console.log(`antecipação do pulo: ${L.length} quadros, cabeça desce ${(100 * (h0 - Math.min(...L.map((q) => q.hy)))).toFixed(1)} cm, corpo amassa até ${Math.round(100 * Math.min(...L.map((q) => q.ey)))}%`); }
for (const k in G) console.log(`${k}: desenho a no máximo ${(100 * Math.max(...G[k].map((q) => Math.hypot(q.x - q.fis[0], q.z - q.fis[1])))).toFixed(1)} cm da física`);
if (process.env.BRUTO) writeFileSync(process.env.BRUTO, JSON.stringify(G));
if (fotos) for (const [nome, ang, dedo, n0, passo] of [['lado', Math.PI / 2, 0.42, 60, 4], ['frente', 0.5, 0.42, 60, 4], ['curva', 0.35, 0.42, 60, 4], ['parar', 1.2, 0.42, 66, 4], ['pulo', 1.2, 0, 0, 2]]) {
  const im = await p.evaluate(async ([nome, ang, dedo, n0, passo]) => {
    const { camera, renderer, cenaAtual } = __motor, s = __jogo.sapo, out = document.createElement('canvas'); out.width = 4 * 420; out.height = 3 * 300; const g = out.getContext('2d');
    __ini(); if (dedo) __dedo(Math.PI, dedo); if (n0) __q(n0);
    if (nome === 'curva') __dedo(Math.PI / 2, dedo); if (nome === 'parar') __dedo(0, 0); if (nome === 'pulo') s.pular(0, -1, 0.5);
    const tela = document.getElementById('tela');
    for (let i = 0; i < 12; i++) { __q(passo - 1); window.__desenhar = true; __q(1);
      const c = s.corpo.position, a = Math.PI + ang; camera.position.set(c.x + Math.sin(a) * 1.7, c.y + 0.75, c.z + Math.cos(a) * 1.7); camera.lookAt(c.x, c.y + 0.2, c.z); camera.updateMatrixWorld(); renderer.setRenderTarget(null); renderer.render(cenaAtual(), camera);
      const k = tela.width / tela.clientWidth, w = tela.width * 0.8, h = w * 300 / 420; g.drawImage(tela, (tela.width - w) / 2, (tela.height - h) / 2, w, h, (i % 4) * 420, Math.floor(i / 4) * 300, 418, 298); window.__desenhar = false; }
    return out.toDataURL();
  }, [nome, ang, dedo, n0, passo]);
  writeFileSync(`${fotos}${nome}.png`, Buffer.from(im.split(',')[1], 'base64'));
}
if (erros.length) console.log('ERROS', erros); await fechar();
