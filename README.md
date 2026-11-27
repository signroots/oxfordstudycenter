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
