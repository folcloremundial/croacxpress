# CroacXpress (jogo do sapo) — protótipo

Jogo de exploração em terceira pessoa, tela cheia, no visual picoCAD do Folclore Mundial (pixel grande, paleta PICO-8).
O sapo carteiro entrega as cartas dos bichos do Vale do Brejo; a cada entrega a chuva volta para aquela parte do vale:
a água corre de verdade (simulação de água rasa), enche os buracos, desce o riacho e o capim volta a ficar verde.

HTML + módulos ES. Para mexer e testar não precisa de build; o site publica `dist/` (`npm ci && npm run build`, ver `construir.mjs`). Única biblioteca: three.js r186 em `vendor/three/` (licença MIT).
Rodar: qualquer servidor estático com raiz nesta pasta (`python3 -m http.server`). `?debug=1` mostra FPS e estado.
As notas do jogo (história, mecânicas, diário) ficam no cofre do Obsidian em `../cofre-sapo/`, fora desta pasta de propósito:
esta pasta é a do site público.

## Controles
- Metade esquerda da tela: joystick (o sapo pula na direção do dedo; na água, nada).
- Metade direita: arrastar gira a câmera (e inclina).
- Botões: pulo alto (sobe patamar), nota (canta e mostra a gota mais perto), coroa (troca o chapéu), som.
- Teclado: WASD/setas, Espaço = pulo alto, C = cantar, Q/E = girar câmera.
- Direção: bússola no alto, carta com desenho e mapa na bolsa; H (ou o vaga-lume na ponta da bússola) chama o guia. A seta amarela volta em Opções, Jogabilidade, MODO FÁCIL. Teste: `node tools/sapo/testar-direcao.mjs`.

## Arquivos
- `js/terreno.js`: relevo (patamares do morro, riacho, lagoa), regiões (Brejo, Campo, Bosque, Morro).
- `js/agua.js`: água com física (canos virtuais, chuva por região, nascente, ondas, correnteza). Testável no Node.
- `js/aguaMalha.js`: malha da água a partir da simulação.
- `js/aneis.js`: anéis e esteira do sapo na água (o desenho é do shader da água, em `js/material.js`).
- `js/integridade.js`: assina o progresso salvo e recusa save editado. Teste: `node tools/sapo/testar-seguranca.mjs`.
- `js/legal.js`: Termos de Uso e Política de Privacidade. `js/trava.js`: trava parental e loja de exemplo, só no teste. Teste: `node tools/sapo/testar-legal.mjs`.
- `js/salvo.js`: lê saves de versões antigas (corações em `vida`, verde do Vale em `vidaVale`). Teste: `node tools/sapo/salvo.mjs .`.
- `js/mundo.js`: chão, céu, árvores, moitas, samambaias, pedras, seixos, capim, flores, taboas, vitórias-régias,
  cogumelos-trampolim, casas e caixas de correio, gotas escondidas e o presente da coroa no topo.
- `js/sapo.js`: sapo com pele na GPU, pulo sincronizado com a animação, nado, pouso em vitória-régia e cogumelo.
- `js/objetos.js`: bolotas, pedrinhas e folhas com física (rolam, boiam, afundam, a correnteza leva).
- `js/material.js`: materiais picoCAD (2 tons por face + xadrez), vida das regiões, manchas do sapo, água, partículas.
- `js/ui.js`: fonte de pixel 3×5 com acentos, contadores, bússola, botões, falas.
- `js/som.js`: sons sintetizados e as vozes de sílabas de cada bicho (tom fixo por personagem).
- `assets/sapo-carteiro.glb`: sapo (base Quaternius Frog, CC0) + bolsa e chapéus; `assets/manchas.json`: manchas da pele.
  Gerados por `tools/sapo/montar_glb.py` e `tools/sapo/manchas.py`. Fonte e licença: `lib/sapo/FONTES.md`.
- `assets/deus-sapo.glb`: o Deus Sapo, o Guardião da Névoa. Modelo próprio, esculpido por código em `tools/sapo/deus-sapo/esculpir.mjs` (nada vem do sapo carteiro); pintura, olhos, névoa e movimento em `js/deus-sapo.js`. É o mesmo no Vale, no Ninho e nos avisos.

## Chão, plantas e patas no relevo

- `js/chao.js` pinta o chão num mapa de 8 pixels por metro (só cores da paleta): mato com manchas de musgo e de terra,
  trilha com borda irregular e pedrinhas, lama e barro molhado perto da água, sombra de contato em volta das pedras e árvores.
- `js/natureza.js` monta as pedras facetadas com musgo, os cogumelos (três formas de chapéu), as touceiras e as raízes.
- O sapo pisa no chão desenhado (`alturaMalha` e `sobPata`): o corpo tomba com a ladeira e cada pata acha o seu apoio.
  É só imagem; a física não usa nada disso. As raízes do bosque são a exceção: têm apoio e o sapo passa por cima delas.
- Conferir: `tools/sapo/auditar-pes.mjs` (quanto cada pata afunda ou flutua), `foto-terreno.mjs` e `foto-pes.mjs`.
  Antes e depois em `preview/sapo-terreno/`.

## Vizinhos, móveis e o que dá para usar

- `js/bichos.js` monta o Chefe, o Luminho, a Mariposa, a Aranha e o Preguiça, cada um numa malha só. Também guarda a "vida"
  de todos os vizinhos (`criarVida`): piscar, olhar para o sapo, mexer a boca ao falar e comemorar quando chega carta.
- `js/moradores.js` põe pálpebras, boca e acessórios nos vizinhos do Vale, na mesma malha (tabela `EXTRA`).
- `js/enfeites.js` tem as peças com relevo das caixas de correio, placas e lanternas. O relevo dos móveis fica em
  `js/casa.js` (`ADORNO`). Nada disso muda colisor nem usa o sorteio do mundo.
- Indicador de uso (`coisasDoLugar` e `dicaTela` em `js/main.js`, desenho em `js/ui.js`): um losango de longe (contorno preto, aro branco, cor no miolo) e um
  balão com ícone ao alcance. Aparece um por vez, some durante conversa e menu, e o vizinho só ganha marca se tem assunto.
- Patas nos degraus: a altura de apoio usa uma mola que sai e chega parada (`mola2` e `erguer` em `js/sapo.js`). Só imagem.
  O que a pose já subiu sozinha sai da mola (`veio`), senão a subida conta duas vezes e a pata salta na saída da lagoa.
- Corte por distância no Vale, sem desenho a mais: peça miúda marcada com `fino()` (`js/geo.js`) vai para o fim da malha do
  bloco e some além de uns 16 m da câmera (`js/vegetacao.js`). Os vizinhos trocam para um modelo simplificado além de uns 21 m
  (`simplificar` em `js/moradores.js`).
- Conferir: `tools/sapo/testar-interacoes.mjs`, `foto-vizinhos.mjs`, `foto-moveis.mjs` e `foto-dicas.mjs`.
  Antes e depois em `preview/sapo-vizinhos/`.

## Sem internet, instalação e pacote dos portais

- `sw.js` (service worker) guarda uma versão inteira do jogo no aparelho; `construir.mjs` escreve nele a lista de arquivos com o resumo de cada um.
  Só responde pelos arquivos da lista: `/api` (Stripe, Mercado Pago, nuvem) e o Google passam direto pela rede. A versão nova é baixada com o jogo
  aberto e assume na abertura seguinte. Capítulos 1 e 2 são guardados sempre; 3 a 6, com o Passe Completo ou depois de baixados.
- `js/offline.js` é o lado da página: registro, troca de versão na abertura e OPÇÕES > INSTALAR O JOGO (só aparece quando o navegador deixa).
- `npm run portal` monta `dist-portal/` e `croacxpress-itch.zip` para o itch.io, Game Jolt e Newgrounds: sem AdSense, compra, nuvem nem service worker.
  Esses botões levam ao site oficial. Portal novo: o domínio que serve o jogo entra em `src/config/officialLinks.js` (`__PORTAL__`).
- O workflow `.github/workflows/build-itch.yml` roda em cada push para `main` e também pode ser disparado manualmente em Actions. Ele instala dependências, executa `npm run build` e `npm run portal`, publica `croacxpress-itch.zip` como artifact e anexa o mesmo arquivo a uma GitHub Release.
- Conferir: `tools/sapo/testar-offline.mjs [gratis | passe | versao | portal]` e `tools/sapo/estresse.mjs` (celular fraco, processador 4 vezes mais lento).

## Site em volta do jogo

- Quem abre `croacxpress.com.br`, no celular ou no computador, cai em `inicio.html` (`js/entrada.js`); "Jogar agora" (`/#jogar`), a volta do pagamento e quem já está jogando vão direto ao jogo.
- `site/paginas.mjs` monta Início, Como jogar, História, Personagens, Novidades, Reclamações, Sugestões, Sobre e Fale conosco, mais o topo, o menu (`GRUPOS`: todas as categorias) e o rodapé que Termos, Privacidade e Suporte também usam. `site/wiki.mjs` é a wiki: mudou nome, preço ou frase em `js/`, muda lá (o teste acusa). `site/site.css` é o visual (paleta PICO-8, bordas pretas, sombra dura); `site/img/` são quadros do jogo (320 × 180) e saem em `dist/imagens/`.
- O jogo continua na raiz (`/`), com o código do AdSense e o `ads.txt` como estavam. O build também escreve `robots.txt` e `sitemap.xml`. Nada disso entra no pacote dos portais.
- HTML comum, sem script e sem estilo embutido (a CSP bloquearia). Falas e nomes dos moradores vêm do jogo: fala nova entra primeiro em `js/`.
- As figuras (`retrato-*`, `roupa-*`, `peixe-*`) saem de `tools/sapo/fotos-site.mjs`. Conferir o site: `tools/sapo/testar-site.mjs dist` (5 celulares, 2 computadores, menu, links e dados da wiki) e `tools/sapo/testar-entrada.mjs dist`.
- Novidade do jogo: um item novo no topo da lista de `novidades` em `site/paginas.mjs`.

## Revisão automática em cada PR

- `.github/workflows/revisao.yml` roda em todo pull request e comenta o resultado no próprio PR, em português. Não usa IA nem chave paga e não publica nada.
- `tools/sapo/ci-jogar.mjs`: robô que começa um jogo novo, faz as 16 lições do treino (teclado e toque de verdade sempre que dá), sai pelo portão e entrega as 2 primeiras cartas do Vale. Falha com erro no console, exceção num quadro ou etapa que não termina (jogo travado). Relógio virtual, então não depende da velocidade da máquina.
- `tools/sapo/ci-site.mjs`: abre o `dist/` com os cabeçalhos do `vercel.json` (CSP incluída) num celular deitado, toca em COMEÇAR e confere que não houve erro, bloqueio da CSP, arquivo faltando, pedido para site de fora nem arquivo interno servido.
- `tools/sapo/ci-seguranca.mjs`: procura chaves e senhas no código e no `dist/`, testa que os avisos da Stripe e do Mercado Pago sem assinatura certa são recusados e que `/api/painel` não abre sem a chave, reprova se `api/` passar de 12 funções (o limite da Vercel grátis) ou se um endereço público ficar sem resposta, compara a CSP e os cabeçalhos com a base do PR e roda o `npm audit`.
- `tools/sapo/ci-fotos.mjs`: vigia visual. Tira 28 fotos fixas (Vale, casas, árvores, moradores, Bosque, treino, menu e quadros do sapo andando, pulando e nadando) com câmera, hora e céu fixos e compara com as aprovadas em `teste/referencias/` (até 0,5% de pixels diferentes é ruído). Também compara o trajeto do sapo em números e acusa arquivo que não carregou. Mudança de propósito: Actions → Revisão automática → Run workflow na branch, com "atualizar referências".
- `tools/sapo/ci-inspetor.mjs`: inspetor. Anda com o sapo de verdade pelo Vale, Bosque e quintal do treino, com a câmera do jogo, e procura defeito novo sem precisar de foto aprovada: copa solta do tronco, câmera grudada ou dentro de objeto, sapo escondido sem pontilhado, sapo preso, sapo atravessando o chão, triângulos na tela acima do teto de 92.000, textura sem NearestFilter, arquivo que não carregou e erro no console. Mede o que o jogo de fato desenha (profundidade do quadro, `tools/sapo/ci-olho.mjs`), não só raios. Cada achado sai com print, área, posição, arquivo e linha prováveis e um prompt pronto para o Code (seguindo a skill croacxpress-master). Achado novo trava o PR; os já conhecidos (`teste/referencias/inspetor.json`, gravado pelo "atualizar referências") aparecem como pendentes.
- Relatórios: cada rodada guarda prints e relatório na branch `revisao-imagens` (pasta `relatorios/`; a vigia diária mantém `relatorios/PENDENTES.md`, a lista do que falta corrigir no main com os prompts). As fotos de teste escolhem sozinhas um ângulo sem nada colado na lente.
- `tools/sapo/ci-compras.mjs`: roda `testar-pagamentos.mjs` (Stripe e Mercado Pago de mentira, Redis de verdade): compra aberta, moedas entregues uma vez só, cupom, devolução e o jogo pronto comprando. Não cobra nada e não precisa de chave.
- `tools/sapo/ci-producao.mjs` e `.github/workflows/vigia-diaria.yml`: todo dia às 6h confere o site no ar (jogo abre, arquivos carregam, loja em modo real com o caderno ligado, preços, painel fechado, páginas legais, cabeçalhos e anúncios) e roda as conferências acima no main. Se algo quebrar, abre um aviso em Issues. Bloqueia o Web Analytics, o `/api/metrica` e os anúncios no navegador do teste, para não contar visita nem pedir anúncio.
- Rodar aqui: `npm ci && npm install --no-save playwright && npx playwright install chromium && STRIPE_SECRET_KEY=sk_test_de_mentira npm run build`, depois os comandos acima (o de compras precisa do `redis-server`).
