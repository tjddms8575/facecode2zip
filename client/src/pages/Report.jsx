import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";

export default function Report() {
  const { reportId } = useParams();
  const location = useLocation();
  const [report, setReport] = useState(location.state || null);
  const [loading, setLoading] = useState(!location.state);

  useEffect(() => {
    if (report) return;
    fetch(`/api/reports/${reportId}`)
      .then((res) => res.json())
      .then((data) => {
        setReport(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [reportId, report]);

  if (loading) return <div className="p-6 text-sm text-gray-400">리포트를 불러오는 중...</div>;
  if (!report) return <div className="p-6 text-sm text-gray-400">리포트를 찾을 수 없어요.</div>;

  return (
    <div className="px-4 pt-6">
      <Link to="/" className="text-gray-400 text-sm">← 홈으로</Link>

      <h1 className="text-lg font-bold mt-4 mb-1">당신의 페이스코드 리포트</h1>
      <p className="text-xs text-gray-500 mb-6">
        이 리포트는 참고・재미 목적의 콘텐츠이며, 확정적인 예언이 아닙니다.
      </p>

      <div className="bg-[#1a1220] border border-white/10 rounded-2xl p-5 whitespace-pre-wrap text-sm leading-relaxed">
        {report.reportText}
      </div>

      <button className="w-full mt-6 bg-white/10 hover:bg-white/15 transition py-3 rounded-xl text-sm font-medium">
        결과 저장하기 (TODO: PDF/이미지 저장 기능 연동)
      </button>
    </div>
  );
}
