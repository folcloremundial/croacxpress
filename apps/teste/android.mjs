// O APK num Android simulado: abre direto no jogo, deitado e sem barra de endereço; nuvem, pagamento e Passe; o link do site fica no navegador; e sem internet.
//   node apps/teste/android.mjs app.apk pasta-das-fotos   (emulador ligado, servidor.mjs na porta 8443, com o processo dele em SERVIDOR)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { conferir, dorme, pagina } from './cdp.mjs';
const [apk, fotos] = process.argv.slice(2), APP = 'br.com.croacxpress.jogo', CHROME = 'com.android.chrome'; mkdirSync(fotos, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v ? '' : JSON.stringify(x)); };
// o simulador às vezes some por um instante ("device offline"): espera ele voltar e pede de novo
const pede = (a) => execFileSync('adb', a, { maxBuffer: 5e7 }), adb = (...a) => { for (let i = 0; ; i++) try { return pede(a); } catch (e) { if (i === 3 || !/offline|closed|not found|no devices/.test(String(e.stderr))) throw e; console.log('simulador fora do ar, esperando:', a[0]); execFileSync('adb', ['reconnect', 'offline'], { stdio: 'ignore' }); execFileSync('adb', ['wait-for-device'], { timeout: 240000 }); execFileSync('sleep', ['5']); } }, sh = (c) => adb('shell', c).toString(), tamanho = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)];
const foto = (k) => { const b = adb('exec-out', 'screencap', '-p'); writeFileSync(`${fotos}/android-${k}.png`, b); return tamanho(b); }, topo = () => sh('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity).*/)?.[0] ?? '';
/** sem a barra de endereço, a página tem a altura inteira do aparelho (com ela, sobram uns 50 pontos a menos) */
const inteira = (P) => P.roda(() => [innerHeight, screen.height, innerWidth, screen.width]).then((v) => [v[1] - v[0] < 8, v]);
/** a mesma tela vista por dentro: o simulador nem sempre põe o desenho 3D na foto do aparelho */
const porDentro = async (P, k) => { const r = await P.manda('Page.captureScreenshot', { format: 'png' }).catch(() => null); if (r) writeFileSync(`${fotos}/android-${k}-por-dentro.png`, Buffer.from(r.data, 'base64')); };
const abrir = async () => { sh(`am force-stop ${APP}; am force-stop ${CHROME}`); adb('logcat', '-c'); console.log(sh(`am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${APP}/.Abertura`).trim().replace(/\s+/g, ' ')); await dorme(12000); writeFileSync(`${fotos}/abrindo.txt`, adb('logcat', '-d')); foto('0-abrindo'); console.log(topo()); adb('forward', 'tcp:9333', 'localabstract:chrome_devtools_remote'); return pagina(9333); };
sh(`echo 'chrome --disable-fre --no-first-run --no-default-browser-check --ignore-certificate-errors --host-resolver-rules="MAP croacxpress.com.br 10.0.2.2:8443, MAP checkout.stripe.com 10.0.2.2:8443"' > /data/local/tmp/chrome-command-line; chmod 644 /data/local/tmp/chrome-command-line`); sh(`am set-debug-app --persistent ${CHROME}`);
// metade dos pontos da tela, mesma forma e mesmo tamanho de letra: o simulador desenha o 3D sem placa de vídeo
sh('wm size 540x1200; wm density 210'); sh('settings put system accelerometer_rotation 0; settings put system user_rotation 0'); console.log(sh(`dumpsys package ${CHROME} | grep versionName | head -1`).trim());
adb('install', '-r', apk);
ok('tocar num link do croacxpress.com.br não abre o app', !sh('cmd package query-activities -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://croacxpress.com.br/').includes(APP));
try {
  let P = await abrir(); await conferir(P, ok, async (k) => { foto(k); await porDentro(P, k); }); const [w, h] = foto('4-tela'); ok('o aparelho ficou deitado', w > h, [w, h]); { const [v, x] = await inteira(P); ok('tela cheia, sem barra de endereço', v, x); } ok('sem erros na página', !P.avisos.length, P.avisos.slice(0, 3)); P.fechar();
  // um link do site, tocado noutro app: abre no navegador, em pé
  sh(`am force-stop ${APP}; am force-stop ${CHROME}`); sh('am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://croacxpress.com.br/'); await dorme(6000); const L = await pagina(9333); ok('o link abre a página inicial do site', await L.ate(() => location.pathname === '/inicio.html' && document.readyState === 'complete', 60000), await L.roda(() => location.href)); await dorme(1500);
  const [lw, lh] = foto('5-link-no-navegador'); ok('no navegador, em pé', topo().includes(CHROME) && lh > lw, [topo(), lw, lh]); L.fechar();
  // sem internet: o que já foi aberto uma vez continua abrindo
  await dorme(9000); process.kill(+process.env.SERVIDOR); await dorme(500); P = await abrir(); ok('sem internet, abre o jogo guardado', await P.ate(() => !document.querySelector('#carregando') && !!document.querySelector('canvas'), 240000)); await dorme(2500); foto('6-sem-internet'); await porDentro(P, '6-sem-internet'); P.fechar();
} catch (e) { ok(`o teste parou: ${e.message}`, false); foto('parou'); console.log(topo(), adb('logcat', '-d', '-t', '8000').toString().split('\n').filter((l) => /TWA|Origin|AndroidRuntime|croacx|ActivityTaskManager|LauncherActivity|F DEBUG|F libc/i.test(l)).slice(0, 70).join('\n')); }
console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
