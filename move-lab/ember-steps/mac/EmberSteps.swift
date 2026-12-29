import AppKit
import WebKit

final class EmberApp: NSObject, NSApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    private let saveKey = "EmberStepsSanctuary"
    private var window: NSWindow?

    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        let controller = WKUserContentController()
        controller.add(self, name: "sanctuaryStore")
        let archived = UserDefaults.standard.string(forKey: saveKey) ?? "{\"days\":{}}"
        if let json = try? JSONEncoder().encode(archived), let literal = String(data: json, encoding: .utf8) {
            controller.addUserScript(WKUserScript(
                source: "window.emberNativeState = " + literal + ";",
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            ))
        }
        config.userContentController = controller
        let browser = WKWebView(frame: .zero, configuration: config)
        browser.navigationDelegate = self
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 1100, height: 820),
            styleMask: [.titled, .closable, .miniaturizable, .resizable],
            backing: .buffered,
            defer: false
        )
        window.title = "Ember Steps"
        window.minSize = NSSize(width: 420, height: 620)
        window.contentView = browser
        window.center()
        self.window = window
        let resources = Bundle.main.resourceURL!.appendingPathComponent("Game", isDirectory: true)
        browser.loadFileURL(resources.appendingPathComponent("index.html"), allowingReadAccessTo: resources)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              let state = message.body as? String,
              state.utf8.count < 2_000_000 else { return }
        UserDefaults.standard.set(state, forKey: saveKey)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        let game = Bundle.main.resourceURL!.appendingPathComponent("Game", isDirectory: true)
        let isGameFile = url?.isFileURL == true &&
            url!.resolvingSymlinksInPath().path.hasPrefix(game.resolvingSymlinksInPath().path + "/")
        decisionHandler(isGameFile ? .allow : .cancel)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
let delegate = EmberApp()
let menu = NSMenu()
let item = NSMenuItem()
let appMenu = NSMenu()
appMenu.addItem(withTitle: "Quit Ember Steps", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
item.submenu = appMenu
menu.addItem(item)
app.mainMenu = menu
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
