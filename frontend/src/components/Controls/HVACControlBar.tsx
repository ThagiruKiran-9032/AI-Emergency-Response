import React from 'react';
import { HVACState } from '../../types/iot';
import { Wind, Fan, Lock } from 'lucide-react';

interface HVACControlBarProps {
  hvacState: HVACState | null;
  onToggleExhaustFans: (active: boolean) => void;
  onToggleFireDoors: (sealed: boolean) => void;
}

export const HVACControlBar: React.FC<HVACControlBarProps> = ({
  hvacState,
  onToggleExhaustFans,
  onToggleFireDoors,
}) => {
  if (!hvacState) return null;

  return (
    <div className="bg-slate-900 border-t border-slate-800 px-5 py-2 flex items-center justify-between z-20 text-xs select-none">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 text-cyan-400 font-bold uppercase tracking-wider text-[11px]">
          <Wind className="w-4 h-4" />
          <span>HVAC Environmental Mitigation</span>
        </div>

        <div className="h-4 w-px bg-slate-800" />

        {/* Smoke Exhaust Fans Toggle Button */}
        <button
          onClick={() => onToggleExhaustFans(!hvacState.exhaust_fans_active)}
          className={`flex items-center space-x-1.5 px-3 py-1 rounded-md font-medium transition ${
            hvacState.exhaust_fans_active
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-700 shadow-md shadow-cyan-950/40'
              : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
          }`}
        >
          <Fan className={`w-3.5 h-3.5 ${hvacState.exhaust_fans_active ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Smoke Exhaust Fans ({hvacState.exhaust_fans_active ? 'ACTIVE' : 'OFF'})</span>
        </button>

        {/* Seal Fire Doors Toggle Button */}
        <button
          onClick={() => onToggleFireDoors(!hvacState.fire_doors_sealed)}
          className={`flex items-center space-x-1.5 px-3 py-1 rounded-md font-medium transition ${
            hvacState.fire_doors_sealed
              ? 'bg-amber-950 text-amber-300 border border-amber-700'
              : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span>Fire Compartment Doors ({hvacState.fire_doors_sealed ? 'SEALED' : 'OPEN'})</span>
        </button>
      </div>

      {/* Mitigation Impact Status Badge */}
      <div>
        {hvacState.exhaust_fans_active && (
          <span className="px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-[10px] font-bold animate-pulse">
            💨 HIGH-POWERED SMOKE PURGE ACTIVE (-15% OPACITY / STEP)
          </span>
        )}
      </div>
    </div>
  );
};
