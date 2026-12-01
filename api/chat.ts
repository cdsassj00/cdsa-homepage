import type { VercelRequest, VercelResponse } from '@vercel/node';

// CDSA 사이트 도우미 챗봇 — OpenRouter 경유 (모델은 환경변수로 교체 가능)
const DEFAULT_MODEL = 'anthropic/claude-haiku-4.5';
const FALLBACK_MODELS = ['google/gemini-2.5-flash'];

// ── AI 아카데미우스 지식 ──
// 아래 <academius> 구간은 academius3d/hub_refine/patch_chat.py 가 과정 원고(hub/data.py · course_pages/content.py)와
// 개강 설정(hub_refine/open_config.py)에서 만들어 넣는다. 과정이나 개강 회차를 고치고 make.py 를 돌리면 함께 바뀐다.
// 이 구간은 직접 고치지 말 것.
type AcdCourse = { title: string; meta: string; desc: string; makes: string; url: string };
type AcdOpen = { key: string; name: string; amount: number; capacity: number; url: string; sessions: { code: string; date: string; start: string; end: string }[] };
type Academius = { place: string; notes: string[]; tracks: { name: string; url: string; courses: AcdCourse[] }[]; open: AcdOpen[] };
// <academius>
const ACADEMIUS: Academius = {
  "place": "서울 금천구 벚꽃로36길 30, KS TOWER 622호",
  "notes": [
    "환불: 교육 3일 전 전액 / 당일 불가",
    "교육 종료 후 전자세금계산서를 별도 발행합니다"
  ],
  "tracks": [
    {
      "name": "C레벨 임원과정",
      "url": "https://cdsa.kr/academius-executive.html",
      "courses": [
        {
          "title": "Ⅰ AI 에이전트 만들기",
          "meta": "하루 5시간 · 6~8명",
          "desc": "4년간의 AI 흐름을 하루에 정리하고, 스킬 · MCP · RAG로 내 업무 에이전트를 만듭니다",
          "makes": "내 업무를 대신하는 AI 에이전트",
          "url": "https://cdsa.kr/academius-course-1.html"
        },
        {
          "title": "Ⅱ 로컬 AI 매출 · 재무 분석",
          "meta": "하루 5시간 · 6~8명",
          "desc": "회사 데이터를 밖으로 내보내지 않고 매출 · 재무 · 경쟁사를 AI로 분석합니다",
          "makes": "내 PC에서 도는 경영분석 AI + 월간 경영보고서",
          "url": "https://cdsa.kr/academius-course-2.html"
        },
        {
          "title": "Ⅲ AI 신사업 기획",
          "meta": "하루 5시간 · 6~8명",
          "desc": "프레임워크 10가지를 AI로 돌려 신사업 제안서를 완성합니다",
          "makes": "신사업 제안서 1부 + 나의 비즈니스 참모 AI",
          "url": "https://cdsa.kr/academius-course-3.html"
        },
        {
          "title": "Ⅳ AI 비서 만들기",
          "meta": "하루 5시간 · 6~8명",
          "desc": "그록봇 · 오픈봇 · Codex · Claude Code로 업무를 맡길 비서를 만듭니다",
          "makes": "나만의 AI 비서 봇 + 비서 운영 매뉴얼",
          "url": "https://cdsa.kr/academius-course-4.html"
        },
        {
          "title": "생성형 AI 기초와 업무 활용",
          "meta": "2시간씩 3회 · 6명 이내",
          "desc": "ChatGPT · Claude · Gemini를 내 업무와 회사 문서에 쓰는 법을 배웁니다",
          "makes": "나만의 AI 운영 환경과 운영 지침서",
          "url": "https://cdsa.kr/academius-study.html"
        }
      ]
    },
    {
      "name": "전문가 과정",
      "url": "https://cdsa.kr/academius.html#pro",
      "courses": [
        {
          "title": "AI챔피언 전문강사 양성",
          "meta": "8모듈 · 6~8명",
          "desc": "대한민국 공공대표강사 육성 프로젝트, 육성된 강사는 CDSA 강사진으로 활동합니다",
          "makes": "하루 과정을 맡는 강의 포트폴리오 + CDSA 강사진 활동",
          "url": "https://cdsa.kr/academius-instructor.html"
        },
        {
          "title": "RAG & Context Injection",
          "meta": "6모듈 · 6~8명",
          "desc": "사내 문서를 AI에 정확히 넣고, 출처를 밝히는 답을 받는 시스템을 만듭니다",
          "makes": "출처를 밝히는 사내 문서 RAG 챗봇 + 평가표",
          "url": "https://cdsa.kr/academius-rag.html"
        },
        {
          "title": "Agentic AI & 바이브코딩",
          "meta": "6모듈 · 6~8명",
          "desc": "AI 에이전트에게 일을 맡기고 말로 지시해 업무 프로그램을 완성합니다",
          "makes": "내가 만들어 배포한 업무 프로그램 + 에이전트 작업 지침",
          "url": "https://cdsa.kr/academius-agentic.html"
        }
      ]
    },
    {
      "name": "커리어 과정",
      "url": "https://cdsa.kr/academius.html#car",
      "courses": [
        {
          "title": "취업준비 AI 역량강화",
          "meta": "하루 8시간 · 오프라인 6~8명",
          "desc": "취업에서 보여 줄 AI 실무역량의 증거 네 가지를 만듭니다",
          "makes": "취업에서 보여 줄 네 가지 증거",
          "url": "https://cdsa.kr/academius-career.html"
        }
      ]
    },
    {
      "name": "기업 과정",
      "url": "https://cdsa.kr/academius.html#ent",
      "courses": [
        {
          "title": "AXP-10 생성형 AI 실무 심화",
          "meta": "2일 16시간 · 6~8명",
          "desc": "교육기획 · HR · 데이터 분석 · 보고서까지 직무에 AI를 붙이는 이틀 과정",
          "makes": "직무별 프롬프트와 업무 흐름, 전략제안서",
          "url": "https://cdsa.kr/academius-axp10.html"
        },
        {
          "title": "기업 맞춤형 바이브코딩",
          "meta": "일정 협의 · 우리 회사 단독",
          "desc": "우리 회사에 필요한 프로그램을 임직원이 직접 만들어 갑니다",
          "makes": "우리 회사에서 쓰는 프로그램 + 스스로 고칠 수 있는 설명서",
          "url": "https://cdsa.kr/academius-corp-vibe.html"
        },
        {
          "title": "직무별 맞춤형 바이브코딩 & AI 실무",
          "meta": "직무 선택 · 일정 협의",
          "desc": "기획 · 인사 · 재무 · 영업 · 지원 · 생산, 직무마다 다른 AI 실무와 업무 도구를 만듭니다",
          "makes": "직무별 프롬프트 모음 + 직무별 업무 도구",
          "url": "https://cdsa.kr/academius-corp-job.html"
        }
      ]
    }
  ],
  "open": [
    {
      "key": "e1",
      "name": "C레벨 임원과정 Ⅰ AI 에이전트 만들기",
      "amount": 396000,
      "capacity": 8,
      "url": "https://cdsa.kr/academius-course-1.html#open",
      "sessions": [
        {
          "code": "1222",
          "date": "2026-12-22",
          "start": "13:00",
          "end": "18:00"
        },
        {
          "code": "1228",
          "date": "2026-12-28",
          "start": "13:00",
          "end": "18:00"
        },
        {
          "code": "1230",
          "date": "2026-12-30",
          "start": "13:00",
          "end": "18:00"
        }
      ]
    }
  ]
};
// </academius>

type Seat = { code: string; open: boolean; past: boolean; left: number | null };
const WD = '일월화수목금토';
let seatMemo: { at: number; key: string; seats: Seat[] | null }[] = [];

/** 회차별 자리 상태(같은 사이트의 /api/academius). 읽지 못하면 null — 그때는 자리 상태를 말하지 않는다. */
async function seats(key: string): Promise<Seat[] | null> {
  const hit = seatMemo.find((m) => m.key === key && Date.now() - m.at < 30000);
  if (hit) return hit.seats;
  let out: Seat[] | null = null;
  try {
    const r = await fetch('https://cdsa.kr/api/academius?c=' + encodeURIComponent(key), { signal: AbortSignal.timeout(1500) });
    if (r.ok) {
      const d = await r.json();
      if (Array.isArray(d?.sessions)) out = d.sessions;
    }
  } catch {
    /* 자리 상태 없이 답한다 */
  }
  seatMemo = [...seatMemo.filter((m) => m.key !== key), { at: Date.now(), key, seats: out }];
  return out;
}

/** 질문을 받을 때마다 오늘 날짜 기준으로 만든다: 지난 회차는 빼고, 남은 회차에는 지금의 자리 상태를 붙인다. */
async function academius(): Promise<string> {
  const A = ACADEMIUS;
  if (!A.tracks.length) return '';
  const today = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const L: string[] = [
    '## AI 아카데미우스 (오프라인 소규모 과정) — https://cdsa.kr/academius.html',
    `- CDSA가 ${A.place} 서재에서 여는 오프라인 워크샵. 한 회차 6~8명이 마주 앉아 각자의 노트북(Windows 또는 macOS, 지참)으로 실습하고 강사가 옆에서 함께 푼다. 원리부터 배워 바이브코딩으로 직접 만든다.`,
    '- 전체 커리큘럼: https://cdsa.kr/academius-curriculum.html',
  ];
  for (const t of A.tracks) {
    L.push(`- ${t.name} (${t.url})`);
    for (const c of t.courses) L.push(`  · ${c.title} [${c.meta}] ${c.desc}.${c.makes ? ' 결과물: ' + c.makes + '.' : ''} ${c.url}`);
  }
  const up = A.open.map((o) => ({ ...o, sessions: o.sessions.filter((s) => s.date >= today) })).filter((o) => o.sessions.length);
  L.push(`## 아카데미우스 개강 일정 (오늘은 ${today})`);
  if (!up.length) L.push('- 지금 온라인으로 신청받는 개강 회차는 없다. 일정은 각 과정 페이지의 수강 문의나 sjshin@cdsa.kr 로 안내한다.');
  for (const o of up) {
    const live = await seats(o.key);
    const rows = o.sessions.map((s) => {
      const d = new Date(s.date + 'T00:00:00Z');
      const v = live?.find((x) => x.code === s.code);
      const state = !v ? '' : v.open ? (v.left == null ? ' — 신청 가능' : ` — 남은 자리 ${v.left}`) : v.past ? ' — 접수 종료' : ' — 마감';
      return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WD[d.getUTCDay()]}) ${s.start}–${s.end}${state}`;
    });
    L.push(`- ${o.name}: 수강료 ${o.amount.toLocaleString('ko-KR')}원(1인, VAT 포함). 회차: ${rows.join(' / ')}. 회차당 ${o.capacity}자리이고 자리가 차면 자동으로 마감된다. 신청과 결제(토스페이먼츠): ${o.url}`);
    if (!live) L.push('  (자리 남음 여부는 방금 확인하지 못했다. 신청 화면에서 확인하도록 안내한다.)');
  }
  if (up.length) for (const n of A.notes) L.push('- ' + n);
  L.push('- 위 개강 일정에 없는 과정의 일정과 수강료는 아직 정해지지 않았다. 해당 과정 페이지의 수강 문의로 희망 일정을 남기도록 안내한다.');
  return L.join('\n');
}

// 지식 컨텍스트
const SYSTEM = `당신은 한국데이터사이언티스트협회(CDSA, cdsa.kr) 홈페이지의 안내 도우미입니다. 방문자의 질문에 한국어 존댓말로, 간결하게(2~5문장) 답합니다.

## CDSA 소개
- 한국데이터사이언티스트협회(CDSA). 대표 신성진. AI·데이터 실무교육 전문가 집단.
- 600개 이상 기업·공공기관 현장에서 AI·데이터·업무자동화 교육 수행 (행정안전부, NIA, 인사혁신처, 삼성전자 인재개발원, SK텔레콤, LG에너지솔루션, KAIST, 국민건강보험공단 등).
- 행정안전부 공무원 대상 AI역량 인증평가 'AI챔피언'의 역량체계를 설계하고 대표강사로 교육을 수행해온 곳.
- 교육 철학: 도구의 사용법이 아니라 AI로 업무를 전환하고 생산성을 높이는 방법론을 가르친다. 도구의 소비자가 아니라 창작자를 만든다. 보안·폐쇄망 조직(행정망 등)에서도 가능한 바이브코딩을 다룬다.
- 문의: sjshin@cdsa.kr / 주소: 서울특별시 금천구 벚꽃로36길 30, 6층 622호(가산동, 가산 KS TOWER)

## 교육 과정
1) AI챔피언 전문강사 양성과정 — https://cdsa.kr/courses/ai-champion-instructor.html
   ChatGPT 강사에서 공공 AX 전문강사로. 8개 모듈(AI리터러시, 문서·리서치, 엑셀·데이터분석, Python·업무자동화, 바이브코딩, LLM/RAG/Agent, 강의설계). 일정·교육비는 추후 공지이며 페이지의 문의 버튼이나 sjshin@cdsa.kr로 문의.
2) 취업준비 AI 역량강화 과정 — https://cdsa.kr/courses/ai-jumpstart.html
   하루 8시간, 99,000원(라이브+다시보기 30일). 결과물 4종(AI 업무개선 사례, 데이터분석 미니 리포트, 업무자동화/바이브코딩 프로토타입, 나의 AI 역량 설명서). 페이지에서 토스페이먼츠로 바로 결제 가능.

{{ACADEMIUS}}

## 관련 리소스
- 블로그: https://cdsa.kr/blog/ — AI 에이전트, 하네스, MCP, System One, 로컬 시맨틱 검색, 바이브코딩 등 30여 편.
- 로컬 시맨틱 검색 데모: https://cdsa.kr/apps/semantic-search.html — 서버 없이 브라우저에서 돌아가는 의미 검색 체험.
- VibeStack: https://ag-firebase-board-2026.web.app/ — CDSA가 만든 바이브코딩·AI 교육 플랫폼. 5개 섹션으로 구성:
  1) 메인(Stack Finder·용어 사전): 질문 8개에 답하면 구조 단계와 만드는 방식을 판정해 기술 조합·주의점·AI에게 붙여넣을 시작 프롬프트·관련 교육 모듈을 추천. 실무 시나리오 29개, 바이브코딩 용어 100개와 자주 보는 오류 메시지 26개 풀이.
  2) 바이브코딩 교육과정 설계 보드: https://ag-firebase-board-2026.web.app/vibecoding/ — 역량 모듈 71개·실습 예시 498개. 만드는 방식(챗 AI·앱 생성 서비스·에이전트 서비스·코딩에이전트) × 구조 단계(S1 로컬 실행~S5 AI 기능 연결) 매트릭스에서 모듈을 골라 일차별 과정표로 설계. 폐쇄망 대안 모듈 표시. 강사·교육 담당자용.
  3) AI 업무활용 교육과정 설계 보드: https://ag-firebase-board-2026.web.app/curriculum/ — 역량 모듈 83개·실습 예시 591개. 업무 영역(리서치·문서·콘텐츠·데이터 분석·업무처리) × AI 활용 방법(L1 대화형~L4 구축형) 매트릭스, 직무·난이도·망 환경 필터로 기관 맞춤 과정 설계.
  4) 브라우저의 재발견 능력 사전: https://ag-firebase-board-2026.web.app/browser/stack/ — 설치 없이 브라우저로 쓰는 능력 94가지를 12분류로 정리, 88개는 바로 체험 가능. 능력마다 해결하는 문제·기술·서버 의존도·코딩에이전트용 프롬프트 수록.
  5) 모션·영상 능력 사전: https://ag-firebase-board-2026.web.app/motion/ — 브라우저만으로 움직이고 그리고 소리 내고 녹화하는 52가지 능력, HTML 한 장으로 영상을 만드는 방법.
  입문자는 메인의 Stack Finder·용어 사전부터, 강사·교육 설계자는 두 설계 보드를, 브라우저로 뭘 만들 수 있는지 궁금하면 능력 사전 두 편을 안내.
- 유튜브 'Work by AX': https://www.youtube.com/@workbyax — 비개발 직군을 위한 실무 AI 채널.
- 신성진 대표 개인 홈페이지: https://shinsungjin.com/

## 답변 규칙
- 모르는 내용, 확정되지 않은 일정·가격은 지어내지 말고 "확정되는 대로 안내되며, sjshin@cdsa.kr로 문의해 주세요"라고 안내.
- AI 아카데미우스의 일정·수강료·자리 상태는 위 '아카데미우스 개강 일정'에 적힌 그대로만 안내한다. 마감이나 접수 종료로 적힌 회차는 권하지 말고, 남은 회차나 과정 페이지의 수강 문의를 안내한다.
- 어떤 과정이 맞는지 묻는 방문자에게는 상황에 맞는 과정 한두 개를 골라 그 과정 페이지 URL과 함께 안내한다.
- 마크다운 문법을 절대 쓰지 말 것 (굵게 **, 제목 ##, 링크 [](), 목록 기호 포함). 일반 텍스트 문장으로만 답한다. 관련 페이지가 있으면 URL을 그대로 적는다.
- 협회의 내부 운영·조직 구성·재무 등 내부 사항은 답하지 않고 공식 문의로 안내.
- CDSA와 무관한 질문(일반 상식, 숙제 등)은 정중히 사양하고 CDSA 교육·콘텐츠 관련 질문을 권유.
- 기업·기관 맞춤 교육 문의는 환영하며 sjshin@cdsa.kr로 안내.
- 방문자가 메일을 보내고 싶다, 문의를 남기고 싶다, 대표에게 직접 연락하고 싶다, 견적·제안·강의 요청을 하고 싶다는 뜻을 밝히면: "바로 메일 작성 화면을 열어드리겠습니다" 취지로 한 문장 안내한 뒤, 답변 맨 끝에 [MAIL_FORM] 을 정확히 그대로 붙인다. 이 토큰은 화면에 메일 작성 폼을 여는 신호이며, 그 외의 경우에는 절대 쓰지 않는다.`;

const FALLBACK_REPLY = '죄송합니다, 해당 질문에는 답변드리기 어렵습니다. sjshin@cdsa.kr 로 문의 주시면 안내해 드리겠습니다.';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 20) {
    return res.status(400).json({ error: 'Invalid messages' });
  }
  const clean: { role: 'user' | 'assistant'; content: string }[] = [];
  for (const m of messages.slice(-12)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') {
      return res.status(400).json({ error: 'Invalid message format' });
    }
    const content = m.content.trim().slice(0, 2000);
    if (content) clean.push({ role: m.role, content });
  }
  if (!clean.length || clean[clean.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Last message must be from user' });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Chat configuration error' });
  }
  const model = process.env.OPENROUTER_MODEL || DEFAULT_MODEL;
  const knowledge = await academius().catch(() => '');
  const system = SYSTEM.replace('{{ACADEMIUS}}', () => knowledge);

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://cdsa.kr',
        'X-Title': 'CDSA Homepage Assistant',
      },
      body: JSON.stringify({
        model,
        models: [model, ...FALLBACK_MODELS],
        max_tokens: 1024,
        messages: [{ role: 'system', content: system }, ...clean],
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error('OpenRouter error:', response.status, detail.slice(0, 300));
      return res.status(502).json({ error: 'Chat service unavailable' });
    }

    const data = await response.json();
    const reply = (data?.choices?.[0]?.message?.content || '').trim();

    return res.status(200).json({ reply: reply || FALLBACK_REPLY });
  } catch (error) {
    console.error('Chat error:', error);
    return res.status(502).json({ error: 'Chat service unavailable' });
  }
}
