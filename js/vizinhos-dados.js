// Os sete vizinhos dos pedidos: quem são, onde ficam, o que pedem, o que dizem e o que dão. Só dados e contas, sem desenho: roda no jogo e nos testes.
// A máquina (gente, itens, desafios, cartões) fica em vizinhos.js. História: cofre-sapo/Mecânicas/Pedidos dos vizinhos.md
import { PANTANO, SERRA } from './terreno.js';

export const CENTRO = { bosque: { x: 400, z: 0 }, pantano: PANTANO, serra: SERRA };
/** pede: { o quê: quantos }. inseto: qualquer um comido depois de aceitar · brejo: só os do Pântano · coco e sacola: do bolso ·
 *  os outros são passos do desafio. premio: { chapeu } ou { roupa } ou { efeito }. pista: o que ele repara no carteiro (o Rei, capítulo 6) */
export const VIZINHOS = {
  nena: { nome: 'DONA NENA', cor: 14, mapa: 'bosque', onde: 'NA ENTRADA DO BOSQUE', titulo: 'BOAS-VINDAS', pede: { inseto: 3 }, premio: { chapeu: 'bone', nome: 'BONÉ DE CARTEIRO' },
    oi: 'AH, O CARTEIRO! VOCÊ VIU A MINHA XÍCARA?', chama: 'CHEGA MAIS! O CHÁ ESTÁ QUASE PRONTO.',
    pedido: ['DONA NENA: BEM-VINDO AO BOSQUE, MEU ANJO! EU SOU A NENA. EU IA FAZER UM CHÁ... CADÊ A MINHA XÍCARA?', 'CARTEIRO: ESTÁ NA SUA CABEÇA, DONA NENA.', 'DONA NENA: OLHA SÓ! QUE LUGAR BOM PRA GUARDAR. PRO CHÁ REVIGORANTE FALTAM TRÊS INSETINHOS. PEGA PRA MIM COM ESSA LÍNGUA ESPERTA?'],
    lembra: 'TRÊS INSETINHOS, MEU ANJO. QUALQUER UM SERVE. O CHÁ NÃO É EXIGENTE.', pronto: 'JÁ PEGOU OS TRÊS? QUE LÍNGUA!',
    fim: ['DONA NENA: TRÊS! ESTE CHÁ LEVANTA ATÉ O SEU PREGUIÇA. TOMA UM GOLE... E TOMA ESTE BONÉ. TODO CARTEIRO PRECISA DE UM PRA PASSEAR.'],
    pista: ['DONA NENA: SABE QUE VOCÊ ME LEMBRA ALGUÉM? A MINHA AVÓ CONTAVA QUE O REI DO LAGO REAL TAMBÉM BATIA DE PORTA EM PORTA, SÓ PRA SABER SE ESTAVA TUDO BEM.', 'DONA NENA: BOBAGEM MINHA. TOMA O CHÁ ANTES QUE ESFRIE.'], depois: 'O CHÁ ESTÁ SEMPRE NO FOGO. A XÍCARA... JÁ APARECE.' },
  tonico: { nome: 'SEU TONICO', cor: 12, mapa: 'bosque', onde: 'NA MARGEM DO RIACHO GRANDE', titulo: 'PESCADOR DO BREJO', pede: { coco: 2, sacola: 1 }, premio: { nome: 'A DICA DO PÍER' },
    oi: 'PSIU! ESTÁ ESPANTANDO O PEIXE.', chama: 'ESSA NEBLINA... NO MEU TEMPO TINHA SOL.',
    pedido: ['SEU TONICO: FALA BAIXO. TRÊS HORAS AQUI E O QUE EU PESCO? NEBLINA! ELA VEM DO PÂNTANO E SENTA NO MEU ANZOL.', 'SEU TONICO: JÁ QUE VEIO, FAZ ALGO ÚTIL. DOIS COCOS, QUE EU ESTOU COM SEDE. E A MINHA SACOLA, QUE CAIU POR AÍ, PERTO DA ÁGUA.', 'CARTEIRO: E O "POR FAVOR"?', 'SEU TONICO: ...POR FAVOR. PRONTO. ESPANTOU O PEIXE.'],
    lembra: 'DOIS COCOS E UMA SACOLA. TEM COCO PELO BOSQUE. A SACOLA ESTÁ PERTO DA ÁGUA.', pronto: 'HUM. TROUXE TUDO MESMO?',
    fim: ['SEU TONICO: DOIS COCOS E A SACOLA. VOCÊ É TEIMOSO. EU GOSTO DE TEIMOSO.', 'SEU TONICO: ENTÃO LEVA UM SEGREDO: LÁ NO PÂNTANO, NO PÍER DO CAIS, A NEBLINA ABRE. SE PERDER O RUMO, VOLTE PRO PÍER. E COAXE: O COAXO ABRE O RESTO.'],
    pista: ['SEU TONICO: ESPIA O SELO DO CARTÃO. EU PESQUEI ESSE SELO NO RIO: UMA COROA EM CIMA DE UM LAGO. É VELHO. NINGUÉM CARIMBA ASSIM HÁ ANOS.', 'SEU TONICO: ENGRAÇADO... NA SUA BOLSA ELE PARECE EM CASA.'], depois: 'O PÍER, HEIN? É LÁ QUE A NEBLINA ABRE. AGORA, PSIU.' },
  zuzu: { nome: 'TIA ZUZU', cor: 9, mapa: 'pantano', onde: 'NO CAIS DA NEBLINA', titulo: 'RAINHA DO PÍER', pede: { brejo: 4, coco: 1 }, premio: { roupa: 'chuva', nome: 'CAPA DE CHUVA AMARELA' },
    oi: 'OLHA O QUITUTE! QUENTINHO! FRESQUINHO! OI!', chama: 'FREGUÊS! FREGUÊS! CHEGA AQUI!',
    pedido: ['TIA ZUZU: OI-OI-OI! TEM PASTEL, TEM ERVA, TEM CHÁ DE ERVA E PASTEL DE CHÁ! QUER? NÃO TEM! ACABOU O RECHEIO!', 'TIA ZUZU: PRECISO DE QUATRO INSETOS DO BREJO, DESSES QUE SÓ TEM AQUI, E DE UM COCO PRO MOLHO! CORRE QUE A FILA É GRANDE!', 'CARTEIRO: NÃO TEM NINGUÉM NA FILA.', 'TIA ZUZU: É A NEBLINA! ELES ESTÃO LÁ! VAI-VAI-VAI!'],
    lembra: 'QUATRO INSETOS DO BREJO E UM COCO! ELES VOAM AQUI PERTO DO CAIS! VAI-VAI!', pronto: 'O RECHEIO! O RECHEIO CHEGOU!',
    fim: ['TIA ZUZU: PERFEITO! CROCANTE! VOCÊ É RÁPIDO, EU SOU RÁPIDA, QUE DUPLA! TOMA ESTA CAPA DE CHUVA. A NEBLINA MOLHA E NEM PEDE DESCULPA!'],
    pista: ['TIA ZUZU: EU JÁ VENDI PRO POVO DO LAGO REAL, SABIA? GENTE FINA! ANTES DE COMER, PERGUNTAVAM SE OS OUTROS JÁ TINHAM COMIDO.', 'TIA ZUZU: IGUALZINHO A VOCÊ! ...TEM PARENTE LÁ? NÃO? PERGUNTA PRA SUA MÃE!'], depois: 'FREGUÊS DE CARTÃO NÃO PEGA FILA! NÃO TEM FILA, MAS NÃO PEGA!' },
  sapao: { nome: 'MESTRE SAPÃO', cor: 11, mapa: 'pantano', onde: 'NA BEIRA DO LAMAÇAL DO SPA', titulo: 'PASSO LEVE', especial: true, pede: { mega: 1, entrega: 1 }, premio: { efeito: 'leve', nome: 'BRILHO DO PASSO LEVE' },
    oi: 'HMMM. A LAMA SÓ PRENDE QUEM TEM PRESSA.', chama: 'RESPIRE. DEPOIS, RESPIRE DE NOVO.',
    pedido: ['MESTRE SAPÃO: SENTE-SE. NÃO? MELHOR. TENHO UMA ENCOMENDA URGENTE. HÁ OITO ANOS.', 'MESTRE SAPÃO: LEVE ATÉ A CONCHA DO CORAL, PELA LAMA. ELA CONTA OS SEUS PASSOS. NO QUARTO, ELA ABRAÇA.', 'MESTRE SAPÃO: ANTES DISSO, ENCHA O PULO ATÉ TRÊS QUARTOS E SALTE DE DENTRO DELA. SE ATOLAR, A ENCOMENDA VOLTA PRA MIM. EU TENHO PACIÊNCIA.'],
    lembra: 'NA LAMA, CARREGUE O PULO ATÉ TRÊS QUARTOS ANTES DO QUARTO PASSO. DEPOIS, A CONCHA.', refaz: 'ELA TE ABRAÇOU. ACONTECE. TOME A ENCOMENDA DE NOVO.', pronto: 'A LAMA ME CONTOU. VOCÊ PASSOU.',
    fim: ['MESTRE SAPÃO: CHEGOU SECA. A ENCOMENDA, NÃO VOCÊ.', 'MESTRE SAPÃO: AGORA O SEU MEGA PULO DEIXA UM BRILHO. NÃO SALTA MAIS ALTO. SÓ MAIS BONITO.'],
    pista: ['MESTRE SAPÃO: PASSO LEVE NÃO SE ENSINA. SÓ VI UM IGUAL, QUANDO EU ERA GIRINO: O REI ATRAVESSOU ESTA LAMA PRA LEVAR UM REMÉDIO. A COROA FICOU PRESA. ELE NÃO VOLTOU PRA BUSCAR.', 'MESTRE SAPÃO: HMMM. A LAMA LEMBRA DE VOCÊ.'], depois: 'CONTINUE LEVE. O RESTO AFUNDA SOZINHO.' },
  pipoca: { nome: 'PIPOCA', cor: 10, mapa: 'pantano', onde: 'NO CAMINHO DA CONCHA DO CORAL', titulo: 'EXPLORADOR DO BREJO', pede: { sacola: 2, inseto: 2 }, premio: { roupa: 'explorador', nome: 'MOCHILA DE EXPLORAÇÃO' },
    oi: 'EI! ISSO NO SEU BOLSO BRILHA?', chama: 'ACHEI UMA CONCHA! OU UM DENTE! OLHA!',
    pedido: ['PIPOCA: OI! EU SOU EXPLORAÇÃO! QUER DIZER, PIPOCA! EU EXPLORO! JÁ FUI ATÉ ALI! E VOLTEI!', 'PIPOCA: MINHA COLEÇÃO NÃO CABE MAIS NA ASA. ME TRAZ DUAS SACOLAS? E DOIS INSETOS, QUE EXPLORAR DÁ FOME!', 'CARTEIRO: E O QUE TEM NA COLEÇÃO?', 'PIPOCA: PEDRA! PEDRA! CONCHA! E UMA PEDRA QUE EU ACHO QUE É CONCHA!'],
    lembra: 'DUAS SACOLAS E DOIS INSETOS! AS SACOLAS CAEM POR AÍ, NA NEBLINA!', pronto: 'VOCÊ TROUXE! TROUXE! TROUXE!',
    fim: ['PIPOCA: CABE TUDO! AGORA VOCÊ TAMBÉM É EXPLORADOR! TOMA A MINHA MOCHILA RESERVA! ELA JÁ FOI ATÉ ALI!'],
    pista: ['PIPOCA: OLHA ESTA CONCHA! TEM UMA COROINHA RISCADA DENTRO! ELA NUNCA BRILHA... E BRILHOU AGORA! QUANDO VOCÊ CHEGOU!', 'PIPOCA: SERÁ QUE VOCÊ É UMA LANTERNA?'], depois: 'HOJE EU VOU EXPLORAR ATÉ ALI! O OUTRO ALI!' },
  lara: { nome: 'CAPITÃ LARA', cor: 8, mapa: 'serra', onde: 'NA BASE DA ESCADARIA DAS POÇAS', titulo: 'TOPO DA SERRA', especial: true, pede: { encomenda: 1 }, premio: { roupa: 'alpinista', nome: 'ROUPA DE ALPINISTA' },
    oi: 'APOSTO CORRIDA ATÉ O TOPO! NÃO? E AGORA?', chama: 'ESSAS PERNAS SOBEM ESCADA OU SÓ ENFEITAM?',
    pedido: ['CAPITÃ LARA: CAPITÃ LARA, TRÊS CUMES ANTES DO CAFÉ! VOCÊ É O CARTEIRO? TEM CARA DE QUEM CANSA NO QUINTO DEGRAU.', 'CAPITÃ LARA: DEIXEI UMA ENCOMENDA LÁ EM CIMA, NO PAREDÃO DOS ECOS. SUBA A ESCADARIA, PEGUE E TRAGA. SEM TOMBO FEIO!', 'CAPITÃ LARA: CAIU DE MAU JEITO, ELA VOLTA PRO TOPO. REGRA DE ALPINISTA. ROLAR NO POUSO VALE!'],
    lembra: 'A ENCOMENDA ESTÁ NO PAREDÃO DOS ECOS, NO FIM DA ESCADARIA. ROLE NO POUSO!', pronto: 'VOCÊ VOLTOU? INTEIRO? COM A ENCOMENDA?',
    fim: ['CAPITÃ LARA: HÁ! SUBIU, PEGOU E NEM AMASSOU! RETIRO O QUE EU DISSE DAS PERNAS. ESTA ROUPA É DE QUEM CHEGA NO TOPO.'],
    pista: ['CAPITÃ LARA: LÁ DE CIMA, COM O CÉU LIMPO, DÁ PRA VER O LAGO REAL. TEM UMA TORRE COM A LUZ ACESA. TODA NOITE. DIZEM QUE ESPERAM ALGUÉM.', 'CAPITÃ LARA: QUEM CHEGA NO TOPO E DESCE SÓ PRA ENTREGAR... ESSE EU SEGUIRIA. NÃO SE ACHE. FOI UM ELOGIO PEQUENO.'], depois: 'REVANCHE? EU SUBO DE COSTAS!' },
  otto: { nome: 'TIO OTTO', cor: 13, mapa: 'serra', onde: 'NA BEIRA DO POÇO DA CACHOEIRA', titulo: 'GUARDIÃO DAS ÁGUAS', especial: true, pede: { fundo: 2 }, premio: { chapeu: 'mergulho', nome: 'ÓCULOS DE MERGULHO' },
    oi: 'A ÁGUA GUARDA. EU SÓ TOMO NOTA.', chama: 'ESCUTE... A PEDRA DO FUNDO MUDOU DE LUGAR.',
    pedido: ['TIO OTTO: BOA ÁGUA, CARTEIRO. EU ESTUDO O QUE O FUNDO GUARDA. ONTEM ELE GUARDOU DOIS COCOS MEUS.', 'TIO OTTO: NADE ATÉ AS BOLHAS E MERGULHE. UM FÔLEGO CURTO BASTA. O POÇO É FUNDO, MAS É EDUCADO.'],
    lembra: 'NADE ATÉ ONDE SOBEM BOLHAS E MERGULHE. SÃO DOIS COCOS.', pronto: 'O FUNDO DEVOLVEU? ELE GOSTOU DE VOCÊ.',
    fim: ['TIO OTTO: OS DOIS. INTEIROS. FIQUE COM ESTES ÓCULOS. EU ENXERGO MELHOR DE OLHO FECHADO.'],
    pista: ['TIO OTTO: UMA VEZ O POÇO ME MOSTROU UMA CARTA ANTIGA, COM O SELO DO LAGO REAL. O NOME DE QUEM RECEBE TINHA SE APAGADO. SÓ DAVA PRA LER: "A QUEM ENTREGA".', 'TIO OTTO: DEVOLVI PRA ÁGUA. ELA SABE A HORA. BOA VIAGEM... CARTEIRO.'], depois: 'O FUNDO MANDOU LEMBRANÇAS.' },
};
export const IDS = Object.keys(VIZINHOS);
/** ícone (ui) e nome de cada coisa pedida */
export const COISAS = { inseto: ['inseto', 'INSETO'], brejo: ['inseto', 'INSETO DO BREJO'], coco: ['coco', 'COCO'], sacola: ['sacola', 'SACOLA'], mega: ['pulo', 'MEGA PULO NA LAMA'], entrega: ['caixote', 'ENTREGA NA CONCHA'], encomenda: ['caixote', 'ENCOMENDA'], fundo: ['gota', 'COCO DO FUNDO'] };
/** cocos e sacolas soltos em cada mapa [o quê, u, v]. Voltam sozinhos: nenhum pedido trava por falta deles */
export const SOLTOS = {
  bosque: [['coco', 6, 14.5], ['coco', -11, 9.5], ['coco', 14, 3], ['coco', -9, -17], ['coco', 7, -24], ['sacola', 4.6, -26], ['sacola', -7.5, -25.8], ['sacola', 12.6, -21.6]],
  pantano: [['coco', -7.6, 24.6], ['coco', 6.4, 12.4], ['coco', -12, 11.6], ['coco', 12.4, -5], ['sacola', -5.4, 12.2], ['sacola', 11, 6.6], ['sacola', -13.8, 3], ['sacola', 12, -11]],
  serra: [],
};
export const LUGARES = { concha: { u: 0, v: 1.6, r: 5.2 }, encomenda: { u: 71.8, v: -42.6 }, fundo: [{ u: 39.4, v: -3.2 }, { u: 35.4, v: -7 }], poco: { u: 33, v: -3.5, r: 13 }, cume: { u: 23.9, v: -145.3 } };
export const BOLSO = 9;
/** as falas que fecham a rodada da Serra e apontam para cima (capítulo 5). c5: já conhece o Ninho · c4: já terminou a história da Serra */
export function gancho({ quem, ninho, cap4 }) {
  const eu = VIZINHOS[quem].nome;
  if (ninho) return [`${eu}: AS PENAS CONTINUAM SUBINDO DO CUME. MAS VOCÊ JÁ SABE AONDE ELAS VÃO, NÉ? MANDE UM ABRAÇO PRA DONA CEGONHA.`];
  return [`${eu}: AGORA OLHE PRA CIMA. ESTÁ VENDO AS PENAS? O VENTO DO CUME CARREGA UMA POR UMA.`, `CARTEIRO: PRA ONDE? A SERRA ACABA ALI.`, `${eu}: A SERRA ACABA. O CAMINHO, NÃO. EM CIMA DAS NUVENS TEM UM NINHO, E NELE UMA CEGONHA QUE GUARDA CARTA QUE NINGUÉM FOI BUSCAR.`,
`${eu}: MAS ATÉ LÁ NÃO TEM DEGRAU. SÓ SOBE QUEM ENTRA NO VENTO COM UMA FOLHA NAS MÃOS.`, cap4 ? 'CARTEIRO: O TOPO DA SERRA, ENTÃO. EU VOU DAR UMA OLHADA NAQUELE VENTO.' : 'CARTEIRO: PRIMEIRO EU TERMINO AS CARTAS DA SERRA. DEPOIS... EU VOU DAR UMA OLHADA NAQUELE VENTO.'];
}
/** depois do sétimo cartão: os cantinhos do selo se juntam */
export const SETE = ['CARTEIRO: SETE CARTÕES... E EM CADA UM, UM PEDACINHO DO MESMO SELO.', 'CARTEIRO: JUNTANDO TUDO, DÁ UMA COROA EM CIMA DE UM LAGO. E UMA LINHA PEQUENININHA: "AO PRÓXIMO QUE ENTREGAR".', 'CARTEIRO: DEVE SER ENGANO. ...VOU GUARDAR MESMO ASSIM.'];

// ── save ──
const natural = (n, m) => (Number.isFinite(n) && n > 0 ? Math.min(m, Math.floor(n)) : 0);
export const novoViz = () => ({ feitos: {}, ativo: null, prog: {}, com: false, bolso: { coco: 0, sacola: 0 }, gancho: 0, sete: false });
/** lê a parte dos vizinhos. Save de antes deles (ou torto): começa do zero, sem encostar em mais nada */
export function carregarViz(est, d) {
  const v = est.viz = novoViz(), s = d?.viz; if (!s || typeof s !== 'object') return v;
  for (const id of IDS) if (s.feitos?.[id]) v.feitos[id] = true;
  if (VIZINHOS[s.ativo] && !v.feitos[s.ativo]) { v.ativo = s.ativo; const p = VIZINHOS[s.ativo].pede; for (const k in p) if (natural(s.prog?.[k], p[k])) v.prog[k] = natural(s.prog[k], p[k]); if (Array.isArray(s.prog?.pegos)) v.prog.pegos = s.prog.pegos.filter((i) => LUGARES.fundo[i]); v.com = s.com === true; }
  for (const k in v.bolso) v.bolso[k] = natural(s.bolso?.[k], BOLSO); v.gancho = natural(s.gancho, 2); v.sete = s.sete === true; return v;
}
/** quanto já tem de cada coisa do pedido ativo: [[coisa, tem, quantos], ...] */
export const contas = (v, id = v.ativo) => Object.entries(VIZINHOS[id]?.pede ?? {}).map(([k, n]) => [k, Math.min(n, k in v.bolso ? v.bolso[k] : v.prog[k] ?? 0), n]);
export const pronto = (v) => !!v.ativo && contas(v).every(([, t, n]) => t >= n);
