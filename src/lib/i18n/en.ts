/** Base strings (English). Other locales spread this and override. */
export const MESSAGES_EN: Record<string, string> = {
  "errors.accountVaultUnavailable": "Could not safely load this account’s vault. Check your connection and try again.",
  "app.retry": "Try again",
  "legal.privacyPolicy": "Privacy Policy",
  "legal.termsOfUse": "Terms of Use",

  "app.loading": "Loading…",
  "app.authLoading": "Checking your session…",
  "app.brandName": "My Password Vault",

  "keyboard.toolbarAria": "Keyboard navigation",
  "keyboard.previousField": "Previous field",
  "keyboard.nextField": "Next field",
  "keyboard.done": "Done",

  "launch.splashSubtitle": "Secure passwords, synced across your devices.",
  "launch.skip": "Skip",
  "launch.getStarted": "Get started",
  "launch.onboardCarouselAria": "Getting started",
  "launch.onboardDotsAria": "Onboarding progress",
  "launch.onboard1ArtLabel": "Open safe with calendar and password notes",
  "launch.onboard1Title": "Local-first vault like a spreadsheet",
  "launch.onboard1Body":
    "Move off spreadsheets and sticky notes into a vault made for passwords.",
  "launch.onboard2ArtLabel": "Phone lock with shield and security key",
  "launch.onboard2Title": "Encrypted and passkey-ready",
  "launch.onboard2Body":
    "Your data stays encrypted on device. Unlock quickly with a passkey or backup sign-in.",
  "launch.onboard3ArtLabel": "Laptop and phone syncing through the cloud",
  "launch.onboard3Title": "Sync across web and mobile",
  "launch.onboard3Body":
    "Sign in with the same account on every device. Only encrypted ciphertext syncs to the cloud.",
  "launch.onboard4ArtLabel": "Vault connected to your online accounts",
  "launch.onboard4Title": "One vault for every password",
  "launch.onboard4Body":
    "Keep logins organized in a single encrypted vault you control – free to start, upgrade when you need more.",

  "auth.title": "Welcome back",
  "auth.titleSignUp": "Get started",
  "auth.titleForgot": "Forgot your password?",
  "auth.titleNewPassword": "Set a new password",
  "auth.subtitleSignUp": "Create a new account",
  "auth.subtitleForgot":
    "Enter your email and we'll send you a code to reset the password",
  "auth.subtitleNewPassword": "Choose a new password for your account",
  "auth.brandHomeAria": "Go to homepage",
  "auth.subtitle": "Sign in to your account",
  "auth.google": "Continue with Google",
  "auth.apple": "Continue with Apple",
  "auth.appleShareEmailTip":
    "When Apple asks, choose “Share My Email” to sign up with your real email from the start, so the same account works on the web and Android.",
  "auth.lastUsed": "LAST USED",
  "auth.or": "or",
  "auth.email": "Email",
  "auth.emailPlaceholder": "you@example.com",
  "auth.password": "Password",
  "auth.passwordConfirm": "Confirm password",
  "auth.forgotPassword": "Forgot password?",
  "auth.signIn": "Sign in",
  "auth.signUp": "Sign up",
  "auth.sendResetLink": "Send reset code",
  "auth.saveNewPassword": "Save new password",
  "auth.noAccount": "Don't have an account?",
  "auth.hasAccount": "Already have an account?",
  "auth.switchSignUp": "Sign up",
  "auth.switchSignIn": "Sign in",
  "auth.resetSent":
    "If an account exists for that email, we sent a password reset link. Check your inbox and spam folder.",
  "auth.checkEmailConfirm":
    "Check your email to confirm your account, then sign in.",
  "auth.errInvalidCredentials": "Invalid email or password.",
  "auth.errEmailTaken": "An account with this email already exists. Try signing in.",
  "auth.errWeakPassword": "Password must be at least 6 characters.",
  "auth.errResetSend": "Could not send the reset email. Try again later.",
  "auth.errResetNotDeployed":
    "Password reset email is not set up yet. Deploy the send-password-reset Edge Function and Resend secrets (see docs/auth-email-resend.md).",
  "auth.errRecoverySession":
    "This reset link expired or the session was lost. Request a new password reset email and open the latest link in the same browser.",
  "auth.errPasswordMismatch": "Passwords do not match.",
  "auth.termsNotice":
    "By continuing, you agree to MyPasswordVault's __TERMS__ and __PRIVACY__.",
  "auth.oauthHostWarning":
    "This build still uses {{host}} for Google sign-in. Set VITE_SUPABASE_URL to https://auth.mypasswordvault.app in Vercel (or .env locally), then redeploy or restart npm run dev.",
  "auth.errGeneric": "Something went wrong. Try again.",
  "auth.securityNote":
    "We never upload your master password. Google sign-in only identifies you; vault secrets stay encrypted until you unlock with your passkey, or with your master password plus a backup method.",
  "auth.notConfiguredTitle": "Supabase is not configured",
  "auth.notConfiguredBody":
    "Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to a .env file in the project root, then restart the dev server. See README.md for creating the database table and enabling Google sign-in.",

  "auth.faqTitle": "Common questions",
  "auth.faqTrustQ": "Can I trust this app? Is my data safe?",
  "auth.faqTrustA":
    "Your passwords are encrypted on your device before anything is synced. Servers only ever see ciphertext–your master password and plain-text secrets never leave your control in readable form. Google sign-in is only used to tie the encrypted vault to your account.",
  "auth.faqUseQ": "How do I use it? Will it feel simple day to day?",
  "auth.faqUseA":
    "Sign in with Google, choose a strong master password, register a passkey (Face ID, Touch ID, Windows Hello, or phone), then set up a backup authenticator app and save your recovery codes. Day to day, unlock with your passkey–no typing passwords or OTP codes. Auto-lock keeps the vault closed when you step away.",
  "auth.faqWhatAuthenticatorQ":
    "What is a passkey and how do I sign in?",
  "auth.faqWhatAuthenticatorA":
    "A passkey uses your device’s secure hardware (Secure Enclave, TPM, Titan chip, etc.) to prove it’s you–Touch ID, Face ID, fingerprint, or device PIN. The server only stores a public key; your private key never leaves the device. When you unlock, you approve with biometrics or PIN and the device signs a challenge–no password or authenticator code to type.",
  "auth.faqAuthenticatorQ":
    "What are the backup options (authenticator and recovery codes)?",
  "auth.faqAuthenticatorA":
    "If you lose your passkey device, use backup sign-in: your master password plus either a code from your authenticator app (TOTP backup) or a one-time recovery code you saved during setup. Each recovery code works once. You can also restore from your account and re-register a passkey after verifying your master password.",
  "auth.faqIosSyncQ": "How do I sync the iOS app with my web vault?",
  "auth.faqIosSyncA":
    "Cloud sync is tied to your <strong>sign-in account</strong>, not your device. On iOS, if you use <strong>Continue with Apple</strong> and want the same vault as on the web, you must choose <strong>Share My Email</strong> when Apple asks–not <strong>Hide My Email</strong>. Hide My Email creates a private relay address and a <strong>separate account</strong> that will not match a web vault signed in with Google or your normal email. Easiest if you already use the web: tap <strong>Continue with Google</strong> on iOS with the <strong>same email</strong>. If you prefer Apple on iOS, pick Share My Email so your real address matches your web login. Already chose Hide My Email? Turn off My Password Vault under Settings → Apple ID → iCloud → Hide My Email (or at appleid.apple.com → Apps Using Apple ID), sign out in the app, and sign in again.",
  "auth.faqPricingQ": "Is this free or paid?",
  "auth.faqPricingA":
    "You can save up to 25 password entries for free. A one-time $4.99 purchase unlocks unlimited entries on your account forever. Open __PRICING_LINK__ from the app for checkout.",
  "auth.pricingLink": "Plans & pricing",
  "auth.faqContactQ": "Who do I contact if something goes wrong?",
  "auth.faqContactA":
    "Email contact@skyface.com for questions, bug reports, or feedback–we read incoming mail.",
  "auth.faqMasterQ": "What if I forget my master password?",
  "auth.faqMasterA":
    "Nobody (including us) can recover your passwords without your master password. If you lose it you must reset the vault and lose existing entries on that device. Cloud restore and encrypted backup files always require the same master password used when those backups were made.",
  "auth.faqExportQ": "Can I keep an offline backup?",
  "auth.faqExportA":
    "Yes. After you unlock, open Settings → Offline JSON file (advanced) to download an encrypted export. Store it somewhere safe; you will still need the master password from the time of export to open it.",

  "common.cancel": "Cancel",
  "common.close": "Close",
  "common.confirm": "Confirm",
  "common.save": "Save",
  "common.optional": "(optional)",

  "autoLock.m1": "1 min",
  "autoLock.m5": "5 min",
  "autoLock.m15": "15 min",
  "autoLock.m30": "30 min",
  "autoLock.off": "Off",
  "autoLock.offBad": "Off (not recommended)",

  "setup.pageTitle": "Set up",
  "setup.pageTitlePasskey": "Register passkey",
  "setup.pageTitleBackupTotp": "Backup authenticator",
  "setup.pageTitleRecovery": "Recovery codes",
  "setup.stepperAria": "Setup progress",
  "setup.stepPassword": "Master password",
  "setup.stepPasskey": "Passkey",
  "setup.stepBackupTotp": "Authenticator & recovery",
  "setup.stepRecovery": "Recovery code",
  "setup.passkeyHelpTitle": "What is a passkey?",
  "setup.passkeyHelpBody":
    "A passkey uses your device’s secure hardware to prove it’s you – Touch ID, Face ID, fingerprint, or device PIN. Your private key never leaves the device; we only store a public key.\n\nWhen you unlock the vault, you approve with biometrics or PIN. No master password or codes to type every day.",
  "setup.passkeyHelpGotIt": "Got it",
  "setup.backupTotpRecommend":
    "Recommended for safety – a backup if passkeys aren’t available on a device.",
  "setup.recoveryCalloutTitle": "Store these codes somewhere safe",
  "setup.recoveryCalloutBody":
    "These one-time codes are separate from your passkey and authenticator app. If you lose your device, use a code with your master password to sign in. Each code works only once – keep them offline (password manager or printout).",
  "setup.pageTitle2fa": "Two-factor authentication",
  "setup.title": "Set up My Password Vault",
  "setup.subtitle":
    "Choose a master password to create your vault. It is never stored on any server.",
  "setup.createVault": "Create vault",
  "setup.creating": "Creating…",
  "setup.laterSecurityHint":
    "You can add Face ID, Touch ID, or an authenticator app later in Settings.",
  "setup.laterSecurityHintAndroid":
    "You can add biometric unlock or an authenticator app later in Settings.",
  "setup.masterPw": "Master password",
  "setup.masterPwConfirm": "Confirm master password",
  "setup.placeholderMin": "At least 10 characters",
  "setup.autoLock": "Auto-lock (minutes)",
  "setup.nextPasskey": "Next – register passkey",
  "setup.next": "Continue",
  "setup.next2fa": "Next – set up two-factor authentication",
  "setup.nextRecovery": "Next – save recovery codes",
  "setup.passkeyIntro":
    "Tap Continue and approve the prompt from your browser or device when asked.",
  "setup.passkeyIntroOptional":
    "Recommended for faster unlock. If Face ID, Windows Hello, or passkeys aren’t available, skip and unlock with your master password.",
  "setup.passkeyOptionalHint":
    "Optional – you can skip and add a passkey later in Settings.",
  "setup.skipPasskey": "Skip – continue without passkey",
  "setup.registerPasskey": "Register passkey",
  "setup.passkeyDeviceTitle": "This device",
  "setup.passkeyDeviceBody":
    "Your browser may use biometrics, a device PIN, or another unlock method you already use on this device.",
  "setup.passkeyContinue": "Continue",
  "setup.passkeyRegistering": "Registering…",
  "setup.passkeyMethodsLoading": "Checking available options…",
  "setup.passkeyMethodsHint":
    "This creates one passkey on this device. Security keys and other devices can be added later from Settings.",
  "setup.passkeyPrfHint":
    "Some browsers show two prompts: one to create the passkey, and one to enable passwordless unlock.",
  "setup.passkeyAndroidGooglePinHint":
    "On Android, Google may ask for a separate 6-digit PIN after fingerprint – this is Google Password Manager’s lock, not your phone unlock code. Complete both prompts.",
  "setup.passkeyMethodAdded": "Added",
  "setup.passkeyPinIncluded":
    "Included automatically – used when biometrics aren’t available on this device.",
  "setup.passkeyPinIncludedBadge": "Included",
  "setup.passkeyMethodTouchId": "Touch ID",
  "setup.passkeyMethodFaceId": "Face ID",
  "setup.passkeyMethodFingerprint": "Fingerprint",
  "setup.passkeyMethodBiometric": "Biometrics",
  "setup.passkeyMethodWindowsHello": "Windows Hello",
  "setup.passkeyMethodPin": "Device PIN",
  "setup.passkeyMethodSecurityKey": "Security key",
  "setup.passkeyMethodPhone": "Phone passkey",
  "setup.passkeyUnsupported":
    "Passkeys are not available in this browser. Use Chrome, Safari, or Edge on a supported device.",
  "setup.passkeyLocalHint":
    "For passkeys in local dev, use http://localhost:5173/app only (not 127.0.0.1 – browsers reject IP addresses for passkeys).",
  "errors.passkeyUseLocalhost":
    "Passkeys do not work on 127.0.0.1. Open http://localhost:5173/app/ instead (same app, valid domain for Touch ID).",
  "setup.backupTotpIntro":
    "Scan the QR code with Google Authenticator, 1Password, Authy, or similar. Then enter the 6-digit code to confirm.",
  "setup.recoveryIntro":
    "Copy or download the codes below, then check the box to confirm you’ve saved them.",
  "setup.recoveryAck":
    "I have saved these recovery codes in a safe place.",
  "setup.copyRecoveryCodes": "Copy all backup codes",
  "setup.copyRecoveryCodesDone": "Copied",
  "setup.downloadRecoveryCodes": "Download backup codes as text file",
  "setup.downloadRecoveryCodesDone": "Downloaded",
  "setup.skipBackupTotp": "Skip – continue without authenticator app",
  "setup.backupTotpSkipWarn":
    "Recommended for safety – a backup if passkeys aren’t available on a device. You can skip, but setup takes about a minute.",
  "setup.forgetWarn":
    "If you forget your master password and lose your passkey and backups, the vault cannot be recovered.",
  "setup.2faIntro":
    "Scan the QR code with Google Authenticator, 1Password, Authy, etc., or enter the secret key manually. Then enter the 6-digit code shown in the app to confirm.",
  "setup.secretKey": "Secret key (manual entry)",
  "setup.openOtpauth": "Open otpauth:// link",
  "setup.copyTotpSecret": "Copy secret key for authenticator app",
  "setup.copyTotpSecretDone": "Copied",
  "setup.totpAuthenticatorHint":
    "Scan the QR with Google Authenticator, 1Password, Authy, or similar. On Mac, use a dedicated authenticator app – Apple Passwords cannot add backup codes to a passkey entry.",
  "setup.totpCode": "6-digit code from the app",
  "setup.back": "Back",
  "setup.confirmStart": "Confirm and start",
  "setup.errMin": "Master password must be at least 10 characters.",
  "setup.errMismatch": "Passwords do not match.",
  "setup.errGeneric": "Something went wrong.",

  "lock.title": "Vault Locked",
  "lock.subtitle": "Unlock with your passkey, or use your password below.",
  "lock.subtitleSimplePasskey": "Unlock with Face ID, Touch ID, or your password.",
  "lock.subtitleSimpleTotp":
    "Enter your master password and authenticator code.",
  "lock.subtitlePassword": "Enter your master password to unlock.",
  "lock.subtitleBackup":
    "Unlock with your master password plus authenticator code.",
  "lock.checkoutUnlockHint":
    "Unlock below to open your vault – your list is waiting.",
  "lock.unlockPasskey": "Unlock with passkey",
  "lock.unlockFaceId": "Unlock with Face ID",
  "lock.unlockTouchId": "Unlock with Touch ID",
  "lock.unlockBiometric": "Unlock with fingerprint",
  "lock.unlockWindowsHello": "Unlock with Windows Hello",
  "lock.passkeyWrongSite":
    "Your passkey was created on {{site}}, not this site. Unlock with your password below. You can register a new passkey here after unlocking.",
  "lock.usePassword": "Unlock with password",
  "lock.hidePassword": "Hide password unlock",
  "lock.useBackup": "Use backup sign in",
  "lock.hideBackup": "Hide backup sign in",
  "lock.backupHint": "Backup: master password plus authenticator code.",
  "lock.backupHintPwOnly": "Enter your master password to unlock.",
  "lock.backupFactorAria": "Choose a verification method",
  "lock.backupTotpTab": "Authenticator",
  "lock.backupRecoveryTab": "Recovery code",
  "lock.useRecovery": "Use a backup code",
  "lock.hideRecovery": "Hide recovery code",
  "lock.recoveryHint":
    "Last resort: enter your master password, then a one-time recovery code.",
  "lock.recoveryReplacesAuthenticator":
    "This one-time code replaces the authenticator code. Your master password is still required.",
  "lock.recoveryCode": "Recovery code",
  "lock.unlockBackup": "Unlock with backup",
  "lock.unlockRecovery": "Unlock with recovery code",
  "lock.masterPw": "Master password",
  "lock.totp": "Authenticator code",
  "lock.unlock": "Unlock",
  "lock.forget": "Forgot master password? Reset vault.",
  "lock.resetWarn":
    "This permanently deletes every password on this account, including the cloud copy. Type DELETE to confirm.",
  "lock.resetConfirmLabel": "Type DELETE to confirm",
  "lock.resetConfirmWord": "DELETE",
  "lock.deleteAll": "Delete vault permanently",
  "lock.errFailed": "Unlock failed",
  "settings.dangerZoneTitle": "Danger zone",
  "settings.dangerZoneHint":
    "Resetting the vault deletes all saved passwords on this device and in the cloud for this account.",

  "errors.masterTooShort": "Master password must be at least 10 characters.",
  "errors.noPendingSetup": "No setup in progress.",
  "errors.invalidOtp": "Invalid authentication code.",
  "errors.notInitialized": "Vault is not initialized.",
  "errors.wrongMaster": "Incorrect master password.",
  "errors.wrongTotp": "Incorrect authenticator code.",
  "errors.passkeyNotSupported": "Passkeys are not supported in this browser.",
  "errors.passkeyFailed": "Passkey verification failed.",
  "errors.passkeyCancelled":
    "Passkey unlock was cancelled. Tap the passkey button to try again.",
  "errors.passkeyCancelledSetup":
    "Passkey registration was cancelled or timed out. Tap Continue and complete the Face ID or device passcode prompt.",
  "errors.passkeyCancelledSetupAndroid":
    "Passkey registration was cancelled or timed out. Try again and complete the biometrics or device PIN prompt.",
  "errors.passkeyTimeout":
    "Passkey unlock timed out. Tap the passkey button to try again.",
  "errors.passkeyTimeoutSetup":
    "Passkey registration timed out. Tap Continue and complete the Face ID or device passcode prompt.",
  "errors.passkeyTimeoutSetupAndroid":
    "Passkey registration timed out. Try again and complete the biometrics or device PIN prompt.",
  "errors.passkeyWrongDomain":
    "This passkey does not apply on this site (passkeys are tied to where you registered them).",
  "errors.passkeySetupSecurity":
    "Could not register a passkey on this site. Use Safari or Chrome, complete the Touch ID / Face ID prompt, and always use the same address (127.0.0.1 vs localhost – pick one and stick to it).",
  "errors.passkeySetupSecurityNative":
    "Could not register a passkey in the app. Tap Continue, then approve the Face ID or device passcode prompt when it appears.",
  "errors.passkeySetupSecurityNativeAndroid":
    "Could not register a passkey in the app. Try again and approve the biometrics or device PIN prompt when it appears.",
  "errors.passkeySetupOrigin":
    "The browser address does not match where this app is running. Open the vault at the same URL you started setup with (including 127.0.0.1 vs localhost).",
  "errors.passkeySetupOriginAndroid":
    "Passkey verification failed after the system prompt. Tap Continue again and finish every Google prompt (fingerprint and any 6-digit Google PIN). If it keeps failing, remove a partial passkey in Google Password Manager (Chrome → Settings → Google Password Manager) and try again.",
  "errors.passkeySetupPrf":
    "Passkey was created but passwordless encryption needs one more Face ID / Touch ID confirmation. Tap Continue and approve the second prompt, or Skip and unlock with your master password for now.",
  "errors.passkeySetupUv":
    "Touch ID / Face ID did not complete verification. Try again and finish the system prompt.",
  "errors.passkeySetupUvAndroid":
    "Biometric or device PIN verification did not complete. Try again and finish the system prompt.",
  "errors.passkeyInvalidState":
    "A passkey for this site already exists in your password manager (often from a previous attempt). On Mac: System Settings → General → AutoFill & Passwords, search {{host}}, and remove duplicate Phone passkey entries, then try again.",
  "errors.passkeyHybridPrfPending":
    "Phone passkey was saved. Tap Finish setup below and complete the sign-in prompt on your phone (not Touch ID on this Mac).",
  "settings.passkeyFinishPrf": "Finish setup",
  "settings.passkeyFinishPrfHint":
    "This passkey is on your device but is not linked to the vault yet. Complete the follow-up prompt.",
  "settings.passkeyFinishPrfBusy": "Linking…",
  "errors.passkeyNoPasswordless":
    "Passkey unlock is not available on this device. Use backup sign-in with your master password.",
  "errors.passkeyRelockRequired":
    "Lock the vault and unlock again, then add a passkey.",
  "errors.passkeyLockedDuringSetup":
    "Face ID finished, but the vault locked before the passkey could be linked. Unlock with your master password, then tap Finish setup on this passkey.",
  "errors.passkeyRequired": "Register a passkey before continuing.",
  "errors.passkeyRemoveLast": "Add another passkey before removing the last one.",
  "errors.passkeyNeedsSignIn": "Sign in with Google before registering a passkey.",
  "errors.noPendingTotp": "Start authenticator setup again.",
  "errors.backupTotpAlreadySet": "Authenticator app is already configured.",
  "errors.invalidRecoveryCode": "Invalid or already used recovery code.",
  "errors.noPasskeyRegistered": "No passkey is registered for this vault.",
  "errors.locked": "Vault is locked.",
  "errors.invalidBackup": "This file is not a valid vault backup.",
  "errors.invalidSpreadsheet":
    "This file is not a valid spreadsheet CSV. Use a .csv with Category, Site, Username, Password, URL, and Memo columns.",
  "errors.missingUserVaultsTable":
    "The Supabase project is missing the user_vaults table. In the Supabase dashboard open SQL Editor, paste and run the contents of supabase/migrations/20260513120000_user_vaults.sql in this repo, then try again.",
  "errors.noCloudBackup":
    "No encrypted vault found for this account yet. Use a device that already has the vault, or an offline file under Advanced below.",
  "errors.supabaseNotConfigured": "Supabase is not configured in this build.",
  "errors.storeWebOnly": "Store purchase is only available in the mobile app.",
  "errors.storeUnsupported": "In-app purchase is not supported on this device.",
  "errors.storeBridgeMissing":
    "App Store billing is not ready. Check that the PRO product exists in App Store Connect, then rebuild the app.",
  "errors.storeBridgeMissingAndroid":
    "Google Play billing is not ready. Create product com.skyface.mypasswordvault.pro_lifetime in Play Console, upload to Internal testing, and install from Play (not Android Studio Run alone).",
  "errors.storeVerifyFailed": "Could not verify your store purchase. Try again or contact support.",
  "errors.storeVerifyFailedRetryRestore":
    "Payment went through, but we could not confirm it yet. Tap Restore purchases below – PRO will unlock once confirmation succeeds.",
  "errors.storeDevOnly": "Dev store grant is only available in development builds.",
  "errors.storePurchaseCancelled": "Purchase was cancelled.",
  "errors.storePurchasePending":
    "Your purchase is waiting for approval. PRO turns on automatically once it is approved.",
  "errors.storePurchaseOtherAccount":
    "This store purchase is already linked to another My Password Vault account. Sign in with that account to use PRO.",
  "errors.storePurchaseRefunded":
    "This purchase was refunded, so PRO can't be restored from it.",
  "errors.entryLimitReached":
    "The free plan allows up to {{limit}} password entries. Upgrade to add more.",
  "errors.importExceedsEntryLimit":
    "This backup has more than {{limit}} entries. Upgrade to a permanent license before importing, or remove entries from the file.",

  "strength.0": "Empty",
  "strength.1": "Weak",
  "strength.2": "Fair",
  "strength.3": "Strong",
  "strength.4": "Very strong",

  "settings.title": "Settings",
  "settings.sidebarSection": "Settings",
  "settings.navAria": "Settings sections",
  "settings.navGeneral": "General",
  "settings.navPlan": "Plan",
  "settings.navSecurity": "Security",
  "settings.navBackup": "Backup",
  "settings.generalSubtitle": "Auto-lock and other vault preferences on this device.",
  "settings.securitySubtitle":
    "Passkeys, authenticator app, and backup codes for unlocking your vault.",
  "settings.securityPasskeysTitle": "Passkey",
  "settings.securityPasskeysHint":
    "Optional passwordless unlock with biometrics, device PIN, or a security key. You can add one anytime.",
  "settings.securityPasskeyLegacyHint":
    "macOS and browsers remember the sign-in label from when each passkey was created. If you still see user-xxxxxxxx, add a new passkey below (your email will be used), remove the old one here, then delete the old localhost entry in System Settings → Passwords.",
  "settings.passkeysRemoveLabel": "Remove",
  "settings.passkeysRemoveLastHint":
    "At least one passkey must remain. Add another passkey first.",
  "settings.securityTotpTitle": "Authenticator app & backup codes",
  "settings.securityTotpHint":
    "Protect master-password sign-in with a 6-digit authenticator code. One-time backup codes replace it if the app is unavailable.",
  "settings.securityTotpConfigured": "Authenticator app configured",
  "settings.securityTotpNotConfigured":
    "No authenticator configured yet.",
  "settings.securityTotpSetup": "Set up authenticator app",
  "settings.securityTotpSetupHint":
    "Scan a QR code with Google Authenticator, 1Password, Authy, or similar.",
  "settings.securityTotpConfirm": "Confirm and save",
  "settings.securityTotpConfirming": "Saving…",
  "settings.securityTotpAdded": "Authenticator app saved.",
  "settings.securityRecoveryTitle": "Recovery codes",
  "settings.securityRecoveryHint":
    "One-time codes that replace your authenticator code. Your master password is still required.",
  "settings.securityRecoveryRemaining": "{{count}} unused codes",
  "settings.securityRecoveryOnceHint":
    "Codes are shown once when created. Generate new codes to copy or download them again (this replaces all previous codes).",
  "settings.securityRecoveryRegenerate": "Generate new recovery codes",
  "settings.securityRecoveryRegenerateWarn":
    "This replaces all existing recovery codes. Any codes you saved before will stop working.",
  "settings.securityRecoveryRegenerateConfirm": "Generate new codes",
  "settings.securityRecoveryRegenerating": "Generating…",
  "settings.securityRecoveryDismiss": "Done",
  "settings.planSubtitle": "Entry limits and your license status.",
  "settings.backupSubtitle": "Cloud sync and optional offline backup files.",
  "settings.accountSubtitle": "Profile, sign-in, and account actions.",
  "settings.autoLock": "Auto-lock (minutes)",
  "settings.autoLockHint":
    "Locks automatically when there is no mouse or keyboard activity.",
  "settings.language": "Language",
  "settings.languageHint": "Applies to the app interface on this device.",
  "settings.extensionChecking": "Looking for the browser extension…",
  "settings.passkeysTitle": "Passkeys & unlock methods",
  "settings.passkeysHint":
    "Add security keys, another device, or biometrics so you can unlock without your master password.",
  "settings.passkeysListAria": "Registered passkeys",
  "settings.passkeysRegisteredLabel": "Registered",
  "settings.passkeysUnnamed": "Passkey",
  "settings.passkeysEmpty": "No passkeys registered yet.",
  "settings.passkeysAddLabel": "Add another",
  "settings.passkeysAdding": "Registering…",
  "settings.passkeysAdded": "Passkey added.",
  "settings.passkeysAddPlatformHint":
    "Uses biometrics, device PIN, or another unlock method on this device.",
  "settings.passkeysAddThisDevice": "Add this device",
  "settings.passkeysAddThisDeviceHint":
    "Each device (Mac, iPhone, PC) can have its own passkey.",
  "settings.passkeysAddSecurityKeyHint":
    "USB, NFC, or Bluetooth security key (YubiKey, etc.).",
  "settings.passkeysAddPhoneHint":
    "Scan a QR code to register a passkey on your phone or tablet.",
  "settings.passkeysAddPhoneDesktopHint":
    "Open Settings → Security on a Mac or PC in Chrome or Safari, then tap Phone passkey to show a QR code for your phone or tablet.",
  "settings.danger": "Danger zone",
  "settings.resetVault": "Reset vault (delete all data)",
  "settings.resetDesc":
    "All saved passwords and 2FA settings will be deleted. This cannot be undone.",
  "settings.permanentDelete": "Delete permanently",

  "settings.syncTitle": "Devices & backup",
  "settings.syncHint":
    "While you are signed in, this app keeps an encrypted copy in your database (the server cannot read it). On a new browser or phone, sign in with the same account – your vault downloads automatically – then unlock with the same master password and authenticator or recovery code as before.",
  "settings.cloudSyncTitle": "Cloud sync",
  "settings.cloudSyncHint":
    "While you're signed in, your vault syncs automatically in encrypted form – the server can't read it. On another device, sign in to the same account and open it with your master password (or passkey).",
  "settings.exportImportTitle": "Export / import",
  "settings.fileBackupAdvanced": "Offline JSON file (advanced)",
  "settings.fileBackupAdvancedHint":
    "Optional export/import. Only use a .json file you exported yourself here; it is the same encrypted data. Master password and 6-digit codes still match the vault when that file was made.",
  "settings.exportBackup": "Download backup (.json)",
  "settings.exportBackupFailed":
    "Could not export backup. Try again, or choose Save to Files in the share sheet.",
  "settings.copyBackupFail": "Could not copy (size or permission). Use download instead.",
  "settings.importBackup": "Import backup…",
  "settings.importConfirm": "Replace this device’s vault with the backup? Unsaved changes here will be lost. You will need to unlock again.",
  "settings.importApply": "Replace and lock",
  "settings.importCancel": "Cancel import",
  "settings.spreadsheetBackup": "Spreadsheet (.csv)",
  "settings.spreadsheetBackupHint":
    "Optional export/import for Excel or Google Sheets. Requires an unlocked vault. The .csv is plaintext – anyone with the file can read passwords. Prefer the encrypted JSON backup below for long-term storage.",
  "settings.spreadsheetNeedsUnlock":
    "Unlock your vault first to export or import a spreadsheet.",
  "settings.exportSpreadsheet": "Download spreadsheet (.csv)",
  "settings.importSpreadsheet": "Import spreadsheet…",
  "settings.spreadsheetImportConfirm":
    "Replace all entries on this device with this spreadsheet? Current entries will be removed. The vault stays unlocked.",
  "settings.spreadsheetImportApply": "Replace entries",
  "settings.spreadsheetImportDone": "Spreadsheet imported.",

  "settings.accountTitle": "Account",
  "settings.signedInAs": "Signed in as {{email}}",
  "settings.signedInAsLabel": "Signed in as",
  "settings.changePasswordTitle": "Change your password",
  "settings.changePasswordSubtitle":
    "Welcome back! Choose a new strong password and save it to proceed.",
  "settings.currentPassword": "Current password",
  "settings.updateEmailTitle": "Update email address",
  "settings.updateEmailLabel": "Provide a new email address",
  "settings.updateEmailPlaceholder": "example@email.com",
  "settings.updateEmailHint":
    "A confirmation email will be sent to the provided email address.",
  "settings.updateEmailConfirm": "Confirm",
  "settings.updateEmailTooltip": "Update email address",
  "settings.signOut": "Sign out",
  "settings.signOutHint":
    "Ends your session. Cloud sync stops, but this device keeps its local vault until you reset or delete the account.",
  "settings.deleteAccount": "Delete account",
  "settings.deleteAccountHint":
    "Permanently deletes your account, encrypted cloud backup, license record, and all vault data on this device. Cannot be undone.",
  "settings.deleteAccountConfirm":
    "Permanently delete your account and all data for {{email}}?\n\nThis removes your cloud backup, license, and local vault on this device. You cannot undo this.",
  "settings.deleteAccountModalBody":
    "Permanently delete your account and all data for {{email}}?",
  "settings.deleteAccountModalWarning":
    "This removes your cloud backup, license, and local vault on this device. You cannot undo this.",
  "settings.deleteAccountFailed": "Could not delete the account. Try again later.",
  "settings.deleteAccountNotDeployed":
    "Account deletion is not set up yet. Deploy the delete-account Edge Function (see README / docs).",
  "nav.userMenu": "Account menu",
  "settings.openAccountPage": "Account preference",

  "account.title": "Account settings",
  "account.navAria": "Account sections",
  "account.navPreferences": "Account preference",
  "account.navVault": "Open vault",
  "account.profileTitle": "Profile",
  "account.saveEmail": "Save email",
  "account.emailUpdated":
    "Check your inbox and tap the confirmation link. Then return to this app.",
  "account.emailConfirmSentTitle": "Confirmation email sent",
  "account.emailConfirmSentBody":
    "We sent a confirmation link to {{email}}. Open that inbox, tap Confirm new email, then return to this app.",
  "account.emailConfirmSentHint":
    "Once confirmed, return to this app – your primary email updates automatically. Don’t stay on the web Welcome back page.",
  "account.emailConfirmSentOk": "Got it",
  "account.emailChangeHint":
    "Changing your email requires a confirmation link from your inbox before it takes effect.",
  "account.passwordTitle": "Change password",
  "account.newPassword": "New password",
  "account.savePassword": "Update password",
  "account.passwordUpdated": "Your sign-in password has been updated.",
  "account.backToVault": "Back to vault",
  "account.sidebarSection": "Account settings",
  "account.preferencesSubtitle": "Update your profile email and sign-in password.",
  "account.signInMethod.google": "Google",
  "account.signInMethod.apple": "Apple",
  "account.signInMethod.email": "Email",
  "account.signInMethod.unknown": "Sign-in",
  "account.primaryEmail": "Primary email",
  "account.noEmail": "No email on this account",
  "account.primaryEmailHint":
    "Used for display, email sign-in, and password reset. Any email address works.",
  "account.primaryEmailModalHint":
    "We’ll send a confirmation link to the new address. Tap it, then return to this app – don’t sign in again on the web. If that address already has an empty account, it’s merged into this vault.",
  "account.emailPasswordOptional": "Set a password (optional)",
  "account.emailPasswordRequired": "Set a password",
  "account.emailPasswordRequiredHint":
    "Required (at least 6 characters) so you can sign in with this email on the web or other devices.",
  "account.emailAndPasswordTitle": "Email & password",
  "account.addEmailTitle": "Add email address",
  "account.primaryBadge": "Primary",
  "account.setPrimary": "Set as primary",
  "account.primaryUpdated": "Primary email updated.",
  "account.emailPendingConfirm": "Confirmation pending – check your inbox",
  "account.pendingEmailTitle": "Pending email confirmation",
  "account.pendingEmailHint":
    "Didn't receive the confirmation email or entered the wrong address? Remove this pending change to clear it.",
  "account.pendingEmailRemove": "Remove pending email",
  "account.pendingEmailRemoved": "Pending email change removed.",
  "account.changePasswordCta": "Change password?",
  "account.changePasswordOptionalHint":
    "Leave blank to keep your current password.",
  "account.linkedMethods": "Sign-in methods",
  "account.linkedMethodsHint":
    "Link Google, Apple, or email so you can open the same vault with any of them.",
  "account.linkedMethodsHintNoApple":
    "Link Google or email so you can open the same vault with either.",
  "account.linkGoogle": "Link Google",
  "account.linkApple": "Link Apple",
  "account.linkEmail": "Add email sign-in",
  "account.unlink": "Unlink",
  "account.unlinkConfirm": "Unlink",
  "account.unlinkLastBlocked": "Keep at least one sign-in method.",
  "account.unlinked": "{{provider}} unlinked.",
  "account.linkStarted": "Continue in the {{provider}} window to finish linking.",
  "account.emailClaimed":
    "Check that inbox and tap the confirmation link. After that, this address opens this vault.",
  "account.emailHasVault":
    "That email already has its own vault. If it’s your Google account, use Link Google to merge the two vaults.",
  "account.lastUsedMethod": "Last used here: {{method}}",

  "merge.conflictTitle": "This {{provider}} account already has its own account",
  "merge.conflictBody":
    "You signed up separately with this {{provider}} account before. Sign in with {{provider}} once more to confirm it’s yours, and we’ll merge the two accounts. If one is empty, it’s merged automatically. If both have a vault, you choose which one to keep.",
  "merge.conflictConfirm": "Continue with {{provider}}",
  "merge.checking": "Checking both accounts…",
  "merge.merging": "Merging accounts…",
  "merge.chooseTitle": "Both accounts have a vault",
  "merge.chooseBody":
    "Choose the vault to keep. After merging, every linked sign-in opens the vault you keep.",
  "merge.chooseWarning":
    "The vault you don’t choose is permanently deleted. Any account can merge – free or PRO, any number of items. If either account has PRO, the merged account keeps it.",
  "merge.pickFirst": "Choose a vault above",
  "merge.optionSource": "Current account",
  "merge.optionTarget": "{{provider}} account",
  "merge.proBadge": "PRO",
  "merge.keepConfirm": "Keep this vault and merge",
  "merge.cancel": "Cancel and sign out",
  "merge.doneTitle": "Accounts merged",
  "merge.doneBody": "All your linked sign-ins now open this vault.",
  "merge.doneEmail": "Primary email: {{email}}",
  "merge.continue": "Continue",
  "merge.errTitle": "Couldn’t merge accounts",
  "merge.errExpired":
    "The confirmation expired. Sign in again and try Link Google from Settings → Account.",
  "merge.errSameUser":
    "That sign-in opened the same account. Sign in again and pick a different account.",
  "merge.errGeneric": "Something went wrong. Sign in again and try once more.",
  "merge.signOutRetry": "Sign out",

  "settings.licenseTitle": "Plan & entry limit",
  "settings.licenseFree":
    "Free: up to {{limit}} password entries on this account. The server never sees your passwords.",
  "settings.licensePaid":
    "Permanent license: one-time $4.99. Tied to your signed-in account.",
  "settings.licenseStatusLicensed": "Your account has a permanent license (unlimited entries).",
  "settings.licenseStatusFree": "You are on the free plan ({{count}} / {{limit}} entries used).",
  "settings.licenseLoading": "Checking license…",
  "settings.licenseLink": "Open plans & pricing",
  "settings.upgradeToPro": "Upgrade to Pro",
  "settings.licenseRefresh": "Refresh status",
  "settings.planBadgeFree": "FREE",
  "settings.planBadgePro": "PRO",
  "settings.planBadgeAdmin": "ADMIN",
  "settings.licenseKeyLabel": "License key",
  "settings.licenseKeyHint":
    "Purchase reference (Stripe checkout session). Read-only – keep it for your records.",
  "settings.licenseCopyKey": "Copy",
  "settings.licenseKeyCopied": "Copied",
  "settings.licenseNoSessionId":
    "License is active; no checkout reference is stored for this account yet.",

  "lock.fileBackupAdvanced": "Offline JSON file (advanced)",
  "lock.fileBackupAdvancedHint":
    "Optional export/import. Only use a .json file you exported yourself here; it is the same encrypted data. Master password and 6-digit codes still match the vault when that file was made.",
  "lock.exportBackup": "Download encrypted backup (.json)",
  "lock.importBackup": "Restore from backup file…",
  "lock.importConfirm": "Replace the vault on this device with the selected backup?",

  "setup.restoreBackup": "Restore from backup file instead",
  "setup.restoreConfirm":
    "This backup file will replace the empty vault on this device. Continue?",
  "setup.restoreApply": "Load backup",

  "vault.pageTitle": "Vault",
  "vault.licenseBadgeFree": "FREE",
  "vault.licenseBadgePro": "PRO",
  "vault.licenseBadgeAdmin": "ADMIN",
  "vault.search": "Search (site, URL, username, memo, category)",
  "vault.searchPlaceholder": "Search",
  "vault.mobileBack": "Back",
  "vault.mobileDeleteModalBody": "Delete this entry? This cannot be undone.",
  "vault.mobileDeleteConfirm": "Delete entry",
  "vault.mobileDiscardModalBody":
    "You have unsaved changes. Discard them and go back?",
  "vault.mobileDiscardConfirm": "Discard",
  "vault.addShort": "Add",
  "vault.colCategory": "Category",
  "vault.manageCategories": "Manage categories",
  "vault.categoriesTitle": "Categories",
  "vault.categoriesHint":
    "Add names here, then assign each row from the Category column. Save applies name changes.",
  "vault.addCategory": "Add",
  "vault.addCategoryMenu": "Add category",
  "vault.deleteCategory": "Remove category",
  "vault.deleteCategoryConfirm":
    "Remove this category? Entries using it become uncategorized.",
  "vault.deleteCategoryConfirmAction": "Remove category",
  "vault.categoryName": "Category name",
  "vault.dragToReorder": "Drag to reorder categories",
  "vault.newCategory": "New category",
  "vault.uncategorized": "–",
  "vault.ttPasswords": "Show or hide all passwords in the grid",
  "vault.revealAll": "Show all",
  "vault.maskAll": "Hide all",
  "vault.addRow": "Add entry",
  "vault.settings": "Settings",
  "vault.lock": "Lock",
  "vault.colSite": "Site",
  "vault.colUrl": "URL",
  "vault.colUser": "Username",
  "vault.colPass": "Password",
  "vault.colNotes": "Notes",
  "vault.colNote": "Note",
  "vault.colMemo": "Memo",
  "vault.colActions": "Actions",
  "vault.colAction": "Action",
  "vault.empty": "No passwords yet",
  "vault.emptyHint": "Add your first login, or import a CSV from another password manager.",
  "vault.emptyAddFirst": "Add first password",
  "vault.emptyImportCsv": "Import from CSV",
  "vault.openEntry": "Open entry",
  "vault.footer":
    "Passwords are encrypted with AES-GCM-256. When signed in, ciphertext syncs to your account; the server cannot read your secrets. Copied passwords are cleared from the clipboard after 20 seconds.",
  "vault.totalItems": "Total: {{count}} items",
  "vault.itemsCount": "{{count}} items",
  "vault.listProgressAria":
    "Viewing about {{seen}} of {{total}} items. Click to scroll to top.",
  "vault.listProgressTitle": "{{seen}} / {{total}} – back to top",
  "vault.entryLimitBanner":
    "You have reached the free limit of {{limit}} password entries on this account. Upgrade once to add unlimited entries.",
  "vault.entryLimitUpgrade": "Upgrade",
  "vault.checkoutActivating": "Activating your license…",
  "vault.cloudSyncInProgress": "Syncing your vault to the cloud…",
  "vault.cloudSyncCompleteTitle": "Sync complete",
  "vault.cloudSyncCompleteBody":
    "Your offline changes are saved to your account. They will appear on your other devices when you sign in.",
  "vault.syncNow": "Sync now",
  "vault.syncNowHint": "Pull the latest vault from your account",
  "vault.entryLimitBannerDismiss": "Dismiss notification",
  "vault.securityUpsellTitle": "Make unlock faster and safer",
  "vault.securityUpsellBody":
    "Your vault works with the master password alone. Add a passkey or authenticator anytime.",
  "vault.securityUpsellBodyAndroid":
    "Your vault works with the master password alone. Add biometric unlock or an authenticator anytime.",
  "vault.securityUpsellPasskey": "Turn on Face ID / Touch ID",
  "vault.securityUpsellPasskeyAndroid": "Turn on biometric unlock",
  "vault.securityUpsellTotp": "Add authenticator app",
  "vault.securityUpsellDismiss": "Not now",
  "vault.devicePasskeyTitle": "Unlock with {{method}} on this device?",
  "vault.devicePasskeyBody":
    "Skip typing your master password next time. Your password still works as a backup.",
  "vault.devicePasskeyAdd": "Turn on",
  "vault.devicePasskeyAdding": "Setting up…",
  "vault.devicePasskeyDone": "Done. Next time, unlock with {{method}}.",
  "vault.syncing": "Syncing…",
  "vault.syncedJustNow": "Synced just now",
  "vault.syncedMinutesAgo": "Synced {{count}} min ago",
  "vault.syncedAt": "Synced at {{time}}",
  "vault.syncFailed": "Sync failed",
  "vault.syncRetry": "Retry",
  "vault.entryLimitModalTitle": "Entry limit reached",
  "vault.entryLimitModalBody":
    "The free plan includes up to {{limit}} password entries. Purchase a permanent license to keep adding entries.",
  "vault.entryLimitModalCta": "See pricing",
  "vault.entryLimitModalClose": "Close",
  "vault.summaryUncategorized": "Uncategorized",
  "vault.newEntry": "new entry",
  "vault.sortBy": "Sort by",
  "vault.sortDirection": "Direction",
  "vault.sortAscending": "Ascending",
  "vault.sortDescending": "Descending",
  "vault.sortRecent": "Recently updated",

  "vault.phMemo": "Enter memo",
  "vault.ttExpandRow": "Show URL and memo",
  "vault.ttCollapseRow": "Hide URL and memo",

  "vault.phUrl": "https://…",
  "vault.phUser": "username",
  "vault.phPass": "password",

  "vault.ttOpenTab": "Open in new tab",
  "vault.ttCopyUser": "Copy username",
  "vault.hide": "Hide",
  "vault.show": "Show",
  "vault.ttCopyPass": "Copy password",
  "vault.ttGenPass": "Generate password",
  "vault.ttDelete": "Delete",

  "pwdGen.title": "Generate password",
  "pwdGen.length": "Length",
  "pwdGen.regen": "Regenerate",
  "pwdGen.copy": "Copy",
  "pwdGen.copied": "Copied",
  "pwdGen.use": "Use",
  "pwdGen.cLower": "Lowercase a–z",
  "pwdGen.cUpper": "Uppercase A–Z",
  "pwdGen.cDigits": "Digits 0–9",
  "pwdGen.cSymbols": "Symbols !@#$",
  "pwdGen.cAmbiguous": "Exclude ambiguous characters",
  "pwdGen.minDigits": "Minimum numbers",
  "pwdGen.minSymbols": "Minimum special characters",
  "pwdGen.decreaseCount": "Decrease {{label}}",
  "pwdGen.increaseCount": "Increase {{label}}",

  "pricing.backHome": "Home",
  "pricing.backApp": "Back to vault",
  "pricing.title": "Simple limits, one upgrade",
  "pricing.subtitle":
    "Start free with a generous entry cap, then unlock unlimited passwords with a single payment – no subscription.",
  "pricing.supabaseRequired":
    "Connect this app to Supabase (see README) to enable account billing and Stripe checkout.",
  "pricing.checkoutSuccess":
    "Payment received. If your license is not active yet, wait a few seconds and refresh this page.",
  "pricing.checkoutClosingTab":
    "Payment complete. Closing this tab and returning to your vault…",
  "pricing.checkoutCancel": "Checkout was cancelled. You can try again whenever you are ready.",
  "pricing.youAreLicensed": "Your account already has a permanent license. Thank you for your support.",
  "pricing.tierFree": "Free",
  "pricing.freeForever": "No monthly fee",
  "pricing.freeDesc": "For personal use and trying the product with full security features.",
  "pricing.freeF1": "Up to 25 password entries",
  "pricing.freeF2": "Passkey unlock + AES-GCM-256 encryption (TOTP backup)",
  "pricing.freeF3": "Encrypted sync to your account (ciphertext only in your database)",
  "pricing.freeF4": "Offline JSON backup & restore",
  "pricing.freeF5": "Syncs and works on every device you sign into",
  "pricing.freeFootnote":
    "When you reach {{limit}} entries, adding new rows is paused until you upgrade or delete entries.",
  "pricing.tierPaid": "PRO",
  "pricing.mostPopular": "Most popular",
  "pricing.paidOnce": "One-time USD 4.99 – no subscription",
  "pricing.paidDesc": "Unlock unlimited password entries on this account forever.",
  "pricing.paidF1": "Unlimited password entries with no 25-row pause",
  "pricing.paidTierUnlimited": "Unlimited password entries",
  "pricing.paidF2": "Everything in Free, plus:",
  "pricing.paidF3": "One-time payment – no subscription",
  "pricing.paidF4": "Permanent license on this account",
  "pricing.paidF5": "Syncs and works on every device you sign into",
  "pricing.signInToBuy": "Sign in with Google to continue to checkout",
  "pricing.signInHint": "We use your Google account only to attach the license and encrypted vault.",
  "pricing.alreadyLicensed": "Licensed – thank you",
  "pricing.ctaBuy": "Continue to secure checkout",
  "pricing.stripeNote": "Payments are processed by Stripe in a secure checkout modal.",
  "pricing.ctaBuyAppStore": "Get PRO on the App Store",
  "pricing.upgradeToPro": "Upgrade to Pro",
  "pricing.ctaPay": "Pay {{price}}",
  "pricing.ctaPayGeneric": "Purchase",
  "pricing.paidOnceStore": "One-time purchase – no subscription",
  "pricing.ctaBuyPlay": "Get PRO on Google Play",
  "pricing.storeNote":
    "One-time in-app purchase. The same email account unlocks PRO on web and other devices after sync.",
  "pricing.signedInAs": "Signed in as {{email}}",
  "pricing.licenseChecking": "Checking your account license…",
  "pricing.accountLicenseHint":
    "PRO purchased on the web is tied to this account. No App Store receipt is needed – sync from your account first.",
  "pricing.syncAccountLicense": "Sync PRO from my account",
  "pricing.syncAccountNotLicensed":
    "This account does not have PRO yet. If you paid on the web, sign in with the same Google email or wait a minute and try again.",
  "pricing.buyOnDeviceTitle": "Buy on this device",
  "pricing.buyOnDeviceHint":
    "Only use App Store purchase if you have not already paid on the web with this account.",
  "pricing.storeRestoreAppStore": "Already paid on the App Store?",
  "pricing.storeRestoreAppStoreHint":
    "Restore is for App Store purchases only. Web purchases sync automatically when you sign in with the same email.",
  "pricing.storeRestoreTitle": "Already paid on the App Store?",
  "pricing.storeRestoreHint":
    "Restore is for App Store purchases only. Web purchases sync automatically when you sign in with the same email.",
  "pricing.storeRestoreTitleAndroid": "Already paid on Google Play?",
  "pricing.storeRestoreHintAndroid":
    "Restore is for Google Play purchases only. Web purchases sync automatically when you sign in with the same email.",
  "pricing.storeBridgeLoading":
    "Connecting to the App Store…",
  "pricing.storeBridgeLoadingAndroid":
    "Connecting to Google Play…",
  "pricing.storeBridgeFailed":
    "Could not connect to the App Store for in-app purchase.",
  "pricing.storeBridgeFailedAndroid":
    "Could not connect to Google Play for in-app purchase.",
  "pricing.storeBridgeFailedHint":
    "Set up product com.skyface.mypasswordvault.pro_lifetime in App Store Connect (non-consumable), use a Sandbox Apple ID on device, or in Xcode assign Products.storekit under Run → Options → StoreKit Configuration.",
  "pricing.storeBridgeFailedHintAndroid":
    "Open the Google Play Store app and make sure you are signed in, then return here and try again. If you already paid, tap Restore purchases below.",
  "pricing.planTabsAria": "Compare plans",
  "pricing.storeBridgePending":
    "In-app purchase is not wired in this build yet. Install the native billing plugin (see docs/mobile.md) or buy on the web with the same account.",
  "pricing.storeRestore": "Restore purchases",
  "pricing.storeRestoreEmpty": "No previous store purchase was found for this account.",
  "pricing.purchasedOnWeb": "Already bought on the web? Sign in with the same email – your license syncs automatically.",
  "pricing.errSignIn": "Please sign in first.",
  "pricing.errCheckout": "Could not start checkout. Try again or contact support.",
  "pricing.errStripeKey":
    "Stripe publishable key is not configured. Set STRIPE_PUBLISHABLE_KEY on Supabase or VITE_STRIPE_PUBLISHABLE_KEY in the app build.",
  "pricing.checkoutModalTitle": "Secure checkout",
  "pricing.checkoutModalUpgradeIntro":
    "Upgrade to PRO to unlock unlimited password entries on this account – one payment, no subscription.",
  "pricing.checkoutModalFeaturesTitle": "What's included",
  "pricing.checkoutModalLoading": "Loading checkout…",
  "pricing.checkoutModalClose": "Close",
  "pricing.opsTitle": "Operator checklist (Supabase + Stripe)",
  "pricing.ops1":
    "Run the SQL migration `20260515180000_user_entitlements.sql` in the Supabase SQL editor.",
  "pricing.ops2":
    "Deploy edge functions `create-checkout-session` and `stripe-webhook`; set secrets STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY (pk_…), STRIPE_WEBHOOK_SECRET, PUBLIC_APP_URL (your deployed app URL including /app if used), optional STRIPE_LICENSE_AMOUNT_CENTS (default 499). Optionally set VITE_STRIPE_PUBLISHABLE_KEY in the app build.",
  "pricing.ops3": "In Stripe Dashboard, add the webhook endpoint URL for `stripe-webhook` and subscribe to checkout.session.completed.",
  "pricing.ops4": "After purchase, the app refreshes license from user_entitlements automatically when you unlock or open this page.",

  "admin.title": "Admin dashboard",
  "admin.subtitle": "License · refunds · complaints",
  "admin.refresh": "Refresh",
  "admin.app": "App",
  "admin.signOut": "Sign out",
  "admin.forbiddenTitle": "Access denied",
  "admin.forbiddenBody": "Only admin emails can open this page.",
  "admin.notConfiguredTitle": "Admin not configured",
  "admin.notConfiguredBody":
    "Set the ADMIN_EMAILS secret on Supabase Edge Functions, deploy admin-api, and run migration 20260602120000_admin_billing.sql.",
  "admin.backToApp": "Back to app",
  "admin.errorPrefix": "Error",
  "admin.analytics": "Analytics",
  "admin.customersHeading": "Customers",
  "admin.statsSalesProToday": "Sales (pro) today",
  "admin.statsSalesProTotal": "Sales (pro) total",
  "admin.statsFreeSignupsToday": "Sign-ups today (UTC)",
  "admin.statsSignupsTotal": "Total accounts",
  "admin.statsSignupsPlatformHint": "iOS {{ios}} · Android {{android}} · Web {{web}}",
  "admin.statsSignupsTodayHint": "New accounts since midnight UTC – not App Store downloads",
  "admin.statsSignupsTodayDetail":
    "App Store / Play downloads are not the same as account sign-ups. Only users who create an account appear here.",
  "admin.statsDownloadsVsSignupsHint":
    "App Store first-time downloads can be higher than iOS sign-ups (install without creating an account).",
  "admin.statsSalesWeb": "PRO sales (Web)",
  "admin.statsSalesIos": "PRO sales (iOS)",
  "admin.statsSalesAndroid": "PRO sales (Android)",
  "admin.chartSalesTitle": "PRO sales by count",
  "admin.chartSalesSummary": "{{total}} sales · {{amount}}",
  "admin.chartSalesEmpty": "No PRO sales yet",
  "admin.chartPlatformLegend": "Platform colors",
  "admin.statsByPlatform": "Sales by platform",
  "admin.chartRegionSummary": "{{total}} sales · {{regions}} regions",
  "admin.chartSignupRegionSummary": "{{total}} sign-ups · {{regions}} regions",
  "admin.statsByRegion": "PRO sales by region",
  "admin.statsByRegionSignups": "Sign up by region",
  "admin.statsCountryUnknown": "Unknown region",
  "admin.statsSalesToday": "Sales today",
  "admin.statsPaidMembers": "Paid members (PRO)",
  "admin.statsOpenComplaints": "Open complaints",
  "admin.openComplaints": "Open complaints",
  "admin.searchLabel": "Search (email · license key)",
  "admin.searchPlaceholder": "contact@… or cs_test_…",
  "admin.planLabel": "Plan",
  "admin.refundFilterLabel": "Refund",
  "admin.filterAll": "All",
  "admin.filterPro": "PRO",
  "admin.filterFree": "FREE",
  "admin.filterNotRefunded": "Not refunded",
  "admin.filterRefunded": "Refunded",
  "admin.apply": "Apply",
  "admin.loading": "Loading…",
  "admin.totalCount": "Total {{total}} · page {{page}}/{{pages}}",
  "admin.pageRange": "{{from}}–{{to}} of {{total}}",
  "admin.pageOf": "{{page}} / {{pages}}",
  "admin.prevPage": "Previous",
  "admin.nextPage": "Next",
  "admin.loadingMore": "Loading more…",
  "admin.scrollForMore": "Scroll for more",
  "admin.colEmail": "Email",
  "admin.colPlan": "Plan",
  "admin.colPlatform": "Platform",
  "admin.colPurchased": "Joined / Purchased",
  "admin.colAmount": "Amount",
  "admin.colLicenseKey": "License Key",
  "admin.platformWeb": "Web",
  "admin.platformIos": "iOS",
  "admin.platformAndroid": "Android",
  "admin.copyLicenseKey": "Copy license key",
  "admin.licenseKeyCopied": "Copied",
  "admin.colActions": "Actions",
  "admin.noResults": "No results",
  "admin.badgeRefunded": "Refunded",
  "admin.badgeAdmin": "ADMIN",
  "admin.complaint": "Complaint",
  "admin.deleteUser": "Delete account",
  "admin.deleteUserModalBody":
    "Permanently delete {{label}}'s account, encrypted cloud backup, license record, and sign-in – same as Delete account in Settings.",
  "admin.deleteUserModalWarning":
    "This cannot be undone. The user's local vault on their device is not removed until they reset the app.",
  "admin.deleteUserConfirmAction": "Delete account",
  "admin.deleteUserConfirm":
    "Permanently delete {{label}} and all vault data?\n\nThis cannot be undone.",
  "admin.deleteUserFailed": "Delete failed: {{error}}",
  "admin.cannotDeleteSelf": "You cannot delete your own account from here.",
  "admin.complaintModalTitle": "Log complaint",
  "admin.complaintNoteLabel": "Complaint note (optional)",
  "admin.complaintNotePlaceholder": "Describe the issue…",
  "admin.complaintSubmit": "Submit complaint",
  "admin.refund": "Refund",
  "admin.resolved": "Resolved",
  "admin.refundModalTitle": "Issue refund",
  "admin.refundModalBody":
    "Issue a Stripe refund and revoke the PRO license for this account.",
  "admin.refundModalSessionLabel": "Checkout session",
  "admin.refundConfirmAction": "Issue refund",
  "admin.refundConfirm":
    "{{label}} – issue a Stripe refund and revoke the PRO license.\n\nSession: {{session}}\n\nContinue?",
  "admin.refundFailed": "Refund failed: {{error}}",
  "admin.storeRefundIos": "Apple refund",
  "admin.storeRefundIosHint":
    "Apple purchases can only be refunded by Apple: the customer requests it at reportaproblem.apple.com. PRO is revoked automatically when Apple approves.",
  "admin.storeRefundAndroid": "Play refund",
  "admin.storeRefundAndroidHint":
    "Refund in Play Console > Order management. PRO is revoked automatically within a day.",
  "admin.salesChannelNote":
    "Amounts are customer prices before fees. Only Web sales go through Stripe; iOS and Android sales are paid out separately by Apple and Google.",
  "admin.noticeTitle": "Notice",
  "admin.complaintPrompt": "Complaint note (optional):",
  "admin.complaintFailed": "Could not log complaint: {{error}}",
  "admin.resolveFailed": "Could not resolve: {{error}}",
  "admin.complimentaryTitle": "Complimentary PRO",
  "admin.complimentaryButton": "Comp PRO",
  "admin.complimentaryHint":
    "Grant unlimited PRO to friends and family without payment–applies immediately to existing accounts and automatically to new signups with this email.",
  "admin.complimentaryEmailLabel": "Email",
  "admin.complimentaryEmailPlaceholder": "friend@example.com",
  "admin.complimentaryNoteLabel": "Note (optional)",
  "admin.complimentaryNotePlaceholder": "Friend, family, …",
  "admin.complimentaryGrant": "Grant PRO",
  "admin.complimentaryRevoke": "Revoke",
  "admin.complimentaryPending": "Pending signup",
  "admin.complimentaryGranted": "PRO granted for {{email}}.",
  "admin.complimentaryGrantedPending":
    "Added {{email}}. PRO will apply when they sign up.",
  "admin.complimentaryGrantFailed": "Could not grant: {{error}}",
  "admin.complimentaryRevokeFailed": "Could not revoke: {{error}}",
  "admin.badgeComplimentary": "Gift",
  "admin.err.cannot_delete_self": "You cannot delete your own account.",
  "admin.err.cannot_delete_admin": "Admin accounts cannot be deleted.",
  "admin.err.invalid_user_id": "Invalid user id.",
  "admin.err.delete_failed": "Could not delete the account.",
  "admin.err.invalid_email": "Enter a valid email address.",
  "admin.err.db_error": "Database error – run migration 20260602120000_admin_billing.sql.",
  "admin.err.function_not_deployed": "admin-api is not deployed. Run: supabase functions deploy admin-api",
  "admin.err.function_error": "Admin API request failed. Check Edge Function logs.",
  "admin.err.admin_not_configured": "ADMIN_EMAILS secret is not set.",
  "admin.err.forbidden": "Your account is not on the admin allowlist.",
  "admin.err.network": "Network error. Try again.",
  "admin.err.not_configured": "Supabase is not configured in this build.",
};
