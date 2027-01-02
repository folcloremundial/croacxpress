// O site do CroacXpress em volta do jogo: Início, Como jogar, História, Personagens, Wiki (wiki.mjs), Novidades, Reclamações, Sugestões, Sobre e
// Fale conosco, mais o topo, o menu e o rodapé, que o Suporte e as páginas legais também usam (construir.mjs).
// O topo fica preso no alto da tela, com o logo, JOGAR AGORA e o botão do menu (um ícone), que abre uma gaveta lateral com todas as páginas (GRUPOS). No computador
// largo, o menu fica aberto ao lado. HTML comum, sem script e sem estilo embutido (a CSP do vercel.json bloquearia).
// Tudo o que está aqui vem do jogo: nomes, capítulos, dicas e falas são os mesmos de js/. Fala nova de morador entra lá primeiro.
// O site fala da experiência de quem joga. Nada sobre como o jogo é feito: ferramentas, motor, formatos, bastidores (tools/sapo/testar-site.mjs confere).
// As imagens (site/img/) são quadros do próprio jogo em WebP sem perda, mostrados em pixel grande. Os .png da mesma pasta são só a prévia nas redes sociais (PREVIA).
import { cp, mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { WIKI, figura, paginasWiki } from './wiki.mjs'; import { icone } from './icones.mjs';

const SITE = 'https://croacxpress.com.br';
/** o endereço só do jogo (JOGO_ENDERECO, construir.mjs). Vazio: o jogo mora no próprio site */
let casa = ''; export const casaDoJogo = (u) => { casa = u; };
export const GRUPOS = [
  ['Jogo', [['inicio', 'Início'], ['guia', 'Como jogar'], ['historia', 'História'], ['personagens', 'Personagens'], ['wiki', 'Wiki'], ['novidades', 'Novidades'], ['sobre', 'Sobre o jogo']]],
  ['Ajuda', [['suporte', 'Suporte'], ['reclamacoes', 'Reclamações'], ['sugestoes', 'Sugestões'], ['contato', 'Fale conosco']]],
  ['Legal', [['termos', 'Termos de Uso'], ['privacidade', 'Privacidade']]],
];
const LEGAIS = [['suporte', 'Suporte'], ['termos', 'Termos de Uso'], ['privacidade', 'Política de Privacidade']];

// a noite da tela de abertura do jogo (estilo.css, #carregando), com as mesmas imagens: o fundo de toda página, atrás dos painéis, que são opacos
const CENARIO = '<div class="cenario" aria-hidden="true"><div class="cn-lua"><div class="cn-clarao"></div><div class="cn-disco"></div></div><div class="cn-nuvem"></div><div class="cn-nuvem cn-nuvem2"></div><div class="cn-margem"></div><div class="cn-margem cn-direita"></div><div class="cn-lumes"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="cn-anda"><div class="cn-pulo"><div class="cn-janela"><div class="cn-tira"></div></div></div></div></div>';
/** o topo de toda página do site. atual: o nome do arquivo sem .html. portal: o pacote dos portais só tem o jogo e as páginas legais */
export function topo(atual, portal = false) {
  const aqui = atual.startsWith('wiki') ? 'wiki' : atual;
  const itens = (l) => `<ul>${l.map(([k, n]) => `<li><a href="${k}.html"${k === aqui ? ` aria-current="${k === atual ? 'page' : 'true'}"` : ''}>${icone(k)}<span>${n}</span></a></li>`).join('')}</ul>`;
  const lista = portal ? itens(LEGAIS) : GRUPOS.map(([g, l], i) => `<div class="prateleira p${i + 1}"><p>${g}</p>${itens(l)}</div>`).join('');
  return `${portal ? '' : '<script src="js/em-pe.js" data-vivo="js/site-vivo.js"></script>\n  '}<a class="pular" href="#conteudo">Pular para o conteúdo</a>
  ${CENARIO}
  <header class="topo">
    <div class="topo-dentro">
      <a class="marca" href="${portal ? 'index.html' : 'inicio.html'}"><img src="assets/abertura-logo.png" width="236" height="84" alt="CroacXpress"></a>
      <a class="botao botao-jogar" href="${portal ? 'index.html' : `${casa}/#jogar`}">Jogar agora</a>
      <details class="gaveta"><summary class="botao botao-menu" aria-label="Menu">${icone('menu', 'fechado')}${icone('fechar', 'aberto')}</summary><nav class="menu" aria-label="Páginas do site">${lista}</nav></details>
    </div>
  </header>
  <i class="salto" aria-hidden="true"></i>
  <nav class="menu lateral" aria-label="Páginas do site">${lista}</nav>`;
}

/** o rodapé de toda página. contato: o e-mail público do suporte (js/legal.js) */
export function rodape(contato, portal = false) {
  const lista = (l) => l.map(([k, nome]) => `<li><a href="${k}.html">${nome}</a></li>`).join('');
  return `<footer class="rodape">
    <div class="rodape-dentro">
      <div class="assina">
        <h2>CroacXpress</h2>
        <p>A aventura do sapo carteiro. Um jogo de Caio, feito com muito amor.</p>
        <p>Contato: <a href="mailto:${contato}">${contato}</a></p>
      </div>
      ${portal ? '' : `<div><h2>Jogo</h2><ul><li><a href="${casa}/#jogar">Jogar</a></li>${lista(GRUPOS[0][1])}</ul></div>`}
      <div><h2>Ajuda</h2><ul>${portal ? lista(LEGAIS) : lista(GRUPOS[1][1])}</ul></div>
      <div><h2>Legal</h2><ul>${portal ? '' : lista(GRUPOS[2][1])}<li><a href="licencas.txt">Créditos e licenças</a></li></ul></div>
    </div>
  </footer>`;
}

/** o <head> comum. desc: até uns 160 caracteres. img: quadro de site/img para a prévia em rede social */
export function cabeca({ k, titulo, desc, img = 'menu', anuncio }) {
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#1d2b53">
  <title>${titulo}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${SITE}/${k}.html">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="CroacXpress">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:title" content="${titulo}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${SITE}/${k}.html">
  <meta property="og:image" content="${SITE}/imagens/${img}.png">
  <link rel="icon" type="image/png" sizes="192x192" href="assets/icon-192.png">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">
  <link rel="stylesheet" href="site.css">
  <link rel="preload" href="fontes/jersey10.woff2" as="font" type="font/woff2" crossorigin>${anuncio?.client && anuncio.slot ? `
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${anuncio.client}" crossorigin="anonymous"></script>` : ''}`;
}

/** um espaço de anúncio do AdSense, com o rótulo que a política permite ("Anúncios") e nada que chame atenção para ele.
    Sem bloco (slot), nada; na prévia da Vercel, uma caixa de teste no lugar, para ver onde ele fica */
const espaco = (a) => a?.client && a.slot ? `<aside class="anuncio" aria-label="Anúncios"><p class="anuncio-rotulo">Anúncios</p><ins class="adsbygoogle" data-ad-client="${a.client}" data-ad-slot="${a.slot}" data-ad-format="auto" data-full-width-responsive="true" data-tag-for-child-directed-treatment="1"></ins></aside>`
  : a?.teste ? '<aside class="anuncio" aria-label="Anúncios"><p class="anuncio-rotulo">Anúncios</p><div class="anuncio-teste">Espaço de anúncio (só na prévia)</div></aside>' : '';
// onde entram os anúncios: no meio (o marcador ANUNCIO no texto) e no fim de cada página de conteúdo. A ajuda e as páginas legais ficam sem
const COM_ANUNCIO = ['inicio', 'sobre', 'historia', 'personagens', 'guia', 'novidades', 'wiki', ...WIKI.map(([k]) => k)], MEIO = '<!--ANUNCIO-->';

const quadro = (img, alt, legenda) => `<figure class="quadro"><img src="imagens/${img}.webp" width="320" height="180" loading="lazy" decoding="async" alt="${alt}">${legenda ? `<figcaption>${legenda}</figcaption>` : ''}</figure>`;
const fala = (quem, texto) => `<blockquote class="fala"><cite>${quem}</cite>${texto}</blockquote>`;
// os apps oficiais: os arquivos moram nos Releases do GitHub e os botões apontam direto para eles. É a versão já lançada, que pode ser anterior à da pasta apps/: a 1.1.0 abre o endereço jogar. e só sai quando ele estiver no ar (apps/LEIA-ME.md)
const APPS = 'https://github.com/folcloremundial/croacxpress/releases/download/apps-v1.0.0', APK = `${APPS}/CroacXpress.apk`, PC = `${APPS}/CroacXpress-Instalador.exe`;
// os quatro desenhos de "Instalar no iPhone": um celular simples, sempre o mesmo, com o que importa em destaque
const CELULAR = (oque, dentro) => `<svg viewBox="0 0 120 120" role="img" aria-label="Desenho: ${oque}" shape-rendering="crispEdges"><rect x="26" y="2" width="68" height="116" fill="#000"/><rect x="24" y="6" width="72" height="108" fill="#000"/><rect x="30" y="10" width="60" height="100" fill="#1d2b53"/><rect x="50" y="5" width="20" height="2" fill="#5f574f"/>${dentro}</svg>`;
const SAPO = (x, y) => `<g transform="translate(${x} ${y})"><path fill="#008751" d="M2 6h20v12H2zM4 18h16v2H4z"/><path fill="#00e436" d="M2 4h6v4H2zM16 4h6v4h-6zM2 8h20v6H2z"/><path fill="#fff1e8" d="M4 4h2v2H4zM18 4h2v2h-2z"/><path fill="#000" d="M5 5h1v2H5zM18 5h1v2h-1zM7 14h10v1H7z"/><path fill="#29adff" d="M6 0h12v3H6z"/><path fill="#ffec27" d="M11 1h2v2h-2z"/></g>`;
const SETA = (x, y, c) => `<path fill="${c}" d="M${x} ${y + 8}h4v2h-2v10h12v-10h-2v-2h4v14h-16zM${x + 7} ${y}h2v16h-2zM${x + 5} ${y + 2}h6v2h-6zM${x + 3} ${y + 4}h3v2h-3zM${x + 10} ${y + 4}h3v2h-3z"/>`;
const JOGO_ABERTO = `<rect x="30" y="10" width="60" height="12" fill="#c2c3c7"/><rect x="36" y="14" width="48" height="4" fill="#fff1e8"/><rect x="30" y="70" width="60" height="40" fill="#008751"/>${SAPO(48, 44)}<rect x="40" y="82" width="40" height="12" fill="#00e436"/><path fill="#1d2b53" d="M56 84l8 4-8 4z"/>`;
const COMPARTILHAR = `<rect x="30" y="86" width="60" height="24" fill="#c2c3c7"/>${SETA(52, 87, '#1d2b53')}<path fill="#ffec27" d="M44 84h32v2H44zM44 110h32v-2H44zM44 84h2v26h-2zM74 84h2v26h-2zM58 62h4v12h4l-6 7-6-7h4z"/>${SAPO(48, 24)}`;
const ADICIONAR = `<rect x="30" y="40" width="60" height="70" fill="#c2c3c7"/><path fill="#fff1e8" d="M34 46h52v12H34zM34 78h52v12H34zM34 94h52v12H34z"/><rect x="34" y="62" width="52" height="12" fill="#ffec27"/><path fill="#83769c" d="M38 51h26v2H38zM38 83h30v2H38zM38 99h22v2H38z"/><path fill="#1d2b53" d="M38 67h32v2H38zM74 63h9v1h-9zM74 72h9v1h-9zM74 63h1v10h-1zM82 63h1v10h-1zM78 65h1v6h-1zM76 67h5v1h-5z"/>${SAPO(48, 14)}`;
const ICONE = `<path fill="#5f574f" d="M36 18h12v12H36zM54 18h12v12H54zM72 18h12v12H72zM36 38h12v12H36zM72 38h12v12H72z"/><rect x="45" y="56" width="30" height="30" fill="#ffec27"/><rect x="47" y="58" width="26" height="26" fill="#1d2b53"/>${SAPO(48, 61)}<path fill="#fff1e8" d="M46 90h28v3H46z"/>`;
// as setas do carrossel (js/site-vivo.js). Sem script elas somem, e o carrossel anda com o dedo ou com a roda
const SETAS = `<div class="setas"><button class="botao botao-claro" type="button" aria-label="Voltar">${icone('esquerda')}</button><button class="botao botao-claro" type="button" aria-label="Avançar">${icone('direita')}</button></div>`;
// uma cena que abre grande. Sem script, o link mostra a própria imagem
const ampliar = (img, legenda, w = 320, h = 180) => `<a class="ampliar" href="imagens/${img}.webp" aria-label="Ampliar: ${legenda}"><img src="imagens/${img}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt=""></a>`;
const chamada = (titulo = 'Pronto para a primeira entrega?', [aonde, rotulo] = ['guia', 'Ver o guia'], texto = 'O CroacXpress abre direto no navegador, no celular ou no computador. Os capítulos 1 e 2 são de graça.') => `<section class="chamada">
        <h2>${titulo}</h2>
        <p>${texto}</p>
        <div class="botoes"><a class="botao botao-jogar" href="${casa}/#jogar">${icone('jogar')}Jogar agora</a><a class="botao botao-claro" href="${aonde}.html">${rotulo}</a></div>
      </section>`;

// ───────────────────────────── as páginas ─────────────────────────────
// o recado pronto: abre o e-mail do aparelho já com o assunto e as perguntas. Quem não tem e-mail no aparelho copia o modelo da página
const recado = (c, assunto, linhas, rotulo) => `<div class="correio"><strong>E-mail oficial</strong><a class="endereco" href="mailto:${c}?subject=${encodeURIComponent(assunto)}&amp;body=${encodeURIComponent(linhas.map((l) => `${l}:`).join('\r\n\r\n'))}">${c}</a>
          <a class="botao botao-claro" href="mailto:${c}?subject=${encodeURIComponent(assunto)}&amp;body=${encodeURIComponent(linhas.map((l) => `${l}:`).join('\r\n\r\n'))}">${rotulo}</a>
          <button class="botao botao-claro copiar" type="button" data-copia="${c}">Copiar endereço</button></div>
        <h2>O que escrever</h2>
        <p>O botão já abre o e-mail com estas perguntas. Se ele não abrir no seu aparelho, copie o endereço e responda a elas.</p>
        <ol class="passos">${linhas.map((l) => `<li>${l}</li>`).join('')}</ol>`;
const ADULTO = '<p class="aviso"><strong>Para os responsáveis.</strong> Se você é criança ou adolescente, peça a um adulto para escrever. Nunca envie senha nem número de cartão.</p>';
const CONTEUDO = {
  inicio: {
    img: 'abre-largo', titulo: 'CroacXpress: o jogo do sapo carteiro', desc: 'CroacXpress é um jogo brasileiro de aventura. Você é um sapo no primeiro dia de trabalho no Correio do Brejo. Jogue grátis no celular ou no computador.',
    abre: () => `<section class="abre">
        <div class="cena"><picture><source media="(min-width: 46rem)" srcset="imagens/abre-largo.webp" width="1160" height="580"><img src="imagens/abre-celular.webp" width="400" height="340" fetchpriority="high" alt="O sapo carteiro numa vitória-régia, à noite, com a bolsa cheia de cartas, olhando para o outro lado da lagoa, com a lua cheia e uma casinha acesa atrás"></picture></div>
        <div class="carta">
          <h1>O primeiro dia do sapo carteiro</h1>
          <p class="lide">A chuva sumiu do vale e a bolsa está cheia de cartas. Alguém precisa entregar.</p>
          <a class="botao botao-jogar grande" href="${casa}/#jogar">${icone('jogar')}Jogar agora</a>
          <a class="botao botao-baixar so-iphone" href="#instalar-iphone">${icone('baixar')}Instalar no iPhone</a>
          <p class="miudo">Abre na hora, no celular ou no computador. Capítulos 1 e 2 de graça.</p>
        </div>
      </section>`,
    corpo: () => `</div>
      <section class="bloco oque">
        ${quadro('treino-chefe', 'O Chefe do Correio de quepe, segurando uma prancheta, na porta do correio', 'O Chefe do Correio, no seu primeiro dia.')}
        <div>
          <h2>Como é o jogo</h2>
          <p>Você é o carteiro novo do Correio do Brejo. O vale secou, as caixas de correio ficam em pedra alta, em árvore e até em cima das nuvens, e o Chefe não aceita carta atrasada.</p>
          <p>Dá para entregar tudo correndo. Ou parar para pescar, cuidar da horta, arrumar a casa e ouvir fofoca de tatu.</p>
          <p><a href="guia.html">Ver os controles e as dicas</a></p>
        </div>
      </section>
      <section class="bloco cinema">
        <h2>Veja o jogo</h2>
        <p>Tudo gravado no próprio jogo.</p>
        <div class="postal trailer"><div class="telinha"><img src="imagens/trailer-capa.webp" width="640" height="360" loading="lazy" decoding="async" alt="O sapo carteiro no meio de um mega pulo, acima do Vale do Brejo"><video width="640" height="360" muted loop playsinline controls preload="none" aria-label="Trailer do CroacXpress: pulo, escalada, pesca, nado, roupas e jogo em dupla"><source src="videos/trailer.webm" type="video/webm"><source src="videos/trailer.mp4" type="video/mp4"></video></div></div>
      </section>
      <section class="bloco mural">
        <h2>Moradores do Brejo</h2>
        <p>São mais de vinte. Arraste para o lado.</p>
        <ul class="carrossel selos" tabindex="0" aria-label="Moradores do Brejo">
          ${[['coruja', 'Dona Coruja', 'Conhece a lenda da primeira chuva.', 'verde'], ['tartaruga', 'Dona Tartaruga', 'Sem pressa e cheia de histórias.', 'laranja'], ['mariposa', 'Vovó Mariposa', 'Procura os óculos que já está usando.', 'rosa'], ['rita', 'Rita Rã', 'A estrela do pântano.', 'amarelo'], ['ladislau', 'Ladislau', 'Ainda não aprendeu a andar para a frente.', 'azul'], ['eco', 'O Eco', 'Responde antes de você falar.', 'lilas'], ['zum', 'Capitão Zum', 'O correio mais apressado da serra.', 'laranja'], ['cegonha', 'Dona Cegonha', 'Cuida do correio das nuvens.', 'azul'], ['preguica', 'Seu Preguiça', 'Responde todas as cartas. Um dia.', 'verde']].map(([id, n, f, cor]) => `<li class="cor-${cor}"><a href="personagens.html"><span class="picote">${figura(`retrato-${id}`, '')}</span><strong>${n}</strong><span>${f}</span></a></li>`).join('\n          ')}
        </ul>
        ${SETAS}
        <p><a class="botao botao-claro" href="personagens.html">Ver todos</a></p>
      </section>
      <section class="bloco">
        <h2>Cenas do jogo</h2>
        <p>Toque numa cena para ver grande.</p>
        <ul class="carrossel postais cenas" tabindex="0" aria-label="Cenas do jogo">
          ${[['vale-panorama', 'O Vale do Brejo visto do alto'], ['movimento-pulo-alto-24', 'Pulo alto na frente do Correio'], ['treino-quintal', 'O quintal do treino'], ['movimento-nadar-24', 'Mergulho entre as vitórias-régias'], ['vale-morador-tartaruga', 'Visita à Dona Tartaruga'], ['bosque-arvores', 'A trilha do Bosque dos Vaga-lumes'], ['vale-casinha', 'Uma casinha do Vale'], ['vale-arvores-da-lagoa', 'A Lagoa do Brejo']].map(([img, n]) => `<li><div class="postal">${ampliar(img, n)}<strong>${n}</strong></div></li>`).join('\n          ')}
        </ul>
        ${SETAS}
      </section>
      <section class="bloco">
        <h2>Os seis capítulos</h2>
        <ol class="carrossel postais" tabindex="0" aria-label="Os seis capítulos">
          ${[['vale-caixa-de-correio', 'O Vale do Brejo', 'Grátis'], ['bosque-luminho', 'O Bosque dos Vaga-lumes', 'Grátis'], ['capitulo-3', 'O Pântano dos Sapos Mudos', 'Passe'], ['capitulo-4', 'A Serra dos Ecos', 'Passe'], ['capitulo-5', 'O Ninho das Nuvens', 'Passe'], ['capitulo-6', 'O Lago Real', 'Passe']].map(([img, n, a], i) => `<li><div class="postal">${ampliar(img, n, ...(i > 3 ? [480, 270] : []))}<a href="historia.html#capitulo-${i + 1}"><strong>${i + 1}. ${n}</strong></a><span class="carimbo${a === 'Grátis' ? ' livre' : ''}">${a}</span></div></li>`).join('\n          ')}
        </ol>
        ${SETAS}
        <p class="miudo">Os capítulos 3 a 6 vêm no Passe Completo, uma compra única e opcional, feita por um adulto.</p>
      </section>
      <section class="bloco" id="instalar">
        <h2>Baixar o jogo</h2>
        <p>Não precisa instalar para jogar: ele abre no navegador. O aplicativo põe o sapo na sua tela e abre direto.</p>
        <div id="instalar-iphone" class="instalar-iphone">
        <h3>Como instalar no iPhone e no iPad</h3>
        <ol class="ilustrados">
          <li>${CELULAR('o jogo aberto no Safari', JOGO_ABERTO)}<div><h4>Abra o jogo no Safari</h4><p>Toque em <a href="${casa}/#jogar">Abrir o jogo</a> e espere a tela inicial aparecer.</p></div></li>
          <li>${CELULAR('o botão Compartilhar, um quadrado com uma seta para cima', COMPARTILHAR)}<div><h4>Toque em Compartilhar</h4><p>É o quadrado com uma seta para cima. Se ele não aparecer, toque antes nos três pontinhos ao lado do endereço.</p></div></li>
          <li>${CELULAR('a opção Adicionar à Tela de Início no menu', ADICIONAR)}<div><h4>Escolha Adicionar à Tela de Início</h4><p>Role o menu para baixo até achar. Se aparecer "Abrir como App da Web", deixe ligado.</p></div></li>
          <li>${CELULAR('o ícone do CroacXpress na tela do iPhone', ICONE)}<div><h4>Toque em Adicionar</h4><p>O ícone do sapo aparece na tela do aparelho e abre o jogo direto, em tela cheia.</p></div></li>
        </ol>
        <p class="aviso"><strong>Já joga no Safari?</strong> O jogo instalado começa do zero. Antes, toque em NUVEM no menu do jogo e guarde o seu progresso. Depois, abra pelo ícone, toque em NUVEM e carregue.</p></div>
        <div class="grade dois fora-iphone">
          <article class="pacote cor-verde"><h3>${icone('android')}Android</h3>
            <a class="botao botao-baixar" href="${APK}">${icone('baixar')}Baixar para Android</a>
            <details class="passo-a-passo"><summary>Como instalar</summary><ol><li>Toque em Baixar para Android e abra o arquivo.</li><li>Se o celular avisar que não pode instalar, toque em Configurações e ligue <strong>Permitir desta fonte</strong>.</li><li>Volte e toque em Instalar. O jogo abre deitado, em tela cheia.</li></ol>
            <p>Precisa do Chrome no aparelho. O progresso é o mesmo de quem já joga no Chrome.</p></details></article>
          <article class="pacote cor-azul"><h3>${icone('pc')}PC com Windows 10 ou 11</h3>
            <a class="botao botao-baixar" href="${PC}">${icone('baixar')}Baixar para PC</a>
            <details class="passo-a-passo"><summary>Como instalar</summary><ol><li>Clique em Baixar para PC e abra o arquivo.</li><li>Se aparecer "O Windows protegeu o computador", clique em <strong>Mais informações</strong> e em <strong>Executar assim mesmo</strong>.</li><li>Siga até o fim. O jogo abre direto, com teclado e mouse.</li></ol>
            <p>O aplicativo do PC começa do zero: para continuar, guarde o progresso na Nuvem e carregue lá.</p></details></article>
        </div>
        <p class="miudo fora-iphone">Os avisos aparecem porque o jogo não vem de uma loja de aplicativos. Baixe só por esta página, com um adulto por perto. No iPhone e no iPad, abra esta página no Safari para instalar.</p>
      </section>
      <section class="bloco">
        <h2>Mais do Brejo</h2>
        <div class="grade dois">
          <a class="envelope cor-rosa" href="novidades.html">${icone('novidades')}<strong>Novidades</strong><span>O que mudou no Brejo nos últimos tempos.</span></a>
          <a class="envelope cor-amarelo" href="wiki.html">${icone('wiki')}<strong>Wiki</strong><span>Roupas, peixes, lugares, pedidos e troféus.</span></a>
          <a class="envelope cor-verde" href="guia.html">${icone('guia')}<strong>Como jogar</strong><span>Controles e dicas para o primeiro dia.</span></a>
          <a class="envelope cor-azul" href="suporte.html">${icone('suporte')}<strong>Suporte</strong><span>Progresso, compras e problemas para abrir.</span></a>
        </div>
      </section>
      <div class="texto">`,
  },

  reclamacoes: {
    titulo: 'Reclamações | CroacXpress', desc: 'Algo deu errado no CroacXpress? Reclame aqui: problema no jogo, compra, reembolso ou dados. Veja o que escrever para a resposta sair mais rápido.',
    selo: 'Ajuda', h1: 'Reclamações',
    corpo: (c) => `<p class="lide">Se algo deu errado, queremos saber. Escreva para o e-mail oficial do jogo.</p>
        ${recado(c, 'Reclamação: CroacXpress', ['O que aconteceu', 'Em que parte do jogo ou do site', 'Qual é o aparelho e o navegador', 'Quando foi', 'Se foi uma compra: a data e o e-mail usado no pagamento'], 'Escrever reclamação')}
        <h2>Resolve mais rápido por aqui</h2>
        <ul>
          <li><strong>Comprei e não apareceu:</strong> toque em Já comprei, na tela de pagamento, e digite o e-mail da compra. Mais em <a href="suporte.html#compras">Suporte, compras</a>.</li>
          <li><strong>Quero o dinheiro de volta:</strong> são 7 dias corridos a partir da compra, sem precisar explicar o motivo. Escreva do e-mail usado na compra.</li>
          <li><strong>O progresso sumiu:</strong> ele fica no navegador em que você jogou. Veja como <a href="suporte.html#progresso">trazer da nuvem</a>.</li>
          <li><strong>Reclamação sobre dados pessoais:</strong> a <a href="privacidade.html">Política de Privacidade</a> lista os seus direitos.</li>
        </ul>
        ${ADULTO}`,
  },

  sugestoes: {
    titulo: 'Sugestões | CroacXpress', desc: 'Tem uma ideia para o CroacXpress? Um morador, uma roupa, um lugar ou uma melhoria: mande para o Correio do Brejo.',
    selo: 'Ajuda', h1: 'Sugestões',
    corpo: (c) => `<p class="lide">Um morador novo, uma roupa, um lugar, um botão que atrapalha. Toda ideia cabe na caixa de correio.</p>
        ${recado(c, 'Sugestão: CroacXpress', ['A minha ideia', 'Em que parte do jogo ela entra', 'Por que ela deixaria o jogo melhor'], 'Escrever sugestão')}
        <h2>Bom saber</h2>
        <ul>
          <li>Lemos todas, mas nem toda ideia entra no jogo.</li>
          <li>Conte a ideia com as suas palavras. Não precisa mandar desenho nem arquivo.</li>
          <li>Achou erro de escrita no jogo, no site ou na <a href="wiki.html">wiki</a>? Também serve.</li>
          <li>O que chegou de novo fica nas <a href="novidades.html">Novidades</a>.</li>
        </ul>
        ${ADULTO}`,
  },

  sobre: {
    titulo: 'Sobre o CroacXpress: o jogo do sapo carteiro',
    desc: 'Conheça o CroacXpress, um jogo brasileiro de aventura em 3D no navegador: quem faz, onde jogar e como o jogo se mantém.',
    selo: 'Sobre o jogo', h1: 'Um sapo, uma bolsa de cartas e um vale inteiro esperando',
    corpo: (c) => `<p class="lide">CroacXpress é um jogo de aventura que abre direto no navegador, sem instalar nada. Você é o Carteiro, um sapo no primeiro dia de trabalho no Correio do Brejo, e as cartas precisam chegar, mesmo quando a caixa de correio fica no alto de uma pedra, dentro de um bosque escuro ou acima das nuvens.</p>
      </div>
      <div class="lado destaque">
        ${quadro('menu', 'Tela inicial do CroacXpress: o sapo carteiro numa vitória-régia ao entardecer, com a caixa de correio e o logo do jogo', 'A tela inicial do jogo, ao entardecer no brejo.')}
        <div>
          <h2>Quem faz</h2>
          <p>O CroacXpress é um jogo independente brasileiro. Nos créditos do próprio jogo está escrito: <strong>um jogo de Caio, feito com muito amor</strong>. As músicas e os sons foram feitos para o jogo, e cada morador tem a sua própria voz.</p>
          <p>O jogo existe em português e em inglês. O botão de idioma fica no menu principal.</p>
        </div>
      </div>
      ${MEIO}
      <div class="texto">
        <h2>Um vale que reage a você</h2>
        <p>Quando a chuva volta para uma parte do Vale do Brejo, a água enche os buracos, desce o riacho e o capim fica verde de novo. Bolotas, pedrinhas e folhas rolam, boiam e são levadas pela correnteza.</p>
        <p>O dia vira noite, os moradores têm rotina e manias, e quase tudo responde ao coaxo do sapo. As imagens deste site são cenas do próprio jogo, sem retoque.</p>
      </div>
      <div class="grade">
        <article class="cartao cor-verde"><span class="etiqueta">Jogo</span><h3>Seis capítulos</h3><p>Do Vale do Brejo ao Lago Real, passando por bosque, pântano, serra e nuvens. Veja a <a href="historia.html">história completa</a>.</p></article>
        <article class="cartao cor-azul"><span class="etiqueta">Onde jogar</span><h3>Celular e computador</h3><p>Abre no navegador, com o celular deitado ou no computador, e também em <a href="inicio.html#instalar">aplicativo para Android e PC</a>. Depois da primeira vez, funciona sem internet.</p></article>
        <article class="cartao cor-rosa"><span class="etiqueta">Para todos</span><h3>Livre para todos os públicos</h3><p>O jogo não pede nome, idade nem localização de quem joga. O progresso fica guardado no próprio aparelho.</p></article>
      </div>
      <div class="texto">
        <h2>Como o jogo se mantém</h2>
        <p>Os capítulos 1 e 2 são de graça. Os capítulos 3 a 6 vêm no Passe Completo, uma compra única e opcional, feita por um adulto: toda compra passa antes por uma pergunta feita para adultos. Quando há anúncios, eles aparecem só em telas paradas, como a pausa e as opções, e nunca no meio da aventura.</p>
        <p>Os detalhes estão nos <a href="termos.html">Termos de Uso</a> e na <a href="privacidade.html">Política de Privacidade</a>. Dúvidas, ideias e problemas chegam pelo <a href="contato.html">Fale conosco</a> ou pelo e-mail <a href="mailto:${c}">${c}</a>.</p>
        ${chamada()}`,
  },

  historia: {
    titulo: 'A história do CroacXpress: o Vale do Brejo e os seis capítulos',
    desc: 'A chuva sumiu do Vale do Brejo e só o carteiro novo pode trazê-la de volta. Conheça a lenda do Deus Sapo e os seis capítulos do CroacXpress.',
    selo: 'História', h1: 'A chuva sumiu do Vale do Brejo',
    corpo: () => `<p class="lide">É o primeiro dia do carteiro novo no Correio do Brejo, e o vale está seco. Entre uma entrega e outra, os moradores contam a seca, e a Dona Coruja conta uma lenda antiga: a do Deus Sapo, que trouxe a primeira chuva.</p>
      </div>
      <div class="lado">
        ${quadro('vale-panorama', 'O Vale do Brejo visto do alto: trilhas de terra, árvores, pedras e o riacho ao fundo', 'O Vale do Brejo, do alto do morro.')}
        <div>
          <h2>A lenda do Deus Sapo</h2>
          <p>O Deus Sapo dorme numa estátua de pedra no alto das montanhas. Para acordá-lo, o carteiro precisa subir e convocá-lo. Ele pede três coisas: as gotas escondidas pelo vale, os vaga-lumes do bosque e o coral dos grilos. Quando tudo chega, a chuva volta e a água corre de novo.</p>
          ${fala('Uma carta antiga', '"ELE TROUXE A CHUVA. EU LEVEI A NOTÍCIA. FOI ASSIM QUE O CORREIO NASCEU."')}
        </div>
      </div>
      ${MEIO}
      <div class="texto">
        <p>Daí em diante, cada carta leva o sapo um pouco mais longe. Ele recolhe os selos do carteiro em cada lugar e descobre por que, no reino do brejo, nunca pode faltar carteiro.</p>
        <h2>Os seis capítulos</h2>
        <p>Cada capítulo abre com um cartão, um subtítulo e uma dica, como uma carta. Estes são os de verdade, do jeito que aparecem no jogo.</p>
      </div>
      <ol class="grade diario">
        <li id="capitulo-1" class="cartao cor-verde">${quadro('vale-correio', 'Trilha do Vale do Brejo com capim alto, pedras e árvores')}<h3><span class="numero">1</span>O Vale do Brejo</h3><p>O primeiro dia de trabalho. Casinhas, horta, lagoa e as primeiras caixas de correio. É aqui que a seca começa e onde a chuva volta primeiro.</p>${fala('Dica do capítulo', 'SIGA A LUZ AMARELA ATÉ CADA CAIXA DE CORREIO')}<p><span class="etiqueta">Grátis</span></p></li>
        <li id="capitulo-2" class="cartao cor-azul">${quadro('bosque-arvores', 'O Bosque dos Vaga-lumes à noite, com cogumelos, troncos e uma trilha de tábuas')}<h3><span class="numero">2</span>O Bosque dos Vaga-lumes</h3><p>Árvores gigantes, trilhas de tábuas e moradores que vivem lá no alto. O sapo aprende a subir com as ventosas.</p>${fala('Dica do capítulo', 'SUBA NAS ÁRVORES GIGANTES COM AS VENTOSAS')}<p><span class="etiqueta">Grátis</span></p></li>
        <li id="capitulo-3" class="cartao cor-lilas">${quadro('capitulo-3', 'O Pântano dos Sapos Mudos coberto de neblina, com o caranguejo Ladislau na barraca')}<h3><span class="numero">3</span>O Pântano dos Sapos Mudos</h3><p>Uma neblina cobriu o pântano e os sapos de lá perderam a voz. O coaxo do carteiro abre caminho, e os troncos descem o canal com quem tiver coragem.</p>${fala('Dica do capítulo', 'TOQUE NA NOTA: O COAXO ABRE A NEBLINA')}<p><span class="etiqueta">Passe Completo</span></p></li>
        <li id="capitulo-4" class="cartao cor-laranja">${quadro('capitulo-4', 'A trilha da Serra dos Ecos entre pedras e capim')}<h3><span class="numero">4</span>A Serra dos Ecos</h3><p>Subidas, cachoeiras, corridas e entregas frágeis, urgentes e aéreas. Na nascente mora o Eco, que tem o costume de responder antes da hora.</p>${fala('A cachoeira que respondia antes', 'ESCUTAR TAMBÉM É RESPONDER')}<p><span class="etiqueta">Passe Completo</span></p></li>
        <li id="capitulo-5" class="cartao cor-rosa">${quadro('capitulo-5', 'O deck de madeira do Ninho das Nuvens, com ilhas ao fundo')}<h3><span class="numero">5</span>O Ninho das Nuvens</h3><p>Um correio acima das nuvens, varais, redemoinhos e uma folha de embaúba para planar. A pergunta do capítulo é simples: quem recebe lá em cima?</p>${fala('Quem recebe lá em cima?', 'O QUE O VENTO LEVA, ALGUÉM RECEBE')}<p><span class="etiqueta">Passe Completo</span></p></li>
        <li id="capitulo-6" class="cartao cor-amarelo">${quadro('capitulo-6', 'O cais redondo do Lago Real ao entardecer')}<h3><span class="numero">6</span>O Lago Real</h3><p>As cartas reais, o portão, a torre e o fim da lenda. O último capítulo fica guardado para quem chega até ele.</p>${fala('Dica do capítulo', 'QUEM ENTREGA TAMBÉM CHEGA')}<p><span class="etiqueta">Passe Completo</span></p></li>
      </ol>
      <div class="texto">
        <p>Os capítulos 1 e 2 são de graça. Os capítulos 3 a 6 vêm no Passe Completo, uma compra única e opcional, feita por um adulto. Quer saber quem você vai encontrar pelo caminho? Veja os <a href="personagens.html">personagens</a>.</p>
        ${chamada('Comece pelo Vale do Brejo')}`,
  },

  personagens: {
    titulo: 'Personagens do CroacXpress: os moradores do Brejo',
    desc: 'Chefe do Correio, Dona Coruja, Luminho, Rita Rã, o Eco e muitos outros: conheça os moradores do CroacXpress, com falas tiradas do jogo.',
    selo: 'Personagens', h1: 'Quem espera carta no Brejo',
    corpo: () => `<p class="lide">Cada morador tem a sua casa, a sua voz e os seus pedidos estranhos. As falas abaixo são do jogo, do jeito que aparecem nos balões.</p>
        <h2>O Carteiro</h2>
        <p>Você. Um sapo no primeiro dia de trabalho, com uma bolsa de cartas e muita disposição para pular. Ele anda aos pulinhos, nada, gruda em pedras e árvores com as ventosas, pega insetos com a língua e coaxa para acordar o que está dormindo. Pelo caminho ganha chapéus e roupas, da capa de chuva amarela à roupa de alpinista.</p>
        ${quadro('movimento-andar-12', 'O sapo carteiro no capim alto do Vale, ao lado de uma placa', 'O Carteiro no primeiro dia de trabalho.')}
      </div>
      <h2>Capítulo 1: o Vale do Brejo</h2>
      <div class="grade">
        <article class="cartao cor-verde">${quadro('treino-chefe', 'O Chefe do Correio de quepe, segurando uma prancheta, na porta do correio')}<h3>Chefe do Correio</h3><p>O chefe do carteiro novo, lá no Correio do Brejo.</p>${fala('Chefe do Correio', 'ESTÁ CHOVENDO CARTA! ...DESTA VEZ EU APROVO!')}</article>
        <article class="cartao cor-verde">${quadro('vale-morador-coruja', 'A Dona Coruja, de óculos redondos, no meio do capim do Vale')}<h3>Dona Coruja</h3><p>A que sabe contar. Foi ela quem contou ao carteiro a lenda do Deus Sapo.</p>${fala('Dona Coruja', 'EU OUÇO UM INSETO A CEM METROS. IMAGINA A SUA BARRIGA.')}</article>
        <article class="cartao cor-verde">${quadro('vale-morador-tartaruga', 'A Dona Tartaruga, de casco verde e flor na cabeça')}<h3>Dona Tartaruga</h3><p>Sem pressa nenhuma, e com muita história para contar.</p>${fala('Dona Tartaruga', 'QUANDO EU ERA MOÇA O REI ERA OUTRO. DEMORA PRA TROCAR.')}</article>
        <article class="cartao cor-verde">${quadro('vale-morador-tatu', 'O Seu Tatu andando perto da casa dele')}<h3>Seu Tatu</h3><p>Já nasceu de armadura e entende de túnel como ninguém.</p>${fala('Seu Tatu', 'ESSE RONCO É SUA BARRIGA? PENSEI QUE FOSSE UM TÚNEL CAINDO.')}</article>
        <article class="cartao cor-verde com-retrato">${figura('retrato-grilo', 'Os Grilos')}<h3>Os Grilos</h3><p>A banda do Vale. Tudo vira música, até a barriga roncando.</p>${fala('Os Grilos', 'CRI! UM REI! VAMOS TOCAR A MARCHA REAL! UM, DOIS, CRI!')}</article>
        <article class="cartao cor-verde"><h3>Dona Lesma</h3><p>Generosa, carinhosa e sempre com alguma folha começada.</p>${fala('Dona Lesma', 'TÁ COM FOME, QUERIDO? TENHO ALFACE. METADE DE UMA. EU JÁ COMECEI.')}</article>
      </div>
      <h2>Capítulo 2: o Bosque dos Vaga-lumes</h2>
      <div class="grade">
        <article class="cartao cor-azul">${quadro('bosque-luminho', 'O Luminho, de antenas e olhos grandes, diante de um pote de vidro no bosque escuro')}<h3>Luminho</h3><p>Um morador do bosque que às vezes se confunde com a própria luz.</p>${fala('Luminho', 'A MINHA BRILHA! AH, NÃO. SOU EU.')}</article>
        <article class="cartao cor-azul com-retrato">${figura('retrato-mariposa', 'Vovó Mariposa')}<h3>Vovó Mariposa</h3><p>Tricota, recebe carta com alegria e procura os óculos que já está usando.</p>${fala('Vovó Mariposa', 'UMA CARTA? PRA MIM? DEIXA EU PEGAR MEUS ÓCULOS... AH, JÁ ESTOU DE ÓCULOS.')}</article>
        <article class="cartao cor-azul com-retrato">${figura('retrato-aranha', 'Dona Aranha')}<h3>Dona Aranha</h3><p>Mora lá no alto e acha o correio de primeira.</p>${fala('Dona Aranha', 'OITO PATAS E AINDA FALTA MÃO PARA TANTA CARTA!')}</article>
        <article class="cartao cor-azul com-retrato">${figura('retrato-preguica', 'Seu Preguiça')}<h3>Seu Preguiça</h3><p>Responde todas as cartas. Um dia.</p>${fala('Seu Preguiça', '...DIGA A ELE... QUE EU RESPONDO... AMANHÃ.')}</article>
        <article class="cartao cor-azul"><h3>Faísca</h3><p>Sempre atrasado, sempre com pressa.</p>${fala('Faísca', 'ESTOU ATRASADO! ATRASADÍSSIMO! TENHO QUE ACENDER ÀS SETE!')}</article>
      </div>
      ${MEIO}
      <h2>Capítulo 3: o Pântano dos Sapos Mudos</h2>
      <div class="grade">
        <article class="cartao cor-lilas com-retrato">${figura('retrato-cururu', 'Tio Cururu')}<h3>Tio Cururu</h3><p>Um sapo do pântano que conhece o caminho para a serra.</p>${fala('Tio Cururu', 'A TRILHA DA SERRA COMEÇA ATRÁS DA MINHA CASA. LEVE CASACO. LÁ ATÉ O ECO TEM PRESSA.')}</article>
        <article class="cartao cor-lilas com-retrato">${figura('retrato-rita', 'Rita Rã')}<h3>Rita Rã</h3><p>A estrela do pântano, morrendo de saudade da própria voz.</p>${fala('Rita Rã', 'LÁ-LÁ-LÁÁÁ! ...AI, QUE SAUDADE QUE EU ESTAVA DE MIM.')}</article>
        <article class="cartao cor-lilas com-retrato">${figura('retrato-maestro', 'Maestro Boi')}<h3>Maestro Boi</h3><p>O maestro do pântano, com um segredo sobre a nota mais comprida do mundo.</p>${fala('Maestro Boi', 'A CULPA FOI MINHA. EU QUIS A NOTA MAIS COMPRIDA DO MUNDO.')}</article>
        <article class="cartao cor-lilas com-retrato">${figura('retrato-pim', 'Pim')}<h3>Pim</h3><p>Pequeno, tímido e mais importante do que parece.</p>${fala('Pim', 'MINHA VOZ É PEQUENA.')}</article>
        <article class="cartao cor-lilas com-retrato">${figura('retrato-ladislau', 'Ladislau')}<h3>Ladislau</h3><p>Um caranguejo que recebe cartas da prima do mangue.</p>${fala('Ladislau', 'É DA MINHA PRIMA, LÁ DO MANGUE. ELA PERGUNTA SE EU JÁ APRENDI A ANDAR PRA FRENTE.')}</article>
        <article class="cartao cor-lilas com-retrato">${figura('retrato-jaca', 'Seu Jaca')}<h3>Seu Jaca</h3><p>Quieto, fala baixinho e nunca tinha recebido uma carta.</p>${fala('Seu Jaca', '(UMA CARTA... PARA MIM?... EU NUNCA TINHA RECEBIDO UMA...)')}</article>
      </div>
      <h2>Capítulo 4: a Serra dos Ecos</h2>
      <div class="grade">
        <article class="cartao cor-laranja com-retrato">${figura('retrato-eco', 'O Eco')}<h3>O Eco</h3><p>Mora na nascente e responde antes de você terminar de falar.</p>${fala('O Eco', 'ELE FALOU PRIMEIRO? ELE NUNCA FALA PRIMEIRO! ...OI! OI! OI!')}</article>
        <article class="cartao cor-laranja com-retrato">${figura('retrato-nina', 'Nina')}<h3>Nina</h3><p>Conhece bem o Eco e o jeito dele.</p>${fala('Nina', 'ELE MORA NA NASCENTE. RESPONDE ANTES PORQUE TEM MEDO DE A CONVERSA ACABAR SEM ELE.')}</article>
        <article class="cartao cor-laranja com-retrato">${figura('retrato-lala', 'Lalá')}<h3>Lalá</h3><p>Corredora da serra, rápida e sem paciência para esperar a bandeira.</p>${fala('Lalá', 'A CARTA CHEGOU ANTES DA BANDEIRA! VALE!')}</article>
        <article class="cartao cor-laranja com-retrato">${figura('retrato-zum', 'Capitão Zum')}<h3>Capitão Zum</h3><p>Do Expresso Andorinhão, o correio mais apressado da serra.</p>${fala('Capitão Zum', 'ALTO LÁ! EXPRESSO ANDORINHÃO. ENTREGA TÃO RÁPIDA QUE NEM EXISTE CARTA AINDA.')}</article>
        <article class="cartao cor-laranja com-retrato">${figura('retrato-alva', 'Dona Alva')}<h3>Dona Alva</h3><p>Leva muito a sério o trabalho de esperar.</p>${fala('Dona Alva', 'SHHH. ESTOU PARADA DESDE CEDO. É TRABALHO.')}</article>
        <article class="cartao cor-laranja com-retrato">${figura('retrato-bento', 'Seu Bento')}<h3>Seu Bento</h3><p>Vive confundindo as vozes da serra.</p>${fala('Seu Bento', 'PARABÉNS! AH, É O SENHOR. ACHEI QUE ERA A PAREDE.')}</article>
      </div>
      <h2>Capítulo 5: o Ninho das Nuvens</h2>
      <div class="grade">
        <article class="cartao cor-rosa com-retrato">${figura('retrato-cegonha', 'Dona Cegonha')}<h3>Dona Cegonha</h3><p>Cuida do correio das nuvens e carimba a carta de todo mundo.</p>${fala('Dona Cegonha', 'NENHUMA É MINHA! EU CARIMBEI O CORREIO DE TODO MUNDO!')}</article>
        <article class="cartao cor-rosa com-retrato">${figura('retrato-urbano', 'Seu Urbano')}<h3>Seu Urbano</h3><p>Ensina o carteiro a planar entre as ilhas de nuvem.</p>${fala('Seu Urbano', 'POUSE NO VARAL. DEPOIS, NO REDEMOINHO. DEVAGAR É UM JEITO DE CHEGAR.')}</article>
      </div>
      <div class="texto">
        <p>Quem mora no Lago Real fica de surpresa para quem chega lá. Sabe como achar cada um? O <a href="guia.html">guia</a> tem as dicas.</p>
        ${chamada('Vá conhecer cada um')}`,
  },

  guia: {
    titulo: 'Guia do CroacXpress: controles, dicas e tudo o que o sapo faz',
    desc: 'Como jogar CroacXpress no celular e no computador: controles, mega pulo, ventosas, língua, coaxo, nado, cartas do dia, casa, horta e jogar sem internet.',
    selo: 'Como jogar', h1: 'Guia do carteiro',
    corpo: () => `<p class="lide">Tudo o que você precisa para o primeiro dia de trabalho: os controles, o que o sapo sabe fazer e as dicas que o próprio jogo dá.</p>
        <h2>Controles</h2>
        <table class="controles teclas">
          <thead><tr><th scope="col">Ação</th><th scope="col">No celular</th><th scope="col">No computador</th></tr></thead>
          <tbody>
            <tr><th scope="row">Andar</th><td>Arraste o dedo no lado esquerdo da tela. Perto do centro o sapo dá pulinhos curtos; mais longe, ele acelera.</td><td><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> ou as setas</td></tr>
            <tr><th scope="row">Olhar em volta</th><td>Arraste o dedo no lado direito da tela.</td><td>Arraste o mouse, ou use <kbd>Q</kbd> (esquerda) e <kbd>E</kbd> (direita)</td></tr>
            <tr><th scope="row">Pular</th><td>Toque na seta. Segure e solte para o mega pulo.</td><td><kbd>Espaço</kbd>. Segure para carregar o mega pulo.</td></tr>
            <tr><th scope="row">Comer</th><td>Toque no botão do inseto para usar a língua.</td><td><kbd>F</kbd></td></tr>
            <tr><th scope="row">Coaxar</th><td>Toque na nota musical.</td><td><kbd>C</kbd></td></tr>
            <tr><th scope="row">Conversar e usar</th><td>Toque na caixa de fala ou no balão do que está perto.</td><td><kbd>Enter</kbd></td></tr>
            <tr><th scope="row">Pausa e menus</th><td>Toque no botão de pausa e nas opções.</td><td><kbd>Esc</kbd> ou <kbd>P</kbd> pausa; setas e <kbd>Enter</kbd> escolhem</td></tr>
          </tbody>
        </table>
      </div>
      <h2>O que o sapo sabe fazer</h2>
      <div class="grade">
        <article class="cartao cor-amarelo">${quadro('movimento-pulo-alto-24', 'O sapo carteiro no ar, no meio de um pulo alto no Vale')}<h3>Mega pulo</h3><p>Segure o pulo para carregar e solte para subir alto. Ele gasta fôlego, a barra azul. Ficou sem fôlego? Pare no chão por um instante e a barra enche de novo.</p></article>
        <article class="cartao cor-verde">${quadro('vale-arvores-da-lagoa', 'Árvores na beira da lagoa do Vale do Brejo')}<h3>Ventosas</h3><p>Encoste numa pedra alta e pule de novo: o sapo gruda e salta para a pedra da frente. As ventosas também servem para subir em árvores, e de cima é mais fácil achar atalhos e cartas perdidas.</p></article>
        <article class="cartao cor-azul">${quadro('movimento-nadar-24', 'O sapo nadando na lagoa entre vitórias-régias')}<h3>Nadar</h3><p>Na água, o mesmo controle de andar faz o sapo nadar. Dá para pousar nas vitórias-régias e seguir pulando de folha em folha.</p></article>
        <article class="cartao cor-vermelho"><h3>Língua</h3><p>Toque no botão do inseto para pegar insetos com a língua. A barra verde mostra a fome.</p></article>
        <article class="cartao cor-rosa"><h3>Coaxo</h3><p>O coaxo acorda coisas e abre os botões de flor. No Pântano dos Sapos Mudos, ele também abre caminho na neblina.</p></article>
        <article class="cartao cor-lilas"><h3>Sopro e planar</h3><p>Mais adiante, o sapo aprende a soprar e, no Ninho das Nuvens, a planar com uma folha de embaúba.</p></article>
      </div>
      ${MEIO}
      <h2>Dicas para o primeiro dia</h2>
      <div class="lado">
        ${quadro('vale-caixa-de-correio', 'Uma caixa de correio vermelha diante de uma casinha redonda no Vale', 'Cada morador tem a sua caixa de correio.')}
        <div>
          <ul>
            <li>A seta amarela na borda da tela aponta para a próxima entrega. Siga a luz amarela até cada caixa de correio.</li>
            <li>Um losango flutua sobre o que dá para usar. Chegando perto, ele vira um balão com o que fazer.</li>
            <li>No Correio tem também as cartas do dia, que rendem moedas, e a venda de peixes.</li>
            <li>Com as moedas, o carteiro compra chapéus, roupas e móveis para a própria casa.</li>
            <li>Se o jogo ficar lento, abra Opções, depois Gráficos, e escolha a qualidade básica.</li>
          </ul>
        </div>
      </div>
      <div class="texto">
        <h2>Além das entregas</h2>
        <p>O Brejo tem muito para fazer entre uma carta e outra: pescar, cuidar da horta, cozinhar, tomar banho de espuma, montar o álbum, decorar a casa com o catálogo da bolsa e trocar de chapéu. O dia vira noite, a chuva vai e volta, e às vezes passam meteoros.</p>
        <h2>Jogar sem internet e aplicativos</h2>
        <p>Abra o jogo uma vez com internet e espere alguns segundos: os capítulos 1 e 2 ficam guardados no aparelho. Com o Passe Completo, os capítulos 3 a 6 também. Os <a href="inicio.html#instalar">aplicativos para Android e PC</a> funcionam do mesmo jeito. Compras e nuvem precisam de internet.</p>
        <h2>Progresso e nuvem</h2>
        <p>O progresso fica no navegador em que você jogou. Um adulto pode confirmar um e-mail e guardar uma cópia na nuvem, sem custo, pelo botão Nuvem do menu principal. Mais respostas na página de <a href="suporte.html">Suporte</a>.</p>
        ${chamada('Hora de pôr a bolsa no ombro', ['personagens', 'Ver os personagens'])}`,
  },

  novidades: {
    titulo: 'Novidades do CroacXpress',
    desc: 'O que há de novo no CroacXpress: capítulos, recursos e mudanças no jogo do sapo carteiro.',
    selo: 'Novidades', h1: 'Novidades do Correio',
    corpo: () => `<p class="lide">O que chegou ao CroacXpress. As próximas novidades do jogo entram aqui.</p>
      </div>
      <ol class="diario">
        <li class="cartao cor-rosa">
          <time datetime="2027-01">Janeiro de 2027</time>
          <h3>O site de cara nova</h3>
          <p>O menu agora abre pelo botão do topo, os moradores viraram selos e a letra dos textos está maior.</p>
        </li>
        <li class="cartao cor-amarelo">
          <time datetime="2026-12">Dezembro de 2026</time>
          <h3>A wiki do Brejo</h3>
          <p>O site ganhou uma <a href="wiki.html">wiki</a> com roupas, peixes, lugares, pedidos e troféus, o retrato de cada <a href="personagens.html">morador</a>, um <a href="suporte.html">Suporte</a> maior e lugar certo para <a href="reclamacoes.html">reclamações</a> e <a href="sugestoes.html">sugestões</a>.</p>
        </li>
        <li class="cartao cor-verde">
          <time datetime="2026-12">Dezembro de 2026</time>
          <h3>A aventura inteira no croacxpress.com.br</h3>
          ${quadro('vale-casinha', 'Uma casa de telhado vermelho no Vale, cercada de horta e flores')}
          <p>Esta é a versão que está no ar:</p>
          <ul>
            <li>Os seis capítulos, do Vale do Brejo ao Lago Real. Os capítulos 1 e 2 são de graça.</li>
            <li>Português e inglês, com o botão de idioma no menu principal.</li>
            <li>Aplicativo para Android e para PC, na página inicial.</li>
            <li>Funciona sem internet depois de aberto uma vez.</li>
            <li>Cópia do progresso na nuvem, confirmada por um adulto, sem custo.</li>
            <li>Casa com móveis, horta, cozinha, pesca, álbum, chapéus e fantasias.</li>
            <li>Opção de gráficos básicos para celulares mais simples.</li>
          </ul>
        </li>
      </ol>
      <div class="texto">
        <p>Encontrou um problema ou tem uma ideia para o jogo? Conte pelo <a href="contato.html">Fale conosco</a>.</p>
        ${chamada()}`,
  },

  ...paginasWiki(MEIO, chamada),

  contato: {
    titulo: 'Fale conosco | CroacXpress',
    desc: 'Fale com o CroacXpress: dúvidas, problemas no jogo, compras, reembolso, pedidos sobre dados e ideias. Escreva para o e-mail oficial do jogo.',
    selo: 'Fale conosco', h1: 'Fale conosco',
    corpo: (c) => `<p class="lide">Dúvida, problema, compra ou uma ideia para o jogo? Escreva para o Correio do Brejo.</p>
        <div class="correio"><strong>E-mail oficial</strong><a class="endereco" href="mailto:${c}">${c}</a>
          <button class="botao botao-claro copiar" type="button" data-copia="${c}">Copiar endereço</button></div>
        <h2>Sobre o que escrever</h2>
        <ul>
          <li><strong>Problemas no jogo:</strong> conte qual é o aparelho, o navegador e o que aconteceu. O modelo está em <a href="reclamacoes.html">Reclamações</a>.</li>
          <li><strong>Compras e reembolso:</strong> escreva pelo mesmo e-mail usado na compra e diga a data. Você tem 7 dias corridos, contados da compra, para desistir e receber tudo de volta.</li>
          <li><strong>Dados e privacidade:</strong> pedidos sobre os dados guardados, como apagar a cópia na nuvem.</li>
          <li><strong>Ideias e recados:</strong> veja <a href="sugestoes.html">Sugestões</a>.</li>
        </ul>
        <h2>Antes de enviar</h2>
        <ul>
          <li>Este canal é para os responsáveis. Se você é criança ou adolescente, peça a um adulto para escrever.</li>
          <li>Nunca envie senha nem número de cartão.</li>
          <li>Muitas respostas já estão na página de <a href="suporte.html">Suporte</a>: progresso que sumiu, compra que não apareceu, jogo lento e jogo sem internet.</li>
        </ul>
        <p>As regras de compra e reembolso estão nos <a href="termos.html">Termos de Uso</a>, e o que é feito com cada dado está na <a href="privacidade.html">Política de Privacidade</a>.</p>
        ${chamada('Enquanto isso, que tal uma entrega?')}`,
  },
};

// as prévias que as redes sociais mostram: continuam em PNG, que todas aceitam
const PREVIA = { historia: 'vale-panorama', personagens: 'vale-morador-coruja', guia: 'movimento-pulo-alto-24' };
const pagina = (k, contato, anuncio) => { const p = CONTEUDO[k], tem = COM_ANUNCIO.includes(k) && espaco(anuncio), corpo = p.corpo(contato).replaceAll(MEIO, tem || ''); return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  ${cabeca({ k, titulo: p.titulo, desc: p.desc, img: PREVIA[k] ?? p.img, anuncio: tem ? anuncio : null })}
</head>
<body class="site${k === 'inicio' ? ' capa' : ''}">
  ${topo(k)}
  <main id="conteudo" class="miolo">
    <div class="cabeca texto">
      ${p.abre?.() ?? `<p class="selo">${p.selo}</p>
      <h1>${p.h1}</h1>`}
      ${corpo}
    </div>
    ${tem || ''}
  </main>
  ${rodape(contato)}${tem && anuncio.client && anuncio.slot ? '\n  <script src="js/anuncio-site.js"></script>' : ''}
</body>
</html>
`; };

/** escreve as páginas, o CSS, os quadros, o robots.txt e o sitemap.xml em dist/ */
export async function montarSite({ de, para, contato, anuncio }) {
  const todas = Object.keys(CONTEUDO), previas = new Set(todas.map((k) => `${PREVIA[k] ?? CONTEUDO[k].img ?? 'menu'}.png`)); for (const k of todas) await writeFile(para(`${k}.html`), pagina(k, contato, anuncio));
  await mkdir(para('imagens'), { recursive: true }); for (const f of await readdir(de('site', 'img'))) if (f.endsWith('.webp') || previas.has(f)) await cp(de('site', 'img', f), para('imagens', f)); await cp(de('site', 'videos'), para('videos'), { recursive: true });
  await writeFile(para('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  const urls = ['', ...todas.map((k) => `${k}.html`), ...LEGAIS.map(([k]) => `${k}.html`)];
  await writeFile(para('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
}
