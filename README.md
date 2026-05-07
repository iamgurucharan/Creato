# Project & Task Tracker (RBAC)

A full-stack web app where users can create projects, assign tasks, and track progress with role-based access (`Admin`, `Member`).

## Features

- Authentication: signup/login with JWT
- Role-based access control:
  - `Admin`: create projects, manage team, create/assign tasks, update any task
  - `Member`: view assigned tasks, update own task status
- Project management:
  - Create projects
  - Add team members
  - Track project status (`Planning`, `Active`, `Completed`)
- Task management:
  - Create tasks with priority and due date
  - Assign tasks to project team members
  - Update task status (`Todo`, `In Progress`, `Done`)
- Dashboard:
  - Total tasks
  - Todo/In Progress/Done counts
  - Overdue task count

## Tech Stack

- Backend: Node.js, Express
- Database: MongoDB (Mongoose)
- Auth: JWT + bcrypt
- Frontend: Vanilla HTML/CSS/JS
- Deployment: Railway

## API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`

### Projects
- `GET /api/projects` (Admin: all, Member: own/team projects)
- `POST /api/projects` (Admin)
- `POST /api/projects/:projectId/team` (Admin)

### Tasks
- `GET /api/tasks` (Admin: all, Member: assigned)
- `POST /api/tasks` (authenticated)
- `PATCH /api/tasks/:taskId/status` (Admin or assigned Member)

### Dashboard
- `GET /api/dashboard` (authenticated)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create environment file:
   ```bash
   cp .env.example .env
   ```

3. Set env vars in `.env`:
   - `PORT=5000`
   - `MONGO_URI=<your-mongodb-connection-string>`
   - `JWT_SECRET=<strong-secret>`
   - `JWT_EXPIRES_IN=7d`

4. Run app:
   ```bash
   npm run dev
   ```

5. Open:
   - `http://localhost:5000`

## Railway Deployment

1. Push this project to GitHub.
2. In Railway, create a new project from your GitHub repo.
3. Add environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN`
4. Railway uses `npm start` to run the app.
5. After deploy, test:
   - `GET /api/health`

## Submission Checklist

- Live URL: `<railway-live-url>`
- GitHub Repo: `<github-repo-url>`
- README: included in this repository

## Notes

- For production, restrict who can register as `Admin`.
- You can also connect MongoDB Atlas for hosted database.
