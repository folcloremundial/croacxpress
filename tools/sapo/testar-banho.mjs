// Banho do carteiro (Spa do Pântano e banheira de casa): entra, larga a mochila do lado, esfrega, mergulha, acha o patinho,
// sai, veste a mochila e leva o efeito certo. Também sai no meio com o analógico e não fica preso.
// Uso: node tools/sapo/testar-banho.mjs [pasta do jogo]
import { abrir } from './bancada.mjs';
const { p, erros, fechar } = await abrir(process.argv[2] ?? new URL('../../sapo', import.meta.url).pathname, { virtual: true, desenhar: false, dpr: 1, busca: '&pantano=1' });
const r = await p.evaluate(() => {
  const J = __jogo, { est } = J, falhas = [], ok = (c, s) => { if (!c) falhas.push(s); };
  const acao = (re) => est.acoes.find((q) => re.test(q.rot)), costas = () => J.sapo.mochila.g.parent?.name === 'Torso';
  const banho = (nome, tipo) => {
    est.buff = null; const x0 = J.sapo.x, z0 = J.sapo.z, a = acao(/^ENTRAR/); ok(a, `${nome}: sem o botão ENTRAR`); if (!a) return;
    a.f(); __quadros(220); ok(J.sapo.estado === 'banho', `${nome}: não entrou`); ok(!costas(), `${nome}: ficou de mochila`);
    const m = J.sapo.mochila.g.position, d = Math.hypot(m.x - J.sapo.x, m.z - J.sapo.z); ok(d > 0.4 && d < 3.2, `${nome}: mochila longe da banheira (${d.toFixed(2)} m)`);
    acao(/^ESFREGAR/)?.f(); __quadros(30); acao(/^MERGULHAR/)?.f(); __quadros(140); ok(acao(/^QUÉ/), `${nome}: o patinho não apareceu`);
    __quadros(320); acao(/^SAIR/)?.f(); __quadros(240);
    ok(J.sapo.estado === 'chao', `${nome}: não saiu (${J.sapo.estado})`); ok(costas(), `${nome}: a mochila não voltou`); ok(est.buff?.tipo === tipo, `${nome}: efeito ${est.buff?.tipo}, era ${tipo}`);
    ok(Math.hypot(J.sapo.x - x0, J.sapo.z - z0) < 2.5, `${nome}: saiu longe`);
  };
  // em casa
  const d = J.casa.fora.porta; est.lar.moveis = [{ id: 'banheira', x: -1.2, z: -0.5, r: 0 }]; J.casa.montar(est.lar.moveis); J.sapo.colocar(d.x, d.z); est.falas.length = 0; __quadros(20); acao(/^ENTRAR/).f(); __quadros(300);
  est.falas.length = 0; J.sapo.colocar(-0.2, 149.8, 0); __quadros(30); banho('casa', 'TORTA');
  // no Pântano
  J.irPantano(); __quadros(260); est.falas.length = 0;
  const perto = (b, i) => { const a = [-0.75, -2.2, -1.2, -1.9][i]; J.sapo.colocar(b.x + Math.sin(a) * (b.r + 0.45), b.z + Math.cos(a) * (b.r + 0.45), b.chao); est.falas.length = 0; __quadros(40); };
  J.pantano.tinas.forEach((b, i) => { perto(b, i); banho(b.id, { rosa: 'LISO', laranja: 'TORTA', espuma: 'FRITO', menta: 'MENTA' }[b.sal]); });
  // desiste no meio, andando
  perto(J.pantano.tinas[0], 0); est.buff = null; acao(/^ENTRAR/).f(); __quadros(200); J.controle.teclas.add('c'); __quadros(20); J.controle.teclas.delete('c'); __quadros(260);
  ok(J.sapo.estado !== 'banho' && costas(), 'desistir: ficou preso no banho');
  return falhas;
});
r.push(...erros.map((e) => 'erro na página: ' + e));
console.log(r.length ? r.map((s) => 'FALHOU ' + s).join('\n') : 'BANHO: TUDO CERTO (casa e 4 tinas)'); await fechar(); process.exit(r.length ? 1 : 0);
