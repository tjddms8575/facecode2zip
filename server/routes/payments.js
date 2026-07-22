import { Router } from "express";
import orderStore from "../data/orderStore.js";
import reportStore from "../data/reportStore.js";
import { pendingPhotos } from "./orders.js";
import { generateReport } from "../services/reportGenerator.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = Router();

const TOSS_CONFIRM_URL = "https://api.tosspayments.com/v1/payments/confirm";

// POST /api/payments/confirm
// body: { orderId, paymentKey, amount }
//
// 토스페이먼츠 결제위젯(v2)에서 requestPayment()가 성공하면 successUrl로
// { paymentType, amount, orderId, paymentKey } 쿼리 파라미터와 함께 리다이렉트됩니다.
// 이 값들을 그대로 이 엔드포인트에 넘기면, 서버가 금액을 검증하고
// 토스 결제 승인 API를 호출해 실제로 결제를 확정합니다.
router.post("/confirm", optionalAuth, async (req, res) => {
  try {
    const { orderId, paymentKey, amount } = req.body;

    if (!orderId || !paymentKey || amount === undefined) {
      return res.status(400).json({ error: "orderId, paymentKey, amount가 모두 필요합니다." });
    }

    const order = await orderStore.get(orderId);
    if (!order) {
      return res.status(404).json({ error: "주문을 찾을 수 없습니다." });
    }

    // 이미 확정된 주문이면 기존 리포트를 그대로 반환 (중복 승인 요청 대비 - 멱등성 보장)
    if (order.status === "confirmed" && order.reportId) {
      return res.json({
        reportId: order.reportId,
        reportText: order.reportText,
        sajuData: order.sajuData
      });
    }

    // ⚠️ 금액 위변조 방지: 클라이언트가 보낸 금액이 아니라 서버가 주문 생성 시
    // 저장해둔 product.price와 일치하는지 반드시 검증합니다.
    if (Number(amount) !== order.amount) {
      console.error(`금액 불일치 - 주문: ${order.amount}, 요청: ${amount}`);
      return res.status(400).json({ error: "결제 금액이 주문 금액과 일치하지 않습니다." });
    }

    const secretKey = process.env.TOSS_SECRET_KEY;
    if (!secretKey) {
      return res.status(500).json({ error: "서버에 TOSS_SECRET_KEY가 설정되어 있지 않습니다." });
    }

    // 토스페이먼츠 결제 승인 API 호출 (Basic 인증: "시크릿키:" 를 base64 인코딩)
    const encodedSecretKey = Buffer.from(`${secretKey}:`).toString("base64");

    const tossRes = await fetch(TOSS_CONFIRM_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${encodedSecretKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ orderId, paymentKey, amount })
    });

    let tossResult;
    try {
      tossResult = await tossRes.json();
    } catch (parseErr) {
      // 토스 서버가 JSON이 아닌 응답(네트워크 오류 페이지 등)을 반환한 경우
      console.error("토스페이먼츠 응답 파싱 실패:", parseErr);
      await orderStore.update(orderId, { status: "failed" });
      return res.status(502).json({ error: "결제 서버 응답을 처리할 수 없습니다. 잠시 후 다시 시도해주세요." });
    }

    if (!tossRes.ok) {
      await orderStore.update(orderId, { status: "failed" });
      console.error("토스페이먼츠 결제 승인 실패:", tossResult);
      return res.status(tossRes.status).json({
        error: tossResult.message || "결제 승인에 실패했습니다.",
        code: tossResult.code
      });
    }

    // ── 결제 승인 성공 → AI 리포트 생성 ──────────────────────────────
    // 사진은 메모리에서 임시 보관 중인 pendingPhotos에서 꺼냅니다.
    const photo = pendingPhotos.get(orderId);
    const orderWithPhoto = {
      ...order,
      photoBuffer: photo?.photoBuffer || null,
      photoMimeType: photo?.photoMimeType || null,
    };

    const { reportId, reportText, sajuData } = await generateReport(orderWithPhoto);

    const userId = req.userId || null;

    // 주문 상태를 DB에 확정 반영
    await orderStore.update(orderId, {
      status: "confirmed",
      reportId,
      reportText,
      paymentKey,
      userId,
    });

    // 로그인 사용자면 리포트에도 userId 태깅
    if (userId) {
      await reportStore.update(reportId, { userId });
    }

    // 결제 확정 후 사진 원본 파기 (개인정보 최소 보관 원칙)
    pendingPhotos.delete(orderId);

    res.json({ reportId, reportText, sajuData });
  } catch (err) {
    console.error("결제 승인 처리 중 오류:", err);
    res.status(500).json({ error: "결제 승인 처리 중 오류가 발생했습니다." });
  }
});

export default router;
