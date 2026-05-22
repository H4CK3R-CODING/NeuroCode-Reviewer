# ✨ CodeReview AI

> An AI-powered collaborative code review platform built with React, Node.js, and Google Gemini.

![Version](https://img.shields.io/badge/version-2.0-6C5CE7?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React%20%2B%20Node.js%20%2B%20MongoDB-1a1d29?style=flat-square)
![AI](https://img.shields.io/badge/AI-Gemini%202.5%20Flash-4285F4?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-42BA96?style=flat-square)

---

## 📌 Table of Contents

- [Introduction](#-introduction)
- [Live Demo](#-live-demo)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Socket Events](#-socket-events)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [Author](#-author)

---

## 🧠 Introduction

**CodeReview AI** is a full-stack web application that gives developers instant, structured code feedback powered by **Google Gemini 2.5 Flash**. Think of it as having a senior developer available 24/7 to review your code.

Beyond solo reviews, the platform supports **real-time collaborative rooms** where multiple developers can share the same editor, sync language changes, trigger AI reviews together, and chat — similar to how VS Code Live Share or Replit work.

Built as a **B.Tech Final Year Project**, this app demonstrates:

- Integration with a production-grade AI API
- Real-time communication with Socket.io
- JWT authentication with MongoDB persistence
- Session management, autosave, and collaborative state sync

---

## 🚀 Live Demo

> Coming soon — deploy instructions below

---

## ✅ Features

### 🤖 AI Code Review — 4 Modes

| Mode         | What it does                                                          |
| ------------ | --------------------------------------------------------------------- |
| **Review**   | Senior-level review: bugs, bad practices, security, performance       |
| **Explain**  | Step-by-step plain-English explanation of what the code does          |
| **Fix Bugs** | Identifies all bugs with line references + returns corrected code     |
| **Convert**  | Converts code from one language to another with key differences noted |

### 💻 Multi-Language Support

Supports **7 languages** with full syntax highlighting via Prism.js:
`JavaScript` · `Python` · `Java` · `C++` · `TypeScript` · `Go` · `Rust`

### 🔐 User Authentication

- Register / Login with JWT (7-day tokens)
- Passwords hashed with bcryptjs (12 salt rounds)
- Protected routes on both frontend and backend

### 📜 Review History

- Every review auto-saved to MongoDB
- View, expand, and share past reviews from the History page

### 🔗 Shareable Public Links

- Generate a public `/shared/:id` URL for any review
- No login required to view — great for sharing with teammates

### 💾 Session Persistence & Autosave

- Code autosaved to localStorage **per language** (1.5s debounce)
- On refresh: **"Restore previous session?"** modal with preview
- Sessions expire after 24 hours

### 🤝 Real-Time Collaborative Rooms

- Create or join a room with a 6-character room ID
- **All users share the same code, language, stdin, and AI review**
- Language changes sync code for all members
- Confirmation modal before language change in a room
- Auto-reconnect to previous room after refresh

### 💬 Real-Time Room Chat

- Instant messaging for all room members
- Join / leave system notifications
- Animated typing indicators
- Unread message badge
- Emoji picker
- Hover-to-copy on messages
- Chat history restored on rejoin

### 👥 Online Users Panel

- Live collaborator list with colored avatar initials
- Green pulse dot for active users
- Typing-in-chat indicator per user

### 🛡️ Rate Limiting

- Max **20 AI requests per 15 minutes** per IP
- Applied only to the `/ai/get-review` endpoint

---

## 🛠️ Tech Stack

### Backend

| Package                 | Purpose                    |
| ----------------------- | -------------------------- |
| `express`               | REST API framework         |
| `mongoose`              | MongoDB ODM                |
| `socket.io`             | Real-time WebSocket server |
| `@google/generative-ai` | Gemini AI SDK              |
| `jsonwebtoken`          | JWT auth tokens            |
| `bcryptjs`              | Password hashing           |
| `express-rate-limit`    | API rate limiting          |
| `uuid`                  | Unique share link IDs      |
| `cors` + `dotenv`       | Config & cross-origin      |

### Frontend

| Package                               | Purpose                        |
| ------------------------------------- | ------------------------------ |
| `react` + `vite`                      | UI framework + build tool      |
| `react-router-dom`                    | Client-side routing            |
| `socket.io-client`                    | Real-time room connection      |
| `axios`                               | HTTP requests                  |
| `react-simple-code-editor`            | Code input editor              |
| `prismjs`                             | Syntax highlighting            |
| `react-markdown` + `rehype-highlight` | AI response renderer           |
| `highlight.js`                        | Code block themes in Markdown  |
| `tailwindcss`                         | Utility CSS for new components |

---

## 📁 Project Structure

```
codereview-ai/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # MongoDB connection
│   │   │   └── socket.js             # Socket.io server + room state
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js    # JWT protect middleware
│   │   │   └── rateLimit.middleware.js
│   │   ├── models/
│   │   │   ├── user.model.js         # User schema
│   │   │   └── review.model.js       # Review schema
│   │   ├── routes/
│   │   │   ├── auth.routes.js        # /auth/*
│   │   │   └── ai.routes.js          # /ai/*
│   │   ├── controller/
│   │   │   ├── auth.controller.js    # register, login, getMe
│   │   │   └── ai.controller.js      # getReview, getHistory, share
│   │   ├── services/
│   │   │   └── ai.service.js         # Gemini prompt builders
│   │   └── app.js                    # Express setup
│   ├── .env                          # Secret keys (never commit)
│   ├── .env.example                  # Template
│   └── server.js                     # Entry point
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── ai.api.js             # AI axios calls
    │   │   └── auth.api.js           # Auth axios calls
    │   ├── components/
    │   │   ├── Navbar.jsx / .css
    │   │   ├── CodeEditor.jsx / .css
    │   │   ├── ReviewPanel.jsx / .css
    │   │   ├── ModeSelector.jsx / .css
    │   │   ├── LanguageSelector.jsx / .css
    │   │   ├── HistoryCard.jsx / .css
    │   │   ├── RoomBar.jsx / .css
    │   │   ├── RoomChat.jsx          # Tailwind
    │   │   ├── OnlineUsers.jsx       # Tailwind
    │   │   ├── SessionRestoreModal.jsx  # Tailwind
    │   │   └── LanguageConfirmModal.jsx # Tailwind
    │   ├── context/
    │   │   └── AuthContext.jsx       # Global auth state
    │   ├── hooks/
    │   │   ├── useAuth.js
    │   │   ├── useSocket.js          # All Socket.io logic
    │   │   └── useSession.js         # localStorage persistence
    │   ├── pages/
    │   │   ├── Home.jsx / .css       # Main editor page
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── AuthForm.css          # Shared auth styles
    │   │   ├── History.jsx / .css
    │   │   └── SharedReview.jsx / .css
    │   ├── App.jsx                   # Routes
    │   ├── main.jsx
    │   └── App.css                   # Global dark theme
    ├── index.html
    └── .env
```

---

## 🏁 Getting Started

### Prerequisites

Make sure you have these installed:

```bash
node --version    # v18 or higher
npm --version     # v9 or higher
mongod --version  # MongoDB 6+ (or use Atlas)
```

You also need a **Google Gemini API key** → get one free at [Google AI Studio](https://aistudio.google.com/)

---

### Backend Setup

**1. Navigate to the backend folder and install dependencies**

```bash
cd backend
npm install
```

**2. Install all required packages**

```bash
npm install express mongoose dotenv cors bcryptjs jsonwebtoken \
  express-rate-limit @google/generative-ai uuid socket.io
```

**3. Create your `.env` file** (copy from `.env.example`)

```bash
cp .env.example .env
```

Fill in your values — see [Environment Variables](#-environment-variables) below.

**4. Start the server**

```bash
# Development
node server.js

# Or with auto-reload (install nodemon first)
npx nodemon server.js
```

> ✅ Server runs at `http://localhost:3000`

---

### Frontend Setup

**1. Navigate to the frontend folder and install dependencies**

```bash
cd frontend
npm install
```

**2. Install all required packages**

```bash
npm install react-router-dom axios react-simple-code-editor prismjs \
  react-markdown rehype-highlight highlight.js socket.io-client
```

**3. Create your `.env` file**

```bash
cp .env.example .env
```

Add this line:

```
VITE_API_URL=http://localhost:3000
```

**4. Start the dev server**

```bash
npm run dev
```

> ✅ App runs at `http://localhost:5173`

---

## 🔑 Environment Variables

### `backend/.env`

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/code-reviewer

# AI
GOOGLE_GEMINI_KEY=your_gemini_api_key_here

# Auth
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
```

### `frontend/.env`

```env
# Never hardcode localhost — always use this variable
VITE_API_URL=http://localhost:3000
```

> ⚠️ Never commit `.env` files. Both are already in `.gitignore`.

---

## 📡 API Reference

All protected routes require:

```
Authorization: Bearer <your_jwt_token>
```

### Auth Routes

| Method | Endpoint         | Auth | Body                        | Response          |
| ------ | ---------------- | ---- | --------------------------- | ----------------- |
| `POST` | `/auth/register` | ❌   | `{ name, email, password }` | `{ token, user }` |
| `POST` | `/auth/login`    | ❌   | `{ email, password }`       | `{ token, user }` |
| `GET`  | `/auth/me`       | ✅   | —                           | `{ user }`        |

### AI Routes

| Method | Endpoint              | Auth | Body                                   | Response                 |
| ------ | --------------------- | ---- | -------------------------------------- | ------------------------ |
| `POST` | `/ai/get-review`      | ✅   | `{ code, language, mode, convertTo? }` | `{ reviewId, response }` |
| `GET`  | `/ai/history`         | ✅   | —                                      | `{ reviews: [...] }`     |
| `POST` | `/ai/share/:reviewId` | ✅   | —                                      | `{ shareId }`            |
| `GET`  | `/ai/shared/:shareId` | ❌   | —                                      | `{ review }`             |

### Valid Values

```
language  →  javascript | python | java | cpp | typescript | go | rust
mode      →  review | explain | fix | convert
convertTo →  any language above (required only when mode = "convert")
```

---

## 🔌 Socket Events

### Client → Server

| Event             | Payload                      |
| ----------------- | ---------------------------- |
| `join-room`       | `{ roomId, userName }`       |
| `code-change`     | `{ roomId, code }`           |
| `language-change` | `{ roomId, language, code }` |
| `stdin-change`    | `{ roomId, stdin }`          |
| `chat-message`    | `{ roomId, text }`           |
| `typing-start`    | `{ roomId }`                 |
| `typing-stop`     | `{ roomId }`                 |
| `review-start`    | `{ roomId, userName }`       |

### Server → Client

| Event              | Payload                                               |
| ------------------ | ----------------------------------------------------- |
| `room-state`       | `{ code, language, stdin, users, messages }`          |
| `code-update`      | `code: string`                                        |
| `language-updated` | `{ language, changedBy, code }`                       |
| `stdin-updated`    | `stdin: string`                                       |
| `chat-message`     | `{ id, senderId, senderName, text, type, timestamp }` |
| `user-joined`      | `{ user, users }`                                     |
| `user-left`        | `{ user, users }`                                     |
| `user-typing`      | `{ userId, userName }`                                |
| `user-stop-typing` | `{ userId }`                                          |
| `review-loading`   | `userName: string`                                    |

---

## 🗺️ Pages

| Route              | Page                        | Auth Required |
| ------------------ | --------------------------- | :-----------: |
| `/`                | Home — editor, review, room |      ✅       |
| `/login`           | Login form                  |      ❌       |
| `/register`        | Register form               |      ❌       |
| `/history`         | Past reviews                |      ✅       |
| `/shared/:shareId` | Public shared review        |      ❌       |

---

## 🤝 Contributing

Pull requests are welcome. For major changes please open an issue first.

```bash
# 1. Fork the repo
# 2. Create your feature branch
git checkout -b feature/your-feature-name

# 3. Commit your changes
git commit -m "feat: add your feature"

# 4. Push and open a PR
git push origin feature/your-feature-name
```

---

## 🔮 Roadmap

- [ ] Streaming AI responses (token-by-token output)
- [ ] GitHub URL integration (review a file directly from a repo)
- [ ] Code execution with real stdout/stderr (Judge0 API)
- [ ] Persistent room state in MongoDB (survive server restarts)
- [ ] Diff viewer (original vs AI-suggested code side by side)
- [ ] VS Code extension

---

## 👤 Author

**Gaurav Rathour**
📧 gauravrathour0786@gmail.com

--
