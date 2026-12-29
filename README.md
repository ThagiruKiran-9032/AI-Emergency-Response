# AI Emergency Response & Disaster Simulation Platform

A full-stack emergency command platform that converts building blueprints into interactive campus models and supports real-time hazard, crowd, evacuation, and responder simulations.

## Features

- Blueprint and floor-plan upload with AI vision extraction
- Interactive facility and room map
- Fire, gas leak, earthquake, and evacuation simulations
- Crowd metrics and dynamic route planning
- IoT sensor and HVAC control views
- Drone fleet monitoring
- Incident reporting and analytics
- AI situation analysis and public broadcast alerts
- Responder mobile and what-if sandbox views

## Technology Stack

**Frontend**

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

**Backend**

- Python
- FastAPI
- Pydantic
- NetworkX
- OpenCV
- NumPy
- Pillow
- PyMuPDF

## Project Structure

```text
AI-Emergency-Response/
├── backend/
│   ├── models/
│   ├── routers/
│   ├── services/
│   ├── tests/
│   ├── main.py
│   └── requirements.txt
└── frontend/
    ├── src/
    └── package.json
```

## Prerequisites

- Python 3.10 or newer
- Node.js 18 or newer
- npm

## Getting Started

### 1. Start the backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python main.py
```

You can also start the same FastAPI backend directly with Uvicorn:

```powershell
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API documentation is available at `http://127.0.0.1:8000/docs`.

### 2. Start the frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The Vite development server proxies `/api` requests to the FastAPI backend on port `8000`.

## Available Commands

### Frontend

```powershell
npm run dev
npm run build
npm run preview
```

### Backend

```powershell
python main.py
python -m unittest discover -s tests -p "test_*.py"
```

## API Health Check

```text
GET http://127.0.0.1:8000/api/health
```
