import math
from typing import Dict, Any, Tuple
from app.models.schemas import PollutantBreakdown, AQIStandardResult, CleanAirScore

# CPCB Breakpoints: (B_lo, B_hi, I_lo, I_hi)
CPCB_BREAKPOINTS = {
    "pm2_5": [
        (0.0, 30.0, 0, 50),
        (30.1, 60.0, 51, 100),
        (60.1, 90.0, 101, 200),
        (90.1, 120.0, 201, 300),
        (120.1, 250.0, 301, 400),
        (250.1, 500.0, 401, 500)
    ],
    "pm10": [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 250.0, 101, 200),
        (250.1, 350.0, 201, 300),
        (350.1, 430.0, 301, 400),
        (430.1, 600.0, 401, 500)
    ],
    "nitrogen_dioxide": [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 180.0, 101, 200),
        (180.1, 280.0, 201, 300),
        (280.1, 400.0, 301, 400),
        (400.1, 1000.0, 401, 500)
    ],
    "sulphur_dioxide": [
        (0.0, 40.0, 0, 50),
        (40.1, 80.0, 51, 100),
        (80.1, 380.0, 101, 200),
        (380.1, 800.0, 201, 300),
        (800.1, 1600.0, 301, 400),
        (1600.1, 2000.0, 401, 500)
    ],
    "carbon_monoxide": [  # In mg/m3
        (0.0, 1.0, 0, 50),
        (1.01, 2.0, 51, 100),
        (2.01, 10.0, 101, 200),
        (10.01, 17.0, 201, 300),
        (17.01, 34.0, 301, 400),
        (34.01, 50.0, 401, 500)
    ],
    "ozone": [
        (0.0, 50.0, 0, 50),
        (50.1, 100.0, 51, 100),
        (100.1, 168.0, 101, 200),
        (168.1, 208.0, 201, 300),
        (208.1, 748.0, 301, 400),
        (748.1, 1000.0, 401, 500)
    ],
    "ammonia": [
        (0.0, 200.0, 0, 50),
        (200.1, 400.0, 51, 100),
        (400.1, 800.0, 101, 200),
        (800.1, 1200.0, 201, 300),
        (1200.1, 1800.0, 301, 400),
        (1800.1, 2400.0, 401, 500)
    ]
}

# US EPA Breakpoints for PM2.5 (ug/m3) and PM10 (ug/m3)
US_EPA_PM25_BREAKPOINTS = [
    (0.0, 12.0, 0, 50),
    (12.1, 35.4, 51, 100),
    (35.5, 55.4, 101, 150),
    (55.5, 150.4, 151, 200),
    (150.5, 250.4, 201, 300),
    (250.5, 500.4, 301, 500)
]

US_EPA_PM10_BREAKPOINTS = [
    (0.0, 54.0, 0, 50),
    (54.1, 154.0, 51, 100),
    (154.1, 254.0, 101, 150),
    (254.1, 354.0, 151, 200),
    (354.1, 424.0, 201, 300),
    (424.1, 604.0, 301, 500)
]

def calculate_sub_index(conc: float, breakpoints: list) -> int:
    """Interpolate sub-index based on breakpoint intervals."""
    if conc < 0:
        return 0
    for b_lo, b_hi, i_lo, i_hi in breakpoints:
        if b_lo <= conc <= b_hi:
            val = ((i_hi - i_lo) / (b_hi - b_lo)) * (conc - b_lo) + i_lo
            return int(round(val))
    # Above max breakpoint
    max_b = breakpoints[-1]
    if conc > max_b[1]:
        return max_b[3]
    return 0

def get_indian_cpcb_category(aqi: int) -> Tuple[str, str, str]:
    """Returns (category, color, health_advisory) for Indian CPCB AQI."""
    if aqi <= 50:
        return (
            "Good",
            "#10B981",  # Emerald Green
            "Minimal health impact. Air quality is considered satisfactory, and air pollution poses little or no risk."
        )
    elif aqi <= 100:
        return (
            "Satisfactory",
            "#84CC16",  # Light Green
            "Minor breathing discomfort to sensitive people. Acceptable air quality."
        )
    elif aqi <= 200:
        return (
            "Moderate",
            "#EAB308",  # Yellow
            "Breathing discomfort to the people with lungs, asthma and heart diseases."
        )
    elif aqi <= 300:
        return (
            "Poor",
            "#F97316",  # Orange
            "Breathing discomfort to most people on prolonged exposure."
        )
    elif aqi <= 400:
        return (
            "Very Poor",
            "#EF4444",  # Red
            "Respiratory illness on prolonged exposure. Pronounced effect on people with lung and heart diseases."
        )
    else:
        return (
            "Severe",
            "#7F1D1D",  # Dark Red / Maroon
            "Affects healthy people and seriously impacts those with existing diseases. Outdoor exposure must be avoided."
        )

def get_us_epa_category(aqi: int) -> Tuple[str, str, str]:
    """Returns (category, color, health_advisory) for US EPA AQI."""
    if aqi <= 50:
        return (
            "Good",
            "#10B981",
            "Air quality is satisfactory and poses little or no risk."
        )
    elif aqi <= 100:
        return (
            "Moderate",
            "#FBBF24",
            "Air quality is acceptable. Unusually sensitive individuals should consider limiting prolonged outdoor exertion."
        )
    elif aqi <= 150:
        return (
            "Unhealthy for Sensitive Groups",
            "#F97316",
            "Members of sensitive groups may experience health effects. The general public is less likely to be affected."
        )
    elif aqi <= 200:
        return (
            "Unhealthy",
            "#EF4444",
            "Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects."
        )
    elif aqi <= 300:
        return (
            "Very Unhealthy",
            "#8B5CF6",  # Purple
            "Health alert: The risk of health effects is increased for everyone."
        )
    else:
        return (
            "Hazardous",
            "#7F1D1D",
            "Health warning of emergency conditions: The entire population is likely to be affected."
        )

def calculate_indian_aqi(pollutants: PollutantBreakdown) -> AQIStandardResult:
    """
    Computes Indian CPCB AQI using standard breakpoint-based linear interpolation.
    Requires at least 3 pollutants with at least one PM (PM2.5 or PM10) for official status.
    """
    sub_indices: Dict[str, int] = {}
    pollutant_names_display = {
        "pm2_5": "PM2.5",
        "pm10": "PM10",
        "nitrogen_dioxide": "NO2",
        "sulphur_dioxide": "SO2",
        "carbon_monoxide": "CO",
        "ozone": "O3",
        "ammonia": "NH3"
    }

    # PM2.5
    sub_indices["pm2_5"] = calculate_sub_index(pollutants.pm2_5, CPCB_BREAKPOINTS["pm2_5"])
    # PM10
    sub_indices["pm10"] = calculate_sub_index(pollutants.pm10, CPCB_BREAKPOINTS["pm10"])
    # NO2
    sub_indices["nitrogen_dioxide"] = calculate_sub_index(pollutants.nitrogen_dioxide, CPCB_BREAKPOINTS["nitrogen_dioxide"])
    # SO2
    sub_indices["sulphur_dioxide"] = calculate_sub_index(pollutants.sulphur_dioxide, CPCB_BREAKPOINTS["sulphur_dioxide"])
    # CO: convert ug/m3 to mg/m3 (1 mg = 1000 ug)
    co_mg = pollutants.carbon_monoxide / 1000.0 if pollutants.carbon_monoxide > 0 else 0.0
    sub_indices["carbon_monoxide"] = calculate_sub_index(co_mg, CPCB_BREAKPOINTS["carbon_monoxide"])
    # O3
    sub_indices["ozone"] = calculate_sub_index(pollutants.ozone, CPCB_BREAKPOINTS["ozone"])

    if pollutants.ammonia is not None:
        sub_indices["ammonia"] = calculate_sub_index(pollutants.ammonia, CPCB_BREAKPOINTS["ammonia"])

    # Determine dominant pollutant and overall AQI
    dominant_key = max(sub_indices, key=sub_indices.get)
    max_aqi = sub_indices[dominant_key]
    max_aqi = max(0, min(500, max_aqi))

    category, color, advisory = get_indian_cpcb_category(max_aqi)

    # Check criteria: at least 3 pollutants monitored, with PM2.5 or PM10
    has_pm = (pollutants.pm2_5 > 0) or (pollutants.pm10 > 0)
    has_three = sum(1 for v in [pollutants.pm2_5, pollutants.pm10, pollutants.nitrogen_dioxide, pollutants.sulphur_dioxide, pollutants.carbon_monoxide, pollutants.ozone] if v > 0) >= 3
    is_estimate = not (has_pm and has_three)

    return AQIStandardResult(
        standard="Indian CPCB",
        aqi=max_aqi,
        category=category,
        color=color,
        dominant_pollutant=pollutant_names_display.get(dominant_key, dominant_key),
        health_advisory=advisory,
        sub_indices=sub_indices,
        is_estimate=is_estimate
    )

def calculate_us_aqi(pollutants: PollutantBreakdown, direct_us_aqi: int = None) -> AQIStandardResult:
    """Computes or standardizes US EPA AQI from pollutants."""
    if direct_us_aqi is not None and direct_us_aqi > 0:
        aqi = int(round(direct_us_aqi))
    else:
        # Interpolate from PM2.5 and PM10
        pm25_idx = calculate_sub_index(pollutants.pm2_5, US_EPA_PM25_BREAKPOINTS)
        pm10_idx = calculate_sub_index(pollutants.pm10, US_EPA_PM10_BREAKPOINTS)
        aqi = max(pm25_idx, pm10_idx)

    aqi = max(0, min(500, aqi))
    category, color, advisory = get_us_epa_category(aqi)

    dominant = "PM2.5" if pollutants.pm2_5 >= (pollutants.pm10 * 0.5) else "PM10"

    sub_indices = {
        "pm2_5": calculate_sub_index(pollutants.pm2_5, US_EPA_PM25_BREAKPOINTS),
        "pm10": calculate_sub_index(pollutants.pm10, US_EPA_PM10_BREAKPOINTS)
    }

    return AQIStandardResult(
        standard="US EPA",
        aqi=aqi,
        category=category,
        color=color,
        dominant_pollutant=dominant,
        health_advisory=advisory,
        sub_indices=sub_indices,
        is_estimate=False
    )

def calculate_clean_air_score(aqi_val: int, pollutants: PollutantBreakdown) -> CleanAirScore:
    """
    Computes a transparent Clean Air Score from 0 (heavily polluted) to 100 (pure).
    Distinct from standard AQI, higher is better.
    """
    # Base calculation inversely proportional to AQI
    if aqi_val <= 50:
        base = 100 - (aqi_val / 50.0) * 15  # 85 to 100
        rating = "Optimal"
        color = "#10B981"
        desc = "Air purity is excellent with minimal particulate matter. Ideal for all outdoor exercises."
    elif aqi_val <= 100:
        base = 84 - ((aqi_val - 50) / 50.0) * 15  # 69 to 84
        rating = "Good"
        color = "#84CC16"
        desc = "Clean, breathable air suitable for most daily activities with mild particulate concentrations."
    elif aqi_val <= 200:
        base = 68 - ((aqi_val - 100) / 100.0) * 25  # 43 to 68
        rating = "Moderate"
        color = "#EAB308"
        desc = "Noticeable pollution levels. Sensitive groups should take intermittent breaks."
    elif aqi_val <= 300:
        base = 42 - ((aqi_val - 200) / 100.0) * 20  # 22 to 42
        rating = "Poor"
        color = "#F97316"
        desc = "Elevated pollution risk. Mask wearing is recommended outdoors."
    elif aqi_val <= 400:
        base = 21 - ((aqi_val - 300) / 100.0) * 12  # 9 to 21
        rating = "Critical"
        color = "#EF4444"
        desc = "Severe air degradation. Keep windows closed and avoid outdoor physical strain."
    else:
        base = max(0, 8 - ((aqi_val - 400) / 100.0) * 8)
        rating = "Hazardous"
        color = "#7F1D1D"
        desc = "Hazardous air event. Immediate air filtration advised indoors."

    # Penalty for exceptionally high toxic gases (NO2 or SO2)
    gas_penalty = 0
    if pollutants.nitrogen_dioxide > 100:
        gas_penalty += 3
    if pollutants.sulphur_dioxide > 100:
        gas_penalty += 3

    final_score = int(round(max(0, min(100, base - gas_penalty))))

    return CleanAirScore(
        score=final_score,
        rating=rating,
        color=color,
        description=desc
    )
