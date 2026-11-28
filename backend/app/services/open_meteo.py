import asyncio
import httpx
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from app.models.schemas import (
    AirQualityResponse,
    PollutantBreakdown,
    HourlyPoint,
    DailyForecast,
    CitySearchItem,
    CityComparisonItem
)
from app.services.aqi_calculator import (
    calculate_indian_aqi,
    calculate_us_aqi,
    calculate_clean_air_score,
    get_indian_cpcb_category
)
from app.services.recommendations import (
    generate_health_recommendations,
    generate_outdoor_planner
)
from app.core.cache import cache

logger = logging.getLogger(__name__)

OPEN_METEO_AIR_QUALITY_URL = "https://air-quality-api.open-meteo.com/v1/air-quality"
OPEN_METEO_GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"

# Sample data for offline fallback or network failures
SAMPLE_INDIAN_CITIES = {
    "bengaluru": {"name": "Bengaluru", "country": "India", "lat": 12.9716, "lon": 77.5946, "admin1": "Karnataka"},
    "delhi": {"name": "Delhi", "country": "India", "lat": 28.6139, "lon": 77.2090, "admin1": "Delhi"},
    "mumbai": {"name": "Mumbai", "country": "India", "lat": 19.0760, "lon": 72.8777, "admin1": "Maharashtra"},
    "patna": {"name": "Patna", "country": "India", "lat": 25.5941, "lon": 85.1376, "admin1": "Bihar"},
    "chennai": {"name": "Chennai", "country": "India", "lat": 13.0827, "lon": 80.2707, "admin1": "Tamil Nadu"},
    "kolkata": {"name": "Kolkata", "country": "India", "lat": 22.5726, "lon": 88.3639, "admin1": "West Bengal"},
    "hyderabad": {"name": "Hyderabad", "country": "India", "lat": 17.3850, "lon": 78.4867, "admin1": "Telangana"}
}

def generate_sample_air_quality(city_name: str, lat: float, lon: float, country: str = "India") -> AirQualityResponse:
    """Generates authentic representative sample air quality data when external APIs are offline."""
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:00")
    
    # Representative values based on city typical range
    city_lower = city_name.lower()
    if "delhi" in city_lower or "patna" in city_lower:
        pm25 = 145.0
        pm10 = 240.0
        no2 = 62.0
        so2 = 25.0
        co = 2100.0
        o3 = 45.0
    elif "mumbai" in city_lower or "kolkata" in city_lower:
        pm25 = 68.0
        pm10 = 115.0
        no2 = 42.0
        so2 = 18.0
        co = 1200.0
        o3 = 38.0
    else:  # Bengaluru, Chennai, default
        pm25 = 32.0
        pm10 = 58.0
        no2 = 28.0
        so2 = 12.0
        co = 750.0
        o3 = 30.0

    pollutants = PollutantBreakdown(
        pm2_5=pm25,
        pm10=pm10,
        nitrogen_dioxide=no2,
        sulphur_dioxide=so2,
        carbon_monoxide=co,
        ozone=o3,
        ammonia=15.0
    )

    in_aqi_res = calculate_indian_aqi(pollutants)
    us_aqi_res = calculate_us_aqi(pollutants)
    score_res = calculate_clean_air_score(in_aqi_res.aqi, pollutants)
    recs = generate_health_recommendations(in_aqi_res.aqi, "Indian CPCB")

    now_dt = datetime.now(timezone.utc)
    hourly: List[HourlyPoint] = []
    for h in range(48):
        h_str = (now_dt + timedelta(hours=h)).strftime("%Y-%m-%dT%H:00")
        factor = 1.0 + 0.25 * ((h % 12 - 6) / 6.0)
        h_pm25 = round(pm25 * factor, 1)
        h_pm10 = round(pm10 * factor, 1)
        h_in_aqi = max(20, min(500, int(in_aqi_res.aqi * factor)))
        h_us_aqi = max(20, min(500, int(us_aqi_res.aqi * factor)))
        hourly.append(HourlyPoint(
            time=h_str,
            us_aqi=h_us_aqi,
            in_aqi=h_in_aqi,
            pm2_5=h_pm25,
            pm10=h_pm10,
            nitrogen_dioxide=round(no2 * factor, 1),
            sulphur_dioxide=round(so2 * factor, 1),
            carbon_monoxide=round(co * factor, 1),
            ozone=round(o3 * factor, 1)
        ))

    daily: List[DailyForecast] = []
    days = ["Today", "Tomorrow", "Day 3", "Day 4", "Day 5"]
    for i, day in enumerate(days):
        day_factor = 1.0 + (i * 0.05)
        d_aqi = max(30, min(480, int(in_aqi_res.aqi * day_factor)))
        cat, col, _ = get_indian_cpcb_category(d_aqi)
        daily.append(DailyForecast(
            date=day,
            avg_aqi=d_aqi,
            min_aqi=max(25, int(d_aqi * 0.8)),
            max_aqi=min(500, int(d_aqi * 1.25)),
            category=cat,
            color=col,
            primary_pollutant=in_aqi_res.dominant_pollutant,
            activity_recommendation="Moderate physical activity outdoors during afternoon." if d_aqi <= 150 else "Keep strenuous training indoors."
        ))

    planner = generate_outdoor_planner(hourly)

    return AirQualityResponse(
        city=city_name,
        country=country,
        latitude=lat,
        longitude=lon,
        elevation=920.0,
        timezone="Asia/Kolkata",
        timestamp=now_str,
        pollutants=pollutants,
        indian_aqi=in_aqi_res,
        us_aqi=us_aqi_res,
        clean_air_score=score_res,
        hourly_forecast=hourly,
        daily_forecast=daily,
        outdoor_planner=planner,
        recommendations=recs,
        data_source="Demonstration Sample Mode (Offline Fallback)",
        is_sample_data=True
    )

async def search_cities_api(query: str) -> List[CitySearchItem]:
    """Searches for cities using Open-Meteo Geocoding API with caching."""
    query = query.strip()
    if not query or len(query) < 2:
        return []

    cache_key = f"city_search:{query.lower()}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    # Check sample cities locally first
    results: List[CitySearchItem] = []
    for key, city in SAMPLE_INDIAN_CITIES.items():
        if query.lower() in key or query.lower() in city["name"].lower():
            results.append(CitySearchItem(
                id=hash(key) % 1000000,
                name=city["name"],
                country=city["country"],
                country_code="IN",
                admin1=city["admin1"],
                latitude=city["lat"],
                longitude=city["lon"],
                timezone="Asia/Kolkata"
            ))

    try:
        async with httpx.AsyncClient(timeout=6.0) as client:
            resp = await client.get(
                OPEN_METEO_GEOCODING_URL,
                params={"name": query, "count": 10, "language": "en", "format": "json"}
            )
            if resp.status_code == 200:
                data = resp.json()
                api_items = data.get("results", [])
                for item in api_items:
                    # Avoid duplicates
                    if not any(r.latitude == item["latitude"] and r.longitude == item["longitude"] for r in results):
                        results.append(CitySearchItem(
                            id=item.get("id", int(abs(item["latitude"] * 1000))),
                            name=item.get("name", query),
                            country=item.get("country", ""),
                            country_code=item.get("country_code", ""),
                            admin1=item.get("admin1"),
                            latitude=item.get("latitude", 0.0),
                            longitude=item.get("longitude", 0.0),
                            timezone=item.get("timezone", "UTC")
                        ))
    except Exception as e:
        logger.warning(f"Geocoding API error: {e}. Returning local matches if any.")

    cache.set(cache_key, results, ttl=1800)  # 30 mins
    return results

async def fetch_air_quality_api(
    lat: float,
    lon: float,
    city_name: Optional[str] = None,
    country: Optional[str] = None
) -> AirQualityResponse:
    """
    Fetches real-time and forecasted air quality from Open-Meteo Air Quality API.
    Calculates Indian CPCB AQI, US AQI, Clean Air Score and Outdoor Activity windows.
    Falls back gracefully to authentic sample data if external API fails.
    """
    cache_key = f"air_quality:{round(lat, 4)}:{round(lon, 4)}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    city_display = city_name or "Detected Location"
    country_display = country or "Earth"

    params = {
        "latitude": lat,
        "longitude": lon,
        "hourly": "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,ammonia,us_aqi",
        "current": "pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,ammonia,us_aqi",
        "timezone": "auto",
        "forecast_days": 5
    }

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = None
            for attempt in range(3):
                try:
                    resp = await client.get(OPEN_METEO_AIR_QUALITY_URL, params=params)
                    if resp.status_code < 500:
                        break
                except (httpx.TimeoutException, httpx.TransportError):
                    if attempt == 2:
                        raise
                await asyncio.sleep(0.3 * (attempt + 1))

            if resp is None or resp.status_code != 200:
                status_code = resp.status_code if resp else "unknown"
                logger.warning(f"Open-Meteo returned status {status_code}. Using sample fallback.")
                return generate_sample_air_quality(city_display, lat, lon, country_display)

            data = resp.json()
            curr = data.get("current", {})
            hourly_raw = data.get("hourly", {})

            # Pollutants
            pollutants = PollutantBreakdown(
                pm2_5=float(curr.get("pm2_5") or 0.0),
                pm10=float(curr.get("pm10") or 0.0),
                nitrogen_dioxide=float(curr.get("nitrogen_dioxide") or 0.0),
                sulphur_dioxide=float(curr.get("sulphur_dioxide") or 0.0),
                carbon_monoxide=float(curr.get("carbon_monoxide") or 0.0),
                ozone=float(curr.get("ozone") or 0.0),
                ammonia=float(curr.get("ammonia") or 0.0) if curr.get("ammonia") is not None else None
            )

            # Calculate AQIs
            indian_aqi = calculate_indian_aqi(pollutants)
            us_aqi_val = curr.get("us_aqi")
            us_aqi = calculate_us_aqi(pollutants, direct_us_aqi=int(us_aqi_val) if us_aqi_val else None)
            clean_air_score = calculate_clean_air_score(indian_aqi.aqi, pollutants)
            recommendations = generate_health_recommendations(indian_aqi.aqi, "Indian CPCB")

            # Parse hourly
            hourly_times = hourly_raw.get("time", [])
            hourly_pm25 = hourly_raw.get("pm2_5", [])
            hourly_pm10 = hourly_raw.get("pm10", [])
            hourly_no2 = hourly_raw.get("nitrogen_dioxide", [])
            hourly_so2 = hourly_raw.get("sulphur_dioxide", [])
            hourly_co = hourly_raw.get("carbon_monoxide", [])
            hourly_o3 = hourly_raw.get("ozone", [])
            hourly_us_aqi = hourly_raw.get("us_aqi", [])

            hourly_points: List[HourlyPoint] = []
            for i in range(min(72, len(hourly_times))):
                p_pm25 = float(hourly_pm25[i]) if i < len(hourly_pm25) and hourly_pm25[i] is not None else 0.0
                p_pm10 = float(hourly_pm10[i]) if i < len(hourly_pm10) and hourly_pm10[i] is not None else 0.0
                p_no2 = float(hourly_no2[i]) if i < len(hourly_no2) and hourly_no2[i] is not None else 0.0
                p_so2 = float(hourly_so2[i]) if i < len(hourly_so2) and hourly_so2[i] is not None else 0.0
                p_co = float(hourly_co[i]) if i < len(hourly_co) and hourly_co[i] is not None else 0.0
                p_o3 = float(hourly_o3[i]) if i < len(hourly_o3) and hourly_o3[i] is not None else 0.0

                temp_breakdown = PollutantBreakdown(
                    pm2_5=p_pm25,
                    pm10=p_pm10,
                    nitrogen_dioxide=p_no2,
                    sulphur_dioxide=p_so2,
                    carbon_monoxide=p_co,
                    ozone=p_o3
                )
                h_in_aqi = calculate_indian_aqi(temp_breakdown).aqi
                h_us_aqi = int(hourly_us_aqi[i]) if i < len(hourly_us_aqi) and hourly_us_aqi[i] is not None else h_in_aqi

                hourly_points.append(HourlyPoint(
                    time=hourly_times[i],
                    us_aqi=h_us_aqi,
                    in_aqi=h_in_aqi,
                    pm2_5=p_pm25,
                    pm10=p_pm10,
                    nitrogen_dioxide=p_no2,
                    sulphur_dioxide=p_so2,
                    carbon_monoxide=p_co,
                    ozone=p_o3
                ))

            # Daily forecast: aggregate 24-hour chunks
            daily_forecast: List[DailyForecast] = []
            chunk_size = 24
            for day_idx in range(min(5, len(hourly_points) // chunk_size)):
                chunk = hourly_points[day_idx * chunk_size : (day_idx + 1) * chunk_size]
                if not chunk:
                    continue
                aqis = [p.in_aqi for p in chunk if p.in_aqi is not None]
                if not aqis:
                    continue
                avg_aqi = int(sum(aqis) / len(aqis))
                min_aqi = min(aqis)
                max_aqi = max(aqis)
                cat, col, _ = get_indian_cpcb_category(avg_aqi)
                date_label = chunk[0].time.split("T")[0]
                
                rec = "Comfortable for all outdoor activities." if avg_aqi <= 100 else (
                    "Limit prolonged outdoor exertion for sensitive groups." if avg_aqi <= 200 else
                    "Wear N95 masks; avoid vigorous outdoor sports."
                )

                daily_forecast.append(DailyForecast(
                    date=date_label,
                    avg_aqi=avg_aqi,
                    min_aqi=min_aqi,
                    max_aqi=max_aqi,
                    category=cat,
                    color=col,
                    primary_pollutant=indian_aqi.dominant_pollutant,
                    activity_recommendation=rec
                ))

            planner = generate_outdoor_planner(hourly_points)

            response = AirQualityResponse(
                city=city_display,
                country=country_display,
                latitude=lat,
                longitude=lon,
                elevation=data.get("elevation"),
                timezone=data.get("timezone", "UTC"),
                timestamp=curr.get("time", datetime.now(timezone.utc).isoformat()),
                pollutants=pollutants,
                indian_aqi=indian_aqi,
                us_aqi=us_aqi,
                clean_air_score=clean_air_score,
                hourly_forecast=hourly_points,
                daily_forecast=daily_forecast,
                outdoor_planner=planner,
                recommendations=recommendations,
                data_source="Open-Meteo European Copernicus & CPCB Interpolation",
                is_sample_data=False
            )

            cache.set(cache_key, response, ttl=900)
            return response

    except Exception as e:
        logger.error(f"Failed to fetch air quality data from Open-Meteo: {e}. Serving sample demonstration data.")
        return generate_sample_air_quality(city_display, lat, lon, country_display)
