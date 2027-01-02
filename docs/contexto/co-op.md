# Jogar com amigo (co-op para 2)

**Só a sessão principal mexe aqui.** Chega com o **PR 20**; antes dele entrar no main, estes arquivos não existem.

## Onde está cada coisa

| Assunto | Arquivos |
|---|---|
| Encontro dos dois aparelhos (sala de 6 letras) | `api/_rotas/parceria.js` |
| Ligação direta entre os aparelhos (WebRTC) | `src/parceria/conexao.js` |
| O que é da história e o que é de cada sapo | `src/parceria/mundo.js` (funções puras, testáveis no Node) |
| Quem manda o quê e quando | `src/parceria/parceria.js` |
| Tela JOGAR COM AMIGO | `src/parceria/telaParceria.js` |
| Ligação com o jogo | `aplicarMundo`, `chamarAmigo` e `amigoTela` em `js/main.js` |

## Como funciona

- O anfitrião abre a sala e passa o código. O servidor só entrega o convite e a resposta; depois a partida vai direto de um aparelho ao outro. Não há servidor de jogo, por isso é grátis.
- O mundo é o do anfitrião. Moedas, roupa e progresso próprio são de cada um.
- A sala some em 3 horas. O convite de conexão tem o endereço de internet do aparelho e some em 1 minuto.
- Internet caiu: o convidado volta para a mesma vaga.
- Código errado: 10 códigos diferentes do mesmo endereço e ele espera 30 minutos. O mesmo código repetido conta uma vez, e quem já estava na partida volta mesmo com a trava (`errouEste` em `api/_comum.js`).

- O anfitrião confere o amigo (`src/parceria/fiscal.js`): posição, velocidade, pulo, língua e cartas. O impossível é ignorado, sem derrubar ninguém.

## Limites conhecidos

- Algumas redes (empresa, escola, certas operadoras) bloqueiam ligação direta. Não há servidor intermediário, porque isso custaria dinheiro: o jogo avisa que não deu.
- Mensagem que chega do outro aparelho é dado não confiável: confira tipo e tamanho antes de usar.

## Testes

`testar-parceria.mjs` (tudo), `PARTE=ruim` (internet ruim e quedas) e `PARTE=mapas` (Bosque, Pântano e Serra). Ninho e Lago Real ainda não foram testados a dois.
