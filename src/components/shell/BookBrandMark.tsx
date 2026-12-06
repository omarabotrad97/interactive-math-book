/**
 * Vector book brand emblem shared by Top HUD, Side Navigation Rail, and Compact Header.
 */
export function BookBrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 36 36"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="36" height="36" rx="10" fill="var(--brand-primary)" />
      <path
        d="M7.5 10.5h7.5a3 3 0 0 1 3 2 3 3 0 0 1 3-2h7.5v15H21a2.8 2.8 0 0 0-3 2 2.8 2.8 0 0 0-3-2H7.5v-15Z"
        fill="#ffffff"
      />
      <path d="M18 12.5v15" stroke="var(--brand-gold)" strokeWidth="2.2" strokeLinecap="round" />
      <rect x="10.2" y="14" width="4.8" height="1.8" rx="0.9" fill="var(--brand-primary)" />
      <rect x="10.2" y="18" width="3.5" height="1.8" rx="0.9" fill="var(--brand-gold)" />
      <rect x="21" y="14" width="4.8" height="1.8" rx="0.9" fill="var(--brand-primary)" />
      <rect x="21" y="18" width="3.5" height="1.8" rx="0.9" fill="#7fb3a2" />
    </svg>
  );
}
