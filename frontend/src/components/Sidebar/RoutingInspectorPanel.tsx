import React from 'react';
import { RoutingResponse, EvacuationPath } from '../../types/routing';
import { Room } from '../../types/map';
import { Navigation, DoorOpen } from 'lucide-react';

interface RoutingInspectorPanelProps {
  routingData: RoutingResponse | null;
  selectedRoom: Room | null;
  showAlternate: boolean;
  onToggleAlternate: () => void;
}

export const RoutingInspectorPanel: React.FC<RoutingInspectorPanelProps> = ({
  routingData,
  selectedRoom,
  showAlternate,
  onToggleAlternate,
}) => {
  if (!routingData) return null;

  const safestExits = routingData.safest_exits || [];
  const primaryPath = selectedRoom
    ? routingData.primary_paths.find((p) => p.room_id === selectedRoom.id) || null
    : null;
  const alternatePath = selectedRoom
    ? routingData.alternate_paths.find((p) => p.room_id === selectedRoom.id) || null
    : null;

  const activePath: EvacuationPath | null = showAlternate ? (alternatePath || primaryPath) : primaryPath;

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-emerald-400" /> Dynamic Evacuation Routing
        </h3>
        <span className="font-mono text-[10px] text-emerald-400 font-semibold">
          A* / Dijkstra
        </span>
      </div>

      {/* Recommended Global Exit Badge */}
      <div className="bg-emerald-950/70 border border-emerald-800/80 p-2.5 rounded-md flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-emerald-400 block">
            Recommended Safest Exit
          </span>
          <span className="text-xs font-extrabold text-slate-100">
            {routingData.recommended_global_exit}
          </span>
        </div>
        <DoorOpen className="w-5 h-5 text-emerald-400" />
      </div>

      {/* Selected Room Custom Evacuation Route Card */}
      {selectedRoom && activePath && (
        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-md space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-200 text-[11px]">
              Route for {selectedRoom.code}
            </span>
            <button
              onClick={onToggleAlternate}
              className={`px-2 py-0.5 text-[10px] font-semibold rounded transition ${
                showAlternate
                  ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}
            >
              {showAlternate ? 'Alternate Route' : 'Primary Route'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <div className="bg-slate-950 p-1.5 rounded flex items-center justify-between">
              <span className="text-slate-400">Target Exit</span>
              <span className="font-bold text-emerald-400">{activePath.target_exit_name}</span>
            </div>
            <div className="bg-slate-950 p-1.5 rounded flex items-center justify-between">
              <span className="text-slate-400">Est. Time</span>
              <span className="font-bold font-mono text-cyan-300">
                {activePath.est_evacuation_time_sec}s
              </span>
            </div>
            <div className="bg-slate-950 p-1.5 rounded flex items-center justify-between">
              <span className="text-slate-400">Distance</span>
              <span className="font-bold font-mono text-slate-200">
                {activePath.total_distance_m}m
              </span>
            </div>
            <div className="bg-slate-950 p-1.5 rounded flex items-center justify-between">
              <span className="text-slate-400">Risk Score</span>
              <span className={`font-bold ${activePath.is_blocked ? 'text-red-400' : 'text-emerald-400'}`}>
                {activePath.is_blocked ? 'BLOCKED' : `${activePath.total_risk_score}%`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Ranked Safest Exits Table */}
      <div className="space-y-1.5 pt-1 border-t border-slate-800">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
          Ranked Exit Safety Scores
        </span>
        <div className="space-y-1 max-h-32 overflow-y-auto pr-1">
          {safestExits.map((ex, idx) => (
            <div
              key={ex.exit_id}
              className={`p-2 rounded border flex items-center justify-between text-[11px] ${
                ex.is_blocked
                  ? 'bg-red-950/40 border-red-800/80 text-red-300'
                  : idx === 0
                  ? 'bg-emerald-950/40 border-emerald-800/80 text-slate-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300'
              }`}
            >
              <div>
                <span className="font-bold block">
                  #{idx + 1} {ex.exit_name}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Cap: {ex.capacity_per_min}/min • {ex.distance_from_fire_m < 900 ? `${ex.distance_from_fire_m}m from fire` : 'Safe distance'}
                </span>
              </div>
              <div className="text-right font-mono">
                <span className={`font-bold block ${ex.is_blocked ? 'text-red-400' : 'text-emerald-400'}`}>
                  {ex.is_blocked ? 'BLOCKED' : `${ex.safety_score_pct}%`}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
