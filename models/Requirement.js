const mongoose = require("mongoose");
const User = require("./User");

const requirementSchema = new mongoose.Schema(
  {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdByRole: {
      type: String,
      enum: ["trainer", "institute"],
      required: true,
    },
    courseName: {
      type: String,
    },

    courseCode: {
      type: String,
      required: false,
    },

    // category: { // in this when frontend send object keys
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "Category",
    //   required: true,
    // },

    // subCategory: { // in this when frontend send object keys
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "SubCategory",
    // },

    category: {
      type: String,
    },
    subCategory: {
      type: String,
    },

    deliveryMode: {
      type: String,
      enum: ["online", "offline", "not_known"],
    },

    location: String,

    participantCountType: {
      type: String,
      enum: ["known", "approx", "not_known"],
    },
    participants: {
      type: Number,
    },
    scheduling: {
      type: String,
      enum: ["weekdays", "weekends", "continuous"],
    },

    duration: {
      type: {
        type: String,
        enum: ["known", "not_known"],
      },
      length: Number,
      unit: {
        type: String,
        enum: ["days", "weeks", "months"],
      },

      perDayHours: Number,
    },

    approximateBudget: {
      amount: {
        type: Number,
        min: 0,
      },
      currency: {
        type: String,
        enum: [
          "USD",
          "EUR",
          "GBP",
          "JPY",
          "AUD",
          "CAD",
          "CHF",
          "CNY",
          "INR",
          "SGD",
        ],
      },
    },
    approximateStartDate: {
      type: Date,
    },
    audience: {
      type: {
        type: String,
        enum: ["fresher", "intermediate", "advanced", "not_known"],
      },
      remarks: {
        type: String,
        required: false,
      },
    },

    languages: {
      selected: [
        {
          type: String,
          enum: [
            "english",
            "hindi",
            "tamil",
            "telugu",
            "spanish",
            "french",
            "arabic",
            "other",
          ],
        },
      ],
      other: String,
    },
    additionalNotes: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    viewedCount: {
      type: Number,
      default: 0,
    },

    appliedCount: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["open", "closed", "rejected"],
      default: "open",
    },
    closedReason: {
      type: String,
      enum: [
        "trainyou_trainer",
        "outside_trainer",
        "not_required",
      ],
      default: null,
    },
    selectedTrainer: { // for selected trainer 
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },

    feedback: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    rejectionReason: {
      type: String,
      default: null,
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Requirement", requirementSchema);
