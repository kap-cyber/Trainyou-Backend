const express = require("express");
const router = express.Router();
const { googleLogin ,register,login,forgotPassword,resetPassword } = require("../controllers/authController");
const registerSchema = require("../validations/auth/registerValidation");
const loginSchema = require("../validations/auth/loginValidation");
const {forgotPasswordSchema,resetPasswordSchema} = require("../validations/auth/forgotResetPassword");
const {validateBody}=require("../middleware/validationMiddleware");
const googleLoginValidation = require("../validations/auth/googleLoginValidation");

router.post("/register",validateBody(registerSchema),register);
router.post("/login",validateBody(loginSchema),login);
router.post("/google",googleLoginValidation,googleLogin);
router.post("/forgot-password",validateBody(forgotPasswordSchema),forgotPassword);
router.post("/reset-password",validateBody(resetPasswordSchema),resetPassword);

module.exports = router;
