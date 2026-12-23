const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // console.log("Middleware hit");
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Not authorized, please login" });
  }

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Invalid token format" });
  }

  // when token comes with extra spaces
  const token = authHeader.split(" ")[1].trim();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res
      .status(401)
      .json({ message: "Session expired, please login again" });
  }
};
module.exports = authMiddleware;
