import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { 
  Home,
  LayoutDashboard, 
  Search, 
  MapPin, 
  Calendar, 
  Bot, 
  ShieldAlert, 
  Bell, 
  Info,
  ChevronRight
} from 'lucide-react';

export type ActivePage = 
  | 'landing' 
  | 'dashboard' 
  | 'compare' 
  | 'map' 
  | 'forecast' 
  | 'chat' 
  | 'health' 
  | 'alerts' 
  | 'about';

interface SidebarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  setActivePage,
  isOpen,
  onClose
}) => {
  const { t } = useLanguage();

  const navItems: { id: ActivePage; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'landing', label: 'Home', icon: <Home size={19} /> },
    { id: 'dashboard', label: t('dashboard'), icon: <LayoutDashboard size={19} /> },
    { id: 'compare', label: t('citySearch'), icon: <Search size={19} /> },
    { id: 'map', label: t('map'), icon: <MapPin size={19} /> },
    { id: 'forecast', label: t('forecast'), icon: <Calendar size={19} /> },
    { id: 'chat', label: t('assistant'), icon: <Bot size={19} />, badge: 'Gemini' },
    { id: 'health', label: t('health'), icon: <ShieldAlert size={19} /> },
    { id: 'alerts', label: t('alerts'), icon: <Bell size={19} /> },
    { id: 'about', label: t('about'), icon: <Info size={19} /> },
  ];

  const handleSelect = (page: ActivePage) => {
    setActivePage(page);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 glass-panel border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between p-4 overflow-y-auto`}
      >
        <div className="space-y-1.5">
          <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Navigation Menu
          </div>
          {navItems.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-slate-400 dark:text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight size={14} className="opacity-80" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Hackathon Info Badge */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-center">
          <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              Hack2Skill Challenge 6
            </span>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
              AirSense AI v1.0
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Copernicus & CPCB Verified
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
