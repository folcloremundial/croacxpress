// Jogar com amigo: só o encontro dos dois aparelhos. O anfitrião abre uma sala com um código de 6 letras; o convidado deixa o convite de conexão
// aqui e o anfitrião deixa a resposta. Dali em diante a partida corre direto de um aparelho para o outro (src/parceria/conexao.js) e nada do jogo
// passa pelo servidor. O convite tem o endereço de internet do aparelho: por isso fica guardado só por 1 minuto, e a sala some sozinha.
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { Falha, barrado, comErros, corpoDe, errouEste, freio, origem, responder } from '../_comum.js';
import { mandar, nome, temRegistro } from '../_registro.js';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ', SALA = 3 * 3600, CONVITE = 60;   // sem I nem O, que se confundem com 1 e 0
const resumo = (t) => createHash('sha256').update(t).digest('hex').slice(0, 40), chave = (c) => nome(`sala:${c}`), noCaderno = async (...c) => { const r = await mandar(...c); if (!r) throw new Falha('fora', 503); return r.result; };
const codigoDe = (v) => { if (typeof v !== 'string' || !/^[A-HJ-NP-Z]{6}$/.test(v)) throw new Falha('codigo', 400); return v; }, segredoDe = (v) => { if (typeof v !== 'string' || !/^[a-f0-9]{32}$/.test(v)) throw new Falha('sala', 403); return v; };
/** o texto da conexão: só linhas de SDP de um canal de dados, sem áudio nem vídeo */
const sdpDe = (v) => { if (typeof v !== 'string' || v.length < 60 || v.length > 6000 || !v.startsWith('v=0') || !/^[\x20-\x7e\r\n]+$/.test(v) || !/^m=application /m.test(v) || /^m=(audio|video)/m.test(v)) throw new Falha('formato', 400); return v; };
// cada passo é um comando só no caderno, para dois pedidos ao mesmo tempo nunca se atropelarem
const ABRIR = "local d=redis.call('HGET',KEYS[1],'dono') if d and d~=ARGV[1] then return 0 end redis.call('HSET',KEYS[1],'dono',ARGV[1],'cheia','0') redis.call('EXPIRE',KEYS[1],ARGV[2]) return 1";
const ENTRAR = "if redis.call('EXISTS',KEYS[1])==0 then return 'nada' end local v=redis.call('HGET',KEYS[1],'visita') if redis.call('HGET',KEYS[1],'cheia')=='1' and v~=ARGV[1] then return 'cheia' end redis.call('HDEL',KEYS[1],'resposta') redis.call('HSET',KEYS[1],'visita',ARGV[1]) redis.call('SET',KEYS[2],ARGV[2],'EX',ARGV[3]) return 'ok'";
// adivinhar o código de uma sala alheia: 10 códigos errados diferentes do mesmo endereço e ele espera meia hora. Vale também para quem 'volta' a uma sala que não é dele
const errado = async (req, codigo, erro, status) => { await errouEste(req, 'sala', codigo); throw new Falha(erro, status); };
const DONO = "if redis.call('HGET',KEYS[1],'dono')~=ARGV[1] then return false end ";

export const POST = comErros(async (req) => {
  origem(req); const d = await corpoDe(req); if (!temRegistro()) throw new Falha('fora', 503);
  if (d.acao === 'abrir') {
    await freio(req, 'parceria-abrir', 12); const volta = d.codigo !== undefined, segredo = volta ? segredoDe(d.segredo) : randomBytes(16).toString('hex'); if (volta) await barrado(req, 'sala');
    for (let i = 0; i < 5; i++) { const codigo = volta ? codigoDe(d.codigo) : Array.from({ length: 6 }, () => LETRAS[randomInt(LETRAS.length)]).join(''); if (await noCaderno('EVAL', ABRIR, 1, chave(codigo), resumo(segredo), SALA)) return responder({ codigo, segredo }); if (volta) await errado(req, codigo, 'sala', 403); }
    throw new Falha('fora', 503);
  }
  const codigo = codigoDe(d.codigo), sala = chave(codigo), convite = `${sala}:convite`, resposta = `${sala}:resposta`;
  if (d.acao === 'entrar') {   // o convidado: 'visita' é o número que o aparelho dele sorteou, para voltar à mesma vaga se a internet cair
    await freio(req, 'parceria-entrar', 15); const v = resumo(segredoDe(d.visita)); await barrado(req, 'sala').catch(async (e) => { if (await noCaderno('HGET', sala, 'visita') !== v) throw e; });   // quem já está na partida e caiu volta sempre
    const r = await noCaderno('EVAL', ENTRAR, 2, sala, convite, v, sdpDe(d.sdp), CONVITE); if (r === 'nada') await errado(req, codigo, 'sala', 404); if (r === 'cheia') throw new Falha('cheia', 409); await noCaderno('DEL', resposta); return responder({ ok: true });
  }
  if (d.acao === 'resposta') { const v = resumo(segredoDe(d.visita)), r = await noCaderno('EVAL', "if redis.call('HGET',KEYS[1],'visita')~=ARGV[1] then return false end return redis.call('GET',KEYS[2]) or ''", 2, sala, resposta, v); if (r === null) throw new Falha('sala', 403); return responder({ sdp: r || null }); }
  const dono = resumo(segredoDe(d.segredo));
  if (d.acao === 'espiar') { const r = await noCaderno('EVAL', `${DONO}local c=redis.call('GET',KEYS[2]) if c then redis.call('DEL',KEYS[2]) end return c or ''`, 2, sala, convite, dono); if (r === null) throw new Falha('sala', 403); return responder({ sdp: r || null }); }
  if (d.acao === 'responder') { const r = await noCaderno('EVAL', `${DONO}redis.call('SET',KEYS[2],ARGV[2],'EX',ARGV[3]) redis.call('HSET',KEYS[1],'cheia','1') redis.call('EXPIRE',KEYS[1],ARGV[4]) return 1`, 2, sala, resposta, dono, sdpDe(d.sdp), CONVITE, SALA); if (r === null) throw new Falha('sala', 403); return responder({ ok: true }); }
  if (d.acao === 'fechar') { await noCaderno('EVAL', `${DONO}redis.call('DEL',KEYS[1],KEYS[2],KEYS[3]) return 1`, 3, sala, convite, resposta, dono); return responder({ ok: true }); }
  throw new Falha('acao', 400);
});
