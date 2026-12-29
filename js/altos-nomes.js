// O que o Vale e os menus precisam saber do Bosque e do Pântano antes de os mapas existirem: os nomes das salas do alto, as aberturas das copas
// e o progresso do Bosque como ele fica no save. É arquivo separado para o menu não puxar o código dos mapas junto.
/** rumo das folhas que se abrem na mureta de cada copa (radianos, de u para v) */
export const ABRE = { preguica: Math.atan2(5, -18), l4: Math.atan2(-5, 18), 'anciã': -0.35 };
export const COPAS = [
  { id: 'escritorio', nome: 'O ESCRITÓRIO DO VAGA-LUME', rot: 'LER A AGENDA', falas: ['AGENDA: TURNO DO DIA, O SAPO. TURNO DA NOITE, EU. ELE LEVA A CARTA, EU PISCO O ENDEREÇO.', 'AGENDA: HOJE PISQUEI TRÊS VEZES PARA A DONA ARANHA. ELA RESPONDEU COM UM BORDADO.', 'CARTEIRO: O CORREIO TINHA UM TURNO DA NOITE! E O CARIMBO DELE É DO TAMANHO DE UM GRÃO DE ARROZ.'] },
  { id: 'ninho', nome: 'O NINHO DAS CARTAS', rot: 'OLHAR O NINHO', falas: ['CARTEIRO: UM NINHO FORRADO DE CARTAS! ESTÃO TODAS SEM ENDEREÇO... POR ISSO NUNCA FORAM ENTREGUES.', 'CARTA: PARA QUEM ESTIVER COM FRIO. UM ABRAÇO BEM APERTADO.', 'CARTEIRO: E OS OVINHOS ESTÃO QUENTINHOS. ENTÃO ELA CHEGOU, SIM.'] },
];
export const NEBLINA = [
  { id: 'balanco', nome: 'O BALANÇO DE VITÓRIA-RÉGIA', rot: 'LER A PLAQUINHA', falas: ['PLAQUINHA: BALANÇO DOS TRIGÊMEOS. SÓ PODE USAR QUEM JÁ TEM PERNA.', 'PLAQUINHA: A GENTE AINDA NÃO TEM. MAS JÁ DEIXOU GUARDADO.', 'CARTEIRO: PENDURARAM TÃO ALTO... DAQUI DÁ PARA VER ACIMA DA NEBLINA. QUANDO CRESCEREM, VÃO ADORAR.'] },
  { id: 'meias', nome: 'A COLEÇÃO DE MEIAS', rot: 'OLHAR AS MEIAS', falas: ['ETIQUETA: MEIAS QUE PERDERAM O PAR. ESTA AQUI ESPERA DESDE O INVERNO PASSADO.', 'ETIQUETA: AQUI EM CIMA BATE SOL. MEIA SOZINHA TAMBÉM SENTE FRIO. ASSINADO: CURURU.', 'CARTEIRO: ENTÃO É POR ISSO QUE A CONTA DO VARAL NUNCA FECHA!'] },
];
const feitos = (f) => f.caixas.length + f.segredos.length, caixas = [0, 1];
/** a ficha de cada mapa do alto (menu ROTAS): vale até o mapa ser montado, e o mapa montado responde igual */
export const FICHA_COPA = { id: 'copa', menu: 'copaAlta', nome: 'COPA ALTA', salas: COPAS, total: 4, arremesso: { caixas }, feitos };
export const FICHA_NEBLINA = { id: 'neblina', menu: 'acimaNeblina', nome: 'ACIMA DA NEBLINA', salas: NEBLINA, total: 4, arremesso: { caixas }, feitos };

const ENXAMES = 5, BOLOTAS = 10, CASAS = ['mariposa', 'aranha', 'preguica'];
/** o progresso do Bosque sem o Bosque montado: o que o save trouxe, na mesma forma em que bosque.estado() grava */
export function progressoDoBosque(s) {
  const enx = Array.from({ length: ENXAMES }, (_, i) => (s?.enx?.[i] >= 0 ? s.enx[i] : -1));
  return { luzes: [...new Set(enx.filter((l) => l >= 0))].sort((a, b) => a - b), enx, bolotas: Array.from({ length: BOLOTAS }, (_, i) => i).filter((i) => s?.bolotas?.includes(i)), cartas: CASAS.filter((c) => s?.cartas?.includes(c)), grande: !!s?.grande, bau: !!s?.bau };
}
