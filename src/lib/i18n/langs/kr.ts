import { MESSAGES_EN as en } from "../en";

export const MESSAGES_KR: Record<string, string> = {
  ...en,
  "errors.accountVaultUnavailable": "이 계정의 금고를 안전하게 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.",
  "app.retry": "다시 시도",
  "legal.privacyPolicy": "개인정보 처리방침",
  "legal.termsOfUse": "이용약관",

  "app.loading": "불러오는 중…",
  "app.authLoading": "로그인 상태 확인 중…",
  "app.brandName": "My Password Vault",

  "keyboard.toolbarAria": "키보드 탐색",
  "keyboard.previousField": "이전 입력란",
  "keyboard.nextField": "다음 입력란",
  "keyboard.done": "완료",

  "launch.splashSubtitle": "안전한 비밀번호 관리, 모든 기기에서 동기화.",
  "launch.skip": "건너뛰기",
  "launch.getStarted": "시작하기",
  "launch.onboardCarouselAria": "시작하기",
  "launch.onboardDotsAria": "온보딩 진행",
  "launch.onboard1ArtLabel": "캘린더와 비밀번호 메모가 있는 금고",
  "launch.onboard1Title": "스프레드시트 같은 로컬 우선 금고",
  "launch.onboard1Body":
    "스프레드시트와 메모에서 벗어나 비밀번호 전용 금고로 옮기세요.",
  "launch.onboard2ArtLabel": "방패와 열쇠가 있는 잠금 화면",
  "launch.onboard2Title": "암호화와 패스키 지원",
  "launch.onboard2Body":
    "데이터는 기기에서 암호화됩니다. 패스키 또는 백업 로그인으로 빠르게 잠금 해제하세요.",
  "launch.onboard3ArtLabel": "클라우드로 연결된 노트북과 휴대폰",
  "launch.onboard3Title": "웹·모바일 간 동기화",
  "launch.onboard3Body":
    "같은 계정으로 모든 기기에서 사용하세요. 클라우드에는 암호문만 동기화됩니다.",
  "launch.onboard4ArtLabel": "온라인 계정과 연결된 금고",
  "launch.onboard4Title": "모든 비밀번호를 한 곳에",
  "launch.onboard4Body":
    "로그인 정보를 하나의 암호화 금고에 정리해 보관하세요. 무료로 시작하고 필요할 때 업그레이드하세요.",

  "auth.title": "다시 오신 것을 환영합니다",
  "auth.titleSignUp": "시작하기",
  "auth.titleForgot": "비밀번호를 잊으셨나요?",
  "auth.titleNewPassword": "새 비밀번호 설정",
  "auth.subtitleSignUp": "새 계정 만들기",
  "auth.subtitleForgot":
    "이메일을 입력하면 비밀번호 재설정 코드를 보내 드립니다",
  "auth.subtitleNewPassword": "계정에 사용할 새 비밀번호를 입력하세요",
  "auth.brandHomeAria": "소개 페이지로 이동",
  "auth.subtitle": "계정에 로그인하세요",
  "auth.google": "Google로 계속하기",
  "auth.apple": "Apple로 계속하기",
  "auth.appleShareEmailTip":
    "Apple이 물으면 “이메일 공유”를 고르세요. 처음부터 실제 이메일로 가입되어 웹과 Android에서도 같은 계정을 씁니다.",
  "auth.lastUsed": "최근 사용",
  "auth.or": "또는",
  "auth.email": "이메일",
  "auth.emailPlaceholder": "you@example.com",
  "auth.password": "비밀번호",
  "auth.passwordConfirm": "비밀번호 확인",
  "auth.forgotPassword": "비밀번호 찾기",
  "auth.signIn": "로그인",
  "auth.signUp": "가입하기",
  "auth.sendResetLink": "재설정 코드 보내기",
  "auth.saveNewPassword": "새 비밀번호 저장",
  "auth.noAccount": "계정이 없으신가요?",
  "auth.hasAccount": "이미 계정이 있으신가요?",
  "auth.switchSignUp": "가입하기",
  "auth.switchSignIn": "로그인",
  "auth.resetSent":
    "해당 이메일로 가입된 계정이 있으면 재설정 링크를 보냈습니다. 받은편지함과 스팸함을 확인하세요.",
  "auth.checkEmailConfirm":
    "이메일에서 계정 확인을 완료한 뒤 로그인하세요.",
  "auth.errInvalidCredentials": "이메일 또는 비밀번호가 올바르지 않습니다.",
  "auth.errEmailTaken": "이미 사용 중인 이메일입니다. 로그인을 시도하세요.",
  "auth.errWeakPassword": "비밀번호는 6자 이상이어야 합니다.",
  "auth.errResetSend": "재설정 메일을 보내지 못했습니다. 나중에 다시 시도하세요.",
  "auth.errResetNotDeployed":
    "비밀번호 재설정 메일이 아직 설정되지 않았습니다. send-password-reset Edge Function 배포와 Resend 시크릿을 확인하세요 (docs/auth-email-resend.md).",
  "auth.errRecoverySession":
    "재설정 링크가 만료되었거나 로그인 세션이 없습니다. 비밀번호 찾기를 다시 요청한 뒤, 같은 브라우저에서 가장 최근 메일의 링크를 열어주세요.",
  "auth.errPasswordMismatch": "비밀번호가 일치하지 않습니다.",
  "auth.termsNotice":
    "계속하면 MyPasswordVault의 __TERMS__ 및 __PRIVACY__에 동의하는 것으로 간주됩니다.",
  "auth.oauthHostWarning":
    "이 빌드는 Google 로그인에 {{host}}를 씁니다. Vercel(또는 로컬 .env)의 VITE_SUPABASE_URL을 https://auth.mypasswordvault.app 로 맞춘 뒤 재배포하거나 npm run dev를 다시 실행하세요.",
  "auth.errGeneric": "문제가 발생했습니다. 다시 시도하세요.",
  "auth.securityNote":
    "마스터 비밀번호는 업로드되지 않습니다. Google 로그인은 본인 확인용이며, 패스키 또는 마스터 비밀번호+백업 수단으로 잠금 해제합니다.",
  "auth.notConfiguredTitle": "Supabase가 설정되지 않았습니다",
  "auth.notConfiguredBody":
    "프로젝트 루트의 .env 파일에 VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY를 넣은 뒤 개발 서버를 다시 시작하세요. DB 테이블 생성과 Google 로그인 설정은 README.md를 참고하세요.",

  "auth.faqTitle": "자주 묻는 질문",
  "auth.faqTrustQ": "믿어도 되나요? 내 데이터는 안전한가요?",
  "auth.faqTrustA":
    "비밀번호는 기기에서 암호화된 뒤에만 동기화됩니다. 서버에는 복호화할 수 없는 암호문만 저장되며, 마스터 비밀번호와 평문 비밀은 우리가 읽을 수 있는 형태로 전송되지 않습니다. Google 로그인은 동기화할 계정을 확인하는 용도입니다.",
  "auth.faqUseQ": "어떻게 쓰나요? 매일 쓰기 부담스럽지 않나요?",
  "auth.faqUseA":
    "Google 로그인 → 마스터 비밀번호 → 패스키 등록(Face ID·Touch ID 등) → 백업 인증 앱·복구 코드 저장 순으로 설정합니다. 평소에는 패스키만으로 잠금 해제합니다.",
  "auth.faqWhatAuthenticatorQ": "패스키란 무엇이고, 어떻게 로그인하나요?",
  "auth.faqWhatAuthenticatorA":
    "패스키는 기기 보안 칩(Secure Enclave, TPM 등)에 저장된 키로 본인을 확인합니다. 서버에는 공개키만 저장됩니다. 잠금 해제 시 지문·얼굴·PIN으로 승인하면 챌린지에 서명하며, 비밀번호나 OTP 입력이 필요 없습니다.",
  "auth.faqAuthenticatorQ": "백업(인증 앱·복구 코드)은 무엇인가요?",
  "auth.faqAuthenticatorA":
    "패스키 기기를 잃었을 때는 마스터 비밀번호 + 백업 인증 앱(TOTP) 또는 일회용 복구 코드로 잠금 해제할 수 있습니다. 복구 코드는 설정 시 한 번만 표시되니 안전한 곳에 보관하세요.",
  "auth.faqIosSyncQ": "iOS 앱과 웹 금고를 어떻게 동기화하나요?",
  "auth.faqIosSyncA":
    "클라우드 동기화는 기기가 아니라 <strong>로그인 계정</strong>에 묶입니다. iOS에서 <strong>Apple로 계속하기</strong>를 쓰면서 웹과 같은 금고를 쓰려면, Apple이 물을 때 <strong>이메일 공유(Share My Email)</strong>를 선택해야 합니다–<strong>이메일 가리기(Hide My Email)는 선택하지 마세요</strong>. Hide My Email은 릴레이 주소로 <strong>별도 계정</strong>이 만들어져 Google이나 일반 이메일로 웹에 로그인한 금고와 맞지 않습니다. 이미 웹을 쓰는 경우 가장 쉬운 방법: iOS에서 <strong>Google로 계속하기</strong>를 누르고 <strong>같은 이메일</strong>로 로그인하세요. iOS에서 Apple을 쓰려면 Share My Email로 실제 주소가 웹 계정과 같게 하세요. 이미 Hide My Email을 선택했다면, 설정 → Apple ID → iCloud → Hide My Email(또는 appleid.apple.com → Apps Using Apple ID)에서 My Password Vault 연결을 끊고, 앱에서 로그아웃한 뒤 다시 로그인하세요.",
  "auth.faqPricingQ": "유료인가요, 무료인가요?",
  "auth.faqPricingA":
    "비밀번호 항목은 무료로 최대 25개까지 저장할 수 있습니다. $4.99를 한 번만 결제하면 이 계정에서 항목 수 제한 없이 계속 쓸 수 있습니다. 앱에서 __PRICING_LINK__를 열어 결제할 수 있습니다.",
  "auth.pricingLink": "요금제·결제",
  "auth.faqContactQ": "문제가 생기면 어디로 연락하나요?",
  "auth.faqContactA":
    "문의·버그 신고·제안은 contact@skyface.com 으로 메일 주세요. 보내주신 내용은 확인합니다.",
  "auth.faqMasterQ": "마스터 비밀번호를 잊으면 어떻게 되나요?",
  "auth.faqMasterA":
    "마스터 비밀번호 없이는 우리 포함 누구도 금고를 열 수 없습니다. 잊으면 해당 기기의 항목은 초기화로 모두 삭제해야 합니다. 클라우드 복구나 오프라인으로 받은 암호화 백업도, 그 백업을 만들 당시 쓰던 마스터 비밀번호가 있어야 열립니다.",
  "auth.faqExportQ": "오프라인 백업을 따로 가질 수 있나요?",
  "auth.faqExportA":
    "네. 잠금 해제 후 설정에서 ‘오프라인 JSON 파일(고급)’으로 암호화된 내보내기를 받을 수 있습니다. 안전한 곳에 보관하고, 그 시점의 마스터 비밀번호와 함께 관리하세요.",

  "common.cancel": "취소",
  "common.close": "닫기",
  "common.confirm": "확인",
  "common.save": "저장",
  "common.optional": "(선택)",
  "autoLock.m1": "1분",
  "autoLock.m5": "5분",
  "autoLock.m15": "15분",
  "autoLock.m30": "30분",
  "autoLock.off": "사용 안 함",
  "autoLock.offBad": "사용 안 함 (권장하지 않음)",
  "setup.pageTitle": "시작 설정",
  "setup.pageTitlePasskey": "패스키 등록",
  "setup.pageTitleBackupTotp": "백업 인증 앱",
  "setup.pageTitleRecovery": "복구 코드",
  "setup.stepperAria": "설정 진행 단계",
  "setup.stepPassword": "마스터 비밀번호",
  "setup.stepPasskey": "패스키",
  "setup.stepBackupTotp": "인증 앱 · 복구",
  "setup.stepRecovery": "복구 코드",
  "setup.passkeyHelpTitle": "패스키란?",
  "setup.passkeyHelpBody":
    "패스키는 기기의 보안 칩(Secure Enclave, TPM 등)으로 본인임을 증명합니다. Touch ID, Face ID, 지문, 또는 기기 PIN으로 승인합니다. 개인 키는 기기 밖으로 나가지 않으며, 서버에는 공개 키만 저장됩니다.\n\n매일 vault를 열 때 생체 인식이나 PIN만 사용하면 됩니다. 마스터 비밀번호나 OTP를 매번 입력할 필요가 없습니다.",
  "setup.passkeyHelpGotIt": "알겠습니다",
  "setup.backupTotpRecommend":
    "안전을 위해 권장합니다 – 패스키를 쓸 수 없을 때 쓰는 백업입니다.",
  "setup.recoveryCalloutTitle": "이 코드를 안전한 곳에 보관하세요",
  "setup.recoveryCalloutBody":
    "아래 일회용 코드는 패스키·인증 앱과 별도로 제공됩니다. 기기를 잃었을 때 마스터 비밀번호와 함께 사용할 수 있으며, 각 코드는 한 번만 쓸 수 있습니다. 비밀번호 관리 앱이나 인쇄본 등 오프라인에 보관하세요.",
  "setup.pageTitle2fa": "2단계 인증",
  "setup.title": "My Password Vault 설정",
  "setup.subtitle":
    "마스터 비밀번호만 정하면 바로 금고를 만듭니다. 마스터 비밀번호는 어떤 서버에도 저장되지 않습니다.",
  "setup.createVault": "금고 만들기",
  "setup.creating": "만드는 중…",
  "setup.laterSecurityHint":
    "Face ID, Touch ID, 인증 앱은 나중에 설정에서 추가할 수 있습니다.",
  "setup.laterSecurityHintAndroid":
    "생체 인증이나 인증 앱은 나중에 설정에서 추가할 수 있습니다.",
  "setup.masterPw": "마스터 비밀번호",
  "setup.masterPwConfirm": "마스터 비밀번호 확인",
  "setup.placeholderMin": "10자 이상",
  "setup.autoLock": "자동 잠금 (분)",
  "setup.nextPasskey": "다음 – 패스키 등록",
  "setup.next": "계속",
  "setup.next2fa": "다음 – 2단계 인증 설정",
  "setup.nextRecovery": "다음 – 복구 코드 저장",
  "setup.passkeyIntro":
    "계속을 누른 뒤 브라우저나 기기에서 표시되는 안내를 승인하세요.",
  "setup.passkeyIntroOptional":
    "더 빠른 잠금 해제를 위해 권장합니다. Face ID·Windows Hello·패스키를 쓸 수 없으면 건너뛰고 마스터 비밀번호로 잠금을 해제하세요.",
  "setup.passkeyOptionalHint":
    "선택 사항 – 건너뛴 뒤 설정에서 나중에 패스키를 추가할 수 있습니다.",
  "setup.skipPasskey": "건너뛰기 – 패스키 없이 계속",
  "setup.registerPasskey": "패스키 등록",
  "setup.passkeyDeviceTitle": "이 기기",
  "setup.passkeyDeviceBody":
    "브라우저가 이 기기에서 이미 쓰는 생체 인식, 기기 PIN, 또는 다른 잠금 해제 방법을 사용할 수 있습니다.",
  "setup.passkeyContinue": "계속",
  "setup.passkeyRegistering": "등록 중…",
  "setup.passkeyMethodsLoading": "사용 가능한 옵션 확인 중…",
  "setup.passkeyMethodsHint":
    "이 기기에 패스키 하나를 등록합니다. 보안 키 등 다른 기기는 나중에 설정에서 추가할 수 있습니다.",
  "setup.passkeyPrfHint":
    "일부 브라우저는 안내를 두 번 표시합니다. 패스키 생성 1회, 비밀번호 없이 잠금 해제 설정 1회입니다.",
  "setup.passkeyAndroidGooglePinHint":
    "Android에서는 지문 인식 뒤 Google이 6자리 PIN을 추가로 물을 수 있습니다. 휴대폰 잠금 해제 번호가 아니라 Google 비밀번호 관리자용 PIN이니, 안내가 나오면 끝까지 완료하세요.",
  "setup.passkeyMethodAdded": "등록됨",
  "setup.passkeyPinIncluded":
    "자동 포함 – 생체 인식을 사용할 수 없을 때 이 기기 PIN으로 잠금 해제합니다.",
  "setup.passkeyPinIncludedBadge": "포함",
  "setup.passkeyMethodTouchId": "Touch ID",
  "setup.passkeyMethodFaceId": "Face ID",
  "setup.passkeyMethodFingerprint": "지문",
  "setup.passkeyMethodBiometric": "생체 인증",
  "setup.passkeyMethodWindowsHello": "Windows Hello",
  "setup.passkeyMethodPin": "기기 PIN",
  "setup.passkeyMethodSecurityKey": "보안 키",
  "setup.passkeyMethodPhone": "휴대폰 패스키",
  "setup.passkeyUnsupported": "이 브라우저에서는 패스키를 사용할 수 없습니다.",
  "setup.passkeyLocalHint":
    "로컬 개발에서 패스키는 http://localhost:5173/app 만 사용하세요 (127.0.0.1은 브라우저가 패스키 도메인으로 거부합니다).",
  "errors.passkeyUseLocalhost":
    "127.0.0.1에서는 패스키를 쓸 수 없습니다. http://localhost:5173/app/ 로 열어 주세요 (같은 앱이며 Touch ID에 맞는 주소입니다).",
  "setup.backupTotpIntro":
    "Google Authenticator, 1Password, Authy 등으로 QR을 스캔한 뒤, 6자리 코드를 입력해 확인하세요.",
  "setup.recoveryIntro":
    "아래 코드를 복사하거나 다운로드한 뒤, 저장했음을 확인해 주세요.",
  "setup.recoveryAck": "복구 코드를 안전한 곳에 저장했습니다.",
  "setup.copyRecoveryCodes": "백업 코드 전체 복사",
  "setup.copyRecoveryCodesDone": "복사됨",
  "setup.downloadRecoveryCodes": "백업 코드 텍스트 파일로 다운로드",
  "setup.downloadRecoveryCodesDone": "다운로드됨",
  "setup.skipBackupTotp": "건너뛰기 – 인증 앱 없이 계속",
  "setup.backupTotpSkipWarn":
    "안전을 위해 권장합니다 – 패스키를 쓸 수 없을 때 쓰는 백업입니다. 건너뛸 수 있지만, 설정은 약 1분이면 됩니다.",
  "setup.forgetWarn":
    "비밀번호를 잊으면 vault를 복구할 수 없습니다. 잊은 경우 데이터를 모두 잃고 새로 시작해야 합니다.",
  "setup.2faIntro":
    "아래 QR코드를 Google Authenticator, 1Password, Authy 등에 스캔하거나 비밀키를 직접 입력하세요. 그 다음 표시되는 6자리 코드를 입력해 확인합니다.",
  "setup.secretKey": "비밀키 (수동 입력용)",
  "setup.openOtpauth": "otpauth:// 링크 열기",
  "setup.copyTotpSecret": "인증 앱용 비밀 키 복사",
  "setup.copyTotpSecretDone": "복사됨",
  "setup.totpAuthenticatorHint":
    "QR을 Google Authenticator, 1Password, Authy 등으로 스캔하세요. Mac에서는 전용 인증 앱을 사용하세요. Apple 비밀번호(패스키 항목)에는 백업 코드를 추가할 수 없습니다.",
  "setup.totpCode": "앱에서 표시되는 6자리 코드",
  "setup.back": "뒤로",
  "setup.confirmStart": "확인 후 시작",
  "setup.errMin": "마스터 비밀번호는 10자 이상으로 설정하세요.",
  "setup.errMismatch": "두 비밀번호가 일치하지 않습니다.",
  "setup.errGeneric": "오류가 발생했습니다.",
  "lock.title": "잠긴 Vault",
  "lock.subtitle": "패스키로 잠금 해제하거나, 아래에서 비밀번호를 사용하세요.",
  "lock.subtitleSimplePasskey": "Face ID, Touch ID 또는 비밀번호로 잠금을 해제하세요.",
  "lock.subtitleSimpleTotp":
    "마스터 비밀번호와 인증 앱 코드를 입력하세요.",
  "lock.subtitlePassword": "마스터 비밀번호를 입력해 잠금을 해제하세요.",
  "lock.subtitleBackup":
    "마스터 비밀번호와 인증 앱 코드로 잠금을 해제하세요.",
  "lock.checkoutUnlockHint":
    "아래에서 잠금을 해제하면 금고 목록으로 들어갑니다.",
  "lock.unlockPasskey": "패스키로 잠금 해제",
  "lock.unlockFaceId": "Face ID로 잠금 해제",
  "lock.unlockTouchId": "Touch ID로 잠금 해제",
  "lock.unlockBiometric": "지문으로 잠금 해제",
  "lock.unlockWindowsHello": "Windows Hello로 잠금 해제",
  "lock.passkeyWrongSite":
    "패스키는 {{site}}에서 등록되었고 이 사이트에서는 사용할 수 없습니다. 아래에서 비밀번호로 여세요. 잠금 해제 후 이 사이트에서 새 패스키를 등록할 수 있습니다.",
  "lock.usePassword": "비밀번호로 잠금 해제",
  "lock.hidePassword": "비밀번호 잠금 해제 숨기기",
  "lock.useBackup": "백업으로 로그인",
  "lock.hideBackup": "백업 로그인 숨기기",
  "lock.backupHint": "백업: 마스터 비밀번호 + 인증 앱 코드",
  "lock.backupHintPwOnly": "마스터 비밀번호를 입력해 잠금을 해제하세요.",
  "lock.backupFactorAria": "인증 방법 선택",
  "lock.backupTotpTab": "인증 앱",
  "lock.backupRecoveryTab": "복구 코드",
  "lock.useRecovery": "백업 코드 사용",
  "lock.hideRecovery": "복구 코드 숨기기",
  "lock.recoveryHint":
    "최후 수단: 마스터 비밀번호를 입력한 뒤, 일회용 복구 코드를 입력하세요.",
  "lock.recoveryReplacesAuthenticator":
    "일회용 복구 코드는 인증 앱 코드를 대신합니다. 마스터 비밀번호는 계속 필요합니다.",
  "lock.recoveryCode": "복구 코드",
  "lock.unlockBackup": "백업으로 잠금 해제",
  "lock.unlockRecovery": "복구 코드로 잠금 해제",
  "lock.masterPw": "마스터 비밀번호",
  "lock.totp": "인증 앱 코드",
  "lock.unlock": "잠금 해제",
  "lock.forget": "비밀번호를 잊었나요? Vault 초기화.",
  "lock.resetWarn":
    "이 계정의 모든 비밀번호가 기기와 클라우드에서 영구 삭제됩니다. 확인하려면 DELETE를 입력하세요.",
  "lock.resetConfirmLabel": "확인을 위해 DELETE 입력",
  "lock.resetConfirmWord": "DELETE",
  "lock.deleteAll": "금고 영구 삭제",
  "lock.errFailed": "잠금 해제 실패",
  "settings.dangerZoneTitle": "위험 구역",
  "settings.dangerZoneHint":
    "금고를 초기화하면 이 계정에 저장된 비밀번호가 이 기기와 클라우드에서 모두 삭제됩니다.",
  "errors.masterTooShort": "마스터 비밀번호는 10자 이상이어야 합니다.",
  "errors.noPendingSetup": "진행 중인 설정이 없습니다.",
  "errors.invalidOtp": "인증 코드가 올바르지 않습니다.",
  "errors.notInitialized": "Vault가 초기화되지 않았습니다.",
  "errors.wrongMaster": "마스터 비밀번호가 올바르지 않습니다.",
  "errors.wrongTotp": "인증 앱 코드가 올바르지 않습니다.",
  "errors.passkeyNotSupported": "이 브라우저에서는 패스키를 지원하지 않습니다.",
  "errors.passkeyFailed": "패스키 확인에 실패했습니다.",
  "errors.passkeyCancelled":
    "패스키 잠금 해제가 취소되었습니다. 패스키 버튼을 눌러 다시 시도하세요.",
  "errors.passkeyCancelledSetup":
    "패스키 등록이 취소되었거나 시간이 초과되었습니다. Continue를 누른 뒤 Face ID 또는 기기 암호 안내를 끝까지 완료하세요.",
  "errors.passkeyCancelledSetupAndroid":
    "패스키 등록이 취소되었거나 시간이 초과되었습니다. 다시 시도해 생체 인식 또는 기기 PIN 안내를 끝까지 완료하세요.",
  "errors.passkeyTimeout":
    "패스키 잠금 해제 시간이 초과되었습니다. 패스키 버튼을 눌러 다시 시도하세요.",
  "errors.passkeyTimeoutSetup":
    "패스키 등록 시간이 초과되었습니다. Continue를 누른 뒤 Face ID 또는 기기 암호 안내를 끝까지 완료하세요.",
  "errors.passkeyTimeoutSetupAndroid":
    "패스키 등록 시간이 초과되었습니다. 다시 시도해 생체 인식 또는 기기 PIN 안내를 끝까지 완료하세요.",
  "errors.passkeyWrongDomain":
    "이 사이트에서는 등록한 패스키를 사용할 수 없습니다(패스키는 등록한 도메인에 묶입니다).",
  "errors.passkeySetupSecurity":
    "이 환경에서 패스키를 등록하지 못했습니다. Safari 또는 Chrome을 쓰고, Touch ID / Face ID 안내를 끝까지 완료하세요. 주소도 항상 같게 쓰세요(127.0.0.1 vs localhost – 하나만 고르고 계속 쓰세요).",
  "errors.passkeySetupSecurityNative":
    "앱에서 패스키를 등록하지 못했습니다. Continue를 누른 뒤 Face ID 또는 기기 암호 안내가 뜨면 끝까지 완료하세요.",
  "errors.passkeySetupSecurityNativeAndroid":
    "앱에서 패스키를 등록하지 못했습니다. 다시 시도해 생체 인식 또는 기기 PIN 안내가 뜨면 끝까지 완료하세요.",
  "errors.passkeySetupOrigin":
    "브라우저 주소가 이 앱과 맞지 않습니다. 설정을 시작한 것과 같은 URL로 금고를 여세요(127.0.0.1 vs localhost 포함).",
  "errors.passkeySetupOriginAndroid":
    "시스템 안내 후 패스키 확인에 실패했습니다. Continue를 다시 누르고 Google 안내(지문·6자리 PIN)를 모두 끝까지 완료하세요. 반복되면 Chrome → Google 비밀번호 관리자에서 mypasswordvault.app 항목을 삭제한 뒤 다시 시도하세요.",
  "errors.passkeySetupPrf":
    "패스키는 만들어졌지만 비밀번호 없는 잠금 해제를 위해 Face ID / Touch ID 확인이 한 번 더 필요합니다. Continue를 눌러 두 번째 안내를 완료하거나, Skip으로 건너뛰고 마스터 비밀번호로 잠금 해제하세요.",
  "errors.passkeySetupUv":
    "Touch ID / Face ID 확인이 끝나지 않았습니다. 시스템 안내를 끝까지 완료한 뒤 다시 시도하세요.",
  "errors.passkeySetupUvAndroid":
    "생체 인식 또는 기기 PIN 확인이 끝나지 않았습니다. 시스템 안내를 끝까지 완료한 뒤 다시 시도하세요.",
  "errors.passkeyInvalidState":
    "이 사이트용 패스키가 비밀번호 관리자에 이미 있습니다. Mac: 시스템 설정 → 일반 → 자동 완성 및 비밀번호에서 {{host}}를 검색해 중복 휴대폰 패스키를 삭제한 뒤 다시 시도하세요.",
  "errors.passkeyHybridPrfPending":
    "휴대폰 패스키는 저장되었습니다. 아래 「설정 완료」를 누르고 휴대폰의 로그인 안내를 끝까지 완료하세요(Mac Touch ID가 아닙니다).",
  "settings.passkeyFinishPrf": "설정 완료",
  "settings.passkeyFinishPrfHint":
    "기기에는 패스키가 있지만 아직 금고와 연결되지 않았습니다. 이어지는 안내를 끝까지 완료하세요.",
  "settings.passkeyFinishPrfBusy": "연결 중…",
  "errors.passkeyNoPasswordless":
    "이 기기에서는 패스키만으로 잠금 해제할 수 없습니다. 마스터 비밀번호 백업 로그인을 사용하세요.",
  "errors.passkeyRelockRequired":
    "금고를 잠근 뒤 다시 잠금 해제한 다음 패스키를 추가하세요.",
  "errors.passkeyLockedDuringSetup":
    "Face ID는 완료됐지만 패스키가 연결되기 전에 금고가 잠겼습니다. 마스터 비밀번호로 잠금 해제한 다음, 해당 패스키의 설정 완료를 눌러 주세요.",
  "errors.passkeyRequired": "계속하려면 패스키를 등록하세요.",
  "errors.passkeyRemoveLast": "마지막 패스키를 제거하려면 먼저 다른 패스키를 추가하세요.",
  "errors.passkeyNeedsSignIn": "패스키 등록 전에 Google로 로그인하세요.",
  "errors.noPendingTotp": "인증 앱 설정을 다시 시작하세요.",
  "errors.backupTotpAlreadySet": "인증 앱이 이미 설정되어 있습니다.",
  "errors.invalidRecoveryCode": "복구 코드가 올바르지 않거나 이미 사용되었습니다.",
  "errors.noPasskeyRegistered": "등록된 패스키가 없습니다.",
  "errors.locked": "잠금 상태입니다.",
  "errors.invalidBackup": "올바른 vault 백업 파일이 아닙니다.",
  "errors.invalidSpreadsheet":
    "올바른 스프레드시트 CSV가 아닙니다. Category, Site, Username, Password, URL, Memo 열이 있는 .csv를 사용하세요.",
  "errors.missingUserVaultsTable":
    "Supabase에 user_vaults 테이블이 없습니다. 대시보드 → SQL Editor에서 이 저장소의 supabase/migrations/20260513120000_user_vaults.sql 내용을 붙여넣어 실행한 뒤 다시 시도하세요.",
  "errors.noCloudBackup":
    "이 계정에 저장된 암호화 금고가 아직 없습니다. 이미 금고가 있는 기기에서 사용하거나, 아래 고급 메뉴의 오프라인 파일을 사용하세요.",
  "errors.supabaseNotConfigured": "이 빌드에 Supabase가 설정되어 있지 않습니다.",
  "errors.storeWebOnly": "스토어 결제는 모바일 앱에서만 가능합니다.",
  "errors.storeUnsupported": "이 기기에서는 인앱 결제를 지원하지 않습니다.",
  "errors.storeBridgeMissing":
    "App Store 결제를 사용할 수 없습니다. App Store Connect에 PRO 상품이 있는지 확인한 뒤 앱을 다시 빌드하세요.",
  "errors.storeBridgeMissingAndroid":
    "Google Play 결제를 사용할 수 없습니다. Play Console에 PRO 상품을 등록하고, 내부 테스트에 빌드를 올린 뒤 Play 테스트 링크로 설치했는지 확인하세요.",
  "errors.storeVerifyFailed": "스토어 구매를 확인하지 못했습니다. 다시 시도하거나 문의하세요.",
  "errors.storeVerifyFailedRetryRestore":
    "결제는 됐지만 아직 확인하지 못했습니다. 아래 '구매 복원'을 눌러 주세요. 확인되면 PRO가 바로 열립니다.",
  "errors.storeDevOnly": "개발용 스토어 부여는 개발 빌드에서만 사용할 수 있습니다.",
  "errors.storePurchaseCancelled": "구매가 취소되었습니다.",
  "errors.storePurchasePending":
    "구매가 승인 대기 중입니다. 승인되면 PRO가 자동으로 적용됩니다.",
  "errors.storePurchaseOtherAccount":
    "이 스토어 구매는 이미 다른 My Password Vault 계정에 연결되어 있습니다. 해당 계정으로 로그인해 PRO를 사용하세요.",
  "errors.storePurchaseRefunded":
    "환불된 구매라서 PRO를 복원할 수 없습니다.",
  "errors.entryLimitReached":
    "무료 플랜에서는 비밀번호 항목을 최대 {{limit}}개까지 저장할 수 있습니다. 더 추가하려면 유료 라이선스로 업그레이드하세요.",
  "errors.importExceedsEntryLimit":
    "이 백업에는 {{limit}}개를 넘는 항목이 있습니다. 가져오기 전에 영구 라이선스를 구매하거나, 파일에서 항목을 줄이세요.",

  "strength.0": "비어 있음",
  "strength.1": "약함",
  "strength.2": "보통",
  "strength.3": "강함",
  "strength.4": "매우 강함",
  "settings.title": "설정",
  "settings.sidebarSection": "설정",
  "settings.navAria": "설정 메뉴",
  "settings.navGeneral": "일반",
  "settings.navPlan": "요금제",
  "settings.navSecurity": "보안",
  "settings.navBackup": "백업",
  "settings.generalSubtitle": "이 기기의 자동 잠금 등 금고 환경설정입니다.",
  "settings.securitySubtitle":
    "금고 잠금 해제를 위한 패스키, 인증 앱, 백업 코드입니다.",
  "settings.securityPasskeysTitle": "패스키",
  "settings.securityPasskeysHint":
    "생체 인증, 기기 PIN 또는 보안 키로 비밀번호 없이 잠금 해제합니다. 언제든 추가할 수 있습니다.",
  "settings.securityPasskeyLegacyHint":
    "macOS·브라우저는 패스키를 등록할 때 저장한 이름을 계속 표시합니다. user-xxxxxxxx가 보이면 아래에서 새 패스키를 추가하세요(이메일이 표시됩니다). 여기서 이전 패스키를 제거한 뒤 시스템 설정 → 비밀번호에서 localhost 항목도 삭제하세요.",
  "settings.passkeysRemoveLabel": "제거",
  "settings.passkeysRemoveLastHint":
    "패스키는 최소 하나가 있어야 합니다. 먼저 다른 패스키를 추가하세요.",
  "settings.securityTotpTitle": "인증 앱 및 백업 코드",
  "settings.securityTotpHint":
    "마스터 비밀번호 로그인에 6자리 인증 코드를 추가합니다. 앱을 사용할 수 없으면 일회용 백업 코드가 이를 대신합니다.",
  "settings.securityTotpConfigured": "인증 앱 설정됨",
  "settings.securityTotpNotConfigured": "아직 인증 앱이 설정되지 않았습니다.",
  "settings.securityTotpSetup": "인증 앱 설정",
  "settings.securityTotpSetupHint":
    "Google Authenticator, 1Password, Authy 등으로 QR 코드를 스캔하세요.",
  "settings.securityTotpConfirm": "확인 후 저장",
  "settings.securityTotpConfirming": "저장 중…",
  "settings.securityTotpAdded": "인증 앱이 저장되었습니다.",
  "settings.securityRecoveryTitle": "복구 코드",
  "settings.securityRecoveryHint":
    "인증 앱 코드를 대신하는 일회용 코드입니다. 마스터 비밀번호는 계속 필요합니다.",
  "settings.securityRecoveryRemaining": "미사용 코드 {{count}}개",
  "settings.securityRecoveryOnceHint":
    "코드는 생성 시 한 번만 표시됩니다. 다시 복사하거나 다운로드하려면 새 코드를 생성하세요(기존 코드는 모두 무효화됩니다).",
  "settings.securityRecoveryRegenerate": "새 복구 코드 생성",
  "settings.securityRecoveryRegenerateWarn":
    "기존 복구 코드가 모두 교체됩니다. 저장해 두었던 코드는 더 이상 사용할 수 없습니다.",
  "settings.securityRecoveryRegenerateConfirm": "새 코드 생성",
  "settings.securityRecoveryRegenerating": "생성 중…",
  "settings.securityRecoveryDismiss": "완료",
  "settings.planSubtitle": "항목 제한과 라이선스 상태입니다.",
  "settings.backupSubtitle": "클라우드 동기화와 오프라인 백업 파일입니다.",
  "settings.accountSubtitle": "프로필, 로그인, 계정 작업입니다.",
  "settings.autoLock": "자동 잠금 (분)",
  "settings.autoLockHint": "마우스/키보드 입력이 없으면 자동으로 잠깁니다.",
  "settings.language": "언어",
  "settings.languageHint": "이 기기에서 앱 화면에 표시되는 언어입니다.",
  "settings.extensionChecking": "브라우저 확장을 찾는 중…",
  "settings.passkeysTitle": "패스키 및 잠금 해제",
  "settings.passkeysHint":
    "보안 키, 다른 기기, 지문·얼굴 등 생체 인증을 추가하면 마스터 비밀번호 없이 잠금을 해제할 수 있습니다.",
  "settings.passkeysListAria": "등록된 패스키",
  "settings.passkeysRegisteredLabel": "등록됨",
  "settings.passkeysUnnamed": "패스키",
  "settings.passkeysEmpty": "등록된 패스키가 없습니다.",
  "settings.passkeysAddLabel": "추가",
  "settings.passkeysAdding": "등록 중…",
  "settings.passkeysAdded": "패스키가 추가되었습니다.",
  "settings.passkeysAddPlatformHint":
    "이 기기의 생체 인증, 기기 PIN 또는 기존 잠금 해제 방식을 사용합니다.",
  "settings.passkeysAddThisDevice": "이 기기 추가",
  "settings.passkeysAddThisDeviceHint":
    "기기마다(Mac, iPhone, PC) 각자의 패스키를 등록할 수 있어요.",
  "settings.passkeysAddSecurityKeyHint":
    "USB, NFC 또는 Bluetooth 보안 키(YubiKey 등).",
  "settings.passkeysAddPhoneDesktopHint":
    "Mac 또는 PC에서 Chrome·Safari로 설정 → 보안을 연 뒤 「휴대폰 패스키」를 눌러 QR 코드를 표시하고 휴대폰·태블릿으로 스캔하세요.",
  "settings.passkeysAddPhoneHint":
    "QR 코드를 스캔하여 휴대폰이나 태블릿에 패스키를 등록합니다.",
  "settings.danger": "위험 구역",
  "settings.resetVault": "Vault 초기화 (모든 데이터 삭제)",
  "settings.resetDesc":
    "저장된 모든 비밀번호와 2FA 설정이 삭제됩니다. 되돌릴 수 없습니다.",
  "settings.permanentDelete": "영구 삭제",

  "settings.syncTitle": "기기·백업",
  "settings.syncHint":
    "로그인한 동안 이 앱은 데이터베이스에 암호화된 사본을 둡니다(서버는 내용을 읽을 수 없습니다). 새 브라우저나 휴대폰에서는 같은 계정으로 로그인하면 금고가 자동으로 받아지고, 예전과 같은 마스터 비밀번호와 인증 앱 6자리 또는 복구 코드로 잠금 해제하세요.",
  "settings.cloudSyncTitle": "클라우드 동기화",
  "settings.cloudSyncHint":
    "로그인한 동안 금고는 암호화된 상태로 자동 동기화됩니다. 서버는 내용을 읽을 수 없어요. 다른 기기에서 같은 계정으로 로그인하고 마스터 비밀번호(또는 패스키)로 여세요.",
  "settings.exportImportTitle": "내보내기 / 가져오기",
  "settings.fileBackupAdvanced": "오프라인 JSON 파일 (고급)",
  "settings.fileBackupAdvancedHint":
    "선택 사항입니다. 이 앱에서 보낸 .json만 가져오세요. 데이터는 동일하게 암호화되어 있으며, 마스터 비밀번호·6자리 코드는 그 파일을 만든 당시의 금고와 같아야 합니다.",
  "settings.exportBackup": "백업 다운로드 (.json)",
  "settings.exportBackupFailed":
    "백업을 내보낼 수 없습니다. 다시 시도하거나 공유 시트에서 '파일에 저장'을 선택하세요.",
  "settings.copyBackupFail": "복사에 실패했습니다(용량 또는 권한). 다운로드를 사용하세요.",
  "settings.importBackup": "백업 가져오기…",
  "settings.importConfirm": "이 기기의 vault를 백업으로 바꿀까요? 저장하지 않은 변경은 사라지며 다시 잠금 해제해야 합니다.",
  "settings.importApply": "바꾸고 잠금",
  "settings.importCancel": "가져오기 취소",
  "settings.spreadsheetBackup": "스프레드시트 (.csv)",
  "settings.spreadsheetBackupHint":
    "Excel·Google Sheets용 선택 내보내기/가져오기입니다. 금고를 먼저 잠금 해제해야 합니다. .csv는 평문이므로 파일을 가진 누구나 비밀번호를 읽을 수 있습니다. 장기 보관에는 아래의 암호화 JSON 백업을 권장합니다.",
  "settings.spreadsheetNeedsUnlock":
    "스프레드시트를 내보내거나 가져오려면 먼저 금고를 잠금 해제하세요.",
  "settings.exportSpreadsheet": "스프레드시트 다운로드 (.csv)",
  "settings.importSpreadsheet": "스프레드시트 가져오기…",
  "settings.spreadsheetImportConfirm":
    "이 기기의 모든 항목을 이 스프레드시트로 바꿀까요? 현재 항목은 삭제되며, 금고는 잠금 해제 상태로 유지됩니다.",
  "settings.spreadsheetImportApply": "항목 바꾸기",
  "settings.spreadsheetImportDone": "스프레드시트를 가져왔습니다.",

  "settings.accountTitle": "계정",
  "settings.signedInAs": "로그인: {{email}}",
  "settings.signedInAsLabel": "로그인 계정",
  "settings.changePasswordTitle": "비밀번호 변경",
  "settings.changePasswordSubtitle":
    "다시 오신 것을 환영합니다! 새로운 강력한 비밀번호를 입력하고 저장하세요.",
  "settings.currentPassword": "현재 비밀번호",
  "settings.updateEmailTitle": "이메일 주소 변경",
  "settings.updateEmailLabel": "새 이메일 주소를 입력하세요",
  "settings.updateEmailPlaceholder": "example@email.com",
  "settings.updateEmailHint": "입력한 이메일 주소로 확인 메일이 발송됩니다.",
  "settings.updateEmailConfirm": "확인",
  "settings.updateEmailTooltip": "이메일 주소 변경",
  "settings.signOut": "로그아웃",
  "settings.signOutHint":
    "로그인 세션만 종료합니다. 클라우드 동기화는 멈추지만, 계정 삭제나 금고 초기화 전까지 이 기기의 로컬 데이터는 남습니다.",
  "settings.deleteAccount": "계정 삭제",
  "settings.deleteAccountHint":
    "계정, 클라우드에 저장된 암호화 백업, 라이선스 정보, 이 기기의 금고 데이터를 영구 삭제합니다. 되돌릴 수 없습니다.",
  "settings.deleteAccountConfirm":
    "{{email}} 계정과 모든 데이터를 영구 삭제할까요?\n\n클라우드 백업·라이선스·이 기기의 금고가 모두 삭제되며 취소할 수 없습니다.",
  "settings.deleteAccountModalBody":
    "{{email}} 계정과 모든 데이터를 영구 삭제할까요?",
  "settings.deleteAccountModalWarning":
    "클라우드 백업·라이선스·이 기기의 금고가 모두 삭제되며 취소할 수 없습니다.",
  "settings.deleteAccountFailed": "계정을 삭제하지 못했습니다. 나중에 다시 시도하세요.",
  "settings.deleteAccountNotDeployed":
    "계정 삭제 기능이 아직 배포되지 않았습니다. delete-account Edge Function을 배포하세요 (README/docs 참고).",
  "nav.userMenu": "계정 메뉴",
  "settings.openAccountPage": "계정 설정",

  "account.title": "계정 설정",
  "account.navAria": "계정 메뉴",
  "account.navPreferences": "계정 설정",
  "account.navVault": "금고 열기",
  "account.backToVault": "금고로 돌아가기",
  "account.sidebarSection": "계정 설정",
  "account.preferencesSubtitle": "프로필 이메일과 로그인 비밀번호를 변경합니다.",
  "account.profileTitle": "프로필",
  "account.saveEmail": "이메일 저장",
  "account.emailUpdated":
    "받은편지함에서 확인 링크를 누른 뒤 이 앱으로 돌아오세요.",
  "account.emailConfirmSentTitle": "확인 메일을 보냈습니다",
  "account.emailConfirmSentBody":
    "{{email}} 으로 확인 링크를 보냈습니다. 받은편지함에서 “Confirm new email”을 누른 뒤 이 앱으로 돌아오세요.",
  "account.emailConfirmSentHint":
    "확인이 끝나고 이 앱으로 돌아오면 대표 이메일이 자동으로 바뀝니다. 웹의 Welcome back 화면에서 로그인하려 하지 마세요.",
  "account.emailConfirmSentOk": "확인",
  "account.emailChangeHint":
    "이메일 변경은 받은편지함의 확인 링크를 눌러야 적용됩니다.",
  "account.passwordTitle": "비밀번호 변경",
  "account.newPassword": "새 비밀번호",
  "account.savePassword": "비밀번호 업데이트",
  "account.passwordUpdated": "로그인 비밀번호가 변경되었습니다.",
  "account.signInMethod.google": "Google",
  "account.signInMethod.apple": "Apple",
  "account.signInMethod.email": "이메일",
  "account.signInMethod.unknown": "로그인",
  "account.primaryEmail": "대표 이메일",
  "account.noEmail": "이 계정에 이메일이 없습니다",
  "account.primaryEmailHint":
    "화면 표시, 이메일 로그인, 비밀번호 재설정에 쓰입니다. 어떤 이메일이든 가능합니다.",
  "account.primaryEmailModalHint":
    "새 주소로 확인 메일을 보냅니다. 링크를 누른 뒤 이 앱으로 돌아오세요. 웹에서 다시 로그인하지 마세요. 이 이메일로 된 빈 계정이 있으면 이 금고로 합칩니다.",
  "account.emailPasswordOptional": "비밀번호 설정 (선택)",
  "account.emailPasswordRequired": "비밀번호 설정",
  "account.emailPasswordRequiredHint":
    "웹이나 다른 기기에서 이 이메일로 로그인할 때 사용할 비밀번호입니다. (6자 이상)",
  "account.emailAndPasswordTitle": "이메일 및 비밀번호",
  "account.addEmailTitle": "이메일 주소 추가",
  "account.primaryBadge": "기본",
  "account.setPrimary": "기본 이메일로 설정",
  "account.primaryUpdated": "기본 이메일이 변경되었습니다.",
  "account.emailPendingConfirm": "인증 대기 중 – 받은편지함을 확인하세요",
  "account.pendingEmailTitle": "이메일 인증 대기 중",
  "account.pendingEmailHint":
    "인증 메일을 받지 못했거나 주소를 잘못 입력하셨나요? 대기 중인 이메일 변경을 삭제할 수 있습니다.",
  "account.pendingEmailRemove": "대기 중인 이메일 삭제",
  "account.pendingEmailRemoved": "대기 중인 이메일 변경을 삭제했습니다.",
  "account.changePasswordCta": "비밀번호를 변경하시겠어요?",
  "account.changePasswordOptionalHint":
    "비밀번호를 바꾸지 않으려면 비워 두세요.",
  "account.linkedMethods": "로그인 방법",
  "account.linkedMethodsHint":
    "Google, Apple, 이메일을 연결하면 어떤 방법으로든 같은 금고를 열 수 있습니다.",
  "account.linkedMethodsHintNoApple":
    "Google이나 이메일을 연결하면 어느 쪽으로든 같은 금고를 열 수 있습니다.",
  "account.linkGoogle": "Google 연결",
  "account.linkApple": "Apple 연결",
  "account.linkEmail": "이메일 로그인 추가",
  "account.unlink": "연결 해제",
  "account.unlinkConfirm": "해제",
  "account.unlinkLastBlocked": "로그인 방법은 하나 이상 남겨야 합니다.",
  "account.unlinked": "{{provider}} 연결을 해제했습니다.",
  "account.linkStarted": "{{provider}} 창에서 연결을 완료하세요.",
  "account.emailClaimed":
    "받은편지함에서 확인 링크를 눌러 주세요. 확인 후 이 주소로 이 금고를 열 수 있습니다.",
  "account.emailHasVault":
    "그 이메일에는 이미 별도 금고가 있습니다. Google 계정이라면 'Google 연결'로 두 금고를 합칠 수 있습니다.",
  "account.lastUsedMethod": "이 기기에서 최근 사용: {{method}}",

  "merge.conflictTitle": "이 {{provider}} 계정은 이미 별도 계정이 있어요",
  "merge.conflictBody":
    "예전에 이 {{provider}} 계정으로 따로 가입한 적이 있습니다. {{provider}}로 한 번 더 로그인해 본인임을 확인하면 두 계정을 하나로 합칩니다. 한쪽이 비어 있으면 자동으로 합치고, 양쪽 모두 금고가 있으면 남길 금고를 고르게 됩니다.",
  "merge.conflictConfirm": "{{provider}}로 계속",
  "merge.checking": "두 계정을 확인하는 중…",
  "merge.merging": "계정을 합치는 중…",
  "merge.chooseTitle": "두 계정 모두 금고가 있어요",
  "merge.chooseBody":
    "남길 금고를 고르세요. 합친 뒤에는 연결된 모든 로그인 방법이 이 금고를 엽니다.",
  "merge.chooseWarning":
    "고르지 않은 금고는 영구 삭제됩니다. 무료든 PRO든, 항목 수와 상관없이 합칠 수 있어요. 둘 중 한 계정이라도 PRO면 합친 계정에 PRO가 유지됩니다.",
  "merge.pickFirst": "위에서 남길 금고를 고르세요",
  "merge.optionSource": "현재 계정",
  "merge.optionTarget": "{{provider}} 계정",
  "merge.proBadge": "PRO",
  "merge.keepConfirm": "이 금고를 남기고 합치기",
  "merge.cancel": "취소하고 로그아웃",
  "merge.doneTitle": "계정을 합쳤습니다",
  "merge.doneBody": "이제 연결된 모든 로그인 방법이 이 금고를 엽니다.",
  "merge.doneEmail": "대표 이메일: {{email}}",
  "merge.continue": "계속",
  "merge.errTitle": "계정을 합치지 못했어요",
  "merge.errExpired":
    "확인 시간이 지났습니다. 다시 로그인한 뒤 설정 → 계정에서 'Google 연결'을 다시 시도하세요.",
  "merge.errSameUser":
    "같은 계정으로 로그인되었습니다. 다시 로그인해 다른 계정을 고르세요.",
  "merge.errGeneric": "문제가 생겼습니다. 다시 로그인한 뒤 한 번 더 시도하세요.",
  "merge.signOutRetry": "로그아웃",

  "settings.licenseTitle": "요금제·항목 제한",
  "settings.licenseFree":
    "무료: 이 계정에 비밀번호 항목 최대 {{limit}}개. 서버는 비밀번호 내용을 알 수 없습니다.",
  "settings.licensePaid":
    "영구 라이선스: $4.99 일회 결제. 로그인한 계정에 연결됩니다.",
  "settings.licenseStatusLicensed": "이 계정은 영구 라이선스가 적용되어 있습니다(항목 무제한).",
  "settings.licenseStatusFree": "무료 플랜입니다 ({{count}} / {{limit}}개 사용 중).",
  "settings.licenseLoading": "라이선스 확인 중…",
  "settings.licenseLink": "요금제·결제 페이지 열기",
  "settings.upgradeToPro": "PRO로 업그레이드",
  "settings.licenseRefresh": "상태 새로고침",
  "settings.planBadgeFree": "FREE",
  "settings.planBadgePro": "PRO",
  "settings.planBadgeAdmin": "ADMIN",
  "settings.licenseKeyLabel": "라이선스 키",
  "settings.licenseKeyHint":
    "결제 시 발급된 참조 값(Stripe 체크아웃 세션)입니다. 읽기 전용이며 본인 기록용으로 보관하세요.",
  "settings.licenseCopyKey": "복사",
  "settings.licenseKeyCopied": "복사됨",
  "settings.licenseNoSessionId":
    "라이선스는 활성화되어 있으나, 이 계정에 저장된 결제 참조가 아직 없습니다.",

  "lock.fileBackupAdvanced": "오프라인 JSON 파일 (고급)",
  "lock.fileBackupAdvancedHint":
    "선택 사항입니다. 이 앱에서 보낸 .json만 가져오세요. 마스터 비밀번호·6자리 코드는 그 파일을 만들 당시의 금고와 같아야 합니다.",
  "lock.exportBackup": "암호화 백업 다운로드 (.json)",
  "lock.importBackup": "백업 파일에서 복원…",
  "lock.importConfirm": "선택한 백업으로 이 기기의 vault를 바꿀까요?",

  "setup.restoreBackup": "대신 백업 파일에서 복원",
  "setup.restoreConfirm":
    "이 백업으로 이 기기의 빈 vault 자리를 채웁니다. 계속할까요?",
  "setup.restoreApply": "백업 불러오기",

  "vault.pageTitle": "금고",
  "vault.licenseBadgeFree": "FREE",
  "vault.licenseBadgePro": "PRO",
  "vault.licenseBadgeAdmin": "ADMIN",
  "vault.search": "검색 (사이트, URL, 사용자명, 메모, 카테고리)",
  "vault.searchPlaceholder": "검색",
  "vault.mobileBack": "뒤로",
  "vault.mobileDeleteModalBody": "이 항목을 삭제할까요? 되돌릴 수 없습니다.",
  "vault.mobileDeleteConfirm": "항목 삭제",
  "vault.mobileDiscardModalBody":
    "저장하지 않은 변경이 있습니다. 버리고 돌아갈까요?",
  "vault.mobileDiscardConfirm": "버리기",
  "vault.addShort": "추가",
  "vault.colCategory": "카테고리",
  "vault.manageCategories": "카테고리 관리",
  "vault.categoriesTitle": "카테고리",
  "vault.categoriesHint":
    "이름을 추가·수정한 뒤 저장하세요. 표의 카테고리 열에서 항목에 지정할 수 있습니다.",
  "vault.addCategory": "추가",
  "vault.addCategoryMenu": "카테고리 추가",
  "vault.deleteCategory": "카테고리 삭제",
  "vault.deleteCategoryConfirm":
    "이 카테고리를 삭제할까요? 사용 중인 항목은 분류 없음으로 바뀝니다.",
  "vault.deleteCategoryConfirmAction": "카테고리 삭제",
  "vault.categoryName": "카테고리 이름",
  "vault.dragToReorder": "끌어서 순서 변경",
  "vault.newCategory": "새 카테고리",
  "vault.uncategorized": "–",
  "vault.ttPasswords": "표의 모든 비밀번호 보이기/가리기",
  "vault.revealAll": "모두 보기",
  "vault.maskAll": "모두 숨기기",
  "vault.addRow": "항목 추가",
  "vault.settings": "설정",
  "vault.lock": "잠그기",
  "vault.colSite": "사이트",
  "vault.colUrl": "URL",
  "vault.colUser": "사용자명",
  "vault.colPass": "비밀번호",
  "vault.colNotes": "메모",
  "vault.colNote": "메모",
  "vault.colMemo": "메모",
  "vault.colActions": "동작",
  "vault.colAction": "액션",
  "vault.empty": "저장된 비밀번호가 없습니다",
  "vault.emptyHint": "첫 비밀번호를 추가하거나, 다른 앱에서 보낸 CSV를 가져오세요.",
  "vault.emptyAddFirst": "첫 비밀번호 추가",
  "vault.emptyImportCsv": "CSV에서 가져오기",
  "vault.openEntry": "항목 열기",
  "vault.footer":
    "비밀번호는 AES-GCM-256으로 암호화됩니다. 로그인 시 암호문이 계정에 동기화되며 서버는 내용을 읽을 수 없습니다. 복사된 비밀번호는 20초 후 클립보드에서 지워집니다.",
  "vault.totalItems": "전체 {{count}}개",
  "vault.itemsCount": "{{count}}개",
  "vault.listProgressAria":
    "약 {{seen}} / {{total}}개 위치입니다. 누르면 맨 위로 이동합니다.",
  "vault.listProgressTitle": "{{seen}} / {{total}} – 맨 위로",
  "vault.entryLimitBanner":
    "이 계정의 무료 한도({{limit}}개)에 도달했습니다. 한 번 업그레이드하면 항목을 무제한으로 추가할 수 있습니다.",
  "vault.entryLimitUpgrade": "업그레이드",
  "vault.checkoutActivating": "라이선스를 적용하는 중…",
  "vault.cloudSyncInProgress": "클라우드에 금고를 동기화하는 중…",
  "vault.cloudSyncCompleteTitle": "동기화 완료",
  "vault.cloudSyncCompleteBody":
    "오프라인에서 변경한 내용이 계정에 저장되었습니다. 다른 기기에서 로그인하면 반영됩니다.",
  "vault.syncNow": "지금 동기화",
  "vault.syncNowHint": "계정에 저장된 최신 금고를 가져옵니다",
  "vault.entryLimitBannerDismiss": "알림 닫기",
  "vault.securityUpsellTitle": "잠금 해제를 더 쉽고 안전하게",
  "vault.securityUpsellBody":
    "마스터 비밀번호만으로도 금고를 쓸 수 있습니다. Face ID·Touch ID나 인증 앱은 언제든 추가하세요.",
  "vault.securityUpsellBodyAndroid":
    "마스터 비밀번호만으로도 금고를 쓸 수 있습니다. 생체 인증이나 인증 앱은 언제든 추가하세요.",
  "vault.securityUpsellPasskey": "Face ID / Touch ID 켜기",
  "vault.securityUpsellPasskeyAndroid": "생체 인증 켜기",
  "vault.securityUpsellTotp": "인증 앱 추가",
  "vault.securityUpsellDismiss": "나중에",
  "vault.devicePasskeyTitle": "이 기기에서도 {{method}}로 열까요?",
  "vault.devicePasskeyBody":
    "다음부터 마스터 비밀번호를 입력하지 않아도 됩니다. 비밀번호는 예비 수단으로 계속 쓸 수 있어요.",
  "vault.devicePasskeyAdd": "켜기",
  "vault.devicePasskeyAdding": "설정 중…",
  "vault.devicePasskeyDone": "완료. 다음부터 {{method}}로 열립니다.",
  "vault.syncing": "동기화 중…",
  "vault.syncedJustNow": "방금 동기화됨",
  "vault.syncedMinutesAgo": "{{count}}분 전 동기화됨",
  "vault.syncedAt": "{{time}} 동기화됨",
  "vault.syncFailed": "동기화 실패",
  "vault.syncRetry": "다시 시도",
  "vault.entryLimitModalTitle": "항목 한도 도달",
  "vault.entryLimitModalBody":
    "무료 플랜에서는 비밀번호 항목을 최대 {{limit}}개까지 저장할 수 있습니다. 영구 라이선스를 구매하면 계속 추가할 수 있습니다.",
  "vault.entryLimitModalCta": "요금제 보기",
  "vault.entryLimitModalClose": "닫기",
  "vault.summaryUncategorized": "분류 없음",
  "vault.newEntry": "새 항목",
  "vault.sortBy": "정렬",
  "vault.sortDirection": "방향",
  "vault.sortAscending": "오름차순",
  "vault.sortDescending": "내림차순",
  "vault.sortRecent": "최근 수정순",
  "vault.phMemo": "메모 입력",
  "vault.ttExpandRow": "URL·상세 메모 펼치기",
  "vault.ttCollapseRow": "URL·상세 메모 접기",

  "vault.phUrl": "https://…",
  "vault.phUser": "username",
  "vault.phPass": "비밀번호",
  "vault.ttOpenTab": "새 탭에서 열기",
  "vault.ttCopyUser": "사용자명 복사",
  "vault.hide": "숨기기",
  "vault.show": "보기",
  "vault.ttCopyPass": "비밀번호 복사",
  "vault.ttGenPass": "비밀번호 생성",
  "vault.ttDelete": "삭제",
  "pwdGen.title": "비밀번호 생성",
  "pwdGen.length": "길이",
  "pwdGen.regen": "다시 생성",
  "pwdGen.copy": "복사",
  "pwdGen.copied": "복사됨",
  "pwdGen.use": "사용",
  "pwdGen.cLower": "소문자 a-z",
  "pwdGen.cUpper": "대문자 A-Z",
  "pwdGen.cDigits": "숫자 0-9",
  "pwdGen.cSymbols": "특수문자 !@#$",
  "pwdGen.cAmbiguous": "혼동되는 문자 제외",
  "pwdGen.minDigits": "최소 숫자 개수",
  "pwdGen.minSymbols": "최소 특수문자 개수",
  "pwdGen.decreaseCount": "{{label}} 줄이기",
  "pwdGen.increaseCount": "{{label}} 늘리기",

  "pricing.backHome": "소개 페이지",
  "pricing.backApp": "금고로 돌아가기",
  "pricing.title": "명확한 한도, 한 번의 업그레이드",
  "pricing.subtitle":
    "넉넉한 무료 한도로 시작한 뒤, 한 번의 결제로 무제한 항목을 쓸 수 있습니다. 월 구독이 없습니다.",
  "pricing.supabaseRequired":
    "결제·라이선스를 쓰려면 README에 따라 Supabase를 연결하세요.",
  "pricing.checkoutSuccess":
    "결제가 접수되었습니다. 라이선스가 아직 반영되지 않았다면 잠시 후 이 페이지를 새로고침하세요.",
  "pricing.checkoutClosingTab":
    "결제가 완료되었습니다. 이 탭을 닫고 금고 화면으로 돌아갑니다…",
  "pricing.checkoutCancel": "결제를 취소했습니다. 준비되면 다시 시도할 수 있습니다.",
  "pricing.youAreLicensed": "이 계정에는 이미 영구 라이선스가 적용되어 있습니다. 감사합니다.",
  "pricing.tierFree": "무료",
  "pricing.freeForever": "월 요금 없음",
  "pricing.freeDesc": "개인 사용과 보안 기능을 모두 체험하기에 적합합니다.",
  "pricing.freeF1": "비밀번호 항목 최대 25개",
  "pricing.freeF2": "패스키 잠금 해제 + AES-GCM-256 암호화 (TOTP 백업)",
  "pricing.freeF3": "계정으로 암호화 동기화 (서버에는 암호문만 저장)",
  "pricing.freeF4": "오프라인 JSON 백업·복원",
  "pricing.freeF5": "로그인하는 모든 기기에서 동기화되고 그대로 사용할 수 있습니다",
  "pricing.freeFootnote":
    "{{limit}}개에 도달하면 새 행 추가가 일시 중지됩니다. 업그레이드하거나 항목을 삭제하세요.",
  "pricing.tierPaid": "PRO",
  "pricing.mostPopular": "가장 인기",
  "pricing.paidOnce": "일회 USD 4.99 – 구독 없음",
  "pricing.paidDesc": "이 계정에서 비밀번호 항목을 영구적으로 무제한으로 저장합니다.",
  "pricing.paidF1": "25개 한도 없이 비밀번호 항목 무제한",
  "pricing.paidTierUnlimited": "비밀번호 항목 무제한",
  "pricing.paidF2": "무료 플랜 포함, 추가로:",
  "pricing.paidF3": "일회 결제 – 구독 없음",
  "pricing.paidF4": "이 계정에 영구 라이선스",
  "pricing.paidF5": "로그인하는 모든 기기에서 동기화되고 그대로 사용할 수 있습니다",
  "pricing.signInToBuy": "Google로 로그인한 뒤 결제로 이동",
  "pricing.signInHint": "Google 계정은 라이선스와 암호화 금고를 연결하는 데만 사용됩니다.",
  "pricing.alreadyLicensed": "라이선스 적용됨 – 감사합니다",
  "pricing.ctaBuy": "안전한 결제 페이지로 이동",
  "pricing.stripeNote": "결제는 Stripe 보안 모달에서 처리됩니다.",
  "pricing.ctaBuyAppStore": "App Store에서 PRO 구매",
  "pricing.upgradeToPro": "Pro로 업그레이드",
  "pricing.ctaPay": "{{price}} 결제",
  "pricing.ctaPayGeneric": "구매하기",
  "pricing.paidOnceStore": "일회 구매 – 구독 없음",
  "pricing.ctaBuyPlay": "Google Play에서 PRO 구매",
  "pricing.storeNote":
    "앱 내 일회 구매입니다. 같은 이메일 계정이면 웹·다른 기기에서도 동기화 후 PRO가 적용됩니다.",
  "pricing.signedInAs": "{{email}}(으)로 로그인됨",
  "pricing.licenseChecking": "계정 라이선스 확인 중…",
  "pricing.accountLicenseHint":
    "웹에서 구매한 PRO는 이 계정에 연결됩니다. App Store 영수증 없이 계정에서 동기화하면 됩니다.",
  "pricing.syncAccountLicense": "내 계정에서 PRO 동기화",
  "pricing.syncAccountNotLicensed":
    "이 계정에는 아직 PRO가 없습니다. 웹에서 결제하셨다면 같은 Google 이메일로 로그인했는지 확인하거나 잠시 후 다시 시도하세요.",
  "pricing.buyOnDeviceTitle": "이 기기에서 구매",
  "pricing.buyOnDeviceHint":
    "웹에서 이미 이 계정으로 결제하셨다면 App Store 구매는 필요 없습니다.",
  "pricing.storeRestoreAppStore": "App Store에서 결제하셨나요?",
  "pricing.storeRestoreAppStoreHint":
    "복원은 App Store 구매 전용입니다. 웹 구매는 같은 이메일로 로그인하면 자동으로 적용됩니다.",
  "pricing.storeRestoreTitle": "App Store에서 결제하셨나요?",
  "pricing.storeRestoreHint":
    "복원은 App Store 구매 전용입니다. 웹 구매는 같은 이메일로 로그인하면 자동으로 적용됩니다.",
  "pricing.storeRestoreTitleAndroid": "Google Play에서 결제하셨나요?",
  "pricing.storeRestoreHintAndroid":
    "복원은 Google Play 구매 전용입니다. 웹 구매는 같은 이메일로 로그인하면 자동으로 적용됩니다.",
  "pricing.storeBridgeLoading": "App Store에 연결하는 중…",
  "pricing.storeBridgeLoadingAndroid": "Google Play에 연결하는 중…",
  "pricing.storeBridgeFailed":
    "인앱 결제를 위해 App Store에 연결하지 못했습니다.",
  "pricing.storeBridgeFailedAndroid":
    "인앱 결제를 위해 Google Play에 연결하지 못했습니다.",
  "pricing.storeBridgeFailedHint":
    "App Store Connect에 com.skyface.mypasswordvault.pro_lifetime(비소모성) 상품을 등록하고, 기기에서 Sandbox Apple ID로 테스트하거나 Xcode Run → Options에서 Products.storekit을 지정하세요.",
  "pricing.storeBridgeFailedHintAndroid":
    "Google Play 스토어 앱을 열어 로그인한 뒤, 여기로 돌아와 다시 시도해 주세요. 이미 결제했다면 아래 '구매 복원'을 눌러 주세요.",
  "pricing.planTabsAria": "요금제 비교",
  "pricing.storeBridgePending":
    "이 빌드에는 인앱 결제 플러그인이 아직 연결되지 않았습니다. docs/mobile.md를 참고하거나 웹에서 같은 계정으로 구매하세요.",
  "pricing.storeRestore": "구매 복원",
  "pricing.storeRestoreEmpty": "이 계정에 연결된 스토어 구매 내역이 없습니다.",
  "pricing.purchasedOnWeb": "웹에서 이미 구매하셨나요? 같은 이메일로 로그인하면 라이선스가 자동으로 적용됩니다.",
  "pricing.errSignIn": "먼저 로그인하세요.",
  "pricing.errCheckout": "결제를 시작할 수 없습니다. 다시 시도하거나 문의하세요.",
  "pricing.errStripeKey":
    "Stripe publishable key가 설정되지 않았습니다. Supabase에 STRIPE_PUBLISHABLE_KEY를 설정하거나 앱 빌드에 VITE_STRIPE_PUBLISHABLE_KEY를 추가하세요.",
  "pricing.checkoutModalTitle": "보안 결제",
  "pricing.checkoutModalUpgradeIntro":
    "PRO로 업그레이드하면 이 계정에서 비밀번호 항목을 무제한으로 저장할 수 있습니다. 일회 결제이며 구독은 없습니다.",
  "pricing.checkoutModalFeaturesTitle": "포함 기능",
  "pricing.checkoutModalLoading": "결제 화면을 불러오는 중…",
  "pricing.checkoutModalClose": "닫기",
  "pricing.opsTitle": "운영 체크리스트 (Supabase + Stripe)",
  "pricing.ops1":
    "Supabase SQL Editor에서 `20260515180000_user_entitlements.sql` 마이그레이션을 실행하세요.",
  "pricing.ops2":
    "Edge Functions `create-checkout-session`, `stripe-webhook`을 배포하고 STRIPE_SECRET_KEY, STRIPE_PUBLISHABLE_KEY(pk_…), STRIPE_WEBHOOK_SECRET, PUBLIC_APP_URL(배포 URL, 프로덕션은 /app 포함), 선택 STRIPE_LICENSE_AMOUNT_CENTS(기본 499)를 설정하세요. 앱 빌드에 VITE_STRIPE_PUBLISHABLE_KEY를 넣어도 됩니다.",
  "pricing.ops3": "Stripe 대시보드에서 `stripe-webhook` URL을 등록하고 checkout.session.completed 이벤트를 구독하세요.",
  "pricing.ops4": "결제 후 잠금 해제하거나 이 페이지를 열면 user_entitlements에서 라이선스를 다시 읽어 옵니다.",

  "admin.title": "관리자 대시보드",
  "admin.subtitle": "라이선스 · 환불 · 컴플레인",
  "admin.refresh": "새로고침",
  "admin.app": "앱",
  "admin.signOut": "로그아웃",
  "admin.forbiddenTitle": "접근 거부",
  "admin.forbiddenBody": "이 페이지는 관리자 이메일만 접근할 수 있습니다.",
  "admin.notConfiguredTitle": "관리자 미설정",
  "admin.notConfiguredBody":
    "Supabase Edge Function 시크릿 ADMIN_EMAILS를 설정하고 admin-api를 배포한 뒤 마이그레이션 20260602120000_admin_billing.sql을 실행하세요.",
  "admin.backToApp": "앱으로 돌아가기",
  "admin.errorPrefix": "오류",
  "admin.analytics": "분석",
  "admin.customersHeading": "고객",
  "admin.statsSalesProToday": "오늘 PRO 판매",
  "admin.statsSalesProTotal": "PRO 판매 합계",
  "admin.statsFreeSignupsToday": "오늘 가입 (UTC)",
  "admin.statsSignupsTotal": "총 계정 수",
  "admin.statsSignupsPlatformHint": "iOS {{ios}} · Android {{android}} · 웹 {{web}}",
  "admin.statsSignupsTodayHint": "UTC 자정 이후 신규 계정 – App Store 다운로드 수가 아님",
  "admin.statsSignupsTodayDetail":
    "App Store / Play 다운로드 ≠ 계정 가입입니다. 계정을 만든 사용자만 여기 집계됩니다.",
  "admin.statsDownloadsVsSignupsHint":
    "App Store 최초 다운로드는 iOS 가입보다 많을 수 있습니다 (설치만 하고 가입 안 한 경우).",
  "admin.statsSalesWeb": "PRO 판매 (웹)",
  "admin.statsSalesIos": "PRO 판매 (iOS)",
  "admin.statsSalesAndroid": "PRO 판매 (Android)",
  "admin.chartSalesTitle": "PRO 판매 건수",
  "admin.chartSalesSummary": "{{total}}건 · {{amount}}",
  "admin.chartSalesEmpty": "PRO 판매 없음",
  "admin.chartPlatformLegend": "플랫폼 색상",
  "admin.statsByPlatform": "플랫폼별 판매",
  "admin.chartRegionSummary": "{{total}}건 · {{regions}}개 지역",
  "admin.chartSignupRegionSummary": "가입 {{total}}건 · {{regions}}개 지역",
  "admin.statsByRegion": "지역별 PRO 판매",
  "admin.statsByRegionSignups": "지역별 가입",
  "admin.statsCountryUnknown": "지역 미상",
  "admin.statsSalesToday": "오늘 판매",
  "admin.statsPaidMembers": "유료 회원 (PRO)",
  "admin.statsOpenComplaints": "미해결 컴플레인",
  "admin.openComplaints": "열린 컴플레인",
  "admin.searchLabel": "검색 (이메일 · 라이선스 키)",
  "admin.searchPlaceholder": "contact@… 또는 cs_test_…",
  "admin.planLabel": "플랜",
  "admin.refundFilterLabel": "환불",
  "admin.filterAll": "전체",
  "admin.filterPro": "PRO",
  "admin.filterFree": "FREE",
  "admin.filterNotRefunded": "미환불",
  "admin.filterRefunded": "환불됨",
  "admin.apply": "적용",
  "admin.loading": "불러오는 중…",
  "admin.totalCount": "총 {{total}}건 · {{page}}/{{pages}}페이지",
  "admin.pageRange": "{{from}}–{{to}} / {{total}}건",
  "admin.pageOf": "{{page}} / {{pages}}",
  "admin.prevPage": "이전",
  "admin.nextPage": "다음",
  "admin.loadingMore": "더 불러오는 중…",
  "admin.scrollForMore": "아래로 스크롤하면 더 보기",
  "admin.colEmail": "이메일",
  "admin.colPlan": "플랜",
  "admin.colPlatform": "플랫폼",
  "admin.colPurchased": "가입·구매일",
  "admin.colAmount": "금액",
  "admin.colLicenseKey": "라이선스 키",
  "admin.platformWeb": "웹",
  "admin.platformIos": "iOS",
  "admin.platformAndroid": "Android",
  "admin.copyLicenseKey": "라이선스 키 복사",
  "admin.licenseKeyCopied": "복사됨",
  "admin.colActions": "작업",
  "admin.noResults": "결과 없음",
  "admin.badgeRefunded": "환불됨",
  "admin.badgeAdmin": "ADMIN",
  "admin.complaint": "컴플레인",
  "admin.deleteUser": "계정 삭제",
  "admin.deleteUserModalBody":
    "{{label}} 계정, 암호화된 클라우드 백업, 라이선스, 로그인 정보를 영구 삭제합니다. Settings의 계정 삭제와 동일합니다.",
  "admin.deleteUserModalWarning":
    "되돌릴 수 없습니다. 사용자 기기의 로컬 금고는 앱을 초기화하기 전까지는 남아 있습니다.",
  "admin.deleteUserConfirmAction": "계정 삭제",
  "admin.deleteUserConfirm":
    "{{label}} 계정과 모든 금고 데이터를 영구 삭제할까요?\n\n되돌릴 수 없습니다.",
  "admin.deleteUserFailed": "삭제 실패: {{error}}",
  "admin.cannotDeleteSelf": "여기서 본인 계정은 삭제할 수 없습니다.",
  "admin.complaintModalTitle": "컴플레인 등록",
  "admin.complaintNoteLabel": "컴플레인 메모 (선택)",
  "admin.complaintNotePlaceholder": "내용을 입력하세요…",
  "admin.complaintSubmit": "등록",
  "admin.refund": "환불",
  "admin.resolved": "해결됨",
  "admin.refundModalTitle": "환불 처리",
  "admin.refundModalBody":
    "Stripe 환불을 진행하고 이 계정의 PRO 라이선스를 해제합니다.",
  "admin.refundModalSessionLabel": "Checkout 세션",
  "admin.refundConfirmAction": "환불 진행",
  "admin.refundConfirm":
    "{{label}} – Stripe 환불 후 PRO 라이선스를 해제합니다.\n\n세션: {{session}}\n\n계속할까요?",
  "admin.refundFailed": "환불 실패: {{error}}",
  "admin.storeRefundIos": "Apple 환불",
  "admin.storeRefundIosHint":
    "Apple 구매는 Apple만 환불할 수 있습니다. 고객이 reportaproblem.apple.com에서 요청하고, Apple이 승인하면 PRO가 자동으로 해제됩니다.",
  "admin.storeRefundAndroid": "Play 환불",
  "admin.storeRefundAndroidHint":
    "Play Console > 주문 관리에서 환불합니다. 하루 안에 PRO가 자동으로 해제됩니다.",
  "admin.salesChannelNote":
    "금액은 수수료를 빼기 전 고객 결제 금액입니다. 웹 판매만 Stripe를 거치고, iOS와 Android 판매는 Apple과 Google이 따로 정산합니다.",
  "admin.noticeTitle": "알림",
  "admin.complaintPrompt": "컴플레인 메모 (선택):",
  "admin.complaintFailed": "등록 실패: {{error}}",
  "admin.resolveFailed": "처리 실패: {{error}}",
  "admin.complimentaryTitle": "무료 PRO (친구·지인)",
  "admin.complimentaryButton": "무료 PRO",
  "admin.complimentaryHint":
    "결제 없이 친구·지인에게 무제한 PRO를 부여합니다. 기존 계정은 즉시 적용되고, 해당 이메일로 가입하면 자동 적용됩니다.",
  "admin.complimentaryEmailLabel": "이메일",
  "admin.complimentaryEmailPlaceholder": "friend@example.com",
  "admin.complimentaryNoteLabel": "메모 (선택)",
  "admin.complimentaryNotePlaceholder": "친구, 가족 …",
  "admin.complimentaryGrant": "PRO 부여",
  "admin.complimentaryRevoke": "회수",
  "admin.complimentaryPending": "가입 대기",
  "admin.complimentaryGranted": "{{email}}에 PRO를 부여했습니다.",
  "admin.complimentaryGrantedPending":
    "{{email}}을(를) 추가했습니다. 가입 시 PRO가 적용됩니다.",
  "admin.complimentaryGrantFailed": "부여 실패: {{error}}",
  "admin.complimentaryRevokeFailed": "회수 실패: {{error}}",
  "admin.badgeComplimentary": "Gift",
  "admin.err.cannot_delete_self": "본인 계정은 삭제할 수 없습니다.",
  "admin.err.cannot_delete_admin": "관리자 계정은 삭제할 수 없습니다.",
  "admin.err.invalid_user_id": "잘못된 사용자 ID입니다.",
  "admin.err.delete_failed": "계정을 삭제하지 못했습니다.",
  "admin.err.already_granted": "이미 무료 PRO가 부여된 이메일입니다.",
  "admin.err.invalid_email": "올바른 이메일을 입력하세요.",
  "admin.err.db_error": "데이터베이스 오류 – 마이그레이션 20260602120000_admin_billing.sql을 실행하세요.",
  "admin.err.function_not_deployed": "admin-api가 배포되지 않았습니다. supabase functions deploy admin-api 실행",
  "admin.err.function_error": "Admin API 요청 실패. Edge Function 로그를 확인하세요.",
  "admin.err.admin_not_configured": "ADMIN_EMAILS 시크릿이 설정되지 않았습니다.",
  "admin.err.forbidden": "관리자 허용 목록에 없는 계정입니다.",
  "admin.err.network": "네트워크 오류. 다시 시도하세요.",
  "admin.err.not_configured": "이 빌드에 Supabase가 설정되지 않았습니다.",
};
