import React from 'react';
import { Cpu, Navigation, Users, Flame, Network, Tag, DoorOpen, Layers } from 'lucide-react';

interface MapLayerToolbarProps {
  showGraphMesh: boolean;
  showRoomLabels: boolean;
  showExits: boolean;
  showAgents: boolean;
  showCrowdHeatmap: boolean;
  showRoutes: boolean;
  showIoTSensors: boolean;
  onToggleGraphMesh: () => void;
  onToggleRoomLabels: () => void;
  onToggleExits: () => void;
  onToggleAgents: () => void;
  onToggleCrowdHeatmap: () => void;
  onToggleRoutes: () => void;
  onToggleIoTSensors: () => void;
}

export const MapLayerToolbar: React.FC<MapLayerToolbarProps> = ({
  showGraphMesh,
  showRoomLabels,
  showExits,
  showAgents,
  showCrowdHeatmap,
  showRoutes,
  showIoTSensors,
  onToggleGraphMesh,
  onToggleRoomLabels,
  onToggleExits,
  onToggleAgents,
  onToggleCrowdHeatmap,
  onToggleRoutes,
  onToggleIoTSensors,
}) => {
  return (
    <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-800 p-2 rounded-xl shadow-2xl text-xs select-none">
      <div className="flex items-center space-x-1 px-2 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-r border-slate-800 pr-2">
        <Layers className="w-3.5 h-3.5 text-blue-400" />
        <span>Map Layers:</span>
      </div>

      {/* Layer Toggles Group 1: Telemetry & Evacuation */}
      <div className="flex items-center space-x-1">
        <button
          onClick={onToggleIoTSensors}
          title="Toggle IoT Sensor Network Overlay"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showIoTSensors
              ? 'bg-purple-950 text-purple-300 border border-purple-800 shadow shadow-purple-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>IoT Sensors</span>
        </button>

        <button
          onClick={onToggleRoutes}
          title="Toggle Evacuation Routes Overlay"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showRoutes
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 shadow shadow-emerald-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Routes</span>
        </button>

        <button
          onClick={onToggleAgents}
          title="Toggle Evacuee Agents Layer"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showAgents
              ? 'bg-purple-950 text-purple-300 border border-purple-800 shadow shadow-purple-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Agents</span>
        </button>

        <button
          onClick={onToggleCrowdHeatmap}
          title="Toggle Crowd Density Heatmap"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showCrowdHeatmap
              ? 'bg-amber-950 text-amber-300 border border-amber-800 shadow shadow-amber-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Flame className="w-3.5 h-3.5 text-amber-400" />
          <span>Density</span>
        </button>
      </div>

      <div className="h-4 w-px bg-slate-800 mx-1" />

      {/* Layer Toggles Group 2: Topology & Graph */}
      <div className="flex items-center space-x-1">
        <button
          onClick={onToggleGraphMesh}
          title="Toggle Graph Mesh Overlay"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showGraphMesh
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800 shadow shadow-cyan-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Network className="w-3.5 h-3.5 text-cyan-400" />
          <span>Graph</span>
        </button>

        <button
          onClick={onToggleRoomLabels}
          title="Toggle Room Labels"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showRoomLabels
              ? 'bg-blue-950 text-blue-300 border border-blue-800 shadow shadow-blue-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <Tag className="w-3.5 h-3.5 text-blue-400" />
          <span>Labels</span>
        </button>

        <button
          onClick={onToggleExits}
          title="Toggle Emergency Exits Overlay"
          className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold rounded-lg transition ${
            showExits
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 shadow shadow-emerald-950/50'
              : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-900'
          }`}
        >
          <DoorOpen className="w-3.5 h-3.5 text-emerald-400" />
          <span>Exits</span>
        </button>
      </div>
    </div>
  );
};
