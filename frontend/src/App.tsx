import React, { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AirSenseProvider } from './context/AirSenseContext';
import { Navbar } from './components/Navbar';
import { Sidebar, ActivePage } from './components/Sidebar';
import { Toast } from './components/Toast';

import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CityComparisonPage } from './pages/CityComparisonPage';
import { PollutionMapPage } from './pages/PollutionMapPage';
import { ForecastPage } from './pages/ForecastPage';
import { ChatbotPage } from './pages/ChatbotPage';
import { HealthAdvisoryPage } from './pages/HealthAdvisoryPage';
import { SmartAlertsPage } from './pages/SmartAlertsPage';
import { AboutPage } from './pages/AboutPage';

const MainLayout: React.FC = () => {
  const [activePage, setActivePage] = useState<ActivePage>('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activePage) {
      case 'landing':
        return <LandingPage onGetStarted={() => setActivePage('dashboard')} />;
      case 'dashboard':
        return <DashboardPage />;
      case 'compare':
        return <CityComparisonPage />;
      case 'map':
        return <PollutionMapPage />;
      case 'forecast':
        return <ForecastPage />;
      case 'chat':
        return <ChatbotPage />;
      case 'health':
        return <HealthAdvisoryPage />;
      case 'alerts':
        return <SmartAlertsPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onLogoClick={() => setActivePage('landing')}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64 w-full min-w-0 transition-all duration-300">
          {renderContent()}
        </main>
      </div>

      <Toast />

      {/* Accessible Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            AirSense AI © 2026 • Urban Air Quality Assistant for Hack2Skill Challenge 6
          </span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActivePage('about')}
              className="hover:text-emerald-500 transition-colors"
            >
              Methodology & Privacy
            </button>
            <button
              onClick={() => setActivePage('chat')}
              className="hover:text-emerald-500 transition-colors"
            >
              AI Assistant
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AirSenseProvider>
          <MainLayout />
        </AirSenseProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
