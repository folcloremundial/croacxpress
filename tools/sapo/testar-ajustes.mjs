// Asas das skins fechadas no chão, cambalhota no ritmo do pulo e o balão da festa dos grilos com contexto.
//   node tools/sapo/testar-ajustes.mjs [pasta] [asas|giro|balao] (sem parte: as três ao mesmo tempo)   FOTOS=pasta
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', so] = process.argv.slice(2), F = process.env.FOTOS; let ruim = 0;
const abre = async (salvo) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo: { fase: 'fim', final: true, tutFeito: 2, moedas: 5, vistos: { vale: true, casaDica: true, dicaSelo: true, rolou: 9, casa: true }, dia: 3, ...salvo } });
  await p.evaluate(() => { const J = window.J = __jogo; J.irParaJogo?.(); __quadros(300); window.anda = (n, f) => { for (let k = 0; k < n; k++) { __quadros(1); if (!window.FALAS) J.est.falas = []; f?.(k); } }; window.tecla = (k, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { code: k, key: k === 'Space' ? ' ' : k })); J.clima.irParaHora(11); });
  return { p, ok: (n, v, x) => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, JSON.stringify(x ?? '')); }, fim: async (ok, n) => { ok(`${n}: sem erros`, !erros.length, erros.slice(0, 2)); await fechar(); },
    foto: async (n) => { if (!F) return; await p.evaluate(() => { window.__desenhar = true; __quadros(1); window.__desenhar = false; }); await p.screenshot({ path: `${F}/${n}.png` }); } };
};
const PARTES = {
  async asas() {
    const b = await abre({ skins: { dragao: 'moedas' } });
    const r = await b.p.evaluate(() => { const D = J.divertido, e = () => D.especiais.estado('dragao')?.abre ?? 0; D.vestir('dragao'); J.sapo.colocar(2, 48); anda(30); let ar = 0, chao = 0, pousos = 0, voou = false;
      for (let v = 0; v < 3; v++) { tecla('Space', 1); anda(4); tecla('Space', 0); anda(110, () => { if (J.sapo.estado === 'ar') { voou = true; ar = Math.max(ar, e()); } else if (voou) { chao = Math.max(chao, e()); if (J.sapo.estado === 'pouso') pousos++; } }); voou = false; }
      let parado = 0; anda(60 * 40, () => { parado = Math.max(parado, e()); }); tecla('KeyW', 1); let andando = 0; anda(120, () => { if (J.sapo.estado !== 'ar') andando = Math.max(andando, e()); }); tecla('KeyW', 0); return { ar, chao, pousos, parado, andando }; });
    b.ok('abrem no pulo', r.ar > 0.6, r); b.ok('no primeiro quadro do pouso já estão fechadas', r.chao === 0 && r.pousos > 0, r); b.ok('40 s parado e andando: nunca abrem no chão', !r.parado && !r.andando, r);
    if (F) for (const [n, k] of [['asas-ar', 0], ['asas-chao', 1]]) { await b.p.evaluate((k) => { J.sapo.colocar(2, 48); anda(40); tecla('Space', 1); anda(4); tecla('Space', 0); if (!k) anda(26); else { let v = false; for (let i = 0; i < 200; i++) { anda(1); if (J.sapo.estado === 'ar') v = true; else if (v) break; } } }, k); await b.foto(n); }
    await b.fim(b.ok, 'asas');
  },
  async giro() {
    const b = await abre({});
    for (const alto of [5.2, 7, 9, 14]) { const r = await b.p.evaluate((alto) => { const s = J.sapo, P = []; s.colocar(2, 48); anda(20); const y0 = s.y; s.y = y0 + alto; s.yTopo = s.y; s.estado = 'ar'; s.alto = true; s.vy = 2.5; s.vy0 = 5; s.t = 0.2; s.miudo = null; let ant = 0, sq = 0, bola = 0, fimAr = null, salto = 0, contato = null;
        anda(1); s.pular(0, 1, 0.3); const rolou = s.rola > 0; anda(200, () => { const g = s.pivoGiro?.() ?? s.giroAr ?? 0; if (s.estado === 'ar') { P.push(+g.toFixed(2)); salto = Math.max(salto, Math.abs(g - ant)); ant = g; if (s.bola) bola++; fimAr = { g: +(g / 6.2832).toFixed(3), voltas: s.voltas, u: +s.giroU.toFixed(3), bola: s.bola }; } else { contato ??= s.giroResto ?? 0; sq = Math.max(sq, s.sq); } }); return { rolou, quadros: P.length, salto: +salto.toFixed(2), bola, fimAr, resto: contato, squash: +sq.toFixed(3), comeco: P.slice(0, 4), tonto: s.tonto > 0 }; }, alto);
      b.ok(`queda de ${alto} m: gira, começa devagar`, r.rolou && r.comeco[2] < 0.3, r.comeco); b.ok(`queda de ${alto} m: chega ao chão alinhado e fora da bolinha`, r.fimAr.u > 0.97 && !r.fimAr.bola && Math.abs(r.resto) < 0.15, r); b.ok(`queda de ${alto} m: sem tranco e com amasso no pouso`, r.salto < 0.45 && r.squash > 0.12 && !r.tonto, [r.salto, r.squash]); }
    if (F) { await b.p.evaluate(() => { const s = J.sapo; s.colocar(2, 48); anda(30); s.y += 5; s.yTopo = s.y; s.estado = 'ar'; s.alto = true; s.vy = 2.5; s.vy0 = 5; s.t = 0.2; s.miudo = null; J.cam.yaw += 1.2; anda(1); s.pular(0, 1, 0.3); }); for (let k = 0; k < 12; k++) { await b.p.evaluate(() => anda(6)); await b.foto(`giro-${String(k).padStart(2, '0')}`); } }
    await b.fim(b.ok, 'giro');
  },
  async balao() {
    const b = await abre({ entregues: ['grilos', 'lesma', 'tatu', 'tartaruga', 'coruja'] });
    const r = await b.p.evaluate(() => { const o = [], s = J.sapo, G = J.CASAS.find((c) => c.id === 'grilos'), tenta = (x, z, conhece) => { G.entregue = conhece; s.colocar(x, z); anda(8); const foi = J.eventos.forcar('balao'), e = foi ? J.eventos.ativo : null, m = J.eventos.marca(); const q = e && { d: +Math.hypot(e.x - s.x, e.z - s.z).toFixed(1), alto: +(e.y - J.altura(e.x, e.z)).toFixed(1), festa: +Math.hypot(e.x - G.x, e.z - G.z).toFixed(1), marca: m?.nome }; return [x, z, conhece, q]; };
      o.push(tenta(-10, 63, true), tenta(-58, 20, true), tenta(30, 10, false)); J.eventos.forcar('nada'); for (const [x, z] of [[46, -30], [30, -40], [60, -60], [38, -10], [20, -45], [52, -36]]) o.push(tenta(x, z, false)); for (const [x, z] of [[20, 10], [40, 15], [0, -10]]) o.push(tenta(x, z, true)); return o; });
    b.ok('longe dos grilos não acontece', !r[0][3] && !r[1][3] && !r[2][3], r.slice(0, 3)); const V = r.slice(3).filter((q) => q[3]); b.ok('perto deles, ou no campo para quem já os conhece, acontece', V.length >= 7, r.slice(3)); b.ok('nasce sempre a 16 m ou mais, no ar, com a seta', V.every((q) => q[3].d >= 16 && q[3].d <= 27 && q[3].alto > 0.5 && q[3].marca === 'BALÃO DA FESTA'));
    const j = await b.p.evaluate(() => { const s = J.sapo, G = J.CASAS.find((c) => c.id === 'grilos'); G.entregue = true; delete J.est.vistos.balaoFesta; s.colocar(46, -24); anda(8); window.FALAS = 1; J.est.falas = []; J.eventos.forcar('balao'); const f = [...J.est.falas]; J.est.falas = []; window.FALAS = 0; const e = J.eventos.ativo; J.cam.yaw = Math.atan2(e.x - s.x, e.z - s.z) + Math.PI; anda(20); return f; }); b.ok('na primeira vez os grilos explicam', /BALÃO DA NOSSA FESTA/.test(j.join()), j); await b.foto('balao-longe'); await b.p.evaluate(() => { J.cam.yaw += 2.4; anda(20); }); await b.foto('balao-costas');
    const t = await b.p.evaluate(() => { const s = J.sapo, e = J.eventos.ativo; let k = 0; tecla('KeyW', 1); while (J.eventos.ativo && k++ < 1500) { J.cam.yaw = Math.atan2(e.x - s.x, e.z - s.z) + Math.PI; const d = Math.hypot(e.x - s.x, e.z - s.z); if (d < 1.4 && k % 40 === 0) { tecla('Space', 1); anda(3); tecla('Space', 0); } anda(1); } tecla('KeyW', 0); return { s: +(k / 60).toFixed(1), t: +e.t.toFixed(1), d: +Math.hypot(e.x - s.x, e.z - s.z).toFixed(1), marca: J.eventos.marca() }; }); b.ok('dá para alcançar e estourar a tempo; a seta volta ao normal', t.t < 42 && t.d < 2 && !t.marca, t);
    await b.fim(b.ok, 'balao');
  },
};
if (so) await PARTES[so](); else await Promise.all(Object.values(PARTES).map((f) => f())); console.log(ruim ? `${ruim} FALHAS` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
