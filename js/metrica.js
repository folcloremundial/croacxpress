// Contagem anônima de uso, só no site oficial (no pacote dos portais e na bancada nada disto liga). Serve para saber quantos abrem o jogo, quanto tempo jogam
// e até onde chegam. Não vai nome, e-mail, save, código do aparelho nem nada que identifique alguém: só o nome da etapa e um número sorteado que vive
// nesta aba (sessionStorage) e some quando ela fecha. O servidor (api/_rotas/metrica.js) guarda só somas por dia.
//   abriu, comecou_jogo, fim_treino, fim_cap1, fim_cap2, viu_passe, clicou_comprar, comprou: uma vez por aba. minuto: a cada 60 s de jogo de verdade
export const ETAPAS = ['abriu', 'comecou_jogo', 'fim_treino', 'fim_cap1', 'fim_cap2', 'viu_passe', 'clicou_comprar', 'comprou'];
const LIGADO = typeof __METRICA__ !== 'undefined' && __METRICA__ === true && typeof window !== 'undefined';
const CHAVE = 'croac-aba', PARADO = 120000;   // sem toque nem tecla por 2 minutos: a pessoa largou o jogo aberto, e o tempo para de contar
let aba = null, ultimoToque = Date.now(), jogado = 0;
const enviadas = new Set();
function abaDe() {
  if (aba) return aba;
  try { aba = sessionStorage.getItem(CHAVE); } catch {}
  if (!aba || !/^[a-z0-9]{20,40}$/.test(aba)) { aba = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 24); try { sessionStorage.setItem(CHAVE, aba); } catch {} }
  return aba;
}
function mandar(evento) {
  try { fetch('/api/metrica', { method: 'POST', keepalive: true, cache: 'no-store', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ evento, aba: abaDe() }) }).catch(() => {}); } catch {}
}
/** uma etapa: conta uma vez por aba (a recarga da página não conta de novo) */
export function marcar(evento) {
  if (!LIGADO || !ETAPAS.includes(evento) || enviadas.has(evento)) return; enviadas.add(evento);
  try { const k = `${CHAVE}-${evento}`; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch {}
  mandar(evento);
}
/** chamado a cada quadro. ativo: jogando de verdade (fora de menu, pausa e telas de compra). ms: o tempo real do quadro */
export function tempo(ms, ativo) {
  if (!LIGADO || !ativo || document.hidden || Date.now() - ultimoToque > PARADO) return;
  jogado += Math.min(ms, 250); if (jogado >= 60000) { jogado -= 60000; mandar('minuto'); }
}
if (LIGADO) { for (const n of ['pointerdown', 'keydown']) window.addEventListener(n, () => { ultimoToque = Date.now(); }, { passive: true, capture: true }); marcar('abriu'); }
