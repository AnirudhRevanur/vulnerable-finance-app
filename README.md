# Finance App

A modern stock trading application with charts, portfolio management, and social features.

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
node server.js
```

The backend will run on `http://localhost:8080`

### Frontend Setup

**IMPORTANT: You MUST run a local web server. Opening HTML files directly (file://) will NOT work because localStorage requires http:// or https:// protocol.**

#### Option 1: Python (Recommended)
```bash
cd frontend
python3 -m http.server 8000
```
Then open: `http://localhost:8000`

## Features

- 🔐 User authentication (login/signup)
- 📈 Interactive stock charts with Chart.js
- 💰 Buy and sell stocks
- 💬 Stock comments and discussions
- 📊 Portfolio management
- 🎨 Modern, Groww-inspired UI

## Troubleshooting

### localStorage not working
If you see errors about localStorage, make sure you're accessing the app via `http://localhost:8000` and NOT by opening HTML files directly (file:// protocol).

### Backend not connecting
Make sure the backend server is running on port 8080 before accessing the frontend.
