import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { paymentKey, orderId, amount } = req.body;

  if (!paymentKey || !orderId || !amount) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // 상품별 기대 금액 검증 — 클라이언트가 조작한 금액의 승인을 차단
  // orderId 접두어는 각 결제 페이지의 requestPayment에서 부여한다
  const EXPECTED_AMOUNTS: Record<string, number> = {
    'HJ26': 2640000,  // 한진그룹 바이브 코딩 업무자동화 2일 과정 (공급가 240만 + VAT)
    'YK26': 1100000,  // 유한킴벌리 바이브 코딩 특강
    'AXP10': 638000,  // AXP-10 AI·HR 과정
    'FB26': 990,      // Five Blades 세미나
    'YURAS': 1100000, // 유라스코리아 AI 실무교육 (CDSA-2026-1230-01)
  };
  const prefix = String(orderId).split('-')[0];
  const expected = EXPECTED_AMOUNTS[prefix];
  if (!expected || Number(amount) !== expected) {
    return res.status(400).json({
      error: 'Invalid order amount',
      message: '결제 금액이 견적과 일치하지 않아 승인할 수 없습니다.',
    });
  }

  // 토스페이먼츠 시크릿 키 (환경변수에서 가져옴)
  const secretKey = process.env.TOSS_SECRET_KEY;
  if (!secretKey) {
    return res.status(500).json({
      error: 'Payment configuration error',
      message: '결제 서버 설정(TOSS_SECRET_KEY)이 없습니다. 관리자에게 문의해 주세요.',
    });
  }

  const encryptedSecretKey = 'Basic ' + Buffer.from(secretKey + ':').toString('base64');

  try {
    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        'Authorization': encryptedSecretKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    });

    const data = await response.json();

    if (!response.ok) {
      const code = typeof data?.code === 'string' ? data.code : '';
      const rawMessage = typeof data?.message === 'string' ? data.message : '';
      const keyMismatch =
        code === 'UNAUTHORIZED_KEY' ||
        code === 'INVALID_API_KEY' ||
        code === 'NOT_FOUND_PAYMENT_SESSION' ||
        /secret|api[_ -]?key|인증|unauthorized|invalid key/i.test(rawMessage);

      if (keyMismatch) {
        return res.status(response.status).json({
          ...data,
          message:
            '결제 키 설정이 맞지 않습니다. 클라이언트 키와 시크릿 키가 같은 환경(테스트/라이브)의 쌍인지 확인해 주세요.',
        });
      }

      return res.status(response.status).json({
        ...data,
        message: rawMessage || '결제 승인 과정에서 문제가 발생했습니다. 다시 시도해 주세요.',
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({
      error: 'Payment confirmation failed',
      message: '결제 승인 서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.',
    });
  }
}
