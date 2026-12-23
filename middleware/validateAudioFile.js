const { fileTypeFromBuffer } = require("file-type");

// Allowed audio MIME types
const ALLOWED_TYPES = [
  "audio/mpeg",   // mp3
  "audio/webm",   // webm (most common from browser)
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "video/mp4"
];

const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const validateAudioFile = async (req, res, next) => {
  try {
    // 1. Check file exists
    if (!req.file) {
      return res.status(400).json({ message: "Audio file required" });
    }

    // 2. Basic mimetype check
    if (!ALLOWED_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({
        message: "Invalid audio type",
      });
    }

    // 3. Strong validation (magic number)
    const type = await fileTypeFromBuffer(req.file.buffer);
    console.log(type)
    if (!type || !ALLOWED_TYPES.includes(type.mime)) {
      return res.status(400).json({
        message: "Invalid audio content",
      });
    }

    // 4. Size check
    if (req.file.size > MAX_SIZE) {
      return res.status(400).json({
        message: "Audio must be less than 5MB",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "Audio validation failed",
    });
  }
};

module.exports = validateAudioFile;