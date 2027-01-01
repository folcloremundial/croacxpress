// As rotas do jogo que não mexem com dinheiro, numa função só: o plano grátis da Vercel aceita no máximo 12 funções por publicação, e cada arquivo de api/
// sem `_` na frente é uma. Os endereços públicos são os de sempre (/api/erro, /api/metrica, /api/parceria, /api/save-nuvem): quem os traz até aqui é
// vercel.json ("rewrites"), e cada rota continua inteira em api/_rotas/, com o próprio limite e as próprias conferências.
// Todas só aceitam POST. Uma rota que responda a outro método não entra aqui: os outros métodos passariam a ter outra resposta.
import { Falha, comErros } from './_comum.js';
import { POST as erro } from './_rotas/erro.js';
import { POST as metrica } from './_rotas/metrica.js';
import { POST as parceria } from './_rotas/parceria.js';
import { POST as nuvem } from './_rotas/save-nuvem.js';
const ROTAS = { erro, metrica, parceria, 'save-nuvem': nuvem }, AQUI = 'area-jogo';
/** o endereço pedido decide. Se a Vercel entregar o endereço deste arquivo, vale o `rota` que vercel.json escreveu. Só há as rotas da lista, todas públicas */
export function rotaDe(url) { const u = new URL(url), nome = u.pathname.replace(/^\/api\//, ''), r = nome === AQUI ? u.searchParams.get('rota') : nome; return Object.hasOwn(ROTAS, r ?? '') ? r : null; }
export const POST = comErros(async (req) => { const r = rotaDe(req.url); if (!r) throw new Falha('rota', 404); return ROTAS[r](req); });
