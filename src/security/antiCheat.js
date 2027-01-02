// Anti-trapaça leve. Barra quem edita o save, usa editor de memória ou mexe pelo console; não barra quem desmonta o código, porque o jogo
// inteiro roda no aparelho da pessoa. O que valer dinheiro ou placar tem que ser conferido num servidor.
// - save: a assinatura mora em js/integridade.js (HMAC); aqui só se confere se o texto guardado continua sendo o do jogo.
// - moedas, fôlego, carga e roupas: cada valor anda com um selo, refeito só por quem grava pelo caminho certo.
// - iscas: três nomes tentadores que o jogo nunca usa. Quem liga uma delas se entrega.
// Pegou: o laço para, o save fecha e entra o Carteiro Bravo. Recarregar volta ao último progresso honesto: um engano nosso nunca custa a partida.
import { DOMINIOS, ALERTA_WEBHOOK } from '../config/officialLinks.js';

const ISCAS = { infiniteCoins: 'moedas', unlockAllSkins: 'roupa', godStamina: 'folego' }, CAIXA = 'croacxpress-ajustes';
const f64 = new Float64Array(1), u32 = new Uint32Array(f64.buffer);
let sal = 0x9e3779b9;
const selo = (v) => { f64[0] = typeof v === 'number' ? v : -1.5; let h = Math.imul(u32[0] ^ sal, 0x85ebca6b); h = Math.imul(h ^ (h >>> 13) ^ u32[1], 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };

/** o número vira par (valor, selo). cabe(novo, velho): o que uma gravação de verdade pode fazer */
function proteger(o, campo, falha, cabe) {
  let v = o[campo], s = selo(v), bom = v ^ sal;   // bom: o último valor honesto, para a conta que vai ao servidor
  Object.defineProperty(o, campo, { enumerable: true, configurable: false,
    get() { if (selo(v) !== s) falha(v, (bom ^ sal) | 0); return v; },
    set(n) { if (selo(v) !== s) falha(v, (bom ^ sal) | 0); else if (cabe && !cabe(n, v ?? 0)) falha(n, v ?? 0); v = n; s = selo(n); bom = n ^ sal; } });
}

let roupas = null;
const lista = (k) => Object.keys(k ?? {}).filter((i) => k[i]).sort().join();
/** toda roupa ganha ou comprada passa por aqui (js/economia.js) */
export function selarRoupas(est) { roupas = lista(est.skins); }

export const dominioCerto = (h) => DOMINIOS.some((d) => d.test(h));
/** save de antes da assinatura (texto puro) só entra se couber no que dava para ter na época */
export function saveAntigoSuspeito(d) {
  const n = (v, a, b) => v === undefined || v === null || (Number.isFinite(v) && v >= a && v <= b);
  if (!n(d.moedas, 0, 5000) || !n(d.moedasP, 0, 5000)) return 'moedas';
  return n(d.nivelPulo, 1, 5) && n(d.up?.folego, 0, 4) && n(d.up?.mega, 0, 2) ? null : 'folego';
}

function avisarCriador(tipo) {
  if (!ALERTA_WEBHOOK.startsWith('https://')) return;   // sem dado nenhum da pessoa: só o tipo, a hora e o endereço do jogo
  const texto = `CroacXpress: trava "${tipo}" em ${location.hostname}`;
  try { fetch(ALERTA_WEBHOOK, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ content: texto, tipo, dominio: location.hostname, quando: new Date().toISOString() }) }).catch(() => {}); } catch {}
}

/** K: { est, sapo, conferirSave, aoTravar(tipo, prova) }. Chamar depois de carregar o save */
export function criarGuarda(K) {
  const { est, sapo } = K, Q = { travado: null }; let relogio = 0;
  sal = crypto.getRandomValues(new Uint32Array(1))[0];
  Q.travar = (tipo, prova = null) => { if (Q.travado) return; Q.travado = tipo; clearInterval(relogio); avisarCriador(tipo); K.aoTravar(tipo, prova); };
  const cai = (t) => (para, de) => Q.travar(t, t === 'moedas' ? { de, para, devolve: est.malandro?.levou ?? 0 } : null), ganho = (n, v) => n - v <= Math.max(1000, est.malandro?.levou ?? 0);   // o Pindaíba devolve de uma vez tudo que levou
  proteger(est, 'moedas', cai('moedas'), ganho); proteger(est, 'moedasP', cai('moedas'), ganho);
  for (const c of ['stamina', 'folegoMax', 'carga', 'megaFator', 'nivelPulo']) proteger(sapo, c, cai('folego'), c === 'carga' ? (n) => n === null || n <= 1.001 : null);
  selarRoupas(est);

  for (const [nome, tipo] of Object.entries(ISCAS)) try { Object.defineProperty(window, nome, { enumerable: true, configurable: false, get: () => false, set: (v) => { if (v) Q.travar(tipo); } }); } catch {}
  const encher = () => localStorage.setItem(CAIXA, JSON.stringify(Object.fromEntries(Object.keys(ISCAS).map((k) => [k, false]))));
  function iscas() {
    try {
      const t = localStorage.getItem(CAIXA); let d = null; try { d = JSON.parse(t); } catch {} if (!d || typeof d !== 'object') { encher(); d = {}; }
      for (const [k, tipo] of Object.entries(ISCAS)) { const solta = localStorage.getItem(k); if (d[k] || (solta && !['false', '0', 'null'].includes(solta))) { localStorage.removeItem(k); encher(); return tipo; } }   // limpa a isca: recarregar volta ao normal
    } catch {} return null;
  }
  const limites = () => {
    const m = est.moedas ?? 0, f = est.up.folego, c = sapo.carga;
    if (!Number.isInteger(m) || m < 0) return 'moedas';
    if (!Number.isInteger(f) || f < 0 || f > 4 || sapo.folegoMax !== 100 + 25 * f || !(sapo.stamina <= sapo.folegoMax + 0.01) || !(sapo.megaFator <= 1.56) || !(sapo.nivelPulo <= 5) || (c !== null && !(c <= 1.001))) return 'folego';
    return lista(est.skins) === roupas ? null : 'roupa';
  };
  Q.conferir = () => { if (Q.travado) return; const t = dominioCerto(location.hostname) ? iscas() ?? limites() ?? (K.conferirSave() ? null : 'save') : 'dominio'; if (t) Q.travar(t); };
  Q.vigiar = (antes) => { if (antes) Q.travar(antes); else Q.conferir(); if (!Q.travado) relogio = setInterval(Q.conferir, 1500); };
  return Q;
}
