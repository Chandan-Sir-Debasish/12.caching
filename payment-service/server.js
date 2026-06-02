const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const Payment = mongoose.model("Payment", {
  orderId: String,
  amount: Number,
  status: String,
});

app.post("/seed", async (req, res) => {
  await Payment.deleteMany({});
  await Payment.insertMany([
    { orderId: "o1", amount: 1200, status: "success" },
  ]);
  res.json({ message: "Payments seeded" });
});

app.get("/", auth, async (req, res) => {
  const payments = await Payment.find();
  res.json({
    data: payments,
    serverTime: new Date().toISOString(),
    source: "payment-service",
  });
});

app.post("/", auth, async (req, res) => {
  const payment = new Payment(req.body);
  await payment.save();
  res.status(201).json(payment);
});

app.listen(9000);
