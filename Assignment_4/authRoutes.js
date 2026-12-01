const express = require("express");
const bcrypt = require("bcrypt");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { createToken } = require("../utils/token");
const { protect } = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const appEvents = require("../events/appEvents");

const router = express.Router();
const SALT_ROUNDS = 12;

router.post("/signup", asyncHandler(async (req, res) => {
  const { username, email, password } = req.body || {};
  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email and password are required" });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  const existing = await getDB().collection("users").findOne({ email: cleanEmail });
  if (existing) return res.status(409).json({ message: "Email is already registered" });

  const user = {
    username: String(username).trim(),
    email: cleanEmail,
    password: await bcrypt.hash(String(password), SALT_ROUNDS),
    role: "user",
    createdAt: new Date()
  };
  const result = await getDB().collection("users").insertOne(user);
  user._id = result.insertedId;

  appEvents.emit("user:registered", { username: user.username, email: user.email });
  res.status(201).json({
    message: "User registered successfully",
    token: createToken(user),
    user: { id: user._id, username: user.username, email: user.email, role: user.role }
  });
}));

router.post("/login", asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "email and password are required" });

  const user = await getDB().collection("users").findOne({ email: String(email).trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password))) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json({
    message: "Login successful",
    token: createToken(user),
    user: { id: user._id, username: user.username, email: user.email, role: user.role }
  });
}));

router.get("/me", protect, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role
    }
  });
});

module.exports = router;
