# API testing guide

Use Postman, Thunder Client, or curl after the server is running. Base URL: `http://localhost:5000/api`.

## 1. Health check
`GET /health` — expect HTTP 200.

## 2. Register a student
`POST /auth/register`, JSON:
```json
{"name":"Test Student","email":"student1@example.com","password":"TestPass123"}
```
Expect HTTP 201 and save the returned token.

## 3. Create a complaint
`POST /complaints`, header `Authorization: Bearer <student-token>`, JSON:
```json
{"title":"Water supply issue","description":"There has been no water supply in the hostel washroom since morning.","category":"Hostel","location":"Block B"}
```
Expect HTTP 201.

## 4. List own complaints
`GET /complaints`, same student token. Expect only this student's complaints.

## 5. Negative authorization checks
- `GET /complaints` without a token: expect 401.
- Try to access another student's complaint by ID: expect 403.
- Try invalid category or too-short description: expect 400.

## 6. Admin status update
Create an admin using the seed script, sign in via `POST /auth/login`, then call:
`PATCH /complaints/<complaint-id>/status`
with admin token and JSON `{"status":"In Progress"}`. Expect HTTP 200.
