import React, { useState } from 'react';
import { AISituationAnalysis } from '../../types/ai';
import { Brain, CheckSquare, Square, Megaphone, Lightbulb } from 'lucide-react';

interface AIRecommendationPanelProps {
  aiAnalysis: AISituationAnalysis | null;
  onDispatchBroadcast: (msg?: string) => void;
}

export const AIRecommendationPanel: React.FC<AIRecommendationPanelProps> = ({
  aiAnalysis,
  onDispatchBroadcast,
}) => {
  const [completedDirectives, setCompletedDirectives] = useState<Set<string>>(new Set());

  if (!aiAnalysis) return null;

  const toggleDirective = (id: string) => {
    setCompletedDirectives((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isCritical = aiAnalysis.threat_level === 'CRITICAL';
  const isHigh = aiAnalysis.threat_level === 'HIGH';

  let levelBg = 'bg-slate-900 border-slate-800 text-slate-200';
  let badgeColor = 'bg-emerald-950 text-emerald-400 border-emerald-800';

  if (isCritical) {
    levelBg = 'bg-red-950/60 border-red-800 text-red-200';
    badgeColor = 'bg-red-950 text-red-400 border-red-800 font-extrabold animate-pulse';
  } else if (isHigh) {
    levelBg = 'bg-amber-950/50 border-amber-800 text-amber-200';
    badgeColor = 'bg-amber-950 text-amber-400 border-amber-800 font-bold';
  }

  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 space-y-3 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
          <Brain className="w-4 h-4 text-purple-400" /> AI Situation Analysis & Directives
        </h3>
        <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${badgeColor}`}>
          THREAT: {aiAnalysis.threat_level}
        </span>
      </div>

      {/* Threat Level Meter */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] text-slate-300 font-medium">
          <span>AI Threat Index</span>
          <span className="font-mono font-bold text-purple-400">
            {aiAnalysis.threat_score_pct}%
          </span>
        </div>
        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full transition-all duration-300 ${
              isCritical
                ? 'bg-red-500'
                : isHigh
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
            style={{ width: `${aiAnalysis.threat_score_pct}%` }}
          />
        </div>
      </div>

      {/* Situation Summary Box */}
      <div className={`p-2.5 rounded-md border text-[11px] leading-relaxed space-y-1 ${levelBg}`}>
        <span className="font-bold uppercase tracking-wide text-[10px] text-slate-400 block flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-yellow-400" /> Executive Intelligence Summary
        </span>
        <p className="text-slate-200">{aiAnalysis.situation_summary}</p>
      </div>

      {/* Tactical Commander Directives Checklist */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Commander Tactical Checklist ({aiAnalysis.directives.length})
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            {completedDirectives.size}/{aiAnalysis.directives.length} Done
          </span>
        </div>

        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
          {aiAnalysis.directives.length === 0 ? (
            <p className="text-slate-500 italic text-[11px] py-1">No active tactical directives.</p>
          ) : (
            aiAnalysis.directives.map((dir) => {
              const isChecked = completedDirectives.has(dir.id);
              let pColor = 'border-slate-800 text-slate-300';
              if (dir.priority === 'CRITICAL') pColor = 'border-red-800 bg-red-950/30 text-red-200';
              if (dir.priority === 'HIGH') pColor = 'border-amber-800 bg-amber-950/30 text-amber-200';

              return (
                <div
                  key={dir.id}
                  onClick={() => toggleDirective(dir.id)}
                  className={`p-2 rounded border cursor-pointer transition flex items-start space-x-2 text-[11px] ${
                    isChecked ? 'bg-slate-900/60 opacity-60 line-through' : pColor
                  }`}
                >
                  {isChecked ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="font-bold text-slate-100">{dir.title}</span>
                      <span className="text-[9px] font-mono font-bold px-1.5 rounded bg-slate-900 border border-slate-800">
                        {dir.priority}
                      </span>
                    </div>
                    <p className="text-slate-400 text-[10px] leading-snug">{dir.description}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quick Public Broadcast Trigger Button */}
      <button
        onClick={() => onDispatchBroadcast(aiAnalysis.public_broadcast.message)}
        className="w-full py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-bold rounded-md transition shadow-md flex items-center justify-center space-x-2 text-xs"
      >
        <Megaphone className="w-4 h-4 text-white" />
        <span>Dispatch Campus PA Broadcast Alert</span>
      </button>
    </div>
  );
};
