from typing import List, Dict, Any
from app.models.schemas import HealthRecommendations, OutdoorWindow, HourlyPoint

def generate_health_recommendations(aqi: int, standard: str = "Indian CPCB") -> HealthRecommendations:
    """Generates tailored health recommendations across demographics based on AQI value."""
    if aqi <= 50:
        return HealthRecommendations(
            children="Air quality is pristine. Perfect for outdoor play, physical education, and recess without restrictions.",
            elderly="Ideal conditions for outdoor walks and gardening. No precautions required.",
            general_adults="Enjoy outdoor workouts, sports, and ventilation without concerns.",
            outdoor_workers="Safe working environment. Standard hydration and occupational safety apply.",
            respiratory_patients="Optimal breathing conditions. Very low risk of environmental symptom triggers.",
            athletes="Ideal conditions for high-intensity outdoor endurance training and marathons.",
            mask_recommendation="No protective mask required.",
            ventilation_advice="Open windows and let fresh outdoor air ventilate living and working spaces."
        )
    elif aqi <= 100:
        return HealthRecommendations(
            children="Generally safe. Unusually sensitive children with severe asthma should be monitored during vigorous activities.",
            elderly="Safe for routine outdoor activities. Rest if experiencing mild throat irritation.",
            general_adults="Good air quality. Safe for normal outdoor commuting and recreation.",
            outdoor_workers="Acceptable conditions. Stay hydrated and take regular hydration breaks.",
            respiratory_patients="Keep reliever inhaler accessible if diagnosed with reactive airway diseases.",
            athletes="Suitable for outdoor running and training.",
            mask_recommendation="Mask not required for general population; sensitive individuals may opt for surgical masks in dusty areas.",
            ventilation_advice="Safe to keep windows open during daytime hours."
        )
    elif aqi <= 200:
        return HealthRecommendations(
            children="Reduce prolonged or heavy outdoor physical exertion. Schedule indoor activities during peak traffic hours.",
            elderly="Limit extended outdoor walking during rush hours or stagnant calm weather.",
            general_adults="Consider shortening prolonged vigorous outdoor workouts if coughing or fatigue occurs.",
            outdoor_workers="Take scheduled indoor recovery breaks; stay well-hydrated.",
            respiratory_patients="Noticeable irritation possible. Keep prescribed inhalers close and avoid heavily congested corridors.",
            athletes="Shift intense interval workouts indoors or exercise during early morning low-traffic hours.",
            mask_recommendation="N95/KN95 respirators recommended for sensitive individuals and commuters in heavy traffic.",
            ventilation_advice="Ventilate briefly when ambient air feels fresh, or utilize HEPA filtration."
        )
    elif aqi <= 300:
        return HealthRecommendations(
            children="Avoid strenuous outdoor activities and prolonged recess. Keep play indoors.",
            elderly="Stay indoors as much as possible. Avoid morning walks before the dispersion of stagnant surface inversion.",
            general_adults="Avoid long outdoor runs, cycling commutes, or heavy physical exertion outdoors.",
            outdoor_workers="Mandatory N95 particulate respirators and frequent rotation to indoor rest zones.",
            respiratory_patients="High risk of symptom flare-ups. Stay in sealed indoor spaces with air purification.",
            athletes="Move all workouts indoors. High ventilation rates during heavy training will inhale significant particulate doses.",
            mask_recommendation="Well-fitted N95 / FFP2 respirators strongly recommended for anyone stepping outdoors.",
            ventilation_advice="Keep windows and balcony doors tightly closed. Run HEPA air purifiers continuously."
        )
    elif aqi <= 400:
        return HealthRecommendations(
            children="Strictly avoid all outdoor activities. Schools should cancel outdoor physical sessions.",
            elderly="Strict indoor confinement. Watch closely for shortness of breath or chest tightness.",
            general_adults="Minimize any outdoor movement. Wear certified respirators if transit is unavoidable.",
            outdoor_workers="Hazardous working conditions. Minimize non-essential outdoor labor; enforce certified respirator usage.",
            respiratory_patients="Severe trigger zone. Keep emergency medication ready; consult medical provider if distress arises.",
            athletes="Zero outdoor training. Use indoor gyms with active HEPA air filtering.",
            mask_recommendation="N95, N99, or FFP3 respirator strictly required whenever leaving indoor enclosures.",
            ventilation_advice="Seal doors and windows with damp draft stoppers if necessary. Maintain recirculated HEPA filtration."
        )
    else:  # Severe / >400
        return HealthRecommendations(
            children="Severe emergency conditions. Stay strictly indoors in purified rooms.",
            elderly="Emergency tier. Strictly stay indoors with emergency contacts at hand.",
            general_adults="Avoid any outdoor exposure. Even brief walks can cause immediate respiratory tract irritation.",
            outdoor_workers="Outdoor labor should be suspended or minimized with high-grade respiratory personal protective equipment.",
            respiratory_patients="Critical hazard. Seek immediate medical assistance if experiencing acute breathing distress.",
            athletes="No physical training in unpurified air.",
            mask_recommendation="High-filtration N95/N99 respirator imperative for any step outside.",
            ventilation_advice="Keep homes airtight. Do not open windows under any circumstances until pollution disperses."
        )

def generate_outdoor_planner(hourly_data: List[HourlyPoint]) -> List[OutdoorWindow]:
    """
    Analyzes hourly forecast data for the next 24 hours and generates time-window recommendations.
    """
    if not hourly_data:
        return []

    # Take first 24 hours
    next_24 = hourly_data[:24]

    # Group into periods
    # Period 1: Early Morning (06:00 - 09:00)
    # Period 2: Late Morning / Midday (10:00 - 14:00)
    # Period 3: Late Afternoon / Sunset (15:00 - 18:00)
    # Period 4: Evening / Night (19:00 - 23:00)
    # Period 5: Overnight (00:00 - 05:00)
    slots = [
        {"name": "Early Morning (06:00 - 09:00)", "hours": [6, 7, 8, 9]},
        {"name": "Midday & Early Afternoon (10:00 - 14:00)", "hours": [10, 11, 12, 13, 14]},
        {"name": "Late Afternoon (15:00 - 18:00)", "hours": [15, 16, 17, 18]},
        {"name": "Evening (19:00 - 23:00)", "hours": [19, 20, 21, 22, 23]},
        {"name": "Late Night / Dawn (00:00 - 05:00)", "hours": [0, 1, 2, 3, 4, 5]}
    ]

    windows: List[OutdoorWindow] = []

    for slot in slots:
        slot_points = []
        for p in next_24:
            # Parse hour from time string like "2026-11-28T08:00"
            try:
                hour = int(p.time.split("T")[1].split(":")[0])
                if hour in slot["hours"]:
                    slot_points.append(p)
            except Exception:
                continue

        if not slot_points:
            continue

        aqi_values = [p.in_aqi or p.us_aqi or 50 for p in slot_points]
        avg_aqi = int(round(sum(aqi_values) / len(aqi_values)))

        if avg_aqi <= 75:
            suitability = "Ideal"
            color = "#10B981"
            activities = ["Running & Jogging", "Cycling", "Outdoor Sports", "Casual Walking", "Yoga in Park"]
            advisory = "Excellent conditions with minimal airborne particulate matter. Recommended for peak exertion."
        elif avg_aqi <= 150:
            suitability = "Moderate / Acceptable"
            color = "#EAB308"
            activities = ["Brisk Walking", "Commuting", "Light Recreational Cycling"]
            advisory = "Air quality is acceptable for moderate activity. Sensitive individuals should moderate intense intervals."
        elif avg_aqi <= 250:
            suitability = "Poor"
            color = "#F97316"
            activities = ["Short Walks", "Essential Transit Only"]
            advisory = "Elevated particulate concentration. Avoid heavy aerobic training outdoors; wear an N95 mask."
        else:
            suitability = "Avoid Outdoor Activity"
            color = "#EF4444"
            activities = ["Indoor Workouts", "Gym Training", "Home Exercise"]
            advisory = "Hazardous outdoor air. Shift all physical activities indoors with closed doors and air purification."

        windows.append(OutdoorWindow(
            period=slot["name"],
            suitability=suitability,
            avg_aqi=avg_aqi,
            recommended_activities=activities,
            advisory=advisory,
            color=color
        ))

    return windows
