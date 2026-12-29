import React, { useEffect, useState } from 'react';
import { CVFeedFrame } from '../../types/report';
import { fetchCVFeeds } from '../../services/reportApi';
import { Video, RefreshCw } from 'lucide-react';

export const CVFeedsView: React.FC = () => {
  const [feeds, setFeeds] = useState<CVFeedFrame[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadFeeds = async () => {
    try {
      const data = await fetchCVFeeds();
      setFeeds(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeeds();
    const interval = setInterval(loadFeeds, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full h-full bg-slate-950 p-6 overflow-y-auto space-y-6 text-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Video className="w-6 h-6 text-cyan-400" /> Simulated Computer Vision Feed Stream
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time AI camera detection analyzing thermal plumes, smoke opacity %, fire ignition, and evacuee headcounts.
          </p>
        </div>
        <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-mono text-cyan-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>3 CAMERAS ONLINE</span>
        </div>
      </div>

      {loading ? (
        <div className="p-8 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-center space-x-3 text-slate-300">
          <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin" />
          <span>Connecting to Simulated CV Video Stream...</span>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {feeds.map((feed) => {
            const isAlert = feed.status === 'CRITICAL_ALERT';
            const isWarning = feed.status === 'WARNING';

            let statusBorder = 'border-slate-800';
            let statusBadge = 'bg-emerald-950 text-emerald-400 border-emerald-800';

            if (isAlert) {
              statusBorder = 'border-red-600 shadow-lg shadow-red-950/40';
              statusBadge = 'bg-red-950 text-red-400 border-red-800 font-extrabold animate-pulse';
            } else if (isWarning) {
              statusBorder = 'border-amber-600';
              statusBadge = 'bg-amber-950 text-amber-400 border-amber-800 font-bold';
            }

            return (
              <div
                key={feed.camera_id}
                className={`bg-slate-900 border ${statusBorder} rounded-xl overflow-hidden flex flex-col`}
              >
                {/* Camera Header */}
                <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Video className="w-4 h-4 text-cyan-400" />
                    <span className="font-bold text-xs text-slate-200">{feed.camera_id}</span>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-mono rounded border ${statusBadge}`}>
                    {feed.status}
                  </span>
                </div>

                {/* Simulated Camera Video Stream Screen */}
                <div className="relative w-full h-48 bg-slate-950 flex items-center justify-center overflow-hidden border-b border-slate-800">
                  <svg className="w-full h-full" viewBox="0 0 320 200">
                    {/* Simulated Room Interior Lines */}
                    <rect width="320" height="200" fill="#090d16" />
                    <line x1="0" y1="160" x2="320" y2="160" stroke="#1e293b" strokeWidth="1.5" />
                    <line x1="160" y1="160" x2="160" y2="200" stroke="#1e293b" strokeWidth="1.5" />

                    {/* Camera Feed Watermark overlay */}
                    <text x="12" y="24" fill="#334155" fontSize="10" fontFamily="monospace" fontWeight="bold">
                      LIVE REC • {feed.location_name}
                    </text>

                    {/* Bounding Boxes */}
                    {feed.bounding_boxes.map((box, idx) => {
                      const isFlame = box.label.includes('FIRE') || box.label.includes('GAS');
                      const boxColor = isFlame ? '#ef4444' : '#38bdf8';

                      return (
                        <g key={idx}>
                          <rect
                            x={box.x}
                            y={box.y}
                            width={box.width}
                            height={box.height}
                            fill={isFlame ? 'rgba(239, 68, 68, 0.25)' : 'rgba(56, 189, 248, 0.15)'}
                            stroke={boxColor}
                            strokeWidth={1.5}
                            rx={2}
                            className={isFlame ? 'animate-pulse' : ''}
                          />
                          <rect
                            x={box.x}
                            y={box.y - 14}
                            width={box.label.length * 5.5 + 10}
                            height={14}
                            fill="#0f172a"
                          />
                          <text
                            x={box.x + 4}
                            y={box.y - 3}
                            fill={boxColor}
                            fontSize="8"
                            fontFamily="monospace"
                            fontWeight="bold"
                          >
                            {box.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Detection Analytics Footer */}
                <div className="p-3 space-y-2 text-xs bg-slate-900">
                  <div className="flex justify-between text-slate-400">
                    <span className="text-[11px]">Location</span>
                    <span className="font-semibold text-slate-200 text-[11px] truncate max-w-[170px]">
                      {feed.location_name}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-center font-mono text-[10px]">
                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Fire Conf</span>
                      <span className={`font-bold ${feed.fire_confidence_pct > 50 ? 'text-red-400' : 'text-slate-300'}`}>
                        {feed.fire_confidence_pct}%
                      </span>
                    </div>

                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Smoke Opacity</span>
                      <span className={`font-bold ${feed.smoke_confidence_pct > 30 ? 'text-amber-400' : 'text-slate-300'}`}>
                        {feed.smoke_confidence_pct}%
                      </span>
                    </div>

                    <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                      <span className="text-slate-500 block">Occupants</span>
                      <span className="font-bold text-cyan-400">
                        {feed.detected_occupants_count}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
