const baseAuthSchema = require("./baseAuthSchema");
const z = require("zod");
const roles = ["trainer", "institute"];
const roleRegisterSchema = baseAuthSchema.extend({
  role: z.enum(roles, {
    required_error: "Role is required",
  }),
});
const verifyRoleOtpSchema = z.object({
  otp: z
    .string({ required_error: "OTP is required" })
    .length(6, "OTP must be 6 digits")
    .regex(/^\d+$/, "OTP must contain only numbers"),
});
module.exports = {
  roleRegisterSchema,
  verifyRoleOtpSchema,
};
