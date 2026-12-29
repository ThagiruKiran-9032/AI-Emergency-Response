import React from 'react';
import { HazardEvent } from '../../types/simulation';
import { ShieldAlert, AlertTriangle, Info, Flame, RotateCcw } from 'lucide-react';

interface EventLogPanelProps {
  events: HazardEvent[];
}

export const EventLogPanel: React.FC<EventLogPanelProps> = ({ events }) => {
  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 space-y-2 text-xs flex flex-col max-h-64 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Live Emergency Incident Timeline
        </h3>
        <span className="text-[10px] text-slate-500 font-mono">{events.length} Events</span>
      </div>

      <div className="overflow-y-auto space-y-2 pr-1 flex-1">
        {events.length === 0 ? (
          <p className="text-slate-500 italic text-[11px] py-2 text-center">No events recorded.</p>
        ) : (
          [...events].reverse().map((evt) => {
            let badgeColor = 'bg-slate-900 text-slate-400 border-slate-800';
            let IconComponent = Info;

            if (evt.severity === 'critical') {
              badgeColor = 'bg-red-950 text-red-400 border-red-800 animate-pulse';
              IconComponent = Flame;
            } else if (evt.severity === 'danger') {
              badgeColor = 'bg-orange-950 text-orange-400 border-orange-800';
              IconComponent = AlertTriangle;
            } else if (evt.severity === 'warning') {
              badgeColor = 'bg-amber-950 text-amber-400 border-amber-800';
              IconComponent = AlertTriangle;
            } else if (evt.event_type === 'RESET') {
              badgeColor = 'bg-blue-950 text-blue-400 border-blue-800';
              IconComponent = RotateCcw;
            }

            return (
              <div
                key={evt.id}
                className="bg-slate-900/90 border border-slate-800/80 p-2 rounded flex items-start space-x-2 text-[11px]"
              >
                <div className={`p-1 rounded border ${badgeColor} shrink-0 mt-0.5`}>
                  <IconComponent className="w-3 h-3" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-slate-400 mb-0.5">
                    <span className="font-bold text-slate-300 uppercase text-[10px]">
                      {evt.event_type}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      T+{evt.simulation_time_sec}s ({evt.timestamp})
                    </span>
                  </div>
                  <p className="text-slate-200 leading-snug">{evt.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
