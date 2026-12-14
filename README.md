# PlaceHub: Student Placement Management System

A MERN stack application that lets a college placement cell manage campus drives end to end.
Students apply to jobs they are eligible for, companies post drives and shortlist candidates,
and the admin tracks placement numbers department by department.

## Features

**Student**
- Register and log in, edit profile (CGPA, backlogs, department, skills)
- Upload resume (PDF / Word, max 2 MB)
- Browse job openings with automatic eligibility checking and the reason when not eligible
- Apply once per job, track status: applied, shortlisted, selected, rejected

**Company**
- Register (admin approval required before posting)
- Create, edit, close and delete job postings with CGPA, backlog and department criteria
- View applicants with resume links and update their status

**Admin (placement cell)**
- Dashboard: total students, placed, placement rate, active jobs
- Upcoming deadlines, top recruiters, departments below the 75% target
- Analytics tab with charts (department, status, package ranges, monthly trend)
- Manage students, companies (approve / revoke / add) and jobs, review all applications
- Export reports as CSV

## Tech stack

| Layer    | Tools                                                       |
|----------|-------------------------------------------------------------|
| Frontend | React 18, Vite, React Router, Axios, Recharts, Lucide icons |
| Backend  | Node.js, Express, Mongoose, JWT, bcryptjs, Multer           |
| Database | MongoDB Atlas                                               |

## Project structure

```
placement-system/
├── backend/
│   ├── config/         database connection
│   ├── controllers/    request handling and business logic
│   ├── middleware/     JWT auth, role check, file upload, errors
│   ├── models/         User, Student, Company, Job, Application
│   ├── routes/         API route definitions
│   ├── utils/          eligibility rules, token helper
│   ├── seed.js         demo data script
│   └── server.js
└── frontend/
    └── src/
        ├── components/ layout, modal, stat cards, forms
        ├── context/    auth state
        └── pages/      student, admin, company screens
```

## Database relationships

```
User 1---1 Student
User 1---1 Company
Company 1---* Job
Student *---* Job   (through Application, unique on student + job)
```

## Getting started

### 1. MongoDB Atlas
Create a free cluster, add a database user, allow your IP under Network Access and copy the connection string.

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env      # then fill in MONGO_URI and JWT_SECRET
npm run seed              # optional: loads demo data
npm run dev               # http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

The Vite dev server proxies `/api` and `/uploads` to the backend, so no extra config is needed locally.

## Demo logins (after `npm run seed`)

| Role    | Email                       | Password    |
|---------|-----------------------------|-------------|
| Admin   | admin@placement.com         | admin123    |
| Company | hr@tcs.com                  | password123 |
| Student | aarav.sharma0@college.edu   | password123 |

## API overview

| Method | Endpoint                         | Access           |
|--------|----------------------------------|------------------|
| POST   | /api/auth/register               | public           |
| POST   | /api/auth/login                  | public           |
| GET    | /api/auth/me                     | logged in        |
| GET/PUT| /api/students/me                 | student          |
| POST   | /api/students/resume             | student          |
| GET    | /api/students                    | admin            |
| GET/POST | /api/companies                 | admin            |
| PATCH  | /api/companies/:id/approve       | admin            |
| GET    | /api/jobs                        | all (role aware) |
| POST   | /api/jobs                        | admin, company   |
| PUT/DELETE | /api/jobs/:id                | admin, company (owner) |
| POST   | /api/jobs/:id/apply              | student          |
| GET    | /api/applications/me             | student          |
| GET    | /api/applications/job/:jobId     | admin, company   |
| PATCH  | /api/applications/:id/status     | admin, company   |
| GET    | /api/admin/stats                 | admin            |
| GET    | /api/admin/analytics             | admin            |

## Eligibility rules

A student can apply only when all of these hold (see `backend/utils/eligibility.js`):

1. The job is open and the deadline has not passed
2. CGPA is at least the job's minimum
3. Backlogs are not more than the job allows
4. Department is in the job's allowed list (empty list means every department)
5. The student is not already placed

## Deployment notes

- Backend: Render / Railway. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
- Frontend: Vercel / Netlify. Set `VITE_API_URL` and `VITE_FILE_URL` to the backend URL.
- Resumes are stored on the server disk. For production use a persistent volume or move uploads to S3 / Cloudinary.
