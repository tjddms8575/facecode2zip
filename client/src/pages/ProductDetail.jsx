import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data.product))
      .catch(() => {});
  }, [id]);

  if (!product) return <div className="p-6 text-sm text-gray-400">불러오는 중...</div>;

  return (
    <div className="px-4 pt-6">
      <Link to="/" className="text-gray-400 text-sm">← 뒤로</Link>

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

      <button
        onClick={() => navigate(`/products/${product.id}/form`)}
        className="w-full mt-6 bg-brand-500 hover:bg-brand-600 transition py-4 rounded-xl font-bold"
      >
        {product.cta}
      </button>
    </div>
  );
}
