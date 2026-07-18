import { useState } from "react";
import { useNavigate } from "react-router-dom";

const YEARS = Array.from({ length: 100 }, (_, i) => 2006 - i);
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export default function FreeWealthBanner() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", year: "", month: "", day: "", hour: "", minute: "", gender: "" });
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.year || !form.month || !form.day || !form.gender) {
      setError("이름·생년월일·성별을 모두 입력해 주세요.");
      return;
    }
    // 입력 정보를 sessionStorage에 저장해 가입 페이지에서 활용 가능
    sessionStorage.setItem("freeWealthForm", JSON.stringify(form));
    navigate("/signup");
  }

  return (
    <div className="mx-4 mb-6 rounded-2xl overflow-hidden border border-yellow-400/30 bg-gradient-to-br from-yellow-900/30 via-purple-900/20 to-gray-900">
      {/* 배너 헤더 */}
      <button
        onClick={() => { setOpen((v) => !v); setError(""); }}
        className="w-full flex items-center justify-between px-4 py-4 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div>
            <p className="text-sm font-bold text-yellow-300">관상으로 나의 재물운</p>
            <p className="text-xs text-gray-400">이름·생년월일 입력 후 신규회원 무료로 확인</p>
          </div>
        </div>
        <span className="text-gray-400 text-lg">{open ? "▲" : "▼"}</span>
      </button>

      {/* 폼 영역 */}
      {open && (
        <div className="px-4 pb-4 border-t border-white/10">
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
              <label className="block text-xs text-gray-400 mb-1">
                출생시간 <span className="text-gray-600">(선택 — 모르면 건너뛰기)</span>
              </label>
              <div className="flex gap-2">
                <select
                  name="hour"
                  value={form.hour}
                  onChange={handleChange}
                  className="flex-1 bg-gray-800/60 border border-white/10 rounded-lg px-2 py-2 text-sm text-white focus:outline-none focus:border-yellow-400/50"
                >
                  <option value="">시 모름</option>
                  {HOURS.map((h) => (
                    <option key={h} value={h}>{String(h).padStart(2, "0")}시</option>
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
                    <option key={m} value={m}>{String(m).padStart(2, "0")}분</option>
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

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-500 to-amber-500 text-gray-900 font-bold text-sm"
            >
              💰 관상 재물운 결과 보기
            </button>
            <p className="text-center text-xs text-gray-500">신규회원 가입 후 무료로 확인할 수 있어요</p>
          </form>
        </div>
      )}
    </div>
  );
}
