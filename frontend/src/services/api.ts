import { AirQualityResponse, CitySearchItem, CityComparisonItem, HealthRecommendations } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Benchmark Indian cities for instant fallback if backend is cold-starting
const FALLBACK_CITIES: Record<string, { lat: number; lon: number; aqi: number; pm25: number; pm10: number; cat: string; color: string }> = {
  bengaluru: { lat: 12.9716, lon: 77.5946, aqi: 62, pm25: 28.4, pm10: 52.0, cat: 'Satisfactory', color: '#84cc16' },
  delhi: { lat: 28.6139, lon: 77.2090, aqi: 310, pm25: 145.2, pm10: 240.0, cat: 'Very Poor', color: '#ef4444' },
  mumbai: { lat: 19.0760, lon: 72.8777, aqi: 118, pm25: 58.1, pm10: 105.0, cat: 'Moderate', color: '#eab308' },
  patna: { lat: 25.5941, lon: 85.1376, aqi: 285, pm25: 110.5, pm10: 215.0, cat: 'Poor', color: '#f97316' },
  chennai: { lat: 13.0827, lon: 80.2707, aqi: 54, pm25: 22.0, pm10: 45.0, cat: 'Satisfactory', color: '#84cc16' },
  kolkata: { lat: 22.5726, lon: 88.3639, aqi: 165, pm25: 72.4, pm10: 130.0, cat: 'Moderate', color: '#eab308' },
  hyderabad: { lat: 17.3850, lon: 78.4867, aqi: 88, pm25: 36.8, pm10: 75.0, cat: 'Satisfactory', color: '#84cc16' }
};

function getClientFallbackAirQuality(city: string = 'Bengaluru', lat: number = 12.9716, lon: number = 77.5946, country: string = 'India'): AirQualityResponse {
  const lower = city.toLowerCase();
  const meta = FALLBACK_CITIES[lower] || FALLBACK_CITIES.bengaluru;

  const now = new Date();
  const hourly = Array.from({ length: 48 }, (_, i) => {
    const d = new Date(now.getTime() + i * 3600000);
    const hourFactor = 1.0 + 0.2 * Math.sin((i / 24) * Math.PI * 2);
    const hAqi = Math.round(meta.aqi * hourFactor);
    return {
      time: d.toISOString().substring(0, 16),
      in_aqi: hAqi,
      us_aqi: hAqi + 5,
      pm2_5: Math.round(meta.pm25 * hourFactor * 10) / 10,
      pm10: Math.round(meta.pm10 * hourFactor * 10) / 10,
      nitrogen_dioxide: 28.0,
      sulphur_dioxide: 12.0,
      carbon_monoxide: 750.0,
      ozone: 30.0
    };
  });

  const daily = ['Today', 'Tomorrow', 'Day 3', 'Day 4', 'Day 5'].map((label, idx) => {
    const dFactor = 1.0 + idx * 0.04;
    const avgAqi = Math.round(meta.aqi * dFactor);
    return {
      date: label,
      avg_aqi: avgAqi,
      min_aqi: Math.round(avgAqi * 0.8),
      max_aqi: Math.round(avgAqi * 1.2),
      category: meta.cat,
      color: meta.color,
      primary_pollutant: 'PM2.5',
      activity_recommendation: avgAqi <= 100 ? 'Good for all outdoor sports.' : 'Limit vigorous outdoor activities.'
    };
  });

  const outdoorWindows = [
    { period: 'Early Morning (06:00 - 09:00)', suitability: meta.aqi <= 100 ? 'Ideal' : 'Poor', avg_aqi: meta.aqi, recommended_activities: ['Walking', 'Cycling'], advisory: 'Fresh morning air.', color: meta.color },
    { period: 'Midday & Early Afternoon (10:00 - 14:00)', suitability: 'Moderate / Acceptable', avg_aqi: meta.aqi + 10, recommended_activities: ['Commuting', 'Light Walk'], advisory: 'Moderate atmospheric dispersion.', color: '#eab308' },
    { period: 'Late Afternoon (15:00 - 18:00)', suitability: meta.aqi <= 120 ? 'Ideal' : 'Poor', avg_aqi: meta.aqi - 5, recommended_activities: ['Jogging', 'Outdoor Play'], advisory: 'Optimal exercise window.', color: meta.color },
    { period: 'Evening (19:00 - 23:00)', suitability: 'Moderate / Acceptable', avg_aqi: meta.aqi + 15, recommended_activities: ['Indoor Gym', 'Short Walk'], advisory: 'Traffic peak hours.', color: '#f97316' }
  ];

  return {
    city,
    country,
    latitude: lat,
    longitude: lon,
    elevation: 920,
    timezone: 'Asia/Kolkata',
    timestamp: now.toISOString().substring(0, 16),
    pollutants: {
      pm2_5: meta.pm25,
      pm10: meta.pm10,
      nitrogen_dioxide: 28.0,
      sulphur_dioxide: 12.0,
      carbon_monoxide: 750.0,
      ozone: 30.0,
      ammonia: 10.0
    },
    indian_aqi: {
      standard: 'Indian CPCB',
      aqi: meta.aqi,
      category: meta.cat,
      color: meta.color,
      dominant_pollutant: 'PM2.5',
      health_advisory: 'Minor breathing discomfort to sensitive individuals on prolonged exposure.',
      sub_indices: { pm2_5: meta.aqi, pm10: Math.round(meta.aqi * 0.8) },
      is_estimate: false
    },
    us_aqi: {
      standard: 'US EPA',
      aqi: meta.aqi + 5,
      category: meta.cat,
      color: meta.color,
      dominant_pollutant: 'PM2.5',
      health_advisory: 'Moderate air quality.',
      sub_indices: { pm2_5: meta.aqi + 5 },
      is_estimate: false
    },
    clean_air_score: {
      score: Math.max(0, Math.min(100, Math.round(100 - meta.aqi * 0.35))),
      rating: meta.aqi <= 100 ? 'Good' : 'Moderate',
      color: meta.color,
      description: 'Clean air index calculated from particulate matter dispersion.'
    },
    hourly_forecast: hourly,
    daily_forecast: daily,
    outdoor_planner: outdoorWindows,
    recommendations: {
      children: 'Safe for normal outdoor recreation.',
      elderly: 'Safe for daily walking routine.',
      general_adults: 'Comfortable outdoor conditions.',
      outdoor_workers: 'Standard hydration and rest breaks.',
      respiratory_patients: 'Keep rescue inhalers accessible.',
      athletes: 'Suitable for endurance training.',
      mask_recommendation: meta.aqi > 150 ? 'Wear N95 mask outdoors.' : 'Mask not required.',
      ventilation_advice: 'Safe to open windows for ventilation.',
      disclaimer: 'Informational only. Not a substitute for clinical medical advice.'
    },
    data_source: 'Demonstration Mode (Server Connecting / Fallback Telemetry)',
    is_sample_data: true
  };
}

export async function fetchAirQuality(
  lat: number,
  lon: number,
  city?: string,
  country?: string
): Promise<AirQualityResponse> {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString()
  });
  if (city) params.append('city', city);
  if (country) params.append('country', country);

  try {
    const res = await fetch(`${API_BASE}/air-quality?${params.toString()}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend unavailable, activating demonstration fallback:', err);
  }
  return getClientFallbackAirQuality(city || 'Bengaluru', lat, lon, country || 'India');
}

export async function searchCities(query: string): Promise<CitySearchItem[]> {
  if (!query || query.trim().length < 2) return [];
  try {
    const res = await fetch(`${API_BASE}/cities/search?q=${encodeURIComponent(query.trim())}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend city search unavailable, searching benchmark stations:', err);
  }

  // Client benchmark search fallback
  const q = query.toLowerCase();
  const results: CitySearchItem[] = [];
  let id = 1;
  for (const [name, meta] of Object.entries(FALLBACK_CITIES)) {
    if (name.includes(q)) {
      results.push({
        id: id++,
        name: name.charAt(0).toUpperCase() + name.slice(1),
        country: 'India',
        latitude: meta.lat,
        longitude: meta.lon,
        timezone: 'Asia/Kolkata'
      });
    }
  }
  return results;
}

export async function fetchComparison(cities: string[]): Promise<CityComparisonItem[]> {
  const query = cities.join(',');
  try {
    const res = await fetch(`${API_BASE}/compare?cities=${encodeURIComponent(query)}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend comparison unavailable, serving benchmark comparison:', err);
  }

  // Client fallback comparison
  return cities.map(c => {
    const meta = FALLBACK_CITIES[c.toLowerCase()] || FALLBACK_CITIES.bengaluru;
    return {
      city: c,
      country: 'India',
      latitude: meta.lat,
      longitude: meta.lon,
      us_aqi: meta.aqi + 5,
      indian_aqi: meta.aqi,
      dominant_pollutant: 'PM2.5',
      pm2_5: meta.pm25,
      pm10: meta.pm10,
      clean_air_score: Math.max(0, Math.min(100, Math.round(100 - meta.aqi * 0.35))),
      category: meta.cat,
      color: meta.color
    };
  });
}

export async function fetchRecommendations(aqi: number, standard: string = 'Indian CPCB'): Promise<HealthRecommendations> {
  try {
    const res = await fetch(`${API_BASE}/recommendations?aqi=${aqi}&standard=${encodeURIComponent(standard)}`);
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend recommendations unavailable, using local advice:', err);
  }
  return {
    children: 'Safe for normal outdoor physical activities.',
    elderly: 'Safe for daily outdoor walking.',
    general_adults: 'Comfortable air quality.',
    outdoor_workers: 'Standard hydration and rest breaks.',
    respiratory_patients: 'Keep rescue inhalers accessible.',
    athletes: 'Suitable for endurance training.',
    mask_recommendation: aqi > 150 ? 'Wear an N95 mask outdoors.' : 'Mask not required.',
    ventilation_advice: 'Safe to open windows for ventilation.',
    disclaimer: 'Informational health advice; not clinical medical advice.'
  };
}

export async function sendChatMessage(
  message: string,
  sessionId?: string,
  currentCity?: string,
  aqiData?: any,
  language: string = 'en'
): Promise<{ reply: string; session_id: string; is_fallback: boolean; suggested_queries: string[] }> {
  try {
    const res = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        session_id: sessionId,
        current_city: currentCity,
        aqi_data: aqiData,
        language
      })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend chat service waking up, using client rule-based assistant:', err);
  }

  // Client-side instant rule-based assistant fallback
  const city = currentCity || 'your city';
  const aqi = aqiData?.indian_aqi?.aqi || 65;
  const cat = aqiData?.indian_aqi?.category || 'Satisfactory';
  const isHi = language === 'hi';

  const reply = isHi
    ? `### ${city} में वायु गुणवत्ता: **${cat} (AQI: ${aqi})**\n\n- **सैर/व्यायाम**: वर्तमान वायु स्तर के अनुसार सामान्य व्यायाम सुरक्षित है।\n- **मास्क**: N95 मास्क धूल भरी सड़कों पर उपयोगी है।\n- **सलाह**: खूब पानी पिएं और प्रदूषण के घंटों से बचें।`
    : `### Air Quality in ${city}: **${cat} (AQI: ${aqi})**\n\n- **Outdoor Exercise**: Conditions are favorable for normal outdoor activities and walking.\n- **Protection**: If traveling through congested areas, consider an N95 respirator.\n- **Tip**: Ventilate your home during sunny afternoon hours.`;

  return {
    reply,
    session_id: sessionId || 'session-fallback',
    is_fallback: true,
    suggested_queries: [
      'Is it safe to go jogging today?',
      'Why is PM2.5 dangerous for lungs?',
      'What mask should I wear?'
    ]
  };
}
