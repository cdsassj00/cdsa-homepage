import { useEffect, useState } from 'react'
import { announcePanel, onPanelChange } from './floatingBus'

const articles = [
  {
    title: '대화 다섯 번이면 AI 미세조정이 끝난다: 구글 모델 스페셜라이저',
    description: '현업 전문가와 대화하며 데이터 점검·미세조정·평가까지 해내는 구글의 연구용 에이전트. 코드가 자동화될 때 공공 현장에 남는 일, 문제 정의·데이터·평가 감각.',
    href: '/blog/google-model-specializer.html',
  },
  {
    title: '서울 월드 모델 2: 말 한마디로 실제 도시를 시뮬레이션하는 AI',
    description: '네이버·KAIST의 에이전트형 월드 모델. 공공데이터가 AI의 근거가 된 사례와 물리적 타당성 미검증 같은 한계, 공공 담당자가 준비할 일. 카드뉴스 9장 포함.',
    href: '/blog/seoul-world-model-2.html',
  },
  {
    title: '교육과정을 표 한 장으로 설계하다 — AI 업무활용 교육과정 설계 보드',
    description: '업무 영역 × AI 활용 방법 표에서 역량 모듈을 골라 기관 맞춤 과정표로. 쉽게 이해되는 AI 교육의 다섯 가지 원칙까지.',
    href: '/blog/ai-curriculum-design-board.html',
  },
  {
    title: '전북 Open WebUI 사례로 본 공공부문 1인 1에이전트의 기술적 대안',
    description: '중앙집중형·개인 실행형·브라우저 분산형. 전북AI 공개 자료와 자체 VibeStack 실험을 같은 눈높이에서 비교하고, 공공기관이 1인 1에이전트를 꺼낼 때 먼저 정할 것을 정리한 연구노트.',
    href: '/blog/jeonbuk-ai-public-agent.html',
  },
  {
    title: '이 열기가 금지령으로 끝나지 않으려면 — 공공 바이브코딩에 바라는 것',
    description: '상상을 현실로 만드는 열기를 함께 만든 사람의 자기 점검. 만든 것이 남아야 이 흐름이 오래간다.',
    href: '/blog/public-ai-not-freelancer.html',
  },
  {
    title: '타자기가 아니라 화가 — Inception Mercury(dLLM)와 체험 사이트 사용법',
    description: '세계 최초의 상용 디퓨전 LLM Mercury가 왜 중요한지, 그리고 수강생이 설명 없이 "느끼게" 할 수 있는 체험 사이트의 네 가지 탭을 어떻게 돌려봐야 하는지 — 비개발자용 가이드.',
    href: '/blog/inception-mercury-studio.html',
  },
  {
    title: 'AI 네이티브 환경은 오늘 시작하는 조직의 것이다',
    description: '격차는 규모가 아니라 연식이다. 1인당 매출 348만 달러 vs 58만 달러, CIO 84%가 레거시로 AI 취소. 공공·대기업·학교가 "개인은 쓰는데 조직은 못 쓰는" 상태를 벗어나는 세 가지 길.',
    href: '/blog/ai-native-organization.html',
  },
  {
    title: 'Cloudflare가 Deno 팀을 품었다 — 진짜 핵심은 celld다',
    description: 'Workers 앱을 기관 자체 서버에서 돌리는 celld. 바이브코딩 결과물이 운영 시스템이 되는 길과 폐쇄망 도입 전 확인할 것들.',
    href: '/blog/cloudflare-deno-celld.html',
  },
  {
    title: 'AI가 검색하는 것이 아니라, AI가 만든 의미 지도를 탐색한다',
    description: '브라우저에서 서버 없이 돌아가는 로컬 시맨틱 검색 제작기. EmbeddingGemma 2로 의미를 좌표로 바꾸면 검색은 수학이 한다.',
    href: '/blog/local-semantic-search.html',
  },
  {
    title: 'EmbeddingGemma 2: 폐쇄망에서도 돌아가는 멀티모달 RAG',
    description: '글·이미지·영상·오디오를 한 벡터 공간에, Apache 2.0으로 기관 내부에서. 1세대 비교와 공공기관 폐쇄망 도입 주의사항.',
    href: '/blog/embeddinggemma-2-airgapped-rag.html',
  },
  {
    title: 'AI에게 말을 시키지 말고, 판단만 시켜라 — System One과 Jev',
    description: '문장 생성이 아니라 판단과 확률만 돌려주는 새 모델 계보. LLM은 생각하고, Jev는 판단하고, 코드는 실행한다.',
    href: '/blog/system-one-jev.html',
  },
  {
    title: 'LLM은 아무것도 못한다 — 도구를 쥐는 순간 에이전트가 된다',
    description: '챗봇의 시대가 막을 내린다. 파워쉘·파이썬·브라우저·MCP를 쥐어줄 때 에이전트가 완성되는 원리와 바이브코딩 일곱 가지 경로.',
    href: '/blog/llm-does-nothing.html',
  },
  {
    title: '옵시디언을 깔기 전에, 검색 문장 세 개를 먼저 써라',
    description: '위키는 저장소가 아니라 검색 계약이다. RAG vs Wiki vs DB는 가짜 논쟁. LLM 위키의 해부학.',
    href: '/blog/llm-wiki-anatomy.html',
  },
  {
    title: '하네스라는 말이 너무 쉬워졌다',
    description: '하네스는 에이전트 팀 이름표가 아니다. 검색·실행·반복·검증·로그가 없으면 에이전트 오케스트레이션이다.',
    href: '/blog/harness-is-not-a-label.html',
  },
  {
    title: '좋은 기획은 기능이 아니라 사람을 먼저 본다',
    description: '도구를 도입하지 말고 사람의 하루를 재설계하라. 통제감, 예측 가능성, 판단을 키우는 자동화.',
    href: '/blog/people-first-design.html',
  },
  {
    title: '코드가 사라진 자리에 무엇이 들어오는가 — 카파시 인터뷰 정리',
    description: '소프트웨어 3.0, 들쭉날쭉한 지능, 유령 비유, 에이전틱 엔지니어링, 싱킹과 이해, 오토 리서치까지 여덟 가지',
    href: '/blog/karpathy-ghost-intelligence.html',
  },
  {
    title: '허깅페이스 모델 페이지, 처음 봐야 할 다섯 가지',
    description: '라이선스·모델명·instruct·한국어·크기. 비개발자가 모델을 고를 때 정말 봐야 할 첫 다섯 가지 (시리즈 1편)',
    href: '/blog/huggingface-for-beginners-1.html',
  },
  {
    title: '허깅페이스 모델 안쪽 들여다보기',
    description: 'SFT·RLHF·DPO·LoRA·QLoRA, config.json·tokenizer·safetensors. 모델 카드의 어려운 단어들을 일상 어휘로 (시리즈 2편)',
    href: '/blog/huggingface-for-beginners-2.html',
  },
  {
    title: '고른 모델, 행정·민원·RAG에 어떻게 쓰나',
    description: '공문 초안, 민원 답변, 회의록 요약, 내부 규정 질의응답, 그리고 검색 기반 생성 (시리즈 3편)',
    href: '/blog/huggingface-for-beginners-3.html',
  },
  {
    title: 'AX 역량강화 프레임워크',
    description: '0~8단계 역량 체계와 교육 철학',
    href: '/framework.html',
  },
  {
    title: 'AX 전문인재 양성 Full Course',
    description: '기획하는 리더를 위한 8주 AI 실전 여정',
    href: '/fullcourse.html',
  },
  {
    title: '하네스라는 단어, 한 걸음 더 들어가 보기',
    description: '모델을 실제로 돌리는 바깥 껍데기. 60줄 파이썬부터 Claude Code까지',
    href: '/blog/harness.html',
  },
  {
    title: 'MCP 클라이언트를 직접 만들 때 왜 에이전트 서버가 핵심인가',
    description: '채팅창이 아니라 함수 호출 흐름 제어기가 핵심. 기능을 네 가지 유형으로',
    href: '/blog/mcp-client.html',
  },
  {
    title: 'MCP 서버·클라이언트·에이전트 서버 입문 가이드',
    description: '식당 비유로 풀어 본 MCP 입문 지도. 처음 만들 때 어디서부터 시작할까',
    href: '/blog/mcp-guide.html',
  },
  {
    title: 'MCP 서버의 원리, 전문기술이지만 쉽게 이해하기',
    description: '기능 목록·입력 형식·실행 코드·결과 반환 — MCP 서버의 네 가지 뼈대',
    href: '/blog/mcp-server.html',
  },
  {
    title: '멀티 에이전트 7가지 유형, 쓸모 있게 정리하기',
    description: 'SNS에서 도는 7가지 패턴을 실무 기준으로. 본질은 두 축이다',
    href: '/blog/multi-agent-patterns.html',
  },
  {
    title: 'ChatGPT에 코드 물어보는 것도 AI 에이전트일까?',
    description: '프롬프팅·워크플로우·에이전트·하네스 — 운전 비유로 정리한 기초 어휘',
    href: '/blog/what-is-agent.html',
  },
  {
    title: '작동하는 거버넌스, 바닥에서 올라오는 AX',
    description: '폐쇄망에서 돌아가는 여덟 가지 증거와 거버넌스 5층위 제언',
    href: '/blog/working-governance.html',
  },
  // 앞으로 글이 추가되면 여기에 { title, description, href } 한 줄만 추가
]

export default function FloatingInsights() {
  const [open, setOpenRaw] = useState(false)
  const setOpen = (next: boolean) => {
    setOpenRaw(next)
    announcePanel(next ? 'insights' : null)
  }
  useEffect(() => onPanelChange((id) => {
    if (id && id !== 'insights') setOpenRaw(false)
  }), [])

  if (articles.length === 0) return null

  return (
    <>
      {/* Floating button — 우하단 */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-[90] flex items-center gap-2.5 shadow-lg transition-all duration-300 ${
          open
            ? 'bg-clay-700 text-cream-50 px-5 py-4 rounded-full'
            : 'bg-ink-900 text-cream-50 hover:bg-clay-700 px-6 py-4 rounded-full floating-pulse'
        }`}
        aria-label="관점 · 인사이트 열기"
      >
        <svg
          width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"
          className={`transition-transform duration-300 ${open ? 'rotate-45' : ''}`}
        >
          <line x1="10" y1="4" x2="10" y2="16" />
          <line x1="4" y1="10" x2="16" y2="10" />
        </svg>
        {!open && (
          <span className="text-[15px] font-medium tracking-wide">관점 · 인사이트</span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <>
          <div
            className="fixed inset-0 z-[85]"
            onClick={() => setOpen(false)}
          />
          <div className="fixed bottom-[96px] right-6 z-[95] w-[340px] bg-cream-50 border border-ink-700/15 rounded-sm shadow-2xl overflow-hidden">
            <div className="px-5 py-3 border-b border-ink-700/10">
              <span className="font-mono text-[10px] tracking-[0.2em] text-clay-600 uppercase">
                관점 · 인사이트
              </span>
            </div>
            <div className="max-h-[320px] overflow-y-auto">
              {articles.map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  className="block px-5 py-4 hover:bg-cream-100 transition-colors border-b border-ink-700/8 last:border-0"
                >
                  <span className="block font-serif text-[15px] text-ink-900 mb-1">
                    {a.title}
                  </span>
                  <span className="block text-[12px] text-ink-500">
                    {a.description}
                  </span>
                </a>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-ink-700/10 text-center">
              <span className="text-[11px] text-ink-400 font-mono tracking-wider">
                콘텐츠는 계속 추가됩니다
              </span>
            </div>
          </div>
        </>
      )}
    </>
  )
}
