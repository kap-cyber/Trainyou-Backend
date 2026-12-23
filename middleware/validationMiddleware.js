const validateBody = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = {};

    result.error.issues.forEach((issue) => {
      const field = issue.path.join(".") || "general";
      errors[field] = issue.message;
    });

    return res.status(400).json({
      success: false,
      errors,
    });
  }

  req.body = result.data;
  next();
};
const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);

  if (!result.success) {
    const errors = {};

    result.error.issues.forEach((issue) => {
      const field = issue.path.join(".") || "general";
      errors[field] = issue.message;
    });

    return res.status(400).json({
      success: false,
      errors,
    });
  }

  req.query = result.data;
  next();
};
const validateParams = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.params);

  if (!result.success) {
    const errors = {};

    result.error.issues.forEach((issue) => {
      const field = issue.path.join(".") || "general";

      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push(issue.message);
    });

    return res.status(400).json({
      success: false,
      errors,
    });
  }

  req.params = result.data;
  next();
};
module.exports = { validateBody, validateQuery,validateParams};