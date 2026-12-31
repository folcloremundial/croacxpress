// Capítulo 3 — a história do Pântano. Etapa 1: a carta em branco (Luminho, no Bosque), o tronco do riacho grande, a recepção
// muda no cais e as 4 cartas do Ladislau. Etapa 2: a bolha com a voz do Tio Cururu, que passeia pelo canal, e o Coaxo de Sopro.
// Etapa 3: a voz da Rita, soprada por três arcos de galho. Etapa 4: a voz do Maestro, embaixo do Seu Jaca. As etapas 5 (a Pim) e 6
// (o Grande Ensaio) estão em cap3-final.js.
// Progresso em est.c3 (vai para o jogo salvo): { pronto, fase, bolha, sopro, vozes, quem: [quem já tem voz], cartas: [ids entregues],
//   rita: 0 não viu, 1 fazendo pose, 2 no ar; arco: arcos já passados; boi: 0 não ouviu, 1 ouviu, 2 carregando; pim, ensaio: 0 a 4 }
//   fases: convite → chegou → cururu → levando → ensina → vozes (etapas 3 e 4) → ensaio → pim → grande → fim
import { criarBolha } from './pantano-bolha.js';
import { adiado } from './sob-demanda.js';

const CARTAS = {
  ladislau: { r: 3.4, fala: ['CARTEIRO: ENTÃO A PRIMEIRA ENTREGA É AGORA MESMO. CROACXPRESS! CARTA PRO LADISLAU!', 'LADISLAU: É DA MINHA PRIMA, LÁ DO MANGUE. ELA PERGUNTA SE EU JÁ APRENDI A ANDAR PRA FRENTE.', 'LADISLAU: VOU RESPONDER QUE ESTOU QUASE. SÓ FALTA A FRENTE.'] },
  girinos: { r: 2.1, fala: ['CARTEIRO: CROACXPRESS! CARTA PROS TRIGÊMEOS!', 'OS TRIGÊMEOS: É DELE! ...É DELE? ...NÃO TEM NOME.', 'OS TRIGÊMEOS: "ESTOU BEM. COMAM DIREITO. NÃO BALANCEM O POTE." ...COMO É QUE SABE DO POTE?', 'CARTEIRO: SEM REMETENTE. MAS TEM UMA FOLHINHA DESENHADA NO CANTO...'] },
  jaca: { r: 4.6, fala: ['SEU JACA: (UMA CARTA... PARA MIM?... EU NUNCA TINHA RECEBIDO UMA...)', 'SEU JACA: (É DA QUITANDA DA ALFACE... "PREZADO CLIENTE"... QUE PALAVRA BONITA... PREZADO...)', 'CARTEIRO: ESPERA. O TRONCO TEM NOME? O TRONCO LÊ?'] },
  rita: { r: 2.6, fala: ['CARTEIRO: CROACXPRESS! CARTA PRA RITA RÃ!', 'RITA, NA PLACA: CARTA DE FÃ? PÕE EM CIMA DAS OUTRAS, QUERIDO.', 'CARTEIRO: QUE OUTRAS?', 'RITA, NA PLACA: ESSA É A PRIMEIRA. MAS O LUGAR DAS OUTRAS JÁ ESTÁ PRONTO.'] },
};
const NOME = { ladislau: 'LADISLAU', girinos: 'OS TRIGÊMEOS', jaca: 'O TRONCO DO PEDREGAL', rita: 'RITA RÃ' };

const LIVRO_FIM = ['LIVRO: "O MISTÉRIO DO GIRINO SUMIDO". ESPERA. A ÚLTIMA PÁGINA ESTÁ DIFERENTE.', 'ALGUÉM ESCREVEU À MÃO, COM UMA FOLHINHA NO CANTO: "NÃO SUMI. CRESCI."', 'E EMBAIXO, BEM PEQUENINO: "P.S.: OBRIGADA PELO CRÓ. ASSINADO, PIM."'];
/** a última página do livro da estante de casa, para quem já ouviu a Pim cantar */
const ultimaPagina = (c) => (c.fase === 'fim' ? LIVRO_FIM : null);

export function criarCapitulo3(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, bosque, pantano, gente, PANTANO } = K, C = {}, PX = PANTANO.x, PZ = PANTANO.z;
  const S = () => (est.c3 ??= {}), dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel;
  const agenda = [], depois = (t, f) => agenda.push({ t, f }), relogio = (dt) => { for (const a of [...agenda]) if ((a.t -= dt) <= 0) { agenda.splice(agenda.indexOf(a), 1); a.f(); } };
  const bolha = criarBolha(pantano.cena); let barrou = false, folga = 0, viagem = 0, voo = null, cena = null, canto = 0, passeio = 0;
  const bRita = criarBolha(pantano.cena, { cor: [14, 2], canto: 14 }), bBoi = criarBolha(pantano.cena, { cor: [4, 2], canto: 9 });
  const estouro = (x, y, z, cores, n = 22, v = 2.2) => { for (let k = 0; k < n; k++) { const a = k * 2.4, u = (k + 0.5) / n * 2 - 1, r = Math.sqrt(1 - u * u); emitir({ x, y, z, vx: Math.cos(a) * r * v, vy: u * v + 0.8, vz: Math.sin(a) * r * v, grav: 4, vida: 0.7, cores, tam: 2 }); } };

  // ── etapa 1, no Bosque ──
  C.aberto = () => est.c2?.fase === 'fim';
  /** chegou ao Bosque depois da festa: a carta já boiou até aqui */
  C.entrouNoBosque = () => { if (C.aberto()) S().pronto = true; viagem = 0; const { tronco } = bosque.riacho; tronco.reiniciar(); tronco.m.visible = !!S().fase; };
  /** a festa das lanternas acabou agora, aqui mesmo: a carta chega um respiro depois da última fala */
  C.liberarConvite = () => { if (C.aberto()) { S().pronto = true; folga = 1.5; } };
  /** o passe chegou com o sapo ainda em cima do tronco: ele sai na hora */
  C.liberou = () => { barrou = false; };
  /** névoa que fecha enquanto o tronco desce o riacho (0 a 1) */
  C.nevoa = () => { const f = Math.min(1, viagem / 3.4); return f * f * (3 - 2 * f); };
  C.viajando = () => viagem > 0;
  C.passoBosque = (dt) => {
    relogio(dt); const c = S(), Lu = bosque.npcs.luminho, { tronco } = bosque.riacho; tronco.mover(dt); if (livre()) folga = Math.max(0, folga - dt);
    if (c.pronto && !c.fase && folga <= 0 && livre() && dist(Lu) < 3.8 && sapo.y < Lu.y0 + 1.5) {
      c.fase = 'convite'; tronco.m.visible = true; salvar(); som.carta();
      falar(['LUMINHO: CARTEIRO! LEMBRA DOS SAPOS DO PÂNTANO? CHEGOU UMA CARTA DE LÁ, BOIANDO. MAS ACHO QUE VEIO COM DEFEITO.', 'CARTA: "..."', 'CARTEIRO: ESTÁ EM BRANCO.', 'LUMINHO: VIRA!',
        'CARTA: "DESCULPE A LETRA BAIXA. ESTAMOS SEM VOZ. VENHA. TRAGA A SUA."', 'LUMINHO: O RIACHO GRANDE PASSA LÁ NO FUNDO DO BOSQUE, ATRÁS DAS ÁRVORES. TEM UM TRONCO PARADO NA MARGEM.', 'LUMINHO: É SÓ SUBIR. ELE SABE O CAMINHO. EU ACHO.']);
    }
    const embarcou = c.fase && sapo.sobre?.tronco === tronco && sapo.estado !== 'ar' && !est.trans; if (!embarcou) barrou = false;
    if (!viagem && embarcou && !barrou && !K.podeEntrar('tronco')) barrou = true;   // sem o passe: a tela abre uma vez a cada subida no tronco
    if (!viagem && embarcou && !barrou) { viagem = 0.001; som.lama(0.5); som.agua(0.3); vibrar(20); avisar('ELE SAIU SOZINHO!', 1.8); }
    if (viagem) {
      viagem += dt; tronco.vv += (1.7 - tronco.vv) * (1 - Math.exp(-dt * 0.9));
      if (Math.random() < dt * 9) emitir({ x: tronco.m.position.x - 1.3, y: tronco.m.position.y - 0.05, z: tronco.m.position.z + (Math.random() - 0.5) * 0.7, vx: -0.4, vy: 0.5, vz: 0, grav: 3, vida: 0.5, cores: [7, 12, 6], tam: 1 });
      if (viagem > 2.7 && !est.trans) K.trocar(c.fase === 'convite', () => K.entrar(), () => { viagem = 0; barrou = true; tronco.reiniciar(); const m = bosque.riacho.margem; K.colocar(m.x, m.z, m.rumo); });   // sem internet: ele volta para a margem
    }
  };
  C.alvoBosque = () => { const c = S(), Lu = bosque.npcs.luminho, { tronco } = bosque.riacho; if (!C.aberto() || !c.pronto) return null; if (!c.fase) return { nome: 'LUMINHO', x: Lu.x, z: Lu.z, y: Lu.y0 - 1.2 }; return c.fase === 'convite' && !viagem ? { nome: 'TRONCO DO RIACHO', x: tronco.m.position.x, z: tronco.m.position.z, y: tronco.m.position.y } : null; };
  C.missaoBosque = () => { const c = S(); if (!C.aberto() || !c.pronto) return null; return !c.fase ? 'O LUMINHO TEM UMA CARTA' : viagem ? 'SEGURE O CHAPÉU' : c.fase === 'convite' ? 'SUBA NO TRONCO DO RIACHO GRANDE' : null; };

  // ── no Pântano ──
  /** onde a bolha descansa: no tronco da casa do Cururu, numa folha e no tronco de cima */
  let folha = null;
  const POUSOS = [() => { const T = pantano.troncos[2]; return [PX + T.u, pantano.lirios[0].y + 0.52, PZ + T.v]; }, () => [folha.x, folha.y + 0.52, folha.z], () => { const T = pantano.troncos[3]; return [PX + T.u, pantano.lirios[0].y + 0.52, PZ + T.v]; }];
  C.entrou = () => {
    const c = S(); agenda.length = 0; voo = cena = null; canto = passeio = 0; bolha.treme = bRita.treme = bBoi.treme = 0; c.cartas ??= []; c.quem ??= c.vozes ? ['cururu'] : []; vozearia(); pantano.assentar(); rv = null; avisoBoi = 0;
    if (!c.fase || c.fase === 'convite') { c.fase = 'chegou'; salvar(); }
    extras.entrou(); final.entrou();   // cada um no lugar desta altura da história; a recepção vem depois e muda três deles
    if (c.fase === 'chegou') { gente.receber(); pantano.coaxo(PX, PZ + 26, 1.4); }
    bolha.visivel = c.fase === 'cururu' || c.fase === 'levando'; if (c.fase === 'levando') bolha.por(sapo.x, sapo.y + 1, sapo.z);
    if (c.boi === 2) bBoi.por(sapo.x, sapo.y + 1.2, sapo.z);
  };
  C.saiu = () => { if (!F.pronto) return; agenda.length = 0; cena = null; bolha.visivel = bRita.visivel = bBoi.visivel = false; final.saiu(); extras.saiu(); if (gente.recebendo()) gente.fimRecepcao(); };
  C.podeSoprar = () => !!S().sopro;
  C.vozes = () => S().vozes ?? 0;
  const entregar = (id) => {
    const c = S(); c.cartas.push(id); est.stats.entregas = (est.stats.entregas ?? 0) + 1; gente.npcs[id].vida.festejar?.(3); som.carta(); vibrar([20, 40, 20]); salvar(); falar(CARTAS[id].fala);
    depois(0.6, () => { K.ganharMoedas(18); K.ganharSelos(1); if (c.cartas.length === 4) depois(3.4, () => avisar('AS 4 CARTAS DO PÂNTANO ENTREGUES!', 2.8)); });
  };
  const levar = (dt, B = bolha) => { const k = 1 - Math.exp(-dt * 4.5), x = sapo.x - Math.sin(sapo.rumo) * 0.75 + Math.cos(sapo.rumo) * 0.35, z = sapo.z - Math.cos(sapo.rumo) * 0.75 - Math.sin(sapo.rumo) * 0.35; B.por(B.x + (x - B.x) * k, B.y + (sapo.y + 1.15 + 0.08 * Math.sin(B.t * 2) - B.y) * k, B.z + (z - B.z) * k); };
  /** a bolha entra na boca aberta do velho, ele puxa o ar e espirra: a neblina leva um susto */
  const devolver = (dt) => {
    const n = gente.npcs.cururu, a = cena.t; cena.t += dt; const passou = (s) => a < s && cena.t >= s, bx = n.x + Math.sin(n.rumo) * 0.42, bz = n.z + Math.cos(n.rumo) * 0.42, by = n.y + 0.5;
    if (cena.t < 1.1) { const u = Math.min(1, cena.t / 1.1), s = u * u * (3 - 2 * u); n.tenta = Math.max(n.tenta ?? 0, 1.05); n.depois = 0; bolha.por(cena.de[0] + (bx - cena.de[0]) * s, cena.de[1] + (by - cena.de[1]) * s + 0.7 * Math.sin(Math.PI * s), cena.de[2] + (bz - cena.de[2]) * s); }
    if (passou(1.1)) { bolha.visivel = false; som.estoura(); estouro(bx, by, bz, [15, 4, 10], 16, 1.4); n.tenta = 0; gente.espirrar(); }
    if (passou(1.84)) {
      const c = S(); c.fase = 'ensina'; c.sopro = true; ganhaVoz('cururu'); pantano.coaxo(n.x, n.z, 1.6);
      som.trovao(); som.presente(); vibrar([40, 30, 90]); const dx = Math.sin(n.rumo), dz = Math.cos(n.rumo);
      for (let k = 0; k < 60; k++) { const l = (Math.random() - 0.5) * 1.3, v = 4 + Math.random() * 6, co = Math.cos(l), se = Math.sin(l); emitir({ x: bx, y: by, z: bz, vx: (dx * co - dz * se) * v, vy: 0.3 + Math.random() * 1.6, vz: (dz * co + dx * se) * v, grav: 0.6, vida: 0.6 + Math.random() * 0.6, cores: [7, 6, 10, 13], tam: 1 + (k % 3) }); }
      sapo.sqv = (sapo.sqv ?? 0) - 5; avisar('ATCHIM!', 1.6);
    }
    if (cena.t > 3.4) { cena = null; falar(['TIO CURURU: ATCHIM! ...OPA. ISSO FUI EU?', 'TIO CURURU: ELA VOLTOU! E VOLTOU DESCANSADA, A DANADA. OBRIGADO, MENINO DO CORREIO.', 'CARTEIRO: O SEU ESPIRRO EMPURROU A NEBLINA!',
      'TIO CURURU: É DE FAMÍLIA. CHAMA COAXO DE SOPRO. VOU TE ENSINAR, QUE EU NÃO TENHO NETO.', 'TIO CURURU: SEGURE A NOTA ATÉ O PAPO ENCHER E SOLTE. O VENTO VAI PRA ONDE VOCÊ OLHA: ABRE A NEBLINA E EMPURRA O QUE BOIA.', 'TIO CURURU: TENTA AÍ, PRO LADO DO CANAL. NA MINHA CARA NÃO, QUE EU SOU FRIORENTO.']); }
  };
  // ── quem já tem voz ──
  const vozearia = () => { const c = S(); c.vozes = c.quem.length; pantano.vozes = c.vozes; gente.voz = Object.fromEntries(c.quem.map((id) => [id, true])); if (c.fase === 'pim') gente.voz.pim = true; };   // a Pim nunca perdeu a voz: só escondeu
  const ganhaVoz = (id) => { const c = S(); if (!c.quem.includes(id)) c.quem.push(id); vozearia(); salvar(); };

  // ── etapa 3: a voz da Rita ── a bolha dorme de pose no alto do primeiro arco; com plateia ela desce, e daí em diante só o sopro a leva
  let ARCOS = null, POUSO_R = null; const ALCANCE = 4.6;
  let rv = null, dicaR = 0, avisoBoi = 0;   // rv: { v: [dx, dz], vel } voando, ou { de, t } voltando para o pouso
  const naEtapa = () => S().fase === 'vozes', temRita = () => naEtapa() && !S().quem.includes('rita'), temBoi = () => naEtapa() && !S().quem.includes('maestro');
  const pega = (dx, dz) => { const ex = bRita.x - sapo.x, ez = bRita.z - sapo.z, d = Math.hypot(ex, ez); return d < 0.9 || (d < ALCANCE && (ex * dx + ez * dz) / d > 0.6); };   // bem embaixo dela, qualquer lado vale
  /** para onde ela iria com este sopro: 'passa', 'galho' ou 'fora' */
  const preve = (dx, dz) => { const A = ARCOS[S().arco ?? 0], du = A.x - bRita.x; if (dx < 0.2) return 'fora'; const m = Math.abs(bRita.z + dz / dx * du - A.z); return m < 0.66 ? 'passa' : m < 1.5 ? 'galho' : 'fora'; };
  const passoRita = (dt) => {
    const c = S(), i = c.arco ?? 0, d = dist(bRita); if (cena?.id === 'rita') return; bRita.visivel = temRita(); if (!bRita.visivel) return;
    if ((c.rita ?? 0) < 2) {
      const A = ARCOS[0]; bRita.por(A.x, A.y + A.r + 0.62 + 0.06 * Math.sin(bRita.t * 1.6), A.z);
      if (d < 8 && !c.rita && livre()) { c.rita = 1; salvar(); falar(['CARTEIRO: TEM UMA BOLHA COR-DE-ROSA PRESA LÁ NOS GALHOS... E ELA ESTÁ FAZENDO POSE.', 'CARTEIRO: É A VOZ DA RITA, COM CERTEZA. ACHO QUE ELA SÓ DESCE COM PLATEIA.']); }
    } else if (rv?.v) {
      const ant = bRita.x, A = ARCOS[i], x = bRita.x + rv.v[0] * rv.vel * dt, z = bRita.z + rv.v[1] * rv.vel * dt; rv.t += dt; rv.vel *= Math.exp(-dt * 0.75); bRita.por(x, bRita.y + (A.y + 0.05 - bRita.y) * (1 - Math.exp(-dt * 3)), z);
      if (Math.random() < dt * 30) emitir({ x: x - rv.v[0] * 0.5, y: bRita.y + (Math.random() - 0.5) * 0.5, z: z - rv.v[1] * 0.5, vx: rv.v[0], vy: 0, vz: rv.v[1], grav: 0, vida: 0.4, cores: [7, 14, 13], tam: 1 });
      if (ant < A.x && x >= A.x) {
        const m = Math.abs(z - A.z);
        if (m < 0.66) {   // passou!
          c.arco = i + 1; salvar(); som.notaPedra([554, 659, 831][i]); som.presente(); vibrar([15, 20, 30]); for (let k = 0; k < 26; k++) { const a = k * 0.242; emitir({ x: A.x, y: A.y + Math.cos(a) * 0.9, z: A.z + Math.sin(a) * 0.9, vx: 0.8, vy: Math.cos(a) * 1.4, vz: Math.sin(a) * 1.4, grav: 0.5, vida: 0.8, cores: [14, 10, 7], tam: 2 }); }
          if (i === 2) { rv = null; comecar('rita', bRita); } else { avisar(['UM ARCO! ELA MANDOU UM BEIJO', 'DOIS ARCOS! SÓ FALTA UM'][i], 2); rv = { de: [x, bRita.y, z], t: 0 }; }
          return;
        }
        if (m < 1.5) { som.galho(); vibrar(25); bRita.treme = 1.6; estouro(x, bRita.y, z, [11, 3, 14], 14, 1.6); avisar(i ? 'NO GALHO! ELA VOLTOU PARA O ARCO DE ANTES' : 'NO GALHO! ELA VOLTOU PARA O COMEÇO', 2.4); rv = { de: [x, bRita.y, z], t: 0 }; return; }
      }
      if (rv.vel < 0.55 || x > A.x + 0.6) { avisar(x > A.x ? 'PASSOU POR FORA DO ARCO' : 'FALTOU VENTO: ENCHA MAIS O PAPO', 2); rv = { de: [x, bRita.y, z], t: 0 }; }
    } else {
      const p = POUSO_R[i]; if (rv) { rv.t = Math.min(1, rv.t + dt / 1.3); const s = rv.t * rv.t * (3 - 2 * rv.t); bRita.por(rv.de[0] + (p[0] - rv.de[0]) * s, rv.de[1] + (p[1] - rv.de[1]) * s + 0.5 * Math.sin(Math.PI * rv.t), rv.de[2] + (p[2] - rv.de[2]) * s); if (rv.t >= 1) rv = null; } else bRita.por(p[0], p[1] + 0.07 * Math.sin(bRita.t * 1.7), p[2]);
      // enchendo o papo perto dela: fiapos de vento mostram o caminho. Verde passa, branco não
      dicaR -= dt; if (sapo.sopro !== null && sapo.sopro !== undefined && dicaR <= 0) { dicaR = 0.07; const dx = Math.sin(sapo.rumo), dz = Math.cos(sapo.rumo); if (pega(dx, dz)) { const bom = preve(dx, dz) === 'passa'; for (let k = 1; k < 9; k++) emitir({ x: bRita.x + dx * k * 0.36, y: bRita.y, z: bRita.z + dz * k * 0.36, vx: dx * 0.6, vy: 0, vz: dz * 0.6, grav: 0, vida: 0.12, cores: bom ? [11] : [7], tam: k % 2 ? 2 : 1 }); } }
    }
  };
  const soprouRita = (dx, dz) => { const c = S(); if (!temRita() || cena || (c.rita ?? 0) < 2 || rv || !pega(dx, dz)) { if (temRita() && (c.rita ?? 0) < 2 && dist(bRita) < 6) avisar('ELA NEM OLHOU. DIVA GOSTA É DE APLAUSO: UM TOQUE NA NOTA', 2.6); return; } rv = { v: [dx, dz], vel: 3.2, t: 0 }; bRita.treme = 0.8; som.escapa(); };

  // ── etapa 4: a voz do Maestro ── afundou embaixo do Seu Jaca: só se ouvem (e se veem) as batidas
  const lugarBoi = () => { const n = gente.npcs.jaca; return [n.x + Math.sin(n.rumo) * 0.9, n.y + 0.12, n.z + Math.cos(n.rumo) * 0.9]; }, pertoJaca = () => gente.npcs.jaca.dorso.reduce((m, s) => Math.min(m, Math.hypot(s.x - sapo.x, s.z - sapo.z)), 99);
  const passoBoi = (dt) => {
    const c = S(); if (cena?.id === 'maestro') return; bBoi.visivel = temBoi(); if (!bBoi.visivel || cena?.tipo === 'jaca') return;
    if (c.boi === 2) { levar(dt, bBoi); if (livre() && dist(gente.npcs.maestro) < 2.9 && sapo.estado !== 'ar') comecar('maestro', bBoi); return; }
    bBoi.por(...lugarBoi()); const d = dist(bBoi); avisoBoi -= dt;
    if (d < 17 && !c.boi && livre()) { c.boi = 1; salvar(); falar(['CARTEIRO: BUM... BUM... ISSO É TROVÃO?', 'CARTEIRO: TROVÃO NÃO TEM COMPASSO. É A VOZ DO MAESTRO! DE TÃO GRAVE, AFUNDOU EM ALGUM LUGAR.']); }
    else if (pertoJaca() < 1.5 && avisoBoi <= 0 && livre()) { avisoBoi = 25; falar(['CARTEIRO: AS BATIDAS VÊM DE BAIXO DESTE TRONCO ENORME. E ELE NÃO SAI DO LUGAR.', c.cartas.includes('jaca') ? 'CARTEIRO: SE BEM QUE ESTE TRONCO LÊ CARTA. UM TOQUE BAIXINHO, BEM PERTINHO, SÓ POR EDUCAÇÃO.' : 'CARTEIRO: SERÁ QUE TEM ALGUÉM EM CASA? VOU DAR UM TOQUE, BAIXINHO.']); }
  };
  const levantaJaca = (dt) => {   // ele conversa, se levanta com a maior calma, e a voz sai de baixo da barriga
    const n = gente.npcs.jaca, ant = cena.t; cena.t += dt; const t = cena.t, passou = (s) => ant < s && t >= s; n.acordado = 12; n.prox = 9; n.bal.texto = null; n.bal.t = 0; n.bal.calado = 6;
    if (passou(0.8)) falar([...(S().cartas.includes('jaca') ? [] : ['CARTEIRO: O TRONCO ABRIU O OLHO!']), 'SEU JACA: (BOA TARDE... O SENHOR TAMBÉM ESTÁ OUVINDO UMAS BATIDAS?...)', 'CARTEIRO: VÊM DEBAIXO DA SUA BARRIGA, SEU JACA. É A VOZ DO MAESTRO.', 'SEU JACA: (AH... ERA ISSO QUE ESTAVA FAZENDO CÓCEGAS. PODE LEVAR. COM LICENÇA, EU LEVANTO...)']);
    if (t > 0.8 && est.falas.length) { cena.t = Math.min(t, 1.4); return; }
    if (passou(1.45)) { som.rangido(); som.lama(1); vibrar([30, 40, 60]); }
    gente.erguer(Math.min(1, Math.max(0, (t - 1.45) / 1.1)) * (1 - Math.min(1, Math.max(0, (t - 4.2) / 1.2))));
    if (t > 1.45 && t < 2.6 && Math.random() < dt * 30) emitir({ x: n.x + (Math.random() - 0.5) * 2.4, y: n.y + 0.1, z: n.z + (Math.random() - 0.5) * 0.9, vx: 0, vy: 1.4, vz: 0, grav: 6, vida: 0.5, cores: [4, 2, 15], tam: 2 });
    if (t > 2.5) { if (passou(2.5)) { bBoi.treme = 1.4; som.bum(1); vibrar(60); } const k = 1 - Math.exp(-dt * 3), x = n.x + (sapo.x - n.x) * 0.62, z = n.z + (sapo.z - n.z) * 0.62; bBoi.por(bBoi.x + (x - bBoi.x) * k, bBoi.y + (n.y + 1.25 - bBoi.y) * k, bBoi.z + (z - bBoi.z) * k); } else bBoi.por(...lugarBoi());
    if (passou(3.6)) { const c = S(); c.boi = 2; salvar(); som.carta(); estouro(bBoi.x, bBoi.y, bBoi.z, [9, 4, 10], 24, 2); }
    if (t > 5.4) { cena = null; gente.erguer(0); falar(['CARTEIRO: NOSSA, COMO PESA! VOZ GRAVE É GRAVE MESMO.', 'SEU JACA: (VOLTE SEMPRE... EU NÃO SAIO DAQUI...)']); }
  };

  // ── a voz volta para a dona ou para o dono (Rita e Maestro) ──
  const VOLTA = {
    rita: { quem: 'RITA RÃ', nota: 'LÁ-LÁ-LÁÁÁ!', cores: [14, 10, 7], fala: ['RITA RÃ: LÁ-LÁ-LÁÁÁ! ...AI, QUE SAUDADE QUE EU ESTAVA DE MIM.', 'RITA RÃ: VOCÊ VIU O MEU NÚMERO? TRÊS ARCOS, SEM REDE! EU ESTAVA DIVINA.', 'CARTEIRO: EU SÓ SOPREI.', 'RITA RÃ: TODA DIVA PRECISA DE UM VENTILADOR, QUERIDO.'] },
    maestro: { quem: 'MAESTRO BOI', nota: 'BOOOM!', cores: [9, 10, 4], fala: ['MAESTRO BOI: BOOOM! ...PERDÃO. ELA ESTAVA GUARDADA.', 'CARTEIRO: SEU MAESTRO, O QUE FOI QUE ACONTECEU COM TODO MUNDO?', 'MAESTRO BOI: A CULPA FOI MINHA. EU QUIS A NOTA MAIS COMPRIDA DO MUNDO.', 'MAESTRO BOI: FOI UMA NOTA LINDA. MAS FOI MINHA.'] },
  };
  const comecar = (id, B) => { const n = gente.npcs[id]; cena = { tipo: 'volta', id, B, t: 0, de: [B.x, B.y, B.z] }; n.bal.texto = null; n.bal.t = 0; n.bal.calado = 14; };
  const voltaVoz = (dt) => {
    const { id, B } = cena, n = gente.npcs[id], V = VOLTA[id], ant = cena.t; cena.t += dt; const t = cena.t, passou = (s) => ant < s && t >= s, bx = n.x + Math.sin(n.rumo) * 0.42, bz = n.z + Math.cos(n.rumo) * 0.42, by = n.y + (id === 'rita' ? 0.95 : 1.05), D = id === 'rita' ? 1.7 : 1.2;
    B.visivel = t < D; const u = Math.min(1, t / D), s = u * u * (3 - 2 * u); if (t < D) { n.tenta = Math.max(n.tenta ?? 0, 1.05); n.depois = 0; B.por(cena.de[0] + (bx - cena.de[0]) * s, cena.de[1] + (by - cena.de[1]) * s + 0.8 * Math.sin(Math.PI * s), cena.de[2] + (bz - cena.de[2]) * s); }
    if (passou(D)) { som.estoura(); estouro(bx, by, bz, V.cores, 18, 1.5); n.tenta = 0; }
    if (passou(D + 0.7)) {
      ganhaVoz(id); n.canta = som.frase(V.quem, 0.55); n.vida.festejar?.(3); pantano.coaxo(n.x, n.z, 1.6); som.presente(); vibrar([40, 30, 90]); if (id === 'maestro') som.bum(1);
      for (let k = 0; k < 54; k++) { const a = k * 0.349, v = 3 + (k % 3) * 1.6; emitir({ x: bx, y: by, z: bz, vx: Math.cos(a) * v, vy: 0.4 + (k % 5) * 0.3, vz: Math.sin(a) * v, grav: 0.8, vida: 0.9, cores: V.cores, tam: 1 + (k % 3) }); }
      if (dist(n) < 6) sapo.sqv = (sapo.sqv ?? 0) - 4; avisar(V.nota, 1.8);
    }
    if (t > D + 3.2) { cena = null; const c = S(); if (c.quem.length > 2) { c.fase = 'ensaio'; } salvar(); falar([...V.fala, ...(c.quem.length > 2 ? ['CARTEIRO: TRÊS VOZES! JÁ DÁ PARA ENSAIAR.', id === 'rita' ? 'RITA RÃ: EU VOU NA FRENTE, QUE ESTRELA CHEGA ANTES. TE ESPERO NA CONCHA!' : 'MAESTRO BOI: TODOS AO PALCO! ISTO É, OS QUE JÁ CHEGARAM.'] : [])]); }
  };
  /** as três bolhas soltas: corpo, anéis e som */
  const mostra = (B, dt, alcance, escala, toca, calada) => { if (!B.visivel) { B.passo(dt, { canta: 0 }); return; } const d = dist(B), corpo = B !== bBoi || S().boi === 2 || !!cena; if (B.passo(dt, { canta: calada ? 0 : Math.max(0.35, 1.2 - d / alcance), corpo: corpo && !pantano.esconde(B.x, B.z, 0.6, sapo), escala }) && d < alcance && !est.falas.length) toca(Math.max(0.12, 1 - d / alcance), d); };

  // o final e os extras nascem com o mapa (o código deles vem junto com o do Pântano). Antes disso, só o que o resto do jogo pergunta de longe
  const nada = () => {}, F = adiado({}), final = F.d, E = adiado({ correndo: () => false, fino: () => false, antesDoCoaxo: nada, passoFino: nada, livro: () => ultimaPagina(S()) }), extras = C.extras = E.d;
  K.quando('pantano', () => {
    const { criarFinal, criarExtras } = K.parte(); folha = pantano.lirios.filter((l) => !l.tronco).reduce((m, l) => { const d = (q) => Math.hypot(q.x - PX + 18.6, q.z - PZ + 8.7); return !m || d(l) < d(m) ? l : m; }, null);
    ARCOS = pantano.arcos; POUSO_R = [[-1.1, -0.5], [0.8, -0.05], [0.75, 0]].map(([du, dv], i) => { const A = ARCOS[i ? i - 1 : 0]; return [A.x + du, 2.0, A.z + dv]; });
    F.poe(criarFinal({ ...K, S, dist, livre, depois, estouro, ganhaVoz, vozearia, ocupada: () => !!cena }));
    E.poe(criarExtras({ ...K, livro: () => ultimaPagina(S()), S, dist, depois, livre: () => livre() && !cena && !final.ocupado(), ocupada: () => !!cena || final.ocupado() || gente.recebendo() }));
  });
  C.passo = (dt) => {
    relogio(dt); const c = S(), G = gente.npcs;
    if (c.fase === 'chegou') {
      if (!gente.recebendo() && livre()) {
        if (!passeio) { passeio = 1; falar(['CARTEIRO: OS TRÊS ABRIRAM A BOCA AO MESMO TEMPO... E NÃO SAIU NADA.', 'CARTEIRO: E QUE NEBLINA! MAS O MEU COAXO É VENTO: UM TOQUE NA NOTA ABRE UMA CLAREIRA.']); }
        else if (dist(G.ladislau) < 2.15) {
          c.fase = 'cururu'; bolha.visivel = true; salvar();
          falar(['LADISLAU: ALTO LÁ! DE LADO! ...AH, É O CORREIO. PODE SER DE FRENTE MESMO.', 'LADISLAU: EU SOU O LADISLAU, CUIDO DO CAIS. SOU DOS POUCOS AQUI QUE AINDA FALAM.', 'CARTEIRO: O QUE ACONTECEU COM A VOZ DELES?',
            'LADISLAU: O GRANDE CONCURSO DA NOTA MAIS COMPRIDA. IDEIA DO MAESTRO. NINGUÉM QUIS PERDER: TRÊS DIAS SEGUIDOS NA MESMA NOTA!', 'LADISLAU: AS VOZES CANSARAM, TIRARAM FÉRIAS E FORAM DORMIR EM BOLHAS DE LAMA. SEM CANTO, A NEBLINA DEITOU E NÃO LEVANTOU MAIS.',
            'LADISLAU: CUIDADO COM A LAMA GROSSA: QUATRO PASSOS E VOCÊ ATOLA. PRA SAIR, SEGURE O PULO ATÉ 3/4. TRONCO É QUE É CALÇADA.', 'LADISLAU: E LEVA ESTAS QUATRO CARTAS, QUE ESTAVAM PARADAS: RITA, OS TRIGÊMEOS, UM TAL DE "TRONCO DO PEDREGAL" E... LADISLAU. OLHA SÓ, SOU EU!']);
        }
      }
    } else if (livre() && !cena && !final.ocupado()) {
      for (const id in CARTAS) if (!c.cartas.includes(id) && dist(G[id]) < CARTAS[id].r && Math.abs(G[id].y - sapo.y) < 1.8 && (id !== 'jaca' || G.jaca.acordado > 0)) { entregar(id); if (id === 'ladislau') falar(['LADISLAU: AH! OUVI UMA BOLHA CANTAROLANDO LÁ NO CANAL DOS TRONCOS, NA FRENTE DA CASA DO TIO CURURU.', 'LADISLAU: SEMPRE À ESQUERDA. OU À DIREITA, SE VOCÊ FOR DE COSTAS.']); break; }
    }
    if (c.fase === 'cururu') {
      const i = Math.min(2, c.bolha ?? 0), p = POUSOS[i]();
      if (voo) {   // escapuliu: um arco até o próximo pouso
        voo.t += dt / 1.1; const u = Math.min(1, voo.t), s = u * u * (3 - 2 * u); bolha.por(voo.de[0] + (p[0] - voo.de[0]) * s, voo.de[1] + (p[1] - voo.de[1]) * s + 1.9 * Math.sin(Math.PI * u), voo.de[2] + (p[2] - voo.de[2]) * s); if (u >= 1) { voo = null; som.quique(); bolha.treme = 1; }
      } else {
        bolha.por(p[0], p[1] + 0.05 * Math.sin(bolha.t * 1.9), p[2]); const d = dist(bolha), dy = bolha.y - sapo.y;
        if (d < 9 && !c.ouviu && livre()) { c.ouviu = true; falar(['CARTEIRO: TEM ALGUÉM CANTAROLANDO NO MEIO DO CANAL... BAIXINHO, DORMINDO.', 'CARTEIRO: OS ANÉIS ATRAVESSAM A NEBLINA! É SÓ CHEGAR PERTO E ENCOSTAR.']); }
        if (d < 1.0 && dy > -0.9 && dy < 1.25) {
          if (sapo.nadando) { if (!(C.molhou > est.t)) { C.molhou = est.t + 5; bolha.treme = 1; avisar('PATA MOLHADA ESCORREGA: SUBA PARA PEGAR', 2.2); } }
          else {
            c.bolha = i + 1; bolha.treme = 1.4; vibrar([15, 25, 15]);
            if (i < 2) { voo = { t: 0, de: [bolha.x, bolha.y, bolha.z] }; som.escapa(); avisar(i ? 'DE NOVO! SÓ MAIS UMA!' : 'ELA ESCAPULIU! VÁ ATRÁS', 2.2); estouro(bolha.x, bolha.y, bolha.z, [15, 4, 10], 10, 1.2); }
            else { c.fase = 'levando'; som.carta(); estouro(bolha.x, bolha.y, bolha.z, [10, 9, 7], 26, 2); falar(['CARTEIRO: PEGUEI! ELA NEM ACORDOU.', 'CARTEIRO: VEM, VOZ. TEM UM VELHINHO COM FRIO TE ESPERANDO EM CASA.']); salvar(); }
          }
        }
      }
    } else if (c.fase === 'levando') {
      if (!cena) { levar(dt); const n = G.cururu; if (livre() && dist(n) < 2.7 && sapo.estado !== 'ar' && !sapo.nadando) { cena = { t: 0, de: [bolha.x, bolha.y, bolha.z] }; n.bal.texto = null; n.bal.t = 0; n.bal.calado = 12; } }
      else devolver(dt);
    } else if (cena && !cena.tipo) devolver(dt);
    if (cena?.tipo === 'volta') voltaVoz(dt); else if (cena?.tipo === 'jaca') levantaJaca(dt);
    passoRita(dt); passoBoi(dt); final.passo(dt); extras.passo(dt);
    mostra(bRita, dt, 13, cena?.id === 'rita' ? 1 - 0.5 * Math.min(1, cena.t / 1.7) : 1, (k) => som.cantarola(k * 0.8), !!rv?.v || cena?.id === 'rita');
    mostra(bBoi, dt, 22, c.boi === 2 ? 1.15 : 1.35, (k, d) => { som.bum(k); if (d < 7) vibrar(20); if (c.boi === 2) { sapo.sqv = (sapo.sqv ?? 0) - 0.9; } }, cena?.id === 'maestro');
    if (bolha.visivel) {
      const d = dist(bolha), corpo = !pantano.esconde(bolha.x, bolha.z, 0.6, sapo), puxa = cena ? Math.min(1, cena.t) : voo ? 0.7 : 0;
      const nota = bolha.passo(dt, { canta: c.fase === 'levando' ? 0 : Math.max(0.35, 1 - d / 16), corpo, puxa, escala: cena && c.fase === 'levando' ? 1 - 0.55 * Math.min(1, cena.t / 1.1) : 1 });
      if (nota && d < 15 && !est.falas.length) { canto++; som.cantarola(Math.max(0.12, 1 - d / 15)); if (d < 6) vibrar(8); }
    } else bolha.passo(dt, { canta: 0 });
  };
  /** na hora do espirro a câmera vai para o lado: aparecem o velho, a bolha e o carteiro */
  C.olhar = () => {
    if (cena?.tipo === 'jaca') { const n = gente.npcs.jaca, a = Math.atan2(sapo.x - n.x, sapo.z - n.z), lado = Math.sin(a - n.rumo) > 0 ? 1 : -1; return { rumo: n.rumo + lado * 0.95, x: n.x + Math.sin(n.rumo) * 1.2, z: n.z + Math.cos(n.rumo) * 1.2, dist: 5.2, k: 0.8 }; }
    if (cena?.tipo === 'volta') { const n = gente.npcs[cena.id]; return { rumo: n.rumo + 0.9, x: n.x, z: n.z, dist: 4.2, k: 0.85 }; }
    return final.olhar() ?? olharCururu();
  };
  const olharCururu = () => ((cena && !cena.tipo) || (S().fase === 'ensina' && est.falas.length) ? { rumo: gente.npcs.cururu.rumo + 1.15, x: gente.npcs.cururu.x, z: gente.npcs.cururu.z } : null);
  C.ocupado = () => (!!cena && (!!cena.tipo || cena.t < 3.4)) || final.preso() || extras.preso();
  C.coaxou = () => {
    for (const B of [bolha, bRita, bBoi]) if (B.visivel && dist(B) < 11) B.treme = 1.2; if (cena) return; const c = S();
    if (temRita() && c.rita === 1 && dist(bRita) < 7.5 && livre()) { c.rita = 2; c.arco = 0; salvar(); rv = { de: [bRita.x, bRita.y, bRita.z], t: 0 }; som.escapa(); falar(['CARTEIRO: BRAVO! BRAVÍSSIMO!', 'CARTEIRO: DESCEU! AGORA É SOPRAR, E ELA PASSA POR DENTRO DOS ARCOS DE FLOR ATÉ A RITA.', 'CARTEIRO: SEM ENCOSTAR NOS GALHOS, QUE ELA É SENSÍVEL.']); }
    else if (temBoi() && c.boi !== 2 && pertoJaca() < 2.3) { c.boi ??= 1; cena = { tipo: 'jaca', t: 0 }; }
    else final.coaxou();
  };
  C.soprou = (dx, dz, alc = 1) => {
    const c = S(), n = gente.npcs.cururu, ex = n.x - sapo.x, ez = n.z - sapo.z, d = Math.hypot(ex, ez), naCara = d < 4.5 && (ex * dx + ez * dz) / (d || 1) > 0.86;
    extras.soprou(dx, dz, alc); if (extras.correndo()) return;
    if (S().fase === 'grande' || S().fase === 'pim') { final.soprou(dx, dz); return; }
    soprouRita(dx, dz); if (temBoi() && c.boi !== 2 && pertoJaca() < 3.5 && !cena) gente.diz('jaca', '(QUE BRISA BOA...)', 3); 
    if (naCara) { n.esp = 0; n.soltou = false; gente.diz('cururu', n.bal.ult === 'NA MINHA CARA NÃO, MENINO!' ? 'BRRR! MIRA PRO OUTRO LADO!' : 'NA MINHA CARA NÃO, MENINO!', 3); }
    if (c.fase !== 'ensina') return; c.fase = 'vozes'; salvar();
    depois(1.5, () => { som.presente(); falar([naCara ? 'TIO CURURU: ATCHIM! ...EU FALEI NA MINHA CARA NÃO. MAS FOI UM BELO SOPRO.' : 'TIO CURURU: ISSO, SIM! ESSE DERRUBOU ATÉ UMA MEIA DO VARAL.', 'TIO CURURU: TRONCO DE FAIXA VERMELHA NÃO ANDA SOZINHO. SUBA NELE E SOPRE PRA TRÁS, QUE ELE VAI PRA FRENTE. É ASSIM QUE SE CHEGA NO SPA DA RITA.', 'TIO CURURU: AINDA FALTAM VOZES. MAS UMA CANTIGA COMEÇA COM UM SAPO SÓ.']); avisar('VOCÊ APRENDEU: COAXO DE SOPRO!', 3); });
  };
  const faltam = () => { const c = S(); return c.fase === 'chegou' ? [] : Object.keys(CARTAS).filter((id) => !c.cartas?.includes(id)); };
  C.alvo = () => {
    const x = extras.alvo(); if (extras.correndo()) return x; const c = S(), G = gente.npcs, em = (n, nome) => ({ nome, x: n.x, z: n.z, y: n.y });
    if (c.fase === 'chegou') return gente.recebendo() ? null : em(G.ladislau, 'LADISLAU');
    if (c.fase === 'cururu') return Math.hypot(sapo.x - PX + 18, sapo.z - PZ) > 8 && !c.bolha ? { nome: 'CANAL DOS TRONCOS', x: PX - 17, z: PZ, y: 0.4 } : { nome: 'BOLHA', x: bolha.x, z: bolha.z, y: bolha.y - 0.3 };
    if (c.fase === 'levando') return cena ? null : em(G.cururu, 'TIO CURURU');
    if (c.fase === 'ensina' || cena) return null;
    if (c.boi === 2 && temBoi()) return em(G.maestro, 'MAESTRO BOI'); if (final.manda()) return final.alvo();
    if (temRita() && c.rita && dist(bRita) < 14) return c.rita === 2 ? { nome: `ARCO ${(c.arco ?? 0) + 1}`, x: ARCOS[c.arco ?? 0].x, z: ARCOS[c.arco ?? 0].z, y: ARCOS[c.arco ?? 0].y + 0.4 } : { nome: 'VOZ DA RITA', x: bRita.x, z: bRita.z, y: bRita.y - 0.3 };
    if (temBoi() && c.boi === 1 && dist(bBoi) < 16) return pertoJaca() < 3 ? null : { nome: 'BUM... BUM...', x: bBoi.x, z: bBoi.z, y: bBoi.y + 0.6 };
    const l = [...(x ? [x] : []), ...(temRita() ? [{ nome: 'LAMAÇAL DO SPA', x: PX + 14.4, z: PZ, y: 0.6 }] : []), ...(temBoi() ? [{ nome: 'BATIDAS NO PEDREGAL', x: bBoi.x, z: bBoi.z, y: bBoi.y + 0.6 }] : []), ...faltam().map((id) => em(G[id], NOME[id]))]; return l.length ? l.reduce((m, o) => (dist(o) < dist(m) ? o : m)) : null;
  };
  C.missao = () => {
    if (extras.correndo()) return extras.missao(); const c = S(), n = 4 - faltam().length, cartas = `CARTAS ${n}/4`;
    if (c.fase === 'chegou') return gente.recebendo() ? null : 'FALE COM O CARANGUEJO DO CAIS';
    if (c.fase === 'cururu') return c.ouviu ? `PEGUE A BOLHA QUE CANTAROLA ${c.bolha ?? 0}/3` : 'ACHE A BOLHA QUE CANTAROLA NO CANAL';
    if (c.fase === 'levando') return 'LEVE A VOZ PARA O TIO CURURU';
    if (c.fase === 'ensina') return cena || est.falas.length ? null : 'SEGURE A NOTA, ESPERE O PAPO ENCHER E SOLTE';
    if (cena) return null; if (final.manda()) return final.missao();
    if (temBoi() && c.boi === 2) return 'LEVE A VOZ PESADA AO MAESTRO';
    if (temRita() && c.rita && dist(bRita) < 12) return c.rita === 1 ? 'ELA QUER PLATEIA: TOQUE NA NOTA' : `SOPRE A BOLHA PELOS ARCOS ${c.arco ?? 0}/3`;
    if (temBoi() && c.boi === 1 && dist(bBoi) < 14) return pertoJaca() < 3 ? 'UM TOQUE BAIXINHO PERTO DO TRONCO' : 'SIGA AS BATIDAS PELA NEBLINA';
    const x = extras.missao(); if (x) return x; if (c.fase === 'fim' && n === 4 && extras.resto()) return extras.resto();
    return n === 4 ? `VOZES ${c.vozes ?? 0}/4` : `VOZES ${c.vozes ?? 0}/4 ${cartas}`;
  };
  C.podeVoltar = () => !extras.correndo() && S().fase !== 'chegou' && Math.hypot(pantano.chegada.x - sapo.x, pantano.chegada.z + 1 - sapo.z) < 1.5;
  C.bolha = bolha; C.bolhas = { rita: bRita, maestro: bBoi }; C.final = final; C.livreRita = () => !rv;
  /** a bolha da Rita está ao alcance: a dica dos arcos vale mais que a do tronco */
  C.soprandoRita = () => temRita() && S().rita === 2 && dist(bRita) < ALCANCE; C.cena = () => cena?.t ?? -1; return C;
}
