// Confere os indicadores de interação e a reação dos vizinhos: node tools/sapo/testar-interacoes.mjs [pasta do jogo]
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo'; let falhas = 0; const ok = (n, v, extra = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, extra); };
await Promise.all((process.argv[3]?.split(',') ?? ['vale0', 'vale1', 'vale2', 'casa', 'bosque']).map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 422, height: 195 }, dpr: 1, salvo: { fase: 'fim', final: true } });
  const r = await p.evaluate((area) => {
    const J = __jogo, M = __motor, { sapo, est, cam } = J, R = []; est.titulo = false; est.menu = null; est.intro = false;
    const limpa = () => { est.falas = []; est.trans = null; est.cartao = null; est.aviso = null; };
    const vai = (x, z, ax, az, n = 30, y = null) => { sapo.colocar(x, z); if (y !== null) sapo.y = sapo.sy = sapo.chaoY = y; const f = Math.atan2(ax - x, az - z); sapo.rumo = sapo.rumoAlvo = f; cam.yaw = f + Math.PI; cam.alvo.set(x, sapo.y + 0.6, z); __quadros(n, limpa); };
    __quadros(30, limpa);
    if (area.startsWith('vale')) {   // dois vizinhos por página
      for (const n of M.moradores.lista.filter((q) => q.fala).filter((_, i) => i % 3 === +area[4])) {
        n.alvo = n.acao = null; n.espera = 99; n.x = n.lar.x; n.z = n.lar.z; n.balao = null;
        const c = J.CASAS.find((q) => q.nome === n.nome), a = Math.atan2(c.caixa.x - n.x, c.caixa.z - n.z), em = (d) => { n.calado = -1; vai(n.x + Math.sin(a) * d, n.z + Math.cos(a) * d, n.x, n.z, 25); n.calado = d > 4 ? -1 : 0; return M.dica(); };
        const longe = em(5.5); R.push([`${n.nome} a 5,5 m`, !!longe, longe ? JSON.stringify({ icone: longe.icone, perto: longe.perto }) : JSON.stringify({ balao: n.balao, calado: n.calado, y: J.cam.pos ?? null })]);
        vai(n.x + Math.sin(a) * 2, n.z + Math.cos(a) * 2, n.x, n.z, 20); R.push([`${n.nome} fala de perto`, !!n.balao, n.balao]); R.push([`${n.nome}: marca some enquanto fala`, M.dica()?.icone !== 'fala']);
        let boca = 0, pula = 0, pisca = 0; M.entregar({ ...c, entregue: false, presente: null }); __quadros(90, () => { boca = Math.max(boca, (n.pose?.boca ?? n.u.boca.value)); pisca = Math.max(pisca, (n.pose?.pisca ?? n.u.pisca.value)); pula = Math.max(pula, n.corpo.position.y); });
        const chao = n.corpo.position.y; R.push([`${n.nome} comemora a carta`, boca > 0.4 && pisca > 0.5, `boca ${boca.toFixed(2)} olhos ${pisca.toFixed(2)}`]); limpa();
      }
      if (area === 'vale2') { const q = M.casa.fora.porta, f = M.casa.fora.frente; vai(q.x + Math.sin(f) * 4, q.z + Math.cos(f) * 4, q.x, q.z, 30); let d = M.dica(); R.push(['porta de casa de longe: ponto', d?.icone === 'casa' && !d.perto, JSON.stringify(d)]); vai(q.x + Math.sin(f), q.z + Math.cos(f), q.x, q.z, 4); d = M.dica(); R.push(['porta de casa de perto: balão', d?.icone === 'casa' && d.perto && M.acoes().some((a) => a.rot === 'ENTRAR')]);
      est.falas = ['CARTEIRO: OI']; R.push(['some durante a conversa', M.dica() === null]); limpa(); est.titulo = true; R.push(['some na tela de título', M.dica() === null]); }
    } else if (area === 'casa') {
      est.dentro = true; M.casa.sala.add(sapo.corpo);
      for (const id of Object.keys(M.casa.info).filter((i) => M.casa.info[i].grupo === 'movel')) {
        est.lar.moveis = [{ id, x: 0, z: 0, r: 0 }]; M.casa.montar(est.lar.moveis); const s = M.casa.pegada(id)[1] / 2;
        vai(0, 150 + s + 1.4, 0, 150, 3); const l = M.dica(); vai(0, 150 + s + 0.5, 0, 150, 3); const d = M.dica(), a = M.acoes()[0];
        R.push([`móvel ${id}`, id === 'tapete' ? !d : !!l && !l.perto && !!d?.perto && d.icone === a?.icone, a?.rot ?? '']);
      }
    } else {
      J.irBosque(true); __quadros(10, limpa);
      for (const [id, n] of Object.entries(M.bosque.npcs)) { (est.c2.bal ??= {})[id] = { t: 0, texto: null, calado: 0 }; const f = n.g.rotation.y, y = n.pendurado ? n.y0 - 1 : n.y0; vai(n.x + Math.sin(f) * 1.6, n.z + Math.cos(f) * 1.6, n.x, n.z, 3, y); est.c2.bal[id] = { t: 0, texto: null, calado: 0 }; const a = M.bosque.npcs[id].vida; sapo.y = y; let boca = 0; a.festejar(2); __quadros(60, () => { limpa(); boca = Math.max(boca, a.boca); }); R.push([`${n.nome} reage`, boca > 0.5, `boca ${boca.toFixed(2)}`]); }
    }
    return R;
  }, area);
  for (const [n, v, e] of r) ok(n, v, e ?? ''); ok(`${area}: sem erros no console`, !erros.length, erros.join(' ').slice(0, 300)); await fechar();
}));
console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
