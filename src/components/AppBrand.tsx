import React from "react";
import logoUrl from "../assets/brand/logo-mypasswordvault.svg";

type AppBrandProps = {
  name: string;
  href?: string;
  homeAriaLabel?: string;
  className?: string;
  /** Vault/settings top chrome sits the logo slightly smaller. */
  variant?: "default" | "topbar";
};

export function AppBrand({
  name,
  href,
  homeAriaLabel,
  className,
  variant = "default",
}: AppBrandProps) {
  const rootClass = [
    "app-brand",
    href ? "app-brand--link" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const logoClass = [
    "app-brand__logo",
    variant === "topbar" ? "app-brand__logo--topbar" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <img src={logoUrl} alt={name} className={logoClass} translate="no" draggable={false} />
  );

  if (href) {
    return (
      <a href={href} className={rootClass} aria-label={homeAriaLabel}>
        {content}
      </a>
    );
  }

  return <div className={rootClass}>{content}</div>;
}
