// Missão do Pântano, etapas 3 a 6: a voz da Rita, a do Maestro, a Pim e o Grande Ensaio. Sopro e toque saem do dedo na tela; as longas
// caminhadas até cada lugar são encurtadas (o caminho a pé tem teste próprio em testar-pantano).
// Uso: node tools/sapo/testar-missao3-final.mjs [pasta do jogo] [pasta das fotos ou ""] [parte: rita | tronco | maestro | pim | ensaio | voltas; vazio = tudo]
import { mkdirSync } from 'node:fs'; import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', saida = process.argv[3], qual = process.argv[4] ?? ''; if (saida) mkdirSync(saida, { recursive: true });
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, busca: '&pantano=1', dpr: 1 });
let ruim = 0; const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'ERRO', n, x); if (!c) ruim++; };
const foto = async (n) => { if (!saida) return; await p.evaluate(() => { window.__desenhar = true; for (const x of document.body.children) if (!x.querySelector('canvas') && x.tagName !== 'CANVAS') x.style.display = 'none'; __quadros(1); }); await p.screenshot({ path: `${saida}/${n}.png` }); await p.evaluate(() => { window.__desenhar = false; }); };
const salvo = await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
await p.evaluate(() => {
  const j = __jogo; j.testarMissao(); __quadros(20); window.ditas = [];
  window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); if (j.est.falas.length) { ditas.push(...j.est.falas); j.est.falas = []; } } };
  window.fase = (c, u, v, rumo = 0) => { j.est.falas = []; ditas = []; j.est.c3 = { pronto: true, sopro: true, cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3, vozes: 1, quem: ['cururu'], fase: 'vozes', ...c }; j.entrarPelaHistoria(); por(u, v, rumo); anda(3); };
  window.por = (u, v, rumo) => { const s = j.sapo; s.colocar(800 + u, v); s.vx = s.vz = 0; if (rumo !== undefined) s.rumo = s.rumoAlvo = rumo; };
  const t = j.tela, W = t.larg - (t.margem?.d ?? 0), H = t.alt - (t.margem?.b ?? 0), e = j.ui.escalaBotoes ?? 1, k = innerWidth / t.larg; window.botao = [(W - Math.round(50 * e)) * k, (H - Math.round(16 * e)) * k];
  /** aperta a nota de verdade por n quadros; mirando em alvo() o tempo todo */
  window.nota = (n, mira = null) => { const c = document.querySelector('canvas') ?? document.body, ev = (tipo) => c.dispatchEvent(new PointerEvent(tipo, { pointerId: 2, clientX: botao[0], clientY: botao[1], bubbles: true, cancelable: true, pointerType: 'touch' })); ev('pointerdown'); for (let q = 0; q < n; q++) { if (mira) { const [x, z] = mira(); j.sapo.rumo = j.sapo.rumoAlvo = Math.atan2(x - j.sapo.x, z - j.sapo.z); } anda(1); } ev('pointerup'); anda(1); };
  window.ate = (f, max) => { for (let k = 0; k < max; k++) { if (f()) return true; anda(1); } return !!f(); };
});
const c3 = () => p.evaluate(() => JSON.parse(JSON.stringify(__jogo.est.c3))), disse = (re) => p.evaluate((r) => ditas.some((l) => new RegExp(r).test(l)), re);
const P = {
  async rita() {
    await p.evaluate(() => { fase({}, 13.9, 0, 1.57); anda(80); }); ok('a bolha cor-de-rosa faz pose', (await c3()).rita === 1 && await disse('SÓ DESCE COM PLATEIA'));
    await p.evaluate(() => { por(14.6, 0, 1.57); nota(60); anda(20); }); ok('soprar sem plateia não adianta', ((await c3()).arco ?? 0) === 0);
    await p.evaluate(() => { nota(3); anda(120); }); ok('com um toque ela desce', (await c3()).rita === 2); await foto('rita-desceu');
    // sopro torto bate no galho; os certos passam
    const sopra = (torto) => p.evaluate((torto) => { const j = __jogo, b = j.cap3.bolhas.rita, i = j.est.c3.arco ?? 0; ate(() => j.cap3.livreRita(), 400); const A = j.pantano.arcos[i], dx = A.x - b.x, dz = A.z + torto - b.z, l = Math.hypot(dx, dz), sx = b.x - dx / l * 1.9 - 800, sz = b.z - dz / l * 1.9; por(sx, sz, Math.atan2(dx, dz)); j.sapo.stamina = 100; nota(75, () => [b.x + dx, b.z + dz]); anda(150); return j.est.c3.arco ?? 0; }, torto);
    ok('sopro torto bate no galho e não conta', await sopra(1.05) === 0); ok('primeiro arco', await sopra(0) === 1); await foto('rita-arco'); ok('no galho do segundo arco volta só um pouco', await sopra(-1.05) === 1); ok('segundo arco', await sopra(0) === 2);
    await sopra(0); await p.evaluate(() => anda(330)); const c = await c3(); ok('a voz da Rita volta', c.quem.includes('rita') && c.vozes === 2 && await disse('TODA DIVA'), c.quem.join()); ok('Rita fala com som', await p.evaluate(() => !__jogo.gente.mudo(__jogo.gente.npcs.rita) && __jogo.pantano.vozes === 2)); await foto('rita-voz');
  },
  async tronco() {   // a mesma etapa sem atalho: do cais à banheira só com o dedo na tela, em cima do tronco a jato
    const r = await p.evaluate(() => {
      const j = __jogo, s = j.sapo, c = document.querySelector('canvas'), JX = 180, JY = 250, ev = (t, id, x, y) => c.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch' })), raio = 42 * innerWidth / j.tela.larg;
      const rumo = (dx, dz, f) => { const y = j.cam.yaw + (j.cam.lado ?? 0), l = Math.hypot(dx, dz) || 1, a = Math.cos(y), n = Math.sin(y); ev('pointermove', 1, JX + (dx * a - dz * n) / l * f * raio, JY + (dx * n + dz * a) / l * f * raio); };
      const ir = (u, v, perto, f = 0.6, pare = () => false) => { ev('pointerdown', 1, JX, JY); for (let k = 0; k < 900; k++) { const dx = 800 + u - s.x, dz = v - s.z; if (Math.hypot(dx, dz) < perto || pare()) break; rumo(dx, dz, f); anda(1); } ev('pointerup', 1, JX, JY); anda(2); };
      const sopra = (dx, dz) => { ate(() => s.stamina > 40, 900); ev('pointerdown', 2, ...botao); anda(12); ev('pointerdown', 1, JX, JY); for (let k = 0; k < 45; k++) { rumo(dx, dz, 0.9); anda(1); } ev('pointerup', 1, JX, JY); ev('pointerup', 2, ...botao); anda(1); };
      const T = j.pantano.troncos[1], b = j.cap3.bolhas.rita, log = []; fase({}, 11.5, 0, 1.57); ir(14.1, 0, 0.4); anda(60); nota(1); anda(120); ir(16.6, 0, 0.3, 0.6, () => s.sobre?.tronco === T); let n = 0, jatos = 0, caiu = 0;
      for (; n < 16 && (j.est.c3.arco ?? 0) < 3; n++) {
        ate(() => j.cap3.livreRita(), 400); if (s.sobre?.tronco !== T) { caiu++; if (caiu > 3) break; ir(T.pontos[1].x - 800, T.pontos[1].z, 0.3, 0.6); }
        const A = j.pantano.arcos[j.est.c3.arco ?? 0], d = b.x - s.x, l = Math.hypot(d, b.z - s.z), ax = A.x - b.x, az = A.z - b.z, m = Math.hypot(ax, az), cone = (d * ax + (b.z - s.z) * az) / (l * m);
        if (l < 0.8 || (l < 4 && cone > 0.66)) { const antes = j.est.c3.arco ?? 0; sopra(ax, az); anda(130); log.push(`sopro em u ${(s.x - 800).toFixed(1)}: ${antes}→${j.est.c3.arco ?? 0}`); } else { jatos++; sopra(d > 0 ? -1 : 1, 0); anda(150); log.push(`jato ${d > 0 ? 'para a frente' : 'para trás'}: tronco em ${T.s.toFixed(1)}, sapo ${(s.x - 800).toFixed(1)}/${s.z.toFixed(1)}, bolha a ${l.toFixed(1)}, cone ${cone.toFixed(2)}, rita ${j.est.c3.rita}, fôlego ${s.stamina.toFixed(0)}`); }
      }
      anda(420); return { arco: j.est.c3.arco, quem: j.est.c3.quem, n, jatos, caiu, atolou: ditas.some((l) => /ATOL/.test(l)), log };
    });
    console.log('     ' + r.log.join(' | ')); ok('do cais à banheira em cima do tronco', r.arco === 3 && r.quem.includes('rita'), `${r.n} sopros, ${r.jatos} para andar, ${r.caiu} saídas do tronco`);
  },
  async maestro() {
    await p.evaluate(() => { const j = __jogo, n = j.gente.npcs.jaca; fase({}, n.x - 800 - 9, n.z + 4); anda(200); }); ok('ouve as batidas', (await c3()).boi === 1 && await disse('TROVÃO NÃO TEM COMPASSO')); await foto('batidas');
    await p.evaluate(() => { const d = __jogo.gente.npcs.jaca.dorso[4]; por(d.x - 800, d.z + 1.35, Math.PI); anda(40); nota(1); });
    await p.evaluate(() => anda(420)); ok('Seu Jaca levanta e a voz sai', (await c3()).boi === 2 && await disse('CÓCEGAS')); await foto('jaca');
    await p.evaluate(() => { const j = __jogo; por(0, 6); anda(60); const n = j.gente.npcs.maestro; por(n.x - 800 + 0.4, n.z + 2.2); anda(420); }); const c = await c3(); ok('a voz do Maestro volta', c.quem.includes('maestro') && await disse('MAS FOI MINHA'), c.quem.join()); await foto('maestro-voz');
    await p.evaluate(() => { fase({ quem: ['cururu', 'rita'], boi: 2 }, 0, 6); const n = __jogo.gente.npcs.maestro; por(n.x - 800 + 0.4, n.z + 2.2); anda(420); }); ok('com três vozes vem o ensaio', (await c3()).fase === 'ensaio');
  },
  async pim() {
    await p.evaluate(() => { fase({ fase: 'ensaio', quem: ['cururu', 'rita', 'maestro'] }, 0, 1.4, Math.PI); anda(420); }); ok('o ensaio de três mostra que falta uma', (await c3()).fase === 'pim' && await disse('O CORAL TEM QUATRO')); await foto('trio');
    await p.evaluate(() => { const n = __jogo.gente.npcs.pim; por(n.x - 800 + 4.6, n.z + 0.4, -1.57); anda(60); nota(1); anda(5); }); ok('tocar antes dela não conta', !(await c3()).pim);
    for (let i = 0; i < 4; i++) { const r = await p.evaluate((i) => { const j = __jogo, n = j.gente.npcs.pim, d = [4.8, 3.8, 2.7, 1.8][i]; for (const [du, dv] of [[1, 0.1], [0.95, 0.3], [0.9, -0.25]]) { por(n.x - 800 + du * d, n.z + dv * d, -1.57); anda(2); if (Math.hypot(j.sapo.x - n.x, j.sapo.z - n.z) < d + 0.35) break; } const veio = ate(() => j.cap3.final.estado().janela > 2, 700); nota(1); anda(3); return [veio, j.est.c3.pim, +Math.hypot(j.sapo.x - n.x, j.sapo.z - n.z).toFixed(2)]; }, i); ok(`resposta ${i + 1}/4`, r[0] && r[1] === i + 1, r.join()); if (i === 1) { await p.evaluate(() => { nota(60); }); ok('o sopro assusta, mas não apaga o progresso', (await c3()).pim === 2); await foto('pim'); } }
    await p.evaluate(() => anda(300)); await foto('pote'); await p.evaluate(() => anda(500)); const c = await c3(); ok('conversa, volta ao pote e quarta voz', c.fase === 'grande' && c.vozes === 4 && await disse('CARTA TAMBÉM É') && await disse('AGORA EU SEI CONTAR'), c.fase); ok('fica solto depois da cena', !(await p.evaluate(() => __jogo.cap3.ocupado())));
  },
  async ensaio() {
    await p.evaluate(() => { fase({ fase: 'grande', quem: ['cururu', 'rita', 'maestro', 'pim'], ensaio: 0 }, 0, 1.5, Math.PI); anda(60); }); ok('os quatro no palco', await p.evaluate(() => ['cururu', 'rita', 'maestro', 'pim'].every((i) => __jogo.gente.npcs[i].onde === 'palco')));
    const vez = (i, erra) => p.evaluate(([i, erra]) => { const j = __jogo, id = ['cururu', 'rita', 'maestro', 'pim'][i], n = j.gente.npcs[id], E = () => j.cap3.final.estado(), Q = () => { const e = E(); return e.rod && !e.rod.fim ? e.rod.t - e.T : -99; }; const seg = i < 3 ? 50 : 1, falta = erra ? -1.1 : -0.05; if (!ate(() => Q() > falta - seg / 60 && Q() < falta - seg / 60 + 0.06, 1500)) return 'sem vez'; nota(seg, i < 3 ? () => [n.x, n.z] : null); anda(3); return j.est.c3.ensaio ?? 0; }, [i, erra]);
    ok('cedo demais: desafina e a vez se repete', await vez(0, true) === 0); for (let i = 0; i < 4; i++) { const r = await vez(i, false); ok(`voz ${i + 1}/4 abre um quarto`, r === i + 1 && await p.evaluate((n) => __jogo.pantano.quartos === n, i + 1), String(r)); if (i < 3) { await p.evaluate(() => anda(60)); await foto('ensaio-' + (i + 1)); } }
    let c = await c3(); const pr = await p.evaluate(() => [__jogo.est.chapeus.includes('vitoria'), __jogo.est.selos, __jogo.est.moedas]); ok('fim e chapéu guardados na hora', c.fase === 'fim' && pr[0]); await p.evaluate(() => anda(400)); await foto('ceu'); await p.evaluate(() => anda(300)); await foto('cachoeira'); await p.evaluate(() => anda(500)); c = await c3();
    const po = await p.evaluate(() => [__jogo.est.selos, __jogo.est.moedas]); ok('3 selos e 80 moedas', po[0] - pr[1] === 3 && po[1] - pr[2] === 80, po.join()); ok('céu aberto, gancho da cachoeira', c.gancho && await disse('ANTES DA GENTE CANTAR') && await disse('EMPATE') && await p.evaluate(() => __jogo.pantano.ceuAberto > 0.99)); ok('controle devolvido', !(await p.evaluate(() => __jogo.cap3.ocupado())));
  },
  async voltas() {   // recarregar no meio: cada fase continua de onde parou, e a missão nunca fica sem rumo
    const r = await p.evaluate(() => { const Q4 = ['cururu', 'rita', 'maestro', 'pim'], out = []; for (const [nome, c, v] of [['rita no 2º arco', { rita: 2, arco: 1 }, 0], ['voz do maestro na mão', { boi: 2 }, 0], ['ensaio', { fase: 'ensaio', quem: Q4.slice(0, 3) }, 0], ['pim 2/4', { fase: 'pim', pim: 2, quem: Q4.slice(0, 3) }, 0], ['grande 2/4', { fase: 'grande', ensaio: 2, quem: Q4 }, 2], ['fim sem gancho', { fase: 'fim', ensaio: 4, quem: Q4 }, 4], ['fim', { fase: 'fim', ensaio: 4, quem: Q4, gancho: true }, 4]]) { fase(c, 0, 20); anda(40); const j = __jogo; out.push([nome, j.pantano.quartos === v, j.cap3.missao() ?? '-', j.cap3.alvo()?.nome ?? '-', j.pantano.vozes]); } fase({ quem: undefined, vozes: 1 }, 0, 20); out.push(['save antigo, só com vozes', __jogo.est.c3.quem.join() === 'cururu', __jogo.cap3.missao() ?? '-', '-', __jogo.pantano.vozes]); return out; });
    for (const [n, b, m, a, v] of r) ok(n, b && (m !== '-' || n.startsWith('fim')), `${m} · ${a} · vozes ${v}`);
    await p.evaluate(() => { fase({ fase: 'fim', ensaio: 4, gancho: true, quem: ['cururu', 'rita', 'maestro', 'pim'] }, 0, 20); __jogo.voltarAoBosque(); __quadros(130); }); ok('no Bosque a neblina volta ao normal', await p.evaluate(() => __jogo.est.zona === 'bosque' && __jogo.pantano.quartos === 0));
  },
};
for (const k in P) if (!qual || qual === k) await P[k]();
ok('o jogo salvo não mudou', salvo === await p.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())));
ok('sem erros no console', !erros.length, erros.slice(0, 4).join(' | ')); console.log(ruim ? `${ruim} FALHAS` : 'TUDO CERTO'); await fechar(); process.exit(ruim ? 1 : 0);
