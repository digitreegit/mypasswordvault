import React, { useEffect, useState } from "react";
import { App as CapApp } from "@capacitor/app";
import { VaultProvider, useVault } from "./lib/vault";
import { AuthProvider, useAuth } from "./lib/auth";
import { translate } from "./lib/i18n/bundles";
import { localeToHtmlLang, detectBrowserLocale } from "./lib/i18n/locale";
import { SetupScreen } from "./components/SetupScreen";
import { LockScreen } from "./components/LockScreen";
import { VaultScreen } from "./components/VaultScreen";
import { AuthScreen } from "./components/AuthScreen";
import { PricingPage } from "./components/PricingPage";
import {
  SettingsPage,
  settingsSectionFromPath,
} from "./components/SettingsPage";
import { CheckoutCancelRelay } from "./components/CheckoutCancelRelay";
import { CheckoutPopupRelay } from "./components/CheckoutPopupRelay";
import { AdminDashboard } from "./components/AdminDashboard";
import { NativeLaunchGate } from "./components/NativeLaunchGate";
import {
  isCheckoutPopupCancelReturn,
  isCheckoutPopupReturn,
  parseCheckoutReturn,
} from "./lib/checkoutReturn";
import { nativeScreenRootClass } from "./lib/nativeLayout";
import { getNativePlatform, isNativeApp } from "./lib/platform";
import { KeyboardAccessoryBar } from "./components/KeyboardAccessoryBar";
import { CloudSyncNotifier } from "./components/CloudSyncNotifier";
import { ExtensionBridge } from "./components/ExtensionBridge";
import { NativeAutofillSync } from "./components/NativeAutofillSync";
import { purgeNativeExports } from "./lib/vaultBackup";
import {
  AccountMergeDoneNotice,
  AccountMergeScreen,
  LinkConflictDialog,
  useAccountMergeState,
} from "./components/AccountMergeFlow";

function parseHashPath(): string {
  if (typeof window === "undefined") return "";
  const raw = window.location.hash.replace(/^#/, "");
  return raw.split("?")[0].replace(/^\//, "").toLowerCase();
}

function useHashPath(): string {
  const [path, setPath] = useState(parseHashPath);
  useEffect(() => {
    const onHash = () => setPath(parseHashPath());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return path;
}

function AuthEntry({ skipLaunchGate = false }: { skipLaunchGate?: boolean }) {
  return (
    <NativeLaunchGate skip={skipLaunchGate}>
      <AuthScreen />
    </NativeLaunchGate>
  );
}

function HtmlLang() {
  const { locale } = useVault();
  React.useEffect(() => {
    document.documentElement.lang = localeToHtmlLang(locale);
  }, [locale]);
  return null;
}

function Router() {
  const { status, t, initializationError } = useVault();
  if (status === "loading") {
    return (
      <div className={nativeScreenRootClass("items-center justify-center text-ink-500 px-4")}>
        {initializationError ? (
          <div role="alert" className="text-center space-y-4">
            <p>{t("errors.accountVaultUnavailable")}</p>
            <button type="button" onClick={() => window.location.reload()}>{t("app.retry")}</button>
          </div>
        ) : t("app.loading")}
      </div>
    );
  }
  if (status === "fresh") return <SetupScreen />;
  if (status === "locked") return <LockScreen />;
  return <VaultScreen />;
}

function VaultShell() {
  return <Router />;
}

function normalizeHashPath(path: string): string {
  if (path === "account/logs" || path === "settings/logs") return "settings";
  if (path === "account") return "settings/account";
  return path;
}

function AuthenticatedVaultRoutes({ hashPath }: { hashPath: string }) {
  const { status } = useVault();
  const route = normalizeHashPath(hashPath);

  useEffect(() => {
    if (route !== hashPath) {
      window.location.hash = `#/${route}`;
    }
  }, [hashPath, route]);

  const isSettingsRoute =
    route === "settings" ||
    route === "settings/plan" ||
    route === "settings/security" ||
    route === "settings/backup" ||
    route === "settings/account";

  if (isSettingsRoute && status === "unlocked") {
    return <SettingsPage section={settingsSectionFromPath(route)} />;
  }

  // Settings depend on the in-memory vault key. If a lifecycle event locks the
  // vault while this hash is active, render the lock/setup state instead of a
  // misleading settings page with security methods shown as unconfigured.
  return <VaultShell />;
}

function AuthenticatedApp() {
  const { configured, loading, session, passwordRecoveryPending } = useAuth();
  const [bootLocale] = useState(() => detectBrowserLocale());
  const hashPath = useHashPath();
  const merge = useAccountMergeState();
  const checkoutSuccessReturn = parseCheckoutReturn() === "success";

  if (isCheckoutPopupReturn()) {
    return <CheckoutPopupRelay />;
  }

  if (isCheckoutPopupCancelReturn()) {
    return <CheckoutCancelRelay />;
  }

  if (hashPath === "pricing") {
    return <PricingPage />;
  }

  if (hashPath === "admin") {
    if (passwordRecoveryPending || !session?.user?.id) {
      return <AuthEntry skipLaunchGate={passwordRecoveryPending} />;
    }
    return <AdminDashboard />;
  }

  if (configured && (loading || (checkoutSuccessReturn && !session))) {
    return (
      <div className={nativeScreenRootClass("items-center justify-center text-ink-500 px-4")}>
        {translate(bootLocale, "app.authLoading")}
      </div>
    );
  }

  if (passwordRecoveryPending || !session?.user?.id) {
    return <AuthEntry skipLaunchGate={passwordRecoveryPending} />;
  }

  if (merge.pending && merge.pending.sourceUserId !== session.user.id) {
    return <AccountMergeScreen pending={merge.pending} />;
  }

  const passkeyDisplayName =
    (typeof session.user.user_metadata?.full_name === "string"
      ? session.user.user_metadata.full_name
      : null) ??
    (typeof session.user.user_metadata?.name === "string"
      ? session.user.user_metadata.name
      : null);

  return (
    <VaultProvider
      key={session.user.id}
      userId={session.user.id}
      userEmail={session.user.email}
      userDisplayName={passkeyDisplayName}
    >
      <HtmlLang />
      <CloudSyncNotifier accountUserId={session.user.id} />
      <ExtensionBridge />
      <NativeAutofillSync />
      <AuthenticatedVaultRoutes hashPath={hashPath} />
      {merge.conflict && !merge.pending ? (
        <LinkConflictDialog provider={merge.conflict.provider} />
      ) : null}
      <AccountMergeDoneNotice />
    </VaultProvider>
  );
}

function useAndroidBackButton(): void {
  useEffect(() => {
    if (getNativePlatform() !== "android") return;
    let active = true;
    const handlePromise = CapApp.addListener("backButton", () => {
      if (!active) return;
      const openDialog = document.querySelector(
        '[role="dialog"], [aria-modal="true"]',
      );
      if (openDialog) {
        document.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        return;
      }
      const route = parseHashPath();
      if (route) {
        window.location.hash = "#/";
        return;
      }
      void CapApp.minimizeApp();
    });
    return () => {
      active = false;
      void handlePromise.then((h) => h.remove());
    };
  }, []);
}

export default function App() {
  useAndroidBackButton();
  useEffect(() => void purgeNativeExports(), []);
  const tree = (
    <AuthProvider>
      <AuthenticatedApp />
      <KeyboardAccessoryBar />
    </AuthProvider>
  );
  if (isNativeApp()) {
    return <div className="native-app-root">{tree}</div>;
  }
  return tree;
}
