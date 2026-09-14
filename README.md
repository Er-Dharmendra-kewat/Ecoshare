# EcoShare-AI

EcoShare-AI is an AI-powered platform designed to optimize food and resource redistribution between donors, NGOs, and communities in need.

## Project Structure

```text
EcoShare-AI/
├── frontend/             # React + Vite frontend application
│   ├── public/           # Static assets
│   ├── src/
│   │   ├── assets/       # Images and icons
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # React contexts (e.g. AuthContext)
│   │   ├── pages/        # Views for Donor, NGO, Admin, and Public
│   │   ├── routes/       # Application routing
│   │   └── services/     # API integration & services
│   └── package.json
│
├── backend/              # Node.js / Express backend
│   ├── src/
│   │   ├── config/       # Database and environment configurations
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Auth, role check, and upload middlewares
│   │   ├── models/       # Database schemas & models
│   │   ├── routes/       # Express route definitions
│   │   ├── services/     # AI, OCR, Chat, and Map services
│   │   ├── utils/        # Helper utilities & validators
│   │   └── app.mjs       # Express server entry point
│   └── package.json
│
├── README.md
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB instance (local or Atlas)

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   - Copy `.env` and fill in necessary keys (e.g. `PORT`, `MONGO_URI`, `JWT_SECRET`).
4. Start the backend server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
