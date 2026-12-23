const express=require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { applyToRequirement ,getApplicants ,updateApplicationStatus,getApplicantProfile, getMyApplied } = require("../controllers/applicationController");
const router = express.Router();


router.post("/apply",authMiddleware,applyToRequirement); // both apply
router.get("/requirement/:requirementId",authMiddleware, getApplicants ); // get application by requirement :id
router.patch("/:applicationId/status", authMiddleware, updateApplicationStatus); // status change of application
router.get("/profile/:userId",authMiddleware,getApplicantProfile); // get profile detail from application
router.get("/my-applied",authMiddleware,getMyApplied);

module.exports=router;