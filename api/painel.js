// GET /api/painel?chave=<PAINEL_SEGREDO>[&dias=30]: os números da contagem anônima, por dia (horário de Brasília), para o dono do jogo.
// Sem PAINEL_SEGREDO na Vercel o painel fica fechado. A chave também pode ir no cabeçalho authorization: Bearer <chave>.
import { createHash, timingSafeEqual } from 'node:crypto';
import { Falha, barrado, comErros, errou, freio } from './_comum.js';
import { lerErros } from './_erros.js';
import { ETAPAS, lerDias } from './_metrica.js';
const sha = (t) => createHash('sha256').update(String(t)).digest();
const resposta = (corpo, status = 200) => new Response(JSON.stringify(corpo, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const media = (min, n) => (n ? Math.round((min / n) * 10) / 10 : 0);
function resumo(c) {
  const sessoes = c.abriu ?? 0, jogaram = c.comecou_jogo ?? 0, minutos = c.minuto ?? 0;
  return { sessoes, jogaram, minutos, mediaMinutosPorSessao: media(minutos, sessoes), mediaMinutosDeQuemJogou: media(minutos, jogaram), funil: Object.fromEntries(ETAPAS.map((e) => [e, c[e] ?? 0])) };
}
export const GET = comErros(async (req) => {
  await freio(req, 'painel', 20); const segredo = process.env.PAINEL_SEGREDO?.trim(); if (!segredo || segredo.length < 16) throw new Falha('painel_fechado', 503);
  const u = new URL(req.url), dada = u.searchParams.get('chave') ?? (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''); await barrado(req, 'painel', 5); if (!dada || !timingSafeEqual(sha(dada), sha(segredo))) { await errou(req, 'painel'); throw new Falha('chave', 401); }
  const n = Math.min(90, Math.max(1, Number.parseInt(u.searchParams.get('dias') ?? '30', 10) || 30)), dias = await lerDias(n); if (!dias) throw new Falha('caderno_fora', 503);
  const soma = {}; for (const { contagem } of dias) for (const [k, v] of Object.entries(contagem)) soma[k] = (soma[k] ?? 0) + v;
  return resposta({ fuso: 'America/Sao_Paulo', dias: n, total: resumo(soma), errosDoJogo: await lerErros(7), porDia: dias.map(({ dia, contagem }) => ({ dia, ...resumo(contagem) })), nota: 'sessoes = abas que abriram o jogo (recarregar a página não conta de novo). minutos = minutos jogando de verdade, fora de menu e pausa.' });
});
