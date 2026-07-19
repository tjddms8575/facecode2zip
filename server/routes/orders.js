import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import { products } from "../data/products.js";
import { calculateSaju } from "../data/sajuCalculator.js";
import orderStore from "../data/orderStore.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });

// POST /api/orders
// form-data: photo(file, optional), birthDate, birthTime, gender, productId, customerKey
// 결제 전 단계 - 입력값을 검증하고 "결제 대기" 상태의 주문을 생성합니다.
// 금액(amount)은 절대 클라이언트 입력을 신뢰하지 않고 서버의 product.price를 그대로 사용합니다.
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { productId, birthDate, birthTime, gender, customerKey } = req.body;

    if (!productId) {
      return res.status(400).json({ error: "productId가 필요합니다." });
    }

    const product = products.find((p) => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: "존재하지 않는 상품입니다." });
    }

    if (product.requiresPhoto && !req.file) {
      return res.status(400).json({ error: "이 상품은 얼굴 사진이 필요합니다." });
    }
    if (product.requiresBirth && !birthDate) {
      return res.status(400).json({ error: "이 상품은 생년월일이 필요합니다." });
    }

    // 사주는 결제 전에 미리 계산해둡니다 (결제 확정 시 다시 계산할 필요 없도록).
    let sajuData = null;
    if (product.requiresBirth && birthDate) {
      sajuData = calculateSaju({ birthDate, birthTime, gender });
    }

    const orderId = randomUUID();
    const order = {
      id: orderId,
      productId,
      product, // title, subtitle, price 스냅샷
      birthDate: birthDate || null,
      birthTime: birthTime || null,
      gender: gender || null,
      photoBuffer: req.file ? req.file.buffer : null,
      photoMimeType: req.file ? req.file.mimetype : null,
      sajuData,
      customerKey: customerKey || null,
      amount: product.price, // 서버가 신뢰하는 유일한 금액 소스
      // 비회원 세션 연결용 — 로그인 후 이관(migrate)에 사용
      anonymousId: req.headers["x-fortune-id"] || null,
      userId: null, // 로그인 후 migrate-session 또는 결제 confirm 시 채워짐
      status: "pending",
      createdAt: new Date().toISOString()
    };

    orderStore.set(orderId, order);

    res.json({
      orderId,
      orderName: product.title,
      amount: product.price
    });
  } catch (err) {
    console.error("주문 생성 중 오류:", err);
    res.status(500).json({ error: "주문 생성 중 오류가 발생했습니다." });
  }
});

// GET /api/orders/:orderId - 결제 페이지에서 주문 정보(금액/상품명) 조회용
// 사진 원본 등 민감 데이터는 응답에 포함하지 않습니다.
router.get("/:orderId", (req, res) => {
  const order = orderStore.get(req.params.orderId);
  if (!order) return res.status(404).json({ error: "주문을 찾을 수 없습니다." });

  res.json({
    orderId: order.id,
    orderName: order.product.title,
    amount: order.amount,
    status: order.status,
    thumbnail: order.product.thumbnail || null
  });
});

export default router;
