const bcrypt = require("bcryptjs");
const User = require("../models/User");
const sendRoleOtpEmail = require("../utils/sendRoleOtpEmail");
const generateToken = require("../utils/generateToken");
const generateOtp = require("../utils/otpUtils/generateOtp");
const hashOtp = require("../utils/otpUtils/hashOtp");
const compareOtp = require("../utils/otpUtils/compareOtp");

const sendRoleOtp = async (req, res) => {
  try {
    const userId = req.user.id;
    const { email, password, role } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role) {
      return res.status(400).json({
        message: `Role already registered as ${user.role}`,
      });
    }

    if (user.email !== email) {
      return res.status(400).json({
        message: "Entered email does not match logged-in user",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }
    if (user.otpExpiry && user.otpExpiry > Date.now()) {
      return res.status(400).json({
        message: "OTP already sent. Please wait before requesting again.",
      });
    }
    const otp = generateOtp(); // pass length also in parameter to change the otp length
    const hashedOtp = await hashOtp(otp); // hash the otp
    user.otp = hashedOtp;
    user.otpExpiry = Date.now() + 5 * 60 * 1000; // 5 minutes
    user.requestedRole = role;
    await user.save();
    await sendRoleOtpEmail(user.email, otp, user.name);

    res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("Send Role OTP Error:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};

const verifyRoleOtp = async (req, res) => {
  try {
    const userId = req.user.id;
    const { otp } = req.body;

    if (!otp) {
      return res.status(400).json({ message: "OTP is required" });
    }
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role) {
      return res.status(400).json({
        message: `Role already assigned as ${user.role}`,
      });
    }

    if (!user.otp || !user.otpExpiry || !user.requestedRole) {
      return res.status(400).json({ message: "OTP not requested" });
    }

    if (user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "OTP expired" });
    }
    const isValidOtp = await compareOtp(otp, user.otp);
    if (!isValidOtp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.role = user.requestedRole;

    user.requestedRole = null;
    user.otp = null;
    user.otpExpiry = null;

    await user.save();

    const token = generateToken(user);

    res.json({
      success: true,
      message: "Role assigned successfully",
      token,
      role: user.role,
    });
  } catch (error) {
    console.error("Verify Role OTP Error:", error);
    res.status(500).json({ message: "OTP verification failed" });
  }
};

module.exports = { sendRoleOtp, verifyRoleOtp };
