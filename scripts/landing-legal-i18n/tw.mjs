/** Traditional Chinese legal copy. */
export default {
  metaTitlePrivacy: "隱私政策 – My Password Vault",
  metaDescriptionPrivacy: "Skyface, LLC 的 My Password Vault 隱私政策 – 本機優先加密、僅密文同步與我們從不儲存的內容。",
  metaTitleTerms: "使用條款 – My Password Vault",
  metaDescriptionTerms: "Skyface, LLC 的 My Password Vault 使用條款 – 帳戶、購買、可接受使用與責任。",
  legalPrivacyEyebrow: "隱私政策",
  legalPrivacyTitle: "My Password Vault 隱私政策",
  legalPrivacyIntro_html: "適用於 <strong>Skyface, LLC</strong>（「我們」）發布的 <strong>My Password Vault</strong>（「產品」），包括其 Web 應用及相關用戶端。",
  legalPrivacyBody_html: `<h2>摘要</h2>
        <p>My Password Vault 採用<strong>本機優先保險庫</strong>設計：條目在離開您的裝置之前即在本機加密。可選雲同步僅儲存與登入帳戶關聯的<strong>密文</strong>–我們有意設計系統，使<strong>我們無法讀取您解密後的密碼</strong>。</p>
        <p>本政策說明資訊類別、儲存位置、合作夥伴依賴及責任範圍，以便您了解我們承諾的內容，以及按設計或法律仍由您承擔的部分。</p>
        <h2>1. 我們處理的資料及目的</h2>
        <ul>
          <li><strong>帳戶與登入：</strong>建立帳戶（電子郵件密碼及/或透過 Google 或 Apple 登入）時，我們處理使用者 ID、電子郵件、登入方式中繼資料等，用於身分驗證與帳戶營運。</li>
          <li><strong>加密保險庫資料：</strong>使用雲同步時，我們儲存加密保險庫塊及協調版本所需的中繼資料（如時間戳記、條目數），不儲存明文密碼或 TOTP 金鑰。</li>
          <li><strong>授權與購買記錄：</strong>購買永久 PRO 升級時，我們儲存授權狀態、購買日期、平台（網頁、iOS 或 Android）、購買憑據（Stripe Checkout 工作階段、App Store 交易或 Google Play 訂單）以及可取得的購買金額，並與帳戶電子郵件關聯。網頁端的卡片付款由 <strong>Stripe</strong> 處理，行動應用程式內的購買由 <strong>Apple</strong> 和 <strong>Google</strong> 處理；我們不接收或儲存完整卡號。</li>
          <li><strong>國家/地區與平台：</strong>首次登入時，我們會儲存您使用的平台（網頁、iOS 或 Android），以及根據裝置或瀏覽器語言設定（而非 GPS）推測的國家/地區代碼。對於網頁和 Google Play 購買，我們也會儲存支付服務商提供的國家/地區代碼。這些資訊用於整體統計。</li>
          <li><strong>交易型郵件：</strong>使用電子郵件登入或密碼重設時，郵件服務商向您提供的地址傳送驗證或重設連結等訊息。</li>
          <li><strong>營運與支援：</strong>若您寄信至 <a href="mailto:contact@skyface.com">contact@skyface.com</a>，我們處理郵件內容以回覆並改進產品。</li>
          <li><strong>技術日誌：</strong>我們自行營運的伺服器，以及託管、內容傳遞和支付服務商，可能保留 IP、時間戳記、錯誤日誌等常見日誌。</li>
        </ul>
        <h2>2. 留在您裝置上的資料及我們刻意不持有的內容</h2>
        <p>產品在本機從主密碼派生加密金鑰。<strong>我們不以明文收集、儲存或接收您的主密碼。</strong>我們也不接收可用於讀取裝置上保險庫條目的解密金鑰。</p>
        <p>受保護欄位（含條目密碼與 TOTP 金鑰）在用戶端使用 PBKDF2-SHA-256 派生及 <strong>AES-GCM-256</strong> 等在您的硬體上加密。同步時<strong>伺服器僅鏡像密文</strong>；沒有您的金鑰，伺服器無法有意義地解密保險庫。</p>
        <h2>3. 第三方服務</h2>
        <ul>
          <li><strong>登入、同步與資料庫（我們位於 InMotion Hosting 的伺服器）：</strong>帳戶登入、加密保險庫記錄及授權中繼資料均在我們自行營運的伺服器上處理，該伺服器租自 InMotion Hosting。伺服器執行由我們自行託管的開源 Supabase 軟體，而非使用 Supabase 的雲端服務。</li>
          <li><strong>Google：</strong>若選擇 Google 登入或透過 Google Play 購買，適用 Google 隱私條款。使用 Google 登入時，我們會收到您的電子郵件地址和姓名等基本資料。</li>
          <li><strong>Apple：</strong>若在 iOS App 中使用「使用 Apple 登入」或透過 App Store 購買，適用 Apple 隱私條款。使用 Apple 登入時，我們會收到您的電子郵件地址（若選擇隱藏我的電子郵件，則為私人轉寄地址），以及您選擇分享的姓名。</li>
          <li><strong>網頁付款（Stripe）：</strong>網頁端一次性 PRO 購買的結帳與支付處理；Stripe 隱私政策適用於其處理的支付資料。</li>
          <li><strong>郵件（Resend）：</strong>傳送登入、密碼重設等交易型郵件。</li>
          <li><strong>網站與網頁應用程式交付（Cloudflare）：</strong>Cloudflare 託管並傳遞我們的網站和網頁應用程式檔案，並提供 DNS。</li>
          <li><strong>資料庫備份（Cloudflare R2）：</strong>我們每天備份資料庫。每份備份在上傳前先在我們的伺服器上加密，Cloudflare 不持有該金鑰；備份約 30 天後自動刪除。</li>
        </ul>
        <p>上述供應商作為處理者或子處理者處理有限資料以營運產品；其條款亦適用。</p>
        <h2>4. 分析、廣告與出售資料</h2>
        <p>我們<strong>不出售個人資訊</strong>，且<strong>不在</strong>保險庫體驗中投放第三方廣告。我們亦不會故意買賣憑證列表–您的密碼屬於您。</p>
        <p>我們在網站和網頁應用程式中使用 <strong>Cloudflare Web Analytics</strong> 了解頁面瀏覽量、來源網站、國家/地區和載入效能。它不使用 Cookie，也不會接收您的保險庫內容。</p>
        <h2>5. 備份與匯出</h2>
        <p>您在本機建立的可選備份（離線 JSON 匯出）由您控制。若將其附加至郵件或雲端硬碟，風險由您選擇；我們無法保護您自願複製到別處的副本。</p>
        <h2>6. 保留與帳戶刪除</h2>
        <p>帳戶活躍期間，我們保留帳戶、密文及授權記錄，除非法律要求有限保留（如反詐欺）。支付合作夥伴可能按自身政策保留帳單記錄。</p>
        <p>您可在產品內 <strong>設定 → 帳戶 → 刪除帳戶</strong> 永久刪除帳戶，這將移除加密雲備份、我們系統中的授權記錄及登入帳戶。在您確認刪除的裝置上，本機保險庫資料亦會在該流程中清除。若無法完成應用內刪除，請聯絡 <a href="mailto:contact@skyface.com">contact@skyface.com</a>，我們將在合理範圍內協助。</p>
        <p>刪除後，您的帳戶資料和加密保險庫的副本可能仍保留在我們的加密資料庫備份中，直至備份約 30 天後到期。</p>
        <h2>7. 您的隱私權利</h2>
        <p>根據所在地區，您可能享有存取、更正、刪除或限制處理等權利。因我們無法解密您的保險庫，僅能協助處理我們實際持有的帳戶級資料（如電子郵件、授權狀態、加密塊）。請向 <a href="mailto:contact@skyface.com">contact@skyface.com</a> 提交請求；我們可能需要驗證身分。</p>
        <h2>8. 兒童隱私</h2>
        <p>產品<strong>不面向 13 歲以下兒童</strong>（或當地適用的更低年齡門檻）。我們不會有意收集兒童個人資訊。</p>
        <h2>9. 安全與您的責任</h2>
        <p>安全分層：瀏覽器密碼學、HTTPS 傳輸 TLS、資料庫存取控制。<strong>沒有系統是完美的。</strong></p>
        <p>您的責任包括選擇強主密碼、保護裝置、妥善保管匯出檔案、遺失後驗證認證器、防範釣魚等。<strong>錯誤設定、惡意軟體、釣魚、密碼複用、遺失認證器或復原代碼</strong>或<strong>使用 HTTP 網站</strong>可能破壞良好設計–資料離開我們預設保護後，這些風險超出我們控制。</p>
        <h2>10. Skyface 的保證與免責（摘要）</h2>
        <p><strong>我們承諾誠實與業界標準防護</strong>，包括圍繞用戶端加密與最小伺服器知悉進行設計。</p>
        <ul>
          <li>我們<strong>不保證</strong>不間斷或無錯誤可用性，亦不保證免疫瀏覽器、作業系統、密碼庫、供應商或誤用導致的未公開漏洞。</li>
          <li><strong>在法律允許的最大範圍內，</strong>我們免責間接、附帶、特殊、後果性或懲罰性損害，以及憑證/匯出檔案在您的裝置上被攻破後的未經授權存取所致損失。</li>
          <li><strong>司法例外：</strong>部分地區不允許某些免責；禁止處僅於允許範圍內適用。</li>
        </ul>
        <p>另見<a href="./terms.html">使用條款</a>中的額外保證與責任限制。</p>
        <h2>11. 國際使用者</h2>
        <p>伺服器與處理者可能位於美國或其他司法管轄區。使用雲功能即表示您承認在處理器提供的標準契約保障下，為營運產品可能進行跨境傳輸。</p>
        <h2>12. 變更</h2>
        <p>我們可能實質性更新本隱私政策，並在此發布修訂後的「最後更新」日期。變更後繼續使用產品，在法律允許範圍內視為接受修訂政策。</p>
        <h2>13. 聯絡</h2>
        <p>隱私或權利行使相關問題：<br />電子郵件 <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />網站 <a href="https://skyface.com/">https://skyface.com/</a></p>`,
  legalPrivacyUpdated: "<em>最後更新：2026 年 12 月 24 日</em>",
  legalTermsEyebrow: "法律",
  legalTermsTitle: "使用條款",
  legalTermsIntro_html: "本使用條款（「條款」）規範您對 <strong>My Password Vault</strong>（「產品」）的存取，包括本網站、Web 應用、雲同步及購買，以及您與 <strong>Skyface, LLC</strong>（「我們」）的關係。應用商店等散布管道可能另有附加條款。",
  legalTermsBody_html: `<h2>1. 同意與隱私</h2>
          <p>建立帳戶、登入或使用產品，即表示您同意本條款及說明資訊處理方式的<a href="./privacy.html">隱私政策</a>。若不同意，請勿使用產品。</p>
          <h2>2. 非專業建議</h2>
          <p>產品相關材料以一般性術語描述安全概念，<strong>不構成法律、財務或合規建議</strong>。<strong>您</strong>須對如何使用產品（包括保護主密碼、通行金鑰與恢復材料）及判斷產品是否滿足您個人或組織的需要與適用的監管要求負責。<strong>我們</strong>（Skyface, LLC）甄選、簽約並負責營運產品所使用的第三方基礎設施（含身分驗證、雲同步、支付與託管），但受本條款所載限制約束。</p>
          <h2>3. 資格與帳戶</h2>
          <p>您須至少<strong>滿 13 歲</strong>（或當地要求的最低年齡）方可使用產品。您須對帳戶下活動、登入憑證保密及維護強主密碼負責。若懷疑未經授權存取，請立即聯絡 <a href="mailto:contact@skyface.com">contact@skyface.com</a>。</p>
          <h2>4. 方案、支付與退款</h2>
          <p>免費方案含有限密碼條目數。<strong>一次性</strong>付費升級可在該帳戶解鎖無限條目；價格於產品中顯示（除非定價頁變更，目前為 <strong>19.99 美元</strong>）。網頁端付款由 <strong>Stripe</strong> 處理。行動應用程式內購買由 <strong>Apple</strong>（App Store）或 <strong>Google</strong>（Google Play）依其各自條款處理，並以商店顯示的價格為準。我們不儲存完整卡號。購買一般為<strong>非訂閱</strong>且為最終決定，除法律要求或我們酌情批准退款外。網頁端與 Google Play 購買的退款請求可寄至 <a href="mailto:contact@skyface.com">contact@skyface.com</a>。App Store 購買的退款由 Apple 處理，須在 <a href="https://reportaproblem.apple.com/">reportaproblem.apple.com</a> 申請。</p>
          <h2>5. 可接受使用</h2>
          <p>您同意僅將產品用於合法的個人或內部業務密碼管理。不得濫用產品或基礎設施–包括試圖未經授權存取、干擾其他使用者、抓取、為繞過安全而逆向工程服務，或利用產品違法。我們可在合理必要時暫停或終止存取。</p>
          <h2>6. 您的資料與安全責任</h2>
          <p>產品設計為<strong>本機優先加密保險庫</strong>。無主密碼或復原代碼我們無法恢復或解密條目。您須負責裝置安全、所建立備份及儲存在產品外的匯出。加密與雲同步詳見<a href="./privacy.html">隱私政策</a>。</p>
          <h2>7. 帳戶刪除</h2>
          <p>您可在 <strong>設定 → 帳戶 → 刪除帳戶</strong> 永久刪除帳戶，按隱私政策移除雲備份、授權記錄及登入帳戶。在您確認刪除的裝置上，本機資料亦在該流程中清除。</p>
          <h2>8. 服務可用性與變更</h2>
          <p>我們可隨時變更、暫停或停止產品或本網站的部分功能。不保證不間斷可用或無錯誤執行。功能、條目限制及價格可能變更；重大價格變更將在可行時發布於定價頁。</p>
          <h2>9. 智慧財產權</h2>
          <p>產品及本網站的品牌、文字與視覺資產，除另有說明外歸 Skyface, LLC 或其授權方所有。未經授權不得為商業目的複製或再散布。保險庫內容仍歸您所有。</p>
          <h2>10. 免責宣告</h2>
          <p>網站與產品按<strong>「現狀」</strong>在法律允許的最大範圍內提供。我們在允許範圍內否認適銷性、特定用途適用性及不侵權的默示保證。</p>
          <h2>11. 責任限制</h2>
          <p>在法律允許的最大範圍內，Skyface, LLC 不對間接、附帶、特殊、後果性或懲罰性損害，或因使用網站或產品導致的利潤、資料或商譽損失負責，包括因遺失主密碼或裝置備份而無法存取保險庫。</p>
          <h2>12. 條款變更</h2>
          <p>我們可能不時更新本條款；更新時本頁底部「最後更新」日期將變更。變更後繼續使用產品，在法律允許範圍內視為接受修訂條款。</p>
          <h2>13. 聯絡</h2>
          <p>有關本條款的問題：<br />電子郵件 <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />網站 <a href="https://skyface.com/">https://skyface.com/</a></p>`,
  legalTermsUpdated: "<em>最後更新：2026 年 12 月 24 日</em>",
};
