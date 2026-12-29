from typing import List
from models.facility_model import (
    FacilityProfile, HazardProfileItem, FacilityHazardAnalysisResponse
)

class HazardAnalysisService:
    def __init__(self):
        pass

    def analyze_facility_hazards(self, profile: FacilityProfile) -> FacilityHazardAnalysisResponse:
        purpose = profile.facility_purpose.lower()
        env = profile.environment
        loc = profile.location

        natural_hazards: List[HazardProfileItem] = []
        man_made_hazards: List[HazardProfileItem] = []

        # 1. FLOOD / COASTAL STORM SURGE (Natural)
        is_river = env.is_river_bank or (env.dist_river_km is not None and env.dist_river_km <= 2.0)
        is_sea = env.is_coastal_sea or (env.dist_sea_km is not None and env.dist_sea_km <= 10.0)
        is_low = env.is_low_lying

        if is_river or is_sea or is_low:
            reason = "Flood risk is elevated because the facility is "
            reasons = []
            if is_river: reasons.append("located near a river bank")
            if is_sea: reasons.append("located near coastal waters")
            if is_low: reasons.append("in a low-lying terrain vulnerable to water accumulation")
            reason += " and ".join(reasons) + "."

            score = 8.5 if (is_river and is_low) else 7.2
            natural_hazards.append(
                HazardProfileItem(
                    id="haz_nat_flood",
                    hazard_type="flood",
                    title="Flash Flood & Water Inundation",
                    category="Natural",
                    relevance="High",
                    likelihood_pct=78.0,
                    severity="HIGH",
                    exposure="HIGH",
                    vulnerability="HIGH" if "hospital" in purpose or "metro" in purpose else "MODERATE",
                    risk_score=score,
                    priority=2 if score > 8.0 else 3,
                    reason_for_risk=reason,
                    potential_triggered_scenarios=["Power Outage", "Stairwell Evacuation Only", "Ground Floor Blockage"],
                    environmental_dependencies=["River Proximity", "Low-Lying Elevation", "Monsoon Heavy Rain"]
                )
            )

        # 2. CYCLONE & HIGH WINDS (Natural)
        if is_sea or env.is_coastal_sea:
            natural_hazards.append(
                HazardProfileItem(
                    id="haz_nat_cyclone",
                    hazard_type="cyclone",
                    title="Category 3+ Cyclone & Windstorm",
                    category="Natural",
                    relevance="High",
                    likelihood_pct=65.0,
                    severity="HIGH",
                    exposure="VERY HIGH",
                    vulnerability="HIGH",
                    risk_score=7.8,
                    priority=3,
                    reason_for_risk=f"Facility is in coastal region ({loc.city}) subject to tropical cyclone windstorms.",
                    potential_triggered_scenarios=["Glass Shatter", "Power Line Down", "Structural Facade Damage"],
                    environmental_dependencies=["Coastal Proximity", "High Wind Speeds"]
                )
            )

        # 3. EARTHQUAKE (Natural)
        is_hilly = env.is_hilly_area or env.is_near_mountain or env.is_valley
        eq_score = 6.8 if is_hilly else 5.5
        natural_hazards.append(
            HazardProfileItem(
                id="haz_nat_earthquake",
                hazard_type="earthquake",
                title="Seismic Ground Shaking (6.8M)",
                category="Natural",
                relevance="Moderate",
                likelihood_pct=45.0,
                severity="CRITICAL",
                exposure="HIGH",
                vulnerability="HIGH" if profile.total_floors >= 4 else "MODERATE",
                risk_score=eq_score,
                priority=4,
                reason_for_risk=f"Structural vulnerability across {profile.total_floors}-floor building with {profile.estimated_occupancy} occupants in {loc.city}.",
                potential_triggered_scenarios=["Structural Debris Damage", "Exit Jammed by Rubble", "Secondary Electrical Fire"],
                environmental_dependencies=["Seismic Zone Activity", "Tectonic Fault Lines"]
            )
        )

        # 4. GAS LEAK & TOXIC PLUME (Man-Made)
        is_hospital = "hospital" in purpose or "medical" in purpose or "clinic" in purpose
        is_industrial = "chemical" in purpose or "factory" in purpose or "lab" in purpose or env.is_industrial_zone

        gas_score = 8.8 if is_hospital else (9.0 if is_industrial else 6.5)
        gas_reason = (
            "Facility utilizes high-pressure medical gas cylinders (oxygen/nitrous) and HVAC gas pipes."
            if is_hospital else
            "Industrial zone proximity with toxic chemical processing and gas pipelines."
            if is_industrial else
            "Commercial utility gas lines in high-occupancy facility."
        )

        man_made_hazards.append(
            HazardProfileItem(
                id="haz_mm_gas",
                hazard_type="gas",
                title="Toxic Gas Leak & Plume Diffusion",
                category="Man-Made",
                relevance="High" if (is_hospital or is_industrial) else "Moderate",
                likelihood_pct=85.0 if is_hospital else 60.0,
                severity="HIGH",
                exposure="VERY HIGH",
                vulnerability="HIGH" if is_hospital else "MODERATE",
                risk_score=gas_score,
                priority=1 if is_hospital else 2,
                reason_for_risk=gas_reason,
                potential_triggered_scenarios=["Gas Plume Dispersion", "Ignition Secondary Fire", "HVAC Exhaust Activation"],
                environmental_dependencies=["HVAC Ventilation Lines", "Gas Cylinder Storage"]
            )
        )

        # 5. BUILDING FIRE ACCIDENT (Man-Made)
        fire_score = 9.2 if (is_hospital or "mall" in purpose or "college" in purpose) else 8.0
        man_made_hazards.append(
            HazardProfileItem(
                id="haz_mm_fire",
                hazard_type="fire",
                title="Building Fire & Thermal Ignition",
                category="Man-Made",
                relevance="High",
                likelihood_pct=92.0,
                severity="CRITICAL",
                exposure="VERY HIGH",
                vulnerability="VERY HIGH" if is_hospital else "HIGH",
                risk_score=fire_score,
                priority=1,
                reason_for_risk=f"High occupancy ({profile.estimated_occupancy} occupants), heavy electrical equipment, server rooms, and mobility constraints.",
                potential_triggered_scenarios=["Heavy Smoke Dispersion", "Thermal Corridor Blockage", "Exit Unsafe Exposure"],
                environmental_dependencies=["Electrical Power Grid", "Combustible Furnishings"]
            )
        )

        # 6. CHEMICAL SPILL (Man-Made)
        if is_industrial or is_hospital or "lab" in purpose:
            man_made_hazards.append(
                HazardProfileItem(
                    id="haz_mm_chemical",
                    hazard_type="chemical",
                    title="Hazardous Chemical Spill & Fumes",
                    category="Man-Made",
                    relevance="High",
                    likelihood_pct=75.0,
                    severity="HIGH",
                    exposure="HIGH",
                    vulnerability="HIGH",
                    risk_score=8.2,
                    priority=3,
                    reason_for_risk="Laboratory reagents, medical cleaning solvents, and chemical storage in facility.",
                    potential_triggered_scenarios=["Corrosive Toxic Fumes", "Isolation Corridor Shutdown"],
                    environmental_dependencies=["Chemical Storage Units", "Drainage Outfalls"]
                )
            )

        natural_hazards.sort(key=lambda h: h.risk_score, reverse=True)
        man_made_hazards.sort(key=lambda h: h.risk_score, reverse=True)

        top_scen = man_made_hazards[0].hazard_type if man_made_hazards else "fire"
        overall_score = round(max(h.risk_score for h in natural_hazards + man_made_hazards), 1)

        summary_txt = (
            f"Hazard Risk Profile evaluated for {profile.facility_name} ({profile.facility_purpose}) in {loc.city}, {loc.country}. "
            f"Highest risk identified: {man_made_hazards[0].title} (Risk Score: {man_made_hazards[0].risk_score}/10)."
        )

        return FacilityHazardAnalysisResponse(
            facility_profile=profile,
            natural_hazards=natural_hazards,
            man_made_hazards=man_made_hazards,
            overall_facility_risk_score=overall_score,
            top_recommended_scenario=top_scen,
            analysis_summary=summary_txt
        )

hazard_analysis_service = HazardAnalysisService()
