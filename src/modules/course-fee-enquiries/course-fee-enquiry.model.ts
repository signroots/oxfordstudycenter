import mongoose, { Schema } from "mongoose";

export interface ICourseFeeEnquiry {
  fullName: string;
  phoneNumber: string;
  email?: string;
  course: mongoose.Types.ObjectId;
  status: "pending" | "called" | "cancelled";
  createdAt?: Date;
}

const courseFeeEnquirySchema = new Schema<ICourseFeeEnquiry>(
  {
    fullName: { type: String, required: true, trim: true },
    phoneNumber: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    status: { type: String, enum: ["pending", "called", "cancelled"], default: "pending", required: true },
  },
  { timestamps: true },
);

courseFeeEnquirySchema.index({ course: 1, phoneNumber: 1 }, { unique: true });

export const CourseFeeEnquiryModel = mongoose.model<ICourseFeeEnquiry>(
  "CourseFeeEnquiry",
  courseFeeEnquirySchema,
);
