const mongoose = require("mongoose");
const { nanoid } = require("nanoid");
const trainerProfileSchema = new mongoose.Schema(
  {
    // Avatar
    avatarphoto: {
      type: String, // MinIO URL
      default: "", // comes from minio default
    },
    fullName: {
      type: String,
    },
    nameVisibility: {
      type: String,
      enum: ["avatar", "real"],
    },
    // canonicalName:{  // derived from avatar name admin set this when complete profile
    //   type:String
    // },
    documents: {
      type: [String],
      default: undefined,
    },

    // Contact (multiple allowed)
    emails: {
      type: [String],
      default: undefined,
    },

    mobileNumbers: {
      type: [String],
      default: undefined,
    },

    linkedinUrl: {
      type: String,
    },

    address: {
      type: String,
    },

    experienceYears: {
      type: Number,
    },

    basicQualification: {
      type: String,
    },

    professionalCourses: {
      type: [String],
      default: undefined,
    },

    certifications: {
      type: [String],
      default: undefined,
    },

    trainingAreas: {
      type: [String],
      default: undefined,
    },
    bio: {
      type: String,
    },

    // Training preferences
    trainingPreference: {
      mode: {
        type: String,
        enum: ["online", "offline", "hybrid"],
      },

      availability: {
        type: String,
        enum: ["weekdays", "weekends"],
      },

      batchSize: {
        type: String,
        enum: ["1-10", "10-20", "20+"],
        // default: "1-10",
      },

      duration: {
        type: String,
        enum: ["1 day", "1 week", "1 month"],
      },

      costType: {
        type: String,
        enum: ["per hour", "per day"],
      },

      costAmount: {
        type: Number,
      },

      currency: {
        type: String,
        enum: ["INR", "USD"],
      },
    },

    // Media & consent
    introVoice: {
      type: String,
      default: null,
    }, // MinIO audio URL (max 120s)

    agreeTerms: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);
const instituteProfileSchema = new mongoose.Schema(
  {
    // Basic identity brand name also
    instituteName: {
      type: String,
    },
    companyName: {
      type: String,
    },
    canonicalName: {
      type: String,
    },
    isoCertified: {
      type: Boolean,
      default: false,
    },
    presence: {
      type: {
        type: String,
        enum: ["offline", "online", "both"],
      },
      offlineLocations: [
        {
          city: {
            type: String,
          },
          state: {
            type: String,
          },
          country: {
            type: String,
          },
        },
      ],
    },
    offerings: {
      corporate: {
        type: Boolean,
        default: false,
      },
      retail: {
        type: Boolean,
        default: false,
      },
    },
    trainingAreas: {
      type: [String],
      default: undefined,
    },
    provideCertification: {
      type: Boolean,
      default: false,
    },
    expectedBatchAnnually: {
      type: Number,
    },
    preferredBatchSize: {
      type: String,
      enum: ["up to 10", "up to 50", "any size"],
    },
    contactDetails: {
      contacts: [
        {
          name: {
            type: String,
          },
          email: {
            type: String,
          },
          phone: {
            type: String,
          },
        },
      ],
    },
    // Documents (stored in MinIO later)
    documents: {
      type: [String], // URLs
      default: undefined,
    },
    // Branding
    logo: {
      type: String,
      default: "",
    }, // MinIO URL (later)

    // Consent
    agreeTerms: {
      type: Boolean,
    },
  },
  { _id: false },
);
const userSchema = new mongoose.Schema(
  {
    // common fields
    avatarName: {
      type: String,
      unique: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: false }, // for OTP / normal login

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    role: {
      type: String,
      enum: ["trainer", "institute", "admin"],
      default: null,
      required: false,
    },
    status: {
      type: String,
      enum: ["pending", "approve", "suspend", "reject","verify"],
      default: "pending",
    },
    statusUpdatedAt: {
      type: Date,
    },
    statusUpdatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    loginMethod: [
      {
        type: String,
        enum: ["manual", "google", "whatsapp"],
      },
    ],
    profileCompleted: { type: Boolean, default: false },

    name: { type: String },
    phone: {
      type: String,
      unique: true,
      sparse: true,
    },

    //auth fields
    otp: { type: String },
    otpExpiry: { type: Date },
    requestedRole: {
      type: String,
      enum: ["trainer", "institute"],
      default: null,
    },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },

    trainerProfile: {
      type: trainerProfileSchema,
      default: undefined,
    },

    instituteProfile: {
      type: instituteProfileSchema,
      default: undefined,
    },
  },
  { timestamps: true },
);
userSchema.pre("save", function async() {
  // Only generate if not already present
  if (!this.avatarName) {
    const words = ["Orbit", "Flask", "Nova", "Zen", "Spark"];
    const randomWord = words[Math.floor(Math.random() * words.length)];

    const id = nanoid(6); // small unique id

    this.avatarName = `TrainYou${randomWord}${id}`;
  }
 

});
module.exports = mongoose.model("User", userSchema);
