// Trilhas dos mapas: cada mapa toca o seu tema (e nenhum cai na música do clima do Vale), a Coroação tem a dela do começo ao fim da festa, a água na
// margem do Lago e a brisa só na Torre, e os volumes de OPÇÕES > SOM valendo para tudo.
//   node tools/sapo/testar-trilhas.mjs [mapas,lago,volumes]     para ouvir: ouvir-trilha.mjs
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { abrir, servir } from './bancada.mjs';
const quais = process.argv[2] ?? 'mapas,lago,volumes', raiz = new URL('../../sapo', import.meta.url).pathname; let falhas = 0;
const ok = (n, v, x) => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); };
const T5 = ['vale', 'bosque', 'pantano', 'serra', 'ninho'];
async function jogo() {
  const salvo = JSON.parse(await readFile(new URL('./saves-antigos/10-ninho-meio.json', import.meta.url), 'utf8')), b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, salvo }), { p } = b;
  await p.evaluate(() => { const J = window.J = __jogo; window.amb = []; const a = J.som.ambiente; J.som.ambiente = (...v) => { amb = v; return a(...v); }; J.som.ligar();
    window.espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    window.anda = (n) => { for (let k = 0; k < n; k++) { __quadros(1); J.est.falas.length = 0; } }; window.ouve = () => J.som.trilha().atual;
    window.zona = async (z) => { for (let i = 0; i < 9000 && (J.est.zona !== z || J.est.trans || J.est.montando); i++) { anda(1); await espera(); } anda(20); return J.est.zona === z; }; });
  return b;
}
const P = {
  async mapas() {
    const b = await jogo(), r = await b.p.evaluate(async () => { const o = {}; J.irParaJogo?.(); anda(120); o.vale = ouve(); J.irBosque(true); await zona('bosque'); o.bosque = ouve(); J.entrarPelaHistoria(); await zona('pantano'); o.pantano = ouve(); J.irSerra(); await zona('serra'); o.serra = ouve(); return o; });
    { const n = await jogo(); Object.assign(r, await n.p.evaluate(async () => { J.irParaJogo?.(); anda(60); for (let k = 0; k < 600 && J.est.trans; k++) anda(1); await J.entrarNoNinho({}, 0); const foi = await zona('ninho'); return { ninho: foi ? ouve() : `não entrou: ${J.est.zona}`, vento: amb[3], margem: amb[4] }; })); await n.fechar(); }
    ok('no Vale, a música segue o clima', ['limpo', 'nublado', 'garoa', 'chuva', 'neblina', 'pos'].includes(r.vale), r.vale); for (const z of ['bosque', 'pantano', 'serra', 'ninho']) ok(`${z} toca o tema dele`, r[z] === z, r[z]);
    ok('no Ninho o vento continua, sem água', r.vento >= 0.2 && r.margem === 0, [r.vento, r.margem]); ok('sem erros', !b.erros.length, b.erros.slice(0, 3)); await b.fechar();
  },
  async lago() {
    const b = await jogo(), r = await b.p.evaluate(async (T5) => {
      const o = {}, c6 = { fase: 'lago', chegou: true, selos: T5, postos: T5, luzes: [0, 1, 2], serra: true, lugares: [] }; await J.entrarNoLago(c6, 'cais'); await zona('lago'); const L = J.lago, em = (id, dx = 0) => { J.pousarNoLago(id); const a = L.ilha(id); J.sapo.colocar(a.x + dx, a.z, a.y); anda(30); return { vento: +amb[3].toFixed(2), agua: +amb[4].toFixed(2) }; };
      o.tema = ouve(); o.beira = em('cais', 6.4); o.meio = em('cais'); o.alto = em('ninho'); o.torre = em('torre', 5); o.antes = ouve();
      const g = L.gente.npcs.vagar; J.sapo.colocar(g.x + 2.4, g.z + 2.4, L.ilha('torre').y); const fases = []; let k = 0;
      for (; k < 9000; k++) { anda(1); if (k % 30 === 0) await espera(); const D = J.cap6.debug(), f = J.cap6.filme() ? 'créditos' : D.cena ? D.cena.f : fases.length ? 'depois' : 'antes', q = `${f}: ${ouve()}`; if (fases.at(-1) !== q) fases.push(q); if (J.cap6.filme() && J.cap6.filme().t > 3) J.cap6.pularCreditos(); if (f === 'depois' && ouve() === 'lago') break; }
      o.fases = fases; o.fim = ouve(); return o; }, T5);
    ok('o Lago toca o tema dele', r.tema === 'lago', r.tema); ok('na beira se ouve a água, sem vento', r.beira.agua > 0.8 && r.beira.vento === 0, r.beira); ok('no meio do Cais, menos água', r.meio.agua < r.beira.agua && r.meio.vento === 0, r.meio); ok('no alto da coluna do Ninho, água de longe e sem brisa', r.alto.agua < 0.3 && r.alto.vento === 0, r.alto); ok('na Torre, brisa sutil', r.torre.vento > 0.1 && r.torre.vento < 0.2, r.torre);
    const F = r.fases.filter((f) => !f.startsWith('antes')); ok('a revelação e a coroação têm música própria, e o Lago volta depois da festa', ['chega: revelacao', 'selo: revelacao', 'carta: revelacao', 'coroa: coroacao', 'viva: coroacao', 'créditos: coroacao', 'depois: coroacao'].every((f) => F.includes(f)) && r.fim === 'lago', F);
    ok('sem erros', !b.erros.length, b.erros.slice(0, 3)); await b.fechar();
  },
  // o volume de verdade: grava o som que sai, com MÚSICA e EFEITOS em vários pontos
  async volumes() {
    const { chromium } = createRequire(import.meta.url)('playwright'), srv = await servir(raiz), nav = await chromium.launch(), p = await nav.newPage(), av = []; p.on('pageerror', (e) => av.push(String(e))); p.on('console', (m) => { if (['warning', 'error'].includes(m.type())) av.push(m.text().slice(0, 140)); });
    await p.route('**/vazio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script>' })); await p.goto(srv.url + 'vazio.html');
    const mede = (lugar, musica, efeitos, margem = 0) => p.evaluate(async ([lugar, musica, efeitos, margem]) => {
      const { criarSom } = await import('./js/som.js'), SR = 22050, off = new OfflineAudioContext(1, SR * 16, SR); window.AudioContext = function () { return off; }; Object.defineProperty(off, 'state', { value: 'running' });
      const som = criarSom(); som.ligar(); som.volumes({ musica, efeitos, vozes: 1 }); const passo = () => { som.musica(lugar); som.ambiente(0, 0, 0, 0, margem); }; passo(); for (let t = 0.2; t < 16; t += 0.2) off.suspend(t).then(() => { passo(); off.resume(); });
      const d = (await off.startRendering()).getChannelData(0); let s = 0; for (let i = SR * 5; i < d.length; i++) s += d[i] * d[i]; return +(10 * Math.log10(s / (d.length - SR * 5) + 1e-12)).toFixed(1); }, [lugar, musica, efeitos, margem]);
    for (const t of ['bosque', 'serra', 'ninho', 'lago', 'revelacao', 'coroacao']) { const [alto, meio, zero] = [await mede({ trilha: t }, 1, 1), await mede({ trilha: t }, 0.4, 1), await mede({ trilha: t }, 0, 1)]; ok(`${t}: MÚSICA 5, 2 e 0`, alto > -34 && meio < alto - 5 && zero < -90, [alto, meio, zero]); }
    const [a, m, z] = [await mede(null, 1, 1, 1), await mede(null, 0, 0.5, 1), await mede(null, 1, 0, 1)]; ok('a água segue EFEITOS (8, 4 e 0)', a > -50 && m < a - 4 && z < -90, [a, m, z]); ok('sem avisos de áudio', !av.length, av.slice(0, 3)); await nav.close(); srv.fechar();
  },
};
for (const q of quais.split(',')) await P[q](); console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
