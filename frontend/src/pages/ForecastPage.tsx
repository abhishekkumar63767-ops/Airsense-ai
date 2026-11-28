import React, { useState } from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { OutdoorPlannerCard } from '../components/OutdoorPlannerCard';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';
import { 
  Calendar, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Sun, 
  CloudRain, 
  ShieldCheck 
} from 'lucide-react';

export const ForecastPage: React.FC = () => {
  const { data, standardMode } = useAirSense();
  const [selectedMetric, setSelectedMetric] = useState<'aqi' | 'pm25' | 'pm10' | 'no2' | 'o3'>('aqi');

  if (!data) return null;

  // Chart data formatting for next 48 hours
  const hourlyData = data.hourly_forecast.slice(0, 48).map((h) => ({
    time: h.time.split('T')[1].substring(0, 5) + ` (${h.time.split('T')[0].substring(5)})`,
    aqi: standardMode === 'CPCB' ? (h.in_aqi || 0) : (h.us_aqi || 0),
    pm25: h.pm2_5 || 0,
    pm10: h.pm10 || 0,
    no2: h.nitrogen_dioxide || 0,
    o3: h.ozone || 0
  }));

  const metricConfig = {
    aqi: { name: 'Air Quality Index', unit: 'AQI', color: '#10b981', dataKey: 'aqi' },
    pm25: { name: 'PM2.5 Concentration', unit: 'µg/m³', color: '#f59e0b', dataKey: 'pm25' },
    pm10: { name: 'PM10 Concentration', unit: 'µg/m³', color: '#06b6d4', dataKey: 'pm10' },
    no2: { name: 'NO₂ Concentration', unit: 'µg/m³', color: '#8b5cf6', dataKey: 'no2' },
    o3: { name: 'Ozone Concentration', unit: 'µg/m³', color: '#ec4899', dataKey: 'o3' }
  };

  const currentMetric = metricConfig[selectedMetric];

  // Unhealthy warnings detection
  const unhealthyPeriods = data.hourly_forecast.slice(0, 24).filter(
    (h) => (standardMode === 'CPCB' ? (h.in_aqi || 0) : (h.us_aqi || 0)) > 200
  );

  return (
    <div className="space-y-8">
      {/* Forecast Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
          <Calendar size={14} />
          <span>Predictive Atmospheric Modeling</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Air Quality Forecast & Exposure Planning
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Simulated multi-day and hourly atmospheric dispersion models for {data.city}.
        </p>
      </div>

      {/* Warnings Banner if unhealthy hours predicted */}
      {unhealthyPeriods.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900 flex items-start gap-3">
          <AlertTriangle size={20} className="text-rose-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">
              Unhealthy Air Quality Surge Predicted in {data.city}
            </h4>
            <p className="text-xs text-rose-700 dark:text-rose-300">
              Atmospheric stagnation is predicted to cause AQI values to surpass 200 during {unhealthyPeriods.length} hours in the upcoming 24-hour cycle. Sensitive demographics should avoid outdoor training during these peaks.
            </p>
          </div>
        </div>
      )}

      {/* 5-Day Extended Daily Forecast Grid */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-teal-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              5-Day Comprehensive Forecast
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Copernicus Atmosphere Ensemble (CAMS)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {data.daily_forecast.map((df, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-3"
            >
              <div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
                  {df.date}
                </span>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black" style={{ color: df.color }}>
                    {df.avg_aqi}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">AQI</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Range: {df.min_aqi} – {df.max_aqi}
                </div>
                <span
                  className="mt-2 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase"
                  style={{ backgroundColor: `${df.color}20`, color: df.color }}
                >
                  {df.category}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                {df.activity_recommendation}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hourly Trend Chart with Metric Switcher */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock size={18} className="text-emerald-500" />
              Hourly Trajectory (Next 48 Hours)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Interactive timeline of atmospheric pollutant concentrations
            </p>
          </div>

          {/* Metric Selector Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['aqi', 'pm25', 'pm10', 'no2', 'o3'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMetric(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                  selectedMetric === m
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="metricGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentMetric.color} stopOpacity={0.6}/>
                  <stop offset="95%" stopColor={currentMetric.color} stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b830" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} interval={4} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 'dataMax + 10']} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Area
                type="monotone"
                dataKey={currentMetric.dataKey}
                stroke={currentMetric.color}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#metricGrad)"
                name={`${currentMetric.name} (${currentMetric.unit})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Smart Outdoor Activity Planner */}
      <OutdoorPlannerCard windows={data.outdoor_planner} />
    </div>
  );
};
