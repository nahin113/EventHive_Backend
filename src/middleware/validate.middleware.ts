import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../utils/AppError";

type ValidationSource = "body" | "query" | "params";

export const validate =
  (schema: z.ZodType, source: ValidationSource = "body") =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const dataToValidate = req[source] ?? {};
    const result = schema.safeParse(dataToValidate);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      next(new AppError(400, "Validation Error", errors));
      return;
    }

    if (source === "body") {
      req.body = result.data;
    }

    next();
  };
