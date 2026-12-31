// Lista do que falta corrigir no jogo (achados do inspetor no main), cada um com o print e o prompt pronto para o Code.
//   node tools/sapo/ci-pendentes.mjs <achados.json> <endereço dos prints> <data>  > PENDENTES.md
import { readFileSync } from 'node:fs';
const [arq, URL = '', DIA = ''] = process.argv.slice(2);
let itens = []; try { itens = JSON.parse(readFileSync(arq, 'utf8')).itens; } catch {}
const L = [`# CroacXpress: o que falta corrigir (vigia de ${DIA})`, '',
  'Gerado todo dia pela vigia automática olhando o main, sem IA. Cada item tem um prompt pronto: cole no Claude Code um de cada vez.', ''];
if (!itens.length) L.push('Nada pendente: o inspetor não achou problema no main.');
for (const it of itens) L.push(`## ${it.n}. ${it.titulo}`, '', `- **O que é:** ${it.oque}.`, `- **Onde:** ${it.area}${it.x === undefined ? '' : `, x=${it.x.toFixed(1)}, z=${it.z.toFixed(1)}`}. Código provável: \`${it.onde}\`.`,
  ...(it.arq && URL ? [`- **Print:** ![${it.titulo}](${URL}/${it.arq})`] : []), `- **Código do achado:** \`${it.id}\``, '', '```text', it.prompt, '```', '');
process.stdout.write(L.join('\n') + '\n');
