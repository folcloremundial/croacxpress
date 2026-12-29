// Um Redis de verdade, vazio e só na memória, atrás da mesma API REST do Upstash que o servidor do jogo usa. Assim os roteiros Lua são executados mesmo.
import { spawn } from 'node:child_process';
import net from 'node:net';

const portaLivre = () => new Promise((r) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });

/** lê uma resposta do Redis a partir de i: [valor, onde ela termina], ou null se ainda não chegou inteira */
function ler(buf, i) {
  const f = buf.indexOf('\r\n', i); if (f < 0) return null;
  const tipo = String.fromCharCode(buf[i]), l = buf.toString('utf8', i + 1, f), n = f + 2;
  if (tipo === '+') return [l, n];
  if (tipo === '-') return [new Error(l), n];
  if (tipo === ':') return [Number(l), n];
  if (tipo === '$') { const k = Number(l); if (k < 0) return [null, n]; return buf.length < n + k + 2 ? null : [buf.toString('utf8', n, n + k), n + k + 2]; }
  const lista = []; let p = n; if (Number(l) < 0) return [null, n];
  for (let k = 0; k < Number(l); k++) { const r = ler(buf, p); if (!r) return null; lista.push(r[0]); p = r[1]; }
  return [lista, p];
}

export async function ligarCaderno() {
  const porta = await portaLivre(), proc = spawn('redis-server', ['--port', String(porta), '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'], { stdio: 'ignore' });
  proc.on('error', () => { console.error('falta o redis-server neste computador'); process.exit(1); });
  const tentar = () => new Promise((r) => { const c = net.connect(porta, '127.0.0.1', () => r(c)); c.on('error', () => setTimeout(() => r(null), 100)); });
  let con = null; for (let k = 0; k < 50 && !con; k++) con = await tentar();
  if (!con) throw new Error('o redis não abriu');
  let buf = Buffer.alloc(0); const fila = [];
  con.on('data', (d) => { buf = Buffer.concat([buf, d]); let r; while (buf.length && (r = ler(buf, 0))) { buf = buf.subarray(r[1]); fila.shift()(r[0]); } });
  const comando = (...c) => new Promise((r) => { fila.push(r); con.write(`*${c.length}\r\n${c.map((x) => { const s = String(x); return `$${Buffer.byteLength(s)}\r\n${s}\r\n`; }).join('')}`); });
  const caderno = { comando, fora: false };
  /** responde como o Upstash */
  caderno.atende = async (o) => {
    if (caderno.fora) throw new Error('fora');
    const r = await comando(...JSON.parse(o.body)), ruim = r instanceof Error;
    return new Response(JSON.stringify(ruim ? { error: r.message } : { result: r }), { status: ruim ? 400 : 200 });
  };
  caderno.fechar = () => { con.destroy(); proc.kill(); };
  return caderno;
}

/** um servidor de e-mail falso: guarda o que chegou e não entrega nada */
export async function ligarCorreio() {
  const cartas = [];
  const s = net.createServer((c) => {
    let corpo = null, para = null, b = ''; c.setEncoding('utf8'); c.on('error', () => {}); c.write('220 brejo\r\n');
    const linha = (l) => {
      if (corpo !== null) { if (l === '.') { cartas.push({ para, texto: corpo }); corpo = null; c.write('250 ok\r\n'); } else corpo += `${l}\n`; return; }
      if (/^EHLO/i.test(l)) c.write('250-brejo\r\n250 AUTH PLAIN\r\n');
      else if (/^AUTH/i.test(l)) c.write('235 ok\r\n');
      else if (/^RCPT/i.test(l)) { para = l.match(/<(.*)>/)[1]; c.write('250 ok\r\n'); }
      else if (/^DATA/i.test(l)) { corpo = ''; c.write('354 vai\r\n'); }
      else if (/^QUIT/i.test(l)) c.end('221 tchau\r\n');
      else c.write('250 ok\r\n');
    };
    c.on('data', (d) => { b += d; let i; while ((i = b.indexOf('\r\n')) >= 0) { const l = b.slice(0, i); b = b.slice(i + 2); linha(l); } });
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  return { cartas, porta: s.address().port, fechar: () => s.close() };
}
