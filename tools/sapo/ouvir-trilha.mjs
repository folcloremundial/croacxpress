// Mede a trilha sem alto-falante: grava cada tema pelo caminho real do som do jogo (som.js) e mostra volume, pico e silêncio.
//   node tools/sapo/ouvir-trilha.mjs [pasta do jogo] [pasta para os .wav] [segundos] [só estes, ex.: bosque,lago]
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { servir } from './bancada.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [raiz = 'sapo', saida, seg = '75', so] = process.argv.slice(2);
const srv = await servir(raiz), nav = await chromium.launch(), linhas = [];
const casos = [['canção antiga (brejo)', 0], ['limpo', { trilha: 'limpo' }], ['limpo à noite', { trilha: 'limpo', noite: true }], ['nublado', { trilha: 'nublado' }], ['garoa', { trilha: 'garoa' }], ['chuva', { trilha: 'chuva' }], ['neblina', { trilha: 'neblina' }], ['pos', { trilha: 'pos' }],
  ...[0, 2, 5].map((vozes) => [`pantano ${vozes} vozes`, { trilha: 'pantano', vozes }]), ...['bosque', 'serra', 'ninho', 'lago', 'revelacao', 'coroacao'].map((t) => [t, { trilha: t }]), ['troca limpo→chuva', { trilha: 'limpo', depois: 'chuva' }]];
await Promise.all(casos.filter(([n]) => !so || so.split(',').includes(n)).map(async ([nome, lugar]) => {
  const p = await nav.newPage(), avisos = []; p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') avisos.push(m.text().slice(0, 120)); }); p.on('pageerror', (e) => avisos.push(String(e)));
  await p.route('**/vazio.html', (r) => r.fulfill({ contentType: 'text/html', body: '<script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.js","three/addons/":"./vendor/three/examples/jsm/"}}</script>' }));
  await p.goto(srv.url + 'vazio.html');
  const r = await p.evaluate(async ([lugar, seg]) => {
    const { criarSom } = await import('./js/som.js'), SR = 22050, off = new OfflineAudioContext(1, SR * seg, SR);
    window.AudioContext = function () { return off; }; Object.defineProperty(off, 'state', { value: 'running' });
    const som = criarSom(); som.ligar(); som.volumes({ musica: 1, efeitos: 1, vozes: 1 });
    const passo = () => som.musica(lugar?.depois && off.currentTime > seg / 2 ? { trilha: lugar.depois } : lugar);
    passo(); for (let t = 0.2; t < seg; t += 0.2) off.suspend(t).then(() => { passo(); off.resume(); });
    const d = (await off.startRendering()).getChannelData(0), q = []; let pico = 0;
    for (let i = 0; i + SR / 2 <= d.length; i += SR / 2) { let s = 0; for (let k = 0; k < SR / 2; k++) { const v = d[i + k]; s += v * v; if (Math.abs(v) > pico) pico = Math.abs(v); } q.push(10 * Math.log10(s / (SR / 2) + 1e-12)); }
    const som2 = q.filter((v) => v > -55); const b = new Int16Array(d.length); d.forEach((v, i) => { b[i] = Math.max(-1, Math.min(1, v)) * 32767; });
    let bin = ''; const u = new Uint8Array(b.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
    return { media: +(som2.reduce((a, v) => a + v, 0) / som2.length).toFixed(1), pico: +pico.toFixed(2), silencio: +(1 - som2.length / q.length).toFixed(2), linha: q.filter((_, i) => i % 2 === 0).map((v) => (v < -55 ? '.' : v < -42 ? '-' : v < -32 ? '=' : '#')).join(''), pcm: btoa(bin) };
  }, [lugar, +seg]);
  if (saida) { const pcm = Buffer.from(r.pcm, 'base64'), h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); writeFileSync(`${saida}/${nome.replace(/[^\wà-ú]+/g, '-')}.wav`, Buffer.concat([h, pcm])); }
  linhas.push(`${nome.padEnd(22)} média ${r.media} dB  pico ${r.pico}  silêncio ${Math.round(r.silencio * 100)}%  ${r.linha}  ${avisos.join(' | ')}`);
}));
console.log(linhas.sort().join('\n')); await nav.close(); srv.fechar();
