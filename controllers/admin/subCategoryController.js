const SubCategory = require("../../models/admin/SubCategory");
const {uploadToMinio,getPresignedUrl} = require("../../services/minioServices");

const createSubCategory = async (req, res) => {
  try {
    const { name } = req.body;

    let imageUrl = null;

    if (req.file) {
      imageUrl = await uploadToMinio(req.file, "subcategory-images");
    }

    const subCategory = await SubCategory.create({
      name,
      image: imageUrl,
    });

    return res.status(201).json({
      success: true,
      data: subCategory,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getSubCategories = async (req, res) => {
  try {
    const subCategories = await SubCategory.find({ isDeleted: false })
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      subCategories.map(async (subCategory) => {
        try {
          const imageUrl = await getPresignedUrl(subCategory.image);

          return {
            _id: subCategory._id,
            name: subCategory.name,
            image: imageUrl,
          };
        } catch (err) {
          return {
            _id: subCategory._id,
            name: subCategory.name,
            image: null,
          };
        }
      })
    );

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
module.exports = { createSubCategory,getSubCategories };
