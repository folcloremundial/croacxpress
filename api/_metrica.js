// A contagem anônima de uso no caderno (Upstash Redis). Só somas por dia, no horário de Brasília:
//   metrica:dia:<AAAA-MM-DD>       hash { abriu, comecou_jogo, ..., minuto }      400 dias
//   metrica:aba:<h>:<evento>       marca de que esta aba já contou a etapa        1 dia
//   metrica:aba:<h>:minuto         marca do último minuto (um a cada 50 s, no máximo)
//   metrica:aba:<h>:minutos        quantos minutos esta aba já somou hoje (teto: 12 horas)
// <h> é um resumo do número sorteado da aba (js/metrica.js), que não diz quem é ninguém. Nada aqui guarda IP, e-mail, save ou aparelho.
import { createHash } from 'node:crypto';
import { mandar, nome } from './_registro.js';
export const ETAPAS = ['abriu', 'comecou_jogo', 'fim_treino', 'fim_cap1', 'fim_cap2', 'viu_passe', 'clicou_comprar', 'comprou'], EVENTOS = [...ETAPAS, 'minuto'];
export const DIAS_GUARDA = 400, TETO_MINUTOS = 720;
const DIA = 86400;
/** o dia de hoje (ou de `ms`) no horário de Brasília */
export const diaDe = (ms = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
// marca (SET NX): se a aba já contou, nada muda. Para o minuto: a marca dura 50 s e o total da aba tem teto. Só então soma no dia
export const CONTA = "--metrica\nif not redis.call('SET',KEYS[1],'1','NX','EX',ARGV[1]) then return 0 end if ARGV[4]~='0' then local n=redis.call('INCR',KEYS[3]) if n==1 then redis.call('EXPIRE',KEYS[3],86400) end if n>tonumber(ARGV[4]) then return 0 end end redis.call('HINCRBY',KEYS[2],ARGV[2],1) redis.call('EXPIRE',KEYS[2],ARGV[3]) return 1";
/** 1: contou. 0: repetido ou acima do teto. null: caderno fora do ar */
export async function contarEvento(aba, evento) {
  const h = createHash('sha256').update(`croac-aba|${aba}`).digest('hex').slice(0, 24), minuto = evento === 'minuto';
  const r = await mandar('EVAL', CONTA, 3, nome(`metrica:aba:${h}:${evento}`), nome(`metrica:dia:${diaDe()}`), nome(`metrica:aba:${h}:minutos`), minuto ? 50 : DIA, evento, DIAS_GUARDA * DIA, minuto ? TETO_MINUTOS : 0);
  return r ? r.result : null;
}
/** os últimos `n` dias, do mais novo para o mais velho: [{ dia, contagem: { evento: n } }] */
export async function lerDias(n) {
  const dias = Array.from({ length: n }, (_, i) => diaDe(Date.now() - i * DIA * 1000)), L = [];
  for (const dia of dias) { const r = await mandar('HGETALL', nome(`metrica:dia:${dia}`)); if (!r) return null; const v = r.result ?? [], c = {}; for (let i = 0; i + 1 < v.length; i += 2) c[v[i]] = Number(v[i + 1]) || 0; L.push({ dia, contagem: c }); }
  return L;
}
