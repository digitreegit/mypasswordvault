# Store listing

Files to upload: `dist-extension/chromium.zip` (Chrome, Edge, Opera) and `dist-extension/firefox.zip`.
Build them with `npm run extension:build`, never with `--dev`.

- Name and short description come from the extension itself, in 13 languages.
- Category: Productivity / Tools (Chrome, Edge), Privacy & Security (Firefox)
- Website: https://mypasswordvault.app
- Support: contact@skyface.com
- Privacy policy: https://mypasswordvault.app/privacy.html
- Images: `screenshot-1.png` to `screenshot-3.png`, `promo-440x280.png`, `promo-1400x560.png`, `logo-300.png` (Edge)

## Description (English)

Fill the logins saved in your My Password Vault with one click.

Unlock your vault at mypasswordvault.app and a small key icon appears in login fields. Click it, choose a login, and your username and password are filled in.

• Shows only the logins saved for the site you are on
• Never fills a login on a site it was not saved for
• Search your logins and copy a password from the toolbar
• Locks when your vault locks, when your computer locks, or when you close the browser
• Turn autofill off at any time

Your logins pass from your open vault to the extension inside your browser. The extension keeps them in memory only and sends nothing to us or to anyone else.

You need a My Password Vault account. The extension fills saved logins; add new ones in the vault.

## Description (Korean)

My Password Vault에 저장한 로그인을 클릭 한 번으로 입력하세요.

mypasswordvault.app에서 보관함을 잠금 해제하면 로그인 입력란에 작은 열쇠 아이콘이 나타납니다. 아이콘을 누르고 로그인을 고르면 사용자 이름과 비밀번호가 입력됩니다.

• 지금 보고 있는 사이트에 저장한 로그인만 표시
• 저장하지 않은 사이트에는 입력하지 않음
• 도구 모음에서 로그인 검색 및 비밀번호 복사
• 보관함이나 컴퓨터가 잠기거나 브라우저를 닫으면 함께 잠김
• 언제든 자동 입력 끄기 가능

로그인 정보는 열려 있는 보관함에서 확장 프로그램으로 브라우저 안에서만 전달됩니다. 확장 프로그램은 이를 메모리에만 보관하며, 당사나 다른 누구에게도 보내지 않습니다.

My Password Vault 계정이 필요합니다. 새 로그인은 보관함에서 추가하세요.

## Privacy answers

**Single purpose:** Fill logins saved in My Password Vault into the login forms of the sites they were saved for.

| Permission | Why |
| --- | --- |
| `storage` | Keeps the unlocked logins in session storage (memory only) and saves the autofill on/off setting. |
| `alarms` | Clears the logins from memory when the vault's auto-lock time is reached. |
| `idle` | Clears the logins from memory when the computer is locked. |
| `scripting` | Connects vault tabs that were already open when the extension is installed, so no reload is needed. It runs only the packaged file `vault-bridge.js`, on mypasswordvault.app. |
| Access to all sites | People save logins for any website. The extension has to find the login fields on the page to show its icon and fill the login the person picks. |

- Remote code: no. All code is in the package.
- Data types: authentication information. It is handled inside the browser only and is not sent to a server.
- Not sold, not used for anything but the single purpose, not used for credit decisions.
- Firefox data declaration: `none`, because nothing leaves the browser.

## Notes for reviewers

1. Create a free account at https://mypasswordvault.app/app/ and set a master password.
2. Add a login with the address of any site that has a login form.
3. Keep the vault tab open and unlocked, then open that site.
4. Click the key icon in the login field and choose the login.

The code is bundled with esbuild and is not minified. It has no network requests of its own.
