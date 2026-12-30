// Vigia visual da revisão automática: tira as mesmas fotos do jogo (câmera, hora e tempo fixos, relógio virtual e acaso com
// semente) e compara com as fotos aprovadas em teste/referencias/. Pega textura sumida, árvore com o topo solto, casa ou
// morador mudado, e movimento do sapo diferente (quadros do andar, pulo e nado, mais o trajeto em números).
// Também acusa arquivo do jogo que não carregou (textura, modelo, som).
//   node tools/sapo/ci-fotos.mjs [pasta do jogo] [pasta de saída] [relatório.md]
// Na saída: atuais/ (todas as fotos de agora), diferencas/ (antes | agora | diferença em vermelho) e movimento.json.
// Foto sem referência ainda não falha: aparece como "nova" e vira referência quando alguém aprova (workflow com
// "atualizar referências").
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { abrir } from './bancada.mjs';
import { instalarOlho } from './ci-olho.mjs';

const [pasta = '.', SAIDA = 'revisao-fotos', RELATORIO] = process.argv.slice(2);
const RAIZ = resolve(pasta), REF = join(RAIZ, 'teste/referencias'), t0 = Date.now();
for (const d of ['atuais', 'diferencas']) { rmSync(join(SAIDA, d), { recursive: true, force: true }); mkdirSync(join(SAIDA, d), { recursive: true }); }
const TELA = { width: 640, height: 360 }, CEU = { h: 10, d: 2, c: 'limpo', r: 300 };   // dez da manhã, céu limpo, sem mudar durante as fotos
const faltou = new Set(), erros = [];

/** abre o jogo e devolve { fotos: {nome: dataURL}, numeros } da área */
async function area(nome, opcoes, roteiro) {
  let b; try { b = await abrir(RAIZ, { virtual: true, tela: TELA, dpr: 1, ...opcoes, salvo: { ceu: CEU, ...(opcoes.salvo ?? {}) } }); }
  catch (e) { erros.push(`${nome}: o jogo não abriu (${String(e.message ?? e).split('\n')[0].slice(0, 200)})`); return { fotos: {} }; }
  b.p.on('response', (r) => { if (r.status() >= 400 && !/\/api\//.test(r.url())) faltou.add(new URL(r.url()).pathname); });
  b.p.on('requestfailed', (r) => { if (!/\/api\//.test(r.url())) faltou.add(new URL(r.url()).pathname); });
  await b.p.evaluate(instalarOlho);
  await b.p.evaluate(() => {
    const J = __jogo, M = __motor, s = () => J.sapo;
    window.__anda = (n) => { window.__pular = true; __quadros(n, () => { J.est.falas = []; J.est.aviso = null; }); window.__pular = false; };
    /** foto só do 3D, câmera colocada à mão: alvo [x,y,z], de que lado (rumo), distância, altura e giro.
     *  A câmera procura, girando em volta do alvo, um ângulo em que nada fica colado na lente (capim, moita) e nada tapa o alvo,
     *  medindo o que o jogo de fato desenha (__olho). Só se nenhum ângulo servir ela corta o que está entre ela e o alvo (corta). */
    window.__foto = (alvo, frente, dist, alto, giro = 0.35, corta = 0) => { const C = M.camera; C.fov = 34; C.near = 0.1; C.updateProjectionMatrix();
      const poe = (a, near = 0.1) => { C.near = near; C.updateProjectionMatrix(); C.position.set(alvo[0] + Math.sin(a) * dist, alvo[1] + alto, alvo[2] + Math.cos(a) * dist); C.lookAt(...alvo); C.updateMatrixWorld(); J.mundo.recorte?.atualizar?.(C); };
      let melhor = null;
      for (const d of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.4, -2.4, 3.14]) { poe(frente + giro + d); const nota = __olho.perto(Math.min(1.5, dist * 0.5), C) * 4 + __olho.tapa(alvo, C, Math.min(0.8, dist * 0.2));
        if (window.__depura) console.log('foto', JSON.stringify(alvo.map(v=>+v.toFixed(1))), d, __olho.perto(Math.min(1.5, dist * 0.5), C).toFixed(3), __olho.tapa(alvo, C, Math.min(0.8, dist * 0.2)).toFixed(2)); if (!melhor || nota < melhor.nota - 1e-6) melhor = { a: frente + giro + d, nota }; if (nota < 0.02) break; }
      poe(melhor.a, melhor.nota < 0.25 ? 0.1 : Math.max(0.1, dist * corta));
      M.renderer.render(M.cenaAtual(), C); const im = document.getElementById('tela').toDataURL('image/png'); C.near = 0.1; C.updateProjectionMatrix(); return im; };
    window.__sapoFoto = (giro = 0.6, dist = 2.6) => __foto([s().x, s().y + 0.35, s().z], s().rumo ?? 0, dist + 0.4, 1.3, giro, 0.55);   // um pouco de cima: o capim alto não entra na lente
    window.__tecla = (code, desce) => window.dispatchEvent(new KeyboardEvent(desce ? 'keydown' : 'keyup', { code, bubbles: true }));
  });
  if (process.env.DEPURA) { await b.p.evaluate(() => { window.__depura = true; }); b.p.on('console', (m) => { if (m.text().startsWith('foto')) console.log(nome, m.text()); }); }
  const r = await b.p.evaluate(roteiro).catch((e) => ({ fotos: {}, erro: e.message }));
  if (r.erro) erros.push(`${nome}: ${r.erro}`);
  erros.push(...b.erros.map((e) => `${nome}: ${e}`));
  if (opcoes.menu) r.fotos = { ...r.fotos, menu: 'data:image/png;base64,' + (await b.p.screenshot()).toString('base64') };
  await b.fechar(); return r;
}

const [vale, bosque, patio, menu] = await Promise.all([
  area('vale', { salvo: { fase: 'fim', final: true } }, () => {
    const J = __jogo, M = __motor, est = J.est, f = {}, num = {};
    est.vidaAlvo = [1, 1, 1, 1, 0]; __anda(200);
    const alt = (x, z) => J.altura(x, z);
    f['vale-correio'] = __foto([-12, alt(-12, 23.5) + 1.5, 23.5], Math.atan2(18, 4.5), 10, 1.8);
    const q = M.casa.fora, pq = q.porta; f['vale-casinha'] = __foto([pq.x, alt(pq.x, pq.z) + 1.7, pq.z], q.frente, 11, 1.6);
    const c = J.CASAS[1]; f['vale-caixa-de-correio'] = __foto([c.caixa.x, c.caixa.y + 1.15, c.caixa.z], Math.atan2(c.x - c.caixa.x, c.z - c.caixa.z) + 3.14, 3.4, 0.5, 0.7, 0.5);
    const l = J.mundo.lanternas[0]; f['vale-lanterna'] = __foto([l.x, l.y - 0.3, l.z], 0, 4, 0.6, 0.4);
    f['vale-arvores-da-lagoa'] = __foto([15, alt(15, 73) + 2.5, 73], 2.4, 18, 4, 0);
    f['vale-panorama'] = __foto([0, alt(0, 30) + 2, 30], 0.3, 45, 18, 0);
    for (const n of M.moradores.lista.filter((m) => ['tatu', 'tartaruga', 'coruja'].includes(m.arq))) { n.acao = n.alvo = null; n.espera = 99; n.x = n.lar.x; n.z = n.lar.z; __anda(30); const e = Math.max(0.55, n.H, n.r * 1.7);
      f[`vale-morador-${n.arq}`] = __foto([n.x, alt(n.x, n.z) + n.H * 0.55, n.z], n.rumo, 0.5 + e * 2.0, 0.1 + e * 0.3, n.arq === 'coruja' ? -0.35 : 0.35, 0.4); }
    // movimento: o sapo anda, pula e nada no mesmo lugar, quadro a quadro; fotos em quadros fixos e o trajeto em números
    const s = J.sapo, grava = (nome, n, cada) => { const t = []; for (let k = 1; k <= n; k++) { cada?.(k); __anda(1); t.push([+s.x.toFixed(4), +s.y.toFixed(4), +s.z.toFixed(4), s.estado]); if (k % 12 === 0 && k <= 48) f[`movimento-${nome}-${String(k).padStart(2, '0')}`] = __sapoFoto(); } num[nome] = t; };
    s.colocar(-6, 58); s.rumo = s.rumoAlvo = 0; J.cam.yaw = Math.PI; __anda(30);
    f['sapo-parado'] = __sapoFoto(0.9, 2.2);
    __tecla('KeyW', true); grava('andar', 60, () => { J.cam.yaw = Math.PI; }); __tecla('KeyW', false); __anda(40);
    s.stamina = s.folegoMax; grava('pulo-alto', 60, (k) => { if (k === 2) __tecla('Space', true); if (k === 6) __tecla('Space', false); }); __anda(40);
    s.colocar(15, 73); __anda(40); __tecla('KeyW', true); grava('nadar', 60, () => { J.cam.yaw = 0; }); __tecla('KeyW', false);
    return { fotos: f, numeros: num };
  }),
  area('bosque', {}, () => {
    const J = __jogo, M = __motor, f = {}; J.irBosque(true); __anda(90);
    const [id, n] = Object.entries(M.bosque.npcs)[0]; J.sapo.colocar(n.x + Math.sin(n.g.rotation.y) * 2, n.z + Math.cos(n.g.rotation.y) * 2); __anda(10);
    f[`bosque-${id}`] = __foto([n.x, n.y0 + 0.5, n.z], n.g.rotation.y, 3.0, 0.35);
    const c = M.bosque.casas[0]; f['bosque-caixa'] = __foto([c.caixa.x, c.caixa.y + 0.9, c.caixa.z], Math.atan2(c.casa.x - c.caixa.x, c.casa.z - c.caixa.z), 3.0, 1.2, 0.6, 0.45);
    const E = M.bosque.entrada ?? { x: J.sapo.x, z: J.sapo.z }; J.sapo.colocar(E.x, E.z); __anda(10); f['bosque-arvores'] = __foto([J.sapo.x, J.sapo.y + 3, J.sapo.z], (J.sapo.rumo ?? 0) + Math.PI, 12, 4, 0, 0.3);
    return { fotos: f };
  }),
  area('patio', {}, () => {
    const J = __jogo, est = J.est, f = {}; est.fase = 'tutorial'; est.zona = 'patio'; J.patio.cena.add(J.sapo.corpo); J.patio.reiniciar(); const c = J.patio.chefe; J.sapo.colocar(c.x + 0.6, c.z + 2.2); __anda(90);
    f['treino-chefe'] = __foto([c.x, c.y + 0.8, c.z], c.g.rotation.y, 3.0, 0.3);
    f['treino-quintal'] = __foto([c.x, c.y + 1, c.z], c.g.rotation.y, 14, 8, 0, 0.5);
    return { fotos: f };
  }),
  area('menu', { menu: true, salvo: { fase: undefined, tutFeito: 0, vistos: {} } }, () => { __quadros(240); const d = document.getElementById('depurar'); if (d) d.hidden = true; return { fotos: {} }; }),   // o painel de depuração mostra FPS: fica fora da foto
]);
const fotos = { ...vale.fotos, ...bosque.fotos, ...patio.fotos, ...menu.fotos };
for (const [n, d] of Object.entries(fotos)) writeFileSync(join(SAIDA, 'atuais', `${n}.png`), Buffer.from(d.split(',')[1], 'base64'));
writeFileSync(join(SAIDA, 'movimento.json'), JSON.stringify(vale.numeros ?? {}));

// ── comparar, dentro de um navegador (sem biblioteca de imagem): conta pixels diferentes e monta antes | agora | diferença ──
const res = [];
{
  const { chromium } = (await import('node:module')).createRequire(import.meta.url)('playwright');
  const nav = await chromium.launch(), p = await nav.newPage();
  for (const [n, atual] of Object.entries(fotos)) {
    const arq = join(REF, 'fotos', `${n}.png`);
    if (!existsSync(arq)) { res.push({ n, estado: 'nova' }); continue; }
    const antes = 'data:image/png;base64,' + readFileSync(arq).toString('base64');
    const r = await p.evaluate(async ([a, b]) => {
      const img = (s) => new Promise((ok, nao) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nao; i.src = s; }), A = await img(a), B = await img(b);
      if (A.width !== B.width || A.height !== B.height) return { tamanho: `${A.width}x${A.height} → ${B.width}x${B.height}` };
      const w = A.width, h = A.height, cv = (i) => { const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, w, h); }, da = cv(A), db = cv(B);
      const saida = new OffscreenCanvas(w * 3, h), x = saida.getContext('2d'); x.drawImage(A, 0, 0); x.drawImage(B, w, 0); const dif = x.createImageData(w, h); let n = 0;
      for (let i = 0; i < da.data.length; i += 4) { const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2]));
        const g = (da.data[i] + da.data[i + 1] + da.data[i + 2]) / 9; if (d > 24) { n++; dif.data.set([255, 0, 0, 255], i); } else dif.data.set([g, g, g, 255], i); }
      x.putImageData(dif, w * 2, 0); const blob = await saida.convertToBlob({ type: 'image/png' }), buf = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (const c of buf) s += String.fromCharCode(c);
      return { frac: n / (w * h), png: btoa(s) };
    }, [antes, atual]);
    if (r.tamanho) { res.push({ n, estado: 'mudou', d: `tamanho ${r.tamanho}` }); continue; }
    const mudou = r.frac > 0.005;   // até 0,5% de pixels diferentes é ruído de desenho
    if (mudou) writeFileSync(join(SAIDA, 'diferencas', `${n}.png`), Buffer.from(r.png, 'base64'));
    res.push({ n, estado: mudou ? 'mudou' : 'igual', d: `${(r.frac * 100).toFixed(2)}% diferente` });
  }
  await nav.close();
}

// ── movimento em números: mesmo trajeto, quadro a quadro ──
const movRef = join(REF, 'movimento.json'), mov = [];
if (existsSync(movRef)) {
  const A = JSON.parse(readFileSync(movRef, 'utf8')), B = vale.numeros ?? {};
  for (const k of Object.keys(A)) { const a = A[k], b = B[k] ?? []; let q = -1, maior = 0;
    for (let i = 0; i < a.length; i++) { const x = a[i], y = b[i]; if (!y || x[3] !== y[3]) { q = i; break; } const d = Math.max(...[0, 1, 2].map((c) => Math.abs(x[c] - y[c]))); maior = Math.max(maior, d); if (d > 0.01 && q < 0) q = i; }
    mov.push({ k, ok: q < 0, d: q < 0 ? `igual (maior diferença ${(maior * 1000).toFixed(1)} mm)` : `muda no quadro ${q + 1}: antes ${JSON.stringify(a[q])}, agora ${JSON.stringify(b[q] ?? null)}` }); }
} else mov.push({ k: 'trajetos', ok: true, nova: true, d: 'sem referência ainda' });

for (const arq of existsSync(join(REF, 'fotos')) ? (await import('node:fs')).readdirSync(join(REF, 'fotos')) : []) { const n = arq.replace(/\.png$/, ''); if (!(n in fotos)) res.push({ n, estado: 'mudou', d: 'a foto não saiu desta vez' }); }
const mudaram = res.filter((r) => r.estado === 'mudou'), novas = res.filter((r) => r.estado === 'nova'), movRuim = mov.filter((m) => !m.ok);
const problemas = mudaram.length + movRuim.length + (faltou.size ? 1 : 0) + (erros.length ? 1 : 0), seg = ((Date.now() - t0) / 1000).toFixed(0);
console.log(res.map((r) => `${r.estado.padEnd(6)} ${r.n} ${r.d ?? ''}`).join('\n'));
console.log(mov.map((m) => `${m.ok ? 'ok    ' : 'MUDOU '} movimento ${m.k}: ${m.d}`).join('\n'));
if (faltou.size) console.log('NÃO CARREGOU:', [...faltou].join(', ')); if (erros.length) console.log('ERROS:', erros.slice(0, 5).join(' | '));
console.log(problemas ? `${problemas} PROBLEMA(S)` : `TUDO CERTO (${seg} s)${novas.length ? `, ${novas.length} foto(s) nova(s) sem referência` : ''}`);
if (RELATORIO) {
  const L = [`### Vigia visual: ${problemas ? `❌ ${problemas} problema(s)` : novas.length && novas.length === res.length ? `⚠️ ${novas.length} fotos novas esperando a primeira aprovação` : '✅ tudo igual às fotos aprovadas'}`, ''];
  if (faltou.size) L.push(`- ❌ **Arquivo do jogo que não carregou:** ${[...faltou].map((f) => `\`${f}\``).join(', ')}`);
  if (erros.length) L.push(`- ❌ **Erro no jogo durante as fotos:** ${erros.slice(0, 3).join(' / ').replace(/\|/g, '/').slice(0, 400)}`);
  if (mudaram.length) L.push(`- ❌ **Fotos que mudaram (${mudaram.length}):** ${mudaram.map((r) => `${r.n} (${r.d})`).join(', ')}. Se a mudança foi de propósito, rode a revisão com "atualizar referências" para aprovar as novas.`);
  if (movRuim.length) L.push(`- ❌ **Movimento do sapo mudou:** ${movRuim.map((m) => `${m.k}: ${m.d}`).join('; ')}`);
  L.push(`- ${res.length - mudaram.length - novas.length ? '✅' : '➖'} **Fotos iguais às aprovadas:** ${res.length - mudaram.length - novas.length} de ${res.length}`);
  if (novas.length) L.push(`- ⚠️ **Fotos sem referência ainda (${novas.length}):** ${novas.map((r) => r.n).join(', ')}`);
  if (!movRuim.length) L.push(`- ${mov.some((m) => m.nova) ? '⚠️' : '✅'} **Movimento do sapo (andar, pulo alto, nado):** ${mov.map((m) => `${m.k} ${m.d}`).join('; ')}`);
  L.push('', `Tempo: ${seg} s.`, ''); writeFileSync(RELATORIO, L.join('\n'));
}
process.exit(problemas ? 1 : 0);
