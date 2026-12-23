const multer = require("multer");

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 3 * 1024 * 1024, // 3 MB
  },
});
const uploadMiddleware = (fieldName) => {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          message: err.message,
        });
      }

      if (err) {
        return res.status(500).json({
          message: "Upload error",
        });
      }

      next();
    });
  };
};

module.exports = uploadMiddleware;
