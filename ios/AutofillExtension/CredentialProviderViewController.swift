import AuthenticationServices
import UIKit

/// The system password sheet: checks the user, then lets them pick a login to fill.
final class CredentialProviderViewController: ASCredentialProviderViewController {
  private var services: [ASCredentialServiceIdentifier] = []
  private var logins: [AutofillLogin] = []
  private var sections: [(title: String, isMatch: Bool, rows: [AutofillLogin])] = []

  private let tableView = UITableView(frame: .zero, style: .insetGrouped)
  private let searchBar = UISearchBar()
  private let emptyLabel = UILabel()

  private func text(_ key: String) -> String { NSLocalizedString("autofill.\(key)", comment: "") }

  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = .systemGroupedBackground

    let bar = UINavigationBar()
    let item = UINavigationItem(title: "My Password Vault")
    item.leftBarButtonItem = UIBarButtonItem(
      barButtonSystemItem: .cancel, target: self, action: #selector(cancelTapped))
    bar.items = [item]

    searchBar.placeholder = text("search")
    searchBar.delegate = self
    searchBar.searchBarStyle = .minimal
    searchBar.autocapitalizationType = .none
    searchBar.isHidden = true

    tableView.dataSource = self
    tableView.delegate = self
    tableView.keyboardDismissMode = .onDrag
    emptyLabel.numberOfLines = 0
    emptyLabel.textAlignment = .center
    emptyLabel.textColor = .secondaryLabel
    emptyLabel.font = .preferredFont(forTextStyle: .body)

    let stack = UIStackView(arrangedSubviews: [bar, searchBar, tableView])
    stack.axis = .vertical
    stack.translatesAutoresizingMaskIntoConstraints = false
    view.addSubview(stack)
    NSLayoutConstraint.activate([
      stack.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
      stack.leadingAnchor.constraint(equalTo: view.leadingAnchor),
      stack.trailingAnchor.constraint(equalTo: view.trailingAnchor),
      stack.bottomAnchor.constraint(equalTo: view.bottomAnchor),
    ])
  }

  // MARK: Requests from the system

  /// The user opened the password sheet from a login field.
  override func prepareCredentialList(for serviceIdentifiers: [ASCredentialServiceIdentifier]) {
    services = serviceIdentifiers
    unlock { [weak self] logins in
      self?.logins = logins
      self?.showList(matching: "")
    }
  }

  /// A suggestion above the keyboard was tapped. Filling always needs the user's check.
  override func provideCredentialWithoutUserInteraction(for credentialIdentity: ASPasswordCredentialIdentity) {
    fail(.userInteractionRequired)
  }

  override func prepareInterfaceToProvideCredential(for credentialIdentity: ASPasswordCredentialIdentity) {
    unlock { [weak self] logins in
      guard let self else { return }
      guard
        let login = logins.first(where: {
          $0.id == credentialIdentity.recordIdentifier && $0.matches(credentialIdentity.serviceIdentifier)
        })
      else { return self.fail(.credentialIdentityNotFound) }
      self.fill(login)
    }
  }

  // MARK: Filling

  private func unlock(_ done: @escaping ([AutofillLogin]) -> Void) {
    let reason = text("unlock")
    DispatchQueue.global(qos: .userInitiated).async {
      let result = Result { try AutofillStore.read(reason: reason) }
      DispatchQueue.main.async { [weak self] in
        switch result {
        case .success(let logins): done(logins)
        case .failure: self?.fail(.userCanceled)
        }
      }
    }
  }

  private func fill(_ login: AutofillLogin) {
    extensionContext.completeRequest(
      withSelectedCredential: ASPasswordCredential(user: login.username, password: login.password))
  }

  private func fail(_ code: ASExtensionError.Code) {
    extensionContext.cancelRequest(withError: ASExtensionError(code))
  }

  @objc private func cancelTapped() { fail(.userCanceled) }

  private func showList(matching query: String) {
    let needle = query.trimmingCharacters(in: .whitespaces).lowercased()
    let found = logins.filter { needle.isEmpty || "\($0.site) \($0.username)".lowercased().contains(needle) }
    let isMatch = { (login: AutofillLogin) in self.services.contains { login.matches($0) } }
    sections = [
      (text("forThisSite"), true, found.filter(isMatch)),
      (text("otherLogins"), false, found.filter { !isMatch($0) }),
    ].filter { !$0.2.isEmpty }
    searchBar.isHidden = logins.isEmpty
    emptyLabel.text = text(logins.isEmpty ? "empty" : "nothingFound")
    tableView.backgroundView = found.isEmpty ? emptyLabel : nil
    tableView.reloadData()
  }

  private var targetName: String {
    guard let service = services.first else { return "?" }
    return URL(string: service.identifier)?.host ?? service.identifier
  }

  private func confirm(_ login: AutofillLogin) {
    let alert = UIAlertController(
      title: login.site, message: String(format: text("confirm"), targetName), preferredStyle: .alert)
    alert.addAction(UIAlertAction(title: text("cancel"), style: .cancel))
    alert.addAction(UIAlertAction(title: text("fill"), style: .default) { [weak self] _ in self?.fill(login) })
    present(alert, animated: true)
  }
}

extension CredentialProviderViewController: UITableViewDataSource, UITableViewDelegate, UISearchBarDelegate {
  func numberOfSections(in tableView: UITableView) -> Int { sections.count }

  func tableView(_ tableView: UITableView, titleForHeaderInSection section: Int) -> String? {
    sections[section].title
  }

  func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
    sections[section].rows.count
  }

  func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
    let cell = tableView.dequeueReusableCell(withIdentifier: "login") ?? UITableViewCell(style: .subtitle, reuseIdentifier: "login")
    let login = sections[indexPath.section].rows[indexPath.row]
    var content = cell.defaultContentConfiguration()
    content.text = login.site
    content.secondaryText = login.username.isEmpty ? text("noUsername") : login.username
    content.secondaryTextProperties.color = .secondaryLabel
    cell.contentConfiguration = content
    return cell
  }

  func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
    tableView.deselectRow(at: indexPath, animated: true)
    let section = sections[indexPath.section]
    let login = section.rows[indexPath.row]
    if section.isMatch { fill(login) } else { confirm(login) }
  }

  func searchBar(_ searchBar: UISearchBar, textDidChange searchText: String) { showList(matching: searchText) }

  func searchBarSearchButtonClicked(_ searchBar: UISearchBar) { searchBar.resignFirstResponder() }
}
