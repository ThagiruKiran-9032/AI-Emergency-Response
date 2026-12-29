import React from 'react';
import { History, Play, Pause, RotateCcw } from 'lucide-react';

interface IncidentReplayScrubberProps {
  maxStepSec: number;
  currentStepSec: number;
  isReplaying: boolean;
  onToggleReplay: () => void;
  onScrubStep: (stepSec: number) => void;
  onResetReplay: () => void;
}

export const IncidentReplayScrubber: React.FC<IncidentReplayScrubberProps> = ({
  maxStepSec,
  currentStepSec,
  isReplaying,
  onToggleReplay,
  onScrubStep,
  onResetReplay,
}) => {
  if (maxStepSec <= 0) return null;

  return (
    <div className="bg-slate-950 border-t border-slate-800 px-5 py-2 flex items-center space-x-4 z-20 text-xs">
      <div className="flex items-center space-x-1.5 text-purple-400 font-bold uppercase tracking-wider text-[11px] shrink-0">
        <History className="w-4 h-4" />
        <span>Incident Time Scrubber</span>
      </div>

      <button
        onClick={onToggleReplay}
        className={`p-1.5 rounded-lg border font-medium transition shrink-0 ${
          isReplaying
            ? 'bg-purple-950 text-purple-300 border-purple-700'
            : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
        }`}
      >
        {isReplaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
      </button>

      <button
        onClick={onResetReplay}
        title="Reset Replay to T+0s"
        className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>

      {/* Scrub Range Slider */}
      <div className="flex-1 flex items-center space-x-3">
        <input
          type="range"
          min={0}
          max={maxStepSec}
          step={5}
          value={currentStepSec}
          onChange={(e) => onScrubStep(Number(e.target.value))}
          className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
        />
        <span className="font-mono text-purple-400 font-bold text-xs shrink-0 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
          T+{currentStepSec}s
        </span>
      </div>
    </div>
  );
};
