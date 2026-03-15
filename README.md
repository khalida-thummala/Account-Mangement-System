# Account Management System

## Overview
A full-stack Account Management System that allows users to register, log in, view their account balance, generate transaction statements, and securely transfer money to other users.

## Features
- **User Authentication:** Registration and login using JWT (JSON Web Tokens).
- **Dashboard:** Users can view their current account balance.
- **Money Transfer:** Securely transfer funds to other registered users.
- **Account Statement:** Detailed view of transaction history, displaying both credit and debit transactions.
- **Protected Routes:** Ensure only authenticated users can access account features.

## Tech Stack
### Frontend
- React.js (with Vite)
- React Router DOM
- Axios for API requests
- CSS for styling

### Backend
- Node.js & Express.js
- Supabase (PostgreSQL Database)
- JSON Web Tokens (JWT) for authentication
- bcrypt for password hashing
- dotenv for environment variables

## Project Structure
```text
📦 Account Management System
 ┣ 📂 backend
 ┃ ┣ 📂 config           # Database configuration
 ┃ ┣ 📂 controllers      # API request handlers
 ┃ ┣ 📂 middlewares      # JWT Authentication middleware
 ┃ ┣ 📂 routes           # Express API endpoints
 ┃ ┣ 📜 server.js        # Main Express application server
 ┃ ┣ 📜 .env.example     # Environment variables example
 ┃ ┗ 📜 package.json     # Backend dependencies
 ┗ 📂 frontend
   ┣ 📂 public
   ┣ 📂 src
   ┃ ┣ 📂 assets
   ┃ ┣ 📂 components     # Reusable UI components
   ┃ ┣ 📂 context        # React Context API for global state 
   ┃ ┣ 📂 pages          # Page views (Dashboard, Login, Register, etc.)
   ┃ ┣ 📜 App.jsx        # Root component & Routing
   ┃ ┗ 📜 main.jsx       # React DOM rendering
   ┣ 📜 .env.example     # Environment variables example
   ┗ 📜 package.json     # Frontend dependencies
```

## Setup & Installation

### Prerequisites
- Node.js installed
- Supabase project and database set up

### 1. Database Setup (Supabase)
Create a new Supabase project and execute the required SQL scripts to set up the `users`, `accounts`, and `transactions` tables.

### 2. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` directory with the following variables:
   ```env
   PORT=5000
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   JWT_SECRET=your_jwt_secret
   ```
4. Start the backend development server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `frontend` directory with the following variable (ensure it matches your backend port):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Authenticate an existing user

### Account Management
- `GET /api/account/balance` - View user account balance
- `GET /api/account/statement` - Get the user's transaction history
- `POST /api/account/transfer` - Transfer money to another user
- `GET /api/account/users` - Fetch a list of all other users for transferring funds

## License
This project is open-source and available under the MIT License.
