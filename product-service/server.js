const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const Product = mongoose.model("Product", { name: String, price: Number });

// Seed data for demo
app.post("/seed", async (req, res) => {
  await Product.deleteMany({});
  await Product.insertMany([
    { name: "Laptop", price: 1200 },
    { name: "Mouse", price: 25 },
  ]);
  res.json({ message: "Products seeded" });
});

// GET all products (cacheable)
app.get("/", async (req, res) => {
  const products = await Product.find();
  res.json({
    data: products,
    serverTime: new Date().toISOString(),
    source: "product-service",
  });
})
// GET all products (cacheable)
app.get("/all", auth, async (req, res) => {
  const products = await Product.find();
  res.json({
    data: products,
    serverTime: new Date().toISOString(),
    source: "product-service",
  });
});

// POST (not cached)
app.post("/", auth, async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.status(201).json(product);
});

app.listen(4000);
