import AuthenticationServices
import Foundation
import LocalAuthentication
import Security

struct AutofillLogin: Codable {
  let id: String
  let site: String
  let username: String
  let password: String
  let host: String
  let domain: String
  let httpAllowed: Bool

  /// The same rule as `entryMatchesPage` in src/lib/siteMatch.ts.
  func matches(_ service: ASCredentialServiceIdentifier) -> Bool {
    guard !domain.isEmpty else { return false }
    var host = service.identifier.lowercased()
    if service.type == .URL {
      guard let url = URL(string: service.identifier), let urlHost = url.host else { return false }
      if url.scheme?.lowercased() == "http" && !httpAllowed { return false }
      host = urlHost.lowercased()
    }
    return host == domain || host.hasSuffix("." + domain)
  }
}

enum AutofillStoreError: Error {
  case unavailable
  case keychain(OSStatus)
}

/// The logins autofill may use, shared by the app and its autofill extension.
///
/// They are one Keychain item that never leaves this device, needs a device passcode to exist,
/// and is released only after Face ID, Touch ID or the passcode.
enum AutofillStore {
  private static let account = "autofill-logins-v1"
  private static let service = "com.skyface.mypasswordvault.autofill"

  private static var baseQuery: [CFString: Any] {
    var query: [CFString: Any] = [
      kSecClass: kSecClassGenericPassword,
      kSecAttrService: service,
      kSecAttrAccount: account,
      kSecUseDataProtectionKeychain: true,
    ]
    if let group = Bundle.main.object(forInfoDictionaryKey: "AutofillKeychainGroup") as? String, !group.isEmpty {
      query[kSecAttrAccessGroup] = group
    }
    return query
  }

  static var isSupported: Bool {
    LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: nil)
  }

  /// Checks for the item without asking for Face ID.
  static var isEnabled: Bool {
    let context = LAContext()
    context.interactionNotAllowed = true
    var query = baseQuery
    query[kSecUseAuthenticationContext] = context
    let status = SecItemCopyMatching(query as CFDictionary, nil)
    return status == errSecSuccess || status == errSecInteractionNotAllowed
  }

  static func save(_ logins: [AutofillLogin]) throws {
    guard isSupported,
      let access = SecAccessControlCreateWithFlags(
        nil, kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly, .userPresence, nil)
    else { throw AutofillStoreError.unavailable }
    let data = try JSONEncoder().encode(logins)
    // Replacing instead of updating: an update would ask for Face ID.
    SecItemDelete(baseQuery as CFDictionary)
    var query = baseQuery
    query[kSecAttrAccessControl] = access
    query[kSecValueData] = data
    let status = SecItemAdd(query as CFDictionary, nil)
    guard status == errSecSuccess else { throw AutofillStoreError.keychain(status) }
  }

  /// Shows Face ID, Touch ID or the passcode. Call off the main thread.
  static func read(reason: String) throws -> [AutofillLogin] {
    let context = LAContext()
    context.localizedReason = reason
    var query = baseQuery
    query[kSecUseAuthenticationContext] = context
    query[kSecReturnData] = true
    var result: CFTypeRef?
    let status = SecItemCopyMatching(query as CFDictionary, &result)
    if status == errSecItemNotFound { return [] }
    guard status == errSecSuccess, let data = result as? Data else { throw AutofillStoreError.keychain(status) }
    return try JSONDecoder().decode([AutofillLogin].self, from: data)
  }

  static func clear() {
    SecItemDelete(baseQuery as CFDictionary)
  }
}
