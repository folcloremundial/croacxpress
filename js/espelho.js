// Segunda cópia do progresso e da compra neste mesmo aparelho, em IndexedDB. O save de verdade continua no localStorage (js/integridade.js), gravado
// na hora; daqui a cópia sai logo depois, sem segurar o jogo. Serve para quando o localStorage some ou estraga: ao abrir, o que falta volta daqui.
// Guarda o mesmo texto lacrado. NOVO JOGO deixa a marca APAGADO antes de recarregar, para a cópia antiga nunca ressuscitar a partida.
import { SAVE, RESERVA, ANTIGO, PASSE, LOJA, APAGADO, abrirLacre } from './integridade.js';
const espera = {}; let banco = null, andando = false;
const abrir = () => (banco ??= new Promise((sim, nao) => { const r = indexedDB.open('croacxpress', 1); r.onupgradeneeded = () => r.result.createObjectStore('copias'); r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); sim(r.result); }; r.onerror = r.onblocked = () => nao(r.error); }));
const usar = async (modo, f) => { const t = (await abrir()).transaction('copias', modo), r = f(t.objectStore('copias')); return new Promise((sim, nao) => { t.oncomplete = () => sim(r?.result); t.onerror = t.onabort = () => nao(t.error); }); };
/** só a gravação mais nova importa: quem chegou no meio da anterior espera a vez */
async function descarregar() {
  if (andando) return; andando = true;
  try { for (let k; (k = Object.keys(espera)[0]); ) { const v = espera[k]; delete espera[k]; await usar('readwrite', (s) => s.put(v, k)); if (k === SAVE) try { localStorage.removeItem(APAGADO); } catch {} } } catch {}   // sem IndexedDB (aba anônima antiga, disco cheio): fica só o localStorage
  andando = false;
}
export function espelhar(chave, texto) { espera[chave] = texto; descarregar(); }
/** antes de ler o save: devolve ao localStorage o que sumiu dele. Nunca passa por cima de um save que ainda abre */
export async function recuperar() {
  try {
    const L = localStorage, bom = (k) => { const t = L.getItem(k); return !!t && !!abrirLacre(t); }, apagado = L.getItem(APAGADO) !== null;
    if (apagado) await usar('readwrite', (s) => s.delete(SAVE)).then(() => L.removeItem(APAGADO));
    const falta = { save: !apagado && !bom(SAVE) && !bom(RESERVA) && L.getItem(ANTIGO) === null, passe: !bom(PASSE), loja: !bom(LOJA) };
    for (const k of [SAVE, PASSE, LOJA]) if (bom(k)) espelhar(k, L.getItem(k));   // o que foi gravado enquanto a página fechava pode não ter chegado à cópia
    if (!falta.save && !falta.passe && !falta.loja) return;
    const ler = (k) => usar('readonly', (s) => s.get(k)), volta = async (k, para) => { const t = await ler(k); if (typeof t === 'string' && abrirLacre(t)) L.setItem(para, t); };
    if (falta.save) await volta(SAVE, L.getItem(SAVE) === null ? SAVE : RESERVA);   // save mexido continua lá para ser recusado: a cópia entra como reserva
    if (falta.passe) await volta(PASSE, PASSE); if (falta.loja) await volta(LOJA, LOJA);
  } catch {}
}
