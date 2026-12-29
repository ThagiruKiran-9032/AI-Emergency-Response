import React from 'react';
import { CampusMap, Block, Room, Exit, GraphNode } from '../../types/map';
import { SimulationState } from '../../types/simulation';
import { CrowdState } from '../../types/crowd';
import { RoutingResponse } from '../../types/routing';
import { AISituationAnalysis } from '../../types/ai';
import { EventLogPanel } from './EventLogPanel';
import { CrowdMetricsPanel } from './CrowdMetricsPanel';
import { RoutingInspectorPanel } from './RoutingInspectorPanel';
import { AIRecommendationPanel } from './AIRecommendationPanel';
import { Building2, Activity } from 'lucide-react';

interface BlockInspectorProps {
  mapData: CampusMap;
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
  onSelectRoom: (room: Room) => void;
  onToggleAlternateRoute: () => void;
  onDispatchBroadcast: (msg?: string) => void;
}

export const BlockInspector: React.FC<BlockInspectorProps> = ({
  mapData,
  simulationState,
  crowdState,
  routingData,
  aiAnalysis,
  selectedBlock,
  selectedRoom,
  selectedNode,
  selectedExit,
  showAlternateRoute,
  onClearSelection,
  onSelectRoom,
  onToggleAlternateRoute,
  onDispatchBroadcast,
}) => {
  const roomStates = simulationState?.room_states || {};
  const roomDensities = crowdState?.room_densities || {};
  const roomHazard = selectedRoom ? roomStates[selectedRoom.id] : null;
  const roomDensity = selectedRoom ? roomDensities[selectedRoom.id] : null;

  return (
    <aside className="w-80 h-full bg-slate-900 border-l border-slate-800 flex flex-col p-4 overflow-y-auto space-y-4 text-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h2 className="text-sm font-semibold tracking-wide text-slate-100 uppercase flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" /> Environment Inspector
        </h2>
        {(selectedBlock || selectedRoom || selectedNode || selectedExit) && (
          <button
            onClick={onClearSelection}
            className="text-xs text-blue-400 hover:text-blue-300 hover:underline"
          >
            Clear Selection
          </button>
        )}
      </div>

      {/* AI Emergency Situation Analysis & Tactical Directives */}
      <AIRecommendationPanel
        aiAnalysis={aiAnalysis}
        onDispatchBroadcast={onDispatchBroadcast}
      />

      {/* Dynamic Evacuation Routing Panel */}
      <RoutingInspectorPanel
        routingData={routingData}
        selectedRoom={selectedRoom}
        showAlternate={showAlternateRoute}
        onToggleAlternate={onToggleAlternateRoute}
      />

      {/* Live Crowd Evacuation Metrics Card */}
      <CrowdMetricsPanel crowdState={crowdState} />

      {/* Selected Room View */}
      {selectedRoom && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                Room Details
              </span>
              <h3 className="text-base font-bold text-slate-100">{selectedRoom.name}</h3>
              <p className="text-xs text-slate-400">Code: {selectedRoom.code} • Floor {selectedRoom.floor}</p>
            </div>
            <span
              className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                roomHazard?.is_on_fire || roomHazard?.hazard_status === 'danger'
                  ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse font-bold'
                  : roomHazard?.hazard_status === 'warning'
                  ? 'bg-amber-950 text-amber-400 border border-amber-800'
                  : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}
            >
              {roomHazard?.is_on_fire ? 'ON FIRE' : (roomHazard?.hazard_status || selectedRoom.hazard_status).toUpperCase()}
            </span>
          </div>

          {/* Environmental & Density Metrics */}
          <div className="grid grid-cols-3 gap-1.5 text-xs pt-1">
            <div className="bg-slate-900 p-2 rounded text-center border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Temp</span>
              <span
                className={`text-sm font-bold ${
                  (roomHazard?.temperature_c || 22) > 100
                    ? 'text-red-400'
                    : (roomHazard?.temperature_c || 22) > 40
                    ? 'text-amber-400'
                    : 'text-slate-200'
                }`}
              >
                {Math.round(roomHazard?.temperature_c || 22)}°C
              </span>
            </div>

            <div className="bg-slate-900 p-2 rounded text-center border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Smoke</span>
              <span
                className={`text-sm font-bold ${
                  (roomHazard?.smoke_density_pct || 0) > 40 ? 'text-amber-400' : 'text-slate-200'
                }`}
              >
                {Math.round(roomHazard?.smoke_density_pct || 0)}%
              </span>
            </div>

            <div className="bg-slate-900 p-2 rounded text-center border border-slate-800">
              <span className="text-slate-500 block text-[10px]">Density</span>
              <span className="text-sm font-bold text-amber-400">
                {roomDensity ? roomDensity.density_people_sqm : 0}/m²
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Selected Block View */}
      {selectedBlock && !selectedRoom && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                Building Block
              </span>
              <h3 className="text-base font-bold text-slate-100">{selectedBlock.name}</h3>
              <p className="text-xs text-slate-400">{selectedBlock.code} • {selectedBlock.floors} Floors</p>
            </div>
            <Building2 className="w-5 h-5 text-cyan-400" />
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 block mb-1.5">
              Contained Rooms ({selectedBlock.rooms.length})
            </span>
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {mapData.rooms
                .filter((r) => r.block_id === selectedBlock.id)
                .map((r) => {
                  const rh = roomStates[r.id];
                  const rd = roomDensities[r.id];
                  return (
                    <button
                      key={r.id}
                      onClick={() => onSelectRoom(r)}
                      className="w-full flex items-center justify-between bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 rounded text-xs text-left transition border border-slate-800"
                    >
                      <div>
                        <span className="font-semibold text-slate-200">{r.code}</span>
                        <span className="text-slate-400 text-[11px] block">{r.name}</span>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-[10px] font-bold block ${
                            rh?.is_on_fire
                              ? 'text-red-400'
                              : rh?.hazard_status === 'warning'
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {rh?.is_on_fire ? '🔥 FIRE' : Math.round(rh?.temperature_c || 22) + '°C'}
                        </span>
                        <span className="text-slate-500 font-mono text-[10px]">
                          {rd ? rd.occupant_count : r.current_occupancy}/{r.capacity}
                        </span>
                      </div>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Selected Exit View */}
      {selectedExit && (
        <div className="bg-slate-950/80 border border-emerald-800/60 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                Emergency Exit Node
              </span>
              <h3 className="text-base font-bold text-slate-100">{selectedExit.name}</h3>
              <p className="text-xs text-slate-400">Code: {selectedExit.code}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between bg-slate-900 p-2 rounded">
              <span className="text-slate-400">Evacuation Flow Rate</span>
              <span className="font-bold text-emerald-400">{selectedExit.capacity_per_min} / min</span>
            </div>
            <div className="flex justify-between bg-slate-900 p-2 rounded">
              <span className="text-slate-400">Status</span>
              <span className={selectedExit.is_blocked ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                {selectedExit.is_blocked ? 'BLOCKED / DANGER' : 'CLEAR / ACTIVE'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Selected Graph Node View */}
      {selectedNode && (
        <div className="bg-slate-950/80 border border-cyan-800/60 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                Graph Navigation Node
              </span>
              <h3 className="text-base font-bold text-slate-100">{selectedNode.label}</h3>
              <p className="text-xs text-slate-400">Type: {selectedNode.node_type.toUpperCase()}</p>
            </div>
          </div>

          <div className="text-xs bg-slate-900 p-2 rounded space-y-1">
            <div className="flex justify-between text-slate-400">
              <span>Node ID:</span>
              <span className="font-mono text-slate-200">{selectedNode.id}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Coordinates:</span>
              <span className="font-mono text-slate-200">({selectedNode.x}, {selectedNode.y})</span>
            </div>
          </div>
        </div>
      )}

      {/* Live Event Log Panel */}
      <EventLogPanel events={simulationState?.events || []} />
    </aside>
  );
};
