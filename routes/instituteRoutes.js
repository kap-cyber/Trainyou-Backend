const {getAllInstitutes} = require("../controllers/instituteController");
const authMiddleware=require("../middleware/authMiddleware");
const express = require("express");
const router = express.Router();

router.get("/",authMiddleware,getAllInstitutes);

module.exports=router;