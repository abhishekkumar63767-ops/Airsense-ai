import React, { useState, useEffect } from 'react';
import { useAirSense } from '../context/AirSenseContext';
import { useLanguage } from '../context/LanguageContext';
import { searchCities, fetchComparison } from '../services/api';
import { CitySearchItem, CityComparisonItem } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  Search, 
  MapPin, 
  Star, 
  Check, 
  Plus, 
  Trash2, 
  TrendingUp, 
  ArrowRightCircle, 
  Compass 
} from 'lucide-react';

const SUGGESTED_CITIES = [
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, admin1: 'Karnataka' },
  { name: 'Delhi', lat: 28.6139, lon: 77.2090, admin1: 'Delhi' },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777, admin1: 'Maharashtra' },
  { name: 'Patna', lat: 25.5941, lon: 85.1376, admin1: 'Bihar' },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707, admin1: 'Tamil Nadu' },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639, admin1: 'West Bengal' },
  { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, admin1: 'Telangana' }
];

export const CityComparisonPage: React.FC = () => {
  const { 
    selectLocation, 
    favorites, 
    toggleFavorite, 
    isFavorite, 
    detectUserLocation, 
    showToast 
  } = useAirSense();
  const { t } = useLanguage();

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CitySearchItem[]>([]);
  const [searching, setSearching] = useState(false);

  // Selected cities for side-by-side comparison
  const [compareList, setCompareList] = useState<string[]>(['Bengaluru', 'Delhi', 'Mumbai']);
  const [comparisonData, setComparisonData] = useState<CityComparisonItem[]>([]);
  const [compLoading, setCompLoading] = useState(false);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchCities(query);
        setSearchResults(res);
      } catch (err) {
        console.error(err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Load comparison data whenever compareList changes
  useEffect(() => {
    if (compareList.length === 0) {
      setComparisonData([]);
      return;
    }
    const loadComp = async () => {
      setCompLoading(true);
      try {
        const data = await fetchComparison(compareList);
        setComparisonData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setCompLoading(false);
      }
    };
    loadComp();
  }, [compareList]);

  const addCityToCompare = (cityName: string) => {
    if (compareList.includes(cityName)) {
      showToast(`${cityName} is already in the comparison.`);
      return;
    }
    if (compareList.length >= 5) {
      showToast('Maximum 5 cities can be compared simultaneously.');
      return;
    }
    setCompareList(prev => [...prev, cityName]);
    showToast(`Added ${cityName} to comparison.`);
  };

  const removeCityFromCompare = (cityName: string) => {
    setCompareList(prev => prev.filter(c => c !== cityName));
  };

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            City Search & Comparative Intelligence
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Search worldwide cities, compare atmospheric levels, and save favorite urban hubs.
          </p>
        </div>

        {/* Search Bar & Location Detect */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
            {searching && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          <button
            onClick={detectUserLocation}
            className="px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shrink-0"
          >
            <Compass size={16} />
            <span>{t('detectLocation')}</span>
          </button>
        </div>

        {/* Autocomplete Search Dropdown */}
        {searchResults.length > 0 && (
          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-1">
            <div className="text-[10px] uppercase font-bold text-slate-400 px-3 py-1">
              Search Results
            </div>
            {searchResults.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
              >
                <div
                  className="flex-1"
                  onClick={() => {
                    selectLocation(item.name, item.latitude, item.longitude, item.country);
                    setQuery('');
                    setSearchResults([]);
                    showToast(`Selected ${item.name} as active dashboard location.`);
                  }}
                >
                  <span className="font-bold text-sm text-slate-900 dark:text-white block">
                    {item.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {item.admin1 ? `${item.admin1}, ` : ''}{item.country} (Lat: {item.latitude.toFixed(2)}°, Lon: {item.longitude.toFixed(2)}°)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => addCityToCompare(item.name)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                    title="Add to comparison"
                  >
                    <Plus size={16} />
                  </button>
                  <button
                    onClick={() => toggleFavorite(item)}
                    className={`p-1.5 rounded-lg ${
                      isFavorite(item.name)
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950'
                        : 'text-slate-400 hover:text-amber-500'
                    }`}
                    title="Toggle Favorite"
                  >
                    <Star size={16} fill={isFavorite(item.name) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Suggested Indian Cities Chips */}
        <div>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-2">
            Suggested Indian Metropolitans:
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {SUGGESTED_CITIES.map((c) => (
              <button
                key={c.name}
                onClick={() => {
                  selectLocation(c.name, c.lat, c.lon, 'India');
                  showToast(`Selected ${c.name} as active location.`);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5"
              >
                <MapPin size={12} className="text-emerald-500" />
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Multi-City Comparison Section */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp size={20} className="text-teal-500" />
              Side-by-Side Pollution Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparing {compareList.join(', ')}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {compareList.map((cityName) => (
              <span
                key={cityName}
                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
              >
                {cityName}
                <button
                  onClick={() => removeCityFromCompare(cityName)}
                  className="text-slate-400 hover:text-rose-500"
                  title="Remove from comparison"
                >
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {compLoading ? (
          <div className="py-12 text-center text-sm text-slate-400 animate-pulse">
            Loading comparative telemetry...
          </div>
        ) : (
          <>
            {/* Comparative Bar Chart */}
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b830" />
                  <XAxis dataKey="city" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="indian_aqi" fill="#10b981" name="Indian CPCB AQI" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="pm2_5" fill="#f59e0b" name="PM2.5 (µg/m³)" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="clean_air_score" fill="#06b6d4" name="Clean Air Score (0-100)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Comparison Metrics Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">City</th>
                    <th className="py-2.5 px-3 font-semibold">CPCB AQI</th>
                    <th className="py-2.5 px-3 font-semibold">Category</th>
                    <th className="py-2.5 px-3 font-semibold">Dominant Pollutant</th>
                    <th className="py-2.5 px-3 font-semibold">PM2.5 (µg/m³)</th>
                    <th className="py-2.5 px-3 font-semibold">PM10 (µg/m³)</th>
                    <th className="py-2.5 px-3 font-semibold">Clean Air Score</th>
                    <th className="py-2.5 px-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {comparisonData.map((item) => (
                    <tr key={item.city} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">
                        {item.city}
                      </td>
                      <td className="py-3 px-3 font-extrabold" style={{ color: item.color }}>
                        {item.indian_aqi}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className="px-2 py-0.5 rounded-full font-bold uppercase text-[10px]"
                          style={{ backgroundColor: `${item.color}20`, color: item.color }}
                        >
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-semibold">
                        {item.dominant_pollutant}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {item.pm2_5}
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {item.pm10}
                      </td>
                      <td className="py-3 px-3 font-bold text-emerald-500">
                        {item.clean_air_score} / 100
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => {
                            selectLocation(item.city, item.latitude, item.longitude, item.country);
                            showToast(`Set ${item.city} as active location.`);
                          }}
                          className="text-emerald-500 hover:text-emerald-600 font-bold inline-flex items-center gap-1"
                        >
                          Select <ArrowRightCircle size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Saved Favorite Cities Section */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <Star size={20} className="text-amber-500" fill="currentColor" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Saved Favorite Cities
          </h2>
        </div>

        {favorites.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No favorite cities saved yet. Star any search result to pin it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {favorites.map((fav) => (
              <div
                key={fav.name}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <div>
                  <span className="font-bold text-sm text-slate-900 dark:text-white block">
                    {fav.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {fav.admin1 ? `${fav.admin1}, ` : ''}{fav.country}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      selectLocation(fav.name, fav.latitude, fav.longitude, fav.country);
                      showToast(`Loaded ${fav.name} in dashboard.`);
                    }}
                    className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950"
                    title="Load City"
                  >
                    <ArrowRightCircle size={16} />
                  </button>
                  <button
                    onClick={() => toggleFavorite(fav)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950"
                    title="Remove Favorite"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
