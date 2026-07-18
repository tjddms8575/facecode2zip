// 페이스코드2.0 상품 데이터
// engine: face(관상) / saju(사주) / combo(관상+사주 결합)
// category: face / saju / love / match / money / career / premium

export const products = [
  // ── 관상 ──────────────────────────────────────────
  {
    id: "face-first-impression",
    engine: "face",
    category: "face",
    tag: "관상",
    title: "관상 첫인상 분석",
    subtitle: "사람들은 내 얼굴에서 무엇을 먼저 읽을까?",
    cta: "내 첫인상 분석 보기",
    requiresPhoto: true,
    requiresBirth: false,
    requiresPartner: false,
    price: 4900,
    thumbnail: "/thumbnails/face-first-impression.jpg"
  },

  // ── 사주 ──────────────────────────────────────────
  {
    id: "annual-fortune",
    engine: "saju",
    category: "saju",
    tag: "사주",
    title: "올해의 사주",
    subtitle: "2026년, 나에게 찾아올 기회와 조심할 시기를 미리 알아보세요",
    cta: "올해 사주 지금 보기",
    thumbnail: "/thumbnails/annual-saju.jpg",
    requiresPhoto: false,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900,
  },
  {
    id: "saju-lifetime",
    engine: "saju",
    category: "saju",
    tag: "사주",
    title: "프리미엄 평생 사주",
    subtitle: "타고난 팔자와 앞으로의 큰 흐름을 한 번에",
    cta: "평생 사주 보기",
    requiresPhoto: false,
    requiresBirth: true,
    requiresPartner: false,
    price: 14900,
    thumbnail: "/thumbnails/saju-lifetime.jpg"
  },

  // ── 연애운 ────────────────────────────────────────
  {
    id: "combo-love-fortune",
    engine: "combo",
    category: "love",
    tag: "관상+사주",
    title: "관상 연애운",
    subtitle: "이 얼굴에 담긴 인연의 신호는 언제 열릴까?",
    cta: "내 연애운 지금 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900,
    thumbnail: "/thumbnails/combo-love-fortune.jpg"
  },
  {
    id: "combo-reunion",
    engine: "combo",
    category: "love",
    tag: "관상+사주",
    title: "얼굴로 보는 재회 가능성",
    subtitle: "다시 이어질 관상, 아직 남아 있을까?",
    cta: "재회 가능성 지금 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900,
    thumbnail: "/thumbnails/combo-reunion.jpg"
  },

  // ── 궁합 ──────────────────────────────────────────
  {
    id: "combo-compatibility",
    engine: "combo",
    category: "match",
    tag: "관상+사주",
    title: "관상 궁합",
    subtitle: "두 얼굴, 어디서 끌리고 어디서 부딪힐까?",
    cta: "우리 궁합 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: true,
    price: 12900,
    thumbnail: "/thumbnails/combo-compatibility.jpg"
  },
  {
    id: "combo-trust",
    engine: "combo",
    category: "match",
    tag: "관상+사주",
    title: "관상 신뢰도 테스트",
    subtitle: "얼굴에 드러나는 신뢰·거짓·속내의 신호를 읽어드려요",
    cta: "이 사람 신뢰도 바로 확인",
    requiresPhoto: true,
    requiresBirth: false,
    requiresPartner: true,
    price: 9900,
    thumbnail: "/thumbnails/combo-trust.jpg"
  },

  // ── 재물 ──────────────────────────────────────────
  {
    id: "combo-wealth",
    engine: "combo",
    category: "money",
    tag: "관상+사주",
    title: "관상 재물운",
    subtitle: "돈이 머무는 얼굴일까, 스쳐가는 얼굴일까?",
    cta: "재물운 지금 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900,
    thumbnail: "/thumbnails/combo-wealth.jpg"
  },

  // ── 직업 ──────────────────────────────────────────
  {
    id: "combo-career",
    engine: "combo",
    category: "career",
    tag: "관상+사주",
    title: "관상 직업운",
    subtitle: "지금 일이 안 풀리는 게 방향 문제일까, 시기 문제일까?",
    cta: "직업운 지금 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900,
    thumbnail: "/thumbnails/combo-career.jpg"
  },

  // ── 프리미엄 사주 ──────────────────────────────────
  {
    id: "premium-saju-combo",
    engine: "combo",
    category: "premium",
    tag: "프리미엄",
    title: "프리미엄 평생운명서",
    subtitle: "관상 + 정통사주 심층 통합 분석 — 일주·심성·십이운성·신살·귀인·재물·건강·대운·연운, 평생 소장 리포트",
    cta: "나의 평생운명서 받기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 29900,
    thumbnail: "/thumbnails/premium-saju-combo.jpg"
  }
];

export const categories = [
  { key: "all",     label: "전체" },
  { key: "face",    label: "관상" },
  { key: "saju",    label: "사주" },
  { key: "love",    label: "연애운" },
  { key: "match",   label: "궁합" },
  { key: "money",   label: "재물" },
  { key: "career",  label: "직업" },
  { key: "premium", label: "프리미엄 사주" }
];
