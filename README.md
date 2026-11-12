# Oxford Backend API (Santomeridia)

Backend REST API for the Oxford / Santomeridia platform built with Node.js, Express 5, TypeScript, MongoDB, and AWS S3.

---

## 🛠 Tech Stack

- **Runtime & Language**: Node.js, TypeScript
- **Framework**: Express.js 5.x
- **Database**: MongoDB via Mongoose
- **File Storage**: AWS S3 via `@aws-sdk/client-s3` and `multer-s3`
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **Development Tooling**: Nodemon, ts-node

---

## 📁 Project Structure

```text
oxford_backend/
├── src/
│   ├── config/             # DB & AWS S3 configuration
│   ├── middleware/         # Auth, error handling, upload, and validation middlewares
│   ├── modules/            # Feature modules (controller, model, routes, services, types)
│   │   ├── auth/           # Admin authentication & JWT
│   │   ├── contact/        # Contact inquiries & reviews
│   │   ├── courses/        # Course catalog & categories
│   │   ├── demo/           # Demo class bookings
│   │   ├── enroll/         # Student enrollments
│   │   ├── event/          # Events management
│   │   ├── gallery/        # Image gallery
│   │   ├── hero/           # Hero section banners
│   │   ├── instructor/     # Instructor profiles
│   │   └── news/           # News & blog posts
│   ├── utils/              # Utility functions (e.g. asyncHandler)
│   ├── app.ts              # Express application setup & route mounting
│   └── server.ts           # Server bootstrap & database connection
├── dist/                   # Compiled JavaScript output
├── nodemon.json            # Nodemon live reload configuration
├── package.json
└── tsconfig.json
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root directory with the following variables:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/<dbname>
JWT_SECRET=your_jwt_secret_key

# AWS S3 Storage
AWS_REGION=your_aws_region
AWS_ACCESS_KEY=your_aws_access_key
AWS_SECRET_KEY=your_aws_secret_key
AWS_BUCKET=your_s3_bucket_name
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server (with Nodemon)
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

### 4. Run Production Build
```bash
npm start
```

---

## 📡 API Reference

Base URL: `http://localhost:5000`

### 1. Admin & Authentication (`/api/admin`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/register` | `application/json` | `{ "email": "...", "password": "..." }` | Register new admin |
| `POST` | `/api/admin/login` | `application/json` | `{ "email": "...", "password": "..." }` | Admin login & token generation |

### 2. Hero Section (`/api/hero`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/hero` | `multipart/form-data` | `image` (file), `title`, `subTitle` | Add hero banner |
| `GET` | `/api/hero` | — | None | Get all hero banners |
| `PUT` | `/api/hero/:id` | `multipart/form-data` | `image` (optional file), `title`, `subTitle` | Update hero banner |
| `DELETE` | `/api/hero/:id` | — | `id` (URL param) | Delete hero banner |

### 3. Courses (`/api/courses`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/courses` | `multipart/form-data` | `image` (file), `courseName`, `category`, `description`, `duration`, `mode`, `amount` | Create course |
| `GET` | `/api/courses` | — | None | Get all courses |
| `GET` | `/api/courses/categories/all` | — | None | List distinct categories |
| `GET` | `/api/courses/category/:category`| — | `category` (URL param) | Get courses by category |
| `GET` | `/api/courses/:id` | — | `id` (URL param) | Get single course |
| `PUT` | `/api/courses/:id` | `multipart/form-data` | `image` (optional file), course fields | Update course |
| `DELETE` | `/api/courses/:id` | — | `id` (URL param) | Delete course |

### 4. Gallery (`/api/gallery`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/gallery` | `multipart/form-data` | `image` (file), `caption` | Upload image to gallery |
| `GET` | `/api/gallery` | — | None | Get all gallery images |
| `GET` | `/api/gallery/:id` | — | `id` (URL param) | Get single gallery item |
| `PUT` | `/api/gallery/:id` | `multipart/form-data` | `image` (optional file), `caption` | Update gallery item |
| `DELETE` | `/api/gallery/:id` | — | `id` (URL param) | Delete gallery item |

### 5. Events (`/api/events`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/events` | `multipart/form-data` | `image` (file), `title`, `date`, `venue`, `description` | Create event |
| `GET` | `/api/events` | — | None | Get all events |
| `GET` | `/api/events/:id` | — | `id` (URL param) | Get single event |
| `PUT` | `/api/events/:id` | `multipart/form-data` | `image` (optional file), event fields | Update event |
| `DELETE` | `/api/events/:id` | — | `id` (URL param) | Delete event |

### 6. Contact Management & Reviews (`/api/contact-management`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/contact-management/submit` | `application/json` | `{ "first_name": "...", "last_name": "...", "email": "...", "telephone": "...", "submission_type": "contact|suggestion|review|complaint", "subject": "...", "description": "...", "rating": 5 }` | Submit contact/review form |
| `GET` | `/api/contact-management` | — | None | Get all contact inquiries |
| `GET` | `/api/contact-management/reviews-summary` | — | None | Aggregate ratings & review stats |
| `DELETE` | `/api/contact-management/:id` | — | `id` (URL param) | Delete contact entry |

### 7. News & Blogs (`/api/news`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/news` | `multipart/form-data` | `image` (file), `title`, `category` (`news`\|`blog`), `date`, `content`, `source` | Create article |
| `GET` | `/api/news` | — | None | Get all news/blogs |
| `GET` | `/api/news/category/:category` | — | `category` (URL param) | Filter by category |
| `GET` | `/api/news/:id` | — | `id` (URL param) | Get single article |
| `PUT` | `/api/news/:id` | `multipart/form-data` | `image` (optional file), article fields | Update article |
| `DELETE` | `/api/news/:id` | — | `id` (URL param) | Delete article |

### 8. Demo Bookings (`/api/demo`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/demo` | `application/json` | `{ "fullName": "...", "email": "...", "phoneNumber": "...", "course": "..." }` | Submit demo booking request |
| `GET` | `/api/demo` | — | None | Get all demo bookings |

### 9. Instructors (`/api/instructors`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/instructors` | `multipart/form-data` | `photo` (file), `name`, `section`, `bio`, `contact` | Add an instructor |
| `GET` | `/api/instructors` | — | None | Get all instructors |
| `GET` | `/api/instructors/:id` | — | `id` (URL param) | Get instructor by ID |
| `PUT` | `/api/instructors/:id` | `multipart/form-data` | `photo` (optional file), instructor fields | Update instructor |
| `DELETE` | `/api/instructors/:id` | — | `id` (URL param) | Delete instructor |

### 10. Enrollments (`/api/enroll`)
| Method | Endpoint | Content-Type | Body / Parameters | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/enroll` | `application/json` | `{ "fullName": "...", "email": "...", "phoneNumber": "...", "course": "..." }` | Submit student enrollment |
| `GET` | `/api/enroll` | — | None | Get all enrollments |
| `DELETE` | `/api/enroll/:id` | — | `id` (URL param) | Delete enrollment entry |
#   o x f o r d - b a c k e n d  
 