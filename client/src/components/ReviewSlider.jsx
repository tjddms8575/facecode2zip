// 사용자 후기 무한 횡스크롤 컴포넌트
// CSS @keyframes 기반 — 터치 없이 자동으로 흘러갑니다. 호버 시 일시정지.

const REVIEWS = [
  { nick: "서울 김*현", stars: 5, text: "사주 풀이가 정말 신기할 정도로 맞아서 소름돋았어요 🫢" },
  { nick: "인천 박*연", stars: 5, text: "관상 분석이 제 성격을 너무 잘 짚어줘서 놀랐어요" },
  { nick: "부산 이*준", stars: 5, text: "친구한테도 알려줬어요. 재미있고 신뢰가 가요!" },
  { nick: "대구 최*영", stars: 5, text: "올해 운세 흐름이랑 딱 맞아서 자주 들어오게 됩니다" },
  { nick: "광주 정*민", stars: 5, text: "무료인데 이 정도 퀄리티면 유료 써봐야겠다 싶었어요" },
  { nick: "수원 오*진", stars: 5, text: "재물운 분석이 실제 상황과 너무 비슷해서 신기했어요" },
  { nick: "대전 한*희", stars: 5, text: "궁합 보는 게 제일 재미있었어요 남자친구랑 같이 봤어요 ㅎㅎ" },
  { nick: "성남 조*훈", stars: 5, text: "결과 나오는 게 너무 빨라서 깜짝 놀랐어요 20초 진짜예요" },
  { nick: "창원 임*서", stars: 5, text: "사주가 이렇게 재미있는 건 처음 알았어요 강추!" },
  { nick: "울산 신*현", stars: 5, text: "직관적이고 결과가 명확해서 좋아요. 친구들한테도 공유했어요" },
  { nick: "전주 강*아", stars: 5, text: "리포트 내용이 길고 자세해서 읽는 재미가 있었어요" },
  { nick: "청주 윤*우", stars: 5, text: "관상 보는 게 이렇게 정확할 줄 몰랐어요 완전 신기" },
  { nick: "포항 장*원", stars: 4, text: "분석이 꽤 구체적이에요. 다음엔 유료 리포트도 써볼게요" },
  { nick: "고양 권*나", stars: 5, text: "매달 들어와서 운세 확인하고 있어요. 단골됐어요 😄" },
  { nick: "용인 황*민", stars: 5, text: "사주 보고 나서 이직 결정하는 데 참고했어요. 도움됐어요!" },
  { nick: "의정부 서*율", stars: 5, text: "디자인도 예쁘고 결과도 재밌어서 꼭 써보세요" },
  { nick: "남양주 류*현", stars: 5, text: "처음엔 반신반의했는데 지금은 완전 믿어요 ㅎㅎ" },
  { nick: "제주 문*아", stars: 5, text: "일주 분석이 저를 너무 잘 설명해줘서 저장해뒀어요" },
  { nick: "안양 민*준", stars: 5, text: "궁합 보고 나서 관계가 왜 그런지 이해가 됐어요" },
  { nick: "천안 백*연", stars: 5, text: "사주 결과를 저장해두고 틈틈이 다시 읽어요. 너무 좋아요!" },
];

function Stars({ count }) {
  return (
    <span className="text-yellow-400 text-xs tracking-tight">
      {"★".repeat(count)}{"☆".repeat(5 - count)}
    </span>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="flex-shrink-0 w-52 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 mx-2">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-gray-300">{review.nick}</span>
        <Stars count={review.stars} />
      </div>
      <p className="text-[11px] text-gray-400 leading-relaxed">{review.text}</p>
    </div>
  );
}

const row1 = REVIEWS.filter((_, i) => i % 2 === 0);
const row2 = REVIEWS.filter((_, i) => i % 2 === 1);

export default function ReviewSlider() {
  return (
    <div className="mt-7">
      <p className="text-xs text-gray-500 font-semibold mb-3 px-4">💬 사용자 후기</p>

      {/* 첫 번째 줄 — 왼쪽으로 흐름 */}
      <div
        className="overflow-hidden mb-2.5"
        style={{ maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }}
      >
        <div className="flex animate-scroll-left hover:[animation-play-state:paused]">
          {/* 무한 루프를 위해 두 벌 복제 */}
          {[...row1, ...row1].map((r, i) => (
            <ReviewCard key={i} review={r} />
          ))}
        </div>
      </div>

      {/* 두 번째 줄 — 오른쪽으로 흐름 (역방향) */}
      <div
        className="overflow-hidden"
        style={{ maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }}
      >
        <div className="flex animate-scroll-right hover:[animation-play-state:paused]">
          {[...row2, ...row2].map((r, i) => (
            <ReviewCard key={i} review={r} />
          ))}
        </div>
      </div>
    </div>
  );
}
