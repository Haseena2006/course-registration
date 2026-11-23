# CourseHub – Course Discovery & Registration Platform

CourseHub is a full-stack course discovery, registration and learning portal. The interface has been redesigned around the supplied Canva reference: a deep-navy learning sidebar, soft lavender accents, a clean white workspace, course cards and a student-focused dashboard.

## Technology

- Frontend: React 18, Vite, React Router, Lucide React
- Backend: Java 17+, Spring Boot 3, Spring Security, JWT, Spring Data JPA
- Database: H2 for quick local setup; PostgreSQL/Neon supported through environment variables

## What is included

- Public course discovery homepage with search, category browsing, course cards and platform statistics
- Course catalogue with backend search, category/level/duration filters, sorting and pagination
- Course detail pages and curriculum preview
- Student registration and login
- Staff/Admin login and protected management portal
- Student dashboard, bookings, saved courses, profile and learning progress
- Admin course, student, booking and review management
- Reviews and course ratings based on real submitted reviews
- 100 canonical courses: 20 categories × 5 courses, seeded without overwriting existing records
- Starter curriculum for each seeded course: 3 modules × 3 lessons
- JWT authentication, BCrypt passwords and role-based API protection

The homepage displays real API-backed catalogue records and platform metrics. It does not fabricate student counts, ratings, reviews or learning progress. If the backend is unavailable, the UI displays a connection error rather than pretending data loaded.

## Requirements

- Java 17 or newer
- Maven 3.8+
- Node.js 18+ and npm

## Quick local setup (H2 – no PostgreSQL installation required)

### 1. Start the backend

Open PowerShell in the project root:

```powershell
cd backend
mvn spring-boot:run
```

The backend uses a local file-based H2 database at `backend/data/coursehub`. On first startup it creates the database schema, creates the local demo admin if it does not exist, and inserts any missing canonical course records and starter curriculum.

Backend URL: `http://localhost:8080`

H2 console: `http://localhost:8080/h2-console`

For the H2 console use JDBC URL `jdbc:h2:file:./data/coursehub`, username `sa`, and an empty password. The H2 console is intended for local development only.

### 2. Start the frontend

Open a second PowerShell terminal in the project root:

```powershell
cd course-frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 3. Demo admin login

- Staff login page: `http://localhost:5173/staff/login`
- Email: `admin@coursehub.local`
- Password: `CourseHub@2026`

This is a local development account only. Change it before any deployment. Create student accounts through the Register page.

## Use PostgreSQL / Neon instead of H2

Set these environment variables before starting the backend, or copy `backend/.env.example` to `backend/.env` and fill in the values:

```properties
DB_URL=jdbc:postgresql://YOUR_HOST/YOUR_DATABASE?sslmode=require
DB_USERNAME=YOUR_USERNAME
DB_PASSWORD=YOUR_PASSWORD
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
ADMIN_EMAIL=your-admin-email
ADMIN_PASSWORD=your-strong-admin-password
ADMIN_NAME=CourseHub Administrator
SEED_CATALOG_COURSES=true
```

When using PostgreSQL, the JDBC URL selects the PostgreSQL driver automatically. Never commit `.env` or expose database credentials/JWT secrets.

## Build and test

Frontend:

```powershell
cd course-frontend
npm install
npm run lint
npm run build
```

Backend:

```powershell
cd backend
mvn test
```

## Important scope notes

- CourseHub stores external lesson video URLs and tracks lesson completion; it does not host video files.
- Payments, email verification, and direct file uploads are not implemented.
- The current authorization model has STUDENT and ADMIN roles. Staff access is provisioned as ADMIN; a separate REGISTRAR role is not currently implemented.
- Course thumbnails use external image URLs from the seeded catalogue; internet access is required for those remote images.

## Project structure

```text
backend/          Spring Boot application, REST APIs, security, entities, services and tests
course-frontend/  React application, routes, components, API clients and responsive styles
```
