const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const allowRolesMiddleware = require("../middleware/allowRolesMiddleware");
const {validateBody} = require("../middleware/validationMiddleware");
const requirementSchema = require("../validations/profile/institute/requirement.schema");
const { createRequirement, getAllRequirements,getRequirementById, updateRequirementStatus, deleteRequirement,getRequirementsByInstituteId, getMyHostings } = require("../controllers/requirementController");


router.post("/add", authMiddleware,allowRolesMiddleware("institute","trainer"),validateBody(requirementSchema),createRequirement); // both create requirement
router.get("/view",authMiddleware,getAllRequirements); // both see requirements
router.get("/:id/one-view", authMiddleware, getRequirementById);
router.get("/my-hostings",authMiddleware,getMyHostings); 
router.patch("/:id/status",authMiddleware,updateRequirementStatus); //update status of requiremnt [open,closed]
router.patch("/:id/delete", authMiddleware, deleteRequirement); // delete requiremnt if no one apply we will perform soft delete[history present in database]
router.get("/institutes/:instituteId",authMiddleware,getRequirementsByInstituteId); // all requiremnt of specific institute

module.exports = router;
