// Termos de Uso e Política de Privacidade, lidos dentro do jogo (pé do menu principal, OPÇÕES → PARA OS RESPONSÁVEIS, tela do passe e tela da nuvem). Nada aqui abre link.
// Mudou o que o jogo guarda, envia ou vende? Este texto muda ANTES, e a data também. Ver cofre-sapo/Mecânicas/Loja e trava parental.md.
import { DATA_EN, textosEmIngles } from './legal-en.js';
export const DATA = '02/01/2027';
/** contagem anônima de uso (js/metrica.js): só no site oficial, nunca no pacote dos portais */
const METRICA = typeof __METRICA__ !== 'undefined' && __METRICA__ === true;
export const CONTATO = 'suporte.do.brejo@gmail.com';   // canal oficial para os responsáveis
/** quem vende: NEXT_PUBLIC_SELLER_INFO na Vercel (ex.: "Fulano de Tal, CPF 000.000.000-00"), posto aqui no build (construir.mjs). Sem ela, fica o espaço a preencher */
export const VENDEDOR = (typeof __VENDEDOR__ === 'undefined' ? '' : __VENDEDOR__) || 'Nome: (a preencher). CPF ou CNPJ: (a preencher).';
/** o Google AdSense neste build: { client, slot }. Com client, o código do Google carrega para todos; só com slot aparece anúncio */
const ANUNCIO = typeof __ADSENSE__ !== 'undefined' && __ADSENSE__.client ? __ADSENSE__ : null;
const duvidas = (t) => [['Suporte', `${t} Escreva para: ${CONTATO}`]];
export const TEXTOS = {
  privacidade: { titulo: 'Política de Privacidade', partes: [
    ['Em poucas palavras', 'Para jogar, o CroacXpress não pede nenhum dado pessoal. Um adulto só informa o e-mail se quiser comprar algo ou guardar o progresso na nuvem. ' + (ANUNCIO ? 'O jogo não vende dados. O site carrega o Google AdSense, o serviço de anúncios do Google, explicado abaixo.' : 'Não há rastreador nem venda de dados.') + (METRICA ? ' Contamos visitas e minutos jogados sem saber quem joga.' : '')],
    ['Anúncios', ANUNCIO ? 'O nosso parceiro de anúncios é o Google AdSense. O código dele carrega quando a página do jogo ou as páginas de texto do site abrem, para todos, inclusive para quem comprou. Com isso o Google recebe o endereço de internet (IP), o tipo do aparelho e do navegador e o endereço do site, e pode usar cookies ou códigos parecidos. ' + (ANUNCIO.slot ? 'O anúncio aparece só nos menus de pausa e opções, nunca durante o jogo.' : 'Hoje nenhum anúncio é mostrado. Quando forem ligados, vão aparecer só nos menus de pausa e opções, nunca durante o jogo.') + ' Quem tem o Passe Completo ou o Sem Anúncios não vê nenhum no jogo. Nas páginas de texto do site (Sobre, História, Personagens, Guia e Novidades), que ficam fora do jogo, pode aparecer anúncio no meio e no fim do texto, para todos. O jogo não envia ao Google o progresso, o e-mail nem as compras.' : 'Hoje nenhum anúncio de terceiros é exibido. Há espaços reservados para isso só em telas paradas de menu, nunca durante o jogo. Se um dia forem ligados, este texto muda antes e diz quem anuncia e quais dados recebe.'],
    ['Cookies do Google', ANUNCIO ? 'O Google e outras empresas de publicidade usam cookies para mostrar, limitar e medir anúncios, inclusive com base em visitas a este e a outros sites. Nós pedimos ao Google anúncios sem personalização e com o tratamento próprio para crianças. Você pode desligar a personalização em adssettings.google.com e ver como o Google usa os dados em policies.google.com/technologies/partner-sites. Também pode apagar ou bloquear cookies no navegador.' : 'O jogo não usa cookies de publicidade.'],
    ...(METRICA ? [['Contagem de uso', 'Para saber se o jogo está agradando, o site conta visitas e uso sem identificar ninguém e sem cookies. O Vercel Web Analytics, da nossa hospedagem, conta as visitas às páginas. O próprio jogo soma, por dia, quantas vezes ele foi aberto, quantos minutos foram jogados e quantas vezes cada etapa foi alcançada (fim do treino, fim dos capítulos 1 e 2, tela do passe e compra). Para não contar a mesma coisa duas vezes, a aba do navegador guarda um número sorteado, que some quando ela fecha. A contagem não leva nome, e-mail, progresso nem código do aparelho. O banco não guarda o endereço de internet, só os totais do dia, por até 400 dias. Se algo quebrar no jogo, ele avisa o texto do erro, a versão e o tamanho da tela, sem dizer de quem, para podermos consertar: isso fica por até 30 dias.']] : []),
    ['O que fica no aparelho', 'Progresso, opções, prova das compras, um código do aparelho e, se você usar a loja, o Pix, o JÁ COMPREI ou a nuvem, o último e-mail digitado. O progresso tem duas cópias, as duas dentro do navegador.'],
    ['O save na nuvem', 'Só existe se um adulto pedir e confirmar o e-mail com um código. Guardamos o progresso do jogo, a data e o resumo do save. Serve só para devolver o progresso a quem confirmou o e-mail.'],
    ['Jogo limpo', 'Quem usa a nuvem e joga com o jogo modificado, de um jeito que o nosso servidor confirma ser impossível, tem três coisas anotadas: o código embaralhado da conta, o tipo do que aconteceu e a data. Cada anotação some em 90 dias. Na terceira vez a conta ganha um castigo dentro do jogo, que não tira nada do que foi comprado e fica até ser desfeito. Foi engano? Peça revisão na página Reclamações, com o código que o aviso mostra: uma pessoa confere.'],
    ['O e-mail na nuvem', 'O endereço não fica escrito no nosso banco: ele vira um código embaralhado (hash). Mesmo assim, tratamos esse código como dado pessoal. O endereço passa pelo serviço de e-mail que entrega o código de 6 números, e a mensagem enviada pode ficar guardada lá.'],
    ['Jogar com amigo', 'É opcional e de graça. Os dois aparelhos se ligam direto um no outro: por isso, cada um fica sabendo o endereço de internet (IP) do outro, como numa chamada de vídeo. O nosso servidor só apresenta os dois: guarda o código da partida por até 3 horas e os dados da ligação por 1 minuto. A Cloudflare e o Google dizem a cada aparelho qual é o endereço dele. Não há conversa por texto nem por voz: só nomes e frases prontos.'],
    ['Por quanto tempo', 'Save na nuvem: até você apagar, ou 24 meses sem salvar. Aparelho confirmado: até 180 dias. Código do e-mail: 10 minutos. Registro de compra: enquanto for preciso para manter o que você comprou e cumprir a lei.'],
    ['A compra', 'O pagamento acontece na página da Stripe ou do Mercado Pago, que recebem os dados do pagador pelas regras delas. O jogo nunca vê nem guarda o número do cartão. Nós guardamos o número da compra, a situação dela, a situação do cupom, um código embaralhado (hash) do e-mail e códigos embaralhados dos aparelhos.'],
    ['Quem ajuda a manter', (METRICA ? 'Vercel (site e contagem de visitas)' : 'Vercel (site)') + ', Upstash (banco de dados), Stripe e Mercado Pago (pagamento)' + (ANUNCIO ? ', Google AdSense (anúncios)' : '') + ' e o serviço de e-mail. Eles podem guardar dados fora do Brasil. Para a página abrir, a hospedagem recebe o endereço de internet (IP), que também usamos embaralhado, por pouco tempo, para barrar abuso.'],
    ['Por que podemos usar', 'Para cumprir o que você pediu (compra e nuvem), para cumprir a lei e para proteger o jogo contra fraude. ' + (ANUNCIO ? 'O anúncio ajuda a manter os capítulos de graça.' : 'Só isso.')],
    ['Segurança', 'A conexão é cifrada. Só quem confirma o e-mail lê ou troca o save. Nenhum sistema é perfeito: se houver um problema que traga risco a você, avisaremos como a lei manda.'],
    ['Crianças e adolescentes', 'Compra e nuvem são para adultos. Não pedimos nome, idade, foto, voz nem localização de quem joga. Se uma criança informou um e-mail, escreva para nós e apagamos.'],
    ['Os seus direitos', 'A LGPD (Lei 13.709/2018, artigo 18) garante confirmar, ver, corrigir, levar e apagar os seus dados, saber com quem foram divididos e retirar o consentimento. Peça pelo nosso e-mail. Você também pode reclamar à ANPD.'],
    ['Como apagar tudo', 'Nuvem: toque em NUVEM e em APAGAR. Aparelho: NOVO JOGO apaga o progresso daqui, mas não o da nuvem. Para apagar também as opções e as compras deste aparelho, limpe os dados deste site no navegador.'],
    ['Se algo mudar', 'Este texto muda antes, e a data também.'],
    ...duvidas('Este canal é para os responsáveis e cuida também dos pedidos sobre dados.')] },
  termos: { titulo: 'Termos de Uso', partes: [
    ['Quem é o responsável', `${VENDEDOR} Contato: ${CONTATO}`],
    ['O jogo', 'O CroacXpress é um jogo de aventura livre para todos os públicos. Os capítulos 1 e 2 são de graça. Os capítulos 3 a 6 vêm no Passe Completo, uma compra opcional. A loja também vende moedas do jogo, roupas e a opção Sem Anúncios, todas opcionais. Ao continuar, você concorda com estas regras.'],
    ['Crianças e adolescentes', 'Menores de 18 anos jogam com o conhecimento de um responsável. Só um adulto pode comprar ou usar o save na nuvem.'],
    ['A sua licença', 'O Passe e os itens do jogo são uma licença de uso digital, limitada, pessoal e intransferível. Você pode jogar, mas não vira dono do jogo. Moedas, roupas e itens não valem dinheiro e não podem ser vendidos nem trocados fora do jogo.'],
    ['A compra', 'Cada compra é paga uma vez, sem mensalidade e sem caixa-surpresa. O preço aparece antes do pagamento, feito na Stripe ou no Mercado Pago. A entrega é feita assim que o pagamento é confirmado.'],
    ['Moedas e roupas', 'As moedas compradas pagam roupas, casas e móveis, e são entregues uma única vez, no aparelho em que a compra foi concluída. Roupas são só enfeite: não mudam o pulo.'],
    ['Sem Anúncios', 'Quem compra Sem Anúncios ou o Passe Completo não vê anúncio nenhum nos menus, para sempre. A compra Sem Anúncios também libera um cupom.'],
    ['O cupom de 50%', 'É um só por e-mail e vale uma vez, na próxima compra feita com o mesmo e-mail. O valor final nunca fica abaixo de R$ 2,00. Não se acumula com outra promoção. Depois do uso, não haverá outras promoções. O cupom usado não volta. Se a compra Sem Anúncios for devolvida antes do uso, o cupom é cancelado.'],
    ['Até 3 aparelhos', 'O Passe, o Sem Anúncios e cada roupa comprada valem em até 3 aparelhos da mesma pessoa ou família. Em outro aparelho, toque em JÁ COMPREI e use o e-mail da compra. Um aparelho sem uso por 45 dias libera a vaga.'],
    ['O que não pode', 'Vender ou espalhar o acesso, fraudar pagamento, adulterar o jogo ou o save, atacar o site ou copiar o jogo como se fosse seu. Nesses casos o acesso pode ser suspenso, sem reembolso. Quem achar que foi engano pode escrever para nós e pedir revisão.'],
    ['Desistir da compra', 'Pelo artigo 49 do Código de Defesa do Consumidor, você tem 7 dias corridos, contados da compra, para desistir e receber de volta tudo o que pagou, sem precisar explicar o motivo e mesmo que já tenha usado. Escreva para o nosso e-mail. O reembolso revoga os itens e acessos adquiridos naquela transação: capítulos, roupas, Sem Anúncios ou moedas. Se as moedas já foram gastas, a mesma quantia sai do seu saldo. O resto do progresso continua. Cobrança errada ou defeito: escreva a qualquer tempo.'],
    ['Contestação de má-fé', 'Contestar no banco uma compra que você fez e usou, para ficar com o que comprou sem pagar, é fraude e bloqueia o acesso de forma permanente. Contestar uma cobrança que você não reconhece é seu direito.'],
    ['O seu progresso', 'O save automático fica no aparelho e pode se perder se os dados do navegador forem apagados. O save na nuvem é opcional, gratuito e só muda quando você toca em SALVAR.'],
    ['Mudanças no jogo', 'O jogo pode receber melhorias, ter falhas ou ficar fora do ar para manutenção. As atualizações preservam o que você pagou.' + (METRICA ? ' Para decidir o que melhorar, o site conta visitas e minutos jogados sem identificar ninguém, como explica a Política de Privacidade.' : '')],
    ['De quem é', 'O jogo, a história e os personagens pertencem ao autor. Algumas partes usam obras de outras pessoas, com licença: os nomes estão em CRÉDITOS, no menu principal.'],
    ['Os seus direitos', 'Valem as leis do Brasil. Nada nestas regras diminui os direitos que a lei garante a consumidores, crianças e responsáveis. Se houver conflito, vale a lei. Se estas regras mudarem, a data desta página muda junto.'],
    ...duvidas('Dúvidas, compras e reembolso: este canal é para os responsáveis.')] },
};
const LINHA = 9;
/** divide o texto em páginas de até `cabe` linhas; uma parte só é cortada ao meio se não couber numa página inteira */
export function paginar(doc, quebrar, larg, cabe) {
  const pags = [[]]; for (const [t, corpo] of doc.partes) {
    const bloco = [{ s: t, forte: true }, ...quebrar(corpo.toUpperCase(), larg).map((s) => ({ s }))]; let p = pags[pags.length - 1];
    if (p.length && p.length + 1 + bloco.length > cabe) pags.push(p = []); if (p.length) p.push({ s: '' });
    for (const l of bloco) { if (p.length >= cabe) pags.push(p = []); p.push(l); }
  } return pags;
}
/** a tela de leitura: um quadro com páginas; os três botões ficam sempre no mesmo lugar */
export function telaLeitura(qual) {
  const I = window.__idioma, en = I.lang === 'en', doc = en ? textosEmIngles({ VENDEDOR, CONTATO, ANUNCIO })[qual] : TEXTOS[qual];   // em inglês, o documento inteiro já vem escrito: nada dele passa pelo dicionário
  if (en) { I.pronto(doc.titulo); for (const [t, corpo] of doc.partes) { I.pronto(t); I.pronto(corpo.toUpperCase()); } }
  const m = { titulo: doc.titulo, pag: 0, total: 1, itens: [{ rot: 'ANTERIOR', f: () => { m.pag = Math.max(0, m.pag - 1); } }, { rot: 'PRÓXIMA', f: () => { m.pag = Math.min(m.total - 1, m.pag + 1); } }, { rot: 'VOLTAR', acao: 'voltar' }] };
  m.desenha = ({ g, P, T, ret, botao, itens, W, H, M, sobe }) => {
    const pw = Math.min(W - 20 - M.e - M.d, 340), ph = Math.min(H - 24 - M.b, 196), x = Math.round((W - pw) / 2), y = Math.max(11, Math.round((H - ph) / 2) + 3) + sobe, hb = 22, yb = y + ph - hb - 7;
    P.cartao(g, x, y, pw, ph, doc.titulo);
    const pags = paginar(doc, P.quebrar, pw - 26, Math.floor((yb - 5 - (y + 19)) / LINHA)); m.total = pags.length; m.pag = Math.min(m.pag, m.total - 1);
    pags[m.pag].forEach((l, i) => T(l.s, x + 13, y + 19 + i * LINHA, l.forte ? 10 : 7));
    const wb = Math.floor((pw - 26 - 12) / 3), por = [m.pag > 0, m.pag < m.total - 1, true];
    m.itens.forEach((it, i) => { const bx = x + 13 + i * (wb + 6); botao(bx, yb, wb, hb, it.rot, !por[i] ? 5 : i === 2 ? 9 : 6); if (por[i]) itens.push({ x: bx, y: yb, w: wb, h: hb, i }); });
    const s = `${m.pag + 1}/${m.total} · ${en ? DATA_EN : DATA}`; I.pronto(s); T(s, x + pw - 9 - P.medir(s), y + 5, 13);
  };
  return m;
}
