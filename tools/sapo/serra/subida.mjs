// O sapo sobe encostas da Serra com o analógico de verdade, câmera solta, e cada quadro é medido: trancos da câmera (m/s²), giro da mira
// (graus/s), balanço do sapo na tela (% da altura) e do corpo. node tools/sapo/serra/subida.mjs [pasta] [caminho] [andar|pular] [fotos]
import { abrir } from '../bancada.mjs'; import fs from 'node:fs';
const [,, pasta = 'sapo', nome = 'todos', modo = 'pular', fotos] = process.argv;
const CAM = { escada: [[47, 4], [53, 7.4], [59, 8.8], [65, 8.4], [71, 6.4], [76.4, 2.8], [79.4, -2.6], [80, -8.8], [79.2, -15], [77, -21], [73.6, -26.4]], paredao: [[74, -26], [72, -36], [69, -52], [60, -57], [46, -62], [24, -66]], nascente: [[4, -62], [6, -80], [12, -98], [21, -114]], oeste: [[-74, 50], [-76, 30], [-73, 12], [-76, -8], [-72, -26], [-62, -44]], mato: [[60, 80], [76, 60], [70, 40], [62, 22]], norte: [[-62, -44], [-58, -70], [-46, -94], [-34, -112], [-12, -121]] };
const { p, erros, fechar } = await abrir(pasta, { virtual: true, desenhar: false, dpr: 1, tela: { width: 640, height: 296 }, busca: '&serra=1' });
await p.evaluate(async () => { __jogo.irSerra(); for (let i = 0; i < 6000 && __jogo.est.zona !== 'serra'; i++) { __quadros(1); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } __quadros(20); });
for (const n of nome === 'todos' ? Object.keys(CAM) : nome.split(',')) {
  const r = await p.evaluate(([W, modo, guarda]) => {
    const J = __jogo, { sapo, cam, controle, est, camera } = J, V3 = camera.position.constructor, L = [], fotos = []; let alvo = 1, travado = 0;
    sapo.colocar(1200 + W[0][0], W[0][1]); sapo.rumo = sapo.rumoAlvo = Math.atan2(W[1][0] - W[0][0], W[1][1] - W[0][1]); cam.yaw = sapo.rumo + Math.PI; cam.pitch = 0.36; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); controle.ultimoGiro = -1e9; controle.j = null; __quadros(40);
    const F = modo === 'andar' ? 0.9 : 3, S = []; let t = 0;
    for (; t < 60 * 40 && alvo < W.length; t++) {
      est.falas = []; est.fome = 100; const dx = 1200 + W[alvo][0] - sapo.x, dz = W[alvo][1] - sapo.z, d = Math.hypot(dx, dz); if (d < 1.6) { alvo++; continue; }
      const y = cam.yaw, f = (-Math.sin(y) * dx - Math.cos(y) * dz) / d, l = (Math.cos(y) * dx - Math.sin(y) * dz) / d, R = modo === 'andar' ? 16 : 40;
      controle.j = { id: 99, cx: 60, cy: 120, px: 60 + l * R, py: 120 - f * R, pula: modo !== 'andar' }; controle.ultimoGiro = Math.min(controle.ultimoGiro ?? 0, performance.now() - 5000);
      if (Math.hypot(sapo.vx, sapo.vz) < 0.15) travado++; else travado = 0; if (travado > 40) { controle.toques.push({ tecla: 'pulo' }, { tecla: 'pulo', solta: true }); travado = 0; }
      if (guarda && t % 6 === 0) { window.__desenhar = true; __quadros(1); window.__desenhar = false; fotos.push([...document.querySelectorAll('canvas')].sort((a, b) => b.width - a.width)[0].toDataURL()); } else __quadros(1);
      const q = new V3(sapo.corpo?.position.x ?? sapo.x, (sapo.corpo?.position.y ?? sapo.y) + 0.3, sapo.corpo?.position.z ?? sapo.z).project(camera), v = new V3(); camera.getWorldDirection(v);
      L.push({ mx: sapo.marcha.x, mz: sapo.marcha.z, ax: cam.alvo.x, az: cam.alvo.z, ay: cam.alvo.y, av: cam.alvoV, er: cam.ergue, vo: cam.volta, ch: sapo.chaoY, my: sapo.marcha.y, gr: !!sapo.grudado, vao: cam.vao, yaw: cam.yaw, af: cam.afasta, x: camera.position.x, y: camera.position.y, z: camera.position.z, vx: v.x, vy: v.y, vz: v.z, sx: q.x, sy: q.y, dist: Math.hypot(camera.position.x - sapo.x, camera.position.y - sapo.y, camera.position.z - sapo.z), puxa: cam.puxa ?? 0, sobe: cam.sobe ?? 0, dAt: cam.dAt, u: +(sapo.x - 1200).toFixed(1), v: +sapo.z.toFixed(1), y2: sapo.y, e: sapo.estado, incl: sapo.incl, px: sapo.assento?.px ?? 0, pz: sapo.assento?.pz ?? 0 });
    }
    controle.j = null; return { L, fotos, chegou: alvo >= W.length, s: t / 60 };
  }, [CAM[n], modo, !!fotos]);
  const L = r.L, A = [], G = [], P = []; for (let i = 2; i < L.length; i++) { if (i < 60) continue; const a = L[i], b = L[i - 1], c = L[i - 2]; A.push({ i, v: Math.hypot(a.x - 2 * b.x + c.x, a.y - 2 * b.y + c.y, a.z - 2 * b.z + c.z) * 3600 }); const g = (p, q) => Math.acos(Math.min(1, p.vx * q.vx + p.vy * q.vy + p.vz * q.vz)) * 57.3 * 60; G.push({ i, v: g(a, b) }); }
  for (let i = 90; i < L.length; i += 15) { const J = L.slice(i - 30, i).map((q) => q.sy); P.push({ i, v: (Math.max(...J) - Math.min(...J)) * 50 }); }
  const q = (X, f) => [...X].sort((a, b) => a.v - b.v)[Math.floor(X.length * f)]?.v.toFixed(1), top = (X) => { const o = [...X].sort((a, b) => b.v - a.v), S = []; for (const e of o) if (!S.some((s) => Math.abs(s.i - e.i) < 45)) { S.push(e); if (S.length > 3) break; } return S.map((e) => { const k = L[e.i]; return `${e.v.toFixed(0)}@${(e.i / 60).toFixed(1)}s(${k.u},${k.v} ${k.e} px${k.puxa.toFixed(2)} sb${k.sobe.toFixed(2)} d${k.dist.toFixed(1)})`; }).join(' '); };
  console.log(`${n} ${modo}: ${r.chegou ? 'chegou' : 'PAROU em ' + L.at(-1).u + ',' + L.at(-1).v} ${r.s.toFixed(0)}s\n  tranco m/s2 med ${q(A, 0.5)} p95 ${q(A, 0.95)} p99 ${q(A, 0.99)} | ${top(A)}\n  giro graus/s med ${q(G, 0.5)} p95 ${q(G, 0.95)} p99 ${q(G, 0.99)} | ${top(G)}\n  sapo sobe/desce na tela em 0,5s (%) med ${q(P, 0.5)} p95 ${q(P, 0.95)} | ${top(P)}\n  distancia ${Math.min(...L.map((k) => k.dist)).toFixed(1)} a ${Math.max(...L.map((k) => k.dist)).toFixed(1)}; tela y ${Math.min(...L.map((k) => k.sy)).toFixed(2)} a ${Math.max(...L.map((k) => k.sy)).toFixed(2)}`);
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP + '-' + n + '.json', JSON.stringify(L));
  if (fotos) { fs.mkdirSync(fotos, { recursive: true }); r.fotos.forEach((u, i) => fs.writeFileSync(`${fotos}/${n}-${String(i).padStart(3, '0')}.png`, Buffer.from(u.split(',')[1], 'base64'))); fs.writeFileSync(`${fotos}/${n}.json`, JSON.stringify(L)); }
}
if (erros.length) console.log('ERROS', erros.slice(0, 5)); await fechar();
