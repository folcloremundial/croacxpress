// Compras na revisão automática: roda o teste de ponta a ponta da Loja do Brejo (tools/sapo/testar-pagamentos.mjs) e
// escreve um resumo. Stripe e Mercado Pago são de mentira e o caderno é um Redis de verdade, então nada é cobrado e não
// precisa de chave nenhuma: confere preço, compra aberta, aviso do pagamento entregando as moedas uma vez só, cupom,
// devolução e o jogo pronto (dist) comprando de verdade. Precisa do dist construído com STRIPE_SECRET_KEY=sk_test_de_mentira.
//   node tools/sapo/ci-compras.mjs [relatório.md]
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
const [RELATORIO] = process.argv.slice(2), t0 = Date.now(), aqui = new URL('.', import.meta.url).pathname;
const filho = spawn(process.execPath, [`${aqui}testar-pagamentos.mjs`, 'api,jogo'], { env: { ...process.env, STRIPE_SECRET_KEY: 'sk_test_de_mentira' }, stdio: ['ignore', 'pipe', 'pipe'] });
let saida = ''; filho.stdout.on('data', (d) => { saida += d; process.stdout.write(d); }); filho.stderr.on('data', (d) => { saida += d; process.stderr.write(d); });
const codigo = await new Promise((r) => filho.on('close', r));
const linhas = saida.split('\n'), oks = linhas.filter((l) => /^ok\s/.test(l)).length, ruins = linhas.filter((l) => /^FALHOU\s/.test(l)).map((l) => l.replace(/^FALHOU\s+/, '').trim());
const quebrou = codigo !== 0 && !ruins.length, seg = ((Date.now() - t0) / 1000).toFixed(0), problemas = ruins.length + (quebrou ? 1 : 0);
console.log(problemas ? `${problemas} PROBLEMA(S)` : `TUDO CERTO (${oks} conferências, ${seg} s)`);
if (RELATORIO) await writeFile(RELATORIO, [`### Compras (Stripe e Mercado Pago simulados, sem cobrar nada): ${problemas ? `❌ ${problemas} problema(s)` : `✅ ${oks} conferências ok`}`, '',
  ...(ruins.length ? ruins.slice(0, 15).map((r) => `- ❌ ${r.replace(/\|/g, '/').slice(0, 250)}`) : []),
  ...(quebrou ? [`- ❌ O teste parou no meio: ${linhas.filter(Boolean).slice(-3).join(' / ').replace(/\|/g, '/').slice(0, 300)}`] : []),
  ...(!problemas ? ['- ✅ Preços, compra aberta, moedas entregues uma vez só pelo aviso do pagamento, cupom de uso único, devolução, roupa em até 3 aparelhos e o jogo pronto comprando de ponta a ponta.'] : []),
  '', `Tempo: ${seg} s.`, ''].join('\n'));
process.exit(problemas ? 1 : 0);
