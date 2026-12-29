import React from 'react';
import {
  ShieldAlert, Server, LayoutDashboard, Sparkles, Video, FileText,
  Smartphone, BarChart3, Volume2, VolumeX, Mic, MicOff, FileUp, Lock, Compass
} from 'lucide-react';

export type ViewTab = 'landing' | 'facility' | 'blueprint' | 'map' | 'whatif' | 'cv' | 'report' | 'responder' | 'analytics';

interface NavbarProps {
  activeTab: ViewTab;
  buildingModelReady: boolean;
  isMuted: boolean;
  isVoiceMuted: boolean;
  backendHealthy: boolean;
  onTabChange: (tab: ViewTab) => void;
  onToggleAudioMute: () => void;
  onToggleVoiceMute: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  buildingModelReady,
  isMuted,
  isVoiceMuted,
  backendHealthy,
  onTabChange,
  onToggleAudioMute,
  onToggleVoiceMute,
}) => {
  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-5 flex items-center justify-between z-30 select-none">
      {/* Brand & Title (Navigates to Landing Page) */}
      <div
        onClick={() => onTabChange('landing')}
        className="flex items-center space-x-3 cursor-pointer group"
      >
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 via-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:scale-105 transition">
          <ShieldAlert className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-extrabold text-white text-base tracking-tight group-hover:text-amber-400 transition">
              AI Emergency Response & Simulation
            </h1>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold uppercase ${
                buildingModelReady
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-amber-950 text-amber-400 border border-amber-800 animate-pulse'
              }`}
            >
              {buildingModelReady ? 'Building Ready' : 'Setup Required'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono">
            Landing ➔ Facility Setup ➔ AI Building Graph ➔ Live Simulation
          </p>
        </div>
      </div>

      {/* Main Tab Navigation Buttons */}
      <div className="flex items-center space-x-1.5 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 shadow-inner">
        <button
          onClick={() => onTabChange('facility')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'facility'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Compass className="w-4 h-4 text-purple-400" />
          <span>Facility & Context</span>
        </button>

        <button
          onClick={() => onTabChange('blueprint')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'blueprint'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <FileUp className="w-4 h-4 text-blue-400" />
          <span>Blueprint / Geometry</span>
        </button>

        <button
          onClick={() => onTabChange('map')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition relative ${
            activeTab === 'map'
              ? 'bg-emerald-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          {!buildingModelReady && <Lock className="w-3 h-3 text-slate-500 mr-0.5" />}
          <LayoutDashboard className="w-4 h-4 text-emerald-400" />
          <span>Live Map</span>
        </button>

        <button
          onClick={() => onTabChange('whatif')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'whatif'
              ? 'bg-purple-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span>What-If</span>
        </button>

        <button
          onClick={() => onTabChange('cv')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'cv'
              ? 'bg-cyan-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          <Video className="w-4 h-4 text-cyan-400" />
          <span>CV Feeds</span>
        </button>

        <button
          onClick={() => onTabChange('report')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'report'
              ? 'bg-amber-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          <FileText className="w-4 h-4 text-amber-400" />
          <span>Report</span>
        </button>

        <button
          onClick={() => onTabChange('responder')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'responder'
              ? 'bg-red-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          <Smartphone className="w-4 h-4 text-red-400" />
          <span>TAC-HUD</span>
        </button>

        <button
          onClick={() => onTabChange('analytics')}
          className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'analytics'
              ? 'bg-blue-600 text-white shadow-lg'
              : buildingModelReady
              ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              : 'text-slate-600 cursor-not-allowed'
          }`}
        >
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <span>Analytics & 3D</span>
        </button>
      </div>

      {/* Audio Mute & Backend Status */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleVoiceMute}
          title={isVoiceMuted ? 'Unmute AI Voice Broadcast' : 'Mute AI Voice Broadcast'}
          className={`p-2 rounded-lg border transition ${
            isVoiceMuted
              ? 'bg-slate-800 border-slate-700 text-slate-500'
              : 'bg-purple-950 border-purple-800 text-purple-300 shadow-md'
          }`}
        >
          {isVoiceMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-purple-400" />}
        </button>

        <button
          onClick={onToggleAudioMute}
          title={isMuted ? 'Unmute Alarm Siren' : 'Mute Alarm Siren'}
          className={`p-2 rounded-lg border transition ${
            isMuted
              ? 'bg-slate-800 border-slate-700 text-slate-500'
              : 'bg-red-950 border-red-800 text-red-300 shadow-md animate-pulse'
          }`}
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-red-400" />}
        </button>

        <div className="h-6 w-px bg-slate-800 mx-1" />

        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold ${
            backendHealthy
              ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-400'
              : 'bg-red-950/60 border-red-800/80 text-red-400'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span className="w-2 h-2 rounded-full bg-current animate-ping" />
          <span>{backendHealthy ? 'ONLINE' : 'OFFLINE'}</span>
        </div>
      </div>
    </header>
  );
};
