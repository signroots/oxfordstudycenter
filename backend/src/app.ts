import express from "express";
import cors from "cors";
import errorMiddleware from "./middleware/error.middleware";
import heroRoutes from "./modules/hero/hero.routes";
import courseRoutes from "./modules/courses/course.routes";
import galleryRoutes from "./modules/gallery/gallery.routes";
import eventRoutes from "./modules/event/event.routes";
import contactRoutes from "./modules/contact/contact.routes";
import adminRoutes from "./modules/auth/auth.routes";
import dashboardRoutes from "./modules/auth/dashboard.routes";
import newsRoutes from "./modules/news/news.routes";
import demoRoutes from "./modules/demo/demo.routes";
import instructorRoutes from "./modules/instructor/instructor.routes";
import enrollRoutes from "./modules/enroll/enroll.routes";
import courseFeeEnquiryRoutes from "./modules/course-fee-enquiries/course-fee-enquiry.routes";
import eventRegistrationRoutes from "./modules/event-registrations/event-registration.routes";
import { protectAdmin } from "./middleware/auth.middleware";
import { rateLimit } from "express-rate-limit";

const app = express();
if (process.env.RENDER) app.set("trust proxy", 1);

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(
  "/api/admin/login",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many login attempts. Try again later.",
    },
  }),
);

// Protect management operations before routes process uploads or request data.
app.use(
  [
    "/api/hero",
    "/api/courses",
    "/api/gallery",
    "/api/events",
    "/api/news",
    "/api/instructors",
  ],
  (req, res, next) =>
    ["GET", "HEAD", "OPTIONS"].includes(req.method)
      ? next()
      : protectAdmin(req, res, next),
);
app.use("/api/admin/register", protectAdmin);
app.use(["/api/demo", "/api/enroll"], (req, res, next) =>
  ["GET", "HEAD", "DELETE"].includes(req.method)
    ? protectAdmin(req, res, next)
    : next(),
);
app.use("/api/contact-management", (req, res, next) => {
  const isContactList =
    ["GET", "HEAD"].includes(req.method) && /^\/?$/.test(req.path);
  return isContactList || req.method === "DELETE"
    ? protectAdmin(req, res, next)
    : next();
});

app.use("/api/admin", adminRoutes);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/hero", heroRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/contact-management", contactRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/demo", demoRoutes);
app.use("/api/instructors", instructorRoutes);
app.use("/api/enroll", enrollRoutes);
app.use("/api/course-fee-enquiries", courseFeeEnquiryRoutes);
app.use("/api/event-registrations", eventRegistrationRoutes);
app.use(errorMiddleware);
export default app;
