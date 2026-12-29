# Oxford Backend API

Backend REST API for Oxford / Santomeridia platform built with Node.js, Express 5, TypeScript, MongoDB, and Cloudinary.

---

## ⚡ Tech Stack

- **Runtime & Language**: Node.js & TypeScript
- **Framework**: Express.js (v5)
- **Database**: MongoDB (Mongoose)
- **Asset Storage**: Cloudinary (`cloudinary` + `multer`)
- **Authentication**: JWT & bcryptjs
- **Dev Tools**: Nodemon, ts-node

---

## 🚀 Quick Start

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/<dbname>
JWT_SECRET=your_jwt_secret

# Cloudinary asset storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLOUDINARY_UPLOAD_FOLDER=oxford
```

### 3. Run Scripts

```bash
# Development (with Nodemon hot-reload)
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start
```

---

## 📁 Project Structure

```text
oxford_backend/
├── src/
│   ├── config/         # Database & Cloudinary configuration
│   ├── middleware/     # Auth, upload, and error middlewares
│   ├── modules/        # Feature modules (controller, model, routes, services)
│   ├── utils/          # Shared utilities (e.g., asyncHandler)
│   ├── app.ts          # Express application setup
│   └── server.ts       # Server entry point & DB connection
├── nodemon.json        # Nodemon watcher configuration
├── package.json
└── tsconfig.json
```

---

## 📚 API Endpoints

Base URL: `http://localhost:5000`

`GET /health` returns `{ "status": "ok" }` while the application is responding. The GitHub Actions workflow in `.github/workflows/render-health.yml` requests the deployed endpoint every 10 minutes and can also be run manually. Scheduled workflows only run after this file is committed to the repository's default branch. GitHub may delay or skip scheduled runs, and keeping a Render free service active can consume its free instance hours.

### 🔐 Authentication (`/api/admin`)

| Method | Endpoint              | Type | Description                          |
| :----- | :-------------------- | :--- | :----------------------------------- |
| `POST` | `/api/admin/register` | JSON | Register admin (`email`, `password`) |
| `POST` | `/api/admin/login`    | JSON | Login admin (`email`, `password`)    |

Create the first admin once with `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) set in your shell, then run `npm run create-first-admin` against the intended `MONGO_URI`. Remove those temporary environment variables afterward. The command refuses to run if an admin already exists. Keep `JWT_SECRET` private and set it to a strong random value on Render.

After logging in, send `Authorization: Bearer <token>` for admin registration, content creation and edits, deletes, and the private contact, demo and enrollment lists. Public content listings and form submissions remain open. Login is limited to 10 attempts per IP per 15 minutes per running instance; a distributed rate-limit store is needed if multiple instances are used.

### 🖼️ Hero Section (`/api/hero`)

Image uploads are processed with Sharp before Cloudinary storage: images are auto-oriented, resized to fit within 2560 × 2560 pixels without enlarging, and encoded as WebP at quality 82. This applies to all image upload endpoints. Invalid or unsupported images return 400. Existing uploaded images are unchanged.

| Method   | Endpoint        | Type      | Description                                  |
| :------- | :-------------- | :-------- | :------------------------------------------- |
| `POST`   | `/api/hero`     | Multipart | Create banner (`image`, `title`, `subTitle`) |
| `GET`    | `/api/hero`     | —         | Get all hero slides                          |
| `PUT`    | `/api/hero/:id` | Multipart | Update hero slide (`image` optional, fields) |
| `DELETE` | `/api/hero/:id` | —         | Delete hero slide                            |

### 🎓 Courses (`/api/courses`)

| Method   | Endpoint                          | Type      | Description                                                                                    |
| :------- | :-------------------------------- | :-------- | :--------------------------------------------------------------------------------------------- |
| `POST`   | `/api/courses`                    | Multipart | Create course (`courseName`, `category`, `description`, `duration`, `mode`, `amount`; `image` optional) |
| `GET`    | `/api/courses`                    | —         | Get all courses                                                                                |
| `GET`    | `/api/courses/categories/all`     | —         | List all course categories                                                                     |
| `GET`    | `/api/courses/category/:category` | —         | Get courses by category                                                                        |
| `GET`    | `/api/courses/:id`                | —         | Get course by ID                                                                               |
| `PUT`    | `/api/courses/:id`                | Multipart | Update course (`image` optional, fields)                                                       |
| `DELETE` | `/api/courses/:id`                | —         | Delete course                                                                                  |

Courses can also store mode-specific prices in `onlineAmount` and `offlineAmount`. For a hybrid course, send both `online` and `offline` as `mode` values and include both amounts. To edit either price, send the relevant field in `PUT /api/courses/:id`; omitted fields retain their existing values. The existing `amount` field remains supported for courses using a single price. These fields are accepted on both create and update, in JSON or multipart form data.

Course GET responses include the stored `amount`, `onlineAmount`, and `offlineAmount` when present. For older courses, the saved `amount` is used as the fallback for each available mode. Explicit mode-specific prices take precedence. All price fields accept zero, including the multipart string `"0"`; the admin app uses zero for an undisclosed fee.

Set `hidePriceFromPublic` to `true` when creating or updating a course to hide all its price fields from the public course list, category, and detail responses. The default is `false`, including for existing courses. Public responses never expose the setting itself. Admins can retrieve prices and the setting using `GET /api/courses/admin/all` or `GET /api/courses/admin/:id` with an admin bearer token. Multipart values `"true"` and `"false"` are supported.

### Course fee enquiries (`/api/course-fee-enquiries`)

- `POST /api/course-fee-enquiries` is public and accepts JSON with required `fullName`, `phoneNumber`, and `course` (the course's MongoDB ID), plus optional `email`. It returns the created enquiry with status 201. An invalid request returns 400, an unknown course returns 404, and a repeated enquiry with the same phone number and course returns 409. Phone numbers are trimmed and otherwise matched exactly. A unique MongoDB index on `course` and `phoneNumber` enforces this rule.
- `GET /api/course-fee-enquiries` requires an admin bearer token and returns enquiries newest first, with `course` populated with the current course document and its price fields (including prices hidden from the public). Legacy `amount` values are used as mode-specific fallbacks. If a course was deleted, its populated value is `null`.
- `GET /api/course-fee-enquiries/export` requires an admin bearer token and downloads all matching enquiries as an Excel-compatible UTF-8 CSV, newest first. It accepts the same optional `status` and `course` filters as the list and ignores pagination. The export includes name, phone, email, course, status, and creation time in UTC.
- The list accepts `page` (default 1), `limit` (default 20, maximum 100), optional `status` (`pending`, `called`, or `cancelled`), and optional `course` (a course MongoDB ID). For example, `?page=2&limit=10&status=pending&course=507f1f77bcf86cd799439011`. The response includes `pagination: { page, limit, total, totalPages }`, with totals reflecting the filters. Older records with missing or null status are included in the pending filter. Invalid parameters return 400; a valid course ID with no matching enquiries returns an empty list.
- Every enquiry has a callback `status`: `pending` (default), `called`, or `cancelled`. Existing records without a status are returned as `pending`.
- `PATCH /api/course-fee-enquiries/:id/status` requires an admin bearer token and accepts JSON such as `{ "status": "called" }`. It returns the updated enquiry with its course populated; invalid input returns 400 and a missing enquiry returns 404.
- `DELETE /api/course-fee-enquiries/:id` requires an admin bearer token and deletes the enquiry. It returns 200 on success, 400 for an invalid ID, and 404 if the enquiry does not exist.

### Event registrations (`/api/event-registrations`)

- `POST /api/event-registrations` is public. Send `fullName`, `phoneNumber`, and `event` (a MongoDB event ID), with optional `email`. Returns 201 on success, 400 for invalid input, 404 for an unknown event, and 409 for a duplicate event and trimmed phone number. A unique index enforces the duplicate rule.
- `GET /api/event-registrations` requires an admin bearer token. It returns the populated event (or `null` if deleted), newest first, with `pagination: { page, limit, total, totalPages }`. Optional `page` and `limit` default to 1 and 20; the maximum limit is 100. Optional filters are `status` (`pending`, `called`, or `cancelled`) and `event` (a MongoDB event ID). For example, `?event=507f1f77bcf86cd799439011&status=pending`. Invalid filters return 400; a valid event ID with no matches returns an empty list.
- `GET /api/event-registrations/export` requires an admin bearer token and downloads all registrations matching the optional `status` and `event` filters as an Excel-compatible CSV, newest first.
- `PATCH /api/event-registrations/:id/status` requires an admin bearer token and accepts `{ "status": "called" }` (also `pending` or `cancelled`).
- `DELETE /api/event-registrations/:id` requires an admin bearer token. Status updates and deletion return 400 for an invalid ID and 404 for a missing registration.

### Admin dashboard

`GET /api/admin/dashboard/stats` requires an admin bearer token. It returns `data` containing total document counts for `courses`, `events`, `gallery`, `hero`, `news`, `instructors`, `contacts`, `demoRequests`, `enrollments`, `courseFeeEnquiries`, and `eventRegistrations`. Counts include all statuses.

Events have a `status` of `upcoming` (default) or `completed`. After the server connects to MongoDB, an in-process scheduler marks events completed at 6:00 AM Asia/Kolkata on their event date. It also catches up on startup for any dates whose cutoff was missed while the server was offline. Completed events are excluded from `/api/events/upcoming` but remain in the general events list. Date-only values are treated as India calendar dates; timestamps are converted to India time. Invalid or unsupported dates are skipped. The scheduler runs only while the server is running; after an outage, completion happens on restart.

### 📸 Gallery (`/api/gallery`)

| Method   | Endpoint           | Type      | Description                                       |
| :------- | :----------------- | :-------- | :------------------------------------------------ |
| `POST`   | `/api/gallery`     | Multipart | Upload image (`image`, `caption`)                 |
| `GET`    | `/api/gallery`     | —         | Get all gallery images                            |
| `GET`    | `/api/gallery/:id` | —         | Get image by ID                                   |
| `PUT`    | `/api/gallery/:id` | Multipart | Update gallery item (`image` optional, `caption`) |
| `DELETE` | `/api/gallery/:id` | —         | Delete image                                      |

### 📅 Events (`/api/events`)

| Method   | Endpoint          | Type      | Description                                                     |
| :------- | :---------------- | :-------- | :-------------------------------------------------------------- |
| `POST`   | `/api/events`     | Multipart | Create event (`image`, `title`, `date`, `venue`, `description`) |
| `GET`    | `/api/events`     | —         | Get all events                                                  |
| `GET`    | `/api/events/upcoming` | —   | Get upcoming events for the homepage popup and their total count |
| `GET`    | `/api/events/:id` | —         | Get event by ID                                                 |
| `PUT`    | `/api/events/:id` | Multipart | Update event (`image` optional, fields)                         |
| `DELETE` | `/api/events/:id` | —         | Delete event                                                    |

The upcoming endpoint returns `{ "success": true, "total": 0, "data": [] }`
when there are no upcoming events. `data` contains all matching events ordered by
event date, so the frontend can use `total` to control swipe navigation. Events
dated today or later in the `Asia/Kolkata` time zone are included. Supported
date values are `YYYY-MM-DD` and ISO 8601 timestamps with a time zone, such as
`2026-12-15T10:00:00+05:30`. Other or invalid date strings are excluded.

### 📩 Contact & Reviews (`/api/contact-management`)

| Method   | Endpoint                                  | Type | Description                                 |
| :------- | :---------------------------------------- | :--- | :------------------------------------------ |
| `POST`   | `/api/contact-management/submit`          | JSON | Submit inquiry or review (see fields below) |
| `GET`    | `/api/contact-management`                 | —    | Get all contact inquiries                   |
| `GET`    | `/api/contact-management/reviews-summary` | —    | Get review counts and rating average        |
| `DELETE` | `/api/contact-management/:id`             | —    | Delete inquiry                              |

> **Submit Body Fields**: `first_name`, `last_name`, `email`, `telephone`, `submission_type` (`contact`, `suggestion`, `review`, or `complaint`), `subject`, `description`, `rating` (1–5)

### 📰 News & Blogs (`/api/news`)

| Method   | Endpoint                       | Type      | Description                                                             |
| :------- | :----------------------------- | :-------- | :---------------------------------------------------------------------- |
| `POST`   | `/api/news`                    | Multipart | Create post (`image`, `title`, `category`, `date`, `content`, `source`) |
| `GET`    | `/api/news`                    | —         | Get all news and blog posts                                             |
| `GET`    | `/api/news/category/:category` | —         | Filter by category (`news` or `blog`)                                   |
| `GET`    | `/api/news/:id`                | —         | Get single article by ID                                                |
| `PUT`    | `/api/news/:id`                | Multipart | Update article (`image` optional, fields)                               |
| `DELETE` | `/api/news/:id`                | —         | Delete article                                                          |

### 🎯 Demo Classes (`/api/demo`)

| Method | Endpoint    | Type | Description                                              |
| :----- | :---------- | :--- | :------------------------------------------------------- |
| `POST` | `/api/demo` | JSON | Book demo (`fullName`, `email`, `phoneNumber`, `course`) |
| `GET`  | `/api/demo` | —    | Get all demo bookings                                    |

### 👨‍🏫 Instructors (`/api/instructors`)

| Method   | Endpoint               | Type      | Description                                                   |
| :------- | :--------------------- | :-------- | :------------------------------------------------------------ |
| `POST`   | `/api/instructors`     | Multipart | Add instructor (`photo`, `name`, `section`, `bio`, `contact`) |
| `GET`    | `/api/instructors`     | —         | Get all instructors                                           |
| `GET`    | `/api/instructors/:id` | —         | Get instructor by ID                                          |
| `PUT`    | `/api/instructors/:id` | Multipart | Update instructor (`photo` optional, fields)                  |
| `DELETE` | `/api/instructors/:id` | —         | Delete instructor                                             |

### 📝 Enrollments (`/api/enroll`)

| Method   | Endpoint          | Type | Description                                                   |
| :------- | :---------------- | :--- | :------------------------------------------------------------ |
| `POST`   | `/api/enroll`     | JSON | Enroll student (`fullName`, `email`, `phoneNumber`, `course`) |
| `GET`    | `/api/enroll`     | —    | Get all enrollments                                           |
| `DELETE` | `/api/enroll/:id` | —    | Delete enrollment                                             |
