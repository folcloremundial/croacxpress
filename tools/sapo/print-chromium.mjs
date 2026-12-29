import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const [url, out, w = 390, h = 844, espera = 6000, cliques = ''] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: 'shell' });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: 2.75, isMobile: true, hasTouch: true });
const logs = []; p.on('console', (m) => logs.push(m.type() + ': ' + m.text())); p.on('pageerror', (e) => logs.push('ERRO: ' + e.message));
await p.goto(url, { waitUntil: 'load' });
await new Promise((r) => setTimeout(r, +espera));
for (const c of cliques.split(';').filter(Boolean)) { const [x, y, t] = c.split(','); await p.touchscreen.tap(+x, +y); await new Promise((r) => setTimeout(r, +(t ?? 800))); }
await p.screenshot({ path: out });
console.log(logs.slice(0, 15).join('\n'));
await b.close();
