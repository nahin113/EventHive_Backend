import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

const PG_BAD_INPUT_CODES = new Set([
  "23503",
  "23514",
  "22P02",
  "22003",
  "23502",
]);

export const notFound = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
};

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors !== undefined ? { errors: err.errors } : {}),
    });
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    (err as { type?: unknown }).type === "entity.parse.failed"
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid JSON body",
    });
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    typeof (err as { code?: unknown }).code === "string"
  ) {
    const pgCode = (err as { code: string }).code;

    if (pgCode === "23505") {
      res.status(409).json({
        success: false,
        message: "Duplicate value",
      });
      return;
    }

    if (PG_BAD_INPUT_CODES.has(pgCode)) {
      res.status(400).json({
        success: false,
        message: "Invalid input",
      });
      return;
    }
  }

  console.error("Unhandled error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};
