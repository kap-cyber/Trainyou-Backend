const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middleware/authMiddleware");
const adminOnlyMiddleware = require("../../middleware/adminOnlyMiddleware");
const {getUserPostedRequirements,getUserRequirementApplicants,getUserApplied} = require("../../controllers/admin/userTrainingController");

router.get("/:userId/posted",authMiddleware,adminOnlyMiddleware,getUserPostedRequirements);
router.get("/:requirementId/applicants",authMiddleware,adminOnlyMiddleware,getUserRequirementApplicants);
router.get("/:userId/applied",authMiddleware,adminOnlyMiddleware,getUserApplied);
module.exports = router;