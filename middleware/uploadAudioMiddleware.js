const multer = require("multer");

const storage = multer.memoryStorage();

const audioUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB (increase for audio)
  },
  fileFilter: (req, file, cb) => {
    if (
      !file.mimetype.startsWith("audio/") &&
      !file.mimetype.startsWith("video/")
    ) {
      console.log(file.mimetype);
      return cb(new Error("Only audio files are allowed"), false);
    }
    cb(null, true);
  },
});

const uploadAudioMiddleware = (fieldName) => {
  return (req, res, next) => {
    audioUpload.single(fieldName)(req, res, function (err) {
      if (err instanceof multer.MulterError) {
        return res.status(400).json({
          message: err.message,
        });
      }

      if (err) {
        return res.status(400).json({
          message: err.message || "Upload error",
        });
      }

      next();
    });
  };
};

module.exports = uploadAudioMiddleware;
