const baseAuthSchema = require("./baseAuthSchema");
const z = require("zod");

const forgotPasswordSchema = baseAuthSchema.pick({
  email: true,
});

const resetPasswordSchema = z.object({
    token: z
      .string({ required_error: "Token is required" })
      .min(1, "Token cannot be empty"),

    password: baseAuthSchema.shape.password,

    confirmPassword: z
      .string({ required_error: "Confirm password is required" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
module.exports = { forgotPasswordSchema ,resetPasswordSchema  };
