// Os ajudantes (.claude/agents) e a trava deles (.claude/hooks/ajudantes.mjs): modelo certo, sem commit, push, merge nem GitHub, e os
// caminhos citados no CLAUDE.md e em docs/contexto existem.   node tools/sapo/testar-ajudantes.mjs
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '../..'), ler = (f) => readFileSync(join(raiz, f), 'utf8'); let ruins = 0;
const ok = (c, t) => { if (!c) ruins++; console.log(c ? 'ok   ' : 'FALHA', t); };
const trava = (entrada, agent_type = 'programador') => spawnSync(process.execPath, [join(raiz, '.claude/hooks/ajudantes.mjs')], { input: typeof entrada === 'string' ? entrada : JSON.stringify({ agent_type, tool_input: entrada }) }).status;

for (const c of ['git push', 'git -C /tmp/x push -u origin a', 'cd a && git commit -m x', 'git -c user.name=a merge b', 'git reset --hard', 'git checkout main', 'gh api repos/a/b', 'x; /usr/bin/gh pr list', 'npx vercel --prod', 'vercel deploy', 'curl https://api.github.com/x']) ok(trava({ command: c }) === 2, `recusa: ${c}`);
for (const c of ['git status --short', 'git diff', 'git log --oneline -5', 'grep -rn "merge" js', 'node tools/sapo/testar-textos.mjs .', 'npm run build', 'cat vercel.json']) ok(trava({ command: c }) === 0, `deixa: ${c}`);
for (const f of ['public/ads.txt', 'js/anuncio-pausa.js', 'src/anuncios/adManager.js', 'teste/referencias/fotos/menu.png', 'api/_catalogo.js', 'api/_vip.js', 'src/config/passe.js', '.claude/hooks/ajudantes.mjs']) ok(trava({ file_path: `/a/b/${f}` }) === 2, `ninguém edita: ${f}`);
for (const f of ['api/loja.js', 'src/nuvem/nuvem.js', 'js/trava.js', 'vercel.json', '.github/workflows/revisao.yml']) { ok(trava({ file_path: `/a/${f}` }, 'mecanico') === 2, `mecânico não edita: ${f}`); ok(trava({ file_path: `/a/${f}` }) === 0, `programador edita com revisão: ${f}`); }
ok(trava({ file_path: '/a/js/ingles.js' }, 'mecanico') === 0, 'mecânico edita texto: js/ingles.js'); ok(trava('lixo') === 2, 'pedido que não dá para ler é recusado');

ok(trava({ command: 'git push' }, null) === 0, 'na sessão principal a trava não faz nada'); ok(ler('.claude/settings.json').includes('hooks/ajudantes.mjs'), 'a trava está ligada em .claude/settings.json');

const MODELO = { buscador: 'haiku', mecanico: 'haiku', programador: 'sonnet' }, arquivos = readdirSync(join(raiz, '.claude/agents'));
ok(arquivos.length === 3, `três ajudantes: ${arquivos.join(', ')}`);
for (const [n, m] of Object.entries(MODELO)) {
  const t = ler(`.claude/agents/${n}.md`), cabeca = t.split('---')[1]; ok(cabeca.includes(`name: ${n}\n`) && cabeca.includes(`model: ${m}\n`), `${n} usa ${m}`);
}
const linhas = ler('CLAUDE.md').split('\n').length; ok(linhas <= 151, `CLAUDE.md curto: ${linhas} linhas`);
// caminhos entre crases, com pasta e extensão. Os que só chegam com um PR aberto ficam de fora até entrarem
const DEPOIS = /^(api\/parceria\.js|src\/parceria\/)/;
for (const f of ['CLAUDE.md', ...readdirSync(join(raiz, 'docs/contexto')).map((n) => `docs/contexto/${n}`)]) {
  const faltam = [...ler(f).matchAll(/`(\.?[\w.-]+\/[\w./-]+\.(?:mjs|js|md|json|css|txt|yml|glb|py))`/g)].map((m) => m[1]).filter((p) => !DEPOIS.test(p) && !existsSync(join(raiz, p))); ok(!faltam.length, `${f}: caminhos existem${faltam.length ? ` (faltam ${faltam.join(', ')})` : ''}`);
}
for (const [, p] of ler('CLAUDE.md').matchAll(/`(docs\/contexto\/[\w-]+\.md)`/g)) ok(existsSync(join(raiz, p)), p);
console.log(ruins ? `${ruins} FALHA(S)` : 'TUDO CERTO'); process.exit(ruins ? 1 : 0);
