// Rede ruim não trava o jogo: cada arquivo é pedido de novo algumas vezes, com espera crescente, antes de desistir.
const ESPERAS = [400, 900, 1800, 3200], espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** tenta f(tentativa) até dar certo. O erro que sobra depois da última vem marcado com semRede; o que vem com sumiu (404) não adianta repetir */
export async function insistir(f, aviso = null) {
  for (let i = 0; ; i++) {
    try { return await f(i); } catch (e) { if (e?.sumiu) throw e; if (i >= ESPERAS.length) throw Object.assign(new Error(String(e?.message ?? e)), { semRede: true }); aviso?.(i + 1); await espera(ESPERAS[i]); }
  }
}
/** um arquivo do jogo, já aberto (json, arrayBuffer...) */
export const buscar = (url, como = 'json') => insistir(async () => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r[como](); });
