import React, { useEffect, useState } from 'react';
import { PredictiveAnalytics, FloorLevel } from '../../types/analytics';
import { fetchPredictiveAnalytics, exportCSVAuditLog } from '../../services/analyticsApi';
import { Layers, Clock, AlertTriangle, Download, RefreshCw, Zap, Building, Flame, ChevronRight } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const [data, setData] = useState<PredictiveAnalytics | null>(null);
  const [selectedFloor, setSelectedFloor] = useState<string>('L1');
  const [loading, setLoading] = useState<boolean>(true);
  const [exporting, setExporting] = useState<boolean>(false);

  const loadAnalytics = async () => {
    try {
      const analytics = await fetchPredictiveAnalytics();
      setData(analytics);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      const res = await exportCSVAuditLog();
      const blob = new Blob([res.csv_content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `emergency_audit_log_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center space-y-3 text-slate-200">
        <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
        <p className="text-xs font-mono tracking-wider">Computing Predictive ML Evacuation Models...</p>
      </div>
    );
  }

  const currentFloor: FloorLevel | undefined = data?.floors.find((f) => f.level_id === selectedFloor);

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col p-6 overflow-y-auto text-slate-200 select-none">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-white tracking-wide">
              AI PREDICTIVE DISASTER ANALYTICS & 3D ARCHITECTURAL VIEW
            </h2>
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold bg-purple-950 text-purple-300 border border-purple-800 rounded-full">
              Phase 9: ML Predictive Engine
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Multi-Floor Elevation Views, Architectural Evacuation Plan Optimizer & CSV Compliance Audit Log Exporter
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          disabled={exporting}
          className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs shadow-lg transition"
        >
          {exporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          <span>Export Compliance Audit CSV</span>
        </button>
      </div>

      {/* Top Stat Strip */}
      <div className="grid grid-cols-4 gap-4 mb-5">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              ML Clearance Forecast
            </span>
            <span className="text-2xl font-extrabold text-emerald-400 font-mono">
              {data?.estimated_clearance_time_sec}s
            </span>
          </div>
          <Clock className="w-8 h-8 text-emerald-500 opacity-80" />
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Bottleneck Risk Index
            </span>
            <span className="text-2xl font-extrabold text-amber-400 font-mono">
              {data?.bottleneck_risk_index_pct}%
            </span>
          </div>
          <AlertTriangle className="w-8 h-8 text-amber-500 opacity-80" />
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Stairwell Congestion
            </span>
            <span className="text-2xl font-extrabold text-cyan-400 font-mono">
              {data?.stairwell_congestion_pct}%
            </span>
          </div>
          <Layers className="w-8 h-8 text-cyan-500 opacity-80" />
        </div>

        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Vertical Fire Spread Risk
            </span>
            <span className="text-2xl font-extrabold text-red-400 font-mono">
              {data?.vertical_fire_spread_risk}
            </span>
          </div>
          <Flame className="w-8 h-8 text-red-500 opacity-80" />
        </div>
      </div>

      {/* Main Grid: 3D Multi-Floor Elevation Viewer & Architectural Optimizer */}
      <div className="grid grid-cols-12 gap-5 flex-1 min-h-0">
        {/* 3D Multi-Floor Elevation Visualizer (7 Cols) */}
        <div className="col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Building className="w-4 h-4 text-purple-400" /> 3D Architectural Multi-Floor Elevation
            </h3>

            {/* Floor Level Switcher */}
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1 space-x-1">
              {data?.floors.map((floor) => (
                <button
                  key={floor.level_id}
                  onClick={() => setSelectedFloor(floor.level_id)}
                  className={`px-3 py-1 text-xs font-bold rounded transition ${
                    selectedFloor === floor.level_id
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {floor.level_id}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Perspective Isometric Architectural Renderer */}
          <div className="flex-1 bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden">
            {/* Elevation Status Header */}
            <div className="flex justify-between items-center z-10">
              <div>
                <h4 className="font-bold text-sm text-slate-100">{currentFloor?.level_name}</h4>
                <p className="text-xs text-slate-400 font-mono">
                  Elevation: +{currentFloor?.elevation_m}m • {currentFloor?.total_rooms} Rooms • {currentFloor?.active_occupants} Active Occupants
                </p>
              </div>

              <span
                className={`px-2.5 py-0.5 text-xs font-bold rounded border font-mono ${
                  currentFloor?.hazard_status === 'CRITICAL'
                    ? 'bg-red-950 text-red-300 border-red-800'
                    : currentFloor?.hazard_status === 'WARNING'
                    ? 'bg-amber-950 text-amber-300 border-amber-800'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}
              >
                {currentFloor?.hazard_status}
              </span>
            </div>

            {/* Isometric 3D Layer Stack Graphic */}
            <div className="my-auto py-6 flex items-center justify-center relative">
              <div className="w-80 h-44 border-2 border-purple-500/60 bg-gradient-to-tr from-purple-950/40 via-slate-900/60 to-slate-950/80 rounded-2xl transform rotate-x-45 rotate-z-12 shadow-2xl flex flex-col items-center justify-center p-4 relative group">
                <span className="text-xs font-extrabold text-purple-300 font-mono tracking-widest uppercase">
                  {currentFloor?.level_name}
                </span>

                <div className="mt-3 flex items-center space-x-3 text-[11px] font-mono text-slate-300">
                  <span className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded">
                    🚪 Stairwell Shaft: OPEN
                  </span>
                  <span className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded">
                    ⚡ Sprinklers: READY
                  </span>
                </div>
              </div>
            </div>

            {/* Floor Navigation Footer */}
            <div className="pt-2 border-t border-slate-800/80 flex justify-between items-center text-xs text-slate-400">
              <span>Stairwell Pressurization: Active</span>
              <span className="text-emerald-400 font-mono">Vertical Shaft Clearance: 100%</span>
            </div>
          </div>
        </div>

        {/* Architectural Evacuation Plan Optimizer (5 Cols) */}
        <div className="col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" /> Architectural Evacuation Plan Optimizer
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {data?.architectural_recommendations.map((rec) => (
              <div
                key={rec.id}
                className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl space-y-2 hover:border-slate-700 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-100">{rec.target_location}</span>
                  <span className="px-2 py-0.5 text-[10px] font-bold font-mono bg-emerald-950 text-emerald-300 border border-emerald-800 rounded">
                    -{rec.time_saved_seconds}s DELAY
                  </span>
                </div>

                <p className="text-xs text-slate-400">{rec.description}</p>

                <div className="flex items-center justify-between text-[11px] font-mono pt-1 text-slate-300">
                  <span>Capacity: {rec.current_capacity_per_min} ➔ {rec.proposed_capacity_per_min} evacuees/min</span>
                  <span className="text-purple-400 font-bold flex items-center">
                    Impact: {rec.impact_level} <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
