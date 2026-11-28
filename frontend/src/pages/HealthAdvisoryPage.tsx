import React, { useState } from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { 
  Baby, 
  UserCheck, 
  Briefcase, 
  HeartPulse, 
  Dumbbell, 
  Smile, 
  ShieldAlert, 
  Wind, 
  AlertCircle 
} from 'lucide-react';

export const HealthAdvisoryPage: React.FC = () => {
  const { data, currentCity, standardMode } = useAirSense();
  const [selectedGroup, setSelectedGroup] = useState<
    'general' | 'children' | 'elderly' | 'workers' | 'respiratory' | 'athletes'
  >('general');

  if (!data) return null;

  const activeAQI = standardMode === 'CPCB' ? data.indian_aqi : data.us_aqi;
  const recs = data.recommendations;

  const groups = [
    { id: 'general', title: 'General Adults', icon: <Smile size={18} />, advice: recs.general_adults },
    { id: 'children', title: 'Children & Infants', icon: <Baby size={18} />, advice: recs.children },
    { id: 'elderly', title: 'Senior Citizens', icon: <UserCheck size={18} />, advice: recs.elderly },
    { id: 'workers', title: 'Outdoor Workers', icon: <Briefcase size={18} />, advice: recs.outdoor_workers },
    { id: 'respiratory', title: 'Respiratory Patients', icon: <HeartPulse size={18} />, advice: recs.respiratory_patients },
    { id: 'athletes', title: 'Athletes & Runners', icon: <Dumbbell size={18} />, advice: recs.athletes }
  ];

  const currentGroup = groups.find((g) => g.id === selectedGroup)!;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
          <ShieldAlert size={14} />
          <span>Evidence-Based Protection</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Demographic Health Advisory
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Personalized exposure guidance for {currentCity} based on current AQI of{' '}
          <strong style={{ color: activeAQI.color }}>{activeAQI.aqi} ({activeAQI.category})</strong>.
        </p>
      </div>

      {/* Demographic Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {groups.map((g) => {
          const isActive = selectedGroup === g.id;
          return (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id as any)}
              className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                isActive
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-emerald-400 shadow-md shadow-emerald-500/20'
                  : 'bg-white dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-emerald-500/50'
              }`}
            >
              <div className="p-2 rounded-lg bg-white/10 w-fit mb-2">
                {g.icon}
              </div>
              <span className="font-bold text-xs">
                {g.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tailored Demographic Advice Card */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500">
            {currentGroup.icon}
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Guidance for
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {currentGroup.title}
            </h2>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
            {currentGroup.advice}
          </p>
        </div>
      </div>

      {/* Mask & Ventilation Guidance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mask Protection Guide */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert size={20} className="text-teal-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Mask & Respirator Recommendations
            </h3>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {recs.mask_recommendation}
          </div>
          <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <p><strong>N95 / FFP2:</strong> Traps ≥95% of fine particulate matter (PM2.5). Recommended during poor air quality.</p>
            <p><strong>Surgical Masks:</strong> Stops large droplets, but leaks microscopic particulates around edges.</p>
            <p><strong>Cloth Masks:</strong> Ineffective against fine particulate pollution.</p>
          </div>
        </div>

        {/* Ventilation & Indoor Air Guide */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2">
            <Wind size={20} className="text-sky-500" />
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Indoor Ventilation & Air Purification
            </h3>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {recs.ventilation_advice}
          </div>
          <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <p><strong>True HEPA Purifiers:</strong> Cleans indoor air by removing dust, allergens, and fine particles without generating ozone.</p>
            <p><strong>Timing:</strong> Avoid opening windows during rush hours or early morning fog inversions.</p>
          </div>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3">
        <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
          <strong>Important Health Disclaimer:</strong> {recs.disclaimer}
        </div>
      </div>
    </div>
  );
};
