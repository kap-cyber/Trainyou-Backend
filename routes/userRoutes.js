const express = require("express");
const router = express.Router();
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/trainer", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, {
    ...req.body,
    role: "trainer",
    profileCompleted: true
  });
  res.json({ success: true });
});

router.post("/institute", authMiddleware, async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, {
    ...req.body,
    role: "institute",
    profileCompleted: true
  });
  res.json({ success: true });
});

module.exports = router;
