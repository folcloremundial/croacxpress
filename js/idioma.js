// Idioma do jogo (script comum, roda antes de papel.js). O jogo inteiro continua escrito em português: a troca acontece só na hora de mostrar
// (papel.js e ui.js chamam tr). Lógica, vozes e jogo salvo nunca veem a tradução. O dicionário (ingles.js) só é baixado por quem joga em inglês.
// A escolha fica numa chave própria do localStorage; sem escolha, vale o idioma do navegador: começa com "pt" → português, qualquer outro → inglês.
// main.js também o importa: se este arquivo falhar na rede, a cópia de dentro do main.js assume e o jogo abre do mesmo jeito.
(function () {
  if (window.__idioma) return;
  var CHAVE = 'croacxpress-idioma', salvo = null; try { salvo = localStorage.getItem(CHAVE); } catch (e) {}
  var I = window.__idioma = { lang: salvo === 'pt' || salvo === 'en' ? salvo : /^pt/i.test(navigator.language || '') ? 'pt' : 'en', faltas: new Set() };
  // o que aparece antes de o dicionário chegar: a tela de abertura
  var D = { 'SEPARANDO AS CARTAS...': 'SORTING THE LETTERS...', 'ESTICANDO A LÍNGUA...': 'STRETCHING THE TONGUE...', 'CONFERINDO O MAPA DO BREJO...': 'CHECKING THE MARSH MAP...', 'ACORDANDO OS VIZINHOS...': 'WAKING UP THE NEIGHBORS...', 'AJEITANDO O QUEPE...': 'STRAIGHTENING THE CAP...', 'CONTANDO OS VAGA-LUMES...': 'COUNTING THE FIREFLIES...', 'CHEGOU!': 'YOU MADE IT!' };
  var MOLDES = [], ANTES = [], DEPOIS = [], CACHE = new Map(), FEITO = new Set(), tem = function (k) { return Object.prototype.hasOwnProperty.call(D, k); };
  var FALA = /^([^:]{2,24}):\s*([\s\S]+)$/, PARTES = /(\. |! |\? |: | - | · |, | \(|\) |\/|\n)/, LETRAS = /[A-ZÀ-Ý]{2}/, CONTA = /^(.+) (\d+(?:\/\d+)?)$/;
  /** o dicionário chegou: { D: frases, P: frases com {0}, {1}..., A: começos, F: finais } */
  I.dicionario = function (q) {
    for (var k in q.D) D[k] = q.D[k];
    MOLDES = Object.keys(q.P).map(function (p) {
      var ordem = [], re = p.split(/(\{\d+\})/).map(function (s) { if (/^\{\d+\}$/.test(s)) { ordem.push(+s.slice(1, -1)); return '([\\s\\S]*?)'; } return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
      return { ini: p.split('{')[0], re: new RegExp('^' + re + '$'), ordem: ordem, en: q.P[p], peso: p.replace(/\{\d+\}/g, '').length };
    }).sort(function (a, b) { return b.peso - a.peso; });
    var lista = function (o) { return Object.keys(o).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return [k, o[k]]; }); }; ANTES = lista(q.A); DEPOIS = lista(q.F);
    CACHE.clear(); FEITO.clear(); I.chegou = true;
  };
  function exata(u) { return tem(u) ? D[u] : /^\d+ DE \d+\.?$/.test(u) ? u.replace('DE', 'OF') : null; }   // troféus: "0 DE 50."
  /** traduz só se achar um jeito; senão null */
  function acha(u, fundo) {
    var r = exata(u), i, m, k; if (r !== null) return r; if (FEITO.has(u) || !LETRAS.test(u)) return u; if (fundo > 5) return null;
    m = CONTA.exec(u); if (m) { r = exata(m[1]); if (r !== null) return r + ' ' + m[2]; }   // "FÔLEGO 2/4"
    m = FALA.exec(u); if (m && tem(m[1])) { k = m[2].trim(); r = exata(k); if (r === null) r = moldeDe(k, fundo + 1); if (r !== null) return D[m[1]] + ': ' + r; }
    for (i = 0; i < MOLDES.length; i++) {
      var q = MOLDES[i]; if (q.ini && u.slice(0, q.ini.length) !== q.ini) continue; m = q.re.exec(u); if (!m) continue; var v = {}, falta = false;
      for (k = 0; k < q.ordem.length; k++) { var c = m[k + 1], t = !LETRAS.test(c) ? null : q.peso < 6 ? exata(c.trim()) : acha(c.trim(), fundo + 1); if (LETRAS.test(c) && t === null) falta = true; v[q.ordem[k]] = t === null ? c : c.replace(c.trim(), function () { return t; }); }
      if (falta && q.peso < 6) continue;   // molde curto ("{0} SELO{1}") só vale com pedaços conhecidos: senão pode ser outra frase
      return q.en.replace(/\{(\d+)\}/g, function (_, n) { return v[n] === undefined ? '' : v[n]; });
    }
    m = FALA.exec(u); if (m && tem(m[1])) return D[m[1]] + ': ' + solta(m[2], fundo + 1);
    for (i = 0; i < ANTES.length; i++) if (u.slice(0, ANTES[i][0].length) === ANTES[i][0]) return ANTES[i][1] + solta(u.slice(ANTES[i][0].length), fundo + 1);
    for (i = 0; i < DEPOIS.length; i++) if (u.slice(-DEPOIS[i][0].length) === DEPOIS[i][0]) return solta(u.slice(0, -DEPOIS[i][0].length), fundo + 1) + DEPOIS[i][1];
    return emendas(u, fundo + 1);
  }
  /** várias frases conhecidas emendadas: traduz cada uma, sempre na emenda mais comprida que der */
  function emendas(u, fundo) {
    var p = u.split(PARTES); if (p.length < 3) return null; var saida = '', achou = false, i = 0, sobra = [];
    while (i < p.length) {
      var j, r = null; for (j = p.length; j > i; j--) { var s = p.slice(i, j).join(''), a = s.trim(); if (!a) continue; r = exata(a); if (r === null && j < p.length) { var b = exata((s + p[j].trimEnd()).trim()); if (b !== null && /[.!?]/.test(p[j])) { r = b; s += p[j].trimEnd(); p[j] = p[j].slice(p[j].trimEnd().length); } } if (r === null && s !== u && fundo < 4 && j - i <= 5 && LETRAS.test(a)) { var w = moldeDe(a, fundo + 1); if (w !== null) r = w; } if (r !== null) { saida += s.replace(a, function () { return r; }); achou = true; break; } }
      if (r === null) { saida += p[i]; if (LETRAS.test(p[i]) && !FEITO.has(p[i].trim())) sobra.push(p[i].trim()); j = i + 1; } i = j;
    }
    if (achou) sobra.forEach(falta); return achou ? saida : null;
  }
  function moldeDe(u, fundo) { for (var i = 0; i < MOLDES.length; i++) { var q = MOLDES[i]; if (q.peso > 5 && u.slice(0, q.ini.length) === q.ini && q.re.test(u)) return acha(u, fundo); } return null; }
  function solta(s, fundo) { var a = s.trim(); if (!a) return s; var r = acha(a, fundo); if (r === null) { falta(a); return s; } return s.replace(a, function () { return r; }); }
  function falta(s) { if (LETRAS.test(s) && I.faltas.size < 3000) I.faltas.add(s); }
  /** o texto como deve aparecer. Em português devolve o próprio texto. I.antes (teclas.js) troca a frase antes de traduzir */
  I.tr = function (s) {
    if (I.antes && typeof s === 'string') s = I.antes(s);
    if (I.lang !== 'en' || s === null || s === undefined) return s; s = String(s); var r = CACHE.get(s); if (r !== undefined) return r;
    r = FEITO.has(s.toUpperCase().trim()) ? s : solta(s.toUpperCase(), 0).replace(/(\d),(\d)/g, '$1.$2'); if (r === s.toUpperCase()) r = s; if (CACHE.size > 4000) CACHE.clear(); if (FEITO.size > 9000) FEITO.clear();
    CACHE.set(s, r); FEITO.add(r.toUpperCase().trim()); return r;
  };
  /** marca um texto que já está no idioma certo (linha cortada de uma frase traduzida, documento em inglês) */
  I.pronto = function (s) { if (I.lang === 'en') { FEITO.add(s.toUpperCase().trim()); CACHE.set(s, s); } return s; };
  /** para rótulos lidos em voz alta e caixas de texto da página */
  I.rotulo = function (s) { if (I.lang !== 'en') return s; var r = I.tr(s); return r === s ? s : /@/.test(r) ? r.toLowerCase() : r.charAt(0).toUpperCase() + r.slice(1).toLowerCase(); };
  function baixa() {
    return I.baixando = I.baixando || new Promise(function (ok, erro) { var e = document.createElement('script'); e.src = 'js/ingles.js'; e.onload = function () { if (I.chegou) ok(); else erro(); }; e.onerror = function () { I.baixando = null; e.remove(); erro(); }; document.head.appendChild(e); });
  }
  function pagina() { document.documentElement.lang = I.lang === 'en' ? 'en' : 'pt-BR'; var t = document.getElementById('tela'), c = document.getElementById('carregando'); if (t) t.setAttribute('aria-label', I.lang === 'en' ? 'CroacXpress: the mail frog in Marsh Valley' : 'CroacXpress: o sapo carteiro no Vale do Brejo'); if (c) c.setAttribute('aria-label', I.lang === 'en' ? 'Opening CroacXpress' : 'Abrindo o CroacXpress'); }
  /** troca na hora e guarda a escolha. Sem internet para baixar o dicionário, fica como estava e devolve false */
  I.trocar = function (l) {
    l = l || (I.lang === 'en' ? 'pt' : 'en');
    var poe = function () { I.lang = l; CACHE.clear(); FEITO.clear(); try { localStorage.setItem(CHAVE, l); } catch (e) {} pagina(); return true; };
    return l === 'pt' || I.chegou ? Promise.resolve(poe()) : baixa().then(poe, function () { return false; });
  };
  /** main.js espera por isto antes de montar o jogo. Se o dicionário não vier, o jogo abre em português (sem gravar a escolha) */
  I.espera = I.lang === 'en' ? baixa().catch(function () { I.lang = 'pt'; pagina(); }) : Promise.resolve();
  I.botao = function () { return I.lang === 'en' ? I.pronto('LANGUAGE: EN / PT') : 'IDIOMA: PT / EN'; };
  I.pagina = pagina; pagina();
})();
