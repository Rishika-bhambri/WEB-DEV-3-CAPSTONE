# LearnSphere — Smart Learning Management System

A MERN-stack capstone project built with React, Node.js, Express and MongoDB.

## Features
- Student and admin registration/login using JWT and bcrypt
- Role-based access control
- Course create, read, update and delete (admin)
- Course search/category filter and student enrollment
- Learning resources (URLs)
- Assignment creation, student submissions and admin grading
- Student progress dashboard
- Course announcements
- Responsive interface and API-side validation

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- Git

## Run locally

### 1. Backend
```bash
cd backend
cp .env.example .env
```
Edit `.env` and set `MONGO_URI` and `JWT_SECRET`.

```bash
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

### 3. Create an admin
Register a user in the app with the email you want to use as admin. By default, new users are students.
For local development only, set `ADMIN_EMAIL` in backend `.env` to that email, restart the backend, and log in again. The matching account receives the Admin role.

## API overview
- `POST /api/auth/register` — register
- `POST /api/auth/login` — login
- `GET /api/auth/me` — current user
- `GET/POST /api/courses` — list/create courses
- `GET/PUT/DELETE /api/courses/:id` — course details/update/delete
- `POST /api/courses/:id/enroll` — enroll
- `GET/POST /api/assignments` — list/create assignments
- `POST /api/assignments/:id/submit` — submit assignment
- `PATCH /api/assignments/:id/grade/:submissionId` — grade submission
- `GET/POST /api/announcements` — list/create announcements
- `GET /api/dashboard` — role-aware dashboard summary

## GitHub
Create a repository named `LearnSphere`, then:
```bash
git init
git add .
git commit -m "Build LearnSphere LMS capstone"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## Deployment
- Deploy `backend` as a Node web service (e.g. Render); set `MONGO_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `CLIENT_URL`.
- Deploy `frontend` as a static site (e.g. Vercel); set `VITE_API_URL` to your backend URL plus `/api`.
- Add the frontend domain to backend `CLIENT_URL` and redeploy.
- Use a MongoDB Atlas database and allow the hosting service to connect to it.
- Verify signup, login, course CRUD, enrollment, submissions and grading on the deployed URL.

## Viva notes
- React handles the user interface and client-side navigation.
- Express exposes REST endpoints; Mongoose defines schemas and communicates with MongoDB.
- Passwords are hashed with bcrypt; JWT tokens authenticate API requests.
- Authentication answers “who are you?”; authorization checks the user's role.
- CRUD means create, read, update and delete.
- Course enrollment and assignment submission are stored as relationships between users and course/assignment documents.
- Never commit `.env` or real credentials.
