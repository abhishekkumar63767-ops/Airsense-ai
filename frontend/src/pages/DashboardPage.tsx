import React from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { useLanguage } from '../context/LanguageContext';
import { AQIGauge } from '../components/AQIGauge';
import { CleanAirScoreCard } from '../components/CleanAirScoreCard';
import { PollutantGrid } from '../components/PollutantGrid';
import { OutdoorPlannerCard } from '../components/OutdoorPlannerCard';
import { SkeletonDashboard } from '../components/SkeletonLoader';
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
  MapPin, 
  Clock, 
  Download, 
  AlertTriangle, 
  RefreshCw, 
  ShieldCheck, 
  Calendar,
  Layers,
  Printer
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { data, loading, error, refreshData, standardMode, showToast } = useAirSense();
  const { t } = useLanguage();

  if (loading) {
    return <SkeletonDashboard />;
  }

  if (error || !data) {
    return (
      <div className="glass-panel p-8 rounded-2xl border border-rose-200 dark:border-rose-900/50 text-center space-y-4 max-w-lg mx-auto my-12">
        <AlertTriangle size={36} className="text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Failed to Load Air Quality</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">{error || 'Unknown error occurred.'}</p>
        <button
          onClick={refreshData}
          className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm inline-flex items-center gap-2"
        >
          <RefreshCw size={16} /> Retry Now
        </button>
      </div>
    );
  }

  const activeAQI = standardMode === 'CPCB' ? data.indian_aqi : data.us_aqi;

  // Chart data for 24-hour trend
  const chartData = data.hourly_forecast.slice(0, 24).map((h) => ({
    time: h.time.split('T')[1].substring(0, 5),
    aqi: standardMode === 'CPCB' ? (h.in_aqi || 0) : (h.us_aqi || 0),
    pm25: h.pm2_5 || 0,
    pm10: h.pm10 || 0
  }));

  const handleExportCSV = () => {
    const headers = ['Time', 'AQI', 'PM2.5 (ug/m3)', 'PM10 (ug/m3)', 'NO2 (ug/m3)', 'SO2 (ug/m3)', 'CO (ug/m3)', 'O3 (ug/m3)'];
    const rows = data.hourly_forecast.slice(0, 24).map((h) => [
      h.time,
      standardMode === 'CPCB' ? h.in_aqi : h.us_aqi,
      h.pm2_5,
      h.pm10,
      h.nitrogen_dioxide,
      h.sulphur_dioxide,
      h.carbon_monoxide,
      h.ozone
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AirSense_${data.city}_${data.timestamp.replace(/[:]/g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported 24-hour telemetry to CSV!');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Sample demonstration mode warning banner */}
      {data.is_sample_data && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-700 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="shrink-0 text-amber-500" />
            <span>{t('sampleModeNotice')}</span>
          </div>
          <span className="font-bold uppercase tracking-wider text-[10px]">Demonstration</span>
        </div>
      )}

      {/* City Summary Top Card */}
      <div className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <MapPin size={14} />
            <span>{data.country}</span>
            <span>•</span>
            <span>Lat: {data.latitude.toFixed(2)}°, Lon: {data.longitude.toFixed(2)}°</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
            {data.city} Air Quality Intelligence
          </h1>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock size={13} /> {t('lastUpdated')}: {data.timestamp.replace('T', ' ')}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Layers size={13} /> Source: {data.data_source}
            </span>
          </div>
        </div>

        {/* Action Buttons: Export & Print */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Download CSV"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
            title="Print or Save PDF"
          >
            <Printer size={14} />
            <span>Report</span>
          </button>
        </div>
      </div>

      {/* Main Metric Cards: AQI Gauge, Clean Air Score, Health Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Interactive AQI Gauge */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-between glass-card-hover">
          <div className="w-full flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Current Air Quality Index
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              {standardMode === 'CPCB' ? 'Indian CPCB' : 'US EPA'}
            </span>
          </div>
          <AQIGauge aqiResult={activeAQI} isEstimate={activeAQI.is_estimate} />
          <p className="text-xs text-center text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 px-2">
            {activeAQI.health_advisory}
          </p>
        </div>

        {/* Card 2: Clean Air Score */}
        <CleanAirScoreCard score={data.clean_air_score} />

        {/* Card 3: Actionable Safety Guidance */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between glass-card-hover">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-500">
                <ShieldCheck size={18} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {t('safetyAdvice')}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Real-time precautions for {data.city}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">Mask Advice:</strong>
                {data.recommendations.mask_recommendation}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">Ventilation:</strong>
                {data.recommendations.ventilation_advice}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">General Adults:</strong>
                {data.recommendations.general_adults}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 text-[10px] text-slate-400 text-center">
            Informational health advice; see Health Advisory tab for details.
          </div>
        </div>
      </div>

      {/* Pollutant Breakdown Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Key Pollutant Concentrations
          </h2>
          <span className="text-xs text-slate-400">
            CPCB 24-hr Air Quality Standards
          </span>
        </div>
        <PollutantGrid pollutants={data.pollutants} />
      </section>

      {/* Hourly 24-Hour AQI Trend Chart */}
      <section className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              24-Hour Pollution Trend
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hourly trajectory of AQI and fine particulate levels
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
            Next 24 Hours
          </span>
        </div>

        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="aqiColor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b830" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 'dataMax + 20']} />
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
                dataKey="aqi"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#aqiColor)"
                name="AQI"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Smart Outdoor Activity Planner */}
      <OutdoorPlannerCard windows={data.outdoor_planner} />

      {/* 5-Day Forecast Grid Preview */}
      <section className="glass-panel p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-emerald-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Upcoming 5-Day Environmental Outlook
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Copernicus Atmosphere Ensemble
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {data.daily_forecast.map((d, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                  {d.date}
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black" style={{ color: d.color }}>
                    {d.avg_aqi}
                  </span>
                  <span className="text-[10px] text-slate-400">AQI</span>
                </div>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full inline-block mt-1 uppercase"
                  style={{ backgroundColor: `${d.color}20`, color: d.color }}
                >
                  {d.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 line-clamp-2">
                {d.activity_recommendation}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
