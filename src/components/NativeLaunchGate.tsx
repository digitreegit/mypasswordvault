import React, { useCallback, useEffect, useRef, useState } from "react";
import gs01 from "../assets/onboarding/gs01.png";
import gs02 from "../assets/onboarding/gs02.png";
import gs03 from "../assets/onboarding/gs03.png";
import gs04 from "../assets/onboarding/gs04.png";
import { translate } from "../lib/i18n/bundles";
import {
  detectBrowserLocale,
  localeToHtmlLang,
  normalizeLocale,
  persistStoredLocale,
  readStoredLocale,
  type Locale,
} from "../lib/i18n/locale";
import { notifyLocaleChanged, subscribeLocaleChanged } from "../lib/appLocale";
import { LanguageMenu } from "./LanguageMenu";
import { nativeScreenRootClass } from "../lib/nativeLayout";
import { isNativeApp } from "../lib/platform";
import { BrandSplashSymbol } from "./BrandSplashSymbol";

type LaunchPhase = "splash" | "intro" | "done";

const SPLASH_AUTO_MS = 1800;
const ONBOARDING_PAGE_COUNT = 4;

const ONBOARDING_ART = [gs01, gs02, gs03, gs04] as const;

/** Top illustration band background per slide (bottom stays white). */
const ONBOARDING_ART_BG = ["#fdf7e9", "#f7fae5", "#eef5fd", "#eee3fb"] as const;

const ONBOARDING_PAGES: {
  titleKey: string;
  bodyKey: string;
}[] = [
  {
    titleKey: "launch.onboard1Title",
    bodyKey: "launch.onboard1Body",
  },
  {
    titleKey: "launch.onboard2Title",
    bodyKey: "launch.onboard2Body",
  },
  {
    titleKey: "launch.onboard3Title",
    bodyKey: "launch.onboard3Body",
  },
  {
    titleKey: "launch.onboard4Title",
    bodyKey: "launch.onboard4Body",
  },
];

function useLaunchLocale(): Locale {
  const [locale, setLocale] = useState<Locale>(
    () => readStoredLocale() ?? normalizeLocale(detectBrowserLocale()),
  );
  useEffect(() => subscribeLocaleChanged(setLocale), []);
  return locale;
}

function OnboardingArt({ src, label }: { src: string; label: string }) {
  return (
    <div className="native-onboard__art w-full" role="img" aria-label={label}>
      <img
        src={src}
        alt=""
        className="block h-auto w-full select-none"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}

function NativeSplashScreen({ onContinue }: { onContinue: () => void }) {
  return (
    <div
      className={nativeScreenRootClass(
        "native-launch native-launch--splash items-center justify-center bg-white",
      )}
      role="presentation"
      onClick={onContinue}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onContinue();
      }}
    >
      <BrandSplashSymbol aria-label="My Password Vault" />
    </div>
  );
}

function OnboardingDot({
  active,
  index,
  onSelect,
}: {
  active: boolean;
  index: number;
  onSelect: (index: number) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={`${index + 1} / ${ONBOARDING_PAGE_COUNT}`}
      className={[
        "flex h-2 items-center justify-center",
        active ? "w-6" : "w-2",
      ].join(" ")}
      onClick={() => onSelect(index)}
    >
      <span
        className={[
          "block h-2 rounded-full transition-all duration-200",
          active ? "w-6 bg-ink-500" : "w-2 bg-ink-200",
        ].join(" ")}
      />
    </button>
  );
}

function NativeGettingStartedScreen({
  onContinue,
  t,
  locale,
}: {
  onContinue: () => void;
  t: (key: string) => string;
  locale: Locale;
}) {
  const changeLocale = useCallback((next: Locale) => {
    persistStoredLocale(next);
    notifyLocaleChanged(next);
  }, []);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const isLastPage = activePage === ONBOARDING_PAGE_COUNT - 1;

  const scrollToPage = useCallback((index: number, behavior: ScrollBehavior = "smooth") => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth <= 0) return;
    const clamped = Math.min(Math.max(index, 0), ONBOARDING_PAGE_COUNT - 1);
    el.scrollTo({ left: clamped * el.clientWidth, behavior });
    setActivePage(clamped);
  }, []);

  const syncActivePageFromScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth <= 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActivePage(Math.min(Math.max(index, 0), ONBOARDING_PAGE_COUNT - 1));
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let settleTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      syncActivePageFromScroll();
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(syncActivePageFromScroll, 150);
    };

    const onScrollEnd = () => {
      syncActivePageFromScroll();
    };

    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("scrollend", onScrollEnd);
    return () => {
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("scrollend", onScrollEnd);
      if (settleTimer) clearTimeout(settleTimer);
    };
  }, [syncActivePageFromScroll]);

  return (
    <div
      className={nativeScreenRootClass(
        "native-launch native-launch--intro bg-white text-ink-900 font-sans",
      )}
    >
      <div className="native-onboard relative flex flex-1 flex-col min-h-0">
        <div className="native-onboard__lang absolute right-4 z-10">
          <LanguageMenu
            value={locale}
            onChange={changeLocale}
            ariaLabel={t("settings.language")}
            triggerClassName="ui-icon-btn ui-icon-btn--compact ui-icon-btn--header"
          />
        </div>
        <div
          ref={scrollerRef}
          className="native-onboard__scroller flex flex-1 min-h-0 min-w-0 overflow-x-auto overflow-y-hidden snap-x snap-mandatory"
          aria-roledescription="carousel"
          aria-label={t("launch.onboardCarouselAria")}
        >
          {ONBOARDING_PAGES.map((page, index) => (
            <section
              key={page.titleKey}
              className="native-onboard__slide flex shrink-0 snap-start flex-col bg-white min-h-full"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${ONBOARDING_PAGE_COUNT}`}
            >
              <div
                className="native-onboard__art-band w-full shrink-0 px-6"
                style={{ backgroundColor: ONBOARDING_ART_BG[index] }}
              >
                <OnboardingArt
                  src={ONBOARDING_ART[index]}
                  label={t(`launch.onboard${index + 1}ArtLabel`)}
                />
              </div>
              <div className="native-onboard__copy flex flex-1 flex-col bg-white px-6 pt-8 pb-4">
                <h2 className="native-onboard__title text-center">
                  {t(page.titleKey)}
                </h2>
                <p className="native-onboard__body mt-4 text-center max-w-md mx-auto">
                  {t(page.bodyKey)}
                </p>
              </div>
            </section>
          ))}
        </div>

        <footer className="native-onboard__footer shrink-0 bg-white px-6 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div
            className="native-onboard__dots flex items-center justify-center"
            role="tablist"
            aria-label={t("launch.onboardDotsAria")}
          >
            {ONBOARDING_PAGES.map((page, index) => (
              <OnboardingDot
                key={page.titleKey}
                active={activePage === index}
                index={index}
                onSelect={scrollToPage}
              />
            ))}
          </div>

          <div className="mt-4 w-full min-h-[3rem] flex flex-col items-stretch justify-start">
            {isLastPage ? (
              <button
                type="button"
                className="btn-primary w-full"
                onClick={onContinue}
              >
                {t("launch.getStarted")}
              </button>
            ) : (
              <button
                type="button"
                className="text-sm font-medium text-ink-500 hover:text-ink-800 transition-colors min-h-11 min-w-[5.5rem] px-4 self-center"
                onClick={onContinue}
              >
                {t("launch.skip")}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

const ONBOARDING_SEEN_KEY = "mpv.onboardingSeen";

function readOnboardingSeen(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markOnboardingSeen(): void {
  try {
    localStorage.setItem(ONBOARDING_SEEN_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

function withSignUpAuthView(children: React.ReactNode): React.ReactNode {
  if (!React.isValidElement(children)) return children;
  return React.cloneElement(children, {
    initialAuthView: "signup",
  } as { initialAuthView: "signup" });
}

/**
 * Native-only splash → getting started flow before sign-in / sign-up.
 */
export function NativeLaunchGate({
  children,
  skip = false,
}: {
  children: React.ReactNode;
  skip?: boolean;
}) {
  const locale = useLaunchLocale();
  const t = useCallback(
    (key: string) => translate(locale, key),
    [locale],
  );

  const [phase, setPhase] = useState<LaunchPhase>(() =>
    isNativeApp() && !skip ? "splash" : "done",
  );
  const [seenBefore] = useState(readOnboardingSeen);
  const afterSplash: LaunchPhase = seenBefore ? "done" : "intro";

  useEffect(() => {
    if (phase !== "splash") return;
    const timer = window.setTimeout(() => setPhase(afterSplash), SPLASH_AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [phase, afterSplash]);

  useEffect(() => {
    const lang = localeToHtmlLang(locale);
    if (lang) document.documentElement.lang = lang;
  }, [locale]);

  if (!isNativeApp() || skip || phase === "done") {
    if (isNativeApp() && !skip && phase === "done" && !seenBefore) {
      return <>{withSignUpAuthView(children)}</>;
    }
    return <>{children}</>;
  }

  if (phase === "splash") {
    return <NativeSplashScreen onContinue={() => setPhase(afterSplash)} />;
  }

  return (
    <NativeGettingStartedScreen
      locale={locale}
      onContinue={() => {
        markOnboardingSeen();
        setPhase("done");
      }}
      t={t}
    />
  );
}
