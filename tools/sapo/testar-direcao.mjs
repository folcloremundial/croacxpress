// Testa a direção por pistas (js/pistas.js, js/bussola.js): o robô joga usando só o que a tela mostra (a agulha da bússola e, perto do rio, o vaga-lume guia).
// uso: node tools/sapo/testar-direcao.mjs [pasta] [cap1|cap2|facil|regras|misterios]   (sem parte: todas; as partes são independentes e podem rodar ao mesmo tempo)
import { resolve } from 'node:path';
import { abrir } from './bancada.mjs';
const [pasta = '.', so] = process.argv.slice(2), CEU = { h: 10, d: 2, c: 'limpo', r: 900 }; let falhas = 0;
const confere = (nome, ok, d = '') => { if (!ok) falhas++; console.log(ok ? 'ok    ' : 'FALHOU', nome, d); };
async function jogo(salvo = {}, opcoes = {}) {
  const b = await abrir(resolve(pasta), { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, toque: true, salvo: { ceu: CEU, ...salvo }, opcoes: { grafico: 1, graficoAuto: false, ...opcoes } });
  await b.p.evaluate(() => {
    const J = __jogo, e = J.est, s = J.sapo, R = (window.__r = { erros: [], ditas: [] });
    R.anda = (n = 1) => { for (let k = 0; k < n; k++) { try { __quadros(1); } catch (x) { if (R.erros.length < 4) R.erros.push(x.message); } if (e.falas.length) { for (const f of e.falas) R.ditas.push(f.texto ?? f); e.falas = []; } } };
    R.tecla = (code, desce) => window.dispatchEvent(new KeyboardEvent(desce ? 'keydown' : 'keyup', { code, bubbles: true }));
    R.aperta = (c, n = 4) => { R.tecla(c, true); R.anda(n); R.tecla(c, false); R.anda(2); };
    R.coloca = (x, z, y) => { s.colocar(x, z, y); R.anda(6); };
    /** segue a tela até chegou(): vira para onde o envelope aponta; com o vaga-lume aceso, vai atrás dele; se travar, pula e contorna. Devolve os segundos, ou -1 */
    R.segue = (chegou, max = 150) => {
      let lado = 0, antes = { x: s.x, z: s.z }, sinal = 1; R.tecla('KeyW', true); let k = 0;
      for (; k < max * 60 && !chegou(); k++) {
        const b = J.pistas.bussola(J.alvoAgora()), G = J.pistas.guia; if (!b?.alvo) { R.anda(1); continue; } if (k % 600 === 5) J.pistas.dica();
        const az = G.on > 0 && Math.hypot(G.x - s.x, G.z - s.z) > 0.8 ? Math.atan2(G.x - s.x, -(G.z - s.z)) : b.alvo.az, q = az + lado; J.cam.yaw = Math.atan2(-Math.sin(q), Math.cos(q)); R.anda(1);
        if (k % 45 === 44) { const d = Math.hypot(s.x - antes.x, s.z - antes.z); if (d < 1) { lado = sinal * 1.25; sinal = -sinal; R.aperta('Space', 6); } else if (k % 90 === 89) lado = 0; antes = { x: s.x, z: s.z }; }
      }
      R.tecla('KeyW', false); R.anda(4); return chegou() ? Math.round(k / 60) : -1;
    };
  });
  return b;
}
const fim = async (b, nome) => { const e = [...(await b.p.evaluate(() => __r.erros)), ...b.erros]; confere(`${nome}: sem erro no console`, !e.length, e.slice(0, 3).join(' | ')); await b.fechar(); };
const PARTES = {
  async cap1() {
    const b = await jogo(), r = await b.p.evaluate(() => {
      const J = __jogo, R = __r, out = []; R.anda(30); const vis = []; for (let n = 0; n < 5; n++) { const a = J.alvoAgora(); if (!a) break; const c = J.CASAS.find((q) => q.nome === a.nome), b = J.pistas.bussola(a); vis.push(!!b?.alvo?.carta); const t = R.segue(() => c.entregue); out.push([a.nome, t]); if (t < 0) { out.at(-1).push(`parou em ${J.sapo.x.toFixed(0)}, ${J.sapo.z.toFixed(0)}`); break; } R.anda(90); }
      return { out, vis, n: J.CASAS.filter((c) => c.entregue).length, fase: J.est.fase, ditas: R.ditas.filter((x) => /A CARTA D/.test(x)).length };
    });
    confere('capítulo 1: as 5 cartas entregues andando, só com a bússola e o vaga-lume', r.n === 5, r.out.map((o) => `${o[0]} ${o[1]} s ${o[2] ?? ''}`).join(', ')); confere('o envelope aparece na bússola em todas', r.vis.length === 5 && r.vis.every(Boolean)); confere('o morador conta o endereço da próxima', r.ditas >= 4, `${r.ditas} endereços`); await fim(b, 'cap1');
  },
  async cap2() {
    const b = await jogo({ final: true, vidaVale: [1, 1, 1, 1], fase: 'fim', c2: { fase: 'chegou' } }), r = await b.p.evaluate(() => {
      const J = __jogo, R = __r, e = J.est, M = __motor.bosque, out = []; J.irBosque(true); R.anda(60); const tL = R.segue(() => e.c2.fase === 'tarefas', 60); out.push(['LUMINHO', tL]);
      // tudo no dedo, sem colocar o sapo em lugar nenhum: anda pela bússola até o pé da árvore, agarra o tronco, sobe com o fôlego de sempre,
      // pisa na copa e acha a caixa. Depois sai andando pela beirada da copa e começa a próxima do chão
      const s = J.sapo, chao = () => J.bosque.altura?.(s.x, s.z) ?? 0, perto = (o) => Math.hypot(s.x - o.x, s.z - o.z), olha = (o) => { const q = Math.atan2(o.x - s.x, -(o.z - s.z)); J.cam.yaw = Math.atan2(-Math.sin(q), Math.cos(q)); };
      for (let n = 0; n < 3; n++) {
        const a = J.alvoAgora(); if (!a) break; const c = M.casas.find((q) => q.nome === a.nome), T = Object.values(M.arvores).reduce((m, q) => (Math.hypot(q.x - c.caixa.x, q.z - c.caixa.z) < Math.hypot(m.x - c.caixa.x, m.z - c.caixa.z) ? q : m)), o = { nome: a.nome }; out.push(o);
        R.tecla('KeyW', true); let k = 0; for (; k < 900 && (s.y > 3 || s.estado !== 'chao'); k++) { if (k % 120 === 0) J.cam.yaw += k ? 1.1 : 0; R.anda(1); } R.tecla('KeyW', false); R.anda(60); o.saiDe = +s.y.toFixed(1); o.alto = J.pistas.bussola(J.alvoAgora())?.alvo?.alto;
        o.anda = R.segue(() => s.estado === 'escala' || perto(T) < T.r + 1.6, 90); if (o.anda < 0) { o.parou = [s.x, s.y, s.z].map((v) => +v.toFixed(1)); break; }
        R.tecla('KeyW', true); for (k = 0; k < 1500 && s.estado !== 'escala'; k++) { olha(T); R.anda(1); } o.agarrou = s.estado === 'escala'; o.de = +s.y.toFixed(1); let min = s.stamina; for (k = 0; k < 1500 && !(s.estado === 'chao' && s.y > o.de + 5); k++) { olha(T); R.anda(1); min = Math.min(min, s.stamina); } R.tecla('KeyW', false); R.anda(10); o.ate = +s.y.toFixed(1); o.subiu = +(k / 60).toFixed(1); o.folego = Math.round(min);
        o.caixa = R.segue(() => c.entregue, 40); R.anda(80); o.entregue = !!c.entregue; if (!c.entregue) break;
      }
      return { out, n: M.casas.filter((c) => c.entregue).length };
    });
    confere('capítulo 2: acha o Luminho pela bússola', r.out[0][1] >= 0, `${r.out[0][1]} s`); const S = r.out.slice(1); confere('capítulo 2: as 3 cartas entregues sem seta, sem colocar o sapo em lugar nenhum', r.n === 3, JSON.stringify(S)); confere('capítulo 2: cada árvore é subida do chão até a copa pelo tronco', S.length === 3 && S.every((o) => o.saiDe < 3 && o.de < 3 && o.agarrou && o.ate > o.de + 5)); confere('a bússola avisa que a casa é no alto', S.every((o) => o.alto === 1)); await fim(b, 'cap2');
  },
  async facil() {
    const b = await jogo({}, { facil: true }), r = await b.p.evaluate(() => {
      const J = __jogo, R = __r, e = J.est; R.anda(30); const a = J.alvoAgora(), perto = J.CASAS.filter((c) => !c.entregue).reduce((m, c) => (!m || Math.hypot(c.caixa.x - J.sapo.x, c.caixa.z - J.sapo.z) < Math.hypot(m.caixa.x - J.sapo.x, m.caixa.z - J.sapo.z) ? c : m), null), o = { seta: J.naTela().includes('destino'), luz: J.feixeAceso(), bussola: J.naTela().includes('bussola'), perto: perto.nome === a.nome, dica: J.pistas.podeDica(), carta: J.bolsa().some((q) => q.rot === 'A CARTA DA VEZ') }; for (const c of J.CASAS) { R.coloca(c.caixa.x + 0.8, c.caixa.z + 0.8); R.anda(120); } o.n = J.CASAS.filter((c) => c.entregue).length; o.fala = R.ditas.some((x) => /PASSE A PONTE|A CARTA D/.test(x)); return o;
    });
    confere('modo fácil: seta e luz voltam, sem bússola', r.seta && r.luz && !r.bussola, JSON.stringify(r)); confere('modo fácil: aponta a casa mais perto, como antes', r.perto && !r.dica); confere('modo fácil: as 5 entregas, sem falas novas', r.n === 5 && !r.fala); await fim(b, 'facil');
  },
  async regras() {
    const b = await jogo(), r = await b.p.evaluate(async () => {
      const J = __jogo, R = __r, e = J.est, X = J.pistas, D = await import('./js/pistas-dados.js'), o = {}; R.anda(30); const B = () => X.bussola(J.alvoAgora()), larg = (id) => B().mist.find((m) => m.id === id)?.larg;
      o.semSeta = !J.naTela().includes('destino') && !J.feixeAceso() && J.naTela().includes('bussola'); J.sapo.colocar(-30, -35); o.nadaAntes = B().mist.length === 0; X.achar('porta', 0); const a = larg('porta'); X.achar('porta', 1); const c = larg('porta'); J.sapo.colocar(-50.5, -52); const d = larg('porta'); o.estreita = [a, c, d]; o.ok = a > c && d === 0;
      X.achar('farol', 0); X.achar('poco', 0); X.achar('antigo', 1); o.max = B().mist.length; X.fixar('farol'); o.fixo = B().mist.some((m) => m.id === 'farol' && m.fixo); X.resolver('farol'); R.anda(120); o.some = !B().mist.some((m) => m.id === 'farol') && X.lista().find((m) => m.id === 'farol').feito;
      const q = D.naFaixa(Math.PI, 0); o.borda = q.fora && Math.abs(q.k) === 1; const ag = J.alvoAgora(); o.metros = JSON.stringify(B()).includes('dist'); J.opc.bussola = false; o.desliga = B() === null; J.opc.bussola = true; e.titulo = true; o.cena = B() === null; e.titulo = false;
      const t0 = ag.nome; X.outraCarta(); o.troca = J.alvoAgora().nome !== t0; X.guia.on = 0; R.aperta('KeyH', 3); o.tecla = X.guia.on > 3; R.anda(600); o.apaga = X.guia.on === 0; J.sapo.colocar(-10, 62); R.anda(3); X.perdido(1e4); R.anda(3); o.sozinho = X.guia.on > 3;
      for (const k of ['MAPA DO CARTEIRO', 'A CARTA DA VEZ']) { J.bolsa().find((m) => m.rot === k).f(); R.anda(4); o[k] = !!e.painel?.desenha; e.painel = null; } return o;
    });
    confere('sem seta e sem luz no chão; a bússola no lugar', r.semSeta); confere('mistério não aparece antes da primeira pista', r.nadaAntes); confere('mais pistas, faixa mais estreita, e ponto bem perto', r.ok, JSON.stringify(r.estreita)); confere('no máximo 2 mistérios na bússola', r.max === 2, `${r.max}`); confere('fixar pelo mapa funciona', r.fixo); confere('resolvido some da bússola e fica marcado no mapa', r.some);
    confere('destino atrás: encosta na borda', r.borda); confere('sem distância na bússola', !r.metros); confere('desliga nas opções e some na abertura', r.desliga && r.cena); confere('trocar a carta da vez', r.troca); confere('dica pela tecla H, apaga sozinha, e vem só se a pessoa se perde', r.tecla && r.apaga && r.sozinho, JSON.stringify([r.tecla, r.apaga, r.sozinho])); confere('a carta e o mapa abrem pela bolsa', r['MAPA DO CARTEIRO'] && r['A CARTA DA VEZ']); await fim(b, 'regras');
  },
  async misterios() {
    const b = await jogo({ c2: { fase: 'tarefas' } }), r = await b.p.evaluate(async () => {
      const J = __jogo, R = __r, e = J.est, X = J.pistas, s = J.sapo, D = await import('./js/pistas-dados.js'), o = { pistas: [] }, P = Object.fromEntries(D.MISTERIOS.map((m) => [m.id, m])), feito = (id) => D.resolvido(e.mist, id); R.anda(30);
      const passa = (m) => { const X0 = m.zona === 'bosque' ? 400 : 0; m.pistas.forEach((p, i) => { if (p.t === 'morador') return; const [x, z] = Math.abs(p.x) > 300 ? [p.x, p.z] : [X0 + p.x, p.z], r = p.t === 'som' ? 4 : 0.9; R.coloca(x + r, z); R.anda(p.t === 'som' ? 420 : 30); o.pistas.push([m.id, i, D.achadas(e.mist, m.id).includes(i)]); }); };
      for (const id of ['meias', 'garrafa', 'poco', 'porta', 'farol', 'antigo']) passa(P[id]);
      R.coloca(-50.5, -53.6); R.aperta('KeyC', 20); R.anda(120); o.porta = feito('porta') && e.chapeus.includes('cartola');
      { const O = X.mist.find((m) => m.id === 'farol').o; R.coloca(O.cx, O.cz, O.topo + 1.2); R.anda(60); if (!feito('farol')) { R.aperta('Space', 6); R.anda(120); } R.anda(120); o.farol = feito('farol') && e.lar.guardados.includes('lampiao'); }
      for (let k = 0; k < 3; k++) { R.coloca(P.antigo.x, P.antigo.z); R.aperta('Space', 5); R.anda(70); } R.anda(120); o.antigo = feito('antigo') && e.chapeus.includes('antigo');
      J.irBosque(true); R.anda(60); for (const id of ['atchim', 'estrela', 'novelo']) passa(P[id]); const em = (m) => X.mist.find((q) => q.id === m);
      R.coloca(em('atchim').x + 1.5, em('atchim').z + 0.6); R.anda(420); o.atchim = feito('atchim') && e.lar.guardados.includes('abajur'); R.coloca(em('estrela').x + 1.6, em('estrela').z); R.aperta('KeyC', 20); R.anda(160); o.estrela = feito('estrela') && e.chapeus.includes('estrela');
      const ar = __motor.bosque.casas.find((c) => c.id === 'aranha'); R.coloca(ar.caixa.x + 0.6, ar.caixa.z + 0.6, ar.caixa.y); R.anda(90); R.coloca(em('novelo').x + 0.3, em('novelo').z); R.anda(30); o.leva = e.mist.leva; R.coloca(ar.caixa.x + 0.6, ar.caixa.z + 0.6, ar.caixa.y); R.anda(160); o.novelo = feito('novelo') && e.lar.guardados.includes('pufe');
      o.conta = X.feitos(); o.figuras = X.figuras().filter((f) => f.feito).length; o.salvo = JSON.stringify(e.mist).length; return o;
    });
    const sem = r.pistas.filter((p) => !p[2]); confere(`todas as ${r.pistas.length} pistas do mundo podem ser achadas`, !sem.length, JSON.stringify(sem)); for (const id of ['porta', 'farol', 'antigo', 'atchim', 'estrela', 'novelo']) confere(`mistério "${id}" resolvido, com o prêmio`, r[id]); confere('o novelo vai na bolsa', r.leva); confere('contador e figuras do álbum batem', r.conta === 6 && r.figuras === 6, `${r.conta} e ${r.figuras}`); await fim(b, 'misterios');
  },
};
for (const [n, f] of Object.entries(PARTES)) if (!so || so === n) await f();
console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
