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
  const paymentMethodRef = useRef(null);

  // 주문 정보 확보
  useEffect(() => {
    if (orderInfo) return;
    fetch(`/api/orders/${orderId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setOrderInfo({ orderName: data.orderName, amount: data.amount, thumbnail: data.thumbnail || null });
      })
      .catch((err) => setError(err.message));
  }, [orderId, orderInfo]);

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
        // 회원 시스템이 없다면 ANONYMOUS를, 있다면 getCustomerKey() 대신 실제 유저 ID를 사용하세요.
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

  async function handlePay() {
    if (!widgets) return;
    setError(null);
    try {
      // Redirect 방식: 성공/실패 시 브라우저가 successUrl/failUrl로 이동합니다.
      // 결제 요청 시 넘긴 orderId, amount는 successUrl 쿼리 파라미터로 그대로 돌아옵니다.
      await widgets.requestPayment({
        orderId,
        orderName: orderInfo.orderName,
        successUrl: `${window.location.origin}/payment/success`,
        failUrl: `${window.location.origin}/payment/fail`
      });
    } catch (err) {
      // 사용자가 결제창을 닫는 등 UserCancelError는 정상적인 흐름이라 에러로 표시하지 않음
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

      <div id="payment-method" className="mb-4" />
      <div id="agreement" className="mb-6" />

      <button
        onClick={handlePay}
        disabled={!ready}
        className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 transition py-4 rounded-xl font-bold"
      >
        {orderInfo.amount.toLocaleString()}원 결제하기
      </button>
    </div>
  );
}
