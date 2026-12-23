const { z } = require("zod");

const createSubCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name must be less than 50 characters"),
});

module.exports = {
  createSubCategorySchema,
};