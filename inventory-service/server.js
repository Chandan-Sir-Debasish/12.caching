const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const Inventory = mongoose.model("Inventory", {
  productId: String,
  stock: Number,
});

app.post("/seed", async (req, res) => {
  await Inventory.deleteMany({});
  await Inventory.insertMany([
    { productId: "p1", stock: 50 },
    { productId: "p2", stock: 200 },
  ]);
  res.json({ message: "Inventory seeded" });
});

// GET inventory for a product (cacheable)
app.get("/:productId", auth, async (req, res) => {
  const item = await Inventory.findOne({ productId: req.params.productId });
  res.json({
    data: item,
    serverTime: new Date().toISOString(),
    source: "inventory-service",
  });
});

app.post("/update", auth, async (req, res) => {
  const { productId, stock } = req.body;
  await Inventory.findOneAndUpdate({ productId }, { stock }, { upsert: true });
  res.json({ message: "Stock updated" });
});

app.listen(7000);
