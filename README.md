# 📝 Collab Editor — Real-time Collaborative Document Editor with AI Assistance

### 🚀 Overview

**Collab Editor** is a real-time collaborative document editor built using **Node.js**, **Express**, **MongoDB**, and **Socket.io**, with integrated **Google Gemini AI** features for smart writing assistance.  
Users can create, share, and edit documents simultaneously with different roles (Owner, Editor, Viewer), while leveraging AI to enhance content, summarize text, and fix grammar — all in a beautiful modern interface.

---

## 🧩 Detailed Feature Specifications (Implemented)

### 1️⃣ User Authentication & Authorization

- ✅ User Registration and Login system
- ✅ JWT-based authentication with **secure HTTP-only cookies**
- ✅ Session handling and token-based verification
- ✅ **Role-based access control** (Owner, Editor, Viewer)

> 🔒 Implemented using JWT + Express middleware for protected routes.

---

### 2️⃣ Document Management System

- ✅ Create new documents with titles
- ✅ Manual save option with versioning
- ✅ Document listing and organization (Dashboard)
- ✅ Document sharing via secure links
- ✅ Access permission management for collaborators

> 📂 Implemented using Mongoose with permission-based access control.

---

### 3️⃣ Real-time Collaborative Editing

- ✅ **Simultaneous multi-user editing** via Socket.io
- ✅ Live user presence (shows who’s online in the sidebar)
- ✅ Real-time text synchronization between users
- ✅ Smooth and lossless synchronization using Delta updates
- ✅ Role-based restrictions (View-only for viewers)

> ⚡ Socket.io channels are room-based (`join-document`) with version checks to prevent conflicts.

---

### 4️⃣ AI Writing Assistant (Gemini Integration)

**AI Features Implemented:**

- 🧠 **Grammar & Style Checker** — Fix grammar and clarity
- ✨ **Text Enhancement** — Improve tone and flow
- 📄 **Summarization** — Summarize selected or full text
- ⚡ **Smart Auto-completion** — Generate context-aware continuations
- 💡 **Writing Suggestions** — Provide creative or structural ideas

**Technical Implementation:**

- Integrated **Google Gemini API** (model: `gemini-1.5-flash-latest`)
- AI endpoints built under `/api/ai/*`
- Real-time integration with frontend via Axios
- Handled request rate-limiting and authentication errors
- Interactive UI buttons for each AI feature with loading indicator

> 🤖 Each AI feature is modular and extendable for future improvements.

---

### 5️⃣ Security & Data Protection

- ✅ Input sanitization (to prevent XSS or HTML injection)
- ✅ Rate limiting using Express middleware
- ✅ Secure WebSocket connections
- ✅ Environment variable management (`.env` file)
- ✅ Data validation and structured error responses
- ✅ Document access control via permissions array

> 🔐 All sensitive data (JWT, Gemini keys) are stored in `.env` files, never exposed to client.

---

## 🧰 Tech Stack

| Category           | Technologies Used                                    |
| ------------------ | ---------------------------------------------------- |
| **Frontend**       | React.js, React Quill, Axios, Socket.io-client, Vite |
| **Backend**        | Node.js, Express.js, Mongoose, Socket.io             |
| **Database**       | MongoDB (NoSQL)                                      |
| **AI Integration** | Google Gemini API                                    |
| **Auth**           | JWT (JSON Web Token)                                 |
| **Styling**        | Custom CSS (Crimson-Carbon Theme)                    |

---

## ⚙️ Setup Instructions

### 1️⃣ Clone Repository

```bash
git clone https://github.com/<your-username>/collab-editor.git
cd collab-editor
2️⃣ Install Dependencies
bash
Copy code
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
3️⃣ Setup Environment Variables
In /server/.env:

bash
Copy code
PORT=4000
MONGO_URI=mongodb://127.0.0.1:27017/collabDB
JWT_SECRET=replace_with_a_strong_secret
COOKIE_NAME=collab_token
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest
CLIENT_URL=http://localhost:3000
🔑 Get your free Gemini API key here: https://aistudio.google.com/app/apikey

4️⃣ Run Application
bash
Copy code
# Start backend
cd server
npm run dev

# Start frontend
cd ../client
npm run dev
Visit 👉 http://localhost:3000

💻 Folder Structure
pgsql
Copy code
collab-editor/
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```
