# TaskFlow - Modern Task Tracking

![Social Preview](social-preview.png)

A high-performance, secure task management application built with Next.js, Firebase Authentication, and Google Cloud SQL (PostgreSQL).

This project demonstrates how to securely share authentication state between the client and server in a fullstack web application using Firebase session cookies and Next.js Server Components.

## Features

- 🔐 **Secure Authentication**: Firebase Auth with server-side session verification via `__session` cookies.
- 🐘 **Reliable Database**: PostgreSQL hosted on Google Cloud SQL.
- ⚡ **Next.js Power**: Utilizing Server Components and Server Actions for a fast, responsive experience.
- 🎨 **Modern UI**: Clean, responsive layout with dark mode support.

## How It Works: Secure Auth State Sharing

This application implements the secure server-side authentication pattern recommended for Next.js and Firebase. Here's the flow:

1.  **Client-side Token Update**: When a user signs in or the ID token changes on the client, the `AuthContext` uses `onIdTokenChanged` to retrieve the latest ID token. (See [AuthContext.tsx](https://github.com/sgnagnarella/FullstackAuthExample/blob/main/src/context/AuthContext.tsx)).
2.  **Session Cookie**: The ID token is synchronized to an HTTP-only (or secure) `__session` cookie using `js-cookie`. (See [AuthContext.tsx](https://github.com/sgnagnarella/FullstackAuthExample/blob/main/src/context/AuthContext.tsx)).
3.  **Server-side Verification**: When a Server Action (like `addTask`) is called, it uses the `getAuthenticatedAppForUser` utility. This utility reads the `__session` cookie and uses Firebase's `initializeServerApp` to verify the token and instantiate an authenticated Firebase app on the server. (See [serverApp.ts](https://github.com/sgnagnarella/FullstackAuthExample/blob/main/src/lib/firebase/serverApp.ts)).
4.  **Authorized Database Access**: The Server Action retrieves the verified `userId` directly from the authenticated server app, ensuring that all database queries are scoped to the correct user without trusting any client-supplied IDs. (See [tasks.ts](https://github.com/sgnagnarella/FullstackAuthExample/blob/main/src/app/actions/tasks.ts)).

## Getting Started

### 1. Prerequisites

- Node.js (v18+)
- A [Firebase Project](https://console.firebase.google.com/)
- A [Google Cloud SQL PostgreSQL Instance](https://console.cloud.google.com/sql/instances)

### 2. Environment Setup

Create a `.env.local` file in the root directory and populate it with your credentials:

```bash
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Database
DB_USER=postgres
DB_PASSWORD="your_password"
DB_NAME=task_tracker
DB_HOST=your_cloud_sql_ip
DB_PORT=5432
```

### 3. Installation

```bash
npm install
```

### 4. Database Setup

#### Option A: Google Cloud SQL (Production-ready)

1.  **Authorize your IP**: In the [Cloud SQL Console](https://console.cloud.google.com/sql/instances), go to **Connections** > **Networking** and add your machine's Public IP to **Authorized networks**.
    
    > [!WARNING]
    > **CRITICAL SECURITY WARNING**: Granting public access even to a specific IP is for **local testing only**. You MUST remove your IP from the Authorized Networks list once you are done testing to keep your database secure. For stable production, use the [Cloud SQL Auth Proxy](https://cloud.google.com/sql/docs/postgres/sql-proxy).

2.  **Initialize Schema**:
    - **Automatic**: Run `node init-db.js` (requires Authorized Network access).
    - **Manual (Cloud SQL Studio)**: Go to **Cloud SQL Studio**, select your database, and paste the contents of [src/lib/schema.sql](https://github.com/sgnagnarella/FullstackAuthExample/blob/main/src/lib/schema.sql).

#### Option B: Local PostgreSQL

If you prefer to work locally, ensure you have PostgreSQL running and update `DB_HOST=localhost` in your `.env.local`. Then run:
```bash
node init-db.js
```

### 5. Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

- `src/app`: Next.js App Router pages and server actions.
- `src/context`: Auth context for managing user session state and cookie synchronization.
- `src/lib`: Database configuration, Firebase SDK initialization, and SQL schema.
- `init-db.js`: Utility script for bootstrapping the database.
