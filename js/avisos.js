// Um erro que quebra o jogo vira um recado simples na tela, e o texto técnico vai para a nossa lista de consertos (api/_rotas/erro.js), sem dizer de quem.
// Fica em arquivo próprio: a política de segurança do site (CSP em vercel.json) não deixa rodar script escrito dentro da página.
(function () {
  var publicado = typeof __PRODUCAO__ !== 'undefined', avisa = publicado && !(typeof __PORTAL__ !== 'undefined' && __PORTAL__), contados = {}, quantos = 0, some = 0;
  window.__avisar = function (msg, passa) {
    var a = document.getElementById('aviso'); if (!a) return; a.hidden = false; a.textContent = msg; clearTimeout(some); if (passa) some = setTimeout(function () { a.hidden = true; }, 9000);
  };
  function ingles() { var l = window.__idioma ? window.__idioma.lang : navigator.language; return !/^pt/i.test(l || 'pt'); }
  function contar(erro, onde) {
    if (!avisa || navigator.webdriver || quantos >= 5 || contados[erro]) return; contados[erro] = 1; quantos++;
    var v = typeof __VERSAO_JOGO__ !== 'undefined' ? __VERSAO_JOGO__ : '';
    try { fetch('/api/erro', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ erro: String(erro).slice(0, 300), onde: String(onde).slice(0, 120), versao: v.slice(0, 16), tela: innerWidth + 'x' + innerHeight }) }).catch(function () {}); } catch (e) {}
  }
  function quebrou(erro, onde) {
    if (!publicado) { window.__avisar('Erro: ' + erro + (onde ? '\n' + onde : '')); return; }   // na bancada, o erro inteiro
    contar(erro, onde); var abrindo = !!document.getElementById('carregando');   // ainda abrindo: o recado fica; jogando: some sozinho
    window.__avisar(abrindo ? (ingles() ? 'The game could not open. Check your internet and reload the page. Your progress is safe.' : 'O jogo não conseguiu abrir. Veja a internet e recarregue a página. O seu progresso está guardado.')
      : (ingles() ? 'Something went wrong, but your progress is safe. If the game freezes, close it and open it again.' : 'Algo deu errado, mas o seu progresso está guardado. Se o jogo travar, feche e abra de novo.'), !abrindo);
  }
  window.addEventListener('error', function (e) {
    if (publicado && (!e.filename || e.filename.indexOf(location.origin) !== 0)) return;   // erro do anúncio ou de extensão do navegador: não é do jogo
    quebrou(e.message || e, e.filename ? e.filename.split('/').pop() + ':' + e.lineno + ':' + e.colno : '');
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason, n = r && r.name; if (publicado && /^(AbortError|NotAllowedError|TimeoutError)$/.test(n || '')) return;   // som ou tela cheia recusados pelo aparelho, pedido cancelado
    quebrou((r && r.message) || r, ((r && r.stack) || '').split('\n').filter(function (l) { return l.indexOf(location.origin) >= 0; }).slice(0, 1).join('').replace(/^.*\//, '').replace(/[)\s]+$/, ''));
  });
})();
