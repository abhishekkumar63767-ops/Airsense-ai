export interface PollutantBreakdown {
  pm2_5: number;
  pm10: number;
  nitrogen_dioxide: number;
  sulphur_dioxide: number;
  carbon_monoxide: number;
  ozone: number;
  ammonia?: number;
}

export interface AQIStandardResult {
  standard: string;
  aqi: number;
  category: string;
  color: string;
  dominant_pollutant: string;
  health_advisory: string;
  sub_indices: Record<string, number>;
  is_estimate: boolean;
}

export interface CleanAirScore {
  score: number;
  rating: string;
  color: string;
  description: string;
}

export interface HourlyPoint {
  time: string;
  us_aqi?: number;
  in_aqi?: number;
  pm2_5?: number;
  pm10?: number;
  nitrogen_dioxide?: number;
  sulphur_dioxide?: number;
  carbon_monoxide?: number;
  ozone?: number;
}

export interface DailyForecast {
  date: string;
  avg_aqi: number;
  min_aqi: number;
  max_aqi: number;
  category: string;
  color: string;
  primary_pollutant: string;
  activity_recommendation: string;
}

export interface OutdoorWindow {
  period: string;
  suitability: string;
  avg_aqi: number;
  recommended_activities: string[];
  advisory: string;
  color: string;
}

export interface HealthRecommendations {
  children: string;
  elderly: string;
  general_adults: string;
  outdoor_workers: string;
  respiratory_patients: string;
  athletes: string;
  mask_recommendation: string;
  ventilation_advice: string;
  disclaimer: string;
}

export interface AirQualityResponse {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  timezone?: string;
  timestamp: string;
  pollutants: PollutantBreakdown;
  indian_aqi: AQIStandardResult;
  us_aqi: AQIStandardResult;
  clean_air_score: CleanAirScore;
  hourly_forecast: HourlyPoint[];
  daily_forecast: DailyForecast[];
  outdoor_planner: OutdoorWindow[];
  recommendations: HealthRecommendations;
  data_source: string;
  is_sample_data: boolean;
}

export interface CitySearchItem {
  id: number;
  name: string;
  country: string;
  country_code?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CityComparisonItem {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  us_aqi: number;
  indian_aqi: number;
  dominant_pollutant: string;
  pm2_5: number;
  pm10: number;
  clean_air_score: number;
  category: string;
  color: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isFallback?: boolean;
}

export interface AlertSetting {
  enabled: boolean;
  threshold: number; // e.g. 150 AQI
  browserNotifications: boolean;
}
