const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const Order = mongoose.model("Order", { product: String, quantity: Number });

app.post("/seed", async (req, res) => {
  await Order.deleteMany({});
  await Order.insertMany([
    { product: "Laptop", quantity: 1 },
    { product: "Mouse", quantity: 2 },
  ]);
  res.json({ message: "Orders seeded" });
});

app.get("/", auth, async (req, res) => {
  const orders = await Order.find();
  res.json({
    data: orders,
    serverTime: new Date().toISOString(),
    source: "order-service",
  });
});

app.post("/", auth, async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  res.status(201).json(order);
});

app.listen(6000);
