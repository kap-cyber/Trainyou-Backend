const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");
const {
  generateResetToken,
  generateHashedToken,
} = require("../utils/generateResetToken");
const sendResetPasswordMail = require("../utils/sendResetPasswordMail");

// registration code

const register = async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashed,
      name,
      phone,
      role: null,
      loginMethod: ["manual"],
      profileCompleted: false,
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      isNewUser: true,
      role:user.role,
      profileCompleted: false,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", err });
  }
};

//login code

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    const token = generateToken(user);

    if (!user.role) {
      res.json({
        success: true,
        token,
        isNewUser: true,
        role: user.role,
      });
    } else {
      res.json({
        success: true,
        token,
        isNewUser: false,
        role: user.role,
      });
    }
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error", err });
  }
};

// google login

const googleLogin = async (req, res) => {
  // console.log("google login Hit");
  try {
    const { email, sub, name, role } = req.googleData;
    let user = await User.findOne({ googleId: sub });

    if (!user) {
      user = await User.findOne({ email });
    }

    if (user && user.role && role && user.role !== role) {
      return res.status(400).json({
        message: `This email is already registered as ${user.role}`,
      });
    }
    // If user exists but Google ID not linked → link it
    if (user && !user.googleId) {
      user.googleId = sub;
      if (!user.loginMethod?.includes("google")) {
        user.loginMethod = [...(user.loginMethod || []), "google"];
      }
      await user.save();
    }

    if (!user) {
      user = await User.create({
        email,
        googleId: sub,
        name,
        role: role || null,
        loginMethod: ["google"], // only for new user
        profileCompleted: false,
      });
    }
    if (!user.role && role) {
      user.role = role;
      await user.save();
    }
    const token = generateToken(user);
    return res.json({
      success: true,
      token,
      role: user.role,
      isNewUser: !user.role,
    });
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Google authentication failed", err });
  }
};

// forgot password

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.json({
        message: "If this email exists, a reset link has been sent",
      });
    }
    const resetToken = generateResetToken();
    // hash token to store in DB prevent hackers
    const hashedToken = generateHashedToken(resetToken);

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    const link = `${process.env.MAIN_FRONTEND_URL}/auth/reset-password/${resetToken}`;

    await sendResetPasswordMail(email, link);

    res.json({
      message: "If this email exists, a reset link has been sent",
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// reset-password

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const hashedToken = generateHashedToken(token);

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset link" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    if (!user.loginMethod?.includes("manual")) {
      user.loginMethod = [...(user.loginMethod || []), "manual"];
    }
    // Clear reset fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  googleLogin,
  register,
  login,
  generateToken,
  forgotPassword,
  resetPassword,
};
