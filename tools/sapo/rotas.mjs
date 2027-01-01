// As rotas de api/ como a Vercel as vê: quantas funções a publicação cria e que arquivo atende cada endereço (o arquivo direto ou o "rewrites" de vercel.json).
// Usado pela revisão automática (ci-seguranca.mjs) e pelos testes que fazem de conta que são o servidor.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const RAIZ = fileURLToPath(new URL('../..', import.meta.url));
export const MAXIMO = 12;   // plano grátis da Vercel: com 13, a publicação inteira falha
/** os endereços que o jogo, a Stripe e o Mercado Pago usam, com os métodos de cada um. Sumir ou mudar um deles quebra quem já está com o jogo aberto */
export const ENDERECOS = { armadilha: 'GET HEAD POST PUT', 'create-checkout': 'GET POST', erro: 'POST', loja: 'POST', 'mercadopago/checkout': 'POST', 'mercadopago/verify': 'POST', 'mercadopago/webhook': 'POST', metrica: 'POST', painel: 'GET', parceria: 'POST', 'save-nuvem': 'POST', 'stripe/webhook': 'POST', 'verify-purchase': 'POST' };
/** cada arquivo de código em api/ é uma função, menos o que tem `_` ou `.` na frente do nome ou de uma pasta do caminho */
export function funcoes(raiz = RAIZ) {
  const ve = (d) => readdirSync(join(raiz, d), { withFileTypes: true }).filter((e) => !/^[_.]|^node_modules$/.test(e.name)).flatMap((e) => (e.isDirectory() ? ve(`${d}/${e.name}`) : /\.(?:[cm]?[jt]s|tsx|py|go|rb|rs)$/.test(e.name) && !/\.d\.ts$/.test(e.name) ? [`${d}/${e.name}`] : []));
  return existsSync(join(raiz, 'api')) ? ve('api').sort() : [];
}
/** 'save-nuvem' → 'api/area-jogo.js'. null: ninguém atende */
export function arquivoDe(rota, raiz = RAIZ) {
  const L = funcoes(raiz), direto = `api/${rota}.js`; if (L.includes(direto)) return direto;
  const para = JSON.parse(readFileSync(join(raiz, 'vercel.json'), 'utf8')).rewrites.find((r) => r.source === `/api/${rota}`)?.destination.split('?')[0].slice(1); return para && L.includes(`${para}.js`) ? `${para}.js` : null;
}
export async function rotaDeVerdade(rota, raiz = RAIZ) { const f = arquivoDe(rota, raiz); if (!f) throw new Error(`nenhuma função atende /api/${rota}`); return import(pathToFileURL(join(raiz, f)).href); }
