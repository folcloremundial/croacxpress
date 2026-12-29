// Integridade do jogo salvo: o progresso é embaralhado e assinado (HMAC-SHA256) antes de ir para o aparelho. Ao abrir,
// assinatura errada = save mexido ou estragado: volta a cópia de reserva (o último estado válido) ou, sem ela, do começo.
// Limite conhecido: a chave viaja junto com o jogo. Isto barra quem edita o save pelo navegador, não quem desmonta o código.
// O que valer dinheiro ou placar precisa ser conferido num servidor.
const ATUAL = 'correio-do-brejo-v3', RESERVA = 'correio-do-brejo-v3-reserva', RECUSADO = 'correio-do-brejo-recusado';
const ANTIGO = 'correio-do-brejo-v2';   // JSON puro, usado até 23/12/2026: entra uma vez e vira o formato novo ao salvar
const PASSE = 'croacxpress-passe', APAGADO = 'croacxpress-apagado';   // o passe mora fora do save; a marca de NOVO JOGO avisa a cópia (espelho.js)
const LOJA = 'croacxpress-loja';   // recibos da loja (src/loja/recibos.js): também são compra, também sobrevivem ao NOVO JOGO
export { ATUAL as SAVE, RESERVA, ANTIGO, PASSE, LOJA, APAGADO };
/** quem guarda a segunda cópia (espelho.js) se liga aqui */
let copiar = null; export const aoGuardar = (f) => { copiar = f; };
const VERSAO = 'B3', enc = new TextEncoder(), dec = new TextDecoder();

// ── SHA-256 na hora (o crypto.subtle só responde depois, e o jogo precisa gravar enquanto a página fecha) ──
const K = new Uint32Array(64), H0 = new Uint32Array(8);
{ let n = 0; for (let c = 2; n < 64; c++) { let primo = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { primo = false; break; } if (!primo) continue;
  const frac = (x) => ((x - Math.floor(x)) * 4294967296) >>> 0; if (n < 8) H0[n] = frac(Math.sqrt(c)); K[n++] = frac(Math.cbrt(c)); } }
const W = new Uint32Array(64);
export function sha256(m) {
  const n = m.length, t = new Uint8Array(((n + 9 + 63) >> 6) << 6); t.set(m); t[n] = 0x80; const v = new DataView(t.buffer); v.setUint32(t.length - 8, Math.floor(n / 536870912)); v.setUint32(t.length - 4, (n << 3) >>> 0);
  const h = Uint32Array.from(H0), r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < t.length; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = v.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = W[i - 15], b = W[i - 2]; W[i] = W[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + W[i - 7] + (r(b, 17) ^ r(b, 19) ^ (b >>> 10)); }
    let [a, b, c, d, e, f, g, q] = h;
    for (let i = 0; i < 64; i++) {
      const x = (q + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0, y = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      q = g; g = f; f = e; e = (d + x) | 0; d = c; c = b; b = a; a = (x + y) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += q;
  }
  const s = new Uint8Array(32), z = new DataView(s.buffer); for (let i = 0; i < 8; i++) z.setUint32(i * 4, h[i]); return s;
}
const junta = (...p) => { const s = new Uint8Array(p.reduce((a, b) => a + b.length, 0)); let o = 0; for (const x of p) { s.set(x, o); o += x.length; } return s; };
export function hmac(chave, m) { const k = new Uint8Array(64); k.set(chave.length > 64 ? sha256(chave) : chave); return sha256(junta(k.map((b) => b ^ 0x5c), sha256(junta(k.map((b) => b ^ 0x36), m)))); }

const SAL = [91, 14, 203, 77, 168, 39, 242, 120, 5, 186, 63, 214, 148, 33, 97, 230], chaveDe = (uso) => sha256(junta(Uint8Array.from(SAL, (b, i) => b ^ (i * 29 + 7)), enc.encode(uso)));
const CIFRA = chaveDe('folha'), SELO = chaveDe('lacre');
const embaralha = (dados, sorte) => { const s = new Uint8Array(dados.length); for (let o = 0, i = 0; o < dados.length; o += 32, i++) { const b = sha256(junta(CIFRA, sorte, Uint8Array.of(i & 255, (i >> 8) & 255, i >> 16))); for (let k = 0; k < 32 && o + k < dados.length; k++) s[o + k] = dados[o + k] ^ b[k]; } return s; };
const b64 = (b) => { let s = ''; for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096)); return btoa(s); }, deB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export function lacrar(obj) { const sorte = crypto.getRandomValues(new Uint8Array(12)), corpo = embaralha(enc.encode(JSON.stringify(obj)), sorte), tudo = junta(sorte, corpo); return `${VERSAO}.${b64(tudo)}.${b64(hmac(SELO, junta(enc.encode(VERSAO), tudo)))}`; }
/** o objeto salvo, ou null se o texto não foi escrito pelo jogo */
export function abrirLacre(texto) {
  try {
    const [v, a, m, ...resto] = texto.split('.'); if (v !== VERSAO || resto.length) return null;
    const tudo = deB64(a), certo = hmac(SELO, junta(enc.encode(VERSAO), tudo)), veio = deB64(m); if (veio.length !== 32) return null;
    let dif = 0; for (let i = 0; i < 32; i++) dif |= certo[i] ^ veio[i]; if (dif) return null;
    return JSON.parse(dec.decode(embaralha(tudo.subarray(12), tudo.subarray(0, 12))));
  } catch { return null; }
}

const L = () => localStorage;
let ultimo = null;   // o texto que este jogo leu ou gravou por último: já conferido
/** grava; o estado válido anterior vira a reserva (um save mexido com o jogo aberto nunca vira reserva) */
export function guardar(obj) {
  try {
    const antes = L().getItem(ATUAL); if (antes && (antes === ultimo || abrirLacre(antes))) L().setItem(RESERVA, antes);
    const t = lacrar(obj); L().setItem(ATUAL, t); ultimo = t; L().removeItem(ANTIGO); copiar?.(ATUAL, t); return true;
  } catch { return false; }
}
/** { dados, estado }: 'novo' (sem save), 'ok', 'antigo' (formato velho), 'restaurado' (voltou a reserva) ou 'reiniciado' */
export function ler() {
  let atual = null, reserva = null, antigo = null; try { atual = L().getItem(ATUAL); reserva = L().getItem(RESERVA); antigo = L().getItem(ANTIGO); } catch { return { dados: null, estado: 'novo' }; }
  if (atual !== null || reserva !== null) {
    let d = atual && abrirLacre(atual); if (d) { ultimo = atual; return { dados: d, estado: 'ok' }; }
    try { if (atual) L().setItem(RECUSADO, atual); } catch {}   // guardado para o caso de ser defeito, não trapaça
    d = reserva && abrirLacre(reserva); try { if (d) { L().setItem(ATUAL, reserva); ultimo = reserva; } else { L().removeItem(ATUAL); L().removeItem(RESERVA); } L().removeItem(ANTIGO); } catch {}
    const mexido = !!atual && mexeram(atual); return d ? { dados: d, estado: 'restaurado', mexido } : { dados: null, estado: 'reiniciado', mexido };
  }
  if (antigo !== null) { try { const d = JSON.parse(antigo); if (d && typeof d === 'object' && !Array.isArray(d)) return { dados: d, estado: 'antigo' }; } catch {} }
  return { dados: null, estado: 'novo' };
}
/** com o jogo aberto: o texto guardado ainda é do jogo? (outra aba gravando também vale; sem save também). Mexido: devolve o último texto bom */
export function conferirSalvo() {
  let t = null; try { t = L().getItem(ATUAL); } catch { return true; } if (t === null || t === ultimo) return true;
  if (abrirLacre(t)) { ultimo = t; return true; } if (ultimo === null) return true;   // já acusado ao abrir
  try { L().setItem(ATUAL, ultimo); } catch {} return false;
}
/** save recusado: texto cortado no meio é defeito do aparelho; inteiro com a assinatura errada, ou trocado por outra coisa, foi mexido */
const mexeram = (t) => { const p = t.split('.'); return !(t === '' || (t.startsWith(VERSAO) && (p.length < 3 || p[2].length < 44))); };
// o Passe Completo (src/passe/passe.js) mora fora do save: começar do zero não pode apagar uma compra
const guardarEm = (k) => (o) => { try { const t = lacrar(o); L().setItem(k, t); copiar?.(k, t); return true; } catch { return false; } };
const lerDe = (k) => () => { try { const t = L().getItem(k), o = t && abrirLacre(t); return o && typeof o === 'object' ? o : null; } catch { return null; } };
export const guardarPasse = guardarEm(PASSE), lerPasse = lerDe(PASSE), guardarLoja = guardarEm(LOJA), lerLoja = lerDe(LOJA);
export function apagarTudo(copia = false) { let v = null; if (copia) try { v = L().getItem(ANTIGO); } catch {} for (const k of [ATUAL, RESERVA, RECUSADO, ANTIGO]) try { L().removeItem(k); } catch {} ultimo = null; try { L().setItem(APAGADO, '1'); } catch {} if (v) try { L().setItem(RECUSADO, v); } catch {} }
