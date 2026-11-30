/**
 * Validate req.body against a Zod schema and return clean field-level errors.
 */
export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));

      return res.status(400).json({
        success: false,
        message: errors[0]?.message || "Validation failed",
        errors,
      });
    }

    // Replace req.body with the parsed, trimmed, and sanitized Zod output
    req.body = result.data;
    next();
  };
};
