import React from 'react';
import { CleanAirScore } from '../types';
import { Sparkles, Info } from 'lucide-react';

interface CleanAirScoreCardProps {
  score: CleanAirScore;
}

export const CleanAirScoreCard: React.FC<CleanAirScoreCardProps> = ({ score }) => {
  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between border border-slate-200 dark:border-slate-800 glass-card-hover">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-500">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Clean Air Score
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Transparent 0–100 Environmental Metric
              </p>
            </div>
          </div>
          <span
            className="text-xs font-bold px-2.5 py-1 rounded-full uppercase"
            style={{ backgroundColor: `${score.color}20`, color: score.color }}
          >
            {score.rating}
          </span>
        </div>

        {/* Score & Progress Bar */}
        <div className="mt-4 flex items-baseline gap-2">
          <span className="text-4xl font-extrabold tracking-tight" style={{ color: score.color }}>
            {score.score}
          </span>
          <span className="text-sm font-semibold text-slate-400">/ 100</span>
        </div>

        {/* Dynamic score gradient track */}
        <div className="w-full bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden mt-2">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{
              width: `${score.score}%`,
              backgroundColor: score.color
            }}
          />
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
          {score.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 text-[11px] text-slate-400">
        <Info size={13} className="shrink-0" />
        <span>Higher score = cleaner and healthier air. Distinct from official AQI.</span>
      </div>
    </div>
  );
};
