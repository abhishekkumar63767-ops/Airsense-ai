import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 32 }) => {
  return (
    <div className={`flex items-center gap-2.5 font-bold tracking-tight select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform hover:scale-105 duration-200"
      >
        <defs>
          <linearGradient id="airsense-grad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor="#10B981" />
            <stop offset="0.5" stopColor="#06B6D4" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient background ring */}
        <circle cx="24" cy="24" r="22" stroke="url(#airsense-grad)" strokeWidth="2.5" strokeOpacity="0.3" strokeDasharray="4 2" />

        {/* Air & Leaf Wind Flow Paths */}
        <path
          d="M10 24C10 16.268 16.268 10 24 10C29.5 10 34.2 13.2 36.5 17.8"
          stroke="url(#airsense-grad)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M38 24C38 31.732 31.732 38 24 38C18.5 38 13.8 34.8 11.5 30.2"
          stroke="url(#airsense-grad)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Core dynamic pulse node */}
        <circle cx="24" cy="24" r="5" fill="url(#airsense-grad)" filter="url(#glow)" />
        <circle cx="36" cy="18" r="3" fill="#10B981" />
        <circle cx="12" cy="30" r="3" fill="#06B6D4" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="text-xl font-extrabold bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 bg-clip-text text-transparent">
          AirSense<span className="text-emerald-400">.ai</span>
        </span>
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
          Urban Environmental Intel
        </span>
      </div>
    </div>
  );
};
