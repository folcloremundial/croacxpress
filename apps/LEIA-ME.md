# Apps oficiais (Android e PC)

Os dois apps são só a janela do jogo: abrem `https://jogar.croacxpress.com.br/#jogar`. Mudou o jogo no site, mudou nos apps, sem baixar nada de novo.
Save, nuvem, pagamentos e Passe são os do site. Custo: zero (GitHub Releases e GitHub Actions de repositório público).

| | Android (`android/`) | PC (`windows/`) |
|---|---|---|
| Tecnologia | Trusted Web Activity (o Chrome do aparelho) | Tauri (o WebView2 do Windows) |
| Progresso | o mesmo do Chrome | separado: levar pela Nuvem |
| Anúncio | igual ao site (o Google permite nesta tecnologia) | bloqueado no app (o Google não permite AdSense em programa de computador) |
| Links do site | continuam no navegador: o app não tem `intent-filter` de link | continuam no navegador |

- `teste/`: site de mentira (dist, api de verdade, Stripe de mentira) e os testes de cada app. Rodam em `.github/workflows/apps.yml` a cada PR que mexe aqui.
- `public/.well-known/assetlinks.json`: o site dizendo que confia no app. Sem ele no ar, o app abre com a barra de endereço em cima.

## Versão nova

Só quando algo desta pasta mudar.

1. Android: some 1 em `versionCode` e mude `versionName` (`android/app/build.gradle`). PC: mude `version` em `tauri.conf.json` e `Cargo.toml`. As duas versões andam juntas.
2. Baixe `apk-sem-assinatura` e `instalador-windows` nos Artifacts do workflow e assine o APK, sempre com a mesma chave:
   `zipalign -p 4 app-release-unsigned.apk a.apk && apksigner sign --ks croacxpress-android.p12 --out CroacXpress.apk a.apk`
3. Crie a Release `apps-vX.Y.Z` com `CroacXpress.apk` e `CroacXpress-Instalador.exe`.
4. Só depois de a Release existir, mude o endereço `APPS` em `site/paginas.mjs`: os botões do site apontam direto para os arquivos.

Lançada: 1.0.0, que abre `croacxpress.com.br/#jogar`. A 1.1.0 desta pasta abre o `jogar.` e espera esse endereço entrar no ar.

**A chave (`croacxpress-android.p12`) e a senha ficam só com o dono do jogo, nunca aqui.** Sem ela não dá para atualizar o app de quem já instalou.
