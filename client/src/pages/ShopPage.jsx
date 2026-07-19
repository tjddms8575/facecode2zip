import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";

export default function ShopPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeCategory = searchParams.get("category") || "all";

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?category=${activeCategory}`)
      .then((res) => res.json())
      .then((data) => {
        setCategories(data.categories);
        setProducts(data.products);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [activeCategory]);

  function handleCategoryClick(key) {
    if (key === "all") {
      navigate("/shop");
    } else {
      navigate(`/shop?category=${key}`);
    }
  }

  return (
    <div className="pb-6">
      {/* 상단 타이틀 */}
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-lg font-bold text-white">상품</h1>
        <p className="text-xs text-gray-400 mt-0.5">AI 관상·사주 분석 전체 상품</p>
      </div>

      <div className="px-4">
        {/* 카테고리 필터 */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => handleCategoryClick(cat.key)}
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

        {/* 상품 그리드 */}
        <section>
          <h2 className="text-sm font-semibold mb-3 text-gray-300">
            {activeCategory === "all" ? "전체 상품" : "이 카테고리의 상품"}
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
