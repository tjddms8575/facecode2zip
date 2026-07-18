import { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("confirming"); // confirming | error
  const [error, setError] = useState(null);

  useEffect(() => {
    const orderId = searchParams.get("orderId");
    const paymentKey = searchParams.get("paymentKey");
    const amount = searchParams.get("amount");

    if (!orderId || !paymentKey || !amount) {
      setStatus("error");
      setError("결제 정보가 올바르지 않아요.");
      return;
    }

    // 토스 결제창에서는 "성공"했지만, 실제 결제 확정은 서버가 confirm API를
    // 호출해야 완료됩니다. 이 단계가 끝나야 AI 리포트가 생성됩니다.
    fetch("/api/payments/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, paymentKey, amount: Number(amount) })
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "결제 승인에 실패했어요.");
        navigate(`/report/${data.reportId}`, { state: data, replace: true });
      })
      .catch((err) => {
        setStatus("error");
        setError(err.message);
      });
  }, [searchParams, navigate]);

  if (status === "error") {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
        <div className="text-4xl mb-4">⚠️</div>
        <p className="font-semibold">결제 승인 중 문제가 발생했어요</p>
        <p className="text-sm text-gray-400 mt-2">{error}</p>
        <Link to="/" className="text-brand-400 text-sm mt-6">홈으로 돌아가기</Link>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-4xl mb-4 animate-pulse">🔮</div>
      <p className="font-semibold">결제를 확인하고 있어요</p>
      <p className="text-sm text-gray-400 mt-2">관상과 사주를 분석 중이에요. 잠시만 기다려주세요.</p>
    </div>
  );
}
