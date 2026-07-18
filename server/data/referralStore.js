// In-memory referral store
// referrals: Map<referrerId, { completedAt, newUserId }[]>
const referrals = new Map();

/**
 * Record that a new user signed up via a referrer's link.
 * Returns false if the newUserId already used this referrer (dedup).
 */
export function recordReferral(referrerId, newUserId) {
  if (!referrerId || !newUserId || referrerId === newUserId) return false;

  const list = referrals.get(referrerId) || [];

  // dedup: same newUserId can only credit once
  if (list.some((r) => r.newUserId === newUserId)) return false;

  list.push({ completedAt: Date.now(), newUserId });
  referrals.set(referrerId, list);
  return true;
}

/**
 * Get the total number of successful referrals for a referrer.
 */
export function getReferralCount(referrerId) {
  if (!referrerId) return 0;
  return (referrals.get(referrerId) || []).length;
}
