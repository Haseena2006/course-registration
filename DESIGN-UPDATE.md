# CourseHub visual refresh

This update keeps the existing authentication, enrollment, booking, curriculum, lesson completion, progress, wishlist, reviews, and staff workflows intact while refreshing the frontend presentation.

## What changed
- Added a consistent Inter typography scale and shared purple/navy/lavender design tokens.
- Increased readability across the landing page, catalogue, course details, student/staff portals, and lesson reader.
- Added matching local SVG thumbnail paths (`/course-thumbnails/ch-001.svg` through `ch-100.svg`) for the 100 seeded catalogue courses.
- Course cards and course details now use a code-based thumbnail fallback when `thumbnailUrl` is missing, and a shared fallback image when an image fails to load.
- Changed the landing sidebar's misleading `Dashboard` home link to `Home`; the actual Dashboard link opens `/dashboard` (or the staff dashboard) only when selected.
- Changed H2 from test-only to runtime scope because the default local H2 datasource is used when the backend starts outside tests.

## Run
Backend:
```powershell
cd .\backend
mvn spring-boot:run
```

Frontend (new terminal):
```powershell
cd .\course-frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
