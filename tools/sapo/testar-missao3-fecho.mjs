// Testes finais do Pântano: fechar e reabrir o jogo em cada fase, extras no jogo salvo, sair no meio das coisas, memória ao entrar e sair, e peso na placa.
// Uso: node tools/sapo/testar-missao3-fecho.mjs [pasta do jogo] "" [parte: fases1 | fases2 | extras | memoria | peso; vazio = tudo]
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', qual = process.argv[4] ?? ''; let ruim = 0; const ok = (n, c, x = '') => { console.log(c ? 'ok  ' : 'ERRO', n, x); if (!c) ruim++; };
const base = { fase: 'fim', final: true, c2: { fase: 'fim' }, vistos: { casaDica: true, dicaSelo: true }, moedas: 40, selos: 5, up: { folego: 1, coracoes: 0, barriga: 0, mega: 0 } };
const TOD = ['ladislau', 'girinos', 'rita', 'jaca'], TQ = ['cururu', 'rita', 'maestro', 'pim'];
/** abre o jogo com um save de verdade, roda f(argumento) e devolve o resultado; sem erros na página */
const sessao = async (salvo, f, arg) => { const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, salvo, busca: '&pantano=1' }); try {
  await p.evaluate(() => { __quadros(5); const j = __jogo; j.est.titulo = false; j.est.falas = []; window.lido = () => __jogo.lerSalvo(); window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); j.est.falas = []; } }; window.acao = (rot) => { const a = __motor.acoes().find((q) => q.rot === rot); a?.f(); return !!a; }; });
  const r = await p.evaluate(f, arg); if (erros.length) ok('sem erros', false, erros.slice(0, 2).join(' | ')); return r; } finally { await fechar(); } };
const FASES = {
  cururu: { cartas: ['ladislau'], bolha: 1, ouviu: true }, levando: { cartas: ['ladislau'], bolha: 3 }, ensina: { cartas: ['ladislau'], bolha: 3, sopro: true, vozes: 1, quem: ['cururu'] },
  vozes: { cartas: ['ladislau', 'girinos'], bolha: 3, sopro: true, vozes: 1, quem: ['cururu'] }, 'vozes, bolha da Rita no 2º arco': { fase: 'vozes', cartas: TOD, bolha: 3, sopro: true, vozes: 1, quem: ['cururu'], rita: 2, arco: 2 },
  'vozes, voz do Maestro na mão': { fase: 'vozes', cartas: TOD, bolha: 3, sopro: true, vozes: 2, quem: ['cururu', 'rita'], boi: 2 }, pim: { cartas: TOD, bolha: 3, sopro: true, vozes: 3, quem: ['cururu', 'rita', 'maestro'] },
  grande: { cartas: TOD, bolha: 3, sopro: true, vozes: 4, quem: TQ }, fim: { cartas: TOD, bolha: 3, sopro: true, vozes: 4, quem: TQ, gancho: true },
};
const fases = (de, ate) => async () => { for (const [nome, c] of Object.entries(FASES).slice(de, ate)) {
  const c3 = { pronto: true, fase: nome, ...c }, r = await sessao({ ...base, c3 }, () => { const j = __jogo, e = j.est, antes = JSON.stringify(e.c3); j.entrarPelaHistoria(); let texto = null, alvo = null; for (let k = 0; k < 420; k++) { anda(1); texto ??= j.cap3.missao(); alvo ??= j.cap3.alvo()?.nome ?? null; } j.salvar(); const l = lido(); return { antes, fase: l.c3.fase, quem: (l.c3.quem ?? []).length, cartas: l.c3.cartas.length, sopro: !!l.c3.sopro, texto, alvo, moedas: l.moedas, teste: !!e.teste, zona: e.zona, ceu: j.pantano.ceuAberto, up: l.up }; });
  ok(`reabre em "${nome}"`, r.fase === c3.fase && r.quem === (c.quem ?? []).length && r.cartas === c.cartas.length && r.sopro === !!c.sopro && !r.teste && r.zona === 'pantano', JSON.stringify([r.fase, r.quem, r.cartas, r.moedas]));
  ok('   e diz o que fazer', !!r.texto, `${r.texto} | alvo: ${r.alvo}`); if (nome === 'fim') ok('   com o céu aberto', r.ceu === 1); if (nome === 'vozes') ok('   save sem a melhoria do sopro ganha o valor padrão', r.up.sopro === 0 && r.up.folego === 1);
} };
const P = {
  fases1: fases(0, 5), fases2: fases(5, 9),
  async extras() {
    const c3 = { pronto: true, fase: 'vozes', ...FASES.vozes }, A = await sessao({ ...base, c3 }, () => { const j = __jogo, X = j.cap3.extras; j.entrarPelaHistoria(); anda(20); for (const r of X.retalhos.slice(0, 3)) { j.sapo.colocar(r.x, r.z, r.y - 0.3); anda(10); }
      const n = j.gente.npcs.ladislau; j.sapo.colocar(n.x - 1.7, n.z); anda(30); acao('RALI'); for (let k = 0; k < 900 && X.rali()?.fase !== 'corre'; k++) anda(1); const correndo = X.rali()?.fase === 'corre'; j.salvar(); const s = lido(); return { correndo, s, moedas: s.moedas }; });
    ok('3 retalhos gravados na hora', A.s.c3.retalhos?.length === 3, A.s.c3.retalhos); ok('jogo fechado no meio do rali', A.correndo);
    const B = await sessao(A.s, () => { const j = __jogo, X = j.cap3.extras; j.entrarPelaHistoria(); anda(30); const o = { n: X.achados(), rali: X.correndo(), cronos: !!j.est.cronos, ativo: j.pantano.raliAtivo };
      for (const r of X.retalhos) { j.sapo.colocar(r.x, r.z, r.y - 0.3); anda(10); } const c = j.gente.npcs.cururu; j.sapo.colocar(c.x + 1.9, c.z + 1); anda(560); o.selos = lido().selos; o.s = lido(); return o; });
    ok('reabre com os 3, sem rali pela metade', B.n === 3 && !B.rali && !B.cronos && !B.ativo); ok('completa o cobertor: gorro e 3 selos gravados', B.s.c3.cobertor && B.s.chapeus.includes('gorro') && B.selos === base.selos + 3, B.selos);
    const C = await sessao(B.s, () => { const j = __jogo; const o = { chapeu: j.sapo.chapeu, tem: j.est.chapeus.includes('gorro'), vale: j.est.zona }; j.entrarPelaHistoria(); anda(30); const c = j.gente.npcs.cururu; o.coberto = c.coberto; const s0 = j.est.selos; j.sapo.colocar(c.x + 1.9, c.z + 1); anda(560); o.deNovo = j.est.selos - s0; j.est.up.sopro = 2; j.est.segredos.pisca = true; j.salvar(); o.s = lido(); return o; });
    ok('reabre de gorro, com a manta nele', C.chapeu === 'gorro' && C.tem && C.coberto, C.chapeu); ok('o prêmio não sai duas vezes', C.deNovo === 0, C.deNovo);
    const D = await sessao(C.s, () => [__jogo.est.up.sopro, !!__jogo.est.segredos.pisca]); ok('melhoria e segredo continuam depois de fechar', D[0] === 2 && D[1], D);
  },
  async memoria() {
    const r = await sessao({ ...base, c3: { pronto: true, fase: 'fim', ...FASES.fim } }, () => { const j = __jogo, L = [], m = j.renderer.info.memory; window.__desenhar = false; for (let k = 0; k < 16; k++) { j.entrarPelaHistoria(); anda(25); j.irBosque(true); anda(12); j.irVale(true); anda(12); L.push([m.geometries, m.textures, j.pantano.cena.children.length, j.renderer.info.programs.length, j.pantano.col.todos.length]); } return L; });
    const a = r[2], max = Math.max(...r.slice(0, 8).map((q) => q[0])), fim = r.slice(8); console.log('     malhas na placa, volta a volta:', r.map((q) => q[0]).join(' '));
    // a cena que sai é liberada da placa, então o número de malhas varia com o que está à vista (hora, névoa): o que não pode é passar do máximo
    ok('entrar e sair 16 vezes não acumula nada', fim.every((b) => b[0] <= max && a.every((v, i) => !i || v === b[i])), `3ª ${a} | 16ª ${r[15]} (geometrias, texturas, objetos, programas, sólidos)`);
  },
  async peso() {
    const r = await sessao({ ...base, c3: { pronto: true, fase: 'fim', ...FASES.fim } }, () => { const j = __jogo; j.entrarPelaHistoria(); anda(30); const o = []; for (const [n, u, v] of [['rali', 9.2, 24], ['canal', 0, 12], ['oeste', -14, -4], ['spa', 22, 0], ['lamaçal', 20, 12], ['cais', 0, 27], ['pedregal', 0, -16]]) { j.sapo.colocar(800 + u, v); let d = 0, t = 0; for (let k = 0; k < 8; k++) { for (let q = 0; q < 10; q++) { j.cam.yaw = k * 0.785; anda(1); } window.__desenhar = true; const a = { ...__gl }; anda(1); window.__desenhar = false; d = Math.max(d, __gl.des - a.des); t = Math.max(t, __gl.tri - a.tri); } o.push([n, d, Math.round(t)]); } return o; });
    for (const [n, d, t] of r) ok(`céu aberto, ${n}: até 110 desenhos e 120 mil triângulos`, d <= 110 && t <= 120000, `${d} e ${t}`);
  },
};
const rodar = Object.keys(P).filter((n) => !qual || qual === n); for (const n of rodar) await P[n]();
console.log(ruim ? `${ruim} problema(s)` : 'tudo certo'); process.exit(ruim ? 1 : 0);
