// Monta o trailer com as cenas de gravar-trailer.mjs: cortes, o nome curto de cada mecânica na letra de pixel do jogo, os sons e a música do próprio jogo.
//   node tools/sapo/montar-trailer.mjs <deitado|em-pe> <pasta das cenas> <pasta de saída>
// deitado: o do site (trailer.mp4, trailer.webm e trailer-capa.webp). em-pe: o vertical 9:16 para postar (trailer-vertical.mp4, 1080 x 1920).
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [formato, cenas, saida] = process.argv.slice(2), EM_PE = formato === 'em-pe', SR = 48000; mkdirSync(saida, { recursive: true });
// [cena, começo, duração, nome]: em segundos da cena gravada. Os cinco primeiros são o gancho
const GANCHO = [['pulo', 1.12, 0.66], ['lingua', 0.68, 0.5], ['planar', 2.3, 0.64], ['roupas', 3.05, 0.5], ['coop', 1.3, 0.7]];
const CORTES = EM_PE ? [...GANCHO, ['pulo', 0.55, 2.35, 'MEGA PULO'], ['escala', 0.3, 2.5, 'VENTOSAS'], ['lingua', 0.2, 1.6, 'LÍNGUA'], ['coaxo', 0.1, 2.4, 'COAXO'], ['nado', 0.2, 2.3, 'NADO'], ['planar', 1.1, 3.2, 'PLANAR'], ['pesca', 0.1, 0.96, 'PESCA'], ['pesca', 1.1, 1.9, 'PESCA'], ['roupas', 0.25, 3.2, 'ROUPAS'], ['casa', 0.1, 1.9, 'CASA'], ['horta', 0.1, 1.7, 'HORTA'], ['chuva', 0.1, 2.2, 'CHUVA'], ['noite', 0.1, 2.3, 'VAGA-LUMES'], ['coop', 0.05, 3.4, 'JOGUE EM DUPLA']]
  : [...GANCHO, ['pulo', 0.8, 1.6, 'MEGA PULO'], ['escala', 0.5, 2.0, 'VENTOSAS'], ['lingua', 0.4, 1.15, 'LÍNGUA'], ['coaxo', 0.25, 1.75, 'COAXO'], ['nado', 0.3, 1.7, 'NADO'], ['planar', 1.5, 2.3, 'PLANAR'], ['pesca', 0.1, 0.8, 'PESCA'], ['pesca', 1.1, 1.5, 'PESCA'], ['roupas', 0.3, 3.1, 'ROUPAS'], ['casa', 0.3, 1.4, 'CASA'], ['horta', 0.3, 1.5, 'HORTA'], ['chuva', 0.3, 1.8, 'CHUVA'], ['noite', 0.4, 1.8, 'VAGA-LUMES'], ['coop', 0.05, 3.0, 'JOGUE EM DUPLA']];
const Q = (s) => Math.round(s * 60), total = CORTES.reduce((a, c) => a + Q(c[2]), 0) / 60, W = EM_PE ? 360 : 640, H = EM_PE ? 640 : 360, tmp = `${cenas}/${formato}-montagem`; mkdirSync(tmp, { recursive: true });
// os nomes: a letra e a etiqueta são as do jogo (papel.js)
const nomes = [...new Set(CORTES.map((c) => c[3]).filter(Boolean))], { p, fechar } = await abrir('.', { virtual: true, desenhar: false, dpr: 1, tela: { width: 400, height: 200 } });
const etq = await p.evaluate(([nomes, W, H, pe]) => nomes.map((n) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), P = window.__papel, e = 3, w = P.medir(n, { e }) + 12, h = 5 * e + 10, x = pe ? (W - w) >> 1 : 18, y = pe ? 92 : H - h - 18; g.fillStyle = '#000000'; g.fillRect(x - 2, y - 2, w + 4, h + 6); g.fillStyle = '#ffa300'; g.fillRect(x, y, w, h); g.fillStyle = '#ffec27'; g.fillRect(x, y, w, 2); g.fillStyle = '#ab5236'; g.fillRect(x, y + h, w, 2); P.texto(g, n, x + 6, y + 5, 1, { e }); return c.toDataURL('image/png').split(',')[1]; }), [nomes, W, H, EM_PE]); await fechar();
nomes.forEach((n, i) => writeFileSync(`${tmp}/n${i}.png`, Buffer.from(etq[i], 'base64')));
const tema = 'limpo'; if (!existsSync(`${cenas}/${tema}.wav`)) execFileSync('node', [new URL('./ouvir-trilha.mjs', import.meta.url).pathname, '.', cenas, '75', tema]);
// imagem: cada corte no quadro certo; o nome sobe 8 pontos ao entrar, em 3 passos
const ent = [], fil = [], v = [], a = []; let k = 0, de = 0;
for (const [c, ini, dur, nome] of CORTES) { const b = `${cenas}/${formato}-${c}`, i = ent.filter((x) => x === '-i').length; ent.push('-i', `${b}.mkv`, '-f', 's16le', '-ar', SR, '-ac', '2', '-i', `${b}.pcm`); let s = `[${i}:v]trim=start_frame=${Q(ini)}:end_frame=${Q(ini) + Q(dur)},setpts=PTS-STARTPTS,format=rgb24`;
  if (nome) { ent.push('-loop', '1', '-framerate', '60', '-i', `${tmp}/n${nomes.indexOf(nome)}.png`); s += `[b${k}];[b${k}][${i + 2}:v]overlay=0:'if(lt(n,3),8,if(lt(n,6),3,0))':shortest=1:format=rgb`; } fil.push(`${s},fps=60,settb=1/60[v${k}]`); v.push(`[v${k}]`);
  fil.push(`[${i + 1}:a]atrim=${Q(ini) / 60}:${(Q(ini) + Q(dur)) / 60},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${dur - 0.04}:d=0.04[a${k}]`); a.push(`[a${k}]`); k++; }
const mi = ent.filter((x) => x === '-i').length; ent.push('-ss', '0', '-t', total, '-i', `${cenas}/${tema}.wav`);
fil.push(`${v.join('')}concat=n=${k}:v=1[v]`, `${a.join('')}concat=n=${k}:v=0:a=1[e]`, `[${mi}:a]aresample=${SR},aformat=channel_layouts=stereo,loudnorm=I=-19:TP=-3,aresample=${SR},afade=t=in:d=0.2[m]`, `[e]volume=0.9[e1];[e1][m]amix=2:normalize=0,alimiter=limit=0.84,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=${SR},afade=t=out:st=${total - 0.5}:d=0.5[a]`);
const mestre = `${tmp}/mestre.mkv`; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ent.map(String), '-filter_complex', fil.join(';'), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264rgb', '-preset', 'veryfast', '-qp', '0', '-c:a', 'pcm_s16le', '-t', String(total), mestre], { stdio: 'inherit' });
const ff = (...x) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...x.map(String)], { stdio: 'inherit' }), COR = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709'], yuv = 'out_color_matrix=bt709:out_range=tv,format=yuv420p';
if (EM_PE) { ff('-i', mestre, '-vf', `scale=1080:1920:flags=neighbor:${yuv}`, '-c:v', 'libx264', '-preset', 'fast', '-crf', 27, ...COR, '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${saida}/trailer-vertical.mp4`); }
else {
  // o site: 30 quadros por segundo na grade do próprio jogo (640 x 360). Quem amplia é o navegador, em pixel (site.css): assim os mesmos 3 MB guardam o pixel nítido. A cópia grande (1080p) é para postar
  const TAXA = +(process.env.TAXA ?? 740), vf = `fps=30,scale=${W}:${H}:flags=neighbor:${yuv}`, duas = (lib, passe, jeito, som, arq) => [1, 2].reduce((p, q) => p.then(() => new Promise((ok, mal) => execFile('ffmpeg', ['-y', '-loglevel', 'error', '-i', mestre, '-vf', vf, '-c:v', lib, '-b:v', `${TAXA}k`, ...jeito, '-pass', q, '-passlogfile', `${tmp}/${passe}`, ...COR, ...(q === 1 ? ['-an', '-f', 'null', '-'] : [...som, arq])].map(String), (e) => (e ? mal(e) : ok())))), Promise.resolve());
  if (!process.env.SO_CAPA) await Promise.all([duas('libx264', 'x', ['-preset', 'slow', '-profile:v', 'high', '-maxrate', `${TAXA * 2.5}k`, '-bufsize', `${TAXA * 4}k`], ['-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart'], `${saida}/trailer.mp4`), duas('libvpx-vp9', 'v', ['-row-mt', 1, '-threads', 3, '-cpu-used', 2], ['-c:a', 'libopus', '-b:a', '64k'], `${saida}/trailer.webm`)]);
  ff('-ss', 0.1, '-i', mestre, '-frames:v', 1, '-c:v', 'libwebp', '-lossless', 1, '-compression_level', 6, '-quality', 100, `${saida}/../img/trailer-capa.webp`);
  ff('-i', mestre, '-vf', `scale=1920:1080:flags=neighbor:${yuv}`, '-c:v', 'libx264', '-preset', 'fast', '-crf', 26, ...COR, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', `${cenas}/trailer-1080p.mp4`);
}
for (const f of EM_PE ? ['trailer-vertical.mp4'] : ['trailer.mp4', 'trailer.webm']) console.log(f, (statSync(`${saida}/${f}`).size / 1048576).toFixed(2), 'MB', total.toFixed(2), 's');
process.exit(0);
