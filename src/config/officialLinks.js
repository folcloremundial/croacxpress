// Endereços oficiais mostrados na tela do Carteiro Bravo (src/security/telaTrava.js). Só https. Vazio = o botão aparece como "EM BREVE".
export const LINKS = {
  apoio: '',      // página de apoio ao criador
  tutorial: '',   // vídeo tutorial
  canais: [['YOUTUBE', ''], ['INSTAGRAM', ''], ['TIKTOK', '']],
};
// Aviso automático quando a trava dispara. Vazio = não manda nada. Ao preencher, libere também o domínio dele em connect-src (vercel.json),
// e lembre: tudo que está aqui viaja com o jogo, então qualquer pessoa consegue ler este endereço. Use um que só receba avisos.
export const ALERTA_WEBHOOK = '';
// Onde o jogo pode morar. Domínio novo (loja, endereço próprio) entra aqui ANTES de publicar, senão ele se tranca sozinho.
export const OFICIAL = 'https://croacxpress.com.br';
export const DOMINIOS = [/^((www|jogar)\.)?croacxpress\.com\.br$/, /^sapo-jogo\.vercel\.app$/, /^sapo-jogo-[a-z0-9-]+-jarvis-a6fd\.vercel\.app$/, /^localhost$/, /^127\.0\.0\.1$/, /(^|\.)app\.github\.dev$/, /(^|\.)itch\.io$/,
  // O itch.io entrega jogos HTML5 também por estes hosts de CDN/iframe.
  /(^|\.)itch\.zone$/, /(^|\.)hwcdn\.net$/,
  // só no pacote dos portais (construir.mjs --portal): Game Jolt e Newgrounds servem o jogo de um domínio próprio
  ...(typeof __PORTAL__ !== 'undefined' && __PORTAL__ ? [/(^|\.)gamejolt\.(net|com)$/, /(^|\.)ungrounded\.net$/] : [])];
