import { Router } from "express";
import { products, categories } from "../data/products.js";

const router = Router();

// GET /api/products?category=love
router.get("/", (req, res) => {
  const { category } = req.query;
  const list = category && category !== "all"
    ? products.filter(p => p.category === category)
    : products;
  res.json({ products: list, categories });
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "상품을 찾을 수 없습니다." });
  res.json({ product });
});

export default router;
