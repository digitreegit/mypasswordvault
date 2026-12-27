import type { Locale } from "./locale";
import { MESSAGES_EN } from "./en";
import { MESSAGES_KR } from "./langs/kr";
import {
  MESSAGES_DE,
  MESSAGES_ES,
  MESSAGES_FR,
  MESSAGES_IT,
} from "./langs/world_eu";
import {
  MESSAGES_CN,
  MESSAGES_ID,
  MESSAGES_JP,
} from "./langs/world_asia";
import {
  MESSAGES_NL,
  MESSAGES_PT,
  MESSAGES_RU,
  MESSAGES_TW,
} from "./langs/world_more";

import { PROTECTION_MESSAGES } from "./langs/protection_i18n";

export const BUNDLES: Record<Locale, Record<string, string>> = {
  en: { ...MESSAGES_EN, ...PROTECTION_MESSAGES.en },
  es: { ...MESSAGES_ES, ...PROTECTION_MESSAGES.es },
  kr: { ...MESSAGES_KR, ...PROTECTION_MESSAGES.kr },
  cn: { ...MESSAGES_CN, ...PROTECTION_MESSAGES.cn },
  jp: { ...MESSAGES_JP, ...PROTECTION_MESSAGES.jp },
  de: { ...MESSAGES_DE, ...PROTECTION_MESSAGES.de },
  fr: { ...MESSAGES_FR, ...PROTECTION_MESSAGES.fr },
  it: { ...MESSAGES_IT, ...PROTECTION_MESSAGES.it },
  id: { ...MESSAGES_ID, ...PROTECTION_MESSAGES.id },
  nl: { ...MESSAGES_NL, ...PROTECTION_MESSAGES.nl },
  pt: { ...MESSAGES_PT, ...PROTECTION_MESSAGES.pt },
  ru: { ...MESSAGES_RU, ...PROTECTION_MESSAGES.ru },
  tw: { ...MESSAGES_TW, ...PROTECTION_MESSAGES.tw },
};

export function translate(
  locale: Locale,
  key: string,
  vars?: Record<string, string | number>
): string {
  const table = BUNDLES[locale] ?? MESSAGES_EN;
  let s = table[key] ?? MESSAGES_EN[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{{${k}}}`).join(String(v));
    }
  }
  return s;
}
