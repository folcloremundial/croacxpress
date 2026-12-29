// O que há para achar andando à toa (cofre-sapo/Mecânicas/Densidade do mapa.md): 20 sacos de cartas perdidas, 7 curiosidades, o
// teatro silencioso (a missão secreta do Mímico) e o mural com um bilhete por dia. Tudo opcional; nada dá força, fôlego nem selo.
// Peso: cada coisa é uma malha pequena com o material do mundo, e só é desenhada quando o sapo está perto.
// K: est, sapo, som, vibrar, avisar, falar, salvar, ganharMoedas, emitir, altura, regiao, cenas {vale, bosque, pantano}, cols {…},
//    pantano, moradores, raioCoaxo(), abrirPainel, vestir(id), dentroDe, livre()
import { desenharAquario } from './peixes-arte.js';
import * as THREE from 'three';
import { materialMundo, R, css } from './material.js';
import { juntar, mat4, corte } from './geo.js';
import { geoSaco, pilha } from './saco.js';
import { COLINAS, PANTANO } from './terreno.js';
import { hojeDe, premiarMimico } from './economia.js';
import { criarBrincadeiras, carregarBrincadeiras } from './brincadeiras.js';
import { criarTroncos, carregarTroncos } from './troncos.js';
import { criarMalandros, carregarMalandros } from './malandros.js';

const PX = 800, PI = Math.PI, sen = Math.sin, cosn = Math.cos;
// ── sacos: [zona, jeito, x, z, bilhete de dentro] ──
// copa: em cima da folhagem, só o mega pulo chega. toco: num toco alto. riso: enterrado nas folhas, ri baixinho e só sai com
// um coaxo perto. bruma: no chão do Pântano, embaixo de um
// tufo de neblina que não sai sozinho (só o coaxo ou o sopro mostram, por 12 s)
export const SACOS = [
  ['vale', 'copa', -16.1, 44.9, 'PREZADO CARTEIRO: SUBI PRA VER A VISTA. NÃO SEI DESCER. ASSINADO: UM GATO.'],
  ['vale', 'copa', 61.2, 14.5, 'VENDO CASCO USADO. ÚNICO DONO. MOTIVO: ERA EU.'],
  ['vale', 'copa', -29.6, 10.6, 'QUERIDA NUVEM, VOCÊ SUMIU. FOI ALGO QUE EU CHOVI?'],
  ['vale', 'copa', -72.0, 6.0, 'RECIBO: UM OVO, DOIS OVOS, TRÊS PINTINHOS. ALGO DEU ERRADO.'],
  ['vale', 'copa', 32.3, -80.1, 'CONVITE PARA O CLUBE DOS ATRASADOS. A REUNIÃO FOI ONTEM.'],
  ['vale', 'riso', 45.5, 82.9, 'MANUAL DO BARCO, PÁGINA 1: PRIMEIRO, ACHE ÁGUA.'],
  ['vale', 'riso', -84, 62, 'ESTA CARTA FOI ESCRITA NO ESCURO. DESCULPE A LETRA. E O DESENHO DO MEU PÉ.'],
  ['vale', 'riso', 62, -78, 'AO CARTEIRO DO FUTURO: JÁ TINHA SEGUNDA-FEIRA NO MEU TEMPO TAMBÉM.'],
  ['vale', 'riso', -61, -55, 'PROCURA-SE UM GUARDA-CHUVA. TEM CABO VERDE E MEDO DE ÁGUA.'],
  ['bosque', 'toco', 384, 12, 'PARA A LUA: PODE ABAIXAR UM POUQUINHO A LUZ? OBRIGADO. OS MORCEGOS.'],
  ['bosque', 'toco', 418, 10, 'REUNIÃO DOS COGUMELOS. PAUTA: FICAR PARADO. APROVADO POR TODOS.'],
  ['bosque', 'riso', 378, -8, 'QUERIDO DIÁRIO: HOJE EU BRILHEI. ONTEM TAMBÉM. SOU VAGA-LUME, NÉ.'],
  ['bosque', 'riso', 420, -14, 'LISTA DE COMPRAS: TEIA, AGULHA, MAIS TEIA. NÃO ESQUECER: TEIA.'],
  ['bosque', 'riso', 403.2, 20.7, 'SE ACHAR UMA BOLOTA COM A MINHA MORDIDA, É MINHA. AS OUTRAS TAMBÉM.'],
  ['pantano', 'toco', 784.5, 6.5, 'AVISO: O DEGRAU DE CIMA FICA EM CIMA. A DIREÇÃO.'],
  ['pantano', 'toco', 814, -9, 'DAQUI DE CIMA DÁ PRA VER TUDO. MENTIRA. SÓ TEM NEBLINA.'],
  ['pantano', 'bruma', 777, -17, 'MÃE, CHEGUEI BEM NO PÂNTANO. EU ACHO. NÃO ESTOU ENXERGANDO.'],
  ['pantano', 'bruma', 780, 12, 'PERDI MEU OUTRO PÉ DE BOTA NA LAMA. SE ACHAR, ELE SE CHAMA CLÁUDIO.'],
  ['pantano', 'bruma', 807.6, 11.4, 'ENSAIO DO CORAL CANCELADO. NINGUÉM AVISOU. NINGUÉM CONSEGUIU.'],
  ['pantano', 'bruma', 815.5, 24, 'CARTA RÁPIDA, ENVIADA PELO TRONCO. DEMOROU SÓ DOIS INVERNOS.'],
].map(([zona, jeito, x, z, txt], i) => ({ i, zona, jeito, x, z, txt }));
const FOLHAGEM = [1, 1.3, 0.75, 0.9, 0.95];   // o pé pisa um pouco para dentro da copa: o saco fica por cima das folhas
export const PREMIO = { copa: 20, toco: 20, riso: 12, bruma: 15 }, PREMIO_ZONA = 30, PREMIO_DIA = 20, PREMIO_BIS = 60;
export const ZONAS = { vale: 'VALE', bosque: 'BOSQUE', pantano: 'PÂNTANO' };

// ── curiosidades: um detalhe bobo por canto. Quem não conhece a piada vê só um detalhe engraçado ──
// olha(n, est): o que acontece na enésima vez. [falas] ou string (vira aviso)
export const CURIOS = [
  { id: 'cuidado', zona: 'vale', x: -3.2, z: 73.5, ry: 2.6, rot: 'LER A PLACA', nome: 'CUIDADO: SAPO', olha: (n) => (n < 2 ? ['PLACA: CUIDADO: SAPO.', 'CARTEIRO: ONDE?!', 'CARTEIRO: ...AH.'] : ['CUIDADO: SAPO. (AGORA COM MEDO DE SI MESMO)', 'ALGUÉM DESENHOU UM BIGODE NO SAPO DA PLACA.', 'A PLACA CONTINUA CERTA.'][n % 3]) },
  { id: 'pedra', zona: 'vale', x: 33.7, z: 21.6, ry: 0, rot: 'ENCARAR', nome: 'A PEDRA QUE JULGA', olha: (n) => (n < 2 ? ['CARTEIRO: POR QUE ESSA PEDRA ESTÁ ME OLHANDO?', 'PEDRA: ...', 'CARTEIRO: TÁ BOM. EU VOU LAVAR AS MÃOS.'] : ['ELA SABE.', 'VOCÊ PISCOU PRIMEIRO. PEDRA 1, SAPO 0.', 'A PEDRA NÃO ESTÁ BRAVA. SÓ DECEPCIONADA.', 'EMPATE! ELA NÃO TEM PÁLPEBRA.'][n % 4]) },
  { id: 'aqui', zona: 'vale', x: 40, z: -44, ry: 0.4, rot: 'LER A PLACA', nome: 'VOCÊ ESTÁ AQUI', olha: (n) => (n < 2 ? ['PLACA: VOCÊ ESTÁ AQUI.', 'CARTEIRO: COMO ELA SABE?!'] : ['VOCÊ ESTÁ AQUI. DE NOVO.', 'VOCÊ ESTÁ AQUI. A PLACA TAMBÉM. FAÇAM COMPANHIA.', 'MAPA DO TESOURO: DÊ DEZ PASSOS. PRONTO, VOCÊ ANDOU.'][n % 3]) },
  { id: 'botao', zona: 'vale', x: 66, z: 40, ry: -1.2, rot: 'NÃO APERTAR', nome: 'O BOTÃO DE NÃO APERTAR', olha: (n) => (n === 1 ? ['PLACA: NÃO APERTE O BOTÃO.', 'CARTEIRO: EU NEM IA. MINHA MÃO QUE FOI.', 'PLACA: DIAS SEM APERTAR O BOTÃO: 0.'] : n === 10 ? ['PLACA: PARABÉNS. VOCÊ É O PIOR EM NÃO APERTAR.', 'CARTEIRO: EU NUNCA GANHEI NADA ANTES!'] : ['CLIC. NADA. TALVEZ LONGE DAQUI...', 'CLIC. A LUA MUDOU UM POUQUINHO DE LUGAR.', 'CLIC. EM ALGUM LUGAR, UM PATO ESPIRROU.', 'CLIC. DIAS SEM APERTAR: AINDA 0.'][n % 4]) },
  { id: 'senha', zona: 'bosque', x: 407.7, z: 8.6, ry: -0.6, rot: 'PEGAR SENHA', nome: 'REPARTIÇÃO DAS FORMIGAS', olha: (n) => (n < 2 ? ['FORMIGA: REPARTIÇÃO DAS FORMIGAS. PEGUE UMA SENHA.', 'CARTEIRO: 4.812. E QUAL ESTÃO CHAMANDO?', 'FORMIGA: 3.'] : `SENHA ${4811 + n}. CHAMANDO: ${Math.min(9, 2 + Math.floor(n / 3))}. ${['O GUICHÊ FOI ALMOÇAR.', 'FALTOU UMA CÓPIA DO FORMULÁRIO.', 'A FILA ANDOU! ERA O VENTO.'][n % 3]}`) },
  { id: 'fumaca', zona: 'pantano', x: 782.5, z: 10.5, ry: 0.7, rot: 'LER A PLACA', nome: 'SINAL DE FUMAÇA GRÁTIS', olha: (n) => (n < 2 ? ['PLACA: SINAL DE FUMAÇA GRÁTIS. SENHA: COF COF.', 'CARTEIRO: COF COF.', 'PLACA: SENHA INCORRETA.'] : ['SINAL FRACO. CHEGUE MAIS PERTO DA FOGUEIRA. NÃO TEM FOGUEIRA.', 'CONECTANDO... CONECTANDO... É SÓ NEBLINA.', 'COM TANTA NEBLINA, ESTÃO TODOS CONECTADOS.'][n % 3]) },
  { id: 'pato', zona: 'pantano', x: 795, z: 21.2, ry: 0.3, longe: 2.9, rot: 'FALAR COM O PATO', nome: 'O PATO QUE ESCUTA', olha: (n) => (n < 2 ? ['CARTEIRO: OI, PATO. EU ESTOU COM UM PROBLEMA. É QUE A CARTA ERA PRA...', 'CARTEIRO: AH! JÁ ENTENDI! OBRIGADO, PATO!', 'PATO: ...'] : ['O PATO ESCUTA. O PATO NÃO JULGA. A PEDRA, SIM.', 'QUÉ. (ELE DISSE QUE VAI FICAR TUDO BEM.)', 'VOCÊ EXPLICOU TUDO E ENTENDEU SOZINHO. O PATO COBRA NADA.'][n % 3]) },
];

// ── teatro silencioso: quatro cartazes sem palavras, um gesto em cada um; depois, a reverência no palco vazio ──
export const CARTAZES = [
  { id: 'palco', zona: 'vale', x: -6.4, z: 58.5, ry: 0.5 },
  { id: 'estatua', zona: 'vale', x: -28.2, z: 24.4, ry: 0.4, dica: ['CARTAZ: ( UM SAPO DESENHADO. ELE NÃO MEXE NEM UM DEDO. )', 'CARTEIRO: É SÓ... FICAR PARADO NO CÍRCULO?'] },
  { id: 'parede', zona: 'vale', x: -46.3, z: -14.2, ry: 0.9, dica: ['CARTAZ: ( UMA SETA DANDO A VOLTA NUMA CAIXA. NÃO TEM CAIXA. )', 'CARTEIRO: DAR A VOLTA NO QUE NÃO EXISTE. CERTO. NORMAL.'] },
  { id: 'corda', zona: 'bosque', x: 390.5, z: -10, ry: 0.7, dica: ['CARTAZ: ( UM SAPO PULANDO TRÊS VEZES. A CORDA É SÓ UM RISQUINHO. )', 'CARTEIRO: PULAR CORDA SEM CORDA? ASSIM NEM TROPEÇO.'] },
  { id: 'silencio', zona: 'pantano', x: 808.5, z: -10.8, ry: 0.2, dica: ['CARTAZ: ( UMA BOCA. UM VAZIO. UMA BOCA. UM VAZIO. UMA BOCA. )', 'CARTEIRO: COAXAR, ESPERAR... COAXAR, ESPERAR... E COAXAR.'] },
];
export const GESTOS = CARTAZES.slice(1).map((c) => c.id);
const FRENTE = 1.45, MARCA = 1.05;   // do cartaz ao meio do círculo de giz; raio do círculo

// ── bilhete do dia: um dia o saco fujão, no outro uma sugestão. Sem sequência, sem castigo, sem aviso para voltar ──
export const FUJAO = [[10, -40, 'PERTO DO RIACHO, NO BOSQUE DA CORUJA'], [-64, 34, 'NOS PÉS DO MIRANTE DO CARTEIRO'], [73.2, 8.7, 'NO CAMPO, PARA OS LADOS DA TARTARUGA'], [-35, 80, 'ENTRE O CORREIO E O ACAMPAMENTO']];
export const TAREFAS = [
  { id: 'mega', n: 5, nome: 'DIA DE VOAR BAIXO', txt: 'DÊ 5 MEGA PULOS DE CARGA CHEIA' }, { id: 'peixe', n: 2, nome: 'DIA DE PESCADOR', txt: 'PESQUE 2 PEIXES, DE QUALQUER TAMANHO' },
  { id: 'coaxo', n: 4, nome: 'DIA DE BOM DIA', txt: 'COAXE PERTO DE 4 MORADORES DIFERENTES' }, { id: 'nado', n: 20, nome: 'DIA DE MOLHO', txt: 'NADE POR 20 SEGUNDOS' },
  { id: 'curioso', n: 2, nome: 'DIA DE CURIOSO', txt: 'VEJA 2 COISAS ESTRANHAS PELO MAPA' }, { id: 'colina', n: 2, nome: 'DIA DE VISTA BONITA', txt: 'SUBA NO ALTO DE 2 COLINAS' },
  { id: 'rede', n: 1, nome: 'DIA DE PREGUIÇA', txt: 'COCHILE NUMA REDE' }, { id: 'inseto', n: 6, nome: 'DIA DE LANCHE', txt: 'COMA 6 INSETOS' },
];
const numeroDoDia = (d) => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5);
export function bilheteDe(dia) { const n = numeroDoDia(dia); return n % 2 ? { ...TAREFAS[((n - 1) / 2) % TAREFAS.length] } : { id: 'fujao', onde: (n / 2) % FUJAO.length, n: 1, nome: 'O SACO FUJÃO', txt: 'ELE SE ESCONDEU ' + FUJAO[(n / 2) % FUJAO.length][2] }; }
/** o bilhete de hoje no save. Relógio para trás não traz bilhete novo; também não castiga */
export function bilheteDoDia(est, hoje = hojeDe()) { const b = est.bilhete; if (!b || hoje > b.dia) est.bilhete = { dia: hoje, n: 0, ok: false }; return { ...bilheteDe(est.bilhete.dia), feito: est.bilhete }; }

/** lê a parte deste arquivo do save: o que vier torto vira "ainda não achou" */
export function carregarTesouros(est, d) {
  const lista = (v, max) => (Array.isArray(v) ? [...new Set(v.filter((i) => Number.isInteger(i) && i >= 0 && i < max))] : []);
  carregarBrincadeiras(est, d); carregarTroncos(est, d); carregarMalandros(est, d); est.sacos = lista(d.sacos, SACOS.length); est.zonasPagas = Array.isArray(d.zonasPagas) ? d.zonasPagas.filter((z) => ZONAS[z]) : []; est.curio = {}; for (const c of CURIOS) { const n = d.curio?.[c.id]; if (Number.isInteger(n) && n > 0) est.curio[c.id] = n; }
  est.teatro = { gestos: (Array.isArray(d.teatro?.gestos) ? d.teatro.gestos : []).filter((g, i, l) => GESTOS.includes(g) && l.indexOf(g) === i), fim: d.teatro?.fim === true };
  const b = d.bilhete; est.bilhete = /^\d{4}-\d\d-\d\d$/.test(b?.dia ?? '') ? { dia: b.dia, n: Math.max(0, Math.floor(+b.n) || 0), ok: b.ok === true, quem: Array.isArray(b.quem) ? b.quem.map(String).slice(0, 9) : [] } : null;
}
export const salvarTesouros = (est) => ({ sacos: est.sacos, zonasPagas: est.zonasPagas, curio: est.curio, teatro: est.teatro, bilhete: est.bilhete, brinc: est.brinc, troncos: est.troncos, malandro: est.malandro, lama: est.lama, cocos: est.cocos });

export function criarTesouros(K) {
  const { est, sapo, som, avisar } = K, T = {}, B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n) => new THREE.CylinderGeometry(a, b, h, n), I = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
  const mats = { vale: materialMundo(), bosque: null, pantano: materialMundo({ clareira: true }) }; mats.bosque = mats.vale;
  const regDe = (z) => (z === 'vale' ? K.regiao : () => 4);
  const coisas = [];   // { zona, x, z, m, ver }: tudo o que liga e desliga com a distância
  const por = (zona, geo, x, y, z, ry = 0, ver = 34) => { const m = new THREE.Mesh(geo, mats[zona]); m.position.set(x, y, z); m.rotation.y = ry; m.visible = false; K.cenas[zona].add(m); const o = { zona, x, z, m, ver, some: false }; coisas.push(o); return o; };
  const solido = (zona, x, z, r, base, topo, tipo) => K.cols[zona].adicionar({ x, z, r, base, topo, tipo });
  const brilhos = (x, y, z, cores, n = 14, v = 1.5) => { for (let k = 0; k < n; k++) { const a = k * 2.4; K.emitir({ x, y, z, vx: cosn(a) * v, vy: 1 + (k % 4) * 0.5, vz: sen(a) * v, grav: 4, vida: 0.9, cores, tam: 1 + (k % 2) }); } };

  // ── modelos ──
  const SACO = geoSaco('flVermelha'), SACO_OURO = geoSaco('lanterna'), SACO_ALTO = geoSaco('flVermelha', true);
  const MONTE = (() => { const q = pilha(() => 4); for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.09 + 0.03 * k; q(B(0.2, 0.025, 0.13), mat4(cosn(a) * r, 0.2 - r * 0.42, sen(a) * r, a, 1, 1, 1, 0.35, 0.3 * sen(k)), k % 3 ? 'folhaSeca' : 'copaSeca'); } q(I(0.2, 0), mat4(0, 0.04, 0, 0, 1.3, 0.8, 1.3), 'folhaSeca'); return juntar(q.L); })();
  const tocoAlto = (zona) => { const q = pilha(regDe(zona)), casca = zona === 'bosque' ? 'noiteTronco' : 'tronco', h = 2.85; q(new THREE.CylinderGeometry(0.62, 0.8, h + 0.4, 9, 3, true), mat4(0, h / 2 - 0.2, 0), casca); q.L.push(...corte(0.62, mat4(0, h, 0), { lados: 9, semente: 3, reg: regDe(zona) }));
    for (let k = 0; k < 5; k++) { const a = k * 1.257 + 0.3; q(new THREE.ConeGeometry(0.2, 0.9, 5), mat4(sen(a) * 0.82, 0.1, cosn(a) * 0.82, a, 1, 1, 1, 1.15), casca); } for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.6; q(new THREE.CylinderGeometry(0.3, 0.05, 0.1, 8), mat4(sen(a) * 0.75, 0.75 + k * 0.62, cosn(a) * 0.75, a), 'cogumelo'); }   // orelhas-de-pau
    q(C(0.05, 0.08, 0.5, 5), mat4(0.6, 1.9, 0.1, 0, 1, 1, 1, 0, -1), casca)(I(0.13), mat4(0.84, 2.05, 0.1), zona === 'bosque' ? 'noiteFolha' : 'musgo'); return juntar(q.L); };
  const placa = (reg, extra) => { const q = pilha(reg); q(C(0.045, 0.06, 1.0, 5), mat4(0, 0.45, 0), 'taboa')(B(0.86, 0.46, 0.06), mat4(0, 0.98, 0.03, 0, 1, 1, 1, 0, 0.04), 'cerca')(B(0.8, 0.03, 0.02), mat4(0, 0.83, 0.065, 0, 1, 1, 1, 0, 0.04), 'taboa'); for (const s of [-1, 1]) q(I(0.022), mat4(s * 0.37, 0.98 + s * 0.015, 0.066), 'escuro'); extra(q); return juntar(q.L); };
  const riscos = (q, l, y0 = 1.09) => l.forEach(([x, w, c = 'escuro'], k) => q(B(w, 0.035, 0.015), mat4(x, y0 - k * 0.09, 0.066), c));
  const MODELOS = {
    cuidado: (r) => placa(r, (q) => { q(B(0.7, 0.34, 0.012), mat4(0, 0.99, 0.062), 'lanterna'); q(I(0.1, 0), mat4(-0.24, 0.98, 0.07, 0, 1.2, 0.85, 0.25), 'junco'); for (const s of [-1, 1]) q(I(0.042), mat4(-0.24 + s * 0.065, 1.07, 0.075, 0, 1, 1, 0.5), 'junco')(I(0.018), mat4(-0.24 + s * 0.065, 1.075, 0.1), 'escuro'); q(B(0.07, 0.17, 0.015), mat4(0.2, 1.03, 0.068), 'flVermelha')(B(0.07, 0.06, 0.015), mat4(0.2, 0.89, 0.068), 'flVermelha'); }),
    aqui: (r) => placa(r, (q) => { q(B(0.6, 0.3, 0.012), mat4(0, 0.99, 0.064), 'flBranca'); riscos(q, [[-0.12, 0.26, 'junco'], [0.1, 0.3, 'gota'], [-0.05, 0.36, 'taboa']]); q(I(0.05), mat4(0.17, 1.02, 0.08, 0, 1, 1, 0.4), 'flVermelha')(new THREE.ConeGeometry(0.04, 0.09, 4), mat4(0.17, 0.95, 0.08, 0, 1, 1, 0.4, PI), 'flVermelha'); }),
    fumaca: (r) => placa(r, (q) => { [[0.07, 0], [0.13, 1], [0.19, 2]].forEach(([w, k]) => { for (const s of [-1, 1]) q(B(w, 0.03, 0.015), mat4(-0.2 + s * w * 0.42, 0.9 + k * 0.085, 0.066, 0, 1, 1, 1, 0, -s * 0.6), 'escuro'); }); q(I(0.03), mat4(-0.2, 0.86, 0.068), 'escuro'); riscos(q, [[0.17, 0.3], [0.13, 0.22], [0.17, 0.3]]); }),
    pedra: (r) => { const q = pilha(r); q(new THREE.DodecahedronGeometry(0.62, 0), mat4(0, 0.4, 0, 0.4, 1.05, 0.95, 0.9), 'matacao')(I(0.3), mat4(0.6, 0.08, 0.2, 1), 'matacaoPe')(I(0.2), mat4(-0.2, 0.93, -0.15, 0, 1.4, 0.4, 1.2), 'musgoPedra'); return juntar(q.L); },
    botao: (r) => { const q = pilha(r); q(new THREE.CylinderGeometry(0.34, 0.42, 0.5, 8, 1, true), mat4(0, 0.25, 0), 'tronco'); q.L.push(...corte(0.34, mat4(0, 0.5, 0), { lados: 8, semente: 5, reg: r })); q(C(0.2, 0.22, 0.05, 10), mat4(0, 0.54, 0), 'nuvemViva'); q(C(0.04, 0.05, 1.1, 5), mat4(0.75, 0.5, 0), 'taboa')(B(0.74, 0.4, 0.05), mat4(0.75, 1.0, 0.03, 0, 1, 1, 1, 0, -0.05), 'cerca'); for (const s of [-1, 1]) q(B(0.3, 0.05, 0.015), mat4(0.62, 1.0, 0.062, 0, 1, 1, 1, 0, s * 0.785), 'flVermelha'); q(C(0.07, 0.07, 0.02, 9), mat4(0.9, 1.0, 0.065, 0, 1, 1, 1, PI / 2), 'cogumelo'); return juntar(q.L); },
    senha: (r) => { const q = pilha(r); q(C(0.09, 0.13, 0.42, 7), mat4(0, 0.2, 0), 'lamela')(new THREE.SphereGeometry(0.36, 9, 4, 0, 7, 0, PI / 2), mat4(0, 0.38, 0, 0, 1, 0.7, 1), 'chapeu'); for (let k = 0; k < 5; k++) { const a = k * 1.3; q(I(0.055), mat4(sen(a) * 0.24, 0.55 - 0.02 * k, cosn(a) * 0.24, 0, 1, 0.5, 1), 'pinta'); }
      q(B(0.34, 0.16, 0.06), mat4(0, 0.2, 0.17), 'cerca')(B(0.2, 0.07, 0.02), mat4(0, 0.21, 0.205), 'escuro')(B(0.05, 0.045, 0.02), mat4(0.02, 0.21, 0.214), 'lanterna');   // guichê com o número 3 piscando
      for (let k = 0; k < 6; k++) { const x = sen(k * 0.7) * 0.08, z = 0.5 + k * 0.23; for (const [d, s] of [[-0.07, 0.05], [0, 0.036], [0.065, 0.045]]) q(I(s), mat4(x, 0.07, z - d, 0, 1, 0.9, 1.1), k === 3 ? 'lanterna' : 'cogumelo'); for (const s of [-1, 1]) q(B(0.13, 0.012, 0.012), mat4(x + s * 0.05, 0.05, z, 0, 1, 1, 1, 0, -s * 0.5), 'escuro'); if (k % 2) q(B(0.06, 0.08, 0.008), mat4(x, 0.17, z), 'flBranca'); } return juntar(q.L); },
    pato: (r) => { const q = pilha(r); q(I(0.22, 1), mat4(0, 0.12, 0, 0, 0.9, 0.7, 1.15), 'lanterna')(I(0.135, 1), mat4(0, 0.34, 0.13), 'lanterna')(new THREE.ConeGeometry(0.055, 0.11, 4), mat4(0, 0.32, 0.28, 0, 1.3, 1, 0.6, PI / 2), 'copaSeca')(new THREE.ConeGeometry(0.08, 0.14, 4), mat4(0, 0.2, -0.24, 0, 1, 1, 0.6, -0.9), 'lanterna'); for (const s of [-1, 1]) q(I(0.024), mat4(s * 0.085, 0.38, 0.225), 'preto')(I(0.1), mat4(s * 0.18, 0.15, -0.03, 0, 0.4, 0.7, 1.2), 'lanterna'); return juntar(q.L); },
  };
  // cartaz do teatro: moldura preta, papel branco e um desenho sem palavra nenhuma; no chão, um círculo de giz
  const boneco = (q, x, y, s = 1) => { q(I(0.075 * s, 0), mat4(x, y, 0.075, 0, 1.2, 0.8, 0.3), 'escuro'); for (const l of [-1, 1]) q(I(0.03 * s), mat4(x + l * 0.055 * s, y + 0.065 * s, 0.075, 0, 1, 1, 0.4), 'escuro')(B(0.025 * s, 0.075 * s, 0.012), mat4(x + l * 0.06 * s, y - 0.075 * s, 0.07, 0, 1, 1, 1, 0, l * 0.5), 'escuro'); };
  const DES = {
    palco: (q) => { for (const s of [-1, 1]) for (let k = 0; k < 3; k++) q(B(0.07, 0.5 - k * 0.09, 0.014), mat4(s * (0.24 - k * 0.075), 1.03 + k * 0.045, 0.066), k % 2 ? 'nuvemSeca' : 'escuro'); q(B(0.56, 0.05, 0.016), mat4(0, 1.28, 0.068), 'escuro')(I(0.045), mat4(0, 0.83, 0.075, 0, 1, 1, 0.4), 'flVermelha'); },
    estatua: (q) => { boneco(q, 0, 1.03, 1.5); q(B(0.3, 0.03, 0.014), mat4(0, 0.86, 0.066), 'escuro'); for (const s of [-1, 1]) q(B(0.02, 0.2, 0.014), mat4(s * 0.23, 1.04, 0.066), 'nuvemSeca'); },
    parede: (q) => { for (const [x, y, w, h] of [[0, 1.12, 0.2, 0.02], [0, 0.94, 0.2, 0.02], [-0.1, 1.03, 0.02, 0.2], [0.1, 1.03, 0.02, 0.2]]) q(B(w, h, 0.014), mat4(x, y, 0.066), 'nuvemSeca'); for (let k = 1; k < 9; k++) { const a = k * 0.7; q(B(0.05, 0.025, 0.014), mat4(sen(a) * 0.22, 1.03 + cosn(a) * 0.21, 0.066, 0, 1, 1, 1, 0, -a), 'escuro'); } q(new THREE.ConeGeometry(0.045, 0.08, 3), mat4(0.03, 1.25, 0.066, 0, 1, 1, 0.2, 0, -1.7), 'flVermelha'); },
    corda: (q) => { [[-0.18, 0.95], [0, 1.02], [0.18, 1.09]].forEach(([x, y]) => boneco(q, x, y, 0.8)); for (let k = 0; k < 7; k++) q(B(0.05, 0.02, 0.014), mat4(-0.21 + k * 0.07, 0.82 + (k % 2) * 0.012, 0.066), 'flVermelha'); },
    silencio: (q) => { for (let k = 0; k < 5; k++) k % 2 ? q(B(0.02, 0.02, 0.014), mat4(-0.2 + k * 0.1, 1.03, 0.066), 'nuvemSeca') : q(I(0.052), mat4(-0.2 + k * 0.1, 1.03, 0.07, 0, 1, 1.3, 0.3), 'escuro')(I(0.028), mat4(-0.2 + k * 0.1, 1.02, 0.085, 0, 1, 1, 0.3), 'flVermelha'); },
  };
  const geoCartaz = (id, reg) => { const q = pilha(reg); q(B(0.06, 1.35, 0.05), mat4(-0.24, 0.6, -0.02, 0, 1, 1, 1, 0.06), 'escuro')(B(0.06, 1.35, 0.05), mat4(0.24, 0.6, -0.02, 0, 1, 1, 1, 0.06), 'escuro')(B(0.72, 0.68, 0.05), mat4(0, 1.05, 0.02), 'escuro')(B(0.62, 0.58, 0.03), mat4(0, 1.05, 0.045), 'flBranca'); DES[id](q); return juntar(q.L); };
  const geoGiz = (() => { const q = pilha(() => 4); for (let k = 0; k < 18; k++) { const a = k * PI / 9; q(B(0.2, 0.02, 0.05), mat4(sen(a) * MARCA, 0.03, cosn(a) * MARCA, a), k % 2 ? 'nuvemViva' : 'flBranca'); } return juntar(q.L); })();

  // ── monta o mapa ──
  const alt = K.altura, ajusta = (geo, x, z) => { const y0 = alt(x, z), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + alt(x + p.getX(i), z + p.getZ(i)) - y0); return geo; };   // giz acompanha o relevo
  const lista = SACOS.map((s) => {
    let y = alt(s.x, s.z); if (s.jeito === 'toco') { por(s.zona, tocoAlto(s.zona), s.x, y, s.z, s.i, 60); solido(s.zona, s.x, s.z, 0.66, y - 0.5, y + 2.85, 'toco-alto'); y += 2.88; }
    if (s.jeito === 'copa') { const c = K.cols[s.zona].todos.find((q) => q.tipo === 'copa' && Math.hypot(q.x - s.x, q.z - s.z) < 0.2); if (!c) throw new Error('saco sem copa ' + s.i); y = c.topo; s.x = c.x; s.z = c.z; }
    const alto = s.jeito === 'copa' || s.jeito === 'toco', o = por(s.zona, alto ? SACO_ALTO : SACO, s.x, y + (s.jeito === 'copa' ? FOLHAGEM[s.i] : 0), s.z, s.i * 1.7, s.jeito === 'riso' ? 24 : 60), monte = s.jeito === 'riso' ? por(s.zona, MONTE, s.x, y, s.z, s.i, 24) : null; return { ...s, y, o, monte, pula: 0, chama: 2 + s.i % 4 };
  });
  const curios = CURIOS.map((c) => {
    const y = c.id === 'pato' ? PANTANO.nivel - 0.03 : alt(c.x, c.z), o = por(c.zona, MODELOS[c.id](regDe(c.zona)), c.x, y, c.z, c.ry), q = { ...c, y, o, t: -9 };
    if (c.id === 'pedra') { solido('vale', c.x, c.z, 0.6, y - 0.3, y + 0.92, 'pedra'); const p = pilha(K.regiao); for (const s of [-1, 1]) p(I(0.1, 1), mat4(s * 0.16, 0.55, 0.52, 0, 1, 0.8, 0.5), 'flBranca')(I(0.045), mat4(s * 0.15, 0.54, 0.575), 'preto')(B(0.22, 0.05, 0.07), mat4(s * 0.16, 0.66, 0.54, 0, 1, 1, 1, 0, s * 0.22), 'matacaoPe'); p(B(0.2, 0.03, 0.04), mat4(0, 0.35, 0.56), 'escuro'); q.olhos = por('vale', juntar(p.L), c.x, y, c.z); }
    else if (c.id === 'botao') { solido('vale', c.x, c.z, 0.38, y - 0.3, y + 0.52, 'toco'); q.tampa = por('vale', juntar(pilha(K.regiao)(C(0.15, 0.16, 0.1, 10), mat4(0, 0.6, 0), 'cogumelo').L), c.x, y, c.z); }
    else if (c.id === 'senha') solido('bosque', c.x, c.z, 0.2, y - 0.3, y + 0.62, 'cogumelo');
    else if (c.id !== 'pato') solido(c.zona, c.x, c.z, 0.12, y - 0.3, y + 1.2, 'placa');
    return q;
  });
  const cartazes = CARTAZES.map((c) => { const y = alt(c.x, c.z), mx = c.x + sen(c.ry) * FRENTE, mz = c.z + cosn(c.ry) * FRENTE; por(c.zona, geoCartaz(c.id, regDe(c.zona)), c.x, y, c.z, c.ry); solido(c.zona, c.x, c.z, 0.16, y - 0.3, y + 1.4, 'placa'); por(c.zona, ajusta(geoGiz.clone(), mx, mz), mx, alt(mx, mz), mz); return { ...c, y, mx, mz, my: alt(mx, mz) }; });
  const MURAL = { x: -21, z: 58, ry: 1.05 }; { const q = pilha(K.regiao), y = alt(MURAL.x, MURAL.z); for (const s of [-1, 1]) q(C(0.06, 0.08, 1.7, 6), mat4(s * 0.72, 0.75, 0), 'taboa'); q(B(1.5, 0.86, 0.07), mat4(0, 1.05, 0), 'madeira'); for (const s of [-1, 1]) q(B(0.95, 0.06, 0.42), mat4(s * 0.42, 1.68, 0, 0, 1, 1, 1, 0, -s * 0.35), 'telhado');
    q(B(0.34, 0.42, 0.02), mat4(-0.42, 1.08, 0.05, 0, 1, 1, 1, 0, 0.06), 'flBranca')(B(0.4, 0.3, 0.02), mat4(0.06, 1.16, 0.05, 0, 1, 1, 1, 0, -0.05), 'lanterna')(B(0.26, 0.34, 0.02), mat4(0.5, 1.02, 0.05, 0, 1, 1, 1, 0, 0.09), 'flRosa'); for (const [x, yy] of [[-0.42, 1.27], [0.06, 1.29], [0.5, 1.17]]) q(I(0.03), mat4(x, yy, 0.07), 'flVermelha'); for (let k = 0; k < 4; k++) q(B(0.22, 0.02, 0.01), mat4(-0.42, 1.18 - k * 0.07, 0.064, 0, 1, 1, 1, 0, 0.06), 'escuro');
    por('vale', juntar(q.L), MURAL.x, y, MURAL.z, MURAL.ry, 50); for (const s of [-1, 0, 1]) solido('vale', MURAL.x + cosn(MURAL.ry) * s * 0.6, MURAL.z - sen(MURAL.ry) * s * 0.6, 0.2, y - 0.3, y + 1.9, 'placa'); }
  const fujao = { o: por('vale', SACO_OURO, 0, 0, 0, 0, 24), monte: por('vale', MONTE, 0, 0, 0, 0, 24), pula: 0, chama: 3, jeito: 'riso', zona: 'vale', y: 0, x: 0, z: 0, i: -1 };

  // ── bilhete do dia ──
  let hojeT = 0; const vivo = () => est.fase !== 'tutorial' && !est.titulo;
  const bilhete = () => bilheteDoDia(est);
  function assentaFujao() { const b = bilhete(), tem = b.id === 'fujao' && !b.feito.ok, [x, z] = FUJAO[b.onde ?? 0]; for (const q of [fujao.o, fujao.monte]) { q.some = !tem; q.x = x; q.z = z; q.m.position.set(x, alt(x, z), z); } fujao.x = x; fujao.z = z; fujao.y = alt(x, z); fujao.vale = tem; if (tem) fujao.pula = 0; fujao.monte.some = !tem; }
  function conta(id, n = 1, quem = null) {
    if (!vivo()) return; const b = bilhete(), f = b.feito; if (b.id !== id || f.ok) return; if (quem !== null) { f.quem ??= []; if (f.quem.includes(quem)) return; f.quem.push(quem); }
    const a = Math.floor(f.n); f.n = Math.min(b.n, f.n + n); if (f.n >= b.n) { f.ok = true; K.salvar(); depois(1.4, () => { avisar(`BILHETE DO DIA: ${b.nome}. FEITO!`, 2.6); depois(2.2, () => K.ganharMoedas(PREMIO_DIA)); }); } else if (Math.floor(f.n) !== a && id !== 'nado') { avisar(`BILHETE DO DIA ${Math.floor(f.n)}/${b.n}`, 1.4); K.salvar(); }
  }
  const fila = [], depois = (t, f) => fila.push({ t, f });

  const X = T.brinc = criarBrincadeiras(K, { B, C, I, pilha, por, solido, placa, brilhos, alt, depois, regDe, dia: () => (bilhete(), est.bilhete.dia) }), W = T.troncos = criarTroncos(K, { B, C, I, pilha, por, solido, placa, brilhos, alt, depois, regDe }), M = T.malandros = criarMalandros(K, { B, C, I, pilha, por, solido, placa, brilhos, alt, regDe, dia: () => (bilhete(), est.bilhete.dia), SACO });

  // ── sacos ──
  const tem = (i) => est.sacos.includes(i); T.total = SACOS.length; T.achados = (z) => SACOS.filter((s) => tem(s.i) && (!z || s.zona === z)).length; T.daZona = (z) => SACOS.filter((s) => s.zona === z).length;
  function pegar(s) {
    if (s.i < 0) { fujao.vale = false; brilhos(s.x, s.y + 0.4, s.z, [10, 9, 7], 20); som.carta(); K.vibrar([15, 20, 30]); fujao.o.some = true; avisar('PEGUEI O FUJÃO!', 1.4); conta('fujao'); return; }
    if (tem(s.i)) return; est.sacos.push(s.i); s.o.some = true; s.o.m.visible = false; K.salvar(); som.carta(); K.vibrar([15, 20, 30]); brilhos(s.x, s.y + 0.4, s.z, [10, 7, 14, 12], 20);
    const n = T.achados(s.zona), t = T.daZona(s.zona), todos = est.sacos.length === SACOS.length; avisar(`SACO DE CARTAS PERDIDAS. ${ZONAS[s.zona]} ${n}/${t}`, 2.2); depois(0.5, () => K.falar(['CARTA PERDIDA: ' + s.txt])); depois(2.6, () => K.ganharMoedas(PREMIO[s.jeito]));
    if (n === t && !est.zonasPagas.includes(s.zona)) { est.zonasPagas.push(s.zona); depois(5, () => { K.falar(todos ? ['CHEFE DO CORREIO: OS 20 SACOS?! EU PERDI ISSO QUANDO AINDA TINHA CINTURA!', 'CHEFE DO CORREIO: DIGO... ALGUÉM PERDEU. NUNCA SABEREMOS QUEM.'] : [`CARTEIRO: TODOS OS SACOS DO ${ZONAS[s.zona]}! AGORA SÓ FALTA ENTREGAR. COM UNS ANOS DE ATRASO.`]); K.ganharMoedas(PREMIO_ZONA); }); }
  }
  const HIHI = ['( HI HI! )', '( SHHH! ELE VEM VINDO )', '( NÃO RI, NÃO RI... )', '( EU SOU SÓ UMAS FOLHAS )'], COF = ['( COF, COF! )', '( ALGUÉM AÍ? )'];
  function passoSaco(s, dt, baloes) {
    const d = Math.hypot(s.x - sapo.x, s.z - sapo.z), dy = s.y - sapo.y; if (d > 26) return; const enterrado = s.jeito === 'riso' && !s.fora, m = s.o.m;
    if (s.jeito === 'riso') { if (!s.fora) { s.o.some = true; s.monte.m.rotation.z = d < 6 ? 0.07 * sen(est.t * 17) * Math.max(0, sen(est.t * 1.6)) : 0; } else { s.pula = Math.min(1, s.pula + dt * 2.2); s.o.some = false; s.monte.some = true; m.position.y = s.y + sen(s.pula * PI) * 0.9; m.rotation.y += dt * 9 * (1 - s.pula); } }
    else m.rotation.y = s.i * 1.7 + 0.25 * sen(est.t * 0.9 + s.i);
    if (s.jeito === 'bruma') { if (K.pantano.soprado(s.x, s.z)) { if (!(s.limpo > 0)) { som.carta(); brilhos(s.x, s.y + 0.4, s.z, [7, 6, 10], 12, 1.8); } s.limpo = 12; } else s.limpo = Math.max(0, (s.limpo ?? 0) - dt); s.o.some = !s.limpo; if (s.o.some && d < 16 && (s.fumo = (s.fumo ?? 0) - dt) <= 0) { s.fumo = 0.16; const a = est.t * 2.4 + s.i; K.emitir({ x: s.x + cosn(a) * 0.3, y: s.y + 0.15 + 0.25 * ((est.t * 3) % 1), z: s.z + sen(a) * 0.3, vx: cosn(a) * 0.12, vy: 0.12, vz: sen(a) * 0.12, grav: 0, vida: 1.5, cores: [7, 6, 6], tam: 7 }); } }
    if ((s.chama -= dt) <= 0) { s.chama = 5 + (s.i + 2) % 3; if (s.jeito === 'copa' || s.jeito === 'toco') { s.chama = 1.5; for (let k = 0; k < 3; k++) K.emitir({ x: s.x + (k - 1) * 0.25, y: s.y + 0.55 + (k % 2) * 0.2, z: s.z, vx: 0, vy: 0.35, vz: 0, grav: 0, vida: 0.9, cores: [7, 10], tam: 2 }); } else if ((enterrado && d < 7) || (s.o.some && s.jeito === 'bruma' && d < 9)) { s.diz = est.t + 2.2; const l = enterrado ? HIHI : COF; s.frase = l[Math.floor(est.t) % l.length]; som.mimica(); } }
    if (s.diz > est.t && (enterrado || s.o.some)) baloes.push({ x: s.x, y: s.y + 0.75, z: s.z, texto: s.frase, coaxo: true, idade: 1 });
    if (enterrado || s.o.some || est.falas.length || (s.fora && s.pula < 1)) return; const alto = s.jeito === 'copa' || s.jeito === 'toco';
    if (d < (alto ? 1.0 : 0.8) && (alto ? sapo.estado !== 'ar' && Math.abs(dy) < 0.6 : Math.abs(dy) < 1)) pegar(s);
  }

  // ── teatro silencioso ──
  const G = { quem: null, t: 0, volta: 0, a: 0, pulos: [], coaxos: [] }, feito = (id) => est.teatro.gestos.includes(id); T.pistas = () => est.teatro.gestos.length;
  const naMarca = (c, r = MARCA) => Math.hypot(c.mx - sapo.x, c.mz - sapo.z) < r;
  function aplauso(x, y, z) { brilhos(x, y + 0.8, z, [7, 0, 6, 8], 26, 1.8); }
  function acertou(c) {
    est.teatro.gestos.push(c.id); G.quem = null; G.t = G.volta = 0; G.pulos = []; G.coaxos = []; K.salvar(); som.mimica(); som.presente(); K.vibrar([20, 40, 20]); aplauso(c.mx, c.my, c.mz); const n = T.pistas();
    avisar(`( APLAUSOS SEM SOM ) ${n}/${GESTOS.length}`, 2.4); depois(2.6, () => K.falar(n === GESTOS.length ? ['CARTAZ: ( O DESENHO MUDOU. AGORA É UM PALCO, PERTO DO CORREIO. A CORTINA ESTÁ ABERTA. )'] : [['CARTEIRO: TEM ALGUÉM BATENDO PALMA? NÃO ESTOU OUVINDO NADA. É ISSO QUE ME ASSUSTA.', 'CARTEIRO: SINTO QUE FUI MUITO BEM NUMA COISA QUE NÃO SEI O QUE É.', 'CARTEIRO: QUEM ESPALHOU ISSO PELO MAPA NÃO GOSTA MESMO DE FALAR.'][n - 1]]));
  }
  function passoGesto(dt) {
    const c = cartazes.find((q) => q.zona === est.zona && q.id !== 'palco' && !feito(q.id) && Math.hypot(q.mx - sapo.x, q.mz - sapo.z) < 3.2); if (G.quem !== c) { G.quem = c; G.t = G.volta = 0; G.pulos = []; G.coaxos = []; G.a = null; } if (!c || est.falas.length) return;
    const ponto = (x, y, z, cor = 7, vida = 0.4) => K.emitir({ x, y, z, vx: 0, vy: 0, vz: 0, grav: 0, vida, cores: [cor], tam: 2 });
    if (c.id === 'estatua') { const parado = naMarca(c) && sapo.estado === 'chao' && Math.hypot(sapo.vx, sapo.vz) < 0.12; const a = Math.floor(G.t); G.t = parado ? G.t + dt : 0; if (parado && Math.floor(G.t) > a) { som.toque(); for (let k = 0; k < 6; k++) { const q = (Math.floor(G.t) + k / 6) * 1.047; ponto(c.mx + sen(q) * MARCA, c.my + 0.15, c.mz + cosn(q) * MARCA, 10, 0.8); } } if (G.t >= 5) acertou(c); }
    else if (c.id === 'parede') {
      const dx = sapo.x - c.mx, dz = sapo.z - c.mz, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz); if (d < 0.55 || d > 2.8) { G.volta = 0; G.a = null; return; }
      if (G.a !== null) { let q = a - G.a; if (q > PI) q -= 2 * PI; if (q < -PI) q += 2 * PI; G.volta += q; } G.a = a; if (Math.abs(G.volta) > 0.5 && (G.t -= dt) <= 0) { G.t = 0.07; const u = (est.t * 3) % 4, l = 0.5, [x, z] = u < 1 ? [u * 2 - 1, -1] : u < 2 ? [1, (u - 1) * 2 - 1] : u < 3 ? [1 - (u - 2) * 2, 1] : [-1, 1 - (u - 3) * 2]; ponto(c.mx + x * l, c.my + 0.06, c.mz + z * l, 7, 1.2); ponto(c.mx + x * l, c.my + 1, c.mz + z * l, 7, 1.2); }
      if (Math.abs(G.volta) >= 2 * PI * 0.97) acertou(c);
    }
  }
  function terminar() {
    if (est.teatro.fim) return; const p = cartazes[0], bis = !!est.skins.mimico; est.teatro.fim = true; premiarMimico(est); K.salvar(); som.mimica(); aplauso(p.mx, p.my, p.mz); K.vibrar([30, 40, 60]);
    K.falar(['CARTAZ: ( A PLATEIA DE NINGUÉM FICA DE PÉ. SILÊNCIO TOTAL. É UM SUCESSO. )', 'CHEFE DO CORREIO: ...O QUE VOCÊ ESTÁ FAZENDO?', 'CARTEIRO: UMA REVERÊNCIA. É QUE EU ACABEI DE...', 'CHEFE DO CORREIO: PRA QUEM?', bis ? 'CARTAZ: ( BIS! CAEM MOEDAS DE LUGAR NENHUM. )' : 'CARTAZ: ( CAI UMA BOINA COM UMA FLOR. SERVE CERTINHO. )']);
    est.premioTeatro = bis ? 'bis' : 'skin';
  }
  // ── sinais do jogo ──
  T.coaxo = () => {
    if (!vivo() || est.dentro) return; X.coaxo(); W.coaxo(); M.coaxo(); const r = K.raioCoaxo() + 1.2;
    for (const s of [...lista, fujao]) if (s.zona === est.zona && s.jeito === 'riso' && !s.fora && (s.i < 0 ? fujao.vale : !tem(s.i)) && Math.hypot(s.x - sapo.x, s.z - sapo.z) < r) { s.fora = true; som.farfalhar(); K.vibrar(15); for (let k = 0; k < 14; k++) { const a = k * 2.4; K.emitir({ x: s.x, y: s.y + 0.2, z: s.z, vx: cosn(a) * 1.5, vy: 1.6 + (k % 3) * 0.5, vz: sen(a) * 1.5, grav: 4, vida: 0.9, cores: [[9, 4], [4, 2]][k % 2], tam: 2 }); } }
    if (est.zona === 'vale') for (const n of K.moradores.lista) if (n.fala && Math.hypot(n.x - sapo.x, n.z - sapo.z) < 5) conta('coaxo', 1, n.nome);
    const c = G.quem; if (c?.id === 'silencio' && naMarca(c, MARCA + 0.3)) { const u = G.coaxos[G.coaxos.length - 1]; if (u !== undefined && (est.t - u < 1.3 || est.t - u > 5)) G.coaxos = []; G.coaxos.push(est.t); K.emitir({ x: c.mx, y: c.my + 0.2, z: c.mz, vx: 0, vy: 0.8, vz: 0, grav: 0, vida: 1, cores: [7, 6], tam: 7 }); if (G.coaxos.length >= 3) acertou(c); }
  };
  T.evento = (ev) => {
    if (!vivo()) return; if (ev.tipo === 'mega' && ev.forca > 0.9) conta('mega');
    const c = G.quem; if (c?.id === 'corda' && ev.tipo === 'pouso') { if (!naMarca(c, MARCA + 0.25)) { G.pulos = []; return; } if (!ev.alto) return; G.pulos = [...G.pulos.filter((t) => est.t - t < 9), est.t]; som.toque(); for (let k = 0; k < 9; k++) K.emitir({ x: c.mx + (k - 4) * 0.22, y: c.my + 0.05 + 0.12 * Math.abs(k - 4), z: c.mz, vx: 0, vy: 0, vz: 0, grav: 0, vida: 0.5, cores: [8], tam: 2 }); if (G.pulos.length >= 3) acertou(c); }
  };
  T.inseto = () => conta('inseto'); let peixes = null, noAlto = 0;
  function olhar(c) { const n = est.curio[c.id] = (est.curio[c.id] ?? 0) + 1; c.t = est.t; const r = c.olha(n, est); if (c.id === 'pato') som.patinho(); else if (c.id === 'botao') { som.toque(); som.estala?.(); } else som.toque(); K.vibrar(10); if (Array.isArray(r)) K.falar(r); else avisar(r, 3); conta('curioso', 1, c.id); if (n === 1) depois(0.8, () => avisar(`COISA ESTRANHA ${Object.keys(est.curio).length}/${CURIOS.length}: ${c.nome}`, 2.4)); K.salvar(); }

  // ── mural ──
  // o cartão do treino com um cartãozinho por assunto: o bilhete de hoje (a cena do que fazer), os sacos de cada lugar (um envelope por
  // saco), os olhos das coisas estranhas e o cartaz sem palavras. Tocar num deles troca a pista escrita embaixo
  const PISTA = { vale: 'VALE: BANDEIRINHA NO ALTO DA ÁRVORE PEDE MEGA PULO. FOLHA QUE RI PEDE UM COAXO', bosque: 'BOSQUE: TOCO ALTO PEDE MEGA PULO. FOLHA QUE RI PEDE UM COAXO', pantano: 'PÂNTANO: TUFO DE NEBLINA TOSSINDO? COAXE OU SOPRE NELE', curio: 'PLACAS, PEDRAS, UM BOTÃO, UM PATO... NINGUÉM SABE QUEM PÔS LÁ' };
  T.abrirMural = () => { const P = { titulo: 'MURAL DO BREJO', uso: 'jogo', dica: null, montar: () => [{ id: null, nome: '', desenho: true }] };
    P.desenha = (g, W, H, zonas) => {
      const D = window.__papel, w = Math.min(W - 12, 470), h = Math.min(H - 12, 252), x0 = Math.round((W - w) / 2), y0 = Math.round((H - h) / 2), F = (c, x, y, a, b) => D.ret(g, x, y, Math.round(a), Math.round(b), c), t = est.t, S = (n, x, y, o) => D.quadro(g, n, x, y, o);
      D.cartao(g, x0, y0, w, h, P.titulo); const janela = (x, y, a, b, f) => { g.save(); g.beginPath(); g.rect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); g.clip(); f(); g.restore(); };
      const meio = (s, x, a, y, c) => D.centro(g, s, x + a / 2, y, c), alvo = (x, y, a, b, d) => zonas.push({ tipo: 'f', x, y, w: a, h: b, f: () => { P.dica = d; som.toque(); } });
      const X = x0 + 6, Y = y0 + 18, A = w - 12, base = y0 + h - 30, alt2 = base - Y, la = Math.round(A * 0.4), rx = X + la + 7, ra = A - la - 7;
      { // o bilhete de hoje: a cena mostra o que fazer
        const b = bilhete(), n = Math.floor(b.feito.n), fim = b.feito.ok; D.cartao(g, X, Y, la, alt2, 'BILHETE DE HOJE', { cor: fim ? 11 : 10, canto: b.n > 1 ? `${Math.min(n, b.n)}/${b.n}` : '' });
        const linhas = D.quebrar(b.txt, la - 14), yr = Y + alt2 - 32 - linhas.length * 8, jh = yr - Y - 14, cy = Y + 14 + Math.round((jh - 58) / 2), cx = X + la / 2, chao = cy + 45, u = (t * 0.3) % 1;
        janela(X + 1, Y + 14, la - 2, jh, () => { g.translate(Math.round(cx) - 59, cy);
          if (b.id === 'peixe') { g.translate(59 - Math.round(cx), -cy); desenharAquario(g, 'bagre', 'lagoa', X + 3, Y + 15, la - 6, jh - 3, t, !fim); }
          else if (b.id === 'mega') D.cena({ gesto: 'segurar' }, t); else if (b.id === 'coaxo') D.cena({ gesto: 'botao', botao: 'canto' }, t); else if (b.id === 'nado') D.cena({ gesto: 'nadar' }, t); else if (b.id === 'inseto') D.cena({ gesto: 'botao', botao: 'lingua' }, t);
          else if (b.id === 'curioso') { S('pedraolho', 59, 45); S(u < 0.4 ? 'anda' + Math.floor(t * 9) % 6 : 'lado0', 18 + Math.min(u, 0.4) * 90, 45); if (u > 0.5) D.texto(g, '?', 56, 12, 10, { e: 2, contorno: 0 }); }
          else if (b.id === 'colina') { S('colinas', 59, 45); const v = Math.min(1, u * 1.3), d = v < 0.3 ? 0 : v < 0.55 ? 10 : v < 0.8 ? 19 : 27; S(v < 1 ? 'pula1' : 'lado0', 16 + v * 72, 45 - d - (v < 1 ? Math.abs(Math.sin(v * 13)) * 5 : 0)); }
          else if (b.id === 'rede') { S('redes', 59, 45); S('agacha0', 59 + Math.sin(t * 1.6) * 2, 32); D.texto(g, 'Z', 74 + Math.sin(t * 2) * 2, 10 - (t * 6) % 10, 7, { contorno: 1 }); }
          else { S('campo', 59, 45); const v = u < 0.5, x = 30 + (v ? u * 2 : 2 - u * 2) * 54; S('sacoOuro', x + (v ? 27 : -27), 45 - Math.abs(Math.sin(t * 9)) * 6); S('anda' + Math.floor(t * 9) % 6, x - (v ? 4 : -4), 45, { esp: !v }); } });
        D.risco(g, X + 1, yr, la - 2); meio(b.nome, X, la, yr + 6, 10); linhas.forEach((s, k) => meio(s, X, la, yr + 15 + k * 8, 7)); const pe = Y + alt2 - 12;
        if (fim) { const s = 'FEITO! AMANHÃ TEM OUTRO', a = Math.min(la - 8, D.medir(s) + 10); D.bloco(g, X + Math.round((la - a) / 2), pe - 5, a, 13, 11); meio(s, X, la, pe - 2, 1); } else { const s = `VALE ${PREMIO_DIA}`, a = D.medir(s), x = Math.round(X + (la - a - 10) / 2); D.texto(g, s, x, pe, 6); D.moeda(g, x + a + 3, pe - 1, 10); }
        alvo(X, Y, la, alt2, fim ? 'HOJE JÁ FOI. PODE SÓ PASSEAR' : 'NÃO DEU HOJE? AMANHÃ PENDURO OUTRO. NÃO PERDE NADA'); }
      const ca = Math.floor((ra - 12) / 3), ch = Math.round((alt2 - 6) * 0.56), Y2 = Y + ch + 6, ch2 = alt2 - ch - 6;
      Object.entries(ZONAS).forEach(([z, nome], i) => { // sacos perdidos: o lugar no bloquinho dele e um envelope por saco
        const x = rx + i * (ca + 6), S2 = SACOS.filter((s) => s.zona === z), n = T.achados(z), porL = Math.max(2, Math.floor((ca - 4) / 13)), nl = Math.ceil(S2.length / porL), yr = Y + ch - nl * 10 - 4, tudo = n === S2.length;
        D.cartao(g, x, Y, ca, ch, nome, { cor: [8, 12, 11][i], letra: i ? 1 : 7, canto: tudo ? '' : `${n}/${S2.length}` }); if (tudo) D.texto(g, 'OK', x + ca - 11, Y + 4, 11);
        janela(x + 1, Y + 13, ca - 2, yr - Y - 13, () => { S('mini-' + z, x + ca / 2, Math.min(yr - 17, Y + 13 + Math.round((yr - Y - 13) / 2) + 18)); T.brinc.lista.filter((b) => b.zona === z).forEach((b, k) => { const c = est.brinc.tempos[b.id] ? 10 : 5, a = x + 4, q = Y + 16 + k * 7; F(c, a + 2, q, 1, 5); F(c, a, q + 1, 5, 2); F(c, a + 1, q + 3, 3, 1); F(c, a, q + 4, 1, 1); F(c, a + 4, q + 4, 1, 1); }); });
        D.risco(g, x + 1, yr, ca - 2); S2.forEach((s, k) => { const m = Math.min(porL, S2.length - Math.floor(k / porL) * porL), a = Math.round(x + ca / 2 - m * 13 / 2 + (k % porL) * 13) + 1, b = yr + 4 + Math.floor(k / porL) * 10; if (tem(s.i)) D.carta(g, a, b, 11, 7, 7); else { F(5, a, b, 11, 7); F(1, a + 1, b + 1, 9, 5); } });
        alvo(x, Y, ca, ch, PISTA[z]); });
      { const a = Math.round((ra - 6) * 0.54), n = Object.keys(est.curio).length; D.cartao(g, rx, Y2, a, ch2, 'COISAS ESTRANHAS', { cor: 14, canto: `${n}/${CURIOS.length}` }); const chao = Y2 + Math.round((ch2 + 14) / 2) + 14, pa = Math.floor(Math.min(a - 8, 112) / 7); // um olho por coisa, espiando do capim: aberto se já viu
        janela(rx + 1, Y2 + 13, a - 2, ch2 - 14, () => { S('campo', rx + a / 2, chao); CURIOS.forEach((c, k) => { const x = Math.round(rx + a / 2 - pa * 3.5 + pa * k + pa / 2), oy = chao - 9 - (k % 2) * 4, v = est.curio[c.id]; D.disco(g, x, oy, 6, 0, 5); if (v && Math.sin(t * 0.9 + k * 2) < 0.985) { D.disco(g, x, oy, 5, 7, 4); F(6, x - 3, oy + 3, 7, 1); const o = Math.round(Math.sin(t * 0.7 + k) * 2); F(0, x - 1 + o, oy - 2, 3, 5); F(7, x + o, oy - 2, 1, 1); } else { D.disco(g, x, oy, 5, v ? 11 : 3, 4); F(0, x - 4, oy + 1, 9, 1); } }); }); alvo(rx, Y2, a, ch2, PISTA.curio);
        const x = rx + a + 6, b = ra - a - 6, fim = est.teatro.fim, py = Y2 + Math.round((ch2 + 14) / 2) + 16; D.cartao(g, x, Y2, b, ch2, fim ? '( BRAVO )' : '( . . . )', { cor: 7, letra: 0 }); // o palco e as quatro caras do mímico
        janela(x + 1, Y2 + 13, b - 2, ch2 - 14, () => { S('palco', x + b / 2, py); GESTOS.forEach((id, k) => { const v = feito(id), m = Math.round(x + b / 2 + (k - 1.5) * 11), y = py - 18; F(v ? 6 : 5, m - 4, y - 4, 9, 9); F(v ? 7 : 1, m - 3, y - 3, 7, 7); if (v) { F(0, m - 2, y - 2, 1, 2); F(0, m + 2, y - 2, 1, 2); F(8, m - 1, y + 1, 3, 1); } }); }); alvo(x, Y2, b, ch2, fim ? '( SUCESSO DE NENHUM PÚBLICO )' : '( UM CARTAZ SEM PALAVRAS, PERTO DO CORREIO )'); }
      const wf = D.medir('FECHAR') + 16, fx = x0 + w - 6 - wf, fy = y0 + h - 21; D.risco(g, x0 + 1, fy - 4, w - 2); D.bloco(g, fx, fy, wf, 17, 6); D.texto(g, 'FECHAR', fx + 8, fy + 4, 1); zonas.push({ tipo: 'fechar', x: fx, y: fy - 1, w: wf, h: 19 });
      const d = D.quebrar(P.dica ?? 'SEM PRESSA. TOQUE NUM CARTÃO PARA LER UMA PISTA', fx - X - 10).slice(0, 2); d.forEach((s, k) => D.texto(g, s, X + 2, fy + (d.length > 1 ? 1 : 5) + k * 8, 7));
    }; K.abrirPainel(P); };
  /** botões do lugar: no máximo um por vez, e nunca por cima dos do Correio */
  T.acoes = () => {
    if (!vivo() || est.dentro || sapo.estado === 'ar') return []; const p = (x, z, r) => Math.hypot(x - sapo.x, z - sapo.z) < r; { const m = M.acoes(); if (m.length || M.correndo()) return m; const b = X.acoes(); if (b.length || X.agora) return b; const w = W.acoes(); if (w.length) return w; }
    if (est.zona === 'vale' && p(MURAL.x, MURAL.z, 2.2)) return [{ rot: 'MURAL DO DIA', icone: 'carta', cor: 10, f: T.abrirMural }];
    for (const c of cartazes) if (c.zona === est.zona && (p(c.x, c.z, 1.9) || naMarca(c))) { if (c.id !== 'palco') return feito(c.id) ? [] : [{ rot: 'OLHAR O CARTAZ', icone: 'mao', cor: 7, f: () => { som.mimica(); K.falar(c.dica); } }]; if (est.teatro.fim) return []; const n = T.pistas(); return [n === GESTOS.length ? { rot: 'FAZER REVERÊNCIA', icone: 'coracao', cor: 14, f: terminar } : { rot: 'OLHAR O CARTAZ', icone: 'mao', cor: 7, f: () => { som.mimica(); K.falar(['CARTAZ: ( UMA CORTINA FECHADA. NENHUMA PALAVRA. NEM O PREÇO. )', n ? `CARTEIRO: JÁ IMITEI ${n} DE ${GESTOS.length}. A CORTINA MEXEU UM POUQUINHO.` : 'CARTEIRO: DEVE TER MAIS CARTAZES POR AÍ. DOIS NO VALE, UM NO BOSQUE, UM NO PÂNTANO. ESTÁ DESENHADO NO CANTINHO.']); } }]; }
    for (const c of curios) if (c.zona === est.zona && p(c.x, c.z, c.longe ?? 1.8)) return [{ rot: c.rot, icone: c.id === 'pato' || c.id === 'botao' ? 'mao' : 'fala', cor: 12, f: () => olhar(c) }]; return [];
  };
  T.coisas = coisas; T.sacos = lista; T.fujao = fujao; T.cartazes = cartazes; T.curios = curios; T.mural = MURAL; T.bilhete = bilhete; T.conta = conta; T.olhar = olhar; T.novoDia = () => { fujao.fora = false; assentaFujao(); };
  T.reler = () => { W.reler(); M.reler(); for (const s of lista) { s.fora = false; s.pula = 0; s.limpo = 0; s.o.some = tem(s.i) || s.jeito === 'riso'; if (s.monte) s.monte.some = tem(s.i); } T.novoDia(); }; T.reler();
  /** a cada passo, depois dos balões do lugar */
  T.passo = (dt) => {
    if (est.titulo || est.zona === 'patio') return; const baloes = [], z = est.dentro ? null : est.zona;
    for (let i = fila.length - 1; i >= 0; i--) if ((fila[i].t -= dt) <= 0) { const [q] = fila.splice(i, 1); q.f(); }
    if ((hojeT -= dt) <= 0) { hojeT = 5; const d = est.bilhete?.dia; bilhete(); if (d !== est.bilhete.dia) T.novoDia(); }
    if (est.premioTeatro && !est.falas.length) { const p = est.premioTeatro; est.premioTeatro = null; if (p === 'bis') K.ganharMoedas(PREMIO_BIS); else { K.vestir('mimico'); depois(1.8, () => avisar('ROUPA NOVA: MÍMICO. ESTÁ NA COROA', 3)); } }
    if (z && vivo()) {
      for (const s of lista) if (s.zona === z && !tem(s.i)) passoSaco(s, dt, baloes); if (z === 'vale' && fujao.vale) passoSaco(fujao, dt, baloes); if (!X.agora) passoGesto(dt); X.passo(dt, baloes); W.passo(dt, baloes); M.passo(dt, baloes);
      if (sapo.nadando) conta('nado', dt); const n = est.stats.peixes ?? 0; if (peixes !== null && n > peixes) conta('peixe', n - peixes); peixes = n; if (K.cochilando()) conta('rede');
      if (z === 'vale' && (noAlto -= dt) <= 0) { noAlto = 0.5; COLINAS.forEach(([x, w], i) => { if (sapo.estado !== 'ar' && Math.hypot(x - sapo.x, w - sapo.z) < 3) conta('colina', 1, 'c' + i); }); }
      for (const c of curios) if (c.zona === z) { if (c.olhos) { const a = Math.atan2(sapo.x - c.x, sapo.z - c.z); let d = a - c.olhos.m.rotation.y; d = Math.atan2(sen(d), cosn(d)); c.olhos.m.rotation.y += d * Math.min(1, dt * 2.2); } if (c.tampa) c.tampa.m.position.y = c.y - 0.06 * Math.max(0, 1 - (est.t - c.t) * 3); if (c.id === 'pato') { c.o.m.position.y = c.y + 0.02 * sen(est.t * 1.6); c.o.m.rotation.set(0.05 * sen(est.t * 1.3), c.ry + 0.2 * sen(est.t * 0.5), 0.07 * sen(est.t * 1.9)); } }
      if (baloes.length) est.baloes = [...(est.baloes ?? []), ...baloes];
    }
    else { if (X.agora) X.parar(); if (est.dentro) M.fora(); }
    for (const o of coisas) o.m.visible = !o.some && o.zona === z && Math.hypot(o.x - sapo.x, o.z - sapo.z) < o.ver && !(z === 'pantano' && K.pantano.esconde(o.x, o.z, 0.6, sapo));
  };
  return T;
}
