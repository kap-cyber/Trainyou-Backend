const { Server } = require("socket.io");
const socketAuthMiddleware = require("../middleware/socketAuthMiddleware");
const registerChatSocket = require("../sockets/chatSocket");

let io;
const Socket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuthMiddleware);

  io.on("connection", (socket) => {
    console.log("Connected:", socket.data.user.id);

    registerChatSocket(io, socket);

    socket.on("disconnect", () => {
      console.log("Disconnected:", socket.data.user?.id);
    });
  });

  return io;
};
const getIO = () => {
  return io;
};

module.exports = {Socket,getIO};