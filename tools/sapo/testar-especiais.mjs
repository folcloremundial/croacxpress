// Efeitos especiais: o sapo base não brilha nem solta nada; cada mítica faz a sua aparição, deixa rastro ao pular e limpa tudo ao tirar.
//   node tools/sapo/testar-especiais.mjs [pasta] [perfil gráfico 0 a 3]
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', g = '2'] = process.argv.slice(2); let ruim = 0; const ok = (n, v, x) => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, JSON.stringify(x)); };
const MIT = ['dragao', 'luar', 'cerejeira'], COMP = ['astronauta', 'pavao', 'dinossauro', 'vampiro'];
const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, salvo: { skins: Object.fromEntries([...MIT, ...COMP].map((i) => [i, 'moedas'])) }, opcoes: { grafico: +g, graficoAuto: false } });
const r = await p.evaluate(async (ids) => { const J = __jogo, q = __quadros, D = J.divertido, o = {}; J.irParaJogo(); q(200); J.clima.irParaHora(11);
  const k = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c })), pula = (n) => { k('keydown', 'Space'); q(4); k('keyup', 'Space'); let abre = 0, rastro = false; for (let i = 0; i < n; i++) { q(1); const e = D.especiais.estado(D.id ?? id); abre = Math.max(abre, e?.abre ?? 0); rastro ||= !!e?.rastro; } return { abre, rastro }; }; let id = null;
  J.sapo.colocar(2, 48); q(30); o.base = pula(60);
  for (id of ids) { D.vestir(id); J.sapo.colocar(2, 48); q(20); const alto = pula(60); let parado = 0; for (let i = 0; i < 90; i++) { q(8); parado = Math.max(parado, D.especiais.estado(id)?.abre ?? 0); } let aperto = null; if (parado) { J.sapo.colocar(2, 48); pula(20); J.est.falas.push('TESTE: OI'); q(16); aperto = D.especiais.estado(id)?.abre ?? 0; J.est.falas.length = 0; q(4); } D.vestir(null); q(3); o[id] = { aperto, ...alto, parado, sobra: D.especiais.estado(null) ?? null }; } return o; }, [...MIT, ...COMP]);
ok('sapo base: nada de efeito', !r.base.abre && !r.base.rastro, r.base);
for (const i of MIT) ok(`${i}: aparece no pulo e deixa rastro; parado, ${i === 'dragao' ? 'as asas ficam fechadas' : 'também aparece'}`, r[i].abre > 0.6 && (i === 'dragao' ? !r[i].parado : r[i].parado > 0.6) && r[i].rastro, r[i]);
for (const i of MIT) ok(`${i}: em conversa recolhe, para não atravessar ninguém`, r[i].aperto < 0.05, r[i].aperto);
for (const i of COMP) ok(`${i}: só o rastro, sem aparição`, !r[i].abre && !r[i].parado && r[i].rastro, r[i]);
for (const i of [...MIT, ...COMP]) ok(`${i}: tirou a roupa, sumiu tudo`, !r[i].sobra?.abre && !r[i].sobra?.rastro, r[i].sobra);
ok('sem erros', !erros.length, erros.slice(0, 2)); await fechar(); console.log(ruim ? `${ruim} FALHAS` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
