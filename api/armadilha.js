// Endereços que não existem no site e só robô de ataque procura (/wp-admin, /.env...; a lista fica em vercel.json, "rewrites").
// Quem bate aqui fica 1 hora sem usar as rotas do jogo (o freio de _comum.js recusa). Um link ou uma imagem posta em outro site para prender
// visitante não conta. É pouco tempo de propósito: no celular, muita gente divide o mesmo endereço. Conferir compra paga nunca é recusado.
import { comErros, ipDe } from './_comum.js';
import { prender } from './_registro.js';
export const PRESO = 3600;
const cair = comErros(async (req) => { if (!/^(cross|same)-site$/.test(req.headers.get('sec-fetch-site') ?? '')) await prender(ipDe(req), PRESO); return new Response('', { status: 404, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } }); });
export { cair as GET, cair as HEAD, cair as POST, cair as PUT };
