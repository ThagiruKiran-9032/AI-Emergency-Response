import React, { useState } from 'react';
import {
  FacilityProfile, FacilityHazardAnalysisResponse
} from '../../types/facility';
import {
  Building2, MapPin, Compass, ShieldAlert, ArrowRight, CheckCircle2,
  AlertTriangle, Waves, Wind, Flame, FlaskConical, Sparkles
} from 'lucide-react';

interface FacilitySetupViewProps {
  onFacilityConfigured: (analysis: FacilityHazardAnalysisResponse) => void;
  onProceedToBlueprint: () => void;
}

const FACILITY_CATEGORIES = [
  'Hospital', 'College / University', 'School', 'Clinic / Medical Center',
  'Shopping Mall', 'Office / Corporate Building', 'Factory', 'Warehouse',
  'Laboratory', 'Chemical / Industrial Facility', 'Hotel / Resort',
  'Airport', 'Railway Station', 'Metro Station', 'Data Center',
  'Apartment / Residential Complex', 'Stadium / Event Venue', 'Mixed-Use Facility'
];

export const FacilitySetupView: React.FC<FacilitySetupViewProps> = ({
  onFacilityConfigured,
  onProceedToBlueprint,
}) => {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // Form State
  const [purpose, setPurpose] = useState<string>('Hospital');
  const [name, setName] = useState<string>('City Care Central Hospital & Emergency Center');
  const [floors, setFloors] = useState<number>(4);
  const [occupancy, setOccupancy] = useState<number>(350);

  const [country, setCountry] = useState<string>('India');
  const [stateRegion, setStateRegion] = useState<string>('Karnataka');
  const [city, setCity] = useState<string>('Bengaluru');
  const [locality, setLocality] = useState<string>('Whitefield Industrial Area');

  // Environment Options
  const [isRiver, setIsRiver] = useState<boolean>(true);
  const [distRiver, setDistRiver] = useState<number>(1.2);
  const [isCoastal, setIsCoastal] = useState<boolean>(false);
  const [isLowLying, setIsLowLying] = useState<boolean>(true);
  const [isDenseUrban, setIsDenseUrban] = useState<boolean>(true);
  const [isIndustrial, setIsIndustrial] = useState<boolean>(true);

  // Result Analysis
  const [analysisResult, setAnalysisResult] = useState<FacilityHazardAnalysisResponse | null>(null);

  const handleRunAnalysis = async () => {
    setLoading(true);
    const profile: FacilityProfile = {
      facility_purpose: purpose,
      facility_name: name,
      total_floors: floors,
      estimated_occupancy: occupancy,
      location: {
        country,
        state_region: stateRegion,
        city,
        locality_area: locality,
      },
      environment: {
        is_coastal_sea: isCoastal,
        dist_sea_km: isCoastal ? 15.0 : null,
        is_river_bank: isRiver,
        dist_river_km: isRiver ? distRiver : null,
        is_near_lake: false,
        is_near_dam: false,
        is_near_mountain: false,
        is_hilly_area: false,
        is_valley: false,
        is_flat_terrain: true,
        is_low_lying: isLowLying,
        is_elevated: false,
        is_sandy_desert: false,
        is_forest_vegetation: false,
        is_urban_area: true,
        is_dense_city_center: isDenseUrban,
        is_suburban: false,
        is_rural: false,
        is_industrial_zone: isIndustrial,
        dist_industrial_km: isIndustrial ? 0.8 : null,
        is_mining_area: false,
        is_construction_zone: false,
        is_near_highway: true,
        is_near_railway: false,
        is_near_airport: false,
        is_near_port: false,
      },
    };

    try {
      const resp = await fetch('http://127.0.0.1:8000/api/facility/analyze-hazards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data: FacilityHazardAnalysisResponse = await resp.json();
      setAnalysisResult(data);
      onFacilityConfigured(data);
      setStep(4);
    } catch (err) {
      console.error('Hazard analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 overflow-y-auto p-6 md:p-10 select-none">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <span className="text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> Step 1: Context-Aware Intelligence Setup
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
              Facility & Environmental Context Setup
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Configure facility purpose, geographic location, and surrounding environmental conditions to calculate context-aware hazard risk scores.
            </p>
          </div>

          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl text-xs font-mono">
            {[1, 2, 3, 4].map((stepIdx) => (
              <div
                key={stepIdx}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  step === stepIdx
                    ? 'bg-blue-600 text-white shadow-lg'
                    : step > stepIdx
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    : 'text-slate-500'
                }`}
              >
                {stepIdx === 1 ? '1. Purpose' : stepIdx === 2 ? '2. Location' : stepIdx === 3 ? '3. Environment' : '4. Hazard Risk Profile'}
              </div>
            ))}
          </div>
        </div>

        {/* STEP 1: FACILITY PURPOSE & METADATA */}
        {step === 1 && (
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center space-x-3 text-lg font-bold text-white border-b border-slate-800 pb-4">
              <Building2 className="w-6 h-6 text-blue-400" />
              <span>What is this facility primarily used for?</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {FACILITY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPurpose(cat)}
                  className={`p-3.5 rounded-xl border text-left font-semibold text-xs transition flex items-center justify-between ${
                    purpose === cat
                      ? 'bg-blue-950/90 border-blue-600 text-white shadow-lg shadow-blue-950/50 ring-2 ring-blue-500/30'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  {purpose === cat && <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 ml-1" />}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Facility Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Total Floors</label>
                <input
                  type="number"
                  value={floors}
                  onChange={(e) => setFloors(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Estimated Occupancy</label>
                <input
                  type="number"
                  value={occupancy}
                  onChange={(e) => setOccupancy(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center space-x-2 transition"
              >
                <span>Next: Location Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: GEOGRAPHICAL LOCATION */}
        {step === 2 && (
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center space-x-3 text-lg font-bold text-white border-b border-slate-800 pb-4">
              <MapPin className="w-6 h-6 text-emerald-400" />
              <span>Where is this facility located?</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">State / Region</label>
                <input
                  type="text"
                  value={stateRegion}
                  onChange={(e) => setStateRegion(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-emerald-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Locality / Industrial Area</label>
                <input
                  type="text"
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setStep(1)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition"
              >
                Back
              </button>

              <button
                onClick={() => setStep(3)}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center space-x-2 transition"
              >
                <span>Next: Surrounding Environment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: SURROUNDING ENVIRONMENT CONDITIONS */}
        {step === 3 && (
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center space-x-3 text-lg font-bold text-white border-b border-slate-800 pb-4">
              <Compass className="w-6 h-6 text-purple-400" />
              <span>Describe the surrounding environmental conditions</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                <div className="flex items-center space-x-2">
                  <Waves className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold">Near River / River Bank</span>
                </div>
                <input
                  type="checkbox"
                  checked={isRiver}
                  onChange={(e) => setIsRiver(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                <div className="flex items-center space-x-2">
                  <Wind className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-semibold">Coastal / Near Sea</span>
                </div>
                <input
                  type="checkbox"
                  checked={isCoastal}
                  onChange={(e) => setIsCoastal(e.target.checked)}
                  className="w-4 h-4 accent-blue-500"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-semibold">Low-Lying Terrain</span>
                </div>
                <input
                  type="checkbox"
                  checked={isLowLying}
                  onChange={(e) => setIsLowLying(e.target.checked)}
                  className="w-4 h-4 accent-amber-500"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-semibold">Dense Urban City Center</span>
                </div>
                <input
                  type="checkbox"
                  checked={isDenseUrban}
                  onChange={(e) => setIsDenseUrban(e.target.checked)}
                  className="w-4 h-4 accent-purple-500"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl cursor-pointer">
                <div className="flex items-center space-x-2">
                  <FlaskConical className="w-4 h-4 text-teal-400" />
                  <span className="text-xs font-semibold">Industrial Zone Proximity</span>
                </div>
                <input
                  type="checkbox"
                  checked={isIndustrial}
                  onChange={(e) => setIsIndustrial(e.target.checked)}
                  className="w-4 h-4 accent-teal-500"
                />
              </label>
            </div>

            {isRiver && (
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">Approximate Distance to River:</span>
                  <span className="text-cyan-400 font-mono font-bold">{distRiver} km</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="5.0"
                  step="0.1"
                  value={distRiver}
                  onChange={(e) => setDistRiver(Number(e.target.value))}
                  className="w-full accent-cyan-500 cursor-pointer"
                />
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setStep(2)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition"
              >
                Back
              </button>

              <button
                onClick={handleRunAnalysis}
                disabled={loading}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center space-x-2 transition disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-yellow-300" />
                <span>{loading ? 'Running AI Risk Analysis...' : 'Run Context Hazard Risk Analysis'}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CONTEXT-AWARE HAZARD RISK PROFILE */}
        {step === 4 && analysisResult && (
          <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3 text-lg font-bold text-white">
                <ShieldAlert className="w-6 h-6 text-red-400" />
                <span>Context-Aware Hazard Risk Analysis</span>
              </div>
              <div className="flex items-center space-x-2 font-mono text-xs">
                <span className="text-slate-400">Overall Facility Risk Score:</span>
                <span className="px-3 py-1 bg-red-950 text-red-300 border border-red-800 font-extrabold rounded-lg text-sm">
                  {analysisResult.overall_facility_risk_score} / 10.0
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 bg-slate-950 border border-slate-800 p-3.5 rounded-xl font-mono leading-relaxed">
              "{analysisResult.analysis_summary}"
            </p>

            {/* HAZARD CARDS */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" /> Man-Made & Technological Hazards
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResult.man_made_hazards.map((haz) => (
                  <div key={haz.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{haz.title}</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-red-950 text-red-300 border border-red-800 rounded">
                        Risk: {haz.risk_score}/10
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{haz.reason_for_risk}</p>
                    <div className="text-[10px] font-mono text-cyan-300 pt-1">
                      Triggered Cascades: {haz.potential_triggered_scenarios.join(' • ')}
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 pt-2">
                <Waves className="w-4 h-4 text-cyan-400" /> Natural & Environmental Hazards
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysisResult.natural_hazards.map((haz) => (
                  <div key={haz.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">{haz.title}</span>
                      <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800 rounded">
                        Risk: {haz.risk_score}/10
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">{haz.reason_for_risk}</p>
                    <div className="text-[10px] font-mono text-cyan-300 pt-1">
                      Dependencies: {haz.environmental_dependencies.join(' • ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between pt-6 border-t border-slate-800">
              <button
                onClick={() => setStep(3)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition"
              >
                Back
              </button>

              <button
                onClick={onProceedToBlueprint}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center space-x-2 transition"
              >
                <span>Proceed to Blueprint Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
