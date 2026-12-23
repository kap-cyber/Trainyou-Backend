const z = require("zod");

const baseAuthSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email format"),
  password: z
    .string({ required_error: "Password is required" })
    .trim()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
});

module.exports = baseAuthSchema;