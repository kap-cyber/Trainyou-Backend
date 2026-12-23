const Requirement = require("../models/Requirement");
const mongoose = require("mongoose");
const buildRequirementFilter = require("../utils/builders/buildRequirementFilter");
const buildRequirementSort = require("../utils/builders/buildRequirementSort");
// const Category = require("../models/category");
// const SubCategory = require("../models/subCategory");
const User = require("../models/User");
const createRequirement = async (req, res) => {
  try {
    const {
      courseName,
      courseCode,
      category,
      subCategory,
      deliveryMode,
      location,
      participantCountType,
      participants,
      scheduling,
      duration,
      approximateBudget,
      approximateStartDate,
      audience,
      languages,
      additionalNotes,
    } = req.body;

    // normal validation
    if (!courseName || !category || !deliveryMode) {
      return res.status(400).json({
        message: "Title, category and deliveryMode are required",
      });
    }
    // const subCat = await SubCategory.findById(subCategory);

    // if (!subCat || subCat.category.toString() !== category) {
    //   return res.status(400).json({
    //     message: "Invalid category and subcategory combination",
    //   });
    // }

    const requirement = await Requirement.create({
      createdBy: req.user.id,
      createdByRole: req.user.role,

      courseName,
      courseCode,
      category,
      subCategory,
      deliveryMode,
      location,
      participantCountType,
      participants,
      scheduling,
      duration,
      approximateBudget,
      approximateStartDate,
      audience,
      languages,
      additionalNotes,
    });

    return res.status(201).json({
      message: "Requirement created successfully",
      data: requirement,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "server.error",
    });
  }
};
const getAllRequirements = async (req, res) => {
  try {
    const filter = buildRequirementFilter(req); // requirement filter
    const sort = buildRequirementSort(req); // sorting based on popularity
    const requirements = await Requirement.find(filter).sort(sort).lean();

    res.status(200).json({
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({ message: error.message });
  }
};

const getRequirementById = async (req, res) => {
  try {
    const filter = {
      _id: req.params.id,
      isDeleted: { $ne: true },
    };

    const requirement = await Requirement.findOne(filter)
      .populate("createdBy", "name role instituteProfile.companyName email")
      .lean();

    if (!requirement) {
      return res.status(404).json({
        message: "Requirement not found",
      });
    }

    await Requirement.findByIdAndUpdate(req.params.id, {
      $inc: { viewedCount: 1 },
    });

    res.status(200).json({ data: requirement });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
const getMyHostings = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {
      createdBy: req.user.id,
      isDeleted: false,
    };

    if (status) {
      filter.status = status;
    }

    const requirements = await Requirement.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const data = requirements.map((item) => {
      let badge = null;

      if (item.status === "open") {
        badge = "live";
      } else if (item.status === "closed") {
        if (item.closedReason === "trainyou_trainer") {
          badge = "completed";
        } else if (item.closedReason === "outside_trainer") {
          badge = "external";
        } else if (item.closedReason === "not_required") {
          badge = "not_exist";
        } else {
          badge = "completed"; 
        }
      }

      return {
        ...item,
        isLive: item.status === "open",
        badge,
      };
    });

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });

  } catch (error) {
    console.error("Get My Hostings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch hostings",
    });
  }
};

const updateRequirementStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason, rating, feedback,selectedTrainer } = req.body;

    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const requirement = await Requirement.findById(id);

    if (!requirement || requirement.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found",
      });
    }

    if (requirement.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized",
      });
    }
    if (status === "closed") {
      requirement.closedReason = reason || null;

      if (reason === "trainyou_trainer") {
        requirement.selectedTrainer = selectedTrainer || null;
        requirement.rating = rating || null;
        requirement.feedback = feedback || null;
      } else {
        // clean previous values (important)
        requirement.selectedTrainer = null;
        requirement.rating = null;
        requirement.feedback = null;
      }
    }
    requirement.status = status;

    await requirement.save();

    return res.status(200).json({
      success: true,
      message: "Status updated successfully",
      data: requirement,
    });

  } catch (error) {
    console.error("Update Requirement Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
const deleteRequirement = async (req, res) => {
  try {
    const { id } = req.params;

    const requirement = await Requirement.findById(id);

    if (!requirement) {
      return res.status(404).json({
        message: "Requirement not found",
      });
    }

    if (requirement.status !== "open") {
      return res.status(400).json({
        message: "Only open requirements can be deleted",
      });
    }

    if (requirement.appliedCount > 0) {
      return res.status(400).json({
        message: "Cannot delete requirement after applications are received",
      });
    }

    if (
      req.user.role !== "institute" ||
      requirement.institute.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "Not authorized",
      });
    }

    requirement.isDeleted = true;
    await requirement.save();

    res.status(200).json({
      message: "Requirement deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};

// const updateRequirementStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { status } = req.body;

//     const requirement = await Requirement.findById(id);

//     if (!requirement) {
//       return res.status(404).json({
//         message: "Requirement not found",
//       });
//     }

//     if (
//       req.user.role !== "institute" ||
//       requirement.institute.toString() !== req.user.id
//     ) {
//       return res.status(403).json({
//         message: "Not authorized",
//       });
//     }

//     if (!["open", "closed"].includes(status)) {
//       return res.status(400).json({
//         message: "Invalid status value",
//       });
//     }
//     if (
//       requirement.appliedCount > 0 &&
//       requirement.status === "closed" &&
//       status === "open"
//     ) {
//       return res.status(400).json({
//         message: "Cannot reopen requirement after applications are received",
//       });
//     }

//     requirement.status = status;
//     await requirement.save();

//     res.status(200).json({
//       message: "Requirement status updated successfully",
//       data: requirement,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(500).json({
//       message: "Server error",
//     });
//   }
// };

const getRequirementsByInstituteId = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.instituteId)) {
      return res.status(400).json({ message: "Invalid instituteId" });
    }
    let filter = {
      institute: req.params.instituteId,
      isDeleted: { $ne: true },
    };
    const allowedQuery = ["search"];

    for (let key in req.query) {
      if (!allowedQuery.includes(key)) continue;
    }
    const search = req.query.search?.trim();
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const requirements = await Requirement.find(filter)
      .populate("institute", "instituteProfile.instituteName")
      .populate("category", "name")
      .populate("subCategory", "name")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      count: requirements.length,
      data: requirements,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
module.exports = {
  createRequirement,
  getAllRequirements,
  getRequirementById,
  updateRequirementStatus,
  deleteRequirement,
  updateRequirementStatus,
  getRequirementsByInstituteId,
  getMyHostings,
};
