// O meio de campo do teste do iPhone: recebe o que a sonda conta, guarda as ordens do robô, tira as fotos do simulador e anota o resultado.
import { execFile } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
const PASTA = process.env.IPHONE; mkdirSync(PASTA, { recursive: true }); let ultimo = {}, ordem = { n: 0 };
const corpo = async (q) => { let t = ''; for await (const c of q) t += c; return t; };
export async function controle(q, u) {
  const p = u.searchParams; switch (u.pathname) {
    case '/__teste/sonda.js': return readFileSync(new URL('./sonda.js', import.meta.url), 'utf8');
    case '/__teste/estado': ultimo = JSON.parse(await corpo(q)); return JSON.stringify(ordem);
    case '/__teste/ultimo': return JSON.stringify(ultimo);
    case '/__teste/zera': ultimo = {}; ordem = { n: ordem.n }; await new Promise((r) => setTimeout(r, 300)); ultimo = {}; return 'ok';
    case '/__teste/ordem': ordem = { n: ordem.n + 1, ordem: p.get('o') }; return 'ok';
    case '/__teste/nota': { const [como, nome, extra = ''] = (await corpo(q)).split('|'); appendFileSync(`${PASTA}/resultado.txt`, `${como.padEnd(6)} ${nome}${como === 'ok' ? '' : ` ${extra.slice(0, 6000)}`}\n`); return 'ok'; }
    case '/__teste/foto': return new Promise((r) => execFile('xcrun', ['simctl', 'io', 'booted', 'screenshot', `${PASTA}/${p.get('n').replace(/[^\w-]/g, '')}.png`], { timeout: 50000 }, (e) => r(e ? `erro ${e.message}` : 'ok')));
  }
}
