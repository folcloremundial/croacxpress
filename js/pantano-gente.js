// A vida dos moradores do Pântano: onde cada um mora, o jeito único de cada um se mexer, o que dizem (o coral, mudo, levanta
// placas) e para que servem no caminho do carteiro. Os corpos estão em pantano-moradores.js.
import * as THREE from 'three';
import { carregarBases, maestro, cururu, rita, pim, girinos, ladislau, jaca } from './pantano-moradores.js';
import { criarVida } from './bichos.js';
import { brumaPantano } from './material.js';
import { PANTANO } from './terreno.js';
import { versaoLonge } from './geo.js';

const { x: PX, z: PZ } = PANTANO, sen = Math.sin, cosn = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sorteio = (l, ant) => { let k = Math.floor(Math.random() * l.length); if (l.length > 1 && l[k] === ant) k = (k + 1) % l.length; return l[k]; };

// placa: true = mudo (levanta uma placa). tenta: o que escreve depois de abrir a boca e não sair nada
const FALAS = {
  maestro: { nome: 'MAESTRO BOI', placa: true, l: ['EU NÃO ESTOU TRISTE. ESTOU EM PAUSA MUSICAL.', 'SILÊNCIO, POR FAVOR. AH, É VERDADE. JÁ TEM.', 'ESTE É O MEU PÚBLICO. TODOS SENTADOS. SÃO COGUMELOS.', 'UM, DOIS, TRÊS E... (IMAGINE UMA COISA LINDA.)'], tenta: ['VIU? NADA. NEM UM CRÓ.', 'ESSA FOI A MELHOR NOTA DA MINHA VIDA. PENA.'],
    voz: ['A CULPA FOI MINHA. FOI UMA NOTA LINDA. MAS FOI MINHA.', 'PSIU! OS COGUMELOS ESTÃO PRESTANDO ATENÇÃO.', 'A NOTA MAIS BONITA É A QUE DEIXA ESPAÇO PRA OUTRA.', 'UM, DOIS, TRÊS E... CONTEI DIREITO DESTA VEZ?'], canta: ['BRAVO! MEIO TOM ACIMA. BRAVO!', 'UM, DOIS, TRÊS E... CRÓÓÓ!'] },
  cururu: { nome: 'TIO CURURU', placa: true, l: ['QUANDO O SAPO CANTA É PORQUE TEM FRIO. AGORA EU SÓ TENHO O FRIO.', 'NO MEU TEMPO A NEBLINA BATIA NA PORTA ANTES DE ENTRAR.', 'NÃO ESTOU TREMENDO. ESTOU DANÇANDO MIUDINHO.', 'O VARAL TEM CINCO MEIAS. EU TENHO QUATRO PÉS. NÃO PERGUNTE.'], tenta: ['ENTROU VENTO E NÃO SAIU CANTIGA.', 'ABRI A BOCA E SÓ ENTROU FRIO.'],
    voz: ['ESPIRRO BOM É O QUE ABRE A JANELA.', 'AGORA EU TENHO FRIO E TENHO CANTIGA. ESTÁ COMPLETO.', 'PASSEI TRÊS DIAS NA MESMA NOTA. FOI UM LÁ. NÃO VOLTO LÁ.', 'SE ACHAR UM RETALHO POR AÍ, É DO MEU COBERTOR.'], quente: ['OITO RETALHOS E NENHUM FRIO. ATÉ ESTRANHEI.', 'SÓ TIRO ESTA MANTA NO VERÃO. NO PÂNTANO NÃO TEM VERÃO.', 'O GORRO FICOU BOM EM VOCÊ. CUIDADO COM O POMPOM.'], canta: ['CRÓ... CRÓ... NA BEIRA DO RIO!', 'ESSA EU ACOMPANHO! CRÓÓÓ!'], cara: ['NA MINHA CARA NÃO, MENINO!', 'BRRR! MIRA PRO OUTRO LADO!'] },
  rita: { nome: 'RITA RÃ', placa: true, l: ['QUERIDO, ESSA PELE! É LAMA OU É TALENTO?', 'O ELOGIO É GRÁTIS. MENTIRA, VAI NA CONTA.', 'MINHA ESTREIA É AMANHÃ. É AMANHÃ FAZ TRÊS SEMANAS.', 'ESCOLHA UMA TINA. CADA LAMA FAZ UM MILAGRE.'], tenta: ['ESSE FOI O MEU DÓ DE PEITO. SÓ SOBROU O PEITO.', 'DIVA NÃO FICA MUDA. DIVA FAZ SUSPENSE.'],
    voz: ['LÁ-LÁ-LÁÁÁ! PODE APLAUDIR, QUERIDO. EU ESPERO.', 'ESCOLHA UMA TINA. HOJE A LAMA ESTÁ AFINADA.', 'TRÊS ARCOS, SEM REDE! VOCÊ VIU O MEU NÚMERO?', 'AUTÓGRAFO SÓ DEPOIS DO BANHO. DO SEU BANHO.'], canta: ['LÁ-LÁ-CRÓÓÓ! ...FUI EU, SIM.', 'QUE DUETO! EU FUI ÓTIMA.'] },
  pim: { nome: 'PIM', placa: true, l: ['...'], tenta: ['...!'], voz: ['EU CANTO BAIXINHO. MAS AGORA EU CANTO.', 'ELES CONTAM TRÊS O DIA INTEIRO. EU DEIXO.', 'QUANDO DÁ MEDO, EU LEMBRO DO SEU CRÓ.'], canta: ['CRÓ!', 'CRÓ... ESSE FOI PRA VOCÊ.'] },
  girinos: { nome: 'OS TRIGÊMEOS', l: ['NÓS SOMOS TRÊS! ...CONTA DE NOVO. ...TRÊS, MENOS UM POUQUINHO.', 'VOCÊ VIU UM GIRINO IGUALZINHO À GENTE? SÓ QUE OUTRO?', 'A GENTE ESCREVE PRA ELE TODA SEMANA. SÓ FALTA O ENDEREÇO.', 'NÃO BALANÇA O POTE! ...BALANÇA SIM!'], depois: ['NÓS SOMOS TRÊS! CONTA DE NOVO. TRÊS! VIU?', 'A NOSSA IRMÃ TEM PERNA! QUATRO! ...QUANTAS SÃO QUATRO?', 'ELA CANTOU E O CÉU ABRIU. FOI A NOSSA IRMÃ. A NOSSA!'] },
  ladislau: { nome: 'LADISLAU', l: ['SIGA RETO. O MEU RETO, NÃO O SEU.', 'LAMA GROSSA: QUATRO PASSOS E PLOFT. TRONCO É QUE É CALÇADA.', 'QUER O TRONCO? EU APITO E ELE VEM. DE LADO, CLARO.', 'JÁ FUI ATÉ O FIM DO MUNDO. FICA LOGO ALI, À ESQUERDA.'], apito: ['TRONCO! PRA CÁ! DE LADO!', 'LÁ VEM ELE. EDUCADO, NÉ?'], ja: ['ELE JÁ ESTÁ NO CAIS. PULA DE LADO QUE É MAIS BONITO.'] },
  jaca: { nome: 'SEU JACA', l: ['(BOA TARDE... NÃO SE ASSUSTE... EU SÓ COMO ALFACE...)', '(PODE SUBIR... EU GOSTO DE COMPANHIA...)', '(TODO MUNDO ACHA QUE EU SOU UM TRONCO... É CONFORTÁVEL...)'], acorda: ['(COM LICENÇA... O SENHOR ESTÁ SENTADO NA MINHA TESTA... PODE FICAR...)'], boceja: ['(DESCULPE... EU ASSOPREI A SUA NEBLINA...)', '(DAQUI DE CIMA DÁ PARA VER MELHOR... NÃO DÁ?)'] },
};

/** (u, v), rumo, altura do balão, até onde ouve. Quem muda de lugar ou de altura diz lá embaixo */
const ONDE = { maestro: [0, 1.75, 0, 1.9], cururu: [-26.7, -2.95, 0.5, 1.15], rita: [24.9, 0.1, -1.57, 1.45], pim: [-0.75, -26.95, 0.15, 0.85], girinos: [2.5, 28.9, -1.95, 1.15], ladislau: [1.95, 26, -1.57, 1.45], jaca: [18.2, -18.55, -1.57, 1.45] };
const FAZER = { maestro, cururu, rita, pim, girinos, ladislau, jaca };

/** ganchos: som, conheceu(id, nome), clareira(x, z), chamarTronco() → 'vem' | 'ja', emitir */
export async function criarGente({ cena, col, alt, chao, esconde }) {
  await carregarBases(); const N = {}, lista = [], brumaL = { value: new THREE.Vector3() };   // o véu quase não cobre os vizinhos: de perto, o rosto deles é nítido mesmo com a neblina em volta
  for (const id in ONDE) {
    const [u, v, rumo, H] = ONDE[id], q = FAZER[id](), x = PX + u, z = PZ + v, g = new THREE.Group(); g.add(q.mesh); cena.add(g); q.mesh.frustumCulled = false;
    q.mesh.traverse((o) => { if (!o.isMesh) return; o.geometry.attributes.aRegiao.array.fill(4); o.material.defines.CLAREIRA = ''; Object.assign(o.material.uniforms, brumaPantano, { brumaL }); });
    N[id] = { id, ...q, g, u, v, x, z, y: alt(x, z), rumo, H, vida: criarVida(), nome: FALAS[id].nome, bal: { t: 0, texto: null, calado: 0.4 }, tenta: 0, ja: null, raio: id === 'jaca' ? 4.2 : 1.6 }; lista.push(N[id]);
  }
  const solido = (x, z, r, base, topo, tipo) => { const s = { x, z, r, base, topo, tipo }; col.adicionar(s); return s; };
  // o maestro fica no estrado; o pote, num toco
  { const e = col.todos.find((s) => s.tipo === 'estrado'), n = N.maestro; n.x = e.x; n.z = e.z; n.y = e.topo; solido(n.x, n.z, 0.62, n.y - 0.2, n.y + 1.3, 'gente'); }
  N.girinos.y += 0.44; solido(N.girinos.x, N.girinos.z, 0.34, N.girinos.y - 0.9, N.girinos.y + 0.6, 'gente');
  for (const [id, r, h] of [['cururu', 0.45, 0.75], ['rita', 0.4, 1], ['pim', 0.2, 0.5]]) solido(N[id].x, N[id].z, r, N[id].y - 0.4, N[id].y + h, 'gente');
  // Ladislau anda: o sólido entra na grade com folga para cobrir a ronda e depois volta ao tamanho dele
  const sL = solido(N.ladislau.x, N.ladislau.z, 2.6, N.ladislau.y - 0.4, N.ladislau.y + 0.85, 'gente'); sL.r = 0.62;
  // o dorso do Seu Jaca é chão: sobe-se nele como num tronco
  { const n = N.jaca, c = cosn(n.rumo), s = sen(n.rumo), p = n.mesh.geometry.attributes.position.array; n.dorso = [];
    for (let z = -1.9; z <= 3.5; z += 0.45) { let topo = 0; for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 2] - z) < 0.25 && Math.abs(p[i]) < 0.22) topo = Math.max(topo, p[i + 1]); topo = Math.min(topo, 0.82) - 0.05; const r = z > 2.6 ? 0.36 : z < -1 ? 0.3 : 0.52; n.dorso.push(solido(n.x + s * z, n.z + c * z, r, n.y - 0.5, n.y + topo, 'jaca')); }
    for (const z of [-0.4, 0.9]) for (const l of [-1, 1]) solido(n.x + s * z + c * l * 0.42, n.z + c * z - s * l * 0.42, 0.4, n.y - 0.5, n.y + 0.55, 'jaca'); }
  for (const n of lista) { n.malhas = []; n.mesh.traverse((o) => { if (o.isMesh && !o.geometry.index && o.geometry.attributes.position.count > 1500) n.malhas.push({ o, perto: o.geometry, longe: versaoLonge(o.geometry, 0.07), bemLonge: versaoLonge(o.geometry, 0.14) }); }); n.nivel = 0; }
  for (const n of lista) { n.g.position.set(n.x, n.y, n.z); n.g.rotation.y = n.rumo; chao?.contato(n.x, n.z, n.id === 'jaca' ? 1.4 : 0.5, 0.35); n.posar({}); }

  // outros lugares: o palco da Concha (Grande Ensaio) e o pote dos irmãos. Os sólidos de lá só valem com o dono presente
  const palco = (a, r = 2.3, y = 0.85) => [-sen(a) * r, 0.6 - cosn(a) * r, y], LUGAR = {};
  for (const [id, r, h, l] of [['cururu', 0.42, 0.75, { palco: palco(0.98, 2.35, 0.67) }], ['rita', 0.36, 1, { palco: palco(0.36) }], ['pim', 0.2, 0.5, { palco: palco(-0.24, 2.6, 1.03), pote: [1.68, 28.35, 0.72] }], ['maestro', 0.55, 1.2, { palco: palco(-0.98, 2.35, 0.67) }]]) {
    const n = N[id], casa = col.todos.filter((s) => s.tipo === 'gente' && s.x === n.x && s.z === n.z).pop(); LUGAR[id] = { casa: { p: [n.x, n.y, n.z, n.rumo], s: casa } };
    for (const k in l) { const [u, v, y] = l[k], x = PX + u, z = PZ + v, yy = y ?? alt(x, z); LUGAR[id][k] = { p: [x, yy, z, k === 'palco' ? Math.atan2(-u, 1.2 - v) : 0.6], s: solido(x, z, r, -98, -99, 'gente') }; }
    for (const q of Object.values(LUGAR[id])) { q.base = q.p[1] - 0.4; q.topo = q.p[1] + h; } n.onde = 'casa';
  }
  const K = {}; let t = 0;
  const diz = (n, texto, dur = 4.6, calado = 9) => { n.bal.texto = texto; n.bal.t = dur; n.bal.calado = calado + Math.random() * 6; n.bal.novo = true; };
  const mudo = (n) => !!FALAS[n.id].placa && !K.voz[n.id], ouvindo = (n, sapo, r) => Math.hypot(n.x - sapo.x, n.z - sapo.z) < r && Math.abs(n.y - sapo.y) < 2.5;
  const rapido = (sapo) => Math.hypot(sapo.vx ?? 0, sapo.vz ?? 0);

  // ── o jeito de cada um ── cada função recebe (n, V = vida comum, dt, sapo, d = distância) e devolve a pose
  const JEITO = {
    maestro(n, V, dt) {   // rege em compasso de três; no fim de cada frase segura a mão no ar e fecha os olhos
      n.comp = (n.comp ?? 0) + dt * 1.15; const f = n.comp % 12, segura = suave(9, 9.4, f) * (1 - suave(11.2, 12, f)), k = (n.comp % 3) / 3, fase = Math.floor(k * 3), u = k * 3 - fase, s = u * u * (3 - 2 * u), P = [[0.1, 0.35], [0.75, -0.25], [0.25, -0.75], [0.1, 0.35]], a = P[fase], b = P[fase + 1], bate = sen(u * Math.PI) * 0.28;
      const ap = V.tenta; return { corpo: [V.px + 0.03 * sen(n.comp * 1.05), 0.07 * sen(n.comp * 1.05), V.pz, 0, 1 + V.py + 0.015 * sen(t * 1.3)], cabeca: [V.pitch * 0.6 + V.aceno - segura * 0.22 - ap * 0.15 + bate * 0.12, V.yaw * 0.55 + V.cy * 0.5, V.cz + 0.05 * sen(n.comp * 2.09)], bracoD: [mist(a[0], b[0], s) * (1 - segura) - segura * 0.35 - bate, 0, (mist(a[1], b[1], s) * 0.55) * (1 - segura)], pisca: Math.max(V.pisca, segura * 0.95), papo: 0.1 + 0.08 * sen(t * 1.3) + ap * 0.7, boca: V.boca };
    },
    cururu(n, V, dt) {   // treme de frio em ondas e, de vez em quando, um espirro (mudo)
      n.esp = (n.esp ?? 5) - dt; if (n.esp < -1.5) n.esp = 7 + Math.random() * 6;
      const e = n.esp, puxa = e < 0 ? suave(0, -0.7, e) * (e > -0.72 ? 1 : 0) : 0, solta = e < -0.72 ? 1 - suave(-0.72, -1.4, e) : 0; if (solta && !n.soltou) { n.soltou = true; if (n.visto) { K.som?.espirro(n.dist); for (let k = 0; k < 9; k++) K.emitir?.({ x: n.x + sen(n.rumo) * 0.55, y: n.y + 0.45, z: n.z + cosn(n.rumo) * 0.55, vx: sen(n.rumo) * 1.6 + (Math.random() - 0.5), vy: 0.4 + Math.random() * 0.6, vz: cosn(n.rumo) * 1.6 + (Math.random() - 0.5), grav: 3, vida: 0.5, cores: [7, 12, 6], tam: 1 }); } } if (!solta) n.soltou = false;
      const frio = Math.max(0, sen(t * 0.8)) ** 2 * (1 - V.conversa * 0.6) * (n.coberto ? 0 : 1), tr = sen(t * 41) * 0.016 * frio;
      return { corpo: [V.px + puxa * -0.09 + solta * 0.16, tr, V.pz + tr, -0.02 * frio, 1 + V.py - 0.05 * frio + puxa * 0.06], cabeca: [V.pitch * 0.5 + V.aceno - puxa * 0.42 + solta * 0.38 + 0.06 * frio, V.yaw * 0.5 + V.cy * 0.6 + tr * 2.5, V.cz], pisca: Math.max(V.pisca, puxa, solta, frio * 0.25), boca: Math.max(V.boca, puxa * 0.9), papo: 0.12 * sen(t * 1.9) * (1 - frio) + V.tenta * 0.75 };
    },
    rita(n, V, dt, sapo, d) {   // abana a mão como quem se refresca; quando chega visita, dá tchauzinho e se empina toda
      n.oi = d < 4.5 ? Math.min(2, (n.oi ?? 0) + dt) : Math.max(0, (n.oi ?? 0) - dt * 0.5); const tch = suave(0, 0.3, n.oi) * (1 - suave(1.5, 2, n.oi)), pose = 0.5 + 0.5 * sen(t * 0.45);
      return { corpo: [V.px - 0.04 * tch, 0.05 * sen(t * 0.7), V.pz + 0.05 * sen(t * 0.9), V.pulo, 1 + V.py + 0.05 * tch + 0.012 * sen(t * 1.7)], cabeca: [V.pitch * 0.6 + V.aceno - 0.12 * pose - V.tenta * 0.25, V.yaw * 0.6 + V.cy, V.cz + 0.1 * sen(t * 0.9 + 0.6)], bracoE: [0.35 * (1 - tch) + 0.08 * sen(t * 2.4), 0, 0.35 * (1 - tch) * (0.7 + 0.3 * sen(t * 2.4)) + tch * 0.34 * sen(t * 11)], pisca: Math.max(V.pisca, pose > 0.93 ? 0.6 : 0), boca: V.boca, papo: 0.05 + 0.07 * sen(t * 1.7) + V.tenta * 0.8 };
    },
    pim(n, V, dt, sapo, d) {   // tímida: quem chega correndo só vê uma folhinha no chão; quem espera quieto ganha a companhia dela
      n.medo ??= 0; n.susto = K.corajosa ? 0 : Math.max(0, (n.susto ?? 0) - dt); const v = K.corajosa ? 0 : rapido(sapo); if (d < 5 && v > 2.1) n.susto = Math.max(n.susto, 1.6); const alvo = n.susto > 0 ? 1 : d < 2 && v > (K.calma ? 1.3 : 0.4) ? 0.75 : d < 5 && !K.corajosa ? 0.12 : 0;
      n.medo += (alvo - n.medo) * (1 - Math.exp(-dt * (alvo > n.medo ? 14 : 1.1))); const m = n.medo, escreve = d > 2.6 || V.conversa < 0.1 ? 1 - m : 0;
      return { corpo: [0, 0, V.pz * 0.5, 0, 1 - 0.56 * m + 0.02 * sen(t * 2.6)], cabeca: [V.pitch * 0.5 * (1 - m) + 0.2 * m + escreve * 0.12 * suave(-0.2, 0.6, sen(t * 0.6)), V.yaw * 0.8 * (1 - m) + escreve * 0.05 * sen(t * 7), V.cz * (1 - m)], pisca: Math.max(V.pisca, suave(0.45, 0.85, m)), boca: V.tenta * 0.5, papo: 0.12 * sen(t * 2.6) * (1 - m) + V.tenta * 0.5 };
    },
    girinos(n, V, dt, sapo, d) {   // cada um nada na sua metade do pote; com visita, os dois grudam no vidro
      const p = suave(5, 2.5, d), fala = V.conversa * V.fala, r = sapo ? Math.atan2(sapo.x - n.x, sapo.z - n.z) - n.rumo : 0, vai = Math.atan2(sen(r), cosn(r)) * p, um = Math.floor(t / 1.7) % 2;
      const nada = (f, w, a) => ({ y: (0.28 * sen(t * w + f)) * (1 - p) + vai * 0.7, dx: 0.03 * sen(t * w * 0.8 + f) * a, dy: 0.035 * sen(t * w * 1.3 + f * 2) }), A = nada(0, 1.1, 1), Z = nada(2.4, 0.8, 1);
      return { corpo: [0, 0, 0, 0, 1], bracoE: [-0.12 * fala * um, A.y, 0.08 * sen(t * 1.4), 1 + 0.06 * fala * um, A.dx, A.dy + V.pulo * 0.2, 0.012 * p], bracoD: [-0.12 * fala * (1 - um), Z.y, 0.08 * sen(t * 1.1 + 1), 1 + 0.06 * fala * (1 - um), Z.dx, Z.dy + 0.02, 0.012 * p], asaE: [0, 0.55 * sen(t * 7), 0], asaD: [0, 0.5 * sen(t * 5.6 + 1), 0] };
    },
    ladislau(n, V, dt, sapo, d) {   // ronda de lado, com pausas; pára perto de visita. No apito, a pinçona vai para cima
      n.fase ??= { alvo: 1, espera: 1, vel: 0, l: 0 }; const f = n.fase, perto = d < 2.6 || V.conversa > 0.3 || n.apito > 0; n.apito = Math.max(0, (n.apito ?? 0) - dt);
      if (f.espera > 0 && !perto) f.espera -= dt; const quer = !perto && f.espera <= 0 ? f.alvo * 0.95 : 0; f.vel += (quer - f.vel) * (1 - Math.exp(-dt * 7)); f.l += f.vel * dt; if (f.l * f.alvo > 1.05) { f.alvo *= -1; f.espera = 1.2 + Math.random() * 2.5; }
      n.x = PX + n.u; n.z = PZ + n.v + f.l; n.y = alt(n.x, n.z); sL.x = n.x; sL.z = n.z; n.g.position.set(n.x, n.y, n.z);
      const k = Math.min(1, Math.abs(f.vel) / 0.7), a = (n.pes = (n.pes ?? 0) + f.vel * dt * 11), ap = suave(0, 0.25, n.apito) , est = (f0) => [0, 0, 0, 1, cosn(a + f0) * 0.09 * k, Math.max(0, sen(a + f0)) * 0.09 * k, 0], cli = Math.max(0, sen(t * 5)) * V.conversa * V.fala;
      return { corpo: [V.px, 0, -0.07 * f.vel, 0.02 * Math.abs(sen(a)) * k + V.pulo, 1 + V.py * 0.4], cabeca: [V.pitch * 0.25 + V.aceno * 0.5, V.yaw * 0.35 + V.cy * 0.5, V.cz + 0.05 * sen(a) * k - 0.08 * ap], bracoD: [-0.55 * ap + V.bD * 0.4 - cli * 0.25, 0.1 * sen(t * 1.1), 0.3 * ap + 0.18 * ap * sen(t * 14)], bracoE: [V.bE * 0.35 - cli * 0.2, -0.1 * sen(t * 0.9), -0.06 * sen(t * 1.3)], asaE: est(0), asaD: est(Math.PI), pisca: V.pisca, boca: V.boca };
    },
    jaca(n, V, dt, sapo, d) {   // finge de tronco (olho fechado, um só espiando de leve); com alguém parado nas costas, acorda e boceja
      const em = n.dorso.some((s) => Math.hypot(s.x - sapo.x, s.z - sapo.z) < s.r + 0.12) && sapo.y > n.y + 0.35 && sapo.y < n.y + 1.6 && sapo.estado !== 'ar'; n.em = em; n.senta = em && rapido(sapo) < 0.3 ? (n.senta ?? 0) + dt : 0;
      n.acordado = Math.max(0, (n.acordado ?? 0) - (d < 6 || em ? 0 : dt)); if (n.senta > 2.2 && !(n.acordado > 0)) { n.acordado = 12; n.prox = 5; diz(n, FALAS.jaca.acorda[0], 6); }
      if (n.acordado > 0 && n.senta > 0) { n.prox -= dt; if (n.prox <= 0) { n.prox = 11; n.boc = 2.4; n.assoprou = false; } } n.boc = Math.max(0, (n.boc ?? 0) - dt);
      const b = n.boc > 0 ? sen(Math.PI * (1 - n.boc / 2.4)) : 0; if (n.boc > 0 && n.boc < 1.3 && !n.assoprou) { n.assoprou = true; const c = sen(n.rumo) * 3.4, q = cosn(n.rumo) * 3.4; K.clareira?.(n.x, n.z); K.som?.bocejo(); for (let k = 0; k < 26; k++) K.emitir?.({ x: n.x + c, y: n.y + 0.5, z: n.z + q, vx: sen(n.rumo) * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2, vy: 0.3 + Math.random(), vz: cosn(n.rumo) * (2 + Math.random() * 3) + (Math.random() - 0.5) * 2, grav: 0, vida: 0.9, cores: [7, 6, 13], tam: 2 }); if (Math.random() < 0.7) diz(n, sorteio(FALAS.jaca.boceja, n.bal.ult), 4.5); }
      n.olho = (n.olho ?? 0) + ((n.acordado > 0 ? 1 : 0) - (n.olho ?? 0)) * (1 - Math.exp(-dt * 2.2)); const a = n.olho, resp = sen(t * 0.9);
      return { corpo: [0, 0, 0, 0, 1 + 0.012 * resp], cabeca: [-0.045 * a - 0.07 * b, em ? 0 : V.yaw * 0.16 * a, 0.02 * a * sen(t * 0.7)], asaD: [0, (0.1 + 0.16 * a) * sen(t * (0.35 + 0.5 * a)) * (0.15 + 0.85 * a), 0], pisca: Math.max(1 - a, V.pisca * a, b * 0.9) };
    },
  };
  const mist = (a, b, k) => a + (b - a) * k;

  // recepção: os três do coral esperam no cais, abrem a boca juntos, levantam a placa e voltam pulando para casa
  let rec = null; const RECEBE = { cururu: [-1.95, 25.1, 0.55], maestro: [-0.75, 24.3, 0.12], rita: [0.45, 24.7, -0.1] };
  const mudar = (n, x, y, z, rumo) => { n.x = x; n.y = y; n.z = z; n.rumo = rumo; n.g.position.set(x, y, z); n.g.rotation.y = rumo; };
  const recepcao = (dt) => {
    const ant = rec.t; rec.t += dt; const passou = (s) => ant < s && rec.t >= s, tres = Object.keys(RECEBE).map((id) => N[id]);
    if (passou(0.9)) for (const n of tres) { n.tenta = 2.1; n.depois = 0; }
    if (passou(3.4)) diz(N.maestro, 'BEM-VINDO AO PÂNTANO!', 3.2, 60);
    if (passou(7)) diz(N.rita, '(IMAGINE ISSO CANTADO.)', 3.4, 60);
    if (rec.t > 10.6) tres.forEach((n, i) => { const u = rec.t - 10.6 - i * 0.25; if (u < 0) return; const r = [-2.3, Math.PI, 2.5][i], f = (u * 1.7) % 1; n.rumo += Math.atan2(sen(r - n.rumo), cosn(r - n.rumo)) * (1 - Math.exp(-dt * 9)); const v = 3.1 * Math.min(1, u * 2); mudar(n, n.x + sen(r) * v * dt, Math.max(0.05, alt(n.x, n.z)) + 0.42 * sen(Math.PI * f), n.z + cosn(r) * v * dt, n.rumo); });
    if (rec.t > 14.2) K.fimRecepcao();
  };

  Object.assign(K, {
    npcs: N, lista, voz: {}, recebendo: () => !!rec, mudo, diz: (id, texto, dur = 4) => diz(N[id], texto, dur),
    receber() { rec = { t: 0 }; for (const n of lista) if (!RECEBE[n.id]) { n.bal.texto = null; n.bal.t = 0; n.bal.calado = Math.max(n.bal.calado ?? 0, 13); } for (const id in RECEBE) { const n = N[id], [u, v, r] = RECEBE[id]; n.lar ??= [n.x, n.y, n.z, n.rumo]; mudar(n, PX + u, Math.max(0.02, alt(PX + u, PZ + v)), PZ + v, r); n.bal.texto = null; n.bal.t = 0; n.bal.calado = 60; } },
    fimRecepcao() { rec = null; for (const id in RECEBE) { const n = N[id]; if (n.lar) mudar(n, ...n.lar); n.bal.texto = null; n.bal.t = 0; n.bal.calado = 1; } },
    espirrar() { N.cururu.esp = 0; N.cururu.soltou = false; },
    /** o carteiro coaxou: o coral tenta responder (a boca abre, o papo enche e não sai nada), a Pim se esconde e o Seu Jaca acorda */
    ouviu(sapo) {
      if (K.quietos) return;
      for (const id of ['maestro', 'cururu', 'rita']) { const n = N[id]; if (ouvindo(n, sapo, 6) && !(n.tenta > 0)) { n.bal.texto = null; n.bal.t = 0; n.tenta = 2.1; n.depois = 1.7; } }
      if (ouvindo(N.pim, sapo, 6) && !K.calma) { if (K.corajosa) { N.pim.canta = 0.5; diz(N.pim, sorteio(FALAS.pim.canta, N.pim.bal.ult), 2.4); } else N.pim.susto = 3; } const j = N.jaca; if (ouvindo(j, sapo, 3.6) && !(j.acordado > 0)) { j.acordado = 12; j.prox = 6; diz(j, FALAS.jaca.l[0], 5); }
    },
    /** muda um morador para 'casa', 'palco' ou 'pote' */
    levar(id, onde) { const n = N[id], L = LUGAR[id]; if (!L?.[onde]) return; for (const k in L) { L[k].s.base = k === onde ? L[k].base : -98; L[k].s.topo = k === onde ? L[k].topo : -99; } mudar(n, ...L[onde].p); n.onde = onde; n.bal.texto = null; n.bal.t = 0; n.susto = 0; },
    /** muda só se ninguém estiver vendo a saída nem a chegada */
    levarEscondido(id, onde, sapo) { const n = N[id], q = LUGAR[id][onde]?.p; if (!q || n.onde === onde || !esconde(n.x, n.z, n.raio, sapo) || !esconde(q[0], q[2], n.raio, sapo)) return; K.levar(id, onde); },
    /** o Seu Jaca se levanta (0 a 1) e leva junto quem estiver nas costas */
    erguer(f) { const n = N.jaca, y = 0.5 * f, d = y - (n.ergue ?? 0); n.ergue = y; for (const s of n.dorso) s.topo += d; },
    /** Ladislau apita e o tronco manso vem para o cais daqui */
    apitar() { const n = N.ladislau, r = K.chamarTronco(); n.apito = 1.6; K.som?.apito(); diz(n, r === 'ja' ? FALAS.ladislau.ja[0] : sorteio(FALAS.ladislau.apito, n.bal.ult), 3.4, 12); },
    podeApitar: (sapo) => ouvindo(N.ladislau, sapo, 3),
    /** conversando: alguém tem a palavra numa fala da história (nome) */
    atualizar(dt, sapo, { conversando = false, quem = null } = {}) {
      t += dt; if (rec) recepcao(dt); const L = [], b0 = brumaPantano.brumaL.value; brumaL.value.set(b0.x * 0.18, b0.y + 1.1, b0.z + 1.1);
      for (const n of lista) {
        n.dist = Math.hypot(n.x - sapo.x, n.z - sapo.z); const F = FALAS[n.id], b = n.bal; n.g.position.y = n.y + (n.ergue ?? 0); n.visto = !esconde(n.x, n.z, n.raio, sapo); n.g.visible = n.visto; const nv = n.dist > (n.nivel > 1 ? 17 : 19) ? 2 : n.dist > (n.nivel ? 10.5 : 12) ? 1 : 0; if (nv !== n.nivel) { n.nivel = nv; for (const q of n.malhas) q.o.geometry = [q.perto, q.longe, q.bemLonge][nv]; }
        b.t -= dt; b.calado -= dt; if (b.t <= 0 || n.dist > 8) { if (b.texto) K.conheceu?.(n); b.texto = null; }   // quem ficou para trás não fala sozinho na tela
       
        n.tenta = Math.max(0, (n.tenta ?? 0) - dt); if (n.depois > 0 && (n.depois -= dt) <= 0) diz(n, sorteio(mudo(n) ? F.tenta : F.canta, b.ult), 3.6);
        const quieta = K.quietos ? false : n.id === 'pim' ? n.medo < 0.2 && rapido(sapo) < 0.3 : n.id === 'jaca' ? n.acordado > 0 : true;
        if (!b.texto && b.calado <= 0 && !(n.tenta > 0) && quieta && !conversando && ouvindo(n, sapo, n.id === 'jaca' ? 4.6 : 3.8)) { const s = K.falaExtra?.(n) ?? sorteio(mudo(n) ? F.l : (n.coberto && F.quente) || F.voz || (K.corajosa && F.depois ? F.depois : F.l), b.ult); diz(n, s, 2.4 + s.length * 0.052); }
        if (b.texto) b.ult = b.texto;
        const falando = quem === n.nome || (quem === 'TODOS' && n.onde === 'palco') || (n.id === 'girinos' && /^GIRINO/.test(quem ?? '')) || (!!b.texto && b.t > 2 && !mudo(n)); if (!n.visto && !b.texto) { if (n.id === 'ladislau' || n.id === 'jaca') JEITO[n.id](n, n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + 0.6, z: n.z, sapo, falando }), dt, sapo, n.dist); continue; }
        const V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + n.H * 0.5, z: n.z, sapo, falando, alcance: 6 }); V.tenta = n.tenta > 0 ? sen(Math.PI * lim(1 - n.tenta / 2.1, 0, 1)) ** 0.6 : 0; if (n.canta > 0) { n.canta -= dt; const c = lim(n.canta * 6, 0, 1); V.tenta = Math.max(V.tenta, c * (0.8 + 0.2 * sen(t * 22))); } if (V.tenta) V.boca = Math.max(V.boca, V.tenta);
        n.pose = JEITO[n.id](n, V, dt, sapo, n.dist); n.pose.pisca ??= V.pisca; n.mira = (n.mira ?? 0) - dt; if (n.mira <= 0) { n.mira = 0.7 + Math.random() * 2.2; n.vago = n.dist < 6 ? [0, 0] : [(Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.2]; }   // o olho vai na frente da cabeça: acompanha o carteiro ou passeia
        { const o = n.olhar ??= [0, 0], k = 1 - Math.exp(-dt * 22); o[0] += (lim(V.yaw * 0.4 + n.vago[0], -0.34, 0.34) - o[0]) * k; o[1] += (lim(V.pitch * 0.35 + n.vago[1], -0.2, 0.2) - o[1]) * k; n.pose.olhar = o; }
        n.posar(n.pose);
        if (b.texto && !conversando) { const s = sen(n.rumo), c = cosn(n.rumo), f = n.id === 'jaca' ? 2.4 : 0; L.push({ x: n.x + s * f, y: n.y + n.H + (n.id === 'pim' ? -0.25 * n.medo : 0) + (n.em ? 1.15 : 0), z: n.z + c * f, texto: b.texto, quem: n.nome, novo: b.novo, placa: mudo(n), idade: Math.max(0, t - (b.t0 = b.novo ? t : b.t0 ?? t)) }); b.novo = false; }
      }
      return L;
    },
    reiniciar() { if (rec) K.fimRecepcao(); K.quietos = K.calma = K.corajosa = false; K.erguer(0); for (const id in LUGAR) if (N[id].onde !== 'casa') K.levar(id, 'casa'); for (const n of lista) { n.bal.t = 0; n.bal.texto = null; n.bal.calado = 0.4; n.tenta = 0; n.depois = 0; } },
  });
  return K;
}
