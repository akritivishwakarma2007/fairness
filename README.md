# FairScan - Fairness/Bias Detection SaaS MVP

## Structure
```
silver-college-entry-main/  (root)
├── frontend/               (React + Vite + Shadcn - npm run dev)
│   ├── package.json
│   ├── src/ components/ pages/ lib/ api.ts (calls backend)
│   ├── public/
│   └── vite.config.ts
│
├── backend/                (FastAPI + Fairlearn + SQLite)
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── routers/scan.py
│   │   ├── schemas/scan.py
│   │   ├── database.py
│   │   ├── models/scan.py
│   │   └── services/ (fairness_service.py pdf_service.py)
│   ├── uploads/ (temp)
│   └── static/ (PDFs)
│
├── TODO.md                 (root notes)
└── README.md              (this)
```

## Quick Start
1. Backend: `cd backend && python -m venv venv && venv\\Scripts\\activate && pip install -r requirements.txt && uvicorn app.main:app --reload --port 8000`
2. Frontend: `npm install && npm run dev` (localhost:5173)

Frontend polls backend API for CSV/Excel bias scans (gender/caste → loan/hire decisions).

## Features
- Fairlearn metrics (parity diff, disparate impact)
- Risk score 0-100, plain-English verdict
- Mitigation ready
- PDF reports with charts
- Zero-cost (SQLite local files)

Deploy: Render.com free (backend), Netlify/Vercel (frontend).

