const { z } = require("zod");
const supportRequestSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Invalid email format"),

    phone: z
      .string()
      .trim()
      .min(1, "Phone number is required")
      .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),

    remarks: z
      .string()
      .trim()
      .max(500, "Remarks is too long")
      .optional()
      .or(z.literal("")),

    allowQuotes: z.boolean().optional(),
    type: z
      .string()
      .trim()
      .toLowerCase()
      .refine((val) => ["help", "labs", "cloud"].includes(val), {
        message: "Type must be help, labs or cloud",
      }),
  })

  .strict();
module.exports = supportRequestSchema;
