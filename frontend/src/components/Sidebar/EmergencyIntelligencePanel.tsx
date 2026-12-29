import React from 'react';
import { CampusMap, Block, Room, Exit, GraphNode } from '../../types/map';
import { SimulationState } from '../../types/simulation';
import { CrowdState } from '../../types/crowd';
import { RoutingResponse } from '../../types/routing';
import { AISituationAnalysis } from '../../types/ai';
import {
  ShieldAlert, AlertTriangle, Users, Navigation, Bot,
  TrendingUp, Info, Activity, Layers
} from 'lucide-react';

interface EmergencyIntelligencePanelProps {
  mapData: CampusMap | null;
  simulationState: SimulationState | null;
  crowdState: CrowdState | null;
  routingData: RoutingResponse | null;
  aiAnalysis: AISituationAnalysis | null;
  selectedBlock: Block | null;
  selectedRoom: Room | null;
  selectedNode: GraphNode | null;
  selectedExit: Exit | null;
  showAlternateRoute: boolean;
  onClearSelection: () => void;
  onSelectRoom: (room: Room | null) => void;
  onToggleAlternateRoute: () => void;
  onDispatchBroadcast: (msg?: string) => void;
}

export const EmergencyIntelligencePanel: React.FC<EmergencyIntelligencePanelProps> = ({
  mapData: _mapData,
  simulationState,
  crowdState,
  routingData,
  aiAnalysis,
  selectedBlock: _selectedBlock,
  selectedRoom,
  selectedNode: _selectedNode,
  selectedExit,
  showAlternateRoute,
  onClearSelection,
  onSelectRoom: _onSelectRoom,
  onToggleAlternateRoute,
  onDispatchBroadcast: _onDispatchBroadcast,
}) => {
  const summary = simulationState?.risk_summary;
  const crowdSummary = crowdState?.summary;

  const p_inc = simulationState?.primary_incident;
  const sec_incidents = simulationState?.secondary_incidents || [];

  // Find highest density room
  const densities = Object.values(crowdState?.room_densities || {});
  densities.sort((a, b) => b.density_people_sqm - a.density_people_sqm);
  const highestCongestion = densities.length > 0 ? densities[0] : null;

  // Exits ranking
  const safestExits = routingData?.safest_exits || [];
  const recommendedExit = safestExits.length > 0 ? safestExits[0] : null;
  const alternateExit = safestExits.length > 1 ? safestExits[1] : null;

  const totalOccupants = crowdSummary?.total_occupants || 155;
  const safeOutside = crowdSummary?.safe_outside_count || 0;
  const trappedAtRisk = (crowdSummary?.trapped_count || 0) + (crowdSummary?.panicked_count || 0);
  const evacProgressPct = crowdSummary ? Math.round((safeOutside / totalOccupants) * 100) : 0;

  return (
    <aside className="w-80 h-full bg-slate-900 border-l border-slate-800 flex flex-col p-3 space-y-3.5 overflow-y-auto select-none text-xs text-slate-200 shrink-0">
      {/* PANEL TITLE */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
        <h3 className="font-bold text-white uppercase tracking-wider text-xs flex items-center gap-1.5">
          <ShieldAlert className="w-4 h-4 text-blue-400" /> Emergency Intelligence
        </h3>
        <span className="px-2 py-0.5 text-[10px] font-mono bg-blue-950 text-blue-300 border border-blue-800 rounded-full font-bold">
          LIVE TELEMETRY
        </span>
      </div>

      {/* 1. PRIMARY ACTIVE INCIDENT (AUTHORITATIVE) */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Activity className="w-3.5 h-3.5 text-red-400" /> Primary Incident</span>
          <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
            p_inc?.severity === 'CRITICAL' || p_inc?.severity === 'HIGH'
              ? 'bg-red-950 text-red-300 border border-red-800 animate-pulse'
              : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
          }`}>
            {p_inc?.severity || 'LOW'} PRIORITY
          </span>
        </div>

        <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-1">
          <div className="font-bold text-white text-xs">{p_inc?.title || 'CAMPUS OPERATING NORMALLY'}</div>
          <div className="text-[11px] text-slate-400 truncate">Location: <strong className="text-cyan-300">{p_inc?.room_name || 'All Sectors Clear'}</strong></div>
          <div className="flex justify-between text-[11px] text-slate-400 font-mono pt-1">
            <span>Max Temp: <strong className="text-cyan-300">{summary?.highest_temperature_c || 22}°C</strong></span>
            <span>Active Fires: <strong className="text-red-400">{summary?.active_fires_count || 0}</strong></span>
          </div>
        </div>
      </div>

      {/* 2. SECONDARY CASCADE INCIDENTS (IF ANY) */}
      {sec_incidents.length > 0 && (
        <div className="bg-amber-950/40 border border-amber-800/80 rounded-xl p-3 space-y-2">
          <div className="text-amber-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" /> Cascade Events ({sec_incidents.length})
          </div>
          <div className="space-y-1.5">
            {sec_incidents.map((sec) => (
              <div key={sec.id} className="p-2 bg-slate-900/90 border border-amber-800/60 rounded text-[11px] flex items-center justify-between">
                <span className="font-bold text-amber-200 truncate">{sec.title}</span>
                <span className="text-[9px] font-mono text-amber-400 font-bold">T+{sec.start_time_sec}s</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. RISK ZONES SUMMARY */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
          <span className="flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Risk Assessment</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
          <div className="bg-emerald-950/60 border border-emerald-800/80 p-2 rounded-lg">
            <span className="text-[10px] text-emerald-400 block">Safe</span>
            <span className="text-base font-extrabold text-emerald-300">{summary?.safe_rooms_count || 0}</span>
          </div>
          <div className="bg-amber-950/60 border border-amber-800/80 p-2 rounded-lg">
            <span className="text-[10px] text-amber-400 block">Warning</span>
            <span className="text-base font-extrabold text-amber-300">{summary?.warning_rooms_count || 0}</span>
          </div>
          <div className="bg-red-950/60 border border-red-800/80 p-2 rounded-lg">
            <span className="text-[10px] text-red-400 block">Danger</span>
            <span className="text-base font-extrabold text-red-300">{summary?.danger_rooms_count || 0}</span>
          </div>
        </div>
      </div>

      {/* 4. CROWD EVACUATION METRICS */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-purple-400" /> Evacuation Metrics</span>
          <span className="text-emerald-400 font-mono font-bold">{evacProgressPct}% Safe</span>
        </div>

        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
          <div
            className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full transition-all duration-300"
            style={{ width: `${evacProgressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5 text-center font-mono pt-1">
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded">
            <span className="text-[9px] text-slate-400 block">Total</span>
            <span className="font-bold text-slate-200">{totalOccupants}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded">
            <span className="text-[9px] text-emerald-400 block">Safe</span>
            <span className="font-bold text-emerald-300">{safeOutside}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded">
            <span className="text-[9px] text-red-400 block">At Risk</span>
            <span className="font-bold text-red-300">{trappedAtRisk}</span>
          </div>
        </div>
      </div>

      {/* 5. CONGESTION BOTTLENECK */}
      {highestCongestion && (
        <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-1.5">
          <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
            <span className="flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-amber-400" /> Highest Congestion</span>
            <span className="text-amber-400 font-mono font-bold">{Math.round(highestCongestion.density_people_sqm * 20)}%</span>
          </div>
          <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-300">
            {highestCongestion.room_name} ({highestCongestion.occupant_count} people)
          </div>
        </div>
      )}

      {/* 6. EVACUATION ROUTE GUIDANCE */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
          <span className="flex items-center gap-1.5"><Navigation className="w-3.5 h-3.5 text-emerald-400" /> Exit Guidance</span>
          <button
            onClick={onToggleAlternateRoute}
            className="text-[9px] text-cyan-400 hover:underline font-mono"
          >
            {showAlternateRoute ? 'Show Primary' : 'Show Alternate'}
          </button>
        </div>

        {recommendedExit && (
          <div className="p-2.5 bg-emerald-950/50 border border-emerald-800/80 rounded-lg flex items-center justify-between">
            <div>
              <span className="text-[10px] text-emerald-400 block font-bold">RECOMMENDED SAFEST EXIT</span>
              <span className="font-bold text-white text-xs">{recommendedExit.exit_name}</span>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-emerald-900 text-emerald-200 rounded">
              {recommendedExit.safety_score_pct}% Safe
            </span>
          </div>
        )}

        {alternateExit && (
          <div className="p-2.5 bg-cyan-950/40 border border-cyan-800/80 rounded-lg flex items-center justify-between">
            <div>
              <span className="text-[10px] text-cyan-400 block font-bold">ALTERNATE BYPASS EXIT</span>
              <span className="font-bold text-white text-xs">{alternateExit.exit_name}</span>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-900 text-cyan-200 rounded">
              {alternateExit.safety_score_pct}% Safe
            </span>
          </div>
        )}
      </div>

      {/* 7. AI TACTICAL RECOMMENDATION */}
      {aiAnalysis && (
        <div className="bg-blue-950/40 border border-blue-800/80 rounded-xl p-3 space-y-1.5">
          <div className="text-blue-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5 text-blue-400" /> AI Recommendation
          </div>
          <p className="text-xs text-blue-200 leading-relaxed font-sans">
            "{aiAnalysis.situation_summary || aiAnalysis.directives[0]?.description || 'Monitor active evacuation paths.'}"
          </p>
        </div>
      )}

      {/* 8. SELECTED OBJECT INSPECTOR PANEL */}
      {(selectedRoom || selectedExit) && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 mt-auto">
          <div className="flex items-center justify-between pb-1 border-b border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-cyan-400" /> Selected Object Inspector
            </span>
            <button onClick={onClearSelection} className="text-[10px] text-slate-500 hover:text-white">
              Clear
            </button>
          </div>

          {selectedRoom && (
            <div className="space-y-1 font-mono text-xs">
              <div className="font-bold text-white">{selectedRoom.name} ({selectedRoom.code})</div>
              <div className="text-slate-400 text-[11px]">Floor: {selectedRoom.floor}</div>
              <div className="text-slate-400 text-[11px]">Capacity: {selectedRoom.current_occupancy} / {selectedRoom.capacity}</div>
              <div className="text-cyan-300 text-[11px]">Temperature: {simulationState?.room_states[selectedRoom.id]?.temperature_c || 22}°C</div>
            </div>
          )}

          {selectedExit && (
            <div className="space-y-1 font-mono text-xs">
              <div className="font-bold text-emerald-400">Exit: {selectedExit.name} ({selectedExit.code})</div>
              <div className="text-slate-400 text-[11px]">Flow Rate: {selectedExit.capacity_per_min} people/min</div>
              <div className="text-slate-400 text-[11px]">Status: {selectedExit.is_blocked ? 'BLOCKED' : 'AVAILABLE'}</div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
