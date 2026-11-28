import React from 'react';
import { AQIStandardResult } from '../types';

interface AQIGaugeProps {
  aqiResult: AQIStandardResult;
  isEstimate?: boolean;
}

export const AQIGauge: React.FC<AQIGaugeProps> = ({ aqiResult, isEstimate }) => {
  const { aqi, category, color, dominant_pollutant, standard } = aqiResult;

  // Max AQI scale is 500
  const normalizedAQI = Math.min(500, Math.max(0, aqi));
  // Angle: -120 deg to +120 deg (240 degree arc)
  const angle = -120 + (normalizedAQI / 500) * 240;

  // SVG arc calculation parameters
  const radius = 80;
  const cx = 110;
  const cy = 110;

  const polarToCartesian = (centerX: number, centerY: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians)
    };
  };

  const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, r, endAngle);
    const end = polarToCartesian(x, y, r, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  };

  const bgArc = describeArc(cx, cy, radius, -120, 120);
  const activeArc = describeArc(cx, cy, radius, -120, angle);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="relative w-56 h-48 flex items-center justify-center">
        <svg width="220" height="200" viewBox="0 0 220 200" className="overflow-visible">
          <defs>
            <linearGradient id="gaugeBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="35%" stopColor="#eab308" />
              <stop offset="65%" stopColor="#f97316" />
              <stop offset="85%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
            <filter id="gaugeShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Background track */}
          <path
            d={bgArc}
            fill="none"
            stroke="currentColor"
            strokeWidth="14"
            strokeLinecap="round"
            className="text-slate-200 dark:text-slate-800"
          />

          {/* Active colored arc */}
          <path
            d={activeArc}
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
            filter="url(#gaugeShadow)"
          />

          {/* Scale Labels */}
          <text x="32" y="165" className="text-[10px] fill-slate-400 font-semibold" textAnchor="middle">0</text>
          <text x="110" y="24" className="text-[10px] fill-slate-400 font-semibold" textAnchor="middle">250</text>
          <text x="188" y="165" className="text-[10px] fill-slate-400 font-semibold" textAnchor="middle">500</text>
        </svg>

        {/* Center AQI Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8 pointer-events-none">
          <span className="text-4xl sm:text-5xl font-black tracking-tight" style={{ color }}>
            {aqi}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mt-0.5">
            {standard} AQI
          </span>
          {isEstimate && (
            <span className="text-[9px] bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-semibold mt-1">
              Methodological Estimate
            </span>
          )}
        </div>
      </div>

      {/* Category Pill and Dominant Pollutant */}
      <div className="mt-1 flex flex-col items-center gap-1.5 text-center">
        <span
          className="px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm"
          style={{ backgroundColor: `${color}20`, color: color, border: `1px solid ${color}40` }}
        >
          {category}
        </span>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Primary Driver: <strong className="text-slate-700 dark:text-slate-200">{dominant_pollutant}</strong>
        </p>
      </div>
    </div>
  );
};
