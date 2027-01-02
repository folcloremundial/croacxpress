// As contas do anti-trapaça que o servidor refaz (api/_trapaca.js). Funções puras: os mesmos números servem ao jogo, ao servidor e aos testes.
// Regra de ouro: na dúvida, não é trapaça. Cada teto aqui fica bem acima do que o melhor jogador consegue, e toda conta de tempo usa o MAIOR relógio
// (o do jogo ou o do aparelho) quando mede velocidade e o MENOR quando mede tempo no ar: engasgo, celular lento e internet caindo só ajudam o jogador.
import { MORADIAS, PLANADORES, SKINS } from '../../js/catalogo.js';
import { FISICA, tempoNoAr } from '../config/fisica.js';

const ficha = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), int = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
const precosDe = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v.moedas > 0).map(([id, v]) => [id, v.moedas]));
export const GUARDA_ROUPAS = { skins: precosDe(SKINS), casas: precosDe(MORADIAS), folhas: precosDe(PLANADORES) };
/** o que a pessoa tem de seu: moedas ganhas, as que o Pindaíba levou (ele devolve) e o que foi comprado com moedas, pelo preço da loja */
export function riqueza(d) { let n = int(d.moedas) + int(ficha(d.malandro).levou); for (const [onde, precos] of Object.entries(GUARDA_ROUPAS)) for (const [id, de] of Object.entries(ficha(d[onde]))) if (de === 'moedas') n += precos[id] ?? 0; return n; }

// ── moedas do save na nuvem ──
export const COTA = Object.freeze({
  folga: 5000, minuto: 150,            // continuando o mesmo save: 5000 de uma vez e mais 150 por minuto. Um jogador casual faz ~175 por DIA
  folga0: 20000, minuto0: 300,         // outra linha de progresso: contra as horas de jogo que ela declara ou as que a nuvem já conhecia
  semHistoria: 100000,                 // primeiro save da conta: o relógio dele pode ser o de um amigo novato (co-op) ou nem existir (save antigo)
  peixe: 100, honesto: 10, honestoMax: 500,   // peixe guardado vale até isto na venda; o que fica para a pessoa depois da correção, por minuto
});
const comecou = (c) => !!c?.fase && c.fase !== 'convite';
/** os capítulos pagos que já começaram neste save */
export const pagos = (d) => ['c3', 'c4', 'c5', 'c6'].filter((k) => comecou(d?.[k]) || (k === 'c6' && !!d?.c6?.chegou));
const peso = (c) => JSON.stringify(c ?? null).length;

const NASCEU = Date.UTC(2026, 9, 1);   // ninguém tem mais horas de jogo do que o jogo tem de vida
/** é o mesmo progresso, só que mais adiante? Relógio de jogo que voltou, ou que andou muito mais que o tempo de verdade, é outra partida: começa outra conta, sem suspeita */
const mesmaLinha = (A, d, agora) => { const a = A.dados.relogio ?? 0, b = d.relogio ?? 0; return b >= a - 1 && b - a <= (agora - A.updatedAt) / 1000 * 3 + 3600; };

/**
 * antes: o save que estava na nuvem ({ dados, updatedAt, ancora }) ou null. novo: o que chegou. continua: o aparelho diz que continuou aquele save.
 * compradas: moedas de pacote, com recibo que o servidor reconhece, que a nuvem ainda não tinha contado. todas: todas as dele com recibo.
 * passe: a conta tem o Passe, ou não dá para dizer que não tem.
 * Devolve { dados: o que vai para a nuvem, ancora, trapaca: null | { tipo, levou, tirar } }
 */
export function julgarSave({ antes, novo, continua, compradas = 0, todas = compradas, passe = true, agora = Date.now() }) {
  const d = structuredClone(novo), W = riqueza(d), A = continua && antes && mesmaLinha(antes, d, agora) ? antes : null, V = { dados: d, ancora: { t: agora, w: W }, trapaca: null };
  const min = (t) => Math.max(0, agora - t) / 60000; let teto, base;
  if (A) {
    const a = A.dados, dPack = Math.max(0, int(a.moedasP) - int(d.moedasP)), dias = A.ancora && agora - A.ancora.t < 864e5 ? A.ancora : null, peixes = COTA.peixe * Math.min(200, Array.isArray(a.peixes) ? a.peixes.length : 0), extra = dPack + compradas;
    const conta = (w, t) => w + COTA.folga + COTA.minuto * min(t) + peixes; teto = conta(riqueza(a), A.updatedAt) + extra; if (dias) teto = Math.min(teto, conta(dias.w, dias.t) + 2000 + (dias.x ?? 0) + extra);   // vários saves seguidos não somam várias folgas
    base = riqueza(a) + extra + Math.min(COTA.honestoMax, COTA.honesto * min(A.updatedAt)); if (dias) V.ancora = { ...dias, x: (dias.x ?? 0) + extra };
    // moeda de pacote sem recibo nenhum: não entra na nuvem e também não conta como trapaça (o recibo pode ter se perdido)
    d.moedasP = Math.min(int(d.moedasP), int(a.moedasP) + todas);
    // contador do dia que andou para trás: vale o maior
    if (a.remessas?.dia && a.remessas.dia === d.remessas?.dia) d.remessas = { ...d.remessas, n: Math.max(int(a.remessas.n), int(d.remessas.n)) };
    if (!passe) for (const k of pagos(d)) if (!pagos(a).includes(k) || peso(d[k]) > peso(a[k]) + 400) { if (a[k] === undefined) delete d[k]; else d[k] = structuredClone(a[k]); V.trapaca = { tipo: 'passe', levou: 0, tirar: {} }; }
  } else {   // o relógio voltou, sumiu ou é de outro aparelho. Pode ser visita a um amigo novato, partida nova ou save antigo: vale sempre o teto MAIS generoso; zerar o relógio não livra da conta
    const a = antes && !antes.rasgado ? antes : null, h = Math.max(0, Number.isFinite(d.relogio) ? d.relogio : 0, a?.dados.relogio ?? 0) / 60;
    teto = Math.max(COTA.folga0 + COTA.minuto0 * Math.min(h, min(NASCEU)), a ? riqueza(a.dados) + COTA.folga + COTA.minuto * min(a.updatedAt) : COTA.semHistoria) + compradas; base = Math.max(COTA.honesto * h, COTA.honestoMax, a ? riqueza(a.dados) + COTA.honestoMax : 0) + compradas;
  }
  if (W <= teto) return V;
  // confisca só o que foi trapaceado: primeiro as moedas; se ainda sobra, o que foi "comprado" com elas desde o último save
  const tirar = {}, a = ficha(A?.dados); let sobra = W - base; const levou = Math.min(int(d.moedas), Math.ceil(sobra)); d.moedas = int(d.moedas) - levou; sobra -= levou;
  const novas = []; if (A) for (const [onde, precos] of Object.entries(GUARDA_ROUPAS)) for (const [id, de] of Object.entries(ficha(d[onde]))) if (de === 'moedas' && precos[id] && ficha(a[onde])[id] !== 'moedas') novas.push([precos[id], onde, id]);
  for (const [p, onde, id] of novas.sort((x, y) => y[0] - x[0])) if (sobra >= p) { sobra -= p; (tirar[onde] ??= []).push(id); delete d[onde][id]; }
  if (tirar.skins?.includes(d.fantasia)) d.fantasia = null; if (tirar.casas?.includes(d.moradia)) d.moradia = 'pedra'; if (tirar.folhas?.includes(d.folha)) d.folha = 'taioba';
  V.ancora = { t: agora, w: riqueza(d) }; V.trapaca = { tipo: 'moedas', levou, tirar }; return V;
}

// ── o que a guarda do jogo viu (src/security/antiCheat.js e fisica.js). O servidor refaz a conta e só confirma o que é impossível com muita sobra ──
export const AR = 1, LIVRE = 2, SOLTO = 4, GRUDADO = 8, PLANANDO = 16, NADANDO = 32, LEVADO = 64, ESCALANDO = 128;
const hMega = FISICA.MEGA.h * FISICA.MEGA_FATOR, vMega = FISICA.MEGA.dist * FISICA.MEGA_FATOR / tempoNoAr(hMega);
export const PROVA = Object.freeze({ vel: vMega * 1.12 * 1.5, passo: vMega * 1.3, janela: 1.9, altura: hMega * 2.2, ar: tempoNoAr(hMega) * 2, moedas: 1000, alcance: 2, max: 320 });
const num = (v, a, b) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b;
/** caminho: [[ms do aparelho, s do jogo, x, y, z, marcas], ...], do mais velho para o mais novo; null se não tiver a forma certa */
function caminhoDe(l) {
  if (!Array.isArray(l) || l.length < 8 || l.length > PROVA.max) return null; let ant = -1;
  for (const q of l) { if (!Array.isArray(q) || q.length !== 6 || !num(q[0], 0, 1e13) || !num(q[1], 0, 1) || !num(q[2], -5000, 5000) || !num(q[3], -5000, 5000) || !num(q[4], -5000, 5000) || !Number.isInteger(q[5]) || q[0] < ant) return null; ant = q[0]; }
  // celular lento calcula vários passos no mesmo quadro: eles viram um só, no chão se algum tocou o chão, e com tudo o que o levava
  const J = []; for (const q of l) { const u = J.at(-1); if (u && q[0] - u[0] < 8 && u[1] + q[1] < 0.25) J[J.length - 1] = [u[0], u[1] + q[1], q[2], q[3], q[4], ((u[5] | q[5]) & ~AR) | (u[5] & q[5] & AR)]; else J.push(q); }
  return J.length < 8 ? null : J;
}
/** correu muito mais que o mega pulo mais forte, sem parar, por quase 2 segundos, sem nada que o levasse */
function correuDemais(l) {
  const RUIM = LIVRE | LEVADO | SOLTO;
  for (let i = 0; i < l.length - 4; i++) {
    let jogo = 0, chao = 0, rapidos = 0, n = 0;
    for (let k = i + 1; k < l.length && !(l[k][5] & RUIM); k++) {
      const d = Math.hypot(l[k][2] - l[k - 1][2], l[k][4] - l[k - 1][4]), t = Math.max(l[k][1], (l[k][0] - l[k - 1][0]) / 1000); if (t > 0.25) break;   // engasgou: a conta começa de novo
      jogo += t; chao += d; n++; if (d > PROVA.passo * t) rapidos++; if (jogo >= PROVA.janela) { if (n >= 20 && chao / jogo > PROVA.vel && rapidos >= n * 0.7) return true; break; }
    }
  } return false;
}
/** subiu mais que o dobro do maior pulo que existe, ou ficou parado no ar o dobro do tempo, sem parede, folha, nuvem nem vento */
function voouSemAsa(l) {
  const RUIM = LIVRE | SOLTO | GRUDADO | PLANANDO | NADANDO | LEVADO | ESCALANDO;
  for (let i = 0; i < l.length - 4; i++) {
    if ((l[i][5] & (AR | RUIM)) !== 0 || !(l[i + 1][5] & AR)) continue; const y0 = l[i][3]; let t = 0, n = 0;
    for (let k = i + 1; k < l.length && (l[k][5] & AR) && !(l[k][5] & RUIM); k++) { const s = Math.min(l[k][1], (l[k][0] - l[k - 1][0]) / 1000); if (s > 0.25) break; t += s; n++; if (n >= 10 && (l[k][3] - y0 > PROVA.altura || (t >= PROVA.ar && l[k][3] >= y0 - 0.5))) return true; }
  } return false;
}
/** tipo que o servidor aceita julgar → o que ele confirma (ou null) */
export function confirmar(tipo, p) {
  if (!p || typeof p !== 'object') return null;
  if (tipo === 'moedas') return Number.isInteger(p.de) && Number.isInteger(p.para) && p.de >= 0 && p.para <= 1e9 && p.para - p.de > PROVA.moedas + int(p.devolve) ? 'moedas' : null;
  if (tipo === 'hitbox') return num(p.d, 0, 5000) && p.d > ALCANCE_LINGUA * PROVA.alcance ? 'hitbox' : null;
  if (!['velocidade', 'teleporte', 'pulo'].includes(tipo)) return null; const l = caminhoDe(p.caminho); if (!l) return null;
  if (voouSemAsa(l)) return 'voo'; return correuDemais(l) ? 'velocidade' : null;
}
/** o mais longe que a língua alcança de verdade, com a folga do corpo (js/main.js, linguada) */
export const ALCANCE_LINGUA = 9;
