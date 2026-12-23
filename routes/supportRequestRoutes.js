const express = require("express");
const router = express.Router();
const optionalAuthMiddleware = require("../middleware/optionalAuthMiddleware");
const adminOnlyMiddleware=require("../middleware/adminOnlyMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
const {validateBody} = require("../middleware/validationMiddleware");
const baseNeedHelpSchema = require("../validations/supportRequest/supportRequest.schema");
const {
  createSupportRequest,
  getNeedHelp,
  getNeedHelpById,
  updateNeedHelpStatus,
} = require("../controllers/supportRequestController");
const supportRequestSchema = require("../validations/supportRequest/supportRequest.schema");

router.post("/", optionalAuthMiddleware,validateBody(supportRequestSchema),createSupportRequest); // any user create if login or not login

// only admin do this we will attach adminOnly middleware in this three routes
router.get("/",authMiddleware,adminOnlyMiddleware ,getNeedHelp);
router.get("/:id",authMiddleware, adminOnlyMiddleware,getNeedHelpById);
router.patch("/:id",authMiddleware,adminOnlyMiddleware, updateNeedHelpStatus);

module.exports = router;
