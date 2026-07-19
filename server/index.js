import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import productsRouter from "./routes/products.js";
import ordersRouter from "./routes/orders.js";
import paymentsRouter from "./routes/payments.js";
import reportsRouter from "./routes/reports.js";
import fortuneRouter from "./routes/fortune.js";
import gwansangRouter from "./routes/gwansang.js";
import referralRouter from "./routes/referral.js";
import authRouter from "./routes/auth.js";
import myRouter from "./routes/my.js";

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

app.listen(PORT, () => {
  console.log(`[facecode2] 서버 실행 중 - http://localhost:${PORT}`);
});
