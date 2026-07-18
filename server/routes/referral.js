import { Router } from "express";
import { recordReferral, getReferralCount } from "../data/referralStore.js";

const router = Router();

const REFERRAL_COUPON = "FRIEND10";

// POST /api/referral/complete
// body: { referrerId, newUserId }
// Called when a new user signs up via a referral link.
router.post("/complete", (req, res) => {
  const { referrerId, newUserId } = req.body || {};

  if (!referrerId || !newUserId) {
    return res.status(400).json({ error: "referrerId and newUserId are required" });
  }

  const recorded = recordReferral(referrerId, newUserId);
  return res.json({ recorded });
});

// GET /api/referral/status?referrerId=<fortuneId>
// Returns whether the referrer has earned a coupon (≥1 successful referral).
router.get("/status", (req, res) => {
  const { referrerId } = req.query;

  if (!referrerId) {
    return res.status(400).json({ error: "referrerId is required" });
  }

  const count = getReferralCount(referrerId);
  const hasCoupon = count > 0;
  return res.json({ count, hasCoupon, coupon: hasCoupon ? REFERRAL_COUPON : null });
});

export default router;
