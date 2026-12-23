const { fileTypeFromBuffer } = require("file-type");
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 3 * 1024 * 1024;
const validateImageFile = async (req, res, next) => {
  try {
    // req check
    if (!req.file) {
      return res.status(400).json({ message: "Image required" });
    }
    // basic mime check
    if (!ALLOWED_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({
        message: "Invalid file type",
      });
    }

    // strong validation using magic numbers
    const type = await fileTypeFromBuffer(req.file.buffer);
    if (!type || !ALLOWED_TYPES.includes(type.mime)) {
      return res.status(400).json({
        message: "Invalid image content",
      });
    }
    // size check
    if (req.file.size > MAX_SIZE) {
      return res.status(400).json({ message: "File must be less than 3MB" });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      message: "File validation failed",
    });
  }
};
module.exports = validateImageFile;
