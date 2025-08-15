# Collaborative Project Tracker (MERN)

## Overview
A collaborative project & task management web application. Users can register/login, create and join projects via invite codes, manage tasks (CRUD, assign, change status), comment on tasks, upload attachments, and view real-time updates (Socket.io). Includes a simple Kanban board and basic test coverage.

## Tech Stack
- Frontend: React (Vite), Axios, React Router, Zustand, Socket.io client
- Backend: Node.js, Express, MongoDB (Mongoose), Socket.io, JWT, Multer, express-validator, Swagger
- Testing: Jest + Supertest
- Auth: JWT (Bearer tokens)
- Realtime: Socket.io

## Features Implemented
- User registration & login (JWT)
- Projects: create, list, join via invite code, update, delete (owner)
- Tasks: create, list (filters), update (status, fields), delete
- Task comments & file attachments
- Role-based permissions (owner vs member / assignee)
- Real-time task events (create, status change, delete, comment)
- Basic Kanban board UI (3 columns)
- Swagger API docs (`/api/docs`)
- Basic auth test

## Planned / Possible Enhancements
- Drag-and-drop Kanban interactions
- Pagination & search
- Advanced role system
- Rich text comments
- File storage (S3 / Cloudinary) instead of local
- Better UI styling (Tailwind / MUI)
- CI pipeline & more tests

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB running locally or URI to hosted instance

### Environment
Copy backend/.env.example to backend/.env and adjust values.

### Install Dependencies
In two terminals (or sequentially):
```
cd backend
npm install
cd ../frontend
npm install
```

### Run Development Servers
Backend (port 4000 by default):
```
cd backend
npm run dev
```
Frontend (Vite, port 5173 by default):
```
cd frontend
npm run dev
```

Set `VITE_API_URL` in a `frontend/.env` if backend URL differs (default http://localhost:4000/api).

### Tests
```
cd backend
npm test
```

## API Summary
Swagger UI available at: `http://localhost:4000/api/docs`

Auth:
- POST /api/auth/register { name, email, password }
- POST /api/auth/login { email, password }

Projects:
- GET /api/projects
- POST /api/projects { name, description, deadline? }
- POST /api/projects/join { inviteCode }
- GET /api/projects/:projectId
- PUT /api/projects/:projectId
- DELETE /api/projects/:projectId (owner only)

Tasks:
- POST /api/tasks (multipart for attachments) fields: project, title, description?, assignee?
- GET /api/tasks/project/:projectId?status=&assignee=
- PUT /api/tasks/:id (fields: title, description, status, assignee + attachments)
- DELETE /api/tasks/:id
- POST /api/tasks/:id/comments { content }

## Realtime Events (Socket.io)
Join project room: `joinProject` (payload: projectId)
Server emits:
- `taskCreated` (task)
- `taskStatusChanged` (task)
- `taskDeleted` ({ taskId })
- `taskCommentAdded` ({ taskId, comment })

## Folder Structure
```
backend/
  src/
    server.js
    models/ (User, Project, Task)
    routes/ (auth, projects, tasks)
    middleware/ (auth)
  tests/
  .env.example
frontend/
  src/
    main.jsx
    pages/ (Login, Register, Dashboard, Project)
```

## Deployment Notes
- Backend: Deploy to Render/Railway; ensure persistent storage for uploads or migrate to object storage.
- Frontend: Deploy to Vercel/Netlify; set `VITE_API_URL` env variable.
- Configure CORS and JWT secret in environment variables.

## Environment Variables
Backend (.env):
- PORT
- MONGO_URI
- JWT_SECRET
- CORS_ORIGIN (comma separated list)

Frontend (.env):
- VITE_API_URL (e.g. https://your-backend-host/api)
- VITE_API_SOCKET (e.g. https://your-backend-host)

## Security Considerations
- Passwords hashed with bcrypt (10 rounds)
- JWT expiration (7d)
- Helmet & CORS applied
- Input validation with express-validator
- Basic authorization checks (owner vs member)

## Screenshots / GIF
(Add screenshots or a short GIF demonstrating: login, project creation, task creation, realtime updates.)

## License
MIT (add license file if required)
