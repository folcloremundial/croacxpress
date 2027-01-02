// O mundo de dois: o que do jogo salvo é da história (do anfitrião) e o que é de cada sapo, e como contar ao outro só o que mudou. Funções puras,
// sem tela nem rede (testadas em tools/sapo/testar-parceria.mjs).

/** do dono do aparelho: nunca viaja, e o convidado grava só isto no jogo dele. Todo o resto é o mundo */
export const PESSOAL = ['passe', 'moedas', 'moedasP', 'skins', 'casas', 'moradia', 'folhas', 'folha', 'iscas', 'remessas', 'peixes', 'album', 'redes', 'fantasia', 'chapeus', 'chapeu', 'lar', 'inv', 'buff', 'stats', 'trofeus', 'selos', 'up', 'vida', 'fome', 'prog', 'tutFeito', 'castigo'];
const DO_RELOGIO = ['relogio', 'dia', 'ceu'], SO_LEVA = ['nivelPulo', 'ventosas'];   // o relógio anda sozinho; o pulo do anfitrião só é emprestado (a história pede)
const NUNCA = new Set(['__proto__', 'constructor', 'prototype', ...PESSOAL]);
const objeto = (v) => !!v && typeof v === 'object' && !Array.isArray(v), copia = (v) => (v === undefined ? undefined : structuredClone(v));

/** só a história, sem o relógio */
export function soMundo(d) { const o = {}; for (const k in d) if (d[k] !== undefined && !NUNCA.has(k) && !DO_RELOGIO.includes(k) && !SO_LEVA.includes(k)) o[k] = copia(d[k]); return o; }
export function soPessoal(d) { const o = {}; for (const k of PESSOAL) if (d[k] !== undefined) o[k] = copia(d[k]); return o; }

// ── o que mudou: { o: {chave: mudança}, x: [chaves que sumiram] } objeto · { m: [entrou], r: [saiu] } lista sem repetidos · { i: {posição: valor} } lista de tamanho fixo · { v } valor inteiro ──
const nome = (v) => (objeto(v) ? (typeof v.id === 'string' ? 'id:' + v.id : null) : ['string', 'number'].includes(typeof v) ? typeof v + v : null);
const conjunto = (l) => { const n = l.map(nome); return n.every((q) => q !== null) && new Set(n).size === n.length; };
const igual = (a, b) => a === b || (a && b && typeof a === 'object' && JSON.stringify(a) === JSON.stringify(b));
export function diferenca(a, b) {
  if (igual(a, b)) return null;
  if (objeto(a) && objeto(b)) {
    const o = {}, x = []; let tem = false; for (const k in b) { if (b[k] === undefined) continue; const d = diferenca(a[k], b[k]); if (d) { o[k] = d; tem = true; } } for (const k in a) if (b[k] === undefined && a[k] !== undefined) x.push(k);
    return tem || x.length ? { o, ...(x.length ? { x } : {}) } : null;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length === b.length && b.every((v) => ['number', 'boolean'].includes(typeof v))) { const i = {}; b.forEach((v, k) => { if (v !== a[k]) i[k] = v; }); return { i }; }
    if (conjunto(a) && conjunto(b)) { const A = new Map(a.map((v) => [nome(v), v])), B = new Set(b.map(nome)), m = b.filter((v) => !igual(A.get(nome(v)), v)), r = a.filter((v) => !B.has(nome(v))).map(nome); return m.length || r.length ? { m: copia(m), ...(r.length ? { r } : {}) } : null; }
  }
  return { v: copia(b) };
}
/** devolve uma cópia de `a` com a mudança. Mudança que não combina com o que existe é deixada de lado */
export function aplicar(a, d) {
  if (!d) return copia(a); if ('v' in d) return copia(d.v);
  if (d.o) { const s = objeto(a) ? { ...a } : {}; for (const k in d.o) s[k] = aplicar(s[k], d.o[k]); for (const k of d.x ?? []) delete s[k]; return s; }
  if (d.m) { const f = new Set([...(d.r ?? []), ...d.m.map(nome)]); return [...(Array.isArray(a) ? a : []).filter((v) => !f.has(nome(v))), ...copia(d.m)]; }
  if (d.i) { const l = Array.isArray(a) ? [...a] : []; for (const k in d.i) if (+k < l.length) l[+k] = d.i[k]; return l; }
  return copia(a);
}

// ── o que vem de fora: só números, sim ou não, textos curtos e sem símbolos, listas e fichas de tamanho razoável. O resto é jogado fora ──
const TEXTO = /^[\p{L}\d _.,:;!?()/+-]{0,80}$/u, CHAVE = /^[\p{L}\d_.:-]{1,48}$/u;
export function limpar(v, fundo = 0) {
  if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) < 1e9 ? v : undefined; if (typeof v === 'string') return TEXTO.test(v) ? v : undefined; if (fundo > 12) return undefined;
  if (Array.isArray(v)) return v.length > 400 ? undefined : v.map((q) => limpar(q, fundo + 1)).filter((q) => q !== undefined);
  if (typeof v !== 'object') return undefined; const o = {}; let n = 0; for (const k of Object.keys(v)) { if (++n > 400) break; if (!CHAVE.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') continue; const q = limpar(v[k], fundo + 1); if (q !== undefined) o[k] = q; } return o;
}
const mudanca = (d) => objeto(d) && ('v' in d || (objeto(d.o) && Object.values(d.o).every(mudanca)) || Array.isArray(d.m) || objeto(d.i));
/** uma mudança do mundo que chegou do outro aparelho: limpa, com a forma certa e sem encostar no que é pessoal */
export function mudancaLimpa(d) { const q = limpar(d); if (!q || !objeto(q.o) || !mudanca(q)) return null; for (const k of Object.keys(q.o)) if (NUNCA.has(k) || DO_RELOGIO.includes(k) || SO_LEVA.includes(k)) delete q.o[k]; q.x = (Array.isArray(q.x) ? q.x : []).filter((k) => typeof k === 'string' && !NUNCA.has(k)); return q; }
export function mundoLimpo(d) { const q = limpar(d); return objeto(q) ? soMundo(q) : null; }

/** uma marca curta do mundo inteiro, igual nos dois lados quando nada se perdeu no caminho (a ordem das chaves e das listas sem repetidos não conta) */
const ordem = (v) => (Array.isArray(v) ? (v.length && conjunto(v) && !v.every((q) => typeof q === 'number') ? v.map(ordem).sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)) : v.every((q) => typeof q === 'number') && conjunto(v) ? [...v].sort((a, b) => a - b) : v.map(ordem)) : objeto(v) ? Object.fromEntries(Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => [k, ordem(v[k])])) : typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
export function marca(d) { const s = JSON.stringify(ordem(d)); let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/** troca o miolo sem trocar a caixa: quem já segurava o objeto (os moradores, as brincadeiras) continua vendo o certo */
export function enfiar(alvo, novo) {
  if (Array.isArray(alvo) && Array.isArray(novo)) { alvo.length = 0; alvo.push(...copia(novo)); return alvo; }
  if (!objeto(alvo) || !objeto(novo)) return copia(novo); for (const k of Object.keys(alvo)) if (!(k in novo)) delete alvo[k];
  for (const k in novo) alvo[k] = enfiar(alvo[k], novo[k]); return alvo;
}
