const express = require("express");
const router = express.Router();
const authMiddleware = require("../../middleware/authMiddleware")
const {createSubCategory,getSubCategories} = require("../../controllers/admin/subCategoryController");
const adminOnlyMiddleware = require("../../middleware/adminOnlyMiddleware");
const uploadMiddleware = require("../../middleware/uploadMiddleware");
const {validateBody} = require("../../middleware/validationMiddleware");
const {createSubCategorySchema} = require("../../validations/admin/areaManagement/subCategory.schema");


router.post(
  "/",
  authMiddleware,
  adminOnlyMiddleware,
  uploadMiddleware("image"),
  validateBody(createSubCategorySchema),
  createSubCategory
);
router.get("/",authMiddleware,adminOnlyMiddleware,getSubCategories);
module.exports = router;