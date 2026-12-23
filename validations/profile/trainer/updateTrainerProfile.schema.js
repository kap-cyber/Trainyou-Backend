const { z } = require("zod");

const trainerProfileSchema = z
  .object({
    trainerProfile: z
      .object({
        avatarName:z.string().trim().optional(),
        fullName: z.string().trim().min(1).optional(),

        nameVisibility: z.enum(["avatar", "real"]).optional(),

        emails: z.array(z.string().email()).optional(),

        mobileNumbers: z
          .array(z.string().regex(/^[0-9]{10}$/, "Invalid mobile number"))
          .optional(),

        linkedinUrl: z.string().url().optional(),

        address: z.string().trim().optional(),

        experienceYears: z.number().min(0).max(50).optional(),

        basicQualification: z.string().trim().optional(),

        professionalCourses: z.array(z.string().trim()).optional(),

        certifications: z.array(z.string()).optional(),

        trainingAreas: z.array(z.string()).optional(),

        bio: z.string().max(1000).optional(),

        trainingPreference: z.preprocess(
          (val) => {
            if (val === null || val === undefined) return {};
            return val;
          },
          z
            .object({
              mode: z.enum(["online", "offline", "hybrid"]).optional(),
              availability: z.enum(["weekdays", "weekends"]).optional(),
              batchSize: z.enum(["1-10", "10-20", "20+"]).optional(),
              duration: z.enum(["1 day", "1 week", "1 month"]).optional(),
              costType: z.enum(["per hour", "per day"]).optional(),
              costAmount: z.number().min(0).optional(),
              currency: z.enum(["INR", "USD"]).optional(),
            })
            .strict()
            .default({}),
        ),

        agreeTerms: z.boolean().optional(),
      })
      .strict(),
  }).strict()

module.exports = trainerProfileSchema;
