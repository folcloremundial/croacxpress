// Mistérios da Volta (sapo/js/retorno.js). uso: node testar-retorno.mjs [vale|bosque|pantano|save]  (sem nada: tudo, um atrás do outro)
//   nos mapas: visíveis e trancados sem o poder; abrem com ele pela pílula, pelo coaxo, pelo mergulho; o voo dos nós; o prêmio sai uma vez; o vigia não acusa ninguém
//   save: jogo antigo sem o campo novo, campo estragado, e o que já estava salvo continua igual
import { abrir } from './bancada.mjs';
import { fileURLToPath } from 'node:url';
const RAIZ = fileURLToPath(new URL('../../sapo', import.meta.url)), partes = process.argv[2] ? process.argv[2].split(',') : ['vale', 'bosque', 'pantano', 'save'];
const FIM = { entregues: ['lesma', 'tatu', 'tartaruga', 'grilos', 'coruja'], fase: 'fim', final: true, tutFeito: 2, moedas: 80, selos: 6, dia: 3, chapeus: ['quepe', 'coroa'], vistos: { vale: true, casaDica: true, dicaSelo: true, rolou: 9, casa: true }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, bolha: 3, cartas: ['ladislau', 'girinos', 'rita', 'jaca'], quem: ['cururu', 'rita', 'maestro', 'pim'] } };
const TUDO = { ...FIM, c4: { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], eco: true, vez: 3 }, c5: { fase: 'ninho', etapa: 'fim', gancho: true, cartao: true, penas: [], falou: [], lugares: [], treino: [] }, c6: { fase: 'fim', coroado: true, chegou: true, selos: [], postos: [] }, viz: { feitos: { otto: true }, ativo: null, prog: {} } };
let ruins = 0; const diz = (ok, t, m = '') => { if (!ok) ruins++; console.log(ok ? '  ok   ' : '  FALHA', t, m); };
// 'relogio' fica de fora: aqui o tempo é virtual e anda mais depressa que o do aparelho de propósito
const jogo = (salvo) => abrir(RAIZ, { virtual: true, desenhar: false, dpr: 1, tela: { width: 640, height: 360 }, salvo, opcoes: { grafico: 1, graficoAuto: false } });

for (const z of partes.filter((q) => q !== 'save')) for (const com of [false, true]) {
  const b = await jogo(com ? TUDO : { ...FIM, c2: { fase: 'fim' } });
  const r = await b.p.evaluate(async ([z, com]) => {
    const J = __jogo, est = J.est, s = J.sapo, X = J.retorno, espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    const anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); est.falas = []; } }; J.irParaJogo?.(); anda(60); for (let k = 0; k < 600 && est.trans; k++) anda(1);
    if (z === 'bosque') J.irBosque(true); else if (z === 'pantano') J.entrarPelaHistoria(); for (let i = 0; i < 9000 && (est.zona !== z || est.trans || est.montando); i++) { anda(1); await espera(); } anda(90);
    const out = { zona: est.zona, pontos: [], luz: X.poderes() }, T = await import('/js/terreno.js'), rot = () => (est.acoes ?? []).map((a) => a.rot), aperta = (t) => { const a = (est.acoes ?? []).find((q) => q.rot.startsWith(t)); a?.f(); return !!a; };
    const agua = (p) => J.retorno.lista && p.pontas[0].dorme.position.y;
    for (const p of X.lista.filter((q) => q.zona === z)) {
      const e = p.pontas[0], o = { id: p.id, tipo: p.tipo }; let pos = null;
      for (let k = 0; k < 16 && !pos; k++) { const a = e.ry + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.39, x = e.x + Math.sin(a) * 1.7, w = e.z + Math.cos(a) * 1.7; s.colocar(x, w); anda(25); if (Math.hypot(s.x - e.x, s.z - e.z) < 2.5 && (p.tipo === 'bolha' ? s.nadando : !s.nadando && s.estado === 'chao')) pos = [x, w]; }
      o.pos = !!pos; anda(8); o.ve = e.dorme.visible && !e.vivo.visible; o.acoes = rot(); const m0 = est.moedas; 
      if (!X.poderes()[p.tipo]) { o.preso = aperta('OLHAR'); if (p.tipo === 'eco') X.coaxo(); anda(200); o.feito = est.ret.feitos.includes(p.id); o.ganho = est.moedas - m0; out.pontos.push(o); continue; }
      if (p.tipo === 'eco') { o.apertou = aperta('COAXE'); } else o.apertou = aperta({ luz: 'ACENDER', bolha: 'MERGULHAR', selo: 'MOSTRAR', vento: 'SOLTAR' }[p.tipo]);
      anda(p.tipo === 'eco' || p.tipo === 'bolha' ? 170 : 20); o.feito = est.ret.feitos.includes(p.id); o.vivo = e.vivo.visible && !e.dorme.visible; for (let k = 0; k < 40 && est.ret.deve.length; k++) anda(60); o.ganho = est.moedas - m0; X.acordar(p.id); anda(300); o.bis = est.moedas - m0 - o.ganho;
      if (p.tipo === 'vento') for (const ida of [1, 0]) { const q = p.pontas[ida], a0 = p.pontas[1 - ida]; if (ida) { s.colocar(...pos); } anda(20); const ok = aperta('VOAR'); let baixo = 99, n = 0; for (; n < 900 && (n < 3 || X.voando()); n++) { anda(1); if (X.voando() && X.voo().t > 0.5 && X.voo().t < X.voo().dur - 0.5) baixo = Math.min(baixo, s.y - T.altura(s.x, s.z)); } anda(40); o['voo' + ida] = { ok, seg: +(n / 60).toFixed(1), longe: +Math.hypot(s.x - q.x, s.z - q.z).toFixed(1), chao: +(s.y - T.altura(s.x, s.z)).toFixed(2), estado: s.estado, baixo: +baixo.toFixed(1), vida: est.vida }; }
      out.pontos.push(o);
    }
    // cartas dormidas que têm dono neste mapa
    if (com) { const D = (await import('/js/retorno-dados.js')).DORMIDAS; out.cartas = []; for (const t in D) if ((D[t].casa ? 'vale' : D[t].zona) === z) { est.ret.cartas[t] = 'bolsa'; const c = D[t].casa ? (() => { const q = J.CASAS.find((c) => c.id === D[t].casa); return q.caixa ?? q; })() : D[t]; let ok = false; for (let k = 0; k < 12 && !ok; k++) for (const r of [1.6, 2.6, 3.2]) { s.colocar(c.x + Math.sin(k * 0.52) * r, c.z + Math.cos(k * 0.52) * r); anda(15); if (rot().includes('ENTREGAR CARTA DORMIDA')) { ok = true; break; } } const m0 = est.moedas, s0 = est.selos; aperta('ENTREGAR CARTA'); for (let k = 0; k < 20 && (est.ret.deve.length || k < 2); k++) anda(60); out.cartas.push({ t, ok, ent: est.ret.cartas[t], m: est.moedas - m0, s: est.selos - s0 }); } }
    out.guarda = J.lerSalvo()?.retorno; out.casos = (window.__vigia?.casos ?? []).filter((c) => c.tipo !== 'relogio'); out.linhas = X.linhas(); out.bolsa = J.bolsa().map((q) => q.rot).filter((q) => /LANTERNA/.test(q)); return out;
  }, [z, com]);
  console.log(`${z} ${com ? 'com todos os poderes' : 'só com a Lanterna (fim do cap. 2 e 3)'}`); diz(r.zona === z, 'chegou no mapa');
  for (const o of r.pontos) { const t = com || o.tipo === 'luz';
    if (!o.pos) { diz(false, o.id, 'sem lugar para ficar perto ' + JSON.stringify(o)); continue; }
    if (t) diz(o.ve && o.apertou && o.feito && o.vivo && o.ganho >= 25 && o.bis === 0, `${o.id}: acorda, paga e só uma vez`, JSON.stringify(o)); else diz(o.ve && o.preso && !o.feito && o.ganho === 0, `${o.id}: visível e trancado`, JSON.stringify(o.acoes));
    for (const k of ['voo1', 'voo0']) if (o[k]) diz(o[k].ok && o[k].longe < 2.6 && Math.abs(o[k].chao) < 0.5 && o[k].estado === 'chao' && o[k].baixo > 3 && o[k].seg < 7.5, `${o.id} ${k}`, JSON.stringify(o[k])); }
  for (const c of r.cartas ?? []) diz(c.ok && c.ent === 'entregue' && c.m === 60 && c.s === 1, `carta dormida ${c.t}`, JSON.stringify(c));
  diz(r.casos.length === 0, 'vigia sem casos', JSON.stringify(r.casos.slice(0, 2))); diz(r.bolsa.length === 1, 'Lanterna na bolsa'); diz(JSON.stringify(r.guarda?.feitos ?? []).length > 2, 'ficou salvo'); if (b.erros.length) diz(false, 'erros na página', b.erros.slice(0, 3).join(' | ')); await b.fechar();
}
if (partes.includes('save')) {
  console.log('jogo salvo');
  const le = async (salvo) => { const b = await jogo(salvo), r = await b.p.evaluate(() => { const e = __jogo.est, L = __jogo.retorno; __quadros(30); return { ret: JSON.parse(JSON.stringify(e.ret)), pod: L.poderes(), moedas: e.moedas, selos: e.selos, ch: [...e.chapeus], c2: e.c2.fase, total: L.total }; }); const er = b.erros.slice(); await b.fechar(); return { ...r, er }; };
  const [a, c, d, n] = await Promise.all([le(TUDO), le({ ...TUDO, retorno: { feitos: ['v-centro', 'nada', 7, 'v-centro'], vistos: 'x', cartas: { luz: 'zzz' }, deve: [['m', 1e9], ['q', 3], ['m', 25, '']], tudo: 1 } }), le({ ...FIM, retorno: [] }), le({ fase: 'entregas', c2: {} })]);
  diz(a.pod.luz && a.pod.eco && a.pod.bolha && a.pod.vento && a.pod.selo && !a.er.length, 'save antigo completo: já tem os cinco poderes'); diz(a.moedas === 80 && a.selos === 6 && a.ch.includes('coroa') && a.c2 === 'fim', 'moedas, selos e chapéus iguais'); diz(a.ret.feitos.length === 0, 'nada vem aberto de graça');
  diz(c.ret.feitos.length === 1 && c.ret.cartas.luz === 'bolsa' && c.ret.deve.length <= 1 && !c.ret.tudo && !c.er.length, 'save estragado não quebra', JSON.stringify(c.ret)); diz(d.pod.luz && !d.pod.eco && !d.pod.selo && !d.er.length, 'fim do cap. 3: só a Lanterna'); diz(!n.pod.luz && !n.er.length, 'jogo no começo: nenhum poder');
}
console.log(ruins ? `${ruins} FALHAS` : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
