#!/bin/bash
# Num Mac com Xcode (o do GitHub, grátis para repositório público): liga um iPhone simulado e roda o robô de Teste/Jogo.swift contra o site de mentira.
set -euo pipefail
cd "$(dirname "$0")/../.."; SAIDA="$PWD/fotos-iphone"; rm -rf "$SAIDA"; mkdir -p "$SAIDA"
echo '127.0.0.1 croacxpress.com.br jogar.croacxpress.com.br checkout.stripe.com' | sudo tee -a /etc/hosts >/dev/null
AUTORIDADE="$SAIDA/../autoridade.pem" IPHONE="$SAIDA" node apps/teste/servidor.mjs 443 > servidor.log 2>&1 & SERVIDOR=$!; trap 'kill $SERVIDOR 2>/dev/null || true' EXIT
for _ in $(seq 30); do grep -q pronto servidor.log && break; sleep 1; done; grep -q pronto servidor.log || { cat servidor.log; exit 1; }
ID=$(xcrun simctl list devices available -j | node -e 'const d=JSON.parse(require("fs").readFileSync(0)).devices,v=Object.keys(d).filter(k=>/iOS/.test(k)).sort((a,b)=>a.localeCompare(b,"en",{numeric:true})).reverse();for(const k of v){const i=d[k].find(x=>/^iPhone 1[67]$/.test(x.name))??d[k].find(x=>/^iPhone/.test(x.name));if(i){console.error(k,i.name);console.log(i.udid);break}}')
xcrun simctl boot "$ID"; xcrun simctl bootstatus "$ID" -b >/dev/null; xcrun simctl keychain "$ID" add-root-cert autoridade.pem
( cd apps/iphone && xcodegen generate -q && xcodebuild test -project TesteIphone.xcodeproj -scheme Teste -destination "id=$ID" -derivedDataPath /tmp/iphone > /tmp/xcode.log 2>&1 ) || { grep -v SO_CONNECTION_IDLE /tmp/xcode.log > /tmp/limpo.log; grep -E "error|failed|Assertion" /tmp/limpo.log | tail -20; tail -15 /tmp/limpo.log; echo 'FALHOU o robô parou' >> "$SAIDA/resultado.txt"; }
cut -c1-5000 "$SAIDA/resultado.txt"
# as fotos também vão para o registro, pequenas, para quem acompanha sem poder baixar os arquivos da rodada
for f in "$SAIDA"/*.png; do n=$(basename "$f" .png); sips -Z 1000 -s format jpeg -s formatOptions 60 "$f" --out "/tmp/$n.jpg" >/dev/null 2>&1 && base64 -i "/tmp/$n.jpg" | fold -w 4000 | sed "s/^/FOTO $n /"; done
 ! grep -q '^FALHOU' "$SAIDA/resultado.txt"
