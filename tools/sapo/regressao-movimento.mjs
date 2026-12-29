// Regressão de movimento do sapo nas 6 áreas (treino, vale, bosque, casa, pantano, serra), com relógio virtual e acaso com semente:
//   node tools/sapo/regressao-movimento.mjs <pasta do jogo> <saida.json> [area,area]   grava o trajeto
//   node tools/sapo/regressao-movimento.mjs --comparar <antes.json> <depois.json>      compara quadro a quadro
// A cada quadro guarda posição, velocidade, rumo, estado, altura do chão, as 4 patas e todas as juntas das pernas no
// mundo (quadril, joelho, tornozelo, ombro, cotovelo: o que o IK e os limites de junta decidem). Mudança só de desempenho
// tem que dar diferença ZERO.
import { readFile, writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [a1, a2, a3] = process.argv.slice(2);
// roteiro: [tecla ligada/desligada em cada quadro]; c = frente, e/d = lados, pulo = botão
const ROTEIRO = [[10, 'c', 1], [100, 'd', 1], [140, 'd', 0], [170, 'pulo', 1], [174, 'pulo', 0], [260, 'e', 1], [310, 'e', 0], [330, 'pulo', 1], [372, 'pulo', 0], [470, 'c', 0], [500, 'devagar', 1], [580, 'devagar', 0]];
const TRAJETOS = {
  treino: [['quintal', null], ['lagoinha', -408, -2.5, 0]],
  vale: [['correio', -10.4, 63.4, 0], ['riacho e ponte', -3, 24, 1.18], ['patamares do morro', -28, -82, 0.4], ['campo', 25, 13, 0.8], ['lagoa', 15, 73, 0]],
  bosque: [['entrada', null], ['clareira', 400, 6, 0]],
  casa: [['sala', null]],
  serra: [['boca', null], ['escadaria das poças', 1247, 4, 2.0], ['paredão', 1274, -26, -0.2], ['subida da nascente', 1204, -62, 0], ['falésia oeste', 1126, 50, 0], ['pé do tronco da fenda', 1125.6, -10, 0], ['gruta', 1233, -21, 0]],
  pantano: [['cais e lama', 800, 27.5, 0], ['volta da Concha', 800, 11.8, 1.57], ['canal', 776.4, -2, 1.57]],
};
if (a1 === '--comparar') {
  const A = JSON.parse(await readFile(a2)), B = JSON.parse(await readFile(a3)), tab = {}; let ruim = 0;
  for (const k of Object.keys(A)) {
    let max = 0, pata = 0, junta = 0, est = 0, chaoMax = -1e9, chaoMin = 1e9, piso = 0, soma = 0, somaA = 0;
    A[k].forEach((q, i) => { const r = B[k][i]; for (let c = 0; c < 8; c++) max = Math.max(max, Math.abs(q.v[c] - r.v[c])); q.p.forEach((v, c) => { pata = Math.max(pata, Math.abs(v - r.p[c])); }); q.j?.forEach((v, c) => { junta = Math.max(junta, Math.abs(v - r.j[c])); }); if (q.e !== r.e) est++;
      if (r.e === 'chao' || r.e === 'pouso') { piso++; chaoMax = Math.max(chaoMax, Math.abs(r.f)); soma += r.a; somaA += q.a; chaoMin = Math.min(chaoMin, r.a); } });
    const andou = B[k].reduce((s, q, i) => s + (i ? Math.hypot(q.v[0] - B[k][i - 1].v[0], q.v[2] - B[k][i - 1].v[2]) : 0), 0);
    if (max || pata || junta || est || A[k].length !== B[k].length) ruim++;
    tab[k] = { quadros: B[k].length, 'andou m': +andou.toFixed(1), 'dif corpo mm': +(max * 1000).toFixed(4), 'dif patas mm': +(pata * 1000).toFixed(4), 'dif juntas mm': +(junta * 1000).toFixed(4), 'estados ≠': est, 'no chão (quadros)': piso, 'corpo−chão máx mm': +(chaoMax * 1000).toFixed(1), 'pata mais baixa−chão, média mm (antes)': +(somaA / piso * 1000).toFixed(1), '(depois)': +(soma / piso * 1000).toFixed(1) };
  }
  console.table(tab); console.log(ruim ? `FALHOU: ${ruim} trajeto(s) diferentes` : 'OK: movimento idêntico em todos os trajetos'); process.exit(ruim ? 1 : 0);
}
const saida = {}, areas = (a3 ?? Object.keys(TRAJETOS).join()).split(',');
for (const area of areas) {   // uma área por vez: com a máquina lotada, eventos reais atrasados sujam o teste
  const { p, erros, fechar } = await abrir(a1, { virtual: true, desenhar: false, tela: { width: 422, height: 195 }, dpr: 1, busca: area === 'serra' ? '&serra=1' : '' });
  if (area === 'serra') await p.evaluate(async () => { await __jogo.irSerra(); __quadros(30); });
  // tudo num bloco só: sem pausa real entre os trajetos, nada de fora (som, tela cheia) entra no meio
  Object.assign(saida, await p.evaluate(({ area, lista, ROTEIRO, perfil }) => { const res = {};
    for (let [nome, x, z, yaw] of lista) res[`${area}: ${nome}`] = (() => {
      const J = __jogo, { sapo, cam, est, controle } = J; if (perfil !== null) J.graficos.aplicar(perfil, 0); controle.teclas.clear(); controle.j = null; __semear(4242); est.falas = [];
      if (area === 'treino') { est.fase = 'tutorial'; if (est.zona !== 'patio') { est.zona = 'patio'; const C = J.patio.cena; C.add(sapo.corpo); J.patio.reiniciar(); } if (x === null) { x = J.patio.nascer.x; z = J.patio.nascer.z; yaw = Math.PI; } }
      if (area === 'bosque') { if (est.zona !== 'bosque') J.irBosque(true); if (x === null) { x = J.bosque.entrada.x; z = J.bosque.entrada.z; yaw = J.bosque.entrada.rumo + Math.PI; } }
      if (area === 'pantano' && est.zona !== 'pantano') { est.c3 = { pronto: true, fase: 'fim', sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], gancho: true }; J.entrarPelaHistoria(); __semear(4242); }
      if (area === 'serra' && x === null) { x = J.serra.chegada.x; z = J.serra.chegada.z; yaw = J.serra.chegada.rumo + Math.PI; }
      if (area === 'casa' && !est.dentro) { est.dentro = true; J.casa.sala.add(sapo.corpo); x = 0; z = 151.5; yaw = 0; }
      sapo.nadando = false; sapo.estado = 'chao'; sapo.vx = sapo.vz = sapo.vy = 0; sapo.colocar(x, z); sapo.rumo = sapo.rumoAlvo = yaw + Math.PI; cam.yaw = yaw; cam.pitch = 0.36; cam.alvo.set(x, sapo.y + 0.6, z);
      const pes = ['FrontFootL', 'FrontFootR', 'BackFootL', 'BackFootR'].map((n) => sapo.corpo.getObjectByName(n)), V = cam.alvo.clone(), out = [];
      const juntas = ['BackLeg', 'BackUpLeg', 'BackLowLeg', 'FrontUpLeg', 'FrontLowLeg'].flatMap((n) => [n + 'L', n + 'R']).map((n) => sapo.corpo.getObjectByName(n));
      __quadros(600, (i) => {
        est.falas = []; est.trans = null; est.fome = 100; cam.yaw = yaw; cam.lado = 0; controle.ultimoGiro = performance.now();   // câmera parada: aqui só se mede o corpo do sapo (a câmera tem o medir-camera.mjs)
        for (const [q, t, on] of ROTEIRO) if (q === i) { if (t === 'devagar') controle.j = on ? { id: 99, cx: 60, cy: 60, px: 60, py: 46 } : null; else { on ? controle.teclas.add(t) : controle.teclas.delete(t); controle.toques.push(on ? { tecla: t } : { tecla: t, solta: true }); } }
        sapo.corpo.updateMatrixWorld(true);
        out.push({ v: [sapo.x, sapo.y, sapo.z, sapo.vx, sapo.vy ?? 0, sapo.vz, sapo.rumo, sapo.chaoY], p: pes.flatMap((o) => { o.getWorldPosition(V); return [V.x, V.y, V.z]; }), j: juntas.flatMap((o) => { o.getWorldPosition(V); return [V.x, V.y, V.z]; }), e: sapo.nadando ? 'nada' : sapo.estado, f: sapo.y - sapo.chaoY, a: Math.min(...pes.map((o) => { o.getWorldPosition(V); return V.y - sapo.chaoY; })) });
      });
      return out;
    })();
    return res;
  }, { area, lista: TRAJETOS[area], ROTEIRO, perfil: process.env.PERFIL ? +process.env.PERFIL : null }));   // PERFIL=0 a 3: a qualidade gráfica não pode mexer no corpo do sapo
  if (erros.length) console.log('ERROS', area, erros); await fechar();
}
await writeFile(a2, JSON.stringify(saida)); console.log(Object.entries(saida).map(([k, l]) => `${k}: ${l.length} quadros`).join('\n'));
