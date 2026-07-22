import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getCustomerKey } from "../lib/customerKey.js";
import { getFortuneId } from "../lib/fortuneId.js";

export default function InputForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [gender, setGender] = useState("female");
  const [partnerBirthDate, setPartnerBirthDate] = useState("");
  const [partnerBirthTime, setPartnerBirthTime] = useState("");
  const [partnerGender, setPartnerGender] = useState("female");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((data) => setProduct(data.product))
      .catch(() => {});
  }, [id]);

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (product?.requiresPhoto && !photo) {
      setError("얼굴 사진을 업로드해주세요.");
      return;
    }
    if (product?.requiresBirth && !birthDate) {
      setError("생년월일을 입력해주세요.");
      return;
    }
    if (product?.requiresPartner && !partnerBirthDate) {
      setError("상대방 생년월일을 입력해주세요.");
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("productId", id);
      formData.append("gender", gender);
      formData.append("customerKey", getCustomerKey());
      if (birthDate) formData.append("birthDate", birthDate);
      if (birthTime) formData.append("birthTime", birthTime);
      if (photo) formData.append("photo", photo);
      if (partnerBirthDate) formData.append("partnerBirthDate", partnerBirthDate);
      if (partnerBirthTime) formData.append("partnerBirthTime", partnerBirthTime);
      if (product?.requiresPartner) formData.append("partnerGender", partnerGender);

      // 결제 대기 상태의 주문을 먼저 생성합니다. 결제가 확정되기 전까지는
      // AI 리포트를 생성하지 않습니다 (결제 없이 무료로 이용되는 것을 방지).
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "x-fortune-id": getFortuneId() },
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "주문 생성 실패");
      }
      const order = await res.json();

      navigate(`/payment/${order.orderId}`, {
        state: { orderName: order.orderName, amount: order.amount, thumbnail: product.thumbnail || null }
      });
    } catch (err) {
      setError(err.message || "요청 중 오류가 발생했어요. 잠시 후 다시 시도해주세요.");
      setSubmitting(false);
    }
  }

  if (!product) return <div className="p-6 text-sm text-gray-400">불러오는 중...</div>;

  if (submitting) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
        <div className="text-4xl mb-4 animate-pulse">📝</div>
        <p className="font-semibold">주문을 준비하고 있어요</p>
        <p className="text-sm text-gray-400 mt-2">곧 결제 화면으로 이동해요</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6">
      <Link to={`/products/${id}`} className="text-gray-400 text-sm">← 뒤로</Link>

      {product.thumbnail && (
        <div className="mt-4 mb-3 flex items-center gap-3">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div>
            <h1 className="text-lg font-bold leading-tight">{product.title}</h1>
            <p className="text-sm text-gray-400">{product.subtitle}</p>
          </div>
        </div>
      )}

      {!product.thumbnail && (
        <>
          <h1 className="text-lg font-bold mt-3">{product.title}</h1>
          <p className="text-sm text-gray-400 mb-6">{product.subtitle}</p>
        </>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {product.requiresPhoto && (
          <div>
            <label className="block text-sm font-medium mb-2">얼굴 정면 사진</label>
            <label className="flex flex-col items-center justify-center border border-dashed border-white/20 rounded-xl h-40 cursor-pointer overflow-hidden bg-[#1a1220]">
              {photoPreview ? (
                <img src={photoPreview} alt="preview" className="h-full w-full object-cover" />
              ) : (
                <span className="text-gray-500 text-sm">탭해서 사진 업로드</span>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
        )}

        {product.requiresBirth && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-2">생년월일</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="w-full bg-[#1a1220] border border-white/15 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">태어난 시간 (선택)</label>
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="w-full bg-[#1a1220] border border-white/15 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">성별</label>
          <div className="flex gap-2">
            {[
              { value: "female", label: "여성" },
              { value: "male", label: "남성" }
            ].map((g) => (
              <button
                type="button"
                key={g.value}
                onClick={() => setGender(g.value)}
                className={`flex-1 py-2 rounded-lg text-sm border ${
                  gender === g.value
                    ? "bg-brand-500 border-brand-500"
                    : "border-white/15 text-gray-300"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        {product.requiresPartner && (
          <div className="space-y-4 border border-white/10 rounded-xl p-4 bg-[#1a1220]">
            <p className="text-sm font-semibold text-brand-400">상대방 정보</p>
            <p className="text-xs text-gray-500 -mt-2">
              상대방 사진은 동의 없이 올리는 문제가 있어 받지 않습니다. 생년월일·시간·성별만 입력해 주세요.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-2">상대방 생년월일</label>
                <input
                  type="date"
                  value={partnerBirthDate}
                  onChange={(e) => setPartnerBirthDate(e.target.value)}
                  className="w-full bg-[#120e1a] border border-white/15 rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">태어난 시간 (선택)</label>
                <input
                  type="time"
                  value={partnerBirthTime}
                  onChange={(e) => setPartnerBirthTime(e.target.value)}
                  className="w-full bg-[#120e1a] border border-white/15 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">상대방 성별</label>
              <div className="flex gap-2">
                {[
                  { value: "female", label: "여성" },
                  { value: "male", label: "남성" }
                ].map((g) => (
                  <button
                    type="button"
                    key={g.value}
                    onClick={() => setPartnerGender(g.value)}
                    className={`flex-1 py-2 rounded-lg text-sm border ${
                      partnerGender === g.value
                        ? "bg-brand-500 border-brand-500"
                        : "border-white/15 text-gray-300"
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          className="w-full bg-brand-500 hover:bg-brand-600 transition py-4 rounded-xl font-bold"
        >
          {product.price.toLocaleString()}원 결제하러 가기
        </button>
        <p className="text-[11px] text-gray-500 text-center">
          다음 화면에서 토스페이먼츠로 결제를 진행해요.
        </p>
      </form>
    </div>
  );
}
