// O que pode entrar no save da nuvem. O mesmo arquivo serve ao servidor (que recusa o resto) e ao jogo (que confere o que voltou).
// Campo novo no save de main.js entra aqui ANTES: tools/sapo/testar-nuvem.mjs compara a lista com um save de verdade e acusa a falta.
// Isto barra save quebrado, gigante ou com número impossível. Não prova que o progresso foi jogado: quem desmonta o jogo ainda forja um save.
export const LIMITE = 64 * 1024;   // bytes do save em JSON
const N = (a, b, inteiro) => (v) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b && (!inteiro || Number.isInteger(v)), I = (a, b) => N(a, b, true);
const T = (n = 40) => (v) => typeof v === 'string' && v.length <= n, B = (v) => typeof v === 'boolean', L = (n = 400) => (v) => Array.isArray(v) && v.length <= n, O = (n = 400) => (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= n, X = () => true;
// o `passe` fica de fora: quem libera capítulo é a compra conferida no servidor, nunca um save
export const CAMPOS = {
  entregues: L(), gotas: L(), abertos: L(), segredos: O(), lugares: O(), vitrolaVezes: I(0, 1e9), c2: O(), c3: O(), c4: O(), c5: O(), c6: O(), f3: X, bosque: O(), peixes: X, album: O(), redes: X, fantasia: T(), chapeus: L(), chapeu: T(), vidaVale: L(8), final: B, coroa: B,
  fase: T(), faseAntes: T(), tutFeito: N(0, 100), moedas: I(0, 1e6), moedasP: I(0, 1e6), skins: O(), casas: O(), moradia: T(), folhas: O(), folha: T(), iscas: O(), remessas: O(4), sacos: X, zonasPagas: X, curio: X, teatro: X, bilhete: X, brinc: X, troncos: X, malandro: X, lama: X, cocos: X, retorno: X,
  relogio: N(0, 1e12), dia: I(0, 1e6), ceu: X, lar: O(), inv: O(), cartasDia: L(), cartasProx: N(0, 1e13), buff: O(), vitrola: X, stats: O(), trofeus: X, viz: X, selos: I(0, 1e5), up: O(20), vida: N(0, 100), fome: N(-1, 1000), prog: O(), nivelPulo: I(1, 5), ventosas: B, mist: O(), travessuras: I(0, 1e9), vistos: O(600), meias: L(), garrafa: B, luzes: L(), coral: L(), castigo: T(16),
};
const PROIBIDA = new Set(['__proto__', 'constructor', 'prototype']);
/** null se o save está em ordem; senão, o nome do que está errado */
export function defeito(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return 'save';
  for (const k of Object.keys(d)) { if (!Object.hasOwn(CAMPOS, k)) return k.slice(0, 40); if (d[k] !== null && !CAMPOS[k](d[k])) return k; }
  if (typeof d.fase !== 'string') return 'fase'; const ate = (v, m) => v === undefined || I(0, m)(v); if (!ate(d.up?.folego, 4) || !ate(d.up?.mega, 2)) return 'up';   // os mesmos tetos do anti-trapaça
  let n = 0; const olha = (v, fundo) => {
    if (++n > 12000 || fundo > 9) return false; if (v === null || typeof v === 'boolean') return true; if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) <= 1e15; if (typeof v === 'string') return v.length <= 400; if (typeof v !== 'object') return false;
    return Array.isArray(v) ? v.every((q) => olha(q, fundo + 1)) : Object.entries(v).every(([k, q]) => k.length <= 64 && !PROIBIDA.has(k) && olha(q, fundo + 1));
  };
  return olha(d, 0) ? null : 'conteudo';
}
const comecou = (c) => !!c?.fase && c.fase !== 'convite';
/** o que aparece antes de restaurar: { capitulo, moedas } */
export const resumoDe = (d) => ({ capitulo: d?.c6?.chegou || comecou(d?.c6) ? 6 : comecou(d?.c5) ? 5 : comecou(d?.c4) ? 4 : comecou(d?.c3) ? 3 : comecou(d?.c2) ? 2 : 1, moedas: Number.isInteger(d?.moedas) ? d.moedas : 0 });
/** endereço de e-mail estrito (uma pessoa só, sem vírgula nem quebra de linha), já em minúsculas; ou null */
export function emailLimpo(t) { const e = typeof t === 'string' ? t.trim().toLowerCase() : ''; return e.length <= 200 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,24}$/.test(e) ? e : null; }
