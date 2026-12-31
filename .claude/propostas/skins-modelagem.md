# Proposta: atualizar a skill `croacxpress-master` com as regras de skin

Nada aqui está valendo. É uma sugestão para o Caio aprovar: aprovada, o texto do bloco "Texto proposto" entra na skill; recusada, este arquivo é apagado.

## Por que a skill está defasada

1. **Não fala de como modelar skin.** Só cobra o teto de 92.000 triângulos da cena. As skins nasceram de caixas, discos e bolas, e por isso a melancia era um disco em pé e a capa do vampiro eram cinco tábuas.
2. **Não manda rodar os dois conferidores que já existem.** `conferir-cruzes.mjs` falhava em 9 skins que estavam no ar, e ninguém viu.
3. **Não tem limite por skin.** Sem número, cada skin nova pode pesar mais que a anterior.
4. **Três testes ainda procuram o jogo na pasta antiga `sapo/`** (`testar-catalogo`, `testar-nuvem` e `testar-offline`), então não abrem no repositório atual.

## Texto proposto

> ### Skins
> - A silhueta parte de algo real (bicho, fruta, roupa) ou do cinema. Se, toda preta e em tamanho de celular, não der para dizer o que é, não está pronta.
> - Use as formas curvas de `js/receitas.js` antes de caixa e bola: `h` chifre, `n` barbatana, `w` folha ou mecha, `u` gomo, `o` casca, `y` cúpula de gomos, `G` gorro, `H` chapéu de bruxo, `t` tricórnio, `q` capa, `j` gola. Pano é uma peça só, nunca tábuas lado a lado.
> - Todo acessório encosta em algo: o pato pousa no ombro do pirata, o snorkel chega à boca. O olho fica pelo menos 60% livre, fora máscara e tapa-olho de propósito.
> - `conferir-skins.mjs` e `conferir-cruzes.mjs` precisam passar em todas as skins antes do PR.
> - Nenhuma skin passa da mais pesada da própria faixa, e a soma do catálogo não sobe sem motivo escrito no PR.
> - O PR traz antes e depois de frente, de lado e de costas.

## Conserto separado

Trocar `sapo/js/` por `js/` nos três testes. Não entrou neste PR para ele tratar só das skins.
