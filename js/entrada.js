// Porta de entrada no celular (script comum, roda antes do resto da página). Quem abre croacxpress.com.br pelo navegador do celular vê primeiro o site:
// o que é o jogo, como jogar, dicas e as páginas (Guia, Personagens...), com um botão JOGAR AGORA fixo no alto. O jogo só começa a montar o 3D quando a
// pessoa toca nele (main.js espera window.__entrada.espera). No computador, no pacote dos portais e em quem já está jogando nesta aba (o jogo recarrega a
// página em alguns momentos), nada muda: abre direto no jogo. Os botões "Jogar agora" do site levam a /#jogar, que também abre direto.
// App instalado: pelo ícone ele abre o start_url do manifest (./#jogar) e vai direto ao jogo. No Android ele também abre quando a pessoa toca num link do
// croacxpress.com.br (busca do Google, WhatsApp...); aí o endereço vem sem #jogar e a pessoa vê o site, como no navegador. No iPhone o app da tela de
// início nunca abre por link, e quem instalou antes guarda o start_url antigo, então lá ele segue direto ao jogo.
(function () {
  var raiz = document.documentElement, busca = location.search, sobre = document.getElementById('sobre'), botao = document.getElementById('jogar');
  var portal = typeof __PORTAL__ !== 'undefined' && __PORTAL__, teste = /(^\?|&)entrada=1(&|$)/.test(busca);
  var jogando = false; try { jogando = sessionStorage.getItem('croac-jogando') === '1'; } catch (e) {}
  var media = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  var celular = media('(pointer: coarse)') && media('(hover: none)'), iphoneInstalado = navigator.standalone === true;
  // volta do pagamento, loja aberta pelo portal e modos de teste trazem algo no endereço: vão direto ao jogo. O robô de testes também (navigator.webdriver)
  var direto = location.hash === '#jogar' || (busca && !teste) || navigator.webdriver;
  if (location.hash === '#jogar') try { history.replaceState(null, '', location.pathname + busca); } catch (e) {}
  if (portal || !sobre || !botao || (!teste && (!celular || iphoneInstalado || jogando || direto))) return;
  var en = false; try { var s = localStorage.getItem('croacxpress-idioma'); en = s ? s === 'en' : !/^pt/i.test(navigator.language || ''); } catch (e) {}
  if (en) { botao.textContent = 'PLAY NOW'; botao.lang = 'en'; }
  var abrir; window.__entrada = { espera: new Promise(function (r) { abrir = r; }) };
  raiz.classList.add('entrada');
  botao.addEventListener('click', function () {
    try { sessionStorage.setItem('croac-jogando', '1'); } catch (e) {}
    raiz.classList.remove('entrada'); sobre.scrollTop = 0; botao.blur(); abrir();
  }, { once: true });
})();
