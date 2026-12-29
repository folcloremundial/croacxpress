// Superfícies que carregam o sapo: em toda vitória-régia do quintal, do Vale e do Pântano ele fica parado (no meio e na beirada), com a folha
// quieta, balançando e empurrada; tem de ir junto, sem escorregar nem ser arrastado depois que pula para outro lugar.
// Uso: node tools/sapo/testar-folhas.mjs [pasta do jogo] [vale | patio | pantano]
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? 'sapo', so = process.argv[3]; let ruim = 0; const ok = (n, v, x = '') => { console.log(v ? 'ok  ' : 'ERRO', n, x); if (!v) ruim++; };
await Promise.all(['patio', 'vale', 'pantano'].filter((z) => !so || so === z).map(async (zona) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 480, height: 270 }, busca: zona === 'pantano' ? '&pantano=1' : '' });
  const r = await p.evaluate((zona) => {
    const J = __jogo, s = J.sapo, e = J.est; if (zona === 'pantano') J.irPantano(); else if (zona === 'patio') { e.fase = 'tutorial'; e.zona = 'patio'; J.patio.cena.add(s.corpo); J.patio.reiniciar(); e.trans = null; } __quadros(10); e.falas = [];
    const W = zona === 'patio' ? J.patio : zona === 'pantano' ? J.pantano : J.mundo, L = W.lirios.filter((l) => l.visivel && !l.tronco), o = { folhas: L.length, parado: 0, empurrada: 0, fora: [], andou: 0, arrasto: 0, pulos: 0 };
    const sobe = (l, k, a) => { s.colocar(l.x + Math.sin(a) * l.r * k, l.z + Math.cos(a) * l.r * k, l.y + 0.03); s.vx = s.vz = 0; s.stamina = 100; __quadros(3); e.falas = []; return s.sobre === l; };
    for (const [i, l] of L.entries()) for (const [k, a] of [[0, 0], [0.9, 1], [0.97, 2.6], [0.97, 5]]) {
      if (!sobe(l, k, a)) continue; const dx = s.x - l.x, dz = s.z - l.z; __quadros(90); if (s.sobre === l && Math.hypot(s.x - l.x - dx, s.z - l.z - dz) < 0.02) o.parado++; else o.fora.push([i, k, 'parado', s.estado]);
      // empurrada: a folha corre 1,2 m/s por meio segundo, para o lado que a tira de baixo dele
      const ax = l.x, az = l.z; let foi = true; for (let q = 0; q < 30; q++) { const vx = -Math.sin(a) * 0.02, vz = -Math.cos(a) * 0.02; for (const c of ['x', 'x0']) if (c in l) l[c] += vx; for (const c of ['z', 'z0']) if (c in l) l[c] += vz; __quadros(1); } foi = s.sobre === l; o.andou = Math.max(o.andou, Math.hypot(l.x - ax, l.z - az));
      if (foi && Math.hypot(s.x - l.x - dx, s.z - l.z - dz) < 0.03) o.empurrada++; else o.fora.push([i, k, 'empurrada', s.estado, +Math.hypot(s.x - l.x - dx, s.z - l.z - dz).toFixed(3)]);
      if ('x0' in l) { l.x0 = ax; l.z0 = az; } l.x = ax; l.z = az;
    }
    // pula, a folha vai embora enquanto ele voa, e ele pousa na terra: não pode ser puxado
    const T = zona === 'pantano' ? [800, 27.5] : zona === 'patio' ? [-400, 6] : [J.CORREIO.x + 2.5, J.CORREIO.z + 3];
    for (const l of L.slice(0, 6)) { if (!sobe(l, 0, 0)) continue; s.pular(0, 1, 0.6); let n = 0; for (; n < 60 && s.estado !== 'ar'; n++) __quadros(1); if (s.estado !== 'ar') continue; o.pulos++; const ax = l.x, bx = l.x0; l.x += 3; if ('x0' in l) l.x0 += 3; s.x = T[0]; s.z = T[1]; s.y = J.altura(...T) + 0.8; s.vx = s.vz = 0; let x = s.x, z = s.z; for (n = 0; n < 90; n++) { const ar = s.estado === 'ar'; __quadros(1); if (!ar || s.estado !== 'ar') o.arrasto = Math.max(o.arrasto, Math.hypot(s.x - x, s.z - z)); x = s.x; z = s.z; } l.x = ax; if ('x0' in l) l.x0 = bx; }
    return o; }, zona);
  const casos = r.parado + r.fora.filter((f) => f[2] === 'parado').length;
  ok(`${zona}: parado na folha, no meio e na beirada`, casos >= r.folhas * 3 && !r.fora.some((f) => f[2] === 'parado'), `${r.parado}/${casos} em ${r.folhas} folhas ${JSON.stringify(r.fora.filter((f) => f[2] === 'parado').slice(0, 4))}`);
  ok(`${zona}: folha empurrada leva o sapo`, !r.fora.some((f) => f[2] === 'empurrada') && r.andou > 0.2, `${r.empurrada}/${casos}, andou até ${r.andou.toFixed(2)} m ${JSON.stringify(r.fora.filter((f) => f[2] === 'empurrada').slice(0, 4))}`);
  ok(`${zona}: pulou e a folha foi embora: pousa sem ser arrastado`, r.pulos > 0 && r.arrasto < 0.05, `${r.pulos} pulos, maior tranco ${(r.arrasto * 100).toFixed(1)} cm`);
  ok(`${zona}: sem erros`, !erros.length, erros.slice(0, 2).join(' | ')); await fechar();
}));
console.log(ruim ? `${ruim} ERRO(S)` : 'TUDO CERTO'); process.exit(ruim ? 1 : 0);
