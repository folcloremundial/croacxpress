// CroacXpress: o sapo carteiro explora o Vale do Brejo em terceira pessoa. História em ordem: entrega as cartas
// (mundo aberto) → os moradores contam a seca → a coruja conta a lenda do Deus Sapo → ele sobe a montanha e o convoca →
// o Deus pede três coisas (gotas, vaga-lumes do bosque, coral dos grilos) → a chuva volta e a água corre de verdade.
// Poderes: pulo alto, pulo de parede, subir em árvore, língua com mira para comer insetos (fome). Tela cheia, pixel grande.
import './idioma.js';   // reserva: só faz algo se o script da página não tiver chegado
import './veloz.js';   // antes de todos: troca duas contas do motor por outras iguais e mais leves
import { criarEntregas } from './entregas.js';
import { criarMato } from './mato.js';
import * as THREE from 'three';
import { vidaDoVale, coracoesDoSalvo } from './salvo.js';
import { guardar, ler, apagarTudo, conferirSalvo, aoGuardar } from './integridade.js';
import { RECUSAS, denunciar, saber, semTrapaca, temConta } from '../src/security/trato.js';
import { ALCANCE_LINGUA, ESCALANDO, LEVADO, NADANDO, PLANANDO, PROVA, confirmar } from '../src/security/julgamento.js';
import { criarNuvemDoCastigo } from './castigo.js';
import { espelhar, recuperar } from './espelho.js';
import { criarGuarda, selarRoupas, saveAntigoSuspeito } from '../src/security/antiCheat.js';
import { OFICIAL } from '../src/config/officialLinks.js';
import { criarPasse } from '../src/passe/passe.js';
import { criarVigia, autorizarTeleporte } from '../src/security/fisica.js';
import { criarAneis } from './aneis.js';
import { criarTela } from './tela.js';
import { criarControle } from './controle.js';
import { trocarPorTeclas } from './teclas.js';
import { altura, regiao, NASCER, LAGOA, NASCENTE, MEIO, LADO, SALA, PANTANO } from './terreno.js';
import { criarCasa, CASA_SAPO } from './casa.js';
import { criarAgua } from './agua.js';
import { criarMalhaAgua } from './aguaMalha.js';
import { chapeuFolha, NOME_FOLHA } from './chapeu-folha.js';
import { chapeuReal, NOME_REAL } from './chapeu-real.js';
import { juntarSoltos, juntarFolhas, aoDesenhar } from './juntos.js';
import { criarDeusSapo } from './deus-sapo.js';
import { criarMundo, CASAS, CORREIO, PRESENTE_COROA, DEUS, TRILHAS } from './mundo.js';
import { criarInsetos } from './insetos.js';
import { criarVila } from './vila.js';
import { criarMoradores } from './moradores.js';
import { VOZ } from './bichos.js';
import { criarEventos, SEGREDOS } from './eventos.js';
import { criarMemoria } from './memoria.js';
import { trocarVersao, ligarOffline, portal } from './offline.js';
import { avisarVersao } from './nova-versao.js';
import { criarValeAlto, carregarAlto, PREMIO } from './vale-alto.js';
import { FICHA_COPA, FICHA_NEBLINA, progressoDoBosque } from './altos-nomes.js';
import { adiado, criarLugar, criarDespensa } from './sob-demanda.js';
import { carregarParte, adiantarParte } from './partes.js';
import { buscar, pedirAntes, abrirGlb } from './rede-segura.js';
import { carregarBases } from './pantano-moradores.js';
import { carregarSerra } from './serra-moradores.js';
import { CHAPEUS_NOMES } from './chapeus.js';
import { criarVizinhos } from './vizinhos.js';
import { carregarViz } from './vizinhos-dados.js';
import { criarCapitulo4 } from './cap4.js';
import { criarTunelVale, TUNEL_VALE } from './tunel-vale.js';
import { criarPatio } from './patio.js';
import { criarMenu } from './menu.js';
import { criarPistas } from './pistas.js';
import { quantos, MISTERIOS, resolvido } from './pistas-dados.js';
import { rabisco, telaCarta, telaMapa, naDica, ladoDe } from './bussola.js';
import { MORADIAS, PLANADORES } from './catalogo.js';
import { usarFolha } from './folha.js';
import { carregarOpcoes, salvarOpcoes, TELAS } from './opcoes.js';
import { telaLeitura } from './legal.js';
import { criarTrava, telaTrava, pacotePara, preco, PACOTES, ESPECIAIS, DIRETO } from './trava.js';
import { FANTASIAS } from './fantasias.js';
import { criarRecibos } from '../src/loja/recibos.js';
import { criarAnuncios } from '../src/anuncios/adManager.js';
import { MOEDAS_DO_PASSE, PASSE_MOEDAS, SEM_ANUNCIOS, PASSE_LOJA } from '../src/config/loja.js';
import { saldo, pagar, temCasa, restam, usarRemessa, carregarEconomia, salvarEconomia, vestirCompras, somarPacote, SKINS, DE_MISSAO } from './economia.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { materialSapo } from './material.js';
import { carregarSapo } from './sapo.js';
import { criarObjetos } from './objetos.js';
import { criarParticulas } from './particulas.js';
import { criarUi, SETA_TOPO } from './ui.js';
import { criarBanho, RELAXA } from './banho.js';
import { criarDivertido } from './divertido.js';
import { carregarTrofeus, criarTrofeus } from './trofeus.js';
import { criarTesouros, carregarTesouros, salvarTesouros } from './tesouros.js';
import { criarRetorno, carregarRetorno, salvarRetorno } from './retorno.js';
import { GANHOU } from './retorno-dados.js';
import { criarCapitulo3 } from './cap3.js';
import { criarSom, VOZES } from './som.js';
import { uniformes, rgb3, materialMundo } from './material.js';
import { criarParceria, salaAberta, visitaGuardada, saveDaVisita, GESTOS } from '../src/parceria/parceria.js';
import { enfiar } from '../src/parceria/mundo.js';
import { temLigacao } from '../src/parceria/conexao.js';
import { criarGraficos, semEstilo, liberar, gpuFraca, nomeDaGpu, PERFIS, ESTILOS } from './graficos.js';
import { criarClima, CLIMAS, NOME_CLIMA } from './clima.js';
import * as metrica from './metrica.js';
await trocarVersao();
await window.__entrada?.espera;   // celular no navegador: o site aparece primeiro e o 3D só começa no toque em JOGAR AGORA (entrada.js)
await window.__idioma.espera; const quemControla = {}; trocarPorTeclas(() => quemControla.c?.toque === false); const { tr } = window.__idioma, corta = (s, n) => window.__idioma.pronto(tr(s).slice(0, n));   // em inglês, espera o dicionário (ingles.js); em português segue direto

const PASSO = 1 / 60;
let capitulosOffline = null;
const TESTES = typeof __PRODUCAO__ === 'undefined';   // construir.mjs tira do site tudo o que depende disto
const NINHO = true;   // capítulo 5: aberto para todos desde 25/12/2026
const depurar = TESTES && new URLSearchParams(location.search).get('debug') === '1';
const painel = document.getElementById('depurar'); if (depurar) painel.hidden = false;
const medeFps = !depurar && new URLSearchParams(location.search).get('fps') === '1'; if (medeFps) painel.hidden = false;   // ?fps=1, também no publicado: só mostra os quadros por segundo e o nível gráfico

const tela = criarTela(document.getElementById('tela'), document.getElementById('interface'));
const controle = quemControla.c = criarControle(tela);
const ui = criarUi(tela);
const som = criarSom();

const opc = carregarOpcoes();
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: tela.canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { window.__avisar?.('Este navegador não abriu o 3D (WebGL). Tente pelo Chrome ou Safari atualizado.'); throw e; }
renderer.setPixelRatio(1); renderer.debug.checkShaderErrors = depurar;   // publicado, não para o jogo para ler o relatório da placa a cada material novo
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(0x29adff, 1);
const camera = new THREE.PerspectiveCamera(55, 16 / 9, 0.1, 260);
let telaInicio = null;
function redimensionar(w, h) { renderer.setSize(w, h, false); uniformes.escPx.value = tela.fator / tela.f3; camera.aspect = w / h; camera.updateProjectionMatrix(); telaInicio?.redimensionar(w, h); }
tela.aoMudar = redimensionar; redimensionar(tela.larg3, tela.alt3);

const cena = new THREE.Scene();
pedirAntes([['assets/moradores.json'], ['assets/moradores.bin'], ['assets/casa.json'], ['assets/casa.bin'], ['assets/manchas.json'], ['assets/sapo-carteiro.glb', 3], ['./assets/pantano-bases.json'], ['./assets/pantano-bases.bin']]);
window.__carregando?.progresso(0.1); await window.__carregando?.respira();
const mundo = criarMundo(cena);
const clima = criarClima(cena, mundo.ceu);
window.__carregando?.progresso(0.4); await window.__carregando?.respira();
const ag = criarAgua({ N: LADO, x0: -MEIO, z0: -MEIO, fundo: altura, regiaoDe: regiao });
{ const nivel = altura(LAGOA.x, LAGOA.z) + 2.0; ag.encher((x, z, b) => (Math.hypot(x - LAGOA.x, (z - LAGOA.z) * 1.15) < 13 * LAGOA.k ? nivel - b : 0)); }
const agua = criarMalhaAgua(cena, ag);
const objetos = criarObjetos(cena, ag, mundo.col);
window.__carregando?.progresso(0.42); await window.__carregando?.respira();
const vila = criarVila(cena, mundo, CASAS, CORREIO);
const patio = criarPatio(), treino = patio.treino;   // o treino é no quintal fechado da escola (cena própria)
const part = criarParticulas(cena, altura);
const efx = { emitir: (o) => (est.dentro ? casa.partSala : est.zona === 'bosque' ? bosque.part : est.zona === 'patio' ? patio.part : est.zona === 'pantano' ? pantano.part : est.zona === 'serra' ? serra.part : aereo() ? mapaAereo().part : part).emitir(o) };   // partículas vão para a cena onde o sapo está
window.__carregando?.progresso(0.46); await window.__carregando?.respira();
const moradores = await criarMoradores(cena, CASAS, CORREIO, mundo.col, vila.afazeres, part, som);
const insetos = criarInsetos(cena);
const casa = await criarCasa(cena, mundo.col);
window.__carregando?.progresso(0.5); await window.__carregando?.respira();
// ── Bosque e Pântano: montados quando o jogador entra (sob-demanda.js). Até lá, bosque, copa, pantano, gente e mirante respondem só o que o resto do jogo
// pergunta de longe. Na bancada (?debug=1) os dois nascem na abertura; com &demanda=1, igual ao site ──
const DEMANDA = !depurar || new URLSearchParams(location.search).has('demanda'), ceuParado = () => ({ position: new THREE.Vector3() });
const estranha = depurar && DEMANDA ? (n) => (k) => console.warn(`${n}.${k} foi pedido antes de o mapa existir`) : () => null;
const Copa = adiado({ ...FICHA_COPA }, estranha('copa')), copa = Copa.d;   // copa: a Copa Alta, as argolas do Bosque (Fase 3)
const Mirante = adiado({ ...FICHA_NEBLINA }, estranha('mirante')), mirante = Mirante.d;   // mirante: Acima da Neblina, as argolas do Pântano (Fase 3)
const Gente = adiado({ npcs: {}, lista: [], recebendo: () => false }, estranha('gente')), gente = Gente.d;
let bosqueSalvo = null, partePantano = null, mataB = null, anelP = null;   // mataB: as entregas e os segredos da Mata (cap2-mata.js)
const respiraMapa = async (f) => { if (!est.montando) return; est.montando.f = f; await new Promise((r) => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 120); }); };
/** o acabamento de todo mapa: os objetos soltos saem num desenho só, as folhas iguais também (juntos.js), e a placa aprende os materiais com a tela fechada */
async function acabarMapa(cn, de) { juntarSoltos(cn, { fora: [sapo.corpo], de }); juntarFolhas(cn); await aquecerMapa(cn); }
const LUGARES = {
  bosque: criarLugar({ falta: estranha('bosque'), antes: { ceu: ceuParado(), npcs: {}, casas: [], lanternas: [], insetos: { lista: [], atualizar() {} }, soltarEnxame() {}, estado: () => progressoDoBosque(bosqueSalvo), restaurar(d) { bosqueSalvo = d ?? null; } },
    async montar({ cena: cn, col, op, poe, dependentes }) {
      const P = await codigoDo('bosque', op.aviso); await respiraMapa(0.3); cn.userData.comecou = true;
      const b = await P.criarBosque(cn, col); b.restaurar(bosqueSalvo); poe(b); mataB = P.criarMataDoBosque({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, bosque: b, ganharMoedas: (n) => ganharMoedas(n), quemFala: () => quemFala(), depois: (s, f) => setTimeout(f, s * 1000), estouro: (o, cores, n) => { for (let k = 0; k < n; k++) { const a = k * 2.4, v = 1 + (k % 5) * 0.4; efx.emitir({ x: o.x, y: o.y, z: o.z, vx: Math.cos(a) * v, vy: 1.4 + (k % 4) * 0.6, vz: Math.sin(a) * v, grav: 2.6, vida: 1.2, cores, tam: 1 }); } } }); await respiraMapa(0.6); Copa.poe(P.criarBosqueAlto(b)); dependentes(); await respiraMapa(0.8); await acabarMapa(cn, 'mundo');
    } }),
  pantano: criarLugar({ falta: estranha('pantano'), antes: { ceu: ceuParado(), areas: [], tinas: [] },
    async montar({ cena: cn, col, op, poe, dependentes }) {
      const P = partePantano = await codigoDo('pantano', op.aviso); await respiraMapa(0.25); cn.userData.comecou = true;
      const p = P.criarPantano(cn, col); await respiraMapa(0.5); const g = await p.gente(); await respiraMapa(0.65); Mirante.poe(P.criarPantanoAlto(p)); poe(p); Gente.poe(g); anelP = P.criarAnelDoPantano({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, pantano: p, ganharMoedas: (n) => ganharMoedas(n), depois: (s, f) => setTimeout(f, s * 1000), estouro: (o, cores, n) => { for (let k = 0; k < n; k++) { const a = k * 2.4, v = 1 + (k % 5) * 0.4; efx.emitir({ x: o.x, y: o.y, z: o.z, vx: Math.cos(a) * v, vy: 1.4 + (k % 4) * 0.6, vz: Math.sin(a) * v, grav: 2.6, vida: 1.2, cores, tam: 1 }); } } }); dependentes(); await respiraMapa(0.8); await acabarMapa(cn, 'brejo');
    } }),
};
const bosque = LUGARES.bosque.mapa, pantano = LUGARES.pantano.mapa;
// capítulo 3 em teste: só carrega com ?pantano=1 (o jogo normal não baixa nem monta nada disto)
const testePantano = TESTES && new URLSearchParams(location.search).has('pantano');   // só os botões de atalho do menu: o capítulo é aberto a todos desde 23/12/2026
// capítulo 4: a Serra grande é montada ao entrar e some da memória ao sair. ?serra=1 abre só o passeio de teste, sem história
const testeSerra = TESTES && new URLSearchParams(location.search).has('serra');
let ninho = null;   // o mapa do capítulo 5
let lago = null, cap6 = null, noturno = null;   // o capítulo 6 e o Correio Noturno
/** o Ninho e o Lago têm o mesmo jeito de andar: voo com a folha, câmera pela altura da ilha e história própria */
const aereo = () => NINHO && (est.zona === 'ninho' || est.zona === 'lago'), mapaAereo = () => (est.zona === 'lago' ? lago : ninho), capAereo = () => (est.zona === 'lago' ? cap6 : cap5);
let serra = null; const memoria = criarMemoria();
/** o que cada mapa tem de pesado sai da memória quando o jogador vai embora e volta quando ele entra de novo. A Serra faz isso com todos de uma vez (memoria) */
const vivas = (menos) => [cena, casa.sala, patio.cena, bosque.cena, pantano.cena, serra?.cena, ninho?.cena, lago?.cena, ...ficamSempre()].filter((c) => c && c !== menos());
const DESPENSA = Object.fromEntries(Object.entries({ bosque: () => bosque.cena, pantano: () => pantano.cena, ninho: () => ninho?.cena, lago: () => lago?.cena }).map(([z, c]) => [z, Object.assign(criarDespensa(c, () => vivas(c)), { cena: c, foi: false })]));
const existe = (z) => LUGARES[z]?.pronto ?? !!(z === 'ninho' ? ninho : lago);
/** o jogador saiu dos outros mapas: o que eles têm de pesado vai para o disco, sem pressa */
function guardarOutros(destino) { if (DEMANDA) for (const z in DESPENSA) { const D = DESPENSA[z]; if (D.cena() !== destino && existe(z) && !D.foi) { D.foi = true; D.sair(); } } }
async function trazerDeVolta(z) { const D = DESPENSA[z]; if (!D.foi) return; if (!await D.voltar()) { salvar(); location.reload(); await new Promise(() => {}); } D.foi = false; }
/** só o código (e os modelos dos moradores) do capítulo. Sem internet, falha com semRede e nada do jogo mudou */
async function codigoDo(z, aviso) { const [P] = await Promise.all([carregarParte(z, aviso), z === 'pantano' ? carregarBases() : z === 'serra' ? carregarSerra() : null]); return P; }
const MONTANDO = { bosque: 'ACORDANDO O BOSQUE...', pantano: 'CHAMANDO A NEBLINA...' }, SEM_SINAL = 'SEM SINAL. TENTANDO DE NOVO...';
const avisoDeRede = () => { if (est.montando) { est.montando.ja = true; est.montando.rot = SEM_SINAL; } };
/** deixa o mapa pronto para entrar: monta na primeira vez, traz da memória nas outras. Roda com a tela fechada */
async function prepararMapa(z) {
  const L = LUGARES[z]; if (L.pronto) return trazerDeVolta(z);
  if (est.montando) { est.montando.rot = MONTANDO[z]; est.montando.ja = true; }
  await L.montar({ aviso: avisoDeRede }); DESPENSA[z].foi = false;
}
/** para est.trans.preparo: nada a fazer se o mapa já está pronto na memória */
const comMapa = (z) => (LUGARES[z].pronto && !DESPENSA[z].foi ? null : () => prepararMapa(z));
/** enquanto ele joga, baixa sem pressa o código do capítulo que vem a seguir (o 3 em diante só para quem pode entrar) */
function adiantar() {
  if (!DEMANDA || est.titulo || navigator.connection?.saveData) return; const pode = est.fullGameUnlocked;
  if (est.c2?.fase || est.fase === 'fim') adiantarParte('bosque'); if (!pode) return; if (est.c2?.fase === 'fim') adiantarParte('pantano'); if (est.c3?.fase === 'fim') { adiantarParte('serra'); adiantarParte('nuvens'); } if (est.c5?.real) adiantarParte('lago');
}
const tunel = criarTunelVale(cena, mundo.col, altura, regiao);
const alto = criarValeAlto({ cena, col: mundo.col, part });   // Rota do Moinho: argolas, caixas e as duas salas do alto (Fase 3)
mundo.recorte.miudezas(cena); mundo.recorte.orcamento = true;
const cenaAtual = () => (est.dentro ? casa.sala : est.zona === 'bosque' ? bosque.cena : est.zona === 'patio' ? patio.cena : est.zona === 'pantano' ? pantano.cena : est.zona === 'serra' ? serra.cena : aereo() ? mapaAereo().cena : cena);
const colAtual = () => (est.zona === 'bosque' ? bosque.col : est.zona === 'patio' ? patio.col : est.zona === 'pantano' ? pantano.col : est.zona === 'serra' ? serra.col : aereo() ? mapaAereo().col : mundo.col);
const GOTAS_PEDIDO = 12;

// ── estado do jogo ──
const VIDA0 = [0.35, 0, 0, 0, 0];
const est = {
  t: 0, titulo: true, tMenu: 0, musT: -99, trans: null, falaAbriu: -9, falas: [], falaT: 0, falaTexto: '', falaQuem: null, aviso: null, avisoT: 0, gotas: 0,
  vidaAlvo: [...VIDA0], chuva: [0, 0, 0, 0], final: false, chapeus: ['quepe'], cantoT: -9, abertos: [], zona: 'vale', c2: {}, c3: {}, c4: {}, c5: {}, c6: {},
  fase: 'cartas', fome: 100, linguaT: -9, lingua: null,
  mist: { meias: 0, garrafa: 0, poco: 0 }, travessuras: 0, ecos: [], vistos: {},
  prog: { xpPulo: 0, xpCoaxo: 0, nivelCoaxo: 1 }, tut: { passo: 0, iniciado: false, comidas: 0 },
  selos: 0, up: { folego: 0, coracoes: 0, barriga: 0, mega: 0, sopro: 0 }, vida: 3, vidaT: 0,
  moedas: 0, moedasP: 0, skins: {}, iscas: {}, remessas: null, sacos: [], zonasPagas: [], curio: {}, teatro: { gestos: [], fim: false }, bilhete: null, malandro: { fase: 'novo', levou: 0, n: 0 }, lama: { dia: null, n: 0 }, cocos: { dia: null, n: 0, v: 0, aposta: 0, viu: false }, brinc: { dia: null, hoje: [], tempos: {}, viu: [], todas: false }, brinca: null, troncos: {},
  peixes: [], album: {}, fantasia: null, fantVistos: {}, chapeuAntes: 'quepe',
  relogio: 0, dia: 1, lar: null, inv: {}, cartasDia: [], cartasProx: 0, dentro: false, decorando: false, acoes: [], cozinha: null, carregando: null, painel: null, buff: null, vitrola: 0, stats: { entregas: 0, ganhos: 0, pratos: 0 },
};
uniformes.vida.value = [...VIDA0];
const cam = { yaw: 0, pitch: 0.36, dist: 4.4, alvo: new THREE.Vector3(), ultimaMao: -9 };
let sapo = null;

window.__carregando?.progresso(0.74); await window.__carregando?.respira();
const manchas = await buscar('assets/manchas.json');
sapo = await carregarSapo(cena, 'assets/sapo-carteiro.glb', manchas);
const folhaChapeu = NINHO ? chapeuFolha(sapo) : null; if (NINHO) CHAPEUS_NOMES.folha = NOME_FOLHA; const coroaReal = NINHO ? chapeuReal(sapo) : null; if (NINHO) CHAPEUS_NOMES.real = NOME_REAL;   // o prêmio do capítulo 5: existe antes de o jogo salvo vestir
// tela inicial (pôr do sol no lago) e a música dela: cada vez que o jogo abre, toca a próxima das 4
window.__carregando?.progresso(0.78); await window.__carregando?.respira();
telaInicio = await criarMenu(manchas); telaInicio.redimensionar(tela.larg3, tela.alt3);
const FAIXA_MENU = (() => { let i = Math.floor(Math.random() * 4); try { const v = localStorage.getItem('correio-menu-faixa'); if (v !== null) i = (+v + 1) % 4; localStorage.setItem('correio-menu-faixa', String(i)); } catch {} return i; })();
sapo.colocar(NASCER.x, NASCER.z); sapo.rumo = Math.PI; sapo.rumoAlvo = Math.PI;
cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z);

// o Deus Sapo: o Guardião da Névoa dorme no alto das montanhas (deus-sapo.js). Quando é convocado, ergue a cabeça devagar, as pálpebras de pedra abrem e os olhos acendem em azul
const deus = await (async () => {
  const D = await criarDeusSapo(), y = altura(DEUS.x, DEUS.z), { grupo } = D;
  grupo.scale.setScalar(0.87); grupo.position.set(DEUS.x, y + 0.6, DEUS.z); grupo.rotation.y = Math.atan2(CORREIO.x - DEUS.x, CORREIO.z - DEUS.z); cena.add(grupo);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.8, 8), materialSapo('Pedra')); base.position.set(DEUS.x, y + 0.2, DEUS.z); cena.add(base);
  // a colisão segue o corpo: pedestal, joelhos, tronco e cabeça (que fica à frente), em degraus por onde dá para subir
  const frente = (d) => ({ x: DEUS.x + Math.sin(grupo.rotation.y) * d, z: DEUS.z + Math.cos(grupo.rotation.y) * d });
  for (const [d, r, topo] of [[0, 2.7, 0.6], [0.05, 2.35, 2.0], [-0.2, 1.75, 3.25], [0.45, 1.25, 4.5]]) mundo.col.adicionar({ ...frente(d), r, base: y - 3, topo: y + topo, tipo: 'deus' });
  // de longe, a estátua com menos triângulos; coberta pela névoa, nem é desenhada
  let foi = false, antes = 0; aoDesenhar(cena, (cam) => { if (cam.isOrthographicCamera) return; const d = Math.hypot(cam.position.x - DEUS.x, cam.position.z - DEUS.z), t = uniformes.tempo.value; foi = d > (foi ? 38 : 42); D.longe(foi); grupo.visible = d < uniformes.nevoaD.value.y + 5; if (t !== antes) D.passo(t, Math.min(0.1, Math.max(0, t - antes))); antes = t; });
  return { grupo, y, acordar: D.acordar, dormir: D.dormir };
})();

// eventos cômicos aleatórios e segredos do vale (eventos.js)
const eventos = criarEventos(cena, { est, facil: () => opc.facil, sapo: () => sapo, mundo, moradores, insetos, efx, som, falar, avisar, salvar, ganharMoedas, ganharSelos: (n, m) => ganharSelos(n, m), CASAS, DEUS, deusY: () => deus.y, casaFora: () => ({ x: CASA_SAPO.x, z: CASA_SAPO.z, y: casa.fora.y }) });
const entregas = criarEntregas({ cena, casas: CASAS, moradores, emitir: efx.emitir, som, temCarta: (c) => !est.titulo && !est.dentro && (est.fase === 'cartas' && !c.entregue || est.cartasDia.some((q) => q.id === c.id)) });
moradores.falaExtra = (n) => (est.fase === 'tutorial' ? null : divertido.balao(n) ?? eventos.falaContexto(n)); moradores.apressa = () => !!est.fantasia; gente.falaExtra = (n) => divertido.balao(n);

// sombra com a forma do sapo: a cada quadro, uma câmera de cima desenha só o sapo (camada 1) em branco numa máscara
// pequena; o chão pinta a sombra por ela (material.js)
const mascaraRT = new THREE.WebGLRenderTarget(72, 72, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
const camSombra = new THREE.OrthographicCamera(-1.2, 1.2, 1.2, -1.2, 0.1, 20); camSombra.up.set(0, 0, -1); camSombra.layers.set(1);
const matMascara = semEstilo(new THREE.MeshBasicMaterial({ color: 0xffffff }));
sapo.corpo.traverse((o) => o.layers.enable(1));
// BÁSICO: no lugar da silhueta desenhada a cada quadro, uma bolinha pronta debaixo do sapo (sem ela não dá para ver onde o pulo vai cair)
const BOLINHA = (() => { const n = 16, d = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { const r = Math.hypot((i % n + 0.5) / n - 0.5, (Math.floor(i / n) + 0.5) / n - 0.5) * 2; d.fill(r < 0.24 ? 255 : r < 0.36 ? 100 : 0, i * 4, i * 4 + 3); d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.needsUpdate = true; return t; })();
let tamMascara = 72;
const graficos = criarGraficos({ renderer, tela, silhueta: (n) => { tamMascara = n; if (n && mascaraRT.width !== n) mascaraRT.setSize(n, n); uniformes.mascara.value = n ? mascaraRT.texture : BOLINHA; } });
function silhueta() {
  const { x, z } = sapo.marcha; camSombra.position.set(x, sapo.chaoY + 8, z); camSombra.lookAt(x, sapo.chaoY, z);   // onde o corpo é desenhado
  const cn = cenaAtual();
  cn.overrideMaterial = matMascara; renderer.setRenderTarget(mascaraRT); renderer.setClearColor(0x000000, 1); renderer.clear();
  renderer.render(cn, camSombra);
  renderer.setRenderTarget(null); renderer.setClearColor(0x29adff, 1); cn.overrideMaterial = null;
}
/** quanto o sol recorta as sombras do cenário: nada em casa e no nublado, pouco na noite e na neblina do Pântano */
const forcaDoSol = () => (est.dentro ? 0 : est.zona === 'vale' ? 0.85 * (1 - clima.agora.difusa) * (clima.ehNoite() ? 0.6 : 1) : est.zona === 'patio' ? 0.85 : est.zona === 'pantano' ? 0.6 : est.zona === 'serra' ? 0.8 : aereo() ? 0.8 : 0.5);
let mascaraVez = 0; const mato = criarMato();
function desenharMascara(dt) {
  // a silhueta vai centrada no sapo, então acima de 40 quadros por segundo basta refazê-la um quadro sim, um não
  if (tamMascara && (dt > 1 / 40 || tamMascara > 72 || (mascaraVez ^= 1))) silhueta();
  const alt = Math.max(0, sapo.marcha.y - sapo.chaoY);
  uniformes.sombra.value.set(sapo.marcha.x, sapo.marcha.z, 1.2 * (1 + 0.35 * alt), sapo.chaoY);
  mato.atualizar(dt, sapo.x, sapo.z, sapo.y - sapo.chaoY < 0.35);   // o capim deita por onde ele passa e levanta devagar
}

// guia da próxima entrega: coluna de luz amarela pontilhada que nasce no chão do alvo, com o pé aberto, e sobe até o céu (vista de longe).
// O pé passa 0,6 m para baixo do chão: em ladeira não sobra fresta. perto: com o sapo ali, a parte de baixo clareia e não tapa ninguém
const feixe = new THREE.Mesh(new THREE.LatheGeometry([[0.62, -0.6], [0.6, 0.04], [0.4, 0.22], [0.3, 0.6], [0.28, 1.2], [0.28, 34]].map((q) => new THREE.Vector2(...q)), 8), new THREE.ShaderMaterial({
  uniforms: { tempo: uniformes.tempo, escPx: uniformes.escPx, perto: { value: 0 } },
  vertexShader: 'varying float vy; void main(){ vy = position.y / 34.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float tempo; uniform float escPx; uniform float perto; varying float vy;
    float bayer(vec2 p){ vec2 q = mod(p, 4.0); int i = int(q.x) + int(q.y) * 4;
      int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i]) + 0.5) / 16.0; }
    void main(){
      float a = (1.0 - vy) * 0.8 * (0.75 + 0.25 * sin(tempo * 3.0 - vy * 18.0)) * mix(1.0, smoothstep(0.02, 0.1, vy) * 0.7 + 0.3, perto);
      if (bayer(floor(gl_FragCoord.xy)) > a) discard;
      gl_FragColor = vec4(mod(floor(gl_FragCoord.y / (3.0 * escPx)), 2.0) > 0.5 ? vec3(1.0, 0.925, 0.153) : vec3(1.0, 0.639, 0.0), 1.0);
    }`,
  side: THREE.DoubleSide,
}));
feixe.frustumCulled = false; cena.add(feixe); const PE_DA_LUZ = [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]];

// progresso salvo no aparelho (cartas, gotas, chapéus): fechar o jogo não perde nada
let passe = null, telaDoPasse = null, recibos = null;   // o Passe Completo (src/passe) e as compras da loja (src/loja)
let guarda = null, suspeita = null, apagando = false;   // COMEÇAR DO ZERO: a página fechando não pode gravar o progresso de volta
let parceria = null, amigo = null; const visita = portal ? null : visitaGuardada();   // jogar com um amigo (src/parceria). visita: este aparelho é o convidado, no mundo do anfitrião
function salvar() {
  if (est.teste || apagando || guarda?.travado || flagrando) return;   // área de teste do Pântano: o jogo salvo fica como estava
  const d = dadosDoSave(); guardar(visita ? saveDaVisita(ler().dados, d) : d); parceria?.salvou();
}
/** capítulo que ainda não começou não entra no save */
const comecada = (c) => (c && Object.keys(c).length ? c : undefined);
function dadosDoSave() {
  return { passe: passe?.dados(),
      entregues: CASAS.filter((c) => c.entregue).map((c) => c.id), gotas: mundo.gotas.map((g, i) => (g.pega ? i : -1)).filter((i) => i >= 0), abertos: est.abertos, segredos: est.segredos, lugares: est.lugares, vitrolaVezes: est.vitrolaVezes ?? 0, c2: est.c2, c3: est.c3, c4: est.c4, c5: comecada(est.c5), c6: comecada(est.c6), f3: est.f3, bosque: bosque.estado(),
      peixes: est.peixes, album: est.album, redes: est.redes, fantasia: est.fantasia, chapeus: est.chapeus, chapeu: est.fantasia ? est.chapeuAntes : sapo.chapeu === 'torto' ? est.chapeuReto ?? 'quepe' : sapo.chapeu, castigo: est.castigo ?? undefined, vidaVale: est.vidaAlvo, final: est.final, coroa: !mundo.presente.visible,
      fase: est.fase, faseAntes: est.faseAntes, tutFeito: est.tutFeito ?? 0, ...salvarEconomia(est), ...salvarTesouros(est), ...salvarRetorno(est), relogio: est.relogio, dia: est.dia, ceu: clima.estado(), lar: est.carregando ? { ...est.lar, guardados: [...est.lar.guardados, est.carregando.id] } : est.lar, inv: est.inv, cartasDia: est.cartasDia, cartasProx: est.cartasProx, buff: est.buff, vitrola: est.vitrola, stats: est.stats, trofeus: est.trofeus, viz: est.viz, selos: est.selos, up: est.up, vida: est.vida, fome: est.fome, prog: est.prog, nivelPulo: sapo.nivelPulo, ventosas: sapo.ventosas, mist: est.mist, travessuras: est.travessuras, vistos: est.vistos, meias: vila.meias.map((m) => m.pega), garrafa: vila.garrafa.achada, luzes: mundo.vagalumes.map((v) => v.aceso), coral: mundo.pedrasCoral.map((p) => p.cantou),
  };
}
// Migração de saves: propriedades novas recebem o padrão sem substituir o progresso antigo.
const defaultState = {
  entregues: [], gotas: [], abertos: [], chapeus: ['quepe'], peixes: [], cartasDia: [], meias: [], luzes: [], coral: [],
  album: {}, redes: {}, inv: {}, skins: {}, iscas: {}, casas: {}, folhas: {}, segredos: {}, lugares: {},
  c2: {}, c3: {}, c4: {}, c5: {}, c6: {},
  mist: { meias: 0, garrafa: 0, poco: 0 }, vistos: {},
  prog: { xpPulo: 0, xpCoaxo: 0, nivelCoaxo: 1 }, tut: { passo: 0, iniciado: false, comidas: 0 },
  up: { folego: 0, coracoes: 0, barriga: 0, mega: 0, sopro: 0 },
  stats: { entregas: 0, ganhos: 0, pratos: 0 }, teatro: { gestos: [], fim: false },
};
const SAVE_LISTS = ['entregues', 'gotas', 'abertos', 'chapeus', 'peixes', 'cartasDia', 'meias', 'luzes', 'coral'];
const SAVE_RECORDS = ['album', 'redes', 'inv', 'skins', 'iscas', 'casas', 'folhas', 'segredos', 'lugares', 'c2', 'c3', 'c4', 'c5', 'c6', 'mist', 'vistos', 'prog', 'tut', 'up', 'stats'];
const registro = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** proprio: é o save deste jogador (e não o mundo emprestado de uma visita) */
function migrarSave(d, proprio = true) {
  const salvo = { ...defaultState, ...d };
  for (const k of SAVE_LISTS) if (!Array.isArray(salvo[k])) salvo[k] = [...defaultState[k]];
  for (const k of SAVE_RECORDS) salvo[k] = { ...defaultState[k], ...(registro(salvo[k]) ? salvo[k] : {}) };
  // Save de antes das skins: a fantasia de Mímico já era de quem jogava, vestida ou não. Tem de ser aqui: a lista vazia de cima
  // esconde de carregarEconomia que o save é antigo.
  if (!registro(d.skins) && (proprio || d.fantasia === 'mimico')) salvo.skins.mimico ??= 'antes';
  salvo.teatro = { ...defaultState.teatro, ...(registro(salvo.teatro) ? salvo.teatro : {}) };
  if (!Array.isArray(salvo.teatro.gestos)) salvo.teatro.gestos = [];
  if (registro(salvo.lar)) salvo.lar = { ...salvo.lar, moveis: Array.isArray(salvo.lar.moveis) ? salvo.lar.moveis : [], guardados: Array.isArray(salvo.lar.guardados) ? salvo.lar.guardados : [] };
  return salvo;
}
function carregar() {
  let { dados: d, estado, mexido } = ler(); if (mexido) suspeita = 'save'; if (estado === 'antigo' && comGuarda && (suspeita = saveAntigoSuspeito(d))) { apagarTudo(true); d = null; }
  if (d && !registro(d)) d = null;
  if (d) { d = migrarSave(d); guardar(d); }
  if (visita) d = migrarSave(visita.juntar(d), false);
  passe = criarPasse({ aberto: depurar && !new URLSearchParams(location.search).has('passe'), doSave: d?.passe }); recibos = criarRecibos({ passe }); est.salvoEstado = estado; carregarTrofeus(est, d); carregarAlto(est, d); carregarViz(est, d); carregarRetorno(est, d);
  if (!d) return false;
  for (const c of CASAS) if (d.entregues?.includes(c.id)) c.entregue = true;
  for (const i of d.gotas ?? []) if (mundo.gotas[i]) { mundo.gotas[i].pega = true; est.gotas++; }
  est.segredos = d.segredos ?? {}; est.lugares = d.lugares ?? {}; est.vitrolaVezes = d.vitrolaVezes ?? 0; est.c2 = d.c2 ?? {}; est.c3 = d.c3 ?? {}; est.c4 = d.c4 && typeof d.c4 === 'object' ? d.c4 : {}; if (d.c5 && typeof d.c5 === 'object') est.c5 = d.c5; if (d.c6 && typeof d.c6 === 'object' && !Array.isArray(d.c6)) est.c6 = d.c6; bosque.restaurar(d.bosque); if (est.c2.fase) tunel.cipos.visible = false;
  for (const i of d.abertos ?? []) if (mundo.esconderijos[i]) mundo.abrir(mundo.esconderijos[i]);
  for (const e of mundo.esconderijos) if (e.gi >= 0 && mundo.gotas[e.gi].pega) mundo.abrir(e);
  est.abertos = mundo.esconderijos.map((q, i) => (q.aberto ? i : -1)).filter((i) => i >= 0);
  est.chapeus = d.chapeus ?? ['quepe']; sapo.vestir(d.chapeu ?? 'quepe'); est.peixes = d.peixes ?? []; est.album = d.album ?? {}; est.redes = d.redes ?? {}; est.fantasia = null; carregarEconomia(est, d); vestirCompras(est, recibos.roupas()); casa.usar(est.moradia); usarFolha(est.folha); carregarTesouros(est, d); est.fantSalva = est.skins?.[d.fantasia] ? d.fantasia : null;   // vestida quando o guarda-roupa existir (divertido.js)
  const verde = vidaDoVale(d); if (verde) { est.vidaAlvo = verde; uniformes.vida.value = [...verde]; }
  if (d.coroa) mundo.presente.visible = false; est.castigo = typeof d.castigo === 'string' ? d.castigo : null;
  if (d.final) { est.final = true; ag.fontes.push({ x: NASCENTE.x, z: NASCENTE.z, vazao: 4.5 }); }
  if (d.mist) Object.assign(est.mist, d.mist); est.travessuras = d.travessuras ?? 0; est.vistos = d.vistos ?? {};
  (d.meias ?? []).forEach((p, i) => { if (p && vila.meias[i]) { vila.meias[i].pega = true; vila.meias[i].m.visible = false; } });
  if (d.garrafa) { vila.garrafa.achada = true; vila.garrafa.m.visible = false; }
  if (est.mist.poco >= 2 && d.final) vila.poco.agua.visible = true;
  if (d.prog) Object.assign(est.prog, d.prog); sapo.nivelPulo = d.nivelPulo ?? 1; sapo.ventosas = !!d.ventosas || !!d.final;
  est.relogio = d.relogio ?? 0; est.dia = d.dia ?? 1; clima.restaurar(d.ceu); if (d.lar) est.lar = d.lar; est.inv = d.inv ?? {}; est.cartasDia = d.cartasDia ?? []; est.cartasProx = d.cartasProx ?? 0; est.buff = d.buff ?? null; est.vitrola = d.vitrola ?? 0; if (d.stats) Object.assign(est.stats, d.stats); if (window.__pontos && d.encontro) setTimeout(() => eventos.forcar(d.encontro), 9000); if (window.__pontos && d.nasce) est.nasce = d.nasce;   // só nos pontos de partida do app de teste
  est.selos = d.selos ?? 0; if (d.up) Object.assign(est.up, d.up); est.vida = coracoesDoSalvo(d) ?? est.vida;
  est.tutFeito = d.tutFeito ?? 0; est.faseAntes = d.faseAntes ?? null;
  if (d.fase) est.fase = d.fase; if (typeof d.fome === 'number') est.fome = d.fome;
  (d.luzes ?? []).forEach((a, i) => { if (a && mundo.vagalumes[i]) acender(mundo.vagalumes[i], true); });
  (d.coral ?? []).forEach((a, i) => { if (a && mundo.pedrasCoral[i]) mundo.pedrasCoral[i].cantou = true; });
  if (['pedidos', 'voltar', 'fim'].includes(est.fase)) deus.acordar(true);
  return true;
}
const comGuarda = !depurar || new URLSearchParams(location.search).get('guarda') === '1';   // a bancada mexe em moedas e fôlego de propósito
aoGuardar(espelhar); await Promise.race([recuperar(), new Promise((f) => setTimeout(f, 1500))]);   // o que sumiu do localStorage volta da segunda cópia
const voltou = carregar(); aplicarMelhorias();
// a licença oficial: só se lê. Quem tenta ligar na mão, sem o selo do servidor, encontra o Carteiro Bravo; quem comprou nunca
Object.defineProperty(est, 'fullGameUnlocked', { enumerable: true, configurable: false, get: () => passe.completo() || !!parceria?.passeEmprestado(), set: (v) => { if (v && !passe.completo()) guarda?.travar('passe'); } });
/** os capítulos 3 a 6 pedem o passe: true = pode entrar; senão abre a tela dele. Os passeios do app de teste ficam de fora */
function podeEntrar(motivo) { if (est.fullGameUnlocked || est.teste) return true; mostrarPasse('oferta', '', motivo); return false; }
/** motivo: de onde a tela foi aberta ('tronco' = subiu no tronco do riacho sem o passe) */
async function mostrarPasse(modo = 'oferta', aviso = '', motivo = '') {
  if (portal) return irAoSite();
  if (telaDoPasse || guarda?.travado) return null; telaDoPasse = { aberta: true }; soltarNota(true); sapo.carga = null; salvar(); if (modo === 'oferta') metrica.marcar('viu_passe');
  try { const m = await import('../src/passe/telaPasse.js'); telaDoPasse = m.abrirTelaPasse({ motivo, passe, renderer, tela, manchas, som, vibrar, temProgresso: !!est.c3?.fase && est.c3.fase !== 'convite', antesDeSair: salvar, aoLiberar: () => { salvar(); capitulosOffline?.(); if (est.menu) est.menu = montarMenu(est.menu.nome); cap3?.liberou(); moedasDoPasse(); }, aoFechar: () => { telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; if (est.menu) est.menu = montarMenu(est.menu.nome); if (motivo === 'tronco' && !passe.completo()) avisar('O TRONCO SÓ DESCE O RIACHO COM O PASSE COMPLETO', 3.4); if (moedasChegaram) { const s = moedasChegaram; moedasChegaram = ''; if (motivo === 'tronco') setTimeout(() => avisar(s, 4), 1900); else avisar(s, 4); } } }, modo, aviso); }
  catch { telaDoPasse = null; avisar('NÃO CONSEGUI ABRIR A TELA DO PASSE', 3); }
  return telaDoPasse;
}
/** no pacote dos portais não há compra nem nuvem: elas moram no site oficial */
function irAoSite() { if (guarda?.travado || est.menu?.nome === 'portal') return null; soltarNota(true); sapo.carga = null; if (est.menu) irMenu('portal'); else abrirMenu('portal'); return null; }
/** SALVAR / CARREGAR NA NUVEM. O progresso trazido entra pelo mesmo caminho do save comum (o de antes vira a reserva) e a página recomeça; o passe é sempre o deste aparelho */
// SOBRE: o texto do index.html (o que é, como jogar, Termos, Privacidade e Suporte), que fica atrás do jogo até alguém pedir
const sobre = document.getElementById('sobre'), fechaSobre = document.getElementById('fechar-sobre');
if (sobre) { sobre.inert = true; for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'keydown', 'wheel', 'touchstart', 'touchmove', 'touchend']) sobre.addEventListener(n, (e) => { if (e.key === 'Escape') fecharSobre(); e.stopPropagation(); }, { passive: true }); fechaSobre.addEventListener('click', () => fecharSobre()); }
function abrirSobre() { if (telaDoPasse || guarda?.travado || !sobre) return; telaDoPasse = { aberta: true }; soltarNota(true); if (voltou || est.jaComecou) salvar(); sobre.inert = false; sobre.classList.add('aberto'); sobre.scrollTop = 0; fechaSobre.focus({ preventScroll: true }); }
function fecharSobre() { if (!sobre.classList.contains('aberto')) return; sobre.classList.remove('aberto'); sobre.inert = true; telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; if (est.menu) est.menu = montarMenu(est.menu.nome); }
/** o passe acabou de chegar por outra tela (loja ou nuvem): vai para o save e os capítulos ficam guardados para jogar sem internet */
function passeChegou() { if (voltou || est.jaComecou) salvar(); capitulosOffline?.(); }
async function mostrarNuvem() {
  if (portal) return irAoSite();
  if (telaDoPasse || guarda?.travado) return null; telaDoPasse = { aberta: true }; soltarNota(true); sapo.carga = null; if (voltou || est.jaComecou) salvar();
  const fecha = () => { telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; if (est.menu) est.menu = montarMenu(est.menu.nome); };
  try { const [m, n] = await Promise.all([import('../src/nuvem/telaNuvem.js'), import('../src/nuvem/nuvem.js')]);
    telaDoPasse = m.abrirTelaNuvem({ nuvem: n.criarNuvem(), tela, som, sugestao: passe.emailSalvo(), lerSalvo: () => ler().dados, compras: () => ({ passe: passe.dados()?.t, recibos: recibos.selos() }), corrigir: (c) => devolver(c), aoConfirmar: async (e) => { const veio = await passe.presente(e); if (veio) passeChegou(); return veio; }, aoFechar: fecha, restaurar: (d) => { parceria?.sair(); apagando = true; if (!guardar({ ...d, moedasP: Math.max(d.moedasP ?? 0, est.moedasP ?? 0), passe: passe.dados() })) { apagando = false; return false; } setTimeout(() => location.reload(), 60); return true; } }); }
  catch { fecha(); avisar('NÃO CONSEGUI ABRIR A NUVEM', 3); }
  return telaDoPasse;
}
// ── as compras da loja: o recibo chega, a roupa entra no guarda-roupa e as moedas entram uma vez só, já gravadas no save ──
function acertarLoja() {
  if (est.teste || guarda?.travado || !recibos) return; const antes = est.fantasia, saem = vestirCompras(est, recibos.roupas()); if (saem.includes(antes)) divertido.vestir(null);
  if (est.jaComecou) { const n = recibos.tirarSobra(); if (n) { somarPacote(est, n); salvar(); } } if (est.painel?.loja) refazerPainel();
}
const nomeDaCompra = (p) => FANTASIAS[p.slice(5)]?.nome ?? [...PACOTES, ...ESPECIAIS].find((q) => q.id === (p === PASSE_MOEDAS ? PASSE_LOJA : p))?.nome ?? 'A COMPRA';
/** o que a pessoa lê quando a compra chega */
function frasesDaLoja(f) {
  acertarLoja(); const l = []; if (f.moedas) l.push(est.jaComecou || voltou ? `+${f.moedas} MOEDAS NA SUA CARTEIRA!` : `+${f.moedas} MOEDAS: ELAS CHEGAM QUANDO VOCÊ COMEÇAR A JOGAR.`); for (const r of f.roupas ?? []) l.push(`${FANTASIAS[r]?.nome ?? 'ROUPA'} É SUA! ESTÁ NO GUARDA-ROUPA.`);
  if (f.semAnuncios) l.push('SEM ANÚNCIOS LIGADO, PARA SEMPRE.', ...(recibos.cupom() ? ['VOCÊ GANHOU UM CUPOM DE 50%. USO ÚNICO NA PRÓXIMA COMPRA; APÓS O USO NÃO HAVERÁ OUTRAS PROMOÇÕES.'] : [])); return l;
}
// ── jogar com um amigo ──
/** a história que o outro sapo andou entra aqui. d: o mundo inteiro já com a mudança; mudou: só as partes que mexeram */
function aplicarMundo(d, mudou) {
  const tem = (k) => k in mudou && d[k] !== undefined && d[k] !== null, antes = est.fase;
  if (tem('entregues')) for (const c of CASAS) if (d.entregues.includes(c.id)) c.entregue = true;
  if (tem('gotas')) { for (const i of d.gotas) if (mundo.gotas[i]) mundo.gotas[i].pega = true; est.gotas = mundo.gotas.filter((g) => g.pega).length; }
  if (tem('abertos') || tem('gotas')) { for (const i of d.abertos ?? []) if (mundo.esconderijos[i]) mundo.abrir(mundo.esconderijos[i]); for (const e of mundo.esconderijos) if (e.gi >= 0 && mundo.gotas[e.gi].pega) mundo.abrir(e); est.abertos = mundo.esconderijos.map((q, i) => (q.aberto ? i : -1)).filter((i) => i >= 0); }
  for (const k of ['segredos', 'lugares', 'vistos', 'mist', 'curio', 'teatro', 'brinc', 'malandro', 'lama', 'cocos', 'troncos', 'sacos', 'zonasPagas', 'cartasDia', 'bilhete', 'viz']) if (tem(k)) est[k] = enfiar(est[k], d[k]);
  if (tem('retorno')) est.ret = enfiar(est.ret, d.retorno);
  for (const k of ['c2', 'c3', 'c4', 'c5', 'c6', 'f3']) if (tem(k) && (est[k] !== undefined || typeof d[k] === 'object')) est[k] = structuredClone(d[k]);   // um capítulo com ficha nova se arruma sozinho
  if (tem('bosque')) bosque.restaurar(d.bosque); if (tem('c2') && est.c2.fase) tunel.cipos.visible = false; if (tem('c2') && est.c2.fase === 'fim' && !bosque.grande.acesa) bosque.acenderGrande();
  for (const k of ['vitrolaVezes', 'travessuras', 'cartasProx', 'vitrola']) if (tem(k)) est[k] = d[k];
  if (tem('vidaVale') && Array.isArray(d.vidaVale) && d.vidaVale.length === 5) est.vidaAlvo = d.vidaVale.map((v) => Math.max(0, Math.min(1, +v || 0))); if (tem('coroa') && d.coroa) mundo.presente.visible = false;
  if (tem('final') && d.final && !est.final) { est.final = true; est.chuva = [26, 26, 26, 26]; est.fimT = est.t; sapo.ventosas = true; som.trovao(); ag.fontes.push({ x: NASCENTE.x, z: NASCENTE.z, vazao: 4.5 }); }
  if (est.mist.poco >= 2 && est.final) vila.poco.agua.visible = true;
  if (tem('mist')) pistas.refazer();
  if (tem('meias')) d.meias.forEach((v, i) => { if (v && vila.meias[i]) { vila.meias[i].pega = true; vila.meias[i].m.visible = false; } }); if (tem('garrafa') && d.garrafa) { vila.garrafa.achada = true; vila.garrafa.m.visible = false; }
  if (tem('luzes')) d.luzes.forEach((v, i) => { if (v && mundo.vagalumes[i] && !mundo.vagalumes[i].aceso) acender(mundo.vagalumes[i]); }); if (tem('coral')) d.coral.forEach((v, i) => { if (v && mundo.pedrasCoral[i]) mundo.pedrasCoral[i].cantou = true; });
  if (tem('fase') && d.fase !== 'tutorial' && typeof d.fase === 'string') { est.fase = d.fase; if (d.fase !== antes && ['pedidos', 'voltar', 'fim'].includes(d.fase)) deus.acordar(true); } if (tem('faseAntes')) est.faseAntes = d.faseAntes;
}
/** o relógio do mundo é o do anfitrião. O poder que o convidado comeu continua durando o mesmo tempo */
function acertarHora(h) {
  if (Number.isFinite(h.relogio) && h.relogio >= 0 && Math.abs(h.relogio - est.relogio) > 1.5) { if (est.buff) est.buff.ate += h.relogio - est.relogio; est.relogio = h.relogio; } if (Number.isInteger(h.dia) && h.dia > 0) est.dia = h.dia;
  const c = h.ceu, eu = clima.estado(); if (c && typeof c === 'object' && (c.c !== eu.c || Math.abs(((c.h - eu.h + 36) % 24) - 12) > 0.4)) clima.restaurar(c);
}
function criarAParceria() {
  return parceria = criarParceria({ est, sapo, som, avisar, falar: (l) => falar(l), doc: dadosDoSave, aplicarMundo, acertarHora, hora: () => ({ relogio: est.relogio, dia: est.dia, ceu: clima.estado() }), passe: () => passe.completo(), lingua: () => est.lingua, folha: () => (sapo.planaW > 0.5 ? est.folha ?? 'taioba' : null),
    ganhouMoedas: (n, q) => { est.moedas = (est.moedas ?? 0) + n; est.moedaT = est.t; som.presente(); avisar(`+${n} MOEDAS COM ${q}`, 1.8); salvar(); }, ganhouSelos: (n, q) => { est.selos += n; est.seloT = est.t; setTimeout(() => avisar(`+${n} SELO${n > 1 ? 'S' : ''} COM ${q}`, 2.2), 900); salvar(); },
    ganhouMosca: (id, q) => { if (!NOME_ING[id] || !Object.values(INSETOS_ID).includes(id)) return; if ((est.inv[id] ?? 0) < 30) est.inv[id] = (est.inv[id] ?? 0) + 1; est.fome = Math.min(100, est.fome + 8); trofeus.conta('inseto'); if (!(est.avisoT > 0)) avisar(`${q} DIVIDIU: ${NOME_ING[id]}`, 1.4); },
    entregou: (n) => { est.stats.entregas = (est.stats.entregas ?? 0) + n; }, amigo: { chegou: (d) => amigo?.chegou(d), sumir: () => amigo?.sumir() }, abrirEspaco: (d) => { if (d && d.z === est.zona && Math.hypot(d.x - sapo.x, d.z3 - sapo.z) < 0.7 && sapo.estado === 'chao') { sapo.colocar(sapo.x + 1.3, sapo.z + 0.6); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); } }, antesDeIr: () => { salvar(); apagando = true; }, recomecar: () => { apagando = true; location.reload(); } }, visita);
}
/** o segundo sapo só é montado quando há um amigo de verdade */
let montandoAmigo = false;
function chamarAmigo() {
  if (amigo || montandoAmigo) return; montandoAmigo = true;
  import('./amigo.js').then((m) => m.criarAmigo({ manchas, cenaAtual, emitir: (o) => efx.emitir(o), mundo: () => sapo.mundoDele() ?? { col: colAtual() }, chapeus: (s) => (NINHO ? [chapeuFolha(s), chapeuReal(s)] : []) })).then((A) => { amigo = A; A.aoCoaxar = (x, y, z) => { const d = Math.hypot(x - sapo.x, z - sapo.z); if (d < 16) som.coaxar(); for (let k = 0; k < 8; k++) { const a = k * 0.785; efx.emitir({ x, y: y + 0.7, z, vx: Math.cos(a) * 1.6, vy: 1.2, vz: Math.sin(a) * 1.6, vida: 0.9, cores: [12, 7, 12], tam: 2 }); } }; }, () => { montandoAmigo = false; });
}
async function mostrarParceria() {
  if (portal || telaDoPasse || guarda?.travado) return null; telaDoPasse = { aberta: true }; soltarNota(true); sapo.carga = null; if (voltou || est.jaComecou) salvar();
  const fecha = () => { telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; if (est.menu) est.menu = montarMenu(est.menu.nome); };
  try { const m = await import('../src/parceria/telaParceria.js'); telaDoPasse = m.abrirTelaParceria({ parceria: parceria ?? criarAParceria(), tela, som, pode: temLigacao(), treino: est.fase === 'tutorial' || !voltou && !est.jaComecou, aoFechar: fecha, jogar: () => { if (est.titulo && !est.jaComecou) irParaJogo(); else est.titulo = false; } }); }
  catch (e) { fecha(); avisar('NÃO CONSEGUI ABRIR O JOGO COM AMIGO', 3); }
  return telaDoPasse;
}
function irAteOAmigo() {
  est.titulo = false; const d = parceria?.dele(); if (!d) return avisar(`NÃO ACHEI ${parceria?.nomeDele() ?? 'SEU AMIGO'} AGORA`, 2); if (!parceria.perto()) return avisar(`${parceria.nomeDele()} ESTÁ ${parceria.onde()}. VÁ ATÉ LÁ PARA ENCONTRAR`, 3.4);
  if (d.e !== 'chao' || d.f & 1 || sapo.estado !== 'chao' || sapo.nadando || sapo.grudado || est.trans || est.falas.length || divertido.agora() || banho.agora || est.cronos || est.brinca) return avisar('AGORA NÃO DÁ: OS DOIS PRECISAM ESTAR PARADOS NO CHÃO', 2.6);
  const p = telaDoSapo(); est.trans = { t: 0, dur: 1.2, x: p.x, y: p.y, meio: () => { const q = parceria.dele(); if (!q || !parceria.perto()) return; sapo.colocar(q.x, q.z3, q.y); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; } };
}
/** o nome em cima do amigo, a seta quando ele está fora da tela e as frases prontas dos dois */
function amigoTela() {
  if (!parceria?.jogando() || est.titulo || est.painel || est.trans) return null; const G = parceria.gestos(), baloes = [], poe = (g, x, y, z) => { const q = g && naTela(x, y, z); if (q) baloes.push({ sx: q.x, sy: q.y, texto: g.txt, coaxo: true, idade: g.idade }); }; if (!est.dentro) poe(G.meu, sapo.marcha.x, sapo.y + 1.15, sapo.marcha.z);
  if (!amigo?.visivel || !parceria.perto()) return { baloes, nome: parceria.nomeDele(), onde: parceria.onde() };
  poe(G.dele, amigo.x, amigo.y + 1.35, amigo.z); const d = Math.round(Math.hypot(amigo.x - sapo.x, amigo.y - sapo.y, amigo.z - sapo.z)), v = _t1.set(amigo.x, amigo.y + 1.02, amigo.z), pc = _t2.copy(v).applyMatrix4(camera.matrixWorldInverse); v.project(camera); let sx = (v.x * 0.5 + 0.5) * tela.larg, sy = (0.5 - v.y * 0.5) * tela.alt; if (pc.z > 0) { sx = tela.larg - sx; sy = tela.alt * 2; }
  return { baloes, nome: parceria.nomeDele(), sx, sy, dist: d };
}
/** pagar, recuperar pelo e-mail ou esperar a confirmação. O jogo fica parado atrás, como nas outras telas próprias */
async function mostrarPagar(modo, produto = null) {
  if (portal) return irAoSite();
  if (telaDoPasse || guarda?.travado) return null; telaDoPasse = { aberta: true }; soltarNota(true); sapo.carga = null; if (voltou || est.jaComecou) salvar();
  const fecha = () => { telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; acertarLoja(); if (est.menu) est.menu = montarMenu(est.menu.nome); };
  const porEmail = async (e, c) => { const tinha = passe.completo(), v = tinha ? 'pago' : await passe.porEmail(e, c).catch((x) => x.message), f = await recibos.porEmail(e, c).catch((x) => { if (v !== 'pago' || (tinha && ['pede_codigo', 'codigo', 'vencido', 'calma'].includes(x.message))) throw x; return {}; }); passe.lembrar(e); if (v === 'pago' && !tinha) passeChegou(); const l = [...(v === 'pago' ? [tinha ? 'O PASSE COMPLETO JÁ ESTÁ NESTE APARELHO.' : 'O PASSE COMPLETO VOLTOU!'] : []), ...frasesDaLoja(f)]; if (!l.length) throw new Error(f.motivo ?? v); return l; };
  try { const m = await import('../src/loja/telaPagar.js'); telaDoPasse = m.abrirTelaPagar({ recibos, tela, som, sugestao: passe.emailSalvo(), produto, aoReceber: frasesDaLoja, porEmail, pedirCodigo: passe.pedirCodigo, antesDeSair: () => { if (voltou || est.jaComecou) salvar(); }, aoFechar: fecha }, modo); }
  catch { fecha(); avisar('NÃO CONSEGUI ABRIR A TELA DE PAGAMENTO', 3); }
  return telaDoPasse;
}
/** ao abrir o jogo: o Pix que caiu depois, a conferência do dia e o que foi devolvido */
function conferirLoja() {
  recibos.pronto.then((caiu) => { if (caiu) acertarLoja(); });
  recibos.emSilencio().then((L) => { if (!L.length) return; acertarLoja(); const ganhou = L.filter((f) => f.compra); if (ganhou.length) comprou(ganhou[0]); const foi = L.flatMap((f) => f.perdeu ?? []); if (ganhou.length && !telaDoPasse) avisar(`CHEGOU: ${ganhou.map((f) => nomeDaCompra(f.compra)).join(', ')}`, 5); else if (foi.length) avisar(`COMPRA DEVOLVIDA: ${foi.map(nomeDaCompra).join(', ')}`, 5); }).then(() => passe.pronto).then(moedasDoPasse);
}
/** o Passe Completo também traz moedas: o servidor as entrega uma vez só, ao primeiro aparelho que pedir. Sem rede, fica para a próxima abertura */
let moedasChegaram = '';   // chegaram com a tela do passe aberta: o aviso espera ela fechar (e, no tronco, o "ELE SAIU SOZINHO!")
function moedasDoPasse() {
  if (!passe.completo() || portal) return;
  recibos.moedasDoPasse(passe.compra()).then((f) => { if (f?.moedas) { const l = frasesDaLoja(f); if (l[0] && telaDoPasse) moedasChegaram = l[0]; else if (l[0]) avisar(l[0], 4); } }, () => {});
}
/** contagem anônima: a compra confirmada na volta do pagamento (ou o Pix que caiu depois). Recuperar pelo e-mail em outro aparelho não conta */
const comprou = (r) => { if (r === 'pago' || r?.compra) metrica.marcar('comprou'); return r; };
/** voltou da Stripe com a compra no endereço: limpa o endereço e confere. Sem isso, só a conferência calada do dia */
function conferirPasse() {
  passe.pronto.then(() => { if (est.menu && passe.completo()) est.menu = montarMenu(est.menu.nome, est.menu.sel); });
  const q = new URLSearchParams(location.search), id = q.get('session_id'), daLoja = q.get('loja') === '1' && (id || q.has('mp')); if (daLoja) q.delete('loja'); else conferirLoja();
  if (id) { q.delete('session_id'); history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash); if (daLoja) mostrarPagar('espera').then((x) => x?.esperar(() => recibos.naVolta(id).then(comprou))); else mostrarPasse('espera').then((x) => x?.esperar(() => passe.naVoltaStripe(id).then(comprou))); return; }
  if (q.has('mp')) {   // voltou do Mercado Pago: o que está escrito no endereço não prova nada, só diz qual compra conferir
    const como = q.get('mp'), ordem = /^ORD[A-Z0-9]+$/.test(q.get('order_id') ?? '') ? q.get('order_id') : undefined; for (const k of ['mp', 'order_id', 'collection_id', 'collection_status', 'payment_id', 'status', 'external_reference', 'payment_type', 'merchant_order_id', 'preference_id', 'site_id', 'processing_mode', 'merchant_account_id']) q.delete(k);
    history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash); if (daLoja) mostrarPagar('espera').then((x) => x?.esperar(() => recibos.naVolta(ordem).then(comprou))); else mostrarPasse('espera').then((x) => x?.esperar(() => passe.naVolta(ordem, como).then(comprou))); return;
  }
  passeCalado();
}
/** a conferência calada do passe: a compra que caiu depois, ou a do dia */
function passeCalado() {
  return passe.emSilencio().then((r) => { if (r) { salvar(); if (est.menu) est.menu = montarMenu(est.menu.nome, est.menu.sel); } if (r === 'pago') { comprou(r); mostrarPasse('festa'); capitulosOffline?.(); } });
}
// compra ainda sem resposta: confere quando a internet volta e quando a pessoa volta para a aba, sem precisar fechar o jogo (no máximo uma vez a cada 30 s)
let reconferiu = performance.now();
function reconferir() {
  if (portal || guarda?.travado || telaDoPasse || document.hidden || performance.now() - reconferiu < 30000) return; if (!passe.pendente() && !recibos.pendente()) return; reconferiu = performance.now();
  if (recibos.pendente()) conferirLoja(); if (passe.pendente()) passeCalado();
}
if (!TESTES) { window.addEventListener('online', reconferir); document.addEventListener('visibilitychange', reconferir); }
if (comGuarda) guarda = criarGuarda({ est, sapo, conferirSave: conferirSalvo, aoTravar: async (tipo, prova) => { som.pausar(true); window.__carregando?.fim(); if (!visita && await denunciar(tipo, prova)) return location.reload(); import('../src/security/telaTrava.js').then((m) => m.mostrarTrava(tipo, { renderer, tela, manchas })); } });
let flagrando = false;   // com conta na nuvem, o jogo olha por até 8 s antes de fechar: o servidor só confirma o que continua impossível, e um engasgo isolado nunca vira prova
const vigia = criarVigia({ sapo, pegar: (tipo, quanto) => { if (guarda) { if (!flagrando && temConta()) { flagrando = true; const t0 = Date.now(), olha = setInterval(() => { const prova = { caminho: vigia.caminho() }; if (!confirmar(tipo, prova) && Date.now() - t0 < 8000) return; clearInterval(olha); guarda.travar(tipo, prova); }, 400); } else if (!flagrando) guarda.travar(tipo); } else if (TESTES) (vigia.casos ??= []).push({ tipo, quanto, zona: est.zona, estado: sapo.estado, de: vigia.de && { ...vigia.de }, x: sapo.x, y: sapo.y, z: sapo.z, vx: sapo.vx, vy: sapo.vy, vz: sapo.vz }); } });   // sem a guarda (bancada) só anota
if (depurar) window.__vigia = vigia;
// para testar o céu: ?clima=neblina prende o tempo, ?hora=18 começa nessa hora, ?ritmo=20 acelera o dia
if (TESTES) { const q = new URLSearchParams(location.search), h = parseFloat(q.get('hora')), k = parseFloat(q.get('ritmo'));
  if (CLIMAS.includes(q.get('clima'))) { clima.mudar(q.get('clima')); clima.preso = true; if (clima.nome === 'pos') clima.arcoTem = true; clima.saltar(); }
  if (h >= 0 && h < 24) clima.irParaHora(h); if (k > 0) clima.ritmo = Math.min(200, k); }
if (depurar) window.__jogo = { get pistas() { return pistas; }, alvoAgora: () => proximoAlvo(), feixeAceso: () => feixe.visible, naTela: () => ui.quadros.map((i) => i.tipo), fazEntrega: (c) => entregar(c), deus, entregas, efx, missao: () => missao(), podePlanar: () => podePlanar(),  get vizinhos() { return vizinhos; }, insAtual: () => insAtual(), get ninho() { return ninho; }, get lago() { return lago; }, get anelP() { return anelP; }, get mataB() { return mataB; }, get cap6() { return cap6; }, get noturno() { return noturno; }, irAoLago, entrarNoLago: (c6, i) => entrarNoLago(c6, i), pousarNoLago: (a, r) => pousarNoLago(a, r), entrarNoNinho: (c5, i) => entrarNoNinho(c5, i), get cap5() { return cap5; }, get especiais() { return especiais; }, alto, copa, mirante, bolsa: () => itensDaBolsa(), emprestarTudo, trocarChapeu, abrirMenu, bichos: () => [insetos, bosque.insetos, patio.insetos].flatMap((s) => s.lista), get tesouros() { return tesouros; }, get retorno() { return retorno; }, get trofeus() { return trofeus; }, graficos, opc, noMenu: (p) => ui.noMenu(p), get trava() { return trava; }, get recibos() { return recibos; }, get anuncios() { return anuncios; }, mostrarPagar, acertarLoja, lerSalvo: () => ler().dados, gente, get cap3() { return cap3; }, get serra() { return serra; }, memoria, irSerra: () => { est.titulo = false; est.jaComecou = true; return entrarNaSerra(true); }, sairSerra: (d) => sairDaSerra(true, d), subirSerra: () => { est.titulo = false; est.jaComecou = true; return entrarNaSerra(true, true); }, get cap4() { return cap4; }, testarMalandro: (z) => testarMalandro(z), irAoNinho, irVale: () => irVale(), testarMissao: (e) => comecarTesteDaMissao(e), voltarAoBosque: () => voltarAoBosque(), entrarPelaHistoria: () => entrarPelaHistoria(), bosqueVivo: () => bosque, get divertido() { return divertido; }, abrirMenu: (n) => abrirMenu(n), irParaJogo: () => irParaJogo(), camera, renderer, pantano, irPantano: () => { est.titulo = false; est.jaComecou = true; entrarNoPantano(); }, apertarNota: () => apertarNota(), soltarNota: (c) => soltarNota(c), montar: (z) => prepararMapa(z), voltarAoNinho, LUGARES, DESPENSA, carregarParte, clima, som, tela, ui, treino, patio, irValeDoPatio: (j) => irValeDoPatio(j), coaxar: () => cantar(), lingua: () => lingua(), ler: () => ACOES_MOVEL.estante().f(), controle, altura, insetos, get casa() { return casa; }, est, get sapo() { return sapo; }, mundo, CORREIO, get marcos() { return mundo.marcos.lista; }, cam, CASAS, salvar, eventos, uniformes, moradores, bosque, irBosque: (j) => irBosque(j), irAoNinho, irVale: (j) => irVale(j), tunel, entrar: () => { comecar(); }, irParaJogo: () => { irParaJogo(); } };
const vibrar = (ms) => { if (!opc.vibrar) return; try { navigator.vibrate?.(ms); } catch {} };

// quem está com a palavra agora (só enquanto as letras aparecem): mexe a boca e a cabeça
const quemFala = () => (est.falas.length && !(est.falaLida > 0) ? est.falaQuem : null);
function falar(linhas) {
  // linha sem "NOME:" continua com a voz de quem falou antes
  let q = null; linhas = linhas.map((l) => { const m = l.match(/^([^:]{3,20}):/); if (m) { q = m[1]; return l; } return q ? `${q}: ${l}` : l; }); linhas = divertido.linhas(linhas);
  if (!est.falas.length) est.falaAbriu = est.t;
  est.falas.push(...linhas); if (est.falas.length === linhas.length) est.falaT = 0; }
function avisar(s, t = 2.2) { est.aviso = s; est.avisoT = t; }

// ── o Croac e o castigo (src/security): só para quem está na conta da nuvem, e só com trapaça que o servidor confirmou ──
est.aoNaoVender = () => avisar('A LOJA NÃO VENDE PARA CARTEIRO ENSOPADO', 2.6);
/** o que carrega o sapo agora, para o servidor não confundir vento, tronco ou folha com trapaça */
function oQueLeva() { const E = sapo.embalo; return (sapo.planaW > 0.05 ? PLANANDO : 0) | (sapo.nadando ? NADANDO : 0) | (sapo.estado === 'escala' ? ESCALANDO : 0) | (est.titulo || est.trans || aereo() || sapo.sobre || (E && Math.hypot(E.x, E.z) > 0.3) || gancho()?.ativo || retorno.voando() || divertido.agora() || banho.agora || (est.zona === 'serra' && serra?.trilho) ? LEVADO : 0); }
const recusas = new Map();
/** no castigo, o morador não recebe a carta: diz por quê, com graça, e a carta continua na bolsa */
function recusou(c) { if (!est.castigo) return false; if (!est.falas.length && est.t - (recusas.get(c.id) ?? -99) > 15) { recusas.set(c.id, est.t); falar([`${c.nome}: ${RECUSAS[recusas.size % RECUSAS.length]}`]); } return true; }
let nuvemCastigo = null;
function passoCastigo(dt) {
  if (!est.castigo) { if (nuvemCastigo?.visivel) { nuvemCastigo.some(); sapo.chovendo = 0; } if (sapo.chapeu === 'torto') sapo.vestir(est.chapeuReto ?? 'quepe'); return; }
  if (!est.fantasia && sapo.chapeu !== 'torto') { est.chapeuReto = sapo.chapeu; sapo.vestir('torto'); }
  if (est.titulo) { nuvemCastigo?.some(); return; } (nuvemCastigo ??= criarNuvemDoCastigo((o) => efx.emitir(o))).passo(dt, sapo, cenaAtual());
}
/** tira do save só o que foi trapaceado e recomeça */
function devolver(c) { if (!c.levou && !Object.keys(c.tirar ?? {}).length) return false; const d = ler().dados; if (!d) return false; apagando = true; if (!guardar(semTrapaca(d, c))) { apagando = false; return false; } setTimeout(() => location.reload(), 60); return true; }
async function ouvirCroac() {
  if (visita || portal || (!comGuarda && !window.__croac)) return; const t = window.__croac ?? await saber(); if (!t || guarda?.travado) return; const tinha = est.castigo;
  if (t.castigo) est.castigo = t.c; else if (est.castigo === t.c) { est.castigo = null; if (t.voltou) avisar('O CROAC FEZ AS PAZES: A CHUVA PAROU!', 4); } if (tinha !== est.castigo && (voltou || est.jaComecou)) salvar(); if (!t.pend) return;
  while (telaDoPasse || est.trans || est.montando || !est.carregou) await new Promise((f) => setTimeout(f, 400)); telaDoPasse = { aberta: true }; soltarNota(true); sapo.carga = null;
  const fecha = () => { telaDoPasse = null; ultimo = performance.now(); acum = 0; controle.toques.length = 0; if (est.menu) est.menu = montarMenu(est.menu.nome); t.viu?.(); };
  try { const m = await import('../src/security/telaCroac.js'); telaDoPasse = m.abrirCroac({ pend: t.pend, codigo: t.c.slice(0, 8).toUpperCase(), renderer, tela, manchas, som, vibrar, aoFechar: fecha }); } catch { fecha(); }
}

function passarFala() {
  const linha = est.falas[0], m = linha.match(/^([^:]{3,20}):\s*(.*)$/), texto = tr(m ? m[2] : linha);
  if (est.falaTexto.length < texto.length) est.falaT += 99; else { est.falas.shift(); est.falaT = 0; est.falaTexto = ''; }
}
// botões da tela
controle.reservar((p) => {
  if (est.trans) return true;
  if (est.zona === 'lago' && cap6?.filme() && !est.titulo) { if (cap6.filme().t > 2) cap6.pularCreditos(); return true; }
  if (est.titulo && est.painel?.daPausa) { tocarPainel(p); return true; }
  if (est.titulo) {
    ui.cartoes.foco = null; const h = ui.noMenu(p); if (h) { tocarMenu(h); return true; }
    if (!est.jaComecou && telaInicio.noSapo(p)) telaInicio.coaxar(som);
    return true;
  }
  if (est.painel) { tocarPainel(p); return true; }
  // caindo de alto: qualquer toque na metade direita vale como ROLAR (não precisa achar o botão)
  if (est.perigo && p.x > tela.larg * 0.45) { apertouPulo = true; return true; }
  if (ui.noPedido(p)) { vizinhos.cancelar(); return true; }   // o X do cartãozinho do pedido
  const pa = ui.noAcao(p); if (pa && est.acoes[pa.i]) { est.acoes[pa.i].f(); return true; }
  if (naDica(p) && pistas.podeDica()) { pistas.dica(); return true; }   // o vaga-lume na ponta da bússola
  const b = ui.noBotao(p);
  if (b === 'decorar') { est.decorando = !est.decorando; if (!est.decorando) { devolverCarregado(); casa.mostrarFantasma(null); } som.toque(); if (est.decorando && !est.vistos.decorar) { est.vistos.decorar = true; falar(['CARTEIRO: MODO DECORAR! CHEGUE PERTO DE UM MÓVEL E TOQUE EM MOVER. O QUADRADO VERDE MOSTRA ONDE ELE CABE.']); } return true; }
  if (divertido.pesca.agora && b !== 'som') { divertido.pesca.apertar(); return () => divertido.pesca.soltar(); }   // pescando, a tela toda é o carretel
  if (divertido.rede.agora && b !== 'som') { if (b === 'pulo') divertido.rede.sair(); return true; }
  if (b === 'pulo') { apertouPulo = true; return () => { soltouPulo = true; }; }
  if (b === 'canto') { if (est.zona !== 'pantano' && !podeSoprarAqui() && !(est.zona === 'serra' || aereo())) { cantar(); return true; } apertarNota(); return soltarNota; }
  if (b === 'lingua') { lingua(); return true; }
  if (b === 'carta') { mirarCarta(); return soltarCarta; }
  if (b === 'chapeu') { trocarChapeu(); return true; }
  if (b === 'bolsa') { abrirMenu('bolsa'); return true; }
  if (b === 'amigo') { abrirMenu('amigo'); return true; }
  if (b === 'som') { abrirMenu('pausa'); return true; }
  // a fala só passa tocando na própria caixa de fala: o primeiro toque mostra o texto todo, o segundo vai para a próxima
  const cf = ui.caixaFala();
  if (est.falas.length && cf && p.x >= cf.x && p.x <= cf.x + cf.w && p.y >= cf.y - 12 && p.y <= cf.y + cf.h + 8) {
    passarFala(); return true;
  }
  return false;
});
let apertouPulo = false, soltouPulo = false;
if (window.__pontos) window.__noMenu = () => est.titulo && !est.jaComecou;
// ── menu: início, pausa, opções (som, jogabilidade, câmera) e créditos ──
queueMicrotask(() => { est.pilha = ['principal']; est.menu = montarMenu('principal'); aplicarOpcoes(); });
VOZ.nivel = () => som.nivelVoz();
{ gente.som = som; gente.conheceu = (n) => { const T = est.pv; if (!T || !est.livre || T.vizinhos.includes(n.id)) return; T.vizinhos.push(n.id); (T.avisos ??= []).push(`${T.vizinhos.length}/7: ${n.nome}`); }; }
function aplicarOpcoes() {
  som.volumes({ musica: opc.musica / 5, efeitos: opc.efeitos / 8, vozes: opc.vozes / 8 });
  controle.tam = opc.analogico; if (controle.travado !== opc.travado) { controle.travado = opc.travado; controle.j = null; } cam.segue = opc.segue !== false;
  controle.sens = [0.5, 0.75, 1, 1.4, 1.9][opc.sens - 1]; controle.inverter = opc.inverter;
  cam.dist = [3.4, 4.4, 5.6][opc.distancia]; ui.escalaBotoes = [0.85, 1, 1.25][opc.botoes];
  if (graficos.usa !== opc.grafico || graficos.estilo !== opc.estilo) { graficos.usa = opc.grafico; graficos.aplicar(opc.grafico, opc.estilo); graficos.medidor.pausar(); }
}
// primeira vez neste aparelho: placa de vídeo de entrada ou pouca memória já começam no BÁSICO; os outros, no MÉDIO
if (opc.grafico === null) { opc.grafico = gpuFraca(nomeDaGpu(renderer.getContext()), navigator.deviceMemory) ? 0 : 1; opc.graficoAuto = true; salvarOpcoes(opc); }
/** abaixo de 30 quadros no começo da partida: troca para o BÁSICO; se a pessoa escolheu a qualidade à mão, só avisa */
function vigiarQuadros(ms) {
  if (graficos.lento) { if (!est.titulo && !est.falas.length && !(est.avisoT > 0)) { avisar(graficos.lento === 'trocou' ? 'GRÁFICOS NO BÁSICO, PARA O JOGO CORRER LISO' : 'JOGO LENTO? OPÇÕES, GRÁFICOS, BÁSICO', 5); graficos.lento = null; } }
  if (est.titulo && est.jaComecou || est.trans || document.hidden || opc.grafico === 0) { graficos.medidor.pausar(); return; }
  const lento = graficos.medidor.amostra(ms, graficos.alivio); if (graficos.medidor.apertado && opc.graficoAuto !== false) graficos.aliviar(); if (!lento || graficos.avisou) return;
  graficos.avisou = true;
  if (opc.graficoAuto === false) { graficos.lento = 'avisa'; return; }
  opc.grafico = 0; salvarOpcoes(opc); aplicarOpcoes(); graficos.lento = 'trocou'; if (est.menu?.nome === 'graficos') est.menu = montarMenu('graficos', est.menu.sel);
}
const NOMES_TELA = { som: 'SOM', jogabilidade: 'JOGABILIDADE', camera: 'CÂMERA', graficos: 'GRÁFICOS' };
let comprasLidas = false; Promise.all([passe.pronto, recibos.pronto]).then(() => { comprasLidas = true; }, () => {});   // até conferir as compras do aparelho, nenhum anúncio: quem pagou não vê nem de relance
const trava = criarTrava(), anuncios = criarAnuncios({ livre: () => !comprasLidas || recibos.semAnuncios(), mostrarVazio: !!window.__pontos });
// compra em reais: a trava parental abre por cima da loja; só com um adulto autorizando a tela de pagamento abre. Quem cobra e entrega é o servidor
let autorizado = null;
const TEXTO = (id) => (id === SEM_ANUNCIOS ? '0% DE ANÚNCIOS NOS MENUS, PARA SEMPRE, E UM CUPOM ÚNICO DE 50% PARA A PRÓXIMA COMPRA.' : id === PASSE_LOJA ? `CAPÍTULOS 3 A 6, 0% DE ANÚNCIOS E ${MOEDAS_DO_PASSE} MOEDAS.` : id.startsWith('skin_') ? 'ROUPA DO SAPO: SÓ ENFEITE, NÃO MUDA O PULO.' : `${PACOTES.find((p) => p.id === id).moedas} MOEDAS PARA SKINS, CASAS E MÓVEIS.`);
const reais = { pacotes: () => [...PACOTES, ...ESPECIAIS].map((p) => ({ ...p, ...(!p.moedas && { dela: () => (p.id === PASSE_LOJA ? passe.completo() : p.id === SEM_ANUNCIOS ? recibos.semAnuncios() : recibos.tem(p.id)) }) })), direto: DIRETO, preco, pacotePara, cupom: () => recibos.cupom(), recuperar: () => { mostrarPagar('email'); },
  pedir: (item) => { trava.pedir(item); autorizado = { id: item.id, nome: item.nome, centavos: item.centavos, texto: TEXTO(item.id) }; est.titulo = true; est.pilha = ['trava']; est.menu = montarMenu('trava'); } };
window.addEventListener('keydown', (e) => {   // a conta da trava também aceita o teclado
  if (est.menu?.nome !== 'trava' || e.repeat) return; const k = trava.doTeclado(e); if (!k) return; e.preventDefault();
  if (k === 'OK' && trava.estado() === 'autorizado') fecharTrava(true); else trava.tecla(k);
});
// no computador, o teclado também faz o que o toque faz: setas (ou WASD) escolhem, Enter confirma, Esc volta. Jogando, Enter passa a fala
// ou usa o que está por perto, e Esc ou P pausam. Andar, pular, coaxar e a câmera continuam em controle.js
const SETAS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || telaDoPasse || e.target?.closest?.('input, textarea, a, button')) return;
  const seta = SETAS[e.code], ok = e.code === 'Enter' || e.code === 'NumpadEnter', esc = e.code === 'Escape', emTela = est.titulo || est.painel; if (!seta && !ok && !esc && e.code !== 'KeyP' && e.code !== 'KeyH' && !(emTela && e.code === 'Space')) return;
  if (est.trans || est.montando || guarda?.travado || (est.zona === 'lago' && cap6?.filme()) || (e.repeat && !(seta && emTela))) return;
  if (emTela) { controle.toques.length = 0; controle.teclas.clear(); e.preventDefault(); }   // a tecla é do menu: o sapo não anda nem pula com ela
  const P = est.painel, m = est.menu; if (e.code === 'KeyH') { if (!emTela && !e.repeat) pistas.dica(); return; }
  if (P) {
    if (esc) agirNoPainel({ tipo: 'fechar' });
    else if (seta && P.itens.length) { const n = P.itens.length, i = Math.max(0, Math.min(n - 1, P.sel + (seta[1] || seta[0]))); agirNoPainel({ tipo: 'item', i }); P.pag = Math.floor(P.sel / (P.porPag ?? 8)); }
    else if (!seta && P.fazer && P.itens[P.sel]) agirNoPainel({ tipo: 'acao' });
  } else if (est.titulo) {
    if (!m) return;
    if (m.nome === 'trava') { if (esc) fecharTrava(false); return; }   // a conta tem teclado próprio, logo acima
    if (esc || e.code === 'KeyP') { if (est.pilha.length > 1) { som.toque(); voltarMenu(); } else if (m.nome !== 'principal') { som.toque(); est.titulo = false; } return; }
    const q = ui.cartoes.escolhido(m); if (seta) { if (q?.comLados && seta[0]) tocarMenu({ i: q.i, lado: seta[0] }); else ui.cartoes.andar(m, ...seta); } else if (q) tocarMenu(q); else ui.cartoes.andar(m, 0, 1);
  } else if (esc || e.code === 'KeyP') { if (est.jaComecou) abrirMenu('pausa'); }
  else if (ok) { if (est.falas.length) passarFala(); else if (est.acoes?.length) est.acoes[0].f(); }
});
function fecharTrava(sim) { const p = autorizado; autorizado = null; est.titulo = false; est.menu = null; if (est.painel) refazerPainel(); if (sim && p && trava.usar(p.id, p.centavos)) mostrarPagar('pagar', p); }
function irMenu(n) { est.pilha.push(n); est.menu = montarMenu(n); }
/** depois da coroação, a noite estrelada liga e desliga na pausa de qualquer mapa */
const itemNoturno = () => (noturno?.livre() ? [{ rot: noturno.on() ? 'CORREIO NOTURNO: DESLIGAR' : 'CORREIO NOTURNO: LIGAR', cor: 12, f: () => { est.titulo = false; noturno.trocar(); } }] : []);
const itemPasse = () => (portal ? [{ rot: 'PASSE COMPLETO — SITE OFICIAL', acao: 'passe', cor: 10, f: irAoSite }] : [{ rot: 'PASSE COMPLETO', acao: 'passe', cor: 10, f: () => { mostrarPasse(); } }]);
function voltarMenu() { est.pilha.pop(); est.menu = montarMenu(est.pilha[est.pilha.length - 1] ?? 'principal'); est.menu.dir = -1; }
/** IDIOMA: PT / EN. A interface e as falas trocam na hora; as placas de madeira do Pântano, que são 3D, na próxima vez que o jogo abre */
const itemIdioma = (canto) => ({ rot: window.__idioma.botao(), acao: 'idioma', canto, f: () => { window.__idioma.trocar().then((ok) => { falaDe = null; if (est.menu) { const t0 = est.menu.t0; est.menu = montarMenu(est.menu.nome, est.menu.sel); est.menu.t0 = t0; } if (!ok) avisar('SEM INTERNET PARA TROCAR O IDIOMA. TENTE DE NOVO.', 4); }); } });
/** os menus de quem está jogando com um amigo: o convidado não mexe no mundo do anfitrião nem na nuvem daqui */
function menuDeDois(nome, m) {
  if (portal) return m; const P = parceria;
  if (nome === 'principal' && visita) m.itens = [{ rot: 'ENTRAR NA PARTIDA', acao: 'continuar' }, { rot: 'JOGAR COM AMIGO', acao: 'amigo', f: () => { mostrarParceria(); } }, { rot: 'SAIR DA PARTIDA', acao: 'sairDaPartida', f: () => P?.sair() }, ...m.itens.filter((i) => i.acao === 'opcoes' || i.pe || i.canto)];
  if (nome === 'opcoes' && visita) m.itens = m.itens.filter((i) => i.acao !== 'nuvem');
  if (nome === 'pausa' && visita) m.itens = m.itens.filter((i) => !/TREINO/.test(i.rot));
  if (nome === 'pausa' && !est.teste && est.fase !== 'tutorial') m.itens.splice(1, 0, P?.ativa() ? { rot: 'AMIGO', ir: 'amigo', cor: 12 } : { rot: 'JOGAR COM AMIGO', cor: 12, f: () => { mostrarParceria(); } });
  return m;
}
function montarMenu(nome, sel = 0) {
  let m;
  if (nome === 'amigo') m = { titulo: parceria?.jogando() ? `COM ${parceria.nomeDele()}` : 'JOGAR COM AMIGO', linhas: parceria?.jogando() ? [] : ['ESPERANDO O AMIGO...'], itens: [{ rot: 'VOLTAR AO JOGO', acao: 'jogar' }, ...(parceria?.jogando() ? [...GESTOS.map((g, i) => ({ rot: g, f: () => { est.titulo = false; parceria.gesto(i); } })), { rot: 'IR ATÉ O AMIGO', cor: 12, f: irAteOAmigo }] : []), { rot: 'CÓDIGO E PARTIDA', f: () => { mostrarParceria(); } }] };
  else if (nome === 'principal') m = { rodape: true, itens: [...(portal ? itemPasse() : []), ...(testeSerra ? [{ rot: 'TESTAR A SERRA', acao: 'pantanoSerra' }] : []), ...(testePantano ? [{ rot: 'TESTAR O PÂNTANO', acao: 'pantanoMissao' }, { rot: 'DA ETAPA 3', acao: 'pantanoEtapa3' }, { rot: 'EXTRAS', acao: 'pantanoExtras' }, { rot: 'PASSEIO LIVRE', acao: 'pantano' }, { rot: 'MALANDROS', acao: 'malandros' }] : []), ...(voltou ? [{ rot: 'CONTINUAR', acao: 'continuar' }] : []), { rot: voltou ? 'NOVO JOGO' : 'COMEÇAR', acao: 'novo' }, { rot: 'OPÇÕES', acao: 'opcoes' }, ...(portal ? [] : [{ rot: 'JOGAR COM AMIGO', acao: 'amigo', f: () => { mostrarParceria(); } }]), { rot: 'NUVEM', acao: 'nuvem', f: () => { mostrarNuvem(); } }, { rot: 'CRÉDITOS', acao: 'creditos' }, ...(!portal ? itemPasse() : []), { rot: 'TERMOS DE USO', ir: 'ler:termos', pe: true }, { rot: 'PRIVACIDADE', ir: 'ler:privacidade', pe: true }, { rot: 'SOBRE', acao: 'sobre', pe: true, f: abrirSobre }, itemIdioma(true)] };
  else if (TESTES && nome === 'malandros') m = { titulo: 'TESTE DOS MALANDROS', linhas: ['COMEÇA COM 120 MOEDAS E NÃO MEXE NO JOGO SALVO.'], itens: [{ rot: 'O PEDINTE', acao: 'malandro-vale' }, { rot: 'OS TRÊS COCOS', acao: 'malandro-bosque' }, { rot: 'A LAMA', acao: 'malandro-pantano' }, { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (TESTES && nome === 'pausa' && est.teste?.malandro) m = { titulo: 'TESTE DOS MALANDROS', linhas: ['O JOGO SALVO FICA COMO ESTAVA.'], itens: [{ rot: 'VOLTAR AO TESTE', acao: 'jogar' }, { rot: 'DE NOVO', acao: 'malandro-' + est.teste.malandro }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: 'SAIR DO TESTE', acao: 'inicio' }] };
  else if (testeSerra && nome === 'pausa' && est.zona === 'serra' && est.teste?.serra) m = { titulo: 'TESTE DA SERRA', linhas: [`MONTOU A SERRA EM ${(serra.tempos.total / 1000).toFixed(1)} S (${(serra.tempos.tudo / 1000).toFixed(1)} S CONTANDO GUARDAR O VALE). SEGREDOS: ${serra.segredos.achados.size}/${serra.segredos.total}.`, 'A TRILHA LEVA DA BOCA DA SERRA ATÉ A NASCENTE.', 'NO PAREDÃO, SEGURE A NOTA E MIRE NA PAREDE LISA.', 'O TOBOGÃ COMEÇA NA BEIRADA DO CAMPO ALTO.'], itens: [{ rot: 'VOLTAR AO TESTE', acao: 'jogar' }, { rot: 'IR PARA UM LUGAR', acao: 'serraLugares' }, { rot: 'EXPERIMENTAR ROUPAS', acao: 'serraRoupas' }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: 'DESCER AO VALE', acao: 'serraVale' }, { rot: 'SAIR DO TESTE', acao: 'inicio' }] };
  else if (nome === 'pausa' && est.zona === 'serra') m = { titulo: 'SERRA DOS ECOS', linhas: cap4.linhas(), itens: [{ rot: 'VOLTAR AO JOGO', acao: 'jogar' }, ...itemNoturno(), { rot: `MELHORIAS (${est.selos} SELO${est.selos === 1 ? '' : 'S'})`, acao: 'melhorias' }, ...(est.c4.pista ? [{ rot: 'PLACAR DA CORRIDA', ir: 'placarSerra' }] : []), { rot: 'SEGREDOS E LUGARES', ir: 'segredosSerra' }, { rot: `TROFÉUS ${trofeus.ganhos()}/${trofeus.lista.length}`, acao: 'trofeus' }, { rot: 'COMO JOGAR', acao: 'como' }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: som.mudo() ? 'LIGAR O SOM' : 'DESLIGAR O SOM', acao: 'mudo' }, ...(NINHO && cap5?.conhece() ? [{ rot: 'VOLTAR AO NINHO', cor: 12, f: () => { est.titulo = false; irAoNinho(false); } }] : []), { rot: 'DESCER AO VALE', acao: 'serraVale' }, { rot: 'MENU INICIAL', acao: 'inicio' }] };
  else if (nome === 'placarSerra') m = { titulo: 'CORRIDA DA SERRA', linhas: cap4.corrida.placar(), itens: [...(window.__corrida ? [{ rot: 'RESUMO (TESTE)', ir: 'corrida:resumo' }] : []), { rot: 'VOLTAR', acao: est.pilha?.length > 1 ? 'voltar' : 'jogar' }] };
  else if (nome === 'segredosSerra') m = { titulo: `SEGREDOS DA SERRA ${est.c4.segredos.length}/${serra.segredos.total}`, linhas: [...serra.segredos.nomes.map(([id, n]) => (est.c4.segredos.includes(id) ? n : '? ? ? ? ?')), `LUGARES: ${est.c4.lugares.length}/${serra.areas.length}`], itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (testeSerra && nome === 'serraLugares') m = { titulo: 'IR PARA...', itens: [...serra.areas.map((a, i) => ({ rot: a.nome, acao: 'serra-' + i })), { rot: 'VOLTAR', acao: 'jogar' }] };
  else if (NINHO && nome === 'pausa' && est.zona === 'lago') m = { titulo: 'LAGO REAL', linhas: [...cap6.linhas(), ...(window.__pontos && est.teste ? ['PASSEIO DE TESTE: O JOGO SALVO NÃO MUDA.'] : [])], itens: [{ rot: 'VOLTAR AO JOGO', acao: 'jogar' }, ...(cap6.podeJogar() ? itemNoturno() : []), ...(est.c6?.coroado ? [{ rot: 'PLACAR DA REGATA', ir: 'placarRegata' }] : []), ...(window.__pontos && !cap6.regata.correndo() ? [{ rot: 'IR PARA...', ir: 'lagoIlhas' }] : []), { rot: 'COMO JOGAR', acao: 'como' }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: som.mudo() ? 'LIGAR O SOM' : 'DESLIGAR O SOM', acao: 'mudo' }, { rot: 'VOLTAR AO NINHO', cor: 11, f: () => { est.titulo = false; voltarAoNinho(); } }, { rot: est.teste ? 'SAIR DO TESTE' : 'MENU INICIAL', acao: 'inicio' }] };
  else if (nome === 'placarRegata') m = { titulo: 'REGATA REAL', linhas: cap6.regata.placar(), itens: [{ rot: 'VOLTAR', acao: est.pilha?.length > 1 ? 'voltar' : 'jogar' }] };
  else if (window.__pontos && nome === 'lagoIlhas') m = { titulo: 'IR PARA...', itens: [...lago.areas.map((a) => ({ rot: a.nome, f: () => { est.titulo = false; pousarNoLago(a.id); } })), { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (window.__pontos && nome === 'lagoPontos') {
    const T = ['vale', 'bosque', 'pantano', 'serra', 'ninho'], q = (n, mais) => ({ chegou: true, selos: T.slice(0, n), postos: [], luzes: n > 1 ? [0, 1, 2] : [], serra: n > 3, ...mais }), fim = q(5, { postos: T, coroado: true, fase: 'fim', cartao: true, creditos: true, noturno: { livre: true } }), Q4 = ['dalia', 'remo', 'dingo', 'prata'], cartas = { cartas: Q4, trato: Q4, lotus: [0, 1, 2], boias: 3, sinos: 3, espelho: true };
    m = { titulo: 'LAGO REAL: COMEÇAR EM...', linhas: ['PASSEIO À PARTE: O JOGO SALVO NÃO MUDA.'], itens: [['CHEGADA NO CAIS', {}, 'cais'], ['1. SELO DO VALE', q(0), 'cais'], ['2. SELO DO BOSQUE', q(1), 'bosque'], ['3. SELO DO PÂNTANO', q(2), 'pantano'], ['4. SELO DA SERRA', q(3), 'serra'], ['5. SELO DO NINHO', q(4), 'topo'], ['CARTA DOS JARDINS', q(5, { postos: T }), 'jardins'], ['CARTA DOS BARQUEIROS', q(5, { postos: T }), 'vila'], ['CARTA DOS SINOS', q(5, { postos: T }), 'sinos'], ['CARTA DO ESPELHO', q(5, { postos: T }), 'espelho'], ['6. PRAÇA E PONTE', q(5, cartas), 'praca'], ['7. TORRE: COROAÇÃO', q(5, { ...cartas, postos: T }), 'torre'], ['8. FESTA DO REI', { ...fim, ...cartas }, 'torre'], ['REGATA REAL', { ...fim, ...cartas, regata: {} }, 'vila'], ['PEDIDOS REAIS', { ...fim, ...cartas }, 'cais'], ['9. CORREIO NOTURNO', { ...fim, noturno: { livre: true, on: true } }, 'cais']].map(([rot, c6, i]) => ({ rot, f: () => entrarNoLago(c6, i) })).concat({ rot: 'VOLTAR', acao: 'voltar' }) };
  }
  else if (NINHO && nome === 'pausa' && est.zona === 'ninho') m = { titulo: 'NINHO DAS NUVENS', linhas: [...cap5.linhas(), ...(window.__pontos && est.teste ? ['PASSEIO DE TESTE: O JOGO SALVO NÃO MUDA.'] : [])], itens: [{ rot: 'VOLTAR AO JOGO', acao: 'jogar' }, ...(window.__pontos ? [{ rot: 'IR PARA...', ir: 'ninhoIlhas' }] : []), { rot: 'COMO JOGAR', acao: 'como' }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: som.mudo() ? 'LIGAR O SOM' : 'DESLIGAR O SOM', acao: 'mudo' }, ...itemNoturno(), ...(serra ? [{ rot: 'DESCER AO CUME', cor: 11, f: () => { est.titulo = false; descerAoCume(); } }] : []), { rot: est.teste ? 'SAIR DO TESTE' : 'MENU INICIAL', acao: 'inicio' }] };
  else if (window.__pontos && nome === 'ninhoIlhas') m = { titulo: 'IR PARA...', itens: [...[...ninho.areas, ...ninho.novas].map((a) => ({ rot: a.nome, f: () => { est.titulo = false; pousarNoNinho(a); } })), { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (window.__pontos && nome === 'ninhoPontos') {
    const f = ['urbano', 'teca', 'ventinho', 'zum', 'arquivo', 'cegonha'], l = ninhoIds, q = (etapa, mais) => ({ etapa, falou: f, lugares: l, treino: ['varal', 'redemoinho'], ...mais });
    m = { titulo: 'NINHO: COMEÇAR EM...', linhas: ['PASSEIO À PARTE: O JOGO SALVO NÃO MUDA.'], itens: [['DO COMEÇO', {}, 0], ['1. TREINO', { falou: ['urbano'], lugares: ['varanda'] }, 0], ['2. ÓCULOS NO VARAL', q('teca'), 1], ['3. PEGA-VENTO', q('pega', { pega: 0 }), 0], ['4. ARQUIVO', q('separar'), 3], ['5. CHUVA DE CARTAS', q('chuva'), 4], ['6. ÚLTIMA CARTA', q('ultima'), 4], ['7. EXTRAS', q('fim', { gancho: true, prova: 'feita', penas: [0, 1, 2], cartao: true, real: true }), 0], ['8. PROVA DOS CÉUS', q('fim', { gancho: true }), 4], ['9. MAR DE NUVENS', q('fim', { gancho: true, prova: 'penas', penas: [] }), 0], ...['JARDIM SUSPENSO', 'MOINHO DE VENTO', 'OFICINA DAS PIPAS', 'ILHA DA CHUVA', 'BIBLIOTECA CAÍDA', 'NINHAL', 'FAROL DO CÉU'].map((nome, k) => [nome, q('fim', { gancho: true, prova: 'feita', penas: [0, 1, 2], cartao: true, real: true, desceu: true, caixas: [], segredos: [] }), 5 + k])].map(([rot, c5, i]) => ({ rot, f: () => entrarNoNinho(c5, i) })).concat({ rot: 'VOLTAR', acao: 'voltar' }) };
  }
  else if (nome === 'pausa' && est.teste) m = { titulo: 'TESTE DO PÂNTANO', linhas: ['NOTA, TOQUE CURTO: ABRE UMA CLAREIRA EM VOLTA.', 'NOTA, SEGURAR E SOLTAR: SOPRO. ABRE UM CORREDOR', 'E EMPURRA O TRONCO. O DEDO DA ESQUERDA MIRA.', 'EM CIMA DO TRONCO, SOPRE PARA TRÁS PARA ANDAR.', 'ATOLOU NA LAMA? SEGURE O PULO ATÉ 3/4 E SOLTE.'], itens: [{ rot: 'VOLTAR AO TESTE', acao: 'jogar' }, { rot: 'RECOMEÇAR', acao: 'pantanoDeNovo' }, { rot: 'OPÇÕES', acao: 'opcoes' }, { rot: 'SAIR DO TESTE', acao: 'inicio' }] };
  else if (nome === 'pausa') m = { titulo: `PULO NÍVEL ${sapo.nivelPulo}/5 - COAXO NÍVEL ${est.prog.nivelCoaxo}/6 - ${est.moedas ?? 0} MOEDAS`, ...(est.zona === 'bosque' && mataB?.linhas().length ? { linhas: mataB.linhas() } : est.zona === 'pantano' && !est.livre && anelP?.linhas().length ? { linhas: anelP.linhas() } : {}), itens: [{ rot: 'VOLTAR AO JOGO', acao: 'jogar' }, ...(portal ? itemPasse() : []), ...(est.zona === 'patio' ? [] : itemNoturno()), ...(cap4.conhece() && !est.dentro && !est.teste && est.fase !== 'tutorial' ? [{ rot: 'VOLTAR À SERRA', acao: 'subirSerra' }] : []), ...(!portal ? itemPasse() : []), { rot: 'COMO JOGAR', acao: 'como' }, { rot: `MELHORIAS (${est.selos} SELO${est.selos === 1 ? '' : 'S'})`, acao: 'melhorias' }, { rot: `SEGREDOS E LUGARES ${Object.keys(est.segredos ?? {}).length + Object.keys(est.lugares ?? {}).length}/${SEGREDOS.length + mundo.marcos.lista.length}`, acao: 'segredos' }, ...(est.fase === 'tutorial' ? [] : [{ rot: `TROFÉUS ${trofeus.ganhos()}/${trofeus.lista.length}`, acao: 'trofeus' }]), { rot: 'OPÇÕES', acao: 'opcoes' }, est.fase === 'tutorial' ? { rot: 'PULAR O TREINO', acao: 'pularTreino' } : { rot: 'REFAZER O TREINO', acao: 'treino' }, { rot: som.mudo() ? 'LIGAR O SOM' : 'DESLIGAR O SOM', acao: 'mudo' }, { rot: 'MENU INICIAL', acao: 'inicio' }] };
  else if (nome === 'melhorias') m = { titulo: `MELHORIAS - VOCÊ TEM ${est.selos} SELO${est.selos === 1 ? '' : 'S'}`, linhas: ['CADA NÍVEL CUSTA MAIS UM SELO. SELOS VÊM DAS CARTAS,', 'DOS MISTÉRIOS E DOS SEGREDOS DO BREJO.'],
    itens: [...Object.entries(MELHORIAS).filter(([, u]) => !u.se || u.se()).map(([k, u]) => { const n = est.up[k] ?? 0, custo = n + 1; return { rot: `${u.nome} ${n}/${u.max}`, val: n >= u.max ? 'MÁXIMO' : `${custo} SELO${custo > 1 ? 'S' : ''}`, acao: 'up:' + k }; }), { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'segredos') m = { titulo: `SEGREDOS DO BREJO ${Object.keys(est.segredos ?? {}).length}/${SEGREDOS.length}`, linhas: SEGREDOS.map((q) => (est.segredos?.[q.id] ? q.nome : '? ? ? ? ?')), itens: [{ rot: `MISTÉRIOS DA VOLTA ${retorno.feitos()}/${retorno.total}`, ir: 'volta', cor: 10 }, { rot: `SACOS PERDIDOS ${tesouros.achados()}/${tesouros.total}`, acao: 'sacos' }, { rot: `BRINCADEIRAS E ATALHOS ${tesouros.brinc.vencidas() + tesouros.troncos.vencidos()}/${tesouros.brinc.lista.length + tesouros.troncos.lista.length}`, acao: 'brincadeiras' }, { rot: `LUGARES DESCOBERTOS ${Object.keys(est.lugares ?? {}).length}/${mundo.marcos.lista.length}`, acao: 'lugares' }, ...(est.c4?.fase === 'fim' ? ALTOS.map((A) => ({ rot: `${A.nome} ${A.feitos(feitoNoAlto(A))}/${A.total}`, ir: A.menu })) : []), { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (ALTOS.some((A) => A.menu === nome)) { const A = ALTOS.find((q) => q.menu === nome), f = feitoNoAlto(A); m = { titulo: `${A.nome} ${A.feitos(f)}/${A.total}`, linhas: [...A.salas.map((q) => (f.segredos.includes(q.id) ? q.nome : '? ? ? ? ?')), `CAIXAS DO ALTO ${f.caixas.length}/${A.arremesso.caixas.length}`], itens: [{ rot: 'VOLTAR', acao: 'voltar' }] }; }
  else if (nome === 'volta') m = { titulo: `MISTÉRIOS DA VOLTA ${retorno.feitos()}/${retorno.total}`, linhas: retorno.linhas(), itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'brincadeiras') m = { titulo: 'BRINCADEIRAS E ATALHOS', linhas: [...tesouros.brinc.linhas(), ...tesouros.troncos.linhas()], itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'sacos') m = { titulo: `CARTAS PERDIDAS ${tesouros.achados()}/${tesouros.total}`, linhas: tesouros.sacos.map((s) => (est.sacos.includes(s.i) ? corta(s.txt, 24) + '...' : '? ? ? ? ?')), itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'lugares') m = { titulo: `LUGARES DESCOBERTOS ${Object.keys(est.lugares ?? {}).length}/${mundo.marcos.lista.length}`, linhas: mundo.marcos.lista.map((q) => (est.lugares?.[q.id] ? q.nome : '? ? ? ? ?')), itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'como') m = { titulo: 'COMO JOGAR', linhas: !controle.toque ? [
    'W, A, S, D OU AS SETAS: ANDA',
    'ARRASTAR O MOUSE, OU Q/E: GIRA A CÂMERA',
    'ESPAÇO: PULO ALTO. GRUDADO NA PEDRA: PULA PARA A DA FRENTE',
    'SEGURAR ESPAÇO E SOLTAR: MEGA PULO (GASTA FÔLEGO)',
    'CAINDO DO ALTO: ESPAÇO PARA ROLAR',
    'F: LÍNGUA. COME INSETOS (A BARRA VERDE É A FOME)',
    'C: COAXO. ACORDA COISAS E ABRE BOTÕES DE FLOR',
    ...(est.c3?.sopro ? ['SEGURAR C E SOLTAR: SOPRO, PARA ONDE ELE OLHA'] : []),
    'V: SEGURAR E SOLTAR ARREMESSA A CARTA',
    'ENTER: PASSA A CONVERSA E USA O QUE ESTÁ PERTO',
    'ESC OU P: PAUSA',
    'BARRA AZUL: FÔLEGO. PARADO NO CHÃO, ELE VOLTA',
    'ENCOSTE NUMA ÁRVORE PARA SUBIR (COM AS VENTOSAS)',
    opc.facil ? 'A SETA AMARELA NA BORDA MOSTRA A PRÓXIMA ENTREGA' : 'O ENVELOPE NA BÚSSOLA DÁ O RUMO. H: UM VAGA-LUME GUIA'] : [
    'DEDO NA ESQUERDA DA TELA: ANDA (POUCO: PULINHO CURTO)',
    'DEDO NA DIREITA DA TELA: GIRA A CÂMERA',
    'SETA: PULO ALTO. GRUDADO NA PEDRA: PULA PARA A DA FRENTE',
    'SEGURAR A SETA E SOLTAR: MEGA PULO (GASTA FÔLEGO)',
    'CAINDO DO ALTO: TOQUE EM ROLAR (OU DO LADO DIREITO)',
    'LÍNGUA: COME INSETOS (A BARRA VERDE É A FOME)',
    'NOTA: COAXO. ACORDA COISAS E ABRE BOTÕES DE FLOR',
    ...(est.c3?.sopro ? ['SEGURAR A NOTA E SOLTAR: SOPRO, PARA ONDE ELE OLHA'] : []),
    'BARRA AZUL: FÔLEGO. PARADO NO CHÃO, ELE VOLTA',
    'ENCOSTE NUMA ÁRVORE PARA SUBIR (COM AS VENTOSAS)',
    opc.facil ? 'A SETA AMARELA NA BORDA MOSTRA A PRÓXIMA ENTREGA' : 'O ENVELOPE NA BÚSSOLA DÁ O RUMO. PERDIDO? TOQUE NO VAGA-LUME'], itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'bolsa') m = { titulo: 'BOLSA DO CARTEIRO', linhas: noCorreio() ? [] : ['NO CORREIO TEM TAMBÉM: CARTAS DO DIA E VENDA DE PEIXES.'], itens: [...itensDaBolsa().map((a) => ({ rot: a.rot, ic: a.icone, cor: a.cor ?? 10, f: () => { est.titulo = false; a.f(); if (est.painel) est.painel.daBolsa = true; } })), { rot: 'VOLTAR AO JOGO', acao: 'jogar' }] };
  else if (window.__corrida && nome.startsWith('corrida:')) m = window.__corrida.tela(nome.slice(8), { ir: irMenu, avisar, correr: () => { est.titulo = false; cap4.corrida.comecar(); }, voltar: est.pilha?.length > 1 ? 'voltar' : 'jogar' });
  else if (window.__pontos && (nome === 'pontos' || nome === 'bosquePontos' || nome === 'anelPontos')) {
    const ir = (so) => window.__pontos.filter(([rot]) => (rot.startsWith('BOSQUE') ? 'B' : rot.startsWith('ANEL') ? 'A' : '') === so).map(([rot, d]) => ({ rot: so ? rot.slice(rot.indexOf(':') + 2) : rot, f: () => { apagando = true; apagarTudo(); localStorage.setItem('correio-do-brejo-v2', JSON.stringify(d)); location.reload(); } }));
    if (nome === 'bosquePontos') m = { titulo: 'BOSQUE: COMEÇAR EM...', linhas: ['TROCA A PARTIDA SALVA NESTE APP DE TESTE.'], itens: [...ir('B'), { rot: 'VOLTAR', acao: 'voltar' }] };
    else if (nome === 'anelPontos') m = { titulo: 'PÂNTANO: COMEÇAR EM...', linhas: ['TROCA A PARTIDA SALVA NESTE APP DE TESTE.'], itens: [...ir('A'), { rot: 'VOLTAR', acao: 'voltar' }] };
    else m = { titulo: 'PULAR PARA', linhas: ['TROCA A PARTIDA SALVA NESTE APP DE TESTE.', 'NA SERRA: PAUSA, VOLTAR À SERRA.'], itens: [{ rot: `PASSE (TESTE): ${passe.emTeste() ? 'LIGADO' : 'DESLIGADO'}`, cor: 14, f: () => { passe.trocarTeste(); est.menu = montarMenu('pontos'); } }, ...(NINHO ? [{ rot: 'LAGO REAL: O FINAL', cor: 10, ir: 'lagoPontos' }, { rot: 'NINHO: VOAR', cor: 12, ir: 'ninhoPontos' }] : []), { rot: 'BOSQUE NOVO', cor: 11, ir: 'bosquePontos' }, { rot: 'PÂNTANO NOVO', cor: 12, ir: 'anelPontos' }, ...ir(''), { rot: 'VOLTAR', acao: 'voltar' }] };
  }
  else if (nome === 'opcoes') m = { titulo: 'OPÇÕES', itens: [...(window.__pontos ? [{ rot: 'PULAR PARA (TESTE)', ir: 'pontos' }] : []), { rot: 'GRÁFICOS', acao: 'tela:graficos' }, { rot: 'SOM', acao: 'tela:som' }, { rot: 'JOGABILIDADE', acao: 'tela:jogabilidade' }, { rot: 'CÂMERA', acao: 'tela:camera' }, { rot: 'SALVAR / CARREGAR NA NUVEM', acao: 'nuvem', f: () => { mostrarNuvem(); } }, itemIdioma(), { rot: 'PARA OS RESPONSÁVEIS', ir: 'responsaveis' }, { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (portal && nome === 'portal') m = { titulo: 'SITE OFICIAL', linhas: ['OS CAPÍTULOS 3 A 6, A LOJA E O SAVE NA NUVEM FICAM NO SITE', 'CROACXPRESS.COM.BR. PEÇA A UM ADULTO PARA IR COM VOCÊ.'], itens: [{ rot: 'ABRIR O SITE', cor: 10, f: () => { window.open(OFICIAL, '_blank', 'noopener'); } }, { rot: 'VOLTAR', acao: est.pilha.length > 1 ? 'voltar' : 'jogar' }] };
  else if (nome === 'responsaveis') m = { titulo: 'PARA OS RESPONSÁVEIS', linhas: ['LIVRE PARA TODOS OS PÚBLICOS. PARA JOGAR, NENHUM DADO PESSOAL', 'É PEDIDO. A COMPRA E O SAVE NA NUVEM SÃO PARA ADULTOS.'], itens: [{ rot: 'POLÍTICA DE PRIVACIDADE', ir: 'ler:privacidade' }, { rot: 'TERMOS DE USO', ir: 'ler:termos' }, { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome.startsWith('ler:')) m = telaLeitura(nome.slice(4));
  else if (nome === 'trava') m = telaTrava(trava, fecharTrava);
  else if (TELAS[nome]) m = { titulo: NOMES_TELA[nome], linhas: nome === 'graficos' ? [...PERFIS[opc.grafico ?? 1].diz, ESTILOS[opc.estilo].diz] : undefined, itens: [...TELAS[nome].map((t) => (t.opcoes ? { rot: t.rot, partes: t.opcoes, marcada: t.qual(opc), op: t } : { rot: t.rot, val: t.val(opc), op: t })), { rot: 'VOLTAR', acao: 'voltar' }] };
  else if (nome === 'creditos') m = { titulo: 'CRÉDITOS', linhas: ['UM JOGO DE CAIO,', 'FEITO COM MUITO AMOR.', '', 'MÚSICAS E SONS: FEITOS PARA O JOGO.', 'SAPO: BASE DE QUATERNIUS (CC0).', 'MORADORES: POLY BY GOOGLE E JEREMY (CC-BY 3.0).', 'MOTOR 3D: THREE.JS.'], itens: [{ rot: 'VOLTAR', acao: 'voltar' }] };
  else m = { titulo: 'COMEÇAR DO ZERO?', linhas: ['O PROGRESSO SALVO SERÁ APAGADO.'], itens: [{ rot: 'SIM, COMEÇAR', acao: 'apagar' }, { rot: 'NÃO', acao: 'voltar' }] };
  m = menuDeDois(nome, m); m.nome = nome; m.sel = Math.min(sel, m.itens.length - 1); m.t0 = performance.now() / 1000; m.dir = 1; return m;
}
function abrirMenu(nome) { if (nome === 'pausa' && est.fase === 'tutorial') est.tut.pausou = true; est.titulo = true; est.pilha = [nome]; est.menu = montarMenu(nome); som.toque(); }
function tocarMenu(h) {
  const it = est.menu.itens[h.i]; est.menu.sel = h.i; som.ligar(); som.toque();
  if (it.op) { if (it.op.opcoes) { if (h.parte === undefined) return; it.op.escolhe(opc, h.parte); } else it.op.muda(opc, h.lado); salvarOpcoes(opc); aplicarOpcoes(); const t0 = est.menu.t0; est.menu = montarMenu(est.menu.nome, h.i); est.menu.t0 = t0; return; }
  if (it.f) { it.f(); return; }
  const ir = irMenu; if (it.ir) { ir(it.ir); return; }
  const a = it.acao;
  if (a === 'continuar') irParaJogo();
  else if (a === 'novo') { if (voltou) ir('confirmar'); else irParaJogo(); }
  else if (a === 'pantano') irPantano();
  else if (testeSerra && a === 'pantanoSerra') entrarNaSerra();
  else if (testeSerra && a === 'serraRoupas') { est.titulo = false; trocarChapeu(); }
  else if (testeSerra && a === 'serraLugares') abrirMenu('serraLugares');
  else if (a === 'subirSerra') { est.titulo = false; entrarNaSerra(false, true); }
  else if (a === 'serraVale') { est.titulo = false; sairDaSerra(); }
  else if (testeSerra && a?.startsWith('serra-')) { est.titulo = false; irParaNivel(serra.areas[+a.slice(6)]); }
  else if (a === 'pantanoMissao') testarMissao();
  else if (a === 'pantanoEtapa3') testarMissao(true);
  else if (a === 'pantanoExtras') testarMissao('extras');
  else if (TESTES && a === 'malandros') ir('malandros');
  else if (TESTES && a?.startsWith('malandro-')) testarMalandro(a.slice(9));
  else if (a === 'pantanoDeNovo') { est.titulo = false; if (est.livre) entrarNoPantano(); else testarMissao(); }
  else if (a === 'apagar') { recibos.guardarSobra(est.moedasP); apagando = true; apagarTudo(); location.reload(); }
  else if (a === 'opcoes') ir('opcoes');
  else if (a === 'melhorias') ir('melhorias');
  else if (a.startsWith('up:')) {
    const k = a.slice(3), u = MELHORIAS[k], n = est.up[k] ?? 0, custo = n + 1;
    if (n >= u.max) avisar('JÁ ESTÁ NO MÁXIMO!', 1.5);
    else if (est.selos < custo) avisar(`FALTAM ${custo - est.selos} SELO${custo - est.selos > 1 ? 'S' : ''}`, 1.8);
    else { est.selos -= custo; est.up[k] = n + 1; aplicarMelhorias(); if (k === 'coracoes') est.vida = vidaMax(); if (k === 'folego') sapo.stamina = sapo.folegoMax; som.presente(); avisar(`${u.nome}: ${u.txt(est.up[k])}!`, 2.4); salvar(); }
    const t0 = est.menu.t0; est.menu = montarMenu('melhorias', h.i); est.menu.t0 = t0;
  }
  else if (a.startsWith('tela:')) ir(a.slice(5));
  else if (a === 'creditos') ir('creditos');
  else if (a === 'trofeus') trofeus.abrir(true);
  else if (a === 'segredos') ir('segredos');
  else if (a === 'lugares') ir('lugares');
  else if (a === 'sacos') ir('sacos');
  else if (a === 'brincadeiras') ir('brincadeiras');
  else if (a === 'como') ir('como');
  else if (a === 'voltar') voltarMenu();
  else if (a === 'jogar') { est.titulo = false; }
  else if (a === 'treino') { est.titulo = false; irTreino(); }
  else if (a === 'pularTreino') { est.titulo = false; est.tut.passo = TUT.length; est.falas.length = 0; tutorial(); est.falas.length = 0; if (est.zona === 'patio') irValeDoPatio(); }
  else if (a === 'mudo') { som.alternar(); const t0 = est.menu.t0; est.menu = montarMenu('pausa', h.i); est.menu.t0 = t0; }
  else if (a === 'inicio') { salvar(); if (!est.trans) est.trans = { t: 0, dur: 1.3, x: tela.larg / 2, y: tela.alt / 2, meio: () => location.reload() }; }
}
// da tela inicial para o jogo: um círculo fecha no sapo do lago e abre no sapo do jogo (sem corte seco)
function irParaJogo() {
  if (est.trans) return;
  const novo = !voltou || est.apagou, fase = est.fase;
  const DICAS = ['DICA: SEGURE O PULO PARA CARREGAR O MEGA PULO', 'DICA: ROLE NO POUSO E NÃO FICA TONTO', 'DICA: OS MORADORES ADORAM UMA CONVERSA', 'DICA: SELOS DO CARTEIRO COMPRAM MELHORIAS', 'DICA: TEM SEGREDO ATÉ ONDE NINGUÉM OLHA', 'DICA: CARTEIRO COM FOME PULA CURTINHO'];
  const c = novo || fase === 'tutorial' ? { titulo: 'DIA 1', sub: 'O TREINO DO CARTEIRO NOVO', dica: 'CARREGANDO A BOLSA DE CARTAS...', cena: 'treino' }
    : { titulo: 'DE VOLTA AO VALE', sub: fase === 'fim' ? 'O BREJO ESTÁ VERDINHO DE NOVO' : 'AS CARTAS ESTÃO ESPERANDO', dica: DICAS[Math.floor(Math.random() * DICAS.length)], cena: 'vale', volta: true };
  est.trans = { t: 0, dur: 3.4, tipo: 'carta', ...c, meio: comecar };
  som.carta();
}
/** atalhos de teste: fecha a tela, deixa o mapa pronto e só então vai */
function comMapaPronto(z, vai) { const p = LUGARES[z] && comMapa(z); if (!p) return vai(); est.montando = { f: 0, rot: '', ja: true }; return p().then(() => { est.montando = null; vai(); }, (e) => { console.error(e); location.reload(); }); }
function comecar() {
  est.titulo = false; tela.cheia(); som.ligar(); aplicarOpcoes();
  if (est.jaComecou) return; est.jaComecou = true; metrica.marcar('comecou_jogo'); setTimeout(acertarLoja, 0); setTimeout(adiantar, 9000);
  if (est.nasce) { const [x, z, r, onde, y] = est.nasce; est.nasce = null; comMapaPronto(onde, () => { if (onde === 'bosque') irBosque(true); else if (onde === 'pantano') entrarPelaHistoria(); sapo.colocar(x, z, y); sapo.rumo = sapo.rumoAlvo = r; cam.yaw = r + Math.PI; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); }); }   // só nos pontos do app de teste
  const recado = { restaurado: 'JOGO SALVO COM DEFEITO: VOLTEI AO ÚLTIMO PONTO BOM', reiniciado: 'JOGO SALVO COM DEFEITO: COMEÇANDO DE NOVO' }[est.salvoEstado]; if (recado) setTimeout(() => avisar(recado, 5), 1500);
  const lp = TESTES ? +(new URLSearchParams(location.search).get('licao') ?? 0) : 0;   // teste: ?licao=5 começa o treino na lição 5
  if (lp > 0) { irTreino(); est.tut.passo = Math.min(TUT.length - 1, lp - 1); return; }
  if (!voltou) { est.tutFeito = 0; irTreino(); est.faseAntes = null; return; }
  if (est.fase === 'tutorial') { irTreino(); return; }
  if ((est.tutFeito ?? 0) < 2) { irTreino(); return; }   // o treino novo ainda não foi feito: passa por ele uma vez
  avisar('BEM-VINDO DE VOLTA, CARTEIRO!', 2.5);
  // de volta ao jogo: só um bom-dia curto (as instruções longas ficaram no treino)
  falar([est.cartasDia?.length ? 'CHEFE DO CORREIO: BOM DIA, CARTEIRO! TEM CARTA NA BOLSA: ' + (opc.facil ? 'SIGA A LUZ AMARELA.' : 'OLHE O DESENHO NO ENVELOPE.') : 'CHEFE DO CORREIO: BOM DIA, CARTEIRO! O BREJO SENTIU SUA FALTA.']);
}
/** página de teste: todas as roupas e casas emprestadas para experimentar, sem gastar moeda e sem entrar no save */
function emprestarTudo() { for (const id of [...Object.keys(SKINS), ...DE_MISSAO]) est.skins[id] ??= 'teste'; selarRoupas(est); est.casas ??= {}; for (const id in MORADIAS) if (MORADIAS[id].moedas) est.casas[id] ??= 'teste'; est.folhas ??= {}; for (const id in PLANADORES) if (PLANADORES[id].moedas) est.folhas[id] ??= 'teste'; }
function trocarChapeu() {
  if (testeSerra) emprestarTudo();
  if (est.zona !== 'patio') { if (!est.falas.length && !divertido.agora() && !banho.agora) divertido.abrirGuardaRoupa(); return; }   // no treino a coroa só troca o chapéu
  if (est.castigo) { avisar('O QUEPE SÓ DESENTORTA QUANDO A CHUVA PARAR', 2.4); return; }
  const ops = [...est.chapeus, null];
  const i = ops.indexOf(sapo.chapeu), prox = ops[(i + 1) % ops.length];
  sapo.vestir(prox); salvar();
  avisar(CHAPEUS_NOMES[prox]?.[0] ?? 'SEM CHAPÉU', 1.4);
  som.toque();
}
// coaxo que se vê: balão "RIBBIT!", papo inflando duas vezes e anel de notinhas
const RIBBITS = ['RIBBIT!', 'RIBBIT!', 'RIBBIT!', 'CROAC!', 'RIBBIT RIBBIT!'];
function coaxoVisual() {
  const R2 = cap3?.extras.fino() ? ['(CRÓ)', '(PIU?)', '(CRIC!)'] : divertido.ribbits() ?? RIBBITS; est.ribbit = { t: est.t, txt: R2[Math.floor(Math.random() * R2.length)] };
  sapo.coaxar?.(); vibrar(18);
}
function cantar() {
  if (est.t - est.cantoT < 1.0) return;
  cap3?.extras.antesDoCoaxo(); est.cantoT = est.t; parceria?.coaxou(); uniformes.canto.value.set(sapo.x, sapo.y + 0.6, sapo.z, est.t); som.coaxar(); ganharXp('coaxo', 1); if (!est.dentro && est.zona === 'vale') eventos.sinal('coaxo');
  coaxoVisual(); tesouros.coaxo(); retorno.coaxo(); pistas.coaxo(); if (!est.dentro) (est.zona === 'vale' ? mundo : est.zona === 'patio' ? patio : null)?.taboas.sacudir(sapo.x, sapo.z, 3, efx.emitir);
  for (let k = 0; k < 10; k++) { const a = k * 0.63; efx.emitir({ x: sapo.x, y: sapo.y + 0.7, z: sapo.z, vx: Math.cos(a) * 1.8, vy: 1.2, vz: Math.sin(a) * 1.8, vida: 0.9, cores: [14, 14, 8, 2], tam: 2 }); }
  if (est.zona === 'pantano') { pantano.coaxo(sapo.x, sapo.z, buffAtivo('MENTA') ? 1 : 0); est.pv.toques++; gente.ouviu(sapo); if (!est.livre) { anelP?.cantou(raioCoaxo()); cap3.coaxou(); } return; }
  if (est.zona === 'serra') { serra.toque(sapo, raioCoaxo()); if (!est.teste?.serra) cap4.coaxou(); return; }
  if (est.zona === 'bosque') { cantarBosque(); return; }
  if (est.zona === 'lago') { lago.regia.coaxo(sapo); cap6.coaxou(); return; }
  if (aereo()) return;
  if (est.zona === 'patio') { if (est.fase === 'tutorial' && !treino.aceso && Math.hypot(treino.potePos.x - sapo.x, treino.potePos.z - sapo.z) < raioCoaxo() + 0.6) { treino.acender(); som.carta(); ganharXp('coaxo', 2); for (let k = 0; k < 20; k++) { const a = k * 0.31; efx.emitir({ x: treino.potePos.x, y: treino.potePos.y, z: treino.potePos.z, vx: Math.cos(a) * 1.2, vy: 0.6 + Math.random(), vz: Math.sin(a) * 1.2, grav: -0.3, vida: 1.6, cores: [10, 10, 7], tam: 1 }); } } return; }
  ag.perturbar(sapo.x, sapo.z, 0.06, 2);
  // mistério do poço: ele responde ao coaxo e pede uma canção de três coaxos
  const P = vila.poco;
  if (Math.hypot(P.x - sapo.x, P.z - sapo.z) < 3) {
    setTimeout(() => som.eco(), 500);
    est.ecos = [...est.ecos.filter((t) => est.t - t < 6), est.t];
    if (est.mist.poco === 0) { est.mist.poco = 1; salvar(); falar(['ECO: ...COAXAR... COAXAR... COAXAR...', 'ECO: FAZ TANTO TEMPO QUE NINGUÉM CANTA PRA MIM... CANTE TRÊS VEZES SEGUIDAS?']); }
    else if (est.mist.poco === 1 && est.ecos.length >= 3) {
      est.mist.poco = 2; som.presente(); vibrar([30, 50, 30]); if (est.final) P.agua.visible = true; selo();
      falar(['ECO: QUE CANÇÃO LINDA! OBRIGADO, SAPINHO.', 'ECO: VOU CONTAR UM SEGREDO: NO ALTO DO MORRO, PERTO DO DEUS SAPO, TEM UMA PLAQUINHA COM UM CORAÇÃO.']);
    }
  }
  // o coaxo acende os potes de vaga-lume e faz as pedras do coral cantarem de volta
  for (const v of mundo.vagalumes) if (!v.aceso && Math.hypot(v.x - sapo.x, v.z - sapo.z) < raioCoaxo()) { acender(v); som.carta(); avisar(`VAGA-LUMES ${mundo.vagalumes.filter((q) => q.aceso).length}/${mundo.vagalumes.length}`, 1.6); salvar(); }
  if (est.fase === 'tutorial' && !treino.aceso && Math.hypot(treino.potePos.x - sapo.x, treino.potePos.z - sapo.z) < raioCoaxo()) { treino.acender(); som.carta(); ganharXp('coaxo', 2); }
  for (const p of mundo.pedrasCoral) if (Math.hypot(p.x - sapo.x, p.z - sapo.z) < raioCoaxo()) {
    som.notaPedra(p.nota); for (let k = 0; k < 6; k++) efx.emitir({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - 0.5) * 1.2, vy: 1.4, vz: (Math.random() - 0.5) * 1.2, grav: 0, vida: 1.2, cores: [10, 14, 7], tam: 2 });
    if (!p.cantou) { p.cantou = true; avisar(`CORAL ${mundo.pedrasCoral.filter((q) => q.cantou).length}/${mundo.pedrasCoral.length}`, 1.6); salvar(); }
  }
  // esconderijos das gotas: o botão de flor abre com cantoria; os outros, se estiverem perto, só farfalham um pouquinho
  for (const e of mundo.esconderijos) if (!e.aberto) {
    const d = Math.hypot(e.x - sapo.x, e.z - sapo.z);
    if (e.tipo === 'flor' && d < raioCoaxo() + 0.4) setTimeout(() => abrirEsconderijo(e), 350 + d * 120);
    else if (d < 5) e.tremor = 1 - d / 7;
  }
}
// abre um esconderijo: troca a peça (flor aberta, cacos, folhas espalhadas) e mostra a gota, ou a surpresa de um falso
function abrirEsconderijo(e) {
  if (e.aberto) return;
  mundo.abrir(e); est.abertos = mundo.esconderijos.map((q, i) => (q.aberto ? i : -1)).filter((i) => i >= 0); salvar();
  const cores = { flor: [14, 8, 7, 10], pedra: [13, 6, 5], folhas: [9, 4, 15, 2] }[e.tipo];
  for (let k = 0; k < 14; k++) { const a = k * 0.45; efx.emitir({ x: e.x, y: e.y + (e.tipo === 'flor' ? 0.9 : 0.4), z: e.z, vx: Math.cos(a) * (e.tipo === 'pedra' ? 2.4 : 1.4), vy: 1.6 + Math.random() * 1.5, vz: Math.sin(a) * (e.tipo === 'pedra' ? 2.4 : 1.4), grav: e.tipo === 'folhas' ? 2.5 : 9, vida: e.tipo === 'folhas' ? 1.4 : 0.8, cores, tam: e.tipo === 'pedra' ? 2 : 1 }); }
  if (e.tipo === 'pedra') { som.quebra(); vibrar([20, 30, 20]); } else som.toque();
  if (e.gi >= 0) { setTimeout(() => som.gota(), 250); avisar({ flor: 'A FLOR ABRIU... E TINHA UMA GOTA DORMINDO NELA!', pedra: 'CRAC! UMA GOTA ESTAVA PRESA NA PEDRA!', folhas: 'DEBAIXO DAS FOLHAS: UMA GOTA ESCONDIDA!' }[e.tipo], 2.4); }
  else if (e.surpresa) setTimeout(() => { if (!est.falas.length) falar([e.surpresa]); }, 400);
}
// tombo forte perto de uma pedra rachada (queda alta, cambalhota ou pouso do mega pulo) racha a pedra de vez
function tomboPerto(forte) {
  if (!forte || est.dentro) return;
  for (const e of mundo.esconderijos) if (!e.aberto && e.tipo === 'pedra' && Math.hypot(e.x - sapo.x, e.z - sapo.z) < 2.4) abrirEsconderijo(e);
  for (const e of mundo.esconderijos) if (!e.aberto && e.tipo === 'folhas' && Math.hypot(e.x - sapo.x, e.z - sapo.z) < 1.3) abrirEsconderijo(e);
}

function entregar(c) {
  c.entregue = true; entregas.entregou(c, sapo); som.carta(); vibrar([20, 40, 20]); setTimeout(() => { ganharMoedas(15); ganharSelos(1); }, 600);
  falar([`CARTEIRO: CROACXPRESS! CARTA PRA ${c.nome}!`, ...c.fala, ...pistas.aoEntregar(c)]);
  if (c.presente === 'flor' && !est.chapeus.includes('flor')) { est.chapeus.push('flor'); setTimeout(() => avisar('GANHOU: FLOR NA CABEÇA (BOTÃO DA COROA)', 3), 4000); }
  if (CASAS.every((q) => q.entregue) && est.fase === 'cartas') {
    est.fase = 'lenda';
    falar(['CARTEIRO: TODO MUNDO DO VALE ESTÁ SOFRENDO COM A SECA...', 'CARTEIRO: A DONA CORUJA SABE DE TUDO. VOU PERGUNTAR PRA ELA O QUE FAZER.']);
  }
  salvar();
}
function acender(v, quieto = false) {
  v.aceso = true;
  if (!quieto) for (let k = 0; k < 16; k++) efx.emitir({ x: v.x, y: v.y, z: v.z, vx: (Math.random() - 0.5) * 2, vy: 0.5 + Math.random(), vz: (Math.random() - 0.5) * 2, grav: -0.2, vida: 1.6, cores: [10, 10, 7], tam: 1 });
}
const coruja = CASAS.find((c) => c.id === 'coruja');
const pedidos = () => ({ gotas: Math.min(GOTAS_PEDIDO, est.gotas), luzes: mundo.vagalumes.filter((v) => v.aceso).length, coral: mundo.pedrasCoral.filter((p) => p.cantou).length });
const pedidosProntos = () => { const p = pedidos(); return p.gotas >= GOTAS_PEDIDO && p.luzes >= mundo.vagalumes.length && p.coral >= mundo.pedrasCoral.length; };
// história: o que acontece ao chegar em cada lugar, por fase
// ── treino: pulos altos e de parede treinam as pernas, coaxos treinam a voz ──
const XP_PULO = [0, 12, 30, 55, 90], XP_COAXO = [0, 10, 25, 45, 70, 100];
function ganharXp(tipo, n) {
  const P = est.prog;
  if (tipo === 'pulo') {
    P.xpPulo += n; const nv = XP_PULO.filter((x) => P.xpPulo >= x).length;
    if (nv > sapo.nivelPulo) { sapo.nivelPulo = nv; som.presente(); avisar(`PERNAS MAIS FORTES! PULO NÍVEL ${nv}/5`, 2.5); salvar(); }
  } else {
    P.xpCoaxo += n; const nv = XP_COAXO.filter((x) => P.xpCoaxo >= x).length;
    if (nv > P.nivelCoaxo) { P.nivelCoaxo = nv; som.presente(); avisar(`COAXO MAIS FORTE! NÍVEL ${nv}/6`, 2.5); salvar(); }
  }
}
const raioCoaxo = () => 1.9 + 0.3 * est.prog.nivelCoaxo + (buffAtivo('DOCE') ? 1.2 : 0);
// ── tutorial no pátio de treino atrás do correio: uma mecânica de cada vez, com o chefe do correio ──
const perto2 = (p, r) => Math.hypot(p.x - sapo.x, p.z - sapo.z) < r;
const CH = 'CHEFE DO CORREIO: ';
// lição: título, gesto ilustrado (painel na tela), botão que pisca, objetivo, alvo (luz amarela) e quando conta como feita
const TUT = [
  { titulo: 'ANDAR', gesto: 'andar', fala: [CH + 'BOM DIA! EU SOU O CHEFE DO CORREIO. HOJE É O SEU PRIMEIRO DIA, E AQUI NO QUINTAL DA ESCOLA VOCÊ APRENDE O BÁSICO.', CH + 'ARRASTE O DEDO NA METADE ESQUERDA DA TELA PARA ANDAR. VÁ ATÉ A PLACA!'],
    rot: 'ANDE ATÉ A PLACA', alvo: () => treino.placa, ok: () => perto2(treino.placa, 1.5) },
  { titulo: 'OLHAR EM VOLTA', gesto: 'camera', fala: [CH + 'AGORA ARRASTE NA METADE DIREITA DA TELA: A CÂMERA GIRA E VOCÊ OLHA EM VOLTA.'], rot: 'GIRE A CÂMERA', ok: () => ((controle.giroTotal ?? 0) - est.tut.giro0) > 1.2 },
  { titulo: 'PULINHOS', gesto: 'forca', fala: [CH + 'DENTRO DO CÍRCULO PEQUENO, O SAPO ANDA. PASSOU PARA O CÍRCULO DE FORA, ELE VAI AOS PULINHOS: QUANTO MAIS LONGE O DEDO, MAIS COMPRIDO.', CH + 'PULE DE PEDRA EM PEDRA ATÉ A ÚLTIMA.'],
    rot: () => `PEDRAS ${est.tut.pedras ?? 0}/4`, inicio: () => { est.tut.pedras = 0; }, alvo: () => { const p = treino.pedras[Math.min(3, est.tut.pedras ?? 0)]; return { ...p, y: p.topo }; },
    ok: () => { const p = treino.pedras[est.tut.pedras]; if (p && perto2(p, 0.8) && sapo.estado === 'chao' && sapo.y > p.topo - 0.12) { est.tut.pedras++; som.toque(); } return est.tut.pedras >= 4; } },
  { titulo: 'CAPIM ALTO', gesto: 'andar', fala: [CH + 'O CAPIM ALTO SE ABRE QUANDO VOCÊ PASSA. ATRAVESSE ATÉ A BANDEIRINHA AMARELA.'],
    rot: 'ATRAVESSE O CAPIM', alvo: () => treino.bandeira, ok: () => perto2(treino.bandeira, 1.2) },
  { titulo: 'PULO ALTO', gesto: 'botao', botao: 'pulo', fala: [CH + 'O BOTÃO DA SETA, EMBAIXO NA DIREITA, É O PULO ALTO. SUBA NAQUELE CAIXOTE!', CH + 'PULAR GASTA FÔLEGO: A BARRINHA AZUL. PAROU NO CHÃO, ELA ENCHE DE NOVO.'], rot: 'SUBA NO CAIXOTE',
    alvo: () => ({ ...treino.caixote, y: treino.caixote.topo }), ok: () => perto2(treino.caixote, 1.05) && sapo.y > treino.caixote.topo - 0.15 },
  { titulo: 'MEGA PULO', gesto: 'segurar', botao: 'pulo', fala: [CH + 'AGORA SEGURE A SETA SEM SOLTAR: O SAPO AGACHA E CARREGA.', CH + 'QUANDO A BARRINHA AZUL ESTIVER TODA PISCANDO, SOLTE! É O MEGA PULO.'],
    rot: 'SEGURE A SETA, ENCHA E SOLTE', inicio: () => { est.tut.mega = false; }, ok: () => est.tut.mega,
    depois: () => { patio.comemorar(); return [CH + 'ISSO SIM É PULO! LÁ NAS NUVENS!']; } },
  { titulo: 'PULO DE PAREDE', gesto: 'parede', botao: 'pulo', fala: [CH + 'TEM UM ENVELOPE NO ALTO DO MURO. SAPO TEM VENTOSA NOS DEDOS: ENTRE NO MEIO DOS MUROS, PULE NA PEDRA E ELE GRUDA!', CH + 'A LINHA DE PONTINHOS MOSTRA ONDE O PULO VAI DAR. TOQUE NA SETA E VÁ DE UM MURO PARA O OUTRO, ATÉ LÁ EM CIMA.', CH + 'MAS CUIDADO: FICAR GRUDADO GASTA O FÔLEGO, A BARRA AZUL DO LADO DO SAPO. ACABOU, ELE ESCORREGA. NO CHÃO, ENCHE DE NOVO.'],
    rot: 'SUBA O MURO E PEGUE O ENVELOPE', alvo: () => ({ ...treino.envelope, y: treino.envelope.y - 0.5 }),
    ok: () => { const e = treino.envelope; const ok = Math.hypot(e.x - sapo.x, e.z - sapo.z) < 1.15 && Math.abs(sapo.y - (e.y - 0.25)) < 0.95; if (ok) { treino.envelopeM.visible = false; som.carta(); } return ok; } },
  { titulo: 'CAMBALHOTA', gesto: 'cambalhota', botao: 'pulo', queda: 2.6, fala: [CH + 'AGORA PULE LÁ DE CIMA! NA QUEDA APARECE UM BOTÃO GRANDE, ROLAR. TOQUE NELE, OU EM QUALQUER LUGAR DO LADO DIREITO.', CH + 'O SAPO VIRA UMA BOLINHA, GIRA NO AR E POUSA DE PÉ. SE ESQUECER, FICA UM POUQUINHO TONTO.'],
    rot: 'PULE DO ALTO E ROLE', inicio: () => { est.tut.rolou = est.tut.tontou = false; est.tut.tombos = 0; est.tut.volta = 1.2; }, ok: rolouNoTreino,
    depois: () => (est.tut.rolou ? (patio.comemorar(), [CH + 'QUE CAMBALHOTA LINDA!']) : [CH + 'A TONTURA JÁ PASSA. SE PREFERIR, NA PAUSA, EM OPÇÕES, JOGABILIDADE, LIGUE O ROLAR SOZINHO.']) },
  { titulo: 'COGUMELO', gesto: 'cogumelo', fala: [CH + 'COGUMELO VERMELHO É TRAMPOLIM! PULE EM CIMA E QUIQUE DUAS VEZES.'],
    rot: () => `QUIQUE NO COGUMELO ${Math.min(2, est.tut.quiques ?? 0)}/2`, inicio: () => { est.tut.quiques = 0; }, alvo: () => treino.cogumelo, ok: () => (est.tut.quiques ?? 0) >= 2 },
  { titulo: 'LÍNGUA', gesto: 'botao', botao: 'lingua', fala: [CH + 'A BARRINHA VERDE, LÁ EM CIMA, É A SUA FOME. COM A BARRIGA VAZIA O PULO FICA CURTINHO.', CH + 'TOQUE NO BOTÃO DA LÍNGUA PERTO DE UM INSETO E NHAC! COMA TRÊS MOSCAS.'],
    rot: () => `COMA 3 MOSCAS (${Math.min(3, est.tut.comidas)}/3)`, inicio: () => { est.tut.comidas = 0; insAtual().chamar(sapo.x, sapo.z, 6); }, ok: () => est.tut.comidas >= 3 },
  { titulo: 'COAXO', gesto: 'botao', botao: 'canto', fala: [CH + 'E O BOTÃO DA NOTA É O SEU COAXO: RIBBIT!', CH + 'COAXE PERTO DAQUELE POTE PARA ACORDAR OS VAGA-LUMES.'],
    rot: 'COAXE PERTO DO POTE', alvo: () => treino.potePos, ok: () => treino.aceso },
  { titulo: 'TREINAR', gesto: 'nivel', fala: [CH + 'REPAROU? QUANTO MAIS VOCÊ PULA ALTO, MAIS FORTE FICAM AS PERNAS. QUANTO MAIS COAXA, MAIS LONGE VAI A VOZ.'], ok: () => true },
  { titulo: 'NADAR', gesto: 'nadar', fala: [CH + 'SAPO NADA BEM! NA ÁGUA, É SÓ ARRASTAR O DEDO.', CH + 'TEM UMA CARTA EM CIMA DE UMA FOLHA, NA LAGOINHA. VÁ BUSCAR!'],
    rot: 'BUSQUE A CARTA NA LAGOINHA', alvo: () => treino.boia, ok: () => { const ok = perto2(treino.boia, 1.0); if (ok) { treino.boiaM.visible = false; som.carta(); } return ok; } },
  { titulo: 'ENTREGA', gesto: 'carta', get fala() { return opc.facil ? this.facil : this.novo; }, facil: [CH + 'CARTEIRO ENTREGA CARTAS! A LUZ AMARELA E A SETA NA BORDA DA TELA MOSTRAM ONDE.', CH + 'LEVE ESSA CARTA ATÉ A CAIXA VERMELHA, PERTO DA ESCOLA.'],
    novo: [CH + 'CARTEIRO ENTREGA CARTAS! LÁ NO ALTO TEM UMA BÚSSOLA: O ENVELOPE MOSTRA PARA QUE LADO FICA A CASA.', CH + 'PERTO DO LUGAR OS VAGA-LUMES DANÇAM. SE TRAVAR, CHAME O VAGA-LUME GUIA, NA PONTA DA BÚSSOLA.', CH + 'LEVE ESSA CARTA ATÉ A CAIXA VERMELHA, PERTO DA ESCOLA.'],
    rot: 'ENTREGUE A CARTA NA CAIXA', alvo: () => treino.caixa, ok: () => perto2(treino.caixa, 2.1),
    depois: () => { ganharMoedas(10); treino.bandeirinha.rotation.z = -1.3; patio.comemorar(); return [CH + 'ENTREGOU, GANHOU! CADA CARTA ENTREGUE RENDE MOEDAS.']; } },
  { titulo: 'GUARDA-ROUPA', gesto: 'botao', botao: 'chapeu', fala: [CH + 'TODO CARTEIRO TEM ESTILO. O BOTÃO DA COROA, NO CANTO DE CIMA, TROCA O CHAPÉU. EXPERIMENTE!'],
    rot: 'TROQUE O CHAPÉU', inicio: () => { est.tut.chapeu0 = sapo.chapeu; }, ok: () => sapo.chapeu !== est.tut.chapeu0,
    depois: () => { if (sapo.chapeu !== 'quepe') { sapo.vestir('quepe'); } return [CH + 'ESTILOSO! MAS EM SERVIÇO É DE QUEPE: VOLTEI O UNIFORME.']; } },
  { titulo: 'PAUSA', gesto: 'botao', botao: 'som', fala: [CH + 'O BOTÃO DE DUAS BARRINHAS, AO LADO DA COROA, PAUSA O JOGO. LÁ TEM O "COMO JOGAR", O SOM E AS OPÇÕES. ABRA E VOLTE.'],
    rot: 'ABRA A PAUSA E VOLTE', inicio: () => { est.tut.pausou = false; }, ok: () => est.tut.pausou && !est.titulo },
  { titulo: 'DIPLOMA', gesto: 'diploma', fala: [CH + 'PRONTO! VOCÊ É OFICIALMENTE UM CARTEIRO DO BREJO!', CH + 'ABRI O PORTÃO DO QUINTAL. LÁ FORA TEM CARTAS ESPERANDO POR VOCÊ. BOA ENTREGA!'], ok: () => true },
];
// lição da cambalhota: errou, o Chefe leva o sapo de volta para o alto e ele tenta de novo (na terceira, segue o treino)
function voltarAoAlto() { est.trans = { t: 0, dur: 1.3, x: tela.larg / 2, y: tela.alt / 2, meio: () => { const a = treino.alto; sapo.colocar(a.x, a.z, a.y); sapo.tonto = 0; sapo.stamina = sapo.folegoMax; est.tut.volta = 1; } }; }
function rolouNoTreino() {
  const T = est.tut; if (T.rolou) return true;
  if (T.tontou) { T.tontou = false; T.tombos++; if (T.tombos >= 3) return true; avisar('QUASE! DE NOVO: TOQUE EM ROLAR', 2.4); T.volta = 0.9; }
  // está no chão (errou, escorregou ou a lição começou lá embaixo): um instante e volta para o alto do muro
  if (sapo.estado === 'ar' || est.trans || sapo.y > treino.alto.y - 0.3) T.volta = Math.max(T.volta, 0.6); else if ((T.volta -= 1 / 60) <= 0) { T.volta = 9; voltarAoAlto(); }
  return false;
}
function tutorial() {
  if (est.trans) return;   // espera o cartão de viagem abrir
  const t = est.tut, p = TUT[t.passo];
  if (!p) { metrica.marcar('fim_treino'); if (!est.vistos.seloTreino) { est.vistos.seloTreino = true; ganharSelos(1, 'DIPLOMA'); } est.fase = est.faseAntes ?? 'cartas'; est.faseAntes = null; est.tutFeito = 2; est.licaoT = null;
    if (est.zona === 'patio') { est.tutSair = true; patio.abrirPortao(); patio.comemorar(); som.presente(); for (let k = 0; k < 30; k++) { const a = k * 0.21; efx.emitir({ x: sapo.x, y: sapo.y + 1, z: sapo.z, vx: Math.cos(a) * 2, vy: 2 + Math.random() * 2, vz: Math.sin(a) * 2, grav: 5, vida: 1.4, cores: [8, 10, 12, 14, 11], tam: 1 }); } }
    salvar(); return; }
  if (!t.iniciado) { t.iniciado = true; t.giro0 = controle.giroTotal ?? 0; est.licaoT = est.t; p.inicio?.(); falar(p.fala); return; }
  if (!est.falas.length && p.ok()) {
    const extra = p.depois?.(); if (extra) falar(extra);
    if (t.passo < TUT.length - 1) { som.gota(); avisar('MUITO BEM!', 1.2); }
    t.passo++; t.iniciado = false;
  }
}
// ── melhorias: selos do carteiro (cartas da história, mistérios, segredos, capítulos) compram melhorias na pausa ──
const MELHORIAS = {
  folego: { nome: 'FÔLEGO', max: 4, txt: (n) => `${4 + n} GOMOS` },
  coracoes: { nome: 'CORAÇÕES', max: 3, txt: (n) => `${3 + n} CORAÇÕES` },
  barriga: { nome: 'BARRIGA', max: 3, txt: (n) => `FOME ${100 - n * 20}% MAIS LENTA`.replace('FOME 100% MAIS LENTA', 'FOME NORMAL') },
  mega: { nome: 'MEGA PULO', max: 2, txt: (n) => `${100 + n * 15}% DE FORÇA` },
  sopro: { nome: 'SOPRO', max: 2, txt: (n) => `VAI ${Math.round(alcanceSopro(n) * 100 - 100)}% MAIS LONGE`, se: () => !!est.c3?.sopro },
};
/** quanto o corredor do sopro cresce com a melhoria: 1, 1,35 e 1,7 */
function alcanceSopro(n = est.up.sopro ?? 0) { return 1 + 0.35 * n; }
function vidaMax() { return 3 + est.up.coracoes; }
function aplicarMelhorias() {
  if (!sapo) return;
  sapo.folegoMax = 100 + 25 * est.up.folego; sapo.megaFator = 1 + 0.15 * est.up.mega + (est.buff?.tipo === 'ASSADO' && est.buff.ate > est.relogio ? 0.25 : 0);
  est.vida = Math.min(est.vida, vidaMax());
}
function ganharSelos(n, motivo) {
  est.selos += n; est.seloT = est.t; som.presente(); setTimeout(() => avisar(`+${n} SELO${n > 1 ? 'S' : ''} DO CARTEIRO${motivo ? ' - ' + motivo : ''}`, 2.6), 900); salvar(); parceria?.espelhar('selos', n);
  if (!est.vistos.dicaSelo) { est.vistos.dicaSelo = true; setTimeout(() => falar(['CARTEIRO: UM SELO DO CARTEIRO! NA PAUSA, EM MELHORIAS, DÁ PRA TROCAR SELOS POR MAIS FÔLEGO, CORAÇÕES E MAIS.']), 3500); }
}
function perderCoracao() {
  est.vida = Math.max(0, est.vida - 1); est.vidaT = est.t; vibrar([40, 30, 40]);
  if (est.vida > 0) return;
  // sem corações: o sapo cochila e acorda na porta do correio, inteiro (não perde nada)
  est.trans = { t: 0, dur: 2.2, x: tela.larg / 2, y: tela.alt / 2, meio: () => { if (est.zona === 'bosque') { bosque.soltarEnxame(); sapo.colocar(bosque.entrada.x, bosque.entrada.z); } else if (est.zona === 'pantano') sapo.colocar(pantano.chegada.x, pantano.chegada.z); else if (est.zona === 'serra') irParaNivel(est.teste?.serra ? serra.chegada : cap4.refugio()); else sapo.colocar(NASCER.x, NASCER.z); est.vida = vidaMax(); est.fome = Math.max(est.fome, 60); falar(['CARTEIRO: UI... QUE COCHILO. ACHO QUE EXAGEREI NOS TOMBOS.', est.zona === 'serra' ? 'DONA ALVA: TE TROUXE NAS COSTAS. SEM PRESSA, CLARO.' : 'CHEFE DO CORREIO: TE TROUXE NO CARRINHO DE MÃO. DESCANSA UM POUCO, VIU?']); salvar(); } };
}
/** so: peixe vendido e tralha pescada são de quem pescou; o resto é prêmio de história, e o amigo ganha igual */
function ganharMoedas(n, so = false) { est.moedas = (est.moedas ?? 0) + n; est.moedaT = est.t; som.presente(); avisar(`+${n} MOEDAS`, 1.8); salvar(); if (so !== true) parceria?.espelhar('moedas', n); }
/** começa (ou repete) o treino; depois volta para a parte da história em que estava */
function irTreino() {
  if (est.dentro) sairDeCasa(true);
  if (est.fase !== 'tutorial') est.faseAntes = est.fase;
  est.fase = 'tutorial'; est.tut = { passo: 0, iniciado: false, comidas: 0 }; est.tutSair = false;
  if (est.zona === 'bosque') bosque.soltarEnxame();
  est.zona = 'patio'; trocarCena(patio.cena); nevoaDoPatio(); patio.reiniciar(); est.baloes = [];
  sapo.colocar(patio.nascer.x, patio.nascer.z + 0.9); sapo.rumo = sapo.rumoAlvo = 0;
  cam.yaw = Math.PI - 0.45; cam.pitch = 0.32; cam.sobe = cam.lado = 0;   // um passo à frente e meio de lado: a barraca não tapa a primeira imagem do jogo
  cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();
}
function historia() {
  if (est.fase === 'tutorial') { tutorial(); return; }
  const perto = (x, z, r) => Math.hypot(x - sapo.x, z - sapo.z) < r;
  if (est.fase === 'fim' && !est.c2.fase && !est.falas.length && !est.trans && est.t - (est.fimT ?? -99) > 25 && perto(NASCER.x, NASCER.z, 4.5)) {
    est.c2.fase = 'convite'; tunel.cipos.visible = false; salvar(); som.carta();
    falar(['CHEFE DO CORREIO: CARTEIRO! QUE BOM QUE VOCÊ PASSOU. OLHA O QUE A CHUVA TROUXE: UM MALOTE INTEIRO!',
      'CHEFE DO CORREIO: CARTAS PRO BOSQUE DOS VAGA-LUMES, DO OUTRO LADO DO TÚNEL DO TRONCO, LÁ NO OESTE DO VALE.',
      'CHEFE DO CORREIO: OS CIPÓS QUE TAPAVAM O TÚNEL CAÍRAM COM A CHUVA. HÁ ANOS NINGUÉM ENTREGA NADA LÁ.',
      'CHEFE DO CORREIO: É QUE O POVO DE LÁ MORA NO ALTO DAS ÁRVORES GIGANTES... MAS AGORA VOCÊ TEM VENTOSAS NOS DEDOS!',
      'CHEFE DO CORREIO: DIZEM QUE O BOSQUE ANDA ESCURO DEMAIS. LEVE ISSO TAMBÉM: UM VAGA-LUME DE PAPEL, PRA DAR SORTE.']);
  }

  if (est.fase === 'lenda' && perto(coruja.caixa.x, coruja.caixa.z, 2.2) && !est.falas.length) {
    est.fase = 'deus'; salvar();
    falar(['DONA CORUJA: VOCÊ VOLTOU... ENTÃO SENTIU TAMBÉM. O VALE ESTÁ COM SEDE.',
      'DONA CORUJA: DIZ A LENDA QUE NO ALTO DAS MONTANHAS DORME O DEUS SAPO. FOI ELE QUE TROUXE A PRIMEIRA CHUVA.',
      'DONA CORUJA: SUBA OS DEGRAUS DO MORRO COM O PULO ALTO E CONVOQUE O DEUS SAPO. MAS CUIDADO: ELE SEMPRE PEDE ALGO EM TROCA.']);
  }
  if ((est.fase === 'deus' || est.fase === 'voltar') && perto(DEUS.x, DEUS.z, 4.2) && !est.falas.length) {
    if (est.fase === 'deus') {
      est.fase = 'pedidos'; deus.acordar(); som.trovao(); vibrar([40, 60, 40]); salvar();
      falar(['DEUS SAPO: QUEM ACORDA O DEUS SAPO DO SEU SONO DE PEDRA?', 'CARTEIRO: SOU EU, O CARTEIRO DO BREJO. O VALE PRECISA DE CHUVA!',
        `DEUS SAPO: A CHUVA VOLTA... SE VOCÊ PROVAR QUE O VALE AINDA CANTA. TRAGA ${GOTAS_PEDIDO} GOTAS PERDIDAS,`,
        'DEUS SAPO: MAS ATENÇÃO: COM MEDO DA SECA, AS GOTAS SE ESCONDERAM. NINGUÉM ACHA GOTA OLHANDO SÓ PRO CHÃO.',
        'DEUS SAPO: UMAS DORMEM EM BOTÕES DE FLOR QUE SÓ ABREM COM CANTORIA. OUTRAS SE PRENDERAM EM PEDRAS RACHADAS, QUE PEDEM UM BAITA TOMBO DO LADO.',
        'DEUS SAPO: TEM GOTA DEBAIXO DE MONTE DE FOLHA SECA, QUE UMA LAMBIDA ESPALHA... E TEM GOTA NO ALTO, ONDE SÓ PULO BOM CHEGA. CUIDADO: NEM TODO ESCONDERIJO TEM GOTA.',
        'DEUS SAPO: ACENDA OS 6 POTES DE VAGA-LUME DO BOSQUE COM O SEU COAXO,', 'DEUS SAPO: E CANTE COM AS 4 PEDRAS DO CORAL DOS GRILOS, LÁ NO CAMPO. DEPOIS, VOLTE AQUI.']);
    } else if (pedidosProntos()) chuvaFinal();
  }
  if (est.fase === 'pedidos' && pedidosProntos()) { est.fase = 'voltar'; salvar(); falar(['CARTEIRO: CONSEGUI TUDO! AGORA É VOLTAR PRO DEUS SAPO, LÁ NO ALTO.']); }
}
function chuvaFinal() {
  est.fase = 'fim'; est.final = true; metrica.marcar('fim_cap1'); som.trovao(); vibrar([60, 80, 60]);
  est.vidaAlvo = [1, 1, 1, 1, est.vidaAlvo[4] ?? 0]; est.fimT = est.t; est.chuva = [26, 26, 26, 26]; sapo.ventosas = true;
  ag.fontes.push({ x: NASCENTE.x, z: NASCENTE.z, vazao: 4.5 });
  falar(['DEUS SAPO: O VALE CANTOU, E EU OUVI. QUE A CHUVA VOLTE PARA O BREJO!']);
  setTimeout(() => falar(['DONA LESMA: ESTOU ANDANDO DE NOVO! PRA FRENTE, DESSA VEZ!', 'DONA LESMA: O VALE VOLTOU A CANTAR. OBRIGADO, CARTEIRO!',
    'DONA LESMA: DIZEM QUE AINDA TEM UM PRESENTE ESCONDIDO NO ALTO DO MORRO... E OUTROS SEGREDOS PELO VALE.']), 9000);
  salvar();
}

function balaoTela() {
  if (est.titulo || !est.baloes) return [];
  const out = [];
  for (const b of est.baloes) {
    const p = new THREE.Vector3(b.x, b.y, b.z), m = camera.projectionMatrix.elements[5] * tela.alt / 2 / Math.max(0.5, p.distanceTo(camera.position)); p.project(camera);
    if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1.1) continue;
    out.push({ sx: (p.x * 0.5 + 0.5) * tela.larg, sy: (0.5 - p.y * 0.5) * tela.alt, texto: b.texto, coaxo: b.coaxo, placa: b.placa, idade: b.idade, m });
  }
  return out;
}
// ── destaque do que dá para usar: um pontinho flutua sobre a coisa mais próxima e, ao alcance, vira um balãozinho com o
// ícone da ação. Só um por vez; some em conversas, menus e quando a guia da entrega já aponta para o mesmo lugar ──
const DICA_MOVEL = { cama: 'lua', sentar: 'coracao', fogao: 'panela', armario: 'panela', estante: 'carta', relogio: 'lua', bau: 'carta', guardaroupa: 'coroa', banheira: 'gota', vitrola: 'nota', luz: 'estrela', enfeite: 'estrela' };
const _dv = new THREE.Vector3(); let dicaId = null, dicaT = 0, dicaPerto = false;
function coisasDoLugar() {
  const L = [], por = (id, x, y, z, icone, ver, uso, cor = 10) => L.push({ id, x, y, z, icone, ver, uso, cor });
  if (est.dentro) {
    if (est.carregando) return L;
    for (const it of est.lar.moveis) {
      const i = casa.info[it.id], ic = est.decorando ? 'mao' : DICA_MOVEL[i.funcao]; if (!ic || i.funcao === 'tapete') continue;
      const [w, d] = casa.pegada(it.id, it.r), ex = Math.max(0, Math.abs(sapo.x - sx(it.x)) - w / 2), ez = Math.max(0, Math.abs(sapo.z - sz(it.z)) - d / 2);
      L.push({ id: it, x: sx(it.x), y: SALA.y + Math.min(1.35, i.max[1] * 0.5) + 0.12, z: sz(it.z), icone: ic, ver: 1.9, uso: est.decorando ? 0.85 : 1.0, cor: est.decorando ? 11 : 10, d: Math.hypot(ex, ez) });
    }
    return L;
  }
  if (est.zona === 'bosque') {
    por('saida', bosque.saida.x, altura(bosque.saida.x, bosque.saida.z) + 2.0, bosque.saida.z, 'casa', 7, 2.6, 11);
    for (const id in bosque.npcs) { const n = bosque.npcs[id], b = est.c2.bal?.[id], y = n.pendurado ? n.y0 - 1.0 : n.y0; if (b?.texto || b?.calado > 0 || Math.abs(y - sapo.y) > 3) continue; por(n, n.x, n.pendurado ? n.y0 + 0.25 : y + n.H + 0.3, n.z, 'fala', 8, 4.5, 7); }
    if (mataB) for (const n of mataB.selos()) if (Math.abs(n.y - sapo.y) < 3) por(n, n.x, n.y + n.H + 0.35, n.z, 'fala', 8, 4.5, 7);
    return L;
  }
  if (banho.agora || divertido.agora() ) return L;
  if (NINHO && especiais) especiais.selo(por);
  if (aereo()) { for (const n of capAereo().selos()) por(n, n.x, n.y + n.H + 0.3, n.z, 'fala', 7, 3.4, 7); return L; }
  if (est.zona === 'serra') { if (!est.teste?.serra && !cap4.corrida.correndo()) for (const n of serra.gente.lista) if (Math.abs(n.y - sapo.y) < 4) por(n, n.x, n.y + (n.cai ? 0.3 : n.H + 0.3), n.z, 'fala', 7, 3.2, 7); return L; }
  for (const r of divertido.lugares()) por('rede' + r.id, r.x, r.y + 1.75, r.z, 'lua', 7, 1.35, 12);
  if (est.zona === 'pantano') { for (const b of pantano.tinas) por(b.id, b.x, b.agua + 0.75, b.z, 'gota', 6, b.r + 0.75, SAIS[b.sal].cor); for (const n of gente.lista) if (n.visto && !n.bal.texto && !(n.bal.calado > 0) && n.id !== 'jaca' && n.id !== 'pim') por(n, n.x, n.y + n.H, n.z, 'fala', 7, 3.8, 7); return L; }
  if (est.zona === 'patio' || est.fase === 'tutorial') return L;
  for (const n of moradores.lista) if (n.fala && !n.ctrl && !n.balao && !(n.calado > 0)) por(n, n.x, altura(n.x, n.z) + n.H + 0.35, n.z, 'fala', 8, 4, 7);
  const p = casa.fora.porta; por('porta', p.x, altura(p.x, p.z) + 1.95, p.z, 'casa', 6, 1.7, 11);
  if (est.c2.fase) por('tunel', tunel.x, altura(tunel.x, tunel.z) + 2.3, tunel.z, 'casa', 8, 2.4, 11);
  { const a = Math.atan2(LAGOA.x - CORREIO.x, LAGOA.z - CORREIO.z), x = CORREIO.x + Math.sin(a) * 1.7 - Math.cos(a) * 0.6, z = CORREIO.z + Math.cos(a) * 1.7 + Math.sin(a) * 0.6, dia = cartasLiberadas() && !est.cartasDia.length && est.relogio >= est.cartasProx && restam(est) > 0;
    por('correio', x, altura(CORREIO.x, CORREIO.z) + 2.0, z, dia ? 'carta' : 'moeda', 9, 4.6, dia ? 9 : 10); }
  por('horta', tatuCasa.x, altura(tatuCasa.x, tatuCasa.z) + 2.6, tatuCasa.z, 'panela', 7, 4.8);
  return L;
}
function dicaTela(alvo, dt) {
  let m = null, nota = 1;
  if (!(est.titulo || est.falas.length || est.painel || est.cozinha || est.trans || est.menu || est.cartao || est.menuChapeu)) for (const c of coisasDoLugar()) {
    const d = c.d ?? Math.hypot(c.x - sapo.x, c.z - sapo.z), k = d / c.ver * (c.id === dicaId && !est.dentro ? 0.85 : 1);   // quem já está marcado leva vantagem: a marca não fica pulando
    if (k >= nota || (alvo && Math.hypot(alvo.x - c.x, alvo.z - c.z) < 2.2)) continue;
    m = c; nota = k; m.dist = d;
  }
  const perto = !!m && m.dist < m.uso * (m.id === dicaId && dicaPerto ? 1.06 : 1);
  if ((m?.id ?? null) !== dicaId || perto !== dicaPerto) { dicaId = m?.id ?? null; dicaPerto = perto; dicaT = 0; } else dicaT += dt;
  if (!m) return null;
  _dv.set(m.x, m.y, m.z).project(camera); if (_dv.z > 1 || Math.abs(_dv.x) > 0.95 || _dv.y < -0.95) return null;
  return { sx: (_dv.x * 0.5 + 0.5) * tela.larg, sy: Math.max(44, (0.5 - _dv.y * 0.5) * tela.alt), icone: m.icone, cor: m.cor, perto, idade: dicaT };
}
function miraTela() {
  if (est.titulo || est.falas.length) return null;
  const b = argolaNaMira() ?? insAtual().alvo(sapo, [3, 4.2, 5.6][opc.mira]) ?? (est.dentro ? null : insAtual().perto(sapo, 2.6)); if (!b) return null;
  const p = _t1.set(b.x, b.y, b.z).project(camera);
  if (p.z > 1) return null; const sx = (p.x * 0.5 + 0.5) * tela.larg, sy = (0.5 - p.y * 0.5) * tela.alt;
  return b.pousos ? { sx: THREE.MathUtils.clamp(sx, 12, tela.larg - 12), sy: Math.max(46, sy) } : { sx, sy };   // argola acima da tela: o alvo espera na beirada
}
function selo() {
  const n = quantos(est.mist), velhos = MISTERIOS.filter((m) => !m.jeito && resolvido(est.mist, m.id)).length;
  avisar(`MISTÉRIO RESOLVIDO! ${n}/${MISTERIOS.length}`, 3); ganharSelos(2, 'MISTÉRIO'); pistas.arrumar(); setTimeout(() => misterioFeito(n), 7000);
  if (velhos === 3) setTimeout(() => falar(['CHEFE DO CORREIO: TRÊS MISTÉRIOS RESOLVIDOS? VOCÊ É O MELHOR CARTEIRO QUE ESTE BREJO JÁ TEVE!']), 3500);
  salvar();
}
/** todos os mistérios: a última conversa com o chefe */
function misterioFeito(n) { if (n === MISTERIOS.length && !est.vistos.todosMist) { est.vistos.todosMist = true; salvar(); falar([`CHEFE DO CORREIO: NOVE MISTÉRIOS! EU NEM SABIA QUE TINHA TANTA COISA ESCONDIDA POR AQUI.`, 'CHEFE DO CORREIO: A SUA BOLSA JÁ TEM AS NOVE FIGURAS. CARTEIRO BOM É O QUE REPARA.']); } }
function eventosVila(lista) {
  for (const e of lista) {
    if (e.tipo === 'empurrou') som.toque();
    else if (e.tipo === 'quebrou' || e.tipo === 'tombou') {
      const o = e.obj;
      if (e.tipo === 'quebrou') { som.quebra(); for (let k = 0; k < 10; k++) { const a = k * 0.63; efx.emitir({ x: o.x, y: o.y + 0.1, z: o.z, vx: Math.cos(a) * 1.4, vy: 1.5 + Math.random(), vz: Math.sin(a) * 1.4, grav: 10, vida: 0.6, cores: [7, 6, 8], tam: 1, morreNoChao: true }); } }
      else som.quique();
      est.travessuras++; vibrar(15);
      if (Math.hypot(o.x - sapo.x, o.z - sapo.z) < 8) avisar(`${vila.dono(o.dono)}: ${vila.bronca()}`, 2.2);
      if (est.travessuras === 10 && !est.vistos.travesso) { est.vistos.travesso = true; falar(['CHEFE DO CORREIO: ANDAM DIZENDO QUE TEM UM SAPINHO DERRUBANDO TUDO PELO VALE...', 'CHEFE DO CORREIO: ...NÃO SABE QUEM É, NÉ? HUM. CONTINUE ENTREGANDO AS CARTAS.']); }
      salvar();
    } else if (e.tipo === 'meia') {
      som.gota(); avisar(`MEIA DA DONA LESMA ${e.n}/3`, 2);
      if (e.n === 3 && est.mist.meias === 0) { est.mist.meias = 1; falar(['CARTEIRO: ACHEI AS TRÊS MEIAS! AGORA É LEVAR PRA DONA LESMA.']); }
      salvar();
    } else if (e.tipo === 'garrafa') {
      som.carta(); est.mist.garrafa = 1; salvar();
      falar(['CARTEIRO: UMA CARTA DENTRO DE UMA GARRAFA! O ENVELOPE DIZ: PARA O SEU TATU.', 'CARTEIRO: E EMBAIXO: DE ALGUÉM QUE GOSTA DE VOCÊ... DEVAGARINHO. CARTA É CARTA, VOU ENTREGAR!']);
    } else if (e.tipo === 'pato') { som.patinho(); if (!est.vistos.pato) { est.vistos.pato = true; avisar('QUÉ!', 1.5); salvar(); } }
    else if (e.tipo === 'placa') {
      falar(['PLACA: ESTE VALE FOI FEITO COM MUITO AMOR, PARA ALGUÉM MUITO ESPECIAL.']);
      if (!est.vistos.placa) { est.vistos.placa = true; som.presente(); salvar(); }
    }
  }
}
// mistérios que se resolvem ao chegar perto de alguém
function misterios() {
  if (est.falas.length) return;
  const perto = (c) => Math.hypot(c.caixa.x - sapo.x, c.caixa.z - sapo.z) < 2.2;
  const lesma = CASAS.find((c) => c.id === 'lesma'), tatu = CASAS.find((c) => c.id === 'tatu'), tart = CASAS.find((c) => c.id === 'tartaruga');
  if (est.mist.meias === 1 && lesma.entregue && perto(lesma)) {
    est.mist.meias = 2; est.fome = 100; som.presente(); selo();
    falar(['DONA LESMA: MINHAS MEIAS! AS TRÊS! COMO VOCÊ ACHOU ESSA AÍ NO ALTO DA ÁRVORE?', 'DONA LESMA: TOME, UM BISCOITO DE MOSCA QUENTINHO. BARRIGA CHEIA!']);
  }
  if (est.mist.garrafa === 1 && perto(tatu)) {
    est.mist.garrafa = 2; som.carta(); salvar();
    falar(['SEU TATU: UMA CARTA... PRA MIM? DE ALGUÉM QUE GOSTA DE MIM DEVAGARINHO?', 'SEU TATU: DEVAGARINHO... SÓ CONHEÇO UMA PESSOA QUE FAZ TUDO DEVAGARINHO. VOCÊ PODE IR LÁ PERGUNTAR PRA ELA?']);
  }
  if (est.mist.garrafa === 2 && perto(tart)) {
    est.mist.garrafa = 3; som.presente(); selo();
    falar(['DONA TARTARUGA: ELE... LEU A CARTA? AI, QUE VERGONHA!', 'DONA TARTARUGA: JOGUEI NA LAGOA HÁ TRÊS ANOS. DEMOROU, MAS CHEGOU. OBRIGADA, CARTEIRO.']);
  }
  if (est.fase === 'fim' && sapo.chapeu === 'coroa' && !est.vistos.deusCoroa && Math.hypot(DEUS.x - sapo.x, DEUS.z - sapo.z) < 4.5) {
    est.vistos.deusCoroa = true; salvar(); falar(['DEUS SAPO: UMA COROA... AH, UM REI SAPO! EU SABIA QUE O VALE ESTAVA EM BOAS MÃOS. QUER DIZER, BOAS PATAS.']);
  }
}
/** chegou num dos lugares de descoberta: nome na tela, moedas e uma frase do carteiro (só na primeira vez) */
function descobrir() {
  if (est.fase === 'tutorial' || est.dentro || est.titulo || est.zona !== 'vale') return;
  for (const m of mundo.marcos.lista) {
    if (est.lugares?.[m.id] || Math.hypot(m.x - sapo.x, m.z - sapo.z) > m.r) continue;
    (est.lugares ??= {})[m.id] = true; const n = Object.keys(est.lugares).length, todos = n === mundo.marcos.lista.length;
    som.presente(); vibrar([20, 30, 20]); brilho(sapo.x, sapo.y + 0.7, sapo.z, [10, 7, 12], 18, 0.8); avisar(`LUGAR DESCOBERTO: ${m.nome}`, 3.4);
    setTimeout(() => { ganharMoedas(12); falar([`CARTEIRO: ${m.frase}`]); }, 1500); if (todos) setTimeout(() => ganharSelos(3, 'EXPLORADOR DO VALE'), 5200); salvar();
  }
}
/** com um pedido de vizinho em andamento, a seta é dele; sem pedido, a da história */
const proximoAlvo = () => noturno?.alvo() ?? vizinhos.alvo() ?? vizinhos.alvoGancho() ?? alvoDaHistoria();
function alvoDaHistoria() {
  const dist = (x, z) => Math.hypot(x - sapo.x, z - sapo.z);
  const mais = (lista) => { let m = null, dm = 1e9; for (const o of lista) { const d = dist(o.x, o.z); if (d < dm) { dm = d; m = o; } } return m; };
  if (est.dentro) return null;
  if (est.zona === 'serra') return !est.teste?.serra ? NINHO && cap5?.subindo() ? null : (NINHO && cap5?.alvoSerra()) || cap4.alvo() : serra.areas.find((a) => !est.teste.visitas.includes(a.nome)) ?? null;
  if (aereo()) return capAereo().alvo();
  if (est.zona === 'pantano') { if (!est.livre) return anelP?.correndo() ? null : (cap3.extras.correndo() ? null : cap4.alvoPantano()) ?? cap3.alvo(); const F = pantano.areas.filter((a) => !est.pv.visitas.includes(a.nome)); return mais(F.length > 1 ? F.filter((a) => a.nome !== 'CONCHA DO CORAL') : F); }
  if (est.zona === 'bosque') return alvoBosque();
  if (est.zona === 'vale' && !est.titulo && eventos.marca()) return eventos.marca();   // o balão da festa dos grilos: enquanto ele está solto, a seta e a luz são dele
  if (est.c2.fase === 'convite') return { nome: 'TÚNEL DO TRONCO', x: tunel.x, z: tunel.z, y: altura(tunel.x, tunel.z) };
  if (est.cartasDia.length && est.fase !== 'tutorial') return pistas.escolher(est.cartasDia.map((cd) => { const c = CASAS.find((q) => q.id === cd.id); return { nome: c.nome, x: c.caixa.x, z: c.caixa.z, y: c.caixa.y }; }));
  if (est.fase === 'tutorial') { const a = TUT[est.tut.passo]?.alvo?.(); return a ? { nome: 'TREINO', x: a.x, z: a.z, y: a.y ?? altura(a.x, a.z) } : null; }
  if (est.fase === 'cartas') { const c = pistas.escolher(CASAS.filter((q) => !q.entregue).map((q) => ({ nome: q.nome, x: q.caixa.x, z: q.caixa.z, y: q.caixa.y }))); return c; }
  if (est.fase === 'lenda') return { nome: 'DONA CORUJA', x: coruja.caixa.x, z: coruja.caixa.z, y: coruja.caixa.y };
  if (est.fase === 'deus' || est.fase === 'voltar') return { nome: 'DEUS SAPO', x: DEUS.x, z: DEUS.z, y: deus.y + 3 };
  if (est.fase === 'pedidos') {
    const p = pedidos(), op = [];
    if (p.luzes < mundo.vagalumes.length) op.push(...mundo.vagalumes.filter((v) => !v.aceso).map((v) => ({ nome: 'VAGA-LUMES', x: v.x, z: v.z, y: v.y - 0.7 })));
    if (p.coral < mundo.pedrasCoral.length) op.push(...mundo.pedrasCoral.filter((q) => !q.cantou).map((q) => ({ nome: 'PEDRA DO CORAL', x: q.x, z: q.z, y: q.y - 0.9 })));
    return mais(op);
  }
  return null;
}
function missao() {
  if (est.dentro) return est.decorando ? (est.carregando ? 'SOLTE ONDE O QUADRADO FICAR VERDE' : 'MODO DECORAR') : null;
  if (est.zona === 'serra') return est.teste?.serra ? missaoSerra() : (NINHO && !serra.trilho && cap5?.missaoSerra()) || cap4.missao();
  if (est.zona === 'pantano') return missaoPantano();
  { const n = noturno?.missao(); if (n) return n; }
  if (aereo()) return capAereo().missao();
  if (est.zona === 'bosque') return missaoBosque();
  if (est.c2.fase === 'convite') return 'VÁ ATÉ O TÚNEL DO TRONCO, NO OESTE';
  if (est.cartasDia.length && est.fase !== 'tutorial') return `CARTAS DO DIA ${3 - est.cartasDia.length}/3`;
  if (est.fase === 'fim') { const n = quantos(est.mist); return n < MISTERIOS.length ? `MISTÉRIOS ${n}/${MISTERIOS.length}` : null; }
  if (est.fase === 'tutorial') { const r = TUT[est.tut.passo]?.rot; return typeof r === 'function' ? r() : r ?? null; }
  if (est.fase === 'cartas') return `CARTAS ${CASAS.filter((c) => c.entregue).length}/${CASAS.length}`;
  if (est.fase === 'lenda') return 'FALE COM A DONA CORUJA';
  if (est.fase === 'deus') return 'CONVOQUE O DEUS SAPO';
  if (est.fase === 'pedidos') { const p = pedidos(); return `GOTAS ${p.gotas}/${GOTAS_PEDIDO} LUZES ${p.luzes}/6 CORAL ${p.coral}/4`; }
  if (est.fase === 'voltar') return 'VOLTE AO DEUS SAPO';
  return null;
}
// língua: mira automática no inseto mais fácil à frente; o botão dispara
function lingua() {
  if (arremesso()?.mirando) return;
  if (linguaNaArgola()) return;
  if (est.t - est.linguaT < 0.4 || est.lingua || banho.agora || divertido.agora()) return;
  est.linguaT = est.t;
  const ins = insAtual(); let b = ins.alvo(sapo, [3, 4.2, 5.6][opc.mira]);
  if (!b && !est.dentro) { b = ins.perto(sapo, 2.6); if (b) sapo.rumo = sapo.rumoAlvo = Math.atan2(b.x - sapo.x, b.z - sapo.z); }   // mosca do lado ou atrás: o sapo vira e pega
  const fx = Math.sin(sapo.rumo), fz = Math.cos(sapo.rumo);
  if (est.zona === 'bosque') { const P = bosque.npcs.preguica; if (Math.hypot(P.x - sapo.x, P.z - sapo.z) < 3 && Math.abs(P.y0 - 0.8 - sapo.y) < 2.5) setTimeout(() => eventos.segredo('cosquinha', ['SEU PREGUIÇA: HI... HI... HI... HI...', 'SEU PREGUIÇA: ...QUE... COS... QUI... NHA...', 'CARTEIRO: ELE VAI TERMINAR DE RIR SÓ SEMANA QUE VEM.']), 300); }
  // sem inseto na mira, a língua vai num monte de folhas que esteja bem na frente (e espalha tudo)
  if (!est.dentro && est.zona === 'vale' && est.fase !== 'tutorial') eventos.sinal('lingua');
  const evA = b || est.dentro ? null : est.zona === 'vale' ? eventos.alvoLingua(sapo) : est.zona === 'pantano' && !est.livre ? cap3.extras.alvoLingua() : aereo() ? (est.zona === 'lago' ? lago.alvoLingua(sapo) ?? cap6.alvoLingua() : ninho.mar.alvoLingua(sapo)) : null;
  const monte = b || evA || est.zona !== 'vale' ? null : mundo.esconderijos.find((e) => !e.aberto && e.tipo === 'folhas' && Math.hypot(e.x - sapo.x, e.z - sapo.z) < 2.2 && ((e.x - sapo.x) * fx + (e.z - sapo.z) * fz) > 0.2);
  est.lingua = { b, ins, monte, evA, t: -0.07, alvo: b ? { x: b.x, y: b.y, z: b.z } : evA ? { x: evA.x, y: evA.y, z: evA.z } : monte ? { x: monte.x, y: monte.y + 0.3, z: monte.z } : { x: sapo.x + fx * 1.4, y: sapo.y + 0.3, z: sapo.z + fz * 1.4 } };
  { const q = est.lingua.alvo, d = Math.hypot(q.x - sapo.x, q.y - sapo.y, q.z - sapo.z); if (d > ALCANCE_LINGUA * PROVA.alcance) guarda?.travar('hitbox', { d }); }
  som.lingua();
}
// o gancho e o arremesso do mapa em que o sapo está: os da Serra, os da Rota do Moinho (Vale), os da Copa Alta (Bosque) ou os de Acima da Neblina (Pântano)
const doAlto = () => (est.dentro ? null : est.zona === 'vale' ? alto : est.zona === 'bosque' ? copa : est.zona === 'pantano' && !est.livre ? mirante : null), feitoNoAlto = (A) => (A === copa ? est.f3.copa : A === mirante ? est.f3.neblina : est.f3), ALTOS = [alto, copa, mirante];
const doLugar = () => (est.zona === 'serra' ? serra : aereo() ? mapaAereo() : doAlto()), gancho = () => doLugar()?.gancho ?? null, arremesso = () => doLugar()?.arremesso ?? null;
const livreNoAlto = () => !!doAlto() && !(est.zona === 'bosque' && cap3?.viajando()) && !(est.zona === 'pantano' && (cap3.ocupado() || cap3.extras.correndo())) && est.fase !== 'tutorial' && !est.titulo && !est.painel && !est.trans && !banho.agora && !divertido.agora() && !tesouros.brinc.agora;
// Língua-Gancho: na Serra, fora da Corrida, a língua prefere a argola do Correio que estiver na mira (serra-gancho.js)
const dedoAgora = { x: 0, z: 0, f: 0 }, podeGancho = () => livreNoAlto() || est.zona === 'serra' && !!serra && !serra.trilho && !serra.passagens.tombo && !serra.galeria.susto && !cap4.corrida.correndo() && !(cap4.preso() && !est.teste?.serra) && !est.trans;
const argolaNaMira = () => (podeGancho() ? gancho().alvo(sapo, dedoAgora) : null);
function linguaNaArgola() {
  if (!podeGancho() || est.falas.length && !gancho().ativo) return false; const g = gancho(), a = argolaNaMira();
  if (!a) { if (!g.ativo && !est.lingua && est.t - est.linguaT > 1.5 && g.alvo(sapo, dedoAgora, true)) { if (est.zona === 'serra') serra.passagens.falar('argola'); else trancado(); } if (g.estado?.fase === 'pende') { g.soltar(sapo); som.descola(); est.linguaT = est.t; return true; } return g.ativo; }   // pendurado e sem outra argola: a língua solta
  if (est.t - est.linguaT < 0.25 || est.lingua && !g.ativo) return true;
  est.linguaT = est.t; if (g.agarrar(sapo, a)) lacar(); return true;
}
function lacar() { est.lingua = { gancho: true, t: 0, alvo: gancho().ponta() }; som.lingua(); }
function eventosDoGancho(historia) {
  const vale = doAlto(), g = gancho(), c = vale ? est.f3 : historia ? est.c4 : est.teste; g.passo(est.dtS, sapo, est.falas.length ? null : argolaNaMira(), vale ? vale.aberto : !historia || !!c.pista);
  for (const ev of g.eventos.splice(0)) {
    if (ev.tipo === 'agarrou') { som.gruda(); vibrar(12); } else if (ev.tipo === 'pendurou') { som.farfalhar(); vibrar(8); if (historia && !vale) cap4.evento({ tipo: 'argola', id: g.estado?.a.id }); if ((c.argolas ?? 0) < 3) { c.argolas = (c.argolas ?? 0) + 1; avisar(g.argolas.some((a) => a === g.alvo(sapo)) ? 'LÍNGUA: PRÓXIMA ARGOLA' : 'PULO: SALTA PARA O OUTRO LADO', 2.6); } }
    else if (ev.tipo === 'salta') { som.descola(); vibrar(12); } else if (ev.tipo === 'caiu') som.descola();
    else if (ev.tipo === 'abriram') { som.presente(); if (historia && !vale) avisar('AS ARGOLAS DA FALÉSIA ESTÃO SOLTAS!', 3); }
  }
  if (!c.argolas && !g.ativo && !est.dicaArgola && !est.falas.length && argolaNaMira()) { est.dicaArgola = true; avisar('ARGOLA DO CORREIO: TOQUE NA LÍNGUA', 3.2); }
}
// Arremesso de Carta: o botão do envelope só existe quando há uma caixa distante ao alcance (serra-arremesso.js)
const podeArremessar = () => (est.zona === 'serra' ? podeNaSerra() : aereo() ? podeNoNinho() : livreNoAlto() && (!est.falas.length || arremesso().mirando) && !gancho().ativo && !sopro.apertado && !est.lingua && sapo.carga === null && !sapo.nadando && !(sapo.tonto > 0) && ['chao', 'pouso', 'agacha'].includes(sapo.estado));
const podeNoNinho = () => capAereo().podeJogar() && !est.titulo && !est.trans && !est.painel && (!est.falas.length || mapaAereo().arremesso.mirando) && !sopro.apertado && !est.lingua && sapo.carga === null && !mapaAereo().volta && (['chao', 'pouso', 'agacha'].includes(sapo.estado) || sapo.estado === 'ar' && !!sapo.miudo);
const podeNaSerra = () => !!serra && !est.titulo && !est.trans && (!est.falas.length || serra.arremesso.mirando) && !est.painel && !serra.trilho && !serra.passagens.tombo && !serra.galeria.susto && !serra.gancho.ativo && !cap4.corrida.correndo() && !sopro.apertado && !est.lingua && sapo.carga === null && !sapo.nadando && !(sapo.tonto > 0) && ['chao', 'pouso', 'agacha'].includes(sapo.estado.replace('ar', sapo.miudo ? 'chao' : 'ar'));
function mirarCarta() { if (podeArremessar() && arremesso().mirar(sapo, arremesso().alvo(sapo, cam.yaw), [0.75, 1, 1.4][opc.mira])) { som.encher(); vibrar(10); } }
/** cancelado = o sistema tomou o dedo: guarda a carta sem jogar */
function soltarCarta(cancelado = false) { const a = arremesso(); if (!a?.mirando) return; if (cancelado) a.cancelar(); else a.soltar(sapo); }
function eventosDoArremesso(dt, historia) {
  const vale = doAlto(), noNinho = aereo(), a = arremesso(), c = vale ? feitoNoAlto(vale) : noNinho ? (est.zona === 'lago' ? est.c6 : est.c5) : historia ? est.c4 : est.teste; if (!Array.isArray(c.caixas)) c.caixas = []; a.passo(dt, sapo, cam.yaw, !!podeArremessar(), c.caixas, vale ? vale.aberto : noNinho ? est.zona === 'lago' || !!ninho.correio : true);
  for (const ev of a.eventos.splice(0)) {
    if (ev.tipo === 'lancou') { som.lancar(); vibrar(14); sapo.sqv -= 5; sapo.inclV = (sapo.inclV ?? 0) - 4; } else if (ev.tipo === 'cheia') { som.toque(); vibrar(8); }
    else if (ev.tipo === 'errou') { if (ev.agua) som.agua(0.3); else som.farfalhar(); avisar(ev.curta ? 'CURTA! SEGURE MAIS UM POUCO' : 'PASSOU! SOLTE UM POUCO ANTES', 2); } else if (ev.tipo === 'voltou') { som.farfalhar(); vibrar(8); }
    else if (ev.tipo === 'acertou') { som.placa(); vibrar([15, 25, 40]); if (est.zona === 'lago') { if (ev.novo) { c.caixas.push(ev.c.id); som.carta(); cap6.evento({ tipo: 'caixa', id: ev.c.id }); } else avisar('NO ALVO DE NOVO!', 1.6); continue; } if (!ev.novo) { avisar('NO ALVO DE NOVO!', 1.6); if (historia && !vale && !noNinho) cap4.evento({ tipo: 'caixa', id: ev.c.id }); continue; }
      if (vale) { c.caixas.push(ev.c.id); som.carta(); avisar(`NA CAIXA DO ALTO! ${c.caixas.length}/${a.caixas.length}`, 2.6); premioDoAlto(PREMIO.caixa); continue; }
      c.caixas.push(ev.c.id); som.carta(); const n = c.caixas.length, de = a.caixas.length; avisar(n === de ? 'TODAS AS CAIXAS DISTANTES! CORREIO DE LONGO ALCANCE!' : `NA CAIXA! ${n}/${de}`, 2.6); if (historia) { salvar(); if (!noNinho) cap4.evento({ tipo: 'caixa', id: ev.c.id }); setTimeout(() => ganharMoedas(6), 900); if (n === 1) setTimeout(() => { if (est.zona === 'serra' && !est.falas.length) falar(['CARTEIRO: ENTREGUE SEM SUBIR NEM UM DEGRAU. O CHEFE NÃO PRECISA SABER.']); }, 1700); } }
  }
  if (!c.caixas.length && !est.dicaCaixa && a.alvoAgora && !a.ocupado) { est.dicaCaixa = true; avisar('CAIXA DISTANTE: SEGURE O BOTÃO DO ENVELOPE E SOLTE', 3.6); }
}
/** Rota do Moinho e Copa Alta: paga, guarda e, com as duas caixas e as duas salas, fecha a rota (uma vez só) */
function premioDoAlto(moedas) {
  const A = doAlto(), f = feitoNoAlto(A); salvar(); setTimeout(() => ganharMoedas(moedas), 900);
  if (!f.tudo && f.caixas.length === A.arremesso.caixas.length && f.segredos.length === A.salas.length) { f.tudo = true; salvar(); setTimeout(() => { som.presente(); vibrar([20, 30, 60]); avisar(`${A.nome} COMPLETA!`, 3.4); ganharMoedas(PREMIO.rota); }, 3200); }
}
function trancado() { if (est.t - (est.trancadoT ?? -9) < 5) return; est.trancadoT = est.t; som.toque(); avisar(cap4.conhece() ? 'RECOLHIDA. SOLTA QUANDO A SERRA ESTIVER ENTREGUE' : 'ARGOLA DO CORREIO, RECOLHIDA. PARA QUE SERVE?', 3); }
function lerSala(q) {
  const A = doAlto(), f = feitoNoAlto(A), novo = !f.segredos.includes(q.id); som.carta(); falar(q.falas); if (!novo) return;
  f.segredos.push(q.id); som.presente(); vibrar([20, 30, 40]); avisar(`SEGREDO DO ALTO ${f.segredos.length}/${A.salas.length}: ${q.nome}`, 3.4); premioDoAlto(PREMIO.segredo);
}
function passoAlto(dt) {
  const A = doAlto(), f = feitoNoAlto(A); A.abrir(est.c4?.fase === 'fim'); est.dtS = dt; eventosDoGancho(true); eventosDoArremesso(dt, true);
  if (A.aberto && !f.viu && livreNoAlto() && !est.falas.length && !est.aviso) { f.viu = true; salvar(); som.presente(); avisar(A.solta, 4); }
  if (!est.falas.length && livreNoAlto() && est.t - (est.altoT ?? -99) > 40) for (const c of A.arremesso.caixas) if (Math.hypot(c.x - sapo.x, c.z - sapo.z) < 4 && sapo.y < c.y - c.acima) { est.altoT = est.t; avisar(A.aberto ? 'CAIXA ALTA DEMAIS: SÓ JOGANDO LÁ DE CIMA' : 'UMA CAIXA PREGADA, LÁ NO ALTO', 3); }
  const d = A.dica && !est.aviso && !est.falas.length && livreNoAlto() ? A.dica(sapo, f, est.t) : null; if (d) { avisar(d, 3.4); som.toque(); }
}
/** LER O BILHETE, LER A AGENDA...: o botão da sala do alto em que o sapo está */
function acaoDoAlto(L) { const A = doAlto(); if (!A) return; const q = A.sala(sapo); if (q && !A.gancho.ativo) L.push({ rot: q.rot, icone: 'carta', cor: feitoNoAlto(A).segredos.includes(q.id) ? 6 : 10, f: () => lerSala(q) }); }
/** o que a interface mostra do arremesso; null = sem botão */
function arremessoTela() {
  const a = arremesso(); if (!a || !a.alvoAgora || a.voando) return null; const c = a.alvoAgora, q = naTela(c.x, c.y + 0.2, c.z);
  return { k: a.forca, certo: !!a.linha(sapo)?.certo, alvo: q && q.x > 4 && q.x < tela.larg - 4 ? { sx: q.x, sy: Math.max(46, q.y), acima: q.y < 46 } : null };
}
const linguaMalha = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff77a8 }));
linguaMalha.visible = false; cena.add(linguaMalha);
const _boca = new THREE.Vector3();
function atualizarLingua(dt) {
  const L = est.lingua;
  // a boca abre antes da língua sair e fecha depois que ela volta (com o inseto junto)
  const abrir = L ? (L.gancho ? 1 : L.t < 0 ? 1 + L.t / 0.07 : L.t < 0.3 ? 1 : 0) : 0;
  sapo.boca += (Math.max(0, abrir, sopro.boca) - sapo.boca) * Math.min(1, dt * 30);
  if (!L) { linguaMalha.visible = false; return; }
  if (L.gancho) { if (gancho()?.ativo) L.alvo = gancho().ponta(); else { L.gancho = false; L.t = 0.1; } }   // presa na argola: só volta quando o sapo solta
  L.t += dt; const ida = 0.1, volta = 0.14;
  sapo.bocaMalha.getWorldPosition(_boca);
  const bx = _boca.x, by = _boca.y, bz = _boca.z;
  if (L.t < 0) { linguaMalha.visible = false; return; }
  const k = L.t < ida ? L.t / ida : L.gancho ? 1 : Math.max(0, 1 - (L.t - ida) / volta);
  if (L.monte && L.t >= ida) { abrirEsconderijo(L.monte); L.monte = null; }
  if (L.evA && L.t >= ida) { L.evA.pegar(); L.evA = null; }
  if (L.b && L.t >= ida && !L.comeu) {
    L.comeu = true; L.T = L.ins.comer(L.b); L.b.m.visible = true; est.tut.comidas++; vizinhos.inseto(); tesouros.inseto(); trofeus.conta('inseto');
    est.fome = Math.min(100, est.fome + L.T.fome); vibrar(10);
  }
  const ex = bx + (L.alvo.x - bx) * k, ey = by + (L.alvo.y - by) * k, ez = bz + (L.alvo.z - bz) * k;
  if (L.b && L.t >= ida) L.b.m.position.set(ex, ey, ez);   // o inseto só vem depois que a língua chega nele
  const len = Math.hypot(ex - bx, ey - by, ez - bz);
  linguaMalha.visible = len > 0.02;
  linguaMalha.position.set((bx + ex) / 2, (by + ey) / 2, (bz + ez) / 2); linguaMalha.scale.set(0.05, 0.035, Math.max(0.01, len));
  linguaMalha.lookAt(ex, ey, ez);
  if (L.t > ida + volta && !L.gancho) {
    if (L.comeu) {
      L.b.m.visible = false; som.comer(); avisar(`NHAC! ${divertido.comidas.nome(L.b.tipo, L.T.nome)}`, 1.0); divertido.comidas.comeu();
      const k = INSETOS_ID[L.T.nome];
      if (k) parceria?.mosca(k);
      if (k && est.fase !== 'tutorial' && (est.inv[k] ?? 0) < 30) {
        est.inv[k] = (est.inv[k] ?? 0) + 1;
        if (!est.vistos.despensa) { est.vistos.despensa = true; falar(['CARTEIRO: UMA PRA BOCA, UMA PRA BOLSA! GUARDEI UM POUCO PRA COZINHAR DEPOIS. COM UM FOGÃO EM CASA, VIRA TORTA!']); }
      }
    }
    est.lingua = null;
  }
}

// ── casa do sapo: entrar e sair, móveis (catálogo do correio, modo decorar), horta do Seu Tatu, cozinha e cartas do dia ──
const INSETOS_ID = { MOSCA: 'mosca', 'LIBÉLULA': 'libelula', MARIPOSA: 'mariposa', BESOURO: 'besouro', JOANINHA: 'joaninha' };
const HORTA = { amora: ['AMORA', 5], cenoura: ['CENOURA', 6], batata: ['BATATA', 6], alface: ['ALFACE', 4], capim: ['CAPIM-LIMÃO', 3], melado: ['MELADO', 8], mel: ['MEL', 8] };
const NOME_ING = { mosca: 'MOSCA', libelula: 'LIBÉLULA', mariposa: 'MARIPOSA', besouro: 'BESOURO', joaninha: 'JOANINHA', ...Object.fromEntries(Object.entries(HORTA).map(([k, v]) => [k, v[0]])) };
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function idIngr(txt) { let k = semAcento(txt.trim()); if (!NOME_ING[k] && k.endsWith('s') && NOME_ING[k.slice(0, -1)]) k = k.slice(0, -1); return k; }
const receitas = {};
function receita(id) { return (receitas[id] ??= casa.info[id].ingr.split('+').map((p) => { const m = p.trim().match(/^(\d+)\s+(.*)$/); return { id: idIngr(m ? m[2] : p), n: m ? +m[1] : 1 }; })); }
const temReceita = (id) => receita(id).every((r) => (est.inv[r.id] ?? 0) >= r.n);
const COMIDAS = Object.values(casa.info).filter((d) => d.grupo === 'comida');
const MOVEIS = Object.values(casa.info).filter((d) => d.grupo === 'movel' && !d.premio);   // os prêmios dos mistérios não se vendem
const usadoEm = (ing) => COMIDAS.find((c) => receita(c.id).some((r) => r.id === ing));
// cada tipo de prato dá um poder por alguns minutos (de jogo)
const BUFFS = { TORTA: { rot: 'FÔLEGO RÁPIDO', dur: 180 }, SOPA: { rot: 'BARRIGA QUENTINHA', dur: 300 }, FRITO: { rot: 'PERNAS DE MOLA', dur: 180 },
  ASSADO: { rot: 'MEGA PULO FORTE', dur: 180 }, DOCE: { rot: 'COAXO DOCINHO', dur: 180 }, LANCHE: { rot: 'ENERGIA TOTAL', dur: 60 },
  LISO: { rot: 'PELE LISINHA', dur: 150 }, MENTA: { rot: 'GARGANTA DE MENTA', dur: 150 } };   // estes dois só nas tinas do Spa
const buffAtivo = (tipo) => est.buff && est.buff.tipo === tipo && est.buff.ate > est.relogio;
const FUNCAO_TXT = { cama: 'DORMIR: COMEÇA UM DIA NOVO', sentar: 'SENTAR E RECUPERAR O FÔLEGO', fogao: 'COZINHAR PRATOS COM PODERES', armario: 'DESPENSA: SEUS INGREDIENTES', estante: 'LIVROS DO BREJO PARA LER',
  relogio: 'VER AS HORAS (TEM CUCO?)', bau: 'SUAS CARTAS E RECORDES', guardaroupa: 'TROCAR DE CHAPÉU', banheira: 'BANHO DE ESPUMA', vitrola: 'TOCA AS MÚSICAS DO VALE', luz: 'ACENDE VAGA-LUMES',
  tapete: 'DEIXA O CHÃO QUENTINHO', enfeite: 'DEIXA A CASA MAIS BONITA' };
const LIVRO_GIRINO = 2, LIVROS = [
  ['LIVRO: "COMO PULAR SEM CAIR", VOLUME 1.', 'A PRIMEIRA PÁGINA DIZ: "NÃO CAIA." O RESTO ESTÁ EM BRANCO.'],
  ['LIVRO: "1001 RECEITAS COM MOSCA".', 'RECEITA 1001: MOSCA. MODO DE PREPARO: COMA A MOSCA.'],
  ['LIVRO: "O MISTÉRIO DO GIRINO SUMIDO".', 'SPOILER NA ÚLTIMA PÁGINA: ELE VIROU SAPO. ERA EU O TEMPO TODO?'],
  ['LIVRO: "DIÁRIO DA DONA LESMA", CAPÍTULO 1: "SAÍ DE CASA".', 'CAPÍTULO 2, ESCRITO TRÊS ANOS DEPOIS: "CHEGUEI NO PORTÃO".'],
  ['LIVRO: "CARTAS QUE NUNCA CHEGARAM", DE UM CARTEIRO ANÔNIMO.', 'TODAS AS CARTAS DIZEM "DESCULPA, PERDI SUA CARTA".'],
  ['LIVRO: "A LENDA DO DEUS SAPO", EDIÇÃO DE BOLSO.', 'TEM UM DESENHO DELE DE ÓCULOS ESCUROS. ACHO QUE NÃO É OFICIAL.'],
  ['LIVRO: "PIADAS DE GRILO".', '"POR QUE O GRILO NÃO USA RELÓGIO? PORQUE ELE JÁ FAZ CRI-CRI." ...NÃO ENTENDI.'],
  ['LIVRO: "ETIQUETA DO BREJO".', 'REGRA 1: NUNCA COAXE DE BOCA CHEIA. REGRA 2: SEMPRE COAXE DE BOCA CHEIA SE FOR ENGRAÇADO.'],
];
const OBRIGADOS = [
  'OBA, CARTA! É DA MINHA TIA. ELA SÓ ESCREVE SOBRE O TEMPO: "CHOVEU." OBRIGADO!',
  'UMA CARTA PRA MIM? VOU LER DEVAGARINHO... DAQUI A UMA SEMANA.',
  'NOSSA, QUE CARTEIRO RÁPIDO. NEM DEU TEMPO DE ME ARRUMAR!',
  'É UM CONVITE PRO ANIVERSÁRIO DOS GRILOS. DE NOVO. ELES FAZEM ANIVERSÁRIO TODA SEMANA.',
  'PROPAGANDA DE CHAPÉU PARA CARACOL... EU NEM TENHO... ESPERA, ATÉ QUE PRECISO.',
  'ESSA CARTA ESTÁ MOLHADINHA... AH, É SÓ O SAPO MESMO. OBRIGADO!',
  'TOMA UMA GORJETA: UMA PEDRINHA BONITA. BRINCADEIRA, SÃO MOEDAS!',
  'É UMA CARTA... DE MIM MESMO? "QUERIDO EU, LEMBRE DE LER ESTA CARTA." FUNCIONOU!',
  'FINALMENTE! ESTAVA ESPERANDO HÁ TANTO TEMPO QUE ATÉ ESQUECI O QUE ERA.',
];
const tatuCasa = CASAS.find((c) => c.id === 'tatu');
const dentroDe = (x, z, r) => Math.hypot(x - sapo.x, z - sapo.z) < r;
const aguaSeca = { superficie: () => -99, profundidade: () => 0, velocidade: () => ({ x: 0, z: 0 }), perturbar() {} };
const sx = (v) => SALA.x + v, sz = (v) => SALA.z + v;

/** procura um lugar livre na grade, perto de (px, pz) do quarto */
function lugarLivre(id, lista, px = 0, pz = 0) {
  const pts = [];
  for (let gx = -SALA.w / 2; gx <= SALA.w / 2; gx += 0.5) for (let gz = -SALA.d / 2; gz <= SALA.d / 2; gz += 0.5) pts.push([gx, gz, Math.hypot(gx - px, gz - pz)]);
  pts.sort((a, b) => a[2] - b[2]);
  for (const [gx, gz] of pts) for (const r of [0, 1]) { const [x, z] = casa.encaixar(id, r, gx, gz), it = { id, x, z, r }; if (casa.cabe(lista, it)) return it; }
  return null;
}
if (!est.lar) {
  est.lar = { moveis: [], guardados: [] };
  for (const [id, x, z] of [['cama', -2.6, -2.2], ['bau', 2.8, -2.6], ['tapete', 0, -0.3], ['banco', 2.4, 0.7]]) { const it = lugarLivre(id, est.lar.moveis, x, z); if (it) est.lar.moveis.push(it); }
}
casa.montar(est.lar.moveis);

function telaDoSapo() { const q = new THREE.Vector3(sapo.x, sapo.y + 0.35, sapo.z).project(camera); return { x: (q.x * 0.5 + 0.5) * tela.larg, y: (0.5 - q.y * 0.5) * tela.alt }; }
function entrarEmCasa() {
  if (est.trans) return;
  som.toque(); const p = telaDoSapo();
  est.trans = { t: 0, dur: 1.5, x: p.x, y: p.y, meio: () => {
    est.dentro = true; est.decorando = false; casa.sala.add(sapo.corpo);
    sapo.colocar(SALA.x, SALA.z + SALA.d / 2 - 0.9); sapo.rumo = sapo.rumoAlvo = Math.PI;
    if (!est.vistos.casa) { est.vistos.casa = true; falar(['CARTEIRO: LAR, DOCE BREJO! TEM CAMA, BAÚ, TAPETE E UM BANQUINHO.', 'CARTEIRO: O BOTÃO DA CASINHA, LÁ EM CIMA, LIGA O MODO DECORAR: DÁ PRA MUDAR OS MÓVEIS DE LUGAR.', 'CARTEIRO: MÓVEIS NOVOS EU COMPRO NO CATÁLOGO DO CORREIO. COM UM FOGÃO, DÁ ATÉ PRA COZINHAR!']); }
  } };
}
function sairDeCasa(ja = false) {
  const sair = () => {
    est.dentro = false; est.decorando = false; est.painel = null; devolverCarregado(); casa.mostrarFantasma(null); cena.add(sapo.corpo);
    const f = casa.fora.frente; sapo.colocar(casa.fora.porta.x + Math.sin(f) * 0.4, casa.fora.porta.z + Math.cos(f) * 0.4); sapo.rumo = sapo.rumoAlvo = f;
    cam.yaw = f; cam.pitch = Math.max(cam.pitch, 0.42); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();   // câmera na frente: vê o sapo saindo pela porta
  };
  if (ja) { sair(); return; }
  if (est.trans) return;
  som.toque(); const p = telaDoSapo(); est.trans = { t: 0, dur: 1.5, x: p.x, y: p.y, meio: sair };
}
/** troca a casa do carteiro (loja): só o desenho muda; porta, paredes e móveis ficam onde estão */
function morar(id) { if (!temCasa(est, id)) return; est.moradia = id; casa.usar(id); salvar(); }
function devolverCarregado() { if (est.carregando) { est.lar.guardados.push(est.carregando.id); est.carregando = null; salvar(); } }
/** móvel mais perto do sapo (pela borda da pegada) */
function movelPerto(max = 1.0) {
  let melhor = null, dm = max;
  for (const it of est.lar.moveis) {
    const [w, d] = casa.pegada(it.id, it.r), ex = Math.max(0, Math.abs(sapo.x - sx(it.x)) - w / 2), ez = Math.max(0, Math.abs(sapo.z - sz(it.z)) - d / 2), dd = Math.hypot(ex, ez);
    if (dd < dm && casa.info[it.id].funcao !== 'tapete') { dm = dd; melhor = it; }
  }
  return melhor;
}
// ── painéis ──
function abrirPainel(p) { p.sel ??= 0; p.pag ??= 0; p.itens = p.montar(); est.painel = p; carteirasDoPainel(p); som.toque(); }
/** o que este painel aceita: 'enfeite' soma as moedas de pacote; o resto só vê as ganhas */
function carteirasDoPainel(p) { if (!p.semMoedas) p.moedas = saldo(est, p.uso); }
function refazerPainel() { const P = est.painel; if (!P) return; P.itens = P.montar(); carteirasDoPainel(P); P.sel = Math.min(P.sel, Math.max(0, P.itens.length - 1)); }
function contaMovel(id) { return est.lar.moveis.filter((m) => m.id === id).length + est.lar.guardados.filter((g) => g === id).length; }
function abrirCatalogo() {
  abrirPainel({ titulo: 'CATÁLOGO DO CORREIO', acao: 'COMPRAR', uso: 'enfeite', rodape: 'CHEGA NA SUA CASA',
    montar: () => MOVEIS.map((d) => { const n = contaMovel(d.id); return { id: d.id, nome: d.nome, lado: String(d.preco), detalhe: n ? corta(`VOCÊ TEM ${n} - ${FUNCAO_TXT[d.funcao]}`, 42) : FUNCAO_TXT[d.funcao], ok: saldo(est, 'enfeite') >= d.preco }; }),
    fazer: (it) => { const d = casa.info[it.id]; if (!pagar(est, d.preco, 'enfeite')) return; est.lar.guardados.push(d.id); som.presente(); avisar('COMPROU! ESTÁ NOS GUARDADOS DA SUA CASA', 2.4); if (!est.vistos.comprou) { est.vistos.comprou = true; setTimeout(() => falar(['CHEFE DO CORREIO: ENTREGAMOS NA SUA CASA. LÁ DENTRO, NO MODO DECORAR, É SÓ ABRIR OS GUARDADOS E COLOCAR ONDE QUISER.']), 600); } salvar(); } });
}
function abrirHorta() {
  abrirPainel({ titulo: 'HORTA DO SEU TATU', acao: 'COMPRAR', uso: 'jogo', rodape: 'TUDO FRESQUINHO',
    montar: () => Object.entries(HORTA).map(([k, [nome, preco]]) => { const c = usadoEm(k); return { id: c?.id, ing: k, nome, lado: String(preco), detalhe: corta(`TEM ${est.inv[k] ?? 0} - VAI ${c ? 'EM: ' + c.nome : 'NA PANELA'}`, 42), ok: saldo(est, 'jogo') >= preco }; }),
    fazer: (it) => { const preco = HORTA[it.ing][1]; if (!pagar(est, preco, 'jogo')) return; est.inv[it.ing] = (est.inv[it.ing] ?? 0) + 1; som.comer(); avisar(`+1 ${it.nome} NA DESPENSA`, 1.6); salvar(); } });
}
function abrirCozinha(fogao) {
  abrirPainel({ titulo: 'FOGÃO A LENHA', acao: 'COZINHAR', rodape: 'PRATO DÁ PODER!',
    montar: () => COMIDAS.map((c) => ({ id: c.id, nome: c.nome, lado: c.tipo, detalhe: corta(`${c.ingr} - ${BUFFS[c.tipo].rot}`, 42), ok: temReceita(c.id) })),
    fazer: (it) => {
      for (const r of receita(it.id)) est.inv[r.id] -= r.n;
      est.painel = null; est.cozinha = { id: it.id, t: 0, x: sx(fogao.x), z: sz(fogao.z) }; casa.prato.geometry = casa.geo(it.id); som.toque(); salvar();
    } });
}
function abrirDespensa() {
  abrirPainel({ titulo: 'DESPENSA', vazio: 'VAZIA! PEGUE INSETOS COM A LÍNGUA', rodape: 'INSETOS: LÍNGUA. RESTO: HORTA',
    montar: () => Object.entries(est.inv).filter(([, n]) => n > 0).map(([k, n]) => { const c = usadoEm(k); return { id: c?.id, nome: NOME_ING[k] ?? k.toUpperCase(), lado: `X${n}`, detalhe: c ? corta(`VAI EM: ${c.nome}`, 42) : '' }; }) });
}
function abrirGuardados() {
  abrirPainel({ titulo: 'GUARDADOS', acao: 'COLOCAR', vazio: 'NADA GUARDADO', rodape: 'COMPRE NO CORREIO',
    montar: () => { const c = {}; for (const g of est.lar.guardados) c[g] = (c[g] ?? 0) + 1; return Object.entries(c).map(([id, n]) => ({ id, nome: casa.info[id].nome, lado: `X${n}`, detalhe: FUNCAO_TXT[casa.info[id].funcao] })); },
    fazer: (it) => { est.lar.guardados.splice(est.lar.guardados.indexOf(it.id), 1); est.painel = null; est.decorando = true; est.carregando = { id: it.id, x: 0, z: 0, r: 0 }; som.toque(); } });
}
function tocarPainel(p) { agirNoPainel(ui.noPainel(p)); }
function agirNoPainel(z) {
  const P = est.painel;
  if (z.tipo === 'item') { if (P.sel !== z.i) { som.toque(); P.escolher?.(); } P.sel = z.i; }
  else if (z.tipo === 'nivel') { P.irPara(z.i); refazerPainel(); som.toque(); }
  else if (z.tipo === 'f') { z.f(); refazerPainel(); }
  else if (z.tipo === 'pag') { const pags = Math.max(1, Math.ceil(P.itens.length / (P.porPag ?? 8))); P.pag = (P.pag + z.d + pags) % pags; P.sel = Math.min(P.itens.length - 1, P.pag * (P.porPag ?? 8)); som.toque(); }
  else if (z.tipo === 'acao') { const it = P.itens[P.sel]; if (it && it.ok !== false && P.fazer) { P.fazer(it); refazerPainel(); } else { som.toque(); avisar(P.titulo === 'FOGÃO A LENHA' ? 'FALTAM INGREDIENTES' : P.nega ?? 'MOEDAS NÃO DÃO', 1.4); } }
  else if (z.tipo === 'fechar') { est.painel = null; if (P.daPausa) { const s = est.menu.sel; est.menu = montarMenu('pausa', s); som.toque(); return; } if (P.daBolsa) abrirMenu('bolsa'); else som.toque(); }
}
// ── cartas do dia: depois da história das cartas, o correio dá 3 cartas por vez para os moradores ──
const cartasLiberadas = () => est.fase !== 'tutorial' && est.fase !== 'cartas';
const REPOUSO = ['CHEFE DO CORREIO: A CAIXA DE CARTAS ESTÁ VAZIA! VOCÊ JÁ ENTREGOU TUDO DE HOJE. QUE CARTEIRO!', 'CHEFE DO CORREIO: AMANHÃ TEM MAIS. AGORA VAI PASSEAR: TEM PEIXE NA LAGOA E SEGREDO ATÉ ONDE NINGUÉM OLHA.'];
function pegarCartasDoDia() {
  if (!usarRemessa(est)) return;
  const ids = CASAS.map((c) => c.id).sort(() => Math.random() - 0.5).slice(0, 3);
  est.cartasDia = ids.map((id) => ({ id, valor: 12 + Math.floor(Math.random() * 9) }));
  som.carta(); falar(['CHEFE DO CORREIO: CARTAS DO DIA! TRÊS ENVELOPES, TRÊS MORADORES. CADA UM RENDE MOEDAS. VAI LÁ, CARTEIRO!']); salvar();
}
function entregarDoDia(c, i) {
  entregas.entregou(c, sapo);
  const cd = est.cartasDia.splice(i, 1)[0]; est.stats.entregas++; est.stats.ganhos += cd.valor;
  som.carta(); vibrar([20, 40, 20]); setTimeout(() => ganharMoedas(cd.valor), 500);
  const linhas = [`${c.nome}: ${OBRIGADOS[Math.floor(Math.random() * OBRIGADOS.length)]}`];
  if (Math.random() < 0.25) { const ks = Object.keys(HORTA), k = ks[Math.floor(Math.random() * ks.length)]; est.inv[k] = (est.inv[k] ?? 0) + 1; linhas.push(`${c.nome}: LEVA TAMBÉM ${/A$/.test(NOME_ING[k]) ? 'UMA' : 'UM'} ${NOME_ING[k]} DA MINHA HORTA. PRA COZINHAR!`); }
  falar([...linhas, ...pistas.aoEntregar(c)]);
  if (!est.cartasDia.length) { est.cartasProx = est.relogio + 120; setTimeout(() => ganharSelos(1, 'CARTAS DO DIA'), 1800); }
  salvar();
}
// ── ações do lugar (pílulas embaixo) ──
/** a bolsa, lá em cima ao lado da pausa: tudo o que é tela (catálogo, loja, iscas, álbum) mora aqui, e não em pílulas em cima do jogo */
const noCorreio = () => est.zona === 'vale' && !est.dentro && est.fase !== 'tutorial' && dentroDe(CORREIO.x, CORREIO.z, 4.6);
function itensDaBolsa() {
  const C = []; if (est.zona === 'vale' || est.zona === 'bosque') { const a = opc.facil ? null : proximoAlvo(); if (a) C.push({ rot: 'A CARTA DA VEZ', icone: 'carta', cor: 9, f: abrirCarta }); }
  C.push({ rot: 'MAPA DO CARTEIRO', icone: 'catalogo', cor: 11, f: abrirMapa }); if (noCorreio()) {
    if (cartasLiberadas() && !est.cartasDia.length) C.push(!restam(est) ? { rot: 'CARTAS: AMANHÃ TEM MAIS', icone: 'lua', cor: 6, f: () => falar(REPOUSO) } : est.relogio >= est.cartasProx ? { rot: 'CARTAS DO DIA', icone: 'carta', cor: 9, f: pegarCartasDoDia } : { rot: `NOVAS CARTAS EM ${Math.ceil(est.cartasProx - est.relogio)}S`, icone: 'lua', cor: 6, f: () => avisar('OU DURMA NA SUA CAMA PARA ADIANTAR O DIA', 2) });
    if (est.peixes.length) C.push({ rot: `VENDER PEIXES ${est.peixes.length}`, icone: 'peixe', cor: 12, f: divertido.abrirVenda });
  }
  C.push({ rot: 'CATÁLOGO', icone: 'catalogo', f: abrirCatalogo }, { rot: 'LOJA', icone: 'loja', cor: 14, f: () => { acertarLoja(); divertido.abrirLoja(); } }, { rot: 'ISCAS', icone: 'isca', cor: 12, f: divertido.abrirIscas });
  if (vizinhos.temAlbum()) C.push({ rot: `ÁLBUM DE VIZINHOS ${vizinhos.feitos()}/7`, icone: 'amigo', cor: 9, f: () => vizinhos.abrirAlbum() });
  if (noturno?.livre()) C.push({ rot: noturno.on() ? 'CORREIO NOTURNO: DESLIGAR' : 'CORREIO NOTURNO: LIGAR', icone: 'lua', cor: 12, f: () => noturno.trocar() });
  C.push(...retorno.bolsa());
  if (est.c5?.real && !est.c6?.coroado) C.push({ rot: 'CARTA REAL (LACRADA)', icone: 'carta', cor: 10, f: () => { som.carta(); carregarParte('nuvens').then((m) => falar(m.PROVA.ler), () => avisar(SEM_REDE, 3)); } });
  if (Object.keys(est.album).length) C.push({ rot: 'ÁLBUM DE PEIXES', icone: 'album', cor: 11, f: divertido.abrirAlbum });
  return C;
}
// ── a carta da vez e o mapa do carteiro (bussola.js) ──
const desenhos = {}; let pedeFoto = null;
/** o desenho do lugar: uma foto da própria cena, tirada uma vez por destino, de frente para a casa */
function fotografar(a) {
  const k = est.zona + a.nome; if (desenhos[k] || !['vale', 'bosque'].includes(est.zona)) return; const E = 4, w = 104 * E, h = 72 * E, rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }), c = [...CASAS, ...bosque.casas].find((q) => q.nome === a.nome), cn = est.zona === 'bosque' ? bosque.cena : cena;
  const cx = c?.x ?? a.x, cz = c?.z ?? a.z; let dx = a.x - cx, dz = a.z - cz, d = Math.hypot(dx, dz); if (d < 0.5) { dx = (est.zona === 'bosque' ? 400 : 0) - a.x; dz = -a.z; d = Math.hypot(dx, dz) || 1; } dx /= d; dz /= d; const s = 0.45, ux = dx * Math.cos(s) - dz * Math.sin(s), uz = dx * Math.sin(s) + dz * Math.cos(s), r = est.zona === 'bosque' ? 7.5 : 9.5, cam2 = new THREE.PerspectiveCamera(50, w / h, 0.1, 200), px = cx + ux * r, pz = cz + uz * r, base = c ? altura(cx, cz) : a.y;
  cam2.position.set(px, Math.max(altura(px, pz) + 1.3, (est.zona === 'bosque' ? a.y : base) + 2.6), pz); cam2.lookAt(cx, (est.zona === 'bosque' ? a.y : base) + 1.5, cz); cam2.updateMatrixWorld(); const pernas = sapo.pernas?.visible, corpo = sapo.corpo.visible, luz = feixe.visible, g = uniformes.grade.value, gx = g.x, gy = g.y, antes = renderer.getRenderTarget(), rolo = new Uint8Array(w * h * 4), janela = renderer.getViewport(new THREE.Vector4());
  try { sapo.corpo.visible = feixe.visible = false; if (sapo.pernas) sapo.pernas.visible = false; g.x = g.y = 0; if (cn === cena) mundo.recorte.atualizar(cam2, 26); renderer.setRenderTarget(rt); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(cn, cam2); renderer.readRenderTargetPixels(rt, 0, 0, w, h, rolo); desenhos[k] = rabisco(rolo, w, h, E); } catch { desenhos[k] = null; }
  finally { renderer.setRenderTarget(antes); renderer.setViewport(janela); sapo.corpo.visible = corpo; if (sapo.pernas) sapo.pernas.visible = pernas; feixe.visible = luz; g.x = gx; g.y = gy; rt.dispose(); }
}
const naBolsa = (p) => { const b = est.painel?.daBolsa; abrirPainel(p); est.painel.daBolsa = b ?? true; };
function abrirCarta() {
  if (!proximoAlvo()) { avisar('NENHUMA CARTA NA MÃO', 1.6); return; }
  naBolsa(telaCarta(() => { const a = proximoAlvo() ?? { nome: '', x: 0, z: 0 }; pedeFoto = a; return { nome: a.nome, texto: pistas.endereco(a), foto: desenhos[est.zona + a.nome] ?? null, lado: `DAQUI, É PARA O ${ladoDe(a, sapo)}`, outras: pistas.cartas().length, trocar: pistas.outraCarta, mapa: abrirMapa }; }));
}
function abrirMapa() {
  const z = est.zona === 'vale' || est.zona === 'bosque' ? est.zona : null, B = z === 'bosque';
  naBolsa(telaMapa(() => { const a = z && !opc.facil ? proximoAlvo() : null; return { zona: z, visto: z && pistas.visto(z), sapo, alvo: a, nomeAlvo: a?.nome ?? '', casas: B ? bosque.casas.map((c) => c.caixa) : CASAS, lugares: B ? [] : mundo.marcos.lista.filter((m) => est.lugares?.[m.id]), placas: B ? [] : pistas.placas, trilhas: B ? [] : TRILHAS, correio: B ? null : CORREIO, lista: pistas.lista(), feitos: pistas.feitos(), total: pistas.total, fixar: pistas.fixar, figuras: abrirFiguras, carta: a ? abrirCarta : null, t: est.t }; }));
}
function abrirFiguras() {
  naBolsa({ titulo: 'FIGURAS DOS MISTÉRIOS', semMoedas: true, rodape: `${pistas.feitos()} DE ${pistas.total}`, montar: () => pistas.figuras().map((m) => ({ id: 'mist-' + m.id, geo: () => pistas.figura(m.feito ? m.id : 'interroga'), nome: m.feito ? m.nome : m.pistas.length ? m.nome : '???', lado: m.feito ? 'COLADA' : m.pistas.length ? `${m.pistas.length} PISTA${m.pistas.length > 1 ? 'S' : ''}` : '', detalhe: m.feito ? m.fig : m.pistas.at(-1) ?? 'NENHUMA PISTA AINDA' })) });
}
const podeBolsa = () => est.fase !== 'tutorial' && !est.titulo && !est.painel && !est.trans && !est.cozinha && !est.decorando && !est.teste && !banho.agora && !divertido.pesca.agora && !divertido.rede.agora && !tesouros.brinc.agora && !(est.zona === 'serra' && (cap4.corrida.correndo() || NINHO && cap5.subindo())) && !(est.zona === 'pantano' && (est.livre || cap3.ocupado() || cap3.extras.correndo()));
/** as pílulas do lugar, com a do vizinho que estiver perto na frente */
const acoesDoLugar = () => { const L = acoesDaqui(), V = vizinhos.acoes(); return V.length ? [...V, ...L] : L; };
function acoesDaqui() {
  const L = [];
  if (est.titulo || est.trans || est.falas.length || est.painel || est.cozinha) return L;
  if (aereo()) return capAereo().acoes();
  if (est.zona === 'serra') return est.teste?.serra ? (serra.trilho ? L : serra.segredos.acoes(sapo)) : cap4.corrida.correndo() ? cap4.acoes() : serra.trilho ? L : [...(NINHO && cap5 ? cap5.acoesSerra() : []), ...serra.segredos.acoes(sapo), ...cap4.acoes()];
  if (banho.agora) return acoesDoBanho();
  if (!est.dentro && tesouros.brinc.agora) return tesouros.brinc.acoes();   // brincando: nada de PESCAR no meio da amarelinha
  { const d = est.dentro ? { l: [] } : divertido.acoes(); if (d.so) return d.l; L.push(...d.l); if (!(est.zona === 'pantano' && !est.livre && (cap3.ocupado() || cap3.extras.correndo()))) L.push(...retorno.acoes(), ...tesouros.acoes()); }
  if (est.zona === 'pantano' && anelP?.correndo()) return anelP.corrida().fase === 'fim' ? [] : [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: anelP.desistir }];
  if (est.zona === 'pantano' && !est.livre && cap3.extras.correndo()) return cap3.ocupado() || cap3.extras.rali().fase === 'fim' ? [] : [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: cap3.extras.desistir }];
  if (est.zona === 'pantano' && !est.livre && cap3.ocupado()) return L;
  if (est.zona === 'pantano') { const b = tinaPerto(); if (b) L.push({ rot: `ENTRAR: ${SAIS[b.sal].nome}`, icone: 'gota', cor: SAIS[b.sal].cor, f: () => banho.entrar({ ...b, oi: SAIS[b.sal].oi }) }); if ((est.livre || est.c3.fase !== 'chegou') && gente.podeApitar(sapo)) L.push({ rot: 'CHAMAR O TRONCO', icone: 'mao', cor: 9, f: () => gente.apitar() }); if (!est.livre && cap3.extras.podeRali()) L.push({ rot: 'RALI', icone: 'estrela', cor: 10, f: cap3.extras.comecarRali }); if (anelP?.podeCorrer()) L.push({ rot: 'CORRIDA', icone: 'estrela', cor: 10, f: anelP.comecar }); if (!est.livre && cap3.podeVoltar()) L.push({ rot: 'VOLTAR AO BOSQUE', icone: 'casa', cor: 11, f: voltarAoBosque }); L.push(...cap4.acoesPantano()); if (!est.livre) acaoDoAlto(L); if (est.livre && est.pv.fim) L.push({ rot: 'DE NOVO', icone: 'carta', cor: 11, f: () => entrarNoPantano() }); return L; }
  if (est.zona === 'bosque') {
    if (dentroDe(bosque.saida.x, bosque.saida.z, 2.6)) L.push({ rot: 'VOLTAR AO VALE', icone: 'casa', cor: 11, f: () => irVale() });
    acaoDoAlto(L); return L;
  }
  if (!est.dentro) {
    if (est.fase === 'tutorial') return L;
    if (est.c2.fase && dentroDe(tunel.x, tunel.z, 2.4)) L.push({ rot: 'ENTRAR NO TÚNEL', icone: 'casa', cor: 11, f: () => irBosque() });
    if (dentroDe(casa.fora.porta.x, casa.fora.porta.z, 1.7)) L.push({ rot: 'ENTRAR', icone: 'casa', cor: 11, f: entrarEmCasa });
    acaoDoAlto(L);
    if (dentroDe(tatuCasa.x, tatuCasa.z, 4.8)) L.push({ rot: 'HORTA', icone: 'panela', f: abrirHorta });
    return L;
  }
  if (est.decorando) {
    if (est.carregando) {
      L.push({ rot: 'SOLTAR', icone: 'mao', cor: est.carregandoOk ? 11 : 6, f: soltarMovel });
      L.push({ rot: 'GIRAR', icone: 'seta', f: () => { est.carregando.r = (est.carregando.r + 1) % 4; som.toque(); } });
      L.push({ rot: 'GUARDAR', icone: 'casa', f: () => { devolverCarregado(); casa.mostrarFantasma(null); som.toque(); } });
    } else {
      const m = movelPerto(0.85);
      if (m) {
        L.push({ rot: 'MOVER', icone: 'mao', cor: 11, f: () => pegarMovel(m) });
        L.push({ rot: 'GUARDAR', icone: 'casa', f: () => { est.lar.moveis.splice(est.lar.moveis.indexOf(m), 1); est.lar.guardados.push(m.id); casa.montar(est.lar.moveis); som.toque(); salvar(); } });
      }
      if (est.lar.guardados.length) L.push({ rot: `GUARDADOS ${est.lar.guardados.length}`, icone: 'carta', f: abrirGuardados });
      L.push({ rot: 'PRONTO', icone: 'estrela', cor: 9, f: () => { est.decorando = false; som.presente(); salvar(); } });
    }
    return L;
  }
  const m = movelPerto();
  if (m) { const a = ACOES_MOVEL[casa.info[m.id].funcao]?.(m); if (a) L.push(a); }
  if (trofeus.pertoDaEstante()) L.push({ rot: 'TROFÉUS', icone: 'trofeu', cor: 10, f: () => trofeus.abrir() });
  return L;
}
function pegarMovel(m) { est.lar.moveis.splice(est.lar.moveis.indexOf(m), 1); casa.montar(est.lar.moveis); est.carregando = { ...m }; som.toque(); }
function soltarMovel() {
  if (!est.carregandoOk) { avisar('NÃO CABE AÍ', 1.2); som.toque(); return; }
  est.lar.moveis.push({ ...est.carregando }); est.carregando = null; casa.montar(est.lar.moveis); casa.mostrarFantasma(null); som.quique();
  for (let k = 0; k < 10; k++) { const a = k * 0.63; casa.partSala.emitir({ x: sapo.x + Math.sin(sapo.rumo) * 1.2, y: 0.1, z: sapo.z + Math.cos(sapo.rumo) * 1.2, vx: Math.cos(a) * 1.3, vy: 0.8, vz: Math.sin(a) * 1.3, grav: 4, vida: 0.5, cores: [7, 15, 4], tam: 1 }); }
  salvar();
}
/** o móvel carregado vai na frente do sapo, encaixado na grade */
function atualizarCarregado() {
  const c = est.carregando; if (!c) { est.carregandoOk = false; return; }
  const [w, d] = casa.pegada(c.id, c.r), ir = 0.55 + Math.max(w, d) / 2;
  const [x, z] = casa.encaixar(c.id, c.r, sapo.x - SALA.x + Math.sin(sapo.rumo) * ir, sapo.z - SALA.z + Math.cos(sapo.rumo) * ir);
  c.x = x; c.z = z; est.carregandoOk = casa.cabe(est.lar.moveis, c); casa.mostrarFantasma(c, est.carregandoOk);
}
function brilho(x, y, z, cores, n = 10, vel = 1) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28; casa.partSala.emitir({ x, y, z, vx: Math.cos(a) * vel, vy: 0.6 + Math.random() * vel, vz: Math.sin(a) * vel, grav: -0.3, vida: 1.2, cores, tam: 1 }); } }
const ACOES_MOVEL = {
  cama: () => ({ rot: 'DORMIR', icone: 'lua', cor: 12, f: dormir }),
  sentar: (m) => ({ rot: 'SENTAR', icone: 'coracao', f: () => { sapo.stamina = sapo.folegoMax; som.coaxar(); brilho(sx(m.x), 0.8, sz(m.z), [14, 8], 6, 0.5); avisar(['AAAH... QUE BANQUINHO CONFORTÁVEL.', 'SENTEI. LEVANTEI. SENTEI DE NOVO. ESPORTE RADICAL.', 'DESCANSAR TAMBÉM É TRABALHO DE CARTEIRO.', 'O PÉ AGRADECE. OS DOIS. OS QUATRO.'][Math.floor(Math.random() * 4)], 2.2); } }),
  fogao: (m) => ({ rot: 'COZINHAR', icone: 'panela', cor: 9, f: () => abrirCozinha(m) }),
  armario: () => ({ rot: 'DESPENSA', icone: 'panela', f: abrirDespensa }),
  estante: () => ({ rot: 'LER', icone: 'carta', f: () => { est.livro = ((est.livro ?? -1) + 1) % LIVROS.length; const nova = est.livro === LIVRO_GIRINO ? cap3?.extras.livro() : null; if (nova && eventos.segredo('girino', nova.map((l, i) => (i ? l : 'CARTEIRO: ' + l)))) return; falar((nova ?? LIVROS[est.livro]).map((l, i) => (i ? l : 'CARTEIRO: ' + l))); } }),
  relogio: () => ({ rot: 'HORAS', icone: 'lua', f: () => {
    const min = Math.floor(clima.hora * 60), h = Math.floor(min / 60);
    est.cuco = (est.cuco ?? 0) + 1; som.toque();
    if (est.cuco % 7 === 0) { som.coaxar(null); falar(['RELÓGIO: CUCO! ...QUER DIZER, CRÔÁC! O PASSARINHO DE DENTRO FOI CANTAR NO CORAL DOS GRILOS. FIQUEI DE SUBSTITUTO.']); }
    else avisar(`DIA ${est.dia} - ${String(h).padStart(2, '0')}:${String(min % 60).padStart(2, '0')} ${h < 6 ? 'MADRUGADA' : h < 12 ? 'MANHÃ' : h < 18 ? 'TARDE' : 'NOITE'} - ${clima.ehNoite() ? clima.faseNome() : NOME_CLIMA[clima.nome]}`, 2.6);
  } }),
  bau: () => ({ rot: 'CARTAS', icone: 'carta', f: () => falar([`CARTEIRO: NO BAÚ GUARDO UMA CÓPIA DE CADA ENTREGA. JÁ SÃO ${est.stats.entregas + CASAS.filter((c) => c.entregue).length} CARTAS ENTREGUES!`, `CARTEIRO: GANHEI ${est.stats.ganhos} MOEDAS COM AS CARTAS DO DIA, COZINHEI ${est.stats.pratos} PRATOS E DERRUBEI ${est.travessuras} COISAS PELO VALE. ESSA ÚLTIMA NINGUÉM PRECISA SABER.`]) }),
  guardaroupa: () => ({ rot: 'TROCAR CHAPÉU', icone: 'coroa', f: trocarChapeu }),
  banheira: (m) => ({ rot: 'ENTRAR NO BANHO', icone: 'gota', cor: 12, f: () => { const [w, d] = casa.pegada(m.id, m.r), r = Math.min(w, d) / 2; banho.entrar({ id: 'casa', sal: 'casa', x: sx(m.x), z: sz(m.z), chao: SALA.y, agua: SALA.y + 0.42, r, lx: w / 2 / r, lz: d / 2 / r, frente: 0, oi: SAIS.casa.oi }); } }),
  vitrola: () => ({ rot: 'TROCAR MÚSICA', icone: 'nota', cor: 14, f: () => { est.vitrola++; eventos.sinal('vitrola'); avisar(`TOCANDO: ${som.cancao(est.vitrola).nome}`, 2); salvar(); } }),
  luz: (m) => ({ rot: 'VAGA-LUMES', icone: 'estrela', cor: 10, f: () => { brilho(sx(m.x), 1.2, sz(m.z), [10, 10, 7], 18, 0.6); som.carta(); avisar(['OS VAGA-LUMES ACENDERAM E FIZERAM UM CORAÇÃO NO AR!', 'UM VAGA-LUME PISCOU EM CÓDIGO: "...-- --- ...-- -.-". ACHO QUE É FOFOCA.', 'LUZINHA ACESA. CASA QUENTINHA.'][Math.floor(Math.random() * 3)], 2.4); } }),
  enfeite: (m) => ({ rot: 'OLHAR', icone: 'estrela', f: () => {
    const t = { samambaia: ['CARTEIRO: REGUEI A SAMAMBAIA. ELA FICOU MAIS VERDE... OU EU ESTOU MAIS VERDE?'], quadro: ['CARTEIRO: O QUADRO DO BREJO. PINTADO PELA DONA TARTARUGA EM SÓ 40 ANOS.', 'CARTEIRO: OLHANDO BEM, TEM UM SAPINHO ESCONDIDO ATRÁS DA ÁRVORE. SOU EU?'], mesa: ['CARTEIRO: UMA MESA DE TOCO. CONTEI OS ANÉIS: ELA TEM 42 ANOS. PARABÉNS, MESA.'] }[m.id];
    falar(t ?? ['CARTEIRO: QUE BONITO!']);
  } }),
};
function dormir() {
  if (est.trans) return;
  est.trans = { t: 0, dur: 3.2, x: tela.larg / 2, y: tela.alt / 2, meio: () => {
    est.dia++; est.vida = vidaMax(); sapo.stamina = sapo.folegoMax; est.fome = Math.max(30, est.fome - 10); est.relogio += 300; est.cartasProx = 0; clima.amanhecer(); salvar();
    avisar(`BOM DIA! DIA ${est.dia}`, 2.6); setTimeout(() => eventos.sinal('dormir'), 2600);
    if (est.dia % 5 === 0) setTimeout(() => falar(['CARTEIRO: SONHEI QUE ERA UMA MOSCA FUGINDO DE UM SAPO GIGANTE. ACORDEI COM FOME E COM UM POUCO DE CULPA.']), 1800);
  } };
  som.coaxar();
}
function atualizarCozinha(dt) {
  const C = est.cozinha; if (!C) return;
  C.t += dt;
  if (Math.random() < dt * 14) casa.partSala.emitir({ x: C.x + (Math.random() - 0.5) * 0.4, y: 1.0, z: C.z, vx: (Math.random() - 0.5) * 0.2, vy: 0.7, vz: 0.05, grav: -0.2, vida: 1.4, cores: [7, 6, 6, 13], tam: 2 });
  const P = casa.prato;
  if (C.t > 1.3) {
    const k = Math.min(1, (C.t - 1.3) / 1.0), sb = k * k * (3 - 2 * k);
    P.visible = true; P.rotation.y = C.t * 2;
    P.position.set(C.x + (sapo.x - C.x) * sb * 0.75, 1.1 + Math.sin(k * Math.PI) * 0.5, C.z + (sapo.z - C.z) * sb * 0.75);
    if (Math.random() < dt * 8) brilho(P.position.x, P.position.y + 0.2, P.position.z, [10, 7], 1, 0.3);
  }
  if (C.t > 2.6) {
    P.visible = false; const d = casa.info[C.id], B = BUFFS[d.tipo];
    est.fome = 100; est.vida = Math.min(vidaMax(), est.vida + 1); est.stats.pratos++; sapo.boca = 1;
    est.buff = { tipo: d.tipo, rot: B.rot, ate: est.relogio + B.dur };
    som.comer(); setTimeout(() => som.presente(), 250); brilho(sapo.x, sapo.y + 0.6, sapo.z, [10, 14, 7], 14, 0.9); divertido.comidas.comeu(true);
    avisar(`NHAM! ${d.nome}`, 2.2); setTimeout(() => avisar(`PODER: ${B.rot} POR ${B.dur / 60} MIN`, 2.6), 2200);
    if (!est.vistos.prato) { est.vistos.prato = true; setTimeout(() => falar(['CARTEIRO: HUMMM! CADA TIPO DE PRATO DÁ UM PODER DIFERENTE: TORTA, SOPA, FRITO, ASSADO, DOCE E LANCHE. VOU PROVAR TODOS!']), 1200); }
    est.cozinha = null; salvar();
  }
}
/** os efeitos de melhorias e do prato do momento */
function aplicarBuffs() {
  if (LUGARES.pantano.pronto) pantano.lama.passos = pantano.passosLama + (buffAtivo('LISO') ? 3 : 0);   // de pele lisinha a lama demora a segurar
  sapo.regen = buffAtivo('TORTA') ? 1.6 : 1;
  sapo.puloFator = buffAtivo('FRITO') ? 1.15 : 1;
  sapo.megaFator = 1 + 0.15 * est.up.mega + (buffAtivo('ASSADO') ? 0.25 : 0);
  if (buffAtivo('LANCHE')) sapo.stamina = sapo.folegoMax;
  if (est.buff && est.buff.ate <= est.relogio) est.buff = null;
}
// ── banhos (banho.js): as tinas do Spa, cada uma com o seu poder, e a banheira da casa ──
const SAIS = {
  rosa: { nome: 'LAMA ROSA', cor: 14, poder: 'LISO', oi: 'AAAAH... ISSO SIM É LAMA.', fim: 'PELE LISINHA: +3 PASSOS NA LAMA' },
  laranja: { nome: 'LAMA DE LARANJA', cor: 9, poder: 'TORTA', oi: 'HUMMM... CHEIRO DE SUCO.', fim: 'CHEIO DE ENERGIA: FÔLEGO RÁPIDO' },
  espuma: { nome: 'BANHO DE BOLHAS', cor: 12, poder: 'FRITO', oi: 'HIHI! FAZ CÓCEGA NO PÉ!', fim: 'LEVE COMO BOLHA: PULO MAIS ALTO' },
  menta: { nome: 'LAMA DE MENTA', cor: 11, poder: 'MENTA', oi: 'UUUH! GELADINHO!', fim: 'GARGANTA DE MENTA: CLAREIRA MAIOR E MAIS LONGA' },
  casa: { nome: 'BANHO', cor: 12, poder: 'TORTA', oi: 'BANHO DE ESPUMA! CHEIRINHO DE LAGOA LIMPA.', fim: 'LIMPINHO: FÔLEGO RÁPIDO' },
};
const FUNDO_DA_TINA = ['ACHEI UMA MEIA. NEM USO MEIA.', 'GLUB GLUB GLUB.', 'UM SABONETE EM FORMA DE MOSCA. NÃO É PRA COMER.', 'LÁ EMBAIXO TEM UM BILHETE: "SAI DA MINHA TINA. ASS: TIO CURURU".', 'CONTEI ATÉ DEZ. SÓ SEI ATÉ DEZ.'];
const banho = criarBanho({
  sapo, som, vibrar, avisar, cena: cenaAtual, col: () => (est.dentro ? casa.col : colAtual()), altura: (x, z) => (est.dentro ? SALA.y : altura(x, z)), rumoCamera: () => cam.yaw + (cam.lado ?? 0), emitir: (o) => efx.emitir(o),
  pronto(b, extra) {
    const q = SAIS[b.sal], B = BUFFS[q.poder]; est.buff = { tipo: q.poder, rot: B.rot, ate: est.relogio + B.dur + extra }; est.vida = Math.min(vidaMax(), est.vida + 1);
    trofeus.conta('banho'); som.presente(); setTimeout(() => avisar(q.fim, 3), 900); salvar();
  },
  achou(b, n) {
    const v = est.tinas ??= {}; v[b.id] ??= 0; const k = v[b.id]++;
    if (n === 1) { avisar('UM PATINHO! ELE MORA AQUI?', 2.2); return 'pato'; }
    if (!est.vistos['moeda-' + b.id]) { est.vistos['moeda-' + b.id] = true; ganharMoedas(5); return 'moeda'; }
    avisar(FUNDO_DA_TINA[k % FUNDO_DA_TINA.length], 2.6); return null;
  },
});
const divertido = criarDivertido({ casa, insetos: () => [insetos, bosque.insetos, patio.insetos], insAtual: () => insAtual(), est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, ganharMoedas: (n) => ganharMoedas(n, true), cenaVale: cena, cenaAtual, colAtual, altura, regiao, cam, clima, emitir: (o) => efx.emitir(o), mundo, ag, pantano, PANTANO, abrirPainel, reais, morar, vidaMax, dentroDe, LAGOA, uniformes, tela, assentarCamera: () => { cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; },
  buff: (tipo, rot, dur) => { est.buff = { tipo, rot, ate: est.relogio + dur }; }, noBanho: () => !!banho.agora, trofeu: (k, id) => (k === 'sonambulo' ? trofeus.rede(id) : trofeus.conta(k)) });
const quando = (z, f) => LUGARES[z].quando(f);   // o que depende de um mapa que ainda vai ser montado
const tesouros = criarTesouros({ quando, est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, ganharMoedas, emitir: (o) => efx.emitir(o), altura, regiao, cenas: { vale: cena, bosque: bosque.cena, pantano: pantano.cena }, cols: { vale: mundo.col, bosque: bosque.col, pantano: pantano.col }, pantano, moradores, raioCoaxo: () => raioCoaxo(), abrirPainel, vestir: (f) => divertido.vestir(f), cochilando: () => (divertido.rede.agora?.t ?? 0) > 5 });
// o que só se abre voltando com um poder de outro capítulo (retorno.js)
const retorno = criarRetorno({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, ganharMoedas, ganharSelos, emitir: (o) => efx.emitir(o), altura, casas: CASAS, cenas: { vale: cena, bosque: bosque.cena, pantano: pantano.cena }, cols: { vale: mundo.col, bosque: bosque.col, pantano: pantano.col }, pantano, cantar: () => cantar(), vidaMax, raioCoaxo: () => raioCoaxo(),
  agua: (z) => (z === 'vale' ? ag : z === 'bosque' ? bosque.riacho.agua : pantano.agua), livre: () => livreNoAlto() && !gancho().ativo,
  ocupado: () => !!(est.livre || est.teste || est.trans || banho.agora || divertido.agora() || tesouros.brinc.agora || (est.zona === 'bosque' && cap3?.viajando()) || (est.zona === 'pantano' && (cap3.ocupado() || cap3.extras.correndo()))) });
// direção por pistas: bússola, mapa, sinais do lugar, mistérios e o vaga-lume que guia (pistas.js)
const pistas = criarPistas({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, emitir: (o) => efx.emitir(o), altura, casas: CASAS, marcos: () => mundo.marcos.lista, fumacas: () => vila.fumacas, vila, bosque: () => bosque, cenas: { vale: cena, bosque: bosque.cena, patio: patio.cena, pantano: pantano.cena }, cols: { vale: mundo.col, bosque: bosque.col }, opc,
  alvo: () => proximoAlvo(), feito: (n) => setTimeout(() => misterioFeito(n), 5000), junto: () => (parceria?.jogando() ? parceria.nome || 'SEU AMIGO' : null), olhar: () => { const d = camera.getWorldDirection(_dv); return Math.atan2(d.x, -d.z); },
  ocupado: () => !!(banho.agora || divertido.agora() || tesouros.brinc.agora || (est.zona === 'serra' && cap4?.corrida.correndo()) || (est.zona === 'pantano' && (est.livre || cap3?.ocupado()))), calada: () => !!(est.falas.length && est.zona === 'lago' && cap6?.cenaT()) || !!divertido.pesca.agora || !!divertido.rede.agora || !!(est.zona === 'serra' && cap4?.corrida.correndo()),
  ganharChapeu: (id) => { if (est.chapeus.includes(id)) return; est.chapeus.push(id); if (!est.fantasia) sapo.vestir(id); salvar(); setTimeout(() => avisar(`CHAPÉU NOVO: ${CHAPEUS_NOMES[id][0]}`, 3.4), 3400); },
  ganharMovel: (id) => { if (contaMovel(id) || est.carregando?.id === id) return; est.lar.guardados.push(id); salvar(); setTimeout(() => avisar(`MÓVEL NOVO NA SUA CASA: ${casa.info[id].nome}`, 3.4), 3400); } });
pistas.herdar(); if (est.fantSalva) divertido.vestir(est.fantSalva);
const cap3 = criarCapitulo3({ quando, parte: () => partePantano, est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, ganharMoedas, ganharSelos, segredo: (id, l) => eventos.segredo(id, l), emitir: (o) => efx.emitir(o), bosque, pantano, gente, PANTANO, podeEntrar, entrar: () => entrarPelaHistoria(), manha: () => clima.hora >= 5 && clima.hora < 12,
  colocar(x, z, rumo, y) { sapo.colocar(x, z, y); sapo.rumo = sapo.rumoAlvo = rumo; sapo.vx = sapo.vy = sapo.vz = 0; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); },
  trocar(cartao, meio, desiste) { const preparo = comMapa('pantano'); if (cartao) { est.trans = { t: 0, dur: 3.8, tipo: 'carta', cena: 'pantano', titulo: 'CAPÍTULO 3', sub: 'O PÂNTANO DOS SAPOS MUDOS', dica: 'TOQUE NA NOTA: O COAXO ABRE A NEBLINA', preparo, meio, desiste }; som.carta(); } else { som.toque(); est.trans = { t: 0, dur: 1.8, x: tela.larg / 2, y: tela.alt / 2, preparo, meio, desiste }; } } });
const trofeus = criarTrofeus({ est, sapo, som, vibrar, avisar, salvar, sala: casa.sala, material: materialMundo(), abrirPainel,
  ocupado: () => !!(banho.agora || divertido.agora() || tesouros.brinc.agora || est.cozinha || est.decorando || est.perigo || est.fase === 'tutorial' || est.pescou && est.t - est.pescou.t < 5 || (est.zona === 'pantano' && !est.livre && (cap3.ocupado() || cap3.extras.correndo())) || (est.zona === 'serra' && (cap4.corrida.correndo() || cap4.entregas.ativa()))) });
// os pedidos dos sete vizinhos (vizinhos.js). ocupado: hora em que outra coisa manda no sapo, e ninguém oferece pedido
const vizinhos = criarVizinhos({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, altura, emitir: (o) => efx.emitir(o), quemFala, camera, serra: () => serra, bosque, pantano, abrirPainel,
  ocupado: () => !!(est.teste || est.dentro || banho.agora || divertido.agora() || tesouros.brinc.agora || (est.zona === 'pantano' && (est.livre || cap3.ocupado() || cap3.extras.correndo())) || (est.zona === 'bosque' && cap3?.viajando()) || (est.zona === 'serra' && (!serra || serra.trilho || cap4.preso() || cap4.corrida.correndo() || cap4.entregas.ativa() || NINHO && cap5?.subindo()))) });
const cap4 = criarCapitulo4({ trofeus, est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, ganharMoedas, ganharSelos, emitir: (o) => efx.emitir(o), gente, PANTANO, altura, serra: () => serra, meio: () => [tela.larg / 2, tela.alt / 2],
  zumNoCume: () => NINHO && !!cap5?.zumNoCume(), irPara: (u, v, rumo) => irParaNivel({ x: serra.chegada.x + 34 + u, z: serra.chegada.z - 138 + v }, rumo), subir: () => entrarNaSerra(false, true), descer: (d) => sairDaSerra(false, d), placar: () => abrirMenu('placarSerra'), resumo: () => abrirMenu('corrida:resumo') });
function tinaPerto() { return sapo.estado === 'ar' || sapo.nadando || sapo.atolado ? null : pantano.tinas.find((b) => dentroDe(b.x, b.z, b.r + 0.75) && Math.abs(sapo.y - b.chao) < 0.35) ?? null; }
function acoesDoBanho() {
  const A = banho.agora; if (A.fase !== 'dentro' || A.mergulho > 0) return [];
  const falta = Math.max(0, Math.ceil(RELAXA - A.molho));
  return [{ rot: A.poder ? 'SAIR' : `RELAXANDO ${falta}`, icone: A.poder ? 'seta' : 'lua', cor: A.poder ? 11 : 7, f: banho.sair }, { rot: 'ESFREGAR', icone: 'mao', cor: 14, f: banho.esfregar }, { rot: 'MERGULHAR', icone: 'gota', cor: 12, f: banho.mergulhar }, ...(banho.temPato() ? [{ rot: 'QUÉ', icone: 'coracao', cor: 10, f: banho.pato }] : [])];
}
function passoCasa(dt, entrada) {
  if (banho.agora) { banho.passo(dt, entrada); casa.partSala.atualizar(dt); return; }
  sapo.atualizar(dt, entrada, { agua: aguaSeca, cogumelos: [], lirios: [], col: casa.col });
  if (est.decorando) atualizarCarregado(); else casa.mostrarFantasma(null);
  atualizarCozinha(dt);
  // porta: andando para a frente, rente à parede da porta
  const hd = SALA.d / 2;
  if (!est.trans && !est.cozinha && Math.abs(sapo.x - SALA.x) < 0.8 && sapo.z > SALA.z + hd - 0.5 && entrada.z > 0.3) sairDeCasa();
  for (const ev of sapo.eventos.splice(0)) {
    divertido.evento(ev); if (ev.tipo === 'pulo') { if (ev.alto) som.pulo(); }
    else if (ev.tipo === 'pouso') { if (ev.alto) som.pouso(ev.forca); else som.passo(false); }
    else if (ev.tipo === 'pata') som.passo(false);
    else if (ev.tipo === 'mega') { som.pulo(); som.quique(); }
    else if (ev.tipo === 'parede' || ev.tipo === 'rola' || ev.tipo === 'quique') som.quique();
  }
  casa.partSala.atualizar(dt);
}
function cameraCasa(dt) {
  controle.giro = 0; controle.inclina = 0; cam.yaw = 0;
  const ox = (sapo.x - SALA.x) * 0.45, oz = (sapo.z - SALA.z) * 0.25;
  const alvo = new THREE.Vector3(SALA.x + ox, 0.55, SALA.z + oz - 0.4), pos = new THREE.Vector3(SALA.x + ox * 0.8, 5.6, SALA.z + SALA.d / 2 + 4.0 + oz * 0.3);
  if (banho.agora) { const b = banho.agora.tina; alvo.set(b.x, 0.42, b.z); pos.set(b.x + 0.5, 1.7, b.z + 2.9); }   // no banho ela chega perto
  const k = 1 - Math.exp(-dt * 4);
  cam.casaPos = cam.casaPos ? cam.casaPos.lerp(pos, k) : pos; cam.casaAlvo = cam.casaAlvo ? cam.casaAlvo.lerp(alvo, k) : alvo;
  camera.position.copy(cam.casaPos); camera.lookAt(cam.casaAlvo);
  casa.sombra.position.set(sapo.marcha.x, sapo.chaoY + 0.01, sapo.marcha.z); casa.sombra.scale.setScalar(1 / (1 + 0.35 * Math.max(0, sapo.marcha.y - sapo.chaoY)));
}
// a vitrine é desenhada numa imagem só dela e depois copiada para a janela da loja. No celular (vídeo de 30/12) a janela
// mostrava a sala da casa em quadros alternados: o buraco da moldura deixava ver o jogo quando a prévia daquele quadro
// não chegava a ser desenhada. Com a imagem própria, um quadro que falhar repete a última prévia boa do mesmo item,
// e a janela nunca mostra o mapa por trás.
const previaRT = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
const copiaPrevia = (() => {
  const m = semEstilo(new THREE.ShaderMaterial({ uniforms: { mapa: { value: previaRT.texture } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D mapa; varying vec2 vUv; void main() { gl_FragColor = texture2D(mapa, vUv); }' }));
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false;
  const c = new THREE.Scene(); c.add(q); return { cena: c, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
})();
let previaBoa = null;   // id do item cuja prévia está na imagem
function renderizarPrevia() {
  const g = uniformes.grade.value, linhas = [g.x, g.y];
  const P = est.painel, r = P?.recorte, it = P?.itens[P.sel];
  if (!r || (est.titulo && !P.daPausa) || !it?.id || it.arte || it.desenho || it.geo === null) return;
  const kx = tela.fator / tela.f3, H = tela.alt3 / kx;
  const jan = [r.x * kx, (H - r.y - r.h) * kx, r.w * kx, r.h * kx].map(Math.round);
  if (jan[2] < 1 || jan[3] < 1) return;
  if (previaRT.width !== jan[2] || previaRT.height !== jan[3]) { previaRT.setSize(jan[2], jan[3]); previaBoa = null; }
  let desenhou = false;
  casa.previa.limpar();
  let volta = null, sai = null, corpo = null, pai = null, pernas = null, paiPernas = null;
  const corte = uniformes.corteAgua.value, chapeu = sapo.chapeu, malhaVisivel = casa.previa.malha.visible;
  try {
    if (it.viva) sai = vizinhos.naVitrine(it.viva, casa.previa, est.t);
    else if (it.casa) casa.previa.mostrarCasa(it.casa, P.dentro, est.t);
    else if (P.vitrine) volta = P.vitrine(it);
    else if (it.geo) casa.previa.mostrarGeo(it.id, it.geo, est.t);
    else casa.previa.mostrar(it.id, est.t);
    g.x = g.y = 0;
    const real = sapo.ensaiando ?? 0, salto = real ? 0 : P.altura?.() ?? 0;
    renderer.setRenderTarget(previaRT); renderer.setViewport(0, 0, jan[2], jan[3]); renderer.clear();
    casa.previa.camera.aspect = 1; casa.previa.camera.updateProjectionMatrix();
    if (volta) {
      corpo = sapo.corpo; pai = corpo.parent; pernas = pai?.getObjectByName('pernasSapo') ?? null; paiPernas = pernas?.parent ?? null;
      const marcha = sapo.marcha, ab = divertido.especiais.estado(it.skin)?.abre ?? 0;
      const d = 3 + (it.folha ? 1.5 : 0) + (it.skin === 'dragao' ? 2 : 1) * ab * ab * (3 - 2 * ab) + (it.skin === 'dragao' ? 0 : 1.1 * real);
      const fo = it.folha ? 0.42 : 0, alvo = corpo.getWorldPosition(new THREE.Vector3());
      uniformes.corteAgua.value = -999;
      sapo.vestir(it.fant || it.skin || it.folha && est.fantasia ? null : it.folha ? chapeu : it.chapeu);
      corpo.visible = true; casa.previa.malha.visible = false;
      casa.previa.cena.add(corpo); if (pernas) casa.previa.cena.add(pernas);
      const a = sapo.rumo + 0.5 + Math.sin(est.t * 0.6) * 1.1, my = alvo.y - real * 0.22 - salto;
      casa.previa.camera.position.set(alvo.x + Math.sin(a) * d, my + 0.4 * d, alvo.z + Math.cos(a) * d);
      casa.previa.camera.lookAt(alvo.x, my + 0.27 + fo + 0.03 * d * ab * (3 - 2 * ab), alvo.z);
      casa.previa.sobBicho(marcha.x, sapo.chaoY - salto + 0.01, marcha.z);
    }
    renderer.render(casa.previa.cena, casa.previa.camera); desenhou = true; previaBoa = it.id;
  } catch (erro) {
    console.warn('[Loja do Brejo] Não foi possível renderizar a prévia 3D:', erro);
  } finally {
    if (corpo && pai && corpo.parent !== pai) pai.add(corpo);
    if (pernas && paiPernas && pernas.parent !== paiPernas) paiPernas.add(pernas);
    uniformes.corteAgua.value = corte; casa.previa.malha.visible = malhaVisivel;
    if (volta) { try { volta(); } catch (erro) { console.warn('[Loja do Brejo] Falha ao restaurar a aparência:', erro); } }
    if (corpo) sapo.vestir(chapeu);
    sai?.(); renderer.setRenderTarget(null);
    [g.x, g.y] = linhas;
    // copia a imagem para a janela; se este quadro falhou, vale a última prévia boa do mesmo item, senão a janela fica no fundo da vitrine
    if (!desenhou && previaBoa !== it.id) { previaBoa = null; renderer.setRenderTarget(previaRT); renderer.setClearColor(casa.previa.cena.background, 1); renderer.clear(); renderer.setClearColor(0x29adff, 1); renderer.setRenderTarget(null); }
    renderer.setScissorTest(true); renderer.setScissor(...jan); renderer.setViewport(...jan);
    renderer.render(copiaPrevia.cena, copiaPrevia.camera);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, tela.larg3, tela.alt3);
  }
}

/** céu e clima: o relógio do dia corre em todo lugar menos no treino e na pausa; o céu, a luz e a névoa só valem no vale aberto */
function atualizarCeu(dt, naInicial) {
  if (!est.titulo && est.zona !== 'patio' && !est.teste && est.fase !== 'tutorial') {
    clima.chuvoso ||= CASAS.some((c) => c.entregue);
    clima.atualizar(dt, { chove: est.chuva[regiao(sapo.x, sapo.z)] > 0 && est.zona === 'vale' });
    if (clima.amanheceu) { clima.amanheceu = false; est.dia++; }   // passou a noite acordado
  }
  if (est.zona === 'vale' && !est.dentro && !naInicial) { clima.aplicar(dt, camera); return; }
  clima.soltar(camera);
  if (est.dentro) uniformes.nevoaD.value.set(9998, 9999); else if (est.zona === 'patio') nevoaDoPatio(); else if (est.zona === 'pantano') nevoaDoPantano(); else if (est.zona === 'serra') nevoaDaSerra(); else if (aereo()) (est.zona === 'lago' ? nevoaDoLago : nevoaDoNinho)(); else if (naInicial) nevoaDoVale();
}

// ── capítulo 2: Bosque dos Vaga-lumes (cena própria, do outro lado do túnel do tronco) ──
const insAtual = () => (vizinhos.comBrejo() ? vizinhos.insetos() ?? insetos : est.zona === 'bosque' ? bosque.insetos : est.zona === 'patio' ? patio.insetos : insetos);
const NEVOA_VALE = [new THREE.Vector3(1.0, 0.945, 0.910), new THREE.Vector3(0.161, 0.678, 1.0), new THREE.Vector2(42, 95)];
const NEVOA_BOSQUE = [new THREE.Vector3(0.114, 0.169, 0.325), new THREE.Vector3(0.0, 0.0, 0.0)];
function nevoaDoVale() { uniformes.nevoaA.value.copy(NEVOA_VALE[0]); uniformes.nevoaB.value.copy(NEVOA_VALE[1]); uniformes.nevoaD.value.copy(NEVOA_VALE[2]); }
const luzesB = () => bosque.lanternas.filter((l) => l.acesa).length;
function atualizarNoite(dt) {
  // o bosque ganha cor a cada lanterna acesa; a névoa da noite recua e o céu ganha uma aurora verdinha no fim
  const alvo = est.c2.fase === 'fim' ? 1 : 0.06 + 0.17 * luzesB();
  uniformes.vida.value[4] += (alvo - uniformes.vida.value[4]) * (1 - Math.exp(-dt * 0.5));
  const v = uniformes.vida.value[4]; bosque.setVida(v);
  uniformes.nevoaA.value.copy(NEVOA_BOSQUE[0]); uniformes.nevoaB.value.copy(NEVOA_BOSQUE[1]); uniformes.nevoaD.value.set(16 + 16 * v, 46 + 30 * v);
  const f = cap3?.nevoa() ?? 0; if (f > 0) { uniformes.nevoaA.value.lerp(new THREE.Vector3(...rgb3(6)), f); uniformes.nevoaB.value.lerp(new THREE.Vector3(...rgb3(13)), f); uniformes.nevoaD.value.lerp(new THREE.Vector2(1.2, 5.5), f); }   // descendo o riacho
}
function trocarCena(destino) {
  autorizarTeleporte(); for (const o of [sapo.corpo, linguaMalha, feixe]) destino.add(o); amigo?.irPara(destino);
  // só a cena em que ele está fica na placa de vídeo (a casa mora no vale); as outras voltam sozinhas quando forem desenhadas
  const todas = [cena, casa.sala, bosque.cena, patio.cena, pantano?.cena, serra?.cena, ninho?.cena, lago?.cena, telaInicio.cena].filter(Boolean), ficam = destino === cena ? [cena, casa.sala] : [destino];
  for (const c of todas) if (!ficam.includes(c)) liberar(c, [...ficam, casa.previa.cena]);
  graficos.medidor.recomecar(); guardarOutros(destino); setTimeout(adiantar, 6000);
  // rede de segurança: entrou por um atalho que não preparou o mapa. A tela fecha um instante até ele voltar inteiro
  for (const z in DESPENSA) if (DESPENSA[z].foi && DESPENSA[z].cena() === destino) { est.montando ??= { f: 0.5, rot: '' }; const m = est.montando; trazerDeVolta(z).then(() => { if (est.montando === m) est.montando = null; }); }
}
function irBosque(ja = false) {
  const meio = () => {
    est.zona = 'bosque'; trocarCena(bosque.cena); est.baloes = []; cap3?.entrouNoBosque();
    sapo.colocar(bosque.entrada.x, bosque.entrada.z); sapo.rumo = sapo.rumoAlvo = bosque.entrada.rumo;
    cam.yaw = bosque.entrada.rumo + Math.PI; cam.pitch = Math.max(cam.pitch, 0.32); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();
    uniformes.vida.value[4] = est.c2.fase === 'fim' ? 1 : 0.06 + 0.17 * luzesB(); atualizarNoite(0);
    if (est.c2.fase === 'convite') { est.c2.fase = 'chegou'; salvar(); setTimeout(() => falar(['CARTEIRO: UAU... QUE ESCURO. AS ÁRVORES AQUI SÃO DO TAMANHO DO MORRO!', 'CARTEIRO: TEM UMA LUZINHA PISCANDO LÁ NA CLAREIRA... VOU VER.']), 900); }
  };
  if (ja) { meio(); return; }
  if (est.trans) return;
  if (est.c2.fase === 'convite') { est.trans = { t: 0, dur: 3.6, tipo: 'carta', cena: 'bosque', titulo: 'CAPÍTULO 2', sub: 'O BOSQUE DOS VAGA-LUMES', dica: 'SUBA NAS ÁRVORES GIGANTES COM AS VENTOSAS', preparo: comMapa('bosque'), meio }; som.carta(); }
  else { som.toque(); const p = telaDoSapo(); est.trans = { t: 0, dur: 1.5, x: p.x, y: p.y, preparo: comMapa('bosque'), meio }; }
}
function irVale(ja = false) {
  const meio = () => {
    est.zona = 'vale'; trocarCena(cena); bosque.soltarEnxame(); nevoaDoVale();
    const f = TUNEL_VALE.frente; sapo.colocar(tunel.x, tunel.z); sapo.rumo = sapo.rumoAlvo = f;
    cam.yaw = f + Math.PI; cam.pitch = Math.max(cam.pitch, 0.32); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();
  };
  if (ja) { meio(); return; }
  if (est.trans) return;
  som.toque(); const p = telaDoSapo(); est.trans = { t: 0, dur: 1.5, x: p.x, y: p.y, meio };
}
const FALAS_B = {
  luminho: { antes: ['PSIU... AQUI! SOU EU, O LUMINHO.', 'MEU BUMBUM APAGOU. QUE VERGONHA.'], tarefas: ['UM ENXAME DE CADA VEZ, CARTEIRO!', 'ELES SE ESCONDEM ONDE É ESCURINHO E APERTADO.', 'COAXA PERTINHO QUE ELES ACORDAM!', 'AS LANTERNAS FICAM LÁ NO ALTO. SOBE COM AS VENTOSAS!'], fim: ['BRILHANDO DE NOVO! OLHA SÓ!', 'QUER QUE EU ACENDA PRA VOCÊ LER UMA CARTA?', 'O BOSQUE TODO TE AGRADECE, CARTEIRO.'] },
  mariposa: { antes: ['TEM UMA LUZ AÍ, QUERIDO? NÃO? QUE PENA.', 'NO MEU TEMPO, ESTE BOSQUE BRILHAVA MAIS QUE O CÉU.', 'SENTA AQUI, CONTA UMA NOVIDADE DO VALE.'], fim: ['OLHA EU DANÇANDO EM VOLTA DA LANTERNA!', 'AI, QUE LUZ BOA. ME DÁ ATÉ VONTADE DE TRICOTAR.'] },
  aranha: { antes: ['TRICÔ NO ESCURO DÁ NÓ. DÁ NÓ!', 'AS TEIAS LÁ EMBAIXO SÃO PRA PULAR, VIU?', 'OITO PATAS E NENHUMA LANTERNA. INJUSTO!'], fim: ['AGORA DÁ PRA VER O PONTO! TRICÔ PERFEITO.', 'VOU FAZER UM CACHECOL PRO LUMINHO. COM FURO PRO BUMBUM.'] },
  preguica: { antes: ['...ZZZ...', '...O... I...', '...BO... LO... TAS...'], fim: ['...QUE... LUZ... BO... A...', '...ZZZ...'] },
};
function baloesBosque(dt) {
  const L = [], B = est.c2.bal ??= {};
  for (const [id, n] of Object.entries(bosque.npcs)) {
    const yN = n.pendurado ? n.y0 - 1.0 : n.y0, ds = Math.hypot(n.x - sapo.x, n.z - sapo.z), dy = Math.abs(yN - sapo.y);
    const b = B[id] ??= { t: 0, texto: null, calado: 0 };
    b.t -= dt; b.calado -= dt;
    if (b.t <= 0) b.texto = null;
    if (!b.texto && b.calado <= 0 && ds < 4.5 && dy < 3 && !est.falas.length) {
      const f = FALAS_B[id], l = est.c2.fase === 'fim' ? f.fim : (id === 'luminho' && est.c2.fase === 'tarefas' ? f.tarefas : f.antes);
      b.texto = divertido.balao(n) ?? l[Math.floor(Math.random() * l.length)]; b.t = id === 'preguica' ? 6 : 4.2; b.calado = 10 + Math.random() * 6; b.novo = true;
    }
    if (b.texto && !est.falas.length) { L.push({ x: n.x, y: yN + (n.pendurado ? 0.3 : n.H + 0.35) + (id === 'luminho' ? Math.sin(est.t * 2.2) * 0.12 : 0), z: n.z, texto: b.texto, quem: n.nome, novo: b.novo }); b.novo = false; }
  }
  return L;
}
function entregarBosque(c) {
  c.entregue = true; bosque.npcs[c.id]?.vida.festejar(3); som.carta(); vibrar([20, 40, 20]); setTimeout(() => { ganharMoedas(18); ganharSelos(1); }, 600); est.stats.entregas = (est.stats.entregas ?? 0) + 1; salvar();
  const F = {
    mariposa: ['VOVÓ MARIPOSA: UMA CARTA? PRA MIM? DEIXA EU PEGAR MEUS ÓCULOS... AH, JÁ ESTOU DE ÓCULOS.', 'VOVÓ MARIPOSA: É DO MEU NETO, LÁ DO VALE! ELE DIZ QUE ARRANJOU UM EMPREGO: VIGIA DE POSTE.', 'VOVÓ MARIPOSA: SABE, CARTEIRO, MARIPOSA SEM LUZ FICA TONTA. DESDE QUE OS VAGA-LUMES APAGARAM, EU DANÇO NO ESCURO... E BATO A CABEÇA.'],
    aranha: ['DONA ARANHA: CORREIO?! AQUI EM CIMA?! QUE SERVIÇO DE PRIMEIRA, MEU FILHO.', 'DONA ARANHA: AH, É A CONTA DA LÃ. OITO PATAS, OITO MEIAS, OITO VEZES O PREÇO.', 'DONA ARANHA: SE PRECISAR PULAR ALTO, USE MINHAS TEIAS LÁ EMBAIXO. ERAM PRA SER CORTINAS, MAS FICARAM ÓTIMAS DE CAMA ELÁSTICA.'],
    preguica: ['SEU PREGUIÇA: ...O... BRI... GA...', 'CARTEIRO: ELE AINDA ESTÁ AGRADECENDO. ACHO QUE VOU SENTAR.', 'SEU PREGUIÇA: ...DO... SABE... CARTEIRO... TÔ JUNTANDO... BOLOTAS DE OURO... PRA UMA SOPA... DESDE... MIL NOVECENTOS E NOVENTA E OITO...', 'SEU PREGUIÇA: ...SÃO DEZ... ESPALHADAS... SE ACHAR... TRAZ... AQUI...'],
  }[c.id];
  falar([...F, ...pistas.aoEntregar(c)]);
  if (bosque.casas.every((q) => q.entregue)) setTimeout(() => avisar('TODAS AS CARTAS DO BOSQUE ENTREGUES!', 2.6), 3000);
}
function festaBosque() {
  est.c2.fase = 'fim'; metrica.marcar('fim_cap2'); bosque.acenderGrande(); som.trovao(); som.presente(); vibrar([60, 80, 60]); salvar();
  for (let k = 0; k < 40; k++) { const a = k * 0.157; efx.emitir({ x: bosque.grande.x, y: bosque.grande.y + 1, z: bosque.grande.z, vx: Math.cos(a) * 3, vy: 2 + Math.random() * 3, vz: Math.sin(a) * 3, grav: 1.5, vida: 2.4, cores: [10, 9, 10, 7], tam: 1 }); }
  falar(['LUMINHO: AS CINCO LANTERNAS?! VOCÊ CONSEGUIU! OLHA... OLHA O MEU BUMBUM! TÁ BRILHANDO!',
    'LUMINHO: VAGA-LUMES DO BOSQUE! TODOS PRA GRANDE LANTERNA! UM, DOIS, TRÊS... BRILHA!',
    'VOVÓ MARIPOSA: AI, QUE LINDO! VOU DANÇAR ATÉ AMANHECER. DEVAGAR, QUE A COLUNA NÃO É MAIS A MESMA.',
    'DONA ARANHA: E EU VOU TRICOTAR UM CACHECOL DE LUZ PRA CADA UM. SÓ ME DÁ UNS DOIS ANOS.',
    'SEU PREGUIÇA: ...EBA...', ...GANHOU.lanterna,
    'LUMINHO: CARTEIRO, VOCÊ É SEMPRE BEM-VINDO AQUI. E OLHA: OUVI DIZER QUE LÁ NO PÂNTANO, DEPOIS DO RIACHO GRANDE, OS SAPOS PERDERAM A VOZ...']); cap3.liberarConvite(); est.ret.soube.push('lanterna'); som.carta();
  setTimeout(() => { ganharSelos(3, 'CAPÍTULO 2'); setTimeout(() => ganharMoedas(80), 1500); avisar('CAPÍTULO 2 CONCLUÍDO!', 4); setTimeout(() => avisar('GANHOU: LANTERNA DO BREJO!', 3.4), 4400); }, 1000);
}
function cantarBosque() {
  if (Math.hypot(sapo.x - bosque.entrada.x, sapo.z) > 27 && mataB?.cantou(raioCoaxo())) return;
  for (const e of bosque.cantar(sapo, raioCoaxo())) {
    if (e.tipo === 'enxame') {
      som.presente(); vibrar([20, 30, 20]); avisar('OS VAGA-LUMES ACORDARAM E ESTÃO TE SEGUINDO!', 2.6);
      if (!est.c2.dicaEnxame) { est.c2.dicaEnxame = true; salvar(); falar(['CARTEIRO: ELES ESTÃO COM MEDO DO ESCURO... VOU LEVAR ATÉ UMA LANTERNA LÁ NO ALTO DAS ÁRVORES.']); }
    } else if (e.tipo === 'umDeCada') avisar('UM ENXAME DE CADA VEZ: LEVE ESTE ATÉ UMA LANTERNA', 2);
    else if (e.tipo === 'nota') som.notaPedra(e.nota);
    else if (e.tipo === 'bau') setTimeout(() => { som.presente(); avisar('ALGUMA COISA FEZ "CLIC" PERTO DO TOCO DA GRANDE LANTERNA...', 3); salvar(); }, 700);
    else if (e.tipo === 'oco') { setTimeout(() => som.eco(), 450); eventos.segredo('eco', ['ECO DO TRONCO: ...COAXA... COAXA... QUEM COAXA?', 'ECO DO TRONCO: AQUI DENTRO MORA SÓ O ECO. E UMA ARANHA QUE NÃO PAGA ALUGUEL.']); }
  }
}
function alvoBosque() {
  const M = mataB?.alvo(); if (M) return M;
  const L = bosque.npcs.luminho, dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), mais = (l) => l.reduce((m, o) => (!m || dist(o) < dist(m) ? o : m), null);
  if (est.c2.fase === 'chegou' || est.c2.fase === 'voltar') return { nome: 'LUMINHO', x: L.x, z: L.z, y: L.y0 - 1.2 };
  if (cap3 && est.c2.fase === 'fim') return cap3.alvoBosque();
  if (est.c2.fase !== 'tarefas') return null;
  if (bosque.seguindo) { const l = mais(bosque.lanternas.filter((q) => !q.acesa)); return l && { nome: 'LANTERNA', x: l.x, z: l.z, y: l.y - 1.9 }; }
  return pistas.escolher(bosque.casas.filter((q) => !q.entregue).map((c) => ({ nome: c.nome, x: c.caixa.x, z: c.caixa.z, y: c.caixa.y })));
}
function missaoBosque() {
  const M = mataB?.missao(); if (M) return M;
  const nb = bosque.bolotas.filter((b) => b.pega).length, bol = nb > 0 && !est.c2.sopa ? ` BOLOTAS ${nb}/10` : '';
  if (est.c2.fase === 'chegou') return 'FALE COM A LUZINHA DA CLAREIRA';
  if (est.c2.fase === 'tarefas') return `CARTAS ${bosque.casas.filter((c) => c.entregue).length}/3 LUZES ${luzesB()}/5${bol}`;
  if (est.c2.fase === 'voltar') return 'VOLTE AO LUMINHO NA CLAREIRA';
  return cap3?.missaoBosque() ?? (bol ? bol.trim() : null);
}
const contarRolada = () => { est.vistos.rolou = (est.vistos.rolou | 0) + 1; est.tombos = 0; if (est.vistos.rolou < 5) avisar('CAMBALHOTA!', 1.4); };
/** dois tombos seguidos sem rolar: conta que existe a opção de rolar sozinho */
const contarTombo = () => { est.tombos = (est.tombos ?? 0) + 1; if (est.tombos >= 2 && !opc.rolar && !est.vistos.dicaRolar && est.fase !== 'tutorial') { est.vistos.dicaRolar = true; falar(['CARTEIRO: DICA: NA PAUSA, EM OPÇÕES, JOGABILIDADE, DÁ PARA LIGAR O ROLAR SOZINHO.']); } };
function sonsBosque(ev) {
  if (ev.tipo === 'pulo') { if (ev.alto) { som.pulo(); ganharXp('pulo', 1); if (!sapo.nadando) poeiraDosPes(5, 0.3); } }
  else if (ev.tipo === 'pouso') { if (ev.alto) som.pouso(ev.forca); else som.passo(false); if (ev.alto) poeiraDosPes(5, 0.25); }
  else if (ev.tipo === 'pata') som.passo(false);
  else if (ev.tipo === 'mega') { som.pulo(); som.quique(); vibrar([20, 20, 40]); ganharXp('pulo', 2); }
  else if (ev.tipo === 'quique') { som.quique(); vibrar(15); }
  else if (ev.tipo === 'parede') { ganharXp('pulo', 1.5); som.descola(); }
  else if (ev.tipo === 'agarra') som.gruda();
  else if (ev.tipo === 'enrola') { som.toque(); vibrar(10); }
  else if (ev.tipo === 'rola') { som.cambalhota(); contarRolada(); }
  else if (ev.tipo === 'tonto') { contarTombo(); som.toque(); vibrar(30); if (ev.queda > 6) { perderCoracao(); avisar(est.vida > 0 ? 'AI! PERDEU UM CORAÇÃO (ROLE NO POUSO!)' : 'UI...', 2); } else avisar('UI, QUE TONTURA...', 1.5); }
  else if (ev.tipo === 'semFolego') { if (est.t - (est.avisoFolego ?? -9) > 3) { est.avisoFolego = est.t; avisar('SEM FÔLEGO: DESCANSE NUM GALHO OU NO CHÃO', 2); } }
}
/** poeira dos pés: tufos que correm rente ao chão em roda, crescem e se desfazem, e uns poucos grãos que saltam. A cor é a do chão do mapa */
function poeiraDosPes(n, forca, graos = 0) {
  const cores = est.dentro ? [6, 13] : aereo() ? [7, 6, 6] : est.zona === 'serra' ? [6, 15, 13] : [15, 15, 4], a0 = Math.random() * 6.28, y = sapo.y + 0.07, vai = Math.min(1.2, Math.hypot(sapo.vx, sapo.vz) * 0.25), dx = Math.sin(sapo.rumo) * vai, dz = Math.cos(sapo.rumo) * vai;
  for (let k = 0; k < n; k++) { const a = a0 + (k + Math.random() * 0.7) / n * 6.28, v = (0.7 + Math.random() * 0.7) * (0.6 + 1.7 * forca), c = Math.cos(a), s = Math.sin(a); efx.emitir({ tipo: 'poeira', raio: 0.11 + 0.17 * forca, x: sapo.x + c * 0.2, y, z: sapo.z + s * 0.2, vx: c * v + dx, vy: 0.15 + Math.random() * 0.35 * (0.5 + forca), vz: s * v + dz, grav: -0.12, vida: 0.42 + 0.38 * forca, cores }); }
  for (let k = 0; k < graos; k++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * 1.1; efx.emitir({ x: sapo.x, y, z: sapo.z, vx: Math.cos(a) * v, vy: 1 + Math.random() * 1.1, vz: Math.sin(a) * v, grav: 9, vida: 0.4, cores: [cores[0], cores.at(-1)], tam: 1 }); }
}
// o que o sapo fez neste passo (pulo, pouso, quique, água...): sons, partículas, xp e as lições do treino
function eventosDoSapo(noCapim) {
  for (const ev of sapo.eventos.splice(0)) { divertido.evento(ev); tesouros.evento(ev); vizinhos.evento(ev);
    if ((est.zona === 'pantano' || est.zona === 'lago' && sapo.naLama) && (ev.tipo === 'lirio' || ev.tipo === 'passoLama' || (sapo.naLama && /^(pouso|pulo)$/.test(ev.tipo)))) { respingoLama(ev.tipo === 'lirio' ? 5 : 7, ev.tipo === 'lirio'); if (ev.tipo === 'lirio') som.pouso(0.5); else som.lama(ev.tipo === 'pouso' ? 1 : 0.6); continue; }
    if (sapo.naLama && (ev.tipo === 'passo' || ev.tipo === 'pata')) continue;   // na lama, só o passo contado faz som
    if (ev.tipo === 'atolou') { if (est.pv) est.pv.atolou++; som.lama(1.4); vibrar([20, 30, 40]); respingoLama(12); avisar('ATOLOU! SEGURE O PULO ATÉ 3/4 DA BARRA', 2.6); continue; }
    if (ev.tipo === 'preso') { som.lama(1); vibrar(12); respingoLama(5); if (ev.carga > 0.22) avisar('QUASE! CARREGUE ATÉ 3/4', 1.4); continue; }
    if (ev.tipo === 'arranca') { som.ploft(); vibrar([30, 30, 60]); respingoLama(26); avisar('PLOFT!', 1); continue; }
    if (noCapim && (ev.tipo === 'pulo' || ev.tipo === 'pouso')) {
      som.farfalhar(); for (let k = 0; k < 4; k++) efx.emitir({ x: sapo.x + (Math.random() - 0.5) * 0.5, y: sapo.y + 0.5, z: sapo.z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 0.8, vy: 0.8, vz: (Math.random() - 0.5) * 0.8, grav: 3, vida: 0.7, cores: [11, 3], tam: 1 });
    }
    if (ev.tipo === 'pulo') { if (ev.alto) { som.pulo(); ganharXp('pulo', 1); if (!sapo.nadando) poeiraDosPes(5, 0.3); } }
    else if (ev.tipo === 'pouso') {
      tomboPerto(ev.forca > 0.78 || (est.megaVoo && est.t - est.megaVoo < 4)); est.megaVoo = 0; if (est.zona === 'vale') eventos.sinal('pouso');
      if (ev.alto) som.pouso(ev.forca); else som.passo(ev.poça);   // pulinho: só um "tuk" baixinho no pouso
      if (!ev.poça) { if (ev.alto) poeiraDosPes(7 + Math.round(4 * (ev.forca ?? 0.4)), 0.35 + 0.65 * Math.min(1, ev.forca ?? 0.4), 4); else if (Math.random() < 0.4) poeiraDosPes(2, 0.05); } else for (let k = 0; k < 8; k++) { const a = Math.random() * 6.28; efx.emitir({ x: sapo.x, y: sapo.y + 0.05, z: sapo.z, vx: Math.cos(a) * 1.2, vy: 1 + Math.random(), vz: Math.sin(a) * 1.2, grav: 9, vida: 0.4, cores: [7, 12, 12], tam: 1, morreNoChao: true }); }
    } else if (ev.tipo === 'agua' || ev.tipo === 'lirio') {
      som.agua(ev.forca ?? 0.4); for (let q = 0; q < 3; q++) setTimeout(() => ondinha(sapo.x, sapo.nivelAgua ?? sapo.y, sapo.z, 1.1 + q * 0.5, 1.3), q * 160);
      for (let k = 0; k < 18; k++) { const a = Math.random() * 6.28; efx.emitir({ x: sapo.x, y: sapo.y + 0.1, z: sapo.z, vx: Math.cos(a) * 1.6, vy: 2 + Math.random() * 2, vz: Math.sin(a) * 1.6, grav: 12, vida: 0.6, cores: [7, 12, 12, 1], tam: 2 }); }
    } else if (ev.tipo === 'bracada') { ondinha(sapo.x, sapo.nivelAgua ?? sapo.y, sapo.z, 1.0, 1.3); som.bracada(); efx.emitir({ x: sapo.x - Math.sin(sapo.rumo) * 0.5, y: sapo.y + 0.12, z: sapo.z - Math.cos(sapo.rumo) * 0.5, vy: 0.8, grav: 4, vida: 0.4, cores: [7, 12], tam: 1 }); }
    else if (ev.tipo === 'quique') { if (est.zona === 'vale') eventos.sinal('quique'); som.quique(); vibrar(15); if (est.fase === 'tutorial' && treino.cogumelo && Math.hypot(treino.cogumelo.x - sapo.x, treino.cogumelo.z - sapo.z) < 1.6) est.tut.quiques = (est.tut.quiques ?? 0) + 1; }
    else if (ev.tipo === 'parede') { ganharXp('pulo', 1.5); som.descola(); vibrar(12); for (let k = 0; k < 5; k++) efx.emitir({ x: sapo.x, y: sapo.y + 0.3, z: sapo.z, vx: (Math.random() - 0.5), vy: 0.5, vz: (Math.random() - 0.5), grav: 6, vida: 0.4, cores: [15, 4], tam: 1 }); }
    else if (ev.tipo === 'agarra') { som.gruda(); vibrar(8); const g = sapo.grudado; if (g) for (let k = 0; k < 6; k++) efx.emitir({ x: sapo.x - g.nx * 0.28, y: sapo.y + 0.2 + Math.random() * 0.4, z: sapo.z - g.nz * 0.28, vx: g.nx * 0.7 + (Math.random() - 0.5) * 1.4, vy: 0.6 * Math.random(), vz: g.nz * 0.7 + (Math.random() - 0.5) * 1.4, grav: 5, vida: 0.35, cores: [15, 6], tam: 1 }); }
    else if (ev.tipo === 'enrola') { som.toque(); vibrar(10); }
    else if (ev.tipo === 'semFolego') { if (est.t - (est.avisoFolego ?? -9) > 3) { est.avisoFolego = est.t; avisar('SEM FÔLEGO: DESCANSE NO CHÃO UM POUQUINHO', 2); } }
    else if (ev.tipo === 'rola') { tomboPerto(true); som.cambalhota(); est.tut.rolou = true; contarRolada(); }
    else if (ev.tipo === 'tonto') { contarTombo(); tomboPerto(true); som.toque(); est.tut.tontou = true; vibrar(30); if (est.fase !== 'tutorial' && ev.queda > 6) { perderCoracao(); avisar(est.vida > 0 ? 'AI! PERDEU UM CORAÇÃO (ROLE NO POUSO!)' : 'UI...', 2); } else avisar('UI, QUE TONTURA...', 1.5); }
    else if (ev.tipo === 'semVentosa') { if (!est.titulo) avisar('ÁRVORE ALTA: SÓ COM VENTOSAS NOS DEDOS', 2.2); }
    else if (ev.tipo === 'mega') { est.megaVoo = ev.forca > 0.5 ? est.t : 0; som.pulo(); som.quique(); vibrar([20, 20, 40]); ganharXp('pulo', 2); est.tut.mega = ev.forca > 0.7 || est.tut.mega; poeiraDosPes(12, 0.4 + 0.6 * ev.forca, 5); }
    else if (ev.tipo === 'pata') som.passo(false);   // o som acompanha a pata que se vê pisar
    else if (ev.tipo === 'passo') {
      if (ev.poça) som.passo(true);
      if (!ev.poça) { if (Math.random() < 0.35) poeiraDosPes(1, 0.05); } else for (let k = 0; k < 5; k++) { const a = Math.random() * 6.28; efx.emitir({ x: sapo.x, y: sapo.y + 0.03, z: sapo.z, vx: Math.cos(a) * 0.6, vy: 0.6 + Math.random() * 0.5, vz: Math.sin(a) * 0.6, grav: 8, vida: 0.35, cores: [7, 12], tam: 1, morreNoChao: true }); }
    }
  }
}
// treino: quintal fechado da escola; só o que a lição precisa (sem vila, chuva nem moradores)
const NEVOA_PATIO = [new THREE.Vector3(1.0, 0.945, 0.910), new THREE.Vector3(0.161, 0.678, 1.0), new THREE.Vector2(26, 60)];
function nevoaDoPatio() { uniformes.nevoaA.value.copy(NEVOA_PATIO[0]); uniformes.nevoaB.value.copy(NEVOA_PATIO[1]); uniformes.nevoaD.value.copy(NEVOA_PATIO[2]); }
function passoPatio(dt, entrada, noCapim) {
  sapo.atualizar(dt, entrada, { agua: patio.agua, cogumelos: patio.cogumelos, lirios: patio.lirios, col: patio.col });
  patio.insetos.atualizar(est.t, dt, sapo); atualizarLingua(dt); if (est.fase === 'tutorial') tutorial(); patio.chefe.falando = quemFala() === 'CHEFE DO CORREIO'; patio.atualizar(est.t, dt, sapo);
  if (Math.random() < dt * 2.5) { const f = treino.fumaca; efx.emitir({ x: f.x, y: f.y, z: f.z, vx: 0.15, vy: 0.5, vz: 0.05, grav: -0.1, vida: 2.4, cores: [6, 6, 13], tam: 2 }); }
  if (sapo.tonto > 0 && Math.random() < dt * 10) { const a = est.t * 6; efx.emitir({ x: sapo.x + Math.cos(a) * 0.35, y: sapo.y + 0.75, z: sapo.z + Math.sin(a) * 0.35, vx: -Math.sin(a) * 0.8, vy: 0.1, vz: Math.cos(a) * 0.8, grav: 0, vida: 0.5, cores: [10, 7], tam: 1 }); }
  eventosDoSapo(noCapim);
  est.baloes = [];
  // diploma na mão: o portão abriu; passando por ele, o vale aparece pela primeira vez
  if (est.tutSair && !est.trans && !est.falas.length && Math.hypot(treino.portao.x - sapo.x, treino.portao.z - sapo.z) < 1.6) irValeDoPatio();
}
/** sai do quintal da escola para o vale (primeira vez: cartão do capítulo 1) */
function irValeDoPatio(ja = false) {
  const meio = () => {
    est.zona = 'vale'; est.tutSair = false; trocarCena(cena); nevoaDoVale();
    sapo.colocar(NASCER.x, NASCER.z); sapo.rumo = sapo.rumoAlvo = Math.PI;
    cam.yaw = 0; cam.pitch = Math.max(cam.pitch, 0.3); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();
    const primeira = !est.vistos.vale; est.vistos.vale = true;
    if (primeira) setTimeout(() => falar(['CARTEIRO: UAU... ENTÃO ESSE É O VALE DO BREJO!', 'CARTEIRO: TÃO SEQUINHO... O CHEFE DISSE QUE AS CARTAS TÊM QUE CHEGAR HOJE. VAMOS LÁ!', ...pistas.primeiro()]), 1200);
    salvar();
  };
  if (ja) { meio(); return; }
  if (est.vistos.vale) { est.trans = { t: 0, dur: 2.0, x: tela.larg / 2, y: tela.alt / 2, meio }; return; }
  est.trans = { t: 0, dur: 3.8, tipo: 'carta', cena: 'vale', titulo: 'CAPÍTULO 1', sub: 'O VALE DO BREJO', dica: opc.facil ? 'SIGA A LUZ AMARELA ATÉ CADA CAIXA DE CORREIO' : 'A CARTA NA BOLSA TEM UM DESENHO DO LUGAR', meio }; som.carta();
}
// ── capítulo 3, protótipo: área de teste do Pântano (?pantano=1). Coaxo de Sopro: tocar a nota coaxa na hora; continuar
// segurando enche o papo (0,6 s) e soltar sopra para onde o sapo olha (o dedo da esquerda mira) ──
const sopro = { apertado: false, t: 0, boca: 0 }, SOPRO_CUSTO = 25, SOPRO_T = 0.6, SOPRO_TOQUE = 0.18;
function nevoaDoPantano() { const N = uniformes; N.nevoaA.value.copy(rgb3(6)); N.nevoaB.value.copy(rgb3(13)); N.nevoaC.value.copy(rgb3(6)); N.nevoaE.value.copy(rgb3(13)); N.nevoaD.value.set(30, 40); uniformes.vida.value[4] = 0.95; }
function irPantano() {
  if (est.trans) return;
  est.trans = { t: 0, dur: 3.4, tipo: 'carta', cena: 'pantano', titulo: 'TESTE DO PÂNTANO', sub: 'O PÂNTANO DOS SAPOS MUDOS', dica: 'TOQUE NA NOTA: CLAREIRA. SEGURE E SOLTE: SOPRO', preparo: comMapa('pantano'), meio: () => { tela.cheia(); som.ligar(); aplicarOpcoes(); entrarNoPantano(); } }; som.carta();
}
function entrarNoPantano() {
  banho.cancelar(); divertido.cancelar(); est.buff = null; est.titulo = false; est.jaComecou = true; est.zona = 'pantano'; est.falas.length = 0; est.baloes = []; est.vistos.casaDica = true; est.vistos.rolou = true;
  if (est.fase === 'tutorial') est.fase = 'cartas';
  est.livre = true; cap3.saiu(); pantano.vozes = 0; pantano.assentar(); gente.voz = {}; est.teste = est.pv = novaVisita();
  chegarNoPantano(); est.fome = 100;
  falar(['CARTEIRO: QUE NEBLINA! NÃO ENXERGO NEM A PONTA DO CAIS.', 'CARTEIRO: MAS O MEU COAXO É VENTO. UM TOQUE NA NOTA ABRE UMA CLAREIRA. SEGURANDO E SOLTANDO, SAI UM SOPRO COMPRIDO.']);
}
const novaVisita = () => ({ t0: est.t, visitas: ['CAIS DA NEBLINA'], quando: {}, vizinhos: [], vozes: 0, toques: 0, sopros: 0, atolou: 0, fim: null });
/** a chegada, igual no passeio livre e na história */
function chegarNoPantano() {
  est.zona = 'pantano'; est.baloes = []; trocarCena(pantano.cena); pantano.reiniciar(); gente.reiniciar(); nevoaDoPantano(); soltarNota(true);
  const c = pantano.chegada; sapo.colocar(c.x, c.z); sapo.rumo = sapo.rumoAlvo = c.rumo; sapo.estado = 'chao'; sapo.vx = sapo.vy = sapo.vz = 0; sapo.carga = null; sapo.sobre = null; sapo.embalo = null; sapo.atolado = false; sapo.passosLama = sapo.meioPasso = sapo.afundado = 0; sapo.stamina = sapo.folegoMax;
  cam.yaw = 0; cam.pitch = 0.34; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; controle.ultimoGiro = performance.now();
}
/** pela história: o tronco do riacho encosta no Cais da Neblina */
function entrarPelaHistoria() { banho.cancelar(); divertido.cancelar(); est.livre = false; est.pv = novaVisita(); if (est.teste) est.teste = est.pv; chegarNoPantano(); cap3.entrou(); }
function voltarAoBosque() {
  if (est.trans) return; soltarNota(true); banho.cancelar(); divertido.cancelar();
  som.toque(); const p = telaDoSapo(); est.trans = { t: 0, dur: 1.5, x: p.x, y: p.y, preparo: comMapa('bosque'), meio: () => { anelP?.saiu(); cap3.saiu(); irBosque(true); const m = bosque.riacho.margem; sapo.colocar(m.x, m.z); sapo.rumo = sapo.rumoAlvo = m.rumo; cam.yaw = m.rumo + Math.PI; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); } };
}
/** área de teste: a missão desde a carta do Luminho, sem tocar no jogo salvo */
function testarMissao(etapa3 = false) {
  if (est.trans) return;
  som.presente(); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, preparo: async () => { await prepararMapa('bosque'); if (etapa3) await prepararMapa('pantano'); }, meio: () => { tela.cheia(); som.ligar(); aplicarOpcoes(); comecarTesteDaMissao(etapa3); } };
}
function comecarTesteDaMissao(etapa3 = false) {
  banho.cancelar(); divertido.cancelar(); cap3.saiu(); est.buff = null; est.titulo = false; est.jaComecou = true; est.falas.length = 0; est.vistos.casaDica = est.vistos.dicaSelo = true; if (est.fase === 'tutorial') est.fase = 'cartas';
  est.livre = false; est.teste = est.pv = novaVisita(); est.c2 = { fase: 'fim' }; est.c3 = {}; est.fome = 100; if (!bosque.grande.acesa) bosque.acenderGrande();
  for (const l of bosque.lanternas) l.acesa = true; irBosque(true);
  const L = bosque.npcs.luminho; sapo.colocar(L.x + 0.6, L.z + 6); sapo.rumo = sapo.rumoAlvo = Math.PI; cam.yaw = 0; cam.pitch = 0.32; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z);
  if (etapa3) { est.c3 = { pronto: true, fase: 'vozes', bolha: 3, sopro: true, vozes: 1, quem: ['cururu'], cartas: etapa3 === 'extras' ? [] : ['ladislau', 'girinos'] }; if (etapa3 === 'extras') est.selos = Math.max(est.selos, 3); entrarPelaHistoria(); }   // o Cururu já tem voz e o sapo já sabe soprar
}
/** área de teste dos malandros: o Capítulo 2 já feito, 120 moedas e o carteiro na porta de cada um */
function testarMalandro(zona) {
  if (est.trans) return;
  som.presente(); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, preparo: LUGARES[zona] ? comMapa(zona) : null, meio: () => {
    tela.cheia(); som.ligar(); aplicarOpcoes(); banho.cancelar(); divertido.cancelar(); cap3.saiu(); est.buff = null; est.titulo = false; est.jaComecou = true; est.falas.length = 0; est.painel = null; est.vistos.casaDica = est.vistos.dicaSelo = est.vistos.vale = true; est.fase = 'fim'; est.fome = 100;
    est.livre = zona === 'pantano'; est.teste = est.pv = novaVisita(); est.teste.malandro = zona; est.c2 = { fase: 'fim' }; est.moedas = 120; est.malandro = { fase: 'novo', levou: 0, n: 0 }; est.lama = { dia: null, n: 0 }; est.cocos = { dia: null, n: 0, v: 0, aposta: 0, viu: false }; tesouros.malandros.reler();
    if (zona === 'vale') irVale(true); else if (zona === 'bosque') irBosque(true); else { pantano.vozes = 0; pantano.assentar(); chegarNoPantano(); }
    const [x, z, r] = { vale: [-2.9, 23.8, 1.8], bosque: [393.4, 20, -1.35], pantano: [787.8, 25.4, -1.6] }[zona]; sapo.colocar(x, z); sapo.rumo = sapo.rumoAlvo = r; cam.yaw = r + Math.PI; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z);
  } };
}
function missaoPantano() {
  const T = est.pv, tr = sapo.sobre?.tronco;
  if (est.livre && T.fim && est.t - T.t0 < T.fim + 8) return `AS 5 ÁREAS EM ${T.fim}S - ATOLOU ${T.atolou}X - SOPROS ${T.sopros}`;
  if (sapo.atolado) return 'ATOLADO: SEGURE O PULO ATÉ 3/4 E SOLTE';
  if (sapo.naLama) { const n = pantano.lama.passos - sapo.passosLama; return `LAMA: ${n} ${n === 1 ? 'PASSO' : 'PASSOS'} ATÉ ATOLAR`; }
  if (!est.livre && cap3.extras.correndo()) return cap3.missao();
  { const m = !est.livre && anelP?.missao(); if (m) return m; }
  if (tr && !tr.manso && (est.livre || !cap3.soprandoRita())) return 'VIRE PARA TRÁS E SOPRE: O TRONCO ANDA';
  if (!est.livre) return cap4.missaoPantano() ?? cap3.missao();
  if (T.fim) return T.vizinhos.length < 7 ? `VIZINHOS CONHECIDOS: ${T.vizinhos.length}/7` : 'PASSEIO LIVRE PELO PÂNTANO';
  return sapo.z > 23 && T.visitas.length === 1 ? 'TOQUE NA NOTA E PULE NO TRONCO' : `CONHEÇA AS ÁREAS: ${T.visitas.length}/5`;
}
function respingoLama(n, leve = false) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 0.6 + Math.random() * (leve ? 0.6 : 1.4); efx.emitir({ x: sapo.x + Math.cos(a) * 0.25, y: (est.zona === 'lago' ? sapo.y : 0) + (leve ? 0.05 : 0.1), z: sapo.z + Math.sin(a) * 0.25, vx: Math.cos(a) * v, vy: 1.2 + Math.random() * 1.8, vz: Math.sin(a) * v, grav: 10, vida: 0.5, cores: [4, 2, 2, 15], tam: 2 }); } }
/** o Coaxo de Sopro, depois de aprendido, vale também no Vale e no Bosque */
function podeSoprarAqui() { return !!est.c3?.sopro && !est.dentro && (est.zona === 'vale' || est.zona === 'bosque'); }
function apertarNota() { if (est.titulo || est.trans || arremesso()?.mirando) return; cantar(); sopro.apertado = true; sopro.t = 0; }
/** cancelado = o sistema tomou o dedo (ligação, notificação): esvazia sem soprar nem gastar fôlego */
function soltarNota(cancelado = false) {
  const k = sapo.sopro; sopro.apertado = false; sopro.t = 0; sapo.sopro = null;
  if (cancelado || k === null || k === undefined || k < 0.3 || !(est.zona === 'pantano' || podeSoprarAqui() || (est.zona === 'serra' || aereo()))) return;   // segurou pouco: valeu o coaxo que já saiu
  const f = Math.min(1, k), dx = Math.sin(sapo.rumo), dz = Math.cos(sapo.rumo);
  sapo.stamina -= SOPRO_CUSTO; sapo.descanso = 1; if (est.zona === 'pantano') est.pv.sopros++; sopro.boca = 1; sopro.solta = 0.45;
  som.sopro(0.6 + 0.4 * f); vibrar([15, 20, 40]); sapo.sqv -= 6; sapo.inclV = (sapo.inclV ?? 0) + 3; est.ribbit = null;   // sem balão: ele taparia o corredor que acabou de abrir
  const alc = alcanceSopro(), r = est.zona === 'pantano' ? pantano.sopro(sapo.x, sapo.z, dx, dz, f, sapo.sobre, alc) : est.zona === 'serra' ? void serra.eco(sapo, dx, dz, alc) : aereo() ? void (est.zona === 'lago' ? (som.farfalhar(), lago.regia.coaxo(sapo, 1 + f), cap6.sopro()) : soproNoNinho(ninho.soprar(sapo, dx, dz, f, alc))) : soprarFora(dx, dz, f, alc); if (est.zona === 'pantano' && !est.livre) cap3.soprou(dx, dz, alc);
  for (let i = 0; i < 46; i++) { const a = (Math.random() - 0.5) * 0.5, v = 5 + Math.random() * 7 * f, c = Math.cos(a), s = Math.sin(a), vx = (dx * c - dz * s) * v, vz = (dz * c + dx * s) * v; efx.emitir({ x: sapo.x + dx * 0.45, y: sapo.y + 0.35 + Math.random() * 0.3, z: sapo.z + dz * 0.45, vx, vy: 0.2 + Math.random() * 0.8, vz, grav: 0, vida: 0.5 + Math.random() * 0.6, cores: [7, 7, 6, 13], tam: 1 + (i % 3) }); }
  if (r && !r.tronco.manso && !est.pv.entendeu) { est.pv.entendeu = true; avisar(r.emCima ? 'ISSO! O TRONCO VIROU UM BARCO A JATO!' : 'O SOPRO EMPURROU O TRONCO', 2); }
}
/** no Vale e no Bosque: espalha os montes de folhas e empurra as vitórias-régias. Em cima de uma, soprar para trás faz dela um barquinho */
function soprarFora(dx, dz, f, alc) {
  const D = 7.5 * alc * (0.7 + 0.3 * f), na = (o, r = 0) => { const ex = o.x - sapo.x, ez = o.z - sapo.z, fr = ex * dx + ez * dz; return fr > 0 && fr < D && Math.abs(ex * dz - ez * dx) < 1.3 + r + fr * 0.12 ? fr : 0; }, bosq = est.zona === 'bosque';
  for (let i = 0; i < 26; i++) { const d = 0.8 + Math.random() * D, l = (Math.random() - 0.5) * (1.2 + d * 0.3), x = sapo.x + dx * d + dz * l, z = sapo.z + dz * d - dx * l; if (!bosq && ag.profundidade(x, z) > 0.05) continue; const v = 2 + Math.random() * 3; efx.emitir({ x, y: (bosq ? sapo.y : altura(x, z)) + 0.05, z, vx: dx * v + (Math.random() - 0.5), vy: 1 + Math.random() * 1.6, vz: dz * v + (Math.random() - 0.5), grav: 2.4, vida: 0.9 + Math.random() * 0.6, cores: bosq ? [3, 11, 3, 1] : [9, 4, 11, 3], tam: 2 }); }
  som.farfalhar(); if (bosq) return null;
  for (const e of mundo.esconderijos) if (e.tipo === 'folhas' && !e.aberto && Math.abs(e.y - sapo.y) < 2.5) { const d = na(e, 0.4); if (d) setTimeout(() => abrirEsconderijo(e), 80 + d * 45); }
  let boiou = false; for (const l of mundo.lirios) { const em = sapo.sobre === l, d = em ? 1 : na(l, l.r); if (!d || !l.visivel) continue; const v = (em ? -2.9 : 2.6 * (1 - 0.6 * d / D)) * (0.6 + 0.4 * f); l.bx = (l.bx ?? 0) + dx * v; l.bz = (l.bz ?? 0) + dz * v; const m = Math.hypot(l.bx, l.bz); if (m > 3.4) { l.bx *= 3.4 / m; l.bz *= 3.4 / m; } boiou ||= em; }
  for (let d = 1.2; d < D; d += 1.6) ag.perturbar(sapo.x + dx * d, sapo.z + dz * d, 0.05, 1.4);
  if (boiou && !est.vistos.barco) { est.vistos.barco = true; salvar(); avisar('A VITÓRIA-RÉGIA VIROU UM BARQUINHO!', 2.2); } return null;
}
/** enche o papo enquanto a nota está apertada; devolve a entrada do passo (soprando, o dedo só mira) */
function passoNota(dt, entrada) {
  if (sopro.solta > 0) { sopro.solta -= dt; } sopro.boca = sopro.solta > 0 ? 1 : 0;
  if (!sopro.apertado) return entrada;
  sopro.t += dt; if (sopro.t < SOPRO_TOQUE || !(est.livre || cap3.podeSoprar() || (est.zona === 'serra' || aereo()))) return entrada;   // o Coaxo de Sopro vem com a voz do Tio Cururu
  if (sapo.carga !== null) { soltarNota(true); return entrada; }
  if (sapo.sopro === null) {
    if (sapo.estado === 'ar' || sapo.calmo > 0) return entrada;   // no ar: espera pousar para encher
    if (sapo.stamina < SOPRO_CUSTO) { sapo.eventos.push({ tipo: 'semFolego' }); soltarNota(true); return entrada; }
    sapo.sopro = 0; som.encher(); vibrar(10);
  }
  if (sapo.estado === 'ar' && !sapo.miudo) { sapo.sopro = null; return entrada; }   // pulou: o papo esvazia e recomeça no chão
  const ant = sapo.sopro; sapo.sopro = Math.min(1, ant + dt / SOPRO_T); if (ant < 1 && sapo.sopro >= 1) { som.toque(); vibrar(12); }
  sapo.descanso = Math.max(sapo.descanso, 0.1);
  if (entrada.f > 0.15) sapo.rumoAlvo = Math.atan2(entrada.x, entrada.z);
  return { x: 0, z: 0, f: 0 };
}
// ── capítulo 4: a Serra ──
function nevoaDaSerra() { const N = uniformes; N.nevoaA.value.copy(rgb3(7)); N.nevoaB.value.copy(rgb3(12)); N.nevoaD.value.set(120, 235); N.vida.value[4] = 0.95; }
function irParaNivel(a, rumo = 0) { serra.trilho = null; sapo.colocar(a.x, a.z); sapo.rumo = sapo.rumoAlvo = rumo; cam.yaw = rumo + Math.PI; cam.pitch = 0.36; cam.sobe = cam.preso = 0; cam.volta = cam.ergue = cam.puxa = cam.alvoV = cam.ergueV = cam.puxaV = cam.sobeV = cam.dAtV = 0; cam.sobeAlvo = undefined; cam.dAt = cam.dist; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); controle.ultimoGiro = performance.now(); serra.setores.acompanhar(sapo, true); }
// ── capítulo 5: o Ninho das Nuvens ──
let cap5 = null, especiais = null; const ninhoIds = ['varanda', 'varal', 'redemoinho', 'arquivo', 'ninho'];
/** depois do final: o envelope especial de cada mapa antigo (cap5-envelopes.js) */
function passoEspeciais(dt) {
  if (est.c5?.etapa !== 'fim' || !est.c5.gancho || est.titulo || est.teste) return;
  if (!especiais) { especiais = { passo() {}, selo() {} }; carregarParte('nuvens').then((m) => { especiais = m.criarEspeciais({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), ganharMoedas, salvar, altura, emitir: (o) => efx.emitir(o), ocupado: () => est.zona === 'serra' ? cap4.ocupado() : est.zona === 'pantano' && (est.livre || cap3.ocupado()),
    onde: (z) => { if (z === 'vale') { const c = CASAS.find((q) => q.id === 'tartaruga'), f = Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z); return { x: c.caixa.x + Math.sin(f) * 2.4, z: c.caixa.z + Math.cos(f) * 2.4 }; } if (z === 'bosque') { const l = bosque.npcs.luminho; return { x: l.x + 1.9, z: l.z + 1.6 }; } if (z === 'pantano') { const n = gente.npcs.cururu; return { x: n.x + Math.sin(n.rumo) * 2, z: n.z + Math.cos(n.rumo) * 2 }; } const a = serra.areas.find((q) => /POÇO/.test(q.nome)); return { x: a.x, z: a.z }; } }); }, () => setTimeout(() => { especiais = null; }, 30000)); }
  especiais.passo(dt, cenaAtual());
}
/** a história do capítulo e a pena do Cume: vêm junto com a Serra */
async function prepararCap5() {
  if (cap5) return; const m = await carregarParte('nuvens', avisoDeRede); if (cap5) return;
  cap5 = m.criarCapitulo5({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, emitir: (o) => efx.emitir(o), serra: () => serra, cap4, ninho: () => ninho, quemFala, irAoNinho, irAoLago, descerAoCume, ganharMoedas, ganharSelos, meio: () => [tela.larg / 2, tela.alt / 2],
    colocar(x, y, z, rumo) { ninho.conduz = null; ninho.fechar(); sapo.colocar(x, z, y); Object.assign(sapo, { estado: 'chao', vx: 0, vy: 0, vz: 0, carga: null, stamina: sapo.folegoMax }); if (rumo !== null) sapo.rumo = sapo.rumoAlvo = rumo; olharDoNinho(sapo.rumo, y); } });
}
const prepararNinho = async () => { await prepararCap5(); if (!ninho) { const m = await carregarParte('nuvens', avisoDeRede); ninho = await m.criarNinho(); await aquecerMapa(ninho.cena); } else await trazerDeVolta('ninho'); };
function nevoaDoNinho() { const N = uniformes; N.nevoaA.value.copy(rgb3(7)); N.nevoaB.value.copy(rgb3(12)); N.nevoaD.value.set(70, 150); N.vida.value[4] = 0.95; }
const olharDoAr = (r, base) => { olharDoNinho(r, base); if (est.zona === 'lago') lago.base = base; };
function olharDoNinho(r, base) { cam.yaw = r + Math.PI; cam.pitch = 0.4; cam.sobe = cam.preso = cam.voo = cam.alvoV = cam.sobeV = cam.dAtV = 0; cam.dAt = cam.dist; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); controle.ultimoGiro = performance.now(); ninho.base = base; }
/** põe o sapo numa ilha, virado para a próxima */
function pousarNoNinho(a, rumo) { const p = ninho.areas.indexOf(a), q = ninho.areas[p + 1] ?? ninho.gente.npcs.cegonha, c = a.pouso ?? (p ? { x: a.x + (q.x - a.x) * 0.12, z: a.z + (q.z - a.z) * 0.12, y: a.y } : ninho.chegada), r = rumo ?? a.pouso?.rumo ?? Math.atan2(q.x - a.x, q.z - a.z); ninho.reiniciar(sapo); sapo.colocar(c.x, c.z, c.y); Object.assign(sapo, { stamina: sapo.folegoMax, carga: null, tonto: 0 }); sapo.rumo = sapo.rumoAlvo = r; olharDoNinho(r, a.y); }
/** pelo menu do app de teste: passeio à parte, que não mexe no jogo salvo */
async function entrarNoNinho(c5 = {}, ilha = 0) { if (est.trans) return; som.presente(); await prepararNinho(); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, meio: () => chegarNoNinho(c5, ilha) }; }
function chegarNoNinho(c5, ilha) {
  tela.cheia(); som.ligar(); aplicarOpcoes(); banho.cancelar(); divertido.cancelar(); soltarNota(true); if (est.zona === 'serra') return;
  est.titulo = false; est.jaComecou = true; est.dentro = false; est.falas.length = 0; est.painel = null; est.fase = 'fim'; est.fome = 100; est.vistos.casaDica = est.vistos.dicaSelo = est.vistos.vale = true; est.livre = false; est.baloes = []; est.c2 = { fase: 'fim' }; est.cartasDia = [];
  est.teste = { ninho: true }; est.c5 = structuredClone(c5); est.zona = 'ninho'; trocarCena(ninho.cena); nevoaDoNinho(); pousarNoNinho([...ninho.areas, ...ninho.novas][ilha]); cap5.entrou();
}
/** pela história: o vento do Cume leva, e ele fura as nuvens do lado da Varanda. A Serra fica na memória para a volta */
function irAoNinho(primeira) {
  if (est.trans || !podeEntrar()) return; soltarNota(true); const T = primeira ? { dur: 3.8, tipo: 'carta', cena: 'ninho', titulo: 'CAPÍTULO 5', sub: 'QUEM RECEBE LÁ EM CIMA?', dica: 'O QUE O VENTO LEVA, ALGUÉM RECEBE' } : { dur: 2, x: tela.larg / 2, y: tela.alt / 2 }; if (primeira) som.carta(); else som.toque();
  est.trans = { t: 0, ...T, preparo: prepararNinho, meio: () => { est.falas.length = 0; est.baloes = []; est.zona = 'ninho'; trocarCena(ninho.cena); nevoaDoNinho(); pousarNoNinho(ninho.areas[0]); cap5.entrou(); ninho.emergir(sapo, T.dur * (primeira ? 0.36 : 0.14)); olharDoNinho(ninho.chegada.rumo, sapo.y); } };
}
/** o vento do Cume está levando o sapo: a câmera sobe junto */
const naSerraSubindo = () => est.zona === 'serra' && !!cap5?.subindo();
function descerAoCume() {
  if (est.trans) return; if (!serra) { avisar('ESTE PASSEIO COMEÇA E TERMINA AQUI EM CIMA', 2.2); return; }
  som.farfalhar(); vibrar([15, 20, 30]); soltarNota(true); salvar(); const p = telaDoSapo();
  est.trans = { t: 0, dur: 2, x: p.x, y: p.y, meio: () => { cap5.saiu(); ninho.fechar(); ninho.sair(); ninho.eventos.length = 0; est.falas.length = 0; est.baloes = []; est.zona = 'serra'; trocarCena(serra.cena); nevoaDaSerra(); Object.assign(sapo, { estado: 'chao', vx: 0, vy: 0, vz: 0, carga: null, sobre: null, stamina: sapo.folegoMax }); cap4.irPara(...cap5.NASCE); } };
}
/** no ar, no Ninho, o botão do pulo é o da folha: a tela mostra isso (ui.js) */
const podePlanar = () => aereo() && !est.trans && !mapaAereo().volta && !mapaAereo().conduz && sapo.estado === 'ar' && !sapo.miudo && !sapo.grudado;
function soproNoNinho(q) { cap5.sopro(); if (q === 'foi') som.farfalhar(); else if (q === 'errou') avisar('ELA SÓ BALANÇOU. SOPRE PARA FORA DA ILHA!', 2.2); }
function passoNinho(dt, entrada) {
  uniformes.tempo.value = est.t; est.baloes = []; est.vistos.rolou = 9; if (ninho.aberta || ninho.volta) soltarNota(true); entrada = passoNota(dt, entrada); if (ninho.arremesso.mirando || cap5.parado()) { entrada = { x: 0, z: 0, f: 0 }; if (cap5.parado()) sapo.carga = null; }
  sapo.atualizar(dt, entrada, { agua: ninho.agua, cogumelos: ninho.cogumelos, lirios: [], col: ninho.col, planar: ninho.planar }); eventosDoSapo(false); atualizarLingua(dt); ninho.passo(dt, sapo); eventosDoArremesso(dt, true); cap5.passo(dt);
  for (const ev of ninho.eventos.splice(0)) { cap5.evento(ev);
    if (ev.tipo === 'abre') { som.farfalhar(); vibrar(12); } else if (ev.tipo === 'fecha') som.pouso(0.15); else if (ev.tipo === 'murchou') { som.farfalhar(); avisar('SEM FÔLEGO: A FOLHA MURCHOU. PROCURE UM VENTO!', 2.2); }
    else if (ev.tipo === 'mar') { som.quique(); vibrar([15, 20, 30]); } else if (ev.tipo === 'soprou') { if (ev.longe < 14) som.farfalhar(); }
    else if (ev.tipo === 'moldou') { som.quique(); vibrar(20); avisar(ev.como === 'cama' ? 'O MEIO VIROU CAMA ELÁSTICA!' : 'AFUNDOU AQUI, SUBIU ALI!', 1.8); }
    else if (ev.tipo === 'fofa') { vibrar([20, 20, 40]); if (ev.k > 0.85) avisar('A NUVEM FOFA DEVOLVEU TUDO!', 1.6); } else if (ev.tipo === 'fofaPisou') { som.pouso(0.25); vibrar(8); }
    else if (ev.tipo === 'dourada') { som.quique(); vibrar([12, 20, 20]); avisar('A NUVEM VIROU PONTE! CORRA!', 1.8); } else if (ev.tipo === 'douradaTreme') { som.toque(); vibrar(10); } else if (ev.tipo === 'douradaVolta') som.farfalhar();
    else if (ev.tipo === 'trovoada') { som.bum(0.18); vibrar([10, 30, 10, 30, 10]); } else if (ev.tipo === 'dissipou') { som.farfalhar(); vibrar(20); }
    else if (ev.tipo === 'encaixou') { som.quique(); vibrar(15); if (ev.pronta) { som.presente(); avisar('A PONTE DE NUVENS ESTÁ PRONTA!', 2.2); } }
  }
}
// ── capítulo 6: o Lago Real ──
async function prepararLago() {
  const m = await carregarParte('lago', avisoDeRede); await prepararNinho(); await prepararNoturno(); if (!cap6) { cap6 = m.criarCapitulo6({ est, sapo, som, vibrar, avisar, falar: (l) => falar(l), salvar, emitir: (o) => efx.emitir(o), lago: () => lago, ganharMoedas, voltarAoNinho, meio: () => [tela.larg / 2, tela.alt / 2], altura: () => tela.alt, emPe: () => tela.alt > tela.larg, noturno: () => !!noturno?.on(), albumCheio: () => vizinhos.feitos() === 7,
    vestirCoroa() { if (!est.chapeus.includes('real')) est.chapeus.push('real'); if (!est.fantasia) sapo.vestir('real'); else est.chapeuAntes = 'real'; },
    colocar(x, y, z, rumo) { lago.fechar(); sapo.colocar(x, z, y); Object.assign(sapo, { estado: 'chao', nadando: false, sy: y, vx: 0, vy: 0, vz: 0, carga: null, stamina: sapo.folegoMax }); sapo.rumo = sapo.rumoAlvo = rumo; olharDoAr(rumo, y); } }); }
  if (!lago) { lago = await m.criarLago(); await aquecerMapa(lago.cena); } else await trazerDeVolta('lago');
}
function nevoaDoLago() { const N = uniformes; N.nevoaA.value.copy(rgb3(14)); N.nevoaB.value.copy(rgb3(2)); N.nevoaD.value.set(60, 150); N.vida.value[4] = 0.95; const n = cap6?.noite() ?? 0; N.grade.value.set(n > 0.5 ? 3 : 0, n > 0.5 ? 4 : n > 0 ? 3 : 2, n > 0.5 ? n - 0.5 : 0.45 + n, 0); if (n > 0) { N.nevoaA.value.lerp(new THREE.Vector3(...rgb3(13)), n); N.nevoaB.value.lerp(new THREE.Vector3(...rgb3(1)), n); } }
/** a velocidade que a câmera acompanha: a do sapo ou, na Régia Real, a da folha */
function velDoSapo() { if (est.zona === 'lago' && lago.regia.montada) return [lago.regia.vx * 0.45, lago.regia.vz * 0.45]; return [sapo.vx ?? 0, sapo.vz ?? 0]; }   // a folha é rápida: a câmera se adianta menos, para o sapo não sair do quadro
/** põe o sapo numa ilha do Lago, virado para o centro do mapa (id de lago-mapa.js ou 'topo', o alto da pedra) */
function pousarNoLago(id = 'cais', rumo) {
  const t = id === 'topo', a = lago.ilha(t ? 'serra' : id), c = id === 'cais' ? lago.chegada : t ? { x: a.x - 0.6, z: a.z + 0.4, y: 8.4 } : id === 'torre' ? { x: a.x, z: a.z + 7.4, y: a.y } : id === 'praca' ? { x: a.x, z: a.z + 4.4, y: a.y } : { x: a.x + (0 - a.x + lago.X0) / Math.hypot(a.x - lago.X0, a.z - lago.Z0) * a.r * (id === 'pantano' ? 1 : 0.75), z: a.z + (0 - a.z + lago.Z0) / Math.hypot(a.x - lago.X0, a.z - lago.Z0) * a.r * (id === 'pantano' ? 1 : 0.75), y: a.y }, r = rumo ?? (id === 'cais' ? lago.chegada.rumo : t ? 2 : ['torre', 'praca'].includes(id) ? Math.PI : Math.atan2(a.x - c.x, a.z - c.z));
  lago.reiniciar(sapo); sapo.colocar(c.x, c.z, c.y); Object.assign(sapo, { estado: 'chao', vx: 0, vy: 0, vz: 0, stamina: sapo.folegoMax, carga: null, tonto: 0, sobre: null, nadando: false, sy: c.y }); sapo.rumo = sapo.rumoAlvo = r; olharDoAr(r, c.y);
}
function chegarNoLago(id) { est.falas.length = 0; est.baloes = []; est.zona = 'lago'; trocarCena(lago.cena); nevoaDoLago(); pousarNoLago(id); cap6.entrou(); }
/** pelo menu do app de teste: passeio à parte, que não mexe no jogo salvo */
async function entrarNoLago(c6 = {}, id = 'cais') {
  if (est.trans) return; som.presente(); await prepararLago(); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, meio: () => {
    tela.cheia(); som.ligar(); aplicarOpcoes(); banho.cancelar(); divertido.cancelar(); soltarNota(true); if (est.zona === 'serra') return; Object.assign(est, { titulo: false, jaComecou: true, dentro: false, painel: null, fase: 'fim', fome: 100, livre: false, cartasDia: [] }); est.vistos.casaDica = est.vistos.dicaSelo = est.vistos.vale = true; est.c2 = { fase: 'fim' }; est.c5 ??= {};
    est.teste = { lago: true }; est.c5 = { ...est.c5, fase: 'ninho', etapa: 'fim', gancho: true, prova: 'feita', cartao: true, real: true, falou: ['urbano', 'teca', 'ventinho', 'zum', 'arquivo', 'cegonha'], lugares: ninhoIds }; est.c6 = structuredClone(c6); chegarNoLago(id); } };
}
/** pela história: o portão do Grande Ninho e a corrente dourada, até o cais */
function irAoLago() {
  if (est.trans || !podeEntrar()) return; soltarNota(true); salvar(); const primeira = !est.c6?.fase; if (primeira) som.carta(); else som.farfalhar(); vibrar([15, 20, 40]);
  est.trans = { t: 0, ...(primeira ? { dur: 3.8, tipo: 'carta', cena: 'ninho', titulo: 'CAPÍTULO 6', sub: 'O LAGO REAL', dica: 'QUEM ENTREGA TAMBÉM CHEGA' } : { dur: 2, x: tela.larg / 2, y: tela.alt / 2 }), preparo: prepararLago, meio: () => { cap5.saiu(); ninho.fechar(); ninho.sair(); ninho.eventos.length = 0; ninho.conduz = null; chegarNoLago('cais'); } };
}
function voltarAoNinho() {
  if (est.trans) return; som.farfalhar(); vibrar([15, 20, 30]); soltarNota(true); salvar(); const p = telaDoSapo();
  est.trans = { t: 0, dur: 2, x: p.x, y: p.y, preparo: prepararNinho, meio: () => { cap6.saiu(); lago.fechar(); lago.sair(); lago.eventos.length = 0; est.falas.length = 0; est.baloes = []; est.zona = 'ninho'; Object.assign(sapo, { sobre: null, atolado: false }); trocarCena(ninho.cena); nevoaDoNinho(); pousarNoNinho(ninho.areas.at(-1)); cap5.entrou(); } };
}
function passoLago(dt, entrada) {
  uniformes.tempo.value = est.t; est.baloes = []; est.vistos.rolou = 9; if (lago.aberta) soltarNota(true); const dedo = entrada, para = lago.arremesso.mirando || cap6.parado(); entrada = passoNota(dt, entrada); if (para) { entrada = { x: 0, z: 0, f: 0 }; if (cap6.parado()) sapo.carga = null; } entrada = lago.regia.guiar(dt, sapo, dedo, entrada, !para);   // na Régia Real, o dedo é o leme
  sapo.atualizar(dt, entrada, { agua: lago.agua, cogumelos: lago.cogumelos, lirios: lago.lirios, lama: lago.lama, col: lago.col, planar: lago.planar }); eventosDoSapo(false); atualizarLingua(dt); lago.passo(dt, sapo); eventosDoArremesso(dt, true); cap6.passo(dt);
  for (const ev of lago.eventos.splice(0)) { cap6.evento(ev); if (ev.tipo === 'abre') { som.farfalhar(); vibrar(12); } else if (ev.tipo === 'fecha') som.pouso(0.15); else if (ev.tipo === 'murchou') { som.farfalhar(); avisar('SEM FÔLEGO: A FOLHA MURCHOU', 2.2); } else if (ev.tipo === 'impulso') { som.farfalhar(); som.agua(0.8); vibrar([12, 15, 30]); } else if (ev.tipo === 'bateu') { som.pouso(Math.min(1, ev.forca / 9)); vibrar(12); } else if (ev.tipo === 'embarcou') { som.agua(0.35); vibrar(12); } else if (ev.tipo === 'chamou') som.bolha?.(); }
}
/** Correio Noturno: só carrega para quem já foi coroado */
async function prepararNoturno() {
  if (noturno) return; const m = await carregarParte('lago', avisoDeRede); if (noturno) return;
  const de = (nome, o) => o && { nome, x: o.x, y: o.y ?? altura(o.x, o.z), z: o.z }, frente = (nome, n, d = 1.7) => n && { nome, x: n.x + Math.sin(n.rumo ?? 0) * d, z: n.z + Math.cos(n.rumo ?? 0) * d, get y() { return n.y ?? altura(this.x, this.z); } };
  noturno = m.criarNoturno({ est, sapo, som, vibrar, avisar, salvar, ganharMoedas, clima, emitir: (o) => efx.emitir(o), lugar: () => (est.zona === 'bosque' ? bosque : est.zona === 'pantano' ? pantano : est.zona === 'serra' ? serra : aereo() ? mapaAereo() : null),
    ocupado: () => !!banho.agora || !!divertido.pesca.agora || !!divertido.rede.agora || est.zona === 'patio' || est.zona === 'serra' && cap4.ocupado() || est.zona === 'pantano' && (est.livre || cap3.ocupado() || cap3.extras.correndo()) || aereo() && !!capAereo().parado(),
    pontos: (z) => (z === 'vale' ? [...CASAS.map((c) => { const f = Math.atan2(CORREIO.x - c.x, CORREIO.z - c.z); return de(NOME_CASA[c.id] ?? 'CASA', { x: c.caixa.x + Math.sin(f) * 1.4, z: c.caixa.z + Math.cos(f) * 1.4 }); }), de('CORREIO', { x: NASCER.x, z: NASCER.z })] : z === 'bosque' ? Object.entries(bosque.npcs).filter(([, n]) => !n.pendurado).map(([id, n]) => frente(NOME_CASA[id] ?? id.toUpperCase(), { x: n.x, z: n.z, rumo: n.rumo }, 1.9)).concat(de('ENTRADA DO BOSQUE', bosque.entrada)) : z === 'pantano' ? gente.lista.filter((n) => !sobAgua(n)).map((n) => frente(NOME_CASA[n.id] ?? n.nome, n, 1.8)).concat(pantano.areas.filter((a) => a.x !== undefined).map((a) => de(a.nome, { x: a.x, z: a.z }))).filter((p) => altura(p.x, p.z) > PANTANO.nivel - 0.1) : z === 'serra' ? serra.areas.map((a) => de(a.nome, { x: a.x, z: a.z })) : z === 'ninho' ? ninho.areas.map((a) => de(a.nome, a)) : z === 'lago' ? lago.areas.filter((a) => ['cais', 'bosque', 'praca', 'torre'].includes(a.id)).map((a) => de(a.nome, { x: a.x, z: a.z + (a.id === 'torre' ? 5 : a.id === 'bosque' ? 0 : 2), y: a.y })).concat(lago.noturno.map(([id, x, z, y]) => de(lago.ilha(id).nome, { x: lago.X0 + x, z: lago.Z0 + z, y }))) : []) });
  noturno.carregou();
}
const NOME_CASA = { tatu: 'SEU TATU', tartaruga: 'DONA TARTARUGA', coruja: 'DONA CORUJA', grilos: 'OS GRILOS', lesma: 'DONA LESMA', luminho: 'LUMINHO', mariposa: 'VOVÓ MARIPOSA', aranha: 'DONA ARANHA', preguica: 'SEU PREGUIÇA', ladislau: 'LADISLAU', cururu: 'TIO CURURU', rita: 'RITA RÃ', maestro: 'MAESTRO BOI', pim: 'PIM', jaca: 'SEU JACA', trigemeos: 'OS TRIGÊMEOS' };
const sobAgua = (n) => (n.y ?? altura(n.x, n.z)) < PANTANO.nivel - 0.1;
if (NINHO && est.c6?.coroado) prepararNoturno().catch(() => {});   // sem internet agora: tenta de novo na volta ao Lago
const outrasCenas = () => [cena, casa.sala, bosque.cena, patio.cena, pantano.cena], ficamSempre = () => [sapo.corpo, ...(amigo?.objetos() ?? []), ...(sapo.pernas ? [sapo.pernas] : []), linguaMalha, feixe, telaInicio.cena, casa.previa.cena];
/** tela fechada: guarda os outros mapas em disco, solta a memória deles e só então monta a Serra, aos poucos */
async function montarSerra() {
  const t0 = performance.now(); est.montando = { f: 0, rot: 'GUARDANDO O VALE...', ja: true };
  const m = await codigoDo('serra', avisoDeRede); if (NINHO) await prepararCap5(); est.montando.rot = 'GUARDANDO O VALE...';   // o código primeiro: sem internet, nada saiu do lugar ainda
  for (const z in DESPENSA) { const D = DESPENSA[z]; await D.quieta(); D.foi = D.soltos > 0; }
  for (const c of outrasCenas()) liberar(c, ficamSempre()); const saiu = await memoria.descarregar(outrasCenas(), ficamSempre()), t1 = performance.now();
  est.montando = { f: 0.1, rot: 'SUBINDO A SERRA...', ja: true }; serra = await m.criarSerra((f) => { if (est.montando) est.montando.f = 0.1 + 0.9 * f; }); await aquecerMapa(serra.cena);
  Object.assign(serra.tempos, { guardar: t1 - t0, tudo: performance.now() - t0, saiu });
}
function chegarNaSerra() { tela.cheia(); som.ligar(); aplicarOpcoes(); est.titulo = false; est.jaComecou = true; est.dentro = false; est.falas.length = 0; est.painel = null; est.fase = 'fim'; est.fome = 100; est.vistos.casaDica = est.vistos.dicaSelo = est.vistos.vale = true; est.livre = false; est.c2 = { fase: 'fim' }; sapo.ventosas = true; est.teste = { serra: true, visitas: est.teste?.visitas ?? [], t0: est.t }; est.zona = 'serra'; trocarCena(serra.cena); serra.reiniciar(); nevoaDaSerra(); irParaNivel(serra.chegada, serra.chegada.rumo); }
/** pela história: a fome espera lá embaixo, nada do progresso muda, e a Serra volta como o jogador deixou (cap4.entrou) */
function chegarPelaTrilha() {
  banho.cancelar(); divertido.cancelar(); cap3.saiu(); if (est.zona === 'bosque') bosque.soltarEnxame(); soltarNota(true); est.dentro = false; est.falas.length = 0; est.painel = null; est.livre = false; est.baloes = []; est.zona = 'serra'; trocarCena(serra.cena); serra.reiniciar(); nevoaDaSerra();
  Object.assign(sapo, { estado: 'chao', vx: 0, vy: 0, vz: 0, carga: null, sobre: null, embalo: null, atolado: false, passosLama: 0, meioPasso: 0, afundado: 0, stamina: sapo.folegoMax }); irParaNivel(serra.chegada, serra.chegada.rumo); cap4.entrou();
}
function entrarNaSerra(ja = false, historia = false) {
  const meio = historia ? chegarPelaTrilha : chegarNaSerra; if (ja) return montarSerra().then(() => { est.montando = null; meio(); });
  if (est.trans || (historia && !podeEntrar())) return; if (historia) { soltarNota(true); memoria.preparar(outrasCenas(), ficamSempre());
    if (!cap4.conhece()) { est.trans = { t: 0, dur: 3.8, tipo: 'carta', cena: 'serra', titulo: 'CAPÍTULO 4', sub: 'A CACHOEIRA QUE RESPONDIA ANTES', dica: 'ESCUTAR TAMBÉM É RESPONDER', preparo: montarSerra, meio }; som.carta(); } else { som.toque(); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, preparo: montarSerra, meio }; } }
  else { som.presente(); memoria.preparar(outrasCenas(), ficamSempre()); est.trans = { t: 0, dur: 2, x: tela.larg / 2, y: tela.alt / 2, preparo: montarSerra, meio: chegarNaSerra }; }
}
/** o contrário: solta a Serra, traz os outros mapas de volta e desce para o Vale */
async function desmontarSerra(destino) {
  if (destino === 'pantano') await codigoDo('pantano', avisoDeRede);   // sem internet, ele continua na Serra
  est.montando = { f: 0.2, rot: 'DESCENDO A SERRA...', ja: true }; cena.add(sapo.corpo, linguaMalha, feixe); est.zona = 'vale'; if (NINHO) cap5?.soltou(); serra.soltar(); serra = null;
  if (!await memoria.trazer()) { salvar(); location.reload(); await new Promise(() => {}); }
  if (destino === 'pantano') await prepararMapa('pantano');
}
function sairDaSerra(ja = false, destino = 'vale') {
  cap4.saiu(); salvar(); const meio = destino === 'pantano' ? () => { entrarPelaHistoria(); sapo.colocar(cap4.trilha.x + 0.6, cap4.trilha.z + 1); sapo.rumo = sapo.rumoAlvo = 0.7; cam.yaw = 0.7 + Math.PI; cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); } : () => { est.zona = 'vale'; trocarCena(cena); nevoaDoVale(); sapo.colocar(NASCER.x, NASCER.z); cam.alvo.set(sapo.x, sapo.y + 0.6, sapo.z); cam.dAt = cam.dist; cam.puxa = 0; };
  if (ja) return desmontarSerra(destino).then(() => { est.montando = null; meio(); });
  if (!est.trans) { som.toque(); const p = telaDoSapo(); est.trans = { t: 0, dur: 2, x: p.x, y: p.y, preparo: () => desmontarSerra(destino), meio }; }
}
function missaoSerra() {
  const T = est.teste; if (serra.trilho) return 'TOBOGÃ: O DEDO DA ESQUERDA INCLINA O CORPO';
  const n = serra.passos.filter((p) => p.resta > 0).length, a = T.visitas.at(-1); if (n) return `DEGRAUS PARA FORA: ${n}/3`;
  if (a === 'PAREDÃO DOS ECOS') return 'SEGURE A NOTA E MIRE NA PAREDE LISA';
  return `LUGARES DA SERRA: ${T.visitas.length}/${serra.areas.length}`;
}
function segredoSerra(ev) {
  if (ev.tipo === 'falas') falar(ev.falas); else if (ev.tipo === 'som') som[ev.som](); else if (ev.tipo === 'nota') som.notaPedra(ev.f); else if (ev.tipo === 'aviso') avisar(ev.texto, 2);
  else if (ev.tipo === 'segredo') { som.presente(); vibrar([20, 30, 40]); avisar(`SEGREDO ${ev.n}/${ev.de}: ${ev.nome}`, 3); }
}
function passoSerra(dt, entrada) {
  const historia = !est.teste?.serra; if (historia && (cap4.preso() || NINHO && cap5.subindo())) { entrada = { x: 0, z: 0, f: 0 }; sapo.carga = null; }
  if (serra.arremesso.mirando) entrada = { x: 0, z: 0, f: 0 };   // mirando a carta, ele fica parado
  uniformes.tempo.value = est.t;   // o relógio da água, da névoa e dos cristais: nos outros mapas quem acerta é o mundo.js (sem isto tudo aqui fica congelado)
  const T = historia ? cap4.visita : est.teste; est.baloes = []; entrada = passoNota(dt, entrada);
  if (serra.trilho) serra.deslizar(dt, sapo, entrada);
  else if (serra.gancho.ativo) serra.gancho.guiar(dt, sapo, entrada, est.falas.length > 0);
  else if (serra.passagens.tombo) serra.passagens.tombar(dt, sapo);
  else if (serra.galeria.susto) serra.galeria.recuar(dt, sapo);
  else {
    const ant = { x: sapo.x, z: sapo.z }; sapo.atualizar(dt, entrada, { agua: serra.agua, cogumelos: serra.passagens.cogumelos, lirios: [], col: serra.col, piso: serra.piso, ingreme: serra.ingreme, planar: NINHO ? cap5.planarNaSerra : undefined });
    serra.teto(sapo); if (!serra.tentarToboga(sapo)) { serra.passagens.ducha(dt, sapo, serra.queda); serra.passagens.reparar(dt, sapo, entrada, ant); }
  }
  if (serra.dentro(sapo.x, sapo.z) < -6 && !serra.trilho && serra.firme) { irParaNivel(serra.firme, sapo.rumo + Math.PI); som.toque(); avisar('POR ALI NÃO TEM CAMINHO', 2); }   // passou da beira: volta ao último lugar firme
  est.dtS = dt; Object.assign(dedoAgora, entrada); atualizarLingua(dt); eventosDoSapo(false); eventosDoGancho(historia); eventosDoArremesso(dt, historia); serra.gente.quem = est.falas.length ? cap4.quem(quemFala()) : null; serra.passo(dt, sapo); if (historia) cap4.passo(dt); if (NINHO && historia) cap5.passoSerra(dt);
  { const b = serra.passagens.balao; if (b && !est.falas.length) est.baloes.push({ x: sapo.x, y: sapo.y + 1.05, z: sapo.z, texto: b.texto, coaxo: true, idade: b.t }); }
  for (const ev of serra.passagens.eventos.splice(0)) { if (historia) cap4.evento(ev);
    if (ev.tipo === 'patina') { som.toque(); vibrar(8); } else if (ev.tipo === 'escorrega') som.farfalhar(); else if (ev.tipo === 'fala') som.resmungo('CARTEIRO', ev.texto); else if (ev.tipo === 'sentou') { som.pouso(0.6); vibrar(15); }
    else if (ev.tipo === 'empurra') { som.pouso(0.25); vibrar(12); } else if (ev.tipo === 'ducha') som.ploft();
    else if (ev.tipo === 'pedraVai') { som.pouso(1); vibrar([20, 30, 50]); avisar('O SOPRO ACORDOU A PEDRA!', 2); } else if (ev.tipo === 'pedraCaiu') { som.ploft(); som.agua(0.9); vibrar([30, 40, 60]); }
  }
  for (const ev of serra.galeria.eventos.splice(0)) { if (historia) cap4.evento(ev);
    if (ev.tipo === 'enxame') { som.presente(); vibrar([20, 30, 20]); avisar('OS VAGA-LUMES ACORDARAM E ESTÃO TE SEGUINDO!', 2.4); } else if (ev.tipo === 'umDeCada') avisar('UM ENXAME DE CADA VEZ: LEVE ESTE ATÉ UMA LANTERNA', 2);
    else if (ev.tipo === 'luz') { som.carta(); vibrar([15, 20, 30]); avisar(`LANTERNA ${ev.n}/3 ACESA`, 2); } else if (ev.tipo === 'festa') { setTimeout(() => { som.presente(); avisar('A GALERIA INTEIRA ACENDEU!', 3); }, 1500); }
    else if (ev.tipo === 'susto') { vibrar([10, 20, 10]); if (ev.dica) avisar('PRECISA DE LUZ. TEM VAGA-LUMES DORMINDO AQUI POR PERTO: COAXE!', 3.5); } else if (ev.tipo === 'recuou') { som.pouso(0.5); } else if (ev.tipo === 'voltaram') avisar('OS VAGA-LUMES VOLTARAM PARA A GRUTA', 2);
  }
  for (const ev of serra.eventos.splice(0)) { if (historia) cap4.evento(ev);
    if (ev.tipo === 'bateu') { som.toque(); vibrar(10); } else if (ev.tipo === 'cristal') { som.carta(); vibrar([15, 20, 30]); }
    else if (ev.tipo === 'direto') avisar('DIRETO NÃO VALE: O CRISTAL SÓ OUVE O ECO', 2); else if (ev.tipo === 'fechou') som.pouso(0.5);
    else if (ev.tipo === 'cortina') { som.agua(0.8); vibrar(20); avisar('O COAXO ABRIU A CORTINA', 1.8); }
    else if (ev.tipo === 'entrou') { som.agua(0.5); avisar('UHUUU!', 1.2); } else if (ev.tipo === 'saiu') { som.ploft(); vibrar([20, 20, 40]); if (ev.inteiro) T.descida = +ev.t.toFixed(1); }
  }
  for (const ev of serra.segredos.eventos.splice(0)) { if (historia) cap4.evento(ev);   // segredos: o que tem 'em' espera uns segundos
    if (ev.em > 0) { (T.fila ??= []).push({ ...ev, em: est.t + ev.em }); continue; } segredoSerra(ev);
  }
  if (T.fila?.length && !est.falas.length) { const i = T.fila.findIndex((e) => est.t >= e.em); if (i >= 0) segredoSerra(T.fila.splice(i, 1)[0]); }
  if (sapo.estado !== 'ar') for (const a of serra.areas) if (!T.visitas.includes(a.nome) && Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r && Math.abs(a.y - sapo.y) < 1.4) { T.visitas.push(a.nome); if (!cap4.corrida.correndo()) { som.toque(); avisar(a.nome, 1.8); } if (historia) cap4.evento({ tipo: 'lugar' }); }
}
function passoPantano(dt, entrada) {
  const T = est.pv, P = pantano, antesAr = sapo.estado === 'ar';
  if (banho.agora || divertido.agora()) { if (sopro.apertado) soltarNota(true); P.antes(dt, sapo); (banho.agora ? banho : divertido).passo(dt, entrada); P.depois(dt, sapo); passoGente(dt); return; }
  if (!est.livre && cap3.ocupado()) { entrada = { x: 0, z: 0, f: 0 }; sapo.carga = null; }
  entrada = passoNota(dt, entrada);
  P.antes(dt, sapo);
  const alturas = doAlto();   // null no passeio livre
  if (retorno.voando()) retorno.guiar(dt); else if (alturas?.gancho.ativo) alturas.gancho.guiar(dt, sapo, entrada, est.falas.length > 0); else sapo.atualizar(dt, alturas?.arremesso.mirando ? { x: 0, z: 0, f: 0 } : entrada, { agua: P.agua, cogumelos: [], lirios: P.lirios, col: P.col, lama: P.lama });
  if (alturas) mirante.passo(dt, est.f3.neblina, sapo); Object.assign(dedoAgora, entrada); atualizarLingua(dt); if (alturas) passoAlto(dt);
  if (sapo.naLama) {
    if (!T.avisou) { T.avisou = true; avisar(`LAMA GROSSA! SÃO SÓ ${P.lama.passos} PASSOS ATÉ ATOLAR`, 2.2); }
    if (Math.random() < dt * 5) respingoLama(1);
  }
  eventosDoSapo(false);
  for (const ev of P.eventos.splice(0)) { som.pouso(ev.tipo === 'bate' ? ev.forca : 0.2); if (ev.tipo === 'bate') { vibrar(15); sapo.sqv += 2 * ev.forca; } }
  if (sapo.estado !== 'ar') for (const a of P.areas) {
    if (T.visitas.includes(a.nome) || Math.hypot(a.x - sapo.x, a.z - sapo.z) > a.r) continue;
    T.visitas.push(a.nome); T.quando[a.nome] = Math.round(est.t - T.t0); T.vozes = T.visitas.length - 1 + (T.visitas.length > 4 ? 1 : 0); som.presente(); vibrar(20);
    if (est.livre && T.visitas.length === 5) { T.fim = Math.max(1, T.quando[a.nome]); som.carta(); avisar('VOCÊ CONHECEU AS 5 ÁREAS!', 3); } else avisar(a.nome, 2.4);
  }
  P.depois(dt, sapo); if (!est.livre) { cap3.passo(dt); cap4.noPantano(); } anelP?.passo(dt); passoGente(dt);
}
function passoGente(dt) {
  est.baloes = gente.atualizar(dt, sapo, { conversando: est.falas.length > 0, quem: quemFala() });
  for (const b of est.baloes) if (b.novo) { if (b.placa) som.placa(); else som.resmungo(b.quem, b.texto); }
  const T = est.pv; if (T.avisos?.length && !est.aviso && !est.baloes.length && !est.falas.length) { avisar(T.avisos.shift(), 2.2); som.toque(); }   // só quando ninguém está falando: o aviso não tapa a placa
}
function passoBosque(dt, entrada) {
  if (cap3?.viajando()) { entrada = { x: 0, z: 0, f: 0 }; sapo.carga = null; }
  if (sopro.apertado || sopro.solta > 0 || sopro.boca) entrada = passoNota(dt, entrada);
  if (retorno.voando()) retorno.guiar(dt); else if (copa.gancho.ativo) copa.gancho.guiar(dt, sapo, entrada, est.falas.length > 0); else sapo.atualizar(dt, copa.arremesso.mirando ? { x: 0, z: 0, f: 0 } : entrada, { agua: bosque.riacho.agua, cogumelos: bosque.teias, lirios: bosque.riacho.lirios, col: bosque.col });
  Object.assign(dedoAgora, entrada); atualizarLingua(dt); passoAlto(dt);
  { const q = quemFala(); for (const id in bosque.npcs) { const n = bosque.npcs[id], b = est.c2.bal?.[id]; n.falando = q === n.nome || !!(b?.texto && b.t > 2.2); } }
  for (const e of bosque.atualizar(est.t, dt, sapo)) {
    if (e.tipo === 'luz') {
      const L = bosque.lanternas[e.i]; som.presente(); vibrar([30, 40, 30]); ganharXp('coaxo', 3); salvar();
      for (let k = 0; k < 24; k++) { const a = k * 0.26; efx.emitir({ x: L.x, y: L.y, z: L.z, vx: Math.cos(a) * 2, vy: 1.5 + Math.random() * 2, vz: Math.sin(a) * 2, grav: 2, vida: 1.4, cores: [10, 9, 7], tam: 1 }); }
      avisar(`LANTERNA ACESA! LUZES ${e.n}/5`, 2.6);
      if (e.n === 1) setTimeout(() => falar(['CARTEIRO: OLHA SÓ! A COPA TODA GANHOU COR... E O BOSQUE FICOU UM POUQUINHO MENOS ESCURO.']), 1200);
      if (e.n === 5) { est.c2.fase = 'voltar'; salvar(); setTimeout(() => falar(['CARTEIRO: AS CINCO LANTERNAS ESTÃO ACESAS! AGORA É CONTAR PRO LUMINHO, LÁ NA CLAREIRA.']), 1500); }
    } else if (e.tipo === 'bolota') {
      som.gota(); vibrar(12); avisar(`BOLOTA DE OURO ${e.n}/10`, 1.6); salvar();
      if (e.n === 1 && !bosque.casas.find((c) => c.id === 'preguica').entregue) setTimeout(() => falar(['CARTEIRO: UMA BOLOTA DOURADA? QUE ESTRANHO... ALGUÉM DEVE ESTAR PROCURANDO ISSO.']), 900);
      if (e.n === 10) setTimeout(() => falar(['CARTEIRO: DEZ BOLOTAS DE OURO! O SEU PREGUIÇA VAI ADORAR... DAQUI A UNS TRÊS DIAS.']), 1500);
    }
  }
  if (!est.falas.length && !est.trans) {
    if (est.c2.fase && est.c2.fase !== 'chegou') for (const c of bosque.casas) if (!c.entregue && Math.hypot(c.caixa.x - sapo.x, c.caixa.z - sapo.z) < 1.8 && Math.abs(sapo.y - c.caixa.y) < 1.3) { if (!recusou(c)) entregarBosque(c); break; }
    const Lu = bosque.npcs.luminho;
    if (Math.hypot(Lu.x - sapo.x, Lu.z - sapo.z) < 3.6 && sapo.y < Lu.y0 + 1.5) {
      if (est.c2.fase === 'chegou') {
        est.c2.fase = 'tarefas'; salvar();
        falar(['LUMINHO: UM SAPO?! COM UMA BOLSA?! VOCÊ É O CARTEIRO? VEIO MESMO ATÉ AQUI?',
          'LUMINHO: EU SOU O LUMINHO, CHEFE DOS VAGA-LUMES. QUER DIZER... CHEFE DE NINGUÉM, AGORA.',
          'LUMINHO: NA SECA, A GRANDE LANTERNA APAGOU. OS VAGA-LUMES SE ASSUSTARAM COM O ESCURO E SE ESCONDERAM PELO BOSQUE.',
          'LUMINHO: SEM ELES, NINGUÉM BRILHA. NEM EU. OLHA MEU BUMBUM: APAGADINHO.',
          'LUMINHO: SE VOCÊ COAXAR PERTO DE UM ENXAME, ELES ACORDAM E TE SEGUEM. LEVA CADA UM ATÉ UMA LANTERNA NO ALTO DAS ÁRVORES.',
          'LUMINHO: SÃO CINCO: NUM TRONCO CAÍDO, NAS SAMAMBAIAS, NUMA RODA DE COGUMELOS, NUMA MOITA DE FLORES E NO ALTO DE UMAS PEDRAS EMPILHADAS.',
          'LUMINHO: E AS CARTAS VÃO LÁ PRA CIMA: A VOVÓ MARIPOSA, A DONA ARANHA E O SEU PREGUIÇA MORAM NAS COPAS. SOBE COM AS VENTOSAS!',
          'LUMINHO: AH, E OS COGUMELOS AZUIS DA CLAREIRA CANTAM QUANDO OUVEM UM COAXO. DIZEM QUE, DO MENOR PRO MAIOR, ELES GUARDAM UM SEGREDO.']);
      } else if (est.c2.fase === 'voltar') festaBosque();
    }
    const Pc = bosque.casas.find((c) => c.id === 'preguica');
    if (!est.c2.sopa && Pc.entregue && bosque.bolotas.every((b) => b.pega) && Math.hypot(Pc.caixa.x - sapo.x, Pc.caixa.z - sapo.z) < 3 && Math.abs(sapo.y - Pc.caixa.y) < 1.5) {
      est.c2.sopa = true; salvar();
      falar(['SEU PREGUIÇA: ...DEZ... BOLOTAS... DE... OURO...', 'SEU PREGUIÇA: ...AGORA... SÓ... FALTA... ACENDER... O... FOGO...', 'CARTEIRO: ESSA SOPA SAI EM 2050.', 'SEU PREGUIÇA: ...TOMA... UM... PRESENTE... PELA... AJUDA...']);
      setTimeout(() => { ganharSelos(3, 'SOPA DE BOLOTA'); setTimeout(() => ganharMoedas(30), 1500); }, 1200);
    }
    if (bosque.bau.aberto && !est.c2.bau && Math.hypot(bosque.bau.x - sapo.x, bosque.bau.z - sapo.z) < 1.4) {
      est.c2.bau = true; salvar();
      falar(['CARTEIRO: UM BAÚ ESCONDIDO ATRÁS DO TOCO! TEM UM BILHETE: "PARABÉNS, VOCÊ TEM OUVIDO DE COGUMELO."']);
      setTimeout(() => { ganharSelos(2, 'CORAL DOS COGUMELOS'); setTimeout(() => ganharMoedas(40), 1500); }, 1000);
    }
  }
  cap3?.passoBosque(dt); mataB?.passo(dt);
  est.baloes = baloesBosque(dt); if (mataB) est.baloes.push(...mataB.baloes());
  for (const b of est.baloes) if (b.novo) som.resmungo(b.quem, b.texto);
  for (const ev of sapo.eventos.splice(0)) { sonsBosque(ev); divertido.evento(ev); tesouros.evento(ev); vizinhos.evento(ev); }
}

// ── passo fixo ──
// anéis na água, esteira do nado e bolhinhas (o desenho é do shader da água: material.js)
const aneis = criarAneis();
const ondinha = (x, y, z, tam = 1, dur = 1.2) => aneis.anel(x, z, tam, dur * 1.4);
let bolhaT = 0;
const _bol = new THREE.Vector3();
function atualizarOndas(dt) {
  // linha d'água no corpo do sapo: nadando ou só com os pés no raso
  const A = est.dentro || !sapo ? null : est.zona === 'vale' ? ag : est.zona === 'patio' ? patio.agua : null;
  uniformes.corteAgua.value = sapo?.nadando && sapo.nivelAgua !== undefined ? sapo.nivelAgua - 0.01
    : A && A.profundidade(sapo.x, sapo.z) > 0.05 ? A.superficie(sapo.x, sapo.z) - 0.01 : -9999;
  uniformes.projCam.value.copy(camera.projectionMatrix);
  aneis.atualizar(dt, sapo);
  if (!sapo?.nadando) { bolhaT = 0.3; return; }
  // bolhinhas escapando da bolha da mochila: mais quando ele nada rápido
  const v = Math.hypot(sapo.vx, sapo.vz); bolhaT -= dt * (0.5 + v);
  if (bolhaT <= 0) {
    bolhaT = 0.22 + Math.random() * 0.3; sapo.mochila.bolha.getWorldPosition(_bol);
    const a = Math.random() * 6.28, r = 0.2;
    efx.emitir({ x: _bol.x + Math.cos(a) * r - sapo.vx * 0.05, y: _bol.y + 0.02 + Math.random() * 0.12, z: _bol.z + Math.sin(a) * r - sapo.vz * 0.05, vx: Math.cos(a) * 0.12 - sapo.vx * 0.12, vy: 0.22 + Math.random() * 0.2, vz: Math.sin(a) * 0.12 - sapo.vz * 0.12, grav: -0.12, vida: 0.8 + Math.random() * 0.7, cores: [7, 7, 12], tam: Math.random() < 0.35 ? 5 : Math.random() < 0.6 ? 4 : 2 });
  }
}
function passo(dt) {
  atualizarOndas(dt);
  est.t += dt;
  const e = controle.ler();
  const fy = e.y, fx = e.x, yv = cam.yaw + (cam.lado ?? 0), sy = Math.sin(yv), cy = Math.cos(yv);
  const dx = cy * fx - sy * fy, dz = -sy * fx - cy * fy;   // direita da câmera * x + frente da câmera * y
  const d = Math.hypot(dx, dz) || 1;
  const dirX = dx / d, dirZ = dz / d;
  for (const t of controle.toques.splice(0)) { if (t.solta) { if (t.tecla === 'pulo') soltouPulo = true; if (t.tecla === 'canto' && sopro.apertado) soltarNota(); if (t.tecla === 'carta') soltarCarta(); continue; } if (t.tecla === 'carta') mirarCarta(); if (t.tecla === 'canto') { if (est.zona === 'pantano' || podeSoprarAqui() || (est.zona === 'serra' || aereo())) apertarNota(); else cantar(); } if (t.tecla === 'lingua') lingua(); if (t.tecla === 'pulo') apertouPulo = true; }
  const dirPulo = () => (e.f > 0.05 ? [dirX, dirZ, e.f] : [Math.sin(sapo.rumo), Math.cos(sapo.rumo), 0.3]);
  if (est.zona !== 'patio' || !est.dentro) divertido.sempre(dt);
  if (banho.agora) { if (apertouPulo && !est.titulo) banho.sair(); sapo.carga = null; }
  else if (divertido.agora()) { if (divertido.pesca.agora) { if (apertouPulo) divertido.pesca.apertar(); if (soltouPulo) divertido.pesca.soltar(); } else if (apertouPulo) divertido.rede.sair(); sapo.carga = null; }
  else if (!est.titulo) {
    // andar é com o joystick (pulinhos contínuos); o botão: toque = pulo alto, segurar e soltar = mega pulo
    if (aereo()) { if (apertouPulo) mapaAereo().segurar(true); if (soltouPulo) mapaAereo().segurar(false); }
    if (apertouPulo && gancho()?.ativo) { if (gancho().saltar(sapo, dedoAgora) && gancho().ativo) lacar(); }   // pendurado na argola: salta
    else if (apertouPulo && !arremesso()?.mirando) sapo.segurar();
    if (soltouPulo) sapo.soltar(...dirPulo());
  } else if (soltouPulo) sapo.carga = null;
  apertouPulo = false; soltouPulo = false;
  // fome: cai devagar (cheio → vazio em ~10 min); com fome os pulos encurtam, mas nada de ruim acontece além disso
  if (!est.titulo && est.zona !== 'serra' && !aereo()) est.fome = Math.max(0, est.fome - dt * 100 / 600 * (1 - 0.2 * est.up.barriga) * (buffAtivo('SOPA') ? 0 : 1));
  // corações voltam sozinhos devagar com a barriga cheia
  if (!est.titulo && est.vida < vidaMax() && est.fome > 40) { est.vidaT2 = (est.vidaT2 ?? 0) + dt; if (est.vidaT2 > 45) { est.vidaT2 = 0; est.vida++; } } else est.vidaT2 = 0;
  sapo.fomeFator = est.fome < 25 ? 0.72 : 1;
  const noCapim = (est.zona === 'patio' ? patio.capinzais : mundo.capinzais).some((c) => Math.hypot(c.x - sapo.x, c.z - sapo.z) < c.r);
  sapo.capimFator = noCapim ? 0.82 : 1;
  if (noCapim && sapo.estado === 'chao' && e.f > 0.2 && Math.random() < dt * 9) efx.emitir({ x: sapo.x + (Math.random() - 0.5) * 0.7, y: sapo.y + 0.4 + Math.random() * 0.4, z: sapo.z + (Math.random() - 0.5) * 0.7, vx: (Math.random() - 0.3) * 1.2, vy: 0.9 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 1.2, grav: 1.8, vida: 1.1, cores: [11, 11, 3], tam: Math.random() < 0.4 ? 2 : 1 });   // farelo de folha
  sapo.rolaSozinho = opc.rolar; sapo.limiteQueda = est.fase === 'tutorial' && est.tut.iniciado ? TUT[est.tut.passo]?.queda : doAlto()?.macio(sapo) || aereo() ? 99 : undefined;
  if (!est.titulo) est.relogio += dt;
  aplicarBuffs();
  const parado = est.painel || est.cozinha, entrada = parado ? { x: 0, z: 0, f: 0 } : { x: dirX * e.f, z: dirZ * e.f, f: e.f };
  // dica da casa, uma vez, assim que o treino acaba
  if (!est.vistos.casaDica && est.fase !== 'tutorial' && (est.tutFeito ?? 0) >= 2 && !est.falas.length && !est.trans && !est.titulo) {
    est.vistos.casaDica = true; salvar();
    falar(['CHEFE DO CORREIO: AH, QUASE ESQUECI! AQUELA CASINHA REDONDA DE PORTA VERDE, AQUI DO LADO DO CORREIO, É SUA.', 'CHEFE DO CORREIO: COM AS MOEDAS DAS ENTREGAS, COMPRE MÓVEIS NO CATÁLOGO: ELE FICA NA SUA BOLSA, LÁ EM CIMA. E INGREDIENTES NA HORTA DO SEU TATU!']);
  }
  if (NINHO && !aereo()) passoEspeciais(dt); noturno?.passo(dt, cenaAtual());
  if (est.dentro) passoCasa(dt, entrada);
  else if (est.zona === 'bosque') passoBosque(dt, entrada);
  else if (est.zona === 'pantano') passoPantano(dt, entrada);
  else if (est.zona === 'serra') passoSerra(dt, entrada);
  else if (est.zona === 'lago') passoLago(dt, entrada);
  else if (NINHO && est.zona === 'ninho') passoNinho(dt, entrada);
  else if (est.zona === 'patio') passoPatio(dt, entrada, noCapim);
  else {
  if (divertido.agora()) { if (sopro.apertado) soltarNota(true); divertido.passo(dt, entrada); } else if (retorno.voando()) retorno.guiar(dt); else if (alto.gancho.ativo) alto.gancho.guiar(dt, sapo, entrada, est.falas.length > 0); else sapo.atualizar(dt, alto.arremesso.mirando ? { x: 0, z: 0, f: 0 } : sopro.apertado || sopro.solta > 0 || sopro.boca ? passoNota(dt, entrada) : entrada, { agua: ag, cogumelos: mundo.cogumelos, lirios: mundo.lirios, col: mundo.col });
  insetos.atualizar(est.t, dt, sapo); Object.assign(dedoAgora, entrada); atualizarLingua(dt); passoAlto(dt); historia(); misterios();
  eventos.passo(dt, !est.falas.length && !est.trans && !est.painel);
  moradores.falando = quemFala();
  entregas.atualizar(dt, sapo, camera); est.baloes = moradores.atualizar(est.t, dt, sapo, est.fase, est.falas.length > 0 || est.titulo);
  for (const b of est.baloes) if (b.novo) som.resmungo(b.quem, b.texto);
  for (let r = 0; r < 4; r++) {
    est.chuva[r] = Math.max(0, est.chuva[r] - dt);
    ag.chuva[r] = est.chuva[r] > 2 ? (est.final ? 0.006 : 0.012) : 0;
    uniformes.vida.value[r] += (est.vidaAlvo[r] - uniformes.vida.value[r]) * (1 - Math.exp(-dt * (est.chuva[r] > 0 ? 0.25 : 0.6)));
  }
  ag.passo(dt / 2); ag.passo(dt / 2);
  mundo.atualizarLirios(ag, dt);
  mundo.marcos.atualizar(est.t); descobrir();
  const evVila = []; vila.atualizar(est.t, dt, sapo, ag, evVila); eventosVila(evVila);
  // fumacinha das chaminés e estrelinhas da tontura
  if (Math.random() < dt * 3) for (const f of [...vila.fumacas, ...mundo.marcos.fumacas]) efx.emitir({ x: f.x, y: f.y, z: f.z, vx: 0.15, vy: 0.5, vz: 0.05, grav: -0.1, vida: 2.4, cores: [6, 6, 13], tam: 2 });
  if (sapo.tonto > 0 && Math.random() < dt * 10) { const a = est.t * 6; efx.emitir({ x: sapo.x + Math.cos(a) * 0.35, y: sapo.y + 0.75, z: sapo.z + Math.sin(a) * 0.35, vx: -Math.sin(a) * 0.8, vy: 0.1, vz: Math.cos(a) * 0.8, grav: 0, vida: 0.5, cores: [10, 7], tam: 1 }); }
  const evObj = [];
  objetos.atualizar(dt, sapo, evObj);
  if (evObj.length) som.toque();
  eventosDoSapo(noCapim);
  // gotas
  for (const g of mundo.gotas) if (!g.pega && g.aberta && Math.hypot(g.x - sapo.x, g.z - sapo.z) < 0.9 && Math.abs(g.y - (sapo.y + 0.4)) < 1.0) {
    g.pega = true; est.gotas++; som.gota(); vibrar(12); salvar(); avisar(`GOTA ${est.gotas}/${mundo.gotas.length}`, 1.2);
    for (let k = 0; k < 12; k++) { const a = k * 0.52; efx.emitir({ x: g.x, y: g.y, z: g.z, vx: Math.cos(a) * 1.5, vy: 1.5, vz: Math.sin(a) * 1.5, grav: 4, vida: 0.7, cores: [7, 12, 12], tam: 1 }); }
  }
  // presente do topo
  if (!est.chapeus.includes('coroa') && Math.hypot(PRESENTE_COROA.x - sapo.x, PRESENTE_COROA.z - sapo.z) < 1.3 && sapo.y > altura(PRESENTE_COROA.x, PRESENTE_COROA.z) - 0.5) {
    est.chapeus.push('coroa'); mundo.presente.visible = false; sapo.vestir('coroa'); som.presente(); vibrar([30, 50, 30]); salvar();
    falar(['DENTRO DO PRESENTE TINHA UMA COROA. VIVA O REI SAPO!']);
  }
  // entregas
  for (const c of CASAS) if (!c.entregue && Math.hypot(c.caixa.x - sapo.x, c.caixa.z - sapo.z) < 1.9 && !recusou(c)) entregar(c);
  // cartas do dia
  for (let i = est.cartasDia.length - 1; i >= 0; i--) { const c = CASAS.find((q) => q.id === est.cartasDia[i].id); if (c && !est.falas.length && Math.hypot(c.caixa.x - sapo.x, c.caixa.z - sapo.z) < 1.9 && !recusou(c)) entregarDoDia(c, i); }
  }
  vizinhos.passo(dt); tesouros.passo(dt); retorno.passo(dt); pistas.passo(dt); trofeus.passo(dt); est.acoes = acoesDoLugar();
  // balão do coaxo em cima do sapo (some sozinho)
  if (est.ribbit && est.t - est.ribbit.t < 1.1 && !est.dentro) est.baloes = [...(est.baloes ?? []), { x: sapo.x, y: sapo.y + 1.15 + Math.min(0.25, (est.t - est.ribbit.t) * 0.6), z: sapo.z, texto: est.ribbit.txt, coaxo: true, idade: est.t - est.ribbit.t }];
  if (est.maniaTxt && !est.dentro) est.baloes = [...(est.baloes ?? []), { x: sapo.x, y: sapo.y + 1.35, z: sapo.z, texto: est.maniaTxt, coaxo: true, idade: 1 }];
  if (est.falas.length && est.cartao && !est.falaTexto) est.falaAbriu = est.t;   // a caixa vazia também espera, e abre com a animação dela
  if (est.falas.length && !est.cartao) {   // com o cartão do capítulo na tela, ninguém fala por baixo dele
    const linha = est.falas[0], m = linha.match(/^([^:]{3,20}):\s*(.*)$/), quem = m ? m[1] : null, voz = VOZES[quem], texto = tr(m ? m[2] : linha);   // no inglês, a fala digitada (e a melodia da voz) já é a traduzida
    const ritmo = (voz?.ritmo ?? 34) * [0.6, 1, 1.7][opc.texto], antes = Math.floor(est.falaT * ritmo);
    est.falaT += dt;
    const agora = Math.min(Math.floor(est.falaT * ritmo), texto.length);
    // uma voz por palavra, com a melodia da frase em que ela está (cai no ponto, sobe na pergunta)
    for (let i = antes; i < Math.min(agora, texto.length); i++) {
      if (texto[i] === ' ' || (i && texto[i - 1] !== ' ') || !voz) continue;
      const ini = Math.max(texto.lastIndexOf('. ', i), texto.lastIndexOf('! ', i), texto.lastIndexOf('? ', i)) + 1, r = texto.slice(i).search(/[.!?]/), fim = r < 0 ? texto.length : i + r, w = texto.indexOf(' ', i);
      som.palavra(quem, (i - ini) / Math.max(1, fim - ini), texto[fim] ?? '.', (w < 0 ? texto.length : w) - i > 5);
    }
    est.falaQuem = quem; est.falaTexto = texto.slice(0, agora);
    // depois de dar tempo de ler, a fala passa sozinha (um toque continua adiantando): nunca fica presa na tela
    if (agora >= texto.length) { est.falaLida = (est.falaLida ?? 0) + dt; if (est.falaLida > (2.4 + texto.length * 0.05) * [1.4, 1, 0.8][opc.texto]) { est.falas.shift(); est.falaT = 0; est.falaTexto = ''; est.falaLida = 0; } }
    else est.falaLida = 0;
  }
  if (est.avisoT > 0 && !est.titulo) { est.avisoT -= dt; if (est.avisoT <= 0) est.aviso = null; }
  part.atualizar(dt); if (est.titulo) autorizarTeleporte(); passoCastigo(dt); vigia.passo(dt, oQueLeva());   // por último: o sapo já está onde este passo o deixou
}

// ── o que a interface desenha em volta do sapo: a linha do pulo (com o alvo) e o lugar da barra de fôlego ──
const _pt = new THREE.Vector3();
function naTela(x, y, z) { _pt.set(x, y, z).project(camera); return _pt.z > 1 ? null : { x: (_pt.x * 0.5 + 0.5) * tela.larg, y: (0.5 - _pt.y * 0.5) * tela.alt }; }
function travessia() {
  if (est.titulo || est.dentro || !sapo) return { previa: null, sapo: null };
  const arr = arremesso()?.linha(sapo) ?? null; if (arr) return { sapo: null, previa: { pts: arr.pts.map((p) => naTela(p.x, p.y, p.z)).filter(Boolean), fim: naTela(arr.fim.x, arr.fim.y, arr.fim.z), parede: true, pode: true, cor: arr.certo ? 11 : 7 } };
  const eco = est.zona === 'serra' && sapo.sopro !== null ? serra.mira(sapo, alcanceSopro()) : null, q = eco ?? sapo.previa, m = sapo.marcha;
  return { sapo: naTela(m.x, m.y + 0.45, m.z), previa: q ? { pts: q.pts.map((p) => naTela(p.x, p.y + 0.3, p.z)).filter(Boolean), fim: naTela(q.fim.x - (q.parede ? q.fim.nx * 0.3 : 0), q.fim.y + (q.parede ? 0.35 : 0.05), q.fim.z - (q.parede ? q.fim.nz * 0.3 : 0)), parede: !!q.parede, pode: q.pode } : null };
}
// ── câmera em terceira pessoa ──
const _camP = new THREE.Vector3(), _camQ = new THREE.Vector3(), _camR = new THREE.Vector3(), _camD = new THREE.Vector3(), _camE = new THREE.Vector3();   // reaproveitados: nada de vetor novo a cada quadro
// a câmera nunca chega a menos de CAM_MIN metros do sapo; CAM_SOBE: quanto ela tenta subir quando algo grande tapa
const CAM_MIN = 2.9, CAM_TOPO = 1.36, _mira = new THREE.Vector3();
const CAM_SOBE = [0.18, 0.34, 0.5, 0.66, 0.84, 1.1], CAM_DESCE = [-0.2, -0.4, -0.6, -0.8, -1], CAM_OCO = [0, 0.2, 0.4, 0.6, 0.8];   // (debaixo de uma copa ela desce, em vez de entrar nas folhas)
function atualizarCamera(dt) {
  if (aereo()) { const q = capAereo().camera(); if (q) { camera.position.set(...q.de); camera.lookAt(...q.para); mapaAereo().ceu.position.copy(camera.position); controle.giro = 0; return; } }   // o palco da chuva de envelopes
  { const k = 1 - Math.exp(-dt * 26), g = controle.giro * k; cam.yaw += g; controle.giroTotal = (controle.giroTotal ?? 0) + Math.abs(g); controle.giro = Math.abs(controle.giro) < 1e-4 ? 0 : controle.giro - g; }   // o dedo anda aos trancos de pixel: a câmera alisa sem atrasar
  // no mais baixo (e no mais alto) a câmera só para: o sapo nunca sai da tela
  if (controle.inclina) { const g = Math.abs(controle.inclina) < 1e-4 ? controle.inclina : controle.inclina * (1 - Math.exp(-dt * 26)); cam.pitch = THREE.MathUtils.clamp(cam.pitch + g, Math.min(0.08, cam.pitch), 1.1); controle.inclina -= g; }
  // dedo na tela (mesmo parado) = quem manda é o jogador; semDedo = há quantos segundos ele soltou
  if (controle.cam) controle.ultimoGiro = performance.now();
  const semDedo = (performance.now() - (controle.ultimoGiro ?? -1e9)) / 1000;
  if (controle.teclas.has('ge')) cam.yaw += dt * 2; if (controle.teclas.has('gd')) cam.yaw -= dt * 2;   // Q olha para a esquerda e E para a direita, como o arrasto do mouse e do dedo
  // só se alinha atrás do sapo quando ele vai para o fundo da tela. Vindo para a câmera ou de lado ela fica quieta: antes ela corria
  // para trás dele enquanto ele corria para ela, e os dois davam voltas sem sair do lugar
  const dedo = controle.ler(), paraLa = dedo.f > 0.1 ? THREE.MathUtils.smoothstep(dedo.y / dedo.f, 0.25, 0.9) : 0, mexendo = paraLa > 0, D3 = divertido.agora();
  // a velocidade que a câmera enxerga é a média: o vai e vem dos pulinhos não puxa a imagem
  const velS = cam.vel = (cam.vel ?? 0) + (Math.hypot(...velDoSapo()) - (cam.vel ?? 0)) * (1 - Math.exp(-dt * 3));
  if (sapo.sopro !== null || sopro.solta > 0) controle.ultimoGiro = Math.max(controle.ultimoGiro ?? 0, performance.now() - 400);   // mirando o sopro para trás, a câmera não roda junto
  // pulando de pedra em pedra: a câmera fica de lado para o vão (as duas pedras e o alvo aparecem) e acompanha a subida
  const par = sapo.guiado && !sapo.guiado.emCima ? sapo.guiado : sapo.grudado && sapo.previa?.parede ? sapo.grudado : null; cam.vao = Math.max(0, (cam.vao ?? 0) - dt); if (par) { cam.vao = 0.5; cam.vaoA = Math.atan2(par.nx, par.nz); }
  const noVao = cam.vao > 0 && sapo.estado === 'ar';
  if (noVao && semDedo > 1.5) {
    const v = (a) => Math.atan2(Math.sin(a), Math.cos(a)), a = v(cam.vaoA + Math.PI / 2 - cam.yaw), b = v(cam.vaoA - Math.PI / 2 - cam.yaw), d = Math.abs(a) < Math.abs(b) ? a : b, falta = Math.sign(d) * Math.max(0, Math.abs(d) - 0.6); cam.yaw += THREE.MathUtils.clamp(falta * 2.4, -1.4, 1.4) * dt;   // só o bastante para ver as duas pedras
  }
  // ela só acompanha: devagar, no máximo 32 graus por segundo, e com folga (curvinha não mexe na câmera)
  if (cam.segue !== false && !noVao && mexendo && semDedo > 2.2) {
    let d = (sapo.rumo + Math.PI) - cam.yaw - (cam.lado ?? 0); d = Math.atan2(Math.sin(d), Math.cos(d));
    d = Math.sign(d) * Math.max(0, Math.abs(d) - 0.12); d = THREE.MathUtils.clamp(d * 0.75 * Math.min(1, velS * 0.5), -0.55, 0.55) * paraLa * Math.min(1, (semDedo - 2.2) / 1.2); cam.yaw += d * dt;
  }
  // na rede ela olha de lado; pescando, fica atrás do ombro e enquadra a boia; com o peixe na mão, chega perto
  const pes = divertido.pesca.agora, red = divertido.rede.agora;
  const mirando = arremesso()?.olhar(sapo) ?? null;
  if (mirando) cam.antes ??= cam.pitch; else if (cam.antes !== undefined) { cam.pitch += (cam.antes - cam.pitch) * (1 - Math.exp(-dt * 3)); if (controle.inclina && cam.pitch >= 0.08 || !arremesso() || Math.abs(cam.antes - cam.pitch) < 0.004) cam.antes = undefined; }   // depois do arremesso, a altura que o jogador tinha escolhido
  const olha = est.zona === 'pantano' && !est.livre ? cap3.olhar() : est.zona === 'serra' ? mirando ?? serra.olhar(sapo) : aereo() ? mirando ?? capAereo().olhar() : mirando;   // o espirro do Tio Cururu
  { const al = olha?.rumo ?? null; if (al !== null) { const d = Math.atan2(Math.sin(al - cam.yaw), Math.cos(al - cam.yaw)); cam.yaw += d * (1 - Math.exp(-dt * 3.4)); cam.pitch += ((olha.pitch ?? 0.3) - cam.pitch) * (1 - Math.exp(-dt * (mirando ? 5.5 : 3))); controle.ultimoGiro = performance.now(); } }
  if (D3) { let al = pes ? (pes.fase === 'mostra' ? null : pes.giro + Math.PI + 0.42) : !red || red.fase === 'veste' || red.fase === 'sai' || !red.rede ? null : red.rede.rumo + Math.PI / 2; if (al !== null) { let d = Math.atan2(Math.sin(al - cam.yaw), Math.cos(al - cam.yaw)); if (red && Math.abs(d) > Math.PI / 2) d -= Math.sign(d) * Math.PI; cam.yaw += d * (1 - Math.exp(-dt * 2.4)); } cam.pitch += ((pes ? 0.44 : 0.5) - cam.pitch) * (1 - Math.exp(-dt * 2)); }
  // segue o sapo de lado com folga e na altura do chão dele (só um pouco do pulo), para a tela não sacudir a cada pulinho
  const subiu = Math.max(0, sapo.marcha.y - sapo.chaoY), caindoAlto = sapo.perigo || retorno.voando() || sapo.estado === 'ar' && sapo.rola > 0 || (est.zona === 'serra' && !!serra.trilho) || sapo.limiteQueda === 99 && sapo.estado === 'ar' && sapo.vy < -4, ay = NINHO && naSerraSubindo() ? sapo.marcha.y + 0.75 + sapo.vy * 0.22 : gancho() && (gancho().ativo || sapo.guiado?.argola) ? sapo.marcha.y + 0.85 : noVao || sapo.grudado || caindoAlto ? sapo.marcha.y + 0.55 : sapo.chaoY + 0.55 + Math.min(1.5, subiu) * 0.25 + (est.zona === 'serra' ? Math.max(0, subiu - 1.5) * 0.9 : Math.max(0, Math.min(4, subiu) - 1.5) * 0.45) + (gancho()?.mirada && sapo.estado !== 'ar' ? 0.6 : 0) + (mirando?.ergue ?? 0);   // pulo grande: acompanha a altura
  const naNuvem = aereo(), noAr = naNuvem ? mapaAereo() : null, voando = naNuvem && (noAr.aberta || !!noAr.volta), ayN = naNuvem ? Math.max(noAr.tetoDoMar.superficie() + 1.2, voando ? sapo.marcha.y + 0.75 + (noAr.volta ? sapo.vy * 0.14 : 0) : noAr.base + 0.55 + Math.max(0, sapo.marcha.y - noAr.base) * (sapo.estado === 'ar' ? 0.45 : 0)) : 0;   // no Ninho não há chão embaixo: a altura é a do voo ou a do último lugar pisado
  // olha um pouco à frente de onde o sapo vai, e acompanha mais firme quanto mais rápido ele anda
  cam.frente = cam.frente ?? new THREE.Vector2();
  const boia = pes && pes.fase !== 'mostra', fx = olha ? (olha.x - sapo.x) * (olha.k ?? 0.5) : boia ? (pes.bx - sapo.x) * 0.4 : velDoSapo()[0] * 0.35, fz = olha ? (olha.z - sapo.z) * (olha.k ?? 0.5) : boia ? (pes.bz - sapo.z) * 0.4 : velDoSapo()[1] * 0.35;
  cam.frente.x += (fx - cam.frente.x) * (1 - Math.exp(-dt * 2.5)); cam.frente.y += (fz - cam.frente.y) * (1 - Math.exp(-dt * 2.5));
  const kxz = 1 - Math.exp(-dt * (5 + Math.min(5, velS * 1.2)));
  const naSerra = est.zona === 'serra';
  cam.alvo.x += (sapo.marcha.x + cam.frente.x - cam.alvo.x) * kxz; cam.alvo.z += (sapo.marcha.z + cam.frente.y - cam.alvo.z) * kxz;
  if (naNuvem) {   // altura com mola: sobe no vento e desce planando sem tranco nenhum
    const h = Math.min(dt, 0.05), w = (voando ? 6 : 5) + Math.min(9, Math.max(0, Math.abs(sapo.marcha.y + 0.5 - cam.alvo.y) - 1.4) * (mapaAereo().volta ? 1.5 : 5)); if (Math.abs(ayN - cam.alvo.y) > 12) { cam.alvo.y = ayN; cam.alvoV = 0; } cam.alvoV = (cam.alvoV ?? 0) + ((ayN - cam.alvo.y) * w * w - 2 * w * (cam.alvoV ?? 0)) * h; cam.alvo.y += cam.alvoV * h; cam.voo = (cam.voo ?? 0) + ((voando ? 1 : 0) - (cam.voo ?? 0)) * (1 - Math.exp(-dt * (voando ? 1.6 : 1.1)));
  }
  // no chão a mira sobe e desce com mola (sem quina: o chão muda a cada pulinho) e aperta conforme o sapo se afasta dela, em vez de bater
  // num limite. Olhando à frente ladeira acima, o ponto da mira pode cair dentro do morro: ele volta para o sapo aos poucos, nunca de uma vez.
  // Isto valia só na Serra: nos outros mapas a mira entrava no morro, a câmera se achava tapada e grudava no sapo em toda subida
  let mira = cam.alvo;
  if (!naNuvem) {
    if (Math.hypot(cam.alvo.x - sapo.marcha.x, cam.alvo.z - sapo.marcha.z) > 5) { cam.alvo.set(sapo.marcha.x, ay, sapo.marcha.z); cam.alvoV = 0; }   // foi levado para longe de uma vez: a câmera já aparece lá
    const m = sapo.marcha, h = Math.min(dt, 0.05), longe = Math.max(0, m.y + 0.1 - cam.alvo.y, cam.alvo.y - m.y - 1.3), w = (caindoAlto ? 11 : 5.5) + Math.min(14, longe * 12); if (Math.abs(ay - cam.alvo.y) > 6) { cam.alvo.y = ay; cam.alvoV = 0; }
    cam.alvoV = (cam.alvoV ?? 0) + ((ay - cam.alvo.y) * w * w - 2 * w * (cam.alvoV ?? 0)) * h; cam.alvo.y += cam.alvoV * h;
    const falta = altura(cam.alvo.x, cam.alvo.z) + 0.3 - cam.alvo.y, volta = THREE.MathUtils.smoothstep(falta, -0.25, 0.7); cam.volta = (cam.volta ?? 0) + (volta - (cam.volta ?? 0)) * (1 - Math.exp(-dt * (volta > (cam.volta ?? 0) ? 9 : 2)));
    mira = _mira.copy(cam.alvo); mira.x -= cam.frente.x * cam.volta; mira.z -= cam.frente.y * cam.volta;   // só o que ela olha à frente: sem os trancos do pulinho
  }
  cam.afasta = (cam.afasta ?? 0) + (Math.min(0.7, velS * 0.15) + Math.min(1.2, subiu * 0.3) + (noVao ? 0.8 : 0) - (cam.afasta ?? 0)) * (1 - Math.exp(-dt * 1.5));   // e se afasta um pouco no alto
  let dist = banho.agora ? CAM_MIN : olha ? olha.dist ?? 3.3 : red ? 3.6 : pes ? (pes.fase === 'mostra' ? 3.1 : 4.2) : cam.dist + cam.afasta + (naNuvem ? 1.7 * cam.voo : 0);
  // dentro de um tronco oco ela fica dentro também: chega perto e olha de cima, em vez de sair pela casca
  const oco = est.zona === 'vale' ? mundo.marcos.ocos.find((o) => o.dentro(sapo.marcha.x, sapo.marcha.y + 0.4, sapo.marcha.z)) ?? null : null; if (oco) oco.centra(mira);
  const calc = (dd, pt) => _camP.set(mira.x + Math.sin(cam.yaw) * Math.cos(pt) * dd, mira.y + Math.sin(pt) * dd, mira.z + Math.cos(cam.yaw) * Math.cos(pt) * dd);
  // quantos dos 14 trechos entre o sapo e a câmera estão livres. grosso = só o que não dá para atravessar com a vista: chão, casa e
  // rocha grande. Tronco e moita NÃO mexem na câmera: abrem um buraco pontilhado e ela segue onde o jogador deixou (toco é baixo: nem isso)
  const N = 14, q = _camQ, col = colAtual(), livres = (pp, grosso, de = mira) => {
    for (let k = 1; k <= N; k++) {
      q.lerpVectors(de, pp, k / N);
      if (oco && !oco.cabe(q.x, q.y, q.z)) return k - 1;
      if (altura(q.x, q.z) + 0.3 > q.y || col.bate(q.x, q.z, 0.3, q.y - (grosso ? 0.35 : 0.75), 0.3, grosso ? 0.7 : 1.1, grosso ? 0.95 : 0.12, true) || col.folhagem(q.x, q.y, q.z) || (naSerra && serra.laje(q.x, q.y, q.z))) return k - 1;
    }
    return N;
  };
  // tapou de verdade? Primeiro ela chega mais perto na mesma linha (nunca a menos de CAM_MIN); não bastou, sobe. NUNCA vai para o lado:
  // o lado é do jogador, e é ele que diz para onde o analógico aponta.
  // No labirinto de pedras do Pântano ela já fica alta e olha por cima das rochas
  const alta = est.zona === 'pantano' ? pantano.altoDaCamera(sapo) * Math.max(0, 0.98 - cam.pitch) : 0;
  const perto = Math.min(dist, CAM_MIN), pitch = (s) => Math.max(cam.antes !== undefined ? Math.min(0.08, cam.pitch) : 0.08, Math.min(CAM_TOPO, cam.pitch + s)), testa = (s, dd) => livres(calc(dd, pitch(s)), true);
  let sobe = alta, tapado = 0; const livre = testa(alta, dist);
  // coisa que só passa na frente não mexe na câmera (o pontilhado já resolve); e ela espera um instante antes de voltar
  cam.preso = livre < N ? Math.min(0.5, (cam.preso ?? 0) + dt) : Math.max(0, (cam.preso ?? 0) - dt);
  if (oco && livre < N) { let m = -1; for (const a of CAM_OCO) { const l = testa(a, dist); if (l > m + 1) { m = l; sobe = a; } } dist = Math.max(1.3, dist * m / N); }
  else if (livre < N) {
    if (cam.preso < 0.16) { sobe = cam.sobeAlvo ?? alta; dist = Math.min(dist, cam.distAlvo ?? dist); tapado = 1; }
    else if (dist * livre / N >= perto) dist = dist * livre / N;
    else {
      let achou = false, melhor = 0; const cheia = dist, folhas = col.folhagem(q.x, q.y, q.z);   // q parou no que tapou
      busca: for (const dd of cheia > perto + 0.3 ? [cheia, perto] : [perto]) for (const a of folhas ? CAM_DESCE : CAM_SOBE) {
        const l = testa(alta + a, dd); if (l === N) { sobe = alta + a; dist = dd; achou = true; break busca; }
        if (dd === perto && l > melhor) { melhor = l; sobe = alta + a; }
      }
      if (!achou) { dist = perto; tapado = 1; }
    }
  } else if (cam.preso > 0.05 && cam.sobeAlvo !== undefined) { sobe = Math.max(alta, cam.sobeAlvo); dist = Math.min(dist, cam.distAlvo); }
  cam.sobeAlvo = sobe; cam.distAlvo = dist;
  if (naSerra || naNuvem) { const v = cam.sobe ?? 0, w = Math.abs(sobe) > Math.abs(v) ? 6 : 2.6, h = Math.min(dt, 0.05); cam.sobeV = (cam.sobeV ?? 0) + ((sobe - v) * w * w - 2 * w * (cam.sobeV ?? 0)) * h; cam.sobe = v + cam.sobeV * h; }   // na serra tudo o que a câmera faz sozinha é mola: começa e termina devagar
  else cam.sobe = (cam.sobe ?? 0) + THREE.MathUtils.clamp((sobe - (cam.sobe ?? 0)) * (1 - Math.exp(-dt * (Math.abs(sobe) > Math.abs(cam.sobe ?? 0) ? 5 : 1.5))), (sobe < 0 ? -1.5 : -0.9) * dt, 1.5 * dt);
  cam.lado = 0;
  // a distância muda suave (entra rápido quando algo tapa, volta devagar): a câmera não dá tranco
  cam.dAt = cam.dAt ?? dist;
  if (naSerra || naNuvem) { const w = dist < cam.dAt ? (naNuvem ? 5 : 9) : 2.6, h = Math.min(dt, 0.05); cam.dAtV = (cam.dAtV ?? 0) + ((dist - cam.dAt) * w * w - 2 * w * (cam.dAtV ?? 0)) * h; cam.dAt += cam.dAtV * h; }
  else cam.dAt += (dist - cam.dAt) * (1 - Math.exp(-dt * (dist < cam.dAt ? 7 : 1.8)));
  // tronco que só passa entre os dois se abre em pontilhado; mas ela não PARA dentro dele, nem colada na casca: desliza na mesma linha (nunca para o lado)
  // até a frente da madeira ou, quando fica mais perto, até logo atrás dela
  { const c = oco || naNuvem ? null : calc(cam.dAt, pitch(cam.sobe)), t = c && col.madeira(mira.x, mira.z, c.x, c.y, c.z), k = Math.cos(pitch(cam.sobe)), h = Math.min(dt, 0.05); let quer = 0;
    if (t) { const a = t[0] / k - cam.dAt, b = t[1] / k - cam.dAt, cabe = cam.dAt + a > 2; quer = b < 0.9 && (!cabe || b < -a - ((cam.foge ?? 0) < -0.05 ? 0.6 : 0)) ? b : cabe ? a : 0; quer *= t[2]; }
    cam.funde = THREE.MathUtils.damp(cam.funde ?? 0, t ? 0.7 : 0, t ? 22 : 6, h);   // cruzando a madeira, a janela em que o que está colado na lente some em pontilhado fica maior
    cam.foge ??= 0; cam.fogeV ??= 0; const w = quer ? 13 : 3.2; cam.fogeQ = quer + ((cam.fogeQ ?? 0) - quer) * Math.exp(-(quer ? 24 : 30) * h); cam.fogeV += ((cam.fogeQ - cam.foge) * w * w - 2 * w * cam.fogeV) * h; cam.foge += cam.fogeV * h; const giro = Math.abs(Math.sin((cam.yaw - (cam.yawF ?? cam.yaw)) / 2)); cam.yawF = cam.yaw; if (giro > 0.15) { cam.foge = cam.fogeQ = quer; cam.fogeV = 0; }   // virou de uma vez (mais de 17° num quadro): já nasce no lugar certo
    if (!quer && Math.abs(cam.foge) < 0.002) cam.foge = cam.fogeV = cam.fogeQ = 0; }
  const p = calc(cam.dAt + cam.foge, pitch(cam.sobe));
  // o que ficar entre a câmera e o sapo se abre em pontilhado (só enquanto tapa)
  if (!tapado && (livres(p) < N || livres(p, false, _camR.set(sapo.marcha.x, sapo.marcha.y + 0.3, sapo.marcha.z)) < N)) tapado = 1;
  uniformes.tapa.value += (tapado - uniformes.tapa.value) * (1 - Math.exp(-dt * (tapado ? 14 : 5))); if (uniformes.tapa.value < 0.02) uniformes.tapa.value = 0;
  // no Pedregal e na barraca do Cais ela sobe por cima como quem sobe uma ladeira: a altura que falta entra e sai aos poucos (mola amortecida: nem tranco, nem balanço), e a distância até o sapo não encolhe
  { const falta = est.zona === 'pantano' ? Math.max(0, col.rampa(p.x, p.z) - p.y) : 0; cam.rocha ??= 0; cam.rochaV ??= 0; const w = falta > cam.rocha ? 10 : 3.5, h = Math.min(dt, 0.05); if (falta || cam.rocha) { cam.rochaV += ((falta - cam.rocha) * w * w - 2 * w * cam.rochaV) * h; cam.rocha += cam.rochaV * h; if (cam.rocha < 0.002 && !falta) cam.rocha = cam.rochaV = 0; } p.y += Math.max(0, cam.rocha); }
  if (naSerra) {   // rocha entre ela e o sapo: a câmera encolhe para o lado dele, só o bastante para enxergá-lo
    const k = serra.encolhe(p, sapo.marcha), h = Math.min(dt, 0.05), w = k > (cam.puxa ?? 0) ? 13 : 3; cam.puxaV = (cam.puxaV ?? 0) + ((k - (cam.puxa ?? 0)) * w * w - 2 * w * (cam.puxaV ?? 0)) * h; cam.puxa = Math.min(0.9, Math.max(0, (cam.puxa ?? 0) + cam.puxaV * h)); if (cam.puxa > 0.005) { p.x += (sapo.marcha.x - p.x) * cam.puxa; p.z += (sapo.marcha.z - p.z) * cam.puxa; p.y = Math.max(p.y, sapo.marcha.y + 0.55 + CAM_MIN * cam.puxa); }
  }
  // o morro sob a câmera a levanta com mola, começando antes de encostar; o limite duro fica só para não entrar na terra
  // no Vale e no Bosque vale também para moita, pedra e toco: ela passa por cima em vez de entrar
  if (!naNuvem && est.zona !== 'pantano') { const f = naSerra ? Math.max(0, serra.piso4(p.x, p.z) + 0.85 - p.y) : oco ? 0 : Math.max(0, altura(p.x, p.z) + 0.75 - p.y, col.porCima(p.x, p.y, p.z) - p.y), w = f > (cam.ergue ?? 0) ? 12 : 4, h = Math.min(dt, 0.05); cam.ergueV = (cam.ergueV ?? 0) + ((f - (cam.ergue ?? 0)) * w * w - 2 * w * (cam.ergueV ?? 0)) * h; cam.ergue = Math.max(0, (cam.ergue ?? 0) + cam.ergueV * h); p.y += cam.ergue; }
  p.y = Math.max(p.y, altura(p.x, p.z) + 0.45, est.zona === 'bosque' ? -99 : est.zona === 'pantano' ? PANTANO.nivel + 0.5 : (est.zona === 'patio' ? patio.agua : naSerra ? serra.agua : naNuvem ? mapaAereo().tetoDoMar : ag).superficie(p.x, p.z) + 0.3);
  if (naSerra) { serra.desvia(p); const l = serra.limite(p, sapo, altura(p.x, p.z)); if (l?.max) p.y = Math.min(p.y, l.max); else if (l) p.y = Math.max(p.y, l.min); }
  if (oco) oco.segura(p);
  camera.position.copy(p);
  // puxada para cima do sapo, ela mira um pouco à frente: a borda de baixo da tela nunca olha para trás (era ali que a parede aparecia como uma faixa)
  if (naSerra && cam.puxa > 0.005) { const dx = mira.x - p.x, dz = mira.z - p.z, d = Math.hypot(dx, dz), falta = Math.max(0, (p.y - mira.y) * 0.5 - d) * Math.min(1, cam.puxa * 3); camera.lookAt(mira.x - Math.sin(cam.yaw) * falta, mira.y, mira.z - Math.cos(cam.yaw) * falta); } else camera.lookAt(mira);
  // conversa com o Deus Sapo: a câmera se afasta devagar e olha de baixo para cima, para ele caber inteiro na tela
  cam.deus = Math.max(0, Math.min(1, (cam.deus ?? 0) + (est.zona === 'vale' && !est.dentro && est.falas.length && Math.hypot(sapo.x - DEUS.x, sapo.z - DEUS.z) < 7 ? 1 : -1) * dt / 2.4));
  if (cam.deus > 0) {
    const k = cam.deus * cam.deus * (3 - 2 * cam.deus), r = deus.grupo.rotation.y, em = camera.aspect < 1 ? 13 : 9.4, x = DEUS.x + Math.sin(r - 0.1) * em, z = DEUS.z + Math.cos(r - 0.1) * em; _camD.copy(mira).lerp(_camE.set(DEUS.x, deus.y + (camera.aspect < 1 ? 2.2 : 3.1), DEUS.z), k);
    camera.position.lerp(_camE.set(x, Math.max(deus.y + 1.5, altura(x, z) + 0.7), z), k); camera.lookAt(_camD);
  }
  mundo.ceu.position.copy(camera.position); bosque.ceu.position.copy(camera.position); pantano?.ceu.position.copy(camera.position); serra?.ceu.position.copy(camera.position); if (NINHO) { ninho?.ceu.position.copy(camera.position); lago?.ceu.position.copy(camera.position); }
}

// ── laço ──
const _t1 = new THREE.Vector3(), _t2 = new THREE.Vector3(), FALA = /^([^:]{3,20}):\s*(.*)$/; let falaDe = null, falaSo = null;   // reaproveitados: nada novo na memória a cada quadro
/** a fala sem o nome de quem fala (a conta só é feita quando a fala troca) */
const semNome = (s) => { if (s !== falaDe) { falaDe = s; falaSo = tr(s.match(FALA)?.[2] ?? s); } return falaSo; };
let frios = null;   // programas da placa ainda sem o primeiro uso
/** o primeiro uso de cada programa custa alguns milésimos: na tela inicial, um por quadro; ao montar um mapa, todos, com a tela fechada */
const aquecer = () => { frios ??= [...renderer.info.programs]; try { frios.pop()?.getUniforms(); } catch {} };
async function aquecerMapa(cn) { try { renderer.compile(cn, camera); const L = [...renderer.info.programs]; for (let i = 0; i < L.length; i++) { L[i].getUniforms(); if (i % 12 === 11) await new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = ok; c.port2.postMessage(0); }); } } catch {} }
let montandoDesde = 0; const SEM_REDE = 'SEM INTERNET. TENTE DE NOVO';
/** o capítulo não chegou pela rede: a tela abre de novo onde ele estava, com o jogo inteiro no lugar */
function desistir(tr) { est.montando = null; ultimo = performance.now(); Object.assign(tr, { tipo: null, feito: true, dur: 1.2, t: 0.7, x: tela.larg / 2, y: tela.alt / 2 }); est.cartao = null; tr.desiste?.(); salvar(); avisar(SEM_REDE, 4); }
/** o que o cartão de capítulo mostra no ponto f da troca. anda: até onde o sapinho já foi na linha (com mapa para montar, ele espera por ele) */
const cartaoDe = (tr, f, aviso = null) => ({ f, t: tr.t + (tr.parou ?? 0), titulo: tr.titulo, sub: tr.sub, dica: aviso ?? tr.dica, cena: tr.cena, volta: tr.volta, anda: tr.preparo ? Math.max(0, (f - 0.2) / 0.3) * 0.2 : tr.comMapa ? (f > 0.5 ? 0.85 + Math.min(1, (f - 0.5) / 0.25) * 0.15 : 0.2 + 0.65 * (tr.f ?? 0)) : undefined });
let aguaVez = false, acum = 0, ultimo = performance.now(), fpsT = 0, fpsN = 0, fps = 0, pior = 0;
let ultimoDeDois = 0;
function quadro(agora) {
  vigia.relogio(agora); if (guarda?.travado) return;   // trapaça: o jogo para aqui (src/security)
  requestAnimationFrame(quadro);   // agenda primeiro: um erro num quadro não congela o jogo
  parceria?.passo(Math.min(0.25, (agora - ultimoDeDois) / 1000)); ultimoDeDois = agora;
  anuncios.tela(est.titulo && est.menu && est.jaComecou && !est.trans && !telaDoPasse && !guarda?.travado ? est.menu.nome : null); est.faixaAnuncio = anuncios.alto ? Math.ceil(anuncios.alto * tela.dpr / tela.fator) : 0;
  if (telaDoPasse && est.carregou) { ultimo = agora; acum = 0; return; }   // a tela do passe usa a placa de vídeo sozinha; o jogo espera parado
  if (graficos.perfil.teto && agora - ultimo < graficos.perfil.teto) return;   // BÁSICO em tela de 90 ou 120 Hz: menos quadros, menos calor
  const real = agora - ultimo, dt = Math.min(0.05, real / 1000); ultimo = agora; metrica.tempo(real, est.jaComecou && !est.titulo && !est.montando && !est.trans);   // só o tempo jogando, fora de menu, pausa e telas de compra
  if (est.carregou && !est.montando) vigiarQuadros(real);
  acum += dt;
  // passos do tamanho do quadro (no máximo 1/60 s): em tela de 90/120 Hz o sapo anda a cada quadro, sem degraus
  // mapa grande sendo montado: a tela fechada espera, sem física e sem desenho (os outros mapas estão fora da memória)
  if (est.montando) { acum = 0; montandoDesde ||= agora; const ha = (agora - montandoDesde) / 1000, tr = est.trans, m = est.montando;
    if (tr?.tipo === 'carta' && tr.comMapa) { tr.parou = ha; tr.f = Math.max(tr.f ?? 0, m.f); ui.cartao(cartaoDe(tr, 0.5, m.rot === SEM_SINAL ? m.rot : null)); }   // o cartão de capítulo fica, e o sapo anda conforme o mapa fica pronto
    else if (m.ja || ha > 0.35) ui.espera(m.f, m.rot, agora / 1000, tr ? ha - (m.ja && ha < 0.35 ? 0 : 0.35) : 9); renderer.clear(); return; } montandoDesde = 0;   // o que volta depressa da memória nem mostra a barra
  // queda perigosa: aviso na tela; no treino o tempo fica mais lento para dar tempo de tocar
  est.perigo = !!sapo?.perigo && !est.titulo && !est.dentro;
  // (depois de rolar algumas vezes o tempo quase não freia mais; e só freia a 3,5 m do chão ou mais: dali para baixo a queda volta ao normal)
  if (est.perigo && !est.perigoAntes) est.quedaT = Math.max(0.2, sapo.tempoQueda); est.perigoAntes = est.perigo;
  const alto = est.perigo && sapo.y - sapo.chaoY >= 3.5, freio = !alto || opc.rolar ? 1 : est.fase === 'tutorial' ? 0.28 : (est.vistos.rolou | 0) < 4 ? 0.42 : 0.72;
  const lento = est.lento = freio < 1 ? freio : Math.min(1, (est.lento ?? 1) + dt * 6);   // solta o tempo em suave, sem tranco
  const n = Math.ceil(acum / PASSO - 1e-6); for (let k = 0; k < n; k++) passo(acum / n * lento); acum = 0;
  // transição em andamento: no meio dela a cena troca
  let iris = null;
  if (est.trans) {
    const tr = est.trans; tr.t += dt; const f = tr.t / tr.dur, R0 = Math.hypot(tela.larg, tela.alt);
    const suave = (x) => x * x * (3 - 2 * x);
    if (tr.preparo && f >= 0.5) { const fazer = tr.preparo; tr.preparo = null; tr.comMapa = true; tr.t = tr.dur * 0.5; est.cartao = null; est.montando = { f: 0, rot: '' }; fazer().then(() => { est.montando = null; ultimo = performance.now(); }, (e) => { if (e?.semRede) { desistir(tr); return; } console.error(e); salvar(); location.reload(); }); return; }
    if (tr.tipo === 'carta') { if (!tr.feito && f >= 0.5) { tr.feito = true; tr.meio(); } est.cartao = f < 1 ? cartaoDe(tr, f) : null; if (f > 0.25 && !tr.carimbo) { tr.carimbo = true; som.quique(); vibrar(20); } }
    else if (!tr.feito && f >= 0.5) { tr.feito = true; tr.meio(); }
    const carta = tr.tipo === 'carta', fecha = carta ? 0.16 : 0.45, abre = carta ? 0.84 : 0.55, x0 = tr.x ?? tela.larg / 2, y0 = tr.y ?? tela.alt / 2;   // o mesmo círculo de faixa pontilhada em toda troca de tela, com cartão ou sem
    if (f < fecha) iris = { x: x0, y: y0, r: (R0 + 72) * (1 - suave(f / fecha)) - 72 };
    else if (f < abre) iris = { x: x0, y: y0, r: -72 };
    else {
      const q = _t1.set(sapo.x, sapo.y + 0.35, sapo.z).project(camera);
      iris = { x: (q.x * 0.5 + 0.5) * tela.larg, y: (0.5 - q.y * 0.5) * tela.alt, r: (R0 + 72) * suave(Math.min(1, (f - abre) / (1 - abre))) - 72 };
    }
    if (f >= 1) { est.trans = null; est.cartao = null; }
  }
  if (est.zona === 'vale') mundo.atualizar(est.t, dt, sapo); else uniformes.tempo.value = est.t;   // longe do Vale, as borboletas e as gotas de lá esperam: só o relógio dos desenhos anda
  if (est.zona === 'vale' && !est.dentro && (aguaVez = !aguaVez)) agua.atualizar();   // a malha da água, um quadro sim e outro não (a física dela segue em todos)
    // nas outras cenas a água do vale nem aparece nem anda
  if (est.dentro) cameraCasa(dt); else atualizarCamera(dt);
  const vAg = ag.velocidade(sapo.x, sapo.z), rio = est.dentro ? 0 : est.zona === 'serra' ? serra.queda.volume(sapo.x, sapo.y, sapo.z) : est.zona !== 'vale' ? 0 : Math.min(1, Math.hypot(vAg.x, vAg.z) * 0.5 + ag.profundidade(sapo.x, sapo.z));
  const naInicial = est.titulo && !est.jaComecou;
  atualizarCeu(dt, naInicial); noturno?.pintar(camera);
  { const a = clima.agora, fora = est.zona === 'vale' && !naInicial ? (est.dentro ? 0.45 : 1) : 0, cheia = Math.max(0, (a.pingos - 0.25) / 0.75);
    som.ambiente(fora * cheia, rio, est.dentro ? 0 : Math.max(sapo.chovendo > 0 ? 1 : 0, fora * Math.max(Math.min(1, a.pingos * 4) * (1 - cheia), clima.nome === 'pos' ? 0.35 : 0)), est.zona === 'pantano' ? 0.35 : est.zona === 'serra' ? 0.12 + 0.6 * Math.max(0, rio - 0.3) : est.dentro ? 0 : aereo() ? (est.zona === 'ninho' ? 0.2 : lago.firme === 'torre' && !sapo.nadando ? 0.16 : 0) + (mapaAereo().aberta ? 0.35 : 0) + (mapaAereo().noVento ? 0.35 : 0) : fora * a.vento, est.zona === 'lago' && !est.dentro ? lago.margem(sapo) : 0); }
  if (est.zona === 'bosque') atualizarNoite(dt);
  est.tMenu += dt; est.musT += dt;
  divertido.chapeu(dt); if (NINHO) { folhaChapeu.passo(dt); coroaReal.passo(dt); } cap3?.extras.passoFino();
  som.musica(naInicial ? 'menu' : est.dentro ? { ...som.cancao(est.vitrola), ganho: 0.85 } : est.zona === 'pantano' ? { trilha: 'pantano', vozes: est.livre ? est.pv.vozes : cap3.vozes() } : est.zona === 'bosque' || est.zona === 'serra' || est.zona === 'ninho' ? { trilha: est.zona, noite: false } : est.zona === 'lago' ? { trilha: cap6.trilha(), noite: false } : est.zona === 'patio' ? (sapo.nadando ? 4 : 1) : { trilha: clima.nome, noite: clima.ehNoite() });
  est.arremesso = arremessoTela(); ui.toque = controle.toque; ui.comCarta = !!est.arremesso; ui.comBolsa = podeBolsa(); est.bolsaNova = noCorreio() && (est.peixes.length > 0 || cartasLiberadas() && !est.cartasDia.length && restam(est) && est.relogio >= est.cartasProx);
  ui.comDecorar = est.dentro && !est.painel && !est.titulo;
  // o sapo fala mexendo o papo (o corpo pulsa a cada sílaba)
  const fal = est.falaQuem === 'CARTEIRO' && est.falas.length && est.falaTexto.length < (est.falas[0].length - 10);
  ui.comAmigo = !!parceria?.jogando() && !est.titulo && !est.painel && !est.trans;
  if (amigo) { const aqui = !!parceria?.perto() && !naInicial; amigo.passo(dt, aqui, aqui && Math.hypot(amigo.x - camera.position.x, amigo.z - camera.position.z) < uniformes.nevoaD.value.y + 4); } else if (parceria?.jogando() && est.jaComecou && !est.trans) chamarAmigo();
  sapo.corpo.scale.set(1, fal ? 1 + 0.05 * Math.abs(Math.sin(est.t * 22)) : 1, 1);
  if (!est.dentro && (est.zona === 'vale' || est.zona === 'patio')) (est.zona === 'vale' ? mundo : patio).taboas.atualizar(dt, sapo, efx.emitir, camera);
  if (!est.dentro) desenharMascara(dt); else uniformes.sombra.value.set(9999, 9999, 0.01, -99);
  const alvo = proximoAlvo();
  feixe.visible = !!alvo && opc.facil && !est.titulo && est.zona !== 'pantano';   // no Pântano a neblina cobre a luz: fica só a seta
  let alvoTela = null;
  if (alvo) {
    let piso = alvo.y; for (const [u, v] of PE_DA_LUZ) piso = Math.min(piso, sapo.pisoEm(alvo.x + u, alvo.z + v, alvo.y + 0.3));   // em volta também: em cima de poste ou de morador, ela desce até o chão
    const pe = alvo.y - piso > 6 ? alvo.y - 0.6 : piso;   // alvo solto no ar (arco, nuvem): a luz nasce logo abaixo dele
    feixe.position.set(alvo.x, pe, alvo.z); feixe.material.uniforms.perto.value = 1 - THREE.MathUtils.smoothstep(Math.hypot(alvo.x - sapo.x, alvo.z - sapo.z), 1.2, 4);
    const p = _t1.set(alvo.x, alvo.y + 1.5, alvo.z), pc = _t2.copy(p).applyMatrix4(camera.matrixWorldInverse);
    p.project(camera);
    let sx = (p.x * 0.5 + 0.5) * tela.larg, sy = (0.5 - p.y * 0.5) * tela.alt;
    if (pc.z <= 0 && sy < SETA_TOPO) {   // de perto, o ponto acima do alvo sai pelo alto da tela com o alvo ainda à vista: a cartinha desce até ele em vez de apontar para o céu
      const solo = altura(alvo.x, alvo.z); p.set(alvo.x, alvo.y - solo < 2.2 ? Math.min(solo, alvo.y) + 0.2 : alvo.y + 0.2, alvo.z).project(camera); const y = (0.5 - p.y * 0.5) * tela.alt; if (y >= SETA_TOPO) { sx = (p.x * 0.5 + 0.5) * tela.larg; sy = SETA_TOPO; }
    }
    if (pc.z > 0) { sx = tela.larg - sx; sy = tela.alt * 2; }   // atrás da câmera: aponta para baixo/lado certo
    alvoTela = { nome: alvo.nome, icone: alvo.icone, dist: Math.round(Math.hypot(alvo.x - sapo.x, alvo.z - sapo.z)), sx, sy };
  }
  // perto: o que ficar colado na lente (folha, tronco) some em pontilhado; só no jogo, não nos retratos nem no menu
  if (naInicial) { if (est.carregou && est.tMenu > 0.5) aquecer(); const f = uniformes.fantasia.value, d = uniformes.dorme.value, l = _t1.copy(uniformes.luz.value); uniformes.fantasia.value = 0; telaInicio.atualizar(dt); renderer.render(telaInicio.cena, telaInicio.camera); uniformes.fantasia.value = f; uniformes.dorme.value = d; uniformes.luz.value.copy(l); }   // o sapo do menu está de folga: sem roupa
   else { const cn = cenaAtual(); graficos.sombras.atualizar(cn, sapo.x, sapo.y, sapo.z, forcaDoSol()); graficos.comNevoa(!est.dentro && est.zona !== 'pantano', () => { if (cn === cena) { mundo.recorte.atualizar(camera, uniformes.nevoaD.value.y + 3); moradores?.detalhar(camera); } uniformes.perto.value = 1 + (cam.funde ?? 0); renderer.render(cn, camera); uniformes.perto.value = 0; if (cn === cena) mundo.recorte.desenhou(renderer.info.render.triangles); }); if (est.painel) renderizarPrevia(); if (pedeFoto) { const a = pedeFoto; pedeFoto = null; fotografar(a); } }
  if (!est.carregou) { est.carregou = true; conferirPasse(); ouvirCroac(); requestAnimationFrame(() => requestAnimationFrame(() => window.__carregando?.fim())); }   // o primeiro quadro é o mais pesado (sobe tudo para a placa): a tela de abertura só começa a sair com ele já pintado
  const tr2 = travessia(), aTela = amigoTela();
  ui.desenhar({
    previa: tr2.previa, sapoTela: tr2.sapo, grudado: !!sapo.grudado, quedaF: est.perigo ? Math.max(0, Math.min(1, sapo.tempoQueda / (est.quedaT || 1))) : 0, ensinando: est.fase === 'tutorial' || est.relogio < 240,
    licao: est.fase === 'tutorial' && TUT[est.tut.passo] && est.tut.iniciado ? { n: est.tut.passo + 1, total: TUT.length, titulo: TUT[est.tut.passo].titulo, gesto: TUT[est.tut.passo].gesto, botao: TUT[est.tut.passo].botao, idade: est.t - (est.licaoT ?? -9) } : null,
    perigo: est.perigo, moedas: est.moedas ?? 0, moedaT: est.moedaT, acoes: est.acoes, bolsaNova: est.bolsaNova, painel: est.painel, trofeu: est.trofeuNovo, decorando: est.decorando,
    buff: est.buff && est.buff.ate > est.relogio ? { rot: est.buff.rot, resta: est.buff.ate - est.relogio } : null,
    pesca: est.dentro ? null : divertido.pesca.tela(), pescou: est.pescou && est.t - est.pescou.t < 4.4 ? est.pescou : null, naRede: !!divertido.rede.agora,
    t: est.t, cartao: est.cartao, titulo: est.titulo, menu: est.menu, iris, falaIdade: est.t - est.falaAbriu, agora: agora / 1000, inicio: naInicial, tMenu: est.tMenu, musT: est.musT, musNome: som.nomeMusicaMenu(FAIXA_MENU), missao: missao(), folego: sapo.stamina, folegoMax: sapo.folegoMax, carga: sapo.carga, cargaMin: sapo.atolado ? (est.zona === 'lago' ? lago : pantano).lama.saida : 0, vida: est.vida, vidaMax: vidaMax(), vidaT: est.vidaT, selos: est.selos, baloes: [...balaoTela(), ...(aTela?.baloes ?? [])], amigo: aTela, fome: est.fome, mira: miraTela(), dica: naInicial ? null : dicaTela(alvo, dt),
    alvo: alvoTela && opc.facil && !est.titulo ? alvoTela : null, bussola: pistas.bussola(alvo),
    anel: controle.anel(), fala: est.falas.length && !(est.trans && !est.falaTexto) ? est.falaTexto : null, falaCheia: est.falas.length ? semNome(est.falas[0]) : null, falaQuem: est.falas.length ? est.falaQuem : null, falaMais: est.falas.length > 1, falaPronta: est.falas.length > 0 && est.falaTexto.length >= semNome(est.falas[0]).length, aviso: est.aviso, mudo: som.mudo(),
    cantando: est.t - est.cantoT < 0.6, sopro: est.zona === 'pantano' || podeSoprarAqui() || (est.zona === 'serra' || aereo()) ? sapo.sopro : null, soproCusto: SOPRO_CUSTO, arremesso: est.arremesso, entrega: est.zona === 'serra' && !est.trans ? cap4.entregas.cartao() : aereo() && !est.trans ? capAereo().cartao() : null, cronos: ['pantano', 'serra', 'lago', 'ninho'].includes(est.zona) ? est.cronos : null, brinca: est.brinca, pedido: est.trans ? null : vizinhos.cartao(), puloAceso: sapo.estado === 'chao' || sapo.nadando, planar: podePlanar() ? (mapaAereo().aberta ? 2 : 1) : 0, chapeu: sapo.chapeu, filme: est.zona === 'lago' && cap6 ? cap6.filme() : null, cenaReal: est.zona === 'lago' && cap6 ? cap6.cenaT() : 0,
  });
  if (medeFps) { fpsN++; fpsT += real / 1000; pior = Math.max(pior, real); if (fpsT > 1) { painel.textContent = `fps ${Math.round(fpsN / fpsT)}  pior quadro ${Math.round(pior)} ms  ${graficos.perfil.nome}${graficos.alivio ? ' LEVE' : ''}`; fpsN = fpsT = pior = 0; } }
  if (depurar) {
    fpsN++; fpsT += dt; if (fpsT > 0.5) { fps = Math.round(fpsN / fpsT); fpsN = 0; fpsT = 0; }
    painel.textContent = `fps ${fps}  ${tela.larg}x${tela.alt} x${tela.fator} 3D ${tela.larg3}x${tela.alt3} ${graficos.perfil.nome}\nsapo ${sapo.x.toFixed(1)} ${sapo.y.toFixed(1)} ${sapo.z.toFixed(1)} ${sapo.estado}${sapo.nadando ? ' nadando' : ''}\nágua ${ag.total.toFixed(0)} m³  vida ${uniformes.vida.value.map((v) => v.toFixed(2)).join(' ')}\ndesenhos ${renderer.info.render.calls}  tri ${renderer.info.render.triangles}`;
  }
}
juntarSoltos(cena, { fora: [sapo.corpo], de: 'mundo' }); juntarFolhas(cena);   // os objetos soltos do mapa saem num desenho só, e as folhas iguais também (juntos.js)
if (!DEMANDA) for (const z in LUGARES) await prepararMapa(z);
window.__carregando?.progresso(0.84); await window.__carregando?.respira();
try { renderer.compile(cena, camera); renderer.compile(telaInicio.cena, telaInicio.camera); renderer.compile(casa.sala, camera); renderer.compile(patio.cena, camera); } catch {}
// celular com pouca memória às vezes toma a placa de volta com o jogo no fundo: o three refaz tudo, e a foto das sombras é tirada de novo
tela.canvas.addEventListener('webglcontextrestored', () => { graficos.sombras.refazer(); graficos.medidor.pausar(3000); });
document.addEventListener('visibilitychange', () => { ultimo = performance.now(); som.pausar(document.hidden || !!guarda?.travado); if (document.hidden) salvar(); });
// o navegador só libera o som depois de um toque ou tecla: qualquer um serve, e a música da tela inicial entra junto
// touchend e click: o Safari de iPhone mais antigo só libera o som neles, e não no pointerup. O primeiro que chegar liga; os outros só acordam
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(n, () => { if (est.temSom) return som.acordar(); est.temSom = true; som.ligar(); if (est.titulo && !est.jaComecou) { som.musicaMenu(FAIXA_MENU); est.musT = 0; } });
guarda?.vigiar(suspeita);
requestAnimationFrame(quadro);
if (visita || (!portal && salaAberta())) { criarAParceria().retomar(); }   // a página recomeçou no meio de uma partida
// daqui para a frente o jogo abre sem internet; com o Passe Completo, os capítulos 3 a 6 também (sw.js)
capitulosOffline = ligarOffline({ capitulos: () => (passe.completo() ? ['pantano', 'serra', 'nuvens', 'lago'] : []), pronto: () => { if (!est.falas.length && !(est.avisoT > 0)) avisar('PRONTO: O JOGO JÁ ABRE SEM INTERNET', 4); }, versao: { salvar, avisar: avisarVersao, ocupado: () => !!visita || salaAberta() } });
