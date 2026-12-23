const express = require("express");
const multer = require("multer");
const minioClient = require("../config/minio");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

const BUCKET_NAME = "trainyou";

router.post("/upload", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const file = req.file;

    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
    }

    const fileName = `${Date.now()}-${file.originalname}`;

    await minioClient.putObject(
      BUCKET_NAME,
      fileName,
      file.buffer,
      file.size
    );

    res.json({
      success: true,
      fileName,
      message: "File uploaded successfully"
    });

  } catch (error) {
    console.error("MinIO Upload Error:", error);
    res.status(500).json({
      success: false,
      message: "File upload failed",
      error: error.message
    });
  }
});

module.exports = router;
