// Capítulo 3, etapas 5 e 6. Falta uma: a Pim, que canta sozinha no fundo do Pedregal e só confia em quem chega devagar. O Grande
// Ensaio: a cada voz um círculo se fecha em volta do cantor; o sopro (ou, na Pim, o toque) na hora certa abre um quarto do Pântano.
import * as THREE from 'three';
import { rgb3 } from './material.js';
import { criarBolha } from './pantano-bolha.js';

const PERTO_P = [5.4, 4.2, 3.1, 2.1];   // a que distância ela escuta a 1ª, 2ª, 3ª e 4ª resposta
const RODADAS = [
  { id: 'cururu', quem: 'TIO CURURU', T: 3.6, folga: 0.5, r: 0.62, y: 0.5, cores: [9, 10, 15], ok: ['ISSO! O CANAL APARECEU!'] },
  { id: 'rita', quem: 'RITA RÃ', T: 3.3, folga: 0.46, r: 0.66, y: 0.62, cores: [14, 10, 7], ok: ['BRAVA! O SPA APARECEU!'] },
  { id: 'maestro', quem: 'MAESTRO BOI', T: 3.0, folga: 0.42, r: 0.84, y: 0.75, cores: [8, 9, 10], ok: ['BOOOM! O PEDREGAL APARECEU!'] },
  { id: 'pim', quem: 'PIM', T: 3.0, folga: 0.45, r: 0.36, y: 0.3, cores: [11, 10, 7], ok: ['...!'] },
];
const DESAFINA = { cururu: ['CRÓ-ÉÉÉC! ...ENTROU UMA MEIA NA MINHA GOELA.', 'CRÓ-ATCHIM!'], rita: ['LÁ-LÁ-QUÉÉÉ! ...ISSO FOI O VENTO.', 'QUÉC! NINGUÉM OUVIU. NINGUÉM.'], maestro: ['BOOO-PRRRT! ...PERDÃO.', 'BUÉÉÉM! DE NOVO, DO COMEÇO.'], pim: ['...IC!', 'CR... ...IC! OUTRA VEZ?'] };
const BAC = 'float ba2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); } float ba(vec2 a){ return ba2(0.25 * a) * 0.0625 + ba2(0.5 * a) * 0.25 + ba2(a); }';

/** o círculo que se fecha: um anel que encolhe até encostar no anel tracejado em volta do cantor */
function criarCirculo(cena) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const u = { alturaTela: { value: 200 }, raio: { value: 1 }, alvo: { value: 0.6 }, cor: { value: rgb3(7) }, cor2: { value: rgb3(10) }, tempo: { value: 0 } }, V4 = new THREE.Vector4();
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: u,
    vertexShader: 'uniform float alturaTela, raio, alvo; varying float px, ra; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; float e = alturaTela * projectionMatrix[1][1] / gl_Position.w, R = max(raio, alvo) + 0.05; px = e * R + 4.0; ra = R + 4.0 / e; gl_PointSize = px; }',
    fragmentShader: `uniform float raio, alvo, tempo; uniform vec3 cor, cor2; varying float px, ra; ${BAC} void main(){ vec2 c = (gl_PointCoord - 0.5) * 2.0; float r = length(c) * ra, e = 2.0 * ra / px; if (abs(r - raio) < e * 1.35) { gl_FragColor = vec4(abs(r - raio) < e * 0.6 ? cor : cor2, 1.0); return; } if (abs(r - alvo) < e * 0.8 && fract(atan(c.y, c.x) * 2.546 + tempo * 0.4) < 0.55) { gl_FragColor = vec4(cor2, 1.0); return; } discard; }` }));
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.onBeforeRender = (rd) => { u.alturaTela.value = rd.getCurrentViewport(V4).w; }; cena.add(m);
  return { m, por(x, y, z, raio, alvo, cor, cor2, t) { m.visible = true; m.position.set(x, y, z); u.raio.value = raio; u.alvo.value = alvo; u.cor.value = rgb3(cor); u.cor2.value = rgb3(cor2); u.tempo.value = t; }, some() { m.visible = false; } };
}

export function criarFinal(K) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, pantano, gente, PANTANO, S, dist, livre, depois, estouro, ganhaVoz } = K, F = {}, PX = PANTANO.x, PZ = PANTANO.z, G = gente.npcs;
  const bPim = criarBolha(pantano.cena, { canto: 11 }), circulo = criarCirculo(pantano.cena), PALCO = { x: PX, z: PZ + 0.9 };
  let pim = null, rod = null, cena = null, tt = 0, canta = 6; const rapido = () => Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0), noPalco = (r = 3.3) => Math.hypot(sapo.x - PX, sapo.z - PZ - 0.6) < r && sapo.y > 0.4;
  /** onde cada um fica nesta altura da história */
  const lugarDe = (id) => { const f = S().fase; if (id === 'pim') return f === 'grande' ? (S().pimPote ? 'palco' : 'pote') : f === 'fim' ? 'palco' : 'casa'; if (f === 'grande') return 'palco'; if (f === 'ensaio') return id === 'maestro' ? 'casa' : 'palco'; return f === 'fim' && (id === 'maestro' || K.manha()) ? 'palco' : 'casa'; };
  F.entrou = () => {
    const c = S(), f = c.fase; pim = rod = cena = null; bPim.visivel = false; circulo.some(); canta = 6; if (f === 'grande') c.pimPote = true; pantano.abrirQuartos(f === 'fim' ? 4 : f === 'grande' ? Math.min(3, c.ensaio ?? 0) : 0, true);
    for (const id of ['cururu', 'rita', 'maestro', 'pim']) gente.levar(id, lugarDe(id)); gente.corajosa = f === 'grande' || f === 'fim'; gente.calma = f === 'pim'; gente.quietos = false;
  };
  F.saiu = () => { pim = rod = cena = null; bPim.visivel = false; circulo.some(); gente.quietos = gente.calma = gente.corajosa = false; pantano.abrirQuartos(0, true); };

  // ── etapa 5 ──
  const trio = () => {   // o ensaio de três: a neblina vai até a metade e para
    const c = S(), ant = cena.t; cena.t += K.dt; const t = cena.t, passou = (s) => ant < s && t >= s;
    if (passou(0.5)) avisar('UM, DOIS, TRÊS E...', 1.4);
    if (passou(1.7)) { som.coro(1.6, 0.34); for (const id of ['cururu', 'rita', 'maestro']) { G[id].canta = 1.6; onda(G[id], [10, 7, 14], 18, 2.4); } pantano.coaxo(PX, PZ, 2.4); vibrar([40, 30, 60]); }
    if (t > 4.2) { cena = null; gente.quietos = false; c.fase = 'pim'; c.pim = 0; K.vozearia(); gente.calma = true; salvar(); falar(['CARTEIRO: A NEBLINA FOI PARA TRÁS... E PAROU NO MEIO DO CAMINHO.', 'RITA RÃ: EU DEI TUDO DE MIM. E OLHA QUE EU TENHO MUITO.', 'MAESTRO BOI: UM... DOIS... TRÊS... O CORAL TEM QUATRO. FALTA ALGUÉM!', 'TIO CURURU: ÀS VEZES EU ESCUTO UMA VOZINHA PROS LADOS DO PEDREGAL. LÁ NO FUNDO. PENSEI QUE FOSSE O MEU OUVIDO.', 'CARTEIRO: UMA VOZ QUE NINGUÉM PERDEU, SÓ ESCONDEU. EU VOU LÁ. DEVAGAR.']); }
  };
  const notinha = (k, i = null) => { som.pim(k, i); G.pim.canta = 0.32; for (let q = 0; q < 3; q++) emitir({ x: G.pim.x, y: G.pim.y + 0.5, z: G.pim.z, vx: (Math.random() - 0.5) * 0.5, vy: 0.7 + q * 0.25, vz: (Math.random() - 0.5) * 0.5, grav: 0, vida: 0.9, cores: [11, 10, 7], tam: 2 }); };
  const passoPim = (dt) => {
    const c = S(), n = G.pim, d = dist(n), i = c.pim ?? 0; pim ??= { janela: 0, espera: 1.4, t: 0, viu: false }; n.bal.calado = Math.max(n.bal.calado, 3); bPim.visivel = true; bPim.por(n.x, n.y + 0.35, n.z);
    if (d > PERTO_P[0] + 0.7) { pim.viu = false; pim.janela = 0; if (bPim.passo(dt, { canta: 0.5, corpo: false }) && d < 20 && !est.falas.length) { som.pim(Math.max(0.15, 1 - d / 20)); n.canta = 0.3; } return; }
    bPim.passo(dt, { canta: pim.janela > 0 ? 0.45 : 0, corpo: false });
    if (!pim.viu) { pim.viu = true; pim.espera = 1.5; if (!c.pimViu) { c.pimViu = true; salvar(); falar(['CARTEIRO: TEM ALGUÉM CANTANDO BAIXINHO ALI... E PAROU QUANDO ME VIU.', 'CARTEIRO: SEM PRESSA E SEM SOPRO. SE ELA SOLTAR UMA NOTINHA, EU RESPONDO COM UM TOQUE. E CHEGO MAIS PERTO.']); } }
    if (!livre()) return;
    if (pim.janela > 0) { pim.janela -= dt; if (pim.janela <= 0) pim.espera = 1.1; }
    else if (n.medo < 0.3 && rapido() < 1.2 && (pim.espera -= dt) <= 0) { notinha(1, i); pim.janela = 3; gente.diz('pim', d <= PERTO_P[i] ? 'CRÓ?' : 'CRÓ...', 2.4); }
  };
  const respondeuPim = () => {
    const c = S(), n = G.pim, d = dist(n), i = c.pim ?? 0; if (!pim || d > 9 || !livre()) return;
    if (pim.janela <= 0) { if (d < PERTO_P[0] + 0.7) { n.susto = 0.9; pim.espera = 1.6; avisar('ESPERE ELA CANTAR PRIMEIRO', 1.8); } return; }
    if (d > PERTO_P[i]) { avisar('ELA NÃO OUVIU: UM POUCO MAIS PERTO, DEVAGAR', 2.2); return; }
    pim.janela = 0; pim.espera = 1.8; c.pim = i + 1; salvar(); vibrar(12); n.vida.festejar?.(1.2); estouro(n.x, n.y + 0.5, n.z, [11, 10, 7], 8 + i * 5, 1); if (c.pim < 4) { depois(0.5, () => { som.notaPedra([554, 659, 831][i]); }); avisar(['ELA OUVIU! CHEGUE UM POUQUINHO MAIS PERTO', 'ELA LEVANTOU A CABEÇA! MAIS PERTO', 'QUASE UM SORRISO! SÓ MAIS UM POUCO'][i], 2.4); return; }
    cena = { tipo: 'conversa', t: 0 }; bPim.visivel = false; n.susto = 0; gente.corajosa = true; som.presente();
    depois(0.9, () => falar(['PIM: ...DÁ PRA OUVIR?', 'CARTEIRO: DÁ. E DÁ VONTADE DE OUVIR MAIS.', 'PIM: MINHA VOZ É PEQUENA.', 'CARTEIRO: CARTA TAMBÉM É. E OLHA O TANTO QUE EU ANDO POR CAUSA DELA.', ...(c.cartas.includes('girinos') ? ['PIM: ...A CARTA DOS TRIGÊMEOS. A DA FOLHINHA. FUI EU.', 'CARTEIRO: ENTÃO VEM ENTREGAR A PRÓXIMA PESSOALMENTE.'] : ['CARTEIRO: VEM COMIGO. TEM DOIS GIRINOS QUE NÃO CONSEGUEM CONTAR ATÉ TRÊS.'])]));
  };
  const conversa = () => {   // terminou a conversa: os dois aparecem no cais, na frente do pote
    cena.t += K.dt; if (cena.foi || cena.t < 1.2 || est.falas.length || est.trans) return; cena.foi = true;
    K.trocar(false, () => {
      const c = S(); c.fase = 'grande'; c.ensaio = 0; ganhaVoz('pim'); F.entrou(); c.pimPote = false; gente.levar('pim', 'pote'); pantano.assentar(); salvar(); const n = G.pim, g = G.girinos; K.colocar(PX + 3.1, PZ + 29.4, -2.2); n.rumo = Math.atan2(g.x - n.x, g.z - n.z); n.g.rotation.y = n.rumo;
      cena = { tipo: 'pote', t: 0 };
    });
  };
  const pote = () => {
    const ant = cena.t; cena.t += K.dt; const passou = (s) => ant < s && cena.t >= s; for (const id of ['pim', 'girinos', 'ladislau']) { G[id].bal.calado = 6; if (id === 'ladislau') G[id].bal.t = 0; } if (passou(1.5)) { notinha(1, 3); G.girinos.vida.festejar?.(5); } if (passou(2.4)) falar(['GIRINO 1: ...', 'GIRINO 2: ...OLHA AS PERNAS DELA.', 'GIRINO 1: VOCÊ VIROU SAPA!', 'GIRINO 2: E NÓS SOMOS TRÊS DE NOVO!', 'GIRINO 1: AGORA EU SEI CONTAR!', 'PIM: EU FIQUEI COM VERGONHA DAS PERNAS. ELAS VIERAM ANTES DA CORAGEM.', 'CARTEIRO: O CORAL TEM QUATRO, PIM. E O PALCO TEM QUATRO LUGARES.', 'PIM: ...EU VOU. MAS VOU BAIXINHO.']);
    if (cena.t > 3 && !est.falas.length) { cena = null; S().pimPote = true; salvar(); }
  };

  // ── etapa 6 ──
  const onda = (n, cores, qt = 60, forca = 7) => { for (let k = 0; k < qt; k++) { const a = k / qt * 6.283; emitir({ x: n.x, y: n.y + 0.6, z: n.z, vx: Math.cos(a) * forca * (0.8 + (k % 3) * 0.12), vy: 0.6 + (k % 4) * 0.3, vz: Math.sin(a) * forca * (0.8 + (k % 3) * 0.12), grav: 0.4, vida: 1.1, cores, tam: 1 + (k % 3) }); } };
  const COMECO = ['MAESTRO BOI: TODOS EM SEUS LUGARES! CARTEIRO, HOJE VOCÊ É O NOSSO VENTO.', 'MAESTRO BOI: A CADA VOZ, UM CÍRCULO SE FECHA EM VOLTA DE QUEM CANTA. QUANDO ELE ENCOSTAR, SOPRE NA DIREÇÃO DO CANTOR.', 'TIO CURURU: SÓ DESTA VEZ PODE SER NA MINHA CARA.', 'RITA RÃ: E SE ERRAR, QUERIDO, A CULPA É DA ACÚSTICA.'];
  const passoEnsaio = (dt) => {
    const c = S(), i = c.ensaio ?? 0, R = RODADAS[i], n = G[R.id];
    if (!c.pimPote) return; for (const q of RODADAS) gente.levarEscondido(q.id, 'palco', sapo);
    if (!noPalco() || G.pim.onde !== 'palco') { if (!noPalco(4.2)) { rod = null; circulo.some(); gente.quietos = false; if (noPalco(9) && G.pim.onde !== 'palco') RODADAS.forEach((q) => gente.levar(q.id, 'palco')); return; } if (G.pim.onde !== 'palco') RODADAS.forEach((q) => gente.levar(q.id, 'palco')); }
    gente.quietos = true; sapo.stamina = Math.max(sapo.stamina, 60);
    if (!rod) { rod = { t: -1.2, fim: 0 }; if (!c.leu) { c.leu = true; salvar(); falar(COMECO); } else avisar(`VEZ DE: ${R.quem}`, 1.8); }
    if (!livre()) return; const ant = rod.t; rod.t += dt; const t = rod.t, passou = (s) => ant < s && t >= s;
    if (rod.fim) { circulo.some(); if (t > rod.fim) { rod = { t: -0.9, fim: 0 }; avisar(`VEZ DE: ${RODADAS[S().ensaio ?? 0].quem}`, 1.8); if (i === 3 && !c.leuPim) { c.leuPim = true; falar(['PIM: ...A MINHA É PEQUENA.', 'MAESTRO BOI: ENTÃO O CÍRCULO TAMBÉM VAI SER. E NADA DE SOPRO, CARTEIRO: PARA ELA, UM TOQUE.']); } } return; }
    if (t < 0) { circulo.some(); return; } if (passou(0.01)) n.canta = R.T;
    const u = Math.min(1, t / R.T), raio = R.r + (i === 3 ? 1.1 : 1.9) * (1 - u), na = Math.abs(t - R.T) < R.folga; for (let k = 1; k <= 3; k++) if (passou(R.T * k / 4)) { som.toque(); } if (passou(R.T)) { som.notaPedra(831); vibrar(10); }
    circulo.por(n.x, n.y + R.y, n.z, raio, R.r, na ? 11 : 7, na ? 10 : 6, t); if (t > R.T + R.folga + 0.7) { rod.t = -0.8; circulo.some(); }
  };
  const acertou = () => {
    const c = S(), i = c.ensaio ?? 0, R = RODADAS[i], n = G[R.id]; c.ensaio = i + 1; const dura = som.frase(R.quem, i === 3 ? 0.5 : 0.55); n.canta = dura; n.vida.festejar?.(3); onda(n, R.cores); onda(n, R.cores, 30, 4); pantano.abrirQuartos(i + 1); vibrar([30, 30, 30, 30, 90]); som.sopro(0.5); circulo.some();
    if (i < 3) { rod.t = 0; rod.fim = 4.2; avisar(R.ok[0], 2.6); salvar(); return; }
    rod = null; cena = { tipo: 'ceu', t: 0 }; c.fase = 'fim'; if (!est.chapeus.includes('vitoria')) est.chapeus.push('vitoria'); salvar();   // o prêmio fica guardado já aqui
    depois(1.6, () => { K.ganharSelos(3, 'CAPÍTULO 3'); depois(1.5, () => K.ganharMoedas(80)); });
  };
  const errou = (txt) => { const R = RODADAS[S().ensaio ?? 0], n = G[R.id]; som.desafina(R.quem); vibrar([20, 20, 20]); sapo.sqv = (sapo.sqv ?? 0) - 3; estouro(n.x, n.y + 0.7, n.z, [13, 5, 6], 12, 1.4); const D = DESAFINA[R.id]; gente.diz(R.id, n.bal.ult === D[0] ? D[1] : D[0], 2.6); if (txt) avisar(txt, 1.8); rod.t = -2.2; circulo.some(); };
  const naHora = () => { const R = RODADAS[S().ensaio ?? 0], d = rod.t - R.T; return Math.abs(d) < R.folga ? 0 : d; };
  const jogando = () => rod && !rod.fim && rod.t > 0 && livre() && S().fase === 'grande' && !cena;
  const sopraEnsaio = (dx, dz) => {
    if (!jogando()) return; const i = S().ensaio ?? 0, n = G[RODADAS[i].id], ex = n.x - sapo.x, ez = n.z - sapo.z, l = Math.hypot(ex, ez) || 1; if (i === 3) { G.pim.susto = 0; errou('PARA A PIM É SÓ UM TOQUE'); return; }
    if ((ex * dx + ez * dz) / l < 0.94) { avisar('VIRE PARA QUEM ESTÁ CANTANDO', 1.8); return; } const h = naHora(); if (h) errou(h < 0 ? 'CEDO DEMAIS: ESPERE O CÍRCULO ENCOSTAR' : 'PASSOU DA HORA'); else acertou();
  };
  /** a Pim cantou: a neblina inteira levanta */
  const ceu = () => {
    const ant = cena.t; cena.t += K.dt; const t = cena.t, passou = (s) => ant < s && t >= s; for (const R of RODADAS) G[R.id].bal.calado = 8;
    if (passou(2.2)) { som.coro(2.4, 0.34); som.presente(); for (const R of RODADAS) { G[R.id].canta = 2.4; onda(G[R.id], R.cores, 24, 5); } }
    if (passou(5.4)) avisar('CAPÍTULO 3 CONCLUÍDO!', 4);
    if (passou(8)) falar(['CARTEIRO: OLHA O TAMANHO DESTE LUGAR!', 'TIO CURURU: TEM SOL! EU NEM LEMBRAVA DE QUE COR ELE ERA.', 'MAESTRO BOI: ANUNCIO O PRÓXIMO CONCURSO! A NOTA MAIS... CURTA.', 'TODOS: CRÓ.', 'MAESTRO BOI: EMPATE!', 'RITA RÃ: E ISTO É SEU, CARTEIRO. UMA FOLHA DE VITÓRIA-RÉGIA, COM FLOR. CHAPÉU DE ESTRELA CONVIDADA.', 'PIM: MAIS UMA VEZ? BAIXINHO?']);
    if (t > 8.2 && !est.falas.length) { sapo.vestir && !est.fantasia && sapo.vestir('vitoria'); avisar('CHAPÉU NOVO: VITÓRIA-RÉGIA', 2.6); cena = { tipo: 'gancho', t: 0 }; }
  };
  /** o eco da cachoeira responde antes de o coral cantar */
  const gancho = () => {
    const ant = cena.t; cena.t += K.dt; const t = cena.t, passou = (s) => ant < s && t >= s; for (const R of RODADAS) G[R.id].bal.calado = 8;
    if (passou(2.4)) som.ecoLonge(); if (passou(4.6)) { som.coro(1.4, 0.34); for (const R of RODADAS) G[R.id].canta = 1.4; }
    if (passou(6.8)) falar(['PIM: QUE ECO BONITO.', 'TIO CURURU: BONITO NADA. ELE RESPONDEU ANTES DA GENTE CANTAR.', 'CARTEIRO: VEIO DA CACHOEIRA. AQUELA QUE A NEBLINA ESCONDIA.']);
    if (t > 7 && !est.falas.length) { cena = null; S().gancho = true; salvar(); }
  };
  F.passo = (dt) => {
    K.dt = dt; tt += dt; const c = S(), f = c.fase; if (cena) { ({ trio, conversa, pote, ceu, gancho })[cena.tipo](); if (cena?.tipo !== 'conversa') bPim.passo(dt, { canta: 0 }); return; }
    if (f === 'ensaio') { for (const id of ['cururu', 'rita']) gente.levarEscondido(id, 'palco', sapo); if (noPalco(5.5) && livre() && !K.ocupada()) { for (const id of ['cururu', 'rita']) gente.levar(id, 'palco'); cena = { tipo: 'trio', t: 0 }; gente.quietos = true; } }
    else if (f === 'pim') { passoPim(dt); for (const id of ['cururu', 'rita']) gente.levarEscondido(id, 'casa', sapo); }
    else if (f === 'grande') { bPim.visivel = false; bPim.passo(dt, { canta: 0 }); passoEnsaio(dt); }
    else if (f === 'fim') {
      if (!c.gancho && noPalco(5) && livre()) { cena = { tipo: 'gancho', t: 0 }; return; }
      // de manhã o coral ensaia: a cantiga inteira, uma frase de cada um, para quem chegar perto da Concha
      canta -= dt; const d = Math.hypot(sapo.x - PX, sapo.z - PZ); if (canta <= 0 && livre() && G.rita.onde === 'palco' && d < 16) { canta = 17; let em = 0; for (const R of RODADAS) { depois(em, () => { if (S().fase === 'fim' && est.zona === 'pantano') { G[R.id].canta = som.frase(R.quem, 0.4 * Math.max(0.2, 1 - d / 18)); } }); em += som.duraFrase(R.quem) + 0.25; } }
    }
  };
  F.coaxou = () => { const f = S().fase; if (cena) return; if (f === 'pim') respondeuPim(); else if (jogando() && (S().ensaio ?? 0) === 3) { const h = naHora(); if (h < -1.2) return; if (h) errou(h < 0 ? 'CEDO DEMAIS: ESPERE O CÍRCULO ENCOSTAR' : 'PASSOU DA HORA'); else acertou(); } };
  F.soprou = (dx, dz) => { if (cena) return; if (S().fase === 'pim') { if (pim && dist(G.pim) < 9) { G.pim.susto = 4; pim.janela = 0; pim.espera = 1.5; avisar('O SOPRO ASSUSTOU A MENINA', 2.2); } } else sopraEnsaio(dx, dz); };
  F.ocupado = () => !!cena || (!!rod && !rod.fim && rod.t > 0);
  F.preso = () => !!cena;
  /** nestas horas a missão e a seta são só da história (sem cartas) */
  F.manda = () => !!cena || ['ensaio', 'pim', 'grande'].includes(S().fase);
  F.olhar = () => {
    if (cena) switch (cena.tipo) {
      case 'trio': return { rumo: 0.62, x: PX - 0.2, z: PZ - 0.4, dist: 5.6, pitch: 0.24, k: 0.9 };
      case 'conversa': return { rumo: G.pim.rumo + 0.9, x: G.pim.x, z: G.pim.z, dist: 3.2 };
      case 'pote': return { rumo: -0.2, x: PX + 2.1, z: PZ + 28.6, dist: 2.7, pitch: 0.26, k: 0.95 };
      case 'ceu': return cena.t < 1.5 ? { rumo: 0, x: PX, z: PZ - 0.8, dist: 4.8, pitch: 0.22 } : cena.t < 8 ? { rumo: -0.3 - 0.13 * Math.min(6, cena.t - 1.5), x: sapo.x, z: sapo.z - 1, dist: 8.5, pitch: 0.1 } : { rumo: -0.25, x: PX, z: PZ - 0.8, dist: 5.4, pitch: 0.2 };
      case 'gancho': return cena.t < 1.6 || (cena.t > 4.5 && cena.t < 6.6) ? { rumo: -0.25, x: PX, z: PZ - 0.8, dist: 5.4, pitch: 0.2 } : { rumo: 1.2, x: sapo.x - 1, z: sapo.z, dist: 5.4, pitch: 0.05 };
    }
    return S().fase === 'grande' && rod ? { rumo: 0, x: PX, z: PZ - 1, dist: 4.9, pitch: 0.3 } : null;
  };
  F.alvo = () => {
    const f = S().fase; if (cena) return null; if (f === 'ensaio' || (f === 'grande' && S().pimPote)) return rod ? null : { nome: 'CONCHA DO CORAL', x: PX, z: PZ + 0.9, y: 1 };
    if (f === 'pim') { const n = G.pim; return dist(n) < PERTO_P[0] + 0.7 ? null : dist(n) < 16 ? { nome: 'CRÓ...', x: n.x, z: n.z, y: n.y + 0.3 } : { nome: 'PEDREGAL', x: PX + 1.75, z: PZ - 13, y: 0.8 }; } return null;
  };
  F.missao = () => {
    const c = S(), f = c.fase; if (cena) return null; if (f === 'ensaio') return 'ENSAIO: SUBA NO PALCO';
    if (f === 'pim') return dist(G.pim) < 9 ? `ESPERE A NOTINHA E RESPONDA COM UM TOQUE ${c.pim ?? 0}/4` : 'QUEM CANTA LÁ NO PEDREGAL?';
    if (f === 'grande') return !rod ? 'GRANDE ENSAIO: SUBA NO PALCO' : est.falas.length ? null : (c.ensaio ?? 0) === 3 ? 'QUANDO O CÍRCULO FECHAR, UM TOQUE PARA A PIM 3/4' : `QUANDO O CÍRCULO FECHAR, SOPRE NO CANTOR ${c.ensaio ?? 0}/4`;
    return null;
  };
  F.estado = () => ({ cena: cena?.tipo ?? null, t: cena?.t ?? 0, rod: rod ? { t: rod.t, fim: rod.fim } : null, janela: pim?.janela ?? 0, T: RODADAS[Math.min(3, S().ensaio ?? 0)].T }); return F;
}
