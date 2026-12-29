import { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { AdminModel } from "../modules/auth/auth.model";

export const protectAdmin =
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    const match = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || "");
    const token = match?.[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    try {

      const decoded =
        jwt.verify(
          token,
          process.env.JWT_SECRET as string
        );

      if (typeof decoded === "string" || !mongoose.isValidObjectId(decoded.adminId)) {
        return res.status(401).json({ success: false, message: "Invalid token" });
      }
      const admin = await AdminModel.exists({ _id: decoded.adminId });
      if (!admin) return res.status(401).json({ success: false, message: "Invalid token" });
      (req as any).admin = decoded;

      next();

    } catch {

      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }
  };
