import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import CrossSellSection from "../components/report/CrossSellSection.jsx";
import UpsellBanner from "../components/report/UpsellBanner.jsx";

const PREMIUM_PRODUCT_ID = "premium-saju-combo";

// ── 만세력 표 ─────────────────────────────────────────────────────────────
function ManseryokTable({ pillars }) {
  if (!pillars) return null;
  const cols = [
    { label: "년주", data: pillars.year },
    { label: "월주", data: pillars.month },
    { label: "일주", data: pillars.day },
    { label: "시주", data: pillars.time }
  ];
  return (
    <div className="mb-6">
      <h2 className="text-sm font-semibold text-brand-400 mb-2">📋 만세력</h2>
      <div className="grid grid-cols-4 gap-1 text-center text-xs">
        {cols.map((col) => (
          <div key={col.label} className="bg-[#1a1220] border border-white/10 rounded-xl p-3">
            <div className="text-gray-500 mb-2">{col.label}</div>
            {col.data?.unreliable ? (
              <div className="text-gray-600 text-[10px]">정보 없음</div>
            ) : (
              <>
                <div className="text-white font-bold text-base leading-tight">
                  {col.data?.korean ?? "—"}
                </div>
                <div className="text-gray-400 text-[10px] mt-1">
                  {col.data?.wuxingKorean ?? ""}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      {pillars.time?.unreliable && (
        <p className="text-[11px] text-gray-600 mt-1 text-center">
          ※ 출생시간 미입력으로 시주는 제외됩니다
        </p>
      )}
    </div>
  );
}

// ── 프리미엄 리포트 섹션 파서 & 렌더러 ──────────────────────────────────────
function parseSections(text) {
  const lines = text.split("\n");
  const sections = [];
  let current = null;
  for (const line of lines) {
    if (line.startsWith("## ")) {
      if (current) sections.push(current);
      current = { title: line.slice(3).trim(), body: [] };
    } else if (current) {
      current.body.push(line);
    }
  }
  if (current) sections.push(current);
  return sections;
}

const SECTION_ICONS = {
  "관상 분석": "👁",
  "나의 사주팔자 & 상세분석": "✨",
  "일주 분석": "🌙",
  "심성 분석": "💫",
  "십이운성 분석": "🔄",
  "신살 분석": "⚡",
  "귀인 분석": "🌟",
  "재물운": "💰",
  "건강운": "🌿",
  "대운": "🌊",
  "연운과 삼재": "📅",
  "질문에 대한 답변": "💌"
};

function PremiumReport({ report }) {
  const sections = parseSections(report.reportText || "");
  return (
    <div>
      <div className="mb-4">
        <h1 className="text-lg font-bold">정통사주 합본 + 관상 분석</h1>
        <p className="text-xs text-gray-500 mt-1">
          이 리포트는 참고·재미 목적의 콘텐츠이며, 확정적인 예언이 아닙니다.
        </p>
      </div>
      {report.sajuData?.pillars && (
        <ManseryokTable pillars={report.sajuData.pillars} />
      )}
      <div className="space-y-4">
        {sections.map((sec, i) => (
          <div key={i} className="bg-[#1a1220] border border-white/10 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-brand-400 mb-3 flex items-center gap-2">
              <span>{SECTION_ICONS[sec.title] ?? "❖"}</span>
              <span>{sec.title}</span>
            </h2>
            <p className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap">
              {sec.body.join("\n").trim()}
            </p>
          </div>
        ))}
        {sections.length === 0 && (
          <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-5 text-sm text-gray-400 whitespace-pre-wrap">
            {report.reportText}
          </div>
        )}
      </div>
    </div>
  );
}

// ── 기본 리포트 ───────────────────────────────────────────────────────────
function StandardReport({ report }) {
  return (
    <div>
      <h1 className="text-lg font-bold mt-4 mb-1">당신의 페이스코드 리포트</h1>
      <p className="text-xs text-gray-500 mb-6">
        이 리포트는 참고·재미 목적의 콘텐츠이며, 확정적인 예언이 아닙니다.
      </p>
      <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-5 whitespace-pre-wrap text-sm leading-relaxed">
        {report.reportText}
      </div>
    </div>
  );
}

// ── 메인 페이지 ───────────────────────────────────────────────────────────
export default function Report() {
  const { reportId } = useParams();
  const location = useLocation();
  const [report, setReport] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);
  const [allProducts, setAllProducts] = useState([]);

  // Fetch the report if not passed via router state
  useEffect(() => {
    if (report) return;
    fetch(`/api/reports/${reportId}`)
      .then((res) => res.json())
      .then((data) => { setReport(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [reportId, report]);

  // Fetch all products once so we can resolve crossSell / upsell IDs
  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setAllProducts(data.products || []))
      .catch(() => {});
  }, []);

  if (loading) return <div className="p-6 text-sm text-gray-400">리포트를 불러오는 중...</div>;
  if (!report) return <div className="p-6 text-sm text-gray-400">리포트를 찾을 수 없어요.</div>;

  const isPremium = report.productId === PREMIUM_PRODUCT_ID;

  // Resolve cross-sell and upsell products from the full product list
  const currentProduct = allProducts.find((p) => p.id === report.productId);
  const crossSellProducts = currentProduct?.crossSell
    ? allProducts.filter((p) => currentProduct.crossSell.includes(p.id))
    : [];
  const upsellProduct = currentProduct?.upsell
    ? allProducts.find((p) => p.id === currentProduct.upsell)
    : null;

  return (
    <div className="px-4 pt-6 pb-10">
      <Link to="/" className="text-gray-400 text-sm">← 홈으로</Link>

      {/* ── 원클릭 업셀 배너 ── */}
      {upsellProduct && (
        <div className="mt-4">
          <UpsellBanner product={upsellProduct} currentPrice={currentProduct?.price ?? 0} />
        </div>
      )}

      {/* ── 리포트 본문 ── */}
      <div className={upsellProduct ? "" : "mt-4"}>
        {isPremium
          ? <PremiumReport report={report} />
          : <StandardReport report={report} />}
      </div>

      <button className="w-full mt-6 bg-white/10 hover:bg-white/15 transition py-3 rounded-xl text-sm font-medium">
        결과 저장하기 (TODO: PDF/이미지 저장 기능 연동)
      </button>

      {/* ── 교차판매 섹션 ── */}
      <CrossSellSection products={crossSellProducts} />
    </div>
  );
}
