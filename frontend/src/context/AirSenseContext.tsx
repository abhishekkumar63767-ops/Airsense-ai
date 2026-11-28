import React, { createContext, useContext, useState, useEffect } from 'react';
import { AirQualityResponse, CitySearchItem, AlertSetting } from '../types';
import { fetchAirQuality } from '../services/api';

export type AQIStandardMode = 'CPCB' | 'US_EPA';

interface AirSenseContextType {
  currentCity: string;
  currentLat: number;
  currentLon: number;
  currentCountry: string;
  data: AirQualityResponse | null;
  loading: boolean;
  error: string | null;
  standardMode: AQIStandardMode;
  setStandardMode: (mode: AQIStandardMode) => void;
  favorites: CitySearchItem[];
  toggleFavorite: (city: CitySearchItem) => void;
  isFavorite: (cityName: string) => boolean;
  selectLocation: (city: string, lat: number, lon: number, country?: string) => void;
  detectUserLocation: () => void;
  refreshData: () => void;
  alertSettings: AlertSetting;
  updateAlertSettings: (newSettings: Partial<AlertSetting>) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AirSenseContext = createContext<AirSenseContextType | undefined>(undefined);

// Default starting city: Bengaluru
const DEFAULT_CITY = 'Bengaluru';
const DEFAULT_LAT = 12.9716;
const DEFAULT_LON = 77.5946;
const DEFAULT_COUNTRY = 'India';

export const AirSenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentCity, setCurrentCity] = useState<string>(DEFAULT_CITY);
  const [currentLat, setCurrentLat] = useState<number>(DEFAULT_LAT);
  const [currentLon, setCurrentLon] = useState<number>(DEFAULT_LON);
  const [currentCountry, setCurrentCountry] = useState<string>(DEFAULT_COUNTRY);
  
  const [data, setData] = useState<AirQualityResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [standardMode, setStandardMode] = useState<AQIStandardMode>('CPCB');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Favorite cities stored in localStorage
  const [favorites, setFavorites] = useState<CitySearchItem[]>(() => {
    try {
      const saved = localStorage.getItem('airsense_favorites');
      return saved ? JSON.parse(saved) : [
        { id: 1, name: 'Bengaluru', country: 'India', admin1: 'Karnataka', latitude: 12.9716, longitude: 77.5946 },
        { id: 2, name: 'Delhi', country: 'India', admin1: 'Delhi', latitude: 28.6139, longitude: 77.2090 },
        { id: 3, name: 'Mumbai', country: 'India', admin1: 'Maharashtra', latitude: 19.0760, longitude: 72.8777 }
      ];
    } catch {
      return [];
    }
  });

  // Alert preferences in localStorage
  const [alertSettings, setAlertSettings] = useState<AlertSetting>(() => {
    try {
      const saved = localStorage.getItem('airsense_alerts');
      return saved ? JSON.parse(saved) : { enabled: true, threshold: 150, browserNotifications: false };
    } catch {
      return { enabled: true, threshold: 150, browserNotifications: false };
    }
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadData = async (lat: number, lon: number, city: string, country: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAirQuality(lat, lon, city, country);
      setData(result);
      // Trigger notification if AQI exceeds alert threshold
      const activeAQI = standardMode === 'CPCB' ? result.indian_aqi.aqi : result.us_aqi.aqi;
      if (alertSettings.enabled && activeAQI >= alertSettings.threshold) {
        showToast(`⚠️ AQI Alert for ${city}: AQI reached ${activeAQI} (${result.indian_aqi.category})`);
        if (alertSettings.browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(`AirSense Alert: ${city}`, {
            body: `AQI has exceeded your threshold (${alertSettings.threshold}). Current AQI: ${activeAQI}`,
            icon: '/vite.svg'
          });
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch air quality data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(currentLat, currentLon, currentCity, currentCountry);
  }, [currentLat, currentLon, currentCity]);

  const selectLocation = (city: string, lat: number, lon: number, country: string = 'India') => {
    setCurrentCity(city);
    setCurrentLat(lat);
    setCurrentLon(lon);
    setCurrentCountry(country);
  };

  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser.');
      return;
    }
    showToast('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        selectLocation('My Location', latitude, longitude, 'Detected');
        showToast('Location detected successfully!');
      },
      (err) => {
        showToast(`Unable to retrieve location: ${err.message}`);
      },
      { timeout: 10000 }
    );
  };

  const toggleFavorite = (city: CitySearchItem) => {
    setFavorites(prev => {
      const exists = prev.some(c => c.name.toLowerCase() === city.name.toLowerCase());
      let updated: CitySearchItem[];
      if (exists) {
        updated = prev.filter(c => c.name.toLowerCase() !== city.name.toLowerCase());
        showToast(`Removed ${city.name} from favorites.`);
      } else {
        updated = [...prev, city];
        showToast(`Saved ${city.name} to favorites!`);
      }
      localStorage.setItem('airsense_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const isFavorite = (cityName: string): boolean => {
    return favorites.some(c => c.name.toLowerCase() === cityName.toLowerCase());
  };

  const updateAlertSettings = (newSettings: Partial<AlertSetting>) => {
    setAlertSettings(prev => {
      const updated = { ...prev, ...newSettings };
      localStorage.setItem('airsense_alerts', JSON.stringify(updated));
      return updated;
    });
  };

  const refreshData = () => {
    loadData(currentLat, currentLon, currentCity, currentCountry);
  };

  return (
    <AirSenseContext.Provider value={{
      currentCity,
      currentLat,
      currentLon,
      currentCountry,
      data,
      loading,
      error,
      standardMode,
      setStandardMode,
      favorites,
      toggleFavorite,
      isFavorite,
      selectLocation,
      detectUserLocation,
      refreshData,
      alertSettings,
      updateAlertSettings,
      toastMessage,
      showToast
    }}>
      {children}
    </AirSenseContext.Provider>
  );
};

export const useAirSense = () => {
  const context = useContext(AirSenseContext);
  if (!context) throw new Error('useAirSense must be used within an AirSenseProvider');
  return context;
};
