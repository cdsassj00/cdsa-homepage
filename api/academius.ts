import type { VercelRequest, VercelResponse } from '@vercel/node';

// ※ 이 파일은 academius3d/hub_refine/patch_open.py 가 open_config.py 로부터 만든다. 직접 고치지 말 것.
//
// AI 아카데미우스 개강 회차의 자리 조회(GET)와 결제 승인(POST).
// 자리 수를 따로 저장하지 않는다. 토스페이먼츠의 거래 기록에서 회차별 결제 건수를 세어 정원과 비교한다.
// 그래서 전액 취소(환불)된 결제는 자동으로 자리에서 빠진다.
//   주문번호 형식:  <과정 접두어>-<회차 코드>-<시각>-<난수>   예) ACDE1-1215-1795960000000-ab12cd
//   승인 전 자리 확인 → 승인 → 승인 직후 다시 확인(같은 순간의 결제로 정원을 넘으면 늦은 쪽 결제를 취소)

type Session = { code: string; date: string; start: string; end: string; capacity: number; reserved: number; closed: boolean };
type Course = { key: string; prefix: string; name: string; track: string; orderName: string; amount: number; page: string; sessions: Session[] };
type Tx = { transactionKey?: string; paymentKey: string; orderId: string; status: string; transactionAt?: string };
type Hold = { paymentKey: string; at: number };

const COURSES: Course[] = [
  {
    "key": "e1",
    "prefix": "ACDE1",
    "name": "AI 에이전트 만들기",
    "track": "C레벨 임원과정 Ⅰ",
    "orderName": "AI 아카데미우스 C레벨 Ⅰ AI 에이전트 만들기",
    "amount": 396000,
    "page": "academius-course-1.html",
    "sessions": [
      {
        "code": "1222",
        "date": "2026-12-22",
        "start": "13:00",
        "end": "18:00",
        "capacity": 8,
        "reserved": 0,
        "closed": false
      },
      {
        "code": "1228",
        "date": "2026-12-28",
        "start": "13:00",
        "end": "18:00",
        "capacity": 8,
        "reserved": 0,
        "closed": false
      },
      {
        "code": "1230",
        "date": "2026-12-30",
        "start": "13:00",
        "end": "18:00",
        "capacity": 8,
        "reserved": 0,
        "closed": false
      },
      {
        "code": "1215",
        "date": "2026-12-15",
        "start": "13:00",
        "end": "18:00",
        "capacity": 8,
        "reserved": 0,
        "closed": true
      },
      {
        "code": "1218",
        "date": "2026-12-18",
        "start": "13:00",
        "end": "18:00",
        "capacity": 8,
        "reserved": 0,
        "closed": true
      }
    ]
  }
];
const SALES_FROM = '2026-11-30';
const CLOSE_HOURS_BEFORE = Number('0') || 0;
const TOSS = 'https://api.tosspayments.com/v1';
const DAY = 24 * 3600 * 1000;
const DEPOSIT_HOLD = 7 * DAY; // 가상계좌 입금 대기는 발급 후 7일까지만 자리를 잡아 둔다
const MEMO_MS = 5000; // 자리 조회는 같은 인스턴스 안에서 5초 동안 같은 거래 기록을 쓴다

const auth = (key: string) => 'Basic ' + Buffer.from(key + ':').toString('base64');
/** 한국 시각을 yyyy-MM-ddTHH:mm:ss 로 (토스 거래 조회의 날짜 형식) */
const kst = (ms: number) => new Date(ms + 9 * 3600 * 1000).toISOString().slice(0, 19);

let memo: { at: number; txs: Tx[] } | null = null;
let flying: Promise<Tx[]> | null = null;

/** 화면에 필요한 값만 돌려준다. 토스 결제 객체 전체(카드·구매자 정보 등)를 그대로 내보내지 않는다. */
const pick = (d: Record<string, any>) => ({
  status: d.status, orderId: d.orderId, orderName: d.orderName, totalAmount: d.totalAmount, method: d.method, approvedAt: d.approvedAt,
  receipt: d.receipt && typeof d.receipt.url === 'string' ? { url: d.receipt.url } : null,
  virtualAccount: d.virtualAccount
    ? { bankCode: d.virtualAccount.bankCode, accountNumber: d.virtualAccount.accountNumber, customerName: d.virtualAccount.customerName, dueDate: d.virtualAccount.dueDate }
    : null,
});
/** 토스가 준 실패 사유에서 코드와 문장만 */
const fault = (d: Record<string, any>) => ({ code: d?.code, message: d?.message });

/** 판매 시작일부터 지금까지의 거래 기록. 조회 기간을 28일씩 끊어서 가져온다. */
/**
 * maxAge(밀리초) 안에 받아 둔 것이 있으면 그것을 쓰고, 마침 받는 중이면 그 요청을 함께 쓴다.
 * 0 이면 반드시 새로 받는다(승인 직후 재확인). 잘못된 요청을 연달아 보내 토스 조회를 계속 일으키는 것을 막는다.
 */
async function transactions(key: string, maxAge = MEMO_MS): Promise<Tx[]> {
  if (maxAge > 0) {
    if (memo && Date.now() - memo.at < maxAge) return memo.txs;
    if (flying) return flying;
  }
  const job = load(key);
  if (maxAge > 0) {
    flying = job;
    const done = () => { if (flying === job) flying = null; };
    job.then(done, done);
  }
  return job;
}

async function load(key: string): Promise<Tx[]> {
  const out: Tx[] = [];
  const end = Date.now() + DAY;
  let from = Date.parse(SALES_FROM + 'T00:00:00+09:00');
  while (from < end) {
    const to = Math.min(from + 28 * DAY, end);
    let after = '';
    for (let page = 0; page < 20; page++) {
      const q = new URLSearchParams({ startDate: kst(from), endDate: kst(to), limit: '5000' });
      if (after) q.set('startingAfter', after);
      const r = await fetch(`${TOSS}/transactions?${q}`, { headers: { Authorization: auth(key) } });
      if (!r.ok) throw new Error('transactions ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 300)); // 토스가 준 사유는 서버 기록에만 남긴다
      const list = (await r.json()) as Tx[];
      if (!Array.isArray(list)) throw new Error('transactions: unexpected response');
      out.push(...list);
      if (list.length < 5000) break;
      after = list[list.length - 1].transactionKey || '';
      if (!after) break;
    }
    from = to;
  }
  memo = { at: Date.now(), txs: out };
  return out;
}

/** 회차 코드별로 자리를 차지하고 있는 결제 목록 (결제가 이루어진 순서대로) */
function holds(txs: Tx[], prefix: string): Record<string, Hold[]> {
  const byPayment = new Map<string, { code: string; st: Set<string>; at: number }>();
  for (const t of txs) {
    const p = String(t.orderId || '').split('-');
    if (p[0] !== prefix || !p[1] || !t.paymentKey) continue;
    const e = byPayment.get(t.paymentKey) || { code: p[1], st: new Set<string>(), at: Infinity };
    e.st.add(t.status);
    if (t.status === 'DONE' || t.status === 'WAITING_FOR_DEPOSIT') e.at = Math.min(e.at, Date.parse(t.transactionAt || '') || 0);
    byPayment.set(t.paymentKey, e);
  }
  const out: Record<string, Hold[]> = {};
  for (const [paymentKey, e] of byPayment) {
    const gone = e.st.has('CANCELED') || e.st.has('EXPIRED') || e.st.has('ABORTED');
    const paid = e.st.has('DONE');
    const waiting = e.st.has('WAITING_FOR_DEPOSIT') && Date.now() - e.at < DEPOSIT_HOLD;
    if (gone || !(paid || waiting)) continue;
    (out[e.code] ||= []).push({ paymentKey, at: e.at });
  }
  for (const code in out) out[code].sort((a, b) => a.at - b.at || (a.paymentKey < b.paymentKey ? -1 : 1));
  return out;
}

function view(c: Course, h: Record<string, Hold[]>) {
  const now = Date.now();
  return c.sessions.map((s) => {
    const left = Math.max(0, s.capacity - s.reserved - (h[s.code]?.length || 0));
    const past = now >= Date.parse(`${s.date}T${s.start}:00+09:00`) - CLOSE_HOURS_BEFORE * 3600 * 1000;
    // 남은 자리 수는 3자리 이하일 때만 알려 준다
    return { code: s.code, date: s.date, start: s.start, end: s.end, open: !s.closed && !past && left > 0, past, left: left <= 3 ? left : null };
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const key = process.env.TOSS_SECRET_KEY;
  if (!key) return res.status(500).json({ error: 'Payment configuration error' });

  // ── 자리 조회 ──
  if (req.method === 'GET') {
    const c = COURSES.find((x) => x.key === String(req.query.c || ''));
    if (!c) return res.status(404).json({ error: 'Unknown course' });
    try {
      const h = holds(await transactions(key), c.prefix);
      res.setHeader('Cache-Control', req.query.t ? 'no-store' : 'public, s-maxage=15, stale-while-revalidate=30');
      return res.status(200).json({ course: { key: c.key, name: c.name, track: c.track, amount: c.amount, page: c.page }, sessions: view(c, h) });
    } catch (e) {
      console.error('academius seats', e);
      return res.status(503).json({ error: 'Seat lookup failed' });
    }
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // ── 결제 승인 ──
  const { paymentKey, orderId, amount } = req.body || {};
  if (!paymentKey || !orderId || !amount) return res.status(400).json({ error: 'Missing required fields' });
  // 형식이 맞지 않는 요청은 토스에 묻기 전에 돌려보낸다
  if (typeof paymentKey !== 'string' || typeof orderId !== 'string' || !/^[A-Za-z0-9_=-]{6,200}$/.test(paymentKey) || !/^[A-Za-z0-9_=-]{6,64}$/.test(orderId)) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const part = String(orderId).split('-');
  const c = COURSES.find((x) => x.prefix === part[0]);
  const s = c?.sessions.find((x) => x.code === part[1]);
  if (!c || !s) return res.status(400).json({ error: 'Invalid order' });
  if (Number(amount) !== c.amount) return res.status(400).json({ error: 'Invalid order amount' });
  const headers = { Authorization: auth(key), 'Content-Type': 'application/json' };
  const extra = { courseName: c.name, track: c.track, page: c.page, session: { code: s.code, date: s.date, start: s.start, end: s.end } };
  const allowed = s.capacity - s.reserved;

  // 1) 승인 전에 자리를 확인한다. 확인하지 못하면 승인하지 않는다.
  let txs: Tx[];
  try {
    txs = await transactions(key, 1500);
  } catch (e) {
    console.error('academius seat check', e);
    return res.status(503).json({ code: 'SEAT_CHECK_FAILED', message: 'Seat check failed; payment was not approved' });
  }
  // 이미 처리된 결제를 다시 확인하러 온 경우(완료 화면 새로고침)에는 그 결과를 그대로 돌려준다
  const mine = new Set(txs.filter((t) => t.paymentKey === paymentKey && t.orderId === orderId).map((t) => t.status));
  if (mine.has('CANCELED')) return res.status(409).json({ code: 'CANCELED', message: 'This payment was canceled' });
  if (mine.has('DONE') || mine.has('WAITING_FOR_DEPOSIT')) {
    try {
      const r = await fetch(`${TOSS}/payments/${encodeURIComponent(paymentKey)}`, { headers });
      const d = await r.json();
      return res.status(r.ok ? 200 : r.status).json(r.ok ? { ...pick(d), ...extra } : fault(d));
    } catch {
      return res.status(500).json({ error: 'Payment lookup failed' });
    }
  }
  const seat = view(c, holds(txs, c.prefix)).find((x) => x.code === s.code);
  if (!seat || !seat.open) {
    return res.status(409).json({ code: 'SOLD_OUT', message: 'This session is closed; payment was not approved' });
  }

  // 2) 승인
  let data: Record<string, unknown>;
  try {
    const r = await fetch(`${TOSS}/payments/confirm`, { method: 'POST', headers, body: JSON.stringify({ paymentKey, orderId, amount }) });
    data = await r.json();
    if (!r.ok) return res.status(r.status).json(fault(data));
  } catch {
    return res.status(500).json({ error: 'Payment confirmation failed' });
  }

  // 3) 승인 직후 다시 센다. 같은 순간에 들어온 결제로 정원을 넘었으면, 결제 순서가 정원 밖인 결제를 취소한다.
  try {
    const list = holds(await transactions(key, 0), c.prefix)[s.code] || [];
    const rank = list.findIndex((h) => h.paymentKey === paymentKey);
    const over = rank >= 0 ? rank >= allowed : list.length >= allowed;
    if (over) {
      const x = await fetch(`${TOSS}/payments/${encodeURIComponent(paymentKey)}/cancel`, {
        method: 'POST', headers, body: JSON.stringify({ cancelReason: '정원 초과로 자동 취소' }),
      });
      memo = null;
      if (x.ok) return res.status(409).json({ code: 'SOLD_OUT_CANCELED', message: 'Session filled at the same moment; this payment was canceled automatically' });
      console.error('academius over capacity, cancel failed', orderId, x.status);
    }
  } catch (e) {
    console.error('academius recheck', e); // 재확인 실패는 승인 결과를 바꾸지 않는다
  }
  memo = null;
  return res.status(200).json({ ...pick(data), ...extra });
}
