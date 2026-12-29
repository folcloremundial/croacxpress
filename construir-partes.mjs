// Separa o jogo por capítulo: main.js leva o que todos usam e cada parte-*.js vira um arquivo com o resumo do conteúdo no nome (o navegador guarda
// para sempre; mudou, muda o nome). O que uma parte usa do principal chega pelo argumento __PARTE__, sem nada solto na página.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

const PARTES = ['bosque', 'pantano', 'serra', 'nuvens', 'lago'], EMPRESTA = { lago: 'nuvens' };   // o Lago usa módulos que já vêm com as nuvens
/** op: as opções do main.js (sem write). raiz: a pasta sapo/. Devolve { js, metafiles, nomes } com o main.js pronto, e grava as partes em destino */
export async function construirComPartes({ op, raiz, destino }) {
  const js = join(raiz, 'js'), nomeDe = (p) => (/three\.module\.js$/.test(p) ? 'three' : p.startsWith(js) ? basename(p, '.js') : p.slice(raiz.length + 1)), porNome = new Map();
  const cascas = (texto) => ({ name: 'cascas', setup(b) { b.onLoad({ filter: /[\\/]js[\\/]compartilhado\.js$/ }, () => ({ contents: texto, loader: 'js', resolveDir: js })); } });
  const principal = (texto, avisa) => build({ ...op, logLevel: avisa ? op.logLevel : 'error', plugins: [cascas(texto), ...(op.plugins ?? [])], write: false, metafile: true });
  const primeiro = await principal('export const compartilhado = {};'), dentro = new Set(Object.keys(primeiro.metafile.inputs).map((f) => resolve(f)));   // relativo à pasta de onde o build roda
  for (const p of dentro) if (/\.js$/.test(p)) porNome.set(nomeDe(p), p);
  // os nomes que cada módulo exporta
  const deQuem = new Map(); async function exporta(p) { if (!deQuem.has(p)) { const m = (await build({ ...op, logLevel: 'error', plugins: [], define: { ...op.define, __PRODUCAO__: 'true' }, entryPoints: [p], outfile: undefined, outdir: destino, write: false, metafile: true, external: ['./parte-*'] })).metafile; deQuem.set(p, Object.values(m.outputs).find((o) => o.entryPoint).exports); } return deQuem.get(p); }
  const usados = new Set(), das = {}, metafiles = [];
  async function parte(nome, fora, extra = '') {
    const plugin = { name: 'compartilha', setup(b) {
      b.onResolve({ filter: /.*/ }, async (a) => {
        if (a.pluginData?.meu || a.kind === 'entry-point') return; const r = await b.resolve(a.path, { resolveDir: a.resolveDir, importer: a.importer, kind: a.kind, pluginData: { meu: true } });
        if (r.errors.length) return r; return fora.has(r.path) ? { path: r.path, namespace: 'do-principal', sideEffects: false } : r;
      });
      b.onLoad({ filter: /.*/, namespace: 'do-principal' }, async ({ path }) => ({ contents: (await exporta(path)).map((n) => `const x_${n} = /* @__PURE__ */ __PARTE__(${JSON.stringify(`${nomeDe(path)}:${n}`)}); export { x_${n} as ${n} };`).join('\n'), loader: 'js' }));
    } };
    const { outputFiles: [f], metafile } = await build({ ...op, plugins: [plugin], entryPoints: undefined, stdin: { contents: `export * from './parte-${nome}.js';${extra}`, resolveDir: js, loader: 'js' }, format: 'iife', globalName: '__saida', outfile: join(destino, `${nome}.js`), write: false, metafile: true, banner: { js: 'export default(__PARTE__)=>{' }, footer: { js: 'return __saida}' } });
    const texto = f.text; return { texto, metafile, nomes: [...texto.matchAll(/__PARTE__\((["'`])([^"'`]+)\1\)/g)].map((m) => m[2]) };
  }
  for (const nome of PARTES) if (!EMPRESTA[nome]) das[nome] = await parte(nome, dentro);
  for (const [nome, de] of Object.entries(EMPRESTA)) {
    // só módulos do próprio jogo: o que as nuvens já trazem não vem de novo no Lago
    const la = new Set(Object.keys(das[de].metafile.inputs).map((f) => resolve(f)).filter((p) => p.startsWith(js) && !basename(p).startsWith('parte-') && !dentro.has(p)));
    das[nome] = await parte(nome, new Set([...dentro, ...la])); const pecas = das[nome].nomes.map((k) => k.split(':')).filter(([m]) => !porNome.has(m));
    if (pecas.length) das[de] = await parte(de, dentro, pecas.map(([m, n], i) => `import { ${n} as p${i} } from './${m}.js';`).join('') + `export const __pecas = {${pecas.map(([m, n], i) => `${JSON.stringify(`${m}:${n}`)}: () => p${i}`).join(',')}};`);
  }
  for (const d of Object.values(das)) { metafiles.push(d.metafile); for (const k of d.nomes) if (porNome.has(k.split(':')[0])) usados.add(k); }
  const L = [...usados].sort().map((k) => [k, ...k.split(':')]);
  const registro = L.map(([, m, n], i) => `import { ${n} as p${i} } from ${JSON.stringify(m === 'three' ? 'three' : porNome.get(m))};`).join('\n') + `\nexport const compartilhado = {${L.map(([k], i) => `${JSON.stringify(k)}: () => p${i}`).join(',')}};`;
  const fim = await principal(registro, true); metafiles.push(fim.metafile); const nomes = {};
  await mkdir(join(destino, 'partes'), { recursive: true });
  for (const [nome, { texto }] of Object.entries(das)) { nomes[nome] = `partes/${nome}-${createHash('sha256').update(texto).digest('hex').slice(0, 10)}.js`; await writeFile(join(destino, nomes[nome]), texto); }
  const t = fim.outputFiles[0].text; if (t.split('__PARTES__').length !== 2) throw new Error('main.js: não achei o lugar da lista de partes');
  await writeFile(join(destino, 'main.js'), t.replace('__PARTES__', Object.entries(nomes).map((e) => e.join('=')).join(',')));
  return { metafiles, nomes, pecas: L.length };
}
