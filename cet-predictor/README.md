# 🎓 CET Predictor — MHT-CET College Predictor

A full-stack web application for MHT-CET aspirants to predict their engineering college admissions based on percentile and category, with PDF extraction, cutoff data, placement stats, and college comparison.

---

## 🏗️ Project Structure

```
cet-predictor/
├── frontend/                 # Next.js 14 App Router
│   ├── app/
│   │   ├── page.tsx          # Home with Manual + PDF Input
│   │   ├── predict/          # Results page
│   │   ├── colleges/         # College listing
│   │   │   └── [slug]/       # Individual college detail
│   │   ├── compare/          # Side-by-side comparison
│   │   ├── cutoffs/          # Cutoff data table
│   │   ├── sitemap.ts        # Auto-generated sitemap
│   │   └── robots.ts         # robots.txt
│   ├── components/
│   │   └── shared/           # Navbar, Footer, AdSlot, Badges
│   ├── data/
│   │   ├── colleges.json     # 15 Maharashtra colleges
│   │   └── cutoffs.json      # 2022–2024 cutoff records
│   ├── lib/
│   │   └── predictor.ts      # Prediction logic
│   └── types/
│       └── index.ts          # TypeScript interfaces
│
└── backend/                  # Flask REST API
    ├── app.py                # All routes + PDF extraction
    ├── requirements.txt
    └── .env.example
```

---

## ⚡ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Flask + Flask-CORS |
| PDF Extraction | pdfplumber |
| Database | SQLite (logging only) |
| Deployment | Vercel (frontend) + Railway/Render (backend) |

---

## 🚀 Local Development Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- npm or yarn

---

### 1. Clone & Setup Frontend

```bash
cd cet-predictor/frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend runs at → **http://localhost:3000**

---

### 2. Setup Flask Backend

```bash
cd cet-predictor/backend

# Create virtual environment
python -m venv venv

# Activate (Mac/Linux)
source venv/bin/activate

# Activate (Windows)
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file
cp .env.example .env

# Run the server
python app.py
```

Backend runs at → **http://localhost:5000**

---

### 3. Run Both Simultaneously

**Option A — Two terminals:**
```bash
# Terminal 1
cd frontend && npm run dev

# Terminal 2
cd backend && source venv/bin/activate && python app.py
```

**Option B — Using concurrently (install once):**
```bash
npm install -g concurrently

# From project root
concurrently \
  "cd frontend && npm run dev" \
  "cd backend && source venv/bin/activate && python app.py"
```

---

## 🔌 Flask API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/extract-pdf` | Extract student data from PDF |
| POST | `/api/predict` | Get college predictions |
| GET | `/api/colleges` | List all colleges |
| GET | `/api/colleges/:slug` | Single college detail |
| GET | `/api/cutoffs` | Cutoff data with filters |
| GET | `/api/stats` | Extraction/prediction stats |

### POST `/api/extract-pdf`
```
Content-Type: multipart/form-data
Body: pdf=<file>

Response:
{
  "success": true,
  "data": {
    "name": "Rahul Sharma",
    "rollNumber": "MH12345678",
    "percentile": 97.85,
    "category": "OBC",
    "score": 148.5,
    "applicationNumber": "12345678901"
  }
}
```

### POST `/api/predict`
```json
{
  "percentile": 97.85,
  "category": "OBC",
  "district": "Pune",
  "branch": "Computer Engineering"
}
```

### GET `/api/cutoffs`
```
/api/cutoffs?category=Open&year=2024&round=Round1&collegeId=coep
```

---

## 🎯 Predictor Logic

| Label | Condition |
|-------|-----------|
| ✅ Safe | Student percentile ≥ previous year cutoff |
| ⚠️ Moderate | Within 3 percentile below cutoff |
| 🎯 Ambitious | Within 6 percentile below cutoff |

Results are sorted: **Safe → Moderate → Ambitious**, then by gap descending within each group.

---

## 📄 PDF Extraction Logic

The Flask backend uses `pdfplumber` to extract text and then applies regex patterns to find:

1. **Percentile** — Matches patterns like `Percentile: 97.854321` or `PCM Percentile Score: 97.85`
2. **Name** — Matches `Candidate's Name: RAHUL SHARMA`
3. **Roll/Seat Number** — Matches alphanumeric roll numbers
4. **Category** — Matches OPEN, OBC, SC, ST, VJ, NT1-3, EWS, TFWS
5. **Score** — Matches raw marks out of 200
6. **Application Number** — Matches 10-14 digit app numbers

**Fallback:** If extraction fails (image PDF, wrong format, no percentile found), the frontend gracefully shows a message and switches to the manual input tab.

---

## 🗂️ Adding More Colleges / Cutoffs

### colleges.json
Add a new object to the array following this structure:
```json
{
  "id": "unique-id",
  "slug": "url-friendly-slug",
  "name": "Full College Name",
  "shortName": "SHORT",
  "location": "City",
  "district": "District",
  "university": "Affiliated University",
  "type": "Government | Aided | Unaided",
  "naacGrade": "A+",
  "established": 1990,
  "website": "https://...",
  "description": "...",
  "facilities": ["Library", "Labs"],
  "branches": [
    { "name": "Computer Engineering", "seats": 60, "fees": 25000, "duration": 4 }
  ],
  "placements": [...],
  "ranking": [...]
}
```

### cutoffs.json
Add records following:
```json
{
  "collegeId": "unique-id",
  "collegeName": "Short Display Name",
  "branch": "Computer Engineering",
  "category": "Open",
  "year": 2024,
  "round": "Round1",
  "cutoffPercentile": 98.45
}
```

---

## 🌐 Deployment

### Frontend — Vercel

```bash
# Install Vercel CLI
npm i -g vercel

cd frontend
vercel

# Set environment variables in Vercel dashboard:
# NEXT_PUBLIC_API_URL = https://your-backend.railway.app
```

### Backend — Railway (Recommended)

1. Push backend to GitHub
2. Create new project on [railway.app](https://railway.app)
3. Connect GitHub repo, set root to `/backend`
4. Add environment variables:
   ```
   FLASK_ENV=production
   SECRET_KEY=your-production-secret
   PORT=5000
   ```
5. Railway auto-detects Python and installs `requirements.txt`

### Backend — Render (Alternative)

1. Create new **Web Service** on [render.com](https://render.com)
2. Connect repo, set:
   - **Root Directory:** `backend`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
3. Add environment variables

### Backend — Self-Hosted (VPS)

```bash
# Using gunicorn + nginx
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Nginx config (sites-available/cetpredictor)
server {
    listen 80;
    server_name api.cetpredictor.in;
    
    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🔧 Environment Variables

### Frontend (`frontend/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

### Backend (`backend/.env`)
```env
FLASK_ENV=development
FLASK_APP=app.py
SECRET_KEY=your-secret-key
PORT=5000
```

---

## 📊 SEO Checklist

- ✅ Metadata on every page (title, description, keywords)
- ✅ OpenGraph tags for social sharing
- ✅ Twitter Card metadata
- ✅ Auto-generated `sitemap.xml` via Next.js route
- ✅ `robots.txt` via Next.js route
- ✅ JSON-LD structured data (WebApplication schema)
- ✅ Semantic HTML headings (h1, h2, h3)
- ✅ Dynamic OG metadata per college page
- ✅ Fast loading — JSON data, no external DB calls on frontend

**Target Keywords:**
- `MHT CET college predictor` (primary)
- `MHT CET cutoff 2024`
- `engineering college Maharashtra`
- `CAP round closing cutoff`
- `MHT CET percentile predictor`

---

## 💰 Google AdSense Integration

AdSlot placeholders are already in place. To activate:

1. Sign up at [adsense.google.com](https://adsense.google.com)
2. Get your Publisher ID (e.g., `ca-pub-XXXXXXXXXXXXXXXX`)
3. Add to `frontend/app/layout.tsx` `<head>`:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXX" crossOrigin="anonymous"></script>
   ```
4. Replace `AdSlot` component with real AdSense units using your slot IDs

---

## 🧪 Testing PDF Extraction

```bash
# Test with curl
curl -X POST http://localhost:5000/api/extract-pdf \
  -F "pdf=@/path/to/mhtcet_result.pdf"

# Health check
curl http://localhost:5000/api/health

# Test prediction
curl -X POST http://localhost:5000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"percentile": 97.85, "category": "Open"}'
```

---

## 📝 License

MIT License — Free to use for educational purposes.

---

## ⚠️ Disclaimer

CET Predictor uses previous year cutoff data for predictions. Actual 2025 MHT-CET cutoffs may vary based on seat availability, number of applicants, and other factors. Always verify admission eligibility with the official Maharashtra CET Cell website: [cetcell.mahacet.org](https://cetcell.mahacet.org)
