/** Shared SEO constants and HTML head helpers for marketing landing pages. */

export const SITE_ORIGIN = "https://mypasswordvault.app";
export const SITE_NAME = "My Password Vault";
export const OG_IMAGE_PATH = "/images/og-image.png";
export const OG_IMAGE_URL = `${SITE_ORIGIN}${OG_IMAGE_PATH}`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  "My Password Vault – local-first encrypted password manager for web, iOS, and Android";

/** Public marketing pages included in sitemap.xml (SPA /app/ excluded). */
export const SITEMAP_PAGES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/faq.html", priority: "0.8", changefreq: "monthly" },
  { path: "/pricing.html", priority: "0.8", changefreq: "monthly" },
  { path: "/privacy.html", priority: "0.3", changefreq: "yearly" },
  { path: "/terms.html", priority: "0.3", changefreq: "yearly" },
];

/** English FAQ pairs for FAQPage JSON-LD (default HTML before i18n overlay). */
export const FAQ_SCHEMA_ENTRIES = [
  {
    question: "Are my passwords stored on your servers?",
    answer:
      "No. Your master password never leaves your device. Entries are encrypted on-device with AES-256-GCM before optional sync, so our servers only ever store ciphertext we cannot read. Google or email sign-in only identifies your account – it does not unlock your vault. If you lose your master password and recovery options, we cannot restore your data, because we never held the key.",
  },
  {
    question: "How does My Password Vault protect my data?",
    answer:
      "Your entries are encrypted on your device before anything is synced, so the servers store ciphertext rather than readable passwords, and your master password is not sent to us. Google or email sign-in is used only to tie the encrypted vault to your account. No software can promise perfect security, so a strong master password and good device hygiene remain important on your side.",
  },
  {
    question: "How do I use it? Will it feel simple day to day?",
    answer:
      "Sign in with Google or email, set a master password, and download your recovery code. Whenever you like, add Face ID, Touch ID, or device PIN in Settings so day to day you can unlock without typing.",
  },
  {
    question: "What is a passkey and how do I sign in?",
    answer:
      "A passkey uses your device’s secure chip to prove it’s you. Only a public key is stored on the server. Unlock by approving with biometrics or PIN–the device signs a challenge. Passkeys are optional: add one for each device in Settings → Security.",
  },
  {
    question: "What is the authenticator app?",
    answer:
      "It is optional. Turn it on in Settings → Security. Once enabled, unlocking with your master password also asks for a 6-digit code from your authenticator app. If you lose the app, use your recovery code on the lock screen to open the vault and set a new master password.",
  },
  {
    question: "How do I sync the iOS app with my web vault?",
    answer:
      "Cloud sync is tied to your sign-in account, not your device. On iOS, if you use Sign in with Apple and want the same vault as on the web, you must choose Share My Email when Apple asks–not Hide My Email. Hide My Email creates a private relay address and a separate account that will not match a web vault signed in with Google or your normal email. Easiest if you already use the web: tap Continue with Google on iOS with the same email. If you prefer Apple on iOS, pick Share My Email so your real address matches your web login.",
  },
  {
    question: "Is this free or paid?",
    answer:
      "Up to 25 password entries are free. A one-time $19.99 payment unlocks unlimited entries on your account – no subscription. See Plans and pricing for checkout.",
  },
  {
    question: "What if I forget my master password?",
    answer:
      "Use your recovery code. You download it when you set up your vault, and you can download or replace it later in Settings → Backup. On the lock screen it opens your vault and lets you set a new master password. Without your master password, recovery code or a passkey, nobody (including us) can open the vault. An offline backup file opens with the master password or recovery code that was valid when you made it.",
  },
  {
    question: "Can I keep an offline backup?",
    answer:
      "Yes. After you unlock, open Settings → Offline JSON file (advanced) to download an encrypted export. Store it somewhere safe. You can open it with the master password or recovery code that was valid when you made it.",
  },
  {
    question: "Who do I contact if something goes wrong?",
    answer:
      "Email contact@skyface.com for questions, bug reports, or feedback–we read incoming mail.",
  },
];

export function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

export function buildLandingHead({ title, description, canonicalPath, extraHead = "" }) {
  const esc = escapeHtmlAttr;
  const canonical = `${SITE_ORIGIN}${canonicalPath}`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="description" content="${esc(description)}" />
    <meta name="robots" content="index, follow" />
    <meta name="author" content="Skyface, LLC" />
    <title>${esc(title)}</title>
    <link rel="canonical" href="${canonical}" />
    <meta property="og:site_name" content="${esc(SITE_NAME)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${OG_IMAGE_URL}" />
    <meta property="og:image:width" content="${OG_IMAGE_WIDTH}" />
    <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}" />
    <meta property="og:image:alt" content="${esc(OG_IMAGE_ALT)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${OG_IMAGE_URL}" />
    <meta name="twitter:image:alt" content="${esc(OG_IMAGE_ALT)}" />
    <link rel="icon" href="./favicon.png" type="image/png" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
    <link rel="stylesheet" href="./landing-site.css" />
${extraHead}  </head>`;
}

export function buildFaqPageSchemaScript() {
  const payload = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_SCHEMA_ENTRIES.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
  return `    <script type="application/ld+json">
${JSON.stringify(payload, null, 2)
  .split("\n")
  .map((line) => `      ${line}`)
  .join("\n")}
    </script>`;
}
