import React from 'react';
import { SimulationState } from '../../types/simulation';
import { Play, Pause, FastForward, RotateCcw, Clock, Zap } from 'lucide-react';

interface SimulationControlBarProps {
  simulationState: SimulationState | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: (deltaSec?: number) => void;
  onReset: () => void;
}

export const SimulationControlBar: React.FC<SimulationControlBarProps> = ({
  simulationState,
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
}) => {
  const simTimeSec = simulationState?.simulation_time_sec || 0;
  const minutes = Math.floor(simTimeSec / 60);
  const seconds = simTimeSec % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}s`;

  return (
    <div className="w-full bg-slate-900 border-t border-slate-800 px-6 py-2.5 flex items-center justify-between z-20 text-xs shadow-2xl select-none shrink-0">
      {/* Left: Simulation Time Clock */}
      <div className="flex items-center space-x-3 bg-slate-950 border border-slate-800 px-3.5 py-1.5 rounded-lg">
        <Clock className="w-4 h-4 text-cyan-400" />
        <span className="text-slate-400 font-mono text-[10px]">SIMULATION TIME:</span>
        <span className="text-sm font-bold font-mono text-cyan-400 tracking-wider">{formattedTime}</span>
      </div>

      {/* Center: Dedicated Simulation Controls */}
      <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-4 py-1.5 rounded-xl shadow-inner">
        <button
          onClick={onTogglePlay}
          className={`flex items-center space-x-1.5 px-4 py-1.5 rounded-lg font-bold text-xs transition ${
            isPlaying
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow shadow-amber-600/30'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow shadow-emerald-600/30'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isPlaying ? 'Pause Simulation' : 'Auto Play Simulation'}</span>
        </button>

        <button
          onClick={() => onStep(5)}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition font-semibold"
        >
          <FastForward className="w-4 h-4 text-cyan-400" />
          <span>Step +5s</span>
        </button>

        <button
          onClick={onReset}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-red-300 rounded-lg transition font-semibold"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Reset</span>
        </button>
      </div>

      {/* Right: Simulation Speed Indicator */}
      <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 px-3.5 py-1.5 rounded-lg text-slate-400 font-mono text-[11px]">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        <span>SIMULATION SPEED: <strong className="text-white">1.0x</strong></span>
      </div>
    </div>
  );
};
