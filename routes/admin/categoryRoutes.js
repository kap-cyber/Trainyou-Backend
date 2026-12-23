const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middleware/authMiddleware")
const { createCategory, getCategories }  = require("../../controllers/admin/categoryController");
const adminOnlyMiddleware = require("../../middleware/adminOnlyMiddleware");
const uploadMiddleware = require("../../middleware/uploadMiddleware");
const { createCategorySchema } = require(
  "../../validations/admin/areaManagement/category.schema"
);
const {validateBody} = require("../../middleware/validationMiddleware");

router.post(
  "/",
  authMiddleware,
  adminOnlyMiddleware,
  uploadMiddleware("logo"),
  validateBody(createCategorySchema),
  createCategory
);
router.get("/",authMiddleware,adminOnlyMiddleware,getCategories);

module.exports = router;