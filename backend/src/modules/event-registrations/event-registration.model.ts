import mongoose, { Schema } from "mongoose";

export interface IEventRegistration {
  fullName: string;
  phoneNumber: string;
  email?: string;
  event: mongoose.Types.ObjectId;
  status: "pending" | "called" | "cancelled";
  createdAt?: Date;
}

const eventRegistrationSchema = new Schema<IEventRegistration>({
  fullName: { type: String, required: true, trim: true },
  phoneNumber: { type: String, required: true, trim: true },
  email: { type: String, trim: true },
  event: { type: Schema.Types.ObjectId, ref: "Event", required: true },
  status: { type: String, enum: ["pending", "called", "cancelled"], default: "pending", required: true },
}, { timestamps: true });

eventRegistrationSchema.index({ event: 1, phoneNumber: 1 }, { unique: true });

export const EventRegistrationModel = mongoose.model<IEventRegistration>("EventRegistration", eventRegistrationSchema);
