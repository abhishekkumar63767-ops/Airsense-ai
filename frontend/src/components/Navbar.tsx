import React from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { Logo } from './Logo';
import { Sun, Moon, MapPin, Globe, RefreshCw, Menu, X } from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  onLogoClick?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, sidebarOpen, onLogoClick }) => {
  const { currentCity, detectUserLocation, refreshData, loading, standardMode, setStandardMode } = useAirSense();
  const { theme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            aria-label="Toggle navigation menu"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <button
            onClick={onLogoClick}
            className="text-left focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg"
            aria-label="Go to AirSense AI Home"
          >
            <Logo size={32} />
          </button>
        </div>

        {/* Center: Current City & Quick Detect */}
        <div className="hidden md:flex items-center gap-3 bg-slate-100/80 dark:bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700">
          <MapPin size={16} className="text-emerald-500 animate-pulse" />
          <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
            {currentCity}
          </span>
          <button
            onClick={detectUserLocation}
            className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-medium pl-1 border-l border-slate-300 dark:border-slate-600"
            title="Detect GPS location"
          >
            {t('detectLocation')}
          </button>
          <button
            onClick={refreshData}
            disabled={loading}
            className="p-1 text-slate-500 hover:text-emerald-500 transition-colors"
            title="Refresh air quality readings"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-emerald-500' : ''} />
          </button>
        </div>

        {/* Right: Standard Selector, Language, Theme */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Standard Toggle (CPCB vs US EPA) */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-semibold">
            <button
              onClick={() => setStandardMode('CPCB')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                standardMode === 'CPCB'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              CPCB (India)
            </button>
            <button
              onClick={() => setStandardMode('US_EPA')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                standardMode === 'US_EPA'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              US EPA
            </button>
          </div>

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1 transition-colors"
            title="Switch Language"
          >
            <Globe size={14} className="text-teal-500" />
            <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none transition-colors"
            aria-label="Toggle dark/light theme"
          >
            {theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-700" />}
          </button>
        </div>
      </div>
    </header>
  );
};
