const express = require("express");
const { protect, allowRoles } = require("../middleware/authMiddleware");
const { getDB } = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get("/users", protect, allowRoles("admin"), asyncHandler(async (req, res) => {
  const users = await getDB().collection("users")
    .find({}, { projection: { password: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
  res.json(users);
}));

module.exports = router;
