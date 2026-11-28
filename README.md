# AirSense AI – Urban Air Quality Assistant

**Breathe Smarter. Live Healthier.**  
*Built for Hack2Skill Hackathon Challenge 6*

AirSense AI is a full-stack environmental intelligence platform that transforms real-time atmospheric telemetry into actionable health guidance, activity planning, and conversational AI assistance for urban citizens.

---

## Problem Statement
Urban air pollution is an invisible public health crisis. Citizens often see raw AQI numbers without understanding which pollutants are elevated, how different standards (Indian CPCB vs US EPA) apply, when it is safe to exercise outdoors, or what precautions sensitive demographics must take.

## Proposed Solution
AirSense AI unifies real-time satellite and ground-modeled telemetry from the European Copernicus Atmosphere Monitoring Service (CAMS) with documented Indian CPCB breakpoint interpolation, multi-city comparison, geospatial mapping, smart activity planning, and an empathetic bilingual (English & Hindi) AI Assistant powered by Google Gemini.

---

## Key Features
- **Real-Time Air Quality Dashboard**: Live AQI gauge, Clean Air Score (0–100), dominant pollutant identification, and 6-pollutant telemetry cards ($PM_{2.5}, PM_{10}, NO_2, SO_2, CO, O_3$).
- **Dual AQI Standards**: Seamless switching between **Indian CPCB** (with documented linear breakpoint interpolation) and **US EPA** standards.
- **City Search & Comparison**: Global city search with debounced autocomplete, GPS location detection, side-by-side multi-city comparison charts, and persistent local favorites.
- **Interactive Geo-Spatial Map**: Leaflet.js + OpenStreetMap terrain displaying real station markers colored by AQI category without fabricated hotspots.
- **5-Day & 24-Hour Predictive Forecast**: Hourly trend charts and a **Smart Outdoor Activity Planner** recommending optimal windows for running, cycling, and walking.
- **AirSense AI Assistant**: Bilingual (English & Hindi) chatbot using Google Gemini SDK, grounded strictly in live environmental context with an offline rule-based fallback.
- **Demographic Health Advisories**: Tailored guidance for children, elderly, outdoor workers, athletes, and respiratory patients.
- **Smart Alerts & Reports**: Customizable AQI threshold alarms, browser notifications, CSV telemetry export, and printable reports.
- **Offline Sample Mode**: Explicit demonstration fallback when external APIs are unreachable.

---

## System Architecture

```mermaid
flowchart LR
    User["Citizen Browser / Mobile"] -->|"React + Vite + Tailwind"| UI["AirSense AI Frontend"]
    UI -->|"REST API (JSON)"| API["FastAPI Backend"]
    API -->|"Rate Limiter & TTL Cache"| Services["Core Services"]
    Services -->|"Telemetry & Geocoding"| OpenMeteo["Open-Meteo CAMS API"]
    Services -->|"Breakpoint Math"| CPCB["CPCB / US EPA Engine"]
    Services -->|"Conversational AI"| Gemini["Google Gemini SDK"]
    Services -->|"Fallback Engine"| RuleBot["Rule-Based Assistant"]
```

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Recharts, Leaflet.js, Lucide Icons |
| **Backend** | Python 3.11+, FastAPI, Pydantic v2, HTTPX, Uvicorn |
| **AI & APIs** | Google Gemini API (`google-generativeai`), Open-Meteo Air Quality & Geocoding API |
| **Testing** | Pytest, Vitest, React Testing Library, JSDOM |
| **Deployment** | Vercel (Frontend), Render (Backend), GitHub Actions (CI) |

---

## Folder Structure

```text
airsense-ai/
├── .github/workflows/ci.yml    # Automated CI test & build pipeline
├── backend/
│   ├── app/
│   │   ├── core/               # Config, TTL Cache, Rate Limiter
│   │   ├── models/             # Pydantic schemas
│   │   ├── routes/             # FastAPI REST endpoints
│   │   ├── services/           # AQI math, Open-Meteo, Gemini AI, Recommendations
│   │   └── main.py             # Application entry & security middleware
│   ├── tests/                  # Pytest unit & integration tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # AQIGauge, Navbar, Sidebar, PollutantGrid, etc.
│   │   ├── context/            # Theme, Language (EN/HI), AirSense state
│   │   ├── pages/              # Dashboard, Map, Forecast, Chat, Advisory, Alerts, About
│   │   ├── services/           # Typed API client
│   │   ├── tests/              # Vitest component & integration tests
│   │   └── types/              # TypeScript interfaces
│   ├── package.json
│   ├── vercel.json             # Vercel SPA & API proxy config
│   └── vite.config.ts
├── docs/
│   ├── DEMO_SCRIPT.md          # 2–3 min Hackathon demonstration script
│   └── EVALUATION.md           # Mapping to all 6 hackathon criteria
├── .env.example
├── .gitignore
├── render.yaml                 # Render backend deployment blueprint
└── README.md
```

---

## Local Installation & Setup

### Prerequisites
- Python 3.11+
- Node.js 20+ and npm

### 1. Environment Configuration
Copy `.env.example` to `.env` in the root or `backend/` directory:
```bash
cp .env.example backend/.env
```
*(Optional)* Add your `GEMINI_API_KEY` in `backend/.env`. If omitted, the application automatically runs using its built-in rule-based fallback assistant.

### 2. Run the Backend
```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API Swagger documentation is available at `http://localhost:8000/docs`.

### 3. Run the Frontend
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend will launch at `http://localhost:5173` and proxy `/api` requests to the backend.

---

## API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status & cache metrics |
| `GET` | `/api/air-quality` | Live AQI, pollutants, Clean Air Score & planner (`lat`, `lon`, `city`) |
| `GET` | `/api/forecast` | Hourly (48h) and 5-day air quality forecasts |
| `GET` | `/api/cities/search` | Global city autocomplete search (`q`) |
| `GET` | `/api/compare` | Side-by-side comparison across up to 5 cities (`cities`) |
| `GET` | `/api/recommendations` | Demographic health advice (`aqi`, `standard`) |
| `POST` | `/api/chat` | Conversational query to AirSense Assistant |

---

## Automated Testing

### Backend (Pytest)
```bash
backend/.venv/Scripts/pytest backend/tests -v
```
Covers CPCB & US EPA breakpoint interpolation, Clean Air Score bounds, validation, fallback assistant (EN/HI), and payload limits.

### Frontend (Vitest)
```bash
cd frontend
npm test
```
Covers AQI gauge rendering, theme/language/standard toggles, and chatbot interaction.

---

## AQI Calculation Methodology
AirSense AI implements standard **Indian CPCB** linear sub-index interpolation:

$$I_p = \frac{I_{HI} - I_{LO}}{B_{HI} - B_{LO}} \times (C_p - B_{LO}) + I_{LO}$$

- **Categories (CPCB)**: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor (201–300), Very Poor (301–400), Severe (401–500).
- **Clean Air Score (0–100)**: A transparent positive purity score where 100 represents pristine air and 0 represents hazardous air.

---

## Security & Accessibility
- **Security**: Backend-only secret management, 100 KB request size limit, IP sliding-window rate limiting, restricted CORS, and OWASP security headers.
- **Accessibility**: WCAG 2.2 AA contrast, text labels alongside all AQI colors, keyboard navigation, and English/Hindi language switching.

---

## Deployment
- **Backend (Render)**: Deploy using `render.yaml` (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
- **Frontend (Vercel)**: Deploy `frontend/` with `npm run build` (`dist/` output) and `vercel.json` routing.

## Data Sources & Limitations
Atmospheric data is sourced from Open-Meteo (Copernicus CAMS). Forecasts represent modeled estimates and are not a substitute for clinical medical advice.
