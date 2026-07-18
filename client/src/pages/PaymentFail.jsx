import { useSearchParams, Link } from "react-router-dom";

export default function PaymentFail() {
  const [searchParams] = useSearchParams();
  const message = searchParams.get("message") || "결제가 완료되지 않았어요.";
  const orderId = searchParams.get("orderId");

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <div className="text-4xl mb-4">😥</div>
      <p className="font-semibold">결제에 실패했어요</p>
      <p className="text-sm text-gray-400 mt-2">{message}</p>
      <div className="flex gap-3 mt-6">
        {orderId && (
          <Link
            to={`/payment/${orderId}`}
            className="text-sm px-4 py-2 rounded-lg bg-brand-500"
          >
            다시 시도하기
          </Link>
        )}
        <Link to="/" className="text-sm px-4 py-2 rounded-lg bg-white/10">
          홈으로
        </Link>
      </div>
    </div>
  );
}
