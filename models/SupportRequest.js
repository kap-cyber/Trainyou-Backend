const mongoose = require("mongoose");
const followUpSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    scheduledAt: {
      type: Date,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);
const supportRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
    type: {
      type: String,
      enum: ["help", "labs", "cloud"],
      required: true,
    },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
    closedAt: Date,
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    allowQuotes: {
      type: Boolean,
      default: false,
    },
    followUps: {
      type: [followUpSchema],
      default: [],
    },
  },
  { timestamps: true },
);
supportRequestSchema.index({ type: 1, status: 1 });
module.exports = mongoose.model("SupportRequest", supportRequestSchema);
