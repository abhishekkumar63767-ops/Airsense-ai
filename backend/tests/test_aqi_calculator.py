import pytest
from app.models.schemas import PollutantBreakdown
from app.services.aqi_calculator import (
    calculate_sub_index,
    calculate_indian_aqi,
    calculate_us_aqi,
    calculate_clean_air_score,
    get_indian_cpcb_category,
    get_us_epa_category,
    CPCB_BREAKPOINTS
)

def test_cpcb_breakpoints_pm25():
    # Boundary tests for PM2.5 (0-30 -> 0-50, 31-60 -> 51-100, etc.)
    assert calculate_sub_index(0.0, CPCB_BREAKPOINTS["pm2_5"]) == 0
    assert calculate_sub_index(30.0, CPCB_BREAKPOINTS["pm2_5"]) == 50
    assert calculate_sub_index(60.0, CPCB_BREAKPOINTS["pm2_5"]) == 100
    assert calculate_sub_index(90.0, CPCB_BREAKPOINTS["pm2_5"]) == 200
    assert calculate_sub_index(120.0, CPCB_BREAKPOINTS["pm2_5"]) == 300
    assert calculate_sub_index(250.0, CPCB_BREAKPOINTS["pm2_5"]) == 400
    assert calculate_sub_index(500.0, CPCB_BREAKPOINTS["pm2_5"]) == 500

def test_cpcb_breakpoints_pm10():
    assert calculate_sub_index(0.0, CPCB_BREAKPOINTS["pm10"]) == 0
    assert calculate_sub_index(50.0, CPCB_BREAKPOINTS["pm10"]) == 50
    assert calculate_sub_index(100.0, CPCB_BREAKPOINTS["pm10"]) == 100
    assert calculate_sub_index(250.0, CPCB_BREAKPOINTS["pm10"]) == 200
    assert calculate_sub_index(350.0, CPCB_BREAKPOINTS["pm10"]) == 300

def test_indian_cpcb_categories():
    assert get_indian_cpcb_category(35)[0] == "Good"
    assert get_indian_cpcb_category(75)[0] == "Satisfactory"
    assert get_indian_cpcb_category(150)[0] == "Moderate"
    assert get_indian_cpcb_category(250)[0] == "Poor"
    assert get_indian_cpcb_category(350)[0] == "Very Poor"
    assert get_indian_cpcb_category(450)[0] == "Severe"

def test_calculate_indian_aqi_full_pollutants():
    # Healthy scenario
    pollutants = PollutantBreakdown(
        pm2_5=20.0,
        pm10=40.0,
        nitrogen_dioxide=25.0,
        sulphur_dioxide=15.0,
        carbon_monoxide=600.0,  # 0.6 mg/m3
        ozone=30.0,
        ammonia=10.0
    )
    result = calculate_indian_aqi(pollutants)
    assert result.standard == "Indian CPCB"
    assert result.category in ["Good", "Satisfactory"]
    assert result.aqi <= 100
    assert result.is_estimate is False
    assert result.dominant_pollutant is not None

def test_calculate_indian_aqi_severe_scenario():
    # Severe pollution scenario (e.g. winter smog)
    pollutants = PollutantBreakdown(
        pm2_5=320.0,
        pm10=480.0,
        nitrogen_dioxide=95.0,
        sulphur_dioxide=45.0,
        carbon_monoxide=3500.0,
        ozone=60.0
    )
    result = calculate_indian_aqi(pollutants)
    assert result.aqi >= 400
    assert result.category == "Severe"
    assert result.color == "#7F1D1D"

def test_calculate_indian_aqi_estimate_flag():
    # When fewer than 3 pollutants are present
    pollutants = PollutantBreakdown(
        pm2_5=55.0,
        pm10=0.0,
        nitrogen_dioxide=0.0,
        sulphur_dioxide=0.0,
        carbon_monoxide=0.0,
        ozone=0.0
    )
    result = calculate_indian_aqi(pollutants)
    assert result.is_estimate is True

def test_us_epa_aqi_calculation():
    pollutants = PollutantBreakdown(
        pm2_5=10.0,
        pm10=25.0,
        nitrogen_dioxide=15.0,
        sulphur_dioxide=5.0,
        carbon_monoxide=400.0,
        ozone=25.0
    )
    result = calculate_us_aqi(pollutants)
    assert result.standard == "US EPA"
    assert result.aqi <= 50
    assert result.category == "Good"

def test_clean_air_score_bounds():
    pollutants = PollutantBreakdown(
        pm2_5=15.0,
        pm10=30.0,
        nitrogen_dioxide=10.0,
        sulphur_dioxide=5.0,
        carbon_monoxide=400.0,
        ozone=20.0
    )
    score_clean = calculate_clean_air_score(30, pollutants)
    assert 85 <= score_clean.score <= 100
    assert score_clean.rating == "Optimal"

    pollutants_dirty = PollutantBreakdown(
        pm2_5=350.0,
        pm10=450.0,
        nitrogen_dioxide=180.0,
        sulphur_dioxide=120.0,
        carbon_monoxide=5000.0,
        ozone=90.0
    )
    score_dirty = calculate_clean_air_score(450, pollutants_dirty)
    assert score_dirty.score < 15
    assert score_dirty.rating in ["Critical", "Hazardous"]
