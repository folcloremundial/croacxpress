// Grava os clipes verticais de divulgação (1080x1920, 60 quadros por segundo, com o som do próprio jogo). Sai só o canvas do 3D: sem botões, analógico nem barras.
// O jogo anda quadro a quadro num relógio virtual, então o vídeo não engasga em máquina lenta. Nada em sapo/ muda.
//   node tools/sapo/gravar-clipes.mjs <voo_nuvens|habilidades_sapo|bosque_vagalumes> [pasta de saída]      PROVA=1: só uma folha de quadros, rápida · SOM=1: refaz só o som de um clipe já gravado
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { estudio } from './estudio-fotos.mjs';
const [nome, saida = 'saida/clipes'] = process.argv.slice(2), PROVA = +process.env.PROVA ? 24 : 0, SO_SOM = !!+process.env.SOM && !PROVA, FPS = 60, SR = 48000; mkdirSync(saida, { recursive: true });

// antes do jogo abrir: o áudio vai para um contexto que grava em vez de tocar
function gravador() {
  const SR = 48000, T = 400, off = new OfflineAudioContext(2, SR * T, SR); window.__off = off; window.AudioContext = window.webkitAudioContext = function () { return off; };
  Object.defineProperty(off, 'state', { value: 'running' }); const resume = off.resume.bind(off); off.resume = async () => {};
  const PASSO = 128 / SR; let feito = null, ult = 0;
  /** leva o áudio até a hora do jogo */
  window.__somAte = async () => { const t = Math.floor(performance.now() / 1000 / PASSO) * PASSO; if (t <= ult) return; ult = t; const p = off.suspend(t); if (!feito) feito = off.startRendering(); else resume(); await p; };
  window.__somFim = async () => { resume(); return feito; };
}

// tudo daqui roda dentro da página
function ferramentas([PROVA, SO_SOM]) {
  { const v = J.som.volumes; J.som.volumes = (o) => v({ ...o, musica: 0 }); J.som.volumes({ efeitos: 1, vozes: 1 }); }   // a música entra depois, contínua (os cortes a picotariam)
  J.est.vistos.despensa = true; if (J.est.ret) J.est.ret.apagada = true; /* a lanterninha que voa atrás dele fica guardada */ window.trechos = []; window.quadro = 0; let ax, ay, az;
  /** a câmera acompanha o sapo com folga: ang = volta no mundo (0 = +z), d, alto, olha = altura do alvo, vai = [rumo, metros]: enquadra um ponto ao lado do sapo */
  window.camera = ({ ang, d, alto, olha = 0.7, fov = 48, suave = 0.12, corta = false, vai = null }) => {
    if (corta || ax === undefined) { ax = S.x; ay = S.y; az = S.z; } const k = suave; ax += (S.x - ax) * k; az += (S.z - az) * k; ay += (S.y - ay) * k * 0.8;
    const sx = Math.sin(ang), cz = Math.cos(ang); const mx = ax + (vai ? Math.sin(vai[0]) * vai[1] : 0), mz = az + (vai ? Math.cos(vai[0]) * vai[1] : 0); window.C = { de: [mx + sx * d, ay + alto, mz + cz * d], para: [mx, ay + olha, mz], fov };
  };
  /** põe o sapo num ponto. Sem y, no chão dali (a altura nunca fica sem número: câmera sem número não desenha o céu) */
  window.por = (x, z, rumo, y) => { if (S.estado === 'escala') { S.estado = 'chao'; S.arv = null; } S.colocar(x, z, y); poe(x, S.y, z, rumo); };
  /** o dedo no analógico, com força de 0 a 1 (null = volta para as teclas) */
  { const ler = J.controle.ler; window.dedo = null; J.controle.ler = () => (window.dedo === null ? ler() : { x: 0, y: window.dedo, f: window.dedo }); }
  window.rumoA = (x, z) => Math.atan2(x - S.x, z - S.z);
  /** aponta o dedo (tecla W) para um rumo do mundo */
  window.aponta = (r) => { J.cam.yaw = r + Math.PI; };
  window.liso = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  /** filma n quadros; f(i) mexe nos controles e na câmera antes de cada um */
  window.filma = async (n, f) => {
    const t0 = performance.now() / 1000;
    for (let i = 0; i < n; i++) {
      f(i); const desenha = !SO_SOM && (!PROVA || i % PROVA === 0); window.__desenhar = desenha; anda(1); window.__desenhar = false;
      if (desenha) { const b = document.getElementById('tela').toDataURL('image/png'); await window.__guarda(b.slice(b.indexOf(',') + 1)); }
      window.quadro++; if (!PROVA) await __somAte(); if (PROVA && i % PROVA === 0) await espera();
    }
    trechos.push([t0, n]);
  };
}

const CLIPES = {
  voo_nuvens: { zona: 'ninho', tema: 'ninho', async roda() {
    const N = J.ninho, A = N.areas[0], B = N.areas[1], V = N.VENTOS[0], vx = N.X0 + V.x, vz = N.Z0 + V.z, r = Math.atan2(vx - A.x, vz - A.z), log = [], SAI = 600;
    por(A.x + Math.sin(r) * 5.2, A.z + Math.cos(r) * 5.2, r, 0.1); anda(40); let ar = 0, sobe = 0, solta = 0;
    await filma(720, (i) => {
      const dx = vx - S.x, dz = vz - S.z, perto = Math.hypot(dx, dz), c = Math.atan2(dx, dz), alto = S.y > V.topo - 1.6;
      if (i === 14) tecla(' ', 1); if (i === 82) window.dedo = 1; if (i === 84) tecla(' ', 0);
      if (!ar && i > 84 && S.estado === 'ar') ar = i; if (ar && i === ar + 34) tecla(' ', 1);
      if (N.noVento && !sobe) sobe = i;
      // entra reto, sobe, dá voltas dentro da coluna e só então segue para o Varal
      if (i > SAI) { aponta(rumoA(B.x, B.z)); window.dedo = 1; if (!solta && Math.hypot(B.x - S.x, B.z - S.z) < 3.6) { solta = i; tecla(' ', 0); } if (solta) window.dedo = 0; }
      else if (ar && sobe && (alto || perto < 0.9)) { aponta(c + 1.45 - (perto - 1.1) * 1.1); window.dedo = alto ? 0.16 : 0.1; } else aponta(c);
      const g = sobe ? (i - sobe) / 60 : 0;
      camera({ ang: r + Math.PI + 0.75 - 0.36 * g * liso(0, 1, g), d: 3.9 + 1.7 * liso(84, 170, i), alto: 1.35 - 0.45 * liso(0, 2, g), olha: 0.75 + 0.35 * liso(84, 130, i), fov: 54, suave: 0.14, corta: i === 0 });
      if (i % 24 === 0) log.push([i, S.estado, N.aberta, !!N.noVento, +S.y.toFixed(1), +perto.toFixed(1)]);
    }); return log; } },
  habilidades_sapo: { zona: 'vale', tema: 'limpo', async roda() {
    const log = [], T = J.mundo.col.todos, f = (x) => +x.toFixed(1), tatu = J.moradores.lista.find((m) => m.nome === 'SEU TATU'); J.clima.preso = true; J.clima.nome = 'limpo'; J.clima.irParaHora(10.5); J.clima.hora = 10.5;
    // 1. a árvore mais livre em volta, perto do meio do vale; corta quando ele salta para a copa
    const arv = T.filter((c) => c.tipo === 'arvore' && Math.hypot(c.x, c.z) < 55 && c.topo - c.base > 4 && c.topo - c.base < 5.4).map((c) => ({ c, n: T.filter((o) => o !== c && !['copa'].includes(o.tipo) && Math.hypot(o.x - c.x, o.z - c.z) < 5).length })).sort((a, b) => a.n - b.n)[0].c, sol = (await import(new URL('js/material.js', location.href).href)).uniformes.luz.value, as = Math.atan2(sol.x, sol.z), ra = as + Math.PI - 0.45;   // ele sobe pelo lado do sol, com a câmera do mesmo lado
    por(arv.x - Math.sin(ra) * 2.3, arv.z - Math.cos(ra) * 2.3, ra); anda(20);
    await filma(190, (i) => { if (i === 6) window.dedo = 1; if (S.estado === 'escala') window.dedo = 0.55; aponta(rumoA(arv.x, arv.z)); camera({ ang: ra + Math.PI + 0.95 - 0.25 * liso(20, 190, i), d: 4.0 - 0.9 * liso(20, 80, i), alto: 0.95, olha: 0.6, fov: 48, corta: i === 0 }); if (i % 24 === 0) log.push([i, S.estado, f(S.y), +(S.cascaErro ?? 0).toFixed(3)]); }); window.dedo = null;
    // 2. o inseto: a joaninha passeia na frente dele e a língua busca
    const mx = tatu.x - 9, mz = tatu.z + 7, rt = 0.9; por(mx, mz, rt); anda(30);
    const b = J.insetos.lista.find((q) => q.tipo === 'joaninha' && q.vivo); for (const q of J.insetos.lista) if (q !== b && Math.hypot(q.x - S.x, q.z - S.z) < 9) { q.vivo = false; q.m.visible = false; q.volta = 60; } let foi = 0;
    await filma(140, (i) => { if (!foi) { const a = i * 0.06, d = 1.75 + 0.12 * Math.sin(a); b.x = b.cx = S.x + Math.sin(rt) * d + Math.cos(rt) * 0.18 * Math.sin(a * 1.4); b.z = b.cz = S.z + Math.cos(rt) * d - Math.sin(rt) * 0.18 * Math.sin(a * 1.4); b.fase = 3 + i / 60; } if (i === 76) { J.lingua(); foi = 1; log.push(['lingua', !!J.est.lingua?.b, J.est.lingua?.b === b]); } camera({ ang: rt + 1.25, d: 4.3, alto: 1.05, olha: 0.5, fov: 46, vai: [rt, 0.8], corta: i === 0 }); });
    // 3. o coaxo, de frente para o Seu Tatu
    const g = tatu.g?.rotation.y ?? 0; por(tatu.x + Math.sin(g + 0.4) * 1.8, tatu.z + Math.cos(g + 0.4) * 1.8, g + 0.4 + Math.PI); anda(30); const m0 = rumoA(tatu.x, tatu.z);
    await filma(155, (i) => { if (i === 22 || i === 92) J.coaxar(); camera({ ang: m0 - 1.35 - i * 0.0008, d: 5.1, alto: 1.25, olha: 0.8, fov: 48, vai: [m0, 0.9], corta: i === 0 }); });
    // 4. mega pulo e a poeirinha
    const rm = 0.9; por(mx, mz, rm); anda(30); let caiu = 0;
    await filma(235, (i) => { aponta(rm); if (i === 6) tecla(' ', 1); if (i === 78) tecla('w', 1); if (i === 82) tecla(' ', 0); if (i === 108) tecla('w', 0); if (caiu && i === caiu + 60) J.coaxar(); camera({ ang: rm - 0.5, d: 4.6 + 0.9 * liso(82, 120, i), alto: 1.0, olha: 0.9, fov: 52, suave: 0.2, corta: i === 0 }); if (!caiu && i > 100 && S.estado !== 'ar') { caiu = i; log.push(['pousou', i]); } });
    return log; } },
  bosque_vagalumes: { zona: 'bosque', tema: 'bosque', async roda() {
    const log = [], n = J.bosque.npcs.luminho, W = (i) => { if (i % 24 === 0) log.push([i, S.estado, +S.x.toFixed(1), +S.y.toFixed(1), +S.z.toFixed(1)]);
      // estrelinhas: o brilho do próprio jogo, subindo devagar em volta dele
      if (i % 3 === 0) { const a = Math.random() * 6.283, d = 0.9 + Math.random() * 2.2; J.efx.emitir({ x: S.x + Math.sin(a) * d, y: S.y + 0.2 + Math.random() * 1.8, z: S.z + Math.cos(a) * d, vx: Math.sin(a * 3) * 0.15, vy: 0.22, vz: Math.cos(a * 3) * 0.15, grav: 0, vida: 1.6, cores: [10, 7, 9], tam: Math.random() < 0.35 ? 4 : 2 }); } };
    // 1. pela trilha, até a Grande Lanterna
    por(399.5, 17, rumoA(n.x, n.z)); anda(60); const r0 = Math.atan2(n.x - 399.5, n.z - 17);
    await filma(235, (i) => { tecla('w', 1); aponta(rumoA(n.x - 1.4, n.z)); if (Math.hypot(n.x - S.x, n.z - S.z) < 2.6) tecla('w', 0); camera({ ang: r0 + Math.PI + 0.7 - i * 0.0026, d: 4.6, alto: 1.3, olha: 1.3, fov: 58, suave: 0.09, corta: i === 0 }); W(i); }); tecla('w', 0);
    // 2. a ponte das copas, entre as luzinhas
    const G = Object.values(J.bosque.mata.G), a = G.find((g) => g.id === 'e3'), c = G.find((g) => g.id === 'e2'), r = Math.atan2(c.x - a.x, c.z - a.z), k = 0.27; por(a.x + (c.x - a.x) * k, a.z + (c.z - a.z) * k, r, a.y + (c.y - a.y) * k + 0.3); anda(20);
    await filma(110, (i) => { aponta(r); tecla('w', 1); camera({ ang: r + 0.62 + i * 0.0012, d: 4.0, alto: 1.0, olha: 1.2, fov: 60, corta: i === 0 }); W(i); }); tecla('w', 0);
    // 3. diante da Lanterna, de frente para nós, com o Luminho do lado
    por(n.x - 3.4, n.z + 3.0, 0.75); anda(60);
    await filma(255, (i) => { if (i === 50 || i === 160) J.coaxar(); camera({ ang: -0.05 + i * 0.0014, d: 4.2 - 0.0025 * i, alto: 1.05, olha: 1.1, fov: 58, corta: i === 0 }); W(i); });
    return log; } },
};

const F = CLIPES[nome]; if (!F) throw new Error('clipe: ' + Object.keys(CLIPES).join(', '));
const t0 = Date.now(), b = await estudio(F.zona, { tela: { width: 1080, height: 1920 }, mais: { chapeu: 'quepe' }, antes: PROVA ? null : gravador }), base = `${saida}/${nome}`, mudo = `${base}.mudo.mp4`, quadros = [];
if (SO_SOM) renameSync(`${base}.mp4`, mudo);
const video = PROVA || SO_SOM ? null : spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'png', '-i', '-', '-vf', 'scale=1080:1920:flags=neighbor,format=yuv420p', '-c:v', 'libx264', '-threads', '2', '-preset', 'fast', '-crf', '20', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', mudo], { stdio: ['pipe', 'inherit', 'inherit'] });
await b.p.exposeFunction('__guarda', async (d) => { const q = Buffer.from(d, 'base64'); if (PROVA) quadros.push(q); else if (!video.stdin.write(q)) await new Promise((r) => video.stdin.once('drain', r)); });
await b.roda(ferramentas.toString(), [PROVA, SO_SOM]); const log = await b.roda(F.roda.toString().replace(/^async roda\(\)/, 'async () =>')); console.log(nome, JSON.stringify(log), b.erros.slice(0, 3));
if (PROVA) {
  const tmp = `${base}-prova`; mkdirSync(tmp, { recursive: true }); quadros.forEach((q, i) => writeFileSync(`${tmp}/${String(i).padStart(3, '0')}.png`, q));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${tmp}/%03d.png`, '-vf', `scale=216:-1,tile=10x${Math.ceil(quadros.length / 10)}`, '-frames:v', '1', `${base}-prova.png`]); rmSync(tmp, { recursive: true });
} else {
  if (video) await new Promise((r) => { video.on('close', r); video.stdin.end(); });
  // o som de cada trecho filmado, emendado na mesma ordem, com uma passagem curta em cada corte
  const pcm = await b.roda(async () => { __somFim(); return null; }).then(() => b.roda(async () => { const B = await __somFim(), SR = 48000, tot = trechos.reduce((a, t) => a + t[1], 0), o = new Int16Array(Math.round(tot / 60 * SR) * 2); let p = 0; for (const [t, n] of trechos) { const L = Math.round(n / 60 * SR), k0 = Math.round(t * SR), f = 0.03 * SR; for (let c = 0; c < 2; c++) { const d = B.getChannelData(c); for (let i = 0; i < L; i++) o[(p + i) * 2 + c] = Math.max(-1, Math.min(1, d[k0 + i] * Math.min(1, i / f, (L - i) / f))) * 32767; } p += L; } let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }));
  writeFileSync(`${base}.pcm`, Buffer.from(pcm, 'base64')); const total = await b.roda(() => quadro / 60);
  // a música: o tema do mapa, no trecho mais cheio (os temas têm pausas longas entre as frases)
  const pasta = `${base}-trilha`; mkdirSync(pasta, { recursive: true }); execFileSync('node', [new URL('./ouvir-trilha.mjs', import.meta.url).pathname, 'sapo', pasta, '70', F.tema]);
  const w = readFileSync(`${pasta}/${F.tema}.wav`), m = new Int16Array(w.buffer.slice(w.byteOffset + 44, w.byteOffset + w.length)), q = []; for (let i = 0; i + 5512 <= m.length; i += 5512) { let e = 0; for (let k = 0; k < 5512; k++) e += m[i + k] ** 2; q.push(10 * Math.log10(e / 5512 + 1)); }
  let ini = 0, nota = -1; for (let i = 0; i + total * 4 <= q.length; i++) { const v = q.slice(i, i + total * 4), n = Math.min(...v.map((x, k) => (v[k - 1] ?? x) / 2 + x / 2)) + v.reduce((a, x) => a + x, 0) / v.length; if (n > nota) { nota = n; ini = i / 4; } }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', mudo, '-f', 's16le', '-ar', SR, '-ac', '2', '-i', `${base}.pcm`, '-ss', ini, '-t', total, '-i', `${pasta}/${F.tema}.wav`, '-filter_complex',
    `[2]aresample=${SR},aformat=channel_layouts=stereo,loudnorm=I=-20:TP=-3,aresample=${SR},afade=t=in:d=0.25[m];[1]volume=${F.efeitos ?? 1}[e];[e][m]amix=2:normalize=0,alimiter=limit=0.84,loudnorm=I=-15:TP=-1.5:LRA=11,afade=t=out:st=${total - 0.6}:d=0.6[a]`,
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-ar', SR, '-c:a', 'aac', '-b:a', '192k', '-t', total, '-movflags', '+faststart', `${base}.mp4`]); rmSync(pasta, { recursive: true }); console.log('música', F.tema, 'desde', ini, 's');
  rmSync(mudo); rmSync(`${base}.pcm`);
}
console.log(nome, 'pronto em', ((Date.now() - t0) / 1000).toFixed(0), 's'); await b.fechar(); process.exit(0);
