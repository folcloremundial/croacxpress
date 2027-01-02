# Save: aparelho e nuvem

**Só a sessão principal mexe aqui.** Um save antigo precisa abrir sempre.

## Onde está cada coisa

| Assunto | Arquivos |
|---|---|
| O que é salvo | `salvar()` e `migrarSave()` em `js/main.js` |
| Gravar, ler e assinar no aparelho | `js/integridade.js` (chave `correio-do-brejo-v3` e uma reserva) |
| Ler versões antigas | `js/salvo.js` |
| Cópia extra no aparelho | `js/espelho.js` |
| O que a nuvem aceita | `src/nuvem/formato.js` (`CAMPOS`, `LIMITE` de 64 KB) |
| Nuvem no aparelho | `src/nuvem/nuvem.js`, `src/nuvem/telaNuvem.js` |
| Nuvem no servidor | `api/_rotas/save-nuvem.js`, `api/_nuvem.js` |
| E-mail com o código | `api/_correio.js` |
| Conversa com o Redis ("o caderno") | `api/_registro.js` (`mandar`, `contar`, `nome`) |

## Como a nuvem funciona

- A pessoa digita o e-mail, recebe 6 números e o aparelho ganha uma sessão num cookie que a página não lê.
- O código vale 10 minutos, 5 tentativas, uma vez só e apenas no aparelho que pediu. A sessão vale 180 dias, em até 3 aparelhos.
- O e-mail nunca é guardado aberto: vira um resumo SHA-256.
- Ao salvar, o aparelho diz qual versão viu. Se a nuvem mudou no meio, a resposta é 409 e o jogo pergunta qual manter.
- Limites: `freio()` por endereço de internet (`api/_comum.js`) e `teto()` por conta (`api/_nuvem.js`).

- O servidor assina o save guardado. Save sem a assinatura dele não é devolvido. Ao salvar, `julgarSave` confere moedas, compras e capítulos pagos.

## Regras

- **Campo novo no save entra também em `CAMPOS`** de `formato.js`. Sem isso a nuvem recusa o save inteiro. `testar-nuvem.mjs` acusa.
- Campo novo precisa de valor padrão em `defaultState`, para saves antigos.
- Nunca grave o Passe, e-mail ou recibo dentro do save da nuvem.

## Testes

`testar-nuvem.mjs`, `testar-saves.mjs` (saves em `tools/sapo/saves-antigos/`), `salvo.mjs`, `testar-seguranca.mjs`. O da nuvem precisa do `redis-server`; `tools/sapo/caderno-de-verdade.mjs` faz o papel do Upstash.
