export function BrandMark({ compact = false, inverted = false }: { compact?: boolean; inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap" aria-label="Convidata">
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        fill="none"
        className={compact ? "size-9 shrink-0" : "size-10 shrink-0 sm:size-11"}
      >
        <rect width="48" height="48" rx="15" fill={inverted ? "#FFFFFF" : "#7A1D36"} />
        <path d="M11.5 18.5 24 27l12.5-8.5" stroke={inverted ? "#7A1D36" : "#FFF9F4"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="11.5" y="17" width="25" height="17" rx="3.6" stroke={inverted ? "#7A1D36" : "#FFF9F4"} strokeWidth="2.4" />
        <path d="m19.5 26-7 6.2m16-6.2 7 6.2" stroke={inverted ? "#7A1D36" : "#FFF9F4"} strokeWidth="2" strokeLinecap="round" />
        <path d="m35.6 8.5 1.3 3.6 3.6 1.3-3.6 1.3-1.3 3.6-1.3-3.6-3.6-1.3 3.6-1.3 1.3-3.6Z" fill="#E9BC6A" />
      </svg>
      <span
        className={`font-display font-bold leading-none tracking-[-0.02em] ${inverted ? "text-white" : "text-vinho-escuro"} ${compact ? "text-[24px] sm:text-[26px]" : "text-[28px] sm:text-[32px]"}`}
      >
        convidata<span className="text-champanhe">.</span>
      </span>
    </span>
  );
}
