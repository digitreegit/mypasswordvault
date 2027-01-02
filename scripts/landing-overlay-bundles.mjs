/** Run: node scripts/landing-overlay-merge.mjs */
export default {
  cn: {
    metaTitle: "My Password Vault – 本地优先加密密码管理器",
    metaDescription:
      "AES-GCM-256 加密、TOTP 两步验证、通行密钥与表格化编辑的密码管理器。主密码不离开您的设备。Web、iOS 与 Android 可选仅密文云同步。",
    metaKeywords:
      "密码管理器, 加密密码库, 本地优先, TOTP 两步验证, 通行密钥, 加密同步, 表格密码管理, 密码生成器, Skyface",
    metaTitleFaq: "常见问题 – My Password Vault 密码管理器",
    metaDescriptionFaq:
      "My Password Vault 安全性、AES-GCM-256 加密、主密码、通行密钥、TOTP 两步验证、加密云同步、备份、定价与支持的相关解答。",
    metaTitlePricing: "定价 – My Password Vault PRO 许可证",
    metaDescriptionPricing:
      "My Password Vault 定价：免费密码管理器方案，以及 19.99 美元一次性 PRO 终身许可证（无限条目、加密导出与高级功能）。",
    metaTitlePrivacy: "隐私政策 – My Password Vault",
    metaDescriptionPrivacy:
      "Skyface, LLC 的 My Password Vault 隐私政策 – 本地优先加密、仅密文同步与我们从不存储的内容。",
    metaTitleTerms: "使用条款 – My Password Vault",
    metaDescriptionTerms:
      "Skyface, LLC 的 My Password Vault 使用条款 – 账户、购买、可接受使用与责任。",
    seoOverviewTitle: "为清晰而非杂乱而生的密码管理器",
    seoOverviewBody:
      "My Password Vault 是一款适用于 Web、iPhone 和 Android 的本地优先密码管理器。使用 AES-GCM-256 与 PBKDF2 将登录信息保存在加密保险库中，通过主密码解锁，并可按需添加通行密钥或 TOTP 两步验证，并在带分类、搜索与一键复制的表格化网格中编辑。云同步可选且仅上传密文 – 我们从不接收您的主密码或解密后的秘密。免费开始，一次性 PRO 许可证可解锁无限条目与加密备份导出。",
    logoAria: "My Password Vault 首页",
    langAria: "语言",
    navFaq: "常见问题",
    navPricing: "价格",
    navSignIn: "登录",
    heroEyebrow: "不费心的密码管家",
    heroH1Line1: "密码由您掌控。",
    heroH1Line2: "清晰可感的安全。",
    heroLead_html:
      "这是一款本地优先的保险库，却像表格一样好用：快捷编辑、分类、一键复制，敏感数据始终在设备侧加密。可选同步只把<strong>密文</strong>放进您的数据库；主密码不会发送到我们的服务器。",
    ctaGettingStarted: "快速上手",
    ctaPrivacyModel: "密码会存在服务器上吗？",
    featTitle: "为流畅打造的体验",
    featDesc:
      "没有层层嵌套的保险柜。一页网格囊括网站、网址、用户名、密码与备注––行内编辑、展开行查看网址与备忘录、筛选与排序。分类让工作与生活的条目各得其所。",
    featCard1Title: "表格效率，保险箱强度",
    featCard1Body:
      "直接在网格输入；可按行或全局显示/遮盖密码；一键复制用户名或密码，复制密码约 20 秒后自动清空剪贴板。",
    featCard2Title: "分类与搜索",
    featCard2Body:
      "在设置中拖拽文件夹排序；搜索涵盖网站、URL、用户名、备注、备忘录与类别，不靠层层菜单找你需要的行。",
    featCard3Title: "高强度密码即刻生成",
    featCard3Body:
      "内置长度与字符类别控制的安全随机生成器，并做好取模偏差处理，生成的结果可直接落到当前行。",
    zkTitle: "密码会存储在我们的服务器上吗？",
    zkLead:
      "不会。My Password Vault 采用零知识设计：我们从不接收您的主密码或可读的保险库机密。加密先在您的设备上完成。",
    zkStep1Strong: "主密码只留在您的设备上",
    zkStep1Span: "仅在本地用于生成加密密钥，绝不会上传。",
    zkStep2Strong: "离开设备前先加密",
    zkStep2Span: "每条密码与 TOTP 密钥都先在设备上用 AES-256-GCM 密封。",
    zkStep3Strong: "云端只看到密文",
    zkStep3Span:
      "可选同步只保存加密数据块。对我们––以及即便服务器被入侵––它们都是无法阅读的噪声。",
    zkStep4Strong: "解锁只在您的设备上发生",
    zkStep4Span:
      "另一台手机或浏览器下载密文块后，用主密码或通行密钥在本地解锁。",
    zkNote_html:
      "<strong>代价：</strong>若您忘记主密码，我们无法为您重置保险库 – 因为我们从未持有密钥。您可以改用恢复代码打开，请在设置时下载并妥善保存。",
    secTitle: "名副其实的「保险箱」级别安全",
    secDesc:
      "密码学在浏览器中通过 Web Crypto API 运行。存放在 IndexedDB 的数据已加密；从主密码派生的密钥仅在解锁会话期间存在于内存中。",
    secDerivTitle: "密钥派生与加密",
    secDerivLead_html:
      "<span class=\"mono\">PBKDF2-SHA256</span> 结合每个保险箱唯一的盐并经 <strong>600,000</strong> 次迭代拉伸主口令，生成 256 位密钥；条目口令与 TOTP 密钥均被 <span class=\"mono\">AES-GCM-256</span> 封装，并使用每次加密独立生成的 12 字节 IV––标准 AEAD，不做自研怪密码。",
    secDiagram:
      "主密码 + 盐\n        │\n  PBKDF2-SHA256（60 万次）\n        ▼\n AES-GCM 密钥（仅内存）\n   ├── 校验值（校验主口令）\n   ├── TOTP 密钥\n   └── 每条目口令（各行独立 IV）",
    secNeverTitle: "我们不会保存的内容",
    nw1Strong: "主密码",
    nw1Span: "明文或可复用的哈希既不写入磁盘，也不发往服务器。",
    nw2Strong: "派生出的 AES 密钥",
    nw2Span: "仅在会话停留于内存；上锁或关闭标签页后即丢弃。",
    nw3Strong: "服务端能获知的信息",
    nw3Span_html:
      "Google 登录只做身份核验。可选上传的是与导出相同的<strong>加密 JSON</strong>，不包含主密码或可还原密钥的材料。",
    syncTitle: "可选同步––只有密文，不是盲目信任",
    syncDesc:
      "登录后，保险库会以加密数据的形式自动同步到我们的服务器。服务器只保存浏览器里本就存在的内容：密文。在任何设备上都可用主密码解锁；若已添加通行密钥，也可使用 Face ID、Touch ID 或设备 PIN。",
    syncC1Title: "冲突怎么处理",
    syncC1Body:
      "合并时使用保险箱元数据时间戳指向最新快照，让本地与远端的合成结果更可预期。",
    syncC2Title: "可随时带走的备份",
    syncC2Body:
      "从设置或锁屏导出 JSON；导入可在另一台机器整体替换或恢复，也可与云端同步并行使用。",
    syncC3Title: "自动上锁",
    syncC3Body:
      "闲置 1–30 分钟或关闭策略后自动上锁；有操作便会重置计时，短暂走开也不把整张表摊开。",
    gsTitle: "快速上手",
    gsDesc:
      "首次向导会帮助你建立真正属于你自己的保险箱，而不会让你再多记一串厂商口令。",
    gsStep1Strong: "使用 Google 或邮箱登录",
    gsStep1Span: "只是为了同步所用的身份，不能单独解锁保险箱。",
    gsStep2Strong: "设置强主密码",
    gsStep2Span: "至少 10 个字符。然后下载恢复代码并保存在安全的地方。",
    gsStep3Strong: "添加 Face ID 或 Touch ID（可选）",
    gsStep3Span: "随时可在设置中为每台设备添加通行密钥，一键解锁。验证器应用是可选的附加功能。",
    gsStep4Strong: "像表格一样添加行",
    gsStep4Span: "填写网站、密码、分类；需要时再开启同步。",
    faqTitle: "常见问题",
    faqDesc: "关于信任、日常使用、通行密钥、备份、价格与联系方式的简要说明。",
    faqZk_sum: "我的密码会存在你们的服务器上吗？",
    faqZk_html:
      "不会。主密码绝不会离开您的设备。条目在可选同步前于设备上用 AES-256-GCM 加密，因此服务器只保存我们无法读取的密文。Google 或邮箱登录仅用于识别账户––不会解锁保险库。若您丢失主密码与恢复手段，我们无法恢复数据，因为我们从未持有密钥。",
    faq1_sum: "My Password Vault 如何保护我的数据？",
    faq1_html:
      "您的条目在同步前已在设备上加密，因此服务器存储的是密文而非可读密码，并且您的主密码不会发送给我们。Google 或邮箱登录仅用于把加密保险库绑定到您的账户。没有任何软件能承诺绝对的安全，因此强主密码和良好的设备使用习惯在您这一侧同样重要。",
    faq2_sum: "我每天要怎么用？真的简单吗？",
    faq2_html:
      "使用 Google 或邮箱登录，设置主密码并下载恢复代码。之后随时可在设置中添加 Face ID、Touch ID 或设备 PIN，日常无需输入即可解锁。",
    faq3_sum: "什么是通行密钥？如何用它登录？",
    faq3_html:
      "通行密钥使用设备的安全芯片来证明是您本人。服务器只保存公钥。解锁时通过生物识别或 PIN 确认，由设备对质询进行签名。通行密钥是可选的：可在 设置 → 安全 中为每台设备添加一个。",
    faq4_sum: "验证器应用是什么？",
    faq4_html:
      "这是可选功能。可在设置 → 安全中开启。开启后，用主密码解锁时还会要求输入验证器应用的 6 位代码。如果丢失了应用，可在锁定屏幕用恢复代码打开保险库并设置新的主密码。",
    faq5_sum: "收费还是免费？",
    faq5_html:
      "免费版最多可保存 25 条密码。一次性支付 19.99 美元即可在该账户上无限添加条目，无订阅。详见 <a href=\"./pricing.html\">方案与价格</a>。",
    faq6_sum: "如果我忘了主密码？",
    faq6_html:
      "请使用恢复代码。您在创建保险库时下载它，之后也可以在 设置 → 备份 中重新下载或更换。在锁定屏幕输入后即可打开保险库并设置新的主密码。如果没有主密码、恢复代码或通行密钥，包括我们在内的任何人都无法打开保险库。离线备份文件可用创建时有效的主密码或恢复代码打开。",
    faq7_sum: "能准备离线备份吗？",
    faq7_html:
      "可以。解锁后前往「设置 → 离线 JSON 文件（高级）」下载加密导出并妥善保管。可用创建时有效的主密码或恢复代码打开。",
    faq8_sum: "遇到问题该联系谁？",
    faq8_html:
      '请发送邮件至\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              ，我们会查阅来信。',
    faq9_sum: "如何让 iOS 应用与网页保险库同步？",
    faq9_html:
      "云同步绑定的是您的<strong>登录账户</strong>，而非设备。在 iOS 上若使用<strong>通过 Apple 登录</strong>且要与网页使用同一保险库，请在 Apple 询问时选择<strong>共享我的电子邮件</strong>––<strong>不要选择隐藏邮件地址</strong>。隐藏邮件会生成 relay 地址并创建<strong>独立账户</strong>，无法与通过 Google 或常用邮箱登录的网页保险库匹配。若您已在网页使用：在 iOS 点<strong>使用 Google 继续</strong>并用<strong>相同邮箱</strong>登录最简单。若坚持用 Apple，请选择共享邮件。若已选隐藏邮件？请在 设置 → Apple ID → iCloud → 隐藏邮件地址（或 appleid.apple.com）中断开 My Password Vault，退出应用后重新登录。",
    ctaReadyTitle: "准备好就开始",
    ctaReadyLead:
      "无论周末帮忙维护还是日常值守，同一套工具帮你减少点击与标签堆叠，并让凭据始终留在你可控的加密边界内。",
    landingPriceTitle: "额度清晰，一次升级",
    landingPriceSubtitle: "免费起步，条目额度宽松；一次付款即可无限保存密码––无需订阅。",
    landingTierFree: "免费",
    landingFreeForever: "无月费",
    landingFreeDesc: "适合个人试用，并体验完整安全功能。",
    landingFreeF1: "最多 25 条密码条目",
    landingFreeF2: "本地优先 AES-GCM-256 加密 + TOTP 两步验证",
    landingFreeF3: "加密同步至您的账户（数据库中仅密文）",
    landingFreeF4: "离线 JSON 备份与恢复",
    landingFreeF5: "在您登录的每台设备上同步并正常使用",
    landingFreeFootnote: "达到 25 条后，新增行将暂停，直至升级或删除条目。",
    landingTierPaid: "PRO",
    landingMostPopular: "最受欢迎",
    landingPaidOnce: "一次性 19.99 美元 – 无订阅",
    landingPaidDesc: "在本账户上永久解锁无限密码条目。",
    landingPaidF1: "无限密码条目",
    landingPaidF2: "包含免费版全部功能，另加：",
    landingPaidF3: "一次性付款 – 无订阅",
    landingPaidF4: "此账户永久许可",
    landingCtaBuy: "前往安全结账",
    landingSignInHint: "我们仅使用 Google 账户关联许可与加密保险库。",
    footerPrivacy: "隐私政策",
    footerTerms: "使用条款",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },

  jp: {
    metaTitle: "My Password Vault – ローカル優先の暗号化パスワード管理",
    metaDescription:
      "AES-GCM-256 暗号化、TOTP 二要素認証、パスキー、表計算のような編集ができるパスワード管理。マスターパスワードは端末から出ません。Web・iOS・Android で任意の暗号文のみ同期。",
    metaKeywords:
      "パスワード管理, 暗号化パスワード保管, ローカル優先, TOTP 二要素認証, パスキー, 暗号化同期, 表計算型パスワード管理, パスワード生成, Skyface",
    metaTitleFaq: "よくある質問 – My Password Vault",
    metaDescriptionFaq:
      "My Password Vault のセキュリティ、AES-GCM-256 暗号化、マスターパスワード、パスキー、TOTP 二要素認証、暗号化クラウド同期、バックアップ、料金、サポートに関する回答。",
    metaTitlePricing: "料金 – My Password Vault PRO ライセンス",
    metaDescriptionPricing:
      "My Password Vault の料金：無料プランと 19.99 ドルの PRO 永久ライセンス（無制限エントリ、暗号化エクスポート、プレミアム機能）。",
    metaTitlePrivacy: "プライバシーポリシー – My Password Vault",
    metaDescriptionPrivacy:
      "Skyface, LLC による My Password Vault プライバシーポリシー – ローカル優先暗号化、暗号文のみの同期、保存しない情報。",
    metaTitleTerms: "利用規約 – My Password Vault",
    metaDescriptionTerms:
      "Skyface, LLC による My Password Vault 利用規約 – アカウント、購入、許容される利用、責任。",
    seoOverviewTitle: "混乱ではなく、明快さのためのパスワード管理",
    seoOverviewBody:
      "My Password Vault は Web、iPhone、Android 向けのローカル優先パスワード管理です。AES-GCM-256 と PBKDF2 でログイン情報を暗号化金庫に保存し、マスターパスワードだけで始められ、必要に応じてパスキーや TOTP 二要素認証を追加できます。カテゴリ、検索、ワンタップコピー付きの表計算型グリッドで編集できます。クラウド同期は任意で暗号文のみをアップロード – マスターパスワードや復号済みシークレットは受け取りません。無料で始め、一度きりの PRO ライセンスで無制限エントリと暗号化バックアップエクスポートを利用できます。",
    logoAria: "My Password Vault ホーム",
    langAria: "言語を選択",
    navFaq: "よくある質問",
    navPricing: "料金",
    navSignIn: "サインイン",
    heroEyebrow: "手間いらずのパスワードマネージャー",
    heroH1Line1: "自分で握るパスワード。",
    heroH1Line2: "納得感のある運用を。",
    heroLead_html:
      "ローカル優先の金庫を、まるで表のように扱えます––素早い編集、カテゴリ、ワンタップコピー。秘密はデバイス上で暗号化されたまま。任意の同期はデータベースに<strong>暗号文だけ</strong>を置き、マスターパスワードが当社のサーバーに送信されることはありません。",
    ctaGettingStarted: "はじめに",
    ctaPrivacyModel: "パスワードはサーバーに保存されますか？",
    featTitle: "作業の流れに合わせた設計",
    featDesc:
      "多重の迷路はありません。サイト・URL・ユーザー名・パスワード・メモを一覧グリッドに集約––インライン編集、URL／メモ付きの開閉可能な行、絞り込みと並べ替え。カテゴリで仕事と生活を整理します。",
    featCard1Title: "表の感覚、金庫の強度",
    featCard1Body:
      "グリッドに直接入力。行単位または全体で表示／マスク。ユーザー名とパスワードをワンクリックでコピーし、パスワードは約 20 秒でクリップボードから消えます。",
    featCard2Title: "カテゴリと検索",
    featCard2Body:
      "設定画面でドラッグしてフォルダを並べ替え。サイト・URL・ユーザー名・メモ・カテゴリまで横断検索し、メニューを追いかけなくて大丈夫。",
    featCard3Title: "強力なパスワードを即座に",
    featCard3Body:
      "長さと文字種を指定するジェネレーター、バイアス対策済みの CSPRNG 由来の乱数、生成結果をその行にそのまま流し込み。",
    zkTitle: "パスワードは当社サーバーに保存されますか？",
    zkLead:
      "いいえ。My Password Vault はゼロ知識設計です。マスターパスワードや読める金庫の秘密を受け取ることはなく、暗号化は端末上で先に行われます。",
    zkStep1Strong: "マスターパスワードは端末に留まります",
    zkStep1Span: "暗号化キーを作るために端末内だけで使われ、アップロードされません。",
    zkStep2Strong: "外に出る前に暗号化します",
    zkStep2Span:
      "各エントリのパスワードと TOTP 秘密は、まず端末で AES-256-GCM により封印されます。",
    zkStep3Strong: "クラウドが見るのは暗号文だけ",
    zkStep3Span:
      "任意の同期は暗号化された塊だけを保存します。当社にとっても – サーバーが侵害されても – 読めないノイズです。",
    zkStep4Strong: "解除は端末上でのみ行われます",
    zkStep4Span:
      "別のスマホやブラウザが塊をダウンロードしたあと、マスターパスワードまたはパスキーで端末側で開きます。",
    zkNote_html:
      "<strong>トレードオフ：</strong>マスターパスワードを忘れた場合、当社が保管庫を開けることはできません – 鍵を持っていないからです。代わりにリカバリーコードで開けられるので、設定時にダウンロードして安全な場所に保管してください。",
    secTitle: "「金庫」の名に恥じないセキュリティ",
    secDesc:
      "暗号はブラウザの Web Crypto API 上で動作します。IndexedDB に置くデータは暗号化され、マスターパスワードから導かれる鍵素材はアンロック中のメモリにだけ存在します。",
    secDerivTitle: "鍵導出と暗号化",
    secDerivLead_html:
      "ボールトごとのソルトで <span class=\"mono\">PBKDF2-SHA256</span> を <strong>600,000</strong> 回かけ、マスターパスワードから 256 ビット鍵へ引き伸ばします。各エントリのパスワードと TOTP 秘密情報は <span class=\"mono\">AES-GCM-256</span> と、暗号ごとに新規の 12 バイト IV で保護されます––現代的な AEAD、独自暗号には頼りません。",
    secDiagram:
      "マスターパスワード + ソルト\n        │\n  PBKDF2-SHA256（60 万回）\n        ▼\n AES-GCM 鍵（メモリのみ）\n   ├── ベリファイア（マスター検証）\n   ├── TOTP 秘密\n   └── 各エントリのパスワード（それぞれ独自 IV）",
    secNeverTitle: "保存しないもの",
    nw1Strong: "マスターパスワード",
    nw1Span: "平文も再利用できるハッシュもディスクに書かず、サーバーにも送りません。",
    nw2Strong: "派生 AES 鍵",
    nw2Span: "セッション中だけメモリに保持し、ロックまたはタブを閉じると破棄します。",
    nw3Strong: "サーバーが知り得る範囲",
    nw3Span_html:
      "Google でのサインインは本人確認に限られます。同期で送るのはエクスポートと同じ暗号化 JSON で、マスターパスワードや鍵は含みません。",
    syncTitle: "任意の同期––信頼ではなく暗号化データ",
    syncDesc:
      "サインインすると、金庫は暗号化されたデータとして当社のサーバーへ自動的に同期されます。サーバーが保存するのは、ブラウザがすでに持っていた暗号文だけです。どの端末でもマスターパスワードで解除でき、パスキーを追加していれば Face ID、Touch ID、端末の PIN でも解除できます。",
    syncC1Title: "競合の扱い",
    syncC1Body:
      "メタデータのタイムスタンプで新しいスナップショットを優先し、ローカルとリモートの統合結果を読みやすくします。",
    syncC2Title: "持ち運べるバックアップ",
    syncC2Body:
      "設定またはロック画面からいつでも JSON を書き出し。インポートで端末の置換・復旧ができ、同期と併用できます。",
    syncC3Title: "自動ロック",
    syncC3Body:
      "放置 1～30 分（または無効）で自動ロック；操作があるたびタイマーをリセットし、短時間席を離しても一覧が晒され続けません。",
    gsTitle: "はじめに",
    gsDesc:
      "初回起動で、「本当に自分だけの」金庫を案内します。別途ベンダー用パスワードは不要です。",
    gsStep1Strong: "Google またはメールでサインイン",
    gsStep1Span: "同期用の本人確認のみ。金庫の解除にはなりません。",
    gsStep2Strong: "強いマスターパスワードを作る",
    gsStep2Span: "10 文字以上。そのあとリカバリーコードをダウンロードし、安全な場所に保管してください。",
    gsStep3Strong: "Face ID または Touch ID を追加（任意）",
    gsStep3Span:
      "設定からいつでも端末ごとにパスキーを追加し、ワンタップで解除できます。認証アプリは任意の追加機能です。",
    gsStep4Strong: "表のように行を追加",
    gsStep4Span: "サイト・パスワード・カテゴリを保存し、準備ができたら同期しましょう。",
    faqTitle: "よくある質問",
    faqDesc:
      "信頼性、日常的な使い方、パスキー、バックアップ、料金、問い合わせ先への短い回答です。",
    faqZk_sum: "パスワードはサーバーに保存されますか？",
    faqZk_html:
      "いいえ。マスターパスワードは端末から出ません。エントリは任意の同期の前に端末で AES-256-GCM により暗号化されるため、サーバーには読めない暗号文だけが保存されます。Google またはメールのサインインはアカウント識別のみで、金庫は開きません。マスターパスワードと回復手段を失った場合、鍵を持っていないためデータを復元できません。",
    faq1_sum: "My Password Vault はどのようにデータを保護しますか？",
    faq1_html:
      "項目は同期の前に端末で暗号化されるため、サーバーには読めるパスワードではなく暗号文が保存され、マスターパスワードが当社へ送信されることはありません。Google またはメールのサインインは、暗号化された金庫をアカウントに紐づけるためだけに使われます。完全な安全を約束できるソフトウェアはありません。強力なマスターパスワードと適切な端末管理は、利用者側でも重要です。",
    faq2_sum: "毎日の使い勝手は？本当に簡単？",
    faq2_html:
      "Google またはメールでサインインし、マスターパスワードを設定してリカバリーコードをダウンロードします。設定で Face ID、Touch ID、端末の PIN をいつでも追加でき、普段は入力なしで解除できます。",
    faq3_sum: "パスキーとは？どうやってサインインしますか？",
    faq3_html:
      "パスキーは端末のセキュリティチップを使って本人であることを証明します。サーバーに保存されるのは公開鍵だけです。生体認証または PIN で承認すると、端末がチャレンジに署名して解除されます。パスキーは任意で、設定 → セキュリティ から端末ごとに追加できます。",
    faq4_sum: "認証アプリとは？",
    faq4_html:
      "任意の機能です。設定 → セキュリティで有効にすると、マスターパスワードで解除する際に認証アプリの 6 桁コードも求められます。アプリを失った場合は、ロック画面でリカバリーコードを使い、金庫を開いて新しいマスターパスワードを設定できます。",
    faq5_sum: "無料？有料？",
    faq5_html:
      "パスワードは最大 25 件まで無料です。19.99 USD の一回払いでこのアカウントの件数が無制限になります（サブスクなし）。<a href=\"./pricing.html\">プランと料金</a>をご覧ください。",
    faq6_sum: "マスターパスワードを忘れたら？",
    faq6_html:
      "リカバリーコードを使ってください。保管庫の作成時にダウンロードし、その後も 設定 → バックアップ で再ダウンロードや再発行ができます。ロック画面で入力すると保管庫が開き、新しいマスターパスワードを設定できます。マスターパスワード、リカバリーコード、パスキーのいずれもない場合、当社を含め誰も開けません。オフラインのバックアップは、作成時に有効だったマスターパスワードまたはリカバリーコードで開けます。",
    faq7_sum: "オフラインのバックアップはできる？",
    faq7_html:
      "はい。解除後、設定から「オフライン JSON ファイル（詳細設定）」で暗号エクスポートを取得してください。作成時に有効だったマスターパスワードまたはリカバリーコードで開けます。",
    faq8_sum: "不具合はどこへ連絡？",
    faq8_html:
      'ご質問・不具合・ご意見は\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              までご連絡ください。',
    faq9_sum: "iOSアプリとWebのVaultを同期するには？",
    faq9_html:
      "クラウド同期は端末ではなく<strong>サインインアカウント</strong>に紐づきます。iOSで<strong>Appleでサインイン</strong>を使いWebと同じVaultにしたい場合、Appleの質問では<strong>メールを共有</strong>を選び、<strong>メールを非公開</strong>は選ばないでください。非公開にするとリレーアドレスの<strong>別アカウント</strong>になり、Googleや通常メールでWebにログインしたVaultと一致しません。Web利用中なら最も簡単なのは、iOSで<strong>Googleで続行</strong>し<strong>同じメール</strong>でログインすることです。Appleを使う場合はメールを共有してください。すでに非公開を選んだ場合は、設定 → Apple ID → iCloud → メールを非公開（または appleid.apple.com）で My Password Vault を解除し、サインアウト後に再ログインしてください。",
    ctaReadyTitle: "準備できたら、すぐさま",
    ctaReadyLead:
      "趣味のインフラ手伝いにも本番運用にも同じ画面。クリックやタブ切り替えを減らし、自分が握る暗号の内側へ資格情報を置き続けられます。",
    landingPriceTitle: "わかりやすい上限、一度のアップグレード",
    landingPriceSubtitle:
      "寛容なエントリ上限で無料開始。一度のお支払いでパスワード無制限 – サブスクなし。",
    landingTierFree: "無料",
    landingFreeForever: "月額なし",
    landingFreeDesc: "個人利用やセキュリティ機能の試用に適しています。",
    landingFreeF1: "パスワードエントリは最大 25 件",
    landingFreeF2: "ローカル優先の AES-GCM-256 暗号化 + TOTP 2FA",
    landingFreeF3: "アカウントへ暗号化同期（DB には暗号文のみ）",
    landingFreeF4: "オフライン JSON のバックアップと復元",
    landingFreeF5: "ログインするすべてのデバイスで同期して利用可能",
    landingFreeFootnote:
      "25 件に達すると、プランを上げるか削除するまで新規行の追加は一時停止されます。",
    landingTierPaid: "PRO",
    landingMostPopular: "一番人気",
    landingPaidOnce: "一回限り 19.99 USD – サブスクなし",
    landingPaidDesc: "このアカウントでパスワードエントリを永久に無制限に。",
    landingPaidF1: "パスワードエントリ無制限",
    landingPaidF2: "無料プランに加えて：",
    landingPaidF3: "一度きりの支払い – サブスクなし",
    landingPaidF4: "このアカウントに永久ライセンス",
    landingCtaBuy: "安全なチェックアウトへ進む",
    landingSignInHint:
      "Google アカウントはライセンスと暗号化ボールトの紐付けにのみ使用します。",
    footerPrivacy: "プライバシーポリシー",
    footerTerms: "利用規約",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },

  de: {
    metaTitle: "My Password Vault – Lokal-first verschlüsselter Passwort-Manager",
    metaDescription:
      "Passwort-Manager mit AES-GCM-256, TOTP-2FA, Passkeys und Tabellen-Editing. Ihr Master-Passwort verlässt nie Ihr Gerät. Optionale Sync nur mit Ciphertext für Web, iOS und Android.",
    metaKeywords:
      "Passwort-Manager, verschlüsselter Tresor, lokal-first, TOTP 2FA, Passkey, verschlüsselte Sync, Tabellen-Passwort-Manager, Passwort-Generator, Skyface",
    metaTitleFaq: "FAQ – My Password Vault Passwort-Manager",
    metaDescriptionFaq:
      "Antworten zu My Password Vault: Sicherheit, AES-GCM-256-Verschlüsselung, Master-Passwort, Passkeys, TOTP-2FA, verschlüsselte Cloud-Sync, Backups, Preise und Support.",
    metaTitlePricing: "Preise – My Password Vault PRO-Lizenz",
    metaDescriptionPricing:
      "My Password Vault Preise: kostenloser Tarif plus 19,99 USD einmalige PRO-Lizenz auf Lebenszeit für unbegrenzte Einträge, verschlüsselten Export und Premium-Funktionen.",
    metaTitlePrivacy: "Datenschutzerklärung – My Password Vault",
    metaDescriptionPrivacy:
      "Datenschutzerklärung für My Password Vault von Skyface, LLC – lokal-first Verschlüsselung, Sync nur mit Ciphertext und was wir nie speichern.",
    metaTitleTerms: "Nutzungsbedingungen – My Password Vault",
    metaDescriptionTerms:
      "Nutzungsbedingungen für My Password Vault von Skyface, LLC – Konten, Käufe, zulässige Nutzung und Haftung.",
    seoOverviewTitle: "Ein Passwort-Manager für Klarheit statt Chaos",
    seoOverviewBody:
      "My Password Vault ist ein lokal-first Passwort-Manager für Web, iPhone und Android. Speichern Sie Logins in einem AES-GCM-256-Tresor mit PBKDF2, entsperren Sie mit dem Master-Passwort, fügen Sie bei Bedarf Passkey oder TOTP-2FA hinzu und bearbeiten Sie alles in einem tabellenartigen Raster mit Kategorien, Suche und Ein-Tipp-Kopie. Cloud-Sync ist optional und lädt nur Ciphertext hoch – wir erhalten nie Ihr Master-Passwort oder entschlüsselte Geheimnisse. Starten Sie kostenlos und upgraden Sie mit einer Einmal-PRO-Lizenz für unbegrenzte Einträge und verschlüsselten Backup-Export.",
    logoAria: "My Password Vault Startseite",
    langAria: "Sprache",
    navFaq: "FAQ",
    navPricing: "Preise",
    navSignIn: "Anmelden",
    heroEyebrow: "Passwortmanager ohne unnötigen Aufwand",
    heroH1Line1: "Passwörter unter Ihrer Kontrolle.",
    heroH1Line2: "Klarheit, die Sie spüren.",
    heroLead_html:
      "Ein lokal gedachter Tresor, der sich wie eine Tabelle anfühlt – schnelle Bearbeitung, Kategorien und Kopieren mit einem Tipp – während Geheimnisse auf dem Gerät verschlüsselt bleiben. Optionale Synchronisation speichert in Ihrer Datenbank nur <strong>verschlüsselte Daten</strong>; Ihr Hauptpasswort wird nie an unsere Server gesendet.",
    ctaGettingStarted: "Erste Schritte",
    ctaPrivacyModel: "Passwörter auf dem Server?",
    featTitle: "Für flüssige Arbeit gebaut",
    featDesc:
      "Kein Tresor im Tresor. Ein Raster mit Website, URL, Benutzername, Passwort und Notizen – Inline-Bearbeitung, aufklappbare Zeilen für URL und Memo, Filtern und Sortieren. Kategorien halten Beruf und Privates sortiert.",
    featCard1Title: "Tabellenlogik, Tresorstärke",
    featCard1Body:
      "Direkt im Raster tippen; Passwörter pro Zeile oder global ein- und ausblenden. Benutzername oder Passwort mit einem Klick kopieren – kopierte Passwörter werden nach etwa 20 Sekunden aus der Zwischenablage entfernt.",
    featCard2Title: "Kategorien und Suche",
    featCard2Body:
      "Ordner per Drag-and-drop in den Einstellungen sortieren. Die Suche deckt Website, URL, Benutzername, Notizen, Memo und Kategorie ab.",
    featCard3Title: "Starke Passwörter in Sekunden",
    featCard3Body:
      "Generator mit Länge und Zeichensätzen, kryptographisch sicherer Zufall und vorsichtiger Modulo-Nutzung – Ergebnis direkt in der Zeile.",
    zkTitle: "Werden Passwörter auf unseren Servern gespeichert?",
    zkLead:
      "Nein. My Password Vault ist zero-knowledge: Wir erhalten weder Ihr Hauptpasswort noch lesbare Tresorgeheimnisse. Die Verschlüsselung erfolgt zuerst auf Ihrem Gerät.",
    zkStep1Strong: "Ihr Hauptpasswort bleibt auf Ihrem Gerät",
    zkStep1Span: "Es dient nur lokal dazu, einen Verschlüsselungsschlüssel zu erzeugen. Es wird nie hochgeladen.",
    zkStep2Strong: "Verschlüsselung vor dem Verlassen des Geräts",
    zkStep2Span:
      "Jedes Eintragspasswort und TOTP-Geheimnis wird zuerst mit AES-256-GCM auf dem Gerät versiegelt.",
    zkStep3Strong: "Die Cloud sieht nur Chiffretext",
    zkStep3Span:
      "Optionale Sync speichert verschlüsselte Blobs. Für uns – und bei einem Servereinbruch – sind sie unlesbarer Rauschen.",
    zkStep4Strong: "Entsperren nur auf Ihren Geräten",
    zkStep4Span:
      "Ein anderes Telefon oder ein anderer Browser lädt den Blob herunter; Sie entsperren lokal mit Hauptpasswort oder Passkey.",
    zkNote_html:
      "<strong>Kompromiss:</strong> Wenn Sie das Hauptpasswort vergessen, können wir den Tresor nicht für Sie zurücksetzen – weil wir den Schlüssel nie hatten. Stattdessen öffnet ihn Ihr Wiederherstellungscode: Laden Sie ihn beim Einrichten herunter und bewahren Sie ihn sicher auf.",
    secTitle: "Sicherheit, die den Namen Tresor verdient",
    secDesc:
      "Kryptografie läuft im Browser über die Web Crypto API. Daten in IndexedDB sind verschlüsselt; aus dem Hauptpasswort abgeleitetes Schlüsselmaterial existiert nur im Speicher, solange der Tresor offen ist.",
    secDerivTitle: "Schlüsselableitung und Verschlüsselung",
    secDerivLead_html:
      "<span class=\"mono\">PBKDF2-SHA256</span> mit je Tresor eigenem Salt und <strong>600.000</strong> Iterationen streckt Ihr Hauptpasswort zu einem 256-Bit-Schlüssel. Eintrags-Passwörter und das TOTP-Geheimnis werden mit <span class=\"mono\">AES-GCM-256</span> und jeweils zufälligem 12-Byte-IV pro Verschlüsselung geschützt – modernes AEAD.",
    secDiagram:
      "Hauptpasswort + Salt\n        │\n  PBKDF2-SHA256 (600k)\n        ▼\n AES-GCM-Schlüssel (nur im RAM)\n   ├── Prüfwert (Hauptpasswort)\n   ├── TOTP-Geheimnis\n   └── Passwort je Eintrag (eigene IV)",
    secNeverTitle: "Was wir niemals speichern",
    nw1Strong: "Hauptpasswort",
    nw1Span: "Weder Klartext noch wiederverwendbare Hashes auf Datenträger oder an einen Server.",
    nw2Strong: "Abgeleiteter AES-Schlüssel",
    nw2Span: "Lebt nur während der Sitzung im Speicher; wird beim Sperren oder Schließen des Tabs verworfen.",
    nw3Strong: "Serverseitiges Wissen",
    nw3Span_html:
      "Google-Anmeldung dient nur der Identität. Optionale Synchronisation lädt dasselbe verschlüsselte JSON wie beim Export – nie Hauptpasswort oder Schlüssel im Klartext.",
    syncTitle: "Optionale Sync – verschlüsselte Blobs, kein blindes Vertrauen",
    syncDesc:
      "Nach der Anmeldung kann Ihr Tresor automatisch als verschlüsselte Daten mit unserem Server synchronisiert werden. Der Server speichert nur, was Ihr Browser bereits hatte: Chiffretext. Auf jedem Gerät entsperren Sie mit Ihrem Hauptpasswort – oder mit Face ID, Touch ID oder Geräte-PIN, wenn Sie einen Passkey hinzugefügt haben.",
    syncC1Title: "Konflikte",
    syncC1Body:
      "Zusammenführung nutzt Zeitstempel in den Tresor-Metadaten, damit der neueste Stand gewinnt.",
    syncC2Title: "Portable Backups",
    syncC2Body:
      "JSON-Export aus Einstellungen oder Sperrbildschirm; Import ersetzt oder stellt ein Gerät wieder her.",
    syncC3Title: "Automatische Sperre",
    syncC3Body:
      "Leerlauf 1–30 Minuten (oder aus) sperrt automatisch; Aktivität setzt den Timer zurück.",
    gsTitle: "Erste Schritte",
    gsDesc:
      "Der Start führt zu einem Tresor, der Ihnen gehört – ohne zusätzliches Anbieterpasswort.",
    gsStep1Strong: "Mit Google oder E-Mail anmelden",
    gsStep1Span: "Nur Identität für die Sync – entsperrt den Tresor nicht.",
    gsStep2Strong: "Starkes Hauptpasswort wählen",
    gsStep2Span: "Mindestens 10 Zeichen. Laden Sie danach Ihren Wiederherstellungscode herunter und bewahren Sie ihn sicher auf.",
    gsStep3Strong: "Face ID oder Touch ID hinzufügen (optional)",
    gsStep3Span:
      "Fügen Sie jederzeit in den Einstellungen einen Passkey pro Gerät hinzu und entsperren Sie mit einem Tippen. Eine Authenticator-App ist ein optionales Extra.",
    gsStep4Strong: "Zeilen wie in einer Tabelle",
    gsStep4Span: "Websites, Passwörter, Kategorien – speichern und bei Bedarf synchronisieren.",
    faqTitle: "Häufige Fragen",
    faqDesc:
      "Kurze Antworten zu Vertrauen, Alltag, Passkeys, Backups, Preisen und Kontakt.",
    faqZk_sum: "Werden meine Passwörter auf Ihren Servern gespeichert?",
    faqZk_html:
      "Nein. Ihr Hauptpasswort verlässt das Gerät nicht. Einträge werden vor optionaler Sync mit AES-256-GCM auf dem Gerät verschlüsselt, sodass unsere Server nur Chiffretext speichern, den wir nicht lesen können. Google- oder E-Mail-Anmeldung identifiziert nur Ihr Konto – sie entsperrt den Tresor nicht. Wenn Sie Hauptpasswort und Wiederherstellungsoptionen verlieren, können wir Daten nicht wiederherstellen, weil wir den Schlüssel nie hatten.",
    faq1_sum: "Wie schützt My Password Vault meine Daten?",
    faq1_html:
      "Ihre Einträge werden auf Ihrem Gerät verschlüsselt, bevor etwas synchronisiert wird. Daher speichern die Server Chiffretext statt lesbarer Passwörter, und Ihr Hauptpasswort wird nicht an uns gesendet. Die Anmeldung per Google oder E-Mail dient nur dazu, den verschlüsselten Tresor mit Ihrem Konto zu verknüpfen. Keine Software kann perfekte Sicherheit versprechen; ein starkes Hauptpasswort und ein sorgsamer Umgang mit dem Gerät bleiben auf Ihrer Seite wichtig.",
    faq2_sum: "Wie nutze ich es täglich?",
    faq2_html:
      "Melden Sie sich mit Google oder E-Mail an, legen Sie ein Hauptpasswort fest und laden Sie Ihren Wiederherstellungscode herunter. In den Einstellungen können Sie jederzeit Face ID, Touch ID oder Geräte-PIN hinzufügen, um im Alltag ohne Tippen zu entsperren.",
    faq3_sum: "Was ist ein Passkey und wie melde ich mich an?",
    faq3_html:
      "Ein Passkey nutzt den Sicherheitschip Ihres Geräts, um zu bestätigen, dass Sie es sind. Auf dem Server liegt nur ein öffentlicher Schlüssel. Zum Entsperren bestätigen Sie per Biometrie oder PIN, und das Gerät signiert eine Challenge. Passkeys sind optional: Fügen Sie unter Einstellungen → Sicherheit für jedes Gerät einen hinzu.",
    faq4_sum: "Was ist die Authenticator-App?",
    faq4_html:
      "Sie ist optional. Aktivieren Sie sie unter Einstellungen → Sicherheit. Danach fragt das Entsperren mit dem Hauptpasswort zusätzlich nach dem 6-stelligen Code der App. Wenn Sie die App verlieren, öffnen Sie den Tresor auf dem Sperrbildschirm mit Ihrem Wiederherstellungscode und legen ein neues Hauptpasswort fest.",
    faq5_sum: "Kostenlos oder kostenpflichtig?",
    faq5_html:
      "Bis zu 25 Einträge sind kostenlos. Einmalig 19,99 USD schaltet unbegrenzte Einträge auf Ihrem Konto frei – kein Abo. Siehe <a href=\"./pricing.html\">Tarife</a>.",
    faq6_sum: "Hauptpasswort vergessen?",
    faq6_html:
      "Nutzen Sie Ihren Wiederherstellungscode. Sie laden ihn beim Einrichten des Tresors herunter und können ihn später unter Einstellungen → Sicherung erneut laden oder ersetzen. Auf dem Sperrbildschirm öffnet er den Tresor, und Sie legen ein neues Hauptpasswort fest. Ohne Hauptpasswort, Wiederherstellungscode oder Passkey kann niemand den Tresor öffnen, auch wir nicht. Eine Offline-Sicherung öffnet sich mit dem Hauptpasswort oder Wiederherstellungscode, der beim Erstellen galt.",
    faq7_sum: "Offline-Backup?",
    faq7_html:
      "Ja. Nach dem Entsperren unter Einstellungen → Offline-JSON (erweitert) einen verschlüsselten Export laden und sicher aufbewahren. Öffnen lässt er sich mit dem Hauptpasswort oder Wiederherstellungscode, der beim Erstellen galt.",
    faq8_sum: "Kontakt bei Problemen?",
    faq8_html:
      'Schreiben Sie an\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              für Fragen oder Feedback.',
    faq9_sum: "iOS-App mit Web-Tresor synchronisieren?",
    faq9_html:
      "Cloud-Sync hängt am <strong>Anmeldekonto</strong>, nicht am Gerät. Nutzen Sie auf iOS <strong>Mit Apple anmelden</strong> und wollen denselben Tresor wie im Web, wählen Sie bei Apple <strong>E-Mail teilen</strong>–<strong>nicht E-Mail verbergen</strong>. Verbergen erzeugt eine Relay-Adresse und ein <strong>separates Konto</strong>, das nicht zum Web-Tresor mit Google oder Ihrer normalen E-Mail passt. Am einfachsten, wenn Sie das Web schon nutzen: auf iOS <strong>Mit Google fortfahren</strong> mit derselben E-Mail. Bevorzugen Sie Apple, wählen Sie E-Mail teilen. Bereits verborgen? My Password Vault unter Einstellungen → Apple-ID → iCloud → E-Mail verbergen (oder appleid.apple.com) trennen, abmelden und erneut anmelden.",
    ctaReadyTitle: "Bereit, wenn Sie es sind",
    ctaReadyLead:
      "Gleiches Werkzeug für Gelegenheits-Admins und Profis: weniger Klicks, mehr Kontrolle über Ihre Verschlüsselung.",
    landingPriceTitle: "Klare Limits, ein Upgrade",
    landingPriceSubtitle:
      "Starte kostenlos mit einem großzügigen Eintragslimit, schalte dann unbegrenzte Passwörter mit einer einmaligen Zahlung frei – ohne Abo.",
    landingTierFree: "Kostenlos",
    landingFreeForever: "Keine Monatsgebühr",
    landingFreeDesc: "Für den persönlichen Gebrauch und zum Testen mit allen Sicherheitsfunktionen.",
    landingFreeF1: "Bis zu 25 Passwort-Einträge",
    landingFreeF2: "Lokal zuerst: AES-GCM-256-Verschlüsselung + TOTP-2FA",
    landingFreeF3: "Verschlüsselte Sync zu Ihrem Konto (nur Geheimtext auf unserem Server)",
    landingFreeF4: "Offline-JSON-Backup und Wiederherstellung",
    landingFreeF5: "Synchronisiert und funktioniert auf jedem Gerät, auf dem Sie sich anmelden",
    landingFreeFootnote:
      "Bei 25 Einträgen ist das Hinzufügen neuer Zeilen pausiert, bis Sie upgradest oder Einträge löschen.",
    landingTierPaid: "PRO",
    landingMostPopular: "Am beliebtesten",
    landingPaidOnce: "Einmalig 19,99 USD – kein Abo",
    landingPaidDesc: "Schalte unbegrenzte Passwort-Einträge auf diesem Konto dauerhaft frei.",
    landingPaidF1: "Unbegrenzte Passwort-Einträge",
    landingPaidF2: "Alles aus Kostenlos, plus:",
    landingPaidF3: "Einmalige Zahlung – kein Abo",
    landingPaidF4: "Dauerlizenz für dieses Konto",
    landingCtaBuy: "Weiter zum sicheren Checkout",
    landingSignInHint:
      "Wir nutzen Ihr Google-Konto nur, um Lizenz und verschlüsselten Tresor zu verknüpfen.",
    footerPrivacy: "Datenschutz",
    footerTerms: "Nutzungsbedingungen",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },

  fr: {
    metaTitle: "My Password Vault – Gestionnaire de mots de passe chiffré local-first",
    metaDescription:
      "Gestionnaire avec chiffrement AES-GCM-256, 2FA TOTP, passkeys et édition type tableur. Le mot de passe maître ne quitte jamais votre appareil. Sync optionnelle en texte chiffré sur web, iOS et Android.",
    metaKeywords:
      "gestionnaire de mots de passe, coffre chiffré, local-first, 2FA TOTP, passkey, sync chiffrée, gestionnaire type tableur, générateur de mots de passe, Skyface",
    metaTitleFaq: "FAQ – My Password Vault",
    metaDescriptionFaq:
      "Réponses sur la sécurité My Password Vault, chiffrement AES-GCM-256, mot de passe maître, passkeys, 2FA TOTP, sync cloud chiffrée, sauvegardes, tarifs et support.",
    metaTitlePricing: "Tarifs – licence PRO My Password Vault",
    metaDescriptionPricing:
      "Tarifs My Password Vault : offre gratuite plus licence PRO à vie à 19,99 USD pour entrées illimitées, export chiffré et fonctions premium.",
    metaTitlePrivacy: "Politique de confidentialité – My Password Vault",
    metaDescriptionPrivacy:
      "Politique de confidentialité My Password Vault par Skyface, LLC – chiffrement local-first, sync texte chiffré uniquement et ce que nous ne stockons jamais.",
    metaTitleTerms: "Conditions d'utilisation – My Password Vault",
    metaDescriptionTerms:
      "Conditions d'utilisation My Password Vault par Skyface, LLC – comptes, achats, usage acceptable et responsabilité.",
    seoOverviewTitle: "Un gestionnaire de mots de passe conçu pour la clarté",
    seoOverviewBody:
      "My Password Vault est un gestionnaire local-first pour web, iPhone et Android. Stockez vos identifiants dans un coffre chiffré AES-GCM-256 avec PBKDF2, déverrouillez avec votre mot de passe maître, ajoutez si vous le souhaitez une passkey ou la 2FA TOTP, et modifiez tout dans une grille type tableur avec catégories, recherche et copie en un geste. La sync cloud est optionnelle et n'envoie que du texte chiffré – nous ne recevons jamais votre mot de passe maître ni vos secrets déchiffrés. Commencez gratuitement, puis passez à PRO avec une licence unique pour entrées illimitées et export chiffré.",
    logoAria: "Accueil My Password Vault",
    langAria: "Langue",
    navFaq: "FAQ",
    navPricing: "Tarifs",
    navSignIn: "Connexion",
    heroEyebrow: "Gestionnaire de mots de passe sans friction",
    heroH1Line1: "Des mots de passe que vous maîtrisez.",
    heroH1Line2: "Une clarté tangible.",
    heroLead_html:
      "Un coffre local qui se comporte comme un tableur – édition rapide, catégories, copie en un geste – pendant que vos secrets restent chiffrés sur l’appareil. La synchro optionnelle ne stocke que du <strong>texte chiffré</strong> dans votre base ; le mot de passe principal n’est jamais envoyé à nos serveurs.",
    ctaGettingStarted: "Pour commencer",
    ctaPrivacyModel: "Mots de passe sur le serveur ?",
    featTitle: "Pensé pour le flux",
    featDesc:
      "Pas de navigation coffre dans le coffre. Une grille : site, URL, identifiant, mot de passe, notes – édition inline, lignes extensibles, filtres et tri. Les catégories séparent pro et perso.",
    featCard1Title: "Esprit tableur, solidité coffre-fort",
    featCard1Body:
      "Tapez dans la grille ; affichez ou masquez les mots de passe par ligne ou globalement. Copie identifiant ou mot de passe en un clic ; presse-papiers effacé après ~20 s pour les mots de passe copiés.",
    featCard2Title: "Catégories et recherche",
    featCard2Body:
      "Réordonnez les dossiers par glisser-déposer dans les réglages. Recherche sur site, URL, identifiant, notes, mémo et catégorie.",
    featCard3Title: "Mots de passe robustes vite générés",
    featCard3Body:
      "Générateur avec longueur et jeux de caractères, entropie sûre et modulo sans biais ; insérez le résultat dans la ligne.",
    zkTitle: "Les mots de passe sont-ils stockés sur nos serveurs ?",
    zkLead:
      "Non. My Password Vault est à connaissance zéro : nous ne recevons jamais votre mot de passe principal ni les secrets lisibles du coffre. Le chiffrement a lieu d’abord sur votre appareil.",
    zkStep1Strong: "Votre mot de passe principal reste sur l’appareil",
    zkStep1Span: "Il sert uniquement en local à créer une clé de chiffrement. Il n’est jamais envoyé.",
    zkStep2Strong: "Chiffrement avant tout départ",
    zkStep2Span:
      "Chaque mot de passe d’entrée et secret TOTP est d’abord scellé avec AES-256-GCM sur l’appareil.",
    zkStep3Strong: "Le cloud ne voit que du texte chiffré",
    zkStep3Span:
      "La synchro optionnelle stocke des blobs chiffrés. Pour nous – et en cas d’intrusion serveur – ce n’est que du bruit illisible.",
    zkStep4Strong: "Le déverrouillage n’a lieu que sur vos appareils",
    zkStep4Span:
      "Un autre téléphone ou navigateur télécharge le blob, puis vous déverrouillez localement avec le mot de passe principal ou une passkey.",
    zkNote_html:
      "<strong>Contrepartie :</strong> Si vous oubliez le mot de passe principal, nous ne pouvons pas réinitialiser le coffre pour vous – car nous n’avons jamais eu la clé. Votre code de récupération l’ouvre à la place : téléchargez-le lors de la configuration et gardez-le en lieu sûr.",
    secTitle: "Une sécurité qui mérite le nom de coffre",
    secDesc:
      "La cryptographie s’exécute dans le navigateur via Web Crypto API. Les données IndexedDB sont chiffrées ; la clé dérivée du mot de passe principal n’existe en mémoire que pendant le déverrouillage.",
    secDerivTitle: "Dérivation et chiffrement",
    secDerivLead_html:
      "<span class=\"mono\">PBKDF2-SHA256</span> avec un sel par coffre et <strong>600 000</strong> itérations étire votre mot de passe principal en clé 256 bits. Les entrées et le secret TOTP sont protégés par <span class=\"mono\">AES-GCM-256</span> avec IV aléatoire de 12 octets par opération – AEAD moderne.",
    secDiagram:
      "mot de passe principal + sel\n        │\n  PBKDF2-SHA256 (600k)\n        ▼\n clé AES-GCM (mémoire seule)\n   ├── vérificateur\n   ├── secret TOTP\n   └── mot de passe par entrée (IV dédiée)",
    secNeverTitle: "Ce que nous ne stockons jamais",
    nw1Strong: "Mot de passe principal",
    nw1Span: "Ni clair ni hash réutilisable sur disque ou vers un serveur.",
    nw2Strong: "Clé AES dérivée",
    nw2Span: "Vit en mémoire pendant la session ; jetée au verrouillage ou fermeture d’onglet.",
    nw3Strong: "Ce que le serveur peut savoir",
    nw3Span_html:
      "Google ne sert qu’à prouver l’identité. La synchro envoie le même JSON chiffré qu’à l’export – jamais le mot principal ni vos clés en clair.",
    syncTitle: "Synchro optionnelle – données chiffrées",
    syncDesc:
      "Une fois connecté, votre coffre peut se synchroniser automatiquement sur notre serveur sous forme de données chiffrées. Le serveur ne stocke que ce que votre navigateur avait déjà : du texte chiffré. Sur chaque appareil, déverrouillez avec votre mot de passe principal – ou avec Face ID, Touch ID ou le code PIN de l’appareil si vous avez ajouté une passkey.",
    syncC1Title: "Conflits",
    syncC1Body:
      "Horodatage des métadonnées pour que l’instantané le plus récent l’emporte.",
    syncC2Title: "Sauvegardes portables",
    syncC2Body:
      "Export JSON depuis réglages ou écran de verrouillage ; import remplace ou restaure un appareil.",
    syncC3Title: "Verrouillage auto",
    syncC3Body:
      "Inactivité 1 à 30 minutes (ou désactivé) verrouille le coffre ; l’activité réinitialise le minuteur.",
    gsTitle: "Pour commencer",
    gsDesc:
      "Premier lancement pour un coffre vraiment à vous – sans mot de passe fournisseur en plus.",
    gsStep1Strong: "Connexion avec Google ou e-mail",
    gsStep1Span: "Uniquement pour la synchro – ne déverrouille pas votre coffre.",
    gsStep2Strong: "Créez un mot de passe principal fort",
    gsStep2Span:
      "10 caractères minimum. Téléchargez ensuite votre code de récupération et conservez-le en lieu sûr.",
    gsStep3Strong: "Ajoutez Face ID ou Touch ID (facultatif)",
    gsStep3Span:
      "À tout moment dans les Paramètres, ajoutez une passkey sur chaque appareil pour déverrouiller d’un geste. L’application d’authentification est une option facultative.",
    gsStep4Strong: "Ajoutez des lignes comme une feuille",
    gsStep4Span:
      "Sites, mots de passe, catégories – puis synchronisez.",
    faqTitle: "Questions courantes",
    faqDesc:
      "Confiance, usage quotidien, passkeys, sauvegardes, tarifs et contact.",
    faqZk_sum: "Mes mots de passe sont-ils stockés sur vos serveurs ?",
    faqZk_html:
      "Non. Votre mot de passe principal ne quitte jamais l’appareil. Les entrées sont chiffrées sur l’appareil avec AES-256-GCM avant toute synchronisation optionnelle, donc nos serveurs ne stockent que du texte chiffré que nous ne pouvons pas lire. La connexion Google ou e-mail identifie seulement le compte – elle n’ouvre pas le coffre. Si vous perdez le mot de passe principal et les options de récupération, nous ne pouvons pas restaurer vos données, car nous n’avons jamais eu la clé.",
    faq1_sum: "Comment My Password Vault protège-t-il mes données ?",
    faq1_html:
      "Vos entrées sont chiffrées sur votre appareil avant toute synchronisation : les serveurs stockent donc du texte chiffré plutôt que des mots de passe lisibles, et votre mot de passe maître ne nous est pas transmis. La connexion via Google ou e-mail sert uniquement à associer le coffre chiffré à votre compte. Aucun logiciel ne peut promettre une sécurité parfaite ; un mot de passe maître robuste et de bonnes habitudes sur votre appareil restent importants de votre côté.",
    faq2_sum: "Utilisation quotidienne ? Simple ?",
    faq2_html:
      "Connectez-vous avec Google ou par e-mail, définissez un mot de passe principal et téléchargez votre code de récupération. Quand vous le souhaitez, ajoutez Face ID, Touch ID ou le code PIN de l’appareil dans les Paramètres pour déverrouiller au quotidien sans rien saisir.",
    faq3_sum: "Qu’est-ce qu’une passkey et comment me connecter ?",
    faq3_html:
      "Une passkey utilise la puce sécurisée de votre appareil pour prouver que c’est bien vous. Seule une clé publique est stockée sur le serveur. Pour déverrouiller, validez par biométrie ou code PIN, et l’appareil signe un défi. Les passkeys sont facultatives : ajoutez-en une par appareil dans Paramètres → Sécurité.",
    faq4_sum: "Qu’est-ce que l’application d’authentification ?",
    faq4_html:
      "Elle est facultative. Activez-la dans Paramètres → Sécurité. Ensuite, le déverrouillage par mot de passe principal demande aussi le code à 6 chiffres de l’application. Si vous perdez l’application, utilisez votre code de récupération sur l’écran de verrouillage pour ouvrir le coffre et définir un nouveau mot de passe principal.",
    faq5_sum: "Gratuit ou payant ?",
    faq5_html:
      "Jusqu’à 25 entrées sont gratuites. Un paiement unique de 19,99 USD débloque des entrées illimitées sur votre compte, sans abonnement. Voir <a href=\"./pricing.html\">Offres et tarifs</a>.",
    faq6_sum: "Mot de passe principal oublié ?",
    faq6_html:
      "Utilisez votre code de récupération. Vous le téléchargez à la création du coffre, puis pouvez le télécharger à nouveau ou le remplacer dans Paramètres → Sauvegarde. Sur l’écran de verrouillage, il ouvre le coffre et vous permet de choisir un nouveau mot de passe principal. Sans mot de passe principal, code de récupération ni passkey, personne (nous compris) ne peut ouvrir le coffre. Une sauvegarde hors ligne s’ouvre avec le mot de passe principal ou le code de récupération valable à sa création.",
    faq7_sum: "Copie hors ligne ?",
    faq7_html:
      "Oui. Après déverrouillage, ouvrez Réglages → fichier JSON hors ligne (avancé). Conservez-le en lieu sûr. Il s’ouvre avec le mot de passe principal ou le code de récupération valable à sa création.",
    faq8_sum: "Qui contacter ?",
    faq8_html:
      'Écrivez à\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              pour aide ou feedback.',
    faq9_sum: "Synchroniser l’app iOS avec le coffre web ?",
    faq9_html:
      "La sync cloud est liée au <strong>compte de connexion</strong>, pas à l’appareil. Sur iOS, si vous utilisez <strong>Se connecter avec Apple</strong> et voulez le même coffre que sur le web, choisissez <strong>Partager mon e-mail</strong>–<strong>pas Masquer mon e-mail</strong>. Masquer crée une adresse relais et un <strong>compte séparé</strong>, incompatible avec un coffre web connecté via Google ou votre e-mail habituel. Le plus simple si vous utilisez déjà le web : <strong>Continuer avec Google</strong> sur iOS avec le <strong>même e-mail</strong>. Si vous préférez Apple, choisissez Partager mon e-mail. Déjà masqué ? Désactivez My Password Vault dans Réglages → Apple ID → iCloud → Masquer mon e-mail (ou appleid.apple.com), déconnectez-vous et reconnectez-vous.",
    ctaReadyTitle: "Prêt quand vous l’êtes",
    ctaReadyLead:
      "Moins de clics, la certitude que vos identifiants restent dans un chiffrement que vous maîtrisez.",
    landingPriceTitle: "Des limites claires, une mise à niveau",
    landingPriceSubtitle:
      "Commencez gratuitement avec une limite d’entrées généreuse, puis débloquez des mots de passe illimités avec un seul paiement – sans abonnement.",
    landingTierFree: "Gratuit",
    landingFreeForever: "Sans frais mensuels",
    landingFreeDesc: "Pour un usage personnel et tester le produit avec toutes les fonctions de sécurité.",
    landingFreeF1: "Jusqu’à 25 entrées de mots de passe",
    landingFreeF2: "Chiffrement AES-GCM-256 local + 2FA TOTP",
    landingFreeF3: "Synchronisation chiffrée vers votre compte (texte chiffré uniquement sur notre serveur)",
    landingFreeF4: "Sauvegarde et restauration JSON hors ligne",
    landingFreeF5: "Se synchronise et fonctionne sur chaque appareil où vous vous connectez",
    landingFreeFootnote:
      "À 25 entrées, l’ajout de nouvelles lignes est suspendu jusqu’à une mise à niveau ou une suppression d’entrées.",
    landingTierPaid: "PRO",
    landingMostPopular: "Le plus populaire",
    landingPaidOnce: "Paiement unique 19,99 USD – sans abonnement",
    landingPaidDesc: "Débloquez des entrées de mots de passe illimitées sur ce compte pour toujours.",
    landingPaidF1: "Entrées de mots de passe illimitées",
    landingPaidF2: "Tout le plan Gratuit, plus :",
    landingPaidF3: "Paiement unique – sans abonnement",
    landingPaidF4: "Licence permanente sur ce compte",
    landingCtaBuy: "Continuer vers le paiement sécurisé",
    landingSignInHint:
      "Nous utilisons votre compte Google uniquement pour lier la licence et le coffre chiffré.",
    footerPrivacy: "Politique de confidentialité",
    footerTerms: "Conditions d'utilisation",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },

  it: {
    metaTitle: "My Password Vault – Gestore password cifrato local-first",
    metaDescription:
      "Gestore password con AES-GCM-256, 2FA TOTP, passkey e modifica stile foglio di calcolo. La master password non lascia mai il dispositivo. Sync opzionale solo ciphertext su web, iOS e Android.",
    metaKeywords:
      "gestore password, cassaforte cifrata, local-first, 2FA TOTP, passkey, sync cifrata, gestore tipo foglio, generatore password, Skyface",
    metaTitleFaq: "FAQ – My Password Vault",
    metaDescriptionFaq:
      "Risposte su sicurezza My Password Vault, cifratura AES-GCM-256, master password, passkey, 2FA TOTP, sync cloud cifrata, backup, prezzi e supporto.",
    metaTitlePricing: "Prezzi – licenza PRO My Password Vault",
    metaDescriptionPricing:
      "Prezzi My Password Vault: piano gratuito più licenza PRO a vita da 19,99 USD per voci illimitate, export cifrato e funzioni premium.",
    metaTitlePrivacy: "Informativa sulla privacy – My Password Vault",
    metaDescriptionPrivacy:
      "Informativa privacy My Password Vault di Skyface, LLC – cifratura local-first, sync solo ciphertext e cosa non memorizziamo mai.",
    metaTitleTerms: "Termini di utilizzo – My Password Vault",
    metaDescriptionTerms:
      "Termini di utilizzo My Password Vault di Skyface, LLC – account, acquisti, uso accettabile e responsabilità.",
    seoOverviewTitle: "Un gestore password pensato per la chiarezza, non il caos",
    seoOverviewBody:
      "My Password Vault è un gestore password local-first per web, iPhone e Android. Conserva gli accessi in una cassaforte AES-GCM-256 con PBKDF2, sblocca con la master password, aggiungi se vuoi una passkey o la 2FA TOTP e modifica tutto in una griglia stile foglio con categorie, ricerca e copia con un tocco. La sync cloud è opzionale e carica solo ciphertext – non riceviamo mai la master password né segreti decifrati. Inizia gratis, poi passa a PRO con licenza una tantum per voci illimitate ed export cifrato.",
    logoAria: "Home My Password Vault",
    langAria: "Lingua",
    navFaq: "FAQ",
    navPricing: "Prezzi",
    navSignIn: "Accedi",
    heroEyebrow: "Gestore senza attriti",
    heroH1Line1: "Password sotto il tuo controllo.",
    heroH1Line2: "Chiarezza che si sente.",
    heroLead_html:
      "Un vault priorità locale che si usa come una tabella – modifiche rapide, cartelle e copia al tocco mentre i segreti restano cifrati sul dispositivo. La sync opzionale salva nel database solo <strong>testo cifrato</strong>; la password principale non viene mai inviata ai nostri server.",
    ctaGettingStarted: "Per iniziare",
    ctaPrivacyModel: "Le password sono sul server?",
    featTitle: "Costruito per scorrere",
    featDesc:
      "Senza corridoi dentro corridoi nel vault: un’unica griglia con sito, URL, utente, password e note – modifica in linea, righe espandibili per URL e memo, filtri e ordinamento. Le categorie mantengono distinti lavoro e vita quotidiana.",
    featCard1Title: "Logica da foglio, solidità da cassaforte",
    featCard1Body:
      "Scrivi direttamente nella griglia; mostra o nascondi password per riga o per tutta la vista. Copia utente o password con un clic; le password copiate vengono rimosse dall’area di trasferimento dopo circa 20 secondi.",
    featCard2Title: "Categorie e ricerca",
    featCard2Body:
      "Trascina per riordinare le cartelle nelle impostazioni. La ricerca copre sito, URL, utente, note, memo e categoria così ritrovi una voce senza aprire sottomenu infinite.",
    featCard3Title: "Password forti generate al volo",
    featCard3Body:
      "Generatore con controllo lunghezza e gruppi di caratteri, RNG criptograficamente sicuro e uso attento del modulo per evitare distorsioni; incolla il risultato sulla riga in un lampo.",
    zkTitle: "Le password vengono salvate sui nostri server?",
    zkLead:
      "No. My Password Vault è a conoscenza zero: non riceviamo mai la master password né i segreti leggibili del vault. La cifratura avviene prima sul dispositivo.",
    zkStep1Strong: "La master password resta sul dispositivo",
    zkStep1Span: "Serve solo in locale per creare una chiave di cifratura. Non viene mai caricata.",
    zkStep2Strong: "Cifratura prima di qualsiasi uscita",
    zkStep2Span:
      "Ogni password di voce e segreto TOTP viene prima sigillato con AES-256-GCM sul dispositivo.",
    zkStep3Strong: "Il cloud vede solo testo cifrato",
    zkStep3Span:
      "La sync opzionale memorizza solo blob cifrati. Per noi – e in caso di breach del server – sono rumore illeggibile.",
    zkStep4Strong: "Lo sblocco avviene solo sui tuoi dispositivi",
    zkStep4Span:
      "Un altro telefono o browser scarica il blob, poi sblocchi in locale con master password o passkey.",
    zkNote_html:
      "<strong>Contropartita:</strong> Se dimentichi la master password, non possiamo resettare il vault per te – perché non abbiamo mai avuto la chiave. Lo apre invece il tuo codice di recupero: scaricalo durante la configurazione e conservalo in un posto sicuro.",
    secTitle: "Sicurezza che meriti il nome di vault",
    secDesc:
      "La crittografia gira nel browser con le Web Crypto API. Ciò che riposa in IndexedDB è cifrato; il materiale di chiave ricavato dalla master password esiste in memoria solo finché il vault resta sbloccato.",
    secDerivTitle: "Derivazione della chiave e cifratura",
    secDerivLead_html:
      "<span class=\"mono\">PBKDF2-SHA256</span> con sale distinto per ogni vault e <strong>600.000</strong> iterazioni allunga la master password verso una chiave a 256 bit. Le password delle voci e il segreto TOTP sono protetti con <span class=\"mono\">AES-GCM-256</span> e un IV casuale da 12 byte per ogni operazione: AEAD moderno, niente crittografia artigianale.",
    secDiagram:
      "master password + sale\n        │\n  PBKDF2-SHA256 (600k)\n        ▼\n chiave AES-GCM (solo memoria)\n   ├── verifica (prova la master)\n   ├── segreto TOTP\n   └── password per voce (IV dedicata)",
    secNeverTitle: "Cosa non memorizziamo mai",
    nw1Strong: "Master password",
    nw1Span: "Non memorizziamo il testo in chiaro né un hash riusabile su disco o inviato a un server.",
    nw2Strong: "Chiave AES derivata",
    nw2Span: "Esiste nella RAM durante la sessione e viene distrutta al blocco o alla chiusura della scheda.",
    nw3Strong: "Informazioni che può avere il server",
    nw3Span_html:
      "L’accesso con Google attesta solo l’identità. La sincronizzazione carica lo stesso JSON cifrato che potresti esportare manualmente – non la master né chiavi in chiaro.",
    syncTitle: "Sync opzionale – dati cifrati, non cieca fiducia",
    syncDesc:
      "Dopo l’accesso, il vault può sincronizzarsi automaticamente sul nostro server come dati cifrati. Il server conserva solo ciò che il browser aveva già: testo cifrato. Su qualsiasi dispositivo sblocchi con la master password – oppure con Face ID, Touch ID o il PIN del dispositivo se hai aggiunto una passkey.",
    syncC1Title: "Gestione conflitti",
    syncC1Body:
      "La riconciliazione usa il timestamp nei metadati del vault perché allo snapshot più recente prevalga quando unisci copia locale e remota.",
    syncC2Title: "Backup portatili",
    syncC2Body:
      "Esporta un JSON in qualsiasi momento da impostazioni o schermata di blocco; l’import sostituisce o recupera un dispositivo – comodo anche accanto alla sync.",
    syncC3Title: "Blocca automaticamente",
    syncC3Body:
      "Timeout di inattività (1‑30 minuti o disabilitato): il vault si richiude; ogni azione ripristina il timer così pause brevi non lasciano righe esposte.",
    gsTitle: "Per iniziare",
    gsDesc:
      "Al primo accesso ti guidiamo fino a un vault che è davvero tuo – senza ricordarti un altro «password del vendor» sopra alla tua.",
    gsStep1Strong: "Accedi con Google o e-mail",
    gsStep1Span:
      "Usato solo come identità per la sincronizzazione; non consente da solo di aprire il vault.",
    gsStep2Strong: "Scegli una master password robusta",
    gsStep2Span:
      "Almeno dieci caratteri. Poi scarica il codice di recupero e conservalo in un luogo sicuro.",
    gsStep3Strong: "Aggiungi Face ID o Touch ID (facoltativo)",
    gsStep3Span:
      "In qualsiasi momento, dalle Impostazioni, aggiungi una passkey su ogni dispositivo per sbloccare con un tocco. L’app di autenticazione è un extra facoltativo.",
    gsStep4Strong: "Aggiungi righe come in un foglio",
    gsStep4Span:
      "Annota siti, password e categorie – salva e attiva il sync quando ti serve.",
    faqTitle: "Domande frequenti",
    faqDesc:
      "Risposte brevi su fiducia, uso quotidiano, passkey, backup, prezzi e contatti.",
    faqZk_sum: "Le mie password sono salvate sui vostri server?",
    faqZk_html:
      "No. La master password non lascia mai il dispositivo. Le voci vengono cifrate sul dispositivo con AES-256-GCM prima della sync opzionale, quindi i server memorizzano solo testo cifrato che non possiamo leggere. L’accesso con Google o e-mail identifica solo l’account – non apre il vault. Se perdi master password e opzioni di recupero, non possiamo ripristinare i dati perché non abbiamo mai avuto la chiave.",
    faq1_sum: "Come protegge i miei dati My Password Vault?",
    faq1_html:
      "Le tue voci vengono cifrate sul dispositivo prima di qualsiasi sincronizzazione, quindi i server memorizzano testo cifrato anziché password leggibili e la tua master password non viene inviata a noi. L'accesso con Google o e-mail serve solo a collegare il vault cifrato al tuo account. Nessun software può promettere una sicurezza perfetta: una master password robusta e una buona cura del dispositivo restano importanti dalla tua parte.",
    faq2_sum: "Come lo uso giorno dopo giorno? Resta chiaro?",
    faq2_html:
      "Accedi con Google o e-mail, imposta una master password e scarica il codice di recupero. Quando vuoi, aggiungi Face ID, Touch ID o il PIN del dispositivo nelle Impostazioni per sbloccare ogni giorno senza digitare.",
    faq3_sum: "Che cos’è una passkey e come accedo?",
    faq3_html:
      "Una passkey usa il chip sicuro del dispositivo per dimostrare che sei tu. Sul server viene salvata solo una chiave pubblica. Per sbloccare confermi con biometria o PIN e il dispositivo firma una challenge. Le passkey sono facoltative: aggiungine una per ogni dispositivo in Impostazioni → Sicurezza.",
    faq4_sum: "Che cos’è l’app di autenticazione?",
    faq4_html:
      "È facoltativa. Attivala in Impostazioni → Sicurezza. Dopo, lo sblocco con la master password richiede anche il codice a 6 cifre dell’app. Se perdi l’app, usa il codice di recupero nella schermata di blocco per aprire il vault e impostare una nuova master password.",
    faq5_sum: "È gratis o si paga?",
    faq5_html:
      "Fino a 25 voci sono gratuite. Un pagamento unico di 19,99 USD sblocca voci illimitate sul tuo account, senza abbonamento. Vedi <a href=\"./pricing.html\">Piani e prezzi</a>.",
    faq6_sum: "Cosa succede se dimentico la master password?",
    faq6_html:
      "Usa il codice di recupero. Lo scarichi quando crei il vault e in seguito puoi scaricarlo di nuovo o sostituirlo in Impostazioni → Backup. Nella schermata di blocco apre il vault e ti permette di scegliere una nuova master password. Senza master password, codice di recupero o passkey nessuno, noi compresi, può aprire il vault. Un backup offline si apre con la master password o il codice di recupero validi quando l’hai creato.",
    faq7_sum: "Posso tenere un backup offline?",
    faq7_html:
      "Sì. Dopo lo sblocco: Impostazioni → file JSON offline (avanzato). Conservalo in un luogo sicuro. Si apre con la master password o il codice di recupero validi al momento della creazione.",
    faq8_sum: "Come vi contatto?",
    faq8_html:
      'Scrivi a\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              per dubbi, segnalazioni bug o idee.',
    faq9_sum: "Sincronizzare l’app iOS con il vault web?",
    faq9_html:
      "La sync cloud è legata all’<strong>account di accesso</strong>, non al dispositivo. Su iOS, se usi <strong>Accedi con Apple</strong> e vuoi lo stesso vault del web, scegli <strong>Condividi la mia e-mail</strong>–<strong>non Nascondi la mia e-mail</strong>. Nascondi crea un indirizzo relay e un <strong>account separato</strong>, non allineato al vault web con Google o la tua e-mail abituale. Più semplice se usi già il web: <strong>Continua con Google</strong> su iOS con la <strong>stessa e-mail</strong>. Se preferisci Apple, scegli Condividi. Già scelto Nascondi? Disattiva My Password Vault in Impostazioni → ID Apple → iCloud → Nascondi e-mail (o appleid.apple.com), esci e accedi di nuovo.",
    ctaReadyTitle: "Parti quando ti senti pronto",
    ctaReadyLead:
      "Stesso workspace sia per gli admin del weekend sia per gli operatori quotidiani: meno clic meno rischi e la certezza che le credenziali restano nel cifrato che controlli tu.",
    landingPriceTitle: "Limiti chiari, un solo upgrade",
    landingPriceSubtitle:
      "Inizia gratis con un limite generoso di voci, poi sblocca password illimitate con un unico pagamento – nessun abbonamento.",
    landingTierFree: "Gratis",
    landingFreeForever: "Nessuna quota mensile",
    landingFreeDesc: "Per uso personale e provare il prodotto con tutte le funzioni di sicurezza.",
    landingFreeF1: "Fino a 25 voci password",
    landingFreeF2: "Crittografia AES-GCM-256 locale + 2FA TOTP",
    landingFreeF3: "Sync crittografata sul tuo account (solo ciphertext nel database)",
    landingFreeF4: "Backup e ripristino JSON offline",
    landingFreeF5: "Si sincronizza e funziona su ogni dispositivo con cui accedi",
    landingFreeFootnote:
      "Raggiunte 25 voci, l’aggiunta di nuove righe è in pausa fino all’upgrade o alla cancellazione di voci.",
    landingTierPaid: "PRO",
    landingMostPopular: "Più popolare",
    landingPaidOnce: "Pagamento unico 19,99 USD – nessun abbonamento",
    landingPaidDesc: "Sblocca voci password illimitate su questo account per sempre.",
    landingPaidF1: "Voci password illimitate",
    landingPaidF2: "Tutto il piano Gratis, più:",
    landingPaidF3: "Pagamento unico – nessun abbonamento",
    landingPaidF4: "Licenza permanente su questo account",
    landingCtaBuy: "Continua al checkout sicuro",
    landingSignInHint:
      "Usiamo Google solo per associare licenza e cassaforte crittografata.",
    footerPrivacy: "Informativa sulla privacy",
    footerTerms: "Termini di utilizzo",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },

  id: {
    metaTitle: "My Password Vault – Pengelola kata sandi terenkripsi lokal-first",
    metaDescription:
      "Pengelola kata sandi dengan AES-GCM-256, TOTP 2FA, passkey, dan edit seperti spreadsheet. Kata sandi utama tidak pernah meninggalkan perangkat. Sinkron opsional hanya ciphertext di web, iOS, dan Android.",
    metaKeywords:
      "pengelola kata sandi, brankas terenkripsi, lokal-first, TOTP 2FA, passkey, sinkronisasi terenkripsi, pengelola spreadsheet, generator kata sandi, Skyface",
    metaTitleFaq: "FAQ – My Password Vault",
    metaDescriptionFaq:
      "Jawaban tentang keamanan My Password Vault, enkripsi AES-GCM-256, kata sandi utama, passkey, TOTP 2FA, sinkron cloud terenkripsi, cadangan, harga, dan dukungan.",
    metaTitlePricing: "Harga – lisensi PRO My Password Vault",
    metaDescriptionPricing:
      "Harga My Password Vault: tier gratis plus lisensi PRO seumur hidup $19,99 untuk entri tak terbatas, ekspor terenkripsi, dan fitur premium.",
    metaTitlePrivacy: "Kebijakan Privasi – My Password Vault",
    metaDescriptionPrivacy:
      "Kebijakan Privasi My Password Vault oleh Skyface, LLC – enkripsi lokal-first, sinkron hanya ciphertext, dan apa yang tidak pernah kami simpan.",
    metaTitleTerms: "Ketentuan Penggunaan – My Password Vault",
    metaDescriptionTerms:
      "Ketentuan Penggunaan My Password Vault oleh Skyface, LLC – akun, pembelian, penggunaan yang dapat diterima, dan tanggung jawab.",
    seoOverviewTitle: "Pengelola kata sandi untuk kejelasan, bukan kekacauan",
    seoOverviewBody:
      "My Password Vault adalah pengelola kata sandi lokal-first untuk web, iPhone, dan Android. Simpan login di brankas terenkripsi AES-GCM-256 dengan PBKDF2, buka kunci dengan kata sandi utama, tambahkan passkey atau TOTP 2FA bila diinginkan, lalu edit semuanya di grid seperti spreadsheet dengan kategori, pencarian, dan salin sekali sentuh. Sinkron cloud opsional dan hanya mengunggah ciphertext – kami tidak pernah menerima kata sandi utama atau rahasia yang sudah didekripsi. Mulai gratis, lalu upgrade ke PRO dengan lisensi sekali bayar untuk entri tak terbatas dan ekspor cadangan terenkripsi.",
    logoAria: "Beranda My Password Vault",
    langAria: "Bahasa",
    navFaq: "FAQ",
    navPricing: "Harga",
    navSignIn: "Masuk",
    heroEyebrow: "Pengelola kata sandi tanpa kerumitan",
    heroH1Line1: "Kata sandi di tangan Anda.",
    heroH1Line2: "Kejelasan yang terasa nyata.",
    heroLead_html:
      "Brankas lokal yang berjalan seperti spreadsheet – edit cepat, kategori, salin sekali ketuk – rahasia tetap terenkripsi di perangkat. Sinkron opsional hanya menyimpan <strong>teks terenkripsi</strong> di basis data; kata sandi utama tidak pernah dikirim ke server kami.",
    ctaGettingStarted: "Memulai",
    ctaPrivacyModel: "Kata sandi di server?",
    featTitle: "Dibuat untuk alur lancar",
    featDesc:
      "Tanpa brankas bertingkat. Satu kisi: situs, URL, pengguna, kata sandi, catatan – sunting inline, baris dapat dibentangkan, filter dan urut. Kategori memisahkan kerja dan pribadi.",
    featCard1Title: "Otak spreadsheet, otot brankas",
    featCard1Body:
      "Ketik di kisi; tunjukkan/sembunyikan kata sandi per baris/global. Salin nama pengguna atau kata sandi sekali ketuk – salinan kata sandi dikosongkan dari papan klip setelah ±20 detik.",
    featCard2Title: "Folder & pencarian",
    featCard2Body:
      "Seret untuk mengatur ulang folder di pengaturan; pencarian meliputi situs, URL, pengguna, catatan, memo, kategori.",
    featCard3Title: "Kata sandi kuat dengan cepat",
    featCard3Body:
      "Pembuat dengan panjang dan jenis karakter, RNG aman secara kriptografi, mitigasi bias mod – langsung masukkan ke baris.",
    zkTitle: "Apakah kata sandi disimpan di server kami?",
    zkLead:
      "Tidak. My Password Vault bersifat zero-knowledge: kami tidak pernah menerima kata sandi utama atau rahasia brankas yang dapat dibaca. Enkripsi terjadi dulu di perangkat Anda.",
    zkStep1Strong: "Kata sandi utama tetap di perangkat",
    zkStep1Span: "Hanya dipakai lokal untuk membuat kunci enkripsi. Tidak pernah diunggah.",
    zkStep2Strong: "Enkripsi sebelum apa pun keluar",
    zkStep2Span:
      "Setiap kata sandi entri dan rahasia TOTP disegel dulu dengan AES-256-GCM di perangkat.",
    zkStep3Strong: "Cloud hanya melihat ciphertext",
    zkStep3Span:
      "Sinkron opsional menyimpan blob terenkripsi. Bagi kami – dan jika server diretas – itu hanya derau yang tak terbaca.",
    zkStep4Strong: "Pembukaan kunci hanya di perangkat Anda",
    zkStep4Span:
      "Ponsel atau browser lain mengunduh blob, lalu Anda membuka secara lokal dengan kata sandi utama atau passkey.",
    zkNote_html:
      "<strong>Kompromi:</strong> Jika Anda lupa kata sandi utama, kami tidak dapat mereset brankas untuk Anda – karena kami tidak pernah memegang kuncinya. Kode pemulihan dapat membukanya, jadi unduh saat penyiapan dan simpan di tempat aman.",
    secTitle: "Keamanan yang layak bernama «brankas»",
    secDesc:
      "Kriptografi lewat Web Crypto API di browser. Data IndexedDB terenkripsi; bahan kunci dari kata sandi utama hanya di memori saat tidak terkunci.",
    secDerivTitle: "Derivasi kunci & enkripsi",
    secDerivLead_html:
      "<span class=\"mono\">PBKDF2‑SHA256</span> dengan garam per‑brankas dan <strong>600.000</strong> pengulangan menuai kunci 256‑bit dari kata sandi utama. Entri dan rahasia TOTP disegel <span class=\"mono\">AES‑GCM‑256</span> serta IV acak 12 byte per penyegelan – AEAD modern.",
    secDiagram:
      "kata sandi utama + garam\n        │\n  PBKDF2‑SHA256 (600k)\n        ▼\n kunci AES‑GCM (hanya RAM)\n   ├── verifikator\n   ├── rahasia TOTP\n   └── kata sandi tiap entri (IV sendiri)",
    secNeverTitle: "Yang tidak pernah disimpan",
    nw1Strong: "Kata sandi utama",
    nw1Span: "Teks jelas atau hash yang bisa dipakai ulang tidak ke disk atau ke server.",
    nw2Strong: "Kunci AES turunan",
    nw2Span: "Hanya di RAM selama sesi; dibuang saat kunci layar atau tab tutup.",
    nw3Strong: "Pengetahuan sisi server",
    nw3Span_html:
      "Masuk Google hanya untuk identitas; opsi sinkron mengunggah JSON terenkripsi yang sama seperti ekspor – bukan kata sandi utama atau kunci.",
    syncTitle: "Sinkron opsional – data terenkripsi, bukan sekadar percaya",
    syncDesc:
      "Setelah masuk, brankas dapat disinkronkan otomatis ke server kami sebagai data terenkripsi. Server hanya menyimpan apa yang sudah ada di browser Anda: ciphertext. Di perangkat mana pun, buka kunci dengan kata sandi utama – atau dengan Face ID, Touch ID, atau PIN perangkat jika Anda sudah menambahkan passkey.",
    syncC1Title: "Konflik",
    syncC1Body:
      "Rekonsiliasi memakai stempel waktu meta sehingga snapshot terbaru menang ketika gabung.",
    syncC2Title: "Cadangan portabel",
    syncC2Body:
      "Ekspor JSON kapan pun dari pengaturan atau layar kunci – impor mengganti atau memulihkan perangkat.",
    syncC3Title: "Kunci otomatis",
    syncC3Body:
      "Tidak aktif 1–30 menit (atau mati) akan mengunci; aktivitas mengatur ulang pewaktu.",
    gsTitle: "Memulai",
    gsDesc:
      "Peluncuran pertama mendampingi Anda mendapatkan brankas yang benar‑benar milik Anda – tanpa kata sandi vendor lain untuk diingat.",
    gsStep1Strong: "Masuk dengan Google atau email",
    gsStep1Span:
      "Hanya identitas sinkron – tidak membuka brankas.",
    gsStep2Strong: "Buat kata sandi utama kuat",
    gsStep2Span:
      "Minimal 10 karakter. Lalu unduh kode pemulihan dan simpan di tempat yang aman.",
    gsStep3Strong: "Tambahkan Face ID atau Touch ID (opsional)",
    gsStep3Span:
      "Kapan saja di Pengaturan, tambahkan passkey di setiap perangkat untuk membuka kunci dengan sekali ketuk. Aplikasi autentikator adalah tambahan opsional.",
    gsStep4Strong: "Tambah baris seperti lembar",
    gsStep4Span:
      "Situs, kata sandi, kategori – simpan dan sinkronkan saat siap.",
    faqTitle: "Pertanyaan umum",
    faqDesc:
      "Jawaban singkat tentang kepercayaan, pemakaian harian, passkey, cadangan, harga, dan kontak.",
    faqZk_sum: "Apakah kata sandi saya disimpan di server Anda?",
    faqZk_html:
      "Tidak. Kata sandi utama tidak pernah meninggalkan perangkat. Entri dienkripsi di perangkat dengan AES-256-GCM sebelum sinkron opsional, sehingga server kami hanya menyimpan ciphertext yang tidak dapat kami baca. Masuk Google atau email hanya mengidentifikasi akun – tidak membuka brankas. Jika Anda kehilangan kata sandi utama dan opsi pemulihan, kami tidak dapat memulihkan data karena kami tidak pernah memegang kuncinya.",
    faq1_sum: "Bagaimana My Password Vault melindungi data saya?",
    faq1_html:
      "Entri Anda dienkripsi di perangkat sebelum disinkronkan, sehingga server menyimpan teks terenkripsi alih-alih kata sandi yang terbaca, dan kata sandi utama Anda tidak dikirim ke kami. Masuk dengan Google atau email hanya untuk mengaitkan brankas terenkripsi ke akun Anda. Tidak ada perangkat lunak yang dapat menjamin keamanan sempurna, jadi kata sandi utama yang kuat dan kebiasaan perangkat yang baik tetap penting di sisi Anda.",
    faq2_sum: "Apakah mudah dipakai tiap hari?",
    faq2_html:
      "Masuk dengan Google atau email, buat kata sandi utama, dan unduh kode pemulihan. Kapan saja, tambahkan Face ID, Touch ID, atau PIN perangkat di Pengaturan agar sehari-hari Anda bisa membuka kunci tanpa mengetik.",
    faq3_sum: "Apa itu passkey dan bagaimana cara masuk?",
    faq3_html:
      "Passkey memakai chip aman di perangkat untuk membuktikan bahwa itu Anda. Hanya kunci publik yang disimpan di server. Untuk membuka kunci, setujui dengan biometrik atau PIN, lalu perangkat menandatangani challenge. Passkey bersifat opsional: tambahkan satu untuk setiap perangkat di Pengaturan → Keamanan.",
    faq4_sum: "Apa itu aplikasi autentikator?",
    faq4_html:
      "Ini opsional. Aktifkan di Pengaturan → Keamanan. Setelah aktif, membuka kunci dengan kata sandi utama juga meminta kode 6 digit dari aplikasi autentikator. Jika aplikasi hilang, gunakan kode pemulihan di layar kunci untuk membuka brankas dan mengatur kata sandi utama baru.",
    faq5_sum: "Gratis?",
    faq5_html:
      "Hingga 25 entri gratis. Pembayaran sekali 19,99 USD membuka entri tak terbatas di akun Anda, tanpa langganan. Lihat <a href=\"./pricing.html\">Paket & harga</a>.",
    faq6_sum: "Lupa kata sandi utama?",
    faq6_html:
      "Gunakan kode pemulihan. Anda mengunduhnya saat membuat brankas, lalu dapat mengunduh atau menggantinya di Pengaturan → Cadangan. Di layar kunci, kode ini membuka brankas dan memungkinkan Anda membuat kata sandi utama baru. Tanpa kata sandi utama, kode pemulihan, atau passkey, tidak seorang pun (termasuk kami) dapat membuka brankas. Cadangan luring dibuka dengan kata sandi utama atau kode pemulihan yang berlaku saat dibuat.",
    faq7_sum: "Cadangan luring?",
    faq7_html:
      "Ya. Setelah membuka kunci, buka Pengaturan → berkas JSON luring (lanjutan). Simpan di tempat aman. Berkas dibuka dengan kata sandi utama atau kode pemulihan yang berlaku saat dibuat.",
    faq8_sum: "Siapa dihubungi?",
    faq8_html:
      'Email\n              <a href="mailto:contact@skyface.com">contact@skyface.com</a>\n              untuk pertanyaan atau laporan.',
    faq9_sum: "Sinkronkan app iOS dengan brankas web?",
    faq9_html:
      "Sinkron cloud terikat ke <strong>akun masuk</strong>, bukan perangkat. Di iOS, jika memakai <strong>Sign in with Apple</strong> dan ingin brankas yang sama dengan web, pilih <strong>Bagikan Email Saya</strong>–<strong>bukan Sembunyikan Email Saya</strong>. Sembunyikan membuat alamat relay dan <strong>akun terpisah</strong> yang tidak cocok dengan brankas web via Google atau email biasa Anda. Paling mudah jika sudah pakai web: ketuk <strong>Lanjutkan dengan Google</strong> di iOS dengan <strong>email yang sama</strong>. Jika lebih suka Apple, pilih Bagikan Email. Sudah pilih Sembunyikan? Nonaktifkan My Password Vault di Pengaturan → Apple ID → iCloud → Sembunyikan Email (atau appleid.apple.com), keluar, lalu masuk lagi.",
    ctaReadyTitle: "Siap ketika Anda siap",
    ctaReadyLead:
      "Lebih sedikit klik dan tab – keyakinan kredensial tetap dalam enkripsi yang Anda pegang.",
    landingPriceTitle: "Batas jelas, satu kali upgrade",
    landingPriceSubtitle:
      "Mulai gratis dengan batas entri yang longgar, lalu buka kata sandi tanpa batas dengan satu pembayaran – tanpa langganan.",
    landingTierFree: "Gratis",
    landingFreeForever: "Tanpa biaya bulanan",
    landingFreeDesc: "Untuk pemakaian pribadi dan mencoba produk dengan fitur keamanan lengkap.",
    landingFreeF1: "Hingga 25 entri kata sandi",
    landingFreeF2: "Enkripsi AES-GCM-256 lokal + 2FA TOTP",
    landingFreeF3: "Sinkron terenkripsi ke akun Anda (hanya ciphertext di database)",
    landingFreeF4: "Cadangan & pemulihan JSON offline",
    landingFreeF5: "Tersinkron dan berfungsi di setiap perangkat tempat Anda masuk",
    landingFreeFootnote:
      "Saat mencapai 25 entri, menambah baris baru dijeda sampai Anda upgrade atau menghapus entri.",
    landingTierPaid: "PRO",
    landingMostPopular: "Paling populer",
    landingPaidOnce: "Sekali bayar 19,99 USD – tanpa langganan",
    landingPaidDesc: "Buka entri kata sandi tanpa batas di akun ini selamanya.",
    landingPaidF1: "Entri kata sandi tanpa batas",
    landingPaidF2: "Semua fitur Gratis, plus:",
    landingPaidF3: "Bayar sekali – tanpa langganan",
    landingPaidF4: "Lisensi permanen di akun ini",
    landingCtaBuy: "Lanjut ke checkout aman",
    landingSignInHint:
      "Kami hanya memakai akun Google untuk menautkan lisensi dan brankas terenkripsi.",
    footerPrivacy: "Kebijakan privasi",
    footerTerms: "Ketentuan Penggunaan",
    footerCopy: "©{{year}} Skyface, LLC. All rights reserved.",
  },
};
