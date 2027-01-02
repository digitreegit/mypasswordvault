/** English legal copy – source of truth for structure and links. */
export default {
  metaTitlePrivacy: "Privacy Policy – My Password Vault",
  metaDescriptionPrivacy:
    "Privacy Policy for My Password Vault by Skyface, LLC – local-first encryption, ciphertext-only sync, and what we never store.",
  metaTitleTerms: "Terms of Use – My Password Vault",
  metaDescriptionTerms:
    "Terms of Use for My Password Vault by Skyface, LLC – accounts, purchases, acceptable use, and liability.",
  legalPrivacyEyebrow: "Privacy policy",
  legalPrivacyTitle: "My Password Vault Privacy Policy",
  legalPrivacyIntro_html:
    'Applies to <strong>My Password Vault</strong> (the “Product”), including its web application and companion clients distributed by <strong>Skyface, LLC</strong> (“we,” “us,” “our”).',
  legalPrivacyBody_html: `<h2>Summary</h2>
        <p>
          My Password Vault is built as <strong>a local‑first vault</strong>: your entries are encrypted on your device before
          they ever leave your control. Optional cloud sync stores <strong>ciphertext only</strong> tied to your sign‑in–we
          intentionally design the system so that <strong>we cannot read your decrypted passwords</strong>.
        </p>
        <p>
          This Policy explains what categories of information exist, where they live, what we rely on partners for, and limits
          of our responsibility so you know what we stand behind–and what stays with you by design or by law.
        </p>

        <h2>1. Data we touch (and purpose)</h2>
        <ul>
          <li>
            <strong>Account &amp; sign‑in:</strong> When you create an account (email and password and/or Google or Apple sign‑in), we process identifiers such as your user ID, email address, and sign‑in method metadata needed to
            authenticate you and operate your account.
          </li>
          <li>
            <strong>Encrypted vault payloads:</strong> When you use cloud sync, we store encrypted vault blobs and coarse metadata
            needed to reconcile versions (for example timestamps and entry counts)–not plaintext passwords or TOTP secrets.
          </li>
          <li>
            <strong>License &amp; purchase records:</strong> If you buy the permanent PRO upgrade, our systems store license status, purchase date, platform (web, iOS, or Android), a purchase reference (Stripe Checkout session, App Store transaction, or Google Play order), and the purchase amount where available, tied to your account email. <strong>Stripe</strong> processes card payments on the web, and <strong>Apple</strong> and <strong>Google</strong> process purchases made in the mobile apps; we do not receive or store full payment card numbers.
          </li>
          <li>
            <strong>Country &amp; platform:</strong> At first sign‑in we store the platform you used (web, iOS, or Android) and a country code estimated from your device or browser language settings, not from GPS. For web and Google Play purchases we also store the country code the payment provider reports. We use these for overall statistics.
          </li>
          <li>
            <strong>Transactional email:</strong> If you use email sign‑in or password reset, our email provider delivers messages
            to the address you supply (for example verification or reset links).
          </li>
          <li>
            <strong>Operational &amp; support:</strong> If you email us at
            <a href="mailto:contact@skyface.com">contact@skyface.com</a>, we process the contents of messages to reply and improve the Product.
          </li>
          <li>
            <strong>Technical logs:</strong> Our own server, and our hosting, content delivery, and payment providers, may keep standard logs (IPs, timestamps, error logs) typical of web applications.
          </li>
        </ul>

        <h2>2. What stays on your device &amp; what we deliberately do not have</h2>
        <p>
          The Product derives encryption keys from your master password locally. <strong>We do not collect, store, or receive your
          master password in plaintext.</strong> We also do not receive decryption keys usable to read vault entries stored on-device.
        </p>
        <p>
          Protected fields–including entry passwords and TOTP secrets–are encrypted on your hardware using protocols such as
          <strong>AES‑GCM‑256</strong> with PBKDF2‑SHA‑256‑based derivation on the client. When you use sync,
          <strong>the server mirrors ciphertext</strong>; without your secrets, it cannot meaningfully decrypt your vault.
        </p>

        <h2>3. Third‑party services</h2>
        <ul>
          <li>
            <strong>Sign‑in, sync &amp; database (our server at InMotion Hosting):</strong> Account sign‑in, encrypted vault records, and license metadata are handled on a server we operate ourselves, rented from InMotion Hosting. It runs the open‑source Supabase software, which we host ourselves instead of using Supabase’s cloud service.
          </li>
          <li>
            <strong>Google:</strong> If you choose Google sign‑in or buy through Google Play, Google’s privacy terms apply. With Google sign‑in, we receive your email address and basic profile details such as your name.
          </li>
          <li>
            <strong>Apple:</strong> If you use Sign in with Apple in the iOS app or buy through the App Store, Apple’s privacy terms apply. With Sign in with Apple, we receive your email address, or a private relay address if you choose Hide My Email, and your name if you share it.
          </li>
          <li>
            <strong>Payments on the web (Stripe):</strong> Checkout and payment processing for the one‑time PRO purchase on the web; Stripe’s privacy policy and terms apply to payment data they handle.
          </li>
          <li>
            <strong>Email (Resend):</strong> Delivery of transactional messages such as sign‑in and password‑reset email.
          </li>
          <li>
            <strong>Website &amp; web app delivery (Cloudflare):</strong> Cloudflare hosts and delivers our website and web app files and provides DNS.
          </li>
          <li>
            <strong>Database backups (Cloudflare R2):</strong> We back up the database daily. Each backup is encrypted on our server before upload, with a key Cloudflare does not have, and is deleted automatically after about 30 days.
          </li>
        </ul>
        <p>These vendors process limited data as processors or sub‑processors to operate the Product; their terms also apply.</p>

        <h2>4. Analytics, ads, selling data</h2>
        <p>
          We <strong>do not sell personal information</strong> and we do <strong>not</strong> run third‑party advertising inside the vault experience.
          We do not knowingly buy/sell credential lists–your passwords are yours.
        </p>
        <p>
          We use <strong>Cloudflare Web Analytics</strong> on our website and web app to see page views, referring sites, countries, and loading performance. It does not use cookies, and it does not receive your vault contents.
        </p>

        <h2>5. Backups &amp; exports</h2>
        <p>
          Optional backups you create locally (offline JSON exports) are controlled by you. If you attach them to mail or clouds,
          you choose that risk profile; we cannot secure copies you voluntarily copy elsewhere.
        </p>

        <h2>6. Retention &amp; account deletion</h2>
        <p>
          We retain account, ciphertext, and license records while your account stays active, unless we must keep limited records
          where law requires (for example fraud prevention). Payment partners may retain billing records under their own policies.
        </p>
        <p>
          You can permanently delete your account from <strong>Settings → Account → Delete account</strong> in the Product. That
          removes your encrypted cloud backup, license record on our systems, and your sign‑in account. Local vault data on your
          device is cleared as part of that flow on the device where you confirm deletion. If you cannot complete in‑app deletion,
          contact <a href="mailto:contact@skyface.com">contact@skyface.com</a> and we will assist where reasonably possible.
        </p>
        <p>
          After deletion, a copy of your account data and encrypted vault can remain in our encrypted database backups until those backups expire, about 30 days later.
        </p>

        <h2>7. Your privacy rights</h2>
        <p>
          Depending on where you live, you may have rights to access, correct, delete, or restrict certain processing of personal
          information. Because we cannot decrypt your vault, we can only help with account‑level data we actually hold (for example
          email, license status, encrypted blobs). Submit requests to
          <a href="mailto:contact@skyface.com">contact@skyface.com</a>; we may need to verify your identity.
        </p>

        <h2>8. Children’s privacy</h2>
        <p>The Product is <strong>not directed to children under 13</strong> (or minors under locally applicable thresholds). We do not knowingly collect children's personal information.</p>

        <h2>9. Security &amp; your responsibilities</h2>
        <p>
          Security is layered: cryptography in the browser, TLS in transit (when you use HTTPS), and access controls enforced by databases.
          <strong>No system is perfect.</strong>
        </p>
        <p>
          Your responsibilities include choosing a strong master password, guarding devices, safeguarding exports, verifying authenticator apps after loss, and phishing awareness.
          <strong>Mis‑configuration, malware, phishing, reused passwords, losing your authenticator or recovery code,</strong>
          or <strong>using HTTP sites</strong> can defeat good designs–those risks lie outside our control once data leaves protections we provide by default.
        </p>

        <h2>10. What Skyface warrants &amp; what we disclaim (short form)</h2>
        <p><strong>We commit to honesty and industry‑standard safeguards</strong>, including designing the Product around client‑side encryption and minimal server knowledge.</p>
        <ul>
          <li>
            We <strong>do not warrant</strong> uninterrupted or error‑free availability, or immunity from undisclosed vulnerabilities in browsers, OSes, cryptography libraries, providers, or your own misuse.
          </li>
          <li>
            <strong>To the maximum extent permitted by law,</strong> we disclaim liability for indirect, incidental, special, consequential, or punitive damages, and for losses arising solely from unauthorized access after your credentials/export files are compromised on your devices.
          </li>
          <li>
            <strong>Jurisdiction carve‑outs:</strong> Some regions do not allow certain disclaimers; where prohibited, limits apply only to extent allowed.
          </li>
        </ul>
        <p>See our <a href="./terms.html">Terms of Use</a> for additional warranty and liability limits.</p>

        <h2>11. International users</h2>
        <p>
          Servers and processors may reside in the United States or other jurisdictions. By using cloud features you acknowledge cross‑border transfer where necessary to operate the Product under standard contractual safeguards offered by processors.
        </p>

        <h2>12. Changes</h2>
        <p>
          We may update this Privacy Policy materially; we post updates here with a revised “Last updated” date.
          Continuing to use the Product after changes means acceptance of the revised policy where allowed by law.
        </p>

        <h2>13. Contact</h2>
        <p>
          Questions about privacy or exercising rights:<br />
          Email <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
          Website <a href="https://skyface.com/">https://skyface.com/</a>
        </p>`,
  legalPrivacyUpdated: "<em>Last updated: December 24, 2026</em>",
  legalTermsEyebrow: "Legal",
  legalTermsTitle: "Terms of Use",
  legalTermsIntro_html:
    'These Terms of Use (“Terms”) govern your access to <strong>My Password Vault</strong> (the “Product”), including this website, the web application, cloud sync, and purchases, and your relationship with <strong>Skyface, LLC</strong> (“we,” “us,” “our”). App store or other distribution channels may impose additional terms where applicable.',
  legalTermsBody_html: `<h2>1. Agreement &amp; privacy</h2>
          <p>
            By creating an account, signing in, or using the Product, you agree to these Terms and our
            <a href="./privacy.html">Privacy Policy</a>, which describes how we handle information. If you do not agree, do not use
            the Product.
          </p>
          <h2>2. Not professional advice</h2>
          <p>
            Materials about the Product describe security concepts in general terms. They are <strong>not legal, financial, or
            compliance advice</strong>. <strong>You</strong> are responsible for how you use the Product–including keeping your
            master password, passkey, and recovery materials secure–and for deciding whether the Product meets your personal or
            organizational needs and any regulatory obligations that apply to you. <strong>We</strong> (Skyface, LLC) select,
            contract with, and remain responsible for the third‑party infrastructure we use to operate the Product (including
            authentication, cloud sync, payments, and hosting), subject to the limitations in these Terms.
          </p>
          <h2>3. Eligibility &amp; accounts</h2>
          <p>
            You must be at least <strong>13 years old</strong> (or the minimum age required where you live) to use the Product.
            You are responsible for activity under your account, keeping your sign‑in credentials confidential, and maintaining a
            strong master password. Notify us promptly at
            <a href="mailto:contact@skyface.com">contact@skyface.com</a> if you suspect unauthorized access.
          </p>
          <h2>4. Plans, payments &amp; refunds</h2>
          <p>
            The free plan includes a limited number of password entries. A <strong>one‑time</strong> paid upgrade unlocks
            unlimited entries on your account; pricing is shown in the Product (currently <strong>$19.99 USD</strong> unless we
            change it on the pricing page). Payments on the web are processed by <strong>Stripe</strong>. Purchases in the mobile apps are processed by <strong>Apple</strong> (App Store) or <strong>Google</strong> (Google Play) under their own terms, and the price shown in the store applies. We do not store full card numbers.
            Purchases are generally <strong>non‑subscription</strong> and final except where required by law or where we approve a
            refund at our discretion. Refund requests for web and Google Play purchases may be sent to <a href="mailto:contact@skyface.com">contact@skyface.com</a>. App Store refunds are handled by Apple and must be requested at <a href="https://reportaproblem.apple.com/">reportaproblem.apple.com</a>.
          </p>
          <h2>5. Acceptable use</h2>
          <p>
            You agree to use the Product only for lawful personal or internal business password management. You may not misuse the
            Product or infrastructure–including attempting unauthorized access, interfering with other users, scraping, reverse
            engineering the service to bypass security, or using the Product to violate applicable law. We may suspend or terminate
            access where reasonably necessary to protect users or systems.
          </p>
          <h2>6. Your data &amp; security responsibilities</h2>
          <p>
            The Product is designed as a <strong>local‑first encrypted vault</strong>. We cannot recover your master password or
            decrypt your entries without it or your recovery code. You are responsible for device security, backups you create, and any exports you store
            outside the Product. See the <a href="./privacy.html">Privacy Policy</a> for details on encryption and cloud sync.
          </p>
          <h2>7. Account deletion</h2>
          <p>
            You may permanently delete your account from <strong>Settings → Account → Delete account</strong>, which removes your
            cloud backup, license record, and sign‑in account as described in the Privacy Policy. Local data on your device is
            cleared in that flow on the device where you confirm deletion.
          </p>
          <h2>8. Service availability &amp; changes</h2>
          <p>
            We may change, suspend, or discontinue parts of the Product or this website at any time. We do not guarantee
            uninterrupted availability or error‑free operation. Features, entry limits, and pricing may change; we will post material
            pricing changes on the pricing page where practical.
          </p>
          <h2>9. Intellectual property</h2>
          <p>
            Branding, text, and visual assets for the Product and this site are owned by Skyface, LLC or its licensors unless
            otherwise noted. You may not copy or redistribute them for commercial purposes without permission. Your vault contents
            remain yours.
          </p>
          <h2>10. Disclaimer of warranties</h2>
          <p>
            The site and Product are provided <strong>“as is”</strong> to the maximum extent permitted by law. We disclaim implied
            warranties of merchantability, fitness for a particular purpose, and non‑infringement where allowed.
          </p>
          <h2>11. Limitation of liability</h2>
          <p>
            To the maximum extent permitted by law, Skyface, LLC will not be liable for indirect, incidental, special,
            consequential, or punitive damages, or for loss of profits, data, or goodwill arising from your use of the site or
            Product, including loss of access to your vault if you lose your master password, recovery code, or device backups.
          </p>
          <h2>12. Changes to these Terms</h2>
          <p>
            We may update these Terms from time to time. The “Last updated” date at the bottom of this page will change when we
            do. Continued use of the Product after changes constitutes acceptance of the revised Terms where permitted by law.
          </p>
          <h2>13. Contact</h2>
          <p>
            Questions about these Terms:<br />
            Email <a href="mailto:contact@skyface.com">contact@skyface.com</a><br />
            Website <a href="https://skyface.com/">https://skyface.com/</a>
          </p>`,
  legalTermsUpdated: "<em>Last updated: December 24, 2026</em>",
};
