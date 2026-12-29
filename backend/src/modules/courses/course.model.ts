// src/modules/course/course.model.ts

import mongoose, { Schema, Document } from "mongoose";
import { ICourse } from "./course.types";

export interface CourseDocument extends ICourse, Document {}

const courseSchema = new Schema<CourseDocument>(
  {
    courseName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    duration: {
      type: String,
      required: true,
    },

    mode: [
      {
        type: String,
        enum: ["online", "offline"],
      },
    ],
    amount: {
      type: Number,
      required: function (this: CourseDocument) {
        return this.onlineAmount == null && this.offlineAmount == null;
      },
    },
    onlineAmount: { type: Number },
    offlineAmount: { type: Number },
    hidePriceFromPublic: { type: Boolean, default: false },

    image: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
);

export const CourseModel = mongoose.model<CourseDocument>(
  "Course",
  courseSchema,
);
