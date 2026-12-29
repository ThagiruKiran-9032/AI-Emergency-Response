import React from 'react';
import { EmergencyAlert } from '../../types/ai';
import { Radio, DoorOpen, Megaphone } from 'lucide-react';

interface EmergencyAlertBannerProps {
  alert: EmergencyAlert | null;
  onDispatchBroadcast: () => void;
}

export const EmergencyAlertBanner: React.FC<EmergencyAlertBannerProps> = ({
  alert,
  onDispatchBroadcast,
}) => {
  // Only display banner when alert is explicitly active AND threat level is elevated
  if (!alert || !alert.is_active || alert.threat_level === 'LOW') return null;

  const isCritical = alert.threat_level === 'CRITICAL';
  const isHigh = alert.threat_level === 'HIGH';

  let bannerBg = 'bg-amber-950/90 border-amber-800/80 text-amber-200';
  let badgeBg = 'bg-amber-900 text-amber-200 border-amber-700';

  if (isCritical) {
    bannerBg = 'bg-red-950/95 border-red-800 text-red-100 shadow-lg shadow-red-950/50 animate-pulse';
    badgeBg = 'bg-red-900 text-red-100 border-red-700 font-extrabold';
  } else if (isHigh) {
    bannerBg = 'bg-orange-950/90 border-orange-800 text-orange-100';
    badgeBg = 'bg-orange-900 text-orange-100 border-orange-700';
  }

  return (
    <div className={`w-full border-b px-5 py-2 flex items-center justify-between z-30 text-xs ${bannerBg}`}>
      <div className="flex items-center space-x-3 flex-1 mr-4">
        <div className="flex items-center space-x-2 shrink-0">
          <Radio className="w-4 h-4 text-white animate-ping" />
          <span className={`px-2.5 py-0.5 text-[10px] uppercase tracking-wider rounded-md border font-mono ${badgeBg}`}>
            {alert.threat_level} EMERGENCY ALERT
          </span>
        </div>

        <p className="font-medium text-slate-100 leading-snug line-clamp-1">
          {alert.message}
        </p>
      </div>

      <div className="flex items-center space-x-3 shrink-0">
        {alert.recommended_exit_name && (
          <div className="flex items-center space-x-1.5 bg-slate-900/80 border border-slate-700 px-2.5 py-1 rounded text-emerald-300 font-mono text-[11px]">
            <DoorOpen className="w-3.5 h-3.5 text-emerald-400" />
            <span>Evacuate via: {alert.recommended_exit_name}</span>
          </div>
        )}

        <button
          onClick={onDispatchBroadcast}
          className="flex items-center space-x-1.5 px-3 py-1 bg-white hover:bg-slate-100 text-slate-950 font-bold rounded shadow transition text-xs"
        >
          <Megaphone className="w-3.5 h-3.5 text-red-600" />
          <span>Broadcast PA Alert</span>
        </button>
      </div>
    </div>
  );
};
