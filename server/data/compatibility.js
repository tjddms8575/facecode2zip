/**
 * 두 사람의 사주 데이터를 받아 오행 상생·상극 이론에 기반한 궁합 데이터를 계산합니다.
 *
 * 오행 상생: 목→화→토→금→수→목
 * 오행 상극: 목→토, 토→수, 수→화, 화→금, 금→목
 */

// 오행 상생 관계: key가 value를 생(生)함
const GENERATES = {
  목: "화",
  화: "토",
  토: "금",
  금: "수",
  수: "목"
};

// 오행 상극 관계: key가 value를 극(克)함
const CONTROLS = {
  목: "토",
  토: "수",
  수: "화",
  화: "금",
  금: "목"
};

/**
 * 두 일간 오행(elementA, elementB) 간의 관계를 판정합니다.
 * @returns {"상생" | "상극" | "비화"}
 */
function getElementRelationship(elementA, elementB) {
  if (elementA === elementB) return "비화";
  if (GENERATES[elementA] === elementB || GENERATES[elementB] === elementA) return "상생";
  if (CONTROLS[elementA] === elementB || CONTROLS[elementB] === elementA) return "상극";
  // 아무 관계도 없는 경우(e.g. 목-금 중에서 이미 상극으로 잡히므로 사실상 없음)
  return "비화";
}

/**
 * 두 사람의 오행 분포를 합산하고 보완 여부를 평가합니다.
 * @param {object} feA - sajuA.fiveElements  { 목, 화, 토, 금, 수 }
 * @param {object} feB - sajuB.fiveElements
 * @returns {{ combined: object, complementScore: number, complementDesc: string }}
 */
function analyzeFiveElements(feA, feB) {
  const elements = ["목", "화", "토", "금", "수"];
  const combined = {};
  for (const el of elements) {
    combined[el] = (feA[el] || 0) + (feB[el] || 0);
  }

  const total = Object.values(combined).reduce((s, v) => s + v, 0);
  const avg = total / elements.length;

  // A가 부족한 오행을 B가 채우는 경우 → 상호 보완
  let complementCount = 0;
  for (const el of elements) {
    const aLack = (feA[el] || 0) < 1;
    const bHas  = (feB[el] || 0) >= 1;
    if (aLack && bHas) complementCount++;
    const bLack = (feB[el] || 0) < 1;
    const aHas  = (feA[el] || 0) >= 1;
    if (bLack && aHas) complementCount++;
  }

  // 과한 오행(평균의 1.5배 초과)이 겹치면 충돌
  let overlapConflict = 0;
  for (const el of elements) {
    if ((feA[el] || 0) > avg * 1.5 && (feB[el] || 0) > avg * 1.5) overlapConflict++;
  }

  const complementScore = complementCount - overlapConflict * 2; // 점수가 높을수록 보완적

  let complementDesc;
  if (complementScore >= 3) {
    complementDesc = "두 사람의 오행이 서로 부족한 부분을 잘 채워주는 보완 관계입니다.";
  } else if (complementScore >= 1) {
    complementDesc = "일부 오행에서 서로 보완이 이루어지는 편입니다.";
  } else if (complementScore === 0) {
    complementDesc = "두 사람의 오행 분포가 비슷해 균형이 맞는 편입니다.";
  } else {
    complementDesc = "특정 오행이 과하게 겹쳐 에너지 충돌이 생길 수 있습니다.";
  }

  return { combined, complementScore, complementDesc };
}

/**
 * 두 사람의 사주 데이터로 궁합 데이터를 계산합니다.
 * @param {object} sajuA - 본인 사주 (calculateSaju 반환값)
 * @param {object} sajuB - 상대방 사주
 * @returns {{ relationship: "상생"|"상극"|"비화", summary: string, combinedFiveElements: object }}
 */
export function calculateCompatibility(sajuA, sajuB) {
  const elementA = sajuA?.dayMaster?.element || "";
  const elementB = sajuB?.dayMaster?.element || "";

  const relationship = getElementRelationship(elementA, elementB);

  const { combined, complementDesc } = analyzeFiveElements(
    sajuA?.fiveElements || {},
    sajuB?.fiveElements || {}
  );

  // 관계별 기본 설명
  let relationshipDesc;
  if (relationship === "상생") {
    const aGeneratesB = GENERATES[elementA] === elementB;
    if (aGeneratesB) {
      relationshipDesc = `본인(${elementA})이 상대방(${elementB})을 생(生)해주는 상생 관계로, 본인이 상대에게 힘을 주는 구도입니다.`;
    } else {
      relationshipDesc = `상대방(${elementB})이 본인(${elementA})을 생(生)해주는 상생 관계로, 상대가 본인에게 힘을 주는 구도입니다.`;
    }
  } else if (relationship === "상극") {
    const aControlsB = CONTROLS[elementA] === elementB;
    if (aControlsB) {
      relationshipDesc = `본인(${elementA})이 상대방(${elementB})을 극(克)하는 관계로, 본인의 기운이 상대방에게 강하게 작용합니다.`;
    } else {
      relationshipDesc = `상대방(${elementB})이 본인(${elementA})을 극(克)하는 관계로, 상대방의 기운이 본인에게 강하게 작용합니다.`;
    }
  } else {
    relationshipDesc = `두 사람의 일간이 같은 오행(${elementA})인 비화(比和) 관계로, 에너지 방향이 비슷합니다.`;
  }

  const summary = `${relationshipDesc} ${complementDesc}`;

  return {
    relationship,
    summary,
    combinedFiveElements: combined
  };
}
