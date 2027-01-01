// Conversa com a página que está dentro do app (Chrome do Android ou WebView2 do Windows) pela porta de depuração, só nos testes
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
export { dorme };
/** simulador sem placa de vídeo: o jogo desenha 4 vezes por segundo, senão o aparelho inteiro trava e cai no meio do teste */
const ALIVIO = '(()=>{if(window.__alivio)return;window.__alivio=1;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=(f)=>{const g=()=>window.__parado?setTimeout(g,300):r(f);return setTimeout(g,250)}})()';
/** depois de conferir o que precisava do desenho, o jogo para de desenhar: é o 3D sem placa de vídeo que derruba o simulador */
export const parar = (P, v = true) => process.env.LEVE ? P.roda((v) => { window.__parado = v; }, v) : null;
export async function pagina(porta, ms = 90000, alivia = false) {
  const fim = Date.now() + ms; let alvo;
  while (!alvo) { try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json()).find((t) => t.type === 'page' && /^https:/.test(t.url)); } catch { /* ainda abrindo */ } if (!alvo) { if (Date.now() > fim) throw new Error('nenhuma página aberta no app'); await dorme(500); } }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl), fila = new Map(), avisos = []; let n = 0; await new Promise((ok, erro) => { ws.onopen = ok; ws.onerror = erro; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { fila.get(d.id)?.(d); fila.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') avisos.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); };
  const manda = (method, params = {}) => new Promise((ok, erro) => { const id = ++n, t = setTimeout(() => { fila.delete(id); erro(new Error(`${method} não respondeu`)); }, 150000); fila.set(id, (d) => { clearTimeout(t); d.error ? erro(new Error(d.error.message)) : ok(d.result); }); ws.send(JSON.stringify({ id, method, params })); });
  await manda('Runtime.enable'); if (alivia) { await manda('Page.enable'); await manda('Page.addScriptToEvaluateOnNewDocument', { source: ALIVIO }); await manda('Runtime.evaluate', { expression: ALIVIO }); }
  const roda = async (f, ...a) => { const r = await manda('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(a)})`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  /** espera até a função devolver algo; a página pode trocar no meio */
  const ate = async (f, ms2 = 90000, ...a) => { const fim2 = Date.now() + ms2; for (;;) { try { const v = await roda(f, ...a); if (v) return v; } catch { /* trocando de página */ } if (Date.now() > fim2) return null; await dorme(400); } };
  return { manda, roda, ate, avisos, fechar: () => ws.close() };
}
const DENTRO = () => location.hostname === 'jogar.croacxpress.com.br' && document.readyState === 'complete' && !document.querySelector('#carregando') && !!document.querySelector('canvas');
/** o que tem de funcionar igual nos dois apps: o jogo abre direto, save na nuvem, pagamento que sai e volta, e o Passe */
export async function conferir(P, ok, foto) {
  ok('abre direto no jogo', await P.ate(DENTRO, 240000), await P.roda(() => location.href).catch(String)); await dorme(2500); await foto('1-jogo'); await parar(P);
  ok('tela deitada', await P.roda(() => innerWidth > innerHeight), await P.roda(() => [innerWidth, innerHeight]));
  const nuvem = await P.roda(async () => {
    const pede = async (d) => { const r = await fetch('/api/save-nuvem', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }); return [r.status, await r.json()]; }, email = 'app@brejo.com', aparelho = 'aparelho-doapp0000000000';
    const a = await pede({ acao: 'codigo', aparelho, email }), codigo = await (await fetch(`/__teste/codigo?email=${email}`)).text(), b = await pede({ acao: 'entrar', aparelho, email, codigo }), c = await pede({ acao: 'salvar', email, vista: null, dados: { fase: 'cartas', moedas: 321 } }), d = await pede({ acao: 'carregar', email });
    return { passos: [a[0], b[0], c[0], d[0]], moedas: JSON.stringify(d[1]).includes('321') };
  }); ok('save na nuvem: código por e-mail, guardar e carregar', nuvem.moedas && nuvem.passos.every((s) => s === 200), nuvem);
  await P.roda(() => { localStorage.setItem('prova-do-app', 'fica'); });
  await P.roda(async () => { const r = await fetch('/api/create-checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ productId: 'passe-completo', moeda: 'BRL', aparelho: 'aparelho-doapp0000000000' }) }), d = await r.json(); if (!d.url) throw new Error(JSON.stringify(d)); setTimeout(() => location.assign(d.url), 50); });
  ok('pagamento: abre a página da Stripe dentro do app', await P.ate(() => location.hostname === 'checkout.stripe.com' && !!document.querySelector('#pagar'), 60000)); await dorme(1500); await foto('2-pagamento');
  await P.roda(() => { setTimeout(() => document.querySelector('#pagar').click(), 50); });
  const festa = await P.ate(() => [...document.querySelectorAll('[role=dialog] button')].some((b) => /VAMOS ENTREGAR|LET'S DELIVER/i.test(b.getAttribute('aria-label') ?? '')), 240000); ok('pago: volta para o jogo e o Passe abre a festa', festa, festa || await P.roda(() => [location.href, document.readyState, !!document.querySelector('#carregando'), document.visibilityState, [...document.querySelectorAll('[role=dialog]')].map((d) => [d.getAttribute('aria-label'), [...d.querySelectorAll('button')].map((b) => b.getAttribute('aria-label'))])]).catch(String)); await dorme(1500); await foto('3-passe');
  ok('o progresso guardado no aparelho continua lá', await P.roda(() => localStorage.getItem('prova-do-app')) === 'fica');
}
