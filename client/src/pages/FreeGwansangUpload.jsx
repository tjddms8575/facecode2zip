import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";

export default function FreeGwansangUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = useCallback((e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setError("");
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(selected);
  }, []);

  const handleSubmit = async () => {
    if (!file) {
      setError("사진을 먼저 선택해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("photo", file);

      const fingerprint = localStorage.getItem("fortuneId") || "";
      const res = await fetch("/api/gwansang-free", {
        method: "POST",
        headers: {
          ...(fingerprint ? { "x-fortune-id": fingerprint } : {}),
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 429) {
          // 이미 사용한 경우 — 결과를 볼 수 없으므로 안내
          localStorage.setItem("gwansangFreeUsed", "true");
          setError(data.error || "이미 사용하셨어요.");
          return;
        }
        throw new Error(data.error || "분석 실패");
      }

      // 결과 저장 후 결과 페이지로 이동
      localStorage.setItem("gwansangFreeUsed", "true");
      sessionStorage.setItem("gwansangResult", JSON.stringify(data.sections));
      navigate("/free-gwansang/result");
    } catch (err) {
      setError(err.message || "분석 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-24 relative min-h-screen">
      {/* 뒤로 버튼 */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 flex items-center gap-1 text-sm text-gray-300 bg-black/40 px-3 py-1 rounded-full z-10"
      >
        ← 뒤로
      </button>

      <div className="px-5 pt-16">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <span className="text-4xl block mb-3">📸</span>
          <h1 className="text-xl font-bold text-white mb-2">얼굴 사진 업로드</h1>
          <p className="text-sm text-gray-400 leading-relaxed">
            정면 사진 한 장으로 AI가 관상 재물운을<br />
            무료로 분석해드려요.
          </p>
        </div>

        {/* 사진 업로드 영역 */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="relative w-full aspect-square max-w-xs mx-auto mb-6 rounded-2xl overflow-hidden border-2 border-dashed border-yellow-400/40 bg-white/5 flex items-center justify-center cursor-pointer hover:bg-white/10 transition-colors"
        >
          {preview ? (
            <img
              src={preview}
              alt="선택한 사진"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-center px-4">
              <span className="text-5xl block mb-3">🤳</span>
              <p className="text-sm text-gray-400">여기를 눌러 사진 선택</p>
              <p className="text-xs text-gray-500 mt-1">정면 얼굴 사진을 선택해주세요</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {/* 가이드 */}
        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 mb-6">
          <p className="text-xs text-yellow-400 font-semibold mb-2">📋 사진 가이드</p>
          <ul className="flex flex-col gap-1">
            {[
              "정면을 바라보는 사진",
              "밝은 조명, 얼굴이 선명한 사진",
              "선글라스·마스크 미착용",
            ].map((tip) => (
              <li key={tip} className="flex items-center gap-2 text-xs text-gray-400">
                <span className="text-green-400">✓</span> {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* 오류 메시지 */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 mb-4">
            <p className="text-sm text-red-400 text-center">{error}</p>
          </div>
        )}

        {/* 분석 버튼 */}
        <button
          onClick={handleSubmit}
          disabled={!file || loading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-base shadow-lg shadow-yellow-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="animate-spin">⏳</span>
              AI 분석 중…
            </>
          ) : (
            "재물운 분석 시작 →"
          )}
        </button>

        {loading && (
          <p className="text-center text-xs text-gray-500 mt-3">
            얼굴을 분석하고 있어요. 약 10~20초 소요됩니다.
          </p>
        )}

        <p className="text-center text-xs text-gray-600 mt-4">
          업로드된 사진은 분석 즉시 삭제되며 저장되지 않습니다.
        </p>
      </div>
    </div>
  );
}
