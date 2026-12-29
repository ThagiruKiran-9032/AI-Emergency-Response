import React, { useEffect, useState } from 'react';
import { DispatchSummary } from '../../types/dispatch';
import { fetchDispatchSummary, completeResponderTask, triggerExternalWebhook } from '../../services/dispatchApi';
import { ShieldAlert, Navigation, Users, CheckSquare, Square, Send, RefreshCw, Lock, Bell, Smartphone, Monitor, MapPin, AlertOctagon, CheckCircle2 } from 'lucide-react';

export const ResponderMobileView: React.FC = () => {
  const [summary, setSummary] = useState<DispatchSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  const loadSummary = async () => {
    try {
      const data = await fetchDispatchSummary();
      setSummary(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
    const interval = setInterval(loadSummary, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleCompleteTask = async (taskId: string) => {
    try {
      const updated = await completeResponderTask(taskId);
      setSummary(updated);
    } catch (e) {
      console.error(e);
    }
  };

  const handleManualWebhook = async (webhookType: string) => {
    try {
      await triggerExternalWebhook(webhookType);
      loadSummary();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center space-y-3 text-slate-200">
        <RefreshCw className="w-8 h-8 text-red-500 animate-spin" />
        <p className="text-xs font-mono tracking-wider">Connecting to On-Scene Dispatch Server...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-slate-950 flex flex-col overflow-hidden text-slate-200 select-none">
      {/* Sub-Header Control Bar */}
      <div className="bg-slate-900 border-b border-slate-800 px-5 py-2 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center space-x-2.5">
          <div className="p-1 bg-red-950 border border-red-800 rounded-lg">
            <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xs font-bold text-white tracking-wide uppercase font-mono">
                RESPONDER DISPATCH HUD
              </h2>
              <span className="px-1.5 py-0.2 text-[9px] font-extrabold bg-red-900 text-white rounded border border-red-700">
                {summary?.threat_level || 'ACTIVE'}
              </span>
            </div>
          </div>
        </div>

        {/* View Mode Switcher Toggle */}
        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 space-x-1">
          <button
            onClick={() => setViewMode('desktop')}
            className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium rounded transition ${
              viewMode === 'desktop'
                ? 'bg-red-600 text-white shadow font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Full Tactical Dashboard</span>
          </button>
          <button
            onClick={() => setViewMode('mobile')}
            className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium rounded transition ${
              viewMode === 'mobile'
                ? 'bg-red-600 text-white shadow font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile Device View</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Body */}
      {viewMode === 'desktop' ? (
        /* FULL TACTICAL DASHBOARD VIEW (Desktop Optimized) */
        <div className="flex-1 grid grid-cols-12 gap-4 p-4 overflow-hidden bg-slate-950">
          {/* Left Column: Trapped Occupant Locator & Entry Routes (8 Cols) */}
          <div className="col-span-8 flex flex-col space-y-3 overflow-hidden">
            {/* Header Stat Strip */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-900/90 border border-red-900/60 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Trapped Locations
                  </span>
                  <span className="text-lg font-extrabold text-red-400 font-mono">
                    {summary?.trapped_locators.length || 0} Rooms
                  </span>
                </div>
                <AlertOctagon className="w-7 h-7 text-red-500 opacity-80" />
              </div>

              <div className="bg-slate-900/90 border border-purple-900/60 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Vulnerable Groups
                  </span>
                  <span className="text-lg font-extrabold text-purple-400 font-mono">
                    {summary?.trapped_locators.reduce((acc, l) => acc + l.vulnerable_count, 0) || 0} Occupants
                  </span>
                </div>
                <Users className="w-7 h-7 text-purple-500 opacity-80" />
              </div>

              <div className="bg-slate-900/90 border border-emerald-900/60 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Directives Completed
                  </span>
                  <span className="text-lg font-extrabold text-emerald-400 font-mono">
                    {summary?.active_responder_tasks.filter((t) => t.is_completed).length || 0} / {summary?.active_responder_tasks.length || 0}
                  </span>
                </div>
                <CheckCircle2 className="w-7 h-7 text-emerald-500 opacity-80" />
              </div>
            </div>

            {/* Trapped Occupants Locator Cards Grid */}
            <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex flex-col overflow-hidden">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-400" /> Trapped Occupant Locator & Entry Routes
              </h3>

              <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                {summary?.trapped_locators.length === 0 ? (
                  <div className="w-full h-40 bg-slate-950/80 border border-slate-800 rounded-xl flex flex-col items-center justify-center text-slate-400 space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                    <p className="text-xs font-medium">All clear! No trapped occupant clusters detected.</p>
                  </div>
                ) : (
                  summary?.trapped_locators.map((loc) => (
                    <div
                      key={loc.id}
                      className="p-3 bg-red-950/30 border border-red-900/80 rounded-xl hover:border-red-700 transition space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                          <h4 className="font-bold text-xs text-slate-100">{loc.room_name}</h4>
                          <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-slate-950 text-slate-300 rounded border border-slate-800">
                            {loc.block_id.toUpperCase()}
                          </span>
                        </div>

                        <span className="px-2 py-0.5 text-[11px] font-extrabold font-mono bg-red-900 text-red-100 rounded-md border border-red-700">
                          {loc.occupant_count} TRAPPED OCCUPANTS
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-950/70 p-2 rounded-lg border border-slate-800/80">
                        <div>
                          <span className="text-slate-400 block text-[10px]">Vulnerable Demographics:</span>
                          <span className="font-semibold text-purple-300">
                            {loc.vulnerable_count} Mobility-Impaired / Elderly
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">Recommended Tactical Entry:</span>
                          <span className="font-semibold text-emerald-400 flex items-center gap-1">
                            <Navigation className="w-3 h-3 text-emerald-400 shrink-0" />
                            {loc.recommended_entry_point}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Tactical Tasks & Webhooks (4 Cols) */}
          <div className="col-span-4 flex flex-col space-y-3 overflow-hidden">
            {/* Tactical Commander Task Queue */}
            <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 flex flex-col overflow-hidden">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-cyan-400" /> On-Scene Rescue Directives
              </h3>

              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {summary?.active_responder_tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleCompleteTask(task.id)}
                    className={`p-2.5 rounded-xl border cursor-pointer transition flex items-start space-x-2.5 ${
                      task.is_completed
                        ? 'bg-slate-950/60 opacity-60 line-through border-slate-800'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {task.is_completed ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-200">{task.title}</span>
                        <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                          {task.priority}
                        </span>
                      </div>
                      <span className="text-[10.5px] text-slate-400 block mt-0.5">{task.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* External Webhook Gateway */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Send className="w-4 h-4 text-emerald-400" /> External Emergency Webhook Hub
              </h3>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleManualWebhook('911_DISPATCH')}
                  className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl font-bold text-xs text-red-300 flex items-center justify-center space-x-1.5 transition"
                >
                  <Bell className="w-3.5 h-3.5 text-red-400" />
                  <span>911 Dispatch</span>
                </button>

                <button
                  onClick={() => handleManualWebhook('BUILDING_AUTOMATION')}
                  className="p-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl font-bold text-xs text-amber-300 flex items-center justify-center space-x-1.5 transition"
                >
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Door Unlocks</span>
                </button>
              </div>

              {/* Webhooks Delivery Log */}
              <div className="space-y-1 max-h-24 overflow-y-auto text-[10px] font-mono">
                {summary?.webhooks_history.map((wb, idx) => (
                  <div key={idx} className="p-1.5 bg-slate-950 rounded-lg border border-slate-800/80 text-slate-300">
                    <span className="text-emerald-400 font-bold">[{wb.status}]</span> {wb.payload_summary}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SMARTPHONE PREVIEW DEVICE VIEW (Auto-scaled to fit height) */
        <div className="flex-1 p-3 overflow-hidden flex items-center justify-center bg-slate-950">
          <div className="w-[380px] h-full max-h-[580px] bg-slate-900 border-4 border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative select-none">
            {/* Smartphone Status Header */}
            <div className="bg-slate-950 px-4 py-1.5 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400 shrink-0">
              <span>9:41 AM</span>
              <div className="w-14 h-2.5 bg-slate-800 rounded-full mx-auto" />
              <span className="text-emerald-400 font-bold">5G • 98%</span>
            </div>

            {/* Smartphone App Title Bar */}
            <div className="bg-red-950/90 border-b border-red-800 px-3.5 py-2 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
                <div>
                  <h3 className="font-bold text-xs text-white">RESCUE TAC-HUD</h3>
                  <p className="text-[8.5px] text-red-200 uppercase font-mono">On-Scene Mobile Dispatcher</p>
                </div>
              </div>
              <span className="px-2 py-0.5 text-[9.5px] font-extrabold bg-red-900 text-white rounded border border-red-700">
                {summary?.threat_level || 'ACTIVE'}
              </span>
            </div>

            <div className="flex-1 p-3 space-y-2.5 overflow-y-auto text-xs">
              {/* Trapped Occupants */}
              <div className="space-y-1">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Users className="w-3 h-3 text-purple-400" /> Trapped Occupant Locator ({summary?.trapped_locators.length || 0})
                </span>

                {summary?.trapped_locators.map((loc) => (
                  <div key={loc.id} className="p-2 bg-red-950/40 border border-red-800/80 rounded-lg space-y-1 text-[10.5px]">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-100">{loc.room_name}</span>
                      <span className="font-mono text-[9px] font-bold px-1.5 rounded bg-red-900 text-red-200">
                        {loc.occupant_count} TRAPPED
                      </span>
                    </div>
                    <p className="text-slate-400 text-[9.5px]">
                      Vulnerable: {loc.vulnerable_count} Mobility-Impaired • Entry via {loc.recommended_entry_point}
                    </p>
                  </div>
                ))}
              </div>

              {/* Tasks */}
              <div className="space-y-1 pt-1">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-cyan-400" /> Tactical Directives
                </span>

                {summary?.active_responder_tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleCompleteTask(task.id)}
                    className={`p-2 rounded border cursor-pointer transition flex items-start space-x-2 text-[10.5px] ${
                      task.is_completed ? 'bg-slate-950/60 opacity-60 line-through border-slate-800' : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    {task.is_completed ? <CheckSquare className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" /> : <Square className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />}
                    <div>
                      <span className="font-bold text-slate-200 block">{task.title}</span>
                      <span className="text-[9.5px] text-slate-400 block">{task.description}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
