const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { createChat , getMessages ,getUserChats} = require("../controllers/chatController");
const uploadChatAttachment = require("../middleware/UploadchatAttachment");
const { uploadChatAttachmentController } = require("../controllers/chatAttachmentController");
const router=express.Router();


router.post("/",authMiddleware,createChat); // response chatid to frontend
router.get("/list",authMiddleware,getUserChats); // get all chatlist
router.post("/attachment",authMiddleware,uploadChatAttachment.single("file"),uploadChatAttachmentController); 
router.get("/:chatId",authMiddleware,getMessages); // get message from particular chat message
module.exports = router;
