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
    const { productId, birthDate, birthTime, gender, customerKey,
            partnerBirthDate, partnerBirthTime, partnerGender } = req.body;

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
    if (product.requiresPartner && !partnerBirthDate) {
      return res.status(400).json({ error: "이 상품은 상대방 생년월일이 필요합니다." });
    }

    // 사주는 결제 전에 미리 계산해둡니다 (결제 확정 시 다시 계산할 필요 없도록).
    let sajuData = null;
    if (product.requiresBirth && birthDate) {
      sajuData = calculateSaju({ birthDate, birthTime, gender });
    }

    // 궁합 상품: 상대방 사주도 미리 계산합니다.
    let partnerSajuData = null;
    if (product.requiresPartner && partnerBirthDate) {
      partnerSajuData = calculateSaju({
        birthDate: partnerBirthDate,
        birthTime: partnerBirthTime || null,
        gender: partnerGender || "female"
      });
    }

    const orderId = randomUUID();
    const order = {
      id: orderId,
      productId,
      product, // title, subtitle, price 스냅샷
      birthDate: birthDate || null,
      birthTime: birthTime || null,
      gender: gender || null,
      // photo는 DB에 저장하지 않음 — 메모리에만 유지하다가 결제 확정 후 파기
      photoBuffer: req.file ? req.file.buffer : null,
      photoMimeType: req.file ? req.file.mimetype : null,
      sajuData,
      partnerSajuData,
      partnerBirthDate: partnerBirthDate || null,
      partnerBirthTime: partnerBirthTime || null,
      partnerGender: partnerGender || null,
      customerKey: customerKey || null,
      amount: product.price, // 서버가 신뢰하는 유일한 금액 소스
      // 비회원 세션 연결용 — 로그인 후 이관(migrate)에 사용
      anonymousId: req.headers["x-fortune-id"] || null,
      userId: null, // 로그인 후 migrate-session 또는 결제 confirm 시 채워짐
      status: "pending",
    };

    // DB에 저장 (photo 제외)
    await orderStore.set(orderId, order);

    // photo는 결제 확정까지만 필요하므로 in-memory Map에 임시 보관
    pendingPhotos.set(orderId, {
      photoBuffer: order.photoBuffer,
      photoMimeType: order.photoMimeType,
    });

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

// 결제 확정 전까지만 필요한 사진을 임시 보관하는 in-memory Map
// 서버 재시작 시 사라지지만 주문·리포트 데이터는 DB에 보존됩니다.
export const pendingPhotos = new Map();

// GET /api/orders/:orderId - 결제 페이지에서 주문 정보(금액/상품명) 조회용
// 사진 원본 등 민감 데이터는 응답에 포함하지 않습니다.
router.get("/:orderId", async (req, res) => {
  const order = await orderStore.get(req.params.orderId);
  if (!order) return res.status(404).json({ error: "주문을 찾을 수 없습니다." });

  res.json({
    orderId: order.id,
    orderName: order.product.title,
    amount: order.amount,
    originalAmount: order.originalAmount || order.amount,
    couponCode: order.couponCode || null,
    status: order.status,
    thumbnail: order.product.thumbnail || null
  });
});

// POST /api/orders/:orderId/apply-coupon
// body: { couponCode }
// 쿠폰 코드를 검증하고 주문 금액에 할인을 적용합니다.
// 서버가 금액을 직접 조정하므로 클라이언트 위변조를 방지합니다.
const VALID_COUPONS = {
  FRIEND10: { discountPercent: 10, description: "추천인 쿠폰 10% 할인" }
};

router.post("/:orderId/apply-coupon", async (req, res) => {
  const order = await orderStore.get(req.params.orderId);
  if (!order) return res.status(404).json({ error: "주문을 찾을 수 없습니다." });

  if (order.status !== "pending") {
    return res.status(400).json({ error: "이미 처리된 주문에는 쿠폰을 적용할 수 없습니다." });
  }

  const { couponCode } = req.body || {};
  if (!couponCode) return res.status(400).json({ error: "쿠폰 코드를 입력해주세요." });

  const coupon = VALID_COUPONS[couponCode.trim().toUpperCase()];
  if (!coupon) return res.status(400).json({ error: "유효하지 않은 쿠폰 코드입니다." });

  // 원래 금액을 보존하고 할인 적용
  const originalAmount = order.originalAmount || order.amount;
  const discountAmount = Math.floor(originalAmount * coupon.discountPercent / 100);
  const discountedAmount = originalAmount - discountAmount;

  await orderStore.update(req.params.orderId, {
    originalAmount,
    amount: discountedAmount,
    couponCode: couponCode.trim().toUpperCase(),
  });

  res.json({
    originalAmount,
    discountAmount,
    discountedAmount,
    discountPercent: coupon.discountPercent,
    description: coupon.description
  });
});

export default router;
