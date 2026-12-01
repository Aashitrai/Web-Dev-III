# Lab 4 — Secure Connect and Communication Platform

A complete Node.js/Express assignment project with MongoDB, bcrypt password hashing, JWT authentication, protected Notes CRUD routes, role-based access control, Socket.IO chat, and Node.js EventEmitter events.

## 1. Requirements

Install:
- Node.js LTS (includes npm)
- MongoDB Community Server running locally, OR a MongoDB Atlas connection string
- Visual Studio Code (recommended)

Check Node and npm:
```bash
node -v
npm -v
```

## 2. Open the project

Extract the ZIP file, open the `secure-connect-platform` folder in VS Code, then open the VS Code terminal (**Terminal → New Terminal**).

## 3. Install packages

```bash
npm install
```

## 4. Configure environment

Copy `.env.example` and rename the copy to `.env`.

Windows PowerShell:
```powershell
Copy-Item .env.example .env
```

macOS/Linux:
```bash
cp .env.example .env
```

Open `.env` and set a long random `JWT_SECRET`. For local MongoDB, the default URI is:
```env
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=secure_connect
```

If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private and never upload it to GitHub.

## 5. Start MongoDB

If MongoDB Community Server is installed as a service, start the MongoDB service. Otherwise start your local `mongod` process using the data directory configured during installation. With Atlas, ensure your IP is allowed and the database user is configured.

## 6. Run the project

```bash
npm start
```

Expected terminal output:
```text
[database] connected to secure_connect
[server] listening on http://localhost:5000
[server] chat is available through Socket.IO
```

Open **http://localhost:5000** in your browser. Register two accounts in separate browsers/tabs to test chat.

Development mode (Node versions that support `--watch`):
```bash
npm run dev
```

## 7. Test the features

### Signup
`POST http://localhost:5000/api/auth/signup`
Body → raw JSON:
```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```
Expected: `201 Created`, a success message, user details, and JWT token.

### Login
`POST http://localhost:5000/api/auth/login`
```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```
Expected: `200 OK` and a JWT token.

### Current user
`GET http://localhost:5000/api/auth/me`
Header:
```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Protected Notes API
All note endpoints require the same Bearer token.

- `GET /api/notes` — list only your notes
- `POST /api/notes` — create a note
```json
{
  "title": "My First Note",
  "content": "This is my first note of web development."
}
```
- `PUT /api/notes/NOTE_ID` — update a note (send title and content)
- `DELETE /api/notes/NOTE_ID` — delete a note

Try `GET /api/notes` without the Authorization header. It should return `401` with `{"message":"No token provided"}`.

### Role-based access control
`GET /api/admin/users` requires a valid token belonging to a user with the `admin` role. New signups receive the `user` role and therefore get `403`. To test the admin route locally, change one test user's `role` field to `admin` in the MongoDB `users` collection, then log in again to receive a token containing the admin role. Do not expose an admin signup endpoint.

### Real-time chat
Log in to the web page at `http://localhost:5000` in two separate browser sessions. Send a message in one session; it should appear in the other. Socket.IO authenticates the connection using the JWT token.

### EventEmitter
Watch the server terminal while registering a user, creating a note, and sending a chat message. The `[event]` log entries demonstrate Node.js EventEmitter events.

## 8. Folder structure

```text
secure-connect-platform/
├── config/
│   └── db.js
├── events/
│   └── appEvents.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── routes/
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   └── noteRoutes.js
├── sockets/
│   └── chat.js
├── utils/
│   ├── asyncHandler.js
│   └── token.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## 9. API response/status summary

| Feature | Endpoint | Expected |
|---|---|---|
| Signup | POST `/api/auth/signup` | 201 |
| Login | POST `/api/auth/login` | 200 |
| Current user | GET `/api/auth/me` | 200 with token |
| List notes | GET `/api/notes` | 200 with token |
| Create note | POST `/api/notes` | 201 with token |
| Update note | PUT `/api/notes/:id` | 200 with token |
| Delete note | DELETE `/api/notes/:id` | 200 with token |
| Admin users | GET `/api/admin/users` | 200 admin / 403 user |
| Health check | GET `/api/health` | 200 |

## 10. Troubleshooting

- **MongoServerSelectionError / ECONNREFUSED:** MongoDB is not running, or the URI/port is incorrect.
- **JWT_SECRET is missing:** Check that `.env` exists in the project root and contains `JWT_SECRET`.
- **Port 5000 already in use:** Change `PORT=5001` in `.env`, restart, and open `http://localhost:5001`.
- **Cannot find module:** Run `npm install` from the project root.
- **Duplicate email:** Sign up with a different email or log in with the existing account.

## Assignment checklist

- [x] Signup and login
- [x] bcrypt password hashing and verification
- [x] JWT creation and verification
- [x] Protected routes
- [x] Role-based access control
- [x] Notes CRUD with owner-only access
- [x] Socket.IO real-time chat with JWT authentication
- [x] EventEmitter events
- [x] dotenv configuration
- [x] MongoDB persistence
- [x] Simple browser interface for demonstration
