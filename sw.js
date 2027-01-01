// Jogo sem internet. construir.mjs troca __LISTA__ pelos arquivos do site com o resumo (SHA-256) de cada um: mudou um arquivo, muda este, e o navegador vê a versão nova.
// Regras: 1) só responde pelos arquivos da lista, do próprio site. /api (Stripe, Mercado Pago, nuvem), o Google e tudo o mais seguem direto para a rede, como se isto
// não existisse. 2) Uma versão é um conjunto fechado: ou todos os arquivos chegaram inteiros, ou continua a de antes. 3) A versão nova só assume na próxima abertura
// ou quando a pessoa toca no aviso (js/offline.js), nunca sozinha no meio de uma partida. Capítulos 3 a 6: guardados quando a pessoa entra neles ou, com o Passe Completo, logo depois de abrir o jogo.
const LISTA = __LISTA__, VERSAO = '__VERSAO__', PREFIXO = 'croac-jogo-', NOME = PREFIXO + VERSAO, BASE = new URL('./', location.href), CAPITULO = /^js\/partes\/([a-z]+)-/, SOB_PEDIDO = /^js\/partes\/(pantano|serra|nuvens|lago)-/;
const endereco = (f) => new URL(f === 'index.html' ? './' : f, BASE).href, capitulo = (f) => CAPITULO.exec(f)?.[1], pagina = (f) => f.endsWith('.html'), PRINCIPAL = Object.keys(LISTA).find((f) => /^js\/main-/.test(f));
const resumo = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((n) => n.toString(16).padStart(2, '0')).join('').slice(0, 16);

/** baixa, confere se é mesmo o arquivo desta versão e guarda. A página não é conferida: a prévia da Vercel escreve nela */
async function trazer(cx, f) {
  const r = await fetch(endereco(f), { cache: 'no-cache', credentials: 'same-origin' }); if (!r.ok) throw new Error(`${f}: ${r.status}`);
  const b = await r.arrayBuffer(); if (!pagina(f) && await resumo(b) !== LISTA[f]) throw new Error(`${f}: de outra versão`);
  if (f === 'index.html' && PRINCIPAL && !new TextDecoder().decode(b).includes(PRINCIPAL)) throw new Error('página de outra versão');   // publicação pela metade: a página velha pediria um main.js que não está guardado
  const h = new Headers(r.headers); h.delete('content-encoding'); h.delete('content-length'); await cx.put(endereco(f), new Response(b, { headers: h }));
}
/** guarda os arquivos que faltam. O que não mudou vem da versão de antes, sem gastar a internet da pessoa */
async function guardar(fs, antes = []) {
  const cx = await caches.open(NOME), fila = [...fs]; let erro = null;
  await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length && !erro) { const f = fila.shift(); try {
    if (await cx.match(endereco(f))) continue;
    if (!pagina(f)) { let velho = null; for (const a of antes) if (a.lista[f] === LISTA[f] && (velho = await a.cx.match(endereco(f)))) break; if (velho) { await cx.put(endereco(f), velho); continue; } }
    await trazer(cx, f);
  } catch (e) { erro = e; } } })); if (erro) throw erro;
}
async function versoesDeAntes() { const L = []; for (const n of await caches.keys()) if (n.startsWith(PREFIXO) && n !== NOME) { const cx = await caches.open(n), l = await cx.match(endereco('__lista')); if (l) L.push({ cx, lista: await l.json() }); } return L; }

/** apaga as versões de antes. Ninguém espera por isto: a página só recebe os arquivos depois do "activate", e num iPhone lento apagar centenas de arquivos deixava a tela branca */
async function limpar() { for (const n of await caches.keys()) if (n.startsWith(PREFIXO) && n !== NOME) await caches.delete(n); }
/** o que o aparelho tem guardado, sem esperar para sempre: demorou 4 segundos, undefined (e vai pela internet; sem ela, espera o aparelho) */
const ESPERA = 4000, prazo = (p) => Promise.race([p, new Promise((r) => setTimeout(r, ESPERA))]);

// o jogo mudou de endereço: no antigo, este arquivo só limpa o que estava guardado e se desliga, na próxima abertura (nunca no meio de uma partida)
const MUDOU = __JOGO__ !== '' && location.origin === 'https://croacxpress.com.br';
self.addEventListener('install', (e) => e.waitUntil((async () => {
  if (MUDOU) return;
  const antes = await versoesDeAntes(), tinha = new Set(); for (const a of antes) for (const f in a.lista) if (SOB_PEDIDO.test(f) && await a.cx.match(endereco(f))) tinha.add(capitulo(f));   // capítulo que já funcionava sem internet continua funcionando
  await guardar(Object.keys(LISTA).filter((f) => !SOB_PEDIDO.test(f) || tinha.has(capitulo(f))), antes);
  await (await caches.open(NOME)).put(endereco('__lista'), new Response(JSON.stringify(LISTA), { headers: { 'content-type': 'application/json' } }));
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  if (MUDOU) { for (const n of await caches.keys()) if (n.startsWith(PREFIXO)) await caches.delete(n); return void await self.registration.unregister(); }
  limpar().catch(() => {}); await clients.claim(); })()));

self.addEventListener('message', (e) => {
  if (e.data?.trocar) self.skipWaiting();
  // a limpeza da ativação pode ter sido cortada no meio: o jogo, já aberto, pede de novo. Com uma versão nova chegando não, para não apagar a dela
  if (e.data?.limpar && !self.registration.waiting && !self.registration.installing) e.waitUntil(limpar().catch(() => {}));
  if (Array.isArray(e.data?.capitulos)) e.waitUntil(guardar(Object.keys(LISTA).filter((f) => SOB_PEDIDO.test(f) && e.data.capitulos.includes(capitulo(f)))).then(() => true, () => false).then((ok) => e.ports[0]?.postMessage(ok)));
});

self.addEventListener('fetch', (e) => {
  if (MUDOU) return;
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== BASE.origin || !u.pathname.startsWith(BASE.pathname)) return;
  const f = u.pathname.slice(BASE.pathname.length) || 'index.html'; if (!Object.hasOwn(LISTA, f)) return;
  e.respondWith((async () => {
    const procura = caches.open(NOME).then((cx) => cx.match(endereco(f))).catch(() => undefined), guardado = await prazo(procura);
    // Termos, Privacidade e Suporte: com internet, sempre o texto do dia
    if (pagina(f) && f !== 'index.html') return fetch(q).catch((x) => { if (guardado) return guardado; throw x; });
    if (guardado) return guardado; const r = await fetch(q).catch(async (x) => { const g = await procura; if (g) return g; throw x; });
    if (r.ok && SOB_PEDIDO.test(f)) { const c = r.clone(); e.waitUntil(c.arrayBuffer().then(async (b) => { if (await resumo(b) === LISTA[f]) await (await caches.open(NOME)).put(endereco(f), new Response(b, { headers: { 'content-type': 'text/javascript; charset=utf-8' } })); }).catch(() => {})); } return r;
  })());
});
