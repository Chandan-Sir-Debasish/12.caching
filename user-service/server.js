const express = require("express");
const mongoose = require("mongoose");
const auth = require("./authMiddleware");
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

const User = mongoose.model("User", { name: String, email: String });

app.post("/seed", async (req, res) => {
  await User.deleteMany({});
  await User.insertMany([
    { name: "Alice", email: "alice@example.com" },
    { name: "Bob", email: "bob@example.com" },
  ]);
  res.json({ message: "Users seeded" });
});

app.get("/", auth, async (req, res) => {
  const users = await User.find();
  res.json({
    data: users,
    serverTime: new Date().toISOString(),
    source: "user-service",
  });
});

app.post("/", auth, async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.status(201).json(user);
});

app.listen(5000);
