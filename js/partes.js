// O código de cada capítulo é um arquivo à parte, baixado só por quem vai usar (parte-*.js; quem separa é o construir.mjs).
// Rede ruim: cada arquivo é tentado várias vezes, com espera crescente. A tentativa é com fetch, e só o arquivo que já chegou inteiro vira módulo:
// Safari e Firefox guardam o erro de um import que falhou e não tentam de novo enquanto a página está aberta.
import { compartilhado } from './compartilhado.js';
import { insistir } from './rede-segura.js';

const LIMITE = 20000;   // ms de espera por uma resposta
// na bancada os módulos vêm soltos. No site, construir.mjs troca o texto pelo nome de cada arquivo: "bosque=js/partes/bosque-ABC.js,..."
const ARQUIVOS = Object.fromEntries('__PARTES__'.split(',').map((s) => s.split('=')));
const NO_LUGAR = typeof __PRODUCAO__ !== 'undefined' ? null : { bosque: () => import('./parte-bosque.js'), pantano: () => import('./parte-pantano.js'), serra: () => import('./parte-serra.js'), nuvens: () => import('./parte-nuvens.js'), lago: () => import('./parte-lago.js') };
const USA = { lago: ['nuvens'] };   // o Lago usa peças das nuvens: elas vêm antes
const prontas = {}, acervo = [compartilhado], peca = (k) => { for (const a of acervo) if (k in a) return a[k](); throw new Error(`peça ${k}`); };

async function baixar(url, op) {
  const c = new AbortController(), r = setTimeout(() => c.abort(), LIMITE);
  try { const q = await fetch(url, { signal: c.signal, credentials: 'same-origin', ...op }); if (q.status === 404) throw Object.assign(new Error(`${url}: 404`), { sumiu: true }); if (!q.ok) throw new Error(`${url}: ${q.status}`); await q.arrayBuffer(); } finally { clearTimeout(r); }
}
async function trazer(nome, aviso) {
  for (const n of USA[nome] ?? []) await carregarParte(n, aviso);
  if (NO_LUGAR) return insistir(async () => { await globalThis.__falhaParte?.(nome); return NO_LUGAR[nome](); }, aviso);
  const url = new URL(`./${ARQUIVOS[nome]}`, import.meta.url).href;
  return insistir(async (i) => { await baixar(url); const m = (await import(i ? `${url}?t=${i}` : url)).default(peca); if (m.__pecas) acervo.push(m.__pecas); return m; }, aviso);
}
/** o módulo do capítulo: 'bosque', 'pantano', 'serra', 'nuvens' ou 'lago'. aviso(n): a tentativa n falhou e vem outra */
export function carregarParte(nome, aviso = null) { return (prontas[nome] ??= trazer(nome, aviso).catch((e) => { delete prontas[nome]; throw e; })); }
/** deixa no aparelho, sem pressa e sem insistir, o capítulo que vem a seguir */
export function adiantarParte(nome) { if (!NO_LUGAR && !prontas[nome]) for (const n of [...(USA[nome] ?? []), nome]) baixar(new URL(`./${ARQUIVOS[n]}`, import.meta.url).href, { priority: 'low' }).catch(() => {}); }
