// Roda ANTES do script do Google AdSense (construir.mjs põe os dois no <head>). O código do Google carrega, mas nenhum pedido de anúncio sai enquanto
// pauseAdRequests for 1: assim nada aparece no 3D nem para quem comprou. Só src/anuncios/adManager.js solta, na pausa e nas opções de quem não comprou.
(function () { var a = window.adsbygoogle = window.adsbygoogle || []; a.pauseAdRequests = 1; a.requestNonPersonalizedAds = 1; })();
