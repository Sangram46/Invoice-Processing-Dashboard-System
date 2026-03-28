# Smart Invoice Processing & Dashboard System

A full-stack MERN application for uploading, processing, and managing invoices with real-time analytics, role-based authentication, and a responsive dashboard.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-8-brightgreen)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## Features

- **Invoice Upload & Processing** — Upload PDF/images, auto-extract invoice number, date, and amount
- **Interactive Dashboard** — Stats cards, monthly revenue chart, status doughnut chart, recent invoices
- **Advanced Search & Filtering** — Search by text, filter by status, date range, and amount range
- **JWT Authentication** — Sign up, sign in, token refresh with httpOnly cookies
- **Role-Based Access** — Admin and User roles with protected routes
- **User Management** — Admin panel to manage users and roles
- **Responsive Design** — Optimized for mobile, tablet, and desktop (Tailwind CSS)
- **Production Ready** — Deployment configs for Netlify (frontend) & Render (backend)

---

## Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS, Chart.js        |
| Backend    | Node.js, Express.js                           |
| Database   | MongoDB with Mongoose ODM                     |
| Auth       | JWT (access + refresh tokens), bcrypt          |
| File Parse | pdf-parse (PDF text extraction)               |
| Deployment | Netlify (frontend), Render (backend)          |

---

## Project Structure

```
├── backend/
│   ├── config/          # DB connection, CORS settings
│   ├── controllers/     # Route handlers (auth, invoice, user, dashboard)
│   ├── middleware/       # Auth, role, upload, error handler, rate limiter
│   ├── models/          # Mongoose schemas (User, Invoice, RefreshToken)
│   ├── routes/          # Express route definitions
│   ├── utils/           # Token generation, PDF parser, seed data
│   ├── uploads/         # Uploaded invoice files
│   └── server.js        # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── contexts/    # Auth context provider
│   │   ├── pages/       # Page components
│   │   ├── services/    # API service layer
│   │   └── utils/       # Formatters and helpers
│   └── index.html
├── netlify.toml         # Netlify deployment config
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **MongoDB** running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/invoice-dashboard.git
cd invoice-dashboard
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Edit `.env` if needed (defaults work with local MongoDB):

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/invoice_dashboard
JWT_ACCESS_SECRET=your_secret_here
JWT_REFRESH_SECRET=your_secret_here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database

This creates the database, sample users, and sample invoices:

```bash
npm run seed
```

**Seed creates these accounts:**

| Role  | Email              | Password   |
|-------|--------------------|------------|
| Admin | admin@example.com  | Admin@123  |
| User  | user@example.com   | User@123   |

### 4. Generate Sample PDFs (for testing upload)

```bash
npm run generate-pdf
```

Sample PDFs will be created in `backend/sample/` — use them to test the upload feature.

### 5. Setup Frontend

```bash
cd ../frontend
npm install
```

### 6. Run Development Servers

**Backend** (from `backend/` directory):
```bash
npm run dev
```
Server runs on `http://localhost:5000`

**Frontend** (from `frontend/` directory):
```bash
npm run dev
```
App runs on `http://localhost:5173`

---

## API Endpoints

### Authentication
| Method | Endpoint          | Description          | Auth |
|--------|-------------------|----------------------|------|
| POST   | /api/auth/signup  | Register new user    | No   |
| POST   | /api/auth/login   | Login                | No   |
| POST   | /api/auth/refresh | Refresh access token | No   |
| POST   | /api/auth/logout  | Logout               | No   |
| GET    | /api/auth/me      | Get current user     | Yes  |

### Invoices
| Method | Endpoint               | Description        | Auth  |
|--------|------------------------|--------------------|-------|
| POST   | /api/invoices/upload   | Upload invoice     | Yes   |
| GET    | /api/invoices          | List invoices      | Yes   |
| GET    | /api/invoices/:id      | Get invoice detail | Yes   |
| PUT    | /api/invoices/:id      | Update invoice     | Yes   |
| DELETE | /api/invoices/:id      | Delete invoice     | Admin |

### Dashboard
| Method | Endpoint             | Description      | Auth |
|--------|----------------------|------------------|------|
| GET    | /api/dashboard/stats | Get analytics    | Yes  |

### Users (Admin Only)
| Method | Endpoint              | Description      | Auth  |
|--------|-----------------------|------------------|-------|
| GET    | /api/users            | List all users   | Admin |
| PATCH  | /api/users/:id/role   | Update user role | Admin |
| DELETE | /api/users/:id        | Delete user      | Admin |

---

## Deployment

### Frontend → Netlify

1. Push code to GitHub
2. Connect repo to Netlify
3. Set build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://your-backend.onrender.com`
5. Update `netlify.toml` redirect URL to your Render backend URL

### Backend → Render

1. Create a new **Web Service** on Render
2. Set:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `node server.js`
3. Add environment variables:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_ACCESS_SECRET` = a strong random string
   - `JWT_REFRESH_SECRET` = a different strong random string
   - `CLIENT_URL` = `https://your-app.netlify.app`

---

## Security Features

- Password hashing with bcrypt (12 rounds)
- JWT access tokens (15-min expiry) + refresh tokens (7-day expiry + rotation)
- Refresh tokens stored in httpOnly cookies and MongoDB
- Rate limiting on API and auth routes
- Helmet security headers
- CORS with whitelist
- Input validation with express-validator
- File type and size validation on uploads
- Role-based route protection

