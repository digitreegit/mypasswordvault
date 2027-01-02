/**
 * Builds public/faq.html, public/pricing.html, public/privacy.html, and public/terms.html.
 * Run from repo root: node scripts/assemble-landing-pages.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildFaqPageSchemaScript, buildLandingHead } from "./landing-seo.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const pub = join(root, "public");

function head(title, desc, canonicalPath = "/", extraHead = "") {
  return buildLandingHead({ title, description: desc, canonicalPath, extraHead });
}

const bodyTop = (page, navInner) => `  <body data-landing-page="${page}">
    <div id="file-protocol-banner" class="file-protocol-banner" role="alert">
      <strong style="display: block; margin-bottom: 0.35rem">Opened as a local file (file://)</strong>
      Absolute paths like <code>/app/</code> do not work from disk. Run
      <code>npm run dev</code> in this project folder, then use
      <a href="http://127.0.0.1:5173/">http://127.0.0.1:5173/</a>
      – <strong>Sign In</strong> links below switch to the dev server while this page stays on
      <code>file://</code>.
    </div>
    <script>
      (function () {
        if (location.protocol !== "file:") return;
        document.documentElement.classList.add("file-protocol-landing");
        var b = document.getElementById("file-protocol-banner");
        if (b) b.classList.add("is-visible");
        document.querySelectorAll('a[href^="/app/"]').forEach(function (a) {
          var href = a.getAttribute("href") || "";
          a.setAttribute("href", "http://127.0.0.1:5173" + href);
        });
      })();
    </script>
    <div class="bg-grid" aria-hidden="true"></div>
    <div class="orb" aria-hidden="true"></div>
    <div class="orb orb2" aria-hidden="true"></div>

    <div class="landing-header-band">
      <div class="landing-header-band-inner">
        <header class="landing-header-main">
        <a class="logo" href="./index.html" data-logo-landing-aria aria-label="My Password Vault home">
          <img class="logo-img" src="./images/brand/logo-mypasswordvault-light.svg" alt="My Password Vault" width="323" height="58" />
        </a>
        <button
          type="button"
          class="landing-menu-toggle"
          aria-expanded="false"
          aria-controls="landing-nav-panel"
          data-i18n-aria="navMenu"
          aria-label="Menu"
        >
          <span class="landing-menu-toggle-inner" aria-hidden="true">
            <span class="landing-menu-bar"></span>
            <span class="landing-menu-bar"></span>
            <span class="landing-menu-bar"></span>
          </span>
        </button>
        </header>
        <div id="landing-nav-panel" class="landing-nav-panel">
        <div class="nav-actions" role="navigation" aria-label="Main">
${navInner}
          <div id="landing-auth-root"></div>
          <div id="landing-lang-root"></div>
        </div>
        </div>
      </div>
    </div>
    <div id="landing-nav-backdrop" class="landing-nav-backdrop" aria-hidden="true"></div>

    <div class="wrap">
      <main class="landing-inner-main">
`;

const navFaq = `          <a class="btn btn-ghost landing-nav-link" href="./index.html" data-i18n="navHome">Home</a>
          <a class="btn btn-ghost landing-nav-link" href="./faq.html" data-i18n="navFaq" aria-current="page">FAQ</a>
          <a class="btn btn-ghost landing-nav-link" href="./pricing.html" data-i18n="navPricing">Pricing</a>
`;

const navPricing = `          <a class="btn btn-ghost landing-nav-link" href="./index.html" data-i18n="navHome">Home</a>
          <a class="btn btn-ghost landing-nav-link" href="./faq.html" data-i18n="navFaq">FAQ</a>
          <a class="btn btn-ghost landing-nav-link" href="./pricing.html" data-i18n="navPricing" aria-current="page">Pricing</a>
`;

const navLegal = `          <a class="btn btn-ghost landing-nav-link" href="./index.html" data-i18n="navHome">Home</a>
          <a class="btn btn-ghost landing-nav-link" href="./faq.html" data-i18n="navFaq">FAQ</a>
          <a class="btn btn-ghost landing-nav-link" href="./pricing.html" data-i18n="navPricing">Pricing</a>
`;

const TERMS_HTML = `
        <p class="eyebrow" data-i18n="legalTermsEyebrow">Legal</p>
        <h1 data-i18n="legalTermsTitle">Terms of Use</h1>
        <p class="sub" data-i18n="legalTermsIntro_html" data-i18n-html>
          These Terms of Use (“Terms”) govern your access to <strong>My Password Vault</strong> (the “Product”), including this
          website, the web application, cloud sync, and purchases, and your relationship with <strong>Skyface, LLC</strong>
          (“we,” “us,” “our”). App store or other distribution channels may impose additional terms where applicable.
        </p>
        <article class="landing-legal-article" data-i18n="legalTermsBody_html" data-i18n-html>
          <h2>1. Agreement &amp; privacy</h2>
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
            change it on the pricing page). Payments are processed by <strong>Stripe</strong>; we do not store full card numbers.
            Purchases are generally <strong>non‑subscription</strong> and final except where required by law or where we approve a
            refund at our discretion. Refund requests may be sent to
            <a href="mailto:contact@skyface.com">contact@skyface.com</a>.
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
          </p>
        </article>
        <p class="landing-legal-updated" data-i18n="legalTermsUpdated" data-i18n-html><em>Last updated: June 1, 2026</em></p>
`;

const storeBadges = `      <section class="landing-store-badges" aria-label="Download the app">
        <div class="landing-store-badges-row">
          <a
            class="landing-store-badge"
            data-store="apple"
            data-mpv-track="Store Badge Click"
            data-mpv-store="apple"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            data-i18n-aria="storeBadgeAppStore"
          >
            <img
              src="./images/store-badge-app-store.png"
              alt=""
              width="132"
              height="44"
              loading="lazy"
              decoding="async"
            />
          </a>
          <a
            class="landing-store-badge"
            data-store="google"
            data-mpv-track="Store Badge Click"
            data-mpv-store="google_play"
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            data-i18n-aria="storeBadgeGooglePlay"
          >
            <img
              src="./images/store-badge-google-play.png"
              alt=""
              width="148"
              height="44"
              loading="lazy"
              decoding="async"
            />
          </a>
        </div>
      </section>

`;

const footer = `      </main>

${storeBadges}      <footer>
        <p>
          <img class="footer-logo" src="./images/brand/logo-mypasswordvault-light.svg" alt="My Password Vault" width="323" height="58" loading="lazy" />
        </p>
        <p class="landing-footer-copy">
          <span data-i18n="footerCopy">© Skyface, LLC. All rights reserved.</span>
        </p>
        <p class="landing-footer-legal">
          <a href="./privacy.html" data-i18n="footerPrivacy">Privacy Policy</a>
          <a href="./terms.html" data-i18n="footerTerms">Terms of Use</a>
        </p>
      </footer>
    </div>
    <script src="./vendor/supabase-2.105.4.js"></script>
    <script src="./landing-config.js"></script>
    <script src="./landing-analytics.js"></script>
    <script src="./landing-store-badges.js"></script>
    <script src="./landing-overlays.js"></script>
    <script src="./landing-nav.js"></script>
    <script src="./landing-legal-i18n.js"></script>
    <script src="./landing-lang.js"></script>
    <script src="./landing-auth.js?v=20261124a"></script>
  </body>
</html>
`;

const faqBody = readFileSync(join(root, ".tmp-landing-faq-body.html"), "utf8");
const pricingBody = readFileSync(join(root, ".tmp-landing-pricing-body.html"), "utf8");

writeFileSync(
  join(pub, "faq.html"),
  head(
    "FAQ – My Password Vault Password Manager",
    "Answers about My Password Vault security, encryption, passkeys, TOTP 2FA, encrypted sync, backups, pricing, and support.",
    "/faq.html",
    `${buildFaqPageSchemaScript()}\n`,
  ) +
    "\n" +
    bodyTop("faq", navFaq) +
    faqBody +
    "\n" +
    footer,
  "utf8",
);

writeFileSync(
  join(pub, "pricing.html"),
  head(
    "Pricing – My Password Vault PRO License",
    "My Password Vault pricing: free password manager tier plus a $19.99 one-time PRO lifetime license for unlimited entries and encrypted export.",
    "/pricing.html",
  ) +
    "\n" +
    bodyTop("pricing", navPricing) +
    pricingBody +
    "\n" +
    footer,
  "utf8",
);

const privacyInner = readFileSync(join(root, ".tmp-privacy-main.html"), "utf8");

writeFileSync(
  join(pub, "privacy.html"),
  head(
    "Privacy Policy – My Password Vault",
    "Privacy Policy for My Password Vault by Skyface, LLC – local-first encryption, ciphertext-only sync, and what we never store.",
    "/privacy.html",
  ) +
    "\n" +
    bodyTop("privacy", navLegal) +
    privacyInner +
    "\n" +
    footer,
  "utf8",
);

writeFileSync(
  join(pub, "terms.html"),
  head(
    "Terms of Use – My Password Vault",
    "Terms of Use for My Password Vault by Skyface, LLC – accounts, purchases, acceptable use, and liability.",
    "/terms.html",
  ) +
    "\n" +
    bodyTop("terms", navLegal) +
    TERMS_HTML +
    "\n" +
    footer,
  "utf8",
);

console.log("Wrote public/faq.html, public/pricing.html, public/privacy.html, public/terms.html");
