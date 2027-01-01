// O APK num Android simulado: abre direto no jogo, deitado e sem barra de endereço; nuvem, pagamento e Passe; o link do site fica no navegador; e sem internet.
//   node apps/teste/android.mjs app.apk pasta-das-fotos   (emulador ligado, servidor.mjs na porta 8443, com o processo dele em SERVIDOR)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { conferir, dorme, pagina } from './cdp.mjs';
const [apk, fotos] = process.argv.slice(2), APP = 'br.com.croacxpress.jogo', CHROME = 'com.android.chrome'; mkdirSync(fotos, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v ? '' : JSON.stringify(x)); };
// o simulador às vezes some por um instante ("device offline"): espera ele voltar e pede de novo
const pede = (a) => execFileSync('adb', a, { maxBuffer: 5e7 }), adb = (...a) => { for (let i = 0; ; i++) try { return pede(a); } catch (e) { if (i === 3 || !/offline|closed|not found|no devices/.test(String(e.stderr))) throw e; console.log('simulador fora do ar, esperando:', a[0]); execFileSync('adb', ['reconnect', 'offline'], { stdio: 'ignore' }); execFileSync('adb', ['wait-for-device'], { timeout: 240000 }); execFileSync('sleep', ['5']); } }, sh = (c) => adb('shell', c).toString(), tamanho = (b) => [b.readUInt32BE(16), b.readUInt32BE(20)];
// a foto do aparelho só serve nas páginas leves: com o 3D rodando ela sai em branco e derruba o simulador. O jogo é fotografado por dentro
const tela = () => sh('dumpsys window displays').match(/cur=(\d+)x(\d+)/).slice(1).map(Number);
const foto = (k) => { const b = adb('exec-out', 'screencap', '-p'); writeFileSync(`${fotos}/android-${k}.png`, b); return tamanho(b); }, topo = () => sh('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity).*/)?.[0] ?? '';
/** sem a barra de endereço, a página tem a altura inteira do aparelho (com ela, sobram uns 50 pontos a menos) */
const inteira = (P) => P.roda(() => [innerHeight, screen.height, innerWidth, screen.width]).then((v) => [v[1] - v[0] < 8, v]);
/** a mesma tela vista por dentro: o simulador nem sempre põe o desenho 3D na foto do aparelho */
const porDentro = async (P, k) => {
  const u = await P.roda(() => new Promise((pronto) => requestAnimationFrame(() => requestAnimationFrame(() => { const t = [...document.querySelectorAll('canvas')].filter((c) => c.width > 40 && c.getBoundingClientRect().width > innerWidth * 0.6); if (!t.length) return pronto(null); const f = document.createElement('canvas'); f.width = innerWidth * 2; f.height = innerHeight * 2; const g = f.getContext('2d'); g.imageSmoothingEnabled = false; for (const c of t) g.drawImage(c, 0, 0, f.width, f.height); pronto(f.toDataURL('image/png')); })))).catch(() => null);
  if (u) writeFileSync(`${fotos}/android-${k}-por-dentro.png`, Buffer.from(u.split(',')[1], 'base64'));
};
const abrir = async () => { sh(`am force-stop ${APP}; am force-stop ${CHROME}`); adb('logcat', '-c'); console.log(sh(`am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n ${APP}/.Abertura`).trim().replace(/\s+/g, ' ')); await dorme(12000); writeFileSync(`${fotos}/abrindo.txt`, adb('logcat', '-d')); console.log(topo()); adb('forward', 'tcp:9333', 'localabstract:chrome_devtools_remote'); return pagina(9333); };
// o simulador confia na autoridade do site de mentira; com certificado inválido o Chrome mostra a barra de endereço de propósito
{ const CA = process.env.AUTORIDADE, nome = `${execFileSync('openssl', ['x509', '-in', CA, '-noout', '-subject_hash_old']).toString().trim()}.0`, D = '/data/misc/user/0/cacerts-added'; adb('root'); execFileSync('sleep', ['4']); adb('wait-for-device'); adb('push', CA, `/data/local/tmp/${nome}`); sh(`mkdir -p ${D} && cp /data/local/tmp/${nome} ${D}/ && chown -R system:system ${D} && chmod 755 ${D} && chmod 644 ${D}/${nome} && restorecon -R ${D}`); console.log('autoridade de teste:', sh(`ls -lZ ${D}`).trim().replace(/\s+/g, ' ')); }
sh(`echo 'chrome --disable-fre --no-first-run --no-default-browser-check --host-resolver-rules="MAP croacxpress.com.br 10.0.2.2:8443, MAP jogar.croacxpress.com.br 10.0.2.2:8443, MAP checkout.stripe.com 10.0.2.2:8443"' > /data/local/tmp/chrome-command-line; chmod 644 /data/local/tmp/chrome-command-line`); sh(`am set-debug-app --persistent ${CHROME}`);
// metade dos pontos da tela, mesma forma e mesmo tamanho de letra: o simulador desenha o 3D sem placa de vídeo
sh('wm size 540x1200; wm density 210; settings put secure immersive_mode_confirmations confirmed; settings put global hide_error_dialogs 1; pm grant com.android.chrome android.permission.POST_NOTIFICATIONS'); sh('settings put system accelerometer_rotation 0; settings put system user_rotation 0'); console.log(sh(`dumpsys package ${CHROME} | grep versionName | head -1`).trim());
adb('install', '-r', apk);
ok('tocar num link do croacxpress.com.br não abre o app', !sh('cmd package query-activities -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://croacxpress.com.br/').includes(APP));
try {
  let P = await abrir(); await conferir(P, ok, async (k) => { if (k.includes('pagamento')) foto(k); else await porDentro(P, k); }); const [w, h] = tela(); ok('o aparelho ficou deitado', w > h, [w, h]); { const [v, x] = await inteira(P); ok('tela cheia, sem barra de endereço', v, x); } ok('sem erros na página', !P.avisos.length, P.avisos.slice(0, 3)); P.fechar();
  // um link do site, tocado noutro app: abre no navegador, em pé
  sh(`am force-stop ${APP}; am force-stop ${CHROME}`); sh('am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d https://croacxpress.com.br/'); await dorme(6000); const L = await pagina(9333); ok('o link abre a página inicial do site', await L.ate(() => location.pathname === '/inicio.html' && document.readyState === 'complete', 60000), await L.roda(() => location.href)); await dorme(1500);
  const [lw, lh] = foto('5-link-no-navegador'); ok('no navegador, em pé', topo().includes(CHROME) && lh > lw, [topo(), lw, lh]); L.fechar();
  // sem internet: o que já foi aberto uma vez continua abrindo
  await dorme(9000); sh('cmd connectivity airplane-mode enable'); process.kill(+process.env.SERVIDOR); await dorme(500);
  // aparelho desligado e ligado de novo: o jogo guardado tem de sobreviver, e o simulador, cansado de desenhar 3D, começa descansado
  sh(`am force-stop ${CHROME}`); adb('reboot'); await dorme(8000); adb('wait-for-device'); for (let i = 0; i < 90; i++) { if (sh('getprop sys.boot_completed').trim() === '1') break; await dorme(2000); } await dorme(20000); console.log('modo avião:', sh('cmd connectivity airplane-mode').trim());
  P = await abrir(); ok('sem internet, abre o jogo guardado', await P.ate(() => !document.querySelector('#carregando') && !!document.querySelector('canvas'), 240000)); await dorme(2500); { const [v, x] = await inteira(P); ok('sem internet, também deitado, em tela cheia e sem barra', v && x[2] > x[0], x); } await porDentro(P, '6-sem-internet'); P.fechar();
} catch (e) { ok(`o teste parou: ${e.message}`, false); try { topo(); } catch { console.log('o simulador caiu'); process.exit(1); } console.log(topo(), adb('logcat', '-d', '-t', '8000').toString().split('\n').filter((l) => /TWA|Origin|AndroidRuntime|croacx|ActivityTaskManager|LauncherActivity|F DEBUG|F libc/i.test(l)).slice(0, 70).join('\n')); }
console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
