const Category = require("../../models/admin/Category");
const { uploadToMinio } = require("../../services/minioServices");
const { getPresignedUrl } = require("../../services/minioServices");

const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    let logoUrl = null;

    if (req.file) {
      logoUrl = await uploadToMinio(req.file, "category-logos");
    }
    const category = await Category.create({
      name,
      logo: logoUrl,
    });
    return res.status(201).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isDeleted: false }).sort({
      name:1
    });

    const settledResults = await Promise.allSettled(
      categories.map(async (category) => {
        try {
          const logoUrl = await getPresignedUrl(category.logo);
          return {
            _id: category._id,
            name: category.name,
            logo: logoUrl,
          };
        } catch (error) {
          return {
            _id: category._id,
            name: category.name,
            logo: null,
          };
        }
      }),
    );
    const result = settledResults
      .filter((item) => item.status === "fulfilled")
      .map((item) => item.value);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
module.exports = { createCategory, getCategories };
