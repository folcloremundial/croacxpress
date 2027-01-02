// Eventos cômicos aleatórios do vale (nada trágico: tudo bobo e fofo) e os 16 segredos difíceis.
// Eventos: de 1 a 2 minutos e meio, quando o carteiro está passeando lá fora, acontece uma coisa inesperada por perto:
// uma carta fujona voando, o balão do aniversário dos grilos escapando, o Seu Tatu rolando ladeira abaixo sem freio,
// uma mosca chata, uma nuvem particular que só chove no sapo, a Dona Lesma desafiando para uma corrida...
// Segredos: coisas que ninguém faria de propósito (e por isso valem um selo do carteiro cada).
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { altura, LAGOA, NASCER } from './terreno.js';
import { criarNuvenzinha } from './nuvenzinha.js';

const ALTO = 1.75;   // a nuvem particular fica pertinho, para caber na tela do celular deitado

export const SEGREDOS = [
  { id: 'espirro', nome: 'O ESPIRRO SAGRADO' },
  { id: 'soneca', nome: 'SONECA NO MEIO DO CAMINHO' },
  { id: 'fimMundo', nome: 'O FIM DO MAPA' },
  { id: 'enjoo', nome: 'COGUMELO ENJOADO' },
  { id: 'campainha', nome: 'CAMPAINHA DO CORREIO' },
  { id: 'boia', nome: 'VITÓRIO, A VITÓRIA-RÉGIA' },
  { id: 'lambida', nome: 'GOSTO DE ESTÁTUA' },
  { id: 'pave', nome: 'É PAVÊ OU PRA COMER?' },
  { id: 'chamine', nome: 'ENTREGA PELA CHAMINÉ' },
  { id: 'sextou', nome: 'SEXTOU NA VITROLA' },
  { id: 'eco', nome: 'O ECO DO TRONCO OCO' },
  { id: 'cosquinha', nome: 'COSQUINHA NO PREGUIÇA' },
  { id: 'pisca', nome: 'O TRONCO QUE PISCA' },
  { id: 'naolava', nome: 'O SAPO NÃO LAVA O PÉ' },
  { id: 'arroto', nome: 'ARROTO DE BOLHA' },
  { id: 'girino', nome: 'O GIRINO ACHADO' },
];

// O que cada vizinho comenta do carteiro: a mesma situação vista por cada bicho (o tatu cheira, a coruja vê de cima, a tartaruga demora...).
// Antes a lista era uma só para todos, e a tartaruga falava coisa de grilo.
const CONTEXTO = {
  'SEU TATU': { coroa: 'COROA? EU JÁ NASCI DE ARMADURA. FICAMOS IMPORTANTES, NÓS DOIS.', flor: 'SNIF... FLOR NA CABEÇA! CHEIRA BEM MELHOR QUE MINHOCA.', fome: 'ESSE RONCO É SUA BARRIGA? PENSEI QUE FOSSE UM TÚNEL CAINDO.', comeu: 'SNIF, SNIF... VOCÊ COMEU BEM HOJE. MEU FOCINHO NÃO ERRA.',
    cartas: 'TEM CARTA PRA MIM? PODE ENFIAR NO BURACO DA PORTA.', nada: 'EU ATRAVESSO RIO ANDANDO NO FUNDO. É SÓ PRENDER A RESPIRAÇÃO.', travessura: 'FOI VOCÊ QUE DERRUBOU TUDO? ACHEI QUE FOSSE EU, CAVANDO.', segredos: 'VOCÊ ACHA SEGREDO SEM CAVAR? ME ENSINA?',
    sexta: 'SEXTOU! HOJE EU CAVO SÓ ATÉ O MEIO-DIA.', segunda: 'SEGUNDA-FEIRA DÁ VONTADE DE VIRAR BOLA E NÃO DESVIRAR.', boba: ['CAVEI UM TÚNEL TÃO COMPRIDO QUE SAÍ NA MINHA PRÓPRIA SALA.', 'ENXERGO POUCO, CARTEIRO. MAS TE FAREJEI LÁ DA PONTE.', 'MINHOCA É QUE NEM MACARRÃO. SÓ QUE FOGE.'] },
  'DONA TARTARUGA': { coroa: 'QUANDO EU ERA MOÇA O REI ERA OUTRO. DEMORA PRA TROCAR.', flor: 'QUE FLOR LINDA! CUIDADO, QUE EU COMO FLOR.', fome: 'BARRIGA VAZIA, MEU BEM? UMA FOLHINHA BEM MASTIGADA RESOLVE. LEVA UMA HORA.', comeu: 'JÁ ALMOÇOU? EU AINDA ESTOU MASTIGANDO O CAFÉ DA MANHÃ.',
    cartas: 'CARTA PRA MIM? ESPERO SENTADA. EU SÓ ESPERO SENTADA.', nada: 'NA ÁGUA EU VOO, MEU BEM. EM TERRA É QUE SOU PESADA.', travessura: 'OUVI UM BARULHO E ENTREI NO CASCO. FOI VOCÊ?', segredos: 'SEGREDO BOM EU GUARDO AQUI NO CASCO. CABE MUITO.',
    sexta: 'JÁ É SEXTA? EU AINDA ESTOU NA QUARTA.', segunda: 'SEGUNDA-FEIRA PASSA. TUDO PASSA. ATÉ EU PASSO, É SÓ ESPERAR.', boba: ['APOSTEI CORRIDA COM UMA LEBRE UMA VEZ. ELA DORMIU.', 'MORAR DE ALUGUEL, EU? A CASA É MINHA. OLHA AQUI NAS COSTAS.', 'SE EU CAIR DE COSTAS, ME DESVIRA? OBRIGADA.'] },
  'DONA CORUJA': { coroa: 'UH-UH, MAJESTADE! EU VI A COROA BRILHAR LÁ DO GALHO.', flor: 'FLOR BOTÂNICA RARÍSSIMA... NÃO, É DE JARDIM MESMO. FICOU LINDA.', fome: 'EU OUÇO UM INSETO A CEM METROS. IMAGINA A SUA BARRIGA.', comeu: 'ESTÁ NUTRIDO. LI SOBRE ISSO. PÁGINA QUARENTA.',
    cartas: 'CARTA? LEIO TUDO. ATÉ RÓTULO, ATÉ PLACA, ATÉ PEGADA.', nada: 'NÃO ME CHAME PRA NADAR. PENA MOLHADA DEMORA A SECAR.', travessura: 'EU VI. EU VEJO NO ESCURO, CARTEIRO. EU VI TUDO.', segredos: 'VOCÊ DESCOBRIU SEGREDOS QUE NEM ESTÃO NOS MEUS LIVROS!',
    sexta: 'SEXTOU! HOJE EU LEIO ATÉ O SOL NASCER. COMO TODO DIA.', segunda: 'SEGUNDA-FEIRA... AINDA BEM QUE DE DIA EU DURMO.', boba: ['PERGUNTE QUALQUER COISA. MENOS DE MANHÃ. DE MANHÃ EU NÃO SEI NADA.', 'UH-UH... PERDÃO, COCHILEI COM OS OLHOS ABERTOS.', 'VOO SEM FAZER BARULHO NENHUM. JÁ TE VISITEI DUAS VEZES. NÃO NOTOU?'] },
  'OS GRILOS': { coroa: 'CRI! UM REI! VAMOS TOCAR A MARCHA REAL! UM, DOIS, CRI!', flor: 'CRI CRI! VOCÊ É O VASO MAIS BONITO DO VALE!', fome: 'ESSA BARRIGA TÁ RONCANDO NO RITMO! CONTINUA!', comeu: 'COMEU O QUÊ? ...NÃO FOI NINGUÉM DA BANDA, NÉ?',
    cartas: 'CRI! É PARTITURA? DIZ QUE É PARTITURA!', nada: 'CRI! A GENTE PULA, CANTA E DANÇA. NADAR, NEM PENSAR!', travessura: 'QUE BARULHEIRA FOI ESSA? DE BARULHEIRA A GENTE ENTENDE. GOSTAMOS!', segredos: 'SEGREDO A GENTE NÃO GUARDA. A GENTE CANTA!',
    sexta: 'CRI CRI! SEXTOU! O BAILE COMEÇA QUANDO O SOL CAIR!', segunda: 'SEGUNDA-FEIRA A GENTE SÓ TOCA MÚSICA LENTA. CRIIII...', boba: ['SE FICAR TUDO QUIETO DEPOIS DE UMA PIADA, É NOSSA DEIXA. CRI, CRI.', 'O VIOLINO É A PRÓPRIA PERNA. SAI BARATO.', 'QUANTO MAIS CALOR, MAIS RÁPIDO A GENTE CANTA. HOJE TÁ QUASE UM ROCK.'] },
  'DONA LESMA': { coroa: 'QUE COROA, QUERIDO! EU SÓ TENHO ANTENINHA.', flor: 'HUM, QUE FLOR CHEIROSA... POSSO DAR SÓ UMA MORDIDINHA?', fome: 'TÁ COM FOME, QUERIDO? TENHO ALFACE. METADE DE UMA. EU JÁ COMECEI.', comeu: 'COMEU BEM? SÓ NÃO ME FALE EM SAL, POR FAVOR.',
    cartas: 'TEM CARTA PRA MIM? EU RESPONDO RAPIDINHO. EM UM MÊS.', nada: 'ISSO, SE MOLHA BASTANTE! UMIDADE É SAÚDE, QUERIDO.', travessura: 'FOI VOCÊ QUE DERRUBOU? EU NÃO FUI. TENHO TESTEMUNHA: MEU RASTRO.', segredos: 'EU TAMBÉM ACHO SEGREDOS. OLHO O CHÃO MUITO DE PERTO.',
    sexta: 'SEXTOU! SE EU SAIR AGORA, CHEGO NO BAILE NO DOMINGO.', segunda: 'SEGUNDA-FEIRA É ESCORREGADIA, QUERIDO.', boba: ['QUEM TEM UM PÉ SÓ COMPRA TRÊS MEIAS, PRA NÃO FALTAR.', 'QUEM INVENTOU A ESCADA NUNCA FOI LESMA.', 'ENCOLHO UMA ANTENA, DEPOIS A OUTRA. É A MINHA GINÁSTICA.'] },
  QUALQUER: { coroa: 'UÉ, VIROU REI? VOU TER QUE FAZER REVERÊNCIA AGORA?', flor: 'QUE FLOR LINDA NA CABEÇA! COMBINA COM VOCÊ.', fome: 'QUE BARULHO É ESSE? ...É A SUA BARRIGA, CARTEIRO?', comeu: 'HUM, QUE CHEIRINHO DE COMIDA CASEIRA!',
    cartas: 'CARTEIRO COM A BOLSA CHEIA É CARTEIRO FELIZ!', nada: 'ÁGUA BOA? NÃO SE AFOGA, HEIN! ...SAPO SE AFOGA?', travessura: 'FOI VOCÊ QUE DERRUBOU AS COISAS? HEIN? HEIN?!', segredos: 'DIZEM QUE VOCÊ ANDA DESCOBRINDO SEGREDOS... ME CONTA UM?',
    sexta: 'SEXTOU, CARTEIRO!', segunda: 'SEGUNDA-FEIRA DE NOVO? QUEM INVENTOU A SEGUNDA-FEIRA?', boba: 'VOCÊ JÁ REPAROU QUE NINGUÉM AQUI TEM BOLSO? SÓ VOCÊ.' },
};
export function criarEventos(cena, j) {
  // j: { est, sapo(), mundo, moradores, insetos, efx, som, falar, avisar, salvar, ganharMoedas, ganharSelos, CASAS, DEUS, deusY, CORREIO, casaFora(), raioCoaxo() }
  const mat = materialMundo();
  const malha = (lista) => { const g = juntar(lista); const m = new THREE.Mesh(g, mat); m.visible = false; cena.add(m); return m; };
  const mEnvelope = malha([
    peca(new THREE.BoxGeometry(0.42, 0.05, 0.3), mat4(0, 0, 0), R.flBranca, R.flBranca),
    peca(new THREE.BoxGeometry(0.3, 0.052, 0.04), mat4(0, 0.002, 0.05, 0.6), R.nuvemSeca, R.nuvemSeca),
    peca(new THREE.BoxGeometry(0.3, 0.052, 0.04), mat4(0, 0.002, 0.05, -0.6), R.nuvemSeca, R.nuvemSeca),
    peca(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 6), mat4(0, 0.01, 0), R.flVermelha, R.flVermelha),
  ]);
  const mAsas = malha([   // asinhas de papel: a carta fujona bate as abas pra fugir do carteiro
    peca(new THREE.PlaneGeometry(0.22, 0.16), mat4(0.3, 0.04, 0, 0, 1, 1, 1, -Math.PI / 2), R.flBranca, R.flBranca),
    peca(new THREE.PlaneGeometry(0.22, 0.16), mat4(-0.3, 0.04, 0, 0, 1, 1, 1, -Math.PI / 2), R.flBranca, R.flBranca),
  ]);
  const mBalao = malha([
    peca(new THREE.IcosahedronGeometry(0.42, 1), mat4(0, 0.5, 0, 0, 1, 1.18, 1), R.flVermelha, R.flVermelha),
    peca(new THREE.ConeGeometry(0.08, 0.1, 5), mat4(0, 0.0, 0, 0, 1, 1, 1, Math.PI), R.flVermelha, R.flVermelha),
    peca(new THREE.BoxGeometry(0.015, 1.1, 0.015), mat4(0, -0.55, 0), R.escuro, R.escuro),
    peca(new THREE.CylinderGeometry(0.425, 0.425, 0.13, 10, 1, true), mat4(0, 0.5, 0), R.flAmarela, R.flAmarela),   // faixa da festa
    peca(new THREE.BoxGeometry(0.1, 0.16, 0.02), mat4(0.12, 0.72, 0.36, 0.3), R.flBranca, R.flBranca),   // brilho
    ...[0, 1, 2, 3].map((k) => peca(new THREE.ConeGeometry(0.1, 0.17, 3), mat4(0.09 * (k % 2 ? -1 : 1), -0.2 - k * 0.2, 0, 0, 1, 1, 0.25, Math.PI), [R.flAmarela, R.flBranca, R.flVermelha, R.flAmarela][k], [R.flAmarela, R.flBranca, R.flVermelha, R.flAmarela][k])),   // bandeirinhas na linha
  ]);
  const mNuvem = malha([[0.36, 0, 0.02, 0, 1], [0.27, 0.4, -0.04, 0.06, 1], [0.25, -0.38, -0.05, -0.04, 1], [0.27, 0.16, 0.2, -0.04, 1], [0.23, -0.18, 0.17, 0.05, 1], [0.24, 0.1, -0.06, 0.24, 1], [0.24, -0.12, -0.05, -0.24, 1], [0.3, 0, -0.13, 0, 0]].map(([r, x, y, z, claro], k) => peca(new THREE.IcosahedronGeometry(r, 1), mat4(x, y, z, k, 1.1, 0.82, 1), claro ? R.nuvemViva : R.nuvemSeca, claro ? R.nuvemViva : R.nuvemSeca)));   // gomos redondos e a barriga mais escura, de onde cai a água

  const nuvenzinha = criarNuvenzinha(cena, mNuvem, (o) => j.efx.emitir(o));

  const est = j.est;
  est.segredos = est.segredos ?? {};
  let prox = 70 + Math.random() * 50, ev = null;
  const S = { parado: 0, px: 0, pz: 0, boia: 0, cabeca: [], quiques: 0, cogQ: null, quiqueT: -9, campainha: [], vitrola: 0, eco: 0 };

  function segredo(id, linhas) {
    if (est.segredos[id]) return false;
    est.segredos[id] = true; j.salvar();
    const n = Object.keys(est.segredos).length;
    if (linhas) j.falar(linhas);
    j.som.presente();
    setTimeout(() => { j.avisar(`SEGREDO ${n}/${SEGREDOS.length}: ${SEGREDOS.find((s) => s.id === id).nome}`, 3); j.ganharSelos(1, 'SEGREDO'); }, linhas ? 600 : 0);
    if (n === SEGREDOS.length) setTimeout(() => j.falar(['CHEFE DO CORREIO: TODOS OS SEGREDOS? VOCÊ NÃO É CARTEIRO, VOCÊ É FOFOQUEIRO PROFISSIONAL.', 'CHEFE DO CORREIO: TOME, O SELO DE OURO DA CURIOSIDADE. NÃO CONTA PRA NINGUÉM.']), 6000);
    return true;
  }
  const morador = (nome) => j.moradores.lista.find((n) => n.nome === nome && n.fala) ?? j.moradores.lista.find((n) => n.nome === nome);
  const dizer = (n, txt, t = 3.6) => { if (!n) return; n.balao = txt; n.balaoT = t; n.novo = true; n.calado = 9; };
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const confete = (x, y, z, n = 26) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28; j.efx.emitir({ x, y, z, vx: Math.cos(a) * (1 + Math.random() * 1.5), vy: 1.5 + Math.random() * 2.5, vz: Math.sin(a) * (1 + Math.random() * 1.5), grav: 4, vida: 1.4, cores: [[8, 2], [10, 9], [12, 1], [14, 2], [11, 3]][k % 5], tam: 1 }); } };

  // ── os eventos ──
  const EVENTOS = {
    envelope: {
      pode: () => true,
      comecar(s) {
        const a = Math.random() * 6.28;
        return { t: 0, dur: 28, x: s.x + Math.cos(a) * 5, z: s.z + Math.sin(a) * 5, y: altura(s.x, s.z) + 1.6, a, fase: Math.random() * 6 };
      },
      inicio: () => { j.avisar('UMA CARTA FUJONA! PEGUE ELA (PULANDO OU COM A LÍNGUA)', 3); j.som.carta(); },
      passo(e, dt, s) {
        // foge devagarinho do sapo, dando voltinhas; quando ele chega perto, dá um pulinho pra cima
        const d = dist(e, s), fx = (e.x - s.x) / (d || 1), fz = (e.z - s.z) / (d || 1);
        e.a += dt * 0.8; const v = d < 3 ? 2.1 : 0.7;
        e.x += (fx * v + Math.cos(e.a) * 0.9) * dt; e.z += (fz * v + Math.sin(e.a) * 0.9) * dt;
        e.x = Math.max(-40, Math.min(40, e.x)); e.z = Math.max(-42, Math.min(42, e.z));
        const chao = altura(e.x, e.z), alvo = chao + (d < 2 ? 2.2 : 1.3) + Math.sin(e.t * 2.3) * 0.3;
        e.y += (alvo - e.y) * Math.min(1, dt * 2);
        mEnvelope.visible = mAsas.visible = true;
        mEnvelope.position.set(e.x, e.y, e.z); mEnvelope.rotation.set(Math.sin(e.t * 3) * 0.2, e.a, Math.sin(e.t * 2) * 0.15);
        mEnvelope.scale.setScalar(1.8); mAsas.position.copy(mEnvelope.position); mAsas.rotation.copy(mEnvelope.rotation); mAsas.scale.set(1.8, 1.8 * (1 + Math.sin(e.t * 18) * 0.9), 1.8);
        if (Math.hypot(e.x - s.x, e.z - s.z) < 0.8 && Math.abs(e.y - (s.y + 0.4)) < 0.9) return this.pegar(e);
        if (e.t > e.dur) { j.avisar('A CARTA FUGIU... ELA VOLTA OUTRO DIA.', 2); return true; }
      },
      alvo: (e) => ({ x: e.x, y: e.y, z: e.z }),
      pegar(e) {
        const txt = ['"QUERIDO VALE, SAUDADE DA CHUVA. ASSINADO: UMA POÇA."', '"SE VOCÊ ESTÁ LENDO ISSO, VOCÊ SABE LER. PARABÉNS!"', '"NÃO ABRA. ... AGORA JÁ ABRIU, NÉ."', '"CONVITE: FESTA DO PIJAMA DOS VAGA-LUMES. TRAGA LANTERNA. QUER DIZER... NÃO PRECISA."', '"ESTA CARTA É UMA CORRENTE. ENVIE PARA 10 SAPOS OU... NADA ACONTECE. SÓ ISSO MESMO."'];
        j.falar(['CARTEIRO: PEGUEI A FUJONA! DEIXA EU VER O QUE DIZ...', 'CARTA: ' + txt[Math.floor(Math.random() * txt.length)]]);
        confete(e.x, e.y, e.z, 12); j.som.carta(); setTimeout(() => j.ganharMoedas(12), 1500);
        return true;
      },
      fim: () => { mEnvelope.visible = mAsas.visible = false; },
    },
    balao: {
      // só perto da festa ou, para quem já entregou a carta deles, até onde o vento leva um balão. Ele vem do lado da casa dos grilos, já no ar e longe
      pode(s) { const g = j.CASAS.find((c) => c.id === 'grilos'), d = dist(g, s); return d < (g.entregue ? 80 : 38) && !!this.lugar(s); },
      lugar(s) {
        const g = j.CASAS.find((c) => c.id === 'grilos'), a0 = Math.atan2(g.x - s.x, g.z - s.z), d = Math.max(17, Math.min(26, dist(g, s) - 3));
        // primeiro um ponto que o carteiro enxerga de verdade (sem tronco nem pedra na frente); no meio da mata, basta não ter morro no caminho
        for (const limpo of [true, false]) for (const da of [0, 0.2, -0.2, 0.4, -0.4, 0.6, -0.6, 0.85, -0.85, 1.1, -1.1]) for (const r of [d, 20, 17]) {
          const x = s.x + Math.sin(a0 + da) * r, z = s.z + Math.cos(a0 + da) * r; if (Math.abs(x) > 96 || Math.abs(z) > 100 || !j.moradores.livre(x, z, 0.8)) continue;
          let ve = true; for (let k = 1; k < r && ve; k++) { const u = k / r, px = s.x + (x - s.x) * u, pz = s.z + (z - s.z) * u; ve = altura(px, pz) < s.y + 1 + (altura(x, z) + 1.4 - s.y - 1) * u && (!limpo || k < 2 || j.moradores.livre(px, pz, 0.5)); } if (ve) return { x, z };
        }
        return null;
      },
      comecar(s) { const p = this.lugar(s); return { t: 0, x: p.x, z: p.z, y: altura(p.x, p.z) + 0.6, a: Math.atan2(s.x - p.x, s.z - p.z), dur: 42 }; },
      inicio() {
        j.avisar(j.facil?.() ? 'O BALÃO DA FESTA DOS GRILOS FUGIU! SIGA A SETA' : 'O BALÃO DA FESTA DOS GRILOS FUGIU! OLHE A BÚSSOLA', 3.4); j.som.carta(); dizer(morador('OS GRILOS'), 'CRI! NOSSO BALÃO! ALGUÉM SEGURA!');
        if (!est.vistos.balaoFesta) { est.vistos.balaoFesta = true; j.falar(['OS GRILOS: CRI! CRI! CARTEIRO! O VENTO LEVOU O BALÃO DA NOSSA FESTA!', 'OS GRILOS: ESTOURA ELE ANTES QUE VIRE ESTRELA! O CONFETE ESTÁ LÁ DENTRO!']); }
      },
      passo(e, dt, s) {
        // o vento traz ele devagar para o lado do carteiro, rente ao mato quando está longe (aparece inteiro na tela) e na altura de um pulo quando chega perto; depois de um tempo, ele sobe e vai embora
        const d = dist(e, s), v = e.t < e.dur ? (d > 9 ? 0.7 : 0.12) : 0.5, x = e.x + (Math.sin(e.a) * v + Math.sin(e.t * 0.7) * 0.35) * dt, z = e.z + (Math.cos(e.a) * v + Math.cos(e.t * 0.5) * 0.35) * dt;
        if (e.t > e.dur || j.moradores.livre(x, z, 0.6)) { e.x = x; e.z = z; }
        if (e.t < e.dur) e.y += (altura(e.x, e.z) + 1.5 - 0.95 * Math.max(0, Math.min(1, (d - 7) / 6)) + Math.sin(e.t * 1.4) * 0.2 - e.y) * Math.min(1, dt * 1.2); else e.y += dt * 1.1;
        mBalao.visible = true; mBalao.position.set(e.x, e.y, e.z); mBalao.rotation.set(Math.sin(e.t) * 0.12, e.t * 0.3, Math.cos(e.t * 1.3) * 0.12); mBalao.scale.setScalar(1 + 1.1 * Math.max(0, Math.min(1, (d - 6) / 14)));   // de longe, um pouco maior: dá para ver de qualquer lado do campo
        if (Math.hypot(e.x - s.x, e.z - s.z) < 0.9 && s.y + 0.5 > e.y - 0.1 && s.y < e.y + 1.0) return this.pegar(e);
        if (d > 95 || e.y - altura(e.x, e.z) > 16) { j.avisar('O BALÃO VIROU UM PONTINHO NO CÉU. TCHAU, BALÃO!', 2.4); return true; }
      },
      marca: (e) => ({ nome: 'BALÃO DA FESTA', icone: 'festa', x: e.x, z: e.z, y: e.y - 0.9 }),
      alvo: (e) => ({ x: e.x, y: e.y + 0.5, z: e.z }),
      pegar(e) {
        confete(e.x, e.y + 0.5, e.z); j.som.quique(); j.som.quebra(); j.avisar('POW!', 1.2);
        dizer(morador('OS GRILOS'), ['CRI... ERA O BALÃO DO ANIVERSÁRIO. TUDO BEM, A GENTE ENCHE OUTRO.', 'CRI CRI! ISSO! AGORA SIM É FESTA: CONFETE!', 'CRI... O PARABÉNS VAI SER À CAPELA.'][Math.floor(Math.random() * 3)], 4.5);
        setTimeout(() => j.ganharMoedas(8), 1200);
        return true;
      },
      fim: () => { mBalao.visible = false; },
    },
    tatu: {
      pode: (s) => { const n = morador('SEU TATU'); return n && !n.ctrl && dist(n, s) < 20 && dist(n, s) > 4; },
      comecar(s) {
        const n = morador('SEU TATU'), lado = Math.random() < 0.5 ? -1 : 1, dx = s.x - n.x, dz = s.z - n.z, d = Math.hypot(dx, dz);
        const ax = s.x - dz / d * 1.6 * lado, az = s.z + dx / d * 1.6 * lado, r = Math.atan2(ax - n.x, az - n.z);
        return { t: 0, n, r, dur: (d + 6) / 5.5, parou: false };
      },
      inicio(e) {
        const ev = e; dizer(ev.n, 'SEM FREIOOOOO!', 3);
        ev.n.ctrl = (n, dt) => {
          if (ev.parou) { const k = Math.max(0, 1 - (ev.t - ev.parou) / 1.2); return { anda: 0, rx: 0, rz: Math.sin(ev.t * 14) * 0.25 * k }; }
          const v = 5.5, nx = n.x + Math.sin(ev.r) * v * dt, nz = n.z + Math.cos(ev.r) * v * dt;
          n.rumo = ev.r;
          if (!j.moradores.livre(nx, nz, n.r) || ev.t > ev.dur) {
            ev.parou = ev.t; j.som.pouso(0.9);
            for (let k = 0; k < 10; k++) { const a = k * 0.63; j.efx.emitir({ x: n.x, y: altura(n.x, n.z) + 0.3, z: n.z, vx: Math.cos(a) * 1.4, vy: 1.2, vz: Math.sin(a) * 1.4, grav: 8, vida: 0.6, cores: [15, 4], tam: 2 }); }
            dizer(n, ['TÔ BEM! TÔ BEM! ...ALGUÉM ANOTOU A PLACA?', 'UFA. ACHO QUE PRECISO DE UM FREIO DE MÃO.', 'NÃO FOI NADA! FOI TUDO CALCULADO. MAIS OU MENOS.'][Math.floor(Math.random() * 3)], 4);
          } else { n.x = nx; n.z = nz; if (Math.random() < dt * 20) j.efx.emitir({ x: n.x, y: altura(n.x, n.z) + 0.1, z: n.z, vx: (Math.random() - 0.5), vy: 0.8, vz: (Math.random() - 0.5), grav: 6, vida: 0.4, cores: [15, 4], tam: 1 }); }
          return { anda: 0, roda: ev.t * 14, bola: 1, sz: 0.62, sy: 1.2, py: 0.05 };   // vira bolinha e rola
        };
      },
      passo(e, dt, s) {
        // se a bolinha encostar no sapo, ele sai quicando pro lado
        if (!e.parou && !e.raspou && dist(e.n, s) < 1.2) { e.raspou = true; j.avisar('OPA! QUASE VIROU BOLICHE!', 1.6); }
        return e.parou && e.t - e.parou > 1.8;
      },
      fim: (e) => { e.n.ctrl = null; },
    },
    mosca: {
      pode: () => !!j.insetos.chamar,
      comecar: () => ({ t: 0 }),
      inicio: () => { const s = j.sapo(); j.insetos.chamar(s.x, s.z, 3, 'mosca'); j.avisar('BZZZ... TRÊS MOSCAS CHATAS RODANDO SUA CABEÇA', 2.6); j.som.violino?.(); },
      passo: (e) => e.t > 2,
      fim: () => {},
    },
    nuvem: {
      pode: (s) => !s.nadando && est.fase !== 'fim',
      comecar: (s) => ({ t: 0, x: s.x + 2.5, z: s.z + 1, y: s.y + 4.5, dur: 16 }),
      inicio: () => j.avisar('UMA NUVEM PARTICULAR! ELA SÓ CHOVE EM VOCÊ...', 2.6),
      passo(e, dt, s) {
        // segue o sapo, com um atrasinho de nuvem preguiçosa
        const p = Math.min(1, dt * 3); e.x += (s.x - e.x) * p; e.z += (s.z - e.z) * p; e.y += (s.y + ALTO - e.y) * Math.min(1, dt * 2.4);
        const d = Math.hypot(e.x - s.x, e.z - s.z), max = e.t < 1.5 ? 9 : 0.55; if (d > max) { e.x = s.x + (e.x - s.x) * max / d; e.z = s.z + (e.z - s.z) * max / d; }   // nunca fica entre a câmera e o sapo
        const f = Math.max(0, Math.min(1, (e.t - 1) / 0.8, (e.dur - 1.2 - e.t) / 0.8)), some = Math.min(1, e.t * 2, (e.dur - e.t) * 1.6), k = 1 + Math.sin(e.t * 3) * 0.04;
        nuvenzinha.passo(dt, e, s, Math.min(s.y + 0.02, s.chaoY ?? s.y), f); mNuvem.rotation.y = e.t * 0.2; mNuvem.scale.set(k, 1 / k, k).multiplyScalar(Math.max(0.01, some));
        if (e.t > 5 && !e.falou) { e.falou = true; j.falar(['CARTEIRO: ...JÁ PEDI CHUVA PRO VALE, NÃO PRA MIM, NUVEM.', 'CARTEIRO: AINDA BEM QUE A BOLSA TEM BOLHA. EU É QUE NÃO TENHO.']); }
        if (e.t > e.dur) { nuvenzinha.sacode(s); est.fome = Math.min(100, est.fome + 5); j.avisar('A NUVEM SE DESMANCHOU. PELO MENOS DEU UM BANHO.', 2.2); return true; }
      },
      fim: () => nuvenzinha.some(),
    },
    corrida: {
      pode: (s) => { const n = morador('DONA LESMA'); return n && !n.ctrl && dist(n, s) < 9; },
      comecar() { const n = morador('DONA LESMA'), c = j.CASAS.find((q) => q.id === 'lesma'); return { t: 0, n, c, dur: 45 }; },
      inicio(e) {
        dizer(e.n, 'CORRIDA ATÉ A MINHA CAIXA DE CORREIO! VALENDO! JÁ!', 3.5); j.avisar('CORRIDA! CHEGUE ANTES NA CAIXA DA DONA LESMA', 3);
        e.n.ctrl = (n, dt) => {
          const dx = e.c.caixa.x - n.x, dz = e.c.caixa.z - n.z, d = Math.hypot(dx, dz);
          if (d > 1.0) { n.rumo = Math.atan2(dx, dz); n.x += dx / d * 0.22 * dt; n.z += dz / d * 0.22 * dt; }
          if (Math.random() < dt * 0.5) dizer(n, ['VRUUUUM!', 'COMEU POEIRA, CARTEIRO!', 'SAI DA FRENTE QUE EU TÔ VOANDO!', 'NITRO!'][Math.floor(Math.random() * 4)], 2);
          return { anda: 1, rz: Math.sin(e.t * 18) * 0.05 };
        };
      },
      passo(e, dt, s) {
        if (Math.hypot(e.c.caixa.x - s.x, e.c.caixa.z - s.z) < 1.9) {
          dizer(e.n, ['GANHOU... DESSA VEZ. AMANHÃ EU TREINO.', 'VOCÊ ROUBOU! TEM PERNA COMPRIDA!', 'FOI SORTE DE PRINCIPIANTE, QUERIDO.'][Math.floor(Math.random() * 3)], 4.5);
          j.avisar('VOCÊ GANHOU A CORRIDA! (POR UNS 40 SEGUNDOS)', 2.6); setTimeout(() => j.ganharMoedas(5), 1000); return true;
        }
        if (e.t > e.dur) { dizer(e.n, 'ARRÁ! A LESMA VENCEU! ...VOCÊ NEM CORREU, NÉ?', 4); return true; }
      },
      fim: (e) => { e.n.ctrl = null; },
    },
  };

  function sortear(s) {
    const ok = Object.entries(EVENTOS).filter(([k, v]) => k !== est.ultimoEvento && v.pode(s));
    if (!ok.length) return null;
    const [nome, def] = ok[Math.floor(Math.random() * ok.length)];
    const e = def.comecar(s); e.nome = nome; e.def = def; est.ultimoEvento = nome;
    def.inicio(e); return e;
  }
  /** chamado a cada passo lá fora (não no treino, nem dentro de casa) */
  function passo(dt, livre) {
    const s = j.sapo();
    if (ev) { ev.t += dt; if (ev.def.passo(ev, dt, s)) { ev.def.fim(ev); ev = null; } }
    else if (livre && est.fase !== 'tutorial' && !est.titulo) { prox -= dt; if (prox <= 0) { prox = 60 + Math.random() * 90; ev = sortear(s); } }
    // ── segredos que dependem do tempo ──
    const mexeu = Math.hypot(s.x - S.px, s.z - S.pz) > 0.02 || s.estado === 'ar'; S.px = s.x; S.pz = s.z;
    if (!mexeu && livre && !s.nadando) { S.parado += dt; if (S.parado > 6) { if (Math.random() < dt * 0.6) j.efx.emitir({ x: s.x + 0.2, y: s.y + 0.9, z: s.z, vx: 0.2, vy: 0.35, grav: 0, vida: 1.6, cores: [7, 6], tam: 1 }); } }
    else S.parado = 0;
    if (S.parado > 120) { S.parado = 0; segredo('soneca', ['CARTEIRO: ZZZ... SONHEI QUE AS CARTAS ENTREGAVAM A SI MESMAS...', 'CARTEIRO: ...E EU VIRAVA O CHEFE DO CORREIO. ELE ME TRAZIA CAFÉ DE MOSQUITO.', 'CARTEIRO: ACORDA, CARTEIRO! AINDA BEM QUE NINGUÉM VIU.']); }
    if (s.nadando && !mexeu && Math.hypot(s.x - LAGOA.x, s.z - LAGOA.z) < 21) { S.boia += dt; if (S.boia > 30) { S.boia = 0; segredo('boia', ['CARTEIRO: ...BOIANDO AQUI, PARADINHO, ACHO QUE VIREI UMA VITÓRIA-RÉGIA.', 'CARTEIRO: PODEM ME CHAMAR DE VITÓRIO.']); } }
    else S.boia = 0;
    return ev;
  }
  /** a língua, sem inseto na mira, pega a carta fujona ou estoura o balão se estiverem bem na frente */
  function alvoLingua(s) {
    if (!ev?.def.alvo) return null;
    const a = ev.def.alvo(ev), d = Math.hypot(a.x - s.x, a.z - s.z), fx = Math.sin(s.rumo), fz = Math.cos(s.rumo);
    if (d > 3.6 || Math.abs(a.y - s.y) > 3 || ((a.x - s.x) * fx + (a.z - s.z) * fz) < 0.3 * d) return null;
    const e = ev; return { ...a, pegar: () => { if (ev === e) { e.def.pegar(e); e.def.fim(e); ev = null; } } };
  }
  /** sinais do jogo: coaxo, pouso, quique, língua, vitrola, dormir */
  function sinal(tipo, d = {}) {
    const s = j.sapo();
    if (tipo === 'coaxo') {
      if (Math.abs(s.x) > 106 || Math.abs(s.z) > 110) segredo('fimMundo', ['ECO DISTANTE: ...TEM ALGUÉM AÍ?', 'ECO DISTANTE: AQUI É O FIM DO MAPA. NÃO TEM NADA AQUI. SÉRIO. PODE VOLTAR.', 'ECO DISTANTE: ...TÁ BOM, TEM ESSE SELO. MAS SÓ ISSO.']);
      if (Math.hypot(s.x - NASCER.x, s.z - NASCER.z) < 3) {
        S.campainha = [...S.campainha.filter((t) => est.t - t < 10), est.t];
        if (S.campainha.length >= 5) { S.campainha = []; segredo('campainha', ['CHEFE DO CORREIO: JÁ VAI! JÁ VAI! QUEM É?!', 'CHEFE DO CORREIO: ...AH, É VOCÊ. O COAXO NA PORTA É PRA VISITA, VIU? VOCÊ TRABALHA AQUI.', 'CHEFE DO CORREIO: TOMA UM SELO E VAI TRABALHAR, VAI.']); }
      }
      const f = j.casaFora();
      if (f && Math.hypot(s.x - f.x, s.z - f.z) < 2.6 && s.y > f.y + 2.3) segredo('chamine', ['CARTEIRO: HO HO HO! ENTREGA PELA CHAMINÉ!', 'CARTEIRO: ...PERAÍ. ESSE É O SERVIÇO DE OUTRO ENTREGADOR. UM BARBUDO.']);
    } else if (tipo === 'pouso') {
      if (Math.hypot(s.x - j.DEUS.x, s.z - j.DEUS.z) < 2.6 && s.y > j.deusY() + 4.0) {
        S.cabeca = [...S.cabeca.filter((t) => est.t - t < 40), est.t];
        if (S.cabeca.length === 5 && !est.segredos.espirro) j.avisar('A ESTÁTUA FRANZIU O NARIZ?', 1.6);
        if (S.cabeca.length >= 10) { S.cabeca = []; j.som.trovao(); confete(s.x, s.y + 0.5, s.z, 20); segredo('espirro', ['DEUS SAPO: A... A... ATCHIIIM!!!', 'DEUS SAPO: DESCULPE. ALERGIA A PÉ DE SAPO. DESDE A ERA DOS DINOSSAUROS.']); }
      }
      S.quiques = 0;
    } else if (tipo === 'quique') {
      const c = j.mundo.cogumelos.find((q) => Math.hypot(q.x - s.x, q.z - s.z) < 1.3);
      if (c && c === S.cogQ && est.t - S.quiqueT < 3) S.quiques++; else S.quiques = 1;
      S.cogQ = c; S.quiqueT = est.t;
      if (S.quiques >= 15) { S.quiques = 0; segredo('enjoo', ['COGUMELO: CHEGA! PARA! TÔ ENJOADO!', 'COGUMELO: VOCÊ ACHA QUE EU SOU CAMA ELÁSTICA? ...TÁ, EU SOU. MAS TEM LIMITE.']); }
    } else if (tipo === 'lingua') {
      if (Math.hypot(s.x - j.DEUS.x, s.z - j.DEUS.z) < 4.2) segredo('lambida', ['DEUS SAPO: ...VOCÊ ME LAMBEU?', 'DEUS SAPO: EU SOU UMA ESTÁTUA SAGRADA DE MIL ANOS. TINHA GOSTO DE QUÊ?', 'CARTEIRO: ...DE PEDRA.', 'DEUS SAPO: É. FAZ SENTIDO.']);
    } else if (tipo === 'vitrola') {
      S.vitrola = (est.vitrolaVezes = (est.vitrolaVezes ?? 0) + 1);
      if (S.vitrola >= 10) segredo('sextou', ['CARTEIRO: SEXTOOOU!!!', 'CARTEIRO: ...HOJE NÃO É SEXTA. MAS A VITROLA NÃO SABE DISSO.']);
    } else if (tipo === 'dormir') {
      if (est.dia >= 8) segredo('pave', ['CARTEIRO: DIA 8. OITO! OITO DIAS DE CARTEIRO!', 'CARTEIRO: E O BOLO DE COMEMORAÇÃO... É PAVÊ OU PRA COMER?', 'CARTEIRO: ...DESCULPA. EU TINHA QUE FAZER ESSA PIADA.']);
    }
  }
  /** frase de contexto para os moradores (o que está acontecendo com o carteiro agora) */
  function falaContexto(n) {
    const s = j.sapo(), F = CONTEXTO[n.nome] ?? CONTEXTO.QUALQUER, l = [], diz = (k) => { for (const q of [F[k] ?? CONTEXTO.QUALQUER[k] ?? []].flat()) l.push(q); }, dia = est.dia % 7;
    if (s.chapeu === 'coroa') diz('coroa');
    if (s.chapeu === 'flor') diz('flor');
    if (est.fome < 30) diz('fome');
    if (est.buff && est.buff.ate > est.relogio) diz('comeu');
    if (est.cartasDia?.length) diz('cartas');
    if (s.nadando) diz('nada');
    if ((est.travessuras ?? 0) > 2) diz('travessura');
    if (Object.keys(est.segredos).length >= 3) diz('segredos');
    if (dia === 5) diz('sexta');
    if (dia === 1) diz('segunda');
    diz('boba');
    return l[Math.floor(Math.random() * l.length)];
  }
  return { passo, sinal, alvoLingua, falaContexto, segredo, get ativo() { return ev; }, /** o que a seta da tela aponta enquanto o evento dura */ marca: () => (ev?.def.marca ? ev.def.marca(ev) : null), chuva: nuvenzinha.chuva, forcar: (nome) => { if (ev) { ev.def.fim(ev); ev = null; } const def = EVENTOS[nome], s = j.sapo(); if (def?.pode(s)) { const e = def.comecar(s); e.nome = nome; e.def = def; def.inicio(e); ev = e; } return !!ev; } };
}
