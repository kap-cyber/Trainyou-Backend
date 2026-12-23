const jwt = require("jsonwebtoken");

const socketAuthMiddleware = (socket, next) => {
   try {
      const token = socket.handshake.auth.token;

      if (!token) {
         return next(new Error("Authentication error"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      socket.data.user = decoded;

      next();
   } catch (error) {
      next(new Error("Invalid or expired token"));
   }
};

module.exports = socketAuthMiddleware;
