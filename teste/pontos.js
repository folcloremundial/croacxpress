// Só no app de teste (a versão da branch na Vercel) e nunca no jogo publicado: pontos de partida em OPÇÕES > PULAR PARA.
(function () {
  var P = { fase: 'fim', tutFeito: 2, final: true, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9 }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 } };
  function c4(q) { return Object.assign({}, P, { c4: Object.assign({ cartas: ['lala', 'nina', 'bento'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, corrida: {} }, q) }); }
  // TROFÉUS: bronze completo, a prata a um saco de cartas de fechar e uma lenda já descoberta, para ver as quatro abas e a estante
  function trof() { var g = {}, n = 'primeiro vale chuva bosque pantano serra barriga peixe chef banho rede estilo pendurado alvo medalha entregas certeiro falesia album turista mapa recreio plantao mola armario fundos mudo rei'.split(' '); n.forEach(function (i) { g[i] = 1; });
    return Object.assign(c4({ fase: 'fim', argolas: 2, caixas: ['rio'], cartas: ['lala', 'nina', 'bento', 'eco'] }), { chapeus: ['quepe', 'coroa'], trofeus: { ganhos: g, n: { inseto: 60, banho: 1, rede: 1, rei: 1 }, redes: ['tatu', 'coruja'], tacas: [0] }, sacos: [1, 2, 3, 4, 5, 6, 7, 8, 9] }); }
  // PÂNTANO: ARGOLAS (Pedregal, com a primeira argola na mira), PÂNTANO: MIRANTE (já lá em cima) e PÂNTANO: SOPRO (diante da neblina que esconde a caixa): história da Serra terminada
  function alto(onde) { return Object.assign(c4({ fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], eco: true, vez: 3, argolas: 2, caixas: ['rio'] }), { nasce: onde }); }
  function mata(onde) { return Object.assign({}, P, { nasce: onde }); }   // Etapa 5: as quatro áreas em volta do Bosque e as copas
  window.__pontos = [['ANEL: RIO COMPRIDO', mata([749, 37, -1.3, 'pantano'])], ['ANEL: CORRIDA DO TRONCO', mata([728.5, -30.3, -1.8, 'pantano', 0.5])], ['ANEL: MANGUE DAS RAÍZES', mata([741, -36.5, -2.4, 'pantano'])], ['ANEL: VILA PALAFITA', mata([845, 38, 1.4, 'pantano'])], ['ANEL: RUÍNAS DO CORAL', mata([808, -58.5, 2.7, 'pantano'])], ['ANEL: LAGO DAS LANTERNAS', mata([854, -20, 1.6, 'pantano'])], ['BOSQUE: CLAREIRA DA LUA', mata([357, -27, -2.1, 'bosque'])], ['BOSQUE: DAS RAÍZES', mata([359, 41, -1.05, 'bosque'])], ['BOSQUE: LAGOA', mata([462, -26, 0.3, 'bosque', 0.4])], ['BOSQUE: VILA DAS COPAS', mata([445, 39.3, 1.6, 'bosque'])], ['BOSQUE: PONTES', mata([442.5, 31.5, 1.0, 'bosque', 10.95])], ['BOSQUE: MÚSICA NOVA', Object.assign({}, P, { nasce: [400, 14, 3.14, 'bosque'] })], ['NINHO: PELO CUME', c4({ fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], eco: true, vez: 3, nasce: [23.4, -142, 2.8] })], ['PÂNTANO: ARGOLAS', alto([791.3, -19.2, -1.45, 'pantano'])], ['PÂNTANO: MIRANTE', alto([776.3, -13.2, 0.9, 'pantano', 9])], ['PÂNTANO: SOPRO', alto([781.5, 9, -1.4, 'pantano'])], ['TROFÉUS', trof()], ['CAPÍTULO 4', P], ['VALE: NUVENZINHA', { fase: 'cartas', tutFeito: 2, vida: 3, moedas: 20, selos: 1, fome: 80, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true }, encontro: 'nuvem' }], ['SERRA: COMEÇO', Object.assign({}, P, { c4: { fase: 'lala', cartas: [], lugares: [], segredos: [], luz: 0, corrida: {} } })], ['SERRA: CORRIDA', c4({ fase: 'cume' })], ['SERRA: ARGOLAS', c4({ fase: 'cume', nasce: [26, 87, 1.5] })], ['SERRA: CHAPÉUS', c4({ fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], eco: true, vez: 3, nasce: [42, 12.5, 3.14], corrida: { melhores: [60.5], medalha: 2, vezes: 1 }, entregas: { feitas: ['fragil', 'urgente', 'aerea'], viu: true } })], ['SERRA: FINAL', c4({ fase: 'vez', eco: true })]];
  // ── resumo da Corrida da Serra, para acertar os tempos das medalhas: toda corrida feita neste aparelho, portal por portal ──
  // fica fora do progresso salvo, então PULAR PARA e COMEÇAR DO ZERO não apagam. Cada uma: { t, p: [o relógio em cada portal], m: 0 a 3, ou -1 se parou no meio }
  var GUARDA = 'croac-teste-corridas', NOMES = ['TOBOGÃ E VALE', 'TRILHA DO RIO', 'PEDRAS DO RIO', 'BEIRA DO POÇO', 'DONA ALVA', 'RAMPA MOLHADA', 'BANDEIRA'], MED = ['SEM MEDALHA', 'BRONZE', 'PRATA', 'OURO'];
  var ROBO = [16.6, 4.8, 4.2, 4.9, 8.1, 3.5, 3.2];   // o trecho do robô com o analógico todo para fora: 45,3 s no total
  var ler = function () { try { var l = JSON.parse(localStorage.getItem(GUARDA)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }, por = function (l) { try { localStorage.setItem(GUARDA, JSON.stringify(l.slice(-200))); } catch (e) {} };
  var seg = function (v) { return v.toFixed(1).replace('.', ','); }, trechos = function (c) { return c.p.map(function (v, i) { return v - (i ? c.p[i - 1] : 0); }); }, fim = function (c) { return c.m < 0 ? 'PAROU EM ' + c.p.length + '/7' : MED[c.m]; };
  var texto = function (l) { return ['CROACXPRESS TESTE - CORRIDA DA SERRA'].concat(l.map(function (c, i) { return (i + 1) + ') ' + seg(c.t) + ' s, ' + fim(c).toLowerCase() + ' | trechos: ' + trechos(c).map(seg).join(' / '); })).join('\n'); };
  // o jogo responde quando o dedo encosta, e o navegador só deixa copiar depois que ele solta: tenta de novo em seguida
  var copiar = function (s, diz) { var foi = function () { diz('TEMPOS COPIADOS! É SÓ COLAR NA MENSAGEM.', 3); }, vai = function (n) { var nao = function () { if (n) setTimeout(function () { vai(n - 1); }, 350); else diz('NÃO DEU PARA COPIAR. TIRE UMA FOTO DA TELA.', 3); }; try { navigator.clipboard.writeText(s).then(foi, nao); } catch (e) { nao(); } }; vai(4); };
  window.__corrida = {
    guardar: function (c) { var l = ler(); l.push(c); por(l); },
    tela: function (qual, J) {
      var l = ler(), n = l.length, c = l[n - 1], lista = qual === 'tempos', limpar = qual === 'limpar', volta = { rot: 'VOLTAR', acao: J.voltar };
      if (limpar) return { titulo: 'APAGAR OS TEMPOS DE TESTE?', linhas: ['SÓ A LISTA DESTE RESUMO.', 'AS MEDALHAS E O PLACAR DO JOGO FICAM.'], itens: [{ rot: 'SIM, APAGAR', cor: 14, f: function () { por([]); J.avisar('LISTA VAZIA', 1.6); J.ir('corrida:resumo'); } }, { rot: 'NÃO', acao: 'voltar' }] };
      var m = { titulo: lista ? 'TODOS OS TEMPOS' : 'RESUMO DA CORRIDA', itens: [{ rot: 'CORRER', cor: 11, f: J.correr }] };
      if (n) m.itens.push(lista ? { rot: 'APAGAR', cor: 14, f: function () { J.ir('corrida:limpar'); } } : { rot: 'TEMPOS', cor: 6, f: function () { J.ir('corrida:tempos'); } }, { rot: 'COPIAR', cor: 12, f: function () { copiar(texto(l), J.avisar); } });
      volta.cor = 9; m.itens.push(volta);
      m.desenha = function (o) {
        var pw = Math.min(o.W - 20 - o.M.e - o.M.d, 320), ph = 158, x = Math.round((o.W - pw) / 2), y = Math.max(11, Math.round((o.H - ph) / 2) + 3) + o.sobe, k = m.itens.length, wb = Math.floor((pw - 20 - (k - 1) * 5) / k), dir = function (s, bx, by, cor) { o.T(s, bx - o.P.medir(s), by, cor); };
        o.P.cartao(o.g, x, y, pw, ph, m.titulo); var cor = function (q) { return q.m < 0 ? 13 : [7, 9, 7, 10][q.m]; };
        if (!n) o.P.centro(o.g, 'NENHUMA CORRIDA AINDA. TOQUE EM CORRER!', o.W / 2, y + 60, 7);
        else if (lista) l.slice(-20).forEach(function (q, i) { var de = Math.max(0, n - 20), bx = x + 12 + (i >= 10 ? pw / 2 : 0), by = y + 18 + (i % 10) * 11; dir((de + i + 1) + '.', bx + 16, by, 13); dir(seg(q.t), bx + 46, by, 7); o.T(fim(q), bx + 54, by, cor(q)); });
        else {
          var X = [x + 12, x + pw * 0.56, x + pw * 0.75, x + pw - 12], tr = trechos(c), dif = tr.map(function (v, i) { return v - ROBO[i]; }), pior = dif.indexOf(Math.max.apply(null, dif));
          o.T('CORRIDA ' + n + ': ' + seg(c.t) + ' S - ' + fim(c), X[0], y + 17, cor(c));
          o.T('PORTAL', X[0], y + 30, 13); dir('RELÓGIO', X[1], y + 30, 13); dir('TRECHO', X[2], y + 30, 13); dir('ALÉM DO ROBÔ', X[3], y + 30, 13);
          NOMES.forEach(function (s, i) { var by = y + 41 + i * 11, tem = i < tr.length, d = dif[i], q = i === pior && d > 0.05 ? 9 : 7; if (i % 2 === 0) o.ret(x + 8, by - 3, pw - 16, 11, 0); o.T(s, X[0], by, tem ? q : 13); if (!tem) return dir('-', X[1], by, 13); dir(seg(c.p[i]), X[1], by, q); dir(seg(tr[i]), X[2], by, q); dir((d > 0.05 ? '+' : d < -0.05 ? '-' : '') + seg(Math.abs(d)), X[3], by, d < -0.05 ? 11 : q); });
        }
        m.itens.forEach(function (it, i) { var bx = x + 10 + i * (wb + 5), by = y + ph - 29; o.botao(bx, by, wb, 22, it.rot, it.cor); o.itens.push({ x: bx, y: by, w: wb, h: 22, i: i }); });
      };
      return m;
    },
  };
  // o app ficou aberto por trás e saiu versão nova: quem volta para ele no menu inicial já recebe a nova
  var minha = null, ver = function () { return fetch('js/main.js', { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.ok ? r.headers.get('etag') : null; }).catch(function () { return null; }); };
  ver().then(function (v) { minha = v; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && minha && window.__noMenu && window.__noMenu()) ver().then(function (v) { if (v && v !== minha) location.reload(); }); });
})();
