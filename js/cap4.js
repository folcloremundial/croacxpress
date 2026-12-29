// Capítulo 4 — a história da Serra: "A cachoeira que respondia antes". A trilha começa atrás da casa do Tio Cururu, depois que o Pântano
// canta. A missão passa por tudo o que a Serra pede: escadaria das poças → galeria dos vaga-lumes → pedra de sopro → tronco com ventosas →
// cogumelo e mega pulo até o cume → Coaxo de Eco no Paredão → a Vez do Eco, na Nascente. A corrida está em cap4-corrida.js.
// Progresso em est.c4 (vai para o jogo salvo): { fase, cartas: [ids entregues], luz: lanternas acesas, pedra, eco: já abriu os degraus,
//   lugares: [nomes], segredos: [ids], zumViu, vez: rodadas da última etapa (0 a 3), pista: a corrida está aberta, corrida: { melhores, medalha, vezes } }
//   fases: convite → chegou → alva → lala → nina → bento → luz → pedra → tronco → zum → cume → eco → vez → fim
// O que o jogador faz antes da hora fica anotado e vale: explorar fora de ordem nunca trava a missão.
import * as THREE from 'three';
import { CUME, FENDA, GAL_BOCAS, PAREDAO, QUEDA, SERRA, alturaUV, naGaleria } from './serra-forma.js';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { CONVERSAS, ENTREGAS, FRASES } from './cap4-falas.js';
import { criarCorrida } from './cap4-corrida.js';
import { CHAPEUS_NOMES } from './chapeus.js';
import { criarEntregas } from './cap4-entregas.js';

const SX = SERRA.x, SZ = SERRA.z, ORDEM = ['chegou', 'alva', 'lala', 'nina', 'bento', 'luz', 'pedra', 'tronco', 'zum', 'cume', 'eco', 'vez', 'fim'];
const NOME = { alva: 'DONA ALVA', lala: 'LALÁ', zum: 'CAPITÃO ZUM', nina: 'NINA', bento: 'SEU BENTO', eco: 'ECO' };
/** onde o Capitão Zum espera em cada parte: atrás da queda, na largada do tobogã e no cume [u, v, rumo] */
const ZUM = { gruta: null, pista: [-16.6, -30.2, -0.5], cume: [30.1, -145.2, -1.0] };
const NOTAS = [523, 659, 784];

export function criarCapitulo4(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, gente, PANTANO } = K, C = {}, S = () => (est.c4 ??= {}), G = () => K.serra().gente, N = () => G().npcs;
  const agenda = [], depois = (t, f) => agenda.push({ t, f }), livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel && !est.cartao;
  const TRILHA = { x: PANTANO.x - 27.4, z: PANTANO.z - 9.9 }, fase = () => S().fase, passou = (f) => ORDEM.indexOf(fase()) >= ORDEM.indexOf(f), dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), perto = (id, r = 3.2) => { const n = N()[id]; return dist(n) < r && Math.abs(n.y - sapo.y) < 3.4 && sapo.estado !== 'ar'; };
  const estouro = (x, y, z, cores, n = 22, v = 2.2) => { for (let k = 0; k < n; k++) { const a = k * 2.4, u = (k + 0.5) / n * 2 - 1, r = Math.sqrt(1 - u * u); emitir({ x, y, z, vx: Math.cos(a) * r * v, vy: u * v + 0.8, vz: Math.sin(a) * r * v, grav: 4, vida: 0.7, cores, tam: 2 }); } };
  let zumEm = '', voo = null, balao = null, calado = 2, rodizio = {}, vez = null, carta = null, tt = 0, dt0 = 0;
  const visita = { visitas: [], fila: [] };

  const corrida = criarCorrida({ ...K, S, depois, livre, estouro, zum: () => N().zum, porZum: () => porZum(true), gente: G });
  const entregas = criarEntregas({ ...K, S, depois, livre, estouro, gente: G, perto: (id, r) => perto(id, r), nome: NOME, passouFim: (f) => { if (!carta && !agenda.length) f(); } });
  C.entregas = entregas; C.corrida = corrida; C.visita = visita;

  // ── no Pântano: a resposta de uma carta que ninguém escreveu ──
  C.aberto = () => est.c3?.fase === 'fim' && !!est.c3.gancho;
  C.noPantano = () => {
    if (!C.aberto() || fase() || !livre() || est.livre) return; const n = gente.npcs.cururu; if (dist(n) > 3.4 || sapo.estado === 'ar') return;
    S().fase = 'convite'; salvar(); som.carta(); vibrar([20, 30, 20]);
    falar(['TIO CURURU: CARTEIRO! CHEGOU RESPOSTA DA SERRA. "SIM, PODE VIR."', 'CARTEIRO: RESPOSTA DE QUAL CARTA?', 'TIO CURURU: ESSE É O PROBLEMA. EU AINDA NÃO ESCREVI NENHUMA.', 'CARTEIRO: E O QUE O SENHOR IA PERGUNTAR?', 'TIO CURURU: SE VOCÊ PODIA IR.', 'TIO CURURU: A TRILHA DA SERRA COMEÇA ATRÁS DA MINHA CASA. LEVE CASACO. LÁ ATÉ O ECO TEM PRESSA.']);
  };
  C.alvoPantano = () => { if (!C.aberto() || est.livre) return null; if (!fase()) { const n = gente.npcs.cururu; return { nome: 'TIO CURURU', x: n.x, z: n.z, y: n.y }; } return fase() === 'convite' ? { nome: 'TRILHA DA SERRA', x: TRILHA.x, z: TRILHA.z, y: K.altura(TRILHA.x, TRILHA.z) } : null; };
  C.missaoPantano = () => (!C.aberto() || est.livre ? null : !fase() ? 'O TIO CURURU RECEBEU UMA CARTA' : fase() === 'convite' ? 'SUBA A TRILHA ATRÁS DA CASA DO CURURU' : null);
  C.acoesPantano = () => (C.aberto() && fase() && !est.livre && dist(TRILHA) < 2.8 && sapo.y < 4 ? [{ rot: 'SUBIR A SERRA', icone: 'seta', cor: 11, f: K.subir }] : []);
  C.trilha = TRILHA; C.irPara = K.irPara;
  /** a história está no meio de alguma coisa: o capítulo 5 espera */
  C.ocupado = () => !!(carta || voo || vez || agenda.length || corrida.correndo() || entregas.ativa());
  /** já dá para voltar à Serra pelo menu de pausa? */
  C.conhece = () => !!fase() && fase() !== 'convite';

  // ── chegar e sair ──
  C.entrou = () => {
    const c = S(), s = K.serra(); agenda.length = 0; voo = balao = vez = null; calado = 2; rodizio = {}; zumEm = ''; visita.fila = [];
    c.cartas ??= []; c.lugares ??= []; c.segredos ??= []; c.corrida ??= {}; visita.visitas = c.lugares;
    if (!ORDEM.includes(c.fase)) c.fase = 'chegou';
    if (c.luz) s.galeria.acender(Math.min(3, c.luz)); if (c.pedra) s.passagens.assentar(); for (const id of c.segredos) s.segredos.achados.add(id);
    porZum(true); corrida.saiu(); entregas.saiu(); if (window.__pontos && c.nasce) { K.irPara(...c.nasce); delete c.nasce; } salvar();   // nasce: só nos pontos de partida do app de teste
  };
  C.saiu = () => { agenda.length = 0; voo = balao = vez = carta = null; corrida.saiu(); entregas.saiu(); };

  // ── o Capitão Zum muda de lugar conforme a história ──
  const lugarDoZum = () => (fase() === 'cume' || K.zumNoCume() ? 'cume' : passou('tronco') ? 'pista' : 'gruta');
  function porZum(ja = false) {
    const onde = lugarDoZum(); if (onde === zumEm && !ja) return; const n = N().zum;
    // na frente do jogador ele sai voando; longe dos olhos, já está lá
    if (!ja && zumEm && n.dist < 40) { if (!voo) { voo = { t: 0, x: n.x, y: n.y, z: n.z, r: n.rumo }; som.farfalhar(); } return; }
    zumEm = onde; const p = ZUM[onde]; if (p) G().por('zum', p[0], p[1], { rumo: p[2] }); else G().casa('zum');
  }
  const voar = (dt) => { voo.t += dt; const t = voo.t, k = Math.max(0, t - 0.35); G().ar('zum', voo.x + Math.sin(voo.r) * k * k * 5, voo.y + k * k * 6, voo.z + Math.cos(voo.r) * k * k * 5, voo.r); if (Math.random() < 0.5) emitir({ x: N().zum.x, y: N().zum.y + 0.4, z: N().zum.z, vx: 0, vy: -1, vz: 0, grav: 1, vida: 0.6, cores: [7, 6, 12], tam: 2 }); if (t > 2.2) { voo = null; zumEm = ''; porZum(true); } };

  // ── a história ──
  const vai = (f) => { S().fase = f; salvar(); };
  const entregar = (id, prox) => {
    const c = S(); if (!c.cartas.includes(id)) { c.cartas.push(id); est.stats.entregas = (est.stats.entregas ?? 0) + 1; depois(0.6, () => { K.ganharMoedas(18); K.ganharSelos(1); if (c.cartas.length === 4) depois(3.4, () => avisar('AS 4 CARTAS DA SERRA ENTREGUES!', 2.8)); }); }
    vai(prox); N()[id].vida.festejar?.(3); som.carta(); vibrar([20, 40, 20]); falar(ENTREGAS[id]);
  };
  const HISTORIA = {
    chegou: () => { if (est.trans || tt < 1.2) return; vai('alva'); som.ecoLonge(); falar(['ECO: ALÔ!', 'CARTEIRO: ...ALÔ?', 'CARTEIRO: ESPERA. ELE RESPONDEU ANTES DE EU CHAMAR.', 'CARTEIRO: NESTA SERRA O CORREIO ESTÁ ANDANDO DE RÉ.']); },
    alva: () => { if (!perto('alva')) return; vai('lala'); N().alva.vida.festejar?.(2); som.carta(); falar(['CARTEIRO: BOM DIA! CROACXPRESS!', 'DONA ALVA: SHHH. ESTOU PARADA DESDE CEDO. É TRABALHO.', 'CARTEIRO: TRABALHO DE QUÊ?', 'DONA ALVA: DE ESPERAR. ALGUÉM TEM QUE FAZER, E AQUI NINGUÉM MAIS FAZ.', 'DONA ALVA: TOME. QUATRO CARTAS, TODAS JÁ RESPONDIDAS. NINGUÉM PERGUNTOU NADA.', 'CARTEIRO: QUEM TROUXE?', 'DONA ALVA: O EXPRESSO ANDORINHÃO. RÁPIDO COMO ELE SÓ. ERRADO COMO ELE SÓ.', 'DONA ALVA: COMECE PELA LALÁ, NO ALTO DAS PRIMEIRAS POÇAS. SEM PRESSA, QUE A PRESSA É DELA.']); },
    lala: () => { if (perto('lala')) entregar('lala', 'nina'); },
    nina: () => { if (perto('nina', 3.4)) entregar('nina', 'bento'); },
    bento: () => {
      const c = S(); if (!c.zumViu && perto('zum', 4.2)) { c.zumViu = true; salvar(); som.apito(); N().zum.vida.festejar?.(2); falar(['CAPITÃO ZUM: ALTO LÁ! EXPRESSO ANDORINHÃO. ENTREGA TÃO RÁPIDA QUE NEM EXISTE CARTA AINDA.', 'CARTEIRO: E SE A RESPOSTA ESTIVER ERRADA?', 'CAPITÃO ZUM: AÍ ELA CHEGA ERRADA PRIMEIRO. PRIMEIRO É PRIMEIRO.', 'CARTEIRO: E ESSA CAIXA?', 'CAPITÃO ZUM: UM PRESENTE DE ANIVERSÁRIO. A MOÇA NASCE EM MARÇO.']); return; }
      if (perto('bento', 3)) entregar('bento', 'luz');
    },
    luz: () => { if ((S().luz ?? 0) < 3) return; if (naGaleria(sapo.x - SX, sapo.z - SZ) > 0 && tt < 3) return; vai('pedra'); depois(4.5, () => falar(['CARTEIRO: TRÊS LANTERNAS ACESAS. AGORA O SEU BENTO PODE LER ATÉ DE CABEÇA PARA BAIXO.', 'SEU BENTO: MUITO GRATO! E PEÇA DESCULPAS À PAREDE POR MIM.', 'CARTEIRO: A OUTRA PONTA SAI NO VALE. DE LÁ É SUBIR PELO OESTE, ATÉ A FENDA DA PEDRA REDONDA.'])); },
    pedra: () => { if (!S().pedra) return; vai('tronco'); depois(2.4, () => falar(['CARTEIRO: DESCULPE, DONA PEDRA! ERA ISSO OU PEDIR LICENÇA ATÉ AMANHÃ.', 'CARTEIRO: TEM UM TRONCO SECO NO FUNDO DA FENDA. VENTOSAS, É COM VOCÊS.'])); },
    tronco: () => { if (sapo.y < 19.2 || sapo.z - SZ > -20 || sapo.estado === 'ar') return; vai('zum'); depois(0.8, () => falar(['CARTEIRO: CAMPO ALTO! DAQUI EU VEJO O MUNDO TODO. E UM BONÉ VOADOR.', 'VOZ LONGE: DEMOROU, HEIN?'])); },
    zum: () => {
      if (!perto('zum', 3.8)) return; const c = S(); c.pista = true; vai('cume'); som.apito(); vibrar([20, 30, 40]);
      falar(['CAPITÃO ZUM: CHEGUEI PRIMEIRO! COMO SEMPRE! QUER VER? A LALÁ FEZ UMA PISTA.', 'CAPITÃO ZUM: TOBOGÃ ABAIXO, POÇO, RAMPA, E A CARTA NA MÃO DELA. O MELHOR TEMPO É MEU.', 'CARTEIRO: AGORA NÃO. TENHO UMA CARTA PARA "A VOZ DA SERRA".', 'CAPITÃO ZUM: ESSA? JÁ ENTREGUEI. LÁ NO CUME, ONDE A ÁGUA NASCE. ATÉ LOGO!', 'CAPITÃO ZUM: E SOLTEI AS ARGOLAS DA FALÉSIA. SUBIR POR LÁ, SÓ COM ASA. OU COM MUITA LÍNGUA.', 'CARTEIRO: CORRIDA ABERTA. MAS O CORREIO VEM PRIMEIRO... SE EU QUISER.']); depois(1, () => avisar('CORRIDA DA SERRA ABERTA!', 3));
    },
    cume: () => {
      if (sapo.y < CUME.topo - 1.6 || !perto('zum', 9)) return; vai('eco'); som.presente(); vibrar([20, 40, 20]); estouro(sapo.x, sapo.y + 0.8, sapo.z, [7, 12, 10], 26, 2.4);
      falar(['CARTEIRO: UFA! CUME DA SERRA. CAPITÃO, CADÊ A CARTA?', 'CAPITÃO ZUM: ENTREGUE! ...NA ÁGUA. NÃO TINHA NINGUÉM EM CASA.', 'CARTEIRO: E O QUE ELA RESPONDIA?', 'CAPITÃO ZUM: "OI." SÓ "OI." NINGUÉM TINHA DITO OI.', 'CAPITÃO ZUM: EU SÓ LEVO O QUE A VOZ GRITA. ELA GRITA ANTES, EU ENTREGO ANTES. É UM BOM SISTEMA.', 'CARTEIRO: ENTÃO NÃO É VOCÊ. É A VOZ QUE TEM PRESSA. E ELA MORA NO PAREDÃO DOS ECOS.', 'CAPITÃO ZUM: ...EU PODIA TER PERGUNTADO ISSO. ANOTAR: PERGUNTAR.']);
    },
    eco: () => { if (!S().eco) return; if (!C.degraus()) { vai('vez'); depois(0.4, () => falar(['CARTEIRO: O PAREDÃO JÁ ME RESPONDEU DIREITO UMA VEZ. FALTA CONVERSAR COM O DONO DA VOZ.'])); return; } vai('vez'); som.ecoLonge(); depois(1.8, () => falar(['NINA: ELE ESPEROU. VOCÊS OUVIRAM? O ECO ESPEROU VOCÊ TERMINAR!', 'CARTEIRO: UM CHAMOU, O OUTRO OUVIU. É ASSIM QUE CARTA FUNCIONA.', 'NINA: ELE MORA NA NASCENTE. RESPONDE ANTES PORQUE TEM MEDO DE A CONVERSA ACABAR SEM ELE.', 'NINA: EU NÃO SEI DE NADA. FOI O MEU CORAÇÃO QUE CONTOU.'])); },
    vez: () => { if (vez) { passoVez(); return; } if (!perto('eco', 4.6)) return; comecarVez(); },
    fim: () => {},
  };

  // ── a Vez do Eco ── a Serra canta e o carteiro repete: um, dois, três coaxos. Na quarta rodada ninguém canta. A resposta certa é ouvir
  const comecarVez = () => {
    vez = { r: Math.min(3, S().vez ?? 0), modo: 'fala', t: 0, n: 0 }; const c = S();
    if (!c.vezViu) { c.vezViu = true; falar(['ECO: TCHAU!', 'CARTEIRO: MAS EU ACABEI DE CHEGAR.', 'ECO: EU SEI. É PARA IR ADIANTANDO.', 'CARTEIRO: TROUXE UMA CARTA. MAS A SUA RESPOSTA CHEGOU PRIMEIRO.', 'ECO: SE EU ESPERO, VAI QUE NINGUÉM FALA. AÍ EU FICO SEM VEZ.', 'CARTEIRO: ENTÃO VAMOS DE NOVO, DEVAGAR. VOCÊ CANTA, EU REPITO. DEPOIS A GENTE TROCA.']); } else falar(['ECO: JÁ VOLTOU? EU JÁ TINHA DITO TCHAU.', 'CARTEIRO: VAMOS DE ONDE PARAMOS.']);
  };
  const modo = (m) => { vez.modo = m; vez.t = 0; vez.n = 0; vez.ult = 0; };
  const canta = (i) => { const n = N().eco; som.notaPedra(NOTAS[i % 3]); n.fala = 0.7; balao = { id: 'eco', texto: 'CRÓ!', t: 0, dur: 0.75, novo: false, coaxo: true }; for (let k = 0; k < 20; k++) { const a = k * 0.314; emitir({ x: n.x, y: n.y + 0.5, z: n.z, vx: Math.cos(a) * 3, vy: 0.4, vz: Math.sin(a) * 3, grav: 0, vida: 0.6, cores: [12, 7, 6], tam: 2 }); } };
  const PIADAS = [['ECO: VIU? FALOU POR CIMA. EU ATÉ ENCOLHI.', 'CARTEIRO: DESCULPE. A VEZ ERA SUA. VOU FICAR BEM QUIETO.'], ['ECO: EU IA FALAR AGORA. QUASE. ESTAVA NA PONTA DA LÍNGUA.', 'CARTEIRO: E EU ESTAVA NA PONTA DO PAPO. DE NOVO, SEM COAXAR.'], ['ECO: CORAGEM É IGUAL A PASSARINHO. BARULHO ESPANTA.', 'CARTEIRO: ENTÃO DESTA VEZ EU SÓ OUÇO. NADA DE NOTA.']];
  const errou = (falas) => { som.desafina('PIM'); vibrar([20, 20, 20]); const n = N().eco; estouro(n.x, n.y + 0.6, n.z, [13, 6, 5], 12, 1.4); falar(falas); modo('fala'); };
  function passoVez() {
    if (dist(N().eco) > 13) { vez = null; avisar('O ECO FICOU TE ESPERANDO NA NASCENTE', 2.4); return; } if (!livre()) return; vez.t += dt0; const n = vez.r + 1;
    if (vez.modo === 'fala') { if (vez.t > 0.7) { modo(vez.r === 3 ? 'silencio' : 'canta'); if (vez.r === 3) avisar('...', 5); } }
    else if (vez.modo === 'canta') { while (vez.n < n && vez.t > 0.3 + vez.n * 0.85) canta(vez.n++); if (vez.t > 0.3 + n * 0.85) { modo('ouve'); avisar(n === 1 ? 'SUA VEZ: COAXE 1 VEZ' : `SUA VEZ: COAXE ${n} VEZES`, 2.6); } }
    else if (vez.modo === 'ouve') {
      if (vez.n === n && vez.t - vez.ult > 1.25) { vez.r++; S().vez = vez.r; salvar(); som.presente(); vibrar(15); const e = N().eco; estouro(e.x, e.y + 0.7, e.z, [10, 7, 12], 18, 2); avisar(['ISSO! UM POR UM', 'ISSO! ELE ESTÁ GOSTANDO', 'TRÊS CERTINHOS! AGORA TROCOU'][vez.r - 1], 1.8); modo('fala'); if (vez.r === 3) falar(['CARTEIRO: PRONTO, ECO. EU JÁ REPETI TUDO. AGORA QUEM COMEÇA É VOCÊ.']); }
      else if (vez.t > 5 + n * 2.2) errou([vez.n ? 'ECO: FALTOU UM PEDACINHO. EU CONTO DE NOVO.' : 'ECO: DORMIU? EU CANTO DE NOVO.']);
    } else if (vez.modo === 'silencio') {
      const e = N().eco; if (Math.random() < dt0 * 8) { const a = Math.random() * 6.28; emitir({ x: e.x + Math.cos(a) * 1.6, y: e.y + 0.6, z: e.z + Math.sin(a) * 1.6, vx: -Math.cos(a), vy: 0.2, vz: -Math.sin(a), grav: 0, vida: 1, cores: [12, 7, 6], tam: 1 }); }
      if (vez.t > 4.6) { vez = null; acabou(); }
    }
  }
  const acabou = () => {
    const c = S(), n = N().eco; if (!c.cartas.includes('eco')) c.cartas.push('eco'); est.stats.entregas = (est.stats.entregas ?? 0) + 1; c.vez = 3; vai('fim'); n.fala = 2.6; n.vida.festejar?.(4); som.eco(); som.presente(); vibrar([30, 40, 90]); estouro(n.x, n.y + 0.8, n.z, [7, 10, 12, 14], 40, 3);   // o fim fica guardado já aqui: fechar o jogo no meio da festa não perde o prêmio da missão
    falar(['ECO: ...OI.', 'TODOS: OI!', 'ECO: ENTÃO É ASSIM QUE É OUVIR DE VOLTA.', 'DONA ALVA: ESPEREI A MANHÃ INTEIRA POR ISSO. VIU? É TRABALHO.', 'CAPITÃO ZUM: EXPRESSO ANDORINHÃO, NOVA REGRA: PRIMEIRO A PERGUNTA. DEPOIS EU VOO.', 'NINA: O MEU CORAÇÃO ESTÁ BATENDO CERTINHO. PODEM OLHAR.', 'SEU BENTO: PARABÉNS! AH, É O SENHOR. ACHEI QUE ERA A PAREDE.', 'ECO: O DEUS SAPO FOI O ÚLTIMO QUE ME DISSE "OI" PRIMEIRO. ATÉ HOJE.', 'ECO: CARTEIRO? EU ESCREVI UMA. A PRIMEIRA. É PARA O MEU PRIMO DO POÇO.', 'CARTEIRO: CARTA QUE NINGUÉM RESPONDEU AINDA! ATÉ QUE ENFIM.']);
    depois(1, () => { avisar('CAPÍTULO 4 CONCLUÍDO!', 4); K.ganharMoedas(18); depois(2, () => K.ganharSelos(3, 'CAPÍTULO 4')); depois(3.6, () => K.ganharMoedas(80)); depois(4, () => { carta = { t: 0, m: null }; }); });
  };
  /** o gancho do capítulo 5: a carta escapa e cai para cima */
  const cartaSobe = (dt) => {
    if (!carta.m) { carta.m = new THREE.Mesh(juntar([peca(new THREE.BoxGeometry(0.62, 0.05, 0.42), mat4(0, 0, 0), R.pinta, R.pinta, () => 4), peca(new THREE.BoxGeometry(0.13, 0.07, 0.13), mat4(0, 0, 0), R.telhado, R.telhado, () => 4)]), K.serra().mat); K.serra().cena.add(carta.m); carta.x = sapo.x + Math.sin(sapo.rumo) * 0.8; carta.z = sapo.z + Math.cos(sapo.rumo) * 0.8; carta.y = sapo.y + 0.8; som.farfalhar(); }
    const a = carta.t; carta.t += dt; const t = carta.t, sobe = Math.max(0, t - 1) ** 2 * 0.9; carta.m.position.set(carta.x + 0.5 * Math.sin(t * 2.1), carta.y + sobe, carta.z + 0.5 * Math.cos(t * 1.7)); carta.m.rotation.set(0.5 * Math.sin(t * 2.6), t * 1.3, 0.4 * Math.cos(t * 2.2));
    if (a < 2 && t >= 2) falar(['CARTEIRO: EI! A CARTA... ELA ESTÁ CAINDO.', 'CARTEIRO: PARA CIMA.']); if (a < 5.5 && t >= 5.5) { som.presente(); falar(['CARTEIRO: UMA PENA? COM UM CARIMBO: "RECEBIDO."', 'CARTEIRO: QUEM É QUE RECEBE CARTA LÁ EM CIMA?']); }
    if (t > 8) { carta.m.removeFromParent(); carta.m.geometry.dispose(); carta = null; }
  };

  // ── balões e conversa ──
  const quando = () => (fase() === 'fim' ? 'fim' : passou('cume') ? 'alto' : 'cedo');
  const passoBaloes = (dt) => {
    calado -= dt; if (balao) { balao.t += dt; const n = N()[balao.id]; if (balao.t > balao.dur || est.falas.length || dist(n) > 9) balao = null; else est.baloes.push({ x: n.x, y: n.y + (n.cai ? 0.35 : n.H + 0.35), z: n.z, texto: balao.texto, coaxo: balao.coaxo, quem: NOME[balao.id], novo: false, idade: balao.t }); return; }
    if (calado > 0 || vez || !livre() || corrida.correndo()) return; let m = null, d = 6; for (const id in NOME) { const n = N()[id], e = dist(n); if (e < d && Math.abs(n.y - sapo.y) < 4) { d = e; m = id; } } if (!m) return;
    const L = [...FRASES[m].sempre, ...(FRASES[m][quando()] ?? [])], i = rodizio[m] = ((rodizio[m] ?? Math.floor(Math.random() * L.length)) + 1) % L.length; balao = { id: m, texto: L[i], t: 0, dur: 2.4 + L[i].length * 0.055 }; calado = balao.dur + 4.5; som.resmungo(NOME[m], L[i]);
  };
  const conversar = (id) => { const L = CONVERSAS[id][quando()] ?? CONVERSAS[id].cedo, k = id + quando(), i = rodizio[k] = ((rodizio[k] ?? -1) + 1) % L.length; balao = null; calado = 6; N()[id].vida.festejar?.(1); falar(L[i]); };

  // ── o que o jogo pergunta ──
  C.degraus = () => K.serra().passos.filter((p) => p.resta > 0).length === 3;
  C.quem = (nome) => Object.keys(NOME).find((k) => NOME[k] === nome) ?? null;
  C.acoes = () => {
    if (corrida.correndo()) return corrida.acoes(); if (entregas.ativa()) return entregas.acoes(); if (vez || voo && perto('zum', 4)) return []; const L = entregas.pedir();
    if (S().pista && (perto('lala') || corrida.naLargada())) L.push({ rot: 'CORRIDA', icone: 'estrela', cor: 10, f: corrida.comecar }, { rot: 'PLACAR', icone: 'carta', cor: 12, f: K.placar });
    let m = null, d = 3.2; for (const id in NOME) if (perto(id) && dist(N()[id]) < d) { d = dist(N()[id]); m = id; } if (m && !(fase() === m)) L.push({ rot: `FALAR COM ${{ alva: 'A DONA ALVA', lala: 'A LALÁ', zum: 'O CAPITÃO', nina: 'A NINA', bento: 'O SEU BENTO', eco: 'O ECO' }[m]}`, icone: 'fala', cor: 7, f: () => conversar(m) });
    const c = K.serra().chegada; if (dist(c) < 4) L.push({ rot: 'DESCER AO PÂNTANO', icone: 'casa', cor: 11, f: () => K.descer('pantano') }); return L;
  };
  const ponto = (nome, u, v, y) => ({ nome, x: SX + u, z: SZ + v, y: y ?? alturaUV(u, v) }), gentio = (id) => ({ nome: NOME[id], x: N()[id].x, z: N()[id].z, y: N()[id].y - (N()[id].cai ? 2.2 : 0) });
  const dentroDaGal = () => sapo.y < 9 && naGaleria(sapo.x - SX, sapo.z - SZ) < 0.3, nasBocas = () => { const u = sapo.x - SX, v = sapo.z - SZ, d = (b) => Math.hypot(b.u - u, b.v - v), b = d(GAL_BOCAS[0]) < d(GAL_BOCAS[1]) ? GAL_BOCAS[0] : GAL_BOCAS[1]; return ponto('GALERIA DOS VAGA-LUMES', b.u, b.v, 5.1); };
  C.alvo = () => {
    if (corrida.correndo()) return corrida.alvo(); const f = fase(); if (f === 'fim') return entregas.alvo();
    if (f === 'luz') { const g = K.serra().galeria; if (!dentroDaGal()) return nasBocas(); const L = g.seguindo ? g.lanternas.filter((l) => !l.acesa) : g.enxames.filter((e) => e.estado === 'escondido'), o = L.sort((a, b) => dist(a) - dist(b))[0]; return o ? { nome: g.seguindo ? 'LANTERNA APAGADA' : 'VAGA-LUMES DORMINDO', x: o.x, z: o.z, y: 5.1 } : null; }
    if (f === 'pedra') return ponto('PEDRA REDONDA', FENDA.pedra[0], FENDA.pedra[1], 15.3); if (f === 'tronco') return ponto('TRONCO DA FENDA', FENDA.tronco[0], FENDA.tronco[1], 15.3);
    if (f === 'cume') return dist(ponto('', ...CUME.cogumelo, 0)) > 9 && sapo.y < 32 ? ponto('COGUMELO DA NASCENTE', CUME.cogumelo[0], CUME.cogumelo[1]) : ponto('CUME DA SERRA', CUME.u, CUME.v, CUME.topo);
    if (f === 'eco') return ponto('PAREDÃO DOS ECOS', PAREDAO.u, PAREDAO.v + 1.5, PAREDAO.chao); const id = { alva: 'alva', lala: 'lala', nina: 'nina', bento: 'bento', zum: 'zum', vez: 'eco' }[f]; if (f === 'bento' && sapo.z - SZ > QUEDA.v && !dentroDaGal()) return ponto('ATRÁS DA CACHOEIRA', QUEDA.u, QUEDA.v, 5); return id ? gentio(id) : null;
  };
  C.missao = () => {
    const s = K.serra(), f = fase(); if (corrida.correndo()) return corrida.missao(); if (entregas.ativa()) return entregas.missao(); if (s.trilho) return 'TOBOGÃ: O DEDO DA ESQUERDA INCLINA O CORPO';
    if (vez) return vez.r === 3 ? 'A VEZ É DO ECO: SÓ OUÇA' : `A SERRA CANTA, VOCÊ REPETE: ${vez.r}/3`;
    if (f === 'luz') return s.galeria.seguindo ? 'LEVE OS VAGA-LUMES ATÉ UMA LANTERNA' : dentroDaGal() ? `COAXE PERTO DOS VAGA-LUMES: LANTERNAS ${S().luz ?? 0}/3` : `ACENDA A GALERIA: LANTERNAS ${S().luz ?? 0}/3`;
    if (f === 'eco') { const n = s.passos.filter((p) => p.resta > 0).length; return n ? `CRISTAIS DO PAREDÃO: ${n}/3` : dist({ x: SX + PAREDAO.u, z: SZ + PAREDAO.v }) < 9 ? 'SEGURE A NOTA E MIRE NA PAREDE LISA' : 'CHAME O ECO NO PAREDÃO'; }
    if (f === 'fim') { const m = entregas.missao(); if (m) return m; const c = S(), a = c.lugares.length, b = s.areas.length; return a < b ? `LUGARES DA SERRA: ${a}/${b}` : c.segredos.length < s.segredos.total ? `SEGREDOS DA SERRA: ${c.segredos.length}/${s.segredos.total}` : null; }
    return { chegou: 'OLHE EM VOLTA', alva: 'SIGA A TRILHA ATÉ A DONA ALVA', lala: 'CARTA PARA A LALÁ, NA ESCADARIA', nina: 'SUBA AS POÇAS: CARTA PARA A NINA', bento: sapo.z - SZ > QUEDA.v ? 'COAXE NA CACHOEIRA E ENTRE NA GRUTA' : 'CARTA PARA O SEU BENTO', pedra: 'SOPRE A PEDRA REDONDA, NO OESTE', tronco: 'SUBA O TRONCO COM AS VENTOSAS', zum: 'ALCANCE O CAPITÃO ZUM', cume: sapo.y > 32.6 && sapo.y < 35.4 ? 'MEGA PULO ATÉ O CUME' : 'QUIQUE NO COGUMELO E SUBA AO CUME', vez: 'VISITE O ECO, NA NASCENTE' }[f] ?? null;
  };
  /** nestas horas o dedo não anda: só a largada da corrida */
  C.preso = () => corrida.preso();
  C.coaxou = () => {
    if (!vez || !livre()) return; if (vez.modo === 'ouve') { vez.n++; vez.ult = vez.t; som.notaPedra(NOTAS[(vez.n - 1) % 3]); if (vez.n > vez.r + 1) errou(['ECO: UM A MAIS! AGORA EU É QUE FIQUEI PARA TRÁS.']); } else if (vez.modo === 'silencio') errou(PIADAS[(vez.falou = (vez.falou ?? -1) + 1) % PIADAS.length]); else if (vez.modo === 'canta') avisar('ESPERE ELE TERMINAR', 1.4);
  };
  /** o que aconteceu no mapa e conta para a missão, na ordem que for */
  C.evento = (ev) => {
    entregas.evento(ev); if (ev.tipo === 'argola') K.trofeus.argola(ev.id); if (ev.tipo === 'argola' || ev.tipo === 'caixa') return;
    const c = S(); if (ev.tipo === 'luz') { c.luz = Math.max(c.luz ?? 0, ev.n); salvar(); } else if (ev.tipo === 'pedraVai') { c.pedra = true; salvar(); }
    else if (ev.tipo === 'cristal' && C.degraus() && !c.eco) { c.eco = true; salvar(); } else if (ev.tipo === 'segredo' && !c.segredos.includes(ev.id)) { c.segredos.push(ev.id); salvar(); setTimeout(() => K.ganharMoedas(10), 2600); }
    else if (ev.tipo === 'lugar') { salvar(); if (c.lugares.length === K.serra().areas.length) depois(2, () => K.ganharSelos(1, 'EXPLORADOR DA SERRA')); }
  };
  /** cochilou de tanto tombo: acorda no lugar conhecido mais perto */
  C.refugio = () => { const L = K.serra().areas.filter((a) => S().lugares.includes(a.nome) && !/GRUTA|GALERIA|LAGOA|NINHO|CUME|NASCENTE|POÇO/.test(a.nome)); return L.sort((a, b) => dist(a) - dist(b))[0] ?? K.serra().chegada; };
  // os dois chapéus da Serra. Olha o que já está guardado, então quem ganhou antes de eles existirem também recebe
  const PREMIOS = [
    ['corrida', () => (S().corrida?.medalha ?? 0) >= 2, ['LALÁ: MEDALHA DE PRATA PEDE CAPACETE! ESTE ERA MEU. FICOU PEQUENO PARA A MINHA VELOCIDADE!', 'CARTEIRO: A BANDEIRINHA VEM JUNTO?', 'LALÁ: VEM ATRÁS. SEMPRE UM POUQUINHO ATRÁS.']],
    ['nuvem', () => entregas.todas(), ['CAPITÃO ZUM: TRÊS ENTREGAS ESPECIAIS! O CORREIO AÉREO LHE DÁ UMA NUVEM. PEGUEI LÁ EM CIMA.', 'CARTEIRO: ELA ESTÁ PINGANDO EM MIM.', 'CAPITÃO ZUM: É NOVINHA. SÓ GAROA QUANDO FICA PARADA.']],
  ]; let calmo = 0;
  const premiar = (dt) => {
    calmo = livre() && !est.aviso && !agenda.length && !voo && !carta && !vez && !corrida.correndo() && !entregas.ativa() && !est.teste ? calmo + dt : 0; if (calmo < 1.2) return;
    const q = PREMIOS.find(([id, ja]) => !est.chapeus.includes(id) && ja()); calmo = 0; if (!q) return; est.chapeus.push(q[0]); if (!est.fantasia) sapo.vestir(q[0]); salvar(); som.presente(); vibrar([20, 40, 30]); estouro(sapo.x, sapo.y + 0.9, sapo.z, [10, 7, 12, 14], 24, 2.4); falar(q[2]); avisar(`CHAPÉU NOVO: ${CHAPEUS_NOMES[q[0]][0]}`, 3.4);
  };
  C.passo = (dt) => {
    dt0 = dt; tt += dt; if (!est.titulo) for (const a of [...agenda]) if ((a.t -= dt) <= 0 && !(est.falas.length && a.t > -12)) { agenda.splice(agenda.indexOf(a), 1); a.f(); }
    corrida.passo(dt); entregas.passo(dt); if (voo) voar(dt); else if (!corrida.correndo() && !est.falas.length) porZum(); if (carta) cartaSobe(dt);
    if (!corrida.correndo() && !voo && (livre() || vez)) HISTORIA[fase()]?.(); passoBaloes(dt); premiar(dt);
  };
  C.linhas = () => { const c = S(); return [C.missao() ?? 'A SERRA ESTÁ EM PAZ. E ESPERANDO A VEZ.', `CARTAS ${c.cartas.length}/4 - LUGARES ${c.lugares.length}/${K.serra().areas.length} - SEGREDOS ${c.segredos.length}/${K.serra().segredos.total}`]; };
  return C;
}
