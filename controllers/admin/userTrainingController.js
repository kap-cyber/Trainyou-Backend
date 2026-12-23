const mongoose = require("mongoose");
const Requirement = require("../../models/Requirement");
const Application = require("../../models/Application");
const getUserPostedRequirements = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, search } = req.query;

    // 🔹 Status Mapping
    const statusMap = {
      pending: "open",
      completed: "closed",
      closed: "closed",
      rejected: "rejected",
    };

    const matchStage = {
      createdBy: new mongoose.Types.ObjectId(userId),
      isDeleted: false,
    };

    if (status && statusMap[status]) {
      matchStage.status = statusMap[status];
    }

    const pipeline = [
      { $match: matchStage },
      ...(search
        ? [
            {
              $match: {
                courseName: { $regex: search, $options: "i" },
              },
            },
          ]
        : []),

      // ✅ Step 3: Lookup Applications (IMPORTANT)
      {
        $lookup: {
          from: "applications",
          localField: "_id",
          foreignField: "requirement",
          as: "applications",
        },
      },

      // ✅ Step 4: Filter Only Non-Deleted Applications
      {
        $addFields: {
          applications: {
            $filter: {
              input: "$applications",
              as: "app",
              cond: { $eq: ["$$app.isDeleted", false] },
            },
          },
        },
      },

      // ✅ Step 5: Count Applicants
      {
        $addFields: {
          totalApplicants: { $size: "$applications" },
        },
      },

      // ✅ Step 6: Clean Response
      {
        $project: {
          courseName: 1,
          status: 1,
          createdAt: 1,
          totalApplicants: 1,
        },
      },

      // ✅ Step 7: Sort
      {
        $sort: { createdAt: -1 },
      },
    ];

    const data = await Requirement.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
const getUserRequirementApplicants = async (req, res) => {
  try {
    const { requirementId } = req.params;

    const pipeline = [
      // ✅ 1. Match applications
      {
        $match: {
          requirement: new mongoose.Types.ObjectId(requirementId),
          isDeleted: false,
        },
      },

      // ✅ 2. Join User
      {
        $lookup: {
          from: "users",
          localField: "applicant",
          foreignField: "_id",
          as: "applicant",
        },
      },
      {
        $unwind: "$applicant",
      },

      // ✅ 3. Join Requirement (only needed fields)
      {
        $lookup: {
          from: "requirements",
          localField: "requirement",
          foreignField: "_id",
          as: "requirement",
        },
      },
      {
        $unwind: "$requirement",
      },

      // ✅ 4. Clean response
      {
        $project: {
          _id: 1,
          status: 1,
          createdAt: 1,

          applicant: {
            _id: "$applicant._id",
            name: "$applicant.name",
            avatarName: "$applicant.avatarName",
            VoiceIntroUrl: { $ifNull: ["$applicant.introVoice", null] },
          },

          // 👉 only needed requirement fields
          requirement: {
            status: "$requirement.status",
            selectedTrainer: "$requirement.selectedTrainer",
            closedReason: "$requirement.closedReason",
          },
        },
      },

      // ✅ 5. Sort latest first (optional)
      {
        $sort: { createdAt: -1 },
      },
    ];

    const data = await Application.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error in getApplicants:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
const getUserApplied = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status, search } = req.query;

    const matchStage = {
      applicant: new mongoose.Types.ObjectId(userId),
      isDeleted: false,
    };
    const pipeline = [
      // 1. Match (user applications)
      { $match: matchStage },

      //  2. Join Requirement
      {
        $lookup: {
          from: "requirements",
          localField: "requirement",
          foreignField: "_id",
          as: "requirement",
        },
      },

      { $unwind: "$requirement" },

      
      {
        $addFields: {
          finalStatus: {
            $cond: [
              {
                $and: [
                  { $eq: ["$requirement.status", "closed"] },
                  { $eq: ["$requirement.selectedTrainer", "$applicant"] },
                ],
              },
              "selected", //  if selected
              "$status", // keep old status
            ],
          },
        },
      },

      // 🔥 4. FILTER BASED ON TAB
      ...(status
        ? [
            {
              $match:
                status === "pending"
                  ? { finalStatus: { $in: ["pending", "accepted"] } }
                  : status === "completed"
                    ? { finalStatus: "selected" }
                    : { finalStatus: "rejected" },
            },
          ]
        : []),

      // 🔹 5. Optional Search
      ...(search
        ? [
            {
              $match: {
                "requirement.courseName": {
                  $regex: search,
                  $options: "i",
                },
              },
            },
          ]
        : []),

      // 🔹 6. Clean Response
      {
        $project: {
          _id: 1,
          status: "$finalStatus", // ✅ USE FINAL STATUS
          createdAt: 1,
          courseName: "$requirement.courseName",
          applicantId: "$applicant",
          requirementStatus: "$requirement.status",
          selectedTrainer: "$requirement.selectedTrainer",
          closedReason: "$requirement.closedReason",
        },
      },

      // 🔹 7. Sort
      {
        $sort: { createdAt: -1 },
      },
    ];

    const data = await Application.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error("Error in getUserApplied:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};
module.exports = {
  getUserPostedRequirements,
  getUserRequirementApplicants,
  getUserApplied,
};
