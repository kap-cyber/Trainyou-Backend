const z = require("zod");
const mongoose = require("mongoose");
const getUsersSchema = z
  .object({
    role: z.enum(["trainer", "institute", "contact"]).optional(),
    status: z.enum(["pending", "approve", "suspend", "reject"]).optional(),
    search: z.string().trim().min(1).optional(),
  })
  .strict();

const getUserStatusCountsSchema = getUsersSchema
  .pick({
    role: true,
  })
  .strict();
const getSupportRequestSchema = z
  .object({
    type: z
      .string()
      .optional()
      .refine((val) => !val || ["labs", "cloud", "help"].includes(val), {
        message: "Type must be one of: lab, cloud, help",
      }),
  })
  .strict();
const paramsSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid ObjectId",
  }),
});
const statusBodySchema = z
  .object({
    status: z
      .string()
      .refine(
        (val) => ["pending", "approve", "suspend", "reject","verify"].includes(val),
        "Invalid status value",
      ),
  })
  .strict();
const requestFollowUpSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(200, "Message too long"),

  scheduledAt: z.string().datetime("Invalid date format"),
}).strict();
module.exports = {
  getUsersSchema,
  getUserStatusCountsSchema,
  getSupportRequestSchema,
  paramsSchema,
  statusBodySchema,
  requestFollowUpSchema,
};
