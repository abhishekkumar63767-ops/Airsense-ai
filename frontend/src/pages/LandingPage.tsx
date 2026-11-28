import React from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from '../components/Logo';
import { AQIGauge } from '../components/AQIGauge';
import { 
  ArrowRight, 
  ShieldCheck, 
  TrendingUp, 
  Activity, 
  MapPin, 
  Sparkles, 
  Users, 
  CheckCircle,
  Wind
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const { data, standardMode } = useAirSense();
  const { t } = useLanguage();

  const currentAQIResult = data 
    ? (standardMode === 'CPCB' ? data.indian_aqi : data.us_aqi)
    : null;

  const features = [
    {
      title: 'Real-Time Air Intelligence',
      desc: 'Precision atmospheric monitoring incorporating European Copernicus data and CPCB breakpoint algorithms.',
      icon: <Activity className="text-emerald-500" size={24} />
    },
    {
      title: 'Smart Outdoor Planner',
      desc: 'Predictive 24-hour activity suitability windows for runners, cyclists, and families.',
      icon: <TrendingUp className="text-teal-500" size={24} />
    },
    {
      title: 'AirSense AI Assistant',
      desc: 'Empathetic conversational guidance powered by Google Gemini with dual English & Hindi capabilities.',
      icon: <Sparkles className="text-sky-500" size={24} />
    },
    {
      title: 'Demographic Health Advisories',
      desc: 'Tailored exposure precautions for children, the elderly, athletes, and respiratory patients.',
      icon: <ShieldCheck className="text-amber-500" size={24} />
    },
    {
      title: 'Interactive Geo-Spatial Map',
      desc: 'High-definition OpenStreetMap visualization displaying authenticated air quality markers.',
      icon: <MapPin className="text-rose-500" size={24} />
    },
    {
      title: 'Transparent Clean Air Score',
      desc: 'A normalized 0–100 intuitive environmental purity rating for modern urban living.',
      icon: <Wind className="text-indigo-500" size={24} />
    }
  ];

  return (
    <div className="space-y-16 py-6 sm:py-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-16 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white border border-emerald-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={14} />
              Hack2Skill Challenge 6 • Urban AI Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
              Breathe Smarter. <br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 bg-clip-text text-transparent">
                Live Healthier.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              AirSense AI transforms complex environmental telemetry into actionable everyday health intelligence. Monitor urban pollution, plan outdoor routines, and receive personalized safety insights.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-base shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Launch Dashboard</span>
                <ArrowRight size={18} />
              </button>
            </div>

            {/* Quick Stats Banner */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-800">
              <div>
                <span className="text-2xl font-black text-emerald-400">100%</span>
                <p className="text-xs text-slate-400 mt-0.5">Real API Telemetry</p>
              </div>
              <div>
                <span className="text-2xl font-black text-teal-400">6+</span>
                <p className="text-xs text-slate-400 mt-0.5">Pollutants Monitored</p>
              </div>
              <div>
                <span className="text-2xl font-black text-sky-400">CPCB & EPA</span>
                <p className="text-xs text-slate-400 mt-0.5">Dual Standards</p>
              </div>
            </div>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md glass-panel p-6 rounded-3xl bg-slate-900/80 border border-slate-700/80 shadow-2xl relative">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-bold text-slate-300">Live Reading Preview</span>
                </div>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full">
                  {data?.city || 'Bengaluru'}
                </span>
              </div>

              {currentAQIResult ? (
                <div className="py-2">
                  <AQIGauge aqiResult={currentAQIResult} />
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                  Loading real-time readings...
                </div>
              )}

              <div className="mt-2 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <span>Clean Air Score: <strong className="text-emerald-400">{data?.clean_air_score.score || 82}/100</strong></span>
                <button
                  onClick={onGetStarted}
                  className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1"
                >
                  Explore Details →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Designed for Citizens, Built with Intelligence
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            A comprehensive environmental intelligence platform built for modern urban realities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 glass-card-hover flex flex-col justify-between"
            >
              <div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800/80 w-fit mb-4">
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Environmental Impact Section */}
      <section className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 bg-gradient-to-r from-emerald-50/50 via-teal-50/30 to-sky-50/50 dark:from-slate-900/50 dark:via-slate-900/30 dark:to-slate-900/50">
        <div className="max-w-4xl mx-auto space-y-6 text-center">
          <div className="inline-flex p-2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <Users size={20} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Why Urban Air Quality Matters
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            According to the World Health Organization, over 90% of the global urban population breathes air exceeding safe guideline thresholds. Fine particulates (PM2.5) contribute to cardiovascular, cerebrovascular, and chronic respiratory disorders. By empowering citizens with predictive timing and actionable exposure guidance, AirSense AI mitigates daily particulate inhalation.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-left">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <CheckCircle size={16} className="text-emerald-500" />
                Preventive Planning
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Avoid peak morning inversions and industrial smog episodes.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <CheckCircle size={16} className="text-teal-500" />
                Vulnerable Protection
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Protect children, elderly parents, and asthma sufferers.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <CheckCircle size={16} className="text-sky-500" />
                Science-Backed
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Direct breakpoint interpolation from CPCB and US EPA rules.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
