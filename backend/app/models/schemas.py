from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class PollutantBreakdown(BaseModel):
    pm2_5: float = Field(..., description="PM2.5 concentration in ug/m3")
    pm10: float = Field(..., description="PM10 concentration in ug/m3")
    nitrogen_dioxide: float = Field(..., description="NO2 concentration in ug/m3")
    sulphur_dioxide: float = Field(..., description="SO2 concentration in ug/m3")
    carbon_monoxide: float = Field(..., description="CO concentration in ug/m3")
    ozone: float = Field(..., description="O3 concentration in ug/m3")
    ammonia: Optional[float] = Field(None, description="NH3 concentration in ug/m3")

class AQIStandardResult(BaseModel):
    standard: str = Field(..., description="AQI standard name, e.g. Indian CPCB or US EPA")
    aqi: int = Field(..., description="Calculated AQI value")
    category: str = Field(..., description="Air quality category name")
    color: str = Field(..., description="Hex color representing the category")
    dominant_pollutant: str = Field(..., description="Primary pollutant driving the AQI")
    health_advisory: str = Field(..., description="Short health implication summary")
    sub_indices: Dict[str, int] = Field(default_factory=dict, description="Sub-indices for individual pollutants")
    is_estimate: bool = Field(False, description="True if interpolated with partial or estimated data")

class CleanAirScore(BaseModel):
    score: int = Field(..., ge=0, le=100, description="Clean Air Score from 0 (hazardous) to 100 (pristine)")
    rating: str = Field(..., description="Descriptive rating: Optimal, Good, Moderate, Poor, Critical")
    color: str = Field(..., description="Hex color")
    description: str = Field(..., description="Explanation of score calculation")

class HourlyPoint(BaseModel):
    time: str
    us_aqi: Optional[int] = None
    in_aqi: Optional[int] = None
    pm2_5: Optional[float] = None
    pm10: Optional[float] = None
    nitrogen_dioxide: Optional[float] = None
    sulphur_dioxide: Optional[float] = None
    carbon_monoxide: Optional[float] = None
    ozone: Optional[float] = None

class DailyForecast(BaseModel):
    date: str
    avg_aqi: int
    min_aqi: int
    max_aqi: int
    category: str
    color: str
    primary_pollutant: str
    activity_recommendation: str

class OutdoorWindow(BaseModel):
    period: str
    suitability: str
    avg_aqi: int
    recommended_activities: List[str]
    advisory: str
    color: str

class HealthRecommendations(BaseModel):
    children: str
    elderly: str
    general_adults: str
    outdoor_workers: str
    respiratory_patients: str
    athletes: str
    mask_recommendation: str
    ventilation_advice: str
    disclaimer: str = (
        "These recommendations are for general informational purposes only and do not constitute medical advice. "
        "Individuals with existing health conditions should follow their physician's guidance."
    )

class AirQualityResponse(BaseModel):
    city: str
    country: str
    latitude: float
    longitude: float
    elevation: Optional[float] = None
    timezone: Optional[str] = "UTC"
    timestamp: str
    pollutants: PollutantBreakdown
    indian_aqi: AQIStandardResult
    us_aqi: AQIStandardResult
    clean_air_score: CleanAirScore
    hourly_forecast: List[HourlyPoint]
    daily_forecast: List[DailyForecast]
    outdoor_planner: List[OutdoorWindow]
    recommendations: HealthRecommendations
    data_source: str
    is_sample_data: bool = False

class CitySearchItem(BaseModel):
    id: int
    name: str
    country: str
    country_code: Optional[str] = None
    admin1: Optional[str] = None
    latitude: float
    longitude: float
    timezone: Optional[str] = None

class CityComparisonItem(BaseModel):
    city: str
    country: str
    latitude: float
    longitude: float
    us_aqi: int
    indian_aqi: int
    dominant_pollutant: str
    pm2_5: float
    pm10: float
    clean_air_score: int
    category: str
    color: str

class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000)
    session_id: Optional[str] = None
    current_city: Optional[str] = None
    aqi_data: Optional[Dict[str, Any]] = None
    language: Optional[str] = "en"

class ChatResponse(BaseModel):
    reply: str
    session_id: str
    is_fallback: bool
    suggested_queries: List[str]
