// Teste do progresso salvo: termina o Capítulo 1, fecha, reabre e confere; e abre saves de versões antigas.
//   node tools/sapo/salvo.mjs <pasta do jogo>
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo'; let ruim = 0;
const CHAVE = 'correio-do-brejo-v2', SECO = [0.35, 0, 0, 0, 0], VIVO = [1, 1, 1, 1, 0];
const ler = (p) => p.evaluate(() => ({ verde: __jogo.est.vidaAlvo, vida: __jogo.est.vida, fase: __jogo.est.fase, moedas: __jogo.est.moedas, selos: __jogo.est.selos, ventosas: __jogo.sapo.ventosas }));
const confere = (nome, r, quer) => { const falta = Object.keys(quer).filter((k) => JSON.stringify(r[k]) !== JSON.stringify(quer[k])); if (falta.length) ruim++; console.log(falta.length ? 'FALHOU' : 'ok    ', nome, falta.length ? JSON.stringify({ veio: r, esperado: quer }) : ''); };
const casos = {
  'save antigo com o defeito, Cap. 1 completo (vida: 2 corações)': [{ fase: 'fim', final: true, vida: 2, moedas: 77, selos: 5, ventosas: true }, { verde: VIVO, vida: 2, fase: 'fim', moedas: 77, selos: 5, ventosas: true }],
  'save antigo com o defeito, no Cap. 2': [{ fase: 'fim', final: true, vida: 3, c2: { fase: 'tarefas' }, moedas: 9 }, { verde: VIVO, vida: 3, moedas: 9 }],
  'save antigo no meio do Cap. 1: continua seco': [{ fase: 'pedidos', vida: 1, moedas: 30 }, { verde: SECO, vida: 1, fase: 'pedidos', moedas: 30 }],
  'save bem antigo (vida era a lista das regiões)': [{ fase: 'fim', final: true, vida: [1, 1, 1, 1] }, { verde: VIVO, vida: 3 }],
  'save novo': [{ fase: 'cartas', vida: 2, vidaVale: [0.35, 0.5, 0, 0, 0] }, { verde: [0.35, 0.5, 0, 0, 0], vida: 2 }],
  'save novo estragado': [{ fase: 'cartas', vida: null, vidaVale: ['x', 7, -1] }, { verde: [0, 1, 0, 0, 0], vida: 3 }],
};
const abre = (salvo) => abrir(raiz, { virtual: true, desenhar: false, salvo });
const tarefas = Object.entries(casos).map(([nome, [salvo, quer]]) => async () => { const { p, erros, fechar } = await abre(salvo); confere(nome, await ler(p), quer); if (erros.length) { ruim++; console.log('ERROS', erros); } await fechar(); });
// jogando de verdade: com os pedidos prontos, vai até o Deus Sapo (chuva final), grava, e o que foi gravado é aberto de novo
tarefas.push(async () => {
  const n = (q) => Array.from({ length: q }, (_, i) => i), a = await abre({ fase: 'voltar', vida: 2, moedas: 41, gotas: n(12), luzes: n(6).map(() => true), coral: n(4).map(() => true) });
  const gravado = await a.p.evaluate(async (ch) => { const { DEUS } = await import('./js/mundo.js'); const { est, sapo } = __jogo; est.falas = []; sapo.colocar(DEUS.x + 3.3, DEUS.z); __quadros(10); __jogo.salvar(); return __jogo.lerSalvo(); }, CHAVE); await a.fechar();
  const b = await abre(gravado); confere('ida e volta: terminou o Cap. 1, fechou e reabriu', await ler(b.p), { verde: VIVO, vida: 2, fase: 'fim', moedas: 41, ventosas: true });
  const tela = await b.p.evaluate(() => { __jogo.salvar(); return __jogo.lerSalvo(); }); if (JSON.stringify(tela.vidaVale) !== JSON.stringify(VIVO) || tela.vida !== 2 || gravado.fase !== 'fim') { ruim++; console.log('FALHOU regravar', tela.vidaVale, tela.vida); } await b.fechar();
});
for (let i = 0; i < tarefas.length; i += 3) await Promise.all(tarefas.slice(i, i + 3).map((f) => f()));
console.log(ruim ? `FALHOU: ${ruim}` : 'OK: progresso salvo e migração'); process.exit(ruim ? 1 : 0);
