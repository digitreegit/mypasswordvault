import AuthenticationServices
import Capacitor
import UIKit

/// Lets the vault WebView hand its logins to the iOS autofill extension.
@objc(VaultAutofillPlugin)
public class VaultAutofillPlugin: CAPPlugin, CAPBridgedPlugin {
  public let identifier = "VaultAutofillPlugin"
  public let jsName = "VaultAutofill"
  public let pluginMethods: [CAPPluginMethod] = [
    CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
    CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
  ]

  /// Kept so suggestions appear right after the user turns the provider on in Settings.
  private var identities: [ASPasswordCredentialIdentity] = []

  @objc func status(_ call: CAPPluginCall) { resolveStatus(call) }

  @objc func save(_ call: CAPPluginCall) {
    guard let raw = call.getArray("logins"),
      let data = try? JSONSerialization.data(withJSONObject: raw),
      let logins = try? JSONDecoder().decode([AutofillLogin].self, from: data)
    else { return call.reject("Invalid logins") }
    do {
      try AutofillStore.save(logins)
    } catch {
      // Nothing about the logins goes into the message or the log.
      AutofillStore.clear()
      return call.reject("Could not store logins for autofill")
    }
    // Site and username only; iOS shows them above the keyboard.
    identities = logins.filter { !$0.domain.isEmpty && !$0.username.isEmpty }.map {
      ASPasswordCredentialIdentity(
        serviceIdentifier: ASCredentialServiceIdentifier(identifier: $0.domain, type: .domain),
        user: $0.username, recordIdentifier: $0.id)
    }
    resolveStatus(call)
  }

  @objc func clear(_ call: CAPPluginCall) {
    AutofillStore.clear()
    identities = []
    ASCredentialIdentityStore.shared.removeAllCredentialIdentities { [weak self] _, _ in self?.resolveStatus(call) }
  }

  @objc func openSettings(_ call: CAPPluginCall) {
    DispatchQueue.main.async {
      if #available(iOS 17.0, *) {
        ASSettingsHelper.openCredentialProviderAppSettings { _ in call.resolve() }
      } else if let url = URL(string: UIApplication.openSettingsURLString) {
        UIApplication.shared.open(url) { _ in call.resolve() }
      }
    }
  }

  private func resolveStatus(_ call: CAPPluginCall) {
    let enabled = AutofillStore.isEnabled
    ASCredentialIdentityStore.shared.getState { [weak self] state in
      if state.isEnabled, enabled, let identities = self?.identities, !identities.isEmpty {
        ASCredentialIdentityStore.shared.replaceCredentialIdentities(with: identities)
      }
      call.resolve([
        "supported": AutofillStore.isSupported,
        "enabled": enabled,
        "systemEnabled": state.isEnabled,
      ])
    }
  }
}

/// The Capacitor screen with this app's own plugin added.
class VaultBridgeViewController: CAPBridgeViewController {
  override func capacitorDidLoad() {
    bridge?.registerPluginInstance(VaultAutofillPlugin())
  }
}
