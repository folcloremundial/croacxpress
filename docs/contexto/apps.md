# Apps e jogo sem internet

## Sem internet (já no main)

- `sw.js` guarda uma versão inteira do jogo no aparelho; `construir.mjs` escreve nele a lista de arquivos. Nunca responde por `/api` nem pelo Google.
- A versão nova é baixada com o jogo aberto e só assume na abertura seguinte (`js/offline.js`).
- Capítulos 1 e 2 ficam sempre guardados; 3 a 6, com o Passe ou depois de visitados.
- O convite de instalar do Chrome foi tirado de propósito: quem quer app baixa o APK ou o instalador na página inicial.
- Teste: `testar-offline.mjs [gratis | passe | versao | portal]`. Já falhava em 5 itens no main em 31/12/2026: compare com o main antes de culpar sua mudança.

## Android e Windows

- `apps/LEIA-ME.md` explica tudo, inclusive como lançar versão nova. Leia antes de mexer.
- Android: Trusted Web Activity (o Chrome do aparelho abre o site). Windows: Tauri (o WebView2 do Windows).
- Os dois abrem o site: mudou o jogo no site, mudou no app, sem baixar de novo.
- No Android o progresso é o mesmo do Chrome. No Windows é separado: a pessoa leva pela nuvem.
- `public/.well-known/assetlinks.json` precisa estar no ar, senão o app Android mostra a barra de endereço.
- `.github/workflows/apps.yml` monta e testa os dois no Android e no Windows do GitHub.
- **A chave que assina o APK fica só com o autor.** Nunca no repositório, em log ou em Artifact. Sem ela ninguém atualiza o app já instalado.
- A Release com os arquivos é criada pelo autor.

## iPhone e iPad (sem App Store)

- A pessoa instala pelo Safari: Compartilhar, Adicionar à Tela de Início. O passo a passo ilustrado fica em `site/paginas.mjs` (`instalar-iphone`).
- `js/em-pe.js` reconhece o aparelho e põe a classe `iphone` na página: some "Baixar para Android" e "Baixar para PC", aparece "Instalar no iPhone".
- O ícone abre em tela cheia e guarda o progresso separado do Safari: a pessoa leva pela NUVEM.
- O som só liga num toque de verdade; o Safari mais antigo só aceita `touchend` ou `click` (`js/main.js`).
- Teste: `.github/workflows/iphone.yml` abre o jogo num iPhone simulado, com loja de mentira. As peças ficam em `apps/iphone/`. Só roda em Mac.
