// Regras do progresso salvo que precisam entender versões antigas do save.
// `vida` são os corações (número). O verde de cada região do Vale fica em `vidaVale` (5 números, 0 a 1).
// Até 22/12/2026 os dois eram gravados como `vida`: o segundo (corações) apagava o primeiro, e o Vale voltava seco.

/** verde de cada região a partir do save; null = o save não diz nada e o Vale fica como no começo */
export function vidaDoVale(d) {
  // chuva final já aconteceu: o Vale está vivo, diga o que disser o resto (é também o que conserta os saves antigos)
  const vivo = !!d.final || d.fase === 'fim';
  const v = Array.isArray(d.vidaVale) ? d.vidaVale : Array.isArray(d.vida) ? d.vida : null;   // saves bem antigos: a lista em `vida`
  if (!v && !vivo) return null;
  const n = (x) => (Number.isFinite(x) ? Math.min(1, Math.max(0, x)) : 0);
  return [0, 1, 2, 3, 4].map((i) => (vivo && i < 4 ? 1 : n(v?.[i])));
}
/** corações a partir do save; null = o save não diz */
export const coracoesDoSalvo = (d) => (Number.isFinite(d.vida) ? d.vida : null);
