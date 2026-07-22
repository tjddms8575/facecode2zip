import { Router } from "express";
import reportStore from "../data/reportStore.js";

const router = Router();

// GET /api/reports/:reportId - 결제 확정 후 생성된 리포트 조회
router.get("/:reportId", async (req, res) => {
  const report = await reportStore.get(req.params.reportId);
  if (!report) return res.status(404).json({ error: "리포트를 찾을 수 없습니다." });
  res.json(report);
});

export default router;
