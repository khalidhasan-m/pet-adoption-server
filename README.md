# 🐾 PawfectMatch API — Pet Adoption Platform (Server)

RESTful backend service for **PawfectMatch** built using **Node.js**, **Express.js**, **BetterAuth**, and **MongoDB with Mongoose**.

---

## 🔗 Live API & Repositories

- **Live Backend API**: [https://pet-adoption-server-gxpn.onrender.com](https://pet-adoption-server-gxpn.onrender.com)
- **Live Frontend**: [https://pet-adoption-client-gamma.vercel.app/](https://pet-adoption-client-gamma.vercel.app/)
- **Server Repo**: [GitHub - pet-adoption-server](https://github.com/khalidhasan-m/pet-adoption-server)
- **Client Repo**: [GitHub - pet-adoption-client](https://github.com/khalidhasan-m/pet-adoption-client)

---

## 🎯 Purpose

Provides secure REST API endpoints for user authentication, pet management, search/filter queries using MongoDB operators (`$regex`, `$in`), and adoption request workflows.

---

## ✨ Key Backend Features

- 🔐 **BetterAuth Integration**: Handles user registration, email/password login, Google OAuth, and HTTPOnly cookie session management.
- 🔍 **MongoDB Operators**: Uses `$regex` for fuzzy name search and `$in` for array species filtering.
- 🔒 **Route Protection**: Custom middleware verifies sessions before processing private actions.
- ⚡ **Adoption Flow & Constraints**: Prevents self-adoption, enforces single-approval per pet, and auto-rejects pending requests when a pet is adopted.
- 🌐 **CORS Configuration**: Supports cross-origin credential passing for production deployment on Render/Vercel.

---

## 📦 NPM Packages Used

- `express` — Fast web framework for Node.js
- `better-auth` — Comprehensive authentication framework
- `mongodb` & `mongoose` — Database driver and ODM
- `cors` — Cross-Origin Resource Sharing
- `dotenv` — Environment variable management
- `nodemon` — Development auto-reloader

---

## 🚀 Local Setup

```bash
# Clone repository
git clone https://github.com/your-username/pet-adoption-server.git
cd pet-adoption-server

# Install dependencies
npm install

# Configure .env file
MONGODB_URI=mongodb+srv://...
BETTER_AUTH_SECRET=your_secret_here
BETTER_AUTH_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:3000
PORT=5000

# Run dev server
npm run dev
```
