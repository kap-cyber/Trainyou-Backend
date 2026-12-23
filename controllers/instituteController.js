const User = require("../models/User");
const { getProfileImageUrl } = require("./profileController");

const getAllInstitutes = async (req, res) => {
  try {
    let filter = { role: "institute" };
    if (req.user?.role === "institute") {
      filter._id = { $ne: req.user.id };
    }
    const allowedQuery = ["search"];

    for (let key in req.query) {
      if (!allowedQuery.includes(key)) {
        continue;
      }
    }
    const search = req.query.search?.trim();
    if (search) {
      filter["instituteProfile.instituteName"] = {
        $regex: search,
        $options: "i",
      };
    }

    let institutes = await User.find(filter)
      .select("_id role instituteProfile.instituteName instituteProfile.logo")
      .sort({ "instituteProfile.instituteName": 1 })
      .lean();
    institutes = await attachInstituteLogo(institutes);
    res.status(200).json({
      count: institutes.length,
      data: institutes,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
const attachInstituteLogo = async (institutes) => {
  await Promise.allSettled(
    institutes.map(async (institute) => {
      const logoUrl = await getProfileImageUrl(institute);
      if (!institute.instituteProfile) {
        institute.instituteProfile = {};
      }
      institute.instituteProfile.logo = logoUrl;
    }),
  );
  return institutes;
};
module.exports = { getAllInstitutes };
