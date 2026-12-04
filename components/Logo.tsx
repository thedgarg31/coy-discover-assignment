/** Coy wordmark: a soft rose "speech-heart" mark plus the name. */
export function Logo({ size = 32, withWordmark = true }: { size?: number; withWordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="10" fill="var(--accent)" />
        <path
          d="M16 23.5s-7-4.3-7-9.2A3.8 3.8 0 0 1 16 12a3.8 3.8 0 0 1 7 2.3c0 4.9-7 9.2-7 9.2Z"
          fill="var(--accent-ink)"
        />
      </svg>
      {withWordmark && (
        <span className="font-display text-[1.45rem] font-semibold italic tracking-tight text-ink">coy</span>
      )}
    </span>
  );
}
