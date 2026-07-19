import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware.js";
import orderStore from "../data/orderStore.js";
import reportStore from "../data/reportStore.js";
import { getByUser as getGwansangByUser } from "../data/gwansangResultStore.js";

const router = Router();

// 모든 /api/my/* 라우트에 로그인 필수
router.use(requireAuth);

// ── GET /api/my/reports — 로그인 사용자의 전체 분석 결과 (최신순) ───────────
router.get("/reports", (req, res) => {
  const userId = req.userId;
  const items = [];

  // 1. 유료 리포트 (orderStore → reportStore)
  for (const order of orderStore.values()) {
    if (order.userId !== userId || order.status !== "confirmed" || !order.reportId) continue;
    const report = reportStore.get(order.reportId);
    items.push({
      id: order.reportId,
      type: "paid",
      productTitle: order.product?.title || "리포트",
      productTag: order.product?.tag || null,
      thumbnail: order.product?.thumbnail || null,
      amount: order.amount,
      createdAt: order.createdAt,
      reportId: order.reportId,
    });
  }

  // 2. 무료 관상 분석 결과
  for (const gw of getGwansangByUser(userId)) {
    items.push({
      id: gw.id,
      type: "free",
      productTitle: "무료 관상 재물운 분석",
      productTag: "관상",
      thumbnail: null,
      isMock: gw.isMock,
      createdAt: gw.createdAt,
    });
  }

  // 최신순 정렬
  items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  res.json({ items });
});

// ── GET /api/my/orders — 결제 완료 주문 목록 ─────────────────────────────────
router.get("/orders", (req, res) => {
  const userId = req.userId;
  const orders = [];

  for (const order of orderStore.values()) {
    if (order.userId !== userId || order.status !== "confirmed") continue;
    orders.push({
      orderId: order.id,
      productTitle: order.product?.title || "주문",
      amount: order.amount,
      reportId: order.reportId || null,
      createdAt: order.createdAt,
    });
  }

  orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ orders });
});

export default router;
