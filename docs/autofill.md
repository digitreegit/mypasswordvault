# Autofill

| Where | How it fills | Code |
|---|---|---|
| Desktop browsers | Key icon inside login fields, saved logins in a menu | `extension/` |
| Android 9+ | System autofill service | `android/.../PasswordAutofillService.java` |
| iOS 15+ | AutoFill credential provider extension | `ios/AutofillExtension/` |

All three use one rule for which logins belong to a site: same registrable domain, and an `https`
login is never filled on an `http` page. It lives in `src/lib/siteMatch.ts`; the native copies are
`LoginForm.matches` (Android) and `AutofillLogin.matches` (iOS).

## Browser extension

- `npm run extension:build` writes `dist-extension/{chromium,firefox,safari}` and the zip files for the stores.
- `npm run extension:build -- --dev` also trusts `http://localhost:5173`. Never publish that build.
- `npm run extension:build -- --safari-app` also creates the Mac app project that Safari needs.
- Chrome, Edge, Brave, Opera and Vivaldi use the `chromium` build.
- Store text, privacy answers and images are in `extension/store/`.
- After a store approves the extension, put its address in `src/lib/extensionStores.ts`. Until then
  onboarding and Settings say it is not available yet.

The extension has no key of its own. The unlocked web vault sends it the logins, which stay in
`storage.session` (memory only) until the vault locks, the auto-lock time passes, or the computer locks.
Pages get usernames for their own site, and a password only after a click on the menu.

## Android

The app encrypts the logins with a key in the Android Keystore. Reading them needs a fingerprint, face or
device PIN each time. The file is deleted on sign-out and when the switch is turned off.

- The address of a page is trusted only from the browsers listed in `LoginForm.java`. In any other app the
  user picks a login and confirms the app's name.
- Chrome uses Google's autofill until "Autofill using another service" is chosen in its settings. The app
  has a button that opens that page.

## iOS

The logins are one Keychain item, limited to this device and released after Face ID, Touch ID or the
passcode. The app and the extension share it through a keychain access group.

Before the first signed build, turn on **AutoFill Credential Provider** for both App IDs in the Apple
Developer account: `com.skyface.mypasswordvault` and `com.skyface.mypasswordvault.autofill`.
