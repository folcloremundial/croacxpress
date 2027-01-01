// POST /api/erro { erro, onde, versao, tela }: o jogo avisa que algo quebrou (js/avisos.js), sem dizer de quem. Ver em /api/painel, errosDoJogo.
import { Falha, comErros, corpoDe, freio, origem } from '../_comum.js';
import { anotarErro } from '../_erros.js';
export const POST = comErros(async (req) => {
  origem(req); await freio(req, 'erro', 6); const q = await corpoDe(req, 2048); if (typeof q.erro !== 'string' || !q.erro.trim() || ['onde', 'versao', 'tela'].some((k) => q[k] !== undefined && typeof q[k] !== 'string')) throw new Falha('formato', 400);
  await anotarErro(q); return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
});
