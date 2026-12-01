# FacultyPulse

A Faculty Anonymous Feedback and Performance Analytics System built using the MERN stack.

## About the Project

FacultyPulse is my college project. I built it to make the faculty feedback process easier for students and to help faculty and administrators understand feedback through a dashboard.

Students can register, log in and submit feedback about their faculty. Faculty and admins can view feedback data, check reports and compare performance.

The main idea is to keep student details separate from feedback records so students can give their opinions without their identity being attached to the feedback.

## Features

- Student registration and login
- Anonymous faculty feedback
- Faculty and subject selection
- Dashboard with feedback analytics
- Faculty comparison and search
- Feedback reports
- Admin panel
- Light and dark mode
- Role-based access for students, faculty and admins

## Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- HTML and CSS

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

## Project Structure

```text
FacultyPulse/
├── backend/
│   └── server/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── data/
│   │   └── utils/
│   └── package.json
│
└── .gitignore
```

## How to Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/krunal-mojidra-07/FacultyPulse.git
cd FacultyPulse
```

### 2. Start the backend

```bash
cd backend/server
npm install
```

Create a `.env` file in this folder and add your MongoDB connection string and JWT secret.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Run the backend:

```bash
npm run dev
```

### 3. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually `http://localhost:5173`.

## Why I Built This

I wanted to work on a project that solves a problem related to college life while giving me practical experience with React, Node.js, Express and MongoDB.

While building FacultyPulse, I got to work on frontend components, backend APIs, database models, authentication and connecting the frontend with the backend.

## Developer

**Krunal Mojidra**

GitHub: [krunal-mojidra-07](https://github.com/krunal-mojidra-07)

Repository: [FacultyPulse](https://github.com/krunal-mojidra-07/FacultyPulse)
