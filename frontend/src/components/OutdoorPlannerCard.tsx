import React from 'react';
import { OutdoorWindow } from '../types';
import { Footprints, Bike, Dumbbell, ShieldCheck, AlertCircle, Clock } from 'lucide-react';

interface OutdoorPlannerCardProps {
  windows: OutdoorWindow[];
}

export const OutdoorPlannerCard: React.FC<OutdoorPlannerCardProps> = ({ windows }) => {
  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-500">
            <Footprints size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Smart Outdoor Activity Planner
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              AI-driven exercise and outdoor exposure windows for the next 24 hours
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {windows.map((w, idx) => (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors hover:border-emerald-500/50"
          >
            <div className="flex items-start gap-3">
              <div
                className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0"
                style={{ backgroundColor: w.color }}
              />
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                    <Clock size={12} className="text-slate-400" />
                    {w.period}
                  </span>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                    style={{ backgroundColor: `${w.color}20`, color: w.color }}
                  >
                    {w.suitability}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">
                    Avg AQI: {w.avg_aqi}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {w.advisory}
                </p>
              </div>
            </div>

            {/* Recommended Activities tags */}
            <div className="flex items-center gap-1.5 flex-wrap shrink-0">
              {w.recommended_activities.map((act, aIdx) => (
                <span
                  key={aIdx}
                  className="text-[11px] font-medium px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1"
                >
                  {act.toLowerCase().includes('run') && <Footprints size={12} className="text-emerald-500" />}
                  {act.toLowerCase().includes('cycl') && <Bike size={12} className="text-teal-500" />}
                  {act.toLowerCase().includes('indoor') && <Dumbbell size={12} className="text-amber-500" />}
                  {act}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
