# DevBlog MERN Prototype

A modern, full-stack blogging platform built with the MERN stack (MongoDB, Express, React, Node.js).

## Features
- User authentication (register, login, profile)
- Create, edit, and delete blog posts
- Upload images and video to posts
- Tag-based filtering and search
- Like and comment on posts
- User dashboard with analytics
- Responsive, professional UI (Tailwind CSS)
- Scalable codebase for learning or production

## Tech Stack
- **Frontend:** React, Redux Toolkit, Axios, Tailwind CSS
- **Backend:** Node.js, Express, MongoDB, Mongoose
- **Media:** Multer & Cloudinary for file uploads
- **Auth:** JWT (with HTTP-only cookies)

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/SarveshShahane/DevBlog.git
   cd DevBlog
   ```

2. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure environment variables:**
   - Copy `.env.example` to `.env` in both `backend` and `frontend` folders and fill in required values (MongoDB URI, JWT secret, Cloudinary keys, etc).

5. **Start the backend server:**
   ```bash
   cd ../backend
   npm run dev
   ```

6. **Start the frontend dev server:**
   ```bash
   cd ../frontend
   npm start
   ```

7. **Visit the app:**
   - Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage
- Register a new account or login.
- Create posts with images and/or video.
- Browse, like, and comment on posts.
- Filter posts by tags or search.
- View your dashboard for analytics and recent activity.

## Folder Structure
```
DevBlog/
  backend/      # Express API, MongoDB models, controllers, routes
  frontend/     # React app, Redux, components, features
```

## License
MIT
