const Notification = require("../models/Notification");

exports.createNotification = async (req, res) => {
  try {
    const { userId, message } = req.body;

    const notification = await Notification.create({ userId, message });

    res.json({ success: true, notification });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
