// src/modules/admin/admin.service.ts

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { AdminModel } from "./auth.model";

export const registerAdmin =
  async (
    email: string,
    password: string
  ) => {

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || typeof password !== "string" || password.length < 12) {
      throw Object.assign(new Error("Provide a valid email and a password of at least 12 characters"), { status: 400 });
    }
    email = email.trim().toLowerCase();

    const existingAdmin =
      await AdminModel.findOne({
        email,
      });

    if (existingAdmin) {
      throw new Error(
        "Admin already exists"
      );
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const admin =
      await AdminModel.create({
        email,
        password: hashedPassword,
      });

    return { _id: admin._id, email: admin.email };
  };

export const loginAdmin =
  async (
    email: string,
    password: string
  ) => {

    if (typeof email !== "string" || typeof password !== "string") {
      throw Object.assign(new Error("Invalid credentials"), { status: 401 });
    }
    email = email.trim().toLowerCase();

    const admin =
      await AdminModel.findOne({
        email,
      });

    if (!admin) {
      throw Object.assign(new Error("Invalid credentials"), { status: 401 });
    }

    const isMatch =
      await bcrypt.compare(
        password,
        admin.password
      );

    if (!isMatch) {
      throw Object.assign(new Error("Invalid credentials"), { status: 401 });
    }

    const token =
      jwt.sign(
        {
          adminId: admin._id,
        },
        process.env.JWT_SECRET as string,
        {
          expiresIn: "7d",
        }
      );

    return {
      token,
      admin: {
        _id: admin._id,
        email: admin.email,
      },
    };
  };
