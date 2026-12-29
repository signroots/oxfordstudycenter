import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { protectAdmin } from "../../middleware/auth.middleware";
import asyncHandler from "../../utils/asyncHandler";
import { CourseModel } from "../courses/course.model";
import { ICourse } from "../courses/course.types";
import { formatCoursePrices } from "../courses/course.service";
import { CourseFeeEnquiryModel } from "./course-fee-enquiry.model";

const router = Router();
const enquiryInput = z.object({
  fullName: z.string().trim().min(1),
  phoneNumber: z.string().trim().min(1),
  email: z.union([z.string().trim().email(), z.literal("")]).optional(),
  course: z.string().regex(/^[0-9a-fA-F]{24}$/),
});

const statusFilter = (status?: "pending" | "called" | "cancelled") => status === "pending"
  ? { $or: [{ status: "pending" as const }, { status: { $exists: false } }, { status: { $type: "null" as const } }] }
  : status ? { status } : {};
const enquiryFilters = z.object({
  status: z.enum(["pending", "called", "cancelled"]).optional(),
  course: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
});
const buildFilter = ({ status, course }: z.infer<typeof enquiryFilters>) => ({
  ...statusFilter(status),
  ...(course ? { course } : {}),
});

// Quote every field and neutralize spreadsheet formulas in user-supplied values.
const csvCell = (value: unknown) => {
  let text = value == null ? "" : String(value);
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

router.post("/", asyncHandler(async (req: Request, res: Response) => {
  const parsed = enquiryInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Provide a name, phone number, valid course ID, and an optional valid email." });
  }
  const { fullName, phoneNumber, email, course } = parsed.data;
  if (!await CourseModel.exists({ _id: course })) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }
  if (await CourseFeeEnquiryModel.exists({ course, phoneNumber })) {
    return res.status(409).json({ success: false, message: "An enquiry for this course and phone number already exists." });
  }
  try {
    const enquiry = await CourseFeeEnquiryModel.create({
      fullName,
      phoneNumber,
      ...(email ? { email } : {}),
      course: new mongoose.Types.ObjectId(course),
    });
    return res.status(201).json({ success: true, data: enquiry });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return res.status(409).json({ success: false, message: "An enquiry for this course and phone number already exists." });
    }
    throw error;
  }
}));

router.get("/", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const query = enquiryFilters.extend({
    page: z.string().regex(/^[1-9]\d*$/).optional(),
    limit: z.string().regex(/^[1-9]\d*$/).optional(),
  }).safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ success: false, message: "Invalid pagination, status, or course filter." });
  }
  const page = Number(query.data.page ?? 1);
  const limit = Number(query.data.limit ?? 20);
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) || limit > 100 || !Number.isSafeInteger(skip)) {
    return res.status(400).json({ success: false, message: "Page must be a positive integer and limit must be between 1 and 100." });
  }
  const filter = buildFilter(query.data);
  const [enquiries, total] = await Promise.all([
    CourseFeeEnquiryModel.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .populate<{ course: ICourse | null }>("course")
    .lean(),
    CourseFeeEnquiryModel.countDocuments(filter),
  ]);
  return res.status(200).json({ success: true, data: enquiries.map(enquiry => ({
    ...enquiry,
    status: enquiry.status ?? "pending",
    course: enquiry.course ? formatCoursePrices(enquiry.course) : null,
  })), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.get("/export", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const query = enquiryFilters.safeParse(req.query);
  if (!query.success) {
    return res.status(400).json({ success: false, message: "Invalid status or course filter." });
  }
  const enquiries = await CourseFeeEnquiryModel.find(buildFilter(query.data))
    .sort({ createdAt: -1, _id: -1 })
    .populate<{ course: ICourse | null }>("course")
    .lean();
  const rows = enquiries.map(enquiry => [
    enquiry.fullName, enquiry.phoneNumber, enquiry.email, enquiry.course?.courseName,
    enquiry.status ?? "pending", enquiry.createdAt?.toISOString(),
  ].map(csvCell).join(","));
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="course-enquiries.csv"');
  return res.send("\uFEFF" + ["Name,Phone,Email,Course,Status,Created At (UTC)", ...rows].join("\r\n"));
}));

router.patch("/:id/status", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
  }
  const parsed = z.object({ status: z.enum(["pending", "called", "cancelled"]) }).safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: "Status must be pending, called, or cancelled." });
  }
  const enquiry = await CourseFeeEnquiryModel.findByIdAndUpdate(
    id, { status: parsed.data.status }, { new: true, runValidators: true },
  ).populate("course");
  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Enquiry not found" });
  }
  return res.status(200).json({ success: true, data: enquiry });
}));

router.delete("/:id", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return res.status(400).json({ success: false, message: "Invalid enquiry ID" });
  }
  const enquiry = await CourseFeeEnquiryModel.findByIdAndDelete(id);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: "Enquiry not found" });
  }
  return res.status(200).json({ success: true, message: "Enquiry deleted successfully" });
}));

export default router;
