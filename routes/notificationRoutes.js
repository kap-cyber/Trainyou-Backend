const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");
const authMiddleware = require("../middleware/authMiddleware");


router.get("/", authMiddleware, async (req, res) => {
  try {
    const data = await Notification.find({ userId: req.user.id });
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


module.exports = router;
