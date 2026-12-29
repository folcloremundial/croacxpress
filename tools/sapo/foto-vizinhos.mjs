// Retratos dos vizinhos, móveis e pontos de entrega, sempre no mesmo quadro:
//   node tools/sapo/foto-vizinhos.mjs <pasta do jogo> <prefixo de saída> [vale,bosque,patio,casa] [conversa]
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais = 'vale,bosque,patio,casa', conversa] = process.argv.slice(2);
export const MOVEIS_FOTO = [['cama', -2.6, -1.6, 0], ['fogao', -1.0, -2.1, 0], ['armario', 0.2, -2.2, 0], ['estante', 1.4, -2.2, 0], ['guardaroupa', 2.6, -2.2, 0], ['relogio', 3.4, -2.2, 0], ['poltrona', -2.4, 0.6, 0], ['mesa', 0.1, 0.3, 0], ['banco', 1.2, 0.4, 0], ['luminaria', -1.3, 0.9, 0], ['samambaia', 3.2, 0.2, 0], ['bau', 2.4, 1.2, 0], ['vitrola', -3.2, 1.6, 0], ['banheira', 3.0, -1.0, 1]];
await Promise.all(quais.split(',').map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, tela: { width: 640, height: 480 }, dpr: 2, salvo: area === 'vale' ? { fase: 'fim', final: true } : {} });
  const nomes = await p.evaluate(async ([area, conversa, moveis]) => {
    const J = __jogo, { sapo, est } = J, M = __motor, T = await import('./js/terreno.js');
    window.__foto = (alvo, frente, dist, alto, giro = 0.35, corta = 0) => { const a = frente + giro; sapo.corpo.visible = !corta; M.camera.near = Math.max(0.1, dist * corta); M.camera.fov = 34; M.camera.updateProjectionMatrix(); M.camera.position.set(alvo[0] + Math.sin(a) * dist, alvo[1] + alto, alvo[2] + Math.cos(a) * dist); M.camera.lookAt(...alvo); M.camera.updateMatrixWorld(); J.mundo.recorte?.atualizar?.(M.camera); M.renderer.render(M.cenaAtual(), M.camera); const im = document.getElementById('tela').toDataURL(); M.camera.near = 0.1; return im; };
    const anda = (n) => { window.__pular = true; __quadros(n, () => { est.falas = []; est.aviso = null; est.trans = null; }); window.__pular = false; };
    const olhoAberto = (v) => { for (let i = 0; i < 260 && v && v.pisca > 0.05; i++) anda(1); };   // retrato fora da piscada (jogos antigos não têm `vida`)
    window.__cenas = {};
    if (area === 'vale') {
      est.vidaAlvo = [1, 1, 1, 1, 0]; anda(200);
      for (const n of M.moradores.lista) { if (__cenas[n.arq]) continue; __cenas[n.arq] = () => {
        n.acao = n.alvo = null; n.espera = 99; n.x = n.lar.x; n.z = n.lar.z; const c = J.CASAS.find((q) => q.nome === n.nome), r = Math.atan2(c.caixa.x - n.x, c.caixa.z - n.z);
        sapo.colocar(n.x + Math.sin(r) * 1.5, n.z + Math.cos(r) * 1.5); anda(conversa ? 40 : 90); if (!conversa) olhoAberto(n.vida); const e = Math.max(0.55, n.H, n.r * 1.7); return __foto([n.x, T.altura(n.x, n.z) + n.H * 0.55, n.z], n.rumo, 0.5 + e * 2.0, 0.1 + e * 0.3, n.arq === 'coruja' ? -0.35 : 0.45, 0.45); }; }
      const c = J.CASAS[1]; __cenas.caixa = () => { const r = Math.atan2(c.x - c.caixa.x, c.z - c.caixa.z) + 3.14; sapo.colocar(c.caixa.x + 9, c.caixa.z); anda(5); return __foto([c.caixa.x, c.caixa.y + 1.15, c.caixa.z], r, 3.4, 0.5, 0.7, 0.5); };
      const q = M.casa.fora; __cenas.correio = () => { anda(3); return __foto([-12, T.altura(-12, 23.5) + 1.5, 23.5], Math.atan2(6 + 12, 28 - 23.5), 10, 1.8, 0.35); };
      const l = J.mundo.lanternas[0]; __cenas.lanterna = () => __foto([l.x, l.y - 0.3, l.z], 0, 4, 0.6, 0.4);
      const fr = Math.atan2(18, 4.5) + 0.9, px = -12 + Math.sin(fr) * 3.4, pz = 23.5 + Math.cos(fr) * 3.4; __cenas.placa = () => __foto([px, T.altura(px, pz) + 1.3, pz], fr - 1.2, 4.2, 0.4, 0.2, 0.5);
      __cenas.casinha = () => __foto([-23, q.y + 1.7, 39], q.frente, 11, 1.6, 0.35);
    } else if (area === 'bosque') {
      J.irBosque(true); anda(60);
      for (const [id, n] of Object.entries(M.bosque.npcs)) __cenas[id] = () => {
        const f = n.g.rotation.y; sapo.colocar(n.x + Math.sin(f) * 2, n.z + Math.cos(f) * 2); sapo.y = sapo.sy = n.y0; anda(conversa ? 30 : 4);
        const s = n.pendurado; return __foto([n.x, n.y0 + (s ? -0.75 : id === 'luminho' ? 0.3 : 0.7), n.z], n.g.rotation.y, id === 'luminho' ? 2.0 : 3.0, 0.35, { mariposa: -0.5, aranha: 1.1 }[id] ?? 0.35, { mariposa: 0.62, aranha: 0.62 }[id] ?? 0.5); };
      const c = M.bosque.casas[0]; __cenas.caixaB = () => { anda(3); return __foto([c.caixa.x, c.caixa.y + 0.9, c.caixa.z], Math.atan2(c.casa.x - c.caixa.x, c.casa.z - c.caixa.z), 2.8, 0.5, 0.6, 0.45); };
      const L = M.bosque.lanternas[0]; __cenas.lanternaB = () => __foto([L.x, L.y - 0.3, L.z], 0, 4, 0.6, 0.4);
    } else if (area === 'patio') {
      est.fase = 'tutorial'; est.zona = 'patio'; J.patio.cena.add(sapo.corpo); J.patio.reiniciar(); const c = J.patio.chefe; sapo.colocar(c.x + 0.6, c.z + 2.2); anda(90);
      __cenas.chefe = () => { if (conversa) J.patio.comemorar(); anda(6); return __foto([c.x, c.y + 0.8, c.z], c.g.rotation.y, 3.0, 0.3, 0.35, 0.4); };
    } else {
      est.lar.moveis = moveis.map(([id, x, z, r]) => ({ id, x, z, r })).filter((m) => M.casa.info[m.id]); est.dentro = true; M.casa.sala.add(sapo.corpo); M.casa.montar(est.lar.moveis); const S = T.SALA; sapo.colocar(S.x + 0.4, S.z + 1.9); anda(60);
      __cenas.casa = () => __foto([S.x, 0.9, S.z - 0.6], 0, 9.5, 3.6, 0);
      for (const [n, x] of [['casa-esq', -2.2], ['casa-dir', 2.2]]) __cenas[n] = () => __foto([S.x + x, 0.7, S.z - 0.6], 0, 6, 2.4, x > 0 ? 0.25 : -0.25);
    }
    return Object.keys(__cenas);
  }, [area, conversa, MOVEIS_FOTO]);
  for (const n of nomes) { const im = await p.evaluate((n) => __cenas[n](), n); writeFileSync(`${saida}${n}.png`, Buffer.from(im.split(',')[1], 'base64')); }
  console.log(area, nomes.join(' ')); if (erros.length) console.log('ERROS', erros); await fechar();
}));
