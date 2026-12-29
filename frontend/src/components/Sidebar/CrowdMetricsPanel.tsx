import React from 'react';
import { CrowdState } from '../../types/crowd';
import { Users, UserCheck, AlertTriangle, ShieldAlert, HeartHandshake, AlertCircle } from 'lucide-react';

interface CrowdMetricsPanelProps {
  crowdState: CrowdState | null;
}

export const CrowdMetricsPanel: React.FC<CrowdMetricsPanelProps> = ({ crowdState }) => {
  const summary = crowdState?.summary;
  const bottlenecks = crowdState?.bottlenecks || [];

  if (!summary) return null;

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-blue-400" /> Live Evacuation Analytics
        </h3>
        <span className="font-mono text-[10px] text-blue-400 font-semibold">
          {summary.total_occupants} Occupants
        </span>
      </div>

      {/* Evacuation Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-slate-300 font-medium">
          <span>Evacuation Progress</span>
          <span className="font-mono font-bold text-emerald-400">
            {summary.evacuation_completion_pct}%
          </span>
        </div>
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 flex">
          <div
            className="bg-emerald-500 h-full transition-all duration-300"
            style={{ width: `${summary.evacuation_completion_pct}%` }}
          />
          {summary.trapped_count > 0 && (
            <div
              className="bg-red-500 h-full transition-all duration-300 animate-pulse"
              style={{ width: `${(summary.trapped_count / summary.total_occupants) * 100}%` }}
            />
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <div className="bg-slate-900 p-2 rounded flex items-center justify-between border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px]">Safe Outside</span>
            <span className="text-sm font-bold text-emerald-400">
              {summary.safe_outside_count}
            </span>
          </div>
          <UserCheck className="w-4 h-4 text-emerald-400" />
        </div>

        <div className="bg-slate-900 p-2 rounded flex items-center justify-between border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px]">Trapped / At Risk</span>
            <span className={`text-sm font-bold ${summary.trapped_count > 0 ? 'text-red-400' : 'text-slate-200'}`}>
              {summary.trapped_count}
            </span>
          </div>
          <ShieldAlert className={`w-4 h-4 ${summary.trapped_count > 0 ? 'text-red-400' : 'text-slate-500'}`} />
        </div>

        <div className="bg-slate-900 p-2 rounded flex items-center justify-between border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px]">Vulnerable Group</span>
            <span className="text-sm font-bold text-purple-400">
              {summary.vulnerable_count}
            </span>
          </div>
          <HeartHandshake className="w-4 h-4 text-purple-400" />
        </div>

        <div className="bg-slate-900 p-2 rounded flex items-center justify-between border border-slate-800">
          <div>
            <span className="text-slate-500 block text-[10px]">Avg Panic Level</span>
            <span className={`text-sm font-bold ${summary.average_panic_pct > 30 ? 'text-amber-400' : 'text-slate-200'}`}>
              {summary.average_panic_pct}%
            </span>
          </div>
          <AlertCircle className={`w-4 h-4 ${summary.average_panic_pct > 30 ? 'text-amber-400' : 'text-slate-500'}`} />
        </div>
      </div>

      {/* Door Bottleneck Alerts List */}
      {bottlenecks.length > 0 && (
        <div className="space-y-1.5 pt-1 border-t border-slate-800">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" /> Congestion Bottlenecks ({bottlenecks.length})
          </span>
          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
            {bottlenecks.map((bn) => (
              <div
                key={bn.id}
                className="bg-amber-950/40 border border-amber-800/80 px-2 py-1 rounded flex items-center justify-between text-[11px]"
              >
                <span className="text-slate-200 font-medium">{bn.location_name}</span>
                <span className="font-bold text-amber-400">
                  {bn.occupants_waiting} waiting
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
