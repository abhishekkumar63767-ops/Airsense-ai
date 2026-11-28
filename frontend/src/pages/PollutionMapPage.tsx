import React, { useState, useEffect } from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { fetchComparison } from '../services/api';
import { CityComparisonItem } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Info, RefreshCw } from 'lucide-react';

// Custom SVG-based colored marker generator for Leaflet
const createAQIMarkerIcon = (aqi: number, color: string, label: string) => {
  return L.divIcon({
    className: 'custom-aqi-marker',
    html: `
      <div style="
        background: ${color};
        color: white;
        font-weight: 800;
        font-size: 11px;
        padding: 4px 8px;
        border-radius: 9999px;
        box-shadow: 0 4px 14px rgba(0,0,0,0.35);
        border: 2px solid white;
        display: flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        transform: translate(-50%, -50%);
      ">
        <span>${aqi}</span>
        <span style="font-size: 9px; opacity: 0.9;">${label}</span>
      </div>
    `,
    iconSize: [40, 24],
    iconAnchor: [20, 12]
  });
};

const MONITORED_CITIES = ['Bengaluru', 'Delhi', 'Mumbai', 'Patna', 'Chennai', 'Kolkata', 'Hyderabad'];

// Helper to center map dynamically
const RecenterMap: React.FC<{ lat: number; lon: number }> = ({ lat, lon }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo([lat, lon], 7, { duration: 1.5 });
  }, [lat, lon, map]);
  return null;
};

export const PollutionMapPage: React.FC = () => {
  const { currentLat, currentLon, currentCity, selectLocation, data, standardMode, showToast } = useAirSense();
  const [stations, setStations] = useState<CityComparisonItem[]>([]);
  const [loadingStations, setLoadingStations] = useState<boolean>(false);

  const loadStations = async () => {
    setLoadingStations(true);
    try {
      const res = await fetchComparison(MONITORED_CITIES);
      setStations(res);
    } catch (err) {
      console.error('Failed to fetch map station telemetry:', err);
    } finally {
      setLoadingStations(false);
    }
  };

  useEffect(() => {
    loadStations();
  }, []);

  const currentAQIVal = data ? (standardMode === 'CPCB' ? data.indian_aqi.aqi : data.us_aqi.aqi) : 0;
  const currentColor = data ? (standardMode === 'CPCB' ? data.indian_aqi.color : data.us_aqi.color) : '#10b981';

  return (
    <div className="space-y-6">
      {/* Map Header */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin size={22} className="text-emerald-500" />
            Interactive Geo-Spatial Pollution Map
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real OpenStreetMap terrain displaying live API telemetry across monitored metropolitan hubs.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={loadStations}
            disabled={loadingStations}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
            title="Refresh station markers"
          >
            <RefreshCw size={14} className={loadingStations ? 'animate-spin text-emerald-500' : ''} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => {
              selectLocation(currentCity, currentLat, currentLon);
              showToast(`Centered map on ${currentCity}`);
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Navigation size={14} className="text-emerald-500" />
            <span>Center on {currentCity}</span>
          </button>
        </div>
      </div>

      {/* Map Container & Interactive Surface */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl h-[520px] w-full z-10">
        <MapContainer
          center={[currentLat, currentLon]}
          zoom={5}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', zIndex: 10 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={currentLat} lon={currentLon} />

          {/* User's Currently Selected Location Marker */}
          {data && (
            <Marker
              position={[currentLat, currentLon]}
              icon={createAQIMarkerIcon(currentAQIVal, currentColor, currentCity)}
            >
              <Popup className="custom-popup">
                <div className="p-1 space-y-1 text-slate-900">
                  <span className="font-extrabold text-sm block">{currentCity} (Active Hub)</span>
                  <p className="text-xs font-semibold">
                    {standardMode === 'CPCB' ? 'CPCB AQI' : 'US AQI'}: <span style={{ color: currentColor }}>{currentAQIVal}</span>
                  </p>
                  <p className="text-[11px] text-slate-600">
                    PM2.5: {data.pollutants.pm2_5} µg/m³
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Clean Air Score: {data.clean_air_score.score} / 100
                  </p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Live Monitored Station Markers */}
          {stations.map((station) => {
            if (station.city.toLowerCase() === currentCity.toLowerCase()) return null;
            const stAqi = standardMode === 'CPCB' ? station.indian_aqi : station.us_aqi;
            return (
              <Marker
                key={station.city}
                position={[station.latitude, station.longitude]}
                icon={createAQIMarkerIcon(stAqi, station.color, station.city)}
              >
                <Popup className="custom-popup">
                  <div className="p-1 space-y-1.5 text-slate-900">
                    <span className="font-bold text-sm block">{station.city}</span>
                    <p className="text-xs">
                      {standardMode === 'CPCB' ? 'CPCB AQI' : 'US AQI'}: <strong style={{ color: station.color }}>{stAqi} ({station.category})</strong>
                    </p>
                    <p className="text-[11px] text-slate-600">
                      PM2.5: {station.pm2_5} µg/m³ • Score: {station.clean_air_score}/100
                    </p>
                    <button
                      onClick={() => {
                        selectLocation(station.city, station.latitude, station.longitude, station.country);
                        showToast(`Switched active city to ${station.city}`);
                      }}
                      className="w-full mt-1 px-2 py-1 bg-emerald-500 text-white rounded text-[11px] font-bold hover:bg-emerald-600"
                    >
                      Set as Dashboard City
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* AQI Categories Legend Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
          <Info size={14} className="text-emerald-500" />
          <span>AQI Color Scale Index (Indian CPCB Standard)</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800">
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400 block">0 – 50</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Good</span>
          </div>
          <div className="p-2.5 rounded-xl bg-lime-50 dark:bg-lime-950/60 border border-lime-200 dark:border-lime-800">
            <span className="font-extrabold text-lime-600 dark:text-lime-400 block">51 – 100</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Satisfactory</span>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800">
            <span className="font-extrabold text-amber-600 dark:text-amber-400 block">101 – 200</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Moderate</span>
          </div>
          <div className="p-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800">
            <span className="font-extrabold text-orange-600 dark:text-orange-400 block">201 – 300</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Poor</span>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800">
            <span className="font-extrabold text-rose-600 dark:text-rose-400 block">301 – 400</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Very Poor</span>
          </div>
          <div className="p-2.5 rounded-xl bg-red-100 dark:bg-red-950 border border-red-300 dark:border-red-900">
            <span className="font-extrabold text-red-800 dark:text-red-300 block">401 – 500</span>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Severe</span>
          </div>
        </div>

        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
          *Note: Markers display real locations with available observation data. No synthetic hotspots are fabricated.
        </p>
      </div>
    </div>
  );
};
