import React, { useEffect, useState, useRef } from 'react';
import { CampusMap, Block, Room, Exit, GraphNode } from './types/map';
import { SimulationState, HazardTriggerRequest } from './types/simulation';
import { CrowdState } from './types/crowd';
import { RoutingResponse } from './types/routing';
import { AISituationAnalysis } from './types/ai';
import { IoTSensor, HVACState } from './types/iot';
import { DronePatrol } from './types/drone';

import { fetchCampusMap, checkBackendHealth } from './services/api';
import {
  fetchSimulationState,
  triggerEmergencyHazard,
  stepSimulationClock,
  resetSimulationEnvironment,
} from './services/simulationApi';
import { fetchCrowdState, resetCrowdEnvironment } from './services/crowdApi';
import { fetchEvacuationPaths } from './services/routingApi';
import { fetchAISituationAnalysis, triggerPublicBroadcastAlert } from './services/aiApi';
import {
  fetchIoTSensors,
  fetchHVACState,
  updateHVACControls,
} from './services/iotApi';
import { fetchDroneFleetStatus } from './services/droneApi';
import { soundService } from './services/soundService';
import { voiceService } from './services/voiceService';

import { Navbar, ViewTab } from './components/Header/Navbar';
import { EmergencyAlertBanner } from './components/Alerts/EmergencyAlertBanner';
import { SimulationControlBar } from './components/Controls/SimulationControlBar';
import { MapViewer } from './components/Map/MapViewer';
import { MapLeftControlPanel } from './components/Sidebar/MapLeftControlPanel';
import { EmergencyIntelligencePanel } from './components/Sidebar/EmergencyIntelligencePanel';
import { LandingPageView } from './components/Views/LandingPageView';
import { FacilitySetupView } from './components/Views/FacilitySetupView';
import { BlueprintUploadView } from './components/Views/BlueprintUploadView';
import { WhatIfSandboxView } from './components/Views/WhatIfSandboxView';
import { CVFeedsView } from './components/Views/CVFeedsView';
import { IncidentReportView } from './components/Views/IncidentReportView';
import { ResponderMobileView } from './components/Views/ResponderMobileView';
import { AnalyticsView } from './components/Views/AnalyticsView';

import { AlertTriangle, RefreshCw, Lock } from 'lucide-react';

export const App: React.FC = () => {
  // Application starts on Landing Page by default
  const [activeTab, setActiveTab] = useState<ViewTab>('landing');
  const [buildingModelReady, setBuildingModelReady] = useState<boolean>(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  const [mapData, setMapData] = useState<CampusMap | null>(null);
  const [simulationState, setSimulationState] = useState<SimulationState | null>(null);
  const [crowdState, setCrowdState] = useState<CrowdState | null>(null);
  const [routingData, setRoutingData] = useState<RoutingResponse | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<AISituationAnalysis | null>(null);

  const [sensors, setSensors] = useState<IoTSensor[]>([]);
  const [drones, setDrones] = useState<DronePatrol[]>([]);
  const [hvacState, setHvacState] = useState<HVACState | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(soundService.getMuted());
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(voiceService.getMuted());

  const [zoom, setZoom] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [backendHealthy, setBackendHealthy] = useState<boolean>(false);

  // Auto-play timer
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  // Selection states
  const [selectedBlock, setSelectedBlock] = useState<Block | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedExit, setSelectedExit] = useState<Exit | null>(null);

  // Layer toggles
  const [showGraphMesh, setShowGraphMesh] = useState<boolean>(false);
  const [showRoomLabels, setShowRoomLabels] = useState<boolean>(true);
  const [showExits, setShowExits] = useState<boolean>(true);
  const [showAgents, setShowAgents] = useState<boolean>(true);
  const [showCrowdHeatmap, setShowCrowdHeatmap] = useState<boolean>(false);
  const [showRoutes, setShowRoutes] = useState<boolean>(false);
  const [showAlternateRoute, setShowAlternateRoute] = useState<boolean>(false);
  const [showIoTSensors, setShowIoTSensors] = useState<boolean>(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const health = await checkBackendHealth();
      setBackendHealthy(health.status === 'healthy');

      const data = await fetchCampusMap();
      setMapData(data);

      const simState = await fetchSimulationState();
      setSimulationState(simState);

      const cState = await fetchCrowdState();
      setCrowdState(cState);

      const rData = await fetchEvacuationPaths();
      setRoutingData(rData);

      const aiData = await fetchAISituationAnalysis();
      setAiAnalysis(aiData);

      const iotSensors = await fetchIoTSensors();
      setSensors(iotSensors);

      const droneFleet = await fetchDroneFleetStatus();
      setDrones(droneFleet.active_drones);

      const hvac = await fetchHVACState();
      setHvacState(hvac);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to simulation backend service.');
      setBackendHealthy(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTabChange = (tab: ViewTab) => {
    // Route Protection: lock simulation tabs until blueprint model is ready
    if (!buildingModelReady && tab !== 'landing' && tab !== 'blueprint') {
      setLockedToast('Locked: Please process and verify a building blueprint first.');
      setActiveTab('blueprint');
      setTimeout(() => setLockedToast(null), 3000);
      return;
    }
    setActiveTab(tab);
  };

  const handleBlueprintSimulationInitialized = async () => {
    await loadData();
    setBuildingModelReady(true);
    setActiveTab('map');
  };

  // Sync Siren Sound & AI Voice Commander Speech with Threat Level & Gas Leaks
  useEffect(() => {
    if (aiAnalysis && buildingModelReady) {
      const isEmergencyActive =
        aiAnalysis.threat_level === 'CRITICAL' ||
        aiAnalysis.threat_level === 'HIGH' ||
        aiAnalysis.threat_level === 'MODERATE' ||
        (aiAnalysis.public_broadcast?.is_active ?? false);

      if (isEmergencyActive) {
        soundService.playSiren();
        if (aiAnalysis.public_broadcast?.message) {
          voiceService.speakAlert(aiAnalysis.public_broadcast.message);
        }
      } else {
        soundService.stopSiren();
        voiceService.stopSpeech();
      }
    }
  }, [aiAnalysis, buildingModelReady]);

  // Auto-play timer effect
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(async () => {
        try {
          const updatedSimState = await stepSimulationClock(5);
          setSimulationState(updatedSimState);

          const updatedCrowdState = await fetchCrowdState();
          setCrowdState(updatedCrowdState);

          const updatedRoutingData = await fetchEvacuationPaths();
          setRoutingData(updatedRoutingData);

          const updatedAiData = await fetchAISituationAnalysis();
          setAiAnalysis(updatedAiData);

          const updatedSensors = await fetchIoTSensors();
          setSensors(updatedSensors);

          const droneFleet = await fetchDroneFleetStatus();
          setDrones(droneFleet.active_drones);
        } catch (e) {
          console.error('Auto-tick error:', e);
          setIsPlaying(false);
        }
      }, 1200);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying]);

  const handleTriggerHazard = async (req: HazardTriggerRequest) => {
    try {
      const updatedSimState = await triggerEmergencyHazard(req);
      setSimulationState(updatedSimState);

      const updatedCrowdState = await fetchCrowdState();
      setCrowdState(updatedCrowdState);

      const updatedRoutingData = await fetchEvacuationPaths();
      setRoutingData(updatedRoutingData);

      const updatedAiData = await fetchAISituationAnalysis();
      setAiAnalysis(updatedAiData);

      const updatedSensors = await fetchIoTSensors();
      setSensors(updatedSensors);

      const droneFleet = await fetchDroneFleetStatus();
      setDrones(droneFleet.active_drones);

      setIsPlaying(true); // Auto-start simulation on hazard trigger
    } catch (e: any) {
      console.error('Failed to trigger hazard:', e);
    }
  };

  const handleStep = async (deltaSec: number = 5) => {
    try {
      const updatedSimState = await stepSimulationClock(deltaSec);
      setSimulationState(updatedSimState);

      const updatedCrowdState = await fetchCrowdState();
      setCrowdState(updatedCrowdState);

      const updatedRoutingData = await fetchEvacuationPaths();
      setRoutingData(updatedRoutingData);

      const updatedAiData = await fetchAISituationAnalysis();
      setAiAnalysis(updatedAiData);

      const updatedSensors = await fetchIoTSensors();
      setSensors(updatedSensors);

      const droneFleet = await fetchDroneFleetStatus();
      setDrones(droneFleet.active_drones);
    } catch (e: any) {
      console.error('Failed to step simulation:', e);
    }
  };

  const handleReset = async () => {
    try {
      setIsPlaying(false);
      soundService.stopSiren();
      voiceService.stopSpeech();
      const updatedSimState = await resetSimulationEnvironment();
      setSimulationState(updatedSimState);

      const updatedCrowdState = await resetCrowdEnvironment();
      setCrowdState(updatedCrowdState);

      const updatedRoutingData = await fetchEvacuationPaths();
      setRoutingData(updatedRoutingData);

      const updatedAiData = await fetchAISituationAnalysis();
      setAiAnalysis(updatedAiData);

      const updatedSensors = await fetchIoTSensors();
      setSensors(updatedSensors);

      const droneFleet = await fetchDroneFleetStatus();
      setDrones(droneFleet.active_drones);
    } catch (e: any) {
      console.error('Failed to reset simulation:', e);
    }
  };

  const handleDispatchBroadcast = async (customMsg?: string) => {
    try {
      await triggerPublicBroadcastAlert(customMsg);
      const updatedAiData = await fetchAISituationAnalysis();
      setAiAnalysis(updatedAiData);
    } catch (e: any) {
      console.error('Failed to dispatch broadcast alert:', e);
    }
  };

  const handleToggleExhaustFans = async (active: boolean) => {
    try {
      const updatedHvac = await updateHVACControls({ exhaust_fans: active });
      setHvacState(updatedHvac);
      const updatedSimState = await fetchSimulationState();
      setSimulationState(updatedSimState);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleFireDoors = async (sealed: boolean) => {
    try {
      const updatedHvac = await updateHVACControls({ fire_doors: sealed });
      setHvacState(updatedHvac);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleAudioMute = () => {
    const muted = soundService.toggleMute();
    setIsMuted(muted);
  };

  const handleToggleVoiceMute = () => {
    const muted = voiceService.toggleMute();
    setIsVoiceMuted(muted);
  };

  const handleClearSelection = () => {
    setSelectedBlock(null);
    setSelectedRoom(null);
    setSelectedNode(null);
    setSelectedExit(null);
  };

  const handleSelectBlock = (block: Block | null) => {
    setSelectedBlock(block);
    setSelectedRoom(null);
    setSelectedNode(null);
    setSelectedExit(null);
  };

  const handleSelectRoom = (room: Room | null) => {
    setSelectedRoom(room);
    setSelectedNode(null);
    setSelectedExit(null);
    if (room && mapData) {
      const parentBlock = mapData.blocks.find((b) => b.id === room.block_id) || null;
      setSelectedBlock(parentBlock);
    }
  };

  const handleSelectNode = (node: GraphNode | null) => {
    setSelectedNode(node);
    setSelectedRoom(null);
    setSelectedExit(null);
  };

  const handleSelectExit = (exit: Exit | null) => {
    setSelectedExit(exit);
    setSelectedRoom(null);
    setSelectedNode(null);
  };

  if (loading) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 text-slate-200">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm font-medium tracking-wide">Initializing Full Enterprise Emergency Response Ecosystem...</p>
      </div>
    );
  }

  if (error || !mapData) {
    return (
      <div className="w-screen h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-950 border border-red-800 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6 text-red-400" />
        </div>
        <h2 className="text-lg font-bold text-slate-100">Unable to Connect to Backend API</h2>
        <p className="text-sm text-slate-400 max-w-md">{error}</p>
        <button
          onClick={loadData}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium text-xs tracking-wide transition shadow-lg"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-950 overflow-hidden font-sans">
      {/* 1. GLOBAL HEADER */}
      <Navbar
        activeTab={activeTab}
        buildingModelReady={buildingModelReady}
        isMuted={isMuted}
        isVoiceMuted={isVoiceMuted}
        backendHealthy={backendHealthy}
        onTabChange={handleTabChange}
        onToggleAudioMute={handleToggleAudioMute}
        onToggleVoiceMute={handleToggleVoiceMute}
      />

      {lockedToast && (
        <div className="bg-amber-950 border-b border-amber-800 px-5 py-2 text-amber-200 text-xs font-bold flex items-center justify-between z-30 animate-pulse">
          <div className="flex items-center space-x-2">
            <Lock className="w-4 h-4 text-amber-400" />
            <span>{lockedToast}</span>
          </div>
          <span className="text-[10px] text-amber-400">Step Required: Upload & Verify Blueprint</span>
        </div>
      )}

      {/* 2. EMERGENCY STATUS & BROADCAST BAR */}
      {buildingModelReady && (
        <EmergencyAlertBanner
          alert={aiAnalysis?.public_broadcast || null}
          onDispatchBroadcast={() => handleDispatchBroadcast()}
        />
      )}

      {/* 3. MAIN CONTENT LAYOUT */}
      <div className="flex-1 flex overflow-hidden relative">
        {activeTab === 'landing' && (
          <LandingPageView
            onGetStarted={() => setActiveTab('facility')}
            onExploreHowItWorks={() => setActiveTab('facility')}
          />
        )}

        {activeTab === 'facility' && (
          <FacilitySetupView
            onFacilityConfigured={() => {}}
            onProceedToBlueprint={() => setActiveTab('blueprint')}
          />
        )}

        {activeTab === 'blueprint' && (
          <BlueprintUploadView
            onSimulationInitialized={handleBlueprintSimulationInitialized}
            onBackToLanding={() => setActiveTab('landing')}
          />
        )}

        {/* 3-COLUMN EMERGENCY COMMAND CENTER INTERFACE */}
        {activeTab === 'map' && buildingModelReady && (
          <div className="flex-1 flex w-full h-full overflow-hidden">
            {/* LEFT CONTROL PANEL (260px) */}
            <MapLeftControlPanel
              zoom={zoom}
              mapData={mapData}
              simulationState={simulationState}
              hvacState={hvacState}
              showGraphMesh={showGraphMesh}
              showRoomLabels={showRoomLabels}
              showExits={showExits}
              showAgents={showAgents}
              showCrowdHeatmap={showCrowdHeatmap}
              showRoutes={showRoutes}
              showIoTSensors={showIoTSensors}
              onZoomIn={() => setZoom((z) => Math.min(z * 1.2, 3))}
              onZoomOut={() => setZoom((z) => Math.max(z / 1.2, 0.6))}
              onResetZoom={() => setZoom(1)}
              onToggleGraphMesh={() => setShowGraphMesh(!showGraphMesh)}
              onToggleRoomLabels={() => setShowRoomLabels(!showRoomLabels)}
              onToggleExits={() => setShowExits(!showExits)}
              onToggleAgents={() => setShowAgents(!showAgents)}
              onToggleCrowdHeatmap={() => setShowCrowdHeatmap(!showCrowdHeatmap)}
              onToggleRoutes={() => setShowRoutes(!showRoutes)}
              onToggleIoTSensors={() => setShowIoTSensors(!showIoTSensors)}
              onTriggerHazard={handleTriggerHazard}
              onToggleExhaustFans={handleToggleExhaustFans}
              onToggleFireDoors={handleToggleFireDoors}
            />

            {/* CENTER: LARGE LIVE MAP VIEWPORT */}
            <main className="flex-1 h-full relative bg-slate-950">
              <MapViewer
                mapData={mapData}
                simulationState={simulationState}
                crowdState={crowdState}
                routingData={routingData}
                sensors={sensors}
                drones={drones}
                selectedBlock={selectedBlock}
                selectedRoom={selectedRoom}
                selectedNode={selectedNode}
                selectedExit={selectedExit}
                showGraphMesh={showGraphMesh}
                showRoomLabels={showRoomLabels}
                showExits={showExits}
                showAgents={showAgents}
                showCrowdHeatmap={showCrowdHeatmap}
                showRoutes={showRoutes}
                showAlternateRoute={showAlternateRoute}
                showIoTSensors={showIoTSensors}
                onSelectBlock={handleSelectBlock}
                onSelectRoom={handleSelectRoom}
                onSelectNode={handleSelectNode}
                onSelectExit={handleSelectExit}
              />
            </main>

            {/* RIGHT INTELLIGENCE PANEL (320px) */}
            <EmergencyIntelligencePanel
              mapData={mapData}
              simulationState={simulationState}
              crowdState={crowdState}
              routingData={routingData}
              aiAnalysis={aiAnalysis}
              selectedBlock={selectedBlock}
              selectedRoom={selectedRoom}
              selectedNode={selectedNode}
              selectedExit={selectedExit}
              showAlternateRoute={showAlternateRoute}
              onClearSelection={handleClearSelection}
              onSelectRoom={handleSelectRoom}
              onToggleAlternateRoute={() => setShowAlternateRoute(!showAlternateRoute)}
              onDispatchBroadcast={handleDispatchBroadcast}
            />
          </div>
        )}

        {activeTab === 'whatif' && buildingModelReady && <WhatIfSandboxView />}
        {activeTab === 'cv' && buildingModelReady && <CVFeedsView />}
        {activeTab === 'report' && buildingModelReady && <IncidentReportView />}
        {activeTab === 'responder' && buildingModelReady && <ResponderMobileView />}
        {activeTab === 'analytics' && buildingModelReady && <AnalyticsView />}
      </div>

      {/* 4. BOTTOM SIMULATION CONTROL BAR */}
      {activeTab === 'map' && buildingModelReady && (
        <SimulationControlBar
          simulationState={simulationState}
          isPlaying={isPlaying}
          onTogglePlay={() => setIsPlaying(!isPlaying)}
          onStep={handleStep}
          onReset={handleReset}
        />
      )}
    </div>
  );
};

export default App;
