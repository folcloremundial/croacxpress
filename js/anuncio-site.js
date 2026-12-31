// As páginas de texto do site (site/paginas.mjs): pede um anúncio para cada espaço <ins class="adsbygoogle"> da página.
// Roda no fim do <body>, depois dos espaços. Mesmo pedido do jogo: anúncios sem personalização e com o tratamento para crianças (data-tag-for-child-directed-treatment no <ins>).
// Espaço sem anúncio some sozinho (site.css). No jogo quem cuida é src/anuncios/adManager.js, com outra regra (só na pausa e nas opções).
(function () { var a = window.adsbygoogle = window.adsbygoogle || []; a.requestNonPersonalizedAds = 1; var n = document.querySelectorAll('ins.adsbygoogle').length; for (var i = 0; i < n; i++) try { a.push({}); } catch (e) {} })();
