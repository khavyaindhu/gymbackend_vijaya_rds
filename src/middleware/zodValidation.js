import { ZodError } from "zod";

/**
 * Middleware factory for validating request data using Zod schemas
 * @param {import("zod").ZodSchema} schema
 * @param {"body" | "query" | "params"} source
 */
export const validate =
  (schema, source = "body") =>
  async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req[source]);

      // Replace request data with validated data
      req[source] = validated;

      next();
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.error("Zod validation error:", error);
      }

      if (error instanceof ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: error.flatten(),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal server error during validation",
      });
    }
  };
