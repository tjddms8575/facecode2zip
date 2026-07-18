import { useState, useRef, useEffect } from "react";
import { getFortuneId } from "../lib/fortuneId";

const SECTION_META = [
  { key: "종합운", icon: "✨", color: "from-violet-500/20 to-purple-500/10 border-violet-500/30" },
  { key: "애정운", icon: "💕", color: "from-pink-500/20 to-rose-500/10 border-pink-500/30" },
  { key: "재물운", icon: "💰", color: "from-yellow-500/20 to-amber-500/10 border-yellow-500/30" },
  { key: "건강운", icon: "🌿", color: "from-emerald-500/20 to-green-500/10 border-emerald-500/30" },
];

const YEARS = Array.from({ length: 100 }, (_, i) => 2006 - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i); // 0~23시
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export default function DailyFortune({ onScrollToProducts }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", year: "", month: "", day: "", hour: "", minute: "", gender: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(null);
  const resultRef = useRef(null);

  // 마운트 시 남은 횟수 조회
  useEffect(() => {
    fetch("/api/free-fortune/remaining", {
      headers: { "X-Fortune-ID": getFortuneId() },
    })
      .then((r) => r.json())
      .then((data) => setRemaining(data.remaining))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.year || !form.month || !form.day || !form.gender) {
      setError("모든 항목을 입력해 주세요.");
      return;
    }

    const month = String(form.month).padStart(2, "0");
    const day = String(form.day).padStart(2, "0");
    const birthDate = `${form.year}-${month}-${day}`;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/free-fortune", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Fortune-ID": getFortuneId(),
        },
        body: JSON.stringify({
          name: form.name.trim(),
          birthDate,
          birthTime: form.hour !== "" ? `${String(form.hour).padStart(2, "0")}:${String(form.minute || 0).padStart(2, "0")}` : null,
          gender: form.gender,
        }),
      });
      const data = await res.json();
      if (res.status === 429) {
        setRemaining(0);
        setLoading(false);
        return;
      }
      if (!res.ok) throw new Error(data.error || "오류가 발생했습니다.");
      setRemaining(0);
      setResult(data);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-4 mb-6 rounded-2xl overflow-hidden border border-yellow-400/30 bg-gradient-to-br from-yellow-900/30 via-purple-900/20 to-gray-900">
      {/* 배너 헤더 */}
      <button
        onClick={() => { setOpen((v) => !v); setResult(null); setError(""); }}
        className="w-full flex items-center justify-between px-4 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔮</span>
          <div>
            <p className="text-sm font-bold text-yellow-300">신년운세</p>
            {remaining === null ? (
              <p className="text-xs text-gray-400">이름·생년월일만 입력하면 무료로 바로 확인</p>
            ) : remaining === 0 ? (
              <p className="text-xs text-gray-400">오늘 이미 확인하셨어요 · 내일 다시</p>
            ) : (
              <p className="text-xs text-yellow-400/80">오늘 {remaining}회 남음</p>
            )}
          </div>
        </div>
        <span className="text-gray-400 text-lg">{open ? "▲" : "▼"}</span>
      </button>

      {/* 폼 영역 */}
      {open && !result && (
        <div className="px-4 pb-4 border-t border-white/10">
          {/* 한도 소진 시 안내 메시지 */}
          {remaining === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2 py-5">
              <span className="text-3xl">🌙</span>
              <p className="text-sm font-semibold text-yellow-300">오늘 운세를 이미 확인하셨어요</p>
              <p className="text-xs text-gray-400">내일 다시 무료로 확인할 수 있어요</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
              {/* 이름 */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">이름</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="홍길동"
                  className="w-full bg-gray-800/60 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50"
                />
              </div>

              {/* 생년월일 */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">생년월일</label>
                <div className="flex gap-2">
                  <select
                    name="year"
                    value={form.year}
                    onChange={handleChange}
                    className="flex-1 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                  >
                    <option value="">년도</option>
                    {YEARS.map((y) => <option key={y} value={y}>{y}년</option>)}
                  </select>
                  <select
                    name="month"
                    value={form.month}
                    onChange={handleChange}
                    className="w-20 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                  >
                    <option value="">월</option>
                    {MONTHS.map((m) => <option key={m} value={m}>{m}월</option>)}
                  </select>
                  <select
                    name="day"
                    value={form.day}
                    onChange={handleChange}
                    className="w-20 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                  >
                    <option value="">일</option>
                    {DAYS.map((d) => <option key={d} value={d}>{d}일</option>)}
                  </select>
                </div>
              </div>

              {/* 출생시간 (선택) */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">출생시간 <span className="text-gray-600">(선택 — 모르면 건너뛰기)</span></label>
                <div className="flex gap-2">
                  <select
                    name="hour"
                    value={form.hour}
                    onChange={handleChange}
                    className="flex-1 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                  >
                    <option value="">시 모름</option>
                    {HOURS.map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, "0")}시
                      </option>
                    ))}
                  </select>
                  <select
                    name="minute"
                    value={form.minute}
                    onChange={handleChange}
                    disabled={form.hour === ""}
                    className="w-24 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50 disabled:opacity-40"
                  >
                    <option value="">분</option>
                    {MINUTES.map((m) => (
                      <option key={m} value={m}>
                        {String(m).padStart(2, "0")}분
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 성별 */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">성별</label>
                <div className="flex gap-2">
                  {[["male", "남성"], ["female", "여성"]].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, gender: val }))}
                      className={`flex-1 py-2 rounded-lg text-sm border transition ${
                        form.gender === val
                          ? "bg-yellow-400/20 border-yellow-400/60 text-yellow-300"
                          : "border-white/10 text-gray-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div className="flex flex-col gap-1">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "운세 확인 중..." : "🔮 신년운세 보기"}
                </button>
                {remaining !== null && remaining > 0 && (
                  <p className="text-center text-xs text-yellow-400/70">오늘 {remaining}회 남음</p>
                )}
              </div>
            </form>
          )}
        </div>
      )}

      {/* 로딩 */}
      {loading && (
        <div className="px-4 pb-6 flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin mt-2" />
          <p className="text-xs text-gray-400">사주를 분석하고 있어요...</p>
        </div>
      )}

      {/* 결과 */}
      {result && !loading && (
        <div ref={resultRef} className="px-4 pb-5 border-t border-white/10">
          <p className="text-xs text-gray-400 mt-4 mb-3 text-center">{result.todayStr} 운세</p>
          <div className="flex flex-col gap-3">
            {SECTION_META.map(({ key, icon, color }) => (
              <div
                key={key}
                className={`rounded-xl border bg-gradient-to-br ${color} px-4 py-3`}
              >
                <p className="text-xs font-bold text-white mb-1">{icon} {key}</p>
                <p className="text-xs text-gray-300 leading-relaxed">{result.sections[key]}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={() => { onScrollToProducts?.(); }}
            className="mt-4 w-full py-3 rounded-xl border border-yellow-400/40 text-yellow-300 text-sm font-semibold"
          >
            더 자세한 운세 보기 →
          </button>
          <button
            onClick={() => { setResult(null); setOpen(true); setForm({ name: "", year: "", month: "", day: "", hour: "", minute: "", gender: "" }); }}
            className="mt-2 w-full py-2 text-xs text-gray-500"
          >
            다시 보기
          </button>
        </div>
      )}
    </div>
  );
}
