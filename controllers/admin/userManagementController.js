const User = require("../../models/User");
const SupportRequest = require("../../models/SupportRequest");
const Requirement = require("../../models/Requirement");
const mongoose = require("mongoose");
const generateTrainerIdentity = require("../../utils/generateTrainerIdentity");
const generateInstituteIdentity = require("../../utils/generateInstituteIdentity");
const getUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;

    let filter = {};

    if (role) {
      filter.role = role;
    } else {
      filter.role = { $ne: "admin" };
    }

    if (status) {
      filter.status = status;
    }

    if (search && search.trim() !== "") {
      filter.avatarName = { $regex: search.trim(), $options: "i" };
    }

    const users = await User.find(filter);
    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUserStatusCounts = async (req, res) => {
  try {
    const { role } = req.query;

    let match = {};
    if (role) {
      match.role = role;
    } else {
      match.role = { $ne: "admin" };
    }
    const counts = await User.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id",
          count: 1,
        },
      },
    ]);
    const result = {
      pending: 0,
      approve: 0,
      suspend: 0,
      reject: 0,
    };
    counts.forEach((item) => {
      result[item.status] = item.count;
    });

    // send response
    res.status(200).json({
      success: true,
      counts: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getSupportRequestAll = async (req, res) => {
  try {
    const { type } = req.query;

    let filter = {};

    if (type) {
      filter.type = type;
    }

    const requests = await SupportRequest.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Support requests fetched successfully",
      data: {
        requests,
      },
    });
  } catch (error) {
    console.error("Error fetching support requests:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!id || !status) {
      return res.status(400).json({ message: "id and status required" });
    }
    const user = await User.findById(id);
    const allowedTransitions = {
      pending: ["approve", "reject", "verify"],
      approve: ["suspend", "reject", "verify"],
      suspend: ["approve", "reject"],
      reject: ["approve"],
    };
    if (user.status === status) {
      throw new Error("Status already set");
    }
    const isValid = allowedTransitions[user.status]?.includes(status);

    if (!isValid) {
      throw new Error("Invalid status transition");
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        status,
        statusUpdatedAt: new Date(),
        statusUpdatedBy: req.user.id,
      },
      { new: true },
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "user not found" });
    }

    res.status(200).json({ data: updatedUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const addFollowUp = async (req, res) => {
  try {
    const { id } = req.params;
    const { message, scheduledAt } = req.body;

    if (!id || !message || !scheduledAt) {
      return res.status(400).json({
        message: "id, message and scheduledAt are required",
      });
    }

    const request = await SupportRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }
    if (request.status === "closed") {
      return res.status(400).json({
        message: "Cannot add follow-up to closed request",
      });
    }
    request.followUps.push({
      message,
      scheduledAt: new Date(scheduledAt),
      createdBy: req.user.id,
      createdAt: new Date(),
    });

    await request.save();

    res.status(200).json({
      data: request,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: err.message,
    });
  }
};
const closeSupportRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        message: "id is required",
      });
    }

    const request = await SupportRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    if (request.status === "closed") {
      return res.status(400).json({
        message: "Request already closed",
      });
    }
    request.status = "closed";
    request.closedAt = new Date();
    request.closedBy = req.user.id;

    await request.save();

    res.status(200).json({
      message: "Request closed successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
const getFollowUpById = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await SupportRequest.findById(id).select("followUps");
    if (!request) return res.status(404).json({ message: "Not found" });

    res.status(200).json({
      success: true,
      data: request.followUps,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};
const getUserProfileStatsById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const userId = new mongoose.Types.ObjectId(id);

    const result = await Requirement.aggregate([
      {
        $match: {
          isDeleted: false,
        },
      },

      {
        $facet: {
          postedStats: [
            {
              $match: {
                createdBy: userId,
              },
            },
            {
              $group: {
                _id: null,
                totalPosted: { $sum: 1 },

                fulfilled: {
                  $sum: {
                    $cond: [
                      {
                        $and: [
                          { $eq: ["$status", "closed"] },
                          {
                            $in: [
                              { $ifNull: ["$closedReason", ""] },
                              ["trainyou_trainer", "outside_trainer"],
                            ],
                          },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ],

          deliveredStats: [
            {
              $match: {
                selectedTrainer: userId,
              },
            },
            {
              $count: "delivered",
            },
          ],
        },
      },

      //
      {
        $project: {
          totalPosted: {
            $ifNull: [{ $arrayElemAt: ["$postedStats.totalPosted", 0] }, 0],
          },
          fulfilled: {
            $ifNull: [{ $arrayElemAt: ["$postedStats.fulfilled", 0] }, 0],
          },
          delivered: {
            $ifNull: [{ $arrayElemAt: ["$deliveredStats.delivered", 0] }, 0],
          },
          trainyouPoints: { $literal: 0 },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      data: result[0] || {
        totalPosted: 0,
        completed: 0,
        fulfilledByYou: 0,
      },
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
const getUserProfileById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("role avatarName trainerProfile instituteProfile")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(400).json({ message: "Admin has no profile" });
    }

    const roleProfileMap = {
      trainer: user.trainerProfile,
      institute: user.instituteProfile,
    };

    const profile = roleProfileMap[user.role];

    if (!profile) {
      return res.json({
        _id:user._id,
        role: user.role,
        profile: null,
      });
    }
    // Identity logic
    let identity = {};

    if (user.role === "trainer") {
      identity = generateTrainerIdentity(user);
    } else if (user.role === "institute") {
      identity = generateInstituteIdentity(user);
    }

    return res.json({
      role: user.role,
      ...identity,
      profile: profile || null,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
module.exports = {
  getUsers,
  getUserStatusCounts,
  getSupportRequestAll,
  updateUserStatus,
  addFollowUp,
  getFollowUpById,
  closeSupportRequest,
  getUserProfileStatsById,
  getUserProfileById,
};
