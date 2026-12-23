require("dotenv").config();
const Message = require("../models/Message");
const Chat = require("../models/Chat");
const minioClient = require("../config/minio");

const uploadChatAttachmentService = async ({
  chatId,
  senderId,
  file,
  folder
}) => {
  try {
    const chat = await Chat.findOne({
      _id: chatId,
      room: senderId,
    });
    if (!chat) {
      throw new Error("Unauthorized chat access");
    }

    const messageDoc = await Message.create({
      chatId,
      senderId,
      type: "file",
    });

    const extension = file.originalname.split(".").pop();
    const filePath = `${folder}/${chatId}/${messageDoc._id}.${extension}`;

    await minioClient.putObject(
      process.env.MINIO_BUCKET,
      filePath,
      file.buffer,
      file.size,
      {
        "Content-Type": file.mimetype,
      }
    );

    messageDoc.file = {
      filePath,
      fileName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };

    await messageDoc.save();

    await Chat.findByIdAndUpdate(chatId, {
      lastMessage: "Attachment",
      updatedAt: new Date(),
    });

    return messageDoc;

  } catch (error) {
    throw error;
  }
};
const getPresignedUrl = async (filePath, expiry = 60 * 5) => {
  try {
    const url = await minioClient.presignedGetObject(
      process.env.MINIO_BUCKET,
      filePath,
      expiry
    );

    return url;
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    throw new Error("Could not generate image URL");
  }
};

module.exports = { uploadChatAttachmentService ,getPresignedUrl};