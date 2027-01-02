// Versão de produção do jogo, em dist/: o principal e um arquivo por capítulo (construir-partes.mjs), minificados, sem source map, sem console, sem os modos de teste
// (?debug, ?pantano, ?clima, ?licao...) e sem o que ainda não foi aberto ao público (o jogo dos cocos). É o que a Vercel publica.
//   npm ci && npm run build
import { createHash } from 'node:crypto';
import { build, transform } from 'esbuild';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assinarJogo, chavePublica } from './api/_selo.js';
import { construirComPartes } from './construir-partes.mjs';
import { casaDoJogo, montarSite, rodape, topo } from './site/paginas.mjs';
// --portal: o pacote dos portais (itch.io e parecidos) sai em dist-portal/, sem AdSense (só vale no domínio aprovado), sem compra, sem nuvem e sem service worker. O site oficial não muda
const PORTAL = process.argv.includes('--portal'), AQUI = dirname(fileURLToPath(import.meta.url)), de = (...p) => join(AQUI, ...p), para = (...p) => join(AQUI, PORTAL ? 'dist-portal' : 'dist', ...p);
// O endereço só do jogo. Vazio: site e jogo juntos, como sempre. Preencher JOGO_ENDERECO na Vercel (https://jogar.croacxpress.com.br) SÓ depois de o
// endereço abrir no navegador: a partir da próxima publicação, os botões e os links antigos do jogo levam para lá. Apagar a variável desfaz.
const JOGO = PORTAL ? '' : (process.env.JOGO_ENDERECO ?? '').trim().replace(/\/+$/, ''); if (JOGO && !/^https:\/\/[a-z0-9-]+\.croacxpress\.com\.br$/.test(JOGO)) throw new Error('JOGO_ENDERECO precisa ser https://<nome>.croacxpress.com.br');
casaDoJogo(JOGO); console.log(JOGO ? `o jogo mora em ${JOGO}` : 'site e jogo no mesmo endereço');
const comum = { minify: true, sourcemap: false, legalComments: 'none', drop: ['console', 'debugger'], target: 'es2022', charset: 'utf8', logLevel: 'warning', define: { __VERSAO_JOGO__: JSON.stringify((process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7)), __JOGO__: JSON.stringify(JOGO), __PRODUCAO__: 'true', __PORTAL__: String(PORTAL), __METRICA__: String(!PORTAL) } };   // __METRICA__: contagem anônima de uso (js/metrica.js), só no site oficial
// modos de teste: a declaração sai de main.js e o nome vira "false" no texto todo, senão o compilador deixa o código deles no arquivo
const CHAVES = ['TESTES', 'depurar', 'testePantano', 'testeSerra'], DO_ARQUIVO = { main: CHAVES, malandros: ['COCOS'] };   // COCOS: o jogo de aposta espera a revisão jurídica
const semTestes = { name: 'sem-testes', setup(b) { b.onLoad({ filter: /[\\/]js[\\/](main|malandros)\.js$/ }, async ({ path }) => {
  let t = await readFile(path, 'utf8'); for (const c of DO_ARQUIVO[basename(path, '.js')]) { const re = new RegExp(`^const ${c} = .*;.*$`, 'm'); if (!re.test(t)) throw new Error(`${path}: não achei a chave ${c}`); t = t.replace(re, ''); } return { contents: t, loader: 'js' }; }); } };

await rm(para(), { recursive: true, force: true }); await mkdir(para('assets'), { recursive: true });
// app de teste: a versão da branch na Vercel (preview) ganha nome próprio e os pontos de partida; a de produção nunca (nem o menu PULAR PARA fica no arquivo)
// o jogo leva só a chave PÚBLICA do selo do passe. Build sem a chave da loja: o passe não abre por selo nenhum (nunca o contrário)
if (!chavePublica()) console.warn('aviso: sem STRIPE_SECRET_KEY nem PASSE_SEGREDO neste build, o Passe Completo não pode ser liberado');
// quem vende, nos Termos de Uso: texto público, só com as letras que o jogo sabe desenhar
const VENDEDOR = (process.env.NEXT_PUBLIC_SELLER_INFO ?? '').normalize('NFC').replace(/[^\p{L}\d .,:/()-]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 200).replace(/([^.])$/, '$1.');
if (!VENDEDOR) console.warn('aviso: sem NEXT_PUBLIC_SELLER_INFO, os Termos saem com o espaço do responsável a preencher');
// Google AdSense (valores públicos). CLIENT põe o código no <head>; o anúncio em si só existe quando houver também o SLOT (ver src/anuncios/adManager.js)
const limpo = (k) => (process.env[k] ?? '').replace(/['"\s]/g, ''), CLIENTE = PORTAL ? '' : limpo('NEXT_PUBLIC_ADSENSE_CLIENT'), ESPACO = limpo('NEXT_PUBLIC_ADSENSE_SLOT');
if (CLIENTE && !/^ca-pub-\d{16}$/.test(CLIENTE)) throw new Error('NEXT_PUBLIC_ADSENSE_CLIENT não tem o formato ca-pub-0000000000000000'); if (ESPACO && !/^\d{6,20}$/.test(ESPACO)) throw new Error('NEXT_PUBLIC_ADSENSE_SLOT deve ter só números');
const ADSENSE = { client: CLIENTE, slot: CLIENTE ? ESPACO : '' };
// as páginas de texto do site (site/paginas.mjs) usam NEXT_PUBLIC_ADSENSE_SLOT_SITE, um bloco de display responsivo; sem ele, o mesmo bloco do jogo. Sem nenhum, as páginas não têm espaço de anúncio
const SLOT_SITE = limpo('NEXT_PUBLIC_ADSENSE_SLOT_SITE') || ESPACO; if (SLOT_SITE && !/^\d{6,20}$/.test(SLOT_SITE)) throw new Error('NEXT_PUBLIC_ADSENSE_SLOT_SITE deve ter só números'); console.log(PORTAL ? 'pacote dos portais: sem AdSense' : !CLIENTE ? 'AdSense: desligado (falta NEXT_PUBLIC_ADSENSE_CLIENT)' : ESPACO ? 'AdSense: código no site e anúncio na pausa e nas opções' : 'AdSense: código no site, sem anúncio (falta NEXT_PUBLIC_ADSENSE_SLOT)');
const ADS_TXT = await readFile(de('public/ads.txt'), 'utf8'); if (CLIENTE && !ADS_TXT.includes(`google.com, ${CLIENTE.slice(3)}, DIRECT, f08c47fec0942fa0`)) throw new Error('public/ads.txt não é da mesma conta de NEXT_PUBLIC_ADSENSE_CLIENT');
const APP_TESTE = !PORTAL && process.env.VERCEL_ENV === 'preview' || !PORTAL && process.argv.includes('--app-teste');
const { metafiles, nomes, pecas } = await construirComPartes({ raiz: AQUI.replace(/[\\/]$/, ''), destino: para('js'), op: { ...comum, plugins: [semTestes], define: { ...comum.define, ...(APP_TESTE ? {} : { 'window.__pontos': 'undefined' }), __ADSENSE__: JSON.stringify(ADSENSE), __VENDEDOR__: JSON.stringify(VENDEDOR), __CHAVE_PASSE__: JSON.stringify(chavePublica()), ...Object.fromEntries([...CHAVES, 'COCOS'].map((c) => [c, 'false'])) }, entryPoints: [de('js/main.js')], outfile: para('js/main.js'), bundle: true, format: 'esm', alias: { three: de('vendor/three/build/three.module.js'), 'three/addons': de('vendor/three/examples/jsm') } } });
const saidas = metafiles.flatMap((m) => Object.values(m.outputs));
await build({ ...comum, entryPoints: ['anuncio-pausa', 'anuncio-site', 'avisos', 'quadros', 'idioma', 'ingles', 'papel', 'deitado', 'carregando', 'entrada', 'em-pe', ...(PORTAL ? [] : ['mudanca'])].map((n) => de('js', `${n}.js`)), outdir: para('js') });
await build({ ...comum, entryPoints: ['estilo.css', 'texto.css', 'sem-js.css'].map((f) => de(f)), outdir: para() }); await build({ ...comum, entryPoints: [de('site/site.css')], outfile: para('site.css') }); await cp(de('site/fontes'), para('fontes'), { recursive: true }); if (!PORTAL) { await writeFile(para('ads.txt'), ADS_TXT); await cp(de('public/.well-known'), para('.well-known'), { recursive: true }); }   // assetlinks.json: o site confia no app do Android (apps/android)

// o mapa de importação só serve aos módulos soltos: no arquivo único não há o que mapear
// Vercel Web Analytics (visitas, sem cookie): o script vem do próprio site, então a CSP não muda. Fora do pacote dos portais
const TAG = (PORTAL ? '' : '  <script defer src="/_vercel/insights/script.js"></script>\n') + (CLIENTE ? `  <script src="js/anuncio-pausa.js"></script>\n  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENTE}" crossorigin="anonymous"></script>\n` : '');
const html = (await readFile(de('index.html'), 'utf8')).replace('</head>', `${TAG}</head>`).replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '').replace(/<!--[\s\S]*?-->/g, '');
if (/<script(?![^>]*\ssrc=)/i.test(html)) throw new Error('index.html tem script embutido: a CSP bloquearia');
let pagina = html;   // sem manifest: instalar é pelos apps oficiais (apps/), e o navegador não convida para um segundo ícone
if (APP_TESTE) {
  await build({ ...comum, entryPoints: [de('teste/pontos.js')], outfile: para('js/pontos.js') });
  pagina = html.replace(/<script type="module"/, '<script src="js/pontos.js"></script>\n  $&'); if (pagina === html) throw new Error('app de teste: não achei o main.js no index.html');
}
await writeFile(para('index.html'), pagina);
// Termos, Privacidade e Suporte em HTML comum, sem script: o mesmo texto que o jogo mostra (legal.js e legal-en.js)
globalThis.__VENDEDOR__ = VENDEDOR; globalThis.__ADSENSE__ = ADSENSE; globalThis.__METRICA__ = !PORTAL; const { TEXTOS, CONTATO, DATA, VENDEDOR: QUEM } = await import('./js/legal.js'), { DATA_EN, textosEmIngles } = await import('./js/legal-en.js'), { SUPORTE } = await import('./js/suporte.js');
// o CPF de uma pessoa não vai para página que o buscador indexa: fica nos Termos dentro do jogo
const semCpf = (s, en) => s.replace(/(?:CPF[^\d.]{0,12})?(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/gi, en ? 'CPF (Brazilian tax number): shown in the Terms inside the game' : 'CPF: informado nos Termos dentro do jogo');
const seguro = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), LIGA = /(adssettings\.google\.com|policies\.google\.com\/technologies\/partner-sites)/g, corpo = (s, en) => seguro(semCpf(s, en)).replaceAll(CONTATO, `<a href="mailto:${CONTATO}">${CONTATO}</a>`).replace(LIGA, '<a href="https://$1" rel="noopener">$1</a>');
// cada parte tem um endereço (suporte.html#compras) e o alto da página, um índice com todas
const ANCORA = { 'O meu progresso sumiu': 'progresso', 'Comprei e não apareceu': 'compras' }, ancora = (t) => ANCORA[t] ?? t.normalize('NFD').replace(/[^\w ]/g, '').trim().toLowerCase().replace(/ +/g, '-');
const indice = (d, nome, en) => `    <nav class="indice" aria-label="${nome}"><ul>${d.partes.map(([t]) => `<li><a href="#${en ? 'en-' : ''}${ancora(t)}">${seguro(t)}</a></li>`).join('')}</ul></nav>`;
const partes = (d, en) => d.partes.map(([t, c]) => `      <h2 id="${en ? 'en-' : ''}${ancora(t)}">${seguro(t)}</h2>\n      <p>${corpo(c, en)}</p>`).join('\n'), EN = { ...textosEmIngles({ VENDEDOR: QUEM, CONTATO, ANUNCIO: CLIENTE ? ADSENSE : null }), suporte: SUPORTE(CONTATO).en }, PT = { ...TEXTOS, suporte: SUPORTE(CONTATO).pt };
for (const [k, resumo] of [['termos', 'Regras de uso, compras, reembolso e responsável pelo jogo CroacXpress.'], ['privacidade', 'Quais dados o CroacXpress usa, os cookies do Google AdSense e como pedir a exclusão.'], ['suporte', 'Ajuda do CroacXpress: progresso, compras, lentidão e contato.']]) await writeFile(para(`${k}.html`), `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#1d2b53">
  <title>${seguro(PT[k].titulo)} | CroacXpress</title>
  <meta name="description" content="${seguro(resumo)}">
  <link rel="canonical" href="https://croacxpress.com.br/${k}.html">
  <link rel="icon" type="image/png" sizes="192x192" href="assets/icon-192.png">
  <link rel="stylesheet" href="site.css">
</head>
<body class="site">
  ${topo(k, PORTAL)}
  <main id="conteudo" class="miolo legal">
    <h1>${seguro(PT[k].titulo)}</h1>
    <p>Atualizado em ${DATA}. <a href="#en" lang="en">Read in English</a>.</p>
${indice(PT[k], 'Nesta página')}
${k === 'suporte' && !PORTAL ? '    <p>Quer reclamar ou dar uma ideia? Vá direto para <a href="reclamacoes.html">Reclamações</a> ou <a href="sugestoes.html">Sugestões</a>.</p>\n' : ''}${partes(PT[k])}
    <section lang="en" id="en">
      <h1>${seguro(EN[k].titulo)}</h1>
      <p>Updated on ${DATA_EN}.</p>
${indice(EN[k], 'On this page', true)}
${partes(EN[k], true)}
    </section>
  </main>
  ${rodape(CONTATO, PORTAL)}
</body>
</html>
`);

// o site em volta do jogo: Início, Como jogar, História, Personagens, Wiki, Novidades, Reclamações, Sugestões, Sobre e Fale conosco, os quadros do jogo, robots.txt e sitemap.xml (site/paginas.mjs). Fora do pacote dos portais
if (!PORTAL) await montarSite({ de, para, contato: CONTATO, anuncio: { client: CLIENTE, slot: CLIENTE ? SLOT_SITE : '', teste: APP_TESTE } });

// a página que entrega ao novo endereço o progresso guardado no antigo (js/mudanca.js)
if (!PORTAL) await writeFile(para('mudanca.html'), '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex"><title>CroacXpress</title><body bgcolor="#1d2b53"><script src="js/mudanca.js"></script></html>\n');

// só vai o arquivo que o jogo pronto usa
const usa = [await readFile(para('js/main.js'), 'utf8'), ...await Promise.all(Object.values(nomes).map((f) => readFile(para('js', f), 'utf8'))), await readFile(para('js/papel.js'), 'utf8'), await readFile(para('estilo.css'), 'utf8'), html].join('\n'), fora = [];
for (const a of await readdir(de('assets'))) if (usa.includes(`assets/${a}`) || usa.includes(`"${a}"`)) await cp(de('assets', a), para('assets', a)); else fora.push(a);

// créditos e licenças exigidos (CC-BY e MIT)
const pantano = saidas.some((o) => Object.entries(o.inputs).some(([f, i]) => /pantano[^/]*\.js$/.test(f) && i.bytesInOutput > 0));
if (!pantano || fora.some((a) => a.startsWith('pantano-'))) throw new Error('o Pântano, já aberto aos jogadores, ficou fora do build');
const serra = saidas.some((o) => Object.entries(o.inputs).some(([f, i]) => /serra\.js$/.test(f) && i.bytesInOutput > 0));
if (!serra || fora.some((a) => a.startsWith('serra-'))) throw new Error('a Serra, já aberta aos jogadores, ficou fora do build');
const ninho = saidas.some((o) => Object.entries(o.inputs).some(([f, i]) => /cap5\.js$/.test(f) && i.bytesInOutput > 0));
if (!ninho) throw new Error('o Ninho das Nuvens, já aberto aos jogadores, ficou fora do build');
const lago = saidas.some((o) => Object.entries(o.inputs).some(([f, i]) => /cap6\.js$/.test(f) && i.bytesInOutput > 0));
if (!lago) throw new Error('o Lago Real, o final do jogo, ficou fora do build');
// Só os créditos que a licença de cada um pede: CREDITOS.md, no repositório, guarda a lista inteira, com o que é domínio público e não exige crédito
await writeFile(para('licencas.txt'), `${(await readFile(de('site/creditos.txt'), 'utf8')).trim()}\n\n--- three.js ---\n${await readFile(de('vendor/three/LICENSE'), 'utf8')}\n--- Letras do site (fontes/OFL.txt) ---\n${await readFile(de('site/fontes/OFL.txt'), 'utf8')}`);

// nome com o resumo do conteúdo em todo script e estilo que uma página pede: mudou o arquivo, muda o nome, e nenhum navegador consegue misturar o velho com o
// novo. O arquivo de nome comum continua publicado, para quem estava com a página antiga aberta na hora da troca
const COM_NOME = new Map(), resumoDe = (b, n) => createHash('sha256').update(b).digest('hex').slice(0, n);
if (!PORTAL) {
  const batizar = async (f, muda = (t) => t) => { if (!COM_NOME.has(f)) { const t = muda(await readFile(para(f), 'utf8')), n = f.replace(/(\.\w+)$/, `-${resumoDe(t, 10)}$1`); await writeFile(para(n), t); COM_NOME.set(f, n); } return COM_NOME.get(f); };
  const ingles = await batizar('js/ingles.js'); await batizar('js/idioma.js', (t) => { if (t.split('js/ingles.js').length !== 2) throw new Error('idioma.js: não achei o ingles.js'); return t.replace('js/ingles.js', ingles); });
  for (const f of (await readdir(para())).filter((f) => f.endsWith('.html') && f !== 'mudanca.html')) {
    let t = await readFile(para(f), 'utf8'); for (const [, q] of [...t.matchAll(/(?:src|href)="((?:js\/)?[\w-]+\.(?:js|css))"/g)]) t = t.replaceAll(`"${q}"`, `"${await batizar(q)}"`); await writeFile(para(f), t);
  }
  if (!COM_NOME.has('js/main.js')) throw new Error('index.html: não achei o main.js');
  // a assinatura desta versão (api/_selo.js, jogoOficial): o servidor reconhece o jogo oficial por ela
  { const selo = assinarJogo(resumoDe(await readFile(para(COM_NOME.get('js/main.js'))), 64)), f = para('index.html'), t = await readFile(f, 'utf8'); if (selo) { const n = t.replace('</head>', `  <meta name="croac-jogo" content="${selo}">\n</head>`); if (n === t) throw new Error('index.html: não achei o </head>'); await writeFile(f, n); } }
}

// jogo sem internet: a lista fechada desta versão, com o resumo de cada arquivo (sw.js). ads.txt e licencas.txt ficam só na rede
if (!PORTAL) {
  const lista = {}; for (const f of (await readdir(para(), { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(para().length + 1).replaceAll('\\', '/')).sort()) if (!/\.(txt|xml)$|^\.well-known\//.test(f) && f !== 'mudanca.html' && f !== 'js/mudanca.js' && !COM_NOME.has(f) && !(JOGO && f.endsWith('.html') && f !== 'index.html')) lista[f] = resumoDe(await readFile(para(f)), 16);
  // o número da versão: o do package.json e o resumo de tudo, que muda sozinho a cada publicação com diferença. O mesmo no sw.js e no manifest
  const cab = await readFile(de('vercel.json')), versao = `${JSON.parse(await readFile(de('package.json'), 'utf8')).version}-${createHash('sha256').update(JSON.stringify(lista)).update(cab).digest('hex').slice(0, 12)}`;   // os cabeçalhos ficam guardados junto com as páginas
  // só o iPhone recebe o manifest (js/entrada.js): nos outros aparelhos o navegador convidaria para um segundo ícone, ao lado do app oficial
  const manifesto = JSON.stringify({ name: 'CroacXpress', short_name: 'CroacXpress', version: versao, lang: 'pt-BR', id: './', start_url: './#jogar', scope: './', display: 'standalone', background_color: '#000000', theme_color: '#000000', icons: [192, 512].map((n) => ({ src: `assets/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) });
  await writeFile(para('manifest.webmanifest'), manifesto); lista['manifest.webmanifest'] = resumoDe(manifesto, 16); console.log(`versão ${versao}`);
  const { code } = await transform(await readFile(de('sw.js'), 'utf8'), { minify: true, charset: 'utf8', target: 'es2022' }); if (code.split('__LISTA__').length !== 2 || code.split('__VERSAO__').length !== 2) throw new Error('sw.js: não achei onde pôr a lista');
  await writeFile(para('sw.js'), code.replace('__LISTA__', JSON.stringify(lista)).replace('__JOGO__', JSON.stringify(JOGO)).replace('__VERSAO__', versao));
}

// trava: o build falha se algo que não deve ir ao público aparecer no resultado
const SEGREDOS = ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'MERCADOPAGO_ACCESS_TOKEN', 'MERCADOPAGO_WEBHOOK_SECRET', 'PASSE_SEGREDO', 'KV_REST_API_TOKEN', 'STORAGE_KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_TOKEN', 'SMTP_PASS', 'RESEND_API_KEY'];
const VIPS = (process.env.VIP_EMAILS ?? '').toLowerCase().split(/[,;\s"'<>()[\]\u200b-\u200f\u2060\ufeff]+/).filter((e) => e.includes('@'));
for (const k of Object.keys(process.env)) if (/^NEXT_PUBLIC_/.test(k) && /^(sk|rk)_|^whsec_/.test(process.env[k])) throw new Error(`${k} guarda uma chave secreta: troque a chave e apague essa variável`);
const proibido = ['__jogo', 'sourceMappingURL', 'testarMissao', 'console.log', 'TESTAR O PÂNTANO', 'TESTAR A SERRA', 'TESTE DA SERRA', 'TESTE DOS MALANDROS', 'OS TRÊS COCOS', 'JOGO DOS COCOS', 'APOSTAR ', 'QUANTO VOCÊ APOSTA', 'OLHA O COCO', 'BEM-VINDO! TRÊS COCOS', 'BANCA FECHADA', ...(APP_TESTE ? [] : ['PULAR PARA', 'PASSE (TESTE)', '__pontos', '__noMenu', 'TROCA A PARTIDA SALVA', 'NINHO: VOAR', 'NINHO: COMEÇAR EM', 'NINHO: PELO CUME', 'PASSEIO DE TESTE', 'PASSEIO À PARTE'])];
for (const f of (await readdir(para(), { recursive: true })).filter((f) => /\.(js|css|html|map)$/.test(f))) {
  if (f.endsWith('.map')) throw new Error(`source map no build: ${f}`);
  const t = await readFile(para(f), 'utf8'); for (const p of proibido) if (t.includes(p)) throw new Error(`"${p}" apareceu em ${f}`);
  // nenhum segredo de pagamento pode viajar com o jogo: nem pelo formato, nem pelo valor (sem escrever qual)
  if (/\b(sk|rk)_(live|test)_|whsec_|APP_USR-|\bTEST-\d{6}/.test(t) || SEGREDOS.some((k) => process.env[k]?.length > 7 && t.includes(process.env[k]))) throw new Error(`um segredo de pagamento apareceu em ${f}`);
  if (VIPS.some((e) => t.toLowerCase().includes(e))) throw new Error(`um e-mail da lista VIP apareceu em ${f}`);
}
const kb = async (f) => Math.round((await readFile(para('js', f))).length / 1024), { gzipSync } = await import('node:zlib');
// o capítulo não pode voltar para o arquivo principal sem ninguém ver: a abertura ficaria pesada de novo
for (const [k, o] of saidas.flatMap((o) => Object.entries(o.inputs).map((q) => [q[0], [o, q[1]]]))) if (/js\/(bosque|pantano|serra|ninho|lago|cap3-final|cap3-extras|cap5|cap6|noturno)\.js$/.test(k) && o[0] === saidas.at(-1) && o[1].bytesInOutput > 0) throw new Error(`${k} voltou para o main.js`);
console.log(`dist pronto: main.js com ${await kb('main.js')} KB (${Math.round(gzipSync(await readFile(para('js/main.js'))).length / 1024)} KB comprimido) e ${pecas} peças para os capítulos: ${(await Promise.all(Object.entries(nomes).map(async ([n, f]) => `${n} ${await kb(f)}`))).join(', ')} KB; fora do site: ${fora.join(', ') || 'nada'}`);
