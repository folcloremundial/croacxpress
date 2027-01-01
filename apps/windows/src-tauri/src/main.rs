// O app do Windows é só a janela do jogo: abre https://jogar.croacxpress.com.br/#jogar no WebView2 (o motor do Edge, que o Windows já tem e atualiza).
// Mudou o jogo no site, mudou no app: só precisa de instalador novo quando algo DESTA pasta mudar.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri::{webview::NewWindowResponse, Manager, WebviewUrl, WebviewWindowBuilder};

const JOGO: &str = "https://jogar.croacxpress.com.br/#jogar";
// 1ª linha: o que o Tauri já passa ao WebView2. 2ª: o jogo toca som sem esperar um clique. 3ª: o Google não permite AdSense dentro de programas
// de computador, então aqui os servidores de anúncio não existem; o site e o código do AdSense continuam os mesmos.
const MOTOR: &str = concat!(
    "--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection ",
    "--autoplay-policy=no-user-gesture-required ",
    "--host-resolver-rules=\"MAP *.googlesyndication.com 127.0.0.1:9, MAP googleads.g.doubleclick.net 127.0.0.1:9, MAP *.adtrafficquality.google 127.0.0.1:9, MAP fundingchoicesmessages.google.com 127.0.0.1:9\""
);
// F11 põe e tira a tela cheia, como no navegador. O jogo também pede a tela cheia sozinho no primeiro clique (js/deitado.js)
const F11: &str = "addEventListener('keydown', function (e) { if (e.key !== 'F11') return; e.preventDefault(); e.stopImmediatePropagation(); if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () {}); }, true);";

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| {
            if let Some(j) = app.get_webview_window("jogo") { let _ = j.unminimize(); let _ = j.set_focus(); }
        }))
        .setup(|app| {
            WebviewWindowBuilder::new(app, "jogo", WebviewUrl::External(JOGO.parse()?))
                .title("CroacXpress")
                .inner_size(1280.0, 720.0)
                .min_inner_size(640.0, 360.0)
                .maximized(true)
                .background_color(tauri::window::Color(29, 43, 83, 255))
                .additional_browser_args(MOTOR)
                .initialization_script(F11)
                // o pagamento acontece na mesma janela, e o banco pode precisar de uma janelinha. Nada fora de https abre aqui
                .on_navigation(|u| matches!(u.scheme(), "https" | "about" | "blob" | "mailto"))
                .on_new_window(|u, _| if u.scheme() == "https" { NewWindowResponse::Allow } else { NewWindowResponse::Deny })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("o CroacXpress não abriu");
}
