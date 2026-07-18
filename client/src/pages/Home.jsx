import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const productsSectionRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`/api/products?category=${activeCategory}`)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories);
        setProducts(data.products);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [activeCategory]);

  return (
    <div className="pb-6">
      {/* 히어로 이미지 */}
      <div className="w-full">
        <img
          src="/hero.png"
          alt="페이스코드 — AI 관상·사주·운세 통합 분석 플랫폼"
          className="w-full object-cover"
          style={{ aspectRatio: "16/9" }}
        />
      </div>

      {/* 관상 재물운 무료 체험 배너 */}
      <div className="pt-5 px-4" id="section-fortune">
        <button
          onClick={() => navigate("/free-gwansang")}
          className="w-full rounded-2xl overflow-hidden border border-yellow-400/30 bg-gradient-to-br from-yellow-900/30 via-purple-900/20 to-gray-900 flex items-center justify-between px-4 py-4 text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">💰</span>
            <div>
              <p className="text-sm font-bold text-yellow-300">관상으로 나의 재물운</p>
              <p className="text-xs text-gray-400">내 얼굴에서 재물운의 신호를 읽어드려요 · 신규회원 무료</p>
            </div>
          </div>
          <span className="text-gray-400 text-lg">›</span>
        </button>
      </div>

      <div className="px-4" id="section-products" ref={productsSectionRef}>
        {/* 카테고리 필터 — 줄바꿈으로 한눈에 표시 */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`px-3 py-1.5 rounded-full text-sm border transition ${
                activeCategory === cat.key
                  ? "bg-brand-500 border-brand-500 text-white"
                  : "border-white/15 text-gray-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 상품 목록 — 2열 그리드 */}
        <section>
          <h2 className="text-sm font-semibold mb-3 text-gray-300">
            {activeCategory === "all" ? "먼저 볼 만한 상품" : "이 카테고리의 상품"}
          </h2>
          {loading ? (
            <p className="text-sm text-gray-500">불러오는 중...</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
