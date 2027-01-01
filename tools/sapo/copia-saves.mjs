// Cópia de segurança do caderno (saves da nuvem e registro das compras), trancada com senha, e a volta dela. Roda em .github/workflows/copia-saves.yml.
//   node tools/sapo/copia-saves.mjs guardar <arquivo>                     lê o caderno e escreve o arquivo trancado
//   node tools/sapo/copia-saves.mjs conferir <arquivo>                    abre o arquivo e diz quantos saves e compras há nele
//   node tools/sapo/copia-saves.mjs restaurar <arquivo> [chave]           mostra o que voltaria, sem mudar nada
//   node tools/sapo/copia-saves.mjs restaurar <arquivo> [chave] --valendo [--por-cima]
// [chave]: um pedaço do nome, para voltar um save só (save:v1:<resumo do e-mail>). Sem --por-cima, o que já existe no caderno nunca é trocado.
// Variáveis: COPIA_URL e COPIA_TOKEN (o endereço e o token REST do Upstash; para guardar basta o de leitura) e COPIA_SENHA (20 letras ou mais).
// Não entram: códigos, sessões, freios, salas e contagens. São passageiros, e uma sessão copiada seria uma porta aberta.
import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';

const ENTRA = /^croac:production:(save:|compra:|paga:|redeemed:|coupon50:(?!trava:)|compras:)/, MARCA = Buffer.from('CROAC1'), POR_VEZ = 40;
export const senhaBoa = (s) => typeof s === 'string' && s.length >= 20;
export function trancar(dados, senha) { const sal = randomBytes(16), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', scryptSync(senha, sal, 32, { N: 1 << 16, maxmem: 1 << 27 }), iv), corpo = Buffer.concat([c.update(gzipSync(JSON.stringify(dados))), c.final()]); return Buffer.concat([MARCA, sal, iv, c.getAuthTag(), corpo]); }
export function destrancar(b, senha) {
  if (!b.subarray(0, 6).equals(MARCA)) throw new Error('este arquivo não é uma cópia do CroacXpress'); const d = createDecipheriv('aes-256-gcm', scryptSync(senha, b.subarray(6, 22), 32, { N: 1 << 16, maxmem: 1 << 27 }), b.subarray(22, 34)); d.setAuthTag(b.subarray(34, 50));
  let t; try { t = Buffer.concat([d.update(b.subarray(50)), d.final()]); } catch { throw new Error('senha errada ou arquivo estragado'); } return JSON.parse(gunzipSync(t));
}
// 40 chaves por comando: o plano grátis conta comandos, não bytes. ttl vai junto, para o save voltar com o mesmo prazo
const LE = "local o={} for i,k in ipairs(KEYS) do local t=redis.call('TYPE',k).ok local v=false if t=='string' then v=redis.call('GET',k) elseif t=='hash' then v=redis.call('HGETALL',k) elseif t=='set' then v=redis.call('SMEMBERS',k) end o[i]={t,v,redis.call('TTL',k)} end return cjson.encode(o)";
const POE = "if redis.call('EXISTS',KEYS[1])==1 then if ARGV[3]~='1' then return 0 end redis.call('DEL',KEYS[1]) end local v=cjson.decode(ARGV[2]) if ARGV[1]=='string' then redis.call('SET',KEYS[1],v[1]) elseif ARGV[1]=='hash' then redis.call('HSET',KEYS[1],unpack(v)) else redis.call('SADD',KEYS[1],unpack(v)) end if tonumber(ARGV[4])>0 then redis.call('EXPIRE',KEYS[1],ARGV[4]) end return 1";

/** mandar(...comando) → resultado. Devolve { quando, itens: { chave: [tipo, [valores], prazo] } } */
export async function copiar(mandar) {
  const chaves = new Set(); let c = '0', comandos = 0; do { const r = await mandar('SCAN', c, 'MATCH', 'croac:production:*', 'COUNT', '1000'); comandos++; c = String(r[0]); for (const k of r[1]) if (ENTRA.test(k)) chaves.add(k); } while (c !== '0');
  const l = [...chaves].sort(), itens = {}; for (let i = 0; i < l.length; i += POR_VEZ) { const q = l.slice(i, i + POR_VEZ), r = JSON.parse(await mandar('EVAL', LE, String(q.length), ...q)); comandos++; r.forEach(([t, v, ttl], k) => { if (v !== false) itens[q[k]] = [t, [v].flat(), ttl]; }); }
  return { quando: new Date().toISOString(), comandos, itens };
}
export async function restaurar(mandar, copia, { parte = '', valendo = false, porCima = false } = {}) {
  const passou = Math.max(0, Math.floor((Date.now() - Date.parse(copia.quando)) / 1000)), fez = { voltaram: [], jaExistiam: [], vencidos: [] };
  for (const [k, [t, v, ttl]] of Object.entries(copia.itens)) { if (!ENTRA.test(k) || !k.includes(parte)) continue; const resta = ttl > 0 ? ttl - passou : 0; if (ttl > 0 && resta <= 0) { fez.vencidos.push(k); continue; }
    if (!valendo) { ((await mandar('EXISTS', k)) ? fez.jaExistiam : fez.voltaram).push(k); continue; } ((await mandar('EVAL', POE, '1', k, t, JSON.stringify(v), porCima ? '1' : '0', String(resta))) ? fez.voltaram : fez.jaExistiam).push(k); }
  return fez;
}
export const contar = (copia) => { const k = Object.keys(copia.itens); return { saves: k.filter((x) => x.includes(':save:')).length, compras: k.filter((x) => x.includes(':paga:')).length, total: k.length }; };

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), [acao, arquivo, parte = ''] = a.filter((x) => !x.startsWith('--')), { COPIA_URL: url, COPIA_TOKEN: token, COPIA_SENHA: senha } = process.env, sai = (t) => { console.error(t); process.exit(1); };
  if (!['guardar', 'conferir', 'restaurar'].includes(acao) || !arquivo) sai('uso: copia-saves.mjs guardar|conferir|restaurar <arquivo> [chave] [--valendo] [--por-cima]'); if (!senhaBoa(senha)) sai('COPIA_SENHA precisa de 20 letras ou mais');
  const mandar = async (...c) => { if (!url || !token) sai('faltam COPIA_URL e COPIA_TOKEN'); const r = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(30000), headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(c) }), d = await r.json(); if (!r.ok || d.error) throw new Error(`o caderno recusou: ${String(d.error ?? r.status).slice(0, 120)}`); return d.result; };
  try {
    if (acao === 'guardar') { const c = await copiar(mandar), b = trancar(c, senha), n = contar(destrancar(b, senha)); await writeFile(arquivo, b); console.log(`cópia pronta: ${n.saves} saves, ${n.compras} compras, ${n.total} registros, ${(b.length / 1024).toFixed(0)} KB, ${c.comandos} comandos. Resumo: ${createHash('sha256').update(b).digest('hex').slice(0, 12)}`); }
    else { const c = destrancar(await readFile(arquivo), senha), n = contar(c); console.log(`cópia de ${c.quando}: ${n.saves} saves, ${n.compras} compras, ${n.total} registros`);
      if (acao === 'restaurar') { const v = a.includes('--valendo'), f = await restaurar(mandar, c, { parte, valendo: v, porCima: a.includes('--por-cima') }); console.log(`${v ? 'voltaram' : 'voltariam'}: ${f.voltaram.length}. Já existem${a.includes('--por-cima') && v ? '' : ' (não mexi)'}: ${f.jaExistiam.length}. Venceram: ${f.vencidos.length}.${v ? '' : ' Nada foi mudado: para valer, acrescente --valendo.'}`); } }
  } catch (e) { sai(`não deu certo: ${e.message}`); }
}
