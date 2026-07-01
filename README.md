# 🏦 BankPro — Full Stack Bank Account Management System

> **SyntecXHub Internship — Project 3: Bank Account Management**

A production-grade, secure banking application built with the **MERN Stack**
featuring JWT authentication, real-time balance updates, transaction analytics,
and professional UI — similar to real banking software used in industry.

---

## 🚀 Live Demo
- 🌐 Frontend: [Deploy on Vercel]
- ⚙️ Backend API: [Deploy on Render]
- 🗄️ Database: MongoDB Atlas / Local Compass

---

## 🛠️ Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 18, Tailwind CSS, Recharts, React Router  |
| Backend    | Node.js, Express.js                             |
| Database   | MongoDB, Mongoose                               |
| Auth       | JWT (Access + Refresh Tokens), bcryptjs         |
| Security   | Helmet, Rate Limiting, Mongo Sanitize, CORS     |
| Email      | Nodemailer (optional)                           |
| Scheduler  | node-cron (monthly reports)                     |

---

## ✨ Features

### 🔐 Security
- JWT access + refresh token rotation
- bcrypt password hashing (12 salt rounds)
- Rate limiting (brute-force protection)
- Helmet HTTP security headers
- MongoDB NoSQL injection prevention
- Input validation via express-validator

### 💳 Banking Features
- ✅ User Registration & Secure Login
- ✅ Create Bank Accounts (Savings/Checking/Business)
- ✅ Deposit Money
- ✅ Withdraw Money (with balance validation)
- ✅ Transfer Money between accounts
- ✅ Transaction History with filtering
- ✅ Account Balance Dashboard
- ✅ Monthly Analytics Charts (Recharts)
- ✅ Spending by Category (Pie Chart)
- ✅ Profile Management + Password Change

---

## ⚡ Quick Start (Local)

### Prerequisites
- Node.js v18+
- MongoDB Compass (local) OR MongoDB Atlas account

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/BankPro-FullStack.git
cd BankPro-FullStack
```

### 2. Backend Setup
```bash
cd backend
npm install
copy .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bankpro
JWT_SECRET=your_strong_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm start
```

Open: **http://localhost:3000**

---

## 📁 Project Structure

bankpro/
├── backend/
│   ├── config/         # DB configuration
│   ├── controllers/    # Business logic
│   │   ├── authController.js
│   │   ├── accountController.js
│   │   ├── transactionController.js
│   │   ├── analyticsController.js
│   │   └── userController.js
│   ├── middleware/     # Auth + error handling
│   ├── models/         # MongoDB schemas
│   │   ├── User.js
│   │   ├── Account.js
│   │   └── Transaction.js
│   ├── routes/         # API endpoints
│   ├── utils/          # JWT + email helpers
│   └── server.js
│
└── frontend/
└── src/
├── pages/          # All 8 pages
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── Transactions.jsx
│   ├── Transfer.jsx
│   ├── AccountDetails.jsx
│   ├── Analytics.jsx
│   └── Profile.jsx
├── components/     # Reusable UI
├── context/        # Auth context
└── services/       # Axios API client



---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh token |
| GET | `/api/auth/me` | Current user |

### Accounts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/accounts` | Get my accounts |
| POST | `/api/accounts` | Create account |
| POST | `/api/accounts/:id/deposit` | Deposit money |
| POST | `/api/accounts/:id/withdraw` | Withdraw money |
| POST | `/api/accounts/transfer` | Transfer funds |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Transaction history |
| GET | `/api/transactions/:id` | Single transaction |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/summary` | Dashboard data |
| GET | `/api/analytics/monthly` | 6-month chart |
| GET | `/api/analytics/categories` | Spending breakdown |

---

## 👨‍💻 Developer

**Mohammad Ejaz Mehendi**
- 🎓 B.Tech CSE — Ramdeobaba University (CGPA: 9.36/10)
- 💼 Software Development Intern @ SyntecXHub
- 🔗 LinkedIn: [mohammad-ejaz-mehendi](https://linkedin.com/in/mohammad-ejaz-mehendi-752584365)
- 🐙 GitHub: [ejazmehendi123-cell](https://github.com/ejazmehendi123-cell)

---