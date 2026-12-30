// Junta os relatórios da revisão automática num texto só (comentário do PR ou aviso da vigia diária).
//   node tools/sapo/ci-resumo.mjs <saida.md> <modo: pr|diaria> <link da rodada> [endereço das imagens de diferença] -- arquivo.md=resultado ...
// resultado: success | failure | skipped (o outcome do passo no GitHub Actions)
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const a = process.argv.slice(2), i = a.indexOf('--'), [SAIDA, MODO, RODADA, IMAGENS] = a.slice(0, i), partes = a.slice(i + 1).map((s) => s.split('='));
const MARCA = MODO === 'pr' ? '<!-- revisao-croacxpress -->' : '<!-- vigia-diaria-croacxpress -->';
const tudo = partes.every(([, r]) => r === 'success' || r === 'skipped');
const bloco = (arq, r) => {
  let t; try { t = readFileSync(arq, 'utf8').trim(); } catch { return r === 'skipped' ? '' : `<details open><summary><b>${arq.replace(/^revisao-|\.md$/g, '')}: ❌ não chegou a gerar relatório (veja o log da rodada)</b></summary>\n\n</details>`; }
  const [titulo, ...resto] = t.split('\n'), nome = titulo.replace(/^#+\s*/, '');
  const corpo = resto.join('\n').trim().replaceAll('](IMAGENS/', IMAGENS ? `](${IMAGENS}/` : '](');   // prints do inspetor
  return `<details${/❌/.test(nome) ? ' open' : ''}><summary><b>${nome}</b></summary>\n\n${corpo}\n\n</details>`;
};
const L = [MARCA,
  MODO === 'pr' ? `## 🐸 Revisão automática: ${tudo ? '✅ pode seguir para a sua aprovação' : '❌ travou, veja abaixo'}` : `## 🐸 Vigia diária: ${tudo ? '✅ tudo funcionando' : '❌ algo quebrou'}`, '',
  tudo ? (MODO === 'pr' ? 'Tudo passou: o robô jogou, o site abriu, as fotos batem com as aprovadas, o inspetor não achou defeito novo, as compras funcionaram e a segurança não achou nada grave.' : 'O jogo no ar, a loja, os anúncios e o código do main passaram em todas as conferências de hoje.')
    : 'O motivo está na parte marcada com ❌, que já vem aberta. O resto continua valendo.', ''];
for (const [arq, r] of partes) { const b = bloco(arq, r); if (b) L.push(b, ''); }
// fotos que mudaram: antes | agora | diferença, direto no texto
const DIF = 'revisao-fotos/diferencas';
if (IMAGENS && existsSync(DIF)) { const l = readdirSync(DIF).filter((f) => f.endsWith('.png')).sort(); if (l.length) {
  L.push('#### Fotos que mudaram (antes | agora | diferença em vermelho)', '');
  for (const f of l.slice(0, 8)) L.push(`**${f.replace(/\.png$/, '')}**`, '', `![${f}](${IMAGENS}/${encodeURIComponent(f)})`, '');
  if (l.length > 8) L.push(`E mais ${l.length - 8} nos Artifacts da rodada.`, '');
  L.push('Se a mudança foi de propósito, abra Actions → Revisão automática → Run workflow, escolha a branch deste PR e marque "atualizar referências". As fotos novas entram no PR e viram as aprovadas quando você mesclar.', ''); } }
L.push(`Fotos e relatórios completos: [rodada](${RODADA}) (em Artifacts). Relatórios guardados na branch \`revisao-imagens\`, pasta \`relatorios/\` (o Code lê a lista do que falta em \`relatorios/PENDENTES.md\`). Gerado pela revisão automática, sem IA e sem custo.`);
writeFileSync(SAIDA, L.join('\n'));
console.log(tudo ? 'resumo: tudo certo' : 'resumo: com problema');
