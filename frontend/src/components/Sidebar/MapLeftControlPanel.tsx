import React from 'react';
import { CampusMap } from '../../types/map';
import { SimulationState, HazardTriggerRequest } from '../../types/simulation';
import { HVACState } from '../../types/iot';
import {
  ZoomIn, ZoomOut, RotateCcw, Layers, Cpu, Navigation, Users, Flame,
  Network, Tag, DoorOpen, Wind, ShieldAlert, Sliders, Activity,
  Radio, Waves, FlaskConical
} from 'lucide-react';

interface MapLeftControlPanelProps {
  zoom: number;
  mapData: CampusMap | null;
  simulationState: SimulationState | null;
  hvacState: HVACState | null;
  showGraphMesh: boolean;
  showRoomLabels: boolean;
  showExits: boolean;
  showAgents: boolean;
  showCrowdHeatmap: boolean;
  showRoutes: boolean;
  showIoTSensors: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onToggleGraphMesh: () => void;
  onToggleRoomLabels: () => void;
  onToggleExits: () => void;
  onToggleAgents: () => void;
  onToggleCrowdHeatmap: () => void;
  onToggleRoutes: () => void;
  onToggleIoTSensors: () => void;
  onTriggerHazard: (req: HazardTriggerRequest) => void;
  onToggleExhaustFans: (active: boolean) => void;
  onToggleFireDoors: (sealed: boolean) => void;
}

export const MapLeftControlPanel: React.FC<MapLeftControlPanelProps> = ({
  zoom,
  mapData,
  simulationState,
  hvacState,
  showGraphMesh,
  showRoomLabels,
  showExits,
  showAgents,
  showCrowdHeatmap,
  showRoutes,
  showIoTSensors,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onToggleGraphMesh,
  onToggleRoomLabels,
  onToggleExits,
  onToggleAgents,
  onToggleCrowdHeatmap,
  onToggleRoutes,
  onToggleIoTSensors,
  onTriggerHazard,
  onToggleExhaustFans,
  onToggleFireDoors,
}) => {
  const rooms = mapData?.rooms || [];
  const roomLookup = new Map<string, string>();
  rooms.forEach((r) => roomLookup.set(r.id, `${r.name} (${r.code})`));

  const p_inc = simulationState?.primary_incident;
  const sec_incidents = simulationState?.secondary_incidents || [];
  const activeScenarioId = simulationState?.active_scenario_id || null;

  // Find dynamic room labels
  const r1_name = roomLookup.get('R001') || roomLookup.get('room_a101') || 'Room R001';
  const r2_name = roomLookup.get('R002') || roomLookup.get('room_a102') || 'Room R002';
  const r3_name = roomLookup.get('R003') || roomLookup.get('room_c101') || 'Room R003';
  const r5_name = roomLookup.get('R005') || roomLookup.get('room_b102') || 'Room R005';

  const r1_id = rooms.some((r) => r.id === 'R001') ? 'R001' : 'room_a101';
  const r2_id = rooms.some((r) => r.id === 'R002') ? 'R002' : 'room_a102';
  const r3_id = rooms.some((r) => r.id === 'R003') ? 'R003' : 'room_c101';
  const r5_id = rooms.some((r) => r.id === 'R005') ? 'R005' : 'room_b102';

  const scenarioLibrary = [
    {
      id: 'scen_fire_r001',
      name: `Fire in ${r1_name}`,
      hazard_type: 'fire',
      room_id: r1_id,
      icon: Flame,
      iconColor: 'text-red-400',
    },
    {
      id: 'scen_chem_r002',
      name: `Chem Fire in ${r2_name}`,
      hazard_type: 'chemical',
      room_id: r2_id,
      icon: Flame,
      iconColor: 'text-orange-400',
    },
    {
      id: 'scen_gas_r005',
      name: `Gas Leak in ${r5_name}`,
      hazard_type: 'gas',
      room_id: r5_id,
      icon: Wind,
      iconColor: 'text-purple-400',
    },
    {
      id: 'scen_eq_r004',
      name: `Earthquake in ${r3_name}`,
      hazard_type: 'earthquake',
      room_id: r3_id,
      icon: Activity,
      iconColor: 'text-emerald-400',
    },
    {
      id: 'scen_cyclone_r003',
      name: `Cyclone Warning near ${r3_name}`,
      hazard_type: 'cyclone',
      room_id: r3_id,
      icon: Radio,
      iconColor: 'text-cyan-400',
    },
    {
      id: 'scen_flood_r005',
      name: `Flood Inundation in ${r5_name}`,
      hazard_type: 'flood',
      room_id: r5_id,
      icon: Waves,
      iconColor: 'text-blue-400',
    },
    {
      id: 'scen_chem_leak',
      name: `Chemical Spill in ${r2_name}`,
      hazard_type: 'chemical',
      room_id: r2_id,
      icon: FlaskConical,
      iconColor: 'text-teal-400',
    },
  ];

  return (
    <aside className="w-72 h-full bg-slate-900 border-r border-slate-800 flex flex-col p-3 space-y-4 overflow-y-auto select-none text-xs text-slate-200 shrink-0">
      {/* 1. SCENARIO LIBRARY */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2.5">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center justify-between">
          <span className="flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5 text-red-400" /> Scenario Library</span>
          <span className="text-[9px] text-slate-500 font-mono">SELECT 1 SCENARIO</span>
        </div>

        <div className="space-y-1.5">
          {scenarioLibrary.map((scen) => {
            const isPrimary = p_inc && (p_inc.incident_type === scen.hazard_type || activeScenarioId === scen.id);
            const isSecondary = !isPrimary && sec_incidents.some((sec) => sec.incident_type === scen.hazard_type);

            return (
              <button
                key={scen.id}
                onClick={() =>
                  onTriggerHazard({
                    room_id: scen.room_id,
                    hazard_type: scen.hazard_type,
                    scenario_id: scen.id,
                  })
                }
                className={`w-full p-2.5 rounded-lg border transition font-medium flex items-center justify-between ${
                  isPrimary
                    ? 'bg-red-950/90 border-red-700 text-white shadow-lg shadow-red-950/50'
                    : isSecondary
                    ? 'bg-amber-950/70 border-amber-700 text-amber-200'
                    : 'bg-slate-900/80 border-slate-800/80 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <scen.icon className={`w-4 h-4 shrink-0 ${scen.iconColor}`} />
                  <span className="truncate text-xs font-semibold">{scen.name}</span>
                </div>

                <span
                  className={`text-[9px] font-extrabold uppercase font-mono px-2 py-0.5 rounded shrink-0 ml-1 ${
                    isPrimary
                      ? 'bg-red-600 text-white animate-pulse'
                      : isSecondary
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-950 text-slate-500 border border-slate-800'
                  }`}
                >
                  {isPrimary ? 'ACTIVE' : isSecondary ? 'TRIGGERED' : 'Inactive'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. MAP LAYERS MANAGER */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2.5">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-purple-400" /> View Layers
        </div>

        <div className="space-y-1.5">
          {[
            { label: 'Sensors Network', active: showIoTSensors, toggle: onToggleIoTSensors, icon: Cpu, color: 'text-purple-400' },
            { label: 'Evacuation Routes', active: showRoutes, toggle: onToggleRoutes, icon: Navigation, color: 'text-emerald-400' },
            { label: 'Evacuee Agents', active: showAgents, toggle: onToggleAgents, icon: Users, color: 'text-purple-400' },
            { label: 'Crowd Density', active: showCrowdHeatmap, toggle: onToggleCrowdHeatmap, icon: Flame, color: 'text-amber-400' },
            { label: 'Building Graph', active: showGraphMesh, toggle: onToggleGraphMesh, icon: Network, color: 'text-cyan-400' },
            { label: 'Room Labels', active: showRoomLabels, toggle: onToggleRoomLabels, icon: Tag, color: 'text-blue-400' },
            { label: 'Emergency Exits', active: showExits, toggle: onToggleExits, icon: DoorOpen, color: 'text-emerald-400' },
          ].map((layer, idx) => (
            <label
              key={idx}
              className={`flex items-center justify-between p-2 rounded-lg border transition cursor-pointer ${
                layer.active
                  ? 'bg-slate-900 border-slate-700 text-slate-100 font-semibold'
                  : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-2">
                <layer.icon className={`w-3.5 h-3.5 ${layer.color}`} />
                <span className="text-xs">{layer.label}</span>
              </div>
              <input
                type="checkbox"
                checked={layer.active}
                onChange={layer.toggle}
                className="w-3.5 h-3.5 accent-blue-500 rounded cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      {/* 3. MAP VIEWPORT CONTROLS */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-slate-400 font-bold uppercase tracking-wider text-[10px]">
          <span className="flex items-center gap-1.5"><Sliders className="w-3.5 h-3.5 text-blue-400" /> Viewport Control</span>
          <span className="font-mono text-cyan-400">{Math.round(zoom * 100)}%</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <button
            onClick={onZoomIn}
            className="flex items-center justify-center space-x-1 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg font-semibold transition"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5 text-blue-400" />
            <span>+</span>
          </button>
          <button
            onClick={onZoomOut}
            className="flex items-center justify-center space-x-1 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg font-semibold transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5 text-blue-400" />
            <span>−</span>
          </button>
          <button
            onClick={onResetZoom}
            className="flex items-center justify-center space-x-1 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg font-semibold transition"
            title="Reset View"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 4. HVAC ENVIRONMENTAL MITIGATION CONTROLS */}
      <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 space-y-2 mt-auto">
        <div className="text-slate-400 font-bold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
          <Wind className="w-3.5 h-3.5 text-cyan-400" /> HVAC Mitigation
        </div>

        <div className="space-y-1.5">
          <button
            onClick={() => onToggleExhaustFans(!(hvacState?.exhaust_fans_active ?? false))}
            className={`w-full text-left p-2 rounded-lg border transition font-medium flex items-center justify-between ${
              hvacState?.exhaust_fans_active
                ? 'bg-cyan-950 border-cyan-800 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <span>Smoke Exhaust Fans</span>
            <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-950">
              {hvacState?.exhaust_fans_active ? 'ACTIVE' : 'OFF'}
            </span>
          </button>

          <button
            onClick={() => onToggleFireDoors(!(hvacState?.fire_doors_sealed ?? false))}
            className={`w-full text-left p-2 rounded-lg border transition font-medium flex items-center justify-between ${
              hvacState?.fire_doors_sealed
                ? 'bg-amber-950 border-amber-800 text-amber-200'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <span>Fire Doors</span>
            <span className="font-mono font-bold text-[10px] px-1.5 py-0.5 rounded bg-slate-950">
              {hvacState?.fire_doors_sealed ? 'SEALED' : 'OPEN'}
            </span>
          </button>
        </div>
      </div>
    </aside>
  );
};
