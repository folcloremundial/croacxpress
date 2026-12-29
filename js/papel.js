// Desenho 2D da interface (script comum, roda antes de tudo), com a cara do picoCAD: a letra 3×5 do PICO-8, só em
// maiúsculas, cantos retos, botões que são blocos de duas faces com xadrez na passagem, e os desenhos gravados do modelo 3D
// do jogo (assets/quadros.png, feitos por tools/sapo/gravar-quadros.mjs). Usado pela tela de carregamento, pelo menu e pelos
// cartões (window.__papel). Só as 16 cores do PICO-8; nada de canto redondo, letra redonda nem sapo desenhado à mão.
(function () {
  var PAL = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'];
  // a cor da mesma face na sombra (docs/referencia-visual/ESTILO.md, seção 7)
  var SOMBRA = [0, 0, 1, 1, 2, 1, 5, 6, 2, 4, 9, 3, 13, 5, 8, 4];
  // letra 3×5: linhas de cima para baixo, 3 bits cada
  var G = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111',
    4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
    ' ': '000000000000000', '.': '000000000000010', ',': '000000000010100', '!': '010010010000010', '?': '110001010000010', ':': '000010000010000', ';': '000010000010100',
    '-': '000000111000000', '/': '001001010100100', "'": '010010000000000', '(': '010100100100010', ')': '010001001001010', '+': '000010111010000',
    '"': '101101000000000', '=': '000111000111000', '>': '100010001010100', '<': '001010100010001', '%': '101001010100101', '*': '000101010101000',
    '“': '101101000000000', '”': '101101000000000', '…': '000000000000101', '→': '000010111010000',
    '·': '000000010000000', '#': '101111101111101', '$': '011110010011110', '@': '011101111100011', '€': '011110111110011',
  };
  var AC = { 'Á': 'Aa', 'À': 'Ac', 'Â': 'Ah', 'Ã': 'At', 'É': 'Ea', 'Ê': 'Eh', 'Í': 'Ia', 'Ó': 'Oa', 'Ô': 'Oh', 'Õ': 'Ot', 'Ú': 'Ua', 'Ç': 'Cd' };
  var MARCA = { a: [[2, -2]], c: [[0, -2]], h: [[1, -2], [0, -1], [2, -1]], t: [[0, -1], [1, -2], [2, -1]], d: [[1, 5], [0, 6]] };
  var tr = function (s) { var I = window.__idioma; return I ? I.tr(s) : s; };   // idioma.js: tudo o que se escreve ou mede passa pela tradução. o.cru = pedaço de frase já traduzida
  function medida(s, o) { return Math.max(0, (s.length * 4 - 1) * ((o && o.e) || 1)); }
  function medir(s, o) { return medida(o && o.cru ? s : tr(s), o); }
  /** escreve; y = alto da letra (5 pixels × e). o: { e: escala, sombra: cor, contorno: cor } */
  // letra pronta: escrever um texto são dezenas de retângulos (9 vezes isso com contorno), e a interface é refeita a cada quadro. Texto que se
  // repete vira uma figurinha e sai numa cópia só, com os mesmos pixels. Só no papel da interface (g.prontas), que não gira nem estica
  var PRONTAS = new Map(), VISTOS = new Set();
  function texto(g, s, x, y, cor, o) {
    if (!g.prontas) return escrever(g, s, x, y, cor, o);
    o = o || {}; if (!o.cru) s = tr(s); s = String(s).toUpperCase(); var k = s + '|' + cor + '|' + (o.e || 1) + '|' + o.sombra + '|' + o.contorno, f = PRONTAS.get(k), e = o.e || 1, B = 2 * e + 2;
    if (!f) {
      if (!VISTOS.has(k)) { if (VISTOS.size > 600) VISTOS.clear(); VISTOS.add(k); return risca(g, s, x, y, cor, o); }   // número que não para de mudar não vira figurinha
      if (PRONTAS.size > 240) PRONTAS.clear();
      f = document.createElement('canvas'); f.width = Math.max(1, medida(s, o)) + 2 * B; f.height = 5 * e + 2 * B + 2 * e; risca(f.getContext('2d'), s, B, B, cor, o); PRONTAS.set(k, f);
    }
    g.drawImage(f, Math.round(x) - B, Math.round(y) - B); return medida(s, o);
  }
  function escrever(g, s, x, y, cor, o) { return risca(g, o && o.cru ? s : tr(s), x, y, cor, o); }
  function risca(g, s, x, y, cor, o) {
    o = o || {}; s = String(s).toUpperCase(); var e = o.e || 1; x = Math.round(x); y = Math.round(y);
    function passa(dx, dy, c) {
      g.fillStyle = PAL[c];
      for (var i = 0; i < s.length; i++) {
        var a = AC[s[i]], gl = G[a ? a[0] : s[i]] || G['?'], X = x + dx + i * 4 * e, Y = y + dy;
        for (var r = 0; r < 5; r++) for (var k = 0; k < 3; k++) if (gl[r * 3 + k] === '1') { var n = 1; while (k + n < 3 && gl[r * 3 + k + n] === '1') n++; g.fillRect(X + k * e, Y + r * e, n * e, e); k += n; }
        if (a) MARCA[a[1]].forEach(function (m) { g.fillRect(X + m[0] * e, Y + m[1] * e, e, e); });
      }
    }
    if (o.contorno !== undefined) for (var p = -1; p <= 1; p++) for (var q = -1; q <= 1; q++) if (p || q) passa(p, q, o.contorno);
    if (o.sombra !== undefined) passa(e > 1 ? 0 : 1, o.contorno !== undefined ? 2 : 1, o.sombra);
    passa(0, 0, cor); return medida(s, o);
  }
  function centro(g, s, cx, y, cor, o) { texto(g, s, Math.round(cx - medir(s, o) / 2), y, cor, o); }
  function quebrar(s, max, o) {
    var l = [], a = ''; tr(s).split(' ').forEach(function (p) { var t = a ? a + ' ' + p : p; if (a && medida(t, o) > max) { l.push(a); a = p; } else a = t; }); if (a) l.push(a); if (window.__idioma) l.forEach(window.__idioma.pronto); return l;
  }
  // letra de bloco do título: cada pixel vira um cubinho, com a face de baixo na sombra
  var GG = { O: '111101101101111', D: '110101101101110', J: '001001001101111' };
  function bloco3(g, s, x, y, e, luz, cor, fim) {
    var i, k, f = Math.max(2, Math.round(e * 0.7));
    function cada(fn) { for (i = 0; i < s.length; i++) { var gl = GG[s[i]] || G[s[i]] || G[' ']; for (k = 0; k < 15; k++) if (gl[k] === '1') fn(x + i * 4 * e + (k % 3) * e, y + ((k / 3) | 0) * e, (k / 3) | 0, k < 3 || gl[k - 3] !== '1', k > 11 || gl[k + 3] !== '1'); } }
    g.fillStyle = PAL[0]; cada(function (X, Y) { g.fillRect(X - 1, Y - 1, e + 2, e + 2 + f); });
    cada(function (X, Y, r, a, b) { if (!b) return; g.fillStyle = PAL[SOMBRA[fim]]; g.fillRect(X, Y + e, e, f); pontilhado(g, X, Y + e, e, 1, fim); });
    cada(function (X, Y, r, a) {
      g.fillStyle = PAL[r < 2 ? cor : fim]; g.fillRect(X, Y, e, e); if (r === 2) pontilhado(g, X, Y, e, Math.ceil(e / 2), cor);
      if (a && e > 2) { g.fillStyle = PAL[luz]; g.fillRect(X, Y, e, 1); }
    });
  }
  var padroes = {};
  /** xadrez de uma cor só (um padrão pronto por cor: custa um desenho por linha de canto, e não um por pixel) */
  function pontilhado(g, x, y, w, h, cor, r) {
    if (!padroes[cor]) { var c = document.createElement('canvas'); c.width = c.height = 2; var q = c.getContext('2d'); q.fillStyle = PAL[cor]; q.fillRect(0, 0, 1, 1); q.fillRect(1, 1, 1, 1); padroes[cor] = q.createPattern(c, 'repeat'); }
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); r = r || 0; g.fillStyle = padroes[cor];
    for (var j = 0; j < r; j++) { g.fillRect(x + r - j, y + j, w - 2 * (r - j), 1); g.fillRect(x + r - j, y + h - 1 - j, w - 2 * (r - j), 1); } g.fillRect(x, y + r, w, h - 2 * r);
  }
  function ret(g, x, y, w, h, c) { g.fillStyle = PAL[c]; g.fillRect(Math.round(x), Math.round(y), w, h); }
  // tema da skin mítica: { fio, etiqueta, letra, forma, ... } de catalogo.js. Muda a cor do fio e da etiqueta e põe um enfeite nos cantos;
  // o desenho do cartão continua sendo o das lições. Sem skin mítica: null, e tudo é como sempre
  var TEMA = null;
  function fio() { return TEMA ? TEMA.fio : 13; }
  var ENFEITE = { flor: ['.22.22.', '2112112', '2113112', '.23332.', '2113112', '2112112', '.22.22.'], chama: ['...1...', '..11...', '..121.1', '.1221.1', '1223211', '1233321', '.12321.'], lua: ['..111..', '.1122..', '112....', '112...3', '112..33', '.1122.3', '..111..'] };
  var CORES_ENF = { flor: [14, 8, 10], chama: [8, 9, 10], lua: [10, 9, 7] };
  function enfeite(g, forma, x, y, esp) { var d = ENFEITE[forma], c = CORES_ENF[forma]; if (!d) return; for (var p = 0; p < 2; p++) for (var j = 0; j < 7; j++) for (var i = 0; i < 7; i++) { var k = d[j][esp ? 6 - i : i]; if (k === '.') continue; if (p) ret(g, x + i, y + j, 1, 1, c[+k - 1]); else ret(g, x + i - 1, y + j - 1, 3, 3, 0); } }
  /** quadro reto: contorno preto, fio de cor e fundo */
  function painel(g, x, y, w, h, fundo, linha) { ret(g, x - 1, y - 1, w + 2, h + 2, 0); ret(g, x, y, w, h, linha === undefined ? fio() : linha); ret(g, x + 1, y + 1, w - 2, h - 2, fundo === undefined ? 1 : fundo); }
  /** botão: um bloco visto de frente e de cima. A face de cima é a cor; a da frente, a sombra dela, com xadrez na passagem */
  function bloco(g, x, y, w, h, cor, apertado) {
    var f = Math.max(3, Math.round(h * 0.22)), d = apertado ? f - 1 : 0; ret(g, x - 1, y - 1 + d, w + 2, h + 2 - d, 0);
    ret(g, x, y + d, w, h - d, SOMBRA[cor]); ret(g, x, y + d, w, h - f, cor); pontilhado(g, x, y + h - f + d, w, Math.min(2, f - d), cor);
  }
  /** etiqueta chapada, como o "#picoCAD" laranja das fotos */
  function etiqueta(g, s, x, y, cor, letra, o) { var w = medir(s, o) + 6, h = 5 * ((o && o.e) || 1) + 6; ret(g, x, y, w, h, cor === undefined ? (TEMA ? TEMA.etiqueta : 9) : cor); texto(g, s, x + 3, y + 3, letra === undefined ? (cor === undefined && TEMA ? TEMA.letra : 1) : letra, o); return w; }
  // Ilustrações da Loja em pixel art: cada célula usa uma das 16 cores PICO-8.
  // Rasterização direta no canvas, sem SVG, suavização ou carregamento assíncrono.
  var PIXEL = {
    moeda: ["....AAAAA....","...A66666A...","..A6666666A..",".A666666666A.","A66666A66666A","A6666AAA6666A","A66666A66666A",".A666666666A.","..A6666666A..","...A66666A...","....AAAAA...."],
    punhado: ["......AA......",".....A99A.....",".....A99A.....","......44......",".....4444.....","....455554....","...45555554...","..4555555554..","..4555AA5554..",".4555AAAA5554.",".4555AAAA5554.",".455555555554.","..4555555554..","...44444444...","....444444....",".....4444....."],
    saco: ["......AA......",".....A99A.....",".....A99A.....","......44......",".....4444.....","....455554....","...45555554...","..4555555554..",".455555555554.",".4555AA555554.",".455AAAAA5554.","4555AAAAA55554","45555555555554",".455555555554.","..4444444444..","...44444444..."],
    bau: ["....AAAAAA....","...A666666A...","..A66666666A..","..4444444444..",".455555555554.","45555555555554","4555AAAAAA5554","4555A66666A5554","4555A66666A5554","4555A66666A5554","4555AAAAAA5554","45555555555554",".444444444444.","..4444444444..","...44444444...","....444444...."]
  };
  var PIXEL_COR = { '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, A: 10, B: 11, C: 12, D: 13, E: 14, F: 15 };
  function pixelArt(g, nome, x, y, w, h) {
    var mapa = PIXEL[nome]; if (!mapa) return false;
    g.save(); g.imageSmoothingEnabled = false;
    for (var j = 0; j < mapa.length; j++) for (var i = 0; i < mapa[j].length; i++) {
      var c = mapa[j][i]; if (c === '.' || c === ' ') continue;
      g.fillStyle = PAL[PIXEL_COR[c]];
      var x0 = Math.floor(x + i * w / mapa[j].length), x1 = Math.ceil(x + (i + 1) * w / mapa[j].length);
      var y0 = Math.floor(y + j * h / mapa.length), y1 = Math.ceil(y + (j + 1) * h / mapa.length);
      g.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    g.restore(); return true;
  }
  function moeda(g, x, y, cor) {
    if (pixelArt(g, 'moeda', x - 1, y - 1, 9, 9)) return;
    ret(g, x + 1, y, 5, 7, cor); ret(g, x, y + 1, 7, 5, cor); ret(g, x + 3, y + 2, 1, 3, 1); ret(g, x + 1, y + 1, 2, 1, 7);
  }
  /** Pacotes da Loja: punhado, saco e baú desenhados em pixels da paleta PICO-8. */
  function sacoMoedas(g, tipo, cx, cy, tamanho) {
    var nome = tipo === 'saco' || tipo === 'bau' ? tipo : 'punhado', w = tamanho, h = tamanho * 0.94;
    return pixelArt(g, nome, cx - w / 2, cy - h / 2, w, h);
  }
  /** O CARTÃO DO JOGO, o mesmo das lições do treino, para TODO quadro novo: contorno preto, fio lilás, azul-noite, etiqueta chapada
   *  colada no canto e, do outro lado, o contador. o: { cor, letra: da etiqueta; canto: texto; moedas: [[quanto, cor, antes], ...] } */
  function cartao(g, x, y, w, h, titulo, o) {
    o = o || {}; painel(g, x, y, w, h); if (titulo) etiqueta(g, titulo, x + 1, y + 1, o.cor, o.letra); var X = x + w - 4;
    (o.moedas || []).forEach(function (m) { var s = (m[2] || '') + m[0]; X -= medir(s); texto(g, s, X, y + 4, 7); X -= 9; moeda(g, X, y + 3, m[1]); X -= 6; });
    if (o.canto) texto(g, o.canto, X - medir(o.canto), y + 4, fio());
    if (TEMA) { enfeite(g, TEMA.forma, x + w - 4, y - 3, true); enfeite(g, TEMA.forma, x - 3, y + h - 4); enfeite(g, TEMA.forma, x + w - 4, y + h - 4, true); }   // três cantos: no quarto fica a etiqueta
  }
  /** o risco lilás que separa a cena do que está escrito */
  function risco(g, x, y, w) { ret(g, x, y, w, 1, fio()); }
  /** o mesmo risco, em pé: separa a cena da lista */
  function coluna(g, x, y, h) { ret(g, x, y, 1, h, fio()); }
  /** linha de lista: a escolhida vira um bloco; as outras são só um pontilhado embaixo */
  function linha(g, x, y, w, h, sel) { if (sel) bloco(g, x, y, w, h - 1, 10); else pontilhado(g, x, y + h - 1, w, 1, 5); }
  function disco(g, cx, cy, r, cor, ry) { ry = ry || r; g.fillStyle = PAL[cor]; for (var j = -Math.floor(ry); j <= ry; j++) { var w = Math.round(Math.sqrt(Math.max(0, 1 - j * j / (ry * ry + 0.5))) * r); g.fillRect(Math.round(cx) - w, Math.round(cy) + j, w * 2 + 1, 1); } }
  function carta(g, x, y, w, h, cor) { w = w || 13; h = h || 9; x = Math.round(x); y = Math.round(y); g.fillStyle = PAL[1]; g.fillRect(x - 1, y, w + 2, h); g.fillRect(x, y - 1, w, h + 2); g.fillStyle = PAL[cor === undefined ? 7 : cor]; g.fillRect(x, y, w, h); g.fillStyle = PAL[6]; for (var i = 0; i < w; i++) g.fillRect(x + i, y + Math.round((1 - Math.abs(i - (w - 1) / 2) / ((w - 1) / 2)) * h * 0.55), 1, 1); g.fillStyle = PAL[8]; g.fillRect(x + (w >> 1) - 1, y + Math.round(h * 0.5) - 1, 3, 2); g.fillRect(x + (w >> 1), y + Math.round(h * 0.5) + 1, 1, 1); }
  // ── desenhos gravados do modelo 3D ──
  var Q = window.__desenhos || {}, img = new Image(), pronta = false; img.onload = function () { pronta = true; }; img.src = 'assets/quadros.png';
  /** desenha 'nome' com o pé em (x, y). o: { esp: espelhado, e: escala } */
  function quadro(g, nome, x, y, o) {
    var q = Q[nome]; if (!q || !pronta) return; var e = (o && o.e) || 1; x = Math.round(x); y = Math.round(y); g.imageSmoothingEnabled = false;
    if (o && o.esp) { g.save(); g.translate(x, y); g.scale(-e, e); g.drawImage(img, q[0], q[1], q[2], q[3], -q[4], -q[5], q[2], q[3]); g.restore(); }
    else g.drawImage(img, q[0], q[1], q[2], q[3], x - q[4] * e, y - q[5] * e, q[2] * e, q[3] * e);
  }
  window.__papel = { PAL: PAL, SOMBRA: SOMBRA, G: G, texto: texto, centro: centro, medir: medir, quebrar: quebrar, bloco3: bloco3, ret: ret, painel: painel, cartao: cartao, risco: risco, coluna: coluna, enfeite: enfeite, tema: function (t) { TEMA = t; }, temaAtual: function () { return TEMA; }, linha: linha, moeda: moeda, sacoMoedas: sacoMoedas, bloco: bloco, etiqueta: etiqueta, pontilhado: pontilhado, disco: disco, carta: carta, quadro: quadro };
})();
