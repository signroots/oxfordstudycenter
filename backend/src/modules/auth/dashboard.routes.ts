import { Router, Request, Response } from "express";
import { protectAdmin } from "../../middleware/auth.middleware";
import asyncHandler from "../../utils/asyncHandler";
import { CourseModel } from "../courses/course.model";
import { EventModel } from "../event/event.model";
import { GalleryModel } from "../gallery/gallery.model";
import { HeroModel } from "../hero/hero.model";
import { NewsModel } from "../news/news.model";
import { InstructorModel } from "../instructor/instructor.model";
import { ContactModel } from "../contact/contact.model";
import { DemoModel } from "../demo/demo.model";
import { EnrollModel } from "../enroll/enroll.model";
import { CourseFeeEnquiryModel } from "../course-fee-enquiries/course-fee-enquiry.model";
import { EventRegistrationModel } from "../event-registrations/event-registration.model";

const router = Router();

router.get("/stats", protectAdmin, asyncHandler(async (_req: Request, res: Response) => {
  const [courses, events, gallery, hero, news, instructors, contacts, demoRequests, enrollments, courseFeeEnquiries, eventRegistrations] = await Promise.all([
    CourseModel.countDocuments(),
    EventModel.countDocuments(),
    GalleryModel.countDocuments(),
    HeroModel.countDocuments(),
    NewsModel.countDocuments(),
    InstructorModel.countDocuments(),
    ContactModel.countDocuments(),
    DemoModel.countDocuments(),
    EnrollModel.countDocuments(),
    CourseFeeEnquiryModel.countDocuments(),
    EventRegistrationModel.countDocuments(),
  ]);
  return res.status(200).json({ success: true, data: { courses, events, gallery, hero, news, instructors, contacts, demoRequests, enrollments, courseFeeEnquiries, eventRegistrations } });
}));

export default router;
