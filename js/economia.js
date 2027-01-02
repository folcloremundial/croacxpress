// Economia do Brejo (cofre-sapo/Mecânicas/Economia e Skins.md): duas carteiras, limite de cartas por dia, iscas e skins
// conquistadas. Só contas, sem desenho: o mesmo arquivo roda no jogo e nos testes.
// - est.moedas: ganhas jogando. Pagam tudo. O que já estava salvo antes das duas carteiras entra inteiro aqui.
// - est.moedasP: vindas de pacote. Pagam SÓ enfeite (skin e móvel): comida, ingrediente e isca nunca.
import { SKINS as TODAS, MORADIAS, PLANADORES } from './catalogo.js';
import { selarRoupas } from '../src/security/antiCheat.js';
export const REMESSAS = 3;   // remessas de cartas por dia do calendário (cada uma: 3 cartas, ~48 moedas)
export const PRECO_ISCA = { comum: 5, incomum: 10, raro: 18, lenda: 25 };

const inteiro = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
export const saldo = (est, uso) => inteiro(est.moedas) + (uso === 'enfeite' ? inteiro(est.moedasP) : 0);
/** paga se der. uso: 'enfeite' (gasta primeiro as de pacote e guarda as ganhas, que servem para tudo) ou 'jogo' (só ganhas) */
export function pagar(est, preco, uso) {
  if (est.castigo) { est.aoNaoVender?.(); return false; }   // o castigo do Croac: nenhuma compra com moedas
  if (!Number.isInteger(preco) || preco <= 0 || saldo(est, uso) < preco) return false;
  const p = uso === 'enfeite' ? Math.min(inteiro(est.moedasP), preco) : 0;
  est.moedasP = inteiro(est.moedasP) - p; est.moedas = inteiro(est.moedas) - (preco - p); est.moedaT = est.t; return true;
}

// ── cartas por dia ──
export const hojeDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** quantas remessas ainda há hoje. Relógio do aparelho para trás não devolve remessa; também não castiga: só acerta a data */
export function restam(est, hoje = hojeDe()) {
  const r = est.remessas ??= { dia: hoje, n: 0 }; if (r.dia !== hoje) { if (hoje > r.dia) r.n = 0; r.dia = hoje; }
  return Math.max(0, REMESSAS - r.n);
}
export function usarRemessa(est, hoje) { if (!restam(est, hoje)) return false; est.remessas.n++; return true; }

// ── skins ──
/** conquista com moedas. true se agora é dela */
/** as que têm preço em moedas ganhas (catalogo.js). O Mímico não tem: é o prêmio do teatro silencioso */
export const SKINS = Object.fromEntries(Object.entries(TODAS).filter(([, o]) => !o.missao));
export const DE_MISSAO = Object.keys(TODAS).filter((id) => TODAS[id].missao);
/** o teatro silencioso acabou: a roupa é dela (quem já tinha continua como estava) */
export const premiarMimico = (est) => { est.skins ??= {}; est.skins.mimico ??= 'missao'; selarRoupas(est); };
/** roupa que é prêmio de um vizinho (vizinhos.js): não se compra */
export const conquistarPremio = (est, id) => { est.skins ??= {}; if (DE_MISSAO.includes(id)) est.skins[id] ??= 'missao'; selarRoupas(est); };
export function conquistar(est, id) { est.skins ??= {}; if (!SKINS[id] || est.skins[id] || !pagar(est, SKINS[id].moedas, 'enfeite')) return false; est.skins[id] = 'moedas'; selarRoupas(est); return true; }
// ── casas do carteiro: a de pedra é de todo mundo ──
export const temCasa = (est, id) => id === 'pedra' || !!est.casas?.[id];
export function conquistarCasa(est, id) { if (!MORADIAS[id]?.moedas || temCasa(est, id) || !pagar(est, MORADIAS[id].moedas, 'enfeite')) return false; est.casas[id] = 'moedas'; return true; }
// ── folhas de planar: a de taioba é de todo mundo ──
export const temFolha = (est, id) => id === 'taioba' || !!est.folhas?.[id];
export function conquistarFolha(est, id) { if (!PLANADORES[id]?.moedas || temFolha(est, id) || !pagar(est, PLANADORES[id].moedas, 'enfeite')) return false; est.folhas[id] = 'moedas'; return true; }

/** lê a parte da economia do save. Save de antes das skins: tudo que tinha era ganho, e a fantasia de Mímico já era dela */
export function carregarEconomia(est, d = {}) {
  d = d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  est.moedas = inteiro(d.moedas); est.moedasP = inteiro(d.moedasP); est.skins = {}; est.iscas = {};
  if (d.skins && typeof d.skins === 'object') { for (const id of [...DE_MISSAO, ...Object.keys(SKINS)]) if (d.skins[id] && d.skins[id] !== 'compra') est.skins[id] = String(d.skins[id]); } else est.skins.mimico = 'antes';
  est.casas = {}; if (d.casas && typeof d.casas === 'object') for (const id in MORADIAS) if (MORADIAS[id].moedas && d.casas[id]) est.casas[id] = String(d.casas[id]);
  est.moradia = typeof d.moradia === 'string' && MORADIAS[d.moradia] && temCasa(est, d.moradia) ? d.moradia : 'pedra';
  est.folhas = {}; if (d.folhas && typeof d.folhas === 'object') for (const id in PLANADORES) if (PLANADORES[id].moedas && d.folhas[id]) est.folhas[id] = String(d.folhas[id]);
  est.folha = typeof d.folha === 'string' && PLANADORES[d.folha] && temFolha(est, d.folha) ? d.folha : 'taioba';
  for (const [id, n] of Object.entries(d.iscas && typeof d.iscas === 'object' && !Array.isArray(d.iscas) ? d.iscas : {})) if (inteiro(n)) est.iscas[id] = inteiro(n);
  est.remessas = typeof d.remessas?.dia === 'string' ? { dia: d.remessas.dia, n: Math.min(REMESSAS, inteiro(d.remessas.n)) } : null;
}
/** o que a página de teste empresta não entra no save, nem a roupa comprada: essa nasce do recibo (src/loja/recibos.js), e some se a compra for devolvida */
const semTeste = (o) => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== 'teste' && v !== 'compra'));
/** as roupas dos recibos entram; a que perdeu o recibo sai. Devolve as que saíram */
export function vestirCompras(est, ids = []) {
  est.skins ??= {}; ids = Array.isArray(ids) ? ids : [];
  const saem = Object.keys(est.skins ?? {}).filter((id) => est.skins[id] === 'compra' && !ids.includes(id)); for (const id of saem) delete est.skins[id]; for (const id of ids) if (SKINS[id]) est.skins[id] ??= 'compra'; selarRoupas(est); return saem;
}
/** moedas de pacote que chegaram (n > 0) ou de uma compra devolvida (n < 0: saem do pacote e, se já foram gastas, das ganhas, nunca abaixo de zero) */
export function somarPacote(est, n) {
  while (n > 0) { const k = Math.min(1000, n); est.moedasP = inteiro(est.moedasP) + k; n -= k; }   // de mil em mil: é o maior ganho que o anti-trapaça aceita de uma vez
  if (n < 0) { const p = Math.min(inteiro(est.moedasP), -n); est.moedasP = inteiro(est.moedasP) - p; est.moedas = Math.max(0, inteiro(est.moedas) + n + p); } est.moedaT = est.t;
}
export const salvarEconomia = (est) => ({ moedas: inteiro(est.moedas), moedasP: inteiro(est.moedasP), skins: semTeste(est.skins), casas: semTeste(est.casas), moradia: est.moradia ?? 'pedra', folhas: semTeste(est.folhas), folha: est.folha ?? 'taioba', iscas: est.iscas, remessas: est.remessas ?? null });
