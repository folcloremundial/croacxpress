// Trava dos ajudantes (.claude/agents/): roda antes de cada comando ou edição deles. Saída 2 = recusado, com o motivo.
// É um cinto de segurança contra descuido. Quem garante o resultado é a revisão da sessão principal.
// Ligada em .claude/settings.json. Na sessão principal não faz nada.      teste: node tools/sapo/testar-ajudantes.mjs
import { readFileSync } from 'node:fs';

const recusar = (motivo) => { console.error(`Recusado: ${motivo} Termine o resto e diga isso no relatório para a sessão principal.`); process.exit(2); };
let pedido; try { pedido = JSON.parse(readFileSync(0, 'utf8')); } catch { recusar('não consegui ler o pedido.'); }
const quem = pedido.agent_type; if (!['buscador', 'mecanico', 'programador'].includes(quem)) process.exit(0);
const entrada = pedido.tool_input ?? {}, mecanico = quem === 'mecanico';

// "git -C pasta -c a=b push" também conta
const GIT = /\bgit\b(?:\s+(?:-C\s+(?:"[^"]*"|'[^']*'|\S+)|-c\s+\S+|--?[\w-]+(?:=\S+)?))*\s+(?:push|commit|merge|rebase|reset|cherry-pick|tag|switch|checkout|restore|clean|stash|branch)\b/;
const FORA = /(?:^|[\s;&|(])(?:\S*\/)?(?:gh|vercel|npm\s+publish|npx\s+(?:-\S+\s+)*vercel)(?=\s|$)|api\.(?:github|vercel)\.com/;
if (typeof entrada.command === 'string') {
  if (GIT.test(entrada.command)) recusar('ajudante não faz commit, push, merge nem troca de branch.');
  if (FORA.test(entrada.command)) recusar('ajudante não mexe no GitHub nem na Vercel.');
}

const arquivo = String(entrada.file_path ?? entrada.notebook_path ?? '').replaceAll('\\', '/');
const INTOCAVEL = /(?:^|\/)(?:ads\.txt|js\/anuncio-[^/]*|src\/anuncios\/.*|teste\/referencias\/.*|\.claude\/(?:hooks|agents)\/.*|api\/_(?:catalogo|vip)\.js|src\/config\/(?:passe|loja)\.js)$/;
const DO_OPUS = /(?:^|\/)(?:api\/.*|src\/(?:loja|passe|nuvem|security|parceria|config)\/.*|js\/(?:integridade|salvo|trava)\.js|vercel\.json|\.github\/.*)$/;
if (INTOCAVEL.test(arquivo)) recusar(`${arquivo.split('/').slice(-2).join('/')} só muda pela sessão principal (anúncio, preço, VIP, foto aprovada ou a própria trava).`);
if (mecanico && DO_OPUS.test(arquivo)) recusar('pagamento, segurança, save e co-op não são tarefa do mecânico.');
