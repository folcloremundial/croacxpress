// A wiki do CroacXpress: uma página de entrada e cinco listas. Os dados são os do jogo (js/pesca.js, js/catalogo.js, js/trofeus.js, js/marcos.js,
// js/vizinhos-dados.js, js/insetos.js) e tools/sapo/testar-site.mjs confere nome por nome: mudou lá, muda aqui. As figuras saem do próprio jogo
// (tools/sapo/fotos-site.mjs). Segredos do jogo continuam segredos: troféus LENDA, a roupa do último capítulo e quem mora no Lago Real não entram.
export const WIKI = [
  ['wiki-roupas', 'Roupas'], ['wiki-peixes', 'Peixes e insetos'], ['wiki-lugares', 'Lugares'], ['wiki-pedidos', 'Pedidos dos vizinhos'], ['wiki-trofeus', 'Troféus'],
];
export const figura = (img, alt, px = 144, alto = px) => `<img class="figura" src="imagens/${img}.webp" width="${px}" height="${alto}" loading="lazy" decoding="async" alt="${alt}">`;
const moedas = (n) => `${n.toLocaleString('pt-BR')} moedas`;
const volta = (atual) => `<nav class="trilha" aria-label="Páginas da wiki"><a href="wiki.html">Wiki</a>${WIKI.map(([k, n]) => (k === atual ? `<span aria-current="page">${n}</span>` : `<a href="${k}.html">${n}</a>`)).join('')}</nav>`;

export const ROUPAS = [
  ['Simples', 'verde', 600, 'Roupa e enfeite, com coaxo, pulo e falas próprias.', [['galinha', 'Galinha'], ['abelha', 'Abelha de dieta'], ['joaninha', 'Joaninha da sorte'], ['melancia', 'Melancia madura'], ['vaca', 'Vaca malhada'], ['cacto', 'Cacto carente'], ['pijama', 'Pijama de domingo'], ['abobora', 'Abóbora risonha'], ['pinguim', 'Pinguim perdido'], ['morango', 'Morango mimado'], ['tubarao', 'Tubarão de poça']]],
  ['Elaboradas', 'azul', 1200, 'O enfeite se mexe, e o coaxo, o pulo e as falas mudam.', [['fantasma', 'Fantasma'], ['pirata', 'Pirata de banheira'], ['mago', 'Mago sem diploma'], ['cozinheiro', 'Chef do brejo'], ['detetive', 'Detetive mosquito'], ['mergulhador', 'Mergulhador de raso'], ['viking', 'Viking de lagoa'], ['robo', 'Robô de lata'], ['bombeiro', 'Bombeiro de regador'], ['unicornio', 'Unicórnio de plantão'], ['cavaleiro', 'Cavaleiro de sardinha'], ['mumia', 'Múmia de papel']]],
  ['Completas', 'rosa', 2500, 'Com efeito em volta do sapo, e todo morador reage.', [['astronauta', 'Astronauta'], ['pavao', 'Pavão discreto'], ['dinossauro', 'Dinossauro de pelúcia'], ['vampiro', 'Vampiro de tomate']]],
  ['Míticas', 'amarelo', 6000, 'Corpo novo, aparição, rastro, pegadas, clima, comida e voz próprios.', [['cerejeira', 'Espírito da cerejeira'], ['dragao', 'Dragão de brasa'], ['luar', 'Guardião do luar']]],
];
export const MISSAO = [['mimico', 'Mímico', 'Faça o teatro silencioso inteiro.'], ['chuva', 'Capa de chuva amarela', 'Atenda o pedido da Tia Zuzu, no Pântano.'], ['explorador', 'Mochila de exploração', 'Atenda o pedido do Pipoca, no Pântano.'], ['alpinista', 'Roupa de alpinista', 'Atenda o pedido da Capitã Lara, na Serra.'], ['aviador', 'Aviador dos céus', 'Vença a prova do Ninho das Nuvens.']];
export const FOLHAS = [['Taioba do Zum', 0], ['Vitória-régia', 1200], ['Bananeira', 1200], ['Outono dourado', 1600], ['Trevo da sorte', 1600], ['Flor de lótus', 2100], ['Nuvem de colo', 2100], ['Folha estrelada', 6000]];
export const CASAS = [['Casinha de pedra', 0, 'A primeira a gente nunca esquece.'], ['Sobrado cogumelo', 3000, 'O teto cresce quando chove.'], ['Chalé bule de chá', 5000, 'Apita às cinco em ponto.'], ['Observatório da Lua', 9000, 'Vista pro céu e pro vizinho.']];
export const PEIXES = [
  ['Na lagoa', 'azul', [['lambari', 'Lambari banguela', 'Comum', 6, 14, 4, 'Ele sorriu pra mim. Sem nenhum dente.'], ['carpa', 'Carpa de bigode', 'Comum', 22, 48, 9, 'Que bigode! Parece o Chefe.'], ['traira', 'Traíra fofoqueira', 'Incomum', 25, 55, 20, 'Ela me contou tudo sobre o Seu Tatu.'], ['dourado', 'Dourado exibido', 'Raro', 45, 90, 60, 'Pediu pra eu fotografar o lado bom dele.'], ['bagre', 'Bagre-vovô', 'Lendário', 90, 160, 170, 'Ele disse que no tempo dele a lagoa era mais funda.']]],
  ['No riacho', 'verde', [['piaba', 'Piaba apressada', 'Comum', 5, 12, 4, 'Estava atrasada pra alguma coisa.'], ['cascudo', 'Cascudo rabugento', 'Incomum', 15, 34, 18, 'Reclamou da água, do anzol e de mim.'], ['truta', 'Truta de topete', 'Raro', 30, 65, 55, 'O topete nem molhou. Como?']]],
  ['No Pântano', 'lilas', [['mudo', 'Lambari mudo', 'Comum', 6, 15, 5, '...'], ['piranha', 'Piranha banguela', 'Comum', 14, 30, 10, 'Me mordeu. Fez cócega.'], ['mucum', 'Muçum enrolado', 'Incomum', 40, 85, 24, 'Levei um tempão pra achar o fim dele.'], ['pirarucu', 'Pirarucu de pijama', 'Lendário', 110, 210, 200, 'Acordei ele. Desculpa, senhor.']]],
];
export const INSETOS = [['Mosca', 8], ['Joaninha', 10], ['Mariposa', 12], ['Libélula', 14], ['Besouro', 18]];
export const LUGARES = [['Moinho do vento velho', 'Ainda gira! Só falta o trigo.'], ['Roda das pedras cantantes', 'Quem arrumou essas pedras? E com que braço?'], ['Mirante do carteiro', 'Daqui dá pra ver quase todas as caixas de correio!'], ['Correio antigo', 'Então já existia carteiro antes de mim...'], ['Tronco do gigante', 'Essa árvore era maior que o correio inteiro!'], ['Barco encalhado', 'A água já chegou até aqui. Faz tempo.'], ['Roda dos cogumelos', 'Dizem que dançar no meio dá sorte.'], ['Acampamento sem dono', 'O fogo ainda está quentinho...'], ['Ossos do peixão', 'Que peixe! Imagina o tamanho da isca.'], ['Morro dos girassóis', 'Eles viram a cabeça pra mim ou pro sol?']];
export const PEDIDOS = [
  ['nena', 'Dona Nena', 'cor-azul', 'Na entrada do Bosque', '3 insetos de qualquer tipo', 'Boné de carteiro', 'Ah, o carteiro! Você viu a minha xícara?'],
  ['tonico', 'Seu Tonico', 'cor-azul', 'Na margem do riacho grande, no Bosque', '2 cocos e 1 sacola', 'A dica do píer', 'Psiu! Está espantando o peixe.'],
  ['zuzu', 'Tia Zuzu', 'cor-lilas', 'No cais da neblina, no Pântano', '4 insetos do brejo e 1 coco', 'Capa de chuva amarela', 'Olha o quitute! Quentinho! Fresquinho! Oi!'],
  ['sapao', 'Mestre Sapão', 'cor-lilas', 'Na beira do lamaçal do spa, no Pântano', '1 mega pulo na lama e 1 entrega', 'Brilho do passo leve', 'Hmmm. A lama só prende quem tem pressa.'],
  ['pipoca', 'Pipoca', 'cor-lilas', 'No caminho da concha do coral, no Pântano', '2 sacolas e 2 insetos', 'Mochila de exploração', 'Ei! Isso no seu bolso brilha?'],
  ['lara', 'Capitã Lara', 'cor-laranja', 'Na base da escadaria das poças, na Serra', '1 encomenda levada até o topo', 'Roupa de alpinista', 'Aposto corrida até o topo! Não? E agora?'],
  ['otto', 'Tio Otto', 'cor-laranja', 'Na beira do poço da cachoeira, na Serra', '2 cocos que estão no fundo do poço', 'Óculos de mergulho', 'A água guarda. Eu só tomo nota.'],
];
export const TROFEUS = [
  ['Bronze', 'cor-laranja', 'O jogo diz o que fazer.', [['Primeiro selo', 'Entregue a sua primeira carta.'], ['Carteiro do Vale', 'Entregue as 5 cartas do Vale.'], ['A chuva voltou', 'Termine a história do Vale.'], ['Amigo dos vaga-lumes', 'Termine a história do Bosque.'], ['O Pântano canta', 'Termine a história do Pântano.'], ['A Serra em paz', 'Termine a história da Serra.'], ['Barriga cheia', 'Coma 50 insetos.'], ['Peixe na linha', 'Pesque o seu primeiro peixe.'], ['Chef do brejo', 'Cozinhe o seu primeiro prato.'], ['Banho tomado', 'Relaxe numa banheira até o fim.'], ['Sonho de rede', 'Durma numa rede até descansar.'], ['Estilo próprio', 'Use um chapéu que não seja o quepe.'], ['Pendurado', 'Agarre uma argola do correio com a língua, na Serra.'], ['No alvo', 'Jogue uma carta numa caixa distante, na Serra.']]],
  ['Prata', 'cor-azul', 'O jogo diz o que fazer, mas dá mais trabalho.', [['Medalha no peito', 'Ganhe a medalha de prata na corrida da Serra.'], ['Entrega completa', 'Faça as 3 entregas especiais da Serra.'], ['Correio certeiro', 'Acerte as 5 caixas distantes.'], ['Sem tocar no chão', 'Pendure nas 3 argolas da falésia de uma vez só.'], ['Álbum molhado', 'Pesque 8 espécies de peixe.'], ['Turista do Vale', 'Descubra os 10 lugares do Vale.'], ['Mapa da Serra', 'Descubra os 16 lugares da Serra.'], ['Hora do recreio', 'Vença as 4 brincadeiras do Bosque e do Pântano.'], ['Entrega perdida', 'Ache 10 sacos de cartas perdidas.'], ['Carteiro de plantão', 'Entregue 30 cartas.'], ['Perna de mola', 'Chegue ao pulo nível 5.'], ['Armário cheio', 'Conquiste 3 fantasias com moedas.']]],
];
export const OURO = ['Farejador de cartas', 'Caminho dos fundos', 'Sem uma palavra', 'Conversa de pescador', 'Dorminhoco', 'Carteiro xereta', 'Ouvido de Eco', 'Mãos de nuvem', 'Ouro de verdade'];

const carta = (k, titulo, img, alt, texto) => `<a class="cartao atalho" href="${k}.html"><span class="nome">${titulo}</span>${figura(img, alt, ...(img.startsWith('peixe') ? [124, 76] : []))}<span class="conta">${texto}</span></a>`;
/** cada página: titulo e desc (busca), selo, h1, img (prévia) e corpo(). MEIO marca onde entra o anúncio */
export const paginasWiki = (MEIO, chamada) => ({
  wiki: {
    titulo: 'Wiki do CroacXpress: roupas, peixes, lugares, pedidos e troféus', desc: 'A wiki oficial do CroacXpress: todas as roupas, os 12 peixes, os lugares do Vale, os pedidos dos vizinhos, os troféus, os personagens e os capítulos.',
    selo: 'Wiki', h1: 'A wiki do Brejo', img: 'retrato-coruja',
    corpo: () => `<p class="lide">Tudo o que dá para achar, vestir, pescar e colecionar no CroacXpress, com figuras tiradas do próprio jogo.</p>
      </div>
      <div class="grade miudos">
        ${carta('wiki-roupas', 'Roupas', 'roupa-pavao', 'O sapo com a roupa de pavão', '35 roupas, 8 folhas de planar e 4 casas.')}
        ${carta('wiki-peixes', 'Peixes e insetos', 'peixe-carpa', 'Uma carpa de bigode', '12 peixes, onde moram e quanto valem.')}
        ${carta('wiki-lugares', 'Lugares', 'retrato-tatu', 'O Seu Tatu', 'Os 6 capítulos e os 10 cantos do Vale.')}
        ${carta('wiki-pedidos', 'Pedidos dos vizinhos', 'retrato-nena', 'A Dona Nena com a xícara na cabeça', '7 vizinhos, o que pedem e o prêmio.')}
        ${carta('wiki-trofeus', 'Troféus', 'roupa-viking', 'O sapo com a roupa de viking', 'Como ganhar os de bronze e os de prata.')}
        ${carta('personagens', 'Personagens', 'retrato-coruja', 'A Dona Coruja', 'Quem mora em cada capítulo e o que diz.')}
        ${carta('guia', 'Como jogar', 'retrato-grilo', 'Um grilo tocando violão', 'Controles, truques e dicas do primeiro dia.')}
        ${carta('historia', 'História', 'retrato-tartaruga', 'A Dona Tartaruga', 'A lenda do Deus Sapo e os capítulos.')}
      </div>
      ${MEIO}
      <div class="texto">
        <h2>Achou um erro na wiki?</h2>
        <p>O jogo cresce, e a wiki cresce junto. Se algo aqui não bate com o que você viu, conte em <a href="sugestoes.html">Sugestões</a>.</p>
        ${chamada('Agora é com você')}`,
  },
  'wiki-roupas': {
    titulo: 'Roupas, folhas e casas do CroacXpress | Wiki', desc: 'Todas as roupas do sapo carteiro, das simples às míticas, as que se ganham em missões, as folhas de planar e as casas, com o preço em moedas do jogo.',
    selo: 'Wiki', h1: 'Roupas, folhas e casas', img: 'roupa-dragao',
    corpo: () => `${volta('wiki-roupas')}<p class="lide">As moedas do jogo vêm das cartas do dia, da venda de peixes e das entregas. Com elas, o carteiro monta o armário.</p>
      </div>
      ${ROUPAS.map(([nome, cor, preco, traz, L], i) => `<h2>${nome}: ${moedas(preco)}</h2>
      <p>${traz}</p>
      <ul class="vitrine cor-${cor}">${L.map(([id, n]) => `<li>${figura(`roupa-${id}`, `O sapo com a roupa ${n}`)}<strong>${n}</strong></li>`).join('')}</ul>${i === 1 ? `\n      ${MEIO}` : ''}`).join('\n      ')}
      <h2>Roupas de missão</h2>
      <p>Estas não se compram: só entregando. O último capítulo guarda mais uma, e ela é surpresa.</p>
      <ul class="vitrine cor-laranja">${MISSAO.map(([id, n, como]) => `<li>${figura(`roupa-${id}`, `O sapo com ${n}`)}<strong>${n}</strong><span>${como}</span></li>`).join('')}</ul>
      <div class="lado topo-alinhado">
        <div><h2>Folhas de planar</h2><p>Servem para voar no Ninho das Nuvens.</p>
          <table class="controles"><thead><tr><th scope="col">Folha</th><th scope="col">Preço</th></tr></thead><tbody>${FOLHAS.map(([n, m]) => `<tr><th scope="row">${n}</th><td>${m ? moedas(m) : 'Vem com a história'}</td></tr>`).join('')}</tbody></table></div>
        <div><h2>Casas do carteiro</h2><p>Todas têm sala para mobiliar com o catálogo da bolsa.</p>
          <table class="controles"><thead><tr><th scope="col">Casa</th><th scope="col">Preço</th></tr></thead><tbody>${CASAS.map(([n, m, f]) => `<tr><th scope="row">${n}<small>${f}</small></th><td>${m ? moedas(m) : 'A sua primeira casa'}</td></tr>`).join('')}</tbody></table></div>
      </div>
      <div class="texto">
        ${chamada('Vá provar uma roupa', ['wiki', 'Voltar à wiki'])}`,
  },
  'wiki-peixes': {
    titulo: 'Peixes e insetos do CroacXpress | Wiki', desc: 'Os 12 peixes do CroacXpress: onde pescar, o tamanho, a raridade e quanto valem no Correio, mais os insetos que matam a fome do sapo.',
    selo: 'Wiki', h1: 'Peixes e insetos', img: 'peixe-dourado',
    corpo: () => `${volta('wiki-peixes')}<p class="lide">Doze peixes, três águas e muita conversa de pescador. O preço é o que o Correio paga; peixe grande vale mais.</p>
        <p>À noite e com chuva os raros aparecem mais.</p>
      </div>
      ${PEIXES.map(([onde, cor, L], i) => `<h2>${onde}</h2>
      <div class="grade peixes">${L.map(([id, n, raro, a, b, preco, frase]) => `<article class="cartao cor-${cor}">${figura(`peixe-${id}`, n, 124, 76)}<h3>${n}</h3><p class="fatos"><span class="etiqueta">${raro}</span> ${a} a ${b} cm, cerca de ${moedas(preco)}</p>${`<blockquote class="fala"><cite>Carteiro</cite>${frase}</blockquote>`}</article>`).join('')}</div>${i === 0 ? `\n      ${MEIO}` : ''}`).join('\n      ')}
      <div class="texto">
        <h2>Insetos</h2>
        <p>A língua do sapo pega todos. Quanto maior o número, mais a barra verde da fome enche.</p>
        <table class="controles"><thead><tr><th scope="col">Inseto</th><th scope="col">Mata a fome</th></tr></thead><tbody>${INSETOS.map(([n, f]) => `<tr><th scope="row">${n}</th><td>${f} pontos</td></tr>`).join('')}</tbody></table>
        ${chamada('Leve a vara de pesca', ['wiki', 'Voltar à wiki'])}`,
  },
  'wiki-lugares': {
    titulo: 'Lugares do CroacXpress | Wiki', desc: 'Os seis capítulos do CroacXpress e os dez lugares escondidos do Vale do Brejo: moinho, mirante, correio antigo, barco encalhado e mais.',
    selo: 'Wiki', h1: 'Lugares do Brejo', img: 'vale-panorama',
    corpo: () => `${volta('wiki-lugares')}<p class="lide">Seis mundos ligados por cartas. E, só no Vale, dez cantos que não estão no caminho de nenhuma entrega.</p>
      </div>
      <h2>Os seis capítulos</h2>
      <div class="grade">${[['vale-panorama', 'O Vale do Brejo', 'verde', 'Casinhas, horta, lagoa, riacho e o Correio.', 'Grátis'], ['bosque-arvores', 'O Bosque dos Vaga-lumes', 'azul', 'Árvores gigantes, trilhas de tábuas e casas no alto.', 'Grátis'], ['capitulo-3', 'O Pântano dos Sapos Mudos', 'lilas', 'Neblina, troncos no canal, spa de lama e a concha do coral.', 'Passe Completo'], ['capitulo-4', 'A Serra dos Ecos', 'laranja', 'Escadaria de poças, cachoeira, corrida e 16 lugares para descobrir.', 'Passe Completo'], ['capitulo-5', 'O Ninho das Nuvens', 'rosa', 'Cinco ilhas no céu, varais e redemoinhos para planar.', 'Passe Completo'], ['capitulo-6', 'O Lago Real', 'amarelo', 'Vitórias-régias, ilhas e uma torre. O resto é surpresa.', 'Passe Completo']].map(([img, n, cor, t, a]) => `<article class="cartao cor-${cor}"><figure class="quadro"><img src="imagens/${img}.webp" width="320" height="180" loading="lazy" decoding="async" alt="${n}, no jogo"></figure><h3>${n}</h3><p>${t}</p><p><span class="etiqueta">${a}</span></p></article>`).join('')}</div>
      ${MEIO}
      <h2>Os dez cantos do Vale</h2>
      <p>Descobrir todos dá o troféu Turista do Vale. As frases são do carteiro ao chegar.</p>
      <ol class="fichas">${LUGARES.map(([n, f]) => `<li><strong>${n}</strong><span>${f}</span></li>`).join('')}</ol>
      <div class="texto">
        ${chamada('Vá descobrir o primeiro', ['wiki', 'Voltar à wiki'])}`,
  },
  'wiki-pedidos': {
    titulo: 'Pedidos dos vizinhos do CroacXpress | Wiki', desc: 'Os sete vizinhos que fazem pedidos no CroacXpress: onde cada um está, o que pede e qual é o prêmio.',
    selo: 'Wiki', h1: 'Pedidos dos vizinhos', img: 'retrato-nena',
    corpo: () => `${volta('wiki-pedidos')}<p class="lide">Sete vizinhos deram um cartão ao carteiro. Cada pedido atendido rende um prêmio e um pedacinho de um selo misterioso.</p>
        <p>Dá para levar um pedido de cada vez. Chegue perto do vizinho e converse.</p>
      </div>
      <div class="grade">${PEDIDOS.map(([id, n, cor, onde, pede, premio, oi]) => `<article class="cartao ${cor} com-retrato">${figura(`retrato-${id}`, n)}<h3>${n}</h3><dl><dt>Onde</dt><dd>${onde}</dd><dt>Pede</dt><dd>${pede}</dd><dt>Prêmio</dt><dd>${premio}</dd></dl><blockquote class="fala"><cite>${n}</cite>${oi}</blockquote></article>`).join('')}</div>
      ${MEIO}
      <div class="texto">
        ${chamada('Tem vizinho esperando', ['wiki', 'Voltar à wiki'])}`,
  },
  'wiki-trofeus': {
    titulo: 'Troféus do CroacXpress e como ganhar | Wiki', desc: 'Como ganhar os troféus de bronze e de prata do CroacXpress, e o que se sabe sobre os de ouro.',
    selo: 'Wiki', h1: 'Troféus', img: 'roupa-viking',
    corpo: () => `${volta('wiki-trofeus')}<p class="lide">Os troféus ficam na estante da casa do carteiro. Os de bronze e de prata contam o que fazer; dali para cima, é por sua conta.</p>
      </div>
      ${TROFEUS.map(([nome, cor, sobre, L], i) => `<h2>${nome}</h2>
      <p>${sobre}</p>
      <ol class="fichas ${cor}">${L.map(([n, f]) => `<li><strong>${n}</strong><span>${f}</span></li>`).join('')}</ol>${i === 0 ? `\n      ${MEIO}` : ''}`).join('\n      ')}
      <h2>Ouro</h2>
      <p>Na estante, o ouro dá só uma dica. Aqui, só os nomes.</p>
      <ul class="fichas so-nome cor-amarelo">${OURO.map((n) => `<li><strong>${n}</strong></li>`).join('')}</ul>
      <div class="texto">
        <p>Existem ainda os troféus lendários e os das ilhas do céu. Desses, ninguém sabe nada. Ou finge que não sabe.</p>
        ${chamada('A estante está vazia', ['wiki', 'Voltar à wiki'])}`,
  },
});
