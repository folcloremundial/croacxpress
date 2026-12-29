// Os malandros (cofre-sapo/Mecânicas/Malandros.md): três jeitos leves de perder moeda, um por mapa, só depois do Capítulo 2.
// - Vale: Seu Pindaíba pede uma moedinha, leva 40% da bolsa e foge por 10 s. Coaxo de perto ou pulo em cima devolve tudo. Uma vez só na vida.
// - Bosque: Mestre Cocada e os três cocos. 10 ou 20 moedas, dobro ou nada; a pedrinha espia por baixo do coco certo. É olho, não é sorte.
// - Pântano: a lama de bolso furado. Tem placa, avisa, e o que ela come fica um tempo na beirada.
// Regras: só mexe em est.moedas (ganhas jogando), nunca nas de pacote; toda perda tem pista antes e volta possível; ninguém insiste.
// Fechar o jogo no meio da fuga ou de uma rodada devolve o dinheiro.
// Peso: dois moradores (nunca no mesmo mapa), com versão de longe; fumaça e estrelinhas são as partículas de sempre.
import * as THREE from 'three';
import { mat4, juntar, versaoLonge } from './geo.js';
import { PICO8 } from './material.js';
import { criarVida } from './bichos.js';
import { carregarBases, pindaiba, doutorBigode, cocada } from './pantano-moradores.js';

const PI = Math.PI, sen = Math.sin, cosn = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), css = (i) => '#' + PICO8[i].toString(16).padStart(6, '0');
// os três cocos têm aposta: ficam FORA DO SITE até a revisão jurídica (construir.mjs troca por "false" e tira o código e os textos). Seguem na página de teste
const COCOS = typeof __PRODUCAO__ === 'undefined';
export const MINIMO = 50, PARTE = 0.4, TEMPO = 10, APOSTAS = [10, 20], RODADAS = 3, VITORIAS = 2;
export const roubo = (moedas) => Math.floor(Math.max(0, moedas) * PARTE + 1e-9);
// a rota da fuga: da ponte para o campo aberto, 40 m sem água, pedra, cerca nem degrau (o robô confere: tools/sapo/testar-malandros.mjs)
export const ROTA = [[0.8, 22.6], [0.8, 9.6], [7, -1.8], [18.8, -9.4]], RUMO = -1.35;   // RUMO: de frente para quem sai da ponte
const PASSO = 3.1, ARRANCA = 4.8, TONTURA = 1.7, SAI = 0.75, TROPECO = [4.2, 4.8];   // o sapo anda a 4,2 m/s
const LAMA = { x: 785, z: 25, r: 1.05, avisa: 0.8, come: 2.6, borda: 8 }, BANCA = { x: 389, z: 21, rumo: 1.75 };

export const FALA = {
  pede: ['UMA MOEDINHA... SÓ UMINHA...', 'PERDI TUDO NUM BURACO SEM FUNDO...', 'NÃO COMO NADA DESDE O LANCHE...', 'AJUDE UM SAPO SEM PÉ-DE-MEIA...'],
  ajuda: ['SEU PINDAÍBA: Ô, MOÇO... PERDI MINHAS MOEDAS NUM BURACO SEM FUNDO.', 'SEU PINDAÍBA: JOGUEI A ÚLTIMA SÓ PRA OUVIR O BARULHO. NÃO TEVE BARULHO.', 'SEU PINDAÍBA: UMA MOEDINHA PRO LANCHE... PODE ABRIR A BOLSA AQUI MESMO. BEM ABERTA. ASSIM EU VEJO MELHOR. A SUA BONDADE.', 'CARTEIRO: COITADO. TEM ATÉ DENTE DE OURO.'],
  recusa: ['SEU PINDAÍBA: TUDO BEM... O BURACO TAMBÉM DISSE NÃO.'], pobre: ['SEU PINDAÍBA: ISSO É A SUA BOLSA? ...MOÇO, SENTA AQUI. VOCÊ PRECISA MAIS DO QUE EU.'],
  corre: ['DOAÇÃO É DOAÇÃO!', 'NÃO ACEITO DEVOLUÇÃO!', 'EU ERA ATLETA!', 'NÃO CORRE NA GRAMA, É FEIO!'],
  pegou: ['SEU PINDAÍBA: AI, MEU CORAÇÃO! TÁ BOM, TÁ BOM! PEGA TUDO!', 'SEU PINDAÍBA: EU IA DEVOLVER. ALGUM DIA. EM OUTRA VIDA.', 'CARTEIRO: QUEM QUER UMA MOEDA NÃO PRECISA VER A BOLSA INTEIRA. ANOTADO.'],
  bilhete: (n) => ['BILHETE: OBRIGADO PELA DOAÇÃO! ELA CORREU MUITO BEM.', 'BILHETE: ASSINADO, UM DESCONHECIDO. (SEU PINDAÍBA.)', `CARTEIRO: ${n} MOEDAS POR UMA LIÇÃO. JÁ VI CURSO MAIS CARO.`],
  doutor: (f, n) => [
    ['DOUTOR BIGODE: BOM DIA! NUNCA NOS VIMOS. CHEGUEI ONTEM. OU AMANHÃ.', 'CARTEIRO: O SENHOR VIU UM SAPO COR-DE-ROSA, DE CAMISA LISTRADA?', 'DOUTOR BIGODE: LADRÃO? QUE LADRÃO? NUNCA VI LADRÃO NENHUM POR AQUI!', 'CARTEIRO: EU FALEI SAPO.'],
    f === 'perdeu' ? ['DOUTOR BIGODE: AQUELE TAL PINDAÍBA? NEM CONHEÇO.', `DOUTOR BIGODE: DEVE TER GASTO AS ${n} MOEDAS EM BIGODE. QUER DIZER. EM PÃO.`] : ['DOUTOR BIGODE: AQUELE TAL PINDAÍBA? NEM CONHEÇO.', 'DOUTOR BIGODE: SOUBE QUE ELE LEVOU UM SUSTO TÃO GRANDE QUE AINDA ESTÁ DE PERNA BAMBA. DIZEM. OLHA COMO TREME.'],
    ['CARTEIRO: BONITO BIGODE.', 'DOUTOR BIGODE: É DE FAMÍLIA! ERA DA VASSOURA DO MEU PAI.'],
    ['DOUTOR BIGODE: UM CONSELHO DE DOUTOR: SE PEDIREM PRA VER A SUA BOLSA, DIGA NÃO.', 'DOUTOR BIGODE: CONFIE EM MIM. EU SEI COMO ELE PENSA. QUER DIZER. IMAGINO.'],
  ],
  passa: ['CIRCULANDO, CIRCULANDO...', 'NENHUM LADRÃO POR AQUI!', 'QUE BELO DIA PARA SER OUTRA PESSOA.'], bigode: 'MEU BIGO... MEU ROSTO!',
  lama: ['PLACA: CUIDADO. LAMA COM BOLSOS FURADOS.', 'PLACA: NÃO FIQUE PARADO. ELA CONTA COM ISSO.', 'CARTEIRO: BOLSO FURADO É O MEU OU O DELA?'], cheia: ['PLACA: CUIDADO. LAMA COM BOLSOS FURADOS.', 'CARTEIRO: ELA JÁ COMEU HOJE. ESTÁ ATÉ SORRINDO.'],
  ...(COCOS ? {
  convida: ['OLHA O COCO! DOBRO OU NADA!', 'JOGO HONESTO! A PLACA, PELO MENOS, É.', 'QUEM TEM OLHO, TEM DOBRO!'],
  cocos: ['MESTRE COCADA: BEM-VINDO! TRÊS COCOS, UMA PEDRINHA. ACHOU, LEVA O DOBRO.', 'MESTRE COCADA: NÃO É SORTE, É OLHO. A PEDRINHA É CURIOSA: SEMPRE DÁ UMA ESPIADINHA.', 'MESTRE COCADA: E QUEM OLHA PRA MINHA CARA NÃO OLHA PRO COCO. FICA A DICA. DE GRAÇA. SÓ ESSA.'],
  fechou: ['MESTRE COCADA: POR HOJE CHEGA! ATÉ COCO PRECISA DE SOMBRA. VOLTE AMANHÃ.'], quebrei: ['MESTRE COCADA: DUAS NO MESMO DIA? VOCÊ TEM OLHO DEMAIS. FECHEI!', 'MESTRE COCADA: A CASA NUNCA PERDE. SÓ QUE A CASA É UM CAIXOTE.'] } : {}),
};
const ZUM = COCOS && { aposta: 'QUANTO VOCÊ APOSTA?', mostra: 'OLHA A PEDRINHA. DÁ TCHAU PRA ELA!', cobre: 'COBRIU...', mexe: 'VAI, VAI, VAI... NÃO PISCA!', escolhe: 'CADÊ ELA? SEM PRESSA. OLHE BEM.', sim: 'ACHOU! QUE OLHO! TOMA O DOBRO.', nao: 'AAAH! ELA ESTAVA LOGO ALI.' };

const natural = (n) => (Number.isFinite(n) && n > 0 ? Math.min(1e6, Math.floor(n)) : 0), data = (s) => (/^\d{4}-\d\d-\d\d$/.test(s ?? '') ? s : null);
/** lê esta parte do save (as moedas já foram lidas). O que ficou no meio, porque o jogo fechou, volta para a bolsa */
export function carregarMalandros(est, d) {
  const m = d.malandro, l = d.lama, c = d.cocos; est.malandro = { fase: ['perdeu', 'recuperou'].includes(m?.fase) ? m.fase : 'novo', levou: natural(m?.levou), n: natural(m?.n) };
  if (m?.fase === 'fuga') { est.moedas += est.malandro.levou; est.malandro.levou = 0; }
  est.lama = { dia: data(l?.dia), n: natural(l?.n) }; est.cocos = { dia: data(c?.dia), n: natural(c?.n), v: natural(c?.v), aposta: 0, viu: c?.viu === true }; if (APOSTAS.includes(c?.aposta)) est.moedas += c.aposta;
}

export function criarMalandros(K, kit) {
  const { est, sapo, som, avisar } = K, { B, C, I, pilha, por, solido, placa, brilhos, alt, regDe, dia, SACO } = kit, M = {}, D = (x, z) => Math.hypot(x - sapo.x, z - sapo.z);
  const aberto = () => est.c2?.fase === 'fim' || !!est.teste, some = (o, v) => { o.some = v; if (v) o.m.visible = false; }, tira = (n) => { est.moedas -= n; est.moedaT = est.t; }, poe = (n) => { est.moedas += n; est.moedaT = est.t; };
  const solidos = [], firme = (z, x, w, r, base, topo, tipo) => { solidos.push({ s: solido(z, x, w, r, base, topo, tipo), base, topo }); }; let armado = null;   // banca e placa só são sólidas quando aparecem
  const fumaca = (x, y, z, n = 26) => { for (let k = 0; k < n; k++) { const a = k * 2.4, r = 0.1 + 0.05 * (k % 6); K.emitir({ x: x + sen(a) * r, y: y + 0.15 + (k % 5) * 0.16, z: z + cosn(a) * r, vx: sen(a) * 1.1, vy: 0.5 + (k % 3) * 0.3, vz: cosn(a) * 1.1, grav: 0, vida: 0.7 + (k % 4) * 0.12, cores: [7, 6, 6, 13], tam: 4 + (k % 4) }); } };
  const moeda = (q, x, y, z, a = 0) => q(C(0.1, 0.1, 0.035, 9), mat4(x, y, z, a, 1, 1, 1, 0.25 * sen(a * 3), 0.2 * cosn(a * 2)), 'lanterna')(C(0.055, 0.055, 0.045, 7), mat4(x, y, z, a, 1, 1, 1, 0.25 * sen(a * 3), 0.2 * cosn(a * 2)), 'flAmarela');

  // ── corpos: um boneco que anda, com versão de longe ──
  function boneco(faz, cena, H) {
    const q = faz(); q.mesh.geometry.attributes.aRegiao.array.fill(4); const g = q.mesh.geometry, perto = g, longe = versaoLonge(g, 0.07); q.mesh.visible = false; q.mesh.frustumCulled = true; q.mesh.geometry.computeBoundingSphere(); g.boundingSphere.radius += 0.5; longe.boundingSphere = g.boundingSphere; cena.add(q.mesh);
    const n = { q, x: 0, y: 0, z: 0, rumo: 0, H, vida: criarVida(), fala: null, falaT: 0, cala: 2, vez: 0, novo: false,
      diz(t, dur = 3) { n.fala = t; n.falaT = dur; n.novo = true; n.cala = dur + 6; },
      /** parado: olha, pisca e respira como todo vizinho; `pose` acrescenta o jeito dele */
      mostra(dt, pose = {}, ver = 36) {
        const d = D(n.x, n.z); q.mesh.visible = d < ver; if (!q.mesh.visible) return; const alvo = d > 8.5 ? longe : d < 7.5 ? perto : q.mesh.geometry; if (q.mesh.geometry !== alvo) q.mesh.geometry = alvo;
        const falando = !!n.fala || quem === n.nome, V = n.vida.passo(dt, { frente: n.rumo, x: n.x, y: n.y + H * 0.7, z: n.z, sapo, falando, alcance: 6 }), s = sen(est.t * 1.6) * 0.012, c = pose.corpo ?? [], h = pose.cabeca ?? [];
        q.mesh.position.set(n.x, n.y + (pose.sobe ?? 0), n.z); q.mesh.rotation.y = n.rumo;
        q.posar({ corpo: [V.px + (c[0] ?? 0), c[1] ?? 0, V.pz + (c[2] ?? 0), V.pulo, 1 + V.py + s + (c[4] ?? 0)], cabeca: [V.pitch * 0.5 + V.aceno + (h[0] ?? 0), V.yaw * 0.6 + V.cy * 0.5 + (h[1] ?? 0), V.cz + (h[2] ?? 0)], bracoD: pose.bracoD ?? [V.bD * 0.4, 0, 0.05 * sen(est.t * 2.1)], asaD: pose.asaD, pisca: Math.max(V.pisca, pose.pisca ?? 0), boca: Math.max(V.boca, pose.boca ?? 0), papo: 0.1 + 0.08 * sen(est.t * 1.7), olhar: [lim(V.yaw * 0.4, -0.3, 0.3), lim(V.pitch * 0.3 + (pose.olhar ?? 0), -0.25, 0.25)] });
      },
      conversa(dt, linhas, baloes, raio = 6) {   // um balão de vez em quando, sem repetir em seguida; nunca chama de longe
        const d = D(n.x, n.z); if (n.falaT > 0 && (n.falaT -= dt) <= 0) n.fala = null; if (linhas && !n.fala && d < raio && (n.cala -= dt) <= 0) { n.diz(linhas[n.vez++ % linhas.length], 3.2); }
        if (n.fala && d < 16) { if (n.novo) som.resmungo(n.nome, n.fala); n.novo = false; baloes.push({ x: n.x, y: n.y + H + 0.25, z: n.z, texto: n.fala, coaxo: true, idade: 1 }); }
      } }; return n;
  }
  let quem = null, P = null, Z = null, N = null;   // Pindaíba, Doutor Bigode (só quando precisa) e Mestre Cocada
  const PONTO = { x: ROTA[0][0], z: ROTA[0][1] }, yP = alt(PONTO.x, PONTO.z), yB = alt(BANCA.x, BANCA.z), yL = alt(LAMA.x, LAMA.z);
  M.pronto = carregarBases().then(() => { P = boneco(pindaiba, K.cenas.vale, 1.05); P.nome = 'SEU PINDAÍBA'; if (COCOS) { N = boneco(cocada, K.cenas.bosque, 1.15); N.nome = 'MESTRE COCADA'; N.x = BANCA.x - sen(BANCA.rumo) * 0.95; N.z = BANCA.z - cosn(BANCA.rumo) * 0.95; N.y = alt(N.x, N.z) + 0.3; N.rumo = BANCA.rumo; } volta(); afastou = true; }).catch((e) => console.warn('malandros', e));

  // ── Vale: o pedinte ──
  const tabua = por('vale', placa(regDe('vale'), (q) => { q(B(0.7, 0.34, 0.012), mat4(0, 0.99, 0.062), 'flBranca')(C(0.1, 0.1, 0.015, 9), mat4(-0.2, 1.0, 0.07, 0, 1, 1, 1, PI / 2), 'lanterna')(C(0.13, 0.13, 0.012, 9), mat4(0.17, 0.96, 0.068, 0, 1.2, 1, 0.55, PI / 2), 'escuro'); for (const k of [0, 1, 2]) q(B(0.035, 0.025, 0.012), mat4(-0.06 + k * 0.06, 1.05 + 0.03 * sen(k * 1.6), 0.069), 'nuvemSeca'); }), PONTO.x + 0.1, alt(PONTO.x + 0.1, PONTO.z + 1.45), PONTO.z + 1.45, RUMO - 0.1, 30);   // uma moeda caindo num buraco
  const saco = por('vale', SACO, 0, 0, 0, 0, 45), papel = por('vale', (() => { const q = pilha(() => 4); q(B(0.34, 0.02, 0.26), mat4(0, 0.05, 0, 0.3, 1, 1, 1, 0.12), 'flBranca')(B(0.2, 0.022, 0.03), mat4(-0.01, 0.065, -0.04, 0.3, 1, 1, 1, 0.12), 'escuro')(B(0.14, 0.022, 0.03), mat4(0.0, 0.058, 0.04, 0.3, 1, 1, 1, 0.12), 'escuro')(I(0.05), mat4(0.12, 0.08, 0.02), 'flVermelha'); return juntar(q.L); })(), 0, 0, 0, 0, 30);
  some(saco, true); some(papel, true); some(tabua, true);
  const corpoS = solido('vale', PONTO.x, PONTO.z, 0.42, -98, -99, 'gente'), corpo = (v) => { corpoS.base = v ? yP - 0.3 : -98; corpoS.topo = v ? yP + 0.9 : -99; };
  let F = null, afastou = false, ajudou = false, bigode = 0;   // F: a fuga { f: 'puxa' | 'corre' | 'tonto' | 'some', t, s, n }
  const TR = ROTA.slice(1).map(([x, z], i) => { const [a, b] = ROTA[i], L = Math.hypot(x - a, z - b); return { a, b, ux: (x - a) / L, uz: (z - b) / L, L }; }), TOTAL = TR.reduce((s, t) => s + t.L, 0);
  const naRota = (s) => { s = lim(s, 0, TOTAL); for (const t of TR) { if (s <= t.L || t === TR[TR.length - 1]) return { x: t.a + t.ux * s, z: t.b + t.uz * s, r: Math.atan2(t.ux, t.uz) }; s -= t.L; } };
  const presente = () => (est.malandro.fase === 'novo' ? P : Z);
  function volta() { F = null; bigode = 0; afastou = false; for (const n of [P, Z]) if (n) { n.x = PONTO.x; n.z = PONTO.z; n.y = yP; n.rumo = RUMO; n.fala = null; n.q.mesh.visible = false; } corpo(false); some(saco, true); some(tabua, true); }
  M.reler = () => { some(papel, true); est.brinca = est.brinca?.malandro ? null : est.brinca; volta(); afastou = true; moedasDaLama = 0; some(pilhaM, true); };
  M.correndo = () => !!F && F.f !== 'some';
  function roubar() {
    const n = roubo(est.moedas); est.painel = null; if (n < 1) return; tira(n); est.malandro = { fase: 'fuga', levou: n, n: 0 }; K.salvar(); F = { f: 'puxa', t: 0, s: 0, n, x: sapo.x, y: sapo.y, z: sapo.z, dica: false, fala: 0 };
    sapo.tonto = TONTURA; sapo.vx = sapo.vz = 0; som.estala(); som.lingua(); K.vibrar([20, 30, 60]); P.diz('OBA!', 0.7); for (let k = 0; k < 14; k++) { const a = k * 2.4; K.emitir({ x: sapo.x, y: sapo.y + 0.5, z: sapo.z, vx: cosn(a) * 1.4, vy: 2 + (k % 3) * 0.6, vz: sen(a) * 1.4, grav: 6, vida: 0.8, cores: [10, 9], tam: 2 }); }
  }
  M.roubar = roubar;
  function pegou() {
    const n = F.n; F = { ...F, f: 'tonto', t: 0 }; poe(n); est.malandro = { fase: 'recuperou', levou: n, n: 0 }; est.brinca = null; K.salvar(); som.escapa(); som.presente(); K.vibrar([30, 40, 30, 40, 60]); avisar(`RECUPEROU TUDO: ${n} MOEDAS!`, 2.6); P.fala = null;
    saco.m.position.set(P.x + sen(P.rumo) * 0.9, alt(P.x + sen(P.rumo) * 0.9, P.z + cosn(P.rumo) * 0.9), P.z + cosn(P.rumo) * 0.9); saco.m.rotation.set(0, 0.6, 0.35); brilhos(saco.m.position.x, saco.m.position.y + 0.3, saco.m.position.z, [10, 9, 7], 22);
  }
  function escapou(noFim = true) {
    const n = est.malandro.levou; est.malandro = { fase: 'perdeu', levou: n, n: 0 }; est.brinca = null; K.salvar(); some(saco, true); if (P) P.q.mesh.visible = false;
    if (!noFim) { volta(); K.falar(FALA.bilhete(n)); return; }
    fumaca(P.x, P.y, P.z, 34); som.estoura(); som.farfalhar(); K.vibrar(40); some(papel, false); papel.x = papel.m.position.x = P.x; papel.z = papel.m.position.z = P.z; papel.m.position.y = alt(P.x, P.z); avisar('ELE SUMIU NA FUMAÇA! FICOU UM BILHETE NO CHÃO', 3); F = { f: 'some', t: 0 };
  }
  /** a bolsa do carteiro, aberta demais */
  function bolsa() {
    const Q = { titulo: 'SUA BOLSA', uso: 'jogo', montar: () => [{ id: null, nome: '', desenho: true }] };
    // o cartão do treino: a mochila de verdade no bloquinho e, saindo da beirada, um olho comprido
    Q.desenha = (g, W, H, zonas) => {
      const T = window.__papel, w = Math.min(236, W - 24), h = 168, x0 = Math.round((W - w) / 2), y0 = Math.round((H - h) / 2), m = Math.round(W / 2), chao = y0 + 94, t = est.t, v = (t % 5) / 5;
      T.cartao(g, x0, y0, w, h, Q.titulo, { moedas: [[est.moedas, 10]] });
      g.save(); g.beginPath(); g.rect(x0 + 1, y0 + 14, w - 2, 108); g.clip(); T.quadro(g, 'bolsa' + (est.moedas < 60 ? 0 : est.moedas < 250 ? 1 : 2), m - 6, chao);
      const chega = v < 0.55 ? lim(v / 0.4, 0, 1) : v < 0.62 ? 1 - (v - 0.55) / 0.07 : 0, k = v > 0.92 ? 3 : v < 0.55 ? Math.min(2, Math.floor(chega * 2.9)) : 0; T.quadro(g, 'pinda' + k, m + 82 - Math.round(chega * 17), chao - 2 - (k === 2 ? Math.floor(t * 8) % 2 : 0));   // quem repara, repara
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; if (u < 0.8) T.quadro(g, 'moeda' + Math.floor(t * 10 + i * 3) % 8, m - 46 + i * 18, chao - 62 - Math.round(sen(u / 0.8 * PI) * 13)); } g.restore();
      T.risco(g, x0 + 1, y0 + 122, w - 2); T.centro(g, 'ELE PEDIU UMA. ESTÁ OLHANDO PARA TODAS.', m, y0 + 129, 7);
      const b1 = 'DAR 1 MOEDA', b2 = 'GUARDAR A BOLSA', wb = Math.floor((w - 18) / 2), Y = y0 + h - 25, botao = (s, x, c, f) => { T.bloco(g, x, Y, wb, 19, c); T.centro(g, s, x + wb / 2, Y + 5, 1); zonas.push({ tipo: 'f', f, x: x - 2, y: Y - 2, w: wb + 4, h: 24 }); };
      botao(b1, x0 + 6, 11, roubar); botao(b2, x0 + 12 + wb, 6, () => { est.painel = null; ajudou = false; som.toque(); K.falar(FALA.recusa); });
    }; K.abrirPainel(Q); return Q;
  }
  function passoVale(dt, baloes) {
    const fase = est.malandro.fase, d0 = D(PONTO.x, PONTO.z); if (d0 > 26) afastou = true;
    if (!F) {
      if (fase === 'novo') { if (P.q.mesh.visible ? d0 > 24 && est.moedas < MINIMO : est.moedas < MINIMO || !(afastou || d0 > 14)) { P.q.mesh.visible = false; corpo(false); some(tabua, true); return; } }
      else if (!afastou) return; else if (!Z) { Z = boneco(doutorBigode, K.cenas.vale, 1.2); Z.nome = 'DOUTOR BIGODE'; Z.x = PONTO.x; Z.z = PONTO.z; Z.y = yP; Z.rumo = RUMO; }
      const n = presente(); some(tabua, fase !== 'novo'); if (d0 > 1.1) corpo(true); const f = Math.atan2(sapo.x - n.x, sapo.z - n.z), quer = d0 < 5 ? lim(Math.atan2(sen(f - RUMO), cosn(f - RUMO)), -1, 1) + RUMO : RUMO; n.rumo += (quer - n.rumo) * (1 - Math.exp(-dt * 3)); if (bigode > 1.35 && bigode - dt <= 1.35) n.diz(FALA.bigode, 1.8); bigode = Math.max(0, bigode - dt);
      if (n === P) n.mostra(dt, { corpo: [0.05, 0, 0, 0, -0.05], cabeca: [0.08, 0, 0.1 + 0.03 * sen(est.t * 1.1)], bracoD: [-0.1 + 0.05 * sen(est.t * 13) * Math.max(0, sen(est.t * 0.9)), 0, 0], olhar: d0 < 5 && !quem ? 0.12 * Math.max(0, sen(est.t * 0.7)) : 0 });   // chacoalha a caneca; de vez em quando, o olho escapa para a bolsa
      else { const k = bigode > 0 ? lim((2.4 - bigode) * 7, 0, 1) * lim(bigode * 5, 0, 1) : 0; n.mostra(dt, { cabeca: [0, 0, 0.04 * sen(est.t * 0.8)], asaD: [0.25 * k, 0, -0.75 * k, 1, 0.05 * k, -0.07 * k, 0.03 * k], pisca: k > 0.5 ? 0 : undefined }); }
      n.conversa(dt, est.falas.length || est.painel ? null : n === P ? FALA.pede : FALA.passa, baloes); return;
    }
    if (est.falas.length || est.painel) dt = F.f === 'corre' ? 0 : dt;   // ninguém perde tempo de corrida lendo
    const t0 = F.t; F.t += dt; const t = F.t;
    if (F.f === 'puxa') {   // o saco sai da bolsa pela mão dele; o puxão deixa o carteiro rodando
      const k = lim(t / 0.45, 0, 1); if (t > 0.05) { some(saco, false); saco.x = P.x; saco.z = P.z; saco.m.position.set(F.x + (P.x - F.x) * k, F.y + 0.4 + (P.y + 0.95 - F.y - 0.4) * k + 0.6 * sen(PI * k), F.z + (P.z - F.z) * k); saco.m.rotation.set(0, t * 9, 0); }
      if (t0 < 0.45 && t >= 0.45) { P.diz('HA HA HA! OBRIGADO!', 1.6); som.quique(); } P.mostra(dt, { corpo: [-0.18 * k, 0, 0.1 * sen(t * 26), 0, 0.05], cabeca: [-0.3 * k, 0, 0], boca: k, bracoD: [-0.5 * k, 0, 0.3 * k] }); P.conversa(dt, null, baloes); corpo(false);
      if (t >= SAI) { F.f = 'corre'; F.t = SAI - TONTURA; }
      return;
    }
    if (F.f === 'corre') {
      const tropeca = t > TROPECO[0] && t < TROPECO[1], v = t < 0 ? ARRANCA : tropeca ? PASSO * 0.35 : PASSO; if (t0 <= TROPECO[0] && tropeca) { P.diz('OPA!', 0.9); som.pouso(0.5); } F.s += v * dt; const p = naRota(F.s); P.x = p.x; P.z = p.z; P.y = alt(p.x, p.z); P.rumo += Math.atan2(sen(p.r - P.rumo), cosn(p.r - P.rumo)) * (1 - Math.exp(-dt * 10));
      const c = (F.s / 1.7) % 1, sobe = tropeca ? 0 : 0.62 * sen(PI * c); if (dt && c < (F.c ?? 0)) { som.passo?.(); for (let k = 0; k < 5; k++) K.emitir({ x: P.x, y: P.y + 0.08, z: P.z, vx: sen(k * 1.3), vy: 0.7, vz: cosn(k * 1.3), grav: 3, vida: 0.4, cores: [15, 4], tam: 2 }); } F.c = c;
      P.mostra(dt, { sobe, corpo: [0.1 + 0.28 * cosn(PI * c) * (tropeca ? 0 : -1) + (tropeca ? 0.45 : 0), 0, 0.08 * sen(F.s * 3), 0, 0.12 * sen(PI * c) - (tropeca ? 0.2 : 0)], boca: 0.5 + 0.5 * sen(est.t * 9), bracoD: [-0.7, 0, 0.35] }, 70); saco.x = P.x; saco.z = P.z; saco.m.position.set(P.x, P.y + sobe + 0.92, P.z); saco.m.rotation.set(0.1 * sen(F.s * 4), P.rumo, 0.16 * sen(F.s * 3));
      const f = Math.floor((t - 0.3) / 2.3); if (t > 0.3 && !tropeca && f >= F.fala) { P.diz(FALA.corre[f % FALA.corre.length], 1.5); F.fala = f + 1; } P.conversa(dt, null, baloes);
      est.brinca = { nome: 'PEGA LADRÃO!', cor: 8, n: 0, total: 0, resta: lim(TEMPO - t, 0, TEMPO), tempo: TEMPO, malandro: true };
      const d = D(P.x, P.z); if (!F.dica && t > 0 && d < alcance() + 0.4) { F.dica = true; avisar('ESTÁ PERTO! COAXE OU PULE NELE', 1.8); }
      if (sapo.tonto <= 0 && sapo.estado === 'ar' && sapo.vy < 0 && d < 0.95 && sapo.y > P.y + sobe - 0.1 && sapo.y < P.y + sobe + 1.7 && (sapo.yTopo ?? sapo.y) - P.y > 0.95) { sapo.vy = 4.5; som.quique(); return pegou(); }
      if (t >= TEMPO) escapou(); return;
    }
    if (F.f === 'tonto') {   // estrelinhas, um passo bambo e pernas para que te quero
      const foge = t > 2; if (foge) { F.s += 5.6 * dt; const p = naRota(F.s); P.x = p.x; P.z = p.z; P.y = alt(p.x, p.z); P.rumo = p.r; if (t0 <= 2) { P.diz('SOCORRO!', 1.2); some(saco, true); som.pulo(); } } else if (Math.random() < dt * 16) { const a = est.t * 7; K.emitir({ x: P.x + cosn(a) * 0.4, y: P.y + 1.12, z: P.z + sen(a) * 0.4, vx: -sen(a) * 0.9, vy: 0.1, vz: cosn(a) * 0.9, grav: 0, vida: 0.55, cores: [10, 7], tam: 2 }); }
      if (t0 < 0.95 && t >= 0.95) P.diz('AI! AI! AI!', 1);   // depois do balão do coaxo
      P.mostra(dt, foge ? { sobe: 0.5 * Math.abs(sen(t * 9)), corpo: [0.3, 0, 0.12 * sen(t * 18)], boca: 1, bracoD: [-1, 0, 0.5 * sen(t * 20)] } : { corpo: [0.1 * sen(t * 5), 0.5 * sen(t * 3.3), 0.2 * sen(t * 4.1), 0, -0.1], cabeca: [0.12, 0, 0.35 * sen(t * 4.1 + 0.8)], pisca: 0.45, boca: 0.5 }, 70); P.conversa(dt, null, baloes);
      if (t > 3.1 || F.s >= TOTAL) { P.q.mesh.visible = false; fumaca(P.x, P.y, P.z); som.estoura(); F = { f: 'some', t: 0, fim: FALA.pegou }; } return;
    }
    if (t > 1.1 && !est.falas.length) { const l = F.fim; F = null; volta(); if (l) K.falar(l); }
  }
  const alcance = () => Math.max(2.6, K.raioCoaxo());

  // ── Pântano: a lama de bolso furado ──
  const beira = { x: LAMA.x + 0.3, z: LAMA.z + 1.72 }, geoLama = (() => {
    const q = pilha(() => 4), em = (x, z, y = 0) => [x, alt(LAMA.x + x, LAMA.z + z) - yL + y, z], n = 14, raio = (k) => LAMA.r * (1.02 + 0.1 * sen(k * 2.1) + 0.07 * sen(k * 3.7)), V = [], anel = (r0, r1, y0, y1) => { const v = []; for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, b = (k + 1) / n * 2 * PI, ra = raio(k), rb = raio((k + 1) % n), p = (w, r, f, y) => em(sen(w) * r * f, cosn(w) * r * f, y); v.push(...p(a, ra, r1, y1), ...p(b, rb, r1, y1), ...p(a, ra, r0, y0)); if (r0) v.push(...p(a, ra, r0, y0), ...p(b, rb, r1, y1), ...p(b, rb, r0, y0)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; };
    q(anel(0, 0.9, 0.07, 0.07), mat4(), 'noiteTrilha')(anel(0.9, 1.06, 0.07, 0.12), mat4(), 'casco')(anel(1.06, 1.3, 0.12, -0.08), mat4(), 'taboa');   // lama, a beirada que brilha e a borda
    for (const [x, z, r] of [[-0.35, 0.2, 0.13], [0.3, -0.35, 0.1], [0.42, 0.3, 0.075], [-0.1, -0.5, 0.06]]) q(new THREE.SphereGeometry(r, 7, 3, 0, 2 * PI, 0, PI / 2), mat4(...em(x, z, 0.07)), 'trilhaBorda')(I(r * 0.22), mat4(...em(x + r * 0.35, z + r * 0.3, 0.07 + r * 0.85)), 'nuvemViva');   // bolhas
    for (const s of [-1, 1]) q(B(0.3, 0.02, 0.05), mat4(...em(s * 0.13, 0.62, 0.08)), 'escuro');   // a boca, fechadinha
    const [px, py, pz] = em(-1.55, 0.25), t = placa(() => 4, (g) => { g(B(0.7, 0.34, 0.012), mat4(0, 0.99, 0.062), 'lanterna')(B(0.28, 0.2, 0.014), mat4(-0.15, 0.98, 0.068), 'gota')(B(0.28, 0.035, 0.016), mat4(-0.15, 1.08, 0.07), 'escuro')(I(0.045, 0), mat4(-0.15, 0.94, 0.076, 0, 1, 1, 0.3), 'escuro')(B(0.06, 0.16, 0.015), mat4(0.21, 1.03, 0.07), 'flVermelha')(B(0.06, 0.05, 0.015), mat4(0.21, 0.9, 0.07), 'flVermelha'); for (const k of [0, 1]) g(C(0.028, 0.028, 0.012, 7), mat4(-0.13 + k * 0.05, 0.85 - k * 0.035, 0.074, 0, 1, 1, 1, PI / 2), 'flAmarela'); }); V.push(t.applyMatrix4(mat4(px, py, pz, 0.45)));   // um bolso com um furo e duas moedas caindo
    return juntar([...q.L, ...V]); })();
  const poca = por('pantano', geoLama, LAMA.x, yL, LAMA.z, 0, 18); { const [x, z] = [LAMA.x - 1.55, LAMA.z + 0.25], y = alt(x, z); firme('pantano', x, z, 0.12, y - 0.3, y + 1.2, 'placa'); }
  const pilhaM = por('pantano', (() => { const q = pilha(() => 4); for (const [x, y, z, a] of [[0, 0.06, 0, 0], [0.17, 0.05, 0.06, 1], [-0.16, 0.05, 0.05, 2], [0.03, 0.05, -0.17, 3], [0.04, 0.11, 0.02, 4]]) moeda(q, x, y, z, a); return juntar(q.L); })(), beira.x, alt(beira.x, beira.z), beira.z, 0, 20); some(pilhaM, true);
  let parado = 0, fundo = 0, avisada = false, moedasDaLama = 0, restaM = 0, ferve = 0, arrota = 0;
  const comeu = () => est.lama.dia === dia();
  function passoLama(dt, baloes) {
    const d = D(LAMA.x, LAMA.z), dentro = d < LAMA.r && !sapo.nadando, quieto = dentro && sapo.estado !== 'ar' && Math.hypot(sapo.vx, sapo.vz) < 0.6 && !est.falas.length && !est.painel, fome = !comeu() && est.moedas >= 20 && !moedasDaLama && aberto();
    if (d < 9 && (ferve -= dt) <= 0) { ferve = 0.35 + Math.random() * (dentro ? 0.2 : 0.7); const a = Math.random() * 6.28, r = Math.random() * 0.8; K.emitir({ x: LAMA.x + sen(a) * r, y: yL + 0.1, z: LAMA.z + cosn(a) * r, vx: 0, vy: 0.35, vz: 0, grav: 0, vida: 0.45, cores: [13, 6, 7], tam: 3 }); if (d < 4 && Math.random() < 0.4) som.bolha(); }
    parado = quieto ? parado + dt : dentro ? Math.max(0, parado - dt * 3) : 0; if (!dentro) avisada = false; const alvo = quieto ? lim(parado / LAMA.come, 0, 1) : 0; fundo += (alvo - fundo) * (1 - Math.exp(-dt * (alvo > fundo ? 6 : 10))); if (fundo > 0.01 && dentro) sapo.corpo.position.y -= 0.24 * fundo;   // só o desenho afunda: a física é a de sempre
    if (dentro && fome && parado > LAMA.avisa && !avisada) { avisada = true; som.lama(1); K.vibrar(20); avisar('ESTÁ AFUNDANDO! PULE!', 1.8); }
    if (fome && parado >= LAMA.come) { const n = Math.min(est.moedas, 5 + (est.lama.n * 7 + 3) % 6); tira(n); est.lama = { dia: dia(), n: est.lama.n + 1 }; K.salvar(); moedasDaLama = n; restaM = LAMA.borda; parado = 0; arrota = 1.6; some(pilhaM, false); som.ploft(); K.vibrar([30, 30, 50]); avisar(`A LAMA ENGOLIU ${n} MOEDAS. ESTÃO ALI NA BEIRADA!`, 2.8); brilhos(beira.x, pilhaM.m.position.y + 0.2, beira.z, [10, 9], 12, 0.8); }
    if (arrota > 0) { arrota -= dt; baloes.push({ x: LAMA.x, y: yL + 1.1, z: LAMA.z, texto: 'BURP.', coaxo: true, idade: 1 }); } else if (dentro && avisada && fome) baloes.push({ x: LAMA.x, y: yL + 1.6, z: LAMA.z, texto: 'GLUB... GLUB...', coaxo: true, idade: 1 });
    if (moedasDaLama) { restaM -= dt; pilhaM.m.rotation.y += dt * 1.5; const u = LAMA.borda - restaM; pilhaM.m.position.y = alt(beira.x, beira.z) + 0.5 * Math.abs(sen(u * 5)) * Math.max(0, 1 - u) - 0.14 * lim(1 - restaM / 1.5, 0, 1); some(pilhaM, restaM < 2.5 && Math.floor(restaM * 6) % 2 === 1);
      if (u > 0.5 && D(beira.x, beira.z) < 0.85) { const n = moedasDaLama; moedasDaLama = 0; some(pilhaM, true); K.ganharMoedas(n); brilhos(beira.x, alt(beira.x, beira.z) + 0.3, beira.z, [10, 9, 7]); } else if (restaM <= 0) { moedasDaLama = 0; some(pilhaM, true); som.bolha(); som.lama(0.6); } }
  }
  M.lama = () => ({ parado, fundo, moedas: moedasDaLama, resta: restaM, ...LAMA, beira });

  // ── Bosque: os três cocos ──
  const banca = COCOS && por('bosque', (() => {
    const q = pilha(() => 4), c = 'madeira'; q(B(1.7, 0.07, 0.72), mat4(0, 0.52, 0), c); for (const s of [-1, 1]) q(B(0.62, 0.48, 0.56), mat4(s * 0.46, 0.25, 0), 'cerca')(B(0.5, 0.04, 0.02), mat4(s * 0.46, 0.34, 0.29), 'taboa')(B(0.5, 0.04, 0.02), mat4(s * 0.46, 0.17, 0.29), 'taboa');   // dois caixotes e uma tábua
    for (let k = -4; k <= 4; k++) q(new THREE.ConeGeometry(0.1, 0.2, 3), mat4(k * 0.19, 0.42, 0.37, 0, 1, 1, 0.2, PI), k % 2 ? 'flVermelha' : 'flBranca');   // bandeirolas
    for (const k of [-1, 0, 1]) { q(new THREE.SphereGeometry(0.17, 9, 4, 0, 2 * PI, 0, PI / 2), mat4(k * 0.48, 0.56, 0.08, k, 1, 0.95, 1), 'casco')(C(0.172, 0.172, 0.03, 9), mat4(k * 0.48, 0.57, 0.08), 'flBranca'); for (const j of [0, 1, 2]) q(I(0.025), mat4(k * 0.48 + sen(j * 2.1 + k) * 0.06, 0.7, 0.08 + cosn(j * 2.1 + k) * 0.06), 'escuro'); }
    for (const [x, z, r] of [[0.98, 0.25, 0.17], [1.2, -0.05, 0.15], [1.02, -0.3, 0.16]]) q(I(r, 1), mat4(x, r, z), 'casco');   // estoque
    q(C(0.035, 0.05, 2.3, 6), mat4(-0.98, 1.1, -0.35, 0, 1, 1, 1, 0.03, 0.04), 'tronco'); for (let k = 0; k < 8; k++) { const a = k * PI / 4; q(new THREE.ConeGeometry(0.2, 1.05, 3), mat4(-1.0 + sen(a) * 0.5, 2.2, -0.35 + cosn(a) * 0.5, a, 1, 1, 0.16, PI / 2 + 0.38), k % 2 ? 'copaViva' : 'capimMeio'); } q(I(0.11), mat4(-1.0, 2.33, -0.35), 'casco');   // guarda-sol de folha de coqueiro
    q(B(0.6, 0.3, 0.04), mat4(-0.98, 1.35, -0.28, 0, 1, 1, 1, 0, 0.07), 'cerca')(B(0.52, 0.22, 0.012), mat4(-0.98, 1.35, -0.255, 0, 1, 1, 1, 0, 0.07), 'flBranca'); for (const k of [-1, 0, 1]) q(new THREE.CircleGeometry(0.06, 8, 0, PI), mat4(-0.98 + k * 0.15, 1.33 + k * 0.01, -0.245), 'casco'); q(I(0.022), mat4(-0.83, 1.32, -0.24), 'gota');
    q(C(0.42, 0.46, 0.3, 9), mat4(0, 0.14, -0.95), 'tronco')(C(0.4, 0.4, 0.03, 9), mat4(0, 0.3, -0.95), 'palha'); return juntar(q.L); })(), BANCA.x, yB, BANCA.z, BANCA.rumo, 34);
  if (COCOS) for (const [a, b, r, h] of [[-0.5, 0, 0.42, 0.56], [0.5, 0, 0.42, 0.56], [0, 0, 0.42, 0.56], [0, -0.95, 0.45, 1.2], [-0.98, -0.35, 0.12, 2]]) { const s = sen(BANCA.rumo), c = cosn(BANCA.rumo); firme('bosque', BANCA.x + a * c + b * s, BANCA.z - a * s + b * c, r, yB - 0.3, yB + h, 'banca'); }
  const hoje = () => { const c = est.cocos, d = dia(); if (c.dia !== d) est.cocos = { dia: d, n: 0, v: 0, aposta: 0, viu: c.viu }; return est.cocos; }, fechada = () => hoje().n >= RODADAS || hoje().v >= VITORIAS;
  let J = null;   // rodada: { f, t0, aposta, onde: [lugar de cada coco], pedra, trocas, k, escolha, certo }
  M.cocos = () => J;
  function jogar(aposta) {
    if (!COCOS) return;
    const c = hoje(); if (fechada() || est.moedas < aposta || (J && J.f !== 'aposta' && J.f !== 'abre')) return; tira(aposta); c.aposta = aposta; c.n++; K.salvar(); som.gota(); const n = aposta === 20 ? 7 : 5, trocas = []; let ult = -1; for (let k = 0; k < n; k++) { let p = Math.floor(Math.random() * 3); if (p === ult) p = (p + 1 + Math.floor(Math.random() * 2)) % 3; ult = p; trocas.push([[0, 1], [1, 2], [0, 2]][p]); }
    J = { f: 'mostra', t0: est.t, aposta, onde: [0, 1, 2], pedra: Math.floor(Math.random() * 3), trocas, k: 0, dur: aposta === 20 ? 0.56 : 0.72 };
  }
  function escolher(i) {
    if (!COCOS) return;
    if (J?.f !== 'escolhe') return; const c = hoje(), ok = i === J.pedra; J = { ...J, f: 'abre', t0: est.t, escolha: i, certo: ok }; c.aposta = 0; if (ok) { c.v++; poe(J.aposta * 2); som.presente(); K.vibrar([20, 30, 50]); } else { som.desafina?.('MAESTRO BOI'); K.vibrar(30); } K.salvar();
  }
  M.jogar = jogar; M.escolher = escolher;
  function passoRodada() { if (!COCOS || !J) return; const u = est.t - J.t0, vai = (f) => { J.f = f; J.t0 = est.t; }; if (J.f === 'mostra' && u > 1.7) { vai('cobre'); som.pouso(0.4); } else if (J.f === 'cobre' && u > 0.5) vai('mexe'); else if (J.f === 'mexe' && u > J.dur) { const [a, b] = J.trocas[J.k], i = J.onde.indexOf(a), j = J.onde.indexOf(b); J.onde[i] = b; J.onde[j] = a; J.k++; J.t0 = est.t; som.mimica(); if (J.k >= J.trocas.length) vai('escolhe'); } }
  function mesa() {
    if (!COCOS) return;
    J = { f: 'aposta', t0: est.t }; const Q = { titulo: 'OS TRÊS COCOS', uso: 'jogo', cocos: true, montar: () => [{ id: null, nome: '', desenho: true }] };
    // o cartão do treino: Mestre Cocada atrás da banca, no meio da mata, com os cocos e a pedrinha de verdade
    Q.desenha = (g, W, H, zonas) => {
      const T = window.__papel, w = Math.min(W - 12, 366), h = Math.min(H - 12, 206), x0 = Math.round((W - w) / 2), y0 = Math.round((H - h) / 2), m = Math.round(W / 2), t = est.t, u = t - J.t0, c = hoje(), fim = y0 + h - 29, chao = fim - 50;
      T.cartao(g, x0, y0, w, h, Q.titulo, { moedas: [[est.moedas, 10]], canto: fechada() ? 'BANCA FECHADA' : `HOJE ${c.n}/${RODADAS}` }); g.save(); g.beginPath(); g.rect(x0 + 1, y0 + 14, w - 2, fim - y0 - 14); g.clip();
      T.quadro(g, 'mata', m, chao - 1); for (let k = 0; k < 9; k++) if (sen(t * 1.7 + k * 2.3) > 0) T.ret(g, m - 165 + k * 41 + 7 * sen(t * 0.6 + k), y0 + 34 + (k * 29) % 62 + 5 * cosn(t * 0.8 + k), 2, 2, k % 3 ? 10 : 11);   // vaga-lumes
      const olha = J.f === 'mexe' ? 1 + (J.k % 2) : J.f === 'abre' ? (J.certo ? 4 : 3) : J.f === 'escolhe' || sen(t * 0.7) < 0.97 ? 0 : 5; T.quadro(g, 'cocada' + olha, m, chao - 16 - (J.f === 'mexe' ? Math.floor(u * 8) % 2 : J.f === 'abre' && !J.certo ? Math.round(Math.abs(sen(t * 9)) * 3) : 0)); T.quadro(g, 'mesa', m, chao); Q.tampo = chao - 20;
      const diz = J.f === 'abre' ? (J.certo ? ZUM.sim : ZUM.nao) : J.f === 'aposta' && fechada() ? 'POR HOJE CHEGA. VOLTE AMANHÃ!' : ZUM[J.f], ls = T.quebrar(diz, 92), wd = Math.max(...ls.map((l) => T.medir(l))) + 11, hd = ls.length * 8 + 6, xd = m + 48, yd = y0 + 24;
      T.ret(g, xd - 1, yd - 1, wd + 2, hd + 2, 0); T.ret(g, xd, yd, wd, hd, 7); for (let k = 0; k < 6; k++) { T.ret(g, xd - 7 + k, yd + 12 - (k >> 1), 1, 2 + k, 0); if (k > 1) T.ret(g, xd - 7 + k, yd + 13 - (k >> 1), 1, k, 7); } T.ret(g, xd - 1, yd + 11, 1, 5, 7); ls.forEach((l, i) => T.texto(g, l, xd + 6, yd + 4 + i * 8, 1));
      // cocos: a posição de cada um e o quanto está erguido
      const r = 23, passo = Math.min(92, Math.round(w * 0.27)), X = (l) => m + (l - 1) * passo, L = [];
      for (let i = 0; i < 3; i++) {
        let x = X(J.onde?.[i] ?? i), y = 0, ergue = 0, brilha = false;
        if (J.f === 'mexe') { const [a, b] = J.trocas[J.k] ?? [], l = J.onde[i], e = lim(u / J.dur, 0, 1), k = e * e * (3 - 2 * e); if (l === a || l === b) { const de = X(l), ate = X(l === a ? b : a); x = de + (ate - de) * k; y = (l === a ? 1 : -1) * sen(PI * k) * 14; } }
        if (J.f === 'mostra' && i === J.pedra) ergue = lim(u * 4, 0, 1) * r * 0.95; if (J.f === 'cobre' && i === J.pedra) ergue = (1 - lim(u * 4, 0, 1)) * r * 0.95;
        if (J.f === 'escolhe' && i === J.pedra) { const p = (u + 0.9) % 1.5; if (p < 0.34) { ergue = 4; brilha = true; } }   // a pista: a pedrinha espia
        if (J.f === 'abre') ergue = lim((u - (i === J.escolha ? 0 : 0.7)) * 4, 0, 1) * r * 0.95; if (J.f === 'aposta') ergue = i === 1 ? r * 0.6 + 2 * sen(t * 2) : 0;
        L.push({ i, x: Math.round(x), y: Math.round(chao + 1 + y), ergue: Math.round(ergue), brilha });
      }
      const pedra = J.f === 'aposta' ? 1 : J.pedra;
      for (const o of L.sort((a, b) => a.y - b.y)) {
        T.disco(g, o.x + 2, o.y + 5, r - 1, 4, 8); if (o.i === pedra && o.ergue) { if (o.brilha) { T.ret(g, o.x - 6, o.y + 6, 12, 5, 0); T.ret(g, o.x - 5, o.y + 6, 10, 4, 12); T.ret(g, o.x - 2, o.y + 7, 2, 1, 7); } else T.quadro(g, 'pedrinha', o.x, o.y + 7); }
        T.quadro(g, 'coco0', o.x, o.y - o.ergue);
        if (J.f === 'escolhe') zonas.push({ tipo: 'f', f: () => escolher(o.i), x: Math.round(o.x - passo / 2 + 2), y: y0 + 60, w: passo - 4, h: fim - y0 - 58 });
      }
      if (J.f === 'abre' && u > 0.25) { const s = J.certo ? `+${J.aposta * 2}` : `-${J.aposta}`, a = T.medir(s, { e: 2 }) + 24, x = m - 60 - a, y = y0 + 26 + Math.round((1 - lim((u - 0.25) / 0.12, 0, 1)) * -6); T.bloco(g, x, y, a, 21, J.certo ? 11 : 14); T.texto(g, s, x + 6, y + 3, 1, { e: 2 }); T.moeda(g, x + a - 13, y + 5, J.certo ? 10 : 9); if (J.certo) for (let k = 0; k < 9; k++) { const v = (u * 0.9 + k * 0.11) % 1, q = k * 2.4; T.quadro(g, 'moeda' + (Math.floor(t * 12) + k) % 8, X(J.onde[J.pedra]) + sen(q) * v * 60, chao - 10 - sen(v * PI) * 46 + v * 26); } }
      g.restore(); T.risco(g, x0 + 1, fim, w - 2);
      // embaixo do risco: os botões, ou o que fazer agora
      const by = fim + 5, botao = (s, x, c0, f, liga = true) => { const a = T.medir(s) + 18; T.bloco(g, x, by, a, 19, liga ? c0 : 5); T.texto(g, s, x + 9, by + 5, liga ? 1 : 6); zonas.push({ tipo: 'f', f: liga ? f : () => {}, x: x - 2, y: by - 2, w: a + 4, h: 24 }); return x + a + 6; };
      if (J.f === 'aposta' || (J.f === 'abre' && u > 1.2)) { let x = x0 + 6; const xs = x0 + w - 24 - T.medir('SAIR'); if (!fechada()) for (const a of APOSTAS) x = botao(`APOSTAR ${a}`, x, a === 20 ? 9 : 11, () => jogar(a), est.moedas >= a); botao('SAIR', xs, 6, () => { const v = J.f === 'abre' && c.v >= VITORIAS; est.painel = null; J = null; som.toque(); if (v) K.falar(FALA.quebrei); }); const s = fechada() ? 'BANCA FECHADA' : 'ACERTOU, DOBROU'; if (x + T.medir(s) + 8 < xs) T.texto(g, s, x + 4, by + 6, 6); }
      else { T.quadro(g, 'pedrinha', x0 + 15, by + 14); T.texto(g, J.f === 'escolhe' ? 'TOQUE NO COCO DA PEDRINHA' : 'OLHO NA PEDRINHA', x0 + 29, by + 6, 7); const s = `VALENDO ${J.aposta}`; T.texto(g, s, x0 + w - 7 - T.medir(s), by + 6, 10); }
    }; K.abrirPainel(Q); return Q;
  }
  M.mesa = mesa;
  function passoBosque(dt, baloes) {
    if (!COCOS) return;
    if (!aberto()) { N.q.mesh.visible = false; return; }
    if (J && !est.painel?.cocos) { const c = hoje(); if (c.aposta) { poe(c.aposta); c.aposta = 0; K.salvar(); } J = null; }   // a mesa fechou no meio: a aposta volta
    passoRodada(); N.mostra(dt, { cabeca: [0, 0, 0.06 * sen(est.t * 0.9)], bracoD: [-0.12 + 0.1 * sen(est.t * 2.4), 0, 0.12 * sen(est.t * 1.7)] }); N.conversa(dt, est.falas.length || est.painel || fechada() ? null : FALA.convida, baloes);
  }

  // ── ganchos ──
  M.acoes = () => {
    if (F) return []; const z = est.zona;
    if (z === 'vale') { if (!papel.some && D(papel.x, papel.z) < 1.8) return [{ rot: 'LER O BILHETE', icone: 'carta', cor: 7, f: () => { some(papel, true); som.carta(); K.falar(FALA.bilhete(est.malandro.levou)); } }];
      const n = presente(); if (!n?.q.mesh.visible || D(n.x, n.z) > 2.3 || !aberto()) return []; if (n === Z) return [{ rot: 'CONVERSAR', icone: 'fala', cor: 14, f: () => { const l = FALA.doutor(est.malandro.fase, est.malandro.levou); som.toque(); n.fala = null; K.falar(l[est.malandro.n++ % l.length]); K.salvar(); } }];
      return ajudou ? [{ rot: 'ABRIR A BOLSA', icone: 'moeda', cor: 10, f: () => { if (est.moedas < MINIMO) K.falar(FALA.pobre); else { P.fala = null; bolsa(); } } }, { rot: 'AGORA NÃO', icone: 'seta', cor: 6, f: () => { ajudou = false; som.toque(); K.falar(FALA.recusa); } }] : [{ rot: 'AJUDAR', icone: 'coracao', cor: 14, f: () => { ajudou = true; som.toque(); P.fala = null; K.falar(FALA.ajuda); } }]; }
    if (z === 'pantano') { const [x, w] = [LAMA.x - 1.55, LAMA.z + 0.25]; return D(x, w) < 1.5 && D(LAMA.x, LAMA.z) > LAMA.r ? [{ rot: 'LER A PLACA', icone: 'carta', cor: 10, f: () => { som.placa(); K.falar(comeu() ? FALA.cheia : FALA.lama); } }] : []; }
    if (COCOS && z === 'bosque' && aberto() && N && D(BANCA.x + sen(BANCA.rumo) * 0.9, BANCA.z + cosn(BANCA.rumo) * 0.9) < 1.9) return [{ rot: 'JOGO DOS COCOS', icone: 'mao', cor: 9, f: () => { N.fala = null; som.toque(); if (fechada()) K.falar(FALA.fechou); else if (!est.cocos.viu) { hoje().viu = true; K.salvar(); K.falar(FALA.cocos); } else mesa(); } }];
    return [];
  };
  M.coaxo = () => {
    if (est.zona !== 'vale') return; if (F?.f === 'corre') { if (!(sapo.tonto > 0) && D(P.x, P.z) < alcance()) pegou(); return; }
    if (!F && Z?.q.mesh.visible && D(Z.x, Z.z) < 3.5) { bigode = 2.4; Z.fala = null; som.escapa(); }
  };
  M.passo = (dt, baloes) => {
    quem = est.falas.length ? est.falaQuem : null; const z = est.zona; { const a = aberto(); if (a !== armado) { armado = a; for (const o of [banca, poca]) if (o) some(o, !a); for (const o of solidos) { o.s.base = a ? o.base : -98; o.s.topo = a ? o.topo : -99; } } }
    if (z !== 'vale') { if (F) fora(); } else if (P) { if (aberto()) passoVale(dt, baloes); else { P.q.mesh.visible = false; corpo(false); } }
    if (z === 'bosque' && N) passoBosque(dt, baloes); if (z === 'pantano' && aberto()) passoLama(dt, baloes);
  };
  /** saiu do mapa ou entrou em casa no meio da corrida: desistiu dela */
  const fora = M.fora = () => { if (!F) return; if (F.f === 'puxa' || F.f === 'corre') escapou(false); else volta(); };
  M.agora = () => (F ? { f: F.f, t: F.t, s: F.s, x: P.x, y: P.y, z: P.z, n: F.n } : null); M.quem = () => ({ P, Z, N }); M.alcance = alcance; M.naRota = naRota; M.TOTAL = TOTAL; M.saco = saco;
  return M;
}
