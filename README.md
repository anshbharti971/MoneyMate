
# 💰 MoneyMate – Personal Expense Tracker

MoneyMate is a MERN Stack-based Personal Expense Tracker designed to help users manage their daily income and expenses efficiently. It provides an interactive dashboard to track financial activities, manage transactions, and monitor spending.

## 🚀 Features

- 📊 Interactive Dashboard
- 💵 Add Income and Expenses
- ✏️ Edit Transactions
- 🗑️ Delete Transactions
- 📋 View Transaction History
- 📈 Track Income and Expenses
- 💾 Store Data in MongoDB
- 🎨 Professional and Responsive UI

## 🛠️ Tech Stack

**Frontend:**
- React.js
- Vite
- JavaScript
- CSS
- Axios
- Lucide React Icons

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose

## 📁 Project Structure

MoneyMate/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
└── README.md

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd MoneyMate
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start backend:

```bash
npm start
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:

http://localhost:5173

Backend will run at:

http://localhost:5000

## 🔐 Environment Variables

For security reasons, `.env` files are not included in this repository.

Add your own MongoDB connection string before running the backend.

## 🎯 Project Objective

The main objective of MoneyMate is to provide a simple and user-friendly platform for managing personal finances, tracking income and expenses, and maintaining transaction records.

## 👨‍💻 Developer

Developed as a Full Stack Web Development Project using the MERN Stack.

---

⭐ If you like this project, don't forget to star the repository!
