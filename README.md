# 🎮 Redence Arena MVP

**Redence Arena** is a modern, high-performance web gaming platform designed for discovering, playing, and managing web-based games. Built with a React + Vite frontend and a Node.js/Express REST backend, it provides a seamless user experience complete with real-time search, game streaming/embedding, user favorites, and admin content management.

---

## ✨ Features

- 🎯 **Interactive Game Discovery**: Browse top games across diverse categories (Action, Arcade, Puzzle, Strategy, etc.) with responsive card grids and hero showcases.
- 🕹️ **In-Browser Game Player**: Play games directly on the platform with interactive game session tracking.
- 🔐 **User Authentication & Profiles**: Full JWT-based signup/login flow with secure token storage and protected routes.
- ⭐ **Favorites & Personal Collections**: Bookmark favorite games for quick access anytime.
- 🔍 **Instant Search & Filtering**: Debounced search and category filtering for fast game discovery.
- ⚡ **Performance & Caching**: Backend query optimization powered by Redis caching (`gameCache`, `userCache`) and API rate-limiting.
- 👑 **Admin Dashboard**: Dedicated management portal for administrators to create, update, and manage game listings and categories.
- 🌐 **External Game Integration**: Service architecture ready to sync and fetch games from external game providers.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS
- **State Management**: Zustand / Custom Stores (`authStore`, `gameStore`)
- **HTTP Client**: Axios with centralized interceptors
- **Routing**: React Router DOM (v6)

### **Backend**
- **Runtime**: Node.js & Express
- **Database**: MongoDB (Mongoose ORM)
- **Caching**: Redis
- **Security**: JWT Authentication, Express Rate Limiter, Input Validation

---

## 📁 Project Structure

```
Redence-Arena/
├── backend/
│   ├── src/
│   │   ├── cache/         # Redis cache wrappers (gameCache, userCache)
│   │   ├── config/        # Database & Redis configuration
│   │   ├── controllers/   # Auth, Game, Favorite, Category, Admin controllers
│   │   ├── middleware/    # Auth verification, rate limiting, error handlers
│   │   ├── models/        # Mongoose schemas (User, Game, Category, Favorite, Session)
│   │   ├── routes/        # Express API endpoints
│   │   ├── services/      # Business logic & external API connectors
│   │   └── validators/    # Request validation middleware
│   ├── .env.example       # Backend environment configuration template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/           # Axios API modules
│   │   ├── components/    # Reusable UI elements, Layouts, & Game components
│   │   ├── hooks/         # Custom React hooks (useAuth, useFavorites, useGames)
│   │   ├── pages/         # Landing, Games, GameDetails, Dashboard, Admin pages
│   │   ├── routes/        # AppRouter & ProtectedRoutes
│   │   └── store/         # Global application state
│   ├── index.html
│   └── package.json
│
└── README.md              # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas)
- [Redis](https://redis.io/) (Optional, for caching layer)

---

### 1️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Open .env and set your MONGODB_URI, JWT_SECRET, and REDIS_URL

# Start backend dev server
npm run dev
```

The backend server runs on `http://localhost:5000` by default.

---

### 2️⃣ Frontend Setup

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

The frontend application runs on `http://localhost:5173`.

---

## 🤝 Contributing & License

Contributions are welcome! Feel free to open issues or submit pull requests.

This project is licensed under the **MIT License**.
