// Robô jogador da revisão automática (roda em cada PR, ver .github/workflows/revisao.yml).
// Começa um jogo novo, faz as 16 lições do treino com teclado e toque de verdade sempre que dá, sai pelo portão,
// chega no Vale e entrega as primeiras cartas do capítulo 1. Falha se aparecer erro no console, se um quadro der
// exceção ou se alguma etapa não terminar dentro do tempo (jogo travado).
//   node tools/sapo/ci-jogar.mjs [pasta do jogo] [arquivo do relatório .md]
// O relógio é virtual (bancada.mjs): o teste não depende da velocidade da máquina.
import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';

const [pasta = '.', relatorio] = process.argv.slice(2);
const t0 = Date.now();
const b = await abrir(resolve(pasta), { virtual: true, desenhar: false, dpr: 1, toque: true, salvo: { fase: undefined, tutFeito: 0, vistos: {} }, menu: true });
const { p } = b;

// ajudantes dentro da página: tudo roda no relógio virtual, quadro a quadro
await p.evaluate(() => {
  const J = __jogo, e = J.est, R = (window.__robo = { erros: [], avisos: [] });
  R.anda = (n = 1) => { for (let k = 0; k < n; k++) { try { __quadros(1); } catch (x) { if (R.erros.length < 5) R.erros.push(`exceção no quadro: ${x.message}`); } if (e.falas.length) e.falas = []; } };   // falas: como quem toca para passar
  R.tecla = (code, desce) => window.dispatchEvent(new KeyboardEvent(desce ? 'keydown' : 'keyup', { code, bubbles: true }));
  R.aperta = (code, n = 4) => { R.tecla(code, true); R.anda(n); R.tecla(code, false); R.anda(2); };
  R.dedo = (tipo, id, x, y) => { const k = innerWidth / J.tela.larg; document.querySelector('canvas').dispatchEvent(new PointerEvent(tipo, { pointerId: id, clientX: x * k, clientY: y * k, bubbles: true, cancelable: true, pointerType: 'touch' })); };
  R.perto = (a, r) => Math.hypot(a.x - J.sapo.x, a.z - J.sapo.z) < r;
  /** anda de verdade até o ponto (seta para frente com a câmera virada para lá). Se travar no caminho, avisa e coloca o sapo lá */
  R.andarAte = (alvo, r, max = 900, nome = '') => {
    R.tecla('KeyW', true);
    for (let k = 0; k < max && !R.perto(alvo, r); k++) { J.cam.yaw = Math.atan2(-(alvo.x - J.sapo.x), -(alvo.z - J.sapo.z)); R.anda(1); }
    R.tecla('KeyW', false); R.anda(4);
    if (!R.perto(alvo, r)) { R.avisos.push(`não chegou andando até ${nome} (ficou a ${Math.hypot(alvo.x - J.sapo.x, alvo.z - J.sapo.z).toFixed(1)} m): colocado lá`); J.sapo.colocar(alvo.x, alvo.z, alvo.y); R.anda(4); return false; }
    return true;
  };
  /** espera a lição n começar (fala dita) */
  R.licao = () => { for (let k = 0; k < 600 && !(e.tut.iniciado || e.fase !== 'tutorial'); k++) R.anda(1); return e.tut.passo; };
  /** roda até a lição passar (ou estoura o tempo) */
  R.ate = (passo, max = 600, cada) => { for (let k = 0; k < max && e.fase === 'tutorial' && e.tut.passo === passo; k++) { cada?.(k); R.anda(1); } return e.fase !== 'tutorial' || e.tut.passo > passo; };
});

const etapas = [];
const etapa = async (nome, fn) => {
  const r = await p.evaluate(fn).catch((x) => ({ ok: false, d: x.message }));
  const erros = await p.evaluate(() => __robo.erros.splice(0)).catch(() => []);
  const ok = r.ok && !erros.length; etapas.push({ nome, ok, d: [r.d, ...erros].filter(Boolean).join('; ') });
  console.log(ok ? 'ok    ' : 'FALHOU', nome, r.d ?? '', erros.join(' | '));
  return ok;
};

// ── abrir o jogo novo: o cartão do Dia 1 e o pátio de treino ──
await etapa('jogo novo abre e entra no treino', () => { const J = __jogo, e = J.est; J.irParaJogo(); for (let k = 0; k < 900 && (e.zona !== 'patio' || e.trans); k++) __robo.anda(1); return { ok: e.zona === 'patio' && e.fase === 'tutorial' && e.tut.passo === 0, d: `zona ${e.zona}, fase ${e.fase}` }; });

const LICOES = [
  ['1 andar até a placa (teclado)', () => { const R = __robo, T = __jogo.treino; R.licao(); R.andarAte(T.placa, 1.2, 900, 'a placa'); return { ok: R.ate(0) }; }],
  ['2 girar a câmera (dedo na metade direita)', () => { const R = __robo, t = __jogo.tela; R.licao(); const x = t.larg * 0.75, y = t.alt * 0.45; R.dedo('pointerdown', 7, x, y); R.anda(2); for (let k = 1; k <= 30; k++) { R.dedo('pointermove', 7, x - k * 8, y); R.anda(1); } R.dedo('pointerup', 7, x - 240, y); return { ok: R.ate(1, 240) }; }],
  ['3 pulinhos nas 4 pedras', () => { const R = __robo, J = __jogo, e = J.est, P = J.treino.pedras; R.licao(); for (let i = 0; i < 4 && e.tut.passo === 2; i++) { J.sapo.colocar(P[i].x, P[i].z, P[i].topo); R.anda(20); } return { ok: R.ate(2, 120), d: `pedras ${e.tut.pedras ?? 0}/4` }; }],
  ['4 atravessar o capim (teclado)', () => { const R = __robo, T = __jogo.treino; R.licao(); R.andarAte(T.bandeira, 1.0, 900, 'a bandeirinha'); return { ok: R.ate(3) }; }],
  ['5 pulo alto no caixote', () => { const R = __robo, J = __jogo, C = J.treino.caixote; R.licao(); J.sapo.colocar(C.x, C.z, C.topo); R.anda(10); return { ok: R.ate(4) }; }],
  ['6 mega pulo (segurar Espaço)', () => { const R = __robo, J = __jogo, e = J.est; R.licao(); let vezes = 0; for (; vezes < 4 && e.tut.passo === 5; vezes++) { J.sapo.stamina = J.sapo.folegoMax; R.tecla('Space', true); R.anda(150); R.tecla('Space', false); R.ate(5, 300); } return { ok: e.tut.passo > 5, d: `${vezes} tentativa(s)` }; }],
  ['7 subir o muro e pegar o envelope', () => { const R = __robo, J = __jogo, E = J.treino.envelope; R.licao(); J.sapo.colocar(E.x, E.z, E.y - 0.25); R.anda(3); return { ok: R.ate(6, 120) }; }],
  ['8 pular do alto do muro e rolar (toque na direita)', () => { const R = __robo, J = __jogo, e = J.est, A = J.treino.alto, t = J.tela, s = J.sapo; R.licao(); let tentou = 0;
    // do alto do muro, anda para fora da borda; na queda, toca no lado direito da tela (o botão ROLAR)
    for (const ang of [3.93, 3.14, 4.71, 2.36, 5.5, 0.79]) { if (e.tut.passo !== 7) break; tentou++; R.anda(80); s.colocar(A.x, A.z, A.y); R.anda(10); const alvo = { x: A.x + Math.cos(ang) * 5, z: A.z + Math.sin(ang) * 5 };
      R.tecla('KeyW', true); let tocou = false; for (let k = 0; k < 240 && e.tut.passo === 7; k++) { J.cam.yaw = Math.atan2(-(alvo.x - s.x), -(alvo.z - s.z)); R.anda(1); if (!tocou && s.estado === 'ar' && s.vy < -3) { tocou = true; R.tecla('KeyW', false); R.dedo('pointerdown', 8, t.larg * 0.8, t.alt * 0.5); R.anda(3); R.dedo('pointerup', 8, t.larg * 0.8, t.alt * 0.5); } if (tocou && s.estado !== 'ar') break; }
      R.tecla('KeyW', false); R.ate(7, 120); }
    return { ok: e.tut.passo > 7, d: (e.tut.rolou ? 'rolou' : `passou sem rolar (${e.tut.tombos ?? 0} tombos)`) + `, ${tentou} tentativa(s)` }; }],
  ['9 quicar no cogumelo', () => { const R = __robo, J = __jogo, e = J.est, C = J.treino.cogumelo; R.licao(); for (let v = 0; v < 4 && e.tut.passo === 8; v++) { J.sapo.colocar(C.x, C.z, (C.y ?? J.altura(C.x, C.z)) + 3); R.ate(8, 200); } return { ok: e.tut.passo > 8, d: `quiques ${e.tut.quiques ?? 0}/2` }; }],
  ['10 comer 3 moscas (língua, tecla F)', () => { const R = __robo, J = __jogo, e = J.est; R.licao(); return { ok: R.ate(9, 1800, (k) => { if (k % 25 === 0) { J.insAtual().chamar(J.sapo.x, J.sapo.z, 2); R.tecla('KeyF', true); } if (k % 25 === 4) R.tecla('KeyF', false); }), d: `moscas ${e.tut.comidas}/3` }; }],
  ['11 coaxar perto do pote (tecla C)', () => { const R = __robo, J = __jogo, P = J.treino.potePos; R.licao(); J.sapo.colocar(P.x + 0.8, P.z); R.anda(4); for (let v = 0; v < 3 && J.est.tut.passo === 10; v++) { R.aperta('KeyC', 20); R.ate(10, 60); } return { ok: J.est.tut.passo > 10 }; }],
  ['12 treinar (fala do chefe)', () => { const R = __robo; R.licao(); return { ok: R.ate(11, 120) }; }],
  ['13 nadar até a carta da lagoinha', () => { const R = __robo, J = __jogo, B = J.treino.boia; R.licao(); J.sapo.colocar(B.x + 2, B.z); R.anda(4); R.andarAte(B, 0.9, 400, 'a folha na lagoinha'); return { ok: R.ate(12, 120) }; }],
  ['14 entregar a carta na caixa (teclado)', () => { const R = __robo, J = __jogo, e = J.est, m0 = e.moedas ?? 0; R.licao(); R.andarAte(J.treino.caixa, 1.8, 1200, 'a caixa vermelha'); const ok = R.ate(13, 120); R.anda(60); return { ok: ok && (e.moedas ?? 0) > m0, d: `moedas ${m0} → ${e.moedas ?? 0}` }; }],
  ['15 trocar o chapéu', () => { const R = __robo, J = __jogo; R.licao(); J.trocarChapeu(); R.anda(10); return { ok: R.ate(14, 120) }; }],
  ['16 abrir a pausa e voltar', () => { const R = __robo, J = __jogo, e = J.est; R.licao(); J.abrirMenu('pausa'); R.anda(20); e.titulo = false; e.menu = null; e.pilha = []; R.anda(5); return { ok: R.ate(15, 120) }; }],
  ['17 diploma e fim do treino', () => { const R = __robo, J = __jogo, e = J.est; R.licao(); R.ate(16, 300); R.anda(60); return { ok: e.fase !== 'tutorial' && e.tutFeito === 2, d: `fase ${e.fase}` }; }],
];
for (const [nome, fn] of LICOES) if (!(await etapa(nome, fn))) break;

if (etapas.every((x) => x.ok)) {
  await etapa('sair pelo portão e chegar no Vale', () => { const R = __robo, J = __jogo, e = J.est, P = J.treino.portao; R.andarAte({ x: P.x, z: P.z + 0.6, y: P.y }, 0.8, 1200, 'o portão'); for (let k = 0; k < 900 && (e.zona !== 'vale' || e.trans); k++) R.anda(1); R.anda(60); return { ok: e.zona === 'vale' && !!e.vistos.vale, d: `zona ${e.zona}` }; });
  await etapa('capítulo 1: entregar as 2 primeiras cartas do Vale', () => {
    const R = __robo, J = __jogo, e = J.est, casas = J.CASAS.filter((c) => !c.entregue).slice(0, 2), m0 = e.moedas ?? 0;
    if (!casas.length) return { ok: false, d: 'nenhuma carta para entregar' };
    for (const c of casas) { const d = Math.hypot(c.caixa.x - J.sapo.x, c.caixa.z - J.sapo.z); if (d > 8) { const k = 6 / d, x = c.caixa.x + (J.sapo.x - c.caixa.x) * k, z = c.caixa.z + (J.sapo.z - c.caixa.z) * k; J.sapo.colocar(x, z); R.anda(10); }   // de longe, a reta bate em casa e árvore: o robô anda só os últimos metros
      R.andarAte({ x: c.caixa.x, z: c.caixa.z }, 1.7, 1500, `a caixa de ${c.nome}`); for (let k = 0; k < 200 && !c.entregue; k++) R.anda(1); R.anda(80); }
    const feitas = casas.filter((c) => c.entregue).length;
    return { ok: feitas === casas.length && (e.moedas ?? 0) > m0, d: `${feitas}/${casas.length} entregues (${casas.map((c) => c.nome).join(', ')}), moedas ${m0} → ${e.moedas ?? 0}` };
  });
  await etapa('o jogo continua rodando no Vale (10 s)', () => { const R = __robo, J = __jogo, e = J.est, t = e.t; R.anda(600); return { ok: e.t - t > 9 && Number.isFinite(J.sapo.x) && Number.isFinite(J.sapo.y), d: `relógio do jogo andou ${(e.t - t).toFixed(1)} s` }; });
}

const avisos = await p.evaluate(() => __robo.avisos).catch(() => []);
const erros = b.erros.filter((x) => !/AudioContext|autoplay/i.test(x));
if (erros.length) etapas.push({ nome: 'console do navegador sem erros', ok: false, d: erros.slice(0, 5).join(' | ') });
else etapas.push({ nome: 'console do navegador sem erros', ok: true, d: '' });
await b.fechar();

const falhou = etapas.filter((x) => !x.ok), seg = ((Date.now() - t0) / 1000).toFixed(0);
console.log(avisos.map((a) => 'aviso  ' + a).join('\n'));
console.log(falhou.length ? `${falhou.length} FALHA(S)` : `TUDO CERTO (${seg} s)`);
if (relatorio) {
  const linhas = etapas.map((x) => `| ${x.ok ? '✅' : '❌'} | ${x.nome} | ${x.d.replace(/\|/g, '/').slice(0, 200)} |`);
  await writeFile(relatorio, [`### Robô jogador: ${falhou.length ? `❌ ${falhou.length} etapa(s) com problema` : '✅ jogou o treino e o começo do capítulo 1 sem erro'}`, '', '| | Etapa | Detalhe |', '|---|---|---|', ...linhas, '', ...(avisos.length ? ['Avisos (não travam o PR):', ...avisos.map((a) => `- ${a}`), ''] : []), `Tempo: ${seg} s.`, ''].join('\n'));
}
process.exit(falhou.length ? 1 : 0);
