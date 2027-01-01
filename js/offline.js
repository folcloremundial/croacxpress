// O lado da página no jogo sem internet (sw.js): registra depois que o jogo abriu, troca de versão na abertura ou quando a pessoa toca no aviso (nova-versao.js) e pede os capítulos liberados.
// Fora do site oficial (bancada e pacote dos portais) nada disto roda. Navegador sem suporte ou sem espaço: o jogo segue como sempre, pela internet.
const LIGADO = typeof __PRODUCAO__ !== 'undefined' && !(typeof __PORTAL__ !== 'undefined' && __PORTAL__) && 'serviceWorker' in navigator && isSecureContext, SW = LIGADO ? navigator.serviceWorker : null, TROQUEI = 'croacxpress-troquei';
export const portal = typeof __PORTAL__ !== 'undefined' && __PORTAL__;
/** passa para a versão já baixada inteira e recarrega. false: não deu agora, fica para a próxima abertura */
async function assumir(r) {
  sessionStorage.setItem(TROQUEI, '1'); const veio = new Promise((ok) => SW.addEventListener('controllerchange', () => ok(true), { once: true })); r.waiting?.postMessage({ trocar: true });
  if (!await Promise.race([veio, new Promise((ok) => setTimeout(ok, 5000))])) return false; location.reload(); return new Promise(() => {});
}
/** antes de o jogo montar: há versão nova já baixada inteira? Assume e recarrega, uma vez só */
export async function trocarVersao() {
  if (!SW?.controller) return; try {
    const r = await SW.getRegistration(); if (!r?.waiting || sessionStorage.getItem(TROQUEI)) { sessionStorage.removeItem(TROQUEI); return; }
    await assumir(r);
  } catch { /* sem isso, o jogo abre com a versão que tem */ }
}
/**
 * Versão nova com o jogo aberto. No iPhone o ícone quase nunca fecha de verdade: ele dorme e acorda, e a "próxima abertura" podia demorar semanas.
 * Procura ao abrir, ao voltar para o jogo e a cada meia hora. Achou e baixou: avisa, e a pessoa escolhe a hora. Quem deixou o jogo no fundo por
 * DORMIU ou mais recebe a versão nova ao voltar, sem tocar em nada (o progresso foi gravado ao sair).
 */
const DORMIU = 10 * 60e3, PROCURA = 30 * 60e3;
function vigiarVersao(r, { salvar, avisar, ocupado }, jaTinha) {
  let saiu = 0, ultima = Date.now(), indo = false, nova = false;
  const trocar = async () => { if (indo) return; indo = true; try { salvar(); if (nova) return location.reload(); if (await assumir(r) === false) location.reload(); } catch { indo = false; } };
  const ver = () => { if (!indo && (nova || r.waiting)) avisar(trocar); }, seguir = (w) => w?.addEventListener('statechange', () => { if (w.state === 'installed') ver(); });
  const procurar = () => { ultima = Date.now(); r.update().catch(() => {}); };
  r.addEventListener('updatefound', () => seguir(r.installing)); seguir(r.installing); ver(); procurar();
  if (jaTinha) SW.addEventListener('controllerchange', () => { nova = true; ver(); });   // outra aba já trocou: esta ainda é a antiga
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { saiu = Date.now(); return; } const fora = saiu ? Date.now() - saiu : 0; saiu = 0;
    if ((nova || r.waiting) && fora >= DORMIU && !ocupado()) return void trocar(); ver(); if (Date.now() - ultima > 60e3) procurar();
  });
  setInterval(() => { if (!document.hidden && Date.now() - ultima >= PROCURA) procurar(); }, 60e3);
}
/** capitulos(): os nomes liberados neste aparelho. pronto(): chamado uma vez, quando o jogo passa a abrir sem internet. versao: ver vigiarVersao */
export function ligarOffline({ capitulos, pronto, versao }) {
  if (!SW) return; const pedir = (r) => { const L = capitulos(); if (L.length) r.active?.postMessage({ capitulos: L }); }, novo = !SW.controller;
  setTimeout(async () => { try {
    await SW.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' }); const r = await SW.ready; pedir(r); r.active?.postMessage({ limpar: true }); if (novo) pronto(); vigiarVersao(r, versao, !novo);   // registrar de novo não procura versão nova: é preciso pedir
    if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches && !/Firefox/.test(navigator.userAgent)) await navigator.storage?.persist?.();   // instalado: o navegador não apaga o progresso para abrir espaço
  } catch { /* fica como estava */ } }, novo ? 4000 : 1000);
  return () => { SW.ready.then(pedir, () => {}); };
}
