// A assinatura do jogo que está rodando: o resumo do arquivo principal e o carimbo que o build escreveu na página (construir.mjs). Quem confere é o servidor.
// É a mesma no site e nos apps de Android e Windows, que abrem o site. Sem página oficial (bancada, cópia): vai vazio, e o servidor fica sem saber.
let conta = null;
export const assinatura = () => (conta ??= (async () => {
  try {
    const s = document.querySelector('meta[name="croac-jogo"]')?.content, u = document.querySelector('script[src*="js/main"]')?.src; if (!s || !u) return null;
    const b = await (await fetch(u, { signal: AbortSignal.timeout(15000) })).arrayBuffer(), h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join(''); return { h, s };
  } catch { conta = null; return null; }
})());
