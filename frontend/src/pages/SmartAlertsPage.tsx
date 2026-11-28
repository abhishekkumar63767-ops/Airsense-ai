import React, { useState } from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { Bell, BellRing, Shield, Check, AlertTriangle, Smartphone } from 'lucide-react';

export const SmartAlertsPage: React.FC = () => {
  const { alertSettings, updateAlertSettings, data, currentCity, showToast } = useAirSense();
  const [testTriggered, setTestTriggered] = useState(false);

  const handleRequestPermission = async () => {
    if (!('Notification' in window)) {
      showToast('Browser notifications are not supported in this browser.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      updateAlertSettings({ browserNotifications: true });
      showToast('Browser notification permission granted!');
      new Notification('AirSense AI Notifications Activated', {
        body: `You will now receive alerts whenever AQI in ${currentCity} exceeds ${alertSettings.threshold}.`,
        icon: '/vite.svg'
      });
    } else {
      updateAlertSettings({ browserNotifications: false });
      showToast('Notification permission denied.');
    }
  };

  const handleSimulateAlert = () => {
    setTestTriggered(true);
    showToast(`⚠️ Simulated Alert: AQI exceeded ${alertSettings.threshold}!`);
    if (alertSettings.browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(`AirSense Test Alert: ${currentCity}`, {
        body: `Simulated pollution warning: AQI is above your threshold (${alertSettings.threshold}).`,
        icon: '/vite.svg'
      });
    }
    setTimeout(() => setTestTriggered(false), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
          <Bell size={14} />
          <span>Real-Time Alert Intelligence</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Smart Pollution Alerts & Notifications
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure proactive pollution threshold alarms for {currentCity} and active tabs.
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-8">
        {/* Toggle Master Alert */}
        <div className="flex items-center justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              In-App Pollution Alarms
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Receive live alerts when air quality crosses your designated safety boundary
            </p>
          </div>
          <button
            onClick={() => updateAlertSettings({ enabled: !alertSettings.enabled })}
            className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none ${
              alertSettings.enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                alertSettings.enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Custom AQI Threshold Slider */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                AQI Alert Trigger Threshold
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Alert will trigger whenever AQI reaches or exceeds this level
              </p>
            </div>
            <span className="text-xl font-extrabold text-emerald-500">
              {alertSettings.threshold} AQI
            </span>
          </div>

          <input
            type="range"
            min="50"
            max="350"
            step="25"
            value={alertSettings.threshold}
            onChange={(e) => updateAlertSettings({ threshold: parseInt(e.target.value) })}
            className="w-full accent-emerald-500 cursor-pointer"
          />

          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
            <span>50 (Moderate)</span>
            <span>100 (Sensitive)</span>
            <span>150 (Unhealthy)</span>
            <span>200 (Poor)</span>
            <span>300+ (Severe)</span>
          </div>
        </div>

        {/* Browser Notifications Integration */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-500">
              <Smartphone size={20} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                Browser System Notifications
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Display desktop notifications even when working in other tabs
              </p>
            </div>
          </div>

          <button
            onClick={handleRequestPermission}
            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-colors shrink-0 flex items-center justify-center gap-1.5"
          >
            <BellRing size={14} />
            <span>Enable Notifications</span>
          </button>
        </div>

        {/* Simulation / Test Button */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Verify alert pipeline with a simulated pulse
          </span>
          <button
            onClick={handleSimulateAlert}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors"
          >
            {testTriggered ? 'Testing...' : 'Test Trigger Alert'}
          </button>
        </div>
      </div>
    </div>
  );
};
