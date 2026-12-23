const User = require("../models/User");
const Minio = require("minio");
const mongoose  = require("mongoose");
const Requirement = require('../models/Requirement');
const {
  uploadToMinio,
  getPresignedUrl,
  deleteFromMinio,
  uploadVoiceIntro,
} = require("../services/minioServices");
const getProfileImageUrl = require("../utils/getProfileImageUrl");
const generateTrainerIdentity = require("../utils/generateTrainerIdentity");
const generateInstituteIdentity = require("../utils/generateInstituteIdentity");

// controller clean
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select("role avatarName trainerProfile instituteProfile")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const roleProfileMap = {
      trainer: user.trainerProfile,
      institute: user.instituteProfile,
    };

    const profile = roleProfileMap[user.role];

    if (!profile) {
      return res.json({
        _id: user._id,
        role: user.role,
        profile: null,
      });
    }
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
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Failed to fetch profile",
    });
  }
};
const getMyProfileStats = async (req,res) => {
  try {
  
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }
  
      const userId = new mongoose.Types.ObjectId(req.user.id);
  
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

// controller clean

const updateTrainerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updateProfile = req.body.trainerProfile;

    const incomingAvatar = updateProfile.avatarName;

    if (
      incomingAvatar &&
      incomingAvatar.trim() !== "" &&
      incomingAvatar !== user.avatarName
    ) {
      user.avatarName = incomingAvatar;
    }

    delete updateProfile.avatarName;

    const filteredUpdates = { ...updateProfile };

    if (updateProfile.trainingPreference) {
      filteredUpdates.trainingPreference = {
        ...(user.trainerProfile?.trainingPreference || {}),
        ...updateProfile.trainingPreference,
      };
    }

    user.trainerProfile = {
      ...(user.trainerProfile || {}),
      ...filteredUpdates,
    };

    await user.save();

    res.status(200).json({
      success: true,
      message: "Trainer profile + avatar updated successfully",
    });
  } catch (error) {
    console.error("Update Trainer Profile Error:", error.message);
    res.status(500).json({ message: "Failed to update trainer profile" });
  }
};
// controller clean
const updateInstituteProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updateProfile = req.body.instituteProfile;

    if (updateProfile.presence?.type === "online") {
      delete updateProfile.presence.offlineLocations;
    }
    if (!user.instituteProfile) {
      user.instituteProfile = {};
    }
    Object.assign(user.instituteProfile || {}, updateProfile);
    await user.save();
    res.status(200).json({
      success: true,
      message: "Institute profile updated successfully",
    });
  } catch (error) {
    console.error("Update Institute Profile Error:", error);
    res.status(500).json({ message: "Failed to update institute profile" });
  }
};

const uploadProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // store old image path
    let oldImagePath;
    // upload new image
    const newImagePath = await uploadToMinio(
      req.file,
      `profile-images/${userId}`,
    );
    if (user.role === "trainer") {
      // console.log("trainer profile hit");
      oldImagePath = user.trainerProfile?.avatarphoto;
      user.trainerProfile.avatarphoto = newImagePath;
    } else if (user.role === "institute") {
      // console.log("institute profile hit");
      oldImagePath = user.instituteProfile?.logo;
      user.instituteProfile.logo = newImagePath;
    }

    await user.save();
    let profileUrl = await getProfileImageUrl(user);
    if (oldImagePath) {
      await deleteFromMinio(oldImagePath);
    }

    res.json({
      success: true,
      message: "Profile image uploaded successfully",
      newImagePath, // stored object key
      profileUrl, // presigned url for frontend
    });
  } catch (error) {
    res.status(500).json({ message: "Upload failed" });
  }
};
const getProfileImage = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    const profileId = user.trainerProfile?.avatarphoto;
    const profileUrl = await getProfileImageUrl(user);

    return res.status(200).json({
      success: true,
      profileId,
      profileUrl,
    });
  } catch (error) {
    console.error("Error fetching profile image:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch profile image",
    });
  }
};
// documnet url;
const getDocumentUrls = async (user) => {
  try {
    if (!user) return [];

    let documents = [];

    if (user.role === "trainer") {
      documents = user.trainerProfile?.documents || [];
    } else if (user.role === "institute") {
      documents = user.instituteProfile?.documents || [];
    }

    if (!documents.length) return [];

    const signedDocsArr = [];

    for (const filePath of documents) {
      try {
        const signedUrl = await getPresignedUrl(filePath);
        signedDocsArr.push({ filePath, url: signedUrl });
      } catch (err) {
        console.error("Failed to generateSignedUrl:", filePath);
      }
    }

    return signedDocsArr;
  } catch (error) {
    console.error("Error generating document URLs:", error);
    return [];
  }
};

const removeProfileImage = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let imagePath;

    if (user.role === "trainer") {
      imagePath = user.trainerProfile?.avatarphoto;
    } else if (user.role === "institute") {
      imagePath = user.instituteProfile?.logo;
    }

    // If no image uploaded
    if (!imagePath) {
      return res.json({
        success: true,
        message: "No image to remove",
      });
    }

    // Delete from MinIO
    await deleteFromMinio(imagePath);

    // Clear from DB
    if (user.role === "trainer") {
      user.trainerProfile.avatarphoto = "";
    } else {
      user.instituteProfile.logo = "";
    }

    await user.save();

    res.json({
      success: true,
      message: "Profile image removed successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to remove image" });
  }
};

const uploadDocuments = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No documents uploaded" });
    }
    const userId = req.user.id;
    // Determine existing documents based on role
    let existingDocs =
      user.role === "trainer"
        ? user.trainerProfile?.documents || []
        : user.instituteProfile?.documents || [];

    // Limit total documents per user (max 10)
    if (existingDocs.length + req.files.length > 10) {
      return res.status(400).json({
        message: "Maximum 10 documents allowed",
      });
    }

    const uploadedPaths = [];

    for (const file of req.files) {
      const ext = path.extname(file.originalname).toLowerCase();

      if (file.mimetype !== "application/pdf" || ext !== ".pdf") {
        return res.status(400).json({
          message: "Only PDF files are allowed",
        });
      }

      const filePath = await uploadToMinio(file, `documents/${userId}`);
      uploadedPaths.push(filePath);
    }

    // Save uploaded document paths to DB
    if (user.role === "trainer") {
      user.trainerProfile.documents.push(...uploadedPaths);
      user.markModified("trainerProfile");
    } else if (user.role === "institute") {
      user.instituteProfile.documents.push(...uploadedPaths);
      user.markModified("instituteProfile");
    }

    await user.save();

    res.status(200).json({
      success: true,
      documents: uploadedPaths,
    });
  } catch (error) {
    console.error("Upload documents error:", error);
    res.status(500).json({
      message: "Document upload failed",
    });
  }
};
const removeDocument = async (req, res) => {
  try {
    const { filePath } = req.body;

    if (!filePath) {
      return res.status(400).json({
        message: "File path is required",
      });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Check if file exists in user's document list
    let documentArray;

    if (user.role === "trainer") {
      documentArray = user.trainerProfile?.documents || [];
    } else if (user.role === "institute") {
      documentArray = user.instituteProfile?.documents || [];
    }

    if (!documentArray.includes(filePath)) {
      return res.status(400).json({
        message: "Document not found in your profile",
      });
    }

    // Delete from MinIO
    await deleteFromMinio(filePath);

    // Remove from DB array
    if (user.role === "trainer") {
      user.trainerProfile.documents = user.trainerProfile.documents.filter(
        (doc) => doc !== filePath,
      );
      user.markModified("trainerProfile");
    } else {
      user.instituteProfile.documents = user.instituteProfile.documents.filter(
        (doc) => doc !== filePath,
      );
      user.markModified("instituteProfile");
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Document removed successfully",
    });
  } catch (error) {
    console.error("Remove document error:", error);
    res.status(500).json({
      message: "Failed to remove document",
    });
  }
};
const uploadTrainerVoiceIntro = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 3. Upload to MinIO
    const audioPath = await uploadVoiceIntro(
      req.file,
      `trainer/audio/${userId}`,
    );

    // 4. Save in DB
    if (!user.trainerProfile) {
      user.trainerProfile = {};
    }

    user.trainerProfile.introVoice = audioPath;

    await user.save();

    // 5. Response
    return res.status(200).json({
      message: "Voice intro uploaded successfully",
      key: audioPath,
    });
  } catch (error) {
    console.error("Audio Upload Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

const getTrainerVoiceIntroUrl = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    const audioKey = user.trainerProfile?.introVoice;

    if (!audioKey) {
      return res.status(404).json({
        message: "Voice intro not found",
      });
    }
    const voiceIntroUrl = await getPresignedUrl(audioKey);

    // 5. Send response
    return res.status(200).json({
      message: "Voice intro fetched successfully",
      voiceIntroUrl,
    });
  } catch (error) {
    console.error("Get Voice Intro Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
module.exports = {
  getMyProfile,
  getMyProfileStats,
  updateTrainerProfile,
  updateInstituteProfile,
  uploadProfileImage,
  getProfileImage,
  removeProfileImage,
  uploadDocuments,
  removeDocument,
  uploadTrainerVoiceIntro,
  getTrainerVoiceIntroUrl,
};
