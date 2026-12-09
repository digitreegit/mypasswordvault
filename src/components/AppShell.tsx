import React from "react";

/**
 * Full-viewport auth/setup/lock layout.
 * Mobile: header pinned to top, panel full width (no vertical centering).
 * sm+: centered card (desktop).
 */
export function AppShell({
  children,
  wide = false,
  splitScroll = false,
  variant = "default",
}: {
  children: React.ReactNode;
  wide?: boolean;
  /** Pin first child blocks; scroll the rest (setup wizard). */
  splitScroll?: boolean;
  /** Match landing page dark blue backdrop (auth web only). */
  variant?: "default" | "landing";
}) {
  return (
    <div
      className={["app-shell", variant === "landing" ? "app-shell--landing" : ""]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className={[
          "app-shell__panel",
          wide ? "app-shell__panel--wide" : "",
          splitScroll ? "app-shell__panel--split" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </div>
    </div>
  );
}
