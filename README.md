# CampusConnect

CampusConnect is a full-stack campus complaint management application. Students can report campus or hostel issues, track progress, and manage eligible submissions. Administrators can review all complaints and update their status.

## Features

- Student registration and login with hashed passwords and JWT authentication.
- Role-based student and administrator access.
- Create, view, edit, and delete a student's own pending complaints.
- Admin dashboard to review all complaints and update status.
- Search and filter complaints by status and category.
- Dashboard summary cards and responsive interface.
- Server-side validation, centralized error handling, and ownership checks.

## Technology

- MongoDB + Mongoose
- Express.js + Node.js
- React + Vite
- React Router
- Axios
- JWT and bcryptjs
- CSS

## Architecture

```text
Browser (React)
   | Axios / JSON / Bearer JWT
   v
Express REST API
   |-- auth routes/controllers
   |-- complaint routes/controllers
   |-- auth + role middleware
   v
Mongoose models
   v
MongoDB (users, complaints)
```

The client never connects directly to MongoDB. All database operations happen on the server.

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- A MongoDB database, local or MongoDB Atlas

## Setup

1. Extract the repository and open the root `CampusConnect` folder in VS Code.
2. Install dependencies:

   ```bash
   npm run install:all
   npm install
   ```

3. Create `server/.env` from `server/.env.example` and set `MONGODB_URI` and a long random `JWT_SECRET`.
4. Optional: set `CLIENT_URL=http://localhost:5173` and `PORT=5000`.
5. Start both applications from the project root:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

### Create the first administrator

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`, then run:

```bash
npm run seed:admin --prefix server
```

The script creates an administrator if the email does not already exist. Do not publish real credentials or `.env` files. Use a unique password and change it before deployment.

## API overview

All protected endpoints require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health |
| POST | `/api/auth/register` | Public | Register a student |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Authenticated | Current user |
| GET | `/api/complaints` | Authenticated | Student's complaints; admin sees all |
| POST | `/api/complaints` | Student | Create complaint |
| GET | `/api/complaints/:id` | Authenticated | Read complaint with ownership check |
| PATCH | `/api/complaints/:id` | Student | Edit own pending complaint |
| DELETE | `/api/complaints/:id` | Student | Delete own pending complaint |
| PATCH | `/api/complaints/:id/status` | Admin | Change complaint status |
| GET | `/api/complaints/stats/summary` | Authenticated | Dashboard statistics |

Complaint statuses: `Pending`, `In Progress`, `Resolved`. Categories: `Hostel`, `Classroom`, `Laboratory`, `Library`, `Cafeteria`, `Washroom`, `Transport`, `Other`.

## Testing checklist

After configuring MongoDB and starting the app, verify:

1. Register a student; confirm a user document is created and the password is hashed.
2. Log in with valid credentials; confirm the UI reaches the dashboard.
3. Submit a complaint with valid details; confirm it appears in the list and database.
4. Try submitting an empty or too-short title; confirm validation rejects it.
5. Log in as a second student; confirm the first student's complaint is not visible or editable.
6. Create an admin using the seed command; log in and confirm all complaints are visible.
7. As admin, change a complaint status; confirm the student sees the updated status.
8. Try accessing protected API routes without a token; confirm a 401 response.
9. Run `npm run build` from the root to verify the React production build.

Automated backend tests can be added with a dedicated test database; the checklist above is a manual integration test plan, not a claim that tests have already been executed.

## Code0 AI development record

The assignment requires use of the Code0 VS Code extension. Use Code0 inside VS Code during your actual development, then replace this section with the real prompts, suggestions, verification steps, and outcomes. Do not claim activities you did not perform.

Suggested 5 activities to carry out and document:

1. **Architecture review** — Ask Code0 to review the folder structure and explain the separation of routes, controllers, models, and middleware. Independently inspect imports and request flow.
2. **Authentication review** — Ask it to review registration/login and JWT handling. Verify password hashing, token expiry, invalid credentials, and protected-route behavior.
3. **Database schema review** — Ask it to inspect User and Complaint schemas. Verify required fields, enums, indexes, and validation by sending valid and invalid requests.
4. **Frontend component review** — Ask it to review the dashboard, form, and complaint list for component reuse and loading/error states. Test each workflow in the browser.
5. **Debugging/refactoring** — Ask it to diagnose a real issue you encounter. Record the issue, suggested fix, what you changed, and the test that proves the fix.

For each activity, record: the prompt used, Code0's useful suggestion, what you independently checked, and the outcome. Include screenshots only if you actually captured them.

## Known limitations / production considerations

- No email notifications, file attachments, pagination, or password-reset workflow.
- The initial admin is created through a local seed script; protect the credentials and do not expose public admin registration.
- JWT is stored in browser local storage in this demo. For a production deployment, consider secure, HTTP-only cookies, CSRF protections, rate limiting, audit logs, and stronger operational monitoring.
- Configure exact production CORS origins and use HTTPS before deployment.
- The application has not been deployed by this project generator. Add your own screenshots and live demo URL after running and deploying it.

## GitHub submission

Create a public repository named `campusconnect-mern`, then from this folder:

```bash
git init
git add .
git commit -m "Build CampusConnect MERN application"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/campusconnect-mern.git
git push -u origin main
```

Confirm the repository is public and that no `.env` or credentials were committed. Add screenshots to `screenshots/` and update this README with their paths and your deployed demo URL.
