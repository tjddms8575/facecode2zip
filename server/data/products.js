// 페이스코드2.0 상품 데이터
// 구조 참고: 운명세계(destiny-world.app) - "엔진 x 고민주제" 조합으로 카드 구성
// engine: face(관상) / saju(사주) / combo(관상+사주 결합)
// category: love(연애・재회) / match(궁합・결혼) / money(돈・일) / life(인생・가족)

export const products = [
  {
    id: "face-first-impression",
    engine: "face",
    category: "life",
    tag: "관상",
    title: "관상 첫인상 분석",
    subtitle: "사람들은 내 얼굴에서 무엇을 먼저 읽을까?",
    cta: "내 첫인상 분석 보기",
    requiresPhoto: true,
    requiresBirth: false,
    requiresPartner: false,
    price: 4900
  },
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
    price: 9900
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
    price: 9900
  },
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
    price: 12900
  },
  {
    id: "combo-trust",
    engine: "combo",
    category: "match",
    tag: "관상+사주",
    title: "이 사람 믿어도 될까 (관상 신뢰도)",
    subtitle: "얼굴에 드러나는 신뢰의 신호를 읽어봐요",
    cta: "신뢰도 분석 보기",
    requiresPhoto: true,
    requiresBirth: false,
    requiresPartner: true,
    price: 9900
  },
  {
    id: "combo-career",
    engine: "combo",
    category: "money",
    tag: "관상+사주",
    title: "관상 직업운",
    subtitle: "지금 일이 안 풀리는 게 방향 문제일까, 시기 문제일까?",
    cta: "직업운 지금 보기",
    requiresPhoto: true,
    requiresBirth: true,
    requiresPartner: false,
    price: 9900
  },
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
    price: 9900
  },
  {
    id: "saju-lifetime",
    engine: "saju",
    category: "life",
    tag: "사주",
    title: "프리미엄 평생 사주",
    subtitle: "타고난 팔자와 앞으로의 큰 흐름을 한 번에",
    cta: "평생 사주 보기",
    requiresPhoto: false,
    requiresBirth: true,
    requiresPartner: false,
    price: 14900
  }
];

export const categories = [
  { key: "all", label: "전체" },
  { key: "love", label: "연애・재회" },
  { key: "match", label: "궁합・결혼" },
  { key: "money", label: "돈・일" },
  { key: "life", label: "인생・가족" }
];
