import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * AcademiusPopup
 * 홈 첫 화면에 뜨는 AI 아카데미우스 오픈 안내 팝업.
 * "오늘 하루 보지 않기"는 이 브라우저에만 기억한다. 해시로 바로 들어온 방문(#curriculum 등)에는 띄우지 않는다.
 */
const KEY = 'cdsa:academius-popup-hide'
const today = () => new Date().toLocaleDateString('sv-SE')

function hiddenToday() {
  try {
    return localStorage.getItem(KEY) === today()
  } catch {
    return false
  }
}

export default function AcademiusPopup() {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const still =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    // 다른 곳에서 특정 구획(#curriculum 등)으로 바로 들어온 방문은 가리지 않는다. 맨 위(#top)나 새로 고침은 평소처럼 띄운다.
    const hash = window.location.hash
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const deepLink = hash !== '' && hash !== '#' && hash !== '#top' && nav?.type !== 'reload'
    if (deepLink || hiddenToday()) return
    const t = window.setTimeout(() => setOpen(true), 900)
    return () => window.clearTimeout(t)
  }, [])

  const close = useCallback((forToday?: boolean) => {
    if (forToday) {
      try {
        localStorage.setItem(KEY, today())
      } catch {
        /* 저장이 막힌 브라우저에서는 이번만 닫는다 */
      }
    }
    setOpen(false)
  }, [])

  useEffect(() => {
    if (!open) return
    const before = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    boxRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !boxRef.current) return
      const f = [...boxRef.current.querySelectorAll<HTMLElement>('a[href],button')]
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === boxRef.current)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      before?.focus?.({ preventScroll: true })
    }
  }, [open, close])

  if (!open) return null

  return (
    <div className="acd-pop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="acd-pop-title" tabIndex={-1} className="acd-pop-box">
        {still ? (
          <img src="/academius/popup.webp" alt="" className="acd-pop-bg" />
        ) : (
          <video src="/academius/popup.mp4" poster="/academius/popup.webp" autoPlay muted loop playsInline preload="auto" aria-hidden="true" className="acd-pop-bg" />
        )}
        <div className="acd-pop-sh" />
        <button type="button" onClick={() => close()} aria-label="닫기" className="acd-pop-x">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M5 5l14 14M19 5L5 19" />
          </svg>
        </button>
        <div className="acd-pop-c">
          <p className="acd-pop-k">오픈 안내</p>
          <h2 id="acd-pop-title">AI 아카데미우스</h2>
          <p className="acd-pop-l">
            트렌드를 쫓지 않습니다.
            <br />
            원리부터 배워, 바이브코딩으로 직접 만듭니다.
          </p>
          <p className="acd-pop-m">오프라인 · 한 회차 6~8명 · 개인 노트북 지참</p>
          <p className="acd-pop-b">
            <a href="/academius.html" className="acd-pop-cta">
              둘러보기
            </a>
            <a href="/academius.html#apply" className="acd-pop-t">
              과정 문의
            </a>
          </p>
        </div>
        <p className="acd-pop-n">실제 공간을 촬영해 연출·보정한 사진입니다.</p>
        <button type="button" onClick={() => close(true)} className="acd-pop-d">
          오늘 하루 보지 않기
        </button>
      </div>
    </div>
  )
}
