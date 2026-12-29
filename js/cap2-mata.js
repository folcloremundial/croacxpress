// A Mata em volta do Bosque: as quatro entregas em roda (Luana, Mestre Toupeira, Seu Martim e Seu Mico), os seis sacos de cartas e os cinco segredos.
// Tudo opcional, em qualquer momento do capítulo; a história do Luminho não muda. Guardado em est.c2.mata (nasce sozinho nos jogos salvos antigos):
// { areas: [ids], cartas: [de quem já foi entregue], levando: id de quem mandou ou null, sacos: [0 a 5], segredos: [ids], festa }
import { LUGARES } from './mata-lugares.js';

const RODA = ['luana', 'toupeira', 'martim', 'mico'], SEGREDOS = ['lua', 'clube', 'reflexo', 'sino', 'posto'], N_SACOS = 6;
export const PREMIO_MATA = { carta: 14, festa: 40, saco: 3, sacos: 20, segredo: 8, segredos: 30 };
const PARA = { luana: 'toupeira', toupeira: 'martim', martim: 'mico', mico: 'luana' }, DE = Object.fromEntries(Object.entries(PARA).map(([a, b]) => [b, a]));
const QUEM = { luana: 'A LUANA', toupeira: 'O MESTRE TOUPEIRA', martim: 'O SEU MARTIM', mico: 'O SEU MICO' }, LUGAR = { luana: 'CLAREIRA DA LUA', toupeira: 'BOSQUE DAS RAÍZES', martim: 'LAGOA DOS REFLEXOS', mico: 'VILA DAS COPAS' };
/** o que veio do jogo salvo (ou nada): só entra o que faz sentido */
export function arrumarMata(c2) {
  const d = c2.mata && typeof c2.mata === 'object' && !Array.isArray(c2.mata) ? c2.mata : {}, so = (v, L) => [...new Set(Array.isArray(v) ? v : [])].filter((q) => L.includes(q)), cartas = so(d.cartas, RODA);
  return (c2.mata = { areas: so(d.areas, LUGARES.map((a) => a.id)), cartas, levando: RODA.includes(d.levando) && !cartas.includes(d.levando) ? d.levando : null, sacos: so(d.sacos, [0, 1, 2, 3, 4, 5]), segredos: so(d.segredos, SEGREDOS), festa: !!d.festa });
}
const PEDE = {
  luana: ['LUANA: PSIU, CARTEIRO! FALA BAIXO, QUE AS ESTRELAS ESTÃO SE CONCENTRANDO.', 'LUANA: LEVA ESTA CARTA PARA O MESTRE TOUPEIRA, NO BOSQUE DAS RAÍZES? ELE NUNCA VIU O CÉU. DESENHEI UM PARA ELE.'],
  toupeira: ['MESTRE TOUPEIRA: QUEM ESTÁ PISANDO NO MEU TELHADO? AH, É O CORREIO.', 'MESTRE TOUPEIRA: PRECISO MANDAR UMA CONTA PARA O SEU MARTIM, NA LAGOA DOS REFLEXOS. A LAGOA DELE PINGA NA MINHA SALA.'],
  martim: ['SEU MARTIM: FALA BAIXO QUE ESTOU PESCANDO. FAZ TRÊS ANOS.', 'SEU MARTIM: LEVA ESTE CONVITE PARA O SEU MICO, NA VILA DAS COPAS? É PARA ELE VIR PESCAR. SEM O APITO.'],
  mico: ['SEU MICO: BEM-VINDO À VILA DAS COPAS! EU SOU O PREFEITO. TAMBÉM SOU O PORTEIRO, O PADEIRO E O CORAL.', 'SEU MICO: TENHO UM DECRETO PARA A LUANA, NA CLAREIRA DA LUA: A LUA CHEIA AGORA É FERIADO!'],
};
const CHEGA = {   // quem recebe, e de quem é a carta
  toupeira: ['MESTRE TOUPEIRA: UM DESENHO DO CÉU? DEIXA EU PASSAR A PATA... CHEIO DE FURINHOS.', 'MESTRE TOUPEIRA: ENTÃO O CÉU TAMBÉM É UM TÚNEL COM GOTEIRA. AGORA ENTENDI TUDO.'],
  martim: ['SEU MARTIM: UMA CONTA DE GOTEIRA? DE UMA LAGOA?', 'SEU MARTIM: DIGA A ELE QUE EU PAGO EM PEIXE. QUANDO EU PEGAR UM.'],
  mico: ['SEU MICO: PESCAR SEM APITO? E COMO O PEIXE VAI SABER QUE EU CHEGUEI?', 'SEU MICO: EU ACEITO. VOU LEVAR SÓ O TAMBOR.'],
  luana: ['LUANA: FERIADO DE LUA CHEIA! ATÉ QUE ENFIM UMA LEI QUE PRESTA.', 'LUANA: VOU AVISAR A LUA. ELA TRABALHA DEMAIS, COITADA.'],
};
const ESPERA = { luana: 'O SEU MICO DISSE QUE IA MANDAR UM DECRETO. JÁ ARRUMEI AS ORELHAS.', toupeira: 'A LUANA FICOU DE ME MANDAR UM CÉU. PELO CORREIO CABE?', martim: 'SE CHEGAR ALGUMA CONTA, EU NÃO ESTOU.', mico: 'O SEU MARTIM ME DEVE UM CONVITE. ESTOU DE TERNO DESDE TERÇA.' };
const PAPO = {
  luana: ['AQUELA ESTRELA ALI SE CHAMA GERALDA.', 'COELHO, NÃO: LEBRE. COELHO DORME CEDO.', 'JÁ COAXOU NO MEIO DO CÍRCULO? AS PEDRAS GOSTAM.'],
  toupeira: ['NÃO ENXERGO UM PALMO, MAS SEI QUE VOCÊ É VERDE.', 'SUBA PELA RAIZ MAIS COMPRIDA. EU FUI POR BAIXO.', 'TÚNEL BOM É TÚNEL QUE CHEGA ANTES DA GENTE.'],
  martim: ['O PEIXE DE HOJE FALTOU. O DE ONTEM TAMBÉM.', 'AS FOLHAS LEVAM ATÉ A ILHOTA. PULE SEM FAZER ONDA.', 'CANTE PARA A FLOR DA ILHOTA. ELA É TÍMIDA.'],
  mico: ['DECRETO NÚMERO 48: É PROIBIDO CAIR DA PONTE.', 'O SINO SÓ TOCA PARA QUEM CANTA PERTO DELE.', 'DAQUI DE CIMA, TODO MUNDO É BAIXINHO. ATÉ EU.'],
};
const CONTA = {
  lua: ['CARTEIRO: AS PEDRAS ACENDERAM UMA POR UMA! É UM RELÓGIO DE LUA.', 'LUANA: VOCÊ ACERTOU O RELÓGIO! ESTAVA ATRASADO DOIS SÉCULOS.'],
  clube: ['CARTAZ: CLUBE SECRETO DOS SAPINHOS. SENHA: "SENHA".', 'CARTAZ: ATA DA REUNIÃO: NINGUÉM LEMBROU A SENHA. FICAMOS DO LADO DE FORA.'],
  reflexo: ['CARTEIRO: A FLOR ABRIU! E O MEU REFLEXO NA ÁGUA PISCOU PARA MIM.', 'CARTEIRO: EU NÃO PISQUEI.'],
  sino: ['SEU MICO: O SINO! É FESTA, É ALMOÇO OU É SUSTO?', 'CARTEIRO: É CORREIO.', 'SEU MICO: ENTÃO É FESTA!'],
  posto: ['CARTEIRO: UM POSTO DO CORREIO ESQUECIDO NO MATO! TEM UM RECADO NO BALCÃO.', 'CARTA: "FUI ENTREGAR UMA CARTA E VOLTO JÁ. ASSINADO: O PRIMEIRO CARTEIRO DO BOSQUE."', 'CARTEIRO: O CARIMBO É DE CEM ANOS ATRÁS. EU GUARDO O BALCÃO PARA VOCÊ, COLEGA.'],
};
export function criarMataDoBosque(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, bosque, ganharMoedas, estouro, depois, quemFala } = X, U = {}, V = bosque.mata.vivos, N = V.gente, S = () => est.c2.mata ?? arrumarMata(est.c2); let bal = null, calado = 0, preso = 0, visto = null; const roda = {};
  const dist = (o) => Math.hypot(o.x - sapo.x, o.z - sapo.z), perto = (o, r, dy = 1.5) => dist(o) < r && Math.abs(o.y - sapo.y) < dy;
  U.arrumar = () => V.arrumar(arrumarMata(est.c2)); U.arrumar(); U.total = { areas: LUGARES.length, cartas: 4, sacos: N_SACOS, segredos: SEGREDOS.length };
  const segredo = (id) => { const s = S(); if (s.segredos.includes(id)) return false; s.segredos.push(id); salvar(); som.presente(); vibrar([20, 30, 40]); avisar(`SEGREDO DA MATA ${s.segredos.length}/${SEGREDOS.length}`, 2.6); const todos = s.segredos.length === SEGREDOS.length; depois(id === 'lua' ? 3.4 : 0.9, () => { if (est.zona === 'bosque') falar(CONTA[id]); }); depois(2.2, () => ganharMoedas(PREMIO_MATA.segredo + (todos ? PREMIO_MATA.segredos : 0))); return true; };
  function entregar(quem) {
    const s = S(), de = s.levando; s.cartas.push(de); s.levando = null; N[quem].vida.festejar(3); som.carta(); vibrar([20, 40, 20]); est.stats.entregas = (est.stats.entregas ?? 0) + 1; estouro({ x: N[quem].x, y: N[quem].y + 1, z: N[quem].z }, [10, 7, 14], 24); const L = [...CHEGA[quem]], fim = s.cartas.length === RODA.length && !s.festa;
    if (fim) { s.festa = true; for (const id of RODA) N[id].vida.festejar(6); V.tocarSino(); } else if (!s.cartas.includes(quem)) { L.push(...PEDE[quem].slice(-1)); s.levando = quem; }
    salvar(); falar(L); depois(0.8, () => ganharMoedas(PREMIO_MATA.carta)); if (fim) depois(2.4, () => { som.presente(); avisar('A MATA INTEIRA RECEBEU CARTA!', 3.2); depois(3, () => ganharMoedas(PREMIO_MATA.festa)); });
  }
  function conversa(id) {
    const s = S(); if (s.levando && PARA[s.levando] === id) return entregar(id);
    if (!s.levando && !s.cartas.includes(id)) { s.levando = id; som.carta(); vibrar(20); salvar(); falar(PEDE[id]); }
  }
  /** a nota do carteiro. true: alguma coisa da mata respondeu */
  U.cantou = (raio) => {
    if (perto(V.dais, V.dais.r, 1)) { V.acenderPedras(); V.lugar.pedrasDaLua.forEach((q, i) => depois(0.32 * i, () => som.notaPedra(q.sino))); segredo('lua'); return true; }
    if (perto(V.lotus, raio + 0.8, 2)) { V.abrirLotus(); som.eco(); segredo('reflexo'); return true; }
    if (dist(V.sino) < raio + 1.2 && Math.abs(V.sino.y - 2.5 - sapo.y) < 2) { V.tocarSino(); som.notaPedra(392); depois(0.7, () => som.notaPedra(330)); segredo('sino'); return true; }
    return false;
  };
  U.passo = (dt) => {
    const s = S(), livre = !est.falas.length && !est.trans && !est.painel && !est.titulo; if (visto !== s) { visto = s; V.arrumar(s); }   // outro jogo salvo (nuvem, ponto de teste): o mapa acompanha
    preso = Math.max(0, preso - dt); calado -= dt; const q = quemFala(); for (const id in N) N[id].falando = q === N[id].nome || (bal?.id === id && bal.t < bal.dur - 1.4);
    const u = sapo.x - 400, v = sapo.z; if (Math.hypot(u, v) > 27) {
      for (const a of LUGARES) if (!s.areas.includes(a.id) && Math.hypot(u - a.u, v - a.v) < a.r - 2 && !est.trans) { s.areas.push(a.id); salvar(); som.presente(); avisar(`${a.nome} - ${s.areas.length}/${LUGARES.length}`, 2.6); }
      V.sacos.forEach((o, i) => { if (o.tem || est.trans || !perto(o, 1.05, 1.3)) return; o.tem = true; s.sacos.push(i); salvar(); som.carta(); vibrar([15, 20, 30]); estouro({ x: o.x, y: o.y + 0.4, z: o.z }, [10, 7, 9, 14], 26); const todos = s.sacos.length === N_SACOS; avisar(todos ? 'OS 6 SACOS DA MATA!' : `SACO DE CARTAS ${s.sacos.length}/${N_SACOS}`, 2.6); depois(1.1, () => ganharMoedas(PREMIO_MATA.saco + (todos ? PREMIO_MATA.sacos : 0))); });
      if (livre) { if (perto(V.clube, 2.6)) segredo('clube'); else if (perto(V.posto, 2.2)) segredo('posto'); if (!preso) for (const id of RODA) if (perto(N[id], 2.7, 1.8)) { conversa(id); preso = 1.5; } }
    }
    if (bal && ((bal.t += dt) > bal.dur || dist(N[bal.id]) > 9)) bal = null;
    if (!bal && calado <= 0 && livre) for (const id of RODA) if (perto(N[id], 5, 3)) { const de = DE[id], L = s.cartas.includes(de) ? PAPO[id] : [ESPERA[id], ...PAPO[id]], i = roda[id] = ((roda[id] ?? -1) + 1) % L.length; bal = { id, texto: L[i], t: 0, dur: 2.4 + L[i].length * 0.055, novo: true }; calado = bal.dur + 6; break; }
  };
  U.baloes = () => { if (!bal || est.falas.length) return []; const n = N[bal.id], b = [{ x: n.x, y: n.y + n.H + 0.4, z: n.z, texto: bal.texto, quem: n.nome, novo: bal.novo }]; bal.novo = false; return b; };
  U.selos = () => (bal ? [] : RODA.map((id) => N[id]));
  /** levando carta da mata, a seta é do destino dela */
  U.alvo = () => { const l = S().levando; if (!l) return null; const n = N[PARA[l]]; return { nome: n.nome, x: n.x, z: n.z, y: n.y }; };
  U.missao = () => { const l = S().levando; return l ? `CARTA PARA ${QUEM[PARA[l]]}: ${LUGAR[PARA[l]]}` : null; };
  U.linhas = () => { const s = S(); return s.areas.length || s.cartas.length || s.sacos.length || s.segredos.length ? [`MATA: LUGARES ${s.areas.length}/${LUGARES.length} - CARTAS ${s.cartas.length}/4`, `SACOS ${s.sacos.length}/${N_SACOS} - SEGREDOS ${s.segredos.length}/${SEGREDOS.length}`] : []; };
  return U;
}
