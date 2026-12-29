// Skins reativas: Galinha, Fantasma de lençol e Astronauta de aquário. Só enfeite (nenhuma muda pulo, fôlego, vida ou moeda).
// Cada uma traz os quatro pilares: visual (número em `tinta`, pintado no materialSapo, e um enfeite leve preso no sapo), coaxo
// (tabela em som.js), efeito do pulo e o que os vizinhos dizem. O acaso daqui é próprio: vestir skin não mexe no resto do jogo.
import { alisar } from './liso.js';
import * as THREE from 'three';
import { materialSapo } from './material.js';

const soma = (t) => { let n = 0; for (const c of t) n += c.charCodeAt(0); return n; };
/** de três em três falas, um cacoete no fim */
const cacoete = (...fins) => (t) => { const n = soma(t); return n % 3 ? t : `${t} ${fins[n % fins.length]}`; };

export const SKINS_NOVAS = {
  galinha: {
    nome: 'GALINHA', tinta: 2, detalhe: 'CÓ-CÓ-RIBBIT!', oi: 'CÓ!', tchau: 'AINDA TEM PENA NO MEU OUVIDO. SAPO TEM OUVIDO?',
    diz: { coaxo: 'CÓ-CÓ-RIBBIT', pulo: 'BATE AS ASAS E SOLTA PENAS', gente: 'A LESMA ESTÁ NERVOSA' },
    ribbits: ['CÓ-CÓ-RIBBIT!', 'CÓ? RIBBIT!', 'COCORI-BIT!'], fala: cacoete('CÓ!', 'CÓ-CÓ!'),
    manias: ['ciscar', 'ovo'],
    vizinhos: {
      'CHEFE DO CORREIO': 'UMA GALINHA NO MEU CORREIO! ...CARTEIRO? ENTÃO NÃO CHOQUE AS ENCOMENDAS, POR FAVOR.', 'SEU TATU': 'XÔ, GALINHA! A HORTA É PRA OLHAR, NÃO É PRA CISCAR! ...AH, É VOCÊ.',
      'DONA CORUJA': 'COLEGA DE PENA! VOCÊ TAMBÉM VIRA A CABEÇA PRA TRÁS? NÃO? QUE PENA.', 'DONA TARTARUGA': 'A GALINHA ATRAVESSOU A RUA? EU TAMBÉM! COMECEI ANTEONTEM.', 'DONA LESMA': 'GALINHA COME LESMA?! ...NÃO RESPONDE. ESTOU FUGINDO. VIU? JÁ ANDEI UM DEDO.', 'OS GRILOS': 'CRI? CÓ? CRI-CÓ! PRONTO, É O REFRÃO!',
      LUMINHO: 'VOCÊ BOTA OVO QUE ACENDE? EU ACHO QUE EU VIM DE UM.', 'VOVÓ MARIPOSA': 'QUE PENUGEM FOFA! SE CAIR UMA, EU FAÇO UM CACHECOL.', 'DONA ARANHA': 'PENA NA MINHA TEIA OUTRA VEZ... DEIXA. VIROU TRAVESSEIRO.', 'SEU PREGUIÇA': 'VOCÊ CANTA... PRA ACORDAR... OS OUTROS?... QUE CORAGEM...',
      LADISLAU: 'GALINHA OLHA DE LADO PRA ANDAR PRA FRENTE. FINALMENTE ALGUÉM QUASE ME ENTENDE!', 'OS TRIGÊMEOS': 'É UMA GALINHA! É UM SAPO! ...É UM GALISAPO!', PIM: 'CAIU UMA PENA SUA. EU GUARDEI. POSSO FICAR?', 'RITA RÃ': 'PLUMAS, QUERIDO! ATÉ QUE ENFIM ALGUÉM SE ARRUMOU PRO MEU SHOW.',
      'TIO CURURU': 'TANTA PENA AÍ E EU COM FRIO. EMPRESTA UMA ASINHA?', 'MAESTRO BOI': 'UM CÓ SUSTENIDO! QUE NOTA RARA. DE NOVO, POR FAVOR.', 'SEU JACA': '(UMA GALINHA... CALMA... EU SÓ COMO ALFACE... PODE CISCAR TRANQUILA...)',
    },
    outros: ['E O OVO? É PRA HOJE?', 'CÓ PRA VOCÊ TAMBÉM!', 'TEM UMA PENA NA MINHA SOPA.', 'POR QUE A GALINHA ATRAVESSOU O BREJO? PRA ENTREGAR CARTA!'],
  },
  fantasma: {
    nome: 'FANTASMA DE LENÇOL', tinta: 3, detalhe: 'RIBBUUUU...', oi: 'BUUU! ...QUEM APAGOU A LUZ?', tchau: 'ERA EU O TEMPO TODO! NINGUÉM DESCONFIOU.',
    diz: { coaxo: 'RIBBUUUU, COM TREMIDINHA', pulo: 'O LENÇOL ABRE E DEIXA NÉVOA', gente: 'O TATU JÁ SE ENTERROU' },
    ribbits: ['RIBBUUUU...', 'BUUU-BIT!', 'RI... BUUU!'], fala: cacoete('BUUU!', '...BU.'),
    manias: ['susto', 'luz'],
    vizinhos: {
      'CHEFE DO CORREIO': 'AAAH! ...ESPERA. ESSE LENÇOL É DO CORREIO! AGORA ENTENDI O VARAL.', 'SEU TATU': 'FANTASMA! VOU ME ENTERRAR! ...JÁ ESTOU ENTERRADO. E AGORA?', 'DONA CORUJA': 'UUUH. NÃO, ISSO FUI EU. SUA VEZ.', 'DONA TARTARUGA': 'JÁ VI MUITO FANTASMA. NENHUM COM A BARRA TÃO BEM FEITA.', 'DONA LESMA': 'VOCÊ TAMBÉM DEIXA RASTRO? O MEU É MAIS BRILHANTE.', 'OS GRILOS': 'CRI-CRI-CRI... ISSO NÃO É MÚSICA, É TREMEDEIRA!',
      LUMINHO: 'NÃO TENHA MEDO DO ESCURO. EU FICO ACESO PRA VOCÊ.', 'VOVÓ MARIPOSA': 'ALGODÃO PURO! EU SÓ IA DAR UMA MORDIDINHA...', 'DONA ARANHA': 'UM LENÇOL COM DOIS FUROS? TIRA, QUE EU COSTURO. NÃO? É O CHARME?', 'SEU PREGUIÇA': 'VOCÊ SAIU DA CAMA... E TROUXE ELA JUNTO... GÊNIO...',
      LADISLAU: 'FANTASMA ATRAVESSA PAREDE? DE FRENTE OU DE LADO?', 'OS TRIGÊMEOS': 'UM FANTASMA! CORRE! ...A GENTE ESTÁ NUM POTE. NADA EM CÍRCULO!', PIM: 'EU ME ESCONDO QUANDO TENHO MEDO. VOCÊ TAMBÉM? CABE MAIS UM AÍ?', 'RITA RÃ': 'BRANCO TOTAL, CAIMENTO SOLTO... O FANTASMA DA ÓPERA! EU ACEITO O CONVITE.',
      'TIO CURURU': 'PASSOU UM LENÇOL PELA MINHA JANELA. ESTAVA QUENTINHO?', 'MAESTRO BOI': 'UM TRÊMULO DE FANTASMA! QUE FINAL DE ATO!', 'SEU JACA': '(BOA NOITE, SENHOR LENÇOL... O SENHOR TAMBÉM É CONFUNDIDO COM COISAS?...)',
    },
    outros: ['AAAAH! ...AH. OI, CARTEIRO.', 'DÁ PRA VER OS SEUS PÉS.', 'BU PRA VOCÊ TAMBÉM!', 'FANTASMA QUE ENTREGA CARTA? É CORREIO DO ALÉM?'],
  },
  astronauta: {
    nome: 'ASTRONAUTA DE AQUÁRIO', tinta: 4, detalhe: 'RIBBIT, CÂMBIO.', oi: 'TRÊS, DOIS, UM... CÂMBIO!', tchau: 'DE VOLTA À TERRA. O PEIXE MANDOU UM ABRAÇO.',
    diz: { coaxo: 'RIBBIT PELO RÁDIO, COM BOLHA', pulo: 'POEIRA DE LUA, E O PEIXE SOBE', gente: 'O PEIXE É O PILOTO' },
    ribbits: ['RIBBIT, CÂMBIO.', 'KSSH... RIBBIT!', 'GLUB-BIT!'], fala: cacoete('CÂMBIO.', 'CÂMBIO E DESLIGO.', 'O PEIXE CONCORDA.'),
    manias: ['radio', 'peixe'],
    vizinhos: {
      'CHEFE DO CORREIO': 'CARTA PRA LUA? CARTEIRO, ISSO PRECISA DE TRÊS SELOS! NO MÍNIMO!', 'SEU TATU': 'VOCÊ VEM DE CIMA, EU VENHO DE BAIXO. ALGUÉM TEM QUE CUIDAR DO MEIO.', 'DONA CORUJA': 'EU OLHO A LUA TODA NOITE. VOCÊ DEIXOU A LUZ ACESA LÁ.', 'DONA TARTARUGA': 'CAPACETE? EU USO O CORPO INTEIRO DESDE QUE NASCI.', 'DONA LESMA': 'NA LUA TODO MUNDO ANDA DEVAGAR? ONDE COMPRA PASSAGEM?', 'OS GRILOS': 'CRI... CÂMBIO! CRI... CÂMBIO! ISSO DÁ RITMO!',
      LUMINHO: 'VOCÊ VIU MINHAS PRIMAS LÁ EM CIMA? AS ESTRELAS. ELAS NUNCA ESCREVEM.', 'VOVÓ MARIPOSA': 'VOCÊ FOI ATÉ A LUA?! EU TENTO TODA NOITE E DOU DE CARA NO POSTE!', 'DONA ARANHA': 'SE PRECISAR DE UM CABO ATÉ A LUA, EU TEÇO. ME DÁ UNS DIAS.', 'SEU PREGUIÇA': 'LÁ EM CIMA... A GENTE FLUTUA... SEM SEGURAR?... ME LEVA...',
      LADISLAU: 'NO ESPAÇO NÃO TEM FRENTE NEM TRÁS. LÁ EU ANDARIA RETINHO!', 'OS TRIGÊMEOS': 'VOCÊ TAMBÉM MORA NUM POTE! QUER TROCAR FIGURINHA DE POTE?', PIM: 'DAÍ DE DENTRO O MEDO FICA MENOR? O MEU EU GUARDO NUM POTINHO.', 'RITA RÃ': 'QUERIDO, UMA ESTRELA RECONHECE UM ASTRONAUTA. PRAZER, A ESTRELA.',
      'TIO CURURU': 'LÁ NA LUA FAZ FRIO? ENTÃO NÃO CONTE COMIGO. NEM COM AS MEIAS.', 'MAESTRO BOI': 'NO ESPAÇO NÃO HÁ SOM? O PÚBLICO MAIS EDUCADO DO UNIVERSO!', 'SEU JACA': '(O SENHOR TEM UM PEIXE NA CABEÇA... NÃO QUERO ALARMAR... ELE ESTÁ ACENANDO...)',
    },
    outros: ['TEM UM PEIXE AÍ DENTRO. VOCÊ SABIA?', 'QUEM PILOTA? É O PEIXE, NÉ?', 'CUIDADO PRA NÃO SAIR FLUTUANDO!', 'UM PEQUENO PULO PRO SAPO, UM GRANDE PULO PRO BREJO!'],
  },
};
/** falas do Pântano para o Mímico, que nasceu antes de o Pântano abrir */
export const MIMICO_PANTANO = {
  LADISLAU: 'VOCÊ ESTÁ EMPURRANDO UMA PAREDE? EMPURRA DE LADO QUE VAI.', 'OS TRIGÊMEOS': 'ELE ESTÁ NUM POTE INVISÍVEL! IGUAL AO NOSSO! SÓ QUE O NOSSO DÁ PRA VER!', PIM: 'VOCÊ FALA SEM FAZER BARULHO. EU ENTENDI TUDINHO.', 'RITA RÃ': 'TEATRO MUDO! QUE CHIQUE. SÓ NÃO ROUBE A MINHA CENA, QUERIDO.',
  'TIO CURURU': 'ELE TAMBÉM PERDEU A VOZ? SENTA AQUI, TEM CHÁ. INVISÍVEL TAMBÉM.', 'MAESTRO BOI': 'QUATRO COMPASSOS DE SILÊNCIO, E NENHUM ERRO. BRAVO!', 'SEU JACA': '(ELE FALA AINDA MAIS BAIXO DO QUE EU... QUE EDUCADO...)',
};

// ── o que cada uma faz quando fica parada. a: { p(lado, alto, frente, vida, cor), bate(vezes por segundo), u, sapo, som } ──
export const MANIAS_NOVAS = {
  ciscar: { txt: '( CISCA, CISCA )', passo({ p, bate, u, sapo, som }) { if (bate(2.6)) { const l = Math.floor(u * 2.6) % 2 ? 1 : -1; sapo.ladoV += l * 2.6; sapo.inclV += 1.6; som.mimica(); for (let k = 0; k < 3; k++) p(l * 0.2 + k * 0.05, 0.06 + k * 0.04, -0.4 - k * 0.07, 0.3, k ? 4 : 15); } } },
  ovo: { txt: '( SERÁ QUE SAI? )', passo({ p, bate, u, sapo, som }, m) { if (u < 3.6) { if (bate(3)) { sapo.sqv += 1.6; som.mimica(); } } else { if (!m.fez) { m.fez = true; sapo.sqv -= 5; som.escapa(); } for (const [x, y] of [[0, 0.05], [-0.05, 0.1], [0.05, 0.1], [0, 0.16], [0, 0.1]]) p(x, y, -0.62, 0.1, 7); } } },
  susto: { txt: '( BUUUU! )', passo({ p, bate, u, sapo, som }, m) { if (bate(0.8)) { sapo.sqv -= 5; sapo.inclV -= 2; som.mimica(); } if (u > 3.8 && !m.fez) { m.fez = true; m.txt('( AI, QUE SUSTO! )'); sapo.sqv += 6; sapo.ladoV += 4; som.quique(); } } },
  luz: { txt: '( QUEM APAGOU A LUZ? )', passo({ bate, u, sapo, som }) { if (bate(1.1)) { sapo.ladoV += (Math.floor(u * 1.1) % 2 ? 1 : -1) * 3.4; som.mimica(); } } },
  radio: { txt: '( ALÔ, LUA? )', passo({ p, bate, u, som, sapo }) { const r = (u * 1.4) % 1; for (let k = 0; k < 2; k++) { const a = (k ? 1 : -1) * 0.5; p(Math.sin(a) * r * 0.5, 1.12 + r * 0.35, 0.1, 0.08, 10); } if (bate(0.9)) { sapo.inclV -= 1.6; som.radio(); } } },
  peixe: { txt: '( BOM DIA, PEIXE. )', passo({ bate, u, sapo, som }) { if (bate(0.7)) { sapo.olharAlvo = Math.floor(u * 0.7) % 2 ? 0.5 : -0.5; som.bolha?.(); } } },
};

// ── enfeites: poucas malhas por skin (uma por cor), presas nos ossos ──
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
const mats = {};
function pecas(l) {   // [[geometria, cor, matriz], ...] → um grupo com uma malha por cor
  const g = new THREE.Group(), L = {}; for (const [geo, n, m] of l) (L[n] ??= []).push((geo.index ? geo.toNonIndexed() : geo).applyMatrix4(m).attributes.position.array);
  for (const n in L) { const t = L[n].reduce((s, a) => s + a.length, 0), v = new Float32Array(t); let o = 0; for (const a of L[n]) { v.set(a, o); o += a.length; } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(v, 3)); alisar(q); const mt = mats[n] ??= Object.assign(materialSapo(n), { side: THREE.DoubleSide }), m = new THREE.Mesh(q, mt); m.frustumCulled = false; g.add(m); }
  return g;
}
const B = (x, y, z) => new THREE.BoxGeometry(x, y, z), I = (r, d = 1) => new THREE.IcosahedronGeometry(r, d), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n);
const lim = (x, a, b) => Math.max(a, Math.min(b, x));

function galinha(sapo) {
  // crista de três gomos, bico na boca e a barbela
  const cab = pecas([[I(0.045), 'Crista', M4(0, 0.07, 0.095, 0.25, 0, 0, 0.5, 1.3, 1)], [I(0.058), 'Crista', M4(0, 0.1, 0.025, 0.1, 0, 0, 0.5, 1.5, 1)], [I(0.054), 'Crista', M4(0, 0.092, -0.055, -0.15, 0, 0, 0.5, 1.45, 1)], [I(0.044, 0), 'Crista', M4(0, 0.06, -0.12, -0.45, 0, 0, 0.5, 1.35, 1)], [I(0.064, 0), 'Crista', M4(0, 0.03, -0.01, 0, 0, 0, 0.42, 0.75, 2.1)]]);
  sapo.naCabeca(cab, 0, -0.015, -0.02);
  const bico = pecas([[new THREE.ConeGeometry(0.092, 0.2, 10), 'Bico', M4(0, 0.006, 0.055, Math.PI / 2 + 0.12, 0, 0, 1.12, 1, 0.72)], [new THREE.ConeGeometry(0.066, 0.13, 8), 'BicoS', M4(0, -0.045, 0.035, Math.PI / 2 - 0.05, 0, 0, 1.05, 1, 0.5)], [I(0.04, 0), 'Crista', M4(-0.026, -0.108, 0.005, 0, 0, 0.12, 0.7, 1.5, 0.7)], [I(0.04, 0), 'Crista', M4(0.026, -0.108, 0.005, 0, 0, -0.12, 0.7, 1.5, 0.7)]]);
  sapo.prender(bico, 'Head', 0, 0.274, 0.465);   // na boca: aqui o sapo ainda está deitado (a cabeça sobe 14 cm quando ele senta)
  // asas: o ombro redondo e três fileiras de penas, da curta à comprida, com a ponta creme; dobradiça no ombro. E o leque do rabo, bem armado
  const pena = (s, k, cor, comp) => [I(0.08, 0), cor, M4(s * (0.085 + k * 0.01), -0.1 - k * 0.026, -0.08 - k * 0.07, 0.42 + k * 0.05, 0, s * 0.3, 0.26, 0.72, comp)];
  const asas = [-1, 1].map((s) => { const a = pecas([[I(0.115), 'PenaG', M4(s * 0.06, -0.04, -0.01, 0, 0, s * 0.25, 0.5, 1.05, 1.3)], ...[0, 1, 2, 3].flatMap((k) => [pena(s, k, 'PenaG', 1.65), [I(0.05, 0), 'PenaS', M4(s * (0.092 + k * 0.012), -0.145 - k * 0.032, -0.155 - k * 0.075, 0.5, 0, s * 0.3, 0.3, 0.7, 1.5)]])]); a.lado = s; sapo.prender(a, 'Torso', s * 0.19, 0.37, 0.06); return a; });
  const rabo = pecas([-3, -2, -1, 0, 1, 2, 3].flatMap((k) => { const c = Math.abs(k), x = k * 0.05, y = 0.12 - c * 0.022, g = -k * 0.3; return [[I(0.082, 0), 'PenaG', M4(x, y, -0.03, -0.5, 0, g, 0.48, 2, 0.36)], [new THREE.OctahedronGeometry(0.046, 0), 'PenaS', M4(x + Math.sin(-g) * 0.13, y + Math.cos(g) * 0.115, -0.095, -0.5, 0, g, 0.6, 1.15, 0.5)]]; })); sapo.prender(rabo, 'Torso', 0, 0.21, -0.33);
  let t = 0, abre = 0;
  return { partes: [cab, bico, ...asas, rabo], passo(dt, ar) { t += dt; abre += ((ar ? 1 : 0) - abre) * (1 - Math.exp(-dt * (ar ? 14 : 11))); if (!ar && abre < 0.01) abre = 0; /* no pouso assentam, sem corte */ for (const a of asas) { a.rotation.copy(a.base); a.rotateZ(a.lado * abre * (0.95 + 0.6 * Math.sin(t * 34))); } } };
}

/** o lençol: gomos de cima (dois calombos onde estão os olhos) até a barra ondulada; preso ao corpo, com mola própria */
function fantasma(sapo) {
  const N = 32, FR = [1, 1.2, 1.4, 1.66, 1.62, 1.45], AN = [[0.001, 0.70], [0.13, 0.685], [0.235, 0.60], [0.29, 0.44], [0.335, 0.27], [0.4, 0.10]], P = [], em = (k, i) => { const [r, y] = AN[k], a = i / N * Math.PI * 2, on = k > 2 ? Math.cos(a * 4) * 0.022 * (k - 2) : 0, zz = Math.cos(a), dz = k ? (zz > 0 ? FR[k] : 1.3) : 1; return [Math.sin(a) * (r + on) * 1.02, y + (k === 5 ? Math.cos(a * 4 + 0.8) * 0.022 : 0), zz * (r + on) * dz + 0.03]; };
  for (let k = 0; k + 1 < AN.length; k++) for (let i = 0; i < N; i++) { const a = em(k, i), b = em(k, i + 1), c = em(k + 1, i + 1), d = em(k + 1, i); P.push(...a, ...d, ...c, ...a, ...c, ...b); }
  const pano = new THREE.BufferGeometry(); pano.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const olho = (s) => [[I(0.095, 2), 'Lencol', M4(s * 0.125, 0.655, 0.2, 0, 0, 0, 1, 1, 1)], [new THREE.CircleGeometry(0.056, 16), 'Furo', M4(s * 0.135, 0.655, 0.302, 0, s * 0.22, 0, 1, 1.35, 1)], [new THREE.CircleGeometry(0.017, 6), 'Lencol', M4(s * 0.135 + 0.018, 0.685, 0.31, 0, s * 0.22)]];
  const g = pecas([[pano, 'Lencol', M4(0, 0, 0)], ...olho(-1), ...olho(1), [new THREE.CircleGeometry(0.045, 14), 'Furo', M4(0, 0.49, 0.5, -0.4, 0, 0, 1, 0.75, 1)]]);
  sapo.prender(g, null, 0, 0, 0); let v = 0, k = 0, t = 0;
  return { partes: [g], passo(dt, ar) { t += dt; const alvo = ar ? 0.17 : 0.012 * Math.sin(t * 2.2), n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { v += ((alvo - k) * 130 - v * 9) * h; k += v * h; } k = lim(k, -0.12, 0.3); g.scale.set(g.e.x * (1 + k), g.e.y * (1 - k * 0.45), g.e.z * (1 + k)); g.rotation.copy(g.base); g.rotateZ(0.035 * Math.sin(t * 1.7)); } };
}

/** capacete: aquário de vidro pontilhado (só a borda e o brilho), aro laranja, antena e o peixe que dá voltas */
function astronauta(sapo) {
  const g = pecas([[new THREE.TorusGeometry(0.2, 0.032, 5, 14), 'Aro', M4(0, -0.2, -0.05, Math.PI / 2 - 0.25)], [C(0.008, 0.008, 0.13, 4), 'Metal', M4(0.12, 0.27, -0.06, 0, 0, -0.3)], [I(0.026, 0), 'Crista', M4(0.143, 0.345, -0.06)]]);
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); v = -q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying vec3 n; varying vec3 v; void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5; float f = 1.0 - max(dot(normalize(n), normalize(v)), 0.0); vec2 j = n.xy - vec2(-0.45, 0.5); j.x += j.y * 0.6; vec3 c = vec3(1.0, 0.945, 0.91); if (abs(j.x) < 0.13 && abs(j.y) < 0.17) {} else if (length(n.xy - vec2(-0.66, 0.12)) < 0.07) {} else if (f > 0.7) { if (f < 0.8 && xz) discard; c = f > 0.88 ? c : vec3(0.161, 0.678, 1.0); } else if (n.y < -0.42 && xz && mod(p.y, 4.0) < 1.0) c = vec3(0.161, 0.678, 1.0); else discard; gl_FragColor = vec4(c, 1.0); }' }));
  vidro.frustumCulled = false; vidro.scale.set(1, 0.92, 1.12); vidro.position.set(0, 0.02, 0.05); g.add(vidro);
  const peixe = pecas([[I(0.06), 'Aro', M4(0, 0, 0, 0, 0, 0, 0.5, 0.8, 1.2)], [new THREE.ConeGeometry(0.05, 0.075, 4), 'Aro', M4(0, 0, -0.095, Math.PI / 2, 0, 0, 0.5, 1, 1)], [I(0.014, 0), 'Furo', M4(0.027, 0.012, 0.035)], [I(0.014, 0), 'Furo', M4(-0.027, 0.012, 0.035)]]); g.add(peixe);
  sapo.prender(g, 'Head', 0, 0.45, 0.2); let t = 0, bola = 0, vb = 0;
  return { partes: [g], passo(dt, ar) { t += dt; vb += ((ar ? 0.05 : 0) - bola) * dt * 60 - vb * dt * 5; bola += vb * dt; const a = t * 1.5; peixe.position.set(Math.sin(a) * 0.2, 0.17 + 0.025 * Math.sin(t * 2.7) + lim(bola, -0.05, 0.08), 0.04 + Math.cos(a) * 0.21); peixe.rotation.y = a + Math.PI / 2 + 0.2 * Math.sin(t * 9); } };
}

/** monta os enfeites das três. O desenho só vai para a placa de vídeo quando a skin aparece pela primeira vez */
export function montarSkins(sapo) { const o = { galinha: galinha(sapo), fantasma: fantasma(sapo), astronauta: astronauta(sapo) }; for (const k in o) for (const g of o[k].partes) { g.visible = false; } return o; }

// ── efeito do pulo: no máximo 9 pecinhas na saída (tam 6 = peninha, 7 = nuvenzinha), um fio no ar e um toque no pouso (que nunca tapa o lugar de cair) ──
let sorte = 7; const acaso = () => { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; };
const pena = (s, k = 1) => ({ x: s.x + (acaso() - 0.5) * 0.5, y: s.y + 0.35 + acaso() * 0.2, z: s.z + (acaso() - 0.5) * 0.5, vx: (acaso() - 0.5) * 1.6 * k, vy: (k < 1 ? 0.4 : 1.5) + acaso() * 1.3, vz: (acaso() - 0.5) * 1.6 * k, grav: 2.2, vida: 1.2, cores: acaso() < 0.3 ? [10, 10, 9] : [7, 7, 6], tam: 6 });
const roda = (s, n, v, cores, y = 0.06, vida = 0.8) => Array.from({ length: n }, (_, k) => { const a = k / n * 6.283 + acaso(); return { x: s.x + Math.cos(a) * 0.22, y: s.y + y, z: s.z + Math.sin(a) * 0.22, vx: Math.cos(a) * v, vy: 0.25 + acaso() * 0.35, vz: Math.sin(a) * v, grav: 0.35, vida, cores, tam: k % 3 ? 7 : 2 }; });
export const PULOS = {
  galinha: { sai: (s) => Array.from({ length: 6 }, () => pena(s)), ar: (s) => [pena(s, 0.5)], cada: 0.16, pousa: (s) => [pena(s), pena(s)] },
  fantasma: { sai: (s) => roda(s, 6, 0.5, [7, 6, 13], 0.12, 0.7), ar: (s) => [{ x: s.x + (acaso() - 0.5) * 0.4, y: s.y - 0.12, z: s.z + (acaso() - 0.5) * 0.4, vx: 0, vy: 0.1, vz: 0, grav: -0.2, vida: 0.7, cores: [7, 6, 13], tam: 7 }], cada: 0.07, pousa: (s) => roda(s, 3, 0.4, [6, 13], 0.05, 0.4) },
  astronauta: { sai: (s) => roda(s, 9, 1.15, [7, 6, 13], 0.05, 1.0), ar: (s) => [{ x: s.x, y: s.y - 0.05, z: s.z, vx: 0, vy: -0.3, vz: 0, grav: 0, vida: 0.55, cores: [7, 12, 6], tam: 2 }], cada: 0.1, pousa: (s) => roda(s, 6, 0.8, [6, 13], 0.04, 0.7) },
};
