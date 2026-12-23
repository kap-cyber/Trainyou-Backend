const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  getMyProfile,
  getMyProfileStats,
  updateTrainerProfile,
  updateInstituteProfile,
  uploadProfileImage,
  getProfileImage,
  removeProfileImage,
  uploadDocuments,
  removeDocument,
  uploadTrainerVoiceIntro,
  getTrainerVoiceIntroUrl
} = require("../controllers/profileController");
const uploadMiddleware = require("../middleware/uploadMiddleware"); // for image
const audioUploadMiddleware = require("../middleware/uploadAudioMiddleware");
const allowRolesMiddleware = require("../middleware/allowRolesMiddleware");
const trainerProfileSchema = require("../validations/profile/trainer/updateTrainerProfile.schema");
const instituteProfileSchema = require("../validations/profile/institute/updateInstituteProfile.schema");
const { validateBody } = require("../middleware/validationMiddleware");
const validateImageFile = require("../middleware/validateImageFile");
const validateAudioFile = require("../middleware/validateAudioFile");
const router = express.Router();

router.get("/me", authMiddleware,allowRolesMiddleware("trainer","institute"), getMyProfile);
router.put(
  "/trainer",
  authMiddleware,
  allowRolesMiddleware("trainer"),
  validateBody(trainerProfileSchema),
  updateTrainerProfile,
);
router.get("/stats",authMiddleware,allowRolesMiddleware("trainer","institute"),getMyProfileStats);
router.patch(
  "/institute",
  authMiddleware,
  allowRolesMiddleware("institute"),
  validateBody(instituteProfileSchema),
  updateInstituteProfile,
);
router.post(
  "/upload-image",
  authMiddleware,
  uploadMiddleware("image"),
  validateImageFile,
  uploadProfileImage,
);
router.get("/profile-image", authMiddleware, getProfileImage);
router.delete("/remove-profile-image", authMiddleware, removeProfileImage);
// router.post("/upload-documents", authMiddleware, upload.array("documents", 5), uploadDocuments);
// router.delete("/remove-document", authMiddleware, removeDocument);
router.post(
  "/trainer/voice-intro",
  authMiddleware,
  audioUploadMiddleware("audio"),
  validateAudioFile,
  uploadTrainerVoiceIntro,
);
router.get(
  "/trainer/voice-intro",
  authMiddleware,
  getTrainerVoiceIntroUrl
);
module.exports = router;
