// POST /api/metrica { evento, aba }: a contagem anônima de uso (js/metrica.js e api/_metrica.js). Responde sempre rápido e sem dizer nada de dentro.
//   evento: abriu, comecou_jogo, fim_treino, fim_cap1, fim_cap2, viu_passe, clicou_comprar, comprou ou minuto. aba: o número sorteado da aba
import { Falha, comErros, corpoDe, freio, origem, responder } from '../_comum.js';
import { EVENTOS, contarEvento } from '../_metrica.js';
export const POST = comErros(async (req) => {
  origem(req); await freio(req, 'metrica', 30); const q = await corpoDe(req, 256);
  if (typeof q.evento !== 'string' || !EVENTOS.includes(q.evento) || typeof q.aba !== 'string' || !/^[a-z0-9]{20,40}$/.test(q.aba)) throw new Falha('formato', 400);
  await contarEvento(q.aba, q.evento); return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
});
