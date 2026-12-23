const { getPresignedUrl } = require("../services/minioChatAttachmentServices");
const { getIO } = require("../config/socket");

const {
  uploadChatAttachmentService,
} = require("../services/minioChatAttachmentServices");

const uploadChatAttachmentController = async (req, res) => {
  try {
    const { chatId } = req.body;
    const senderId = req.user.id;
    // console.log(chatId+" "+senderId);
    // console.log(req.file);

    if (!req.file) {
      return res.status(400).json({ message: "File required" });
    }

    const savedMessage = await uploadChatAttachmentService({
      chatId,
      senderId,
      file: req.file,
      folder: "chat-attachments",
    });

    if (savedMessage.type === "file" && savedMessage.file?.filePath) {
      savedMessage.file.url = await getPresignedUrl(savedMessage.file.filePath);
    }
    const io = getIO();
    if (io) {
      io.to(chatId).emit("roomMessage", savedMessage);
    }
    res.json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadChatAttachmentController };
