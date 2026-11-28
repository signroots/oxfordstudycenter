import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { protectAdmin } from "../../middleware/auth.middleware";
import asyncHandler from "../../utils/asyncHandler";
import { EventModel } from "../event/event.model";
import { IEvent } from "../event/event.types";
import { EventRegistrationModel } from "./event-registration.model";

const router = Router();
const statusSchema = z.enum(["pending", "called", "cancelled"]);
const statusFilter = (status?: z.infer<typeof statusSchema>) => status === "pending"
  ? { $or: [{ status: "pending" as const }, { status: { $exists: false } }, { status: { $type: "null" as const } }] }
  : status ? { status } : {};
const registrationFilters = z.object({
  status: statusSchema.optional(),
  event: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
});
const buildFilter = ({ status, event }: z.infer<typeof registrationFilters>) => ({
  ...statusFilter(status),
  ...(event ? { event } : {}),
});
const csvCell = (value: unknown) => {
  let text = value == null ? "" : String(value);
  if (/^[\s\u0000-\u001f]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

router.post("/", asyncHandler(async (req: Request, res: Response) => {
  const parsed = z.object({
    fullName: z.string().trim().min(1),
    phoneNumber: z.string().trim().min(1),
    email: z.union([z.string().trim().email(), z.literal("")]).optional(),
    event: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Provide a name, phone number, valid event ID, and an optional valid email." });
  const { fullName, phoneNumber, email, event } = parsed.data;
  if (!await EventModel.exists({ _id: event })) return res.status(404).json({ success: false, message: "Event not found" });
  if (await EventRegistrationModel.exists({ event, phoneNumber })) return res.status(409).json({ success: false, message: "A registration for this event and phone number already exists." });
  try {
    const registration = await EventRegistrationModel.create({ fullName, phoneNumber, ...(email ? { email } : {}), event: new mongoose.Types.ObjectId(event) });
    return res.status(201).json({ success: true, data: registration });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      return res.status(409).json({ success: false, message: "A registration for this event and phone number already exists." });
    }
    throw error;
  }
}));

router.get("/", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const query = registrationFilters.extend({
    page: z.string().regex(/^[1-9]\d*$/).optional(),
    limit: z.string().regex(/^[1-9]\d*$/).optional(),
  }).safeParse(req.query);
  if (!query.success) return res.status(400).json({ success: false, message: "Invalid pagination, status, or event filter." });
  const page = Number(query.data.page ?? 1);
  const limit = Number(query.data.limit ?? 20);
  const skip = (page - 1) * limit;
  if (!Number.isSafeInteger(page) || !Number.isSafeInteger(limit) || limit > 100 || !Number.isSafeInteger(skip)) {
    return res.status(400).json({ success: false, message: "Page must be a positive integer and limit must be between 1 and 100." });
  }
  const filter = buildFilter(query.data);
  const [registrations, total] = await Promise.all([
    EventRegistrationModel.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).populate<{ event: IEvent | null }>("event").lean(),
    EventRegistrationModel.countDocuments(filter),
  ]);
  return res.status(200).json({ success: true, data: registrations.map(registration => ({ ...registration, status: registration.status ?? "pending" })), pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
}));

router.get("/export", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const query = registrationFilters.safeParse(req.query);
  if (!query.success) return res.status(400).json({ success: false, message: "Invalid status or event filter." });
  const registrations = await EventRegistrationModel.find(buildFilter(query.data)).sort({ createdAt: -1, _id: -1 }).populate<{ event: IEvent | null }>("event").lean();
  const rows = registrations.map(registration => [registration.fullName, registration.phoneNumber, registration.email, registration.event?.title, registration.status ?? "pending", registration.createdAt?.toISOString()].map(csvCell).join(","));
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="event-registrations.csv"');
  return res.send("\uFEFF" + ["Name,Phone,Email,Event,Status,Created At (UTC)", ...rows].join("\r\n"));
}));

router.patch("/:id/status", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!/^[0-9a-fA-F]{24}$/.test(id)) return res.status(400).json({ success: false, message: "Invalid registration ID" });
  const parsed = z.object({ status: statusSchema }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Status must be pending, called, or cancelled." });
  const registration = await EventRegistrationModel.findByIdAndUpdate(id, { status: parsed.data.status }, { new: true, runValidators: true }).populate("event");
  if (!registration) return res.status(404).json({ success: false, message: "Registration not found" });
  return res.status(200).json({ success: true, data: registration });
}));

router.delete("/:id", protectAdmin, asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  if (!/^[0-9a-fA-F]{24}$/.test(id)) return res.status(400).json({ success: false, message: "Invalid registration ID" });
  const registration = await EventRegistrationModel.findByIdAndDelete(id);
  if (!registration) return res.status(404).json({ success: false, message: "Registration not found" });
  return res.status(200).json({ success: true, message: "Registration deleted successfully" });
}));

export default router;
