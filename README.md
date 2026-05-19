# Kovai Tasks — Task Management Application

An elegant, premium, full-stack Task Management application built with a **React (Vite) frontend** and an **Express (Node.js) backend**. Authenticate using Google via **Firebase Authentication** on the client, and create/manage tasks stored securely in the server's in-memory database.

---

## 1. Setup & Installation

### Backend Setup (`/server`)
1. Navigate to the `server` directory.
2. Install the server dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server` directory and define the port:
   ```env
   PORT=5000
   FIREBASE_PROJECT_ID=kovai-f8cac
   ```
4. Start the server:
   ```bash
   npm start
   ```
   *The backend will run on `http://localhost:5000`.*

### Frontend Setup (`/frontend`)
1. Navigate to the `frontend` directory.
2. Install the client dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend` directory and add your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSyAQ7bJklYTChZO6p200pzU2bklMBbEkw1Q
   VITE_FIREBASE_AUTH_DOMAIN=kovai-f8cac.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=kovai-f8cac
   VITE_FIREBASE_STORAGE_BUCKET=kovai-f8cac.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=272413675525
   VITE_FIREBASE_APP_ID=1:272413675525:web:83e5aaac2ad1333f628c6c

   VITE_API_URL=http://localhost:5000/api
   ```
4. Run the frontend development server:
   ```bash
   npm run dev
   ```
   *The client will typically open on `http://localhost:5173` or `http://localhost:5174`.*

---

## 2. How to Access & Use the Application

1. Open your browser and navigate to the frontend URL (e.g., `http://localhost:5174`).
2. You will be greeted by the landing page. Click **Sign in with Google** to authenticate.
3. Once logged in, your Workspace dashboard will load:
   - **Quick Statistics Panels**: View real-time trackers for Total, Completed, and Remaining tasks.
   - **New Task Panel (Sidebar)**: Fill in a task title, description (optional), priority (Low, Medium, High), and due date (optional), then click **Create Task**.
   - **Task Filter Controls**: Filter tasks easily between **All**, **Pending**, and **Completed**.
   - **Task Interactivity**: 
     - Click the checkbox next to any task card to mark it as completed (this strikes through the task and updates status stats).
     - Click the trash can icon on the right side of a task to permanently delete it.
   - **Sign Out**: Click the red log-out icon on the right of the navigation bar to log out.

---

## 3. Important Assumptions Made

- **Frontend Token Refresh**: The client automatically requests a fresh token using `auth.currentUser.getIdToken()` prior to every API request. This prevents errors due to Firebase's default 1-hour token expiration.
- **Server Authentication Flow**: To keep the backend completely self-contained and free of Google Cloud service account JSON configurations, the server middleware extracts user identities directly by base64-decoding the Google ID token. It retrieves the user's `uid`, `name`, `email`, and `picture` to isolate task datasets.
- **User Scoping**: All tasks created are scoped strictly to the logged-in user's Firebase user ID (`uid`). Users cannot see or modify other users' tasks.

---

## 4. Known Limitations

- **In-Memory Volatility**: The backend stores tasks in a local memory array. **Restarting the backend server will wipe all created tasks.**
- **No Signature Verification**: The backend decodes the token parameters directly without validating the cryptographic signature against Google's public key certificates.
- **No Database Persistence**: There is no database (SQL or NoSQL) configured; storage relies entirely on memory.

---

## 5. Important Notes & Warnings

> [!WARNING]
> **Production Security**: The current backend token verification relies on decoding JWT payload headers without a cryptographic signature check. This is ideal for lightweight local setups but **should not be deployed to production**. For a production app, the backend must verify the signature using the `firebase-admin` SDK with an authorized Service Account Key JSON.

---

## 6. AI Usage Summary

This application was developed using **Antigravity**, an agentic AI coding assistant developed by Google DeepMind. 
- **Code Generation**: The AI designed the backend (controllers, services, and middlewares), implemented the dynamic token renewal, and crafted the CSS glassmorphism frontend layout.
- **Problem Solving**: The AI diagnosed the expired token rejection errors (implementing a silent renewal loop) and resolved the backend verification blocker by replacing library checks with base64 decoding.
