// Mistérios da Volta (cofre-sapo/Mecânicas/Mistérios da Volta.md): o que se vê desde o começo e só se entende muito depois.
// Aqui ficam os lugares, os poderes e as falas; a máquina está em retorno.js. Nada disto conta nos 40 troféus nem nos 16 segredos.

/** cada família de mistério: o nome, quem acorda ela, as moedas de cada um, os selos por acordar a família toda e o que ela murmura */
export const TIPOS = {
  luz: { nome: 'LAMPIÕES QUE DORMEM', um: 'LAMPIÃO', moedas: 25, selos: 2, rot: 'ACENDER', icone: 'chama', cor: 10, murmura: ['( ZZZ... )', '( SÓ MAIS CINCO MINUTINHOS )'],
    olha: ['CARTEIRO: UM LAMPIÃO DE TOUCA. ELE ESTÁ DORMINDO DE VERDADE!', 'CARTEIRO: O PAVIO ESTÁ BOM. SÓ FALTA UMA LUZ QUE SAIBA ACORDAR SEM ASSUSTAR.'], ganhou: ['CARTEIRO: A LANTERNA DO BREJO PISCOU... E O LAMPIÃO ABRIU UM OLHO!'] },
  eco: { nome: 'RACHADURAS QUE CANTAM', um: 'RACHADURA', moedas: 30, selos: 2, rot: 'OUVIR', icone: 'nota', cor: 12, murmura: ['( CRÓ... CRÓ... )', '( LÁ-LÁ... LÁ )'],
    olha: ['CARTEIRO: A PEDRA ESTÁ CANTAROLANDO. PELA RACHADURA!', 'CARTEIRO: EU COAXO E ELA PARA PARA ESCUTAR. ACHO QUE ESPERA OUTRA VOZ. UMA QUE VOLTE.'], ganhou: ['CARTEIRO: AGORA EU SEI ESPERAR A VOLTA. É SÓ COAXAR AQUI PERTINHO.'] },
  bolha: { nome: 'BOLHAS QUE BATEM NA PORTA', um: 'PORTINHA', moedas: 35, selos: 2, rot: 'MERGULHAR', icone: 'gota', cor: 12, murmura: ['TOC! TOC!', '( BLUB? TEM ALGUÉM? )'],
    olha: ['CARTEIRO: UMA PORTA... NO MEIO DA ÁGUA. E ESTÃO BATENDO PELO LADO DE BAIXO!', 'CARTEIRO: SÓ ABRE PARA QUEM CHEGAR POR BAIXO. EU AINDA NÃO SEI MERGULHAR ASSIM.'], ganhou: ['CARTEIRO: O TIO OTTO ME ENSINOU: ENCHE A BOCHECHA E DESCE. LÁ VOU EU!'] },
  selo: { nome: 'BRASÕES SEM DONO', um: 'BRASÃO', moedas: 50, selos: 3, rot: 'MOSTRAR O SELO', icone: 'coroa', cor: 10, murmura: ['( ...? )', '( MAJESTADE? )'],
    olha: ['CARTEIRO: UM ESCUDO EM BRANCO. ALGUÉM ESQUECEU DE DESENHAR O DONO.', 'CARTEIRO: EMBAIXO DIZ: "SÓ COM O SELO CERTO". EU TENHO SELO DE CARTA. NÃO É ESSE.'], ganhou: ['CARTEIRO: O SELO REAL FICOU QUENTINHO NA BOLSA. É AQUI!'] },
  vento: { nome: 'NÓS DE VENTO', um: 'NÓ', moedas: 40, selos: 2, rot: 'SOLTAR O NÓ', icone: 'planar', cor: 11, murmura: ['( FIUUU... )', '( ME SOLTA? ME SOLTA? )'],
    olha: ['CARTEIRO: AMARRARAM O VENTO COM UM LAÇO! ELE PUXA, PUXA E NÃO SAI DO LUGAR.', 'CARTEIRO: COM A MÃO NÃO DESATA. DEVE PRECISAR DE UMA PENA BEM LEVE.'], ganhou: ['CARTEIRO: A PENA DE RAJADA ESTÁ ME PUXANDO PARA ESTE LAÇO!'] },
};
export const ORDEM = Object.keys(TIPOS);

/** os lugares. diz = o que acontece quando ele acorda. O nó de vento tem duas pontas, e solto vira atalho para sempre */
export const PONTOS = [
  { id: 'v-centro', tipo: 'luz', zona: 'vale', x: -16, z: 2, ry: 0.4, diz: ['LAMPIÃO: BOM DIA! ...AINDA É A PRIMEIRA CHUVA?', 'CARTEIRO: ESSA FOI HÁ MUITO TEMPO.', 'LAMPIÃO: O DEUS SAPO ME PÔS A TOUCA E DISSE: "UM CARTEIRO TE ACORDA". VOCÊ DEMOROU!'] },
  { id: 'v-mirante', tipo: 'luz', zona: 'vale', x: -44, z: 48, ry: 1.2, diz: ['LAMPIÃO: EU ALUMIAVA O CAMINHO DO MIRANTE. DEPOIS NINGUÉM MAIS SUBIU.', 'CARTEIRO: EU SUBO. E AGORA COM LUZ!'] },
  { id: 'v-campo', tipo: 'eco', zona: 'vale', x: 20, z: 12, ry: 0.5, diz: ['PEDRA: ...CRÓ! ALGUÉM ESPEROU EU TERMINAR A NOTA!', 'PEDRA: O DEUS SAPO CANTOU AQUI NO PRIMEIRO DIA. EU GUARDEI O FINALZINHO.'] },
  { id: 'v-oeste', tipo: 'eco', zona: 'vale', x: -70, z: -36, ry: 1.3, diz: ['PEDRA: LÁ-LÁ-LÁ... CRÓ! PRONTO, DESAFINEI DE ALEGRIA.', 'CARTEIRO: TINHA UM NINHO DE CRISTAL DENTRO DELA!'] },
  { id: 'v-lagoa', tipo: 'bolha', zona: 'vale', x: 22, z: 68, ry: -0.6, diz: ['BOLHA: ATÉ QUE ENFIM! ESTOU BATENDO DESDE SEGUNDA-FEIRA.', 'CARTEIRO: DE QUAL SEMANA?', 'BOLHA: DA PRIMEIRA. ERA O CORREIO DAS BOLHAS. TEM COISA GUARDADA PARA VOCÊ!'] },
  { id: 'v-bosque', tipo: 'selo', zona: 'vale', x: -18, z: -36, ry: 0.5, diz: ['CARTEIRO: O ESCUDO SE PINTOU SOZINHO: UMA COROA E UM ENVELOPE.', 'BRASÃO: "AQUI PASSOU O REI QUE ENTREGAVA CARTAS. O DEUS SAPO SEGUROU O GUARDA-CHUVA."'] },
  { id: 'v-vento', tipo: 'vento', zona: 'vale', x: -26, z: 66, ry: 0.8, outra: { x: -36, z: -70, ry: 0.3 }, nomes: ['CORREIO', 'TRÁS DO MORRO'], diz: ['VENTO: FIUUUU! LIVRE! LIVRE! OBRIGADO!', 'VENTO: EU LEVO VOCÊ ATÉ A OUTRA PONTA DO LAÇO. SEMPRE QUE QUISER!'] },
  { id: 'b-oeste', tipo: 'luz', zona: 'bosque', x: 373, z: 1, ry: 1.5, diz: ['LAMPIÃO: ESCURO, ESCURO, ESCURO... OPA! CLARO!', 'LAMPIÃO: QUEM TE DEU ESSA LANTERNA? O LUMINHO? ELE ERA DESTE TAMANHINHO! ...AINDA É.'] },
  { id: 'b-clareira', tipo: 'luz', zona: 'bosque', x: 404, z: 16, ry: 3.0, diz: ['LAMPIÃO: EU SONHEI QUE UM SAPO DE PEDRA ACENDIA AS ESTRELAS UMA POR UMA.', 'CARTEIRO: E ERA SONHO?', 'LAMPIÃO: ...AGORA FIQUEI NA DÚVIDA.'] },
  { id: 'b-leste', tipo: 'eco', zona: 'bosque', x: 425, z: -9, ry: -1.3, diz: ['PEDRA: CRÓ, CRÓ! ESTA EU APRENDI COM OS GRILOS.', 'CARTEIRO: ELES MORAM LONGE DAQUI!', 'PEDRA: MÚSICA NÃO TEM PRESSA. ELA CHEGA.'] },
  { id: 'b-ancia', tipo: 'selo', zona: 'bosque', x: 409, z: 20, ry: -2.6, diz: ['BRASÃO: "O REI SAIU PARA ENTREGAR UMA CARTA E ESQUECEU A COROA. FICOU MAIS LEVE."', 'CARTEIRO: ELE ANDOU POR AQUI TAMBÉM. DEVE TER SE PERDIDO NA MESMA ÁRVORE QUE EU.'] },
  { id: 'b-riacho', tipo: 'bolha', zona: 'bosque', x: 406, z: -28.4, ry: 0.1, diz: ['BOLHA: ENTREGA PARA... DEIXE EU VER... "QUEM ABRIR".', 'CARTEIRO: SOU EU!', 'BOLHA: ASSINE AQUI. COM O DEDO MOLHADO, POR FAVOR.'] },
  { id: 'b-vento', tipo: 'vento', zona: 'bosque', x: 393, z: 25.5, ry: 2.6, outra: { x: 411, z: -21, ry: -0.4 }, nomes: ['ENTRADA', 'RIACHO GRANDE'], diz: ['VENTO: EU ME ENROSQUEI NUM GALHO QUANDO ERA BRISA!', 'VENTO: SEGURE NA PENA. DAQUI ATÉ O RIACHO É UM PULO MEU!'] },
  { id: 'p-pedra', tipo: 'luz', zona: 'pantano', x: 790, z: 6, ry: 0.9, diz: ['LAMPIÃO: COF, COF. QUANTA NEBLINA! EU JURO QUE APAGUEI SÓ UM MINUTO.', 'LAMPIÃO: PODE DEIXAR, CARTEIRO. AGORA EU SEGURO ESTE PEDAÇO DE NOITE.'] },
  { id: 'p-leste', tipo: 'eco', zona: 'pantano', x: 818, z: 12, ry: -0.7, diz: ['PEDRA: O CORAL ENSAIAVA AQUI ANTES DE TER CONCHA. EU FAZIA A VOZ GROSSA.', 'CARTEIRO: O MAESTRO BOI PRECISA SABER DISSO!'] },
  { id: 'p-canal', tipo: 'bolha', zona: 'pantano', x: 779, z: 3, ry: 0.9, diz: ['BOLHA: PSIU. AQUI EMBAIXO É O ÚNICO LUGAR SEM NEBLINA.', 'CARTEIRO: E O QUE TEM AÍ?', 'BOLHA: SOSSEGO. E ESTAS MOEDAS, QUE ESTAVAM FAZENDO BARULHO.'] },
  { id: 'p-nascente', tipo: 'bolha', zona: 'pantano', x: 784, z: -23, ry: 0.3, diz: ['BOLHA: TOC TOC!', 'CARTEIRO: QUEM É?', 'BOLHA: ...NINGUÉM NUNCA PERGUNTOU. EU NÃO PREPAREI O RESTO.'] },
  { id: 'p-pedregal', tipo: 'selo', zona: 'pantano', x: 803, z: -11, ry: 0.2, diz: ['BRASÃO: "NA NEBLINA, O REI ENTREGOU TUDO PELO CHEIRO. ERROU DUAS. ACERTOU UM AMIGO."', 'CARTEIRO: O DEUS SAPO SOPROU, O REI ANDOU, E EU... EU CONTINUO.'] },
];

/** as cinco cartas que o Primeiro Carteiro deixou dormindo: uma em cada família, para um morador de outro mapa. A missão secundária da volta */
export const DORMIDAS = {
  luz: { para: 'VOVÓ MARIPOSA', onde: 'NO BOSQUE', zona: 'bosque', x: 384.6, z: -8.8, perto: 3.4, achou: 'CARTEIRO: TINHA UMA CARTA DEBAIXO DA TOUCA! "PARA A VOVÓ MARIPOSA. PODE DEMORAR."',
    falas: ['CARTEIRO: CARTA PARA A SENHORA. ELA DORMIU UM POUQUINHO.', 'CARTA DORMIDA: "A LUZ QUE A SENHORA ME EMPRESTOU EU EMPRESTEI TAMBÉM. FOI PARAR NO CÉU. DESCULPE."', 'VOVÓ MARIPOSA: ENTÃO ERA A MINHA! EU SEMPRE ACHEI AQUELA ESTRELA COM CARA DE CONHECIDA.'] },
  eco: { para: 'MAESTRO BOI', onde: 'NO PÂNTANO', zona: 'pantano', x: 802, z: -0.7, perto: 4, achou: 'CARTEIRO: NO MEIO DOS CRISTAIS, UMA PARTITURA! "PARA O MAESTRO DO PÂNTANO."',
    falas: ['CARTEIRO: MAESTRO, UMA CARTA QUE ESTAVA CANTANDO DENTRO DE UMA PEDRA.', 'CARTA DORMIDA: "ESTA É A NOTA QUE O DEUS SAPO CANTOU PARA A CHUVA. FALTA O CORO."', 'MAESTRO BOI: A PRIMEIRA NOTA DO MUNDO... E ESTÁ NO TOM DO PIM!'] },
  bolha: { para: 'DONA TARTARUGA', onde: 'NO VALE', casa: 'tartaruga', perto: 4.2, achou: 'CARTEIRO: UMA CARTA SECA, DE DENTRO DA ÁGUA! "PARA A DONA TARTARUGA, SEM PRESSA."',
    falas: ['CARTEIRO: ESTA VEIO POR BAIXO DA ÁGUA. LEVOU UNS SÉCULOS.', 'CARTA DORMIDA: "A SENHORA ME DISSE PARA IR DEVAGAR. EU FUI. AINDA ESTOU INDO."', 'DONA TARTARUGA: ESSE RAPAZ SIM. UM DIA ELE CHEGA. EU VOU PÔR O CHÁ NO FOGO.'] },
  selo: { para: 'DONA CORUJA', onde: 'NO VALE', casa: 'coruja', perto: 4.2, achou: 'CARTEIRO: ATRÁS DO ESCUDO, UMA CARTA COM LACRE DE COROA! "PARA A DONA CORUJA, QUE SABE CONTAR."',
    falas: ['CARTEIRO: A SENHORA CONTOU A LENDA DO DEUS SAPO. TEM MAIS UMA PÁGINA.', 'CARTA DORMIDA: "ELE TROUXE A CHUVA. EU LEVEI A NOTÍCIA. FOI ASSIM QUE O CORREIO NASCEU."', 'DONA CORUJA: ENTÃO O PRIMEIRO REI FOI O PRIMEIRO CARTEIRO. VOU PRECISAR DE UM LIVRO MAIOR!'] },
  vento: { para: 'SEU PREGUIÇA', onde: 'NO BOSQUE', zona: 'bosque', x: 409.1, z: 11.5, perto: 3.4, achou: 'CARTEIRO: O LAÇO ESTAVA SEGURANDO UMA CARTA! "PARA O SEU PREGUIÇA. EXPRESSA."',
    falas: ['CARTEIRO: SEU PREGUIÇA, ENTREGA EXPRESSA! ATRASOU CEM ANOS.', 'SEU PREGUIÇA: ...JÁ...?', 'CARTA DORMIDA: "O VENTO QUIS SABER COMO SE FICA PARADO. EU DISSE: PERGUNTE AO PREGUIÇA."', 'SEU PREGUIÇA: ...DIGA A ELE... QUE EU RESPONDO... AMANHÃ.'] },
};
export const PREMIO_CARTA = [60, 1], PREMIO_FIM = [200, 5];   // moedas e selos

/** quando o poder chega pela história (a cena de cada capítulo) e quando o jogo salvo já tinha passado por ali */
export const GANHOU = {
  lanterna: ['LUMINHO: ESPERE! LEVE ISTO: É A LANTERNA DO BREJO. TEM UM PRIMO MEU MORANDO DENTRO. ELE ADORA PASSEAR.',
    'LUMINHO: O DEUS SAPO DEU ESSA LUZ AO PRIMEIRO CARTEIRO. ELA ACORDA LAMPIÃO QUE DORME E APONTA PARA O QUE FICOU PARA TRÁS.',
    'CARTEIRO: LAMPIÃO DE TOUCA... EU VI UM DESSES NO VALE!'],
  pena: ['VENTINHO: TOMA! É A PENA DE RAJADA. É A MINHA FAVORITA. EU TENHO UMA SÓ, POR ISSO É A FAVORITA.', 'VENTINHO: TEM VENTO AMARRADO LÁ EMBAIXO. COM ESSA PENA O NÓ DESATA. ELES SÃO MEUS PRIMOS!'],
  antes: ['CARTEIRO: MINHA BOLSA ESTÁ BRILHANDO! É A LANTERNA DO BREJO, QUE O LUMINHO ME DEU NA FESTA.', 'CARTEIRO: ELA PISCA PARA OS MISTÉRIOS QUE EU JÁ SEI ABRIR. DÁ PARA LIGAR E DESLIGAR NA BOLSA.'],
};
export const FIM = ['CARTEIRO: O ÚLTIMO MISTÉRIO! NÃO SOBROU PORTA FECHADA NO CAMINHO.', 'DEUS SAPO: EU DEIXEI ESSAS PORTAS PARA VER QUEM VOLTAVA.', 'CARTEIRO: O SENHOR ESTAVA OLHANDO ESTE TEMPO TODO?', 'DEUS SAPO: COM UM OLHO SÓ. O OUTRO ESTAVA DORMINDO. OBRIGADO, CARTEIRO. O REINO ESTÁ INTEIRO ACORDADO.'];
