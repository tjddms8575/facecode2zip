import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard.jsx";

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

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
    <div className="px-4 pt-6">
      <header className="mb-6">
        <h1 className="text-xl font-bold">페이스코드 <span className="text-brand-400">2.0</span></h1>
        <p className="text-sm text-gray-400 mt-1">관상과 사주로 읽는 나의 신호</p>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap border ${
              activeCategory === cat.key
                ? "bg-brand-500 border-brand-500 text-white"
                : "border-white/15 text-gray-300"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <section>
        <h2 className="text-sm font-semibold mb-3 text-gray-300">
          {activeCategory === "all" ? "먼저 볼 만한 상품" : "이 카테고리의 상품"}
        </h2>
        {loading ? (
          <p className="text-sm text-gray-500">불러오는 중...</p>
        ) : (
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
