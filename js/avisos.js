// Mostra na tela um erro que impediria o jogo de abrir. Fica em arquivo próprio: a política de segurança do site
// (CSP em vercel.json) não deixa rodar script escrito dentro da página.
window.__avisar = function (msg) { var a = document.getElementById('aviso'); a.hidden = false; a.textContent = msg; };
window.addEventListener('error', function (e) { window.__avisar('Erro: ' + (e.message || e) + (e.filename ? '\n' + e.filename.split('/').pop() + ':' + e.lineno : '')); });
window.addEventListener('unhandledrejection', function (e) { window.__avisar('Erro: ' + (e.reason && e.reason.message || e.reason)); });
