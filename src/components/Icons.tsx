import React from "react";

type P = React.SVGProps<SVGSVGElement>;

export function uiIconClass(className?: string): string {
  return className ? `ui-icon ${className}` : "ui-icon";
}

const base: P = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const withUiIcon = (p: P) => ({
  ...p,
  className: uiIconClass(p.className),
});

export const Eye = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
export const EyeOff = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-10-7-10-7a18.45 18.45 0 0 1 4.06-5.06" />
    <path d="M9.9 5.08A10.95 10.95 0 0 1 12 5c7 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);
export const Copy = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
export const Download = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
export const Refresh = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M21 12a9 9 0 1 1-3-6.7" />
    <polyline points="21 3 21 9 15 9" />
  </svg>
);
export const Trash = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);
export const Plus = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
export const Lock = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
export const LockOpen = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </svg>
);
/** Person in a circle (replaces a bordered square chrome around a bust icon). */
export const User = (p: P) => (
  <svg {...base} strokeWidth={1.5} {...withUiIcon(p)}>
    <path d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
);
export const Settings = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </svg>
);
export const ExternalLink = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);
/** Tight crop around artwork; Illustrator canvas 612×792. */
const SHIELD_VIEW_BOX = "245 346 126 112";

export const Shield = ({ className, ...p }: P) => (
  <svg
    viewBox={SHIELD_VIEW_BOX}
    fill="currentColor"
    preserveAspectRatio="xMidYMid meet"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
    className={`block shrink-0 overflow-visible aspect-[126/112] ${className ?? ""}`}
    {...p}
  >
    <path d="M364.21,369.16h-4v-10.67c0-7.55-6.14-13.69-13.69-13.69h-.38c-7.15,0-14.1-2.52-19.59-7.1l-5.15-4.3c-1.06-.89-2.41-1.37-3.79-1.37h-23.61c-1.38,0-2.72.49-3.78,1.37l-5.17,4.31c-5.49,4.57-12.45,7.09-19.59,7.09h-.36c-7.55,0-13.69,6.14-13.69,13.69v10.67h-4.62c-5,0-9.06,4.06-9.06,9.06v33.2c0,5,4.06,9.06,9.06,9.06h10.34c3.71,6.9,9.05,12.82,15.59,17.18l28.29,18.86c1.43.95,3.08,1.46,4.8,1.46s3.37-.5,4.79-1.45l28.3-18.87c6.54-4.36,11.88-10.27,15.59-17.18h9.72c4.99,0,9.06-4.06,9.06-9.06v-33.2c0-5-4.06-9.06-9.06-9.06ZM258.91,358.49c0-3.41,2.77-6.19,6.19-6.19h.36c8.9,0,17.56-3.14,24.39-8.83l4.73-3.94h22.46l4.71,3.93c6.83,5.7,15.5,8.84,24.4,8.84h.38c3.41,0,6.19,2.77,6.19,6.19v10.67h-5.91v-4.1c0-4.43-3.6-8.02-8.02-8.02h-11.24l-9.39-7.83c-1.06-.88-2.41-1.37-3.79-1.37h-17.12c-1.38,0-2.73.49-3.79,1.37l-9.39,7.83h-11.23c-4.43,0-8.02,3.6-8.02,8.02v4.1h-5.91v-10.67ZM339.31,369.16h-66.99v-4.1c0-.29.24-.52.52-.52h11.8c1.38,0,2.72-.48,3.79-1.37l9.39-7.83h15.97l9.39,7.83c1.06.88,2.41,1.37,3.79,1.37h11.82c.29,0,.52.24.52.52v4.1ZM334.74,431.41l-28.3,18.87c-.38.25-.87.25-1.26,0l-28.3-18.86c-4.35-2.9-8.05-6.64-10.97-10.94h7.52c2.19,2.59,4.7,4.87,7.53,6.75l20.39,13.59c1.32.88,2.86,1.34,4.45,1.34s3.12-.46,4.45-1.35l20.38-13.59c2.83-1.89,5.35-4.17,7.54-6.75h7.52c-2.92,4.3-6.62,8.03-10.97,10.94ZM284.49,420.47h42.64c-.23.16-.42.36-.65.51l-20.38,13.59c-.19.12-.41.12-.58,0l-20.39-13.59c-.23-.15-.42-.35-.64-.51ZM365.77,411.41c0,.86-.7,1.56-1.56,1.56h-117.42c-.86,0-1.56-.7-1.56-1.56v-33.2c0-.86.7-1.56,1.56-1.56h117.42c.86,0,1.56.7,1.56,1.56v33.2Z" />
    <polygon points="278.69 385.25 271.31 390.18 271.87 381.37 265.92 381.37 266.51 390.18 259.13 385.25 256.13 390.52 264.09 394.39 256.13 398.27 259.13 403.47 266.51 398.54 265.92 407.35 271.87 407.35 271.31 398.54 278.69 403.47 281.63 398.27 273.73 394.39 281.63 390.52 278.69 385.25" />
    <polygon points="315.31 385.25 307.93 390.18 308.49 381.37 302.54 381.37 303.13 390.18 295.75 385.25 292.75 390.52 300.71 394.39 292.75 398.27 295.75 403.47 303.13 398.54 302.54 407.35 308.49 407.35 307.93 398.54 315.31 403.47 318.25 398.27 310.35 394.39 318.25 390.52 315.31 385.25" />
    <polygon points="351.93 385.25 344.55 390.18 345.11 381.37 339.16 381.37 339.75 390.18 332.37 385.25 329.37 390.52 337.33 394.39 329.37 398.27 332.37 403.47 339.75 398.54 339.16 407.35 345.11 407.35 344.55 398.54 351.93 403.47 354.87 398.27 346.97 394.39 354.87 390.52 351.93 385.25" />
  </svg>
);
export const Check = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/** Cloud with checkmark – synced / backup complete. */
export const CloudCheck = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
    <polyline points="9 13 11.5 15.5 16 11" />
  </svg>
);

export const ChevronDown = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
export const ChevronUp = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

export const Folder = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

/** Vertical grip for drag handles (filled dots). */
export const GripVertical = (p: P) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
    {...withUiIcon(p)}
  >
    <circle cx="9" cy="6" r="1.75" />
    <circle cx="15" cy="6" r="1.75" />
    <circle cx="9" cy="12" r="1.75" />
    <circle cx="15" cy="12" r="1.75" />
    <circle cx="9" cy="18" r="1.75" />
    <circle cx="15" cy="18" r="1.75" />
  </svg>
);

export const Globe = (p: P) => (
  <svg {...base} {...withUiIcon(p)}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={uiIconClass(className)} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AppleIcon({ className }: { className?: string }) {
  return (
    <svg className={uiIconClass(className)} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M16.365 12.682c-.02-2.186 1.786-3.233 1.865-3.285-1.015-1.485-2.595-1.687-3.156-1.71-1.343-.136-2.62.79-3.3.79-.68 0-1.73-.77-2.845-.75-1.463.02-2.81.85-3.56 2.16-1.518 2.63-.388 6.52 1.09 8.66.723 1.04 1.584 2.21 2.715 2.17 1.09-.044 1.5-.705 2.815-.705 1.315 0 1.684.705 2.835.683 1.17-.022 1.915-1.06 2.628-2.105.827-1.21 1.168-2.38 1.188-2.44-.026-.012-2.28-.875-2.302-3.47zM13.922 6.48c.595-.72 1-1.72.89-2.72-.86.035-1.9.574-2.52 1.29-.55.635-1.03 1.655-.9 2.63.95.073 1.92-.483 2.53-1.2z"
      />
    </svg>
  );
}

export function EmailIcon({ className }: { className?: string }) {
  return (
    <svg
      className={uiIconClass(className)}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}
