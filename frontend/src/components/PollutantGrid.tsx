import React from 'react';
import { PollutantBreakdown } from '../types';
import { Wind, Activity, Flame, ShieldAlert, CloudDrizzle, Atom } from 'lucide-react';

interface PollutantGridProps {
  pollutants: PollutantBreakdown;
}

export const PollutantGrid: React.FC<PollutantGridProps> = ({ pollutants }) => {
  const cards = [
    {
      name: 'PM2.5',
      fullName: 'Fine Particulate Matter (≤ 2.5 µm)',
      value: pollutants.pm2_5,
      unit: 'µg/m³',
      icon: <Wind size={18} className="text-emerald-500" />,
      safeLimit: 60, // CPCB 24h standard
      desc: 'Penetrates deep into respiratory tract and bloodstream.'
    },
    {
      name: 'PM10',
      fullName: 'Coarse Particulate Matter (≤ 10 µm)',
      value: pollutants.pm10,
      unit: 'µg/m³',
      icon: <Activity size={18} className="text-teal-500" />,
      safeLimit: 100, // CPCB 24h standard
      desc: 'Dust, pollen, and debris irritating nasal passages.'
    },
    {
      name: 'NO₂',
      fullName: 'Nitrogen Dioxide',
      value: pollutants.nitrogen_dioxide,
      unit: 'µg/m³',
      icon: <Flame size={18} className="text-sky-500" />,
      safeLimit: 80,
      desc: 'Combustion gas from vehicular exhausts.'
    },
    {
      name: 'SO₂',
      fullName: 'Sulphur Dioxide',
      value: pollutants.sulphur_dioxide,
      unit: 'µg/m³',
      icon: <CloudDrizzle size={18} className="text-amber-500" />,
      safeLimit: 80,
      desc: 'Formed from industrial fossil fuel burning.'
    },
    {
      name: 'CO',
      fullName: 'Carbon Monoxide',
      value: (pollutants.carbon_monoxide / 1000).toFixed(2), // convert to mg/m3
      unit: 'mg/m³',
      icon: <ShieldAlert size={18} className="text-rose-500" />,
      safeLimit: 2.0,
      desc: 'Colorless gas impeding blood oxygen transportation.'
    },
    {
      name: 'O₃',
      fullName: 'Ground-Level Ozone',
      value: pollutants.ozone,
      unit: 'µg/m³',
      icon: <Atom size={18} className="text-indigo-500" />,
      safeLimit: 100,
      desc: 'Photochemical smog triggering asthma and cough.'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
      {cards.map((c) => {
        const numVal = typeof c.value === 'string' ? parseFloat(c.value) : c.value;
        const ratio = Math.min(1.0, numVal / (c.safeLimit * 2));
        const isElevated = numVal > c.safeLimit;

        return (
          <div
            key={c.name}
            className="glass-panel p-4 rounded-xl border border-slate-200 dark:border-slate-800 glass-card-hover flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80">
                    {c.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">
                      {c.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 block truncate max-w-[130px]">
                      {c.fullName}
                    </span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isElevated
                      ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400'
                      : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {isElevated ? 'Elevated' : 'Within Limit'}
                </span>
              </div>

              {/* Concentration Display */}
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {c.value}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {c.unit}
                </span>
              </div>

              {/* Progress bar vs safe limit */}
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isElevated ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(5, ratio * 100))}%` }}
                />
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              Safe Standard: ≤ {c.safeLimit} {c.unit}
            </p>
          </div>
        );
      })}
    </div>
  );
};
