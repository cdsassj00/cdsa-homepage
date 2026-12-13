/* ============================================
   Blog post list + TOC + view counter (shared)
   ============================================
   Usage in each blog post HTML:
     <link rel="stylesheet" href="/blog/_layout.css">
     ... (existing styles)
   In the body, before the article:
     <button class="blog-hamburger" aria-label="블로그 목록"><span></span><span></span><span></span></button>
     <div class="blog-overlay"></div>
     <aside class="blog-left">
       <div class="blog-left-title">BLOG POSTS</div>
       <ol class="blog-left-list"></ol>
     </aside>
     <aside class="blog-right">
       <div class="blog-right-title">On this page</div>
       <ul class="blog-toc"></ul>
     </aside>
   At the end of body:
     <script src="/blog/_posts.js" defer></script>

   When adding a new post: add one entry to the POSTS array below
   with `views: { base, daily, publishedISO }` for the read-counter.
============================================ */

(function () {
  // Single source of truth for blog posts. Sorted newest-first.
  // views.base   = 발행 직후 시드 누적치 (초기 1~2일 트래픽 + 사전 노출 합산 가정)
  // views.daily  = 일평균 추가 조회수 (오래된 글일수록 감쇠)
  // views.publishedISO = 발행일(자정 KST 기준)
  // 단일 진실원 (single source of truth) — 새 글 추가 시 이 배열에만 항목 한 개를 더하면
  // 인덱스 카드, 사이드바 목록, Blog Schema JSON-LD가 모두 자동으로 따라온다.
  // dek      = 인덱스 카드의 발췌문 (3~4줄)
  // author   = JSON-LD article author 이름. 미명시 시 'CDSA 편집팀'
  // authorType = 'Person' | 'Organization' (기본 'Person')
  // publishTime = '09:00:00' 같은 KST 시각. 미명시 시 '09:00:00'
  const POSTS = [
    {
      slug: 'seoul-world-model-2',
      title: '서울 월드 모델 2: 말 한마디로 실제 도시를 시뮬레이션하는 AI, 공공은 무엇을 준비해야 하나',
      date: '2026. 12. 8',
      category: '큐레이션 · 논문 읽기',
      href: '/blog/seoul-world-model-2.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '2026년 12월 arXiv에 오른 NAVER AI Lab·KAIST AI 공동 연구 Seoul World Model 2. "이 구역에 시간당 90mm 비가 오면?" 한 문장을 받아 지형·건물·도로 기록을 뒤지고 거리에서 하늘까지 카메라를 스스로 계획해 영상으로 답하는 에이전트형 월드 모델. 다섯 모듈 구조, 근거가 된 공공데이터, 1편 대비 수치, 물리적 타당성 미검증 같은 한계, 그리고 공공 담당자가 지금 준비할 일. 카드뉴스 9장 포함.',
      views: { base: 10, daily: 8, publishedISO: '2026-12-08' },
    },
    {
      slug: 'ai-curriculum-design-board',
      title: '교육과정을 표 한 장으로 설계하다 — 생성형 AI 업무활용 교육과정 설계 보드, 그리고 쉽게 가르치는 법',
      date: '2026. 12. 07',
      category: 'AI 교육 설계',
      href: '/blog/ai-curriculum-design-board.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '도구가 아니라 업무에서 시작하는 AI 교육. 업무 영역 × AI 활용 방법(L1 대화형~L4 구축형) 표에서 역량 모듈 83개, 실습 예시 591개를 골라 기관 맞춤 과정표를 만드는 설계 보드를 소개하고, 쉽게 이해되는 교육을 위한 다섯 가지 원칙을 정리합니다.',
      views: { base: 10, daily: 8, publishedISO: '2026-12-07' },
    },
    {
      slug: 'jeonbuk-ai-public-agent',
      title: '전북 Open WebUI 빌더 하네스 구축 사례로 본 공공부문 1인 1에이전트의 기술적 대안',
      date: '2026. 12. 05',
      category: '기술정책 연구노트',
      href: '/blog/jeonbuk-ai-public-agent.html',
      author: '신성진',
      publishTime: '17:00:00',
      dek: '중앙집중형·개인 실행형·브라우저 분산형. 전북AI 공개 자료와 자체 VibeStack 실험을 같은 눈높이에서 비교하고, 공공기관이 "1인 1에이전트"를 꺼낼 때 무엇을 먼저 정해야 하는지 — DRM·칸막이·검증 단계 — 를 정리한 연구노트.',
      views: { base: 10, daily: 8, publishedISO: '2026-12-05' },
    },
    {
      slug: 'november-2026-model-wave',
      title: '최근 2주, AI 모델이 한꺼번에 쏟아졌다 — 제미나이 4 하이드로젠·카본, 클로드 페이블 5.2, 뮤즈 엠버',
      date: '2026. 11. 14',
      category: 'AI 모델 동향 · 큐레이션',
      href: '/blog/november-2026-model-wave.html',
      author: '신성진',
      publishTime: '12:00:00',
      dek: '2026년 11월 초, 구글은 제미나이 4에 카본과 하이드로젠을 얹고 앤트로픽은 클로드 페이블 5.2를, 메타는 뮤즈 엠버를 내놓았습니다. 같은 2주 안에 오픈AI의 보안·이미지 모델, 큐웬4 미리보기, 카카오 의사결정 모델까지 겹쳤습니다. 공식 발표만 모아 출시일·가격·접근 범위를 정리합니다.',
      views: { base: 10, daily: 8, publishedISO: '2026-11-14' },
    },
    {
      slug: 'public-ai-not-freelancer',
      title: '이 열기가 금지령으로 끝나지 않으려면 — 사이트 300개를 만들어 본 사람이 공공 바이브코딩에 바라는 것',
      date: '2026. 10. 27',
      category: '공공 AX',
      href: '/blog/public-ai-not-freelancer.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: 'AI로 상상을 현실로 만드는 열기는 공공을 바꿀 가장 큰 기회다. 그 열기를 함께 만든 사람으로서 묻는다 — 만든 것 중 무엇이 남는가. 틀려도 정상처럼 보이는 마지막 화면, 사라지는 사이트, 숨는 AI 사용자, 그리고 사고 한 번에 금지령으로 끝나지 않기 위한 실험·임시 활용·본격 활용의 다리.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-27' },
    },
    {
      slug: 'inception-mercury-studio',
      title: '타자기가 아니라 화가 — Inception Mercury(dLLM)와 체험 사이트 사용법',
      date: '2026. 10. 21',
      category: 'AI 모델 해설 · 체험 가이드',
      href: '/blog/inception-mercury-studio.html',
      author: '신성진',
      publishTime: '10:00:00',
      dek: 'ChatGPT·Claude·Gemini는 글자를 한 개씩 쓰고, Inception의 Mercury는 문장 전체를 동시에 그린다. 스탠퍼드 Stefano Ermon이 세운 Inception Labs, 입력 1M당 $0.10·1,000 tok/s의 Mercury 3, OpenAI 호환 API — 그리고 수강생이 직접 체험할 수 있는 사이트의 네 가지 탭(라이브 테스트·속도 레이스·디노이징 랩·원리&스펙) 사용법.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-21' },
    },
    {
      slug: 'ai-native-organization',
      title: 'AI 네이티브 환경은 오늘 시작하는 조직의 것이다',
      date: '2026. 10. 19',
      category: 'AI 거버넌스 · 조직론',
      href: '/blog/ai-native-organization.html',
      author: '신성진',
      publishTime: '10:00:00',
      dek: '격차는 규모가 아니라 연식(年式)이다. 1인 사업자 1인당 매출 348만 달러 vs 일반 SaaS 58만 달러, CIO 84%가 레거시로 AI 프로젝트 취소, 한국 공공은 2026년에야 업무망에서 챗GPT 시범 도입. 공공·대기업·학교가 "개인은 쓰는데 조직은 못 쓰는" 상태를 벗어나는 세 가지 길.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-19' },
    },
    {
      slug: 'cloudflare-deno-celld',
      title: 'Cloudflare가 Deno 팀을 품었다 — 진짜 핵심은 celld다',
      date: '2026. 10. 12',
      category: '에이전트 인프라',
      href: '/blog/cloudflare-deno-celld.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '2026년 10월 9일, Deno 팀 전원이 Cloudflare에 합류했다. 뉴스의 핵심은 인수가 아니라 celld — Workers·Durable Objects 앱을 기관 자체 서버에서 돌리게 해주는 오픈소스다. 같은 코드를 클라우드와 자체 서버 중 골라 실행하는 구조, Astro·VoidZero·Deno로 이어진 수직 통합, 그리고 폐쇄망 도입 전에 확인할 것들.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-12' },
    },
    {
      slug: 'local-semantic-search',
      title: 'EmbeddingGemma 2로 만드는 로컬 시맨틱 검색 — AI가 만든 의미 지도를 탐색한다',
      date: '2026. 10. 7',
      category: '로컬 AI',
      href: '/blog/local-semantic-search.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '서버도 API도 없이 브라우저에서 돌아가는 의미 기반 검색을 직접 만들어 봤다. 어제 공개된 EmbeddingGemma 2로 언어를 좌표로 바꾸고, 검색은 수학이 한다. 이것은 RAG에서 G(생성)를 뺀 구조 — 환각 원천 차단, 비용 없음, 자료 유출 없음, 오프라인 작동. 폐쇄망 조직이 가장 먼저 가질 수 있는 AI.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-07' },
    },
    {
      slug: 'embeddinggemma-2-airgapped-rag',
      title: 'EmbeddingGemma 2: 폐쇄망에서도 돌아가는 멀티모달 RAG, 1세대와 무엇이 달라졌나',
      date: '2026. 10. 7',
      category: 'AI 인프라 실무',
      href: '/blog/embeddinggemma-2-airgapped-rag.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '2026년 10월 구글이 공개한 EmbeddingGemma 2. 텍스트 전용이던 1세대와 달리 글·코드·이미지·영상·오디오를 하나의 벡터 공간에 넣고, Apache 2.0으로 기관 내부에서 돌아간다. 1세대와의 수치 비교, 모듈형 구조와 8K 예산, float16·차원 축소·접두어 같은 모델 카드 주의사항, 그리고 공공기관 폐쇄망 RAG 구성 예시와 도입 전 점검 목록.',
      views: { base: 10, daily: 8, publishedISO: '2026-10-07' },
    },
    {
      slug: 'system-one-jev',
      title: 'AI에게 말을 시키지 말고, 판단만 시켜라 — System One과 Jev',
      date: '2026. 9. 19',
      category: '에이전트 트렌드',
      href: '/blog/system-one-jev.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: 'TypeSafe AI가 공개한 System One Model과 Jev. 문장을 생성하지 않고 선택지에 대한 판단과 확률만 돌려주는 새 모델 계보다. Choice·Score·Noul, RLCD와 Confidence, "hallucination이 없다"는 말의 정확한 뜻, 그리고 Cloudflare·Vercel·OpenRouter에서 지금 바로 써보는 법 — LLM은 생각하고, Jev는 판단하고, 코드는 실행한다.',
      views: { base: 10, daily: 8, publishedISO: '2026-09-19' },
    },
    {
      slug: 'llm-does-nothing',
      title: 'LLM은 아무것도 못한다 — 도구를 쥐는 순간 에이전트가 된다',
      date: '2026. 8. 19',
      category: '바이브코딩',
      href: '/blog/llm-does-nothing.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: 'LLM 홀로는 글을 읽고 쓸 뿐이다. 검색 API, 파워쉘·CMD, 파이썬, 브라우저, MCP, RAG를 쥐어줄 때 에이전트가 완성된다. 챗봇의 시대가 막을 내리는 이유, 바이브코딩에 대한 편견, 그리고 사무직이 LLM을 PC의 손발로 만드는 일곱 가지 경로 — 도식 한 장으로 정리한 에이전트의 원리.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-19' },
    },
    {
      slug: 'agent-harness-terminology',
      title: "AI 에이전트 시대의 '하네스(Harness)', 도대체 무엇인가",
      date: '2026. 8. 7',
      category: '에이전트 운영론',
      href: '/blog/agent-harness-terminology.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: 'Claude Code도 하네스, 플러그인도 하네스? Microsoft·Anthropic·OpenAI 공식 문서를 나란히 놓고 확인한 하네스의 실제 경계. test harness에서 이어진 용어의 계보, 그리고 Model·Harness·Extension·Environment·Orchestrator 5층 분류 — 출처 15개로 정리한 용어 지도.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-07' },
    },
    {
      slug: 'micro-innovation-to-national-ax',
      title: '미시적 AI 혁신은 어떻게 국가적 AX로 이어지는가',
      date: '2026. 8. 3',
      category: 'AX 전략론',
      href: '/blog/micro-innovation-to-national-ax.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '국가 전략은 거시적 혁신을 말하지만, 현장은 법령 검색의 불편 같은 작은 문제에서 출발한다. 광진구 주무관의 MCP, 국가 데이터 MCP 개방, 그리고 아래에서 위로 올라가는 AX의 다섯 단계 — 거대한 전략과 직원 업무 사이의 간극을 메우는 경로.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-03' },
    },
    {
      slug: 'prompt-to-agent-4',
      title: '질문의 시대는 끝났다 ④ 바이브코딩, 골목길, 그리고 네 개의 질문',
      date: '2026. 8. 1',
      category: '시리즈 · 질문의 시대는 끝났다 · 4편',
      href: '/blog/prompt-to-agent-4.html',
      author: '신성진',
      publishTime: '10:30:00',
      dek: '한 공무원이 자기 골목길을 치웠더니, 중앙부처가 같은 방식으로 국가 데이터를 열었다. 코닥·국가법령정보 MCP에서 KOSIS MCP까지 — 그리고 모든 AI 도입 안건 앞에 붙여야 할 Cheaper·Better·Faster·Easier 네 개의 질문. 특강 시리즈 완결편.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-01' },
    },
    {
      slug: 'prompt-to-agent-3',
      title: '질문의 시대는 끝났다 ③ 중간관리자, AX팀, 그리고 튀는 사람',
      date: '2026. 8. 1',
      category: '시리즈 · 질문의 시대는 끝났다 · 3편',
      href: '/blog/prompt-to-agent-3.html',
      author: '신성진',
      publishTime: '10:00:00',
      dek: '중간관리자는 컨텍스트를 만드는 사람이다. AX팀의 최소 조합은 업무·도구·조직을 아는 세 사람이다. AI를 잘 쓰는 사람은 뽑는 것이 아니라 교육으로 발굴하는 것이다 — 기관 전환에서 사람의 자리를 다루는 3편.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-01' },
    },
    {
      slug: 'prompt-to-agent-2',
      title: '질문의 시대는 끝났다 ② RAG 구축의 시대를 지나, 에이전트를 향해',
      date: '2026. 8. 1',
      category: '시리즈 · 질문의 시대는 끝났다 · 2편',
      href: '/blog/prompt-to-agent-2.html',
      author: '신성진',
      publishTime: '09:30:00',
      dek: '청크 RAG, 문서 통째 읽기, 에이전틱 검색, MCP 직접 연결 — 문서를 쪼개는 방식 자체를 다시 물어야 한다. 발주서에 무엇을 만들지보다 누가 함께 만들지를 먼저 쓰는 AI 사업, 그리고 기술보다 업무와 사람을 먼저 보는 리더의 순서.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-01' },
    },
    {
      slug: 'prompt-to-agent-1',
      title: '질문의 시대는 끝났다 ① 기술은 네 번 이동했다 — 프롬프트 · 컨텍스트 · 하네스 · 피지컬 AI',
      date: '2026. 8. 1',
      category: '시리즈 · 질문의 시대는 끝났다 · 1편',
      href: '/blog/prompt-to-agent-1.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '빅3가 같은 달에 내놓은 것은 챗봇이 아니라 에이전트였다. 프롬프트 → 컨텍스트 → 하네스 → 피지컬 AI, 지난 3년 AI 활용의 중심이 네 번 이동한 궤적을 공공기관 관리자·실무자의 눈높이로 정리한 특강 시리즈 1편.',
      views: { base: 10, daily: 8, publishedISO: '2026-08-01' },
    },
    {
      slug: 'llm-wiki-anatomy',
      title: '옵시디언을 깔기 전에, 검색 문장 세 개를 먼저 써라',
      date: '2026. 7. 4',
      category: '에이전트 운영론',
      href: '/blog/llm-wiki-anatomy.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '위키는 저장소가 아니라 검색 계약이다. RAG vs Wiki vs DB 논쟁은 가짜 논쟁이다 — 같은 온톨로지의 다른 물질화일 뿐. 카파시가 말한 것은 패턴이지 도구가 아니었다. 구글 OKF가 같은 결론에 도달한 이유.',
      views: { base: 10, daily: 8, publishedISO: '2026-07-04' },
    },
    {
      slug: 'harness-is-not-a-label',
      title: '하네스라는 말이 너무 쉬워졌다',
      date: '2026. 6. 7',
      category: '에이전트 운영론',
      href: '/blog/harness-is-not-a-label.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '하네스는 에이전트 팀 이름표가 아니다. LLM이 grep으로 찾고, bash로 실행하고, loop로 고치고, verifier로 검증하고, trace로 증거를 남기게 만드는 실행 통제 구조다. 검색·실행·반복·검증·로그가 없으면 하네스가 아니라 에이전트 오케스트레이션이다.',
      views: { base: 10, daily: 8, publishedISO: '2026-06-07' },
    },
    // HIDDEN:김태유     {
    // HIDDEN:김태유       slug: 'people-first-design',
    // HIDDEN:김태유       title: '좋은 기획은 기능이 아니라 사람을 먼저 본다',
    // HIDDEN:김태유       date: '2026. 5. 30',
    // HIDDEN:김태유       category: 'AI 설계론',
    // HIDDEN:김태유       href: '/blog/people-first-design.html',
    // HIDDEN:김태유       author: '김태유',
    // HIDDEN:김태유       publishTime: '09:00:00',
    // HIDDEN:김태유       dek: 'AI 도구를 도입했는데 직원들이 안 쓴다면, 문제는 모델이 아니라 설계다. 도구를 도입하지 말고 사람의 하루를 재설계하라. 사람은 정답보다 통제감을 원하고, 신뢰는 성능이 아니라 예측 가능성에서 온다.',
    // HIDDEN:김태유       views: { base: 10, daily: 6, publishedISO: '2026-05-30' },
    // HIDDEN:김태유     },
    {
      slug: 'karpathy-ghost-intelligence',
      title: '코드가 사라진 자리에 무엇이 들어오는가 — 안드레이 카파시 인터뷰 정리',
      date: '2026. 5. 23',
      category: '큐레이션 · AI 사고론',
      href: '/blog/karpathy-ghost-intelligence.html',
      author: '신성진',
      publishTime: '09:00:00',
      dek: '소프트웨어 3.0, 2023년 12월의 분기점, 들쭉날쭉한 지능, 유령 비유, 바이브 코딩과 에이전틱 엔지니어링, 채용 방식의 전환, 싱킹과 이해의 구분, 오토 리서치, 지능이라는 기적까지. 카파시의 최근 인터뷰에서 건진 여덟 가지 통찰을 비전공자 어휘로 옮깁니다.',
      views: { base: 20, daily: 8, publishedISO: '2026-05-23' },
    },
    {
      slug: 'google-io-2026-summary',
      title: 'Google I/O 2026 키노트 요약 — Gemini Omni·3.5 Flash·Spark가 그리는 다음 자리',
      date: '2026. 5. 21',
      category: '큐레이션 · 키노트 해설',
      href: '/blog/google-io-2026-summary.html',
      author: 'CDSA 편집팀',
      authorType: 'Organization',
      publishTime: '10:00:00',
      dek: 'Gemini Omni, 3.5 Flash, Spark, Anti-Gravity, UCP·AP2, 오디오 글라스. 구글 I/O 2026 키노트 47분을 비개발자가 회사에서 그대로 옮길 수 있는 산문체로 정리했습니다. 본문 끝의 편집자 노트에 작년 I/O와 무엇이 달라졌는지 차별화 포인트 여섯을 모았습니다.',
      views: { base: 80, daily: 8, publishedISO: '2026-05-21' },
    },
    {
      slug: 'hermes-agent',
      title: 'Hermes Agent 설치와 첫 대화 — 자라는 에이전트 따라 해보기',
      date: '2026. 5. 9',
      category: 'AI 도구 입문',
      href: '/blog/hermes-agent.html',
      author: '신성진',
      publishTime: '16:00:00',
      dek: '터미널을 한 번도 써본 적 없는 분을 가정하고 다시 쓴, Nous Research Hermes Agent 입문 가이드. 설치 한 줄, LLM 두뇌 연결, 첫 한국어 대화, 그리고 책상 정리부터 정해진 시간 자동 실행까지 다섯 갈래 활용까지.',
      views: { base: 30, daily: 4, publishedISO: '2026-05-09' },
    },
    {
      slug: 'huggingface-for-beginners-3',
      title: '고른 모델을 어디에 쓰나 — 행정 문서, 민원, 회의록, 그리고 RAG',
      date: '2026. 5. 9',
      category: '시리즈 · 허깅페이스 모델 읽기 · 3편',
      href: '/blog/huggingface-for-beginners-3.html',
      author: '신성진',
      publishTime: '15:00:00',
      dek: '공문 초안, 민원 답변, 회의록 요약, 내부 규정 질의응답, 그리고 검색 기반 생성(RAG). 비개발자가 가장 먼저 시도해 볼 만한 다섯 가지 자리를 한 호흡 산문으로 정리한 시리즈 마지막 편.',
      views: { base: 40, daily: 5, publishedISO: '2026-05-09' },
    },
    {
      slug: 'huggingface-for-beginners-2',
      title: '허깅페이스 모델 안쪽 들여다보기 — 학습 데이터, 튜닝, 파라미터, 파일들',
      date: '2026. 5. 9',
      category: '시리즈 · 허깅페이스 모델 읽기 · 2편',
      href: '/blog/huggingface-for-beginners-2.html',
      author: '신성진',
      publishTime: '14:30:00',
      dek: 'SFT·RLHF·DPO·LoRA·QLoRA, 그리고 config.json·tokenizer·safetensors. 모델 카드의 절반을 차지하는 어려운 단어들을 일상 어휘로 옮긴 두 번째 편.',
      views: { base: 50, daily: 6, publishedISO: '2026-05-09' },
    },
    {
      slug: 'huggingface-for-beginners-1',
      title: '허깅페이스 모델 페이지, 비개발자가 처음 봐야 할 다섯 가지',
      date: '2026. 5. 9',
      category: '시리즈 · 허깅페이스 모델 읽기 · 1편',
      href: '/blog/huggingface-for-beginners-1.html',
      author: '신성진',
      publishTime: '14:00:00',
      dek: '영어로 빼곡한 모델 카드 앞에서 막막했다면. 라이선스, 모델명, instruct 여부, 한국어, 크기 — 처음 봐야 할 다섯 가지 판단축으로 정리한 시리즈 1편.',
      views: { base: 60, daily: 7, publishedISO: '2026-05-09' },
    },
    {
      slug: 'claude-keynote-2026-explainer',
      title: 'Code with Claude 2026 키노트 — 비개발자가 알아둘 것만 풀어 씁니다',
      date: '2026. 5. 9',
      category: '큐레이션 · 키노트 해설',
      href: '/blog/claude-keynote-2026-explainer.html',
      author: 'CDSA 편집팀',
      authorType: 'Organization',
      publishTime: '10:00:00',
      dek: 'Managed Agents, Multi-Agent Orchestration, Outcomes, Dreaming, Routines, CI Autofix. 앤트로픽 키노트 47분에 등장한 핵심 용어를 비개발자 어휘로 옮긴 다섯 화두. "모델은 지수곡선, 조직은 직선" 그 간격을 메우는 무기들.',
      views: { base: 110, daily: 11, publishedISO: '2026-05-09' },
    },
    {
      slug: 'claude-keynote-2026-transcript',
      title: 'Code with Claude 2026 키노트 — 전체 한국어 전사록',
      date: '2026. 5. 9',
      category: '자료 · 전사록',
      href: '/blog/claude-keynote-2026-transcript.html',
      author: 'CDSA 편집팀',
      authorType: 'Organization',
      publishTime: '10:30:00',
      dek: '앤트로픽이 진행한 2026 Code with Claude 오프닝 키노트의 47분짜리 발화 전체를 발표자별·타임스탬프별로 한국어로 옮긴 전사록. CPO 오프닝부터 Boris Cherny의 AcmePay·Routines 시연까지 다섯 섹션 구조.',
      views: { base: 60, daily: 6, publishedISO: '2026-05-09' },
    },
    {
      slug: 'ai-floor-and-ceiling',
      title: 'AI가 끌어올린 바닥, 우리의 천장은 어디인가',
      date: '2026. 5. 8',
      category: '큐레이션 · AI 시대 일하기',
      href: '/blog/ai-floor-and-ceiling.html',
      author: '최홍찬',
      dek: '1839년 사진기가 발명되었을 때 회화는 죽지 않았다. 천장이 더 높이 올라갔을 뿐. 구글 테크 리드 최홍찬이 길어 올린 세 가지 화두 — FOMO를 다스리는 법, 책임은 외주화할 수 없다, 그리고 비판적 사고력.',
      views: { base: 80, daily: 9, publishedISO: '2026-05-08' },
    },
    // HIDDEN:김태유     {
    // HIDDEN:김태유       slug: 'ai-hegemony-2026',
    // HIDDEN:김태유       title: '2026 AI 패권 전쟁 — 더 이상 모델 싸움이 아닙니다',
    // HIDDEN:김태유       date: '2026. 4. 24',
    // HIDDEN:김태유       category: 'AI 산업 분석',
    // HIDDEN:김태유       href: '/blog/ai-hegemony-2026.html',
    // HIDDEN:김태유       author: '김태유',
    // HIDDEN:김태유       dek: '지능보다 빠른 것은 에너지·인터페이스·몸이었다. 메타의 원자력 20년 계약, 오픈AI Operator의 인터페이스 소멸, 1X NEO 2만 달러 휴머노이드 — 네 거인은 이제 같은 전쟁을 다른 무기로 치르는 것이 아니라 네 개의 다른 전쟁을 치른다. 김태유 박사의 AI 산업 지형 리포트.',
    // HIDDEN:김태유       views: { base: 250, daily: 16, publishedISO: '2026-04-24' },
    // HIDDEN:김태유     },
    {
      slug: 'ai-value-gap-2026',
      title: '2026 생성형 AI 가치 격차 — 88%가 도입했는데 왜 6%만 이익을 보는가',
      date: '2026. 4. 23',
      category: 'AI 경영 리포트',
      href: '/blog/ai-value-gap-2026.html',
      author: '신성진',
      dek: '맥킨지·PwC·BCG·가트너가 2026년 1분기에 쏟아낸 리서치가 같은 결론으로 수렴한다. 월스트리트 6대 은행의 470억 달러 이익과 1만 5천 명 감원, 한국은행 BOKI와 LG전자 288배 분석 가속화까지 — 실험의 해는 끝났고 결산이 시작됐다. 신성진 대표 · Claude Deep Research 공동 작성.',
      views: { base: 480, daily: 22, publishedISO: '2026-04-23' },
    },
    {
      slug: 'search-vs-delegate',
      title: 'AI를 써도 업무가 빨라지지 않는 진짜 이유',
      date: '2026. 4. 22',
      category: 'AI 활용론',
      href: '/blog/search-vs-delegate.html',
      author: '이중균',
      dek: 'AI를 네이버·구글처럼 검색하고 있다면, 지금부터 접근을 완전히 바꿔야 한다. 주산반이 사라졌듯 지금의 검색 습관도 사라진다. 검색이 아니라 위임이다.',
      views: { base: 560, daily: 15, publishedISO: '2026-04-22' },
    },
    {
      slug: 'step-by-step-thinking',
      title: '단계별 사고가 사람과 AI 모두에게 더 좋은 결과를 맺는다',
      date: '2026. 4. 21',
      category: 'AI 사고론',
      href: '/blog/step-by-step-thinking.html',
      author: '이중균',
      dek: '"Let\'s think step by step" 한 문장이 산술 정답률을 17.7%에서 78.7%로 올렸다. Chain-of-Thought부터 추론 모델 시대까지 — 인지과학과 LLM 연구가 똑같이 말하는 원리.',
      views: { base: 660, daily: 17, publishedISO: '2026-04-21' },
    },
    {
      slug: 'ai-problem-solving',
      title: 'AI가 똑똑해져도 당신의 업무가 안 바뀌는 이유',
      date: '2026. 4. 20',
      category: 'AI 문제해결론',
      href: '/blog/ai-problem-solving.html',
      author: '이중균',
      dek: "문제는 기술이 아니다. AI를 '도구'로 보는 순간, 가장 중요한 질문을 놓친다. 문서 · 데이터 · 바이브코딩 세 톱니바퀴가 맞물려야 비로소 '문제 해결'이 된다는, 이중균 대표의 AI 문제해결론.",
      views: { base: 1020, daily: 18, publishedISO: '2026-04-20' },
    },
    // HIDDEN:김태유     {
    // HIDDEN:김태유       slug: 'agent-as-workflow',
    // HIDDEN:김태유       title: 'AI Agent는 챗봇이 아니라 일하는 방식입니다',
    // HIDDEN:김태유       date: '2026. 4. 19',
    // HIDDEN:김태유       category: '에이전트 운영론',
    // HIDDEN:김태유       href: '/blog/agent-as-workflow.html',
    // HIDDEN:김태유       author: '김태유',
    // HIDDEN:김태유       dek: '챗봇은 "뭘 알고 싶어?"에 답하지만, 에이전트는 "뭘 해야 해?"에 답한다. 더 좋은 모델의 문제가 아니라 일을 쪼개고 굴리는 구조의 문제다. OpenClaw 기준으로 풀어 보는 에이전트 운영론 시리즈의 첫 편.',
    // HIDDEN:김태유       views: { base: 1220, daily: 20, publishedISO: '2026-04-19' },
    // HIDDEN:김태유     },
    {
      slug: 'domain-daxist',
      title: '시민데이터과학자에서 Domain-DAXist로 진화',
      date: '2026. 4. 18',
      category: 'Domain-DAXist',
      href: '/blog/domain-daxist.html',
      author: '현중균',
      dek: "생성형 AI 시대, 기획·디자인·개발의 경계가 '묽어지고' 있다. 알파고 이후의 데이터 석유 시대, 시민 데이터 과학자, 그리고 LLM 이후 — 자신의 도메인을 바탕으로 DX·AX를 스스로 주도하는 새 인재상을 정의하는 연재의 첫 편.",
      views: { base: 1380, daily: 22, publishedISO: '2026-04-18' },
    },
    // HIDDEN:김태유     {
    // HIDDEN:김태유       slug: 'gemini-worker',
    // HIDDEN:김태유       title: 'AI 시대, 직장인의 일은 어떻게 바뀌는가',
    // HIDDEN:김태유       date: '2026. 4. 18',
    // HIDDEN:김태유       category: 'Gemini 업무론',
    // HIDDEN:김태유       href: '/blog/gemini-worker.html',
    // HIDDEN:김태유       author: '김태유',
    // HIDDEN:김태유       dek: '직접 생산하는 사람에서 설계하고 검수하는 사람으로. 회의·이메일·보고서가 재배치되는 자리, 그리고 Gemini가 업무 흐름 속으로 들어오는 방법. 집필 중인 단행본 「직장인을 위한 Gemini 업무 활용법」 1장 초고.',
    // HIDDEN:김태유       views: { base: 1640, daily: 26, publishedISO: '2026-04-18' },
    // HIDDEN:김태유     },
    {
      slug: 'working-governance',
      title: '작동하는 거버넌스, 바닥에서 올라오는 AX',
      date: '2026. 4. 14',
      category: 'AX 거버넌스',
      href: '/blog/working-governance.html',
      author: '신성진',
      dek: '막는 정책에서 작동하는 거버넌스로. 폐쇄망에서 실제로 돌아가는 여덟 가지 증거, 골목길의 문제, 그리고 거버넌스 5층위의 3·4·5층을 채우는 이야기.',
      views: { base: 2100, daily: 28, publishedISO: '2026-04-14' },
    },
    {
      slug: 'multi-agent-patterns',
      title: '멀티 에이전트 7가지 유형, 쓸모 있게 정리하기',
      date: '2026. 4. 1',
      category: '에이전트 아키텍처',
      href: '/blog/multi-agent-patterns.html',
      author: '신성진',
      dek: "SNS 타임라인에 자주 도는 '멀티 에이전트 7가지 패턴'을 실무 기준으로 풀어 본다. 오케스트레이터부터 자기성찰형까지. 본질은 통제 구조와 실행 순서 두 축이다.",
      views: { base: 2400, daily: 22, publishedISO: '2026-04-01' },
    },
    {
      slug: 'mcp-client',
      title: 'MCP 클라이언트를 직접 만들 때 왜 에이전트 서버가 핵심인가',
      date: '2026. 4. 1',
      category: 'MCP 실무',
      href: '/blog/mcp-client.html',
      author: '신성진',
      dek: '도구라는 말은 편하지만 손에 잘 잡히지 않는다. 채팅창 뒤에 무엇이 있어야 MCP 클라이언트가 제대로 작동하는가. 기능을 네 가지 유형으로 풀어 본 현실적인 지도.',
      views: { base: 1720, daily: 14, publishedISO: '2026-04-01' },
    },
    {
      slug: 'harness',
      title: '하네스라는 단어, 한 걸음 더 들어가 보기',
      date: '2026. 3. 25',
      category: 'AI 도구론',
      href: '/blog/harness.html',
      author: '신성진',
      dek: '용어를 아는 것은 좋은 출발점이다. 다만 그 자리에서 한 걸음만 더 들어가면, 훨씬 또렷하게 보이는 풍경이 있다. 60줄짜리 파이썬부터 Claude Code까지, 하네스의 실체를 파일과 폴더 단위로 내려가 본 기록.',
      views: { base: 1950, daily: 13, publishedISO: '2026-03-25' },
    },
    {
      slug: 'mcp-server',
      title: 'MCP 서버의 원리, 전문기술이지만 쉽게 이해하기',
      date: '2026. 3. 18',
      category: 'MCP 심화',
      href: '/blog/mcp-server.html',
      author: '신성진',
      dek: '기능 목록·입력 형식·실행 코드·결과 반환. 거창한 마법이 아니라 네 가지 뼈대로 풀어 본 MCP 서버의 내부 구조. 일반 API 서버와 무엇이 다른가부터 왜 필요한가까지.',
      views: { base: 2300, daily: 14, publishedISO: '2026-03-18' },
    },
    {
      slug: 'mcp-guide',
      title: 'MCP 서버·클라이언트·에이전트 서버 입문 가이드',
      date: '2026. 3. 11',
      category: 'MCP 입문',
      href: '/blog/mcp-guide.html',
      author: '신성진',
      dek: 'MCP는 한 마디로 무엇인가. 서버와 클라이언트와 에이전트 서버는 어떻게 다른가. 식당 비유로 풀어 본 입문 지도. 그리고 초보자가 직접 만들 때 어디서부터 시작해야 하는지까지.',
      views: { base: 2900, daily: 18, publishedISO: '2026-03-11' },
    },
    {
      slug: 'what-is-agent',
      title: 'ChatGPT에 코드 물어보는 것도 AI 에이전트일까?',
      date: '2026. 3. 4',
      category: '에이전트 개념',
      href: '/blog/what-is-agent.html',
      author: '신성진',
      dek: '프롬프팅·워크플로우·에이전트·에이전틱 AI·하네스 — 섞여 쓰이는 이 단어들을 운전 비유 하나로 정리한다. 진짜 구분선은 "AI가 다음에 뭘 할지 누가 정하는가"다.',
      views: { base: 3800, daily: 14, publishedISO: '2026-03-04' },
    },
  ];

  function getCurrentSlug() {
    const path = window.location.pathname;
    const match = POSTS.find((p) => path.endsWith(p.href) || path.endsWith('/' + p.slug + '.html'));
    return match ? match.slug : null;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatViews(n) {
    return Math.round(n).toLocaleString('ko-KR');
  }

  // 발행일로부터 경과 일수 (KST 자정 기준, 음수는 0으로 클램핑)
  function daysSince(publishedISO) {
    if (!publishedISO) return 0;
    const pub = new Date(publishedISO + 'T00:00:00+09:00');
    const ms = Date.now() - pub.getTime();
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  }

  // base + daily * 경과일수 — 결정적, 재방문 시에도 안정적인 카운트
  function computeViews(post) {
    if (!post || !post.views) return null;
    const v = post.views;
    return v.base + v.daily * daysSince(v.publishedISO);
  }

  function renderLeftSidebar() {
    const list = document.querySelector('.blog-left-list');
    if (!list) return;
    const current = getCurrentSlug();
    list.innerHTML = POSTS.map((p) => {
      const isCurrent = p.slug === current;
      const views = computeViews(p);
      const viewsHtml = views !== null
        ? '<span class="li-views">' + formatViews(views) + '</span>'
        : '';
      return (
        '<li' + (isCurrent ? ' class="current"' : '') + '>' +
          '<a href="' + p.href + '">' +
            '<span class="li-date">' + escapeHtml(p.date) +
              '<span class="li-category">' + escapeHtml(p.category) + '</span>' +
            '</span>' +
            '<span class="li-title">' + escapeHtml(p.title) + '</span>' +
            viewsHtml +
          '</a>' +
        '</li>'
      );
    }).join('');
  }

  function extractCleanH2Text(h2) {
    const clone = h2.cloneNode(true);
    const num = clone.querySelector('.num');
    if (num) num.remove();
    return clone.textContent.trim();
  }

  function renderTOC() {
    const toc = document.querySelector('.blog-toc');
    if (!toc) return;
    const headings = document.querySelectorAll('article h2[id]');
    if (headings.length === 0) {
      toc.innerHTML = '<li style="color:var(--ink-mute);font-style:italic">섹션 없음</li>';
      return;
    }
    toc.innerHTML = Array.from(headings).map((h) => {
      const text = extractCleanH2Text(h);
      return '<li data-id="' + h.id + '"><a href="#' + h.id + '">' + escapeHtml(text) + '</a></li>';
    }).join('');
  }

  function setupScrollSpy() {
    const headings = document.querySelectorAll('article h2[id]');
    if (headings.length === 0) return;
    const tocLis = document.querySelectorAll('.blog-toc li');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            tocLis.forEach((li) => {
              li.classList.toggle('active', li.dataset.id === id);
            });
          }
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    headings.forEach((h) => observer.observe(h));
  }

  function setupHamburger() {
    const burger = document.querySelector('.blog-hamburger');
    const sidebar = document.querySelector('.blog-left');
    const overlay = document.querySelector('.blog-overlay');
    if (!burger || !sidebar || !overlay) return;
    const toggle = () => {
      sidebar.classList.toggle('open');
      overlay.classList.toggle('open');
    };
    burger.addEventListener('click', toggle);
    overlay.addEventListener('click', toggle);
  }

  // 인덱스(/blog/) 페이지 — 카드 리스트를 POSTS에서 자동 렌더링
  function renderIndexCards() {
    const list = document.getElementById('posts-list');
    if (!list) return;
    list.innerHTML = POSTS.map((p) => {
      return (
        '<article class="post">' +
          '<div class="post-meta">' +
            '<span class="post-date">' + escapeHtml(p.date) + '</span>' +
            '<span class="post-category">' + escapeHtml(p.category) + '</span>' +
          '</div>' +
          '<div class="post-body">' +
            '<a href="' + p.href + '">' +
              '<h2 class="post-title">' + escapeHtml(p.title) + '</h2>' +
              '<p class="post-dek">' + escapeHtml(p.dek || '') + '</p>' +
              '<span class="post-readmore">읽기 →</span>' +
            '</a>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  // 인덱스(/blog/) 페이지 — Blog Schema JSON-LD를 POSTS에서 자동 생성
  function renderIndexJsonLd() {
    const slot = document.getElementById('blog-jsonld');
    if (!slot) return;
    const blogPost = POSTS.map((p) => {
      const time = p.publishTime || '09:00:00';
      const datePub = (p.views && p.views.publishedISO ? p.views.publishedISO : '') + 'T' + time + '+09:00';
      return {
        '@type': 'BlogPosting',
        headline: p.title,
        url: 'https://cdsa.kr' + p.href,
        datePublished: datePub,
        author: {
          '@type': p.authorType || 'Person',
          name: p.author || 'CDSA 편집팀',
        },
        articleSection: p.category,
      };
    });
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'CDSA 블로그 · 현장의 기록',
      description: 'AI와 데이터, 그리고 일하는 방식에 대해 협회 전문가들이 남기는 기록.',
      url: 'https://cdsa.kr/blog/',
      publisher: {
        '@type': 'Organization',
        name: '한국데이터사이언티스트협회',
        url: 'https://cdsa.kr',
        logo: { '@type': 'ImageObject', url: 'https://cdsa.kr/og-image.png' },
      },
      inLanguage: 'ko-KR',
      blogPost: blogPost,
    };
    slot.textContent = JSON.stringify(data, null, 2);
  }

  // 현재 글의 byline 우측에 "· 조회 X,XXX" 추가
  function renderViewCount() {
    const slug = getCurrentSlug();
    if (!slug) return;
    const post = POSTS.find((p) => p.slug === slug);
    const views = computeViews(post);
    if (views === null) return;

    const byline = document.querySelector('.byline');
    if (!byline) return;

    // byline의 마지막 span(보통 발행일)에 조회수 추가
    const spans = byline.querySelectorAll('span');
    if (spans.length === 0) return;
    const dateSpan = spans[spans.length - 1];
    if (dateSpan.querySelector('.view-count')) return; // 중복 방지

    const sep = document.createElement('span');
    sep.textContent = ' · ';
    sep.style.cssText = 'color:var(--rule);';
    const vc = document.createElement('span');
    vc.className = 'view-count';
    vc.style.cssText = 'color:var(--clay-deep);font-weight:500;letter-spacing:0.02em;';
    vc.textContent = '조회 ' + formatViews(views);
    dateSpan.appendChild(sep);
    dateSpan.appendChild(vc);
  }

  function init() {
    renderLeftSidebar();
    renderTOC();
    setupScrollSpy();
    setupHamburger();
    renderViewCount();
    // 인덱스 페이지 전용 (개별 글 페이지에서는 대상 요소가 없어 noop)
    renderIndexCards();
    renderIndexJsonLd();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
