import asyncio
import uuid
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Query, HTTPException, Request, Depends, status

from app.models.schemas import (
    AirQualityResponse,
    CitySearchItem,
    CityComparisonItem,
    HealthRecommendations,
    ChatRequest,
    ChatResponse
)
from app.services.open_meteo import (
    fetch_air_quality_api,
    search_cities_api,
    SAMPLE_INDIAN_CITIES
)
from app.services.recommendations import generate_health_recommendations
from app.services.ai_assistant import ask_ai_assistant
from app.core.limiter import limiter
from app.core.cache import cache

router = APIRouter(prefix="/api", tags=["Air Quality & Intelligence"])

@router.get("/health", summary="Service health status check")
async def health_check():
    return {
        "status": "healthy",
        "service": "AirSense AI Backend",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "cached_entries": cache.size()
    }

@router.get("/air-quality", response_model=AirQualityResponse, summary="Get real-time air quality & forecasts")
async def get_air_quality(
    request: Request,
    lat: float = Query(..., ge=-90.0, le=90.0, description="Latitude coordinate"),
    lon: float = Query(..., ge=-180.0, le=180.0, description="Longitude coordinate"),
    city: Optional[str] = Query(None, description="City name (optional)"),
    country: Optional[str] = Query(None, description="Country name (optional)")
):
    limiter.check_rate_limit(request)
    return await fetch_air_quality_api(lat=lat, lon=lon, city_name=city, country=country)

@router.get("/forecast", summary="Get hourly and multi-day air quality forecasts")
async def get_forecast(
    request: Request,
    lat: float = Query(..., ge=-90.0, le=90.0),
    lon: float = Query(..., ge=-180.0, le=180.0),
    city: Optional[str] = Query(None)
):
    limiter.check_rate_limit(request)
    aq_data = await fetch_air_quality_api(lat=lat, lon=lon, city_name=city)
    return {
        "city": aq_data.city,
        "country": aq_data.country,
        "timezone": aq_data.timezone,
        "hourly_forecast": aq_data.hourly_forecast,
        "daily_forecast": aq_data.daily_forecast,
        "outdoor_planner": aq_data.outdoor_planner
    }

@router.get("/cities/search", response_model=List[CitySearchItem], summary="Autocomplete search for cities worldwide")
async def search_cities(
    request: Request,
    q: str = Query(..., min_length=1, max_length=100, description="City search query")
):
    limiter.check_rate_limit(request)
    return await search_cities_api(q)

@router.get("/compare", response_model=List[CityComparisonItem], summary="Compare air quality across multiple cities")
async def compare_cities(
    request: Request,
    cities: str = Query("Bengaluru,Delhi,Mumbai", description="Comma-separated city names to compare")
):
    limiter.check_rate_limit(request)
    city_names = [c.strip() for c in cities.split(",") if c.strip()][:5]  # limit up to 5
    if not city_names:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Please supply at least one city name.")

    async def _fetch_city_comparison(name: str) -> CityComparisonItem:
        lat, lon, country = None, None, "India"
        lower = name.lower()
        if lower in SAMPLE_INDIAN_CITIES:
            meta = SAMPLE_INDIAN_CITIES[lower]
            lat, lon, country = meta["lat"], meta["lon"], meta["country"]
        else:
            matches = await search_cities_api(name)
            if matches:
                lat, lon, country = matches[0].latitude, matches[0].longitude, matches[0].country

        if lat is None or lon is None:
            lat, lon, country = 12.9716, 77.5946, "India"

        aq_data = await fetch_air_quality_api(lat=lat, lon=lon, city_name=name, country=country)
        return CityComparisonItem(
            city=aq_data.city,
            country=aq_data.country,
            latitude=aq_data.latitude,
            longitude=aq_data.longitude,
            us_aqi=aq_data.us_aqi.aqi,
            indian_aqi=aq_data.indian_aqi.aqi,
            dominant_pollutant=aq_data.indian_aqi.dominant_pollutant,
            pm2_5=aq_data.pollutants.pm2_5,
            pm10=aq_data.pollutants.pm10,
            clean_air_score=aq_data.clean_air_score.score,
            category=aq_data.indian_aqi.category,
            color=aq_data.indian_aqi.color
        )

    comparison_results = await asyncio.gather(*[_fetch_city_comparison(name) for name in city_names])
    return list(comparison_results)

@router.get("/recommendations", response_model=HealthRecommendations, summary="Demographic-specific health recommendations")
async def get_recommendations(
    request: Request,
    aqi: int = Query(..., ge=0, le=1000, description="AQI value"),
    standard: str = Query("Indian CPCB", description="Standard name")
):
    limiter.check_rate_limit(request)
    return generate_health_recommendations(aqi, standard)

@router.post("/chat", response_model=ChatResponse, summary="Chat with AirSense Assistant")
async def chat_with_assistant(
    request: Request,
    body: ChatRequest
):
    limiter.check_rate_limit(request)
    session_id = body.session_id or str(uuid.uuid4())
    result = await ask_ai_assistant(
        message=body.message,
        session_id=session_id,
        aqi_data=body.aqi_data,
        language=body.language or "en"
    )
    return ChatResponse(**result)
