import React, { useState, useRef } from 'react';
import { CampusMap, Block, Room, Exit, GraphNode } from '../../types/map';
import { SimulationState } from '../../types/simulation';
import { CrowdState } from '../../types/crowd';
import { RoutingResponse, EvacuationPath } from '../../types/routing';
import { IoTSensor } from '../../types/iot';
import { DronePatrol } from '../../types/drone';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface MapViewerProps {
  mapData: CampusMap;
  simulationState: SimulationState | null;
  crowdState: CrowdState | null;
  routingData: RoutingResponse | null;
  sensors: IoTSensor[];
  drones?: DronePatrol[];
  selectedBlock: Block | null;
  selectedRoom: Room | null;
  selectedNode: GraphNode | null;
  selectedExit: Exit | null;
  showGraphMesh: boolean;
  showRoomLabels: boolean;
  showExits: boolean;
  showAgents: boolean;
  showCrowdHeatmap: boolean;
  showRoutes: boolean;
  showAlternateRoute: boolean;
  showIoTSensors: boolean;
  onSelectBlock: (block: Block | null) => void;
  onSelectRoom: (room: Room | null) => void;
  onSelectNode: (node: GraphNode | null) => void;
  onSelectExit: (exit: Exit | null) => void;
}

export const MapViewer: React.FC<MapViewerProps> = ({
  mapData,
  simulationState,
  crowdState,
  routingData,
  sensors,
  drones = [],
  selectedBlock,
  selectedRoom,
  selectedNode,
  selectedExit,
  showGraphMesh,
  showRoomLabels,
  showExits,
  showAgents,
  showCrowdHeatmap,
  showRoutes,
  showAlternateRoute,
  showIoTSensors,
  onSelectBlock,
  onSelectRoom,
  onSelectNode,
  onSelectExit,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev * 1.2, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev / 1.2, 0.6));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof SVGElement && e.target.tagName === 'svg') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  // Map node fast lookup
  const nodeMap = new Map<string, GraphNode>();
  mapData.nodes.forEach((n) => nodeMap.set(n.id, n));

  const roomStates = simulationState?.room_states || {};
  const roomDensities = crowdState?.room_densities || {};
  const agents = crowdState?.agents || [];
  const bottlenecks = crowdState?.bottlenecks || [];

  // Determine active evacuation paths to render
  const primaryPaths = routingData?.primary_paths || [];
  const alternatePaths = routingData?.alternate_paths || [];

  let pathsToRender: EvacuationPath[] = [];
  if (selectedRoom) {
    const selPath = (showAlternateRoute ? alternatePaths : primaryPaths).find(
      (p) => p.room_id === selectedRoom.id
    );
    if (selPath) pathsToRender = [selPath];
  } else if (showRoutes) {
    pathsToRender = showAlternateRoute ? alternatePaths : primaryPaths;
  }

  return (
    <div className="relative w-full h-full bg-slate-950 overflow-hidden flex flex-col select-none">
      {/* Viewport Control Bar */}
      <div className="absolute top-4 left-4 z-20 flex items-center space-x-2 bg-slate-900/90 backdrop-blur border border-slate-800 p-1.5 rounded-lg shadow-xl">
        <button
          onClick={handleZoomIn}
          title="Zoom In"
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Zoom Out"
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetZoom}
          title="Reset View"
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded transition"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="h-4 w-px bg-slate-800 mx-1" />

        <span className="text-xs font-mono text-slate-400 px-2">
          {Math.round(zoom * 100)}%
        </span>
      </div>

      {/* SVG Canvas Map Area */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center relative overflow-hidden p-2"
      >
        <svg
          width={mapData.width}
          height={mapData.height}
          viewBox={`0 0 ${mapData.width} ${mapData.height}`}
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
          }}
          className="bg-slate-900 border border-slate-800/80 rounded-xl shadow-2xl"
        >
          {/* Background Grid Pattern & Gradients */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" opacity="0.6" />
            </pattern>

            <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#f97316" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.1" />
            </radialGradient>

            <radialGradient id="gasGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#9333ea" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#581c87" stopOpacity="0.1" />
            </radialGradient>

            <radialGradient id="chemGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#0d9488" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#115e59" stopOpacity="0.1" />
            </radialGradient>

            <radialGradient id="floodGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#075985" stopOpacity="0.1" />
            </radialGradient>

            <radialGradient id="smokeGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#334155" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.4" />
            </radialGradient>

            <radialGradient id="droneBeam" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />

          {/* 1. Render Building Blocks */}
          {mapData.blocks.map((block) => {
            const isSelected = selectedBlock?.id === block.id;
            return (
              <g key={block.id}>
                <rect
                  x={block.x}
                  y={block.y}
                  width={block.width}
                  height={block.height}
                  fill={block.color}
                  fillOpacity={isSelected ? 0.35 : 0.15}
                  stroke={isSelected ? '#38bdf8' : '#334155'}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  rx={8}
                  className="transition-all duration-200 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectBlock(block);
                  }}
                />
                {/* Block Header Badge */}
                <rect
                  x={block.x + 8}
                  y={block.y - 14}
                  width={block.code.length * 10 + 20}
                  height={20}
                  rx={4}
                  fill="#0f172a"
                  stroke={isSelected ? '#38bdf8' : '#475569'}
                  strokeWidth={1}
                />
                <text
                  x={block.x + 18}
                  y={block.y}
                  fill={isSelected ? '#38bdf8' : '#94a3b8'}
                  fontSize={11}
                  fontWeight="600"
                  fontFamily="sans-serif"
                >
                  {block.code}
                </text>
              </g>
            );
          })}

          {/* 2. Render Rooms */}
          {mapData.rooms.map((room) => {
            const isSelected = selectedRoom?.id === room.id;
            const isHovered = hoveredRoom?.id === room.id;
            const hState = roomStates[room.id];
            const dState = roomDensities[room.id];

            const isDanger = hState?.hazard_status === 'danger' || hState?.is_on_fire;
            const isWarning = hState?.hazard_status === 'warning';
            const isOnFire = hState?.is_on_fire;
            const hazardType = hState?.hazard_type;
            const tempC = hState ? Math.round(hState.temperature_c) : 22;
            const smokePct = hState ? Math.round(hState.smoke_density_pct) : 0;
            const density = dState ? dState.density_people_sqm : 0;

            let strokeColor = '#334155';
            let fillColor = room.color || '#1e293b';
            let fillOpacity = 0.5;

            if (isSelected) {
              strokeColor = '#60a5fa';
              fillOpacity = 0.9;
            } else if (isOnFire || (isDanger && hazardType === 'fire')) {
              strokeColor = '#ef4444';
              fillColor = 'url(#fireGlow)';
              fillOpacity = 0.95;
            } else if (isDanger && hazardType === 'gas') {
              strokeColor = '#a855f7';
              fillColor = 'url(#gasGlow)';
              fillOpacity = 0.9;
            } else if (isDanger && hazardType === 'chemical') {
              strokeColor = '#14b8a6';
              fillColor = 'url(#chemGlow)';
              fillOpacity = 0.9;
            } else if (isDanger && hazardType === 'flood') {
              strokeColor = '#0284c7';
              fillColor = 'url(#floodGlow)';
              fillOpacity = 0.9;
            } else if (isDanger) {
              strokeColor = '#f97316';
              fillColor = '#7f1d1d';
              fillOpacity = 0.85;
            } else if (isWarning) {
              strokeColor = '#f59e0b';
              fillColor = '#78350f';
              fillOpacity = 0.8;
            } else if (isHovered) {
              strokeColor = '#94a3b8';
              fillOpacity = 0.75;
            }

            let hazardIcon = null;
            if (hazardType === 'fire' || isOnFire) hazardIcon = '🔥';
            else if (hazardType === 'gas') hazardIcon = '☣️';
            else if (hazardType === 'chemical') hazardIcon = '🧪';
            else if (hazardType === 'earthquake') hazardIcon = '🌋';
            else if (hazardType === 'cyclone') hazardIcon = '🌀';
            else if (hazardType === 'flood') hazardIcon = '🌊';

            return (
              <g
                key={room.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoom(room);
                }}
                onMouseEnter={() => setHoveredRoom(room)}
                onMouseLeave={() => setHoveredRoom(null)}
                className="cursor-pointer group"
              >
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.width}
                  height={room.height}
                  fill={fillColor}
                  fillOpacity={fillOpacity}
                  stroke={strokeColor}
                  strokeWidth={isSelected ? 2.5 : isDanger ? 2 : 1.2}
                  rx={4}
                  className="transition-all duration-150"
                />

                {/* Crowd Density Overlay */}
                {showCrowdHeatmap && density > 0.3 && !isOnFire && (
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    fill={density > 1.2 ? '#f59e0b' : '#3b82f6'}
                    fillOpacity={Math.min(0.55, density / 2.0)}
                    rx={4}
                  />
                )}

                {/* Fire / Hazard Glow Effect */}
                {isDanger && (
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    fill={
                      hazardType === 'gas'
                        ? 'url(#gasGlow)'
                        : hazardType === 'chemical'
                        ? 'url(#chemGlow)'
                        : hazardType === 'flood'
                        ? 'url(#floodGlow)'
                        : 'url(#fireGlow)'
                    }
                    rx={4}
                    className="animate-pulse"
                  />
                )}

                {/* Smoke Overlay Effect */}
                {smokePct > 10 && !isOnFire && (
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    fill="url(#smokeGlow)"
                    fillOpacity={Math.min(0.8, smokePct / 100)}
                    rx={4}
                  />
                )}

                {/* Hazard Icon Badge in Room */}
                {hazardIcon && (
                  <text
                    x={room.x + 12}
                    y={room.y + 16}
                    fontSize={14}
                    className="pointer-events-none animate-bounce"
                  >
                    {hazardIcon}
                  </text>
                )}

                {/* Room Labels */}
                {showRoomLabels && (
                  <>
                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.height / 2 - 4}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize={11}
                      fontWeight="bold"
                      className="pointer-events-none"
                    >
                      {room.code}
                    </text>

                    <text
                      x={room.x + room.width / 2}
                      y={room.y + room.height / 2 + 10}
                      textAnchor="middle"
                      fill={tempC > 50 ? '#fca5a5' : '#94a3b8'}
                      fontSize={9}
                      fontWeight={tempC > 50 ? 'bold' : 'normal'}
                      className="pointer-events-none"
                    >
                      {tempC}°C • {dState ? dState.occupant_count : room.current_occupancy}/{room.capacity}
                    </text>
                  </>
                )}

                {/* Doors */}
                {room.doors.map((door) => (
                  <rect
                    key={door.id}
                    x={door.x - 5}
                    y={door.y - 2.5}
                    width={10}
                    height={5}
                    fill={isDanger ? '#f87171' : '#38bdf8'}
                    rx={1}
                  />
                ))}
              </g>
            );
          })}

          {/* 3. Render Emergency Exits */}
          {showExits &&
            mapData.exits.map((exit) => {
              const isSelected = selectedExit?.id === exit.id;
              const isBlocked = simulationState?.blocked_exit_ids.includes(exit.id) || exit.is_blocked;

              return (
                <g
                  key={exit.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectExit(exit);
                  }}
                  className="cursor-pointer"
                >
                  <circle
                    cx={exit.x}
                    cy={exit.y}
                    r={isSelected ? 16 : 12}
                    fill={isBlocked ? '#ef4444' : '#10b981'}
                    fillOpacity={0.25}
                    stroke={isBlocked ? '#ef4444' : '#10b981'}
                    strokeWidth={1.8}
                    className="animate-pulse"
                  />
                  <circle
                    cx={exit.x}
                    cy={exit.y}
                    r={8}
                    fill={isBlocked ? '#dc2626' : '#059669'}
                  />
                  <text
                    x={exit.x}
                    y={exit.y + 3}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize={9}
                    fontWeight="bold"
                  >
                    EXIT
                  </text>
                </g>
              );
            })}

          {/* 4. Render Graph Mesh Layer */}
          {showGraphMesh && (
            <g id="graph-mesh-layer">
              {mapData.edges.map((edge) => {
                const source = nodeMap.get(edge.from_node);
                const target = nodeMap.get(edge.to_node);
                if (!source || !target) return null;

                const isBlocked = simulationState?.blocked_edge_ids.includes(edge.id) || edge.is_blocked;

                return (
                  <line
                    key={edge.id}
                    x1={source.x}
                    y1={source.y}
                    x2={target.x}
                    y2={target.y}
                    stroke={isBlocked ? '#ef4444' : '#475569'}
                    strokeWidth={isBlocked ? 2 : 1}
                    strokeDasharray={isBlocked ? '4 3' : 'none'}
                    opacity={0.4}
                  />
                );
              })}

              {mapData.nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const isBlocked = simulationState?.blocked_node_ids.includes(node.id);

                let nodeColor = '#38bdf8';
                if (node.node_type === 'room') nodeColor = '#818cf8';
                if (node.node_type === 'exit') nodeColor = '#34d399';
                if (node.node_type === 'staircase') nodeColor = '#fbbf24';
                if (isBlocked) nodeColor = '#ef4444';

                return (
                  <g
                    key={node.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectNode(node);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 5 : 3.5}
                      fill={nodeColor}
                      stroke="#0f172a"
                      strokeWidth={1}
                    />
                  </g>
                );
              })}
            </g>
          )}

          {/* 5. Render Dynamic Evacuation Path Lines */}
          {pathsToRender.map((path) => {
            if (path.path_nodes.length < 2) return null;

            const isBlocked = path.is_blocked;
            const isSingleFocus = selectedRoom?.id === path.room_id;
            const routeColor = isBlocked
              ? '#ef4444'
              : path.route_type === 'alternate'
              ? '#06b6d4'
              : '#10b981';

            return (
              <g key={`path_${path.room_id}_${path.route_type}`}>
                {path.path_nodes.map((pt, idx) => {
                  if (idx === 0) return null;
                  const prevPt = path.path_nodes[idx - 1];

                  return (
                    <g key={`seg_${pt.node_id}_${idx}`}>
                      <line
                        x1={prevPt.x}
                        y1={prevPt.y}
                        x2={pt.x}
                        y2={pt.y}
                        stroke={routeColor}
                        strokeWidth={isSingleFocus ? 3.5 : 1.8}
                        strokeDasharray={isBlocked ? '5 3' : '6 4'}
                        opacity={isSingleFocus ? 0.95 : 0.45}
                      />
                      {isSingleFocus && (
                        <circle
                          cx={(prevPt.x + pt.x) / 2}
                          cy={(prevPt.y + pt.y) / 2}
                          r={2.5}
                          fill={routeColor}
                          className="animate-pulse"
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* 6. Render Live Campus IoT Sensors Layer */}
          {showIoTSensors &&
            sensors.map((sensor) => {
              const isCritical = sensor.status === 'CRITICAL';
              const isWarning = sensor.status === 'WARNING';

              let sensorColor = '#a855f7';
              if (sensor.sensor_type === 'THERMAL') sensorColor = '#ef4444';
              if (sensor.sensor_type === 'OPTICAL_SMOKE') sensorColor = '#f59e0b';
              if (sensor.sensor_type === 'TOXIC_GAS') sensorColor = '#d946ef';
              if (sensor.sensor_type === 'OCCUPANCY_RADAR') sensorColor = '#06b6d4';

              return (
                <g key={sensor.id} transform={`translate(${sensor.x + 25}, ${sensor.y - 15})`}>
                  {(isCritical || isWarning) && (
                    <circle
                      cx={0}
                      cy={0}
                      r={12}
                      fill={isCritical ? '#ef4444' : '#f59e0b'}
                      fillOpacity={0.35}
                      className="animate-ping"
                    />
                  )}

                  <polygon
                    points="0,-6 6,0 0,6 -6,0"
                    fill={sensorColor}
                    stroke="#0f172a"
                    strokeWidth={1}
                  />
                </g>
              );
            })}

          {/* 7. Render Autonomous Aerial Drone Reconnaissance Fleet Layer */}
          {drones.map((drone) => (
            <g key={drone.id} transform={`translate(${drone.x}, ${drone.y})`}>
              <circle
                cx={0}
                cy={0}
                r={35}
                fill="url(#droneBeam)"
                className="animate-pulse"
              />

              <circle cx={0} cy={0} r={8} fill="#0f172a" stroke="#ef4444" strokeWidth={1.5} />
              <line x1={-10} y1={-10} x2={10} y2={10} stroke="#ef4444" strokeWidth={1.5} />
              <line x1={-10} y1={10} x2={10} y2={-10} stroke="#ef4444" strokeWidth={1.5} />
              <circle cx={-10} cy={-10} r={3} fill="#ef4444" className="animate-spin" />
              <circle cx={10} cy={-10} r={3} fill="#ef4444" className="animate-spin" />
              <circle cx={-10} cy={10} r={3} fill="#ef4444" className="animate-spin" />
              <circle cx={10} cy={10} r={3} fill="#ef4444" className="animate-spin" />
            </g>
          ))}

          {/* 8. Render Individual Evacuee Agents */}
          {showAgents &&
            agents.map((agent) => {
              if (agent.is_safe) return null;

              let dotColor = '#38bdf8';
              if (agent.vulnerability === 'mobility_impaired' || agent.vulnerability === 'elderly') {
                dotColor = '#a855f7';
              }
              if (agent.state === 'panicked') dotColor = '#f59e0b';
              if (agent.is_trapped || agent.state === 'trapped') dotColor = '#ef4444';

              return (
                <g key={agent.id} className="transition-all duration-300">
                  {agent.is_trapped && (
                    <circle
                      cx={agent.x}
                      cy={agent.y}
                      r={6}
                      fill="#ef4444"
                      fillOpacity={0.4}
                      className="animate-ping"
                    />
                  )}
                  <circle
                    cx={agent.x}
                    cy={agent.y}
                    r={agent.vulnerability !== 'standard' ? 3 : 2}
                    fill={dotColor}
                    stroke="#0f172a"
                    strokeWidth={0.6}
                  />
                </g>
              );
            })}

          {/* 9. Render Door Bottleneck Badges */}
          {bottlenecks.map((bn) => (
            <g key={bn.id} transform={`translate(${bn.x - 18}, ${bn.y - 25})`}>
              <rect
                width={36}
                height={16}
                rx={4}
                fill="#78350f"
                stroke="#f59e0b"
                strokeWidth={1.2}
                className="animate-bounce"
              />
              <text x={18} y={11} textAnchor="middle" fill="#fef08a" fontSize={8.5} fontWeight="bold">
                ⚠️ {bn.occupants_waiting}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
