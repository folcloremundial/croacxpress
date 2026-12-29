# CroacXpress

Jogo de aventura em 3D no navegador. Você controla um sapo carteiro que percorre o Vale do Brejo, entrega cartas, explora regiões e descobre a história dos moradores.

## Requisitos

- Node.js 20 ou superior
- npm
- Python 3 (opcional, para alguns utilitários em `tools/sapo`)
- Playwright/Chromium (opcional, para testes automatizados de navegador)

## Instalação e execução

Instale as dependências:

```bash
npm install
```

Para executar localmente sem build, sirva a raiz do repositório:

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. O jogo usa módulos ES e carrega os recursos diretamente da raiz.

## Build de produção

```bash
npm run build
```

O build otimizado é gerado em `dist/`. Ele agrupa e minifica os módulos, remove código de depuração e inclui apenas os recursos usados pela versão publicada.

Para gerar a versão de portais (itch.io, Game Jolt e Newgrounds):

```bash
npm run portal
```

Esse comando gera `dist-portal/` e `croacxpress-portal.zip`, sem AdSense, compras, sincronização em nuvem ou service worker.

## Testes

Os testes de navegador ficam em `tools/sapo/` e usam Playwright. Exemplo:

```bash
node tools/sapo/testar-seguranca.mjs .
node tools/sapo/testar-legal.mjs .
node tools/sapo/testar-offline.mjs . portal
node tools/sapo/estresse.mjs .
```

Alguns utilitários de arte e modelos 3D usam Python. Consulte os comentários no início de cada script para argumentos e dependências específicas.

## Estrutura

```text
.
├── .github/workflows/       # automação de build e pacote itch.io
├── api/                     # endpoints de loja, pagamentos e nuvem
├── assets/                  # imagens, áudio, modelos e dados do jogo
├── js/                      # módulos do jogo
├── public/                  # arquivos públicos auxiliares
├── src/
│   ├── anuncios/            # integração de anúncios
│   ├── config/              # configurações do jogo e domínios oficiais
│   ├── loja/                # compra e recibos
│   ├── nuvem/               # sincronização de progresso
│   ├── passe/               # Passe Completo
│   └── security/            # integridade, física e trava de domínio
├── teste/                   # recursos usados em testes
├── vendor/three/            # Three.js (MIT)
├── tools/sapo/              # testes, bancada, geração de arte e utilitários
├── construir.mjs            # build principal
├── construir-partes.mjs     # separação dos capítulos
├── index.html               # entrada do jogo
├── package.json             # scripts e dependências
├── sw.js                    # service worker
└── vercel.json              # configuração de deploy e cabeçalhos
```

## GitHub Actions: pacote para itch.io

O workflow `.github/workflows/build-itch.yml` executa em cada push na `main` e também pode ser iniciado manualmente pela aba **Actions**. Ele instala dependências, executa o build principal e o build de portal, cria `croacxpress-itch.zip` a partir de `dist-portal/`, publica o ZIP como Artifact e anexa o mesmo arquivo a uma Release.

Para baixar pelo celular: abra **Actions**, selecione a execução mais recente e baixe o artifact `croacxpress-itch`. O arquivo também fica disponível nos assets da Release correspondente.

## Observações

- O build oficial usa `dist/`; o pacote de portais usa `dist-portal/`.
- Segredos de pagamento, e-mail e serviços externos devem ser configurados como secrets/variables do ambiente de deploy. Não coloque credenciais no repositório.
- A chave pública do Passe pode ser embutida no build; a chave privada permanece no servidor.
- Three.js está incluído em `vendor/three/`; consulte `CREDITOS.md` e `vendor/three/LICENSE` para créditos e licenças.
