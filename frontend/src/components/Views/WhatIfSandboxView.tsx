import React, { useState } from 'react';
import { WhatIfResult } from '../../types/report';
import { runWhatIfSandbox } from '../../services/reportApi';
import { Sparkles, Clock, AlertTriangle, ArrowRight, DoorOpen, Users, RefreshCw } from 'lucide-react';

export const WhatIfSandboxView: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<WhatIfResult | null>(null);
  const [activePreset, setActivePreset] = useState<string>('');

  const handleRunPreset = async (presetKey: string) => {
    try {
      setLoading(true);
      setActivePreset(presetKey);

      let payload = {
        scenario_name: 'Custom Experiment',
        block_exit_id: null as string | null,
        trigger_room_id: null as string | null,
        crowd_multiplier: 1.0,
      };

      if (presetKey === 'block_north') {
        payload.scenario_name = 'Block North Emergency Exit Gate';
        payload.block_exit_id = 'exit_north';
      } else if (presetKey === 'server_fire') {
        payload.scenario_name = 'Electrical Fire in Server Room B-102';
        payload.trigger_room_id = 'room_b102';
      } else if (presetKey === 'double_crowd') {
        payload.scenario_name = '2x Campus Crowd (700 Occupants)';
        payload.crowd_multiplier = 2.0;
      }

      const res = await runWhatIfSandbox(payload);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 p-6 overflow-y-auto space-y-6 text-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-400" /> What-If Scenario Sandbox Simulator
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Test hypothetical emergency bottlenecks, exit closures, and crowd surges without affecting live campus state.
          </p>
        </div>
        <span className="px-3 py-1 bg-purple-950 text-purple-400 border border-purple-800 rounded-full font-mono text-xs">
          Predictive Sandbox Engine
        </span>
      </div>

      {/* Preset Action Buttons */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => handleRunPreset('block_north')}
          className={`p-4 rounded-xl border text-left transition relative group ${
            activePreset === 'block_north'
              ? 'bg-purple-950/80 border-purple-600'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
              Exit Severance
            </span>
            <DoorOpen className="w-5 h-5 text-red-400" />
          </div>
          <h3 className="font-bold text-slate-100 mb-1">Block North Emergency Exit</h3>
          <p className="text-xs text-slate-400">
            Simulate structural collapse blocking Block A North Exit gate.
          </p>
        </button>

        <button
          onClick={() => handleRunPreset('server_fire')}
          className={`p-4 rounded-xl border text-left transition relative group ${
            activePreset === 'server_fire'
              ? 'bg-purple-950/80 border-purple-600'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
              Hazard Injection
            </span>
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <h3 className="font-bold text-slate-100 mb-1">Server Room B-102 Fire</h3>
          <p className="text-xs text-slate-400">
            Simulate electrical fire in Block B Admin hub.
          </p>
        </button>

        <button
          onClick={() => handleRunPreset('double_crowd')}
          className={`p-4 rounded-xl border text-left transition relative group ${
            activePreset === 'double_crowd'
              ? 'bg-purple-950/80 border-purple-600'
              : 'bg-slate-900 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
              Crowd Surge
            </span>
            <Users className="w-5 h-5 text-cyan-400" />
          </div>
          <h3 className="font-bold text-slate-100 mb-1">2x Crowd Surge (700 Occupants)</h3>
          <p className="text-xs text-slate-400">
            Simulate maximum auditorium capacity during graduation event.
          </p>
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center space-x-3 text-slate-300">
          <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
          <span>Computing Predictive Risk-Weighted Graph Pathfinding...</span>
        </div>
      )}

      {/* Sandbox Comparison Results */}
      {result && !loading && (
        <div className="space-y-4">
          <div className="bg-purple-950/40 border border-purple-800/80 p-4 rounded-xl flex items-start space-x-3">
            <Sparkles className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-xs uppercase font-bold text-purple-300 block">
                Sandbox Outcome Summary
              </span>
              <p className="text-sm text-slate-200 leading-relaxed font-medium">
                {result.summary}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* Evacuation Time Card */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" /> Evacuation Duration
              </span>
              <div className="flex items-baseline justify-between pt-2">
                <div>
                  <span className="text-xs text-slate-500 block">Baseline</span>
                  <span className="text-lg font-bold font-mono text-slate-300">
                    {result.baseline_evacuation_time_sec}s
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600" />
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Sandbox</span>
                  <span className="text-lg font-bold font-mono text-amber-400">
                    {result.scenario_evacuation_time_sec}s
                  </span>
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-red-400 font-bold">
                +{result.evacuation_delay_pct}% Delay
              </div>
            </div>

            {/* Trapped Count Card */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-red-400" /> Trapped Occupants
              </span>
              <div className="flex items-baseline justify-between pt-2">
                <div>
                  <span className="text-xs text-slate-500 block">Baseline</span>
                  <span className="text-lg font-bold font-mono text-slate-300">
                    {result.baseline_trapped_count}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-600" />
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Sandbox</span>
                  <span className="text-lg font-bold font-mono text-red-400">
                    {result.scenario_trapped_count}
                  </span>
                </div>
              </div>
              <div className="text-right text-[11px] font-mono text-red-400 font-bold">
                +{result.scenario_trapped_count - result.baseline_trapped_count} Occupants at Risk
              </div>
            </div>

            {/* Recommended Exit Shift Card */}
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <DoorOpen className="w-4 h-4 text-emerald-400" /> Safest Exit Re-route
              </span>
              <div className="space-y-1.5 pt-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Baseline Exit:</span>
                  <span className="font-bold text-slate-200">{result.baseline_safest_exit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Sandbox Exit:</span>
                  <span className="font-bold text-emerald-400">{result.scenario_safest_exit}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
