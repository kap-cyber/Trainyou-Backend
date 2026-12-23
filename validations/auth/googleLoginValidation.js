const googleClient = require("../../utils/googleClient");

const googleLoginValidation = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Google token missing" });
    }

    const googleToken = authHeader.split(" ")[1];

    const ticket = await googleClient.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload.email_verified) {
      return res.status(401).json({ message: "Google email not verified" });
    }

    const { email, sub, name } = payload;
    const { role } = req.body;

    const allowedRoles = ["trainer", "institute"];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    req.googleData = {
      email,
      sub,
      name,
      role,
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: "Google authentication failed" });
  }
};
module.exports = googleLoginValidation;
