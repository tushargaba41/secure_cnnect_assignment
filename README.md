# Secure Connect and Communication Platform (Web Dev III – Lab 4)

A backend application built with **Node.js**, **Express.js**, **MongoDB (Mongoose)**, **JWT (`jsonwebtoken`)**, **bcrypt**, **Socket.IO**, and Node.js **`EventEmitter`**. It provides manual user authentication, role-based access control (RBAC), user-isolated Notes CRUD endpoints, and authenticated real-time room chat without third-party authentication or chat frameworks.

---

## Features

- **User Signup & Login**: Manual registration and login with duplicate-email checks and `bcrypt` password hashing.
- **Stateless JWT Authentication**: Custom Bearer token middleware verifying signatures and attaching user details (`id`, `username`, `email`, `role`) to incoming requests.
- **Role-Based Access Control (RBAC)**: Supports `user` and `admin` roles with middleware restricting admin endpoints (`401 Unauthorized` vs. `403 Forbidden`).
- **Secure Notes API (CRUD)**: Full Create, Read, Update, and Delete operations where users can only view or modify their own notes.
- **Real-Time Chat (Socket.IO)**: JWT-authenticated WebSocket handshake, automatic joining of the `general` room, room broadcasts, and server console connection/message logs.
- **Event-Driven Architecture (`EventEmitter`)**: Emits and logs `userRegistered`, `userLoggedIn`, `noteCreated`, and `chatMessageSent` events.
- **Centralized Error Handling & Environment Configuration**: Uses `dotenv` for secrets and structured Express error middleware for consistent JSON responses.

---

## Technologies Used

- **Runtime**: Node.js
- **Web Framework**: Express.js
- **Database & ODM**: MongoDB & Mongoose
- **Authentication & Security**: `jsonwebtoken`, `bcrypt`
- **Real-Time Communication**: `socket.io`
- **Event System**: Node.js built-in `events` (`EventEmitter`)
- **Configuration**: `dotenv`

---

## Project Folder Structure

```text
secure-connect-platform/
├── config/
│   └── db.js                                        # MongoDB connection setup
├── controllers/
│   ├── authController.js                            # HTTP handlers for signup, login, profile, admin
│   └── noteController.js                            # HTTP handlers for Notes CRUD
├── events/
│   └── appEvents.js                                 # Custom EventEmitter & event listeners
├── middleware/
│   ├── authMiddleware.js                            # Custom JWT verification middleware
│   ├── errorMiddleware.js                           # 404 & centralized error handler
│   └── roleMiddleware.js                            # Role-Based Access Control (RBAC) middleware
├── models/
│   ├── Note.js                                      # Mongoose Note schema (title, content, owner, timestamps)
│   └── User.js                                      # Mongoose User schema with bcrypt pre-save hook
├── postman/
│   └── Secure_Connect_Platform.postman_collection.json # Ready-to-import Postman test suite
├── routes/
│   ├── authRoutes.js                                # /api/auth endpoints
│   └── noteRoutes.js                                # /api/notes endpoints
├── services/
│   ├── authService.js                               # Business logic for registration & login
│   └── noteService.js                               # Business logic & ownership validation for notes
├── sockets/
│   └── chatSocket.js                                # Socket.IO JWT auth & room messaging
├── utils/
│   ├── AppError.js                                  # Custom operational error class
│   └── jwt.js                                       # JWT sign & verify helpers
├── .env.example                                     # Environment variable template
├── .gitignore                                       # Git ignore rules
├── package.json                                     # Dependencies and npm scripts
├── README.md                                        # Project documentation
└── server.js                                        # Application entry point
```

---

## Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **MongoDB** (Local MongoDB Community Server or a free **MongoDB Atlas** cluster)
- **Postman** (for testing REST endpoints and Socket.IO events)

---

## Installation Instructions

1. Extract the downloaded ZIP archive and open the `secure-connect-platform` folder in **VS Code**.
2. Open the integrated terminal in VS Code and install dependencies:

```bash
npm install
```

---

## MongoDB Atlas Connection Instructions

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a username and password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for development testing).
4. Click **Connect** -> **Drivers** -> copy the connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/secure_connect_platform?retryWrites=true&w=majority
   ```
5. Replace `<username>` and `<password>` with your database credentials and paste it into your `.env` file as `MONGODB_URI`.

*(Alternatively, if using local MongoDB, use `mongodb://127.0.0.1:27017/secure_connect_platform`.)*

---

## Environment Variable Configuration

Create a `.env` file in the root directory by copying `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/secure_connect_platform
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=1d
```

---

## How to Start the Server

Start the server in production/standard mode:

```bash
npm start
```

Or start with `nodemon` for automatic restarts during development:

```bash
npm run dev
```

Expected console output:

```text
[database] MongoDB connected: 127.0.0.1
[server] listening on http://localhost:5000
```

---

## API Endpoints & Example Request Bodies

### Authentication & RBAC (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register a new user (`user` or `admin`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/profile` | Protected (JWT) | Get logged-in user's profile |
| `GET` | `/api/auth/admin` | Protected (`admin` only) | View admin dashboard & all users |

**Signup Body (`POST /api/auth/signup`):**
```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "password123"
}
```

**Login Body (`POST /api/auth/login`):**
```json
{
  "email": "victor@example.com",
  "password": "password123"
}
```

### Secure Notes (`/api/notes`)
*All routes require `Authorization: Bearer <token>` header.*

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/notes` | Protected (Owner) | Create a new note |
| `GET` | `/api/notes` | Protected (Owner) | Fetch all notes belonging to logged-in user |
| `GET` | `/api/notes/:id` | Protected (Owner) | Fetch a specific note owned by user |
| `PUT` | `/api/notes/:id` | Protected (Owner) | Update a specific note owned by user |
| `DELETE` | `/api/notes/:id` | Protected (Owner) | Delete a specific note owned by user |

**Create/Update Note Body:**
```json
{
  "title": "My First Note",
  "content": "This is my first note of Web Dev-III"
}
```

---

## How to Test APIs Using Postman

1. Open **Postman** and click **Import**.
2. Select `postman/Secure_Connect_Platform.postman_collection.json`.
3. Run the requests in order (`1` through `12`):
   - **Request 2 (User Login)** automatically saves the returned JWT into the collection variable `{{token}}`.
   - **Request 5 (Create a Note)** automatically saves the created note's `_id` into `{{noteId}}`.
   - **Requests 10A–10C** test creating and logging in as an `admin` user and accessing `/api/auth/admin`.
   - **Request 11** sends a regular user's `{{token}}` to `/api/auth/admin` to verify a `403 Forbidden` response.

---

## How to Test Real-Time Chat (Socket.IO)

You can test the Socket.IO server directly in **Postman**:

1. Click **New** -> **Socket.IO** in Postman.
2. Enter URL: `http://localhost:5000`
3. Open the **Headers** tab (or **Auth** / Handshake) and add:
   - Key: `Authorization`
   - Value: `Bearer <YOUR_JWT_TOKEN>`
4. Click **Connect**. Your server console will log:
   ```text
   User connected: <socketId> (victor)
   <socketId> joined room general
   ```
5. In the **Events** tab, add a listener for `chatMessage` to receive broadcasts.
6. In the **Message** box, set the event name to `chatMessage`, select **JSON**, and send:
   ```json
   {
     "room": "general",
     "message": "Hey team, backend is ready!"
   }
   ```
7. Open a second Socket.IO tab in Postman with another user's JWT token and connect to see real-time bidirectional messaging across clients in the `general` room.

---

## How to Push the Project to GitHub

1. Initialize Git inside the project root:
   ```bash
   git init
   ```
2. Stage and commit all files (`.env` and `node_modules/` are automatically excluded by `.gitignore`):
   ```bash
   git add .
   git commit -m "Complete Web Dev III Lab 4: Secure Connect and Communication Platform"
   ```
3. Create a new empty repository on GitHub, link it, and push:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
