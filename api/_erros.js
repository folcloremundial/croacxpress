// Os erros que o jogador encontrou, no caderno: só o texto do erro, o lugar do código e quantas vezes, por dia. Nada de IP, e-mail, save ou aparelho.
//   erros:dia:<AAAA-MM-DD>   hash { '<versão> <tela> <erro>': vezes }   30 dias, no máximo 150 erros diferentes por dia
import { diaDe } from './_metrica.js';
import { mandar, nome } from './_registro.js';
export const MAX_DIA = 150, DIAS = 30;
const SOMA = "--erro\nif redis.call('HEXISTS',KEYS[1],ARGV[1])==0 and redis.call('HLEN',KEYS[1])>=tonumber(ARGV[2]) then return 0 end redis.call('HINCRBY',KEYS[1],ARGV[1],1) redis.call('EXPIRE',KEYS[1],ARGV[3]) return 1";
/** tira o que poderia dizer quem é a pessoa: e-mail, o que vem depois de ? ou # no endereço, códigos e números longos */
export const limpar = (t, n) => String(t ?? '').slice(0, 1000).replace(/[^\s@<>"']{1,64}@[^\s@<>"']{1,200}/g, '[e-mail]').replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1').replace(/\b[A-Za-z0-9_-]{20,}(?:\.[A-Za-z0-9_-]+)*/g, '[código]').replace(/\d{5,}/g, '[número]').replace(/[\u0000-\u001f\u007f<>]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const anotarErro = ({ erro, onde, versao, tela }) => mandar('EVAL', SOMA, 1, nome(`erros:dia:${diaDe()}`), [limpar(versao, 16) || '?', limpar(tela, 16) || '?', limpar(erro, 200), limpar(onde, 80)].join(' | '), MAX_DIA, DIAS * 86400);
/** os erros dos últimos n dias somados, do mais comum para o menos */
export async function lerErros(n = 7) {
  const s = {}; for (let i = 0; i < n; i++) { const r = await mandar('HGETALL', nome(`erros:dia:${diaDe(Date.now() - i * 864e5)}`)), v = r?.result ?? []; for (let k = 0; k + 1 < v.length; k += 2) s[v[k]] = (s[v[k]] ?? 0) + (Number(v[k + 1]) || 0); }
  return Object.entries(s).sort((a, b) => b[1] - a[1]).slice(0, 50).map(([erro, vezes]) => ({ vezes, erro }));
}
