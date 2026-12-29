// Saída da água na margem rasa, com relógio virtual: o sapo nada para fora em 8 direções (reto e em diagonal) e conta
// quanto demora a sair, se fica preso e quantas vezes volta para a água logo depois (vaivém).
//   node tools/sapo/margem.mjs <pasta do jogo> [treino,vale]
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', quais = 'treino,vale'] = process.argv.slice(2);
const linhas = await Promise.all(quais.split(',').map(async (area) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 422, height: 195 }, dpr: 1 });
  const l = await p.evaluate((area) => {
    const J = __jogo, { cam, est, controle, sapo } = J, res = [];
    let cx = 6, cz = 28;
    if (area === 'treino') { est.fase = 'tutorial'; est.zona = 'patio'; J.patio.cena.add(sapo.corpo); J.patio.reiniciar(); cx = -408; cz = -2.5; /* PATIO.lago */ }
    for (const desvio of [0, 0.9]) {   // reto e em diagonal
      let presos = 0, saidas = 0, voltas = 0, trocas = 0, tempo = 0;
      for (let k = 0; k < 8; k++) {
        const a = k / 8 * Math.PI * 2, dir = a + desvio; controle.teclas.clear(); __semear(99 + k);
        sapo.colocar(cx, cz); sapo.nadando = true; sapo.estado = 'nada'; sapo.nado = { fase: 'SWIM_GLIDE', t: 0, parado: 0 }; sapo.vx = sapo.vz = sapo.vy = 0; sapo.rumo = sapo.rumoAlvo = dir;
        __quadros(30, () => { est.falas = []; });
        controle.teclas.add('c');
        let antes = sapo.nadando, saiu = -1, tr = 0;
        for (let i = 0; i < 1200 && !(saiu >= 0 && i - saiu > 90); i++) {   // observa 1,5 s depois da primeira saída
          est.falas = []; est.trans = null; est.fome = 100; cam.yaw = dir + Math.PI; __quadros(1);
          if (sapo.nadando !== antes) { tr++; if (antes && saiu < 0) saiu = i; antes = sapo.nadando; }
        }
        if (saiu < 0) presos++; else { saidas++; tempo += saiu / 60; voltas += tr > 1 ? 1 : 0; trocas += tr; }
      }
      res.push({ area, rota: desvio ? 'diagonal' : 'reta', saidas, presos, 'saiu e voltou': voltas, 'trocas água/terra': trocas, 'tempo até sair (s)': +(tempo / (saidas || 1)).toFixed(2) });
    }
    // rente à margem: dá voltas no lago com o dedo firme quase paralelo à margem; cada troca água/terra é um vaivém que o jogador vê
    for (const giro of [1.3, 1.5, 1.7]) { let trocas = 0; const quadros = 4 * 480;
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2; controle.teclas.clear(); __semear(7 + k);
      sapo.colocar(cx, cz); sapo.nadando = true; sapo.estado = 'nada'; sapo.vx = sapo.vz = sapo.vy = 0; sapo.rumo = sapo.rumoAlvo = a; controle.teclas.add('c');
      let fora = false, antes = true;
      for (let i = 0, n = 0; n < 480 && i < 2000; i++) {
        const r = Math.atan2(sapo.x - cx, sapo.z - cz); est.falas = []; est.trans = null; est.fome = 100;
        cam.yaw = (fora ? r + giro : a) + Math.PI; __quadros(1);
        if (!fora && !sapo.nadando) { fora = true; antes = false; }
        if (fora) { n++; if (sapo.nadando !== antes) { trocas++; antes = sapo.nadando; } }
      }
    }
    res.push({ area, rota: 'rente à margem ' + giro, 'trocas água/terra': trocas, 'por minuto': +(trocas / (quadros / 3600)).toFixed(0) }); }
    return res;
  }, area);
  if (erros.length) console.log('ERROS', area, erros); await fechar(); return l;
}));
console.table(linhas.flat());
