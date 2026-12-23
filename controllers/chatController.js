const User = require("../models/User");
const Chat = require("../models/Chat");
const Message = require("../models/Message");
const {getPresignedUrl} = require("../services/minioChatAttachmentServices");
const createChat = async (req, res) => {
  // console.log("create chat hit");
  try {
    const currentUserId = req.user.id;
    const { otherUserId } = req.body;
    const filter = {
      room: { $all: [currentUserId, otherUserId] },
      $expr: { $eq: [{ $size: "$room" }, 2] },
    };
    let chatRoomId = await Chat.findOne(filter);
    if (!chatRoomId) {
      chatRoomId = await Chat.create({
        room: [currentUserId, otherUserId],
      });
    }
    res.json({
      suceess: true,
      chatId: chatRoomId._id,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
const saveMessage = async ({ chatId, senderId, message ,roomUsers}) => {
  try {
    const savedMessage = await Message.create({
      chatId,
      senderId,
      type:"text",
      text: message,
    });
    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: message,
    });
   
      console.log(roomUsers);
      if (roomUsers && roomUsers.size > 1) {
        // both users are in room
        savedMessage.isRead = true;
        await savedMessage.save();
      }
  // io.to(chatId).emit("roomMessage", savedMessage);
    return savedMessage;
  } catch (error) {
    console.log(error);
  }
};

// const getMessages = async (req, res) => {
//   try {
//     const { chatId } = req.params;
//     const userId = req.user.id;

//     const chat = await Chat.findOne({
//       _id: chatId,
//       room: userId,
//     });

//     if (!chat) {
//       return res.status(403).json({ message: "Unauthorized" });
//     }
//     const messages = await Message.find({ chatId }).sort({ createdAt: -1 }); // we also use limit to load message like .limit(20)
//     const orderedMessages = messages.reverse();  // reverse messages its helps ui to display message without worry for ordering of messages
//     res.json({
//       success: true,
//       messages:orderedMessages,
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Server error" });
//   }
// };
const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;

    const chat = await Chat.findOne({
      _id: chatId,
      room: userId,
    });

    if (!chat) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const messages = await Message.find({ chatId })
      .sort({ createdAt: -1})
      .limit(50)
      .lean();

    // Generate presigned URLs only for file messages
    await Promise.allSettled(
      messages.map(async (message) => {
        if (message.type === "file" && message.file?.filePath) {
          let url = await getPresignedUrl(message.file.filePath);
          // console.log(url);
          message.file.url=url;
        }
      })
    );
    res.json({
      success: true,
      messages,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
const getUserChats = async (req, res) => {
  // console.log("chatlist hit");

  try {
    const userId = req.user.id;

    const chats = await Chat.find({
      room: { $in: [userId] }
    })
      .populate("room", "name email")
      .sort({ updatedAt: -1 });

    const formattedChats = chats.map(chat => {
      const otherUser = chat.room.find(
        user => user._id.toString() !== userId
      );
      return {
        id: chat._id,
        otherUser: otherUser ? {
          id: otherUser._id,
          name: otherUser.name,
          email: otherUser.email
        } : null,
        lastMessage: chat.lastMessage,
        updatedAt: chat.updatedAt
      };
    });

    res.json({
      success: true,
      chats: formattedChats
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
const markMessageAsRead=async(chatId,userId)=>{
  try {
    const result = await Message.updateMany(
      {
        chatId,
        senderId: { $ne: userId },  // messages not sent by me
        isRead: false
      },
      { $set: { isRead: true } }
    );

    console.log(result);
  } catch (error) {
    console.error("Error marking messages as read:", error);
    throw error;
  }
}

module.exports = { createChat, saveMessage, getMessages,getUserChats,markMessageAsRead };
