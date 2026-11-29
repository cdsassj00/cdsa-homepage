/**
 * AcademiusStrip
 * 상단 고정 리본 — AI 아카데미우스 오픈 안내.
 * Dark background with a gold reflected-light shimmer sweeping every ~6s.
 */
export default function AcademiusStrip() {
  return (
    <a
      href="/academius.html"
      aria-label="AI 아카데미우스 — AI를 위한 프라이빗 서재 워크샵 공간 보기"
      className="fixed top-0 left-0 right-0 z-[51] h-8 md:h-9 flex floating-lounge-shimmer border-b border-[#C9A96A]/30 group"
    >
      <div className="mx-auto w-full max-w-6xl px-3 md:px-10 flex items-center justify-between gap-3 h-full">
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C9A96A] shadow-[0_0_8px_#C9A96A] shrink-0" />
          <span className="font-serif text-[12px] md:text-[14px] font-semibold text-[#C9A96A] tracking-[0.01em] shrink-0">
            AI 아카데미우스 오픈
          </span>
          <span className="hidden sm:inline font-serif text-[11px] md:text-[13px] text-[#ece6da]/80 truncate">
            AI를 위한 프라이빗 서재 워크샵 공간, 한 회차 6~8명
          </span>
        </div>
        <span className="font-serif text-[11px] md:text-[13px] text-[#C9A96A] group-hover:translate-x-1 transition-transform shrink-0">
          둘러보기 →
        </span>
      </div>
    </a>
  )
}
