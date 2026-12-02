import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env";
import { Role } from "../types";
import { AppError } from "../utils/AppError";

const isValidRole = (role: unknown): role is Role =>
  role === "attendee" || role === "organizer";

const auth = (...roles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.trim()) {
      next(new AppError(401, "Unauthorized: token missing"));
      return;
    }

    const trimmed = authHeader.trim();
    const token = /^bearer /i.test(trimmed) ? trimmed.slice(7) : trimmed;

    if (!token) {
      next(new AppError(401, "Unauthorized: token missing"));
      return;
    }

    let decoded: unknown;
    try {
      decoded = jwt.verify(token, config.jwt_secret);
    } catch {
      next(new AppError(401, "Unauthorized: invalid or expired token"));
      return;
    }

    if (
      typeof decoded !== "object" ||
      decoded === null ||
      !("id" in decoded) ||
      !("role" in decoded)
    ) {
      next(new AppError(401, "Unauthorized: invalid or expired token"));
      return;
    }

    const { id, role } = decoded as { id: unknown; role: unknown };

    if (
      typeof id !== "number" ||
      !Number.isFinite(id) ||
      !isValidRole(role)
    ) {
      next(new AppError(401, "Unauthorized: invalid or expired token"));
      return;
    }

    req.user = { id, role };

    if (roles.length > 0 && !roles.includes(role)) {
      next(new AppError(403, "Forbidden: insufficient permissions"));
      return;
    }

    next();
  };
};

export default auth;
