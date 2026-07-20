import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import LoginModal from "../components/LoginModal.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data.product))
      .catch(() => {});
  }, [id]);

  function handlePurchaseClick() {
    if (!user) {
      setShowLoginModal(true);
    } else {
      navigate(`/products/${id}/form`);
    }
  }

  if (!product) return <div className="p-6 text-sm text-gray-400">불러오는 중...</div>;

  return (
    <div className="px-4 pt-6 pb-24">
      <Link to="/shop" className="text-gray-400 text-sm">← 뒤로</Link>

      {product.thumbnail ? (
        <img
          src={product.thumbnail}
          alt={product.title}
          className="mt-4 w-full aspect-[4/3] object-cover rounded-2xl border border-white/10"
        />
      ) : (
        <div className="mt-4 aspect-[4/3] rounded-2xl bg-gradient-to-br from-brand-900 to-[#1a1220] flex items-center justify-center border border-white/10">
          <span className="text-5xl">🔮</span>
        </div>
      )}

      <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 mt-4">
        {product.tag}
      </span>
      <h1 className="text-2xl font-bold mt-2">{product.title}</h1>
      <p className="text-gray-400 mt-2">{product.subtitle}</p>

      <div className="mt-6 text-sm text-gray-300 space-y-2 bg-[#1a1220] rounded-xl p-4 border border-white/10">
        {product.requiresPhoto && <p>📷 얼굴 정면 사진이 필요해요</p>}
        {product.requiresBirth && <p>🗓️ 생년월일시 정보가 필요해요</p>}
        {product.requiresPartner && <p>👥 상대방 정보도 함께 입력해요</p>}
        <p className="pt-2 border-t border-white/10 font-semibold text-white">
          {product.price.toLocaleString()}원
        </p>
      </div>

      {product.includedSections && product.includedSections.length > 0 && (
        <div className="mt-6 bg-[#1a1220] rounded-xl p-4 border border-white/10">
          <h2 className="text-sm font-semibold text-white mb-3">포함 항목</h2>
          <div className="grid grid-cols-2 gap-2">
            {product.includedSections.map((section) => (
              <div key={section} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-brand-400 font-bold mt-0.5">✓</span>
                <span>{section}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handlePurchaseClick}
        className="w-full mt-6 bg-brand-500 hover:bg-brand-600 transition py-4 rounded-xl font-bold"
      >
        {product.cta}
      </button>

      {/* returnTo: 로그인 후 InputForm으로 바로 이동 (세션 이관은 서버 콜백에서 자동 처리) */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        reason="결과를 저장하고 결제를 진행하려면 로그인이 필요해요."
        returnTo={`/products/${id}/form`}
      />
    </div>
  );
}
