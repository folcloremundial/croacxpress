// O jogo no Safari e como ícone na Tela de Início, num iPhone simulado. Quem conta o que acontece dentro da página é a sonda (apps/iphone/sonda.js).
import XCTest

final class Jogo: XCTestCase {
    let site = "https://croacxpress.com.br"
    let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"), casa = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    func pede(_ caminho: String, _ corpo: String? = nil) -> String {
        let pronto = expectation(description: caminho); var texto = "", q = URLRequest(url: URL(string: "\(site)/__teste/\(caminho)")!)
        if let c = corpo { q.httpMethod = "POST"; q.httpBody = Data(c.utf8) }
        URLSession.shared.dataTask(with: q) { d, _, e in texto = d.flatMap { String(data: $0, encoding: .utf8) } ?? "erro: \(String(describing: e))"; pronto.fulfill() }.resume()
        wait(for: [pronto], timeout: 60); return texto
    }
    /// a foto é só para quem acompanha: se o simulador não responder a tempo, fica anotado e o teste segue. Quem aprova ou reprova são as conferências
    func foto(_ nome: String) {
        let pronto = expectation(description: nome); pronto.assertForOverFulfill = false
        URLSession.shared.dataTask(with: URL(string: "\(site)/__teste/foto?n=\(nome)")!) { _, _, _ in pronto.fulfill() }.resume()
        if XCTWaiter().wait(for: [pronto], timeout: 90) != .completed { _ = pede("nota", "aviso|a foto \(nome) não saiu|") }
    }
    func anota(_ nome: String, _ certo: Bool, _ extra: String = "") { _ = pede("nota", "\(certo ? "ok" : "FALHOU")|\(nome)|\(extra)") }
    /// o que dá para tocar na tela, para entender uma falha pelo registro
    func botoes(_ app: XCUIApplication) -> String { (app.buttons.allElementsBoundByIndex.prefix(60) + app.cells.allElementsBoundByIndex.prefix(40)).map { "\($0.identifier)/\($0.label.prefix(40))" }.joined(separator: " ; ") }
    func estado() -> [String: Any] { (try? JSONSerialization.jsonObject(with: Data(pede("ultimo").utf8))) as? [String: Any] ?? [:] }
    /// espera a página contar que chegou lá
    @discardableResult func ate(_ nome: String, _ segundos: Double = 120, _ f: ([String: Any]) -> Bool) -> Bool {
        let fim = Date().addingTimeInterval(segundos); var e: [String: Any] = [:]
        while Date() < fim { e = estado(); if f(e) { anota(nome, true); return true }; Thread.sleep(forTimeInterval: 1) }
        anota(nome, false, "\(e)"); return false
    }
    func toca(_ app: XCUIApplication, _ x: CGFloat, _ y: CGFloat) { app.coordinate(withNormalizedOffset: CGVector(dx: x, dy: y)).tap() }
    func acha(_ app: XCUIApplication, _ nomes: [String], _ segundos: Double = 6) -> XCUIElement? {
        let p = NSCompoundPredicate(orPredicateWithSubpredicates: nomes.map { NSPredicate(format: "label ==[c] %@ OR identifier ==[c] %@", $0, $0) }), fim = Date().addingTimeInterval(segundos)
        repeat { for q in [app.buttons, app.cells, app.links, app.staticTexts] { let e = q.matching(p).firstMatch; if e.exists && e.isHittable { return e } } } while Date() < fim
        return nil
    }

    /// primeiro toque de som, com até 3 tentativas. Cada uma parte do jogo aberto do zero e vale um toque só: um segundo toque na mesma página não conta.
    /// A tentativa que falhou fica anotada como aviso, com o que a página contou. Falhou em todas: reprova
    func primeiroToque(_ nome: String, _ app: XCUIApplication, _ reabrir: () -> Void, _ aberto: ([String: Any]) -> Bool) {
        var e: [String: Any] = [:]
        for vez in 1...3 {
            if vez > 1 { reabrir(); let fim = Date().addingTimeInterval(240); while Date() < fim && !aberto(estado()) { Thread.sleep(forTimeInterval: 1) }; Thread.sleep(forTimeInterval: 6) }
            toca(app, 0.5, 0.6); let fim = Date().addingTimeInterval(30)
            while Date() < fim { e = estado(); if e["som"] as? String == "running" { anota(nome, true); return }; Thread.sleep(forTimeInterval: 1) }
            _ = pede("nota", "aviso|\(nome): não na tentativa \(vez)|\(e)"); foto("som-tentativa-\(vez)")
        }
        anota(nome, false, "3 tentativas; \(e)")
    }

    func testTudo() throws {
        XCUIDevice.shared.orientation = .portrait
        // na primeira vez que abre, o Safari às vezes esquece o endereço e fica na tela inicial dele: pede de novo até a página responder
        safari.launch(); Thread.sleep(forTimeInterval: 5); for n in ["Continue", "Not Now", "Close"] { if let b = acha(safari, [n], 1) { b.tap() } }
        var chegou = false; for _ in 0..<4 where !chegou { XCUIDevice.shared.system.open(URL(string: "\(site)/inicio.html")!); for _ in 0..<20 where !chegou { Thread.sleep(forTimeInterval: 1); chegou = pede("ultimo").contains("inicio.html") } }
        anota("site: a página inicial abre", chegou); Thread.sleep(forTimeInterval: 3)
        foto("1-site"); let botao = acha(safari, ["Instalar no iPhone"], 10); anota("site: aparece Instalar no iPhone", botao != nil, botao == nil ? botoes(safari) : ""); anota("site: não aparece o APK", chegou && acha(safari, ["Baixar para Android"], 1) == nil)
        // o botão nasce encostado na barra de baixo do Safari, que fica por cima e pega o toque: rola um pouco, como faz uma pessoa
        // num Mac lento a página responde antes de ser desenhada, e o toque se perde: enquanto não chegou, rola e toca de novo
        let chegouNoPasso: ([String: Any]) -> Bool = { let y = $0["passos"] as? Double ?? 9999; return y < 300 && y > -300 }
        for _ in 0..<5 where !chegouNoPasso(estado()) {
            safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.6)).press(forDuration: 0.1, thenDragTo: safari.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.4))); Thread.sleep(forTimeInterval: 2)
            acha(safari, ["Instalar no iPhone"], 10)?.tap(); for _ in 0..<10 where !chegouNoPasso(estado()) { Thread.sleep(forTimeInterval: 1) }
        }
        ate("site: o botão leva ao passo a passo", 20, chegouNoPasso); foto("2-passo-a-passo")

        _ = pede("zera"); XCUIDevice.shared.system.open(URL(string: "\(site)/#jogar")!)
        ate("Safari: o jogo abre", 240) { $0["pronto"] as? Bool == true }; Thread.sleep(forTimeInterval: 4); foto("3-safari-em-pe")
        // fecha o Safari e abre o jogo de novo, para tentar outra vez um passo de interface
        func reabreSafari() { safari.terminate(); Thread.sleep(forTimeInterval: 3); _ = pede("zera"); XCUIDevice.shared.system.open(URL(string: "\(site)/#jogar")!) }
        primeiroToque("Safari: o som liga no primeiro toque", safari, reabreSafari) { $0["pronto"] as? Bool == true }
        XCUIDevice.shared.orientation = .landscapeLeft; ate("Safari: deitado, o jogo acompanha", 30) { ($0["larg"] as? Double ?? 0) > ($0["alt"] as? Double ?? 9999) }; Thread.sleep(forTimeInterval: 4); foto("4-safari-deitado")
        XCUIDevice.shared.orientation = .portrait; Thread.sleep(forTimeInterval: 3)
        _ = pede("zera"); XCUIDevice.shared.system.open(URL(string: "\(site)/#jogar")!); ate("Safari: abre de novo", 240) { $0["pronto"] as? Bool == true }

        // Compartilhar > Adicionar à Tela de Início
        // o robô às vezes abre outro menu do Safari: fecha, abre o jogo de novo e procura outra vez. Só reprova se não achar em nenhuma das 3 vezes
        var partilha: XCUIElement? = nil
        for vez in 1...3 where partilha == nil {
            if vez > 1 {
                _ = pede("nota", "aviso|Safari: botão Compartilhar: não na tentativa \(vez - 1)|\(botoes(safari).prefix(1500))"); reabreSafari()
                let fim = Date().addingTimeInterval(240); while Date() < fim && estado()["pronto"] as? Bool != true { Thread.sleep(forTimeInterval: 1) }; Thread.sleep(forTimeInterval: 6)
            }
            partilha = acha(safari, ["ShareButton", "Share"], 3)
            for n in ["MoreMenuButton", "More", "MoreButton", "PageFormatMenuButton", "Page Menu"] where partilha == nil { if let b = acha(safari, [n], 1) { b.tap(); Thread.sleep(forTimeInterval: 2); partilha = acha(safari, ["ShareButton", "Share", "Share…", "Share..."], 3); if partilha == nil { foto("5-menu-\(n)") } } }
        }
        anota("Safari: botão Compartilhar", partilha != nil, partilha == nil ? botoes(safari) : ""); partilha?.tap(); Thread.sleep(forTimeInterval: 4); foto("5-compartilhar")
        // no simulador a folha de compartilhar abre vazia e demora a se encher; às vezes só na segunda vez
        let folhas = [safari, casa, XCUIApplication(bundleIdentifier: "com.apple.SharingUIService"), XCUIApplication(bundleIdentifier: "com.apple.ActivityViewService")]
        func naFolha(_ nomes: [String], _ segundos: Double) -> XCUIElement? { let fim = Date().addingTimeInterval(segundos); repeat { for a in folhas where a.state == .runningForeground || a.state == .runningBackground { if let e = acha(a, nomes, 0) { return e } } } while Date() < fim; return nil }
        var opcao: XCUIElement? = nil
        for vez in 0..<3 where opcao == nil {
            // folha vazia que não se enche: fecha o Safari, abre o jogo de novo e tenta outra vez, como faria uma pessoa
            if vez > 0 {
                foto("5-folha-vazia"); safari.terminate(); Thread.sleep(forTimeInterval: 3); _ = pede("zera"); XCUIDevice.shared.system.open(URL(string: "\(site)/#jogar")!)
                let fim = Date().addingTimeInterval(240); while Date() < fim && estado()["pronto"] as? Bool != true { Thread.sleep(forTimeInterval: 1) }; Thread.sleep(forTimeInterval: 6)
                if let b = acha(safari, ["ShareButton", "Share"], 3) { b.tap() } else if let m = acha(safari, ["MoreMenuButton", "More"], 3) { m.tap(); Thread.sleep(forTimeInterval: 2); acha(safari, ["ShareButton", "Share", "Share…", "Share..."], 5)?.tap() }
                Thread.sleep(forTimeInterval: 4)
            }
            let cheia = naFolha(["Copy", "Add to Home Screen", "View More", "Edit Actions…"], 90); foto("5-folha-\(vez)"); if cheia == nil { continue }
            opcao = naFolha(["Add to Home Screen"], 2)
            // três jeitos de abrir a lista inteira, em rodízio: deslizar a tela, o "More" da fila de ações (há outro "More", o dos apps) e puxar a folha pelo topo
            let mais = safari.cells.matching(NSPredicate(format: "identifier == 'actionGroupCell' AND label == 'More'")).firstMatch
            for i in 0..<9 where opcao == nil {
                if let m = naFolha(["View More", "Show More"], 1) { m.tap() } else if i % 3 == 1 && mais.exists && mais.isHittable { mais.tap() }
                else if i % 3 == 2 { safari.coordinate(withNormalizedOffset: CGVector(dx: 0.7, dy: 0.6)).press(forDuration: 0.2, thenDragTo: safari.coordinate(withNormalizedOffset: CGVector(dx: 0.7, dy: 0.1))) } else { safari.swipeUp() }
                Thread.sleep(forTimeInterval: 3); opcao = naFolha(["Add to Home Screen"], 4)
            }
        }
        anota("Compartilhar: Adicionar à Tela de Início", opcao != nil, opcao == nil ? folhas.map { "\($0.state.rawValue)" }.joined(separator: ",") + String(safari.debugDescription.suffix(5000)) : ""); guard opcao != nil else { foto("6-adicionar"); return }; opcao?.tap(); Thread.sleep(forTimeInterval: 6); foto("6-adicionar")
        let por = opcao == nil ? nil : naFolha(["Add"], 30); anota("o botão Adicionar", por != nil, por == nil ? botoes(safari) : ""); 
        // o botão nasce cinza, até o iPhone ler o nome e o ícone do jogo: só toca quando ele acende, e espera a janela fechar
        if let b = por { for _ in 0..<60 where !b.isEnabled { Thread.sleep(forTimeInterval: 1) }; anota("o botão Adicionar acende", b.isEnabled); b.tap(); Thread.sleep(forTimeInterval: 10) }
        // num Mac lento o ícone demora a aparecer: volta para a primeira página de ícones e procura de novo, por até 2 minutos
        let icone = casa.icons["CroacXpress"].firstMatch, limite = Date().addingTimeInterval(120)
        repeat { XCUIDevice.shared.press(.home); Thread.sleep(forTimeInterval: 3); for _ in 0..<2 where !(icone.exists && icone.isHittable) { casa.swipeLeft(); Thread.sleep(forTimeInterval: 2) } } while !(icone.exists && icone.isHittable) && Date() < limite
        anota("o ícone está na Tela de Início", icone.exists); foto("7-icone"); guard icone.exists else { return }

        // pelo ícone
        let web = XCUIApplication(bundleIdentifier: "com.apple.webapp")
        func reabre() { web.terminate(); XCUIDevice.shared.press(.home); Thread.sleep(forTimeInterval: 3); for _ in 0..<4 where !icone.isHittable { casa.swipeLeft(); Thread.sleep(forTimeInterval: 1) }; _ = pede("zera"); icone.tap() }
        _ = pede("zera"); icone.tap(); let abriu = ate("ícone: abre direto no jogo", 240) { $0["pronto"] as? Bool == true && $0["instalado"] as? Bool == true }; Thread.sleep(forTimeInterval: 4); foto("8-app-em-pe"); guard abriu else { return }
        primeiroToque("ícone: o som liga no primeiro toque", casa, reabre) { $0["pronto"] as? Bool == true && $0["instalado"] as? Bool == true }
        XCUIDevice.shared.orientation = .landscapeLeft; ate("ícone: deitado e em tela cheia", 30) { ($0["larg"] as? Double ?? 0) > ($0["alt"] as? Double ?? 9999) && ($0["alt"] as? Double ?? 0) >= ($0["telaMenor"] as? Double ?? 9999) - 1 }; Thread.sleep(forTimeInterval: 4); foto("9-app-deitado")
        _ = pede("ordem?o=guardar"); ate("ícone: o progresso é gravado", 20) { $0["marca"] as? String == "fica" }
        _ = pede("ordem?o=comprar"); var pagou = false; for _ in 0..<20 { Thread.sleep(forTimeInterval: 1); if pede("ultimo").contains("checkout.stripe.com") { pagou = true; break } }
        anota("ícone: a página de pagamento abre", pagou, pede("ultimo")); Thread.sleep(forTimeInterval: 2); foto("10-pagamento"); _ = pede("zera"); _ = pede("ordem?o=pagar")
        ate("ícone: pagou e voltou com o Passe", 240) { ($0["passe"] as? Bool) == true }; Thread.sleep(forTimeInterval: 3); foto("11-passe"); anota("depois de pagar, ainda no app instalado", estado()["instalado"] as? Bool == true, pede("ultimo"))

        // fecha o app de verdade e abre de novo
        XCUIDevice.shared.orientation = .portrait; web.terminate(); XCUIDevice.shared.press(.home); Thread.sleep(forTimeInterval: 3)
        for _ in 0..<4 where !icone.isHittable { casa.swipeLeft(); Thread.sleep(forTimeInterval: 1) }   // fechar o app volta para a primeira página de ícones, e o do jogo está na segunda
        _ = pede("zera"); anota("o ícone continua na Tela de Início", icone.isHittable); if icone.isHittable { icone.tap() }
        ate("fechou e abriu: progresso e Passe continuam", 240) { $0["instalado"] as? Bool == true && $0["pronto"] as? Bool == true && $0["marca"] as? String == "fica" && $0["guardouPasse"] as? Bool == true }; foto("12-abriu-de-novo")

        // troca de versão no app instalado. A "antiga" é a que estava no site em 01/01/2027 (testar.sh); a nova é a desta branch
        let nova: ([String: Any]) -> Bool = { ($0["principal"] as? String ?? "").hasPrefix("js/main-") }, antiga: ([String: Any]) -> Bool = { $0["principal"] as? String == "js/main.js" }, aberto: ([String: Any]) -> Bool = { $0["pronto"] as? Bool == true && $0["instalado"] as? Bool == true }
        ate("versão: o app recebe o manifest", 10) { $0["manifesto"] as? Bool == true }
        // 1) com o jogo aberto, sai outra versão: o aviso aparece e um toque troca
        Thread.sleep(forTimeInterval: 15); _ = pede("dist?pasta=antiga/dist"); _ = pede("ordem?o=procurar")
        if ate("versão: o aviso aparece com o jogo aberto", 240, { $0["aviso"] is [Double] }) {
            foto("13-aviso"); if let p = estado()["aviso"] as? [Double] { _ = pede("zera"); toca(casa, p[0], p[1]) }
            ate("versão: um toque no aviso troca", 240) { antiga($0) && aberto($0) }
        }
        // 2) o aparelho com a versão antiga: a nova é publicada, baixa com o jogo aberto e entra na abertura seguinte, sem ninguém fazer nada
        reabre(); ate("versão antiga: abre pelo ícone", 240) { antiga($0) && aberto($0) }; foto("14-versao-antiga")
        _ = pede("dist?pasta=dist"); reabre(); ate("versão antiga: baixa a nova sozinha", 240) { nova($0) || $0["baixada"] as? Bool == true }
        // fechado à força logo depois de baixar, o iPhone pode ainda não ter gravado a versão nova: aí ele baixa outra vez e a troca fica para a outra abertura.
        // Então: fica um pouco no jogo, como uma pessoa, e vale a primeira ou a segunda abertura. Qual foi fica anotado, com o que a página contou
        Thread.sleep(forTimeInterval: 15)
        for vez in 1...2 {
            reabre(); let fim = Date().addingTimeInterval(240); var e: [String: Any] = [:]
            while Date() < fim { e = estado(); if aberto(e) && (nova(e) || e["baixada"] as? Bool == true) { break }; Thread.sleep(forTimeInterval: 1) }
            if nova(e) { _ = pede("nota", "aviso|versão nova: entrou na abertura \(vez)|"); break }
            _ = pede("nota", "aviso|versão nova: ainda a antiga na abertura \(vez)|\(e)"); if vez == 1 { Thread.sleep(forTimeInterval: 15) }
        }
        ate("versão nova: entra sozinha, com o progresso e o Passe", 60) { nova($0) && aberto($0) && $0["marca"] as? String == "fica" && $0["guardouPasse"] as? Bool == true }; Thread.sleep(forTimeInterval: 3); foto("15-versao-nova")
    }
}
