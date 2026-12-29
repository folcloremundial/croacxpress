// Brincadeiras rápidas do Bosque e do Pântano (cofre-sapo/Mecânicas/Densidade do mapa.md): quatro mini-desafios de menos de um minuto,
// cada um com a sua placa. Tudo opcional: perder não custa nada e dá para tentar de novo na hora. A primeira vitória do dia em cada
// uma paga PREMIO moedas ganhas; as outras são só pela farra. As quatro vencidas, uma vez na vida, pagam PREMIO_TODAS.
// Peso: no máximo 8 malhas pequenas, que só existem na tela durante a brincadeira. As vitórias-régias entram na lista do Pântano com
// visivel = false: fora da brincadeira a física nem as enxerga.
// kit: ferramentas do tesouros.js (por, solido, pilha, placa, brilhos, alt, depois…)
import { malhaVitoria } from './vitoria.js';
import * as THREE from 'three';
import { juntar, mat4 } from './geo.js';
import { R } from './material.js';
import { canalPantano, lamaPantano, PANTANO } from './terreno.js';

const PX = 800, PI = Math.PI, sen = Math.sin, cosn = Math.cos;
export const PREMIO = 10, PREMIO_TODAS = 40;
export const BRINCADEIRAS = [
  { id: 'faisca', zona: 'bosque', x: 416.5, z: -8, ry: -0.9, nome: 'O FAÍSCA ATRASADO', cor: 10, n: 8, tempo: 40, conta: 'PARADAS',
    oi: ['FAÍSCA: ESTOU ATRASADO! ATRASADÍSSIMO! TENHO QUE ACENDER ÀS SETE!', 'CARTEIRO: ACENDER O QUÊ?', 'FAÍSCA: EU! VEM COMIGO QUE EU ME PERCO. SE VOCÊ ENCOSTA, EU LEMBRO O CAMINHO!'],
    fim: ['FAÍSCA: CHEGUEI! NA HORA CERTINHA! CADÊ TODO MUNDO?', 'CARTEIRO: TEM UM BILHETE NA PORTA. "HOJE É FERIADO".'], perdeu: 'O FAÍSCA SE PERDEU. ELE JÁ VOLTOU PRA PLACA' },
  { id: 'recreio', zona: 'bosque', x: 391, z: 15, ry: 2.6, nome: 'FIM DO RECREIO', cor: 14, n: 5, tempo: 60, conta: 'ALUNOS',
    oi: ['PROFESSORA COGUMELO: O RECREIO ACABOU FAZ DUAS HORAS. CINCO ALUNOS NÃO VOLTARAM.', 'PROFESSORA COGUMELO: ELES ACHAM QUE NINGUÉM VÊ UM COGUMELO NO MEIO DO MATO. TREMEM DE RIR.', 'CARTEIRO: EU CHEGO PERTO, OU COAXO, E TRAGO A FILINHA ATÉ AQUI.'],
    fim: ['PROFESSORA COGUMELO: UM, DOIS, TRÊS, QUATRO, CINCO. OBRIGADA! HOJE A AULA É SOBRE FICAR PARADO.', 'CARTEIRO: ELES VÃO TIRAR DEZ.'], perdeu: 'TOCOU O SINAL! OS ALUNOS SE ESCONDERAM DE NOVO' },
  { id: 'amarelinha', zona: 'pantano', x: PX - 16, z: -8, ry: 1.1, nome: 'AMARELINHA DO BREJO', cor: 11, n: 8, tempo: 50, conta: 'FOLHAS',
    oi: ['PLACA: AMARELINHA DO BREJO. PULE DE FOLHA EM FOLHA. A FOLHA CANSA E AFUNDA.', 'PLACA: CAIU NA ÁGUA? SUBA NA ÚLTIMA E CONTINUE. NINGUÉM VIU.', 'CARTEIRO: A PLACA FALOU "NINGUÉM VIU" OLHANDO PRA MIM.'],
    fim: ['CARTEIRO: CHEGUEI NO CÉU! É UMA FOLHA IGUAL ÀS OUTRAS, SÓ QUE COM UMA FLOR.', 'PLACA: É O QUE A VERBA DEU.'], perdeu: 'AS FOLHAS CANSARAM E FORAM DORMIR' },
  { id: 'meias', zona: 'pantano', x: PX - 11.5, z: -5.4, ry: 0.5, nome: 'AS MEIAS FUJONAS', cor: 8, n: 5, tempo: 45, conta: 'MEIAS',
    oi: ['PLACA: PROCURAM-SE 5 MEIAS. FUGIRAM DO VARAL. SÃO RÁPIDAS E CHEIRAM MAL.', 'CARTEIRO: É SÓ ENCOSTAR NELAS. O DIFÍCIL VAI SER QUERER.'],
    fim: ['CARTEIRO: CINCO MEIAS! NENHUMA FAZ PAR COM A OUTRA.', 'CARTEIRO: AGORA EU ENTENDI POR QUE ELAS FUGIRAM.'], perdeu: 'AS MEIAS VENCERAM. POR UM PÉ' },
];
export const ROTA = [[18.4, -4.4], [15.7, 0.3], [10.7, 0.5], [6.1, -6.3], [9.6, -12.8], [16.5, -15.3], [19.4, -9.7], [22.9, -3.2]];
export const TOCAS = [[-16, 8], [-13, 20], [-5, 11], [-3, 22], [-16, 17], [0, 9], [-8, 22], [2, 18]];
export const FOLHAS = [[-19, -6.4], [-20.9, -7.3], [-20.8, -9.4], [-19.3, -10.9], [-20.6, -12.6], [-18.7, -13.6], [-19.2, -15.7], [-17.2, -16.4]];
export const VARAL = { u: -12.6, v: -0.6, r: 5.2 };
const NOTAS = [262, 294, 330, 349, 392, 440, 494, 523], ids = BRINCADEIRAS.map((b) => b.id);

export function carregarBrincadeiras(est, d) {
  const b = d.brinc ?? {}, limpa = (l) => (Array.isArray(l) ? [...new Set(l.filter((i) => ids.includes(i)))] : []); est.brinc = { dia: /^\d{4}-\d\d-\d\d$/.test(b.dia ?? '') ? b.dia : null, hoje: limpa(b.hoje), tempos: {}, viu: limpa(b.viu), todas: b.todas === true };
  for (const i of ids) { const t = b.tempos?.[i]; if (Number.isFinite(t) && t > 0) est.brinc.tempos[i] = Math.round(t * 10) / 10; }
}
/** venceu: anota o tempo e diz quantas moedas saem. Data para trás não abre outro prêmio (o dia só anda para a frente) */
export function venceu(est, id, t, dia) {
  const b = est.brinc; if (!b.dia || dia > b.dia) { b.dia = dia; b.hoje = []; } t = Math.round(t * 10) / 10; const antes = b.tempos[id], r = { recorde: antes !== undefined && t < antes, primeira: antes === undefined, moedas: 0, todas: 0 };
  b.tempos[id] = Math.min(antes ?? Infinity, t); if (!b.hoje.includes(id)) { b.hoje.push(id); r.moedas = PREMIO; } if (!b.todas && ids.every((i) => b.tempos[i])) { b.todas = true; r.todas = PREMIO_TODAS; } return r;
}

export function criarBrincadeiras(K, kit) {
  const { est, sapo, som, avisar } = K, { B, C, I, pilha, por, solido, placa, brilhos, alt, depois, regDe } = kit, X = {}; let J = null;
  // ── modelos ──
  const estrela = (q, x, y, z, e, c) => { for (let k = 0; k < 5; k++) q(new THREE.ConeGeometry(0.045 * e, 0.13 * e, 3), mat4(x - sen(k * 1.257) * 0.06 * e, y + cosn(k * 1.257) * 0.06 * e, z, 0, 1, 1, 0.4, 0, k * 1.257), c); q(I(0.06 * e), mat4(x, y, z, 0, 1, 1, 0.45), c); };
  const meia = (c, l) => { const q = pilha(() => 4); q(B(0.15, 0.26, 0.13), mat4(0, 0.25, -0.03), c)(B(0.15, 0.12, 0.27), mat4(0, 0.09, 0.05), c)(B(0.17, 0.06, 0.15), mat4(0, 0.39, -0.03), 'flBranca')(B(0.156, 0.045, 0.137), mat4(0, 0.3, -0.03), l)(B(0.156, 0.045, 0.137), mat4(0, 0.21, -0.03), l)(B(0.156, 0.1, 0.07), mat4(0, 0.09, 0.165), l); for (const s of [-1, 1]) q(I(0.032), mat4(s * 0.045, 0.27, 0.045), 'flBranca')(I(0.016), mat4(s * 0.045, 0.27, 0.073), 'preto'); return juntar(q.L); };
  const aluno = (k) => { const q = pilha(() => 4), c = ['cogumelo', 'chapeu', 'flRosa', 'lanterna', 'gota'][k]; q(C(0.075, 0.1, 0.22, 7), mat4(0, 0.17, 0), 'flBranca')(new THREE.SphereGeometry(0.2, 8, 4, 0, 7, 0, PI / 2), mat4(0, 0.25, 0, 0, 1, 0.85, 1), c)(C(0.2, 0.17, 0.03, 8), mat4(0, 0.25, 0), 'palha'); for (let i = 0; i < 4; i++) q(I(0.036), mat4(sen(i * 1.6 + 0.8) * 0.13, 0.37, cosn(i * 1.6 + 0.8) * 0.13, 0, 1, 0.6, 1), 'flBranca'); for (const s of [-1, 1]) q(I(0.02), mat4(s * 0.036, 0.19, 0.085), 'preto')(B(0.05, 0.05, 0.09), mat4(s * 0.055, 0.03, 0.02), 'taboa'); q(B(0.13, 0.13, 0.07), mat4(0, 0.15, -0.11), 'flVermelha')(B(0.07, 0.05, 0.02), mat4(0, 0.13, -0.15), 'lanterna'); return juntar(q.L); };   // de mochila
  const LUZ = (() => { const q = pilha(() => 4); q(I(0.12, 1), mat4(0, 0, -0.05, 0, 1, 0.95, 1.3), 'lanterna')(I(0.075, 1), mat4(0, 0.03, 0.12), 'escuro')(B(0.13, 0.1, 0.05), mat4(0.15, -0.13, 0), 'taboa')(B(0.05, 0.02, 0.03), mat4(0.15, -0.07, 0), 'escuro')(B(0.05, 0.05, 0.02), mat4(0, -0.04, 0.17), 'flVermelha'); for (const s of [-1, 1]) q(B(0.2, 0.012, 0.11), mat4(s * 0.14, 0.12, -0.02, s * 0.3, 1, 1, 1, 0, s * 0.5), 'flBranca')(I(0.024), mat4(s * 0.04, 0.055, 0.185), 'flBranca')(B(0.012, 0.09, 0.012), mat4(s * 0.035, 0.12, 0.13, 0, 1, 1, 1, 0, -s * 0.4), 'escuro'); return juntar(q.L); })();   // gravata e maleta
  const DES = {
    faisca: (q) => { q(I(0.085, 1), mat4(-0.17, 0.98, 0.075, 0, 1, 1, 0.35), 'lanterna'); for (let k = 0; k < 8; k++) q(B(0.02, 0.05, 0.012), mat4(-0.17 + sen(k * 0.785) * 0.14, 0.98 + cosn(k * 0.785) * 0.14, 0.066, 0, 1, 1, 1, 0, -k * 0.785), 'lanterna'); for (let k = 0; k < 3; k++) q(B(0.14 - k * 0.03, 0.025, 0.012), mat4(0.2, 1.06 - k * 0.08, 0.066), 'escuro'); },
    amarelinha: (q) => { [[-0.28, 0.93], [-0.12, 1.05], [0.04, 0.93], [0.2, 1.05]].forEach(([x, y], k) => q(C(0.075, 0.075, 0.015, 8), mat4(x, y, 0.068, 0, 1, 1, 1, PI / 2), k === 3 ? 'flRosa' : 'junco')); },
    meias: (q) => { q(B(0.7, 0.015, 0.02), mat4(0, 1.13, 0.07), 'escuro'); [['flVermelha', -0.22], ['gota', 0.02], ['flRosa', 0.24]].forEach(([c, x]) => q(B(0.07, 0.16, 0.02), mat4(x, 1.03, 0.07), c)(B(0.12, 0.06, 0.02), mat4(x + 0.025, 0.93, 0.07), c)(B(0.02, 0.05, 0.03), mat4(x, 1.12, 0.075), 'palha')); },
  };
  const professora = (reg) => { const q = pilha(reg); q(C(0.17, 0.26, 0.72, 8), mat4(0, 0.34, 0), 'flBranca')(new THREE.SphereGeometry(0.56, 10, 5, 0, 7, 0, PI / 2), mat4(0, 0.68, 0, 0, 1, 0.75, 1), 'chapeu')(C(0.56, 0.42, 0.06, 10), mat4(0, 0.67, 0), 'palha')(I(0.17, 1), mat4(0, 1.12, -0.04), 'chapeu'); for (let k = 0; k < 6; k++) q(I(0.08), mat4(sen(k * 1.05) * 0.4, 0.93, cosn(k * 1.05) * 0.4, 0, 1, 0.6, 1), 'flBranca');
    for (const s of [-1, 1]) { q(new THREE.TorusGeometry(0.075, 0.016, 4, 8), mat4(s * 0.09, 0.47, 0.215), 'escuro')(I(0.028), mat4(s * 0.09, 0.465, 0.21), 'preto')(B(0.1, 0.022, 0.02), mat4(s * 0.09, 0.575, 0.2, 0, 1, 1, 1, 0, -s * 0.25), 'taboa'); } q(B(0.05, 0.016, 0.02), mat4(0, 0.48, 0.235), 'escuro')(B(0.07, 0.02, 0.02), mat4(0, 0.33, 0.235), 'flVermelha')(C(0.014, 0.02, 0.62, 5), mat4(0.4, 0.46, 0.16, 0, 1, 1, 1, 0.3, -0.55), 'taboa')(B(0.36, 0.26, 0.03), mat4(-0.62, 0.5, 0.05, 0.3), 'noiteFolha')(B(0.4, 0.3, 0.02), mat4(-0.62, 0.5, 0.035, 0.3), 'taboa')(C(0.02, 0.025, 0.42, 5), mat4(-0.62, 0.16, 0.03), 'taboa'); for (let k = 0; k < 3; k++) q(B(0.2 - k * 0.05, 0.02, 0.01), mat4(-0.62, 0.57 - k * 0.07, 0.072, 0.3), 'flBranca'); return juntar(q.L); };
  const ESTRELA = (() => { const q = pilha(() => 4); estrela(q, 0, 0, 0, 1.3, 'lanterna'); return juntar(q.L); })();

  // ── o que fica no mapa: a placa (ou a professora) e a estrela de quem já venceu ──
  const lista = BRINCADEIRAS.map((b) => { const y = alt(b.x, b.z), prof = b.id === 'recreio'; por(b.zona, prof ? professora(regDe(b.zona)) : placa(regDe(b.zona), DES[b.id]), b.x, y, b.z, b.ry, b.zona === 'pantano' ? 24 : 46); solido(b.zona, b.x, b.z, prof ? 0.3 : 0.12, y - 0.3, y + 1.2, prof ? 'cogumelo' : 'placa'); const e = por(b.zona, ESTRELA, b.x, y + 1.55, b.z, b.ry, b.zona === 'pantano' ? 20 : 40); e.some = true; return { ...b, y, e }; });
  const pega = (id) => lista.find((b) => b.id === id), some = (o, v = true) => { o.some = v; if (v) o.m.visible = false; }, leva = (o, x, y, z, ry) => { o.x = x; o.z = z; o.m.position.set(x, y, z); if (ry !== undefined) o.m.rotation.y = ry; };
  const luz = por('bosque', LUZ, 400, 0, 0, 0, 40), alunos = [0, 1, 2, 3, 4].map((k) => ({ k, o: por('bosque', aluno(k), 400, 0, 0, 0, 30) }));
  const meias = [['flVermelha', 'flBranca'], ['gota', 'lanterna'], ['flRosa', 'lilas'], ['junco', 'escuro'], ['lanterna', 'flVermelha']].map((c, k) => ({ k, o: por('pantano', meia(...c), PX, 0, 0, 0, 30) }));
  const NIVEL_FOLHA = PANTANO.nivel + 0.05;   // a mesma altura das vitórias-régias do mapa (pantano.js)
  const REG = () => 4, folhas = FOLHAS.map(([u, v], k) => { const m = malhaVitoria(0.72, k === 7 ? 1 : 0, k % 3, { reg: REG, clareira: true }), l = { x: PX + u, z: v, y: NIVEL_FOLHA, r: 0.72, visivel: false, peso: 0, sobe: 0 }; m.position.set(l.x, l.y, l.z); m.rotation.y = k * 1.9; m.visible = false; K.cenas.pantano.add(m); l.m = m; K.quando('pantano', () => K.pantano.lirios.push(l)); return l; });
  for (const q of [luz, ...alunos.map((a) => a.o), ...meias.map((a) => a.o)]) some(q);

  const D = (x, z) => Math.hypot(x - sapo.x, z - sapo.z), ponto = (x, y, z, cor, vy = 0.3, tam = 2) => K.emitir({ x, y, z, vx: 0, vy, vz: 0, grav: 0, vida: 0.7, cores: [cor], tam });
  const livre = (x, z) => { const u = x - PX; return Math.hypot(u - VARAL.u, z - VARAL.v) < VARAL.r && lamaPantano(u, z) > 0.4 && canalPantano(u, z).d > 0.4 && !K.cols.pantano.bate(x, z, 0.22, alt(x, z), 0.12, 0.5); };
  const conta = () => { J.n++; som.notaPedra(NOTAS[Math.min(7, J.n - 1 + (8 - J.b.n))]); K.vibrar(12); };

  // ── as regras de cada uma: arruma() no começo, passo() a cada quadro, some() no fim ──
  const REGRAS = {
    faisca: { arruma() { const [u, v] = ROTA[0]; J.p = { x: J.b.x, y: J.b.y + 1.5, z: J.b.z }; J.alvo = [400 + u, v]; some(luz, false); },
      passo(dt, fala) { const p = J.p, [x, z] = J.alvo, y = alt(x, z) + 0.8 + 0.12 * sen(est.t * 5), d = Math.hypot(x - p.x, z - p.z), f = d > 0.01 ? Math.min(1, dt * 9.5 / d) : 1; p.x += (x - p.x) * f; p.z += (z - p.z) * f; p.y += (y + Math.min(1.2, d * 0.25) - p.y) * Math.min(1, dt * 6); const perto = d < 0.4;
        leva(luz, p.x, p.y, p.z, perto ? Math.atan2(sapo.x - p.x, sapo.z - p.z) : Math.atan2(x - p.x, z - p.z)); luz.m.rotation.z = 0.25 * sen(est.t * 23); if ((J.pinga -= dt) <= 0) { J.pinga = 0.07; ponto(p.x, p.y - 0.1, p.z, perto ? 10 : 9, -0.25, 2); if (perto) for (const s of [0, 2.1, 4.2]) ponto(x + sen(est.t * 3 + s) * 0.7, y - 0.65, z + cosn(est.t * 3 + s) * 0.7, 10, 0.5); }
        if (perto) fala(p.x, p.y + 0.45, p.z, ['( DEPRESSA! )', '( É POR AQUI? )', '( EU ACHO QUE SIM! )', '( QUE HORAS SÃO? )'][J.n % 4]); if (perto && D(x, z) < 1.25 && Math.abs(sapo.y - alt(x, z)) < 2) { conta(); brilhos(p.x, p.y, p.z, [10, 9, 7], 12); if (J.n < J.b.n) J.alvo = [400 + ROTA[J.n][0], ROTA[J.n][1]]; } }, limpa() { some(luz); } },
    recreio: { arruma() { const g = J.vez * 3; J.rastro = []; J.fila = []; alunos.forEach((a, k) => { const [u, v] = TOCAS[(g + k) % TOCAS.length]; a.x = 400 + u; a.z = v; a.y = alt(a.x, a.z); a.fila = -1; a.sai = 0; a.salvo = false; some(a.o, false); leva(a.o, a.x, a.y - 0.17, a.z, k * 2); }); },
      passo(dt, fala) { const u = J.rastro[0]; if (!u || D(u.x, u.z) > 0.22) { J.rastro.unshift({ x: sapo.x, z: sapo.z }); if (J.rastro.length > 40) J.rastro.pop(); } const casa = D(J.b.x, J.b.z) < 2.1; let mais = null;
        for (const a of alunos) { const m = a.o.m; if (a.salvo) { a.sai += dt; m.position.y = a.y + 0.12 * Math.abs(sen(est.t * 6 + a.k)); m.rotation.z = 0; continue; }
          if (a.fila < 0) { const d = D(a.x, a.z); if (!mais || d < mais.d) mais = { a, d }; m.position.y = a.y - 0.17 + 0.03 * Math.max(0, sen(est.t * 2 + a.k)); m.rotation.z = 0.12 * sen(est.t * 26) * Math.max(0, sen(est.t * 2.2 + a.k)); if ((a.pinga = (a.pinga ?? 0) - dt) <= 0) { a.pinga = 0.7; ponto(a.x, a.y + 0.45, a.z, 14, 0.5); } if (d < 1.05 || a.ouviu) { a.ouviu = false; a.fila = J.fila.length; J.fila.push(a); a.sai = 0; conta0(a); } continue; }
          a.sai = Math.min(1, a.sai + dt * 2.5); const r = J.rastro[Math.min(J.rastro.length - 1, (a.fila + 1) * 3)] ?? a, dx = r.x - a.x, dz = r.z - a.z, d = Math.hypot(dx, dz), f = Math.min(1, dt * 7); a.x += dx * f; a.z += dz * f; const y = alt(a.x, a.z); if (d > 0.05) m.rotation.y = Math.atan2(dx, dz); leva(a.o, a.x, y + (d > 0.06 ? 0.1 * Math.abs(sen(est.t * 13 + a.k)) : 0) + (1 - a.sai) * a.sai * 2, a.z); m.rotation.z = d > 0.06 ? 0.14 * sen(est.t * 13 + a.k) : 0; }
        if (mais && mais.d < 9) fala(mais.a.x, mais.a.y + 0.6, mais.a.z, ['( HI HI! )', '( SOU SÓ UM COGUMELO )', '( ELE NÃO VIU... )', '( PSIU! )', '( NÃO RESPIRA! )'][mais.a.k]);
        if (casa && J.fila.length) { for (const a of J.fila) { a.salvo = true; const g = a.k * 0.62 - 1.25 + J.b.ry; a.x = J.b.x + sen(g) * 1.25; a.z = J.b.z + cosn(g) * 1.25; a.y = alt(a.x, a.z); leva(a.o, a.x, a.y, a.z, g + PI); brilhos(a.x, a.y + 0.3, a.z, [14, 7, 10], 6, 1); conta(); } J.fila = []; } else if (J.fila.length === J.b.n - J.n && (J.lembra ??= 1)) { J.lembra = 0; avisar('LEVE A FILINHA PARA A PROFESSORA', 2.2); } }, limpa(fica) { for (const a of alunos) if (!fica) some(a.o); } },
    amarelinha: { arruma() { J.ult = -1; J.agua = false; folhas.forEach((l) => { l.sobe = 0; l.tarde = 0; }); },
      passo(dt) { let em = -1; folhas.forEach((l, k) => { const quer = k === J.ult || (k > J.ult && k <= J.ult + 2); if (k < J.ult) l.tarde += dt; const alvo = quer || (k < J.ult && l.tarde < 0.7) ? 1 : 0; l.sobe += (alvo - l.sobe) * Math.min(1, dt * (alvo ? 5 : 3)); if (l.visivel && k > J.ult && sapo.estado !== 'ar' && !sapo.nadando && D(l.x, l.z) < l.r + 0.05 && Math.abs(sapo.y - l.y) < 0.3) em = k;
          if (k === J.ult + 1 && (l.pinga = (l.pinga ?? 0) - dt) <= 0) { l.pinga = 0.12; const a = est.t * 4; ponto(l.x + cosn(a) * l.r, l.y + 0.08, l.z + sen(a) * l.r, 10, 0.5); } });
        if (em >= 0) { while (J.ult < em) { J.ult++; folhas[J.ult].tarde = 0; conta(); } const l = folhas[em]; brilhos(l.x, l.y + 0.1, l.z, [11, 7, 14], 9, 1.2); } if (sapo.nadando && !J.agua && J.n) avisar(['TCHIBUM! NINGUÉM VIU', 'EU QUIS MERGULHAR', 'A FOLHA MEXEU. JURO'][J.quedas++ % 3], 1.6); J.agua = sapo.nadando; }, limpa() { for (const l of folhas) l.vai = true; } },
    meias: { arruma() { meias.forEach((m, k) => { const a = k * 1.257 + J.vez; let r = 3.4, x, z; do { x = PX + VARAL.u + sen(a) * r; z = VARAL.v + cosn(a) * r; r -= 0.4; } while (r > 0 && !livre(x, z)); Object.assign(m, { x, z, a, t: k * 0.13, pego: false, p: 0 }); some(m.o, false); }); },
      passo(dt, fala) { let mais = null; for (const m of meias) { if (m.pego) continue; const d = D(m.x, m.z), foge = d < 3.4; m.t += dt * (foge ? 3 : 1.2); if (!mais || d < mais.d) mais = { m, d }; const f = m.t % 1, ar = f < 0.7;   // pulinhos: 70% no ar, 30% pensando
            if (Math.floor(m.t) !== m.p) { m.p = Math.floor(m.t); let base = foge ? Math.atan2(m.x - sapo.x, m.z - sapo.z) + ((m.p + m.k) % 2 ? 0.75 : -0.75) : m.a + sen(m.p * 3.7 + m.k) * 1.4; for (let k = 0; k < 9; k++) { const a = base + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.6; if (livre(m.x + sen(a) * 0.9, m.z + cosn(a) * 0.9)) { base = a; break; } } m.a = base; }
            if (ar) { const v = (foge ? 5.6 : 1) * dt, x = m.x + sen(m.a) * v, z = m.z + cosn(m.a) * v; if (livre(x, z)) { m.x = x; m.z = z; } } const h = ar ? sen(f / 0.7 * PI) : 0; leva(m.o, m.x, alt(m.x, m.z) + h * (foge ? 0.42 : 0.22), m.z, m.a); m.o.m.scale.set(1 + (1 - h) * 0.12, 0.84 + h * 0.22, 1); m.o.m.rotation.x = foge ? 0.3 * h : 0;
            if (d < 0.72 && Math.abs(sapo.y - alt(m.x, m.z)) < 1.3) { m.pego = true; some(m.o); conta(); brilhos(m.x, alt(m.x, m.z) + 0.3, m.z, [8, 7, 11], 12); if (J.n < 5) avisar(['PEGUEI! QUE CHEIRO DE QUEIJO', 'MAIS UMA! ESTÁ MORNA', 'ESSA TEM UM FURO COM NOME', 'ESSA MORDEU'][J.n - 1], 1.4); } }
        if (mais && mais.d < 4) fala(mais.m.x, alt(mais.m.x, mais.m.z) + 0.85, mais.m.z, ['( CORRE! )', '( LAVAR NÃO! )', '( EU SOU LIVRE! )', '( SABÃO NUNCA MAIS! )', '( SEM CHULÉ! DIGO, SEM PÉ! )'][mais.m.k]); }, limpa() { for (const m of meias) some(m.o); } },
  };
  const conta0 = (a) => { som.mimica(); K.vibrar(10); brilhos(a.x, a.y + 0.3, a.z, [14, 7], 7, 1); };

  let vez = 0;
  function comeca(b) { J = { b, n: 0, t: 0, vez: vez++, quedas: 0, pinga: 0 }; REGRAS[b.id].arruma(); if (!est.brinc.viu.includes(b.id)) { est.brinc.viu.push(b.id); K.falar(b.oi); K.salvar(); } J.vale = false; est.brinca = null; }
  function acaba(como) {
    const { b, t } = J; REGRAS[b.id].limpa(como === 'venceu' && b.id === 'recreio'); J = null; est.brinca = null; if (como === 'venceu') {
      const r = venceu(est, b.id, t, kit.dia()); K.salvar(); som.presente(); K.vibrar([20, 30, 40]); brilhos(sapo.x, sapo.y + 0.8, sapo.z, [10, 7, 14, 12], 24, 2); if (b.id === 'recreio') depois(6, () => { if (!J) REGRAS.recreio.limpa(); });
      const s = `${String(r.recorde || r.primeira ? est.brinc.tempos[b.id] : Math.round(t * 10) / 10).replace('.', ',')} SEGUNDOS`; avisar(r.recorde ? `RECORDE! ${s}` : `CONSEGUI! ${s}`, 2.4); if (r.primeira) depois(1.2, () => K.falar(b.fim)); if (r.moedas) depois(r.primeira ? 1.4 : 1, () => K.ganharMoedas(r.moedas)); else depois(2.5, () => avisar('MOEDA DESTA, SÓ AMANHÃ. RECORDE, QUANDO QUISER', 2.4));
      if (r.todas) depois(4, () => { K.falar(['CARTEIRO: GANHEI AS QUATRO BRINCADEIRAS! ESTOU EXAUSTO DE TANTO DESCANSAR.']); K.ganharMoedas(r.todas); });
    } else if (como === 'tempo') { som.mimica(); avisar(b.perdeu, 2.6); } else avisar('A BRINCADEIRA FICA PARA DEPOIS', 1.8);
  }
  X.lista = lista; X.folhas = folhas; X.meias = meias; X.alunos = alunos; X.luz = luz; Object.defineProperty(X, 'agora', { get: () => J }); X.parar = () => { if (J) acaba('parou'); };
  X.vencidas = (z) => lista.filter((b) => (!z || b.zona === z) && est.brinc.tempos[b.id]).length; X.linhas = () => lista.map((b) => (est.brinc.tempos[b.id] ? `${b.nome}: ${String(est.brinc.tempos[b.id]).replace('.', ',')} SEGUNDOS` : est.brinc.viu.includes(b.id) ? b.nome + ': AINDA NÃO' : `? ? ? NO ${b.zona === 'bosque' ? 'BOSQUE' : 'PÂNTANO'}`));
  X.acoes = () => { for (const b of lista) if (b.zona === est.zona && D(b.x, b.z) < 2) return J ? (J.b === b && J.t > 3 && J.b.id !== 'recreio' ? [{ rot: 'PARAR', icone: 'mao', cor: 6, f: () => acaba('parou') }] : []) : [{ rot: b.nome, icone: 'estrela', cor: b.cor, f: () => comeca(b) }]; return []; };
  X.coaxo = () => { if (J?.b.id === 'recreio' && J.vale) for (const a of alunos) if (a.fila < 0 && !a.salvo && D(a.x, a.z) < K.raioCoaxo() + 1) a.ouviu = true; };
  X.passo = (dt, baloes) => {
    for (const b of lista) { b.e.some = !est.brinc.tempos[b.id]; if (!b.e.some) { b.e.m.rotation.y = b.ry + est.t * 1.2; b.e.m.position.y = b.y + 1.55 + 0.05 * sen(est.t * 2); } }
    if (est.zona === 'pantano') for (const l of folhas) { if (!(J?.b.id === 'amarelinha')) l.sobe += (0 - l.sobe) * Math.min(1, dt * 3); l.visivel = l.sobe > 0.6; l.peso *= Math.exp(-dt * 3); l.m.visible = l.sobe > 0.03; if (l.m.visible) { l.m.position.y = l.y - 0.015 - (1 - l.sobe) * 0.35 - l.peso * 0.045; l.m.rotation.z = l.peso * 0.06 * sen(est.t * 7 + l.x); l.m.scale.setScalar(0.4 + 0.6 * l.sobe); } }
    if (!J) return; if (est.dentro || est.zona !== J.b.zona || D(J.b.x, J.b.z) > 34) return acaba('parou'); if (est.falas.length || est.painel) return;
    if (!J.vale) { J.vale = true; avisar('VALENDO!', 1.2); som.presente(); }
    J.t += dt; REGRAS[J.b.id].passo(dt, (x, y, z, texto) => baloes.push({ x, y, z, texto, coaxo: true, idade: 1 })); if (J.n >= J.b.n) return acaba('venceu'); if (J.t >= J.b.tempo) return acaba('tempo');
    if (J.b.zona === 'pantano' && (J.abre = (J.abre ?? 0) - dt) <= 0) { J.abre = 2; const l = folhas[Math.min(7, J.n + 1)]; J.b.id === 'amarelinha' ? K.pantano.coaxo(l.x, l.z, 1) : K.pantano.coaxo(PX + VARAL.u, VARAL.v, 1); }   // a neblina dá licença
    est.brinca = { nome: J.b.nome, cor: J.b.cor, n: J.n, total: J.b.n, resta: J.b.tempo - J.t, tempo: J.b.tempo };
  };
  return X;
}
