const Application = require("../models/Application");
const Requirement = require("../models/Requirement");
const User = require("../models/User");
const mongoose = require("mongoose");
const applyToRequirement = async (req, res) => {
  try {
    const { requirementId } = req.body;
    if (!requirementId) {
      return res.status(400).json({
        success: false,
        message: "Requirement ID is required",
      });
    }
    const requirement = await Requirement.findOne({
      _id: requirementId,
      isDeleted: { $ne: true },
    }).lean();

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found",
      });
    }

    if (requirement.status !== "open") {
      return res.status(400).json({
        success: false,
        message: "Cannot apply to closed or rejected requirement",
      });
    }
    if (requirement.createdBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot apply to your own requirement",
      });
    }

    const application = await Application.create({
      requirement: requirementId,
      applicant: req.user.id,
      applicantRole: req.user.role,
    });

    await Requirement.findByIdAndUpdate(requirementId, {
      $inc: { appliedCount: 1 },
    });

    return res.status(201).json({
      success: true,
      message: "Applied successfully",
      data: application,
    });
  } catch (error) {
    console.error("Apply API Error:", error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "You have already applied",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getApplicants = async (req, res) => {
  try {
    const { requirementId } = req.params;

    const requirement = await Requirement.findOne({
      _id: requirementId,
      isDeleted: { $ne: true },
    }).select("createdBy status selectedTrainer");

    if (!requirement) {
      return res.status(404).json({
        success: false,
        message: "Requirement not found",
      });
    }

    // 🔒 Owner check
    if (requirement.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    // 🟢 CASE 1: IN PROGRESS (open)
    if (requirement.status === "open") {
      const applications = await Application.find({
        requirement: requirementId,
      })
        .populate("applicant", "avatarName")
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        type: "in_progress",
        count: applications.length,
        data: applications,
      });
    }

    // 🔵 CASE 2: COMPLETED (closed)
    if (requirement.status === "closed") {
      const applications = await Application.find({
        requirement: requirementId,
      })
        .populate("applicant", "avatarName")
        .sort({ createdAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        type: "completed",
        count: applications.length,
        data: applications,
        selectedTrainer: requirement.selectedTrainer || null,
      });
    }
  } catch (error) {
    console.error("Get Applicants Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch applicants",
    });
  }
};
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, rejectionReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(applicationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const application = await Application.findById(applicationId);

    if (!application || application.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    const requirement = await Requirement.findById(
      application.requirement,
    ).select("createdBy");

    if (!requirement) {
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

    // 🔹 Update status
    application.status = status;

    if (status === "rejected") {
      application.rejectionReason = rejectionReason || null;
    } else {
      application.rejectionReason = null;
    }

    await application.save();

    return res.status(200).json({
      success: true,
      message: `Application ${status} successfully`,
      data: application,
    });
  } catch (error) {
    console.error("Update Application Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
const getApplicantProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await User.findById(userId).lean();
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    let common = {
      _id: user._id,
      avatarName: user.avatarName,
    };
    let profile = null;
    if (user.role === "trainer") {
      profile = user.trainerProfile || null;
    }
    if (user.role === "institute") {
      profile = user.instituteProfile || null;
    }

    return res.status(200).json({
      success: true,
      data: { common, profile },
    });
  } catch (error) {
    console.error("Get Applicant Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
const getMyApplied = async (req, res) => {
  try {
    const { type } = req.query;

    const applications = await Application.find({
      applicant: req.user.id,
    })
      .populate(
        "requirement",
        "courseName status selectedTrainer rejectionReason",
      )
      .sort({ createdAt: -1 });

    // 🔥 Step 1: map data
    let data = applications.map((app) => {
      let uiStatus = app.status; // default

      const reqStatus = app.requirement?.status;
      //  pending + open → live
      if (app.status === "pending" && reqStatus === "open") {
        uiStatus = "live";
      }

      // 🟢 accepted + open → accepted
      else if (app.status === "accepted" && reqStatus === "open") {
        uiStatus = "accepted";
      }

      // 🔵 closed + selected → selected
      else if (
        reqStatus === "closed" &&
        app.requirement?.selectedTrainer?.toString() ===
          app.applicant.toString()
      ) {
        uiStatus = "selected";
      }

      // 🔴 rejected → rejected (default)
      if (reqStatus === "rejected") {
        uiStatus = "rejected";
      }

      return {
        _id: app._id,
        courseName: app.requirement?.courseName,
        appliedAt: app.createdAt,
        rejectionRemark: app.requirement?.rejectionReason || null,
        status: app.status,
        uiStatus,
      };
    });

    // 🔥 Step 2: filter by tab
    if (type === "in_progress") {
      data = data.filter(
        (item) => item.status === "pending" || item.status === "accepted",
      );
    }

    if (type === "completed") {
      data = data.filter((item) => item.status === "accepted");
    }

    if (type === "rejected") {
      data = data.filter((item) => item.status === "rejected");
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Get My Applied Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
module.exports = {
  applyToRequirement,
  getApplicants,
  updateApplicationStatus,
  getApplicantProfile,
  getMyApplied,
};
