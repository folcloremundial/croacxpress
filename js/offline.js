// O lado da página no jogo sem internet (sw.js): registra depois que o jogo abriu, troca de versão só na abertura e pede os capítulos liberados.
// Fora do site oficial (bancada e pacote dos portais) nada disto roda. Navegador sem suporte ou sem espaço: o jogo segue como sempre, pela internet.
const LIGADO = typeof __PRODUCAO__ !== 'undefined' && !(typeof __PORTAL__ !== 'undefined' && __PORTAL__) && 'serviceWorker' in navigator && isSecureContext, SW = LIGADO ? navigator.serviceWorker : null, TROQUEI = 'croacxpress-troquei';
export const portal = typeof __PORTAL__ !== 'undefined' && __PORTAL__;
/** antes de o jogo montar: há versão nova já baixada inteira? Assume e recarrega, uma vez só */
export async function trocarVersao() {
  if (!SW?.controller) return; try {
    const r = await SW.getRegistration(); if (!r?.waiting || sessionStorage.getItem(TROQUEI)) { sessionStorage.removeItem(TROQUEI); return; }
    sessionStorage.setItem(TROQUEI, '1'); const veio = new Promise((ok) => SW.addEventListener('controllerchange', () => ok(true), { once: true })); r.waiting.postMessage({ trocar: true });
    if (await Promise.race([veio, new Promise((ok) => setTimeout(ok, 2500))])) { location.reload(); await new Promise(() => {}); }
  } catch { /* sem isso, o jogo abre com a versão que tem */ }
}
/** capitulos(): os nomes liberados neste aparelho. pronto(): chamado uma vez, quando o jogo passa a abrir sem internet */
export function ligarOffline({ capitulos, pronto }) {
  if (!SW) return; const pedir = (r) => { const L = capitulos(); if (L.length) r.active?.postMessage({ capitulos: L }); };
  setTimeout(async () => { try {
    const novo = !SW.controller; await SW.register(new URL('../sw.js', import.meta.url), { updateViaCache: 'none' }); const r = await SW.ready; pedir(r); if (novo) pronto(); else r.update().catch(() => {});   // registrar de novo não procura versão nova: é preciso pedir
    if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches && !/Firefox/.test(navigator.userAgent)) await navigator.storage?.persist?.();   // instalado: o navegador não apaga o progresso para abrir espaço
  } catch { /* fica como estava */ } }, 4000);
  return () => { SW.ready.then(pedir, () => {}); };
}
// instalar no aparelho: o navegador avisa quando dá (Chrome, Edge e Android). No iPhone é pelo botão Compartilhar do Safari
let convite = null;
if (!portal) { addEventListener('beforeinstallprompt', (e) => { convite = e; }); addEventListener('appinstalled', () => { convite = null; }); }
export const podeInstalar = () => !!convite;
export async function instalar() { const c = convite; convite = null; try { await c?.prompt(); } catch { /* a pessoa escolhe depois, pelo menu do navegador */ } }
