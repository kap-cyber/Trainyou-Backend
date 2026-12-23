const Chat = require("../models/Chat");
const {
  saveMessage,
  markMessageAsRead,
} = require("../controllers/chatController");

const registerChatSocket = (io, socket) => {

  socket.on("joinRoom", async (chatId) => {
    try {
      const userId = socket.data.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        room: userId,
      });

      if (!chat) {
        return socket.emit("error", "Unauthorized room access");
      }

      socket.join(chatId);
      console.log(userId, "joined", chatId);

    } catch (error) {
      console.log(error);
    }
  });

  socket.on("marksAsRead", async (chatId) => {
    try {
      const userId = socket.data.user.id;
      await markMessageAsRead(chatId, userId);
      io.to(chatId).emit("messagesRead", chatId);
    } catch (error) {
      console.log(error);
    }
  });

  socket.on("sendRoomMessage", async ({ chatId, message }) => {
    try {
      const senderId = socket.data.user.id;

      const chat = await Chat.findOne({
        _id: chatId,
        room: senderId,
      });

      if (!chat) return;

      const roomUsers = io.sockets.adapter.rooms.get(chatId);

      const savedMessage = await saveMessage({
        chatId,
        senderId,
        message,
        roomUsers,
      });

      io.to(chatId).emit("roomMessage", savedMessage);

    } catch (error) {
      console.log(error);
    }
  });
};

module.exports = registerChatSocket;