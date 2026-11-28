import { AirQualityResponse, CitySearchItem, CityComparisonItem, HealthRecommendations } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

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

  const res = await fetch(`${API_BASE}/air-quality?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Air quality request failed with status: ${res.status}`);
  }
  return res.json();
}

export async function searchCities(query: string): Promise<CitySearchItem[]> {
  if (!query || query.trim().length < 2) return [];
  const res = await fetch(`${API_BASE}/cities/search?q=${encodeURIComponent(query.trim())}`);
  if (!res.ok) {
    throw new Error(`City search failed with status: ${res.status}`);
  }
  return res.json();
}

export async function fetchComparison(cities: string[]): Promise<CityComparisonItem[]> {
  const query = cities.join(',');
  const res = await fetch(`${API_BASE}/compare?cities=${encodeURIComponent(query)}`);
  if (!res.ok) {
    throw new Error(`Comparison request failed with status: ${res.status}`);
  }
  return res.json();
}

export async function fetchRecommendations(aqi: number, standard: string = 'Indian CPCB'): Promise<HealthRecommendations> {
  const res = await fetch(`${API_BASE}/recommendations?aqi=${aqi}&standard=${encodeURIComponent(standard)}`);
  if (!res.ok) {
    throw new Error(`Recommendations request failed with status: ${res.status}`);
  }
  return res.json();
}

export async function sendChatMessage(
  message: string,
  sessionId?: string,
  currentCity?: string,
  aqiData?: any,
  language: string = 'en'
): Promise<{ reply: string; session_id: string; is_fallback: boolean; suggested_queries: string[] }> {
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
  if (!res.ok) {
    throw new Error(`Chat request failed with status: ${res.status}`);
  }
  return res.json();
}
