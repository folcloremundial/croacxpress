// Guarda do jogo (sapo/src/security): trapaça trava tudo, jogador honesto nunca vê a tela. Usa o build (sapo/dist) e, para os valores em memória, a versão aberta.
//   node tools/sapo/testar-trapaca.mjs [pasta das fotos]
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { mkdirSync } from 'node:fs'; import { createRequire } from 'node:module'; import { servir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), FOTOS = process.argv[2], raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === '' ? '' : JSON.stringify(x)); };
const dist = await servir(`${raiz}/dist`, false, true), aberto = await servir(raiz), b = await chromium.launch({ args: ['--host-resolver-rules=MAP sapo-copia.test 127.0.0.1'] });
const V3 = 'correio-do-brejo-v3', V2 = 'correio-do-brejo-v2', HONESTO = { fase: 'cartas', tutFeito: 2, moedas: 137, selos: 4, skins: { galinha: 'moedas' }, vistos: { vale: true, casaDica: true, dicaSelo: true, rolou: 9 } };
async function pagina({ url = dist.url, antes = HONESTO, q = '', girada } = {}) {
  const c = await b.newContext(girada ? { locale: 'pt-BR', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { locale: 'pt-BR', viewport: { width: 844, height: 390 } }), p = await c.newPage(), erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.addInitScript(([k, d]) => { if (!localStorage.getItem('ja')) { localStorage.setItem('ja', 1); if (d) localStorage.setItem(k, typeof d === 'string' ? d : JSON.stringify(d)); } }, [V2, antes]);
  const abre = async () => { await p.goto(url + q); await p.waitForFunction(() => !document.querySelector('#carregando'), null, { timeout: 80000, polling: 300 }); }; await abre();
  const trava = (ms = 9000) => p.waitForSelector('[role=alertdialog]', { state: 'attached', timeout: ms }).then((e) => e.getAttribute('aria-label'), () => null);
  return { p, erros, abre, trava, foto: async (n) => FOTOS && p.screenshot({ path: `${FOTOS}/${n}.png` }), grava: () => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); }), le: () => p.evaluate((k) => localStorage.getItem(k), V3) };
}
const T = {
  async honesto() { const j = await pagina(); await j.grava(); await j.p.waitForTimeout(4000); ok('honesto (save antigo): sem trava', !(await j.trava(200))); await j.abre(); await j.p.waitForTimeout(3500); ok('honesto (save assinado): sem trava, sem erros', !(await j.trava(200)) && !j.erros.length, j.erros); },
  async save() {
    const j = await pagina(); await j.grava(); const bom = await j.le(); await j.p.evaluate((k) => { const t = localStorage.getItem(k); localStorage.setItem(k, t.slice(0, 60) + (t[60] === 'A' ? 'B' : 'A') + t.slice(61)); }, V3);
    ok('save editado com o jogo aberto', /CARTA VIOLADA/.test(await j.trava())); await j.grava(); ok('o save bom voltou e nada mais é gravado', await j.le() === bom); await j.p.waitForTimeout(5000); await j.foto('save');
    await j.abre(); await j.p.waitForTimeout(2500); ok('recarregou: volta ao progresso honesto', !(await j.trava(200)));
    await j.p.addInitScript((k) => { if (!sessionStorage.getItem('foi')) { sessionStorage.setItem('foi', 1); localStorage.setItem(k, '{"moedas":99999}'); } }, V3); await j.abre(); ok('save trocado por texto puro ao abrir', /CARTA VIOLADA/.test(await j.trava())); ok('save: sem erros', !j.erros.length, j.erros);
  },
  async moedas() {
    const j = await pagina({ girada: true }); await j.p.evaluate(() => { const k = 'croacxpress-ajustes'; localStorage.setItem(k, localStorage.getItem(k).replace('"infiniteCoins":false', '"infiniteCoins":true')); }); ok('isca de moedas no aparelho', /MOEDA FALSA/.test(await j.trava())); await j.p.waitForTimeout(5000); await j.foto('moedas-em-pe');
    const r = await j.p.evaluate(async () => { const q = () => document.querySelector('[role=alertdialog]'), um = () => new Promise((r) => setTimeout(r, 60)), o = {}; q().remove(); await um(); o.apagou = !!q(); q().style.setProperty('display', 'none', 'important'); await um(); o.escondeu = getComputedStyle(q()).display === 'block'; q().innerHTML = ''; await um(); o.esvaziou = !!q().querySelector('canvas'); document.querySelector('#game-container').remove(); await um(); o.caixa = !!q()?.isConnected; const s = document.createElement('style'); s.textContent = '[role=alertdialog]{display:none!important}'; document.head.append(s); await um(); o.css = getComputedStyle(q()).display === 'block'; const f = q().getBoundingClientRect(); o.tudo = f.width >= innerWidth && f.height >= innerHeight; o.fechar = q().querySelectorAll('button').length === 0; return o; });
    ok('apagar, esconder ou esvaziar não adianta', Object.values(r).every(Boolean), r); await j.abre(); await j.p.waitForTimeout(2500); ok('moedas: recarregou limpo', !(await j.trava(200)) && !j.erros.length, j.erros);
  },
  async folego() { const j = await pagina(); await j.p.evaluate(() => { window.godStamina = true; }); ok('isca de fôlego no console', /FÔLEGO DE MENTIRA/.test(await j.trava())); await j.p.waitForTimeout(4500); await j.foto('folego'); ok('fôlego: sem erros', !j.erros.length, j.erros); },
  // o jogo publicado, no relógio de verdade: 20 s andando e pulando sem nada; depois o acelerador (a hora do aparelho anda, o jogo anda 2×)
  async relogio() {
    const j = await pagina({ q: '' }); await j.p.mouse.click(600, 227); await j.p.waitForTimeout(3000); await j.p.keyboard.down('KeyW'); for (let k = 0; k < 7; k++) { await j.p.keyboard.down('Space'); await j.p.waitForTimeout(k % 2 ? 900 : 60); await j.p.keyboard.up('Space'); await j.p.waitForTimeout(2200); } await j.p.keyboard.up('KeyW');
    await j.foto('jogando'); ok('jogando no relógio de verdade: sem trava', !(await j.trava(200)), await j.trava(200) ?? ''); await j.p.evaluate(() => { const d = Date.now, d0 = d(); Date.now = () => d0 + (d() - d0) / 2; }); ok('jogo 2× mais rápido que a hora do aparelho', /RELÓGIO/.test(await j.trava(40000) ?? '')); await j.p.waitForTimeout(3500); await j.foto('relogio'); ok('relógio: sem erros', !j.erros.length, j.erros);
  },
  async antigo() { const j = await pagina({ antes: { ...HONESTO, moedas: 999999 } }); ok('save antigo com moedas impossíveis', /MOEDA FALSA/.test(await j.trava())); await j.p.evaluate(() => 0); },
  async clone() { const j = await pagina({ url: dist.url.replace('127.0.0.1', 'sapo-copia.test') }).catch((e) => ({ e })); if (j.e) { ok('cópia em outro endereço', false, String(j.e).slice(0, 200)); return; } ok('cópia em outro endereço', /CLANDESTINO/.test(await j.trava())); await j.p.waitForTimeout(4500); await j.foto('dominio'); ok('leva ao jogo oficial', await j.p.evaluate(() => document.querySelector('[role=alertdialog] a')?.href.startsWith('https://croacxpress.com.br'))); },
  async memoria() {
    for (const [n, f, diz] of [['moedas em memória', () => { __jogo.est.moedas += 5000; }, /MOEDA/], ['fôlego em memória', () => { __jogo.est.up.folego = 40; }, /FÔLEGO/], ['carga do mega pulo', () => { __jogo.sapo.carga = 5; }, /FÔLEGO/], ['roupa sem comprar', () => { __jogo.est.skins.astronauta = 'moedas'; }, /ROUPA/]]) {
      const j = await pagina({ url: aberto.url, q: '?debug=1&guarda=1' }); if (n[0] === 'm') { const h = await j.p.evaluate(async () => { const E = await import('./js/economia.js'), J = __jogo; J.est.moedas += 900; J.est.moedas += 900; const c = E.conquistar(J.est, Object.keys(E.SKINS).find((i) => !J.est.skins[i] && E.SKINS[i].moedas <= E.saldo(J.est, 'enfeite'))); E.conquistarPremio(J.est, 'aviador'); await new Promise((r) => setTimeout(r, 3500)); return c && !document.querySelector('[role=alertdialog]'); }); ok('ganhar, comprar e receber prêmio de verdade não acusa', h); }
      await j.p.evaluate(f); const t = await j.trava(); ok(n, diz.test(t ?? ''), t?.slice(0, 20)); if (n[0] === 'r') { await j.p.waitForTimeout(3500); await j.foto('roupa'); } await j.p.context().close();
    }
  },
};
const quais = process.argv[3]?.split(',') ?? Object.keys(T); for (const q of quais) await T[q](); await b.close(); dist.fechar(); aberto.fechar(); console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
