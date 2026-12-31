// Rede ruim não trava o jogo: cada arquivo é pedido de novo algumas vezes, com espera crescente, antes de desistir.
const ESPERAS = [400, 900, 1800, 3200], espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** tenta f(tentativa) até dar certo. O erro que sobra depois da última vem marcado com semRede; o que vem com sumiu (404) não adianta repetir */
export async function insistir(f, aviso = null) {
  for (let i = 0; ; i++) {
    try { return await f(i); } catch (e) { if (e?.sumiu) throw e; if (i >= ESPERAS.length) throw Object.assign(new Error(String(e?.message ?? e)), { semRede: true }); aviso?.(i + 1); await espera(ESPERAS[i]); }
  }
}
/** um arquivo do jogo, já aberto (json, arrayBuffer...) */
export const buscar = async (url, como = 'json') => { const b = await tomar(url); return b ? (como === 'json' ? JSON.parse(new TextDecoder().decode(b)) : b) : baixar(url, como); };
const baixar = (url, como) => insistir(async () => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[como](); });

// Na abertura cada arquivo só era pedido depois de montada a parte anterior do mapa, um de cada vez, e o jogo ficava parado esperando. Agora todos são
// pedidos juntos, no começo: chegam enquanto o mapa é montado. O que falhar aqui é pedido de novo, com calma, na hora de usar
const vindo = new Map();
/** lista de [arquivo, quantas vezes vai ser usado]: depois do último uso ele sai da memória */
export function pedirAntes(lista) { for (const [url, vezes = 1] of lista) vindo.set(url, { vezes, p: fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null) }); }
async function tomar(url) { const q = vindo.get(url); if (!q) return null; if (--q.vezes <= 0) vindo.delete(url); return q.p; }
/** um modelo .glb: baixado uma vez só, por mais que o jogo o monte (o sapo do jogo, o do menu e a estátua) */
export async function abrirGlb(loader, url) { return loader.parseAsync(await buscar(url, 'arrayBuffer'), ''); }
