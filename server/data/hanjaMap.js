// lunar-javascript 라이브러리는 결과를 한자(간체)로 반환합니다.
// 한국식 사주 서비스에서는 한글 표기가 필요하므로 매핑 테이블을 둡니다.

export const GAN_MAP = {
  "甲": "갑", "乙": "을", "丙": "병", "丁": "정", "戊": "무",
  "己": "기", "庚": "경", "辛": "신", "壬": "임", "癸": "계"
};

export const ZHI_MAP = {
  "子": "자", "丑": "축", "寅": "인", "卯": "묘", "辰": "진", "巳": "사",
  "午": "오", "未": "미", "申": "신", "酉": "유", "戌": "술", "亥": "해"
};

export const WUXING_MAP = {
  "木": "목", "火": "화", "土": "토", "金": "금", "水": "수"
};

// 십신(十神) - 일간과 다른 글자의 관계를 나타내는 사주의 핵심 개념
export const SHISHEN_MAP = {
  "比肩": "비견", "劫财": "겁재",
  "食神": "식신", "伤官": "상관",
  "偏财": "편재", "正财": "정재",
  "七杀": "편관", "正官": "정관",
  "偏印": "편인", "正印": "정인",
  "日主": "일주(본인)"
};

export function toKoreanGanZhi(hanjaGanZhi) {
  // "乙亥" -> "을해"
  return hanjaGanZhi
    .split("")
    .map((ch) => GAN_MAP[ch] || ZHI_MAP[ch] || ch)
    .join("");
}

export function toKoreanWuxing(hanjaWuxing) {
  // "木水" -> "목수"
  return hanjaWuxing
    .split("")
    .map((ch) => WUXING_MAP[ch] || ch)
    .join("");
}

export function toKoreanShiShen(hanjaShiShen) {
  if (Array.isArray(hanjaShiShen)) {
    return hanjaShiShen.map((s) => SHISHEN_MAP[s] || s);
  }
  return SHISHEN_MAP[hanjaShiShen] || hanjaShiShen;
}
