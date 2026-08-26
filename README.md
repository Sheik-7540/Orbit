# Orbit – Real-Time Collaborative Workspace

Orbit is a premium, real-time collaborative workspace inspired by Notion, Google Docs, Slack, and Linear. It allows users to manage workspaces, collaborate on documents inside a rich TipTap editor in real-time, view live collaborator status and presence, chat via instant team messaging, and monitor workspace activity inside a highly polished modern dark mode interface.

---

## 1. System Architecture

Orbit is structured as a full-stack web application with:
- **Frontend client**: Built with React (Vite), TypeScript, Tailwind CSS, Framer Motion, and TipTap Editor.
- **Backend server**: Built with Node.js, Express, and Socket.IO.
- **Database & Services**: Simulated in-memory Firestore-compatible database with mock collections (`users`, `workspaces`, `members`, `documents`, `documentEdits`, `messages`, `notifications`, `activityLogs`).

```
+-----------------------------------------------------------------+
|                         React Client                            |
|  (TipTap Editor, Workspace Switcher, Team Chat, Live Presence)  |
+-----------------------------------------------+-----------------+
                                                |
                        REST APIs (HTTP)        |   Socket.IO (WebSockets)
                        /api/auth, /api/work-   |   real-time chat, sync,
                        spaces, etc.            |   presence tracking
                                                |
+-----------------------------------------------v-----------------+
|                         Node.js Server                          |
|                 (Express.js, Socket.IO Server)                  |
+-----------------------------------------------+-----------------+
                                                |
                                                | Database Operations
                                                |
+-----------------------------------------------v-----------------+
|                    Mock Firestore Database                      |
| (Prepopulated: 10 Workspaces, 50 Documents, 100 Messages, etc.)  |
+-----------------------------------------------------------------+
```

---

## 2. Directory Structure

```
orbit/
├── .gitignore
├── package.json (Root concurrent execution scripts)
├── README.md (This architecture and integration manual)
├── server/
│   ├── package.json
│   └── src/
│       ├── server.js (Server entry point & socket setup)
│       ├── db.js (Mock Firestore database + mock data generators)
│       └── routes/ (REST API routes & controllers)
│           ├── auth.js
│           ├── workspaces.js
│           ├── documents.js
│           ├── messages.js
│           ├── users.js
│           └── notifications.js
└── client/
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.tsx
        ├── index.css
        ├── types/ (Shared TypeScript interfaces)
        ├── contexts/ (AuthContext, SocketContext)
        ├── components/ (Sidebar, Navbar, ChatWindow, RichTextEditor, etc.)
        └── pages/ (LandingPage, AuthPage, Dashboard, WorkspacePage, DocumentPage, TeamChatPage, ProfilePage)
```

---

## 3. Firestore Database Schema

The system uses simulated Firestore collections:
- **`users`**: User records, auth profiles.
- **`workspaces`**: Created workspace metadata (name, slug, owner ID, description).
- **`members`**: Mapping of workspace IDs to user IDs with roles (`owner`, `member`).
- **`documents`**: Document names, contents, parent workspaces, and favorites status.
- **`documentEdits`**: Simple revision timestamps.
- **`messages`**: Workspace-specific team chat logs.
- **`notifications`**: User notifications.
- **`activityLogs`**: Recent user activities across workspaces.

---

## 4. REST Backend API Design

All endpoints are prepended with `/api`.

- **`/auth`**
  - `POST /api/auth/register`: Register user.
  - `POST /api/auth/login`: Login user.
  - `POST /api/auth/logout`: Logout user.
- **`/workspaces`**
  - `GET /api/workspaces`: Get all workspaces.
  - `POST /api/workspaces`: Create workspace.
  - `POST /api/workspaces/:id/invite`: Invite member to workspace.
  - `DELETE /api/workspaces/:id`: Cascading delete workspace (Only owners).
- **`/documents`**
  - `GET /api/documents?workspaceId=ID`: Get documents for a workspace.
  - `POST /api/documents`: Create document.
  - `GET /api/documents/:id`: Retrieve single document.
  - `PUT /api/documents/:id`: Edit document.
  - `DELETE /api/documents/:id`: Delete document.
  - `POST /api/documents/:id/favorite`: Toggle favorite.
- **`/messages`**
  - `GET /api/messages?workspaceId=ID`: Get workspace chat.
  - `POST /api/messages`: Create a text message.
- **`/users`**
  - `GET /api/users`: Get list of workspace users.
  - `PUT /api/users/profile`: Update user profile.
- **`/notifications`**
  - `GET /api/notifications`: Get list of active notifications.

---

## 5. Socket.IO Real-Time Architecture

The Socket.IO configuration operates inside two core room spaces:
1. **Workspace Rooms (`workspace:${workspaceId}`)**:
   - For real-time workspace activity logging and live chat broadcast.
   - For general presence state (who is inside this workspace).
2. **Document Rooms (`document:${documentId}`)**:
   - For synchronized live document edits.
   - Tracking active collaborators inside the editor.
   - Showing `"X is editing..."` indicators.
   - Syncing selection / cursor states.

---

## 6. Firebase Integration Guide

This guide describes how to convert the local mock Firestore implementation to live Firebase services:
1. Create a Firebase Project on the Firebase Console.
2. Enable **Authentication** (Email/Password).
3. Enable **Cloud Firestore** and apply security rules ensuring users can read/write documents if they are workspace members.
4. Download the `firebaseConfig` credentials and paste them into a client-side environment configuration block.
5. Replace the mock HTTP fetch requests in the frontend's services layer with client-side Firestore SDK modules (e.g., `doc()`, `getDocs()`, `addDoc()`).
