import React from 'react';
import { Logo } from '../components/Logo';
import { 
  Info, 
  Cpu, 
  ShieldCheck, 
  Layers, 
  ExternalLink, 
  Sparkles, 
  Database,
  Lock
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Brand Header */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
        <div className="flex justify-center">
          <Logo size={48} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
          AirSense AI Platform
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Developed for Hack2Skill Hackathon Challenge 6 as a production-ready, accessible, and intelligent environmental health assistant for Indian and global citizens.
        </p>
      </div>

      {/* Architecture & Tech Stack */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex items-center gap-2">
          <Cpu className="text-emerald-500" size={22} />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Architecture & Technology Stack
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
              Frontend Layer
            </h3>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <li>• React 18 with Vite & TypeScript</li>
              <li>• Tailwind CSS with Dark/Light Glassmorphism</li>
              <li>• Recharts responsive data visualizations</li>
              <li>• Leaflet.js with OpenStreetMap mapping</li>
              <li>• Lucide React modern iconography</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="font-bold text-sm text-teal-600 dark:text-teal-400">
              Backend & AI Layer
            </h3>
            <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <li>• Python 3.11+ with FastAPI & Uvicorn</li>
              <li>• Pydantic v2 strict request/response validation</li>
              <li>• Google Gemini AI conversational engine</li>
              <li>• Deterministic rule-based fallback assistant</li>
              <li>• Thread-safe TTL caching & rate limiting</li>
            </ul>
          </div>
        </div>
      </section>

      {/* AQI Calculation & Methodology */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="text-sky-500" size={22} />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            AQI Calculation Methodology
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          AirSense AI calculates air quality according to official Central Pollution Control Board (CPCB) standards for India, as well as the United States Environmental Protection Agency (US EPA) standard.
        </p>

        <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto">
          Ip = [ (I_hi - I_lo) / (B_hi - B_lo) ] * (Cp - B_lo) + I_lo
        </div>

        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
          <p>• <strong>Breakpoint Interpolation:</strong> Exact linear sub-index interpolation across PM2.5, PM10, NO2, SO2, CO, and O3 breakpoints.</p>
          <p>• <strong>CPCB Standard Rule:</strong> An AQI requires monitoring of at least 3 pollutants with at least one PM (PM2.5 or PM10). If unavailable, AirSense clearly marks results as a methodological estimate.</p>
          <p>• <strong>Clean Air Score:</strong> A transparent 0 to 100 environmental index distinct from official AQI where higher values represent cleaner air.</p>
        </div>
      </section>

      {/* Security & Privacy */}
      <section className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="text-amber-500" size={22} />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Security & Privacy Commitment
          </h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          AirSense AI follows OWASP security best practices:
        </p>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
          <li>• <strong>Zero Sensitive Data Stored:</strong> No personal medical records or passwords are collected.</li>
          <li>• <strong>Backend Secret Isolation:</strong> Gemini API keys are never exposed in frontend code.</li>
          <li>• <strong>CORS & Rate Limiting:</strong> Enforces restricted origin domains and protects against excessive API requests.</li>
          <li>• <strong>Local Processing:</strong> User preferences and favorites are stored exclusively in the browser's localStorage.</li>
        </ul>
      </section>

      {/* Data Limitations */}
      <section className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-1">
        <strong className="text-slate-700 dark:text-slate-300 block">Data Sources & Limitations:</strong>
        <p>
          Telemetry is sourced from the European Copernicus Atmosphere Monitoring Service (CAMS) through Open-Meteo API. Satellite and ground sensor interpolations are subject to sensor availability and atmospheric model margins of error. Recommendations are for informational purposes only.
        </p>
      </section>
    </div>
  );
};
