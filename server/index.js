import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";
import productsRouter from "./routes/products.js";
import ordersRouter from "./routes/orders.js";
import paymentsRouter from "./routes/payments.js";
import reportsRouter from "./routes/reports.js";
import fortuneRouter from "./routes/fortune.js";
import gwansangRouter from "./routes/gwansang.js";
import referralRouter from "./routes/referral.js";
import authRouter from "./routes/auth.js";
import myRouter from "./routes/my.js";
import { initGwansangLimitSchema } from "./data/gwansangLimitStore.js";
import { initDb } from "./data/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.set("trust proxy", 1); // req.ip를 프록시 환경에서도 신뢰할 수 있게 설정
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/payments", paymentsRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/free-fortune", fortuneRouter);
app.use("/api/gwansang-free", gwansangRouter);
app.use("/api/referral", referralRouter);
app.use("/api/auth", authRouter);
app.use("/api/my", myRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "facecode2-server" });
});

// ── 프로덕션: Vite 빌드 정적 파일 서빙 ───────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, "../client/dist");

if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // API 라우트 외 모든 요청 → React SPA index.html
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

Promise.all([initDb(), initGwansangLimitSchema()])
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[facecode2] 서버 실행 중 - http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[facecode2] DB 초기화 실패:", err);
    process.exit(1);
  });
