const { z } = require("zod");

const instituteProfileSchema = z
  .object({
    instituteProfile: z
      .object({
        instituteName: z.string().trim().min(1).optional(),

        companyName: z.string().trim().min(1).optional(),

        isoCertified: z.boolean().optional(),

        presence: z
          .object({
            type: z.enum(["offline", "online", "both"]).optional(),

            offlineLocations: z
              .array(
                z.object({
                  city: z.string().trim().optional(),
                  state: z.string().trim().optional(),
                  country: z.string().trim().optional(),
                })
              )
              .optional(),
          })
          .optional(),

        offerings: z
          .object({
            corporate: z.boolean().optional(),
            retail: z.boolean().optional(),
          })
          .optional(),

        trainingAreas: z.array(z.string()).optional(),

        provideCertification: z.boolean().optional(),

        expectedBatchAnnually: z.number().min(0).optional(),

        preferredBatchSize: z
          .enum(["up to 10", "up to 50", "any size"])
          .optional(),

        contactDetails: z
          .object({
            contacts: z
              .array(
                z.object({
                  name: z.string().trim().optional(),
                  email: z.string().email().optional(),
                  phone: z
                    .string()
                    .regex(/^[0-9]{10}$/, "Invalid phone number")
                    .optional(),
                })
              )
              .optional(),
          })
          .optional(),

        agreeTerms: z.boolean().optional(),
      })
      .strict(),
  })
  .strict();

module.exports = instituteProfileSchema;