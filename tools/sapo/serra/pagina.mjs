// Monta a cópia da página de teste privada: node tools/sapo/serra/pagina.mjs <pasta com index.html>. Copia sapo/js e troca as chaves de teste.
import { readdir, readFile, writeFile } from 'node:fs/promises'; import { fileURLToPath } from 'node:url';
const de = fileURLToPath(new URL('../../../sapo/js/', import.meta.url)), para = process.argv[2] + '/js/';
const troca = { 'main.js': [['testePantano', false], ['testeLoja', false], ['testeSerra', true]], 'loja.js': [['TESTES', false]], 'catalogo.js': [['TESTES', false]], 'malandros.js': [['COCOS', false]] };
for (const f of await readdir(de)) { if (!f.endsWith('.js')) continue; let t = await readFile(de + f, 'utf8');
  for (const [nome, v] of troca[f] ?? []) { const antes = t; t = t.replace(new RegExp(`^const ${nome} = .*$`, 'm'), `const ${nome} = ${v};`); if (t === antes) throw new Error(`${nome} não achado em ${f}`); }
  if (await readFile(para + f, 'utf8').catch(() => '') !== t) { await writeFile(para + f, t); console.log('mudou', f); } }
// as bases dos moradores da Serra (o resto de assets não muda por aqui)
for (const f of ['serra-bases.json', 'serra-bases.bin']) { const t = await readFile(de + '../assets/' + f), a = await readFile(process.argv[2] + '/assets/' + f).catch(() => null); if (!a || !a.equals(t)) { await writeFile(process.argv[2] + '/assets/' + f, t); console.log('mudou assets/' + f); } }
