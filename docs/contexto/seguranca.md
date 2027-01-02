# Segurança e estabilidade

Ler antes de mexer em limite, trava, cabeçalho, registro de erros, cópia dos saves ou firewall.

## Onde está cada coisa
| O quê | Onde |
|---|---|
| Limite por endereço (`freio`), trava de palpite errado (`barrado`, `errou`), pedido que não se repete (`chaveDoPedido`) | `api/_comum.js` |
| Código por e-mail: 10 minutos, 5 tentativas por código | `api/_nuvem.js`, `usarCodigo` |
| Endereços-armadilha (`/wp-admin`, `/.env`...) | `vercel.json` (`rewrites`) e `api/armadilha.js` |
| Anti-trapaça: as contas (funções puras, servem ao jogo e ao servidor) | `src/security/julgamento.js` |
| Anti-trapaça: degraus, castigo, 90 dias, perdão | `api/_trapaca.js`, `api/_selo.js` (build oficial), `/api/painel?ver=trapacas` |
| Anti-trapaça no aparelho | `src/security/antiCheat.js`, `fisica.js`, `trato.js`; aviso em `telaCroac.js` e `deusSapo.js`; nuvem e quepe em `js/castigo.js` e `js/chapeus.js` |
| Erros do jogo | `js/avisos.js` → `api/_rotas/erro.js` → `/api/painel`, `errosDoJogo` |
| Compra guardada e conferida de novo | `src/passe/passe.js`, `src/loja/recibos.js` |
| Cópia diária dos saves | `.github/workflows/copia-saves.yml`, `tools/sapo/copia-saves.mjs` |
| Site fora do ar | `.github/workflows/no-ar.yml` (abre um aviso em Issues) |

## Regras
- Conferir compra paga nunca é recusado pela armadilha (`{ pagou: true }`): celular divide endereço com muita gente.
- O endereço de internet só é gravado embaralhado e por pouco tempo. O registro de erros não leva e-mail, save nem aparelho.
- Não bloquear país nem VPN.
- Aviso da Stripe e do Mercado Pago: só marca como tratado depois de registrar. Se falhar no meio, a loja manda de novo.
- Mudou a CSP? `ci-seguranca.mjs` compara com o main.

## Anti-trapaça
- Na dúvida, não é trapaça. Só o servidor anota, e só o que é impossível com muita sobra. Lag, celular lento e internet caindo nunca contam.
- 1ª e 2ª vez: aviso do Croac e confisco só do que foi trapaceado. 3ª: castigo na conta, que só sai pelo painel e com a volta ao jogo oficial.
- Jogo que não é o oficial é agravante, nunca prova sozinha. Capítulo pago só conta com duas provas: jogo modificado e nenhuma compra.
- Nunca tirar o que foi comprado com dinheiro. Nenhuma palavra que humilhe, nenhum aviso para os outros.
- O relógio do save pode ser o do amigo (co-op): relógio que voltou não é prova. Vale o teto mais generoso.
- Cada anotação guarda só tipo, data e se o jogo era o oficial, e some em 90 dias.

## Limites
| Onde | Por endereço | Por e-mail |
|---|---|---|
| Pedir código | 4 por minuto, 15 por hora, 40 por dia | 5 por hora, 10 por dia |
| Errar o código | 10 erros: espera 30 minutos | 30 palpites por dia |
| Errar o código de uma sala do co-op | 10 códigos diferentes: espera 30 minutos | |
| Chave do painel | 5 erros: espera 30 minutos | |
| Salvar na nuvem | 40 por minuto | 60 por hora |

Conta medida no teste: um save gasta 4 comandos do banco, e uma sala de co-op gasta 9 mais 2 a cada 3 segundos de espera. O plano grátis do Upstash
tem 500 mil comandos por mês: esse é o teto do jogo, não a velocidade.

## Voltar um save da cópia
1. Actions > Cópia dos saves > rodada do dia > Artifacts: baixar e abrir o zip.
2. Definir `COPIA_SENHA`, `COPIA_URL` e `COPIA_TOKEN` (para restaurar, o token que escreve) no terminal, nunca em arquivo do projeto.
3. `node tools/sapo/copia-saves.mjs restaurar saves-AAAA-MM-DD.croac` mostra o que voltaria. Com `--valendo`, volta.
4. O que já existe no banco não é trocado, a não ser com `--por-cima`.

## Testes
`testar-protecao.mjs` (servidor, cópia e carga), `testar-volta-pagamento.mjs`, `ci-seguranca.mjs`, `testar-pagamentos.mjs`, `testar-antitrapaca.mjs` (servidor) e
`testar-antitrapaca-jogo.mjs` (robô no navegador; partes `degraus`, `nuvem`, `lento`, uma por vez).
