// Indicadores de interação na tela do jogo (com a interface por cima), sempre nos mesmos lugares:
//   node tools/sapo/foto-dicas.mjs <pasta do jogo> <prefixo de saída>
import { abrir } from './bancada.mjs';
const [raiz, saida] = process.argv.slice(2);
await Promise.all(['vale', 'casa', 'bosque'].map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, tela: { width: 844, height: 390 }, dpr: 2, salvo: { fase: 'fim', final: true } });
  const vai = async (nome, fn) => { await p.evaluate(fn); await p.screenshot({ path: `${saida}${nome}.png` }); };
  await p.evaluate(async (area) => { window.__THREE = await import('./vendor/three.module.js').catch(() => import('three'));
    const J = __jogo, { sapo, est, cam } = J; est.vidaAlvo = [1, 1, 1, 1, 0]; est.titulo = false; est.menu = null; est.intro = false;
    document.querySelectorAll('pre, #fps, #painel, #depurar').forEach((e) => { e.style.display = 'none'; });
    window.__vai = (x, z, ax, az, n = 40, y = null) => { sapo.colocar(x, z); if (y !== null) sapo.y = sapo.sy = sapo.chaoY = y; const r = Math.atan2(ax - x, az - z); sapo.rumo = sapo.rumoAlvo = r; cam.yaw = r + Math.PI; cam.pitch = 0.3; cam.alvo.set(x, sapo.y + 0.6, z); __quadros(n, () => { est.falas = []; est.aviso = null; est.trans = null; est.cartao = null; }); };
    __quadros(120, () => { est.falas = []; est.trans = null; est.cartao = null; });
    if (area === 'bosque') J.irBosque(true);
  }, area);
  if (area === 'vale') {
    await vai('dica-vizinho-longe', () => {   // procura um lado livre: câmera sem encostar em nada e vizinho visível
      for (const arq of ['tartaruga', 'grilo', 'lesma', 'tatu']) for (let k = 0; k < 8; k++) {
        const n = __motor.moradores.lista.find((q) => q.arq === arq); n.alvo = n.acao = null; n.espera = 99; n.x = n.lar.x; n.z = n.lar.z; n.calado = 99; n.balao = null;
        const a = k * Math.PI / 4; __vai(n.x + Math.sin(a) * 4.6, n.z + Math.cos(a) * 4.6, n.x, n.z, 8);
        const c = __motor.camera.position, s = __jogo.sapo, rc = new __THREE.Raycaster(), alvo = new __THREE.Vector3(n.x, n.corpo.getWorldPosition(new __THREE.Vector3()).y + n.H * 0.6, n.z), d = alvo.clone().sub(c), L = d.length();
        rc.set(c, d.normalize()); rc.far = L - 1; if (Math.hypot(c.x - s.x, c.z - s.z) < 3.2 || rc.intersectObjects(__motor.cenaAtual().children.filter((o) => o.isMesh && !o.isInstancedMesh), false).length) continue;
        n.calado = -1; __quadros(16, () => { __jogo.est.falas = []; n.calado = -1; }); if (__motor.dica?.()?.icone === 'fala' || !__motor.dica) return; } });
    await vai('dica-correio', () => { const f = Math.atan2(6 + 12, 28 - 23.5); __vai(-12 + Math.sin(f) * 4.2, 23.5 + Math.cos(f) * 4.2, -12, 23.5); });
    await vai('dica-porta', () => { const q = __motor.casa.fora.porta, f = __motor.casa.fora.frente; __vai(q.x + Math.sin(f) * 1.2, q.z + Math.cos(f) * 1.2, q.x, q.z); });
  } else if (area === 'casa') {
    await vai('dica-cama', () => { const J = __jogo, M = __motor; J.est.lar.moveis = [['cama', -2.6, -1.6], ['fogao', -0.8, -2.1], ['armario', 0.6, -2.2], ['estante', 1.8, -2.2], ['mesa', 0.6, 0.2], ['luminaria', -1.2, 0.6]].map(([id, x, z]) => ({ id, x, z, r: 0 })); J.est.dentro = true; M.casa.sala.add(J.sapo.corpo); M.casa.montar(J.est.lar.moveis); __vai(-1.9, 150.9 - 0.9, -2.6, 148); });
    await vai('dica-fogao', () => { __vai(-0.8, 149.2, -0.8, 147); });
    await vai('dica-longe', () => { __vai(1.8, 150.6, 1.8, 147); });
  } else await vai('dica-aranha', () => { const n = __motor.bosque.npcs.aranha; __jogo.est.falas = []; (__jogo.est.c2.bal ??= {}).aranha = { t: 0, texto: null, calado: 0 }; const f = n.g.rotation.y; __vai(n.x + Math.sin(f + 1.1) * 1.5, n.z + Math.cos(f + 1.1) * 1.5, n.x, n.z, 1, n.y0); });
  if (erros.length) console.log('ERROS', area, erros); await fechar();
}));
