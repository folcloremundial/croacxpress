// Pesca: animação sem saltos e briga justa com o que a tela mostra.   node tools/sapo/testar-pesca.mjs [raiz]
import { abrir } from './bancada.mjs';
const raiz = process.argv[2] ?? '.'; let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok    ' : 'FALHOU', n, typeof x === 'string' ? x : JSON.stringify(x)); };
const a = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1 });
// quem segue a barra: segura até ficar vermelha, solta, e só volta a segurar no verde (reação de gente: 0,25 s)
const justo = await a.p.evaluate(async () => { const { brigar, forcaDe, VERMELHO } = await import('./js/pesca.js'), o = {}; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (const cm of [10, 48, 90, 125, 160, 210]) { let g = 0; for (let k = 0; k < 200; k++) { const f = forcaDe(cm), b = { f, tensao: 0.25, dist: 0.5 + 0.4 * f, corre: false, troca: 0.8 }; let t = 0, q = true, h = [], x = null; while (!x && t < 90) { h.push(b.tensao); const v = h[Math.max(0, h.length - 16)]; q = v > VERMELHO ? false : v < 0.38 ? true : q; x = brigar(b, 1 / 60, q, r); t += 1 / 60; } g += x === 'pegou'; } o[cm] = Math.round(g / 2); } return o; });
ok('soltando no vermelho, nenhum peixe arrebenta a linha (nem o pirarucu)', Object.values(justo).every((v) => v >= 95), justo);
const m = await a.p.evaluate(() => { const J = __jogo, S = J.divertido.pesca, L = { x: 15, z: 70 }; let achou = false;
  for (let r = 12; r < 32 && !achou; r += 0.5) for (let g = 0; g < 6.28; g += 0.2) { const x = L.x + Math.cos(g) * r, z = L.z + Math.sin(g) * r; if (__ag.profundidade(x, z) > 0.02 || J.mundo.col.bate(x, z, 0.5, J.altura(x, z))) continue; J.sapo.colocar(x, z); J.sapo.estado = 'chao'; J.sapo.rumo = J.sapo.rumoAlvo = Math.atan2(L.x - x, L.z - z); if (S.lugar()) { achou = true; break; } }
  __quadros(30); J.est.falas.length = 0; S.comecar(); const C = __motor.cenaAtual().children, boia = C[C.length - 4], peixe = C[C.length - 1], pulo = {}; let ant = null, gira = null, segura = false; const fases = [];
  for (let i = 0; i < 2400 && S.agora; i++) { const A = S.agora; if (A.fase === 'espera') { A.falsas = 0; if (!A.isca) A.isca = { id: 'bagre', cm: 120 }; }
    if (A.fase === 'fisgou' && A.t > 0.2 && !segura) { S.apertar(); segura = true; }
    if (A.fase === 'briga') { const b = A.briga, quer = !b.corre && b.tensao < (segura ? 0.6 : 0.38); if (quer !== segura) { if (quer) S.apertar(); else S.soltar(); segura = quer; } }
    if (A.fase === 'mostra' && segura) { S.soltar(); segura = false; }
    __quadros(1); const B = S.agora; if (!B) break; if (fases.at(-1) !== B.fase) fases.push(B.fase);
    const p = boia.visible && B.fase !== 'joga' ? boia.position.clone() : null; if (p && ant) pulo[B.fase] = Math.max(pulo[B.fase] ?? 0, +p.distanceTo(ant).toFixed(3)); ant = p;
    if (B.fase === 'mostra' && B.t > 0.03) { if (gira !== null) pulo.giro = Math.max(pulo.giro ?? 0, +Math.abs(Math.atan2(Math.sin(peixe.rotation.y - gira), Math.cos(peixe.rotation.y - gira))).toFixed(3)); gira = peixe.rotation.y; } }
  return { achou, fases, pulo, peixes: J.est.peixes.length }; });
ok('acha água e passa por todas as fases', m.achou && m.fases.join() === 'joga,espera,fisgou,briga,mostra' && m.peixes === 1, m.fases);
ok('a boia nunca salta mais de 10 cm num quadro (fisgada, briga e corrida do peixe)', ['espera', 'fisgou', 'briga'].every((k) => (m.pulo[k] ?? 0) < 0.1), m.pulo);
ok('o peixe saindo da água gira sem salto (menos de 0,35 rad por quadro)', m.pulo.giro < 0.35, m.pulo);
ok('sem erros', !a.erros.length, a.erros.slice(0, 3).join(' | ')); await a.fechar(); process.exit(ruim ? 1 : 0);
