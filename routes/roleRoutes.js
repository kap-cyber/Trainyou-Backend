const express = require("express");
const router = express.Router();
const { sendRoleOtp,verifyRoleOtp } = require("../controllers/roleController");
const authMiddleware = require("../middleware/authMiddleware");
const {validateBody} = require("../middleware/validationMiddleware");
const {roleRegisterSchema,verifyRoleOtpSchema} = require("../validations/auth/roleRegisterValidation") 

router.post("/send-role-otp",validateBody(roleRegisterSchema),authMiddleware, sendRoleOtp);
router.post("/verify-role-otp",validateBody(verifyRoleOtpSchema),authMiddleware, verifyRoleOtp);
module.exports = router;
