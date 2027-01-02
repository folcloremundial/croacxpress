// Troféus (cofre-sapo/Mecânicas/Troféus.md): 40, em quatro níveis. Bronze e prata dizem o que fazer; ouro só dá uma dica; lenda é ? ? ? até acontecer.
// Quase todos são lidos do progresso que o jogo já guardava, então quem já fez recebe. Os que precisavam de conta nova usam est.trofeus.n.
// Nenhum dá moeda, selo ou força. Nível completo: a taça dele aparece na estante da casa.
// Guardado em est.trofeus: { ganhos: { id: dia }, n: { conta: quantas }, redes: [redes a que chegou dormindo], tacas: [níveis já anunciados] }
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { SALA } from './terreno.js';
import { CASAS, DEUS } from './mundo.js';
import { SEGREDOS } from './eventos.js';
import { PEIXES } from './pesca.js';
import { REDES_VALE } from './divertido.js';
import { MARCOS } from './marcos.js';
import { MORADIAS } from './catalogo.js';

export const NIVEIS = [{ nome: 'BRONZE', cor: 9, rodape: 'DIZEM O QUE FAZER' }, { nome: 'PRATA', cor: 7, rodape: 'DIZEM O QUE FAZER' }, { nome: 'OURO', cor: 10, rodape: 'SÓ UMA DICA' }, { nome: 'LENDA', cor: 12, rodape: 'NINGUÉM SABE' }, { nome: 'CÉU', cor: 14, rodape: 'NAS ILHAS DO CÉU, NO NINHO' }];
const LUGARES_SERRA = 16, SEGREDOS_SERRA = 6, FALESIA = ['falesia1', 'falesia2', 'falesia3'], SOBRA = 12, URGENTE = 32, RELAMPAGO = 50, GIGANTE = 150, REI = 20;
const tam = (o) => (Array.isArray(o) ? o.length : Object.keys(o ?? {}).length), sim = (f) => (e, s) => [f(e, s) ? 1 : 0, 1];
const n = (e, k) => e.trofeus.n[k] ?? 0, cartasDoVale = (e) => e.final ? CASAS.length : CASAS.filter((c) => c.entregue).length, segredosBrejo = (e) => SEGREDOS.filter((q) => e.segredos?.[q.id]).length;

/** [id, nome, o que fazer, (est, sapo) => [quanto, de quanto], dica (só no ouro)] */
const LISTAS = [
  [
    ['primeiro', 'PRIMEIRO SELO', 'ENTREGUE A SUA PRIMEIRA CARTA.', (e) => [Math.min(1, cartasDoVale(e)), 1]],
    ['vale', 'CARTEIRO DO VALE', 'ENTREGUE AS 5 CARTAS DO VALE.', (e) => [cartasDoVale(e), CASAS.length]],
    ['chuva', 'A CHUVA VOLTOU', 'TERMINE A HISTÓRIA DO VALE.', sim((e) => e.final)],
    ['bosque', 'AMIGO DOS VAGA-LUMES', 'TERMINE A HISTÓRIA DO BOSQUE.', sim((e) => e.c2?.fase === 'fim')],
    ['pantano', 'O PÂNTANO CANTA', 'TERMINE A HISTÓRIA DO PÂNTANO.', sim((e) => e.c3?.fase === 'fim')],
    ['serra', 'A SERRA EM PAZ', 'TERMINE A HISTÓRIA DA SERRA.', sim((e) => e.c4?.fase === 'fim')],
    ['barriga', 'BARRIGA CHEIA', 'COMA 50 INSETOS.', (e) => [n(e, 'inseto'), 50]],
    ['peixe', 'PEIXE NA LINHA', 'PESQUE O SEU PRIMEIRO PEIXE.', sim((e) => tam(e.album) > 0)],
    ['chef', 'CHEF DO BREJO', 'COZINHE O SEU PRIMEIRO PRATO.', sim((e) => e.stats?.pratos > 0)],
    ['banho', 'BANHO TOMADO', 'RELAXE NUMA BANHEIRA ATÉ O FIM.', sim((e) => n(e, 'banho') > 0)],
    ['rede', 'SONHO DE REDE', 'DURMA NUMA REDE ATÉ DESCANSAR.', sim((e) => n(e, 'rede') > 0 || e.stats?.sonambulo > 0)],
    ['estilo', 'ESTILO PRÓPRIO', 'USE UM CHAPÉU QUE NÃO SEJA O QUEPE.', sim((e, s) => s.chapeu && s.chapeu !== 'quepe' && s.chapeu !== 'torto')],
    ['pendurado', 'PENDURADO', 'AGARRE UMA ARGOLA DO CORREIO COM A LÍNGUA, NA SERRA.', sim((e) => e.c4?.argolas > 0)],
    ['alvo', 'NO ALVO', 'JOGUE UMA CARTA NUMA CAIXA DISTANTE, NA SERRA.', sim((e) => tam(e.c4?.caixas) > 0)],
  ], [
    ['medalha', 'MEDALHA NO PEITO', 'GANHE A MEDALHA DE PRATA NA CORRIDA DA SERRA.', sim((e) => e.c4?.corrida?.medalha >= 2)],
    ['entregas', 'ENTREGA COMPLETA', 'FAÇA AS 3 ENTREGAS ESPECIAIS DA SERRA.', (e) => [tam(e.c4?.entregas?.feitas), 3]],
    ['certeiro', 'CORREIO CERTEIRO', 'ACERTE AS 5 CAIXAS DISTANTES.', (e) => [tam(e.c4?.caixas), 5]],
    ['falesia', 'SEM TOCAR NO CHÃO', 'PENDURE NAS 3 ARGOLAS DA FALÉSIA DE UMA VEZ SÓ.', sim((e) => n(e, 'falesia') > 0)],
    ['album', 'ÁLBUM MOLHADO', 'PESQUE 8 ESPÉCIES DE PEIXE.', (e) => [Object.keys(PEIXES).filter((i) => e.album?.[i]).length, 8]],
    ['turista', 'TURISTA DO VALE', 'DESCUBRA OS 10 LUGARES DO VALE.', (e) => [MARCOS.filter((m) => e.lugares?.[m.id]).length, MARCOS.length]],
    ['mapa', 'MAPA DA SERRA', 'DESCUBRA OS 16 LUGARES DA SERRA.', (e) => [tam(e.c4?.lugares), LUGARES_SERRA]],
    ['recreio', 'HORA DO RECREIO', 'VENÇA AS 4 BRINCADEIRAS DO BOSQUE E DO PÂNTANO.', (e) => [tam(e.brinc?.tempos), 4]],
    ['perdida', 'ENTREGA PERDIDA', 'ACHE 10 SACOS DE CARTAS PERDIDAS.', (e) => [tam(e.sacos), 10]],
    ['plantao', 'CARTEIRO DE PLANTÃO', 'ENTREGUE 30 CARTAS.', (e) => [e.stats?.entregas ?? 0, 30]],
    ['mola', 'PERNA DE MOLA', 'CHEGUE AO PULO NÍVEL 5.', (e, s) => [s.nivelPulo ?? 1, 5]],
    ['armario', 'ARMÁRIO CHEIO', 'CONQUISTE 3 FANTASIAS COM MOEDAS.', (e) => [Object.values(e.skins ?? {}).filter((v) => v === 'moedas').length, 3]],
  ], [
    ['farejador', 'FAREJADOR DE CARTAS', 'ACHOU OS 20 SACOS DE CARTAS PERDIDAS.', (e) => [tam(e.sacos), 20], 'NADA SE PERDE NO BREJO. SÓ DEMORA.'],
    ['fundos', 'CAMINHO DOS FUNDOS', 'PEGOU O PRESENTE DOS 3 ATALHOS QUE QUEBRAM.', (e) => [Object.values(e.troncos ?? {}).filter((t) => t.g).length, 3], 'O ATALHO MAIS BONITO NEM SEMPRE AGUENTA O SEU PESO.'],
    ['mudo', 'SEM UMA PALAVRA', 'FEZ O TEATRO SILENCIOSO INTEIRO.', sim((e) => e.teatro?.fim), 'QUATRO CARTAZES NÃO DIZEM NADA. FAÇA IGUAL.'],
    ['pescador', 'CONVERSA DE PESCADOR', 'PESCOU UM PEIXE DE 1,5 M OU MAIS.', sim((e) => Object.values(e.album ?? {}).some((c) => c >= GIGANTE)), 'O MAIOR DELES CABE NA HISTÓRIA. NO BALDE, NÃO.'],
    ['dorminhoco', 'DORMINHOCO', 'CHEGOU DORMINDO A TODAS AS REDES DO VALE.', (e) => [REDES_VALE.filter((r) => e.trofeus.redes.includes(r[3])).length, REDES_VALE.length], 'DURMA AQUI. ACORDE ALI. NÃO PERGUNTE.'],
    ['xereta', 'CARTEIRO XERETA', 'ACHOU 12 SEGREDOS DO BREJO.', (e) => [segredosBrejo(e), 12], 'QUEM MEXE ONDE NÃO DEVE SABE DEMAIS.'],
    ['ouvido', 'OUVIDO DE ECO', 'ACHOU OS 6 SEGREDOS DA SERRA.', (e) => [tam(e.c4?.segredos), SEGREDOS_SERRA], 'A SERRA GUARDA SEIS COISAS. ELA NÃO VAI CONTAR QUAIS.'],
    ['maos', 'MÃOS DE NUVEM', 'VASINHO SEM TRINCA E PICOLÉ COM 12 S DE SOBRA.', (e) => [(n(e, 'inteiro') > 0 ? 1 : 0) + (e.c4?.entregas?.melhor <= URGENTE - SOBRA ? 1 : 0), 2], 'DESCER A MONTANHA É FÁCIL. DIFÍCIL É ELA NÃO PERCEBER.'],
    ['ouro', 'OURO DE VERDADE', 'GANHOU A MEDALHA DE OURO NA CORRIDA DA SERRA.', sim((e) => e.c4?.corrida?.medalha >= 3), 'O CAPITÃO AINDA ESTÁ ADMIRANDO A PAISAGEM.'],
  ], [
    ['rei', 'O REI DISFARÇADO', 'VISITOU O DEUS SAPO DE COROA, SEM DIZER NADA.', sim((e) => n(e, 'rei') > 0)],
    ['folego', 'TRÊS NUM FÔLEGO', 'FEZ AS 3 ENTREGAS ESPECIAIS SEGUIDAS, SEM FALHAR.', sim((e) => n(e, 'seguidas') > 0)],
    ['relampago', 'MAIS RÁPIDO QUE O ECO', 'TERMINOU A CORRIDA DA SERRA EM MENOS DE 50 S.', sim((e) => e.c4?.corrida?.melhores?.[0] < RELAMPAGO)],
    ['segredos', 'O BREJO NÃO TEM SEGREDOS', 'ACHOU TODOS OS SEGREDOS, DO BREJO E DA SERRA.', (e) => [segredosBrejo(e) + tam(e.c4?.segredos), SEGREDOS.length + SEGREDOS_SERRA]],
    ['lendario', 'CARTEIRO LENDÁRIO', 'GANHOU TODOS OS OUTROS TROFÉUS.', (e) => [TROFEUS.filter((t) => t.id !== 'lendario' && e.trofeus.ganhos[t.id]).length, TROFEUS.length - 1]],
  ],
];
export const TROFEUS = LISTAS.flatMap((L, nivel) => L.map(([id, nome, faz, conta, dica]) => ({ id, nivel, nome, faz, conta, dica })));

/** a aba CÉU: os seis das ilhas novas do Ninho das Nuvens (cap5-ceu.js). Ficam fora dos 40: não mudam o total, a estante nem o Carteiro Lendário */
const ceu = (e) => e.c5?.ceu ?? {}, circuitos = (e, m) => Object.values(ceu(e).circ ?? {}).filter((c) => c.vezes > 0 && c.medalha >= m).length;
export const TROFEUS_CEU = [
  ['ceuilhas', 'CÉU SEM FRONTEIRAS', 'VISITE AS 7 ILHAS NOVAS DO NINHO DAS NUVENS.', (e) => [tam(ceu(e).ilhas), 7]],
  ['ceucircuitos', 'ALUNO DO VENTO', 'COMPLETE OS 3 CIRCUITOS DE PLANAR.', (e) => [circuitos(e, 0), 3]],
  ['ceuouro', 'FOLHA DE OURO', 'GANHE OURO NOS 3 CIRCUITOS DE PLANAR.', (e) => [circuitos(e, 3), 3]],
  ['ceupostais', 'COLEÇÃO DO CÉU', 'ACHE OS 7 CARTÕES-POSTAIS DAS ILHAS NOVAS.', (e) => [tam(ceu(e).postais), 7]],
  ['ceufarol', 'LUZ PARA TODOS', 'ACENDA O FAROL DO CÉU, A 50 METROS DE ALTURA.', sim((e) => ceu(e).farol)],
  ['ceumergulho', 'DE UM VOO SÓ', 'PLANE DO FAROL ATÉ O MIRANTE SEM POUSAR.', sim((e) => ceu(e).mergulho)],
].map(([id, nome, faz, conta]) => ({ id, nivel: 4, nome, faz, conta }));
const TODOS = [...TROFEUS, ...TROFEUS_CEU];

/** lê do save só o que faz sentido; troféu que não existe mais some, os outros ficam */
export function carregarTrofeus(est, d) {
  const q = d?.trofeus ?? {}, num = (v) => Number.isFinite(v) && v > 0; est.trofeus = { ganhos: {}, n: {}, redes: [], tacas: [] };
  for (const t of TODOS) if (num(q.ganhos?.[t.id])) est.trofeus.ganhos[t.id] = Math.floor(q.ganhos[t.id]);
  for (const k of ['inseto', 'banho', 'rede', 'falesia', 'inteiro', 'rei', 'seguidas']) if (num(q.n?.[k])) est.trofeus.n[k] = Math.floor(q.n[k]);
  if (Array.isArray(q.redes)) est.trofeus.redes = REDES_VALE.map((r) => r[3]).filter((i) => q.redes.includes(i));
  if (Array.isArray(q.tacas)) est.trofeus.tacas = [0, 1, 2, 3].filter((i) => q.tacas.includes(i));
}

// ── a taça ── bronze lisa; prata com olhos de sapo; ouro com coroa; lenda azul. preso: a mesma, em pedra
const B = (...a) => new THREE.BoxGeometry(...a), Ci = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), Ic = (r) => new THREE.IcosahedronGeometry(r, 1);
export function taca(nivel, preso = false) {
  const L = [], q = (g, m, k) => L.push(peca(g, m, preso ? R.rocha : k, preso ? R.rocha : k)), c = [R.casco, R.rochedoClaro, R.flAmarela, R.brilho, R.papelRosa][nivel];
  q(B(0.8, 0.22, 0.8), mat4(0, 0.11, 0), R.madeira); q(B(0.62, 0.12, 0.62), mat4(0, 0.28, 0), R.tabua); q(Ci(0.1, 0.24, 0.12), mat4(0, 0.4, 0), c); q(Ci(0.075, 0.1, 0.26), mat4(0, 0.57, 0), c); q(Ic(0.12), mat4(0, 0.62, 0), c);
  q(Ci(0.34, 0.12, 0.26), mat4(0, 0.82, 0), c); q(Ci(0.42, 0.34, 0.34), mat4(0, 1.12, 0), c); q(Ci(0.46, 0.44, 0.07), mat4(0, 1.32, 0), c); for (const s of [-1, 1]) q(new THREE.TorusGeometry(0.2, 0.045, 6, 12), mat4(s * 0.47, 1.1, 0), c);
  // a carta com o lacre vermelho, na frente
  q(B(0.36, 0.24, 0.05), mat4(0, 1.1, 0.4), R.pinta); for (const s of [-1, 1]) q(B(0.2, 0.02, 0.02), mat4(s * 0.08, 1.15, 0.43, 0, 1, 1, 1, 0, s * 0.55), R.telhado); q(Ci(0.055, 0.055, 0.06, 8), mat4(0, 1.09, 0.42, 0, 1, 1, 1, Math.PI / 2), R.flVermelha);
  if (nivel === 4) { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q(B(0.42 - k * 0.07, 0.11, 0.07), mat4(s * (0.72 - k * 0.03), 1.36 - k * 0.12, -0.04, 0, 1, 1, 1, 0, s * (0.5 - k * 0.16)), R.nuvemViva); for (const [x, y, r] of [[0, 1.46, 0.24], [0.24, 1.4, 0.18], [-0.24, 1.4, 0.18]]) q(Ic(r), mat4(x, y, 0), R.nuvemViva); q(new THREE.ConeGeometry(0.1, 0.24, 5), mat4(0, 1.76, 0), R.lanterna); return juntar(L); }   // a do céu: asas, nuvenzinha e a luz do Farol
  if (nivel >= 1) for (const s of [-1, 1]) { q(Ic(0.12), mat4(s * 0.2, 1.42, 0.08), R.capimVivo); q(Ic(0.075), mat4(s * 0.2, 1.46, 0.17), R.pinta); q(B(0.03, 0.07, 0.03), mat4(s * 0.2, 1.46, 0.245), R.preto); }
  if (nivel >= 2) { q(Ci(0.2, 0.17, 0.1, 10), mat4(0, 1.56, -0.02), R.flVermelha); for (let k = 0; k < 5; k++) q(new THREE.ConeGeometry(0.055, 0.16, 5), mat4(Math.sin(k * 1.257) * 0.17, 1.68, Math.cos(k * 1.257) * 0.17 - 0.02), R.lanterna); }
  return juntar(L);
}
/** onde a estante fica: [x, altura da tábua, z, giro, vão] a partir do meio da sala. Na parede do fundo, de frente para quem entra; nas moradias que já têm
 *  enfeite ali (cogumelos, louça, planetas), na parede da direita, com as taças mais espaçadas e viradas para a câmera */
export const estanteDe = (moradia) => (MORADIAS[moradia]?.dentro.extra ? [SALA.w / 2 - 0.2, 1.5, -0.9, -Math.PI / 2, 0.85] : [-1.75, 1.6, -SALA.d / 2 + 0.2, 0, 0.7]);
function criarEstante(sala, material) {
  const g = new THREE.Group(), T = [null, null, null, null], X = { g, tacas: T }; let onde = null, tabua = null; sala.add(g);
  X.vai = (moradia) => {
    if (onde === moradia) return; onde = moradia; const [ex, ey, ez, giro, VAO] = estanteDe(moradia), L = [], q = (o, m, k) => L.push(peca(o, m, k, k)); g.position.set(SALA.x + ex, SALA.y + ey, SALA.z + ez); g.rotation.y = giro;
    q(B(VAO * 4 + 0.16, 0.07, 0.4), mat4(0, -0.035, 0), R.tabua); q(B(VAO * 4 + 0.16, 0.05, 0.05), mat4(0, -0.09, 0.15), R.madeira);
    for (const s of [-1, 1]) { q(B(0.07, 0.22, 0.3), mat4(s * VAO * 1.5, -0.17, -0.03), R.madeira); }
    for (let k = 0; k < 4; k++) q(B(0.2, 0.05, 0.03), mat4((k - 1.5) * VAO, -0.035, 0.21), [R.casco, R.rochedoClaro, R.flAmarela, R.brilho][k]);   // a plaquinha diz qual taça mora ali
    tabua?.geometry.dispose(); tabua?.removeFromParent(); tabua = new THREE.Mesh(juntar(L), material); g.add(tabua); T.forEach(poe);
  };
  const poe = (m, k) => { if (!m) return; const [, , , giro, VAO] = estanteDe(onde); m.position.set((k - 1.5) * VAO, 0, 0); m.rotation.y = giro ? 0.75 : 0; };
  X.mostra = (niveis) => { for (let k = 0; k < 4; k++) { const tem = niveis.includes(k); if (tem && !T[k]) { T[k] = new THREE.Mesh(taca(k), material); T[k].scale.setScalar(0.5); poe(T[k], k); g.add(T[k]); } if (T[k]) T[k].visible = tem; } };
  X.perto = (x, z) => { const [ex, , ez, giro] = estanteDe(onde); return giro ? Math.abs(z - ez) < 1.5 && x > ex - 1.7 : Math.abs(x - ex) < 1.4 && z < ez + 1.9; };
  X.vai(undefined); return X;
}

/** K: est, sapo, som, vibrar, avisar, salvar, sala, material, abrirPainel, ocupado() */
export function criarTrofeus(K) {
  const { est, sapo, som } = K, X = { lista: TROFEUS }, estante = criarEstante(K.sala, K.material); let fila = [], olha = 0, calmo = 0, primeira = true, quieto = 0, aba = 0;
  const G = () => est.trofeus, tem = (t) => !!G().ganhos[t.id], doNivel = (k) => TODOS.filter((t) => t.nivel === k), completos = () => [0, 1, 2, 3].filter((k) => doNivel(k).every(tem));
  let ar = [], seguidas = []; X.ganhos = () => TROFEUS.filter(tem).length; X.completos = completos; X.estante = estante; X.lista = TROFEUS; X.ceu = TROFEUS_CEU; X.tem = tem;

  // ── as contas novas ──
  X.conta = (k, q = 1) => { if (!est.teste) G().n[k] = n(est, k) + q; };
  X.rede = (id) => { if (!est.teste && !G().redes.includes(id)) G().redes.push(id); };
  /** Entregas Especiais: chegou (com quantas trincas) ou não deu certo; largar e recomeçar também quebram a sequência */
  X.entrega = (id, trincas) => { if (id === 'fragil' && !trincas) X.conta('inteiro'); if (seguidas.includes(id)) seguidas = []; seguidas.push(id); if (seguidas.length === 3) { X.conta('seguidas'); seguidas = []; } };
  X.falhou = () => { seguidas = []; };
  X.argola = (id) => { if (FALESIA.includes(id) && !ar.includes(id)) { ar.push(id); if (ar.length === 3) X.conta('falesia'); } };

  // ── conferir e avisar ── ganha na hora (e fica guardado); o aviso espera um momento calmo
  function conferir() {
    const novos = []; for (const t of TODOS) if (!tem(t)) { const [a, b] = t.conta(est, sapo); if (a >= b) { G().ganhos[t.id] = est.dia ?? 1; novos.push(t); } }
    const cheios = completos().filter((k) => !G().tacas.includes(k)); if (primeira && novos.length > 2) { fila.push({ varios: X.ganhos() }); G().tacas.push(...cheios); } else { fila.push(...novos.map((t) => ({ t }))); for (const k of cheios) { G().tacas.push(k); fila.push({ taca: k }); } }
    primeira = false; if (novos.length || cheios.length) { estante.mostra(completos()); K.salvar(); }
  }
  X.reler = () => { fila = []; primeira = true; estante.mostra(completos()); };
  X.passo = (dt) => {
    estante.vai(est.moradia);
    const c = est.trofeuNovo; if (c && (c.t += dt) > c.dur) est.trofeuNovo = null;
    if (est.teste || est.titulo) return;
    if (ar.length && (sapo.nadando || sapo.grudado || sapo.estado !== 'ar')) ar = [];
    // de coroa, parado e calado diante do Deus Sapo
    quieto = est.zona === 'vale' && !est.dentro && sapo.chapeu === 'coroa' && Math.hypot(DEUS.x - sapo.x, DEUS.z - sapo.z) < 6 && sapo.estado === 'chao' && Math.hypot(sapo.vx, sapo.vz) < 0.2 && !est.falas.length && !est.painel && !(est.ribbit && est.t - est.ribbit.t < 1) ? quieto + dt : 0; if (quieto > REI && !n(est, 'rei')) X.conta('rei');
    if ((olha -= dt) <= 0) { olha = 0.5; conferir(); }
    calmo = fila.length && !est.falas.length && !est.trans && !est.painel && !est.cartao && !est.aviso && !est.trofeuNovo && !K.ocupado() ? calmo + dt : 0; if (calmo < 0.8) return;
    calmo = 0; const q = fila.shift(); K.vibrar([20, 40, 30]);
    if (q.t) { som.trofeu(Math.min(3, q.t.nivel)); est.trofeuNovo = { nivel: q.t.nivel, titulo: `TROFÉU DE ${NIVEIS[q.t.nivel].nome}`.replace('DE LENDA', 'DE LENDA!').replace('DE CÉU', 'DO CÉU'), nome: q.t.nome, t: 0, dur: 3.6 }; if (!est.vistos.trofeu) { est.vistos.trofeu = true; fila.push({ dica: true }); } }
    else if (q.taca !== undefined) { som.trofeu(3); est.trofeuNovo = { nivel: q.taca, titulo: `NÍVEL ${NIVEIS[q.taca].nome} COMPLETO`, nome: 'A TAÇA ESTÁ NA ESTANTE DE CASA', t: 0, dur: 4.4 }; }
    else if (q.varios) { est.vistos.trofeu = true; som.trofeu(3); est.trofeuNovo = { nivel: 2, titulo: `VOCÊ JÁ TEM ${q.varios} TROFÉUS`, nome: 'VEJA NA PAUSA, EM TROFÉUS', t: 0, dur: 5 }; }
    else K.avisar('TODOS OS TROFÉUS FICAM NA PAUSA', 3);
  };

  // ── a tela ──
  const ficha = (t) => {
    const g = tem(t), [a, b] = t.conta(est, sapo), falta = b > 1 ? ` ${Math.min(a, b)} DE ${b}.` : '';
    return { id: `trofeu${t.nivel}${g ? '' : 'x'}`, trofeu: t.id, nome: g || t.nivel !== 3 ? t.nome : '? ? ?', ok: g, lado: g ? 'GANHO' : t.nivel === 3 ? '' : (t.nivel < 2 || t.nivel === 4) && b > 1 ? `${Math.min(a, b)}/${b}` : '-', detalhe: g ? t.faz : t.nivel < 2 || t.nivel === 4 ? t.faz + falta : t.nivel === 2 ? t.dica : 'ESTE NINGUÉM SABE COMO GANHAR.', geo: () => taca(t.nivel, !g) };
  };
  X.abrir = (daPausa = false) => {
    conferir(); const P = { titulo: `TROFÉUS ${X.ganhos()}/${TROFEUS.length} - CÉU ${TROFEUS_CEU.filter(tem).length}/${TROFEUS_CEU.length}`, semMoedas: true, daPausa, aba, montar: () => { P.niveis = NIVEIS.map((v, k) => ({ nome: v.nome, cor: v.cor, n: doNivel(k).filter(tem).length, de: doNivel(k).length })); P.rodape = NIVEIS[P.aba].rodape; return doNivel(P.aba).map(ficha); }, irPara: (k) => { aba = P.aba = k; P.sel = P.pag = 0; } };
    K.abrirPainel(P);
  };
  X.pertoDaEstante = () => est.dentro && !est.decorando && estante.perto(sapo.x - SALA.x, sapo.z - SALA.z);
  X.reler(); return X;
}
