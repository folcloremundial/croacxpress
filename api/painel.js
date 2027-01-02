// GET /api/painel?chave=<PAINEL_SEGREDO>[&dias=30]: os números da contagem anônima, por dia (horário de Brasília), para o dono do jogo.
// GET /api/painel?chave=<PAINEL_SEGREDO>&ver=trapacas: a página das suspeitas do anti-trapaça (api/_trapaca.js), com DESFAZER e LIBERAR. Cada botão abre antes uma
// confirmação; só o endereço da confirmação, que vale por um dia, muda alguma coisa. Sem formulário: a política de segurança do site não deixa enviar nenhum.
// Sem PAINEL_SEGREDO na Vercel o painel fica fechado. A chave também pode ir no cabeçalho authorization: Bearer <chave>.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { Falha, barrado, comErros, errou, freio } from './_comum.js';
import { lerErros } from './_erros.js';
import { ETAPAS, lerDias } from './_metrica.js';
import { DEGRAUS, TIPOS, ficha, perdoar, soltar, suspeitas } from './_trapaca.js';
const sha = (t) => createHash('sha256').update(String(t)).digest();
const resposta = (corpo, status = 200) => new Response(JSON.stringify(corpo, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
const media = (min, n) => (n ? Math.round((min / n) * 10) / 10 : 0);
function resumo(c) {
  const sessoes = c.abriu ?? 0, jogaram = c.comecou_jogo ?? 0, minutos = c.minuto ?? 0;
  return { sessoes, jogaram, minutos, mediaMinutosPorSessao: media(minutos, sessoes), mediaMinutosDeQuemJogou: media(minutos, jogaram), funil: Object.fromEntries(ETAPAS.map((e) => [e, c[e] ?? 0])) };
}
// ── a página das suspeitas ──
const limpo = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), dia = (t) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' }).format(t);
const ACOES = { desfazer: ['Desfazer', 'Apaga todas as vezes anotadas e tira o castigo na hora. Use quando foi engano.', perdoar], liberar: ['Liberar', 'O castigo sai quando a pessoa abrir o jogo oficial, no site ou no app.', soltar] };
const folha = (miolo) => new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>Anti-trapaça</title><link rel="stylesheet" href="/site.css"></head><body><main class="miolo legal">${miolo}</main></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'referrer-policy': 'no-referrer' } });
async function trapacas(u, chave, segredo) {
  const vai = (o = {}) => limpo(`?${new URLSearchParams({ chave, ver: 'trapacas', ...o })}`), { acao, conta, sim } = Object.fromEntries(u.searchParams), voltar = `<p><a href="${vai()}">Voltar para a lista</a></p>`;
  if (Object.hasOwn(ACOES, acao ?? '') && /^[0-9a-f]{64}$/.test(conta ?? '')) {
    const [nome, diz, faz] = ACOES[acao], carimbo = (d) => createHmac('sha256', segredo).update(`${acao}|${conta}|${Math.floor(Date.now() / 864e5) - d}`).digest('hex').slice(0, 32), f = await ficha(conta); if (!f.castigo && !f.vezes.length) return folha(`<h1>Nada anotado</h1><p>A conta ${conta.slice(0, 8).toUpperCase()} não tem nada a desfazer.</p>${voltar}`);
    if (sim && [carimbo(0), carimbo(1)].includes(sim)) { await faz(conta); return folha(`<h1>${nome}: feito</h1><p>Conta ${conta.slice(0, 8).toUpperCase()}. ${diz}</p>${voltar}`); }
    return folha(`<h1>${nome}?</h1><p>Conta ${conta.slice(0, 8).toUpperCase()}. ${diz}</p><p><a href="${vai({ acao, conta, sim: carimbo(0) })}">Sim, ${nome.toLowerCase()}</a></p>${voltar}`);
  }
  const APP = { oficial: 'jogo oficial', outro: 'jogo modificado', '?': 'jogo não identificado' }, lista = await suspeitas();
  const uma = (f) => `<h2>${f.conta.slice(0, 8).toUpperCase()}</h2><p>${f.castigo ? `Com castigo desde ${dia(f.castigo)}${f.liberado ? ', já liberado: sai quando abrir o jogo oficial' : ''}.` : `Aviso ${f.vezes.length} de ${DEGRAUS}${f.avisoVisto ? '' : ', ainda não visto'}.`}</p><ul>${f.vezes.map((v) => `<li>${dia(v.quando)}: ${limpo(TIPOS[v.tipo] ?? v.tipo)}, ${APP[v.app] ?? APP['?']}</li>`).join('')}</ul><p>${f.castigo && !f.liberado ? `<a href="${vai({ acao: 'liberar', conta: f.conta })}">Liberar</a> · ` : ''}<a href="${vai({ acao: 'desfazer', conta: f.conta })}">Desfazer tudo</a></p>`;
  return folha(`<h1>Anti-trapaça</h1><p>O código é o mesmo que aparece na tela do Croac: quem pede revisão manda ele. Cada anotação some sozinha em 90 dias; o castigo fica até você liberar.</p>${lista.length ? lista.map(uma).join('') : '<p>Nenhuma suspeita.</p>'}`);
}
export const GET = comErros(async (req) => {
  await freio(req, 'painel', 20); const segredo = process.env.PAINEL_SEGREDO?.trim(); if (!segredo || segredo.length < 16) throw new Falha('painel_fechado', 503);
  const u = new URL(req.url), dada = u.searchParams.get('chave') ?? (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, ''); await barrado(req, 'painel', 5); if (!dada || !timingSafeEqual(sha(dada), sha(segredo))) { await errou(req, 'painel'); throw new Falha('chave', 401); }
  if (u.searchParams.get('ver') === 'trapacas') return trapacas(u, dada, segredo);
  const n = Math.min(90, Math.max(1, Number.parseInt(u.searchParams.get('dias') ?? '30', 10) || 30)), dias = await lerDias(n); if (!dias) throw new Falha('caderno_fora', 503);
  const soma = {}; for (const { contagem } of dias) for (const [k, v] of Object.entries(contagem)) soma[k] = (soma[k] ?? 0) + v;
  return resposta({ fuso: 'America/Sao_Paulo', dias: n, total: resumo(soma), errosDoJogo: await lerErros(7), porDia: dias.map(({ dia, contagem }) => ({ dia, ...resumo(contagem) })), nota: 'sessoes = abas que abriram o jogo (recarregar a página não conta de novo). minutos = minutos jogando de verdade, fora de menu e pausa.' });
});
