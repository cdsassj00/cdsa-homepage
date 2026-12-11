import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * AcademiusPopup
 * 홈 첫 화면에 뜨는 AI 아카데미우스 오픈 안내 팝업.
 * "오늘 하루 보지 않기"는 이 브라우저에만 기억한다. 해시로 바로 들어온 방문(#curriculum 등)에는 띄우지 않는다.
 *
 * 12월 개강 동안에는 과정 Ⅰ 광고 영상(58초, 소리 있음, 처음엔 소리 끔)을 팝업 본문으로 크게 보여 준다 (대표 2026-12-05: "일단 팝업만 바꿔주고").
 * 영상 끝 장면에 12/22·28·30 날짜가 박혀 있어서 마지막 회차가 끝나면(AD_UNTIL) 예전 공간 영상 팝업으로 저절로 돌아간다.
 * 영상은 promo/소재/광고영상_새공간 의 광고판 58초(가로·세로)를 웹용 720p로 줄인 것: public/academius/ad.mp4 · adm.mp4 (+ .webp 첫 장면).
 */
const KEY = 'cdsa:academius-popup-hide'
const AD_UNTIL = new Date('2026-12-30T18:00:00+09:00')
const AD_PAGE = '/academius-course-1.html'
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
  const [muted, setMuted] = useState(true)
  const boxRef = useRef<HTMLDivElement>(null)
  const vidRef = useRef<HTMLVideoElement>(null)
  const ad = Date.now() < AD_UNTIL.getTime()
  const tall = typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches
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

  const sound = () => {
    const v = vidRef.current
    if (!v) return
    v.muted = !muted
    if (muted) v.play().catch(() => {})
    setMuted(!muted)
  }

  if (!open) return null

  if (ad) {
    const base = tall ? '/academius/adm' : '/academius/ad'
    return (
      <div className="acd-pop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
        <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="acd-pop-title" tabIndex={-1} className={'acd-pop-box acd-pop-ad' + (tall ? ' tall' : '')}>
          <div className="acd-pop-v">
            {still ? (
              <img src={base + '.webp'} alt="" />
            ) : (
              <video ref={vidRef} src={base + '.mp4'} poster={base + '.webp'} autoPlay muted loop playsInline preload="auto" />
            )}
            <button type="button" onClick={() => close()} aria-label="닫기" className="acd-pop-x">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
            {!still && (
              <button type="button" onClick={sound} aria-pressed={!muted} className="acd-pop-snd">
                {muted ? '소리 켜기' : '소리 끄기'}
              </button>
            )}
          </div>
          <div className="acd-pop-bar">
            <div className="acd-pop-i">
              <p className="acd-pop-m">AI 아카데미우스 · 12월 개강</p>
              <h2 id="acd-pop-title">C레벨 Ⅰ AI 에이전트 만들기</h2>
            </div>
            <p className="acd-pop-b">
              <a href={AD_PAGE} className="acd-pop-cta">
                과정 보기
              </a>
              <a href="/academius.html" className="acd-pop-t">
                둘러보기
              </a>
            </p>
            <button type="button" onClick={() => close(true)} className="acd-pop-d">
              오늘 하루 보지 않기
            </button>
          </div>
        </div>
      </div>
    )
  }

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
        <button type="button" onClick={() => close(true)} className="acd-pop-d">
          오늘 하루 보지 않기
        </button>
      </div>
    </div>
  )
}
