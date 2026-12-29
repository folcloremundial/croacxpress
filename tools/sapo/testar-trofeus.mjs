// Troféus: regras, tela, estante e as contas novas.  node tools/sapo/testar-trofeus.mjs [regras,tela,pequena,casa,vale,redes,serra] [pasta das fotos]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [quais = 'regras,tela,pequena,casa,vale,redes,serra', FOTOS] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const conta = (L) => { for (const [n, v, x] of L) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const VISTOS = { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true, casa: true, trofeu: true };
const NOVO = { fase: 'cartas', tutFeito: 2, vida: 3, moedas: 20, selos: 1, fome: 80, vistos: VISTOS };
export const FIM = { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: VISTOS, chapeus: ['quepe', 'coroa'], c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 },
  c4: { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, eco: true, vez: 3, corrida: {} } };
async function pagina(salvo, tela = { width: 844, height: 390 }) {
  const b = await abrir(raiz, { virtual: true, desenhar: !!FOTOS, dpr: 1, tela, busca: '', salvo }), { p } = b;
  await p.evaluate(() => { const J = window.J = __jogo; window.cartoes = []; window.anda = (n, cala = true) => { for (let k = 0; k < n; k++) { __quadros(1); if (cala) J.est.falas = []; const c = J.est.trofeuNovo; if (c && cartoes.at(-1) !== c.titulo + '|' + c.nome) cartoes.push(c.titulo + '|' + c.nome); } }; J.irParaJogo(); anda(260); window.G = () => J.est.trofeus.ganhos; window.tem = (i) => !!G()[i]; });
  b.testa = (f, x) => p.evaluate(`((x) => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok, x); return o; })(${JSON.stringify(x ?? null)})`).then(conta);
  b.foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; __quadros(1); }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  b.fim = async (n) => { if (b.erros.length) { falhas++; console.log('FALHOU erros em', n, b.erros.slice(0, 4)); } await b.fechar(); }; return b;
}
const PARTES = {
  async regras() {
    const b = await pagina(NOVO);
    await b.testa((ok) => {
      const E = J.est, T = J.trofeus, L = T.lista, zera = () => { E.trofeus = { ganhos: {}, n: {}, redes: [], tacas: [] }; T.reler(); };
      ok('40 troféus: 14, 12, 9 e 5', [0, 1, 2, 3].map((k) => L.filter((t) => t.nivel === k).length).join() === '14,12,9,5'); ok('ids e nomes sem repetir', new Set(L.map((t) => t.id)).size === 40 && new Set(L.map((t) => t.nome)).size === 40); ok('todo ouro tem dica, e só ele', L.every((t) => !!t.dica === (t.nivel === 2)));
      ok('jogo novo: nenhum', T.ganhos() === 0, G()); const m = [E.moedas, E.selos];
      // um de cada vez: falta um passo, não ganha; deu o passo, ganha só ele (e os que vêm junto)
      const casos = [['peixe', () => { E.album = { piaba: 8 }; }], ['chef', () => { E.stats.pratos = 1; }], ['pendurado', () => { E.c4 = { argolas: 1 }; }], ['alvo', () => { E.c4 = { caixas: ['a'] }; }], ['medalha', () => { E.c4 = { corrida: { medalha: 1 } }; }, () => { E.c4.corrida.medalha = 2; }], ['ouro', () => { E.c4 = { corrida: { medalha: 2 } }; }, () => { E.c4.corrida.medalha = 3; }], ['entregas', () => { E.c4 = { entregas: { feitas: ['a', 'b'] } }; }, () => { E.c4.entregas.feitas.push('c'); }], ['certeiro', () => { E.c4 = { caixas: [1, 2, 3, 4] }; }, () => { E.c4.caixas.push(5); }], ['turista', () => { for (const q of J.mundo.marcos.lista.slice(1)) E.lugares[q.id] = 1; }, () => { E.lugares[J.mundo.marcos.lista[0].id] = 1; }], ['mapa', () => { E.c4 = { lugares: Array(15).fill(0) }; }, () => { E.c4.lugares.push(1); }], ['recreio', () => { E.brinc.tempos = { a: 1, b: 1, c: 1 }; }, () => { E.brinc.tempos.d = 1; }], ['perdida', () => { E.sacos = [0, 1, 2, 3, 4, 5, 6, 7, 8]; }, () => { E.sacos.push(9); }], ['farejador', () => { E.sacos = [...Array(19).keys()]; }, () => { E.sacos.push(19); }], ['plantao', () => { E.stats.entregas = 29; }, () => { E.stats.entregas = 30; }], ['mola', () => { J.sapo.nivelPulo = 4; }, () => { J.sapo.nivelPulo = 5; }], ['armario', () => { E.skins = { mimico: 'missao', a: 'moedas', b: 'moedas' }; }, () => { E.skins.c = 'moedas'; }], ['fundos', () => { E.troncos = { a: { g: true }, b: { g: true }, c: { g: false } }; }, () => { E.troncos.c.g = true; }], ['mudo', () => { E.teatro.fim = true; }], ['pescador', () => { E.album = { bagre: 149 }; }, () => { E.album.bagre = 150; }], ['relampago', () => { E.c4 = { corrida: { melhores: [50] } }; }, () => { E.c4.corrida.melhores = [49.9]; }], ['barriga', () => { E.trofeus.n.inseto = 49; }, () => { E.trofeus.n.inseto = 50; }], ['ouvido', () => { E.c4 = { segredos: [1, 2, 3, 4, 5] }; }, () => { E.c4.segredos.push(6); }]];
      const limpo = { album: E.album, stats: { ...E.stats }, c4: E.c4, lugares: E.lugares, brinc: { ...E.brinc.tempos }, sacos: E.sacos, skins: E.skins, troncos: E.troncos, np: J.sapo.nivelPulo };
      for (const [id, quase, deu] of casos) { zera(); quase(); anda(32); const antes = tem(id); if (deu) { deu(); anda(32); } ok(id, tem(id) && (!deu || !antes)); Object.assign(E, { album: limpo.album, c4: limpo.c4, lugares: {}, sacos: [], skins: {}, troncos: {} }); Object.assign(E.stats, { entregas: 0, pratos: 0 }); E.brinc.tempos = {}; E.teatro.fim = false; J.sapo.nivelPulo = limpo.np; E.trofeuNovo = null; }
      ok('troféu não mexe em moeda nem selo', E.moedas === m[0] && E.selos === m[1], [E.moedas, E.selos]);
      zera(); anda(40); for (const t of L.slice(0, 13)) G()[t.id] = 1; E.trofeus.tacas = []; cartoes.length = 0; E.c4 = { caixas: [1] }; anda(1100); ok('último do nível: cartão dele, depois o da taça', cartoes.length === 2 && cartoes[0].includes('NO ALVO') && cartoes[1].includes('BRONZE COMPLETO'), cartoes); anda(600); ok('taça anunciada uma vez', cartoes.length === 2);
      for (const t of L) if (t.id !== 'lendario') G()[t.id] = 1; anda(40); ok('todos os outros: Carteiro Lendário', tem('lendario') && T.ganhos() === 40);
      const g = J.lerSalvo(); ok('ficou guardado', Object.keys(g.trofeus.ganhos).length === 40 && g.trofeus.tacas.length === 4, g.trofeus.tacas);
    }); await b.fim('regras');
    const v = await pagina({ ...FIM, stats: { entregas: 40, pratos: 3, ganhos: 9 }, album: { piaba: 9 }, trofeus: { ganhos: { naoexiste: 3, vale: 'x' }, n: { inseto: -4 }, redes: 'oi' } });
    await v.testa((ok) => { anda(700); ok('save antigo recebe o que já fez, com um cartão só', cartoes.length === 1 && /VOCÊ JÁ TEM \d+ TROFÉUS/.test(cartoes[0]) && ['chuva', 'bosque', 'pantano', 'serra', 'chef', 'peixe', 'plantao'].every(tem), [cartoes, Object.keys(G())]); ok('save estragado: lixo some', !G().naoexiste && !J.est.trofeus.n.inseto && Array.isArray(J.est.trofeus.redes)); }); await v.fim('save antigo');
  },
  async tela() {
    const C4 = { ...FIM.c4, argolas: 3, caixas: [1, 2, 3], corrida: { melhores: [60.5], medalha: 2, vezes: 3 }, entregas: { feitas: ['fragil', 'urgente', 'aerea'], melhor: 21, viu: true } };
    const b = await pagina({ ...FIM, c4: C4, chapeus: ['quepe', 'coroa', 'corrida', 'nuvem'], stats: { entregas: 34, pratos: 3, ganhos: 9 }, album: { piaba: 9, carpa: 30 }, troncos: { vale: { g: true }, bosque: { g: true }, pantano: { g: true } }, trofeus: { ganhos: { rei: 9 }, n: { inseto: 38, banho: 1, rei: 1 } } }), { p } = b;
    await b.testa((ok) => { anda(120); for (let k = 0; k < 500 && !J.est.trofeuNovo; k++) anda(1); /* o aviso das argolas do Vale vem antes */ ok('cartão do aviso', !!J.est.trofeuNovo, J.est.trofeuNovo); }); await b.foto('cartao');
    await p.evaluate(() => { anda(500); J.est.trofeuNovo = null; J.abrirMenu('pausa'); anda(30); }); await b.foto('pausa');
    await b.testa((ok) => {
      const it = J.est.menu.itens, i = it.findIndex((q) => q.acao === 'trofeus'); ok('na pausa, com a conta', /^TROFÉUS \d+\/40$/.test(it[i]?.rot), it[i]?.rot); window.toque = (z) => J.ui.noPainel; const W = J.tela.larg, H = J.tela.alt;
      window.acha = (f) => { for (let y = 2; y < H; y += 3) for (let x = 2; x < W; x += 3) { const z = J.ui.noPainel({ x, y }); if (f(z)) return { x, y, z }; } return null; }; window.cutuca = (q) => { const e = J.tela.canvas.getBoundingClientRect(), o = { clientX: e.left + q.x / W * e.width, clientY: e.top + q.y / H * e.height, pointerId: 7, bubbles: true, pointerType: 'touch' }; J.tela.canvas.dispatchEvent(new PointerEvent('pointerdown', o)); anda(1); J.tela.canvas.dispatchEvent(new PointerEvent('pointerup', o)); dispatchEvent(new PointerEvent('pointerup', o)); anda(4); };
      const alvo = J.ui.itens().find((q) => q.i === i); cutuca({ x: alvo.x + alvo.w / 2, y: alvo.y + alvo.h / 2 }); ok('abriu, com o jogo ainda parado', J.est.painel?.daPausa && J.est.titulo, [!!J.est.painel, J.est.titulo]); });
    for (const [i, n] of [[0, 'bronze'], [1, 'prata'], [2, 'ouro'], [3, 'lenda']]) {
      await b.testa((ok, i) => { const z = acha((q) => q.tipo === 'nivel' && q.i === i); if (z) cutuca(z); const P = J.est.painel; ok('aba ' + i, z && P.aba === i && P.itens.length === [14, 12, 9, 5][i], P.itens.length); anda(6);
        if (i < 2) ok('nome e o que fazer', P.itens.every((q) => q.nome !== '? ? ?' && q.detalhe.length > 10)); if (i === 2) ok('ouro: dica, sem o objetivo', P.itens.filter((q) => !q.ok).every((q) => { const t = J.trofeus.lista.find((t) => t.id === q.trofeu); return q.detalhe === t.dica; }) && P.itens.filter((q) => q.ok).length === 1); if (i === 3) ok('lenda: só ? ? ?, menos o que já ganhou', P.itens.filter((q) => !q.ok).length === 4 && P.itens.every((q) => q.ok || (q.nome === '? ? ?' && !/COROA|ENTREGA|CORRIDA/.test(q.detalhe))), P.itens.map((q) => q.nome)); }, i); await b.foto(n);
    }
    await b.testa((ok) => { cutuca(acha((q) => q.tipo === 'nivel' && q.i === 0)); const z = acha((q) => q.tipo === 'item' && q.i === 6); cutuca(z); ok('tocar escolhe', J.est.painel.sel === 6 && /38 DE 50/.test(J.est.painel.itens[6].detalhe), J.est.painel.itens[6].detalhe); }); await b.foto('conta');
    await b.testa((ok) => { const z = acha((q) => q.tipo === 'item' && q.i === 0), t = J.est.relogio; anda(120); ok('o relógio do jogo não anda na tela', J.est.relogio === t); cutuca(acha((q) => q.tipo === 'fechar')); ok('fechar volta para a pausa', !J.est.painel && J.est.titulo && J.est.menu.nome === 'pausa'); }); await b.fim('tela');
  },
  async pequena() {
    const C4 = { ...FIM.c4, caixas: [1, 2, 3] }; { const s = await pagina({ ...FIM, c4: C4 }, { width: 667, height: 375 }); await s.p.evaluate(() => { anda(600); J.trofeus.abrir(); J.est.painel.irPara(1); J.est.painel.itens = J.est.painel.montar(); J.est.painel.sel = 7; anda(3); }); await s.foto('pequena'); await s.fim('pequena'); }
  },
  async casa() {
    const b = await pagina({ ...FIM, trofeus: { ganhos: {}, n: {} } }), { p } = b;
    await p.evaluate(() => { const c = J.casa ?? __motor.casa; J.sapo.colocar(c.fora.porta.x, c.fora.porta.z); anda(20); J.est.acoes.find((q) => q.rot === 'ENTRAR').f(); for (let k = 0; k < 300 && (J.est.trans || !J.est.dentro); k++) anda(1); anda(500); });
    await b.foto('casa-vazia'); await b.testa((ok) => { const E = J.trofeus.estante; ok('sem nível completo: estante sem taça', E.tacas.filter((t) => t?.visible).length === 0); for (const t of J.trofeus.lista) if (t.nivel < 2) G()[t.id] = 1; anda(60); ok('bronze e prata completos: duas taças', E.tacas.map((t) => !!t?.visible).join() === 'true,true,false,false', E.tacas.length); J.sapo.colocar(-1.75, 150 - 1.9); anda(30); ok('botão TROFÉUS perto da estante', J.est.acoes.some((q) => q.rot === 'TROFÉUS'), J.est.acoes.map((q) => q.rot)); });
    await p.evaluate(() => { anda(700); J.est.trofeuNovo = null; }); await b.foto('casa-duas');
    await p.evaluate(() => { for (const t of J.trofeus.lista) G()[t.id] = 1; anda(900); J.est.trofeuNovo = null; anda(3); }); await b.foto('casa-quatro');
    await b.testa((ok) => { J.est.acoes.find((q) => q.rot === 'TROFÉUS').f(); anda(3); ok('abre dali e fecha para a casa', !!J.est.painel && !J.est.painel.daPausa); J.est.painel = null; anda(3); }); if (FOTOS) { await b.p.evaluate(() => { J.sapo.colocar(1.5, 151.5); }); for (const id of await b.p.evaluate(() => ['cogumelo', 'bule', 'observatorio'])) { await b.p.evaluate((id) => { J.est.moradia = id; J.casa.usar(id); anda(20); }, id); await b.foto('moradia-' + id); } } await b.fim('casa');
  },
  async vale() {
    const b = await pagina({ ...FIM, trofeus: { ganhos: {}, n: { inseto: 49 } } });
    await b.testa((ok) => {
      anda(700); const bicho = () => { for (let v = 0; v < 12; v++) { const L = J.bichos().filter((b) => b.m?.visible !== false); J.est.linguaT = -9; const a = J.est.trofeus.n.inseto; const q = L[v]; if (!q) return false; J.sapo.colocar(q.x ?? q.m.position.x, (q.z ?? q.m.position.z) + 0.8); J.sapo.rumo = J.sapo.rumoAlvo = Math.PI; anda(3); J.lingua(); anda(50); if (J.est.trofeus.n.inseto > a) return true; } return false; };
      ok('a língua conta o inseto e o troféu sai', bicho() && tem('barriga'), J.est.trofeus.n);
      // o rei: de coroa, 20 s parado; sair do lugar, coaxar ou trocar o chapéu recomeça
      const D = { x: -8, z: -103 }, vai = () => { for (let a = 0; a < 6.3; a += 0.4) { J.sapo.colocar(D.x + Math.sin(a) * 4, D.z + Math.cos(a) * 4); anda(60); if (Math.hypot(J.sapo.x - D.x, J.sapo.z - D.z) < 5.5 && J.sapo.estado === 'chao') return true; } return false; };
      J.sapo.vestir('quepe'); ok('chegou no Deus Sapo', vai(), [J.sapo.x, J.sapo.z, J.sapo.estado]); anda(1500); ok('de quepe não vale', !tem('rei')); J.sapo.vestir('coroa'); anda(900); J.coaxar(); anda(420); ok('coaxou no meio: recomeça', !tem('rei')); const M = {}; for (let i = 0; i < 1400 && !tem('rei'); i++) { anda(1); const e = [J.sapo.estado, Math.hypot(J.sapo.vx, J.sapo.vz) < 0.2, !!J.est.painel, Math.round(Math.hypot(J.sapo.x - D.x, J.sapo.z - D.z)), J.sapo.chapeu, !!J.divertido.agora(), J.est.zona].join(); M[e] = (M[e] ?? 0) + 1; } ok('20 s calado, de coroa: ganhou', tem('rei'), M); ok('estilo próprio veio junto', tem('estilo'));
    });
    await b.fim('vale');
  },
  async redes() {
    const b = await pagina({ ...FIM, trofeus: { ganhos: {}, n: {} } }); await b.p.evaluate(() => anda(500));
    await b.testa((ok) => { const R = J.divertido.redes.vale, r = R[0], toca = (re) => { const a = J.est.acoes.find((q) => re.test(q.rot)); a?.f(); return !!a; }; J.est.redes = Object.fromEntries(R.map((q) => [q.id, true])); J.sapo.colocar(r.x + Math.cos(r.rumo), r.z - Math.sin(r.rumo)); anda(30); ok('deitou', toca(/COCHILAR/)); anda(30); toca(/ACORDAR|COCHILANDO/); anda(120); ok('levantou logo: ainda não', !tem('rede'));
      J.sapo.colocar(r.x + Math.cos(r.rumo), r.z - Math.sin(r.rumo)); anda(30); toca(/COCHILAR/); anda(480); toca(/ACORDAR/); anda(150); ok('descansou: Sonho de Rede', tem('rede')); J.est.trofeus.redes = [];
      for (const q of [...R.slice(1), R[0]]) { const a = q === R[0] ? R[1] : R[0]; J.sapo.colocar(a.x + Math.cos(a.rumo), a.z - Math.sin(a.rumo)); anda(40); toca(/COCHILAR/); anda(150); toca(/SONHAR/); const P = J.est.painel, it = P?.itens.find((i) => i.id === q.id); if (it) P.fazer(it); J.est.painel = null; for (let n = 0; J.divertido.rede.agora && n < 900; n++) anda(1); anda(60); }
      ok('chegou dormindo às cinco: Dorminhoco', tem('dorminhoco'), J.est.trofeus.redes); }); await b.fim('redes');
  },
  async serra() {
    const b = await pagina({ ...FIM, c4: { ...FIM.c4, entregas: { feitas: [], viu: true } } }), { p } = b;
    await p.evaluate(async () => { const espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); anda(600); await J.subirSerra(); for (let i = 0; i < 9000 && (J.est.zona !== 'serra' || J.est.trans || J.est.montando); i++) { anda(1); await espera(); } anda(60); window.vai = (u, v) => { J.sapo.colocar(1200 + u, v); J.sapo.tonto = 0; anda(6); }; window.D = () => J.cap4.entregas; window.X = J.trofeus; });
    await b.testa((ok) => {
      const N = () => J.est.trofeus.n, tr = (L) => { for (const [i, t] of L) X.entrega(i, t); };
      tr([['fragil', 1], ['urgente', 0]]); X.falhou(); tr([['aerea', 0]]); ok('falhou no meio: a sequência recomeça', !N().seguidas); tr([['aerea', 0], ['urgente', 0], ['fragil', 2]]); ok('três seguidas, em qualquer ordem', N().seguidas === 1); ok('com trinca não é Mãos de Nuvem', !N().inteiro); X.entrega('fragil', 0); ok('sem trinca conta', N().inteiro === 1); J.est.c4.entregas.melhor = 20.1; anda(40); ok('picolé com menos de 12 s: ainda não', !tem('maos')); J.est.c4.entregas.melhor = 20; anda(40); ok('com 12 s: Mãos de Nuvem', tem('maos')); ok('Três num Fôlego', tem('folego')); J.est.trofeus.n = {}; J.est.trofeus.ganhos = {}; X.falhou();
      // de verdade: pedir e largar passa pelo jogo
      const q = D().lista[0]; vai(...q.volta); anda(20); D().comecar('fragil'); anda(20); ok('pegou o vasinho', D().ativa()); J.trofeus.entrega('aerea', 0); J.trofeus.entrega('urgente', 0); D().largar(); J.trofeus.entrega('fragil', 0); ok('largar quebra a sequência', !N().seguidas); });
    await b.testa((ok) => { const A = J.serra.gancho.argolas, N = () => J.est.trofeus.n; vai(41, 16.5); X.argola('falesia1'); X.argola('falesia2'); anda(2); X.argola('falesia3'); ok('pisou no chão entre elas: não vale', !N().falesia); ok('as três existem no mapa', ['falesia1', 'falesia2', 'falesia3'].every((i) => A.some((a) => a.id === i)), A.map((a) => a.id)); ok('16 lugares e 6 segredos, como no troféu', J.serra.areas.length === 16 && J.serra.segredos.total === 6); });
    await b.fim('serra');
  },
};
await Promise.all(quais.split(',').map((q) => PARTES[q]())); console.log(falhas ? `${falhas} FALHAS` : 'TROFÉUS: TUDO CERTO'); process.exit(falhas ? 1 : 0);
