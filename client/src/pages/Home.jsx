import { useEffect, useRef, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";
import DailyFortune from "../components/DailyFortune.jsx";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const productsSectionRef = useRef(null);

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

  function scrollToProducts() {
    productsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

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

      {/* 신년운세 무료 섹션 */}
      <div className="pt-5" id="section-fortune">
        <DailyFortune onScrollToProducts={scrollToProducts} />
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
