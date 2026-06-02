const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const Notification = mongoose.model("Notification", {
  message: String,
  createdAt: Date,
});

app.post("/seed", async (req, res) => {
  await Notification.deleteMany({});
  await Notification.insertMany([
    { message: "Welcome to the platform!", createdAt: new Date() },
  ]);
  res.json({ message: "Notifications seeded" });
});

app.get("/", auth, async (req, res) => {
  const notifications = await Notification.find().sort({ createdAt: -1 });
  res.json({
    data: notifications,
    serverTime: new Date().toISOString(),
    source: "notification-service",
  });
});

app.post("/", auth, async (req, res) => {
  const notif = new Notification({
    message: req.body.message,
    createdAt: new Date(),
  });
  await notif.save();
  res.status(201).json(notif);
});

app.listen(8000);
