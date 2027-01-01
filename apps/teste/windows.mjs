// O instalador num Windows de verdade: instala sem senha de administrador, abre direto no jogo, teclado, tela cheia, nuvem, pagamento e Passe, sem anúncio, e sem internet.
//   node apps/teste/windows.mjs instalador.exe pasta-das-fotos   (servidor.mjs na porta 8443, com o processo dele em SERVIDOR)
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { conferir, dorme, pagina } from './cdp.mjs';
const [exe, fotos] = process.argv.slice(2); mkdirSync(fotos, { recursive: true });
let falhas = 0; const ok = (n, v, x = '') => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, v ? '' : JSON.stringify(x)); };
const ps = (c) => execFileSync('powershell', ['-NoProfile', '-Command', c], { maxBuffer: 5e7 }).toString().trim();
/** as janelas pretas do próprio teste ficam por cima do app: saem da frente antes da foto */
// traz a janela para cima das outras sem minimizar nada: minimizada, ela não aceita a tela cheia
const naFrente = () => ps(`$p=Get-Process croacxpress -EA SilentlyContinue | ? MainWindowHandle -ne 0 | select -First 1; if ($p) { Add-Type -Name U -Namespace W -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool SetWindowPos(IntPtr h, IntPtr a, int x, int y, int w, int l, uint f); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; foreach ($a in -1,-2) { [W.U]::SetWindowPos($p.MainWindowHandle,[IntPtr]$a,0,0,0,0,3) | Out-Null }; [W.U]::SetForegroundWindow($p.MainWindowHandle) | Out-Null; Start-Sleep -m 900 }`);
const foto = async (k) => { try { naFrente(); } catch (e) { console.log('janela:', e.message.slice(0, 200)); } ps(`Add-Type -A System.Windows.Forms,System.Drawing; $b=[Windows.Forms.Screen]::PrimaryScreen.Bounds; $i=New-Object Drawing.Bitmap $b.Width,$b.Height; [Drawing.Graphics]::FromImage($i).CopyFromScreen(0,0,0,0,$i.Size); $i.Save('${resolve(fotos)}\\windows-${k}.png')`); };
const APP = `${process.env.LOCALAPPDATA}\\CroacXpress\\croacxpress.exe`, linhas = () => ps("Get-CimInstance Win32_Process -Filter \"name='msedgewebview2.exe'\" | % CommandLine"), fecha = async () => { try { execFileSync('taskkill', ['/IM', 'croacxpress.exe', '/T', '/F'], { stdio: 'ignore' }); } catch { /* já fechou */ } await dorme(3000); };
const TESTE = '--remote-debugging-port=9333 --remote-allow-origins=* --ignore-certificate-errors --autoplay-policy=no-user-gesture-required --host-resolver-rules="MAP croacxpress.com.br 127.0.0.1:8443, MAP jogar.croacxpress.com.br 127.0.0.1:8443, MAP checkout.stripe.com 127.0.0.1:8443, MAP *.googlesyndication.com 127.0.0.1:9"';
const abrir = (args = [], env = {}, exe = APP) => spawn(exe, args, { env: { ...process.env, ...env }, detached: true, stdio: 'ignore' }).unref();
// ligar a porta de teste no app instalado, sem mudar o app. O WebView2 tem quatro portas de entrada, e nem todas valem quando quem abre é administrador (como neste Windows)
const REG = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge\\WebView2\\AdditionalBrowserArguments', AMB = { WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: TESTE };
const JEITOS = { ambiente: () => abrir([], AMB), comum: () => abrir(['/trustlevel:0x20000', APP], AMB, 'runas'), linha: () => abrir([`--edge-webview-switches=${TESTE}`]), registro: () => { execFileSync('reg', ['add', REG, '/v', 'croacxpress.exe', '/t', 'REG_SZ', '/d', TESTE, '/f']); abrir(); } }; let jeito = null;
const zerar = () => rmSync(join(process.env.LOCALAPPDATA, 'br.com.croacxpress.jogo'), { recursive: true, force: true, maxRetries: 10, retryDelay: 1000 });
const abrirTeste = async () => { for (const k of jeito ? [jeito] : Object.keys(JEITOS)) { JEITOS[k](); for (let i = 0; i < 8; i++) { await dorme(2000); if (linhas().includes('--remote-debugging-port=9333')) { jeito = k; console.log('porta de teste ligada por:', k); return pagina(9333); } } console.log('não valeu:', k); await fecha(); zerar();   // sem a porta de teste, ele abriu o site publicado
  } throw new Error('a porta de teste não ligou'); };
try {
  execFileSync(exe, ['/S']); await dorme(3000); ok('instala sem pedir administrador, na pasta da pessoa', existsSync(APP), APP); ok('atalho no menu Iniciar', ps("(Get-ChildItem \"$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\" -Recurse -Filter 'CroacXpress*.lnk').Count") !== '0');
  // do jeito que a pessoa abre, no site publicado
  abrir(); await dorme(25000); const L = linhas(); ok('os servidores de anúncio estão bloqueados no app', L.includes('MAP *.googlesyndication.com 127.0.0.1:9'), L.slice(0, 400)); await foto('0-site-publicado'); await fecha();
  // o jogo publicado ficou guardado no app, e ele só aceita o selo da Stripe de verdade: começa do zero para o site de mentira
  zerar();
  let P = await abrirTeste(); naFrente(); await conferir(P, ok, foto);
  const tecla = async (key, code, vk, ms = 60) => { await P.manda('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: vk }); await dorme(ms); await P.manda('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: vk }); };
  await P.roda(() => { document.fullscreenElement && document.exitFullscreen(); }); await dorme(1500); naFrente(); await P.manda('Page.bringToFront').catch(() => {}); await dorme(1000); for (let i = 0; i < 3 && !(await P.roda(() => !!document.fullscreenElement)); i++) { await tecla('F11', 'F11', 122); await dorme(2500); } ok('F11 põe em tela cheia', await P.roda(() => !!document.fullscreenElement && innerWidth === screen.width && innerHeight === screen.height), await P.roda(() => [!!document.fullscreenElement, innerWidth, innerHeight, screen.width, screen.height])); await foto('4-tela-cheia');
  ok('sem erros na página', !P.avisos.length, P.avisos.slice(0, 3)); P.fechar(); await dorme(9000); await fecha();
  process.kill(+process.env.SERVIDOR); await dorme(500); P = await abrirTeste(); ok('sem internet, abre o jogo guardado', await P.ate(() => !document.querySelector('#carregando') && !!document.querySelector('canvas'), 240000)); await dorme(2000); await foto('5-sem-internet'); P.fechar(); await fecha();
} catch (e) { ok(`o teste parou: ${e.message}`, false); await foto('parou'); console.log(linhas().slice(0, 1500)); }
console.log(falhas ? `FALHOU: ${falhas}` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
