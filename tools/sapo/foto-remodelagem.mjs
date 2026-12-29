// Fotos da remodelagem do Vale (casa do Correio, horizonte, capim, taboas, pote, bacia, entrega, menu), sempre no mesmo quadro:
//   node tools/sapo/foto-remodelagem.mjs <pasta do jogo> <prefixo de saída> [correio,horizonte,capim,taboa,pote,lesma,entrega,menu]
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais0 = 'correio,horizonte,capim,taboa,pote,lesma,entrega,menu'] = process.argv.slice(2);
const quais = quais0.replace(/\bentrega\b/, 'entrega:lesma,entrega:tatu,entrega:tartaruga,entrega:grilos,entrega:coruja');
await Promise.all(quais.split(',').map(async (areaSo) => {
  const [area, so] = areaSo.split(':');
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, tela: { width: 800, height: 450 }, dpr: 2, salvo: area === 'entrega' ? {} : { fase: 'fim', final: true } });
  await p.evaluate((v) => { window.__so = v; }, so);
  const nomes = await p.evaluate(async (area) => {
    const J = __jogo, { sapo, est } = J, M = __motor, T = await import('./js/terreno.js'), A = T.altura;
    window.__foto = (alvo, frente, dist, alto, giro = 0, fov = 40, sapoVisivel = true) => { const a = frente + giro; sapo.corpo.visible = sapoVisivel; M.camera.fov = fov; M.camera.updateProjectionMatrix(); M.camera.position.set(alvo[0] + Math.sin(a) * dist, alvo[1] + alto, alvo[2] + Math.cos(a) * dist); M.camera.lookAt(...alvo); M.camera.updateMatrixWorld(); J.mundo.recorte?.atualizar?.(M.camera); M.moradores?.detalhar?.(M.camera); M.renderer.render(M.cenaAtual(), M.camera); return document.getElementById('tela').toDataURL(); };
    const anda = (n, f) => { window.__pular = true; __quadros(n, (i) => { est.falas = []; est.aviso = null; est.trans = null; f?.(i); }); window.__pular = false; };
    window.__cenas = {}; const C = J.mundo ? null : null, { CORREIO, CASAS } = await import('./js/mundo.js');
    if (area !== 'menu') { est.vidaAlvo = [1, 1, 1, 1, 0]; anda(200); }
    if (area === 'correio') {
      const c = CORREIO, y = A(c.x, c.z), fr = Math.atan2(T.LAGOA.x - c.x, T.LAGOA.z - c.z); sapo.colocar(c.x + Math.sin(fr) * 4.5, c.z + Math.cos(fr) * 4.5); anda(20);
      for (const [n, g, d, h] of [['frente', 0.35, 9, 2.4], ['lado', -0.9, 9, 2.6], ['fundos', 2.7, 10, 3.2]]) __cenas['correio-' + n] = () => __foto([c.x, y + 1.8, c.z], fr, d, h, g);
    } else if (area === 'horizonte') {
      const vs = [['no', -96, -98, 0.78], ['ne', 96, -98, -0.78], ['so', -96, 98, 2.35], ['se', 96, 98, -2.35], ['centro', 0, 0, 0.6]];
      for (const [n, x, z, a] of vs) __cenas['horizonte-' + n] = () => { const px = x * 0.72, pz = z * 0.72; sapo.colocar(px, pz); anda(5); return __foto([px, A(px, pz) + 4, pz], Math.atan2(-x, -z), 12, 4, 0, 60); };
    } else if (area === 'capim') {
      const c = J.mundo.capinzais[6];
      __cenas['capim-parado'] = () => { sapo.colocar(c.x, c.z + c.r + 3); anda(30); return __foto([c.x, A(c.x, c.z) + 0.6, c.z], 0, 6.5, 1.8); };
      __cenas['capim-dentro'] = () => { sapo.colocar(c.x, c.z); anda(12); return __foto([sapo.x, sapo.y + 0.4, sapo.z], 0, 3.2, 1.5); };
      __cenas['capim-rastro'] = () => { for (let i = 0; i < 60; i++) { sapo.colocar(c.x - 2 + i * 0.066, c.z); anda(1); } anda(4); return __foto([sapo.x - 0.8, sapo.y + 0.4, sapo.z], 0, 4, 2.2); };
      __cenas['capim-campo'] = () => { sapo.colocar(c.x + 9, c.z + 9); anda(20); return __foto([sapo.x, sapo.y + 0.4, sapo.z], 0, 4.5, 1.6); };
      __cenas['capim-treino'] = () => { est.fase = 'tutorial'; est.zona = 'patio'; J.patio.cena.add(sapo.corpo); J.patio.reiniciar(); const q = J.patio.capinzais[0]; sapo.colocar(q.x, q.z - 0.3); anda(20); const im = __foto([q.x, sapo.y + 0.4, q.z], 3.14, 5, 2); return im; };
    } else if (area === 'taboa') {
      const L = T.LAGOA, t = J.mundo.taboas?.lista?.reduce((m, q) => (Math.abs(q.z - L.z) < Math.abs(m.z - L.z) ? q : m)), x = t ? t.x : L.x + 9 * L.k, z = t ? t.z : L.z;
      __cenas['taboa-inteira'] = () => { sapo.colocar(x + 3, z); anda(30); return __foto([x, A(x, z) + 1, z], 1.2, 5, 1.0); };
      __cenas['taboa-toque'] = () => { sapo.colocar(x + 0.35, z); anda(25); return __foto([x, A(x, z) + 1, z], 1.2, 3.4, 0.9); };
      __cenas['taboa-paina'] = () => { for (let i = 0; i < 26; i++) { sapo.colocar(x + Math.cos(i * 0.2) * 0.3, z + Math.sin(i * 0.2) * 0.3); anda(1); } return __foto([x, A(x, z) + 1.1, z], 1.2, 2.2, 0.5); };
      __cenas['taboa-pelada'] = () => { for (let i = 0; i < 220; i++) { sapo.colocar(x + Math.cos(i * 0.12) * 0.35, z + Math.sin(i * 0.12) * 0.35); anda(1); } return __foto([x, A(x, z) + 1, z], 1.2, 3.4, 0.9); };
    } else if (area === 'pote') {
      const v = J.mundo.vagalumes[0]; __cenas['pote-apagado'] = () => { sapo.colocar(v.x + 1.2, v.z + 1.2); anda(10); return __foto([v.x, v.y, v.z], 0.4, 2.0, 0.5); };
      __cenas['pote-aceso'] = () => { v.aceso = true; if (v.mApagado) { v.mApagado.visible = false; v.mAceso.visible = true; } anda(60); return __foto([v.x, v.y, v.z], 0.4, 2.0, 0.5); };
      const l = J.mundo.lanternas[0]; __cenas['pote-trilha'] = () => { sapo.colocar(l.x + 1, l.z + 1); anda(5); return __foto([l.x, l.y - 0.2, l.z], 0.4, 2.4, 0.3); };
      __cenas['pote-trilha-noite'] = async () => { const { uniformes } = await import('./js/material.js'); J.clima?.irPara?.(21.5); for (let i = 0; i < 60; i++) { anda(1); uniformes.janelas.value = 1; } J.mundo.atualizar(est.t, 1); return __foto([l.x, l.y - 0.2, l.z], 0.4, 2.4, 0.3); };
      __cenas['pote-longe-noite'] = () => __foto([l.x, l.y - 0.2, l.z], 0.4, 12, 1.2);
      __cenas['pote-bosque'] = () => { const B = M.bosque, L = B.lanternas[0]; for (const q of B.lanternas) q.acesa = true; B.acenderGrande(); for (let i = 0; i < 60; i++) B.atualizar(est.t + i * 0.03, 0.03, sapo); M.camera.position.set(L.x + 2.4, L.y + 0.6, L.z + 3); M.camera.lookAt(L.x, L.y, L.z); M.camera.updateMatrixWorld(); M.renderer.render(B.cena, M.camera); return document.getElementById('tela').toDataURL(); };
      __cenas['pote-grande'] = () => { const B = M.bosque, L = B.grande; M.camera.position.set(L.x + 4, L.y + 1, L.z + 7); M.camera.lookAt(L.x, L.y, L.z); M.camera.updateMatrixWorld(); M.renderer.render(B.cena, M.camera); return document.getElementById('tela').toDataURL(); };
    } else if (area === 'lesma') {
      const n = M.moradores.lista.find((q) => q.arq === 'lesma'); __cenas.lesma = () => { sapo.colocar(n.x + 2.2, n.z + 1.6); anda(80); return __foto([n.x, A(n.x, n.z) + 0.6, n.z], Math.atan2(sapo.x - n.x, sapo.z - n.z), 4, 1.3, 0.4); };
    } else if (area === 'entrega') {
const so = window.__so, L = CASAS.filter((c) => !so || so === c.id), passos = [['vem', 45], ['espera', 130], ['pega1', 25], ['pega2', 45], ['pega3', 45], ['curte', 60], ['le', 60], ['volta', 170]];
      const vista = (c, perto = 5.2) => { const f = c.frente ?? Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z); return __foto([c.caixa.x + Math.cos(f) * 0.6, c.caixa.y + (c.id === 'coruja' ? 1.6 : 0.8), c.caixa.z - Math.sin(f) * 0.6], f, perto, 1.3, 0.35); };
      for (const c of L) for (const [k, n] of passos) __cenas[`entrega-${c.id}-${k}`] = () => { const f = c.frente ?? 0; if (k === 'vem') { sapo.colocar(c.caixa.x + Math.sin(f) * 7, c.caixa.z + Math.cos(f) * 7); } if (k === 'pega1') { sapo.colocar(c.caixa.x + Math.sin(f) * 1.5 - Math.cos(f) * 0.8, c.caixa.z + Math.cos(f) * 1.5 + Math.sin(f) * 0.8); anda(36); } anda(n); return vista(c, k === 'vem' || k === 'volta' ? 7.5 : 4.6); };
    } else if (area === 'menu') {
      est.titulo = true; for (const n of [30, 150, 200, 215, 230, 245, 260, 300]) __cenas['menu-' + n] = () => { window.__pular = true; const d = n - (window.__m ?? 0); __quadros(d - 1); window.__pular = false; __quadros(1); window.__m = n; return document.getElementById('tela').toDataURL(); };
    }
    return Object.keys(__cenas);
  }, area);
  for (const n of nomes) { const im = await p.evaluate((n) => __cenas[n](), n); writeFileSync(`${saida}${n}.png`, Buffer.from(im.split(',')[1], 'base64')); }
  if (erros.length) console.log(area, 'ERROS', erros.slice(0, 5)); await fechar();
}));
