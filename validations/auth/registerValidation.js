const baseAuthSchema = require("./baseAuthSchema");
const z = require("zod");
const registerSchema = baseAuthSchema.extend({
  name: z
    .string({ required_error: "Name is required" })
    .min(3, "Name must be at least 3 characters")
    .max(30, "Name must not exceed 30 characters"),
  phone: z
    .string({ required_error: "Phone number is required" })
    .regex(/^[0-9]{10}$/, "Phone number must be exactly 10 digits"),
});
module.exports = registerSchema;
