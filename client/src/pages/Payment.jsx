import { useEffect, useRef, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { loadTossPayments, ANONYMOUS } from "@tosspayments/tosspayments-sdk";
import { getCustomerKey } from "../lib/customerKey.js";

const TOSS_CLIENT_KEY = import.meta.env.VITE_TOSS_CLIENT_KEY;

export default function Payment() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // 새로고침 등으로 location.state가 없을 수 있으니 서버에서 다시 조회할 수 있게 대비
  const [orderInfo, setOrderInfo] = useState(location.state || null);
  const [widgets, setWidgets] = useState(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  // 쿠폰 관련 상태
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(null); // { discountAmount, discountedAmount, discountPercent, description }
  const [couponError, setCouponError] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);

  // 주문 정보 확보
  useEffect(() => {
    if (orderInfo) {
      // 이미 서버에서 쿠폰이 적용된 경우 반영
      if (orderInfo.couponCode && !couponApplied) {
        setCouponCode(orderInfo.couponCode);
      }
      return;
    }
    fetch(`/api/orders/${orderId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setOrderInfo({
          orderName: data.orderName,
          amount: data.amount,
          originalAmount: data.originalAmount || data.amount,
          thumbnail: data.thumbnail || null,
          couponCode: data.couponCode || null
        });
        if (data.couponCode) {
          setCouponCode(data.couponCode);
        }
      })
      .catch((err) => setError(err.message));
  }, [orderId, orderInfo]);

  // localStorage에서 추천인 쿠폰 자동 불러오기
  useEffect(() => {
    if (couponCode) return; // 이미 입력된 경우 덮어쓰지 않음
    const savedCoupon = localStorage.getItem("gwansangReferralCoupon");
    if (savedCoupon) {
      setCouponCode(savedCoupon);
    }
  }, []);

  // 위젯 초기화 + 렌더링
  useEffect(() => {
    if (!orderInfo) return;
    if (!TOSS_CLIENT_KEY) {
      setError("결제 클라이언트 키가 설정되어 있지 않아요. client/.env의 VITE_TOSS_CLIENT_KEY를 확인해주세요.");
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY);
        const widgetInstance = tossPayments.widgets({ customerKey: getCustomerKey() || ANONYMOUS });

        await widgetInstance.setAmount({ currency: "KRW", value: orderInfo.amount });

        await Promise.all([
          widgetInstance.renderPaymentMethods({ selector: "#payment-method", variantKey: "DEFAULT" }),
          widgetInstance.renderAgreement({ selector: "#agreement", variantKey: "AGREEMENT" })
        ]);

        if (!cancelled) {
          setWidgets(widgetInstance);
          setReady(true);
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) setError("결제 위젯을 불러오지 못했어요.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orderInfo]);

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    setCouponError(null);
    setCouponLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/apply-coupon`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: couponCode.trim() })
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "쿠폰 적용에 실패했어요.");
        return;
      }
      // 서버에서 할인된 금액으로 업데이트
      setCouponApplied(data);
      setOrderInfo((prev) => ({ ...prev, amount: data.discountedAmount }));
      // Toss 위젯 금액도 업데이트
      if (widgets) {
        await widgets.setAmount({ currency: "KRW", value: data.discountedAmount });
      }
    } catch (err) {
      setCouponError("쿠폰 적용 중 오류가 발생했어요.");
    } finally {
      setCouponLoading(false);
    }
  }

  async function handlePay() {
    if (!widgets) return;
    setError(null);
    try {
      // 쿠폰이 적용된 경우 결제 전에 localStorage에서 제거
      if (couponApplied) {
        localStorage.removeItem("gwansangReferralCoupon");
      }
      await widgets.requestPayment({
        orderId,
        orderName: orderInfo.orderName,
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`
      });
    } catch (err) {
      if (err?.code !== "USER_CANCEL") {
        setError(err?.message || "결제 요청 중 오류가 발생했어요.");
      }
    }
  }

  if (error) {
    return (
      <div className="px-4 pt-6">
        <button onClick={() => navigate(-1)} className="text-gray-400 text-sm">← 뒤로</button>
        <p className="text-sm text-red-400 mt-6">{error}</p>
      </div>
    );
  }

  if (!orderInfo) {
    return <div className="p-6 text-sm text-gray-400">주문 정보를 불러오는 중...</div>;
  }

  const displayAmount = couponApplied ? couponApplied.discountedAmount : orderInfo.amount;
  const originalAmount = couponApplied ? couponApplied.originalAmount : null;

  return (
    <div className="px-4 pt-6">
      {orderInfo.thumbnail ? (
        <div className="flex items-center gap-3 mb-5">
          <img
            src={orderInfo.thumbnail}
            alt={orderInfo.orderName}
            className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div>
            <h1 className="text-lg font-bold leading-tight">결제하기</h1>
            <p className="text-sm text-gray-400">{orderInfo.orderName}</p>
          </div>
        </div>
      ) : (
        <>
          <h1 className="text-lg font-bold mb-1">결제하기</h1>
          <p className="text-sm text-gray-400 mb-6">{orderInfo.orderName}</p>
        </>
      )}

      {/* 쿠폰 코드 입력 */}
      <div className="mb-5 bg-[#1a1220] rounded-xl p-4 border border-white/10">
        <p className="text-sm font-semibold text-white mb-2">쿠폰 코드</p>
        {couponApplied ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-400 font-medium">✓ {couponApplied.description}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {originalAmount?.toLocaleString()}원 → <span className="text-white font-bold">{displayAmount.toLocaleString()}원</span>
                <span className="ml-1 text-green-400">(-{couponApplied.discountAmount.toLocaleString()}원)</span>
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponError(null); }}
                placeholder="예: FRIEND10"
                className="flex-1 bg-[#110d18] border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-brand-500"
              />
              <button
                onClick={handleApplyCoupon}
                disabled={!couponCode.trim() || couponLoading}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 rounded-lg text-sm font-semibold transition"
              >
                {couponLoading ? "..." : "적용"}
              </button>
            </div>
            {couponError && <p className="text-xs text-red-400 mt-1.5">{couponError}</p>}
          </>
        )}
      </div>

      <div id="payment-method" className="mb-4" />
      <div id="agreement" className="mb-6" />

      <button
        onClick={handlePay}
        disabled={!ready}
        className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 transition py-4 rounded-xl font-bold"
      >
        {displayAmount.toLocaleString()}원 결제하기
      </button>
    </div>
  );
}
