import React, { useEffect, useState } from 'react';
import { IncidentReport } from '../../types/report';
import { generateIncidentReport } from '../../services/reportApi';
import { FileText, Printer, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

export const IncidentReportView: React.FC = () => {
  const [report, setReport] = useState<IncidentReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadReport = async () => {
    try {
      setLoading(true);
      const data = await generateIncidentReport();
      setReport(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="w-full h-full bg-slate-950 flex flex-col items-center justify-center space-y-3 text-slate-300">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        <p className="text-sm font-medium">Generating Comprehensive Post-Incident Analysis Report...</p>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="w-full h-full bg-slate-950 p-8 overflow-y-auto space-y-6 text-slate-200">
      {/* Header Actions */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-400" /> Post-Incident Emergency Report
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated intelligence document summarizing emergency timeline, peak environmental metrics, and AI directives.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={loadReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-lg text-xs font-medium transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Regenerate Report</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition shadow-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Export PDF</span>
          </button>
        </div>
      </div>

      {/* Formal Report Document Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 max-w-4xl mx-auto space-y-8 print:bg-white print:text-black print:p-0 print:border-none print:shadow-none">
        {/* Document Header */}
        <div className="border-b border-slate-800 pb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <ShieldAlert className="w-6 h-6 text-red-500" />
              <h1 className="text-xl font-extrabold tracking-tight text-white print:text-black">
                AI Emergency Response Platform
              </h1>
            </div>
            <h2 className="text-base font-bold text-slate-300 print:text-slate-800">
              {report.incident_title}
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-1">
              ID: {report.report_id} • Generated At: {report.generated_at}
            </p>
          </div>
          <div className="text-right">
            <span className="px-3 py-1 bg-red-950 text-red-400 border border-red-800 rounded-md font-mono text-xs font-bold uppercase inline-block">
              {report.peak_threat_level} THREAT
            </span>
            <span className="text-xs text-slate-400 block mt-1 font-mono">
              Emergency Type: {report.emergency_type}
            </span>
          </div>
        </div>

        {/* Executive Metrics Overview */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
            <span className="text-slate-500 text-xs block font-medium">Peak Temperature</span>
            <span className="text-xl font-bold font-mono text-red-400">
              {Math.round(report.peak_temperature_c)}°C
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
            <span className="text-slate-500 text-xs block font-medium">Evacuation Duration</span>
            <span className="text-xl font-bold font-mono text-cyan-400">
              {report.total_duration_sec}s
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
            <span className="text-slate-500 text-xs block font-medium">Total Occupants</span>
            <span className="text-xl font-bold font-mono text-slate-200">
              {report.total_occupants}
            </span>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center">
            <span className="text-slate-500 text-xs block font-medium">Evacuation Completion</span>
            <span className="text-xl font-bold font-mono text-emerald-400">
              {report.evacuation_completion_pct}%
            </span>
          </div>
        </div>

        {/* Evacuation Breakdown Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-1">
            Evacuation & Hazard Location Summary
          </h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Primary Hazard Location:</span>
                <span className="font-bold text-red-400">{report.primary_hazard_location}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Primary Exit Utilized:</span>
                <span className="font-bold text-emerald-400">{report.primary_exit_used}</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-slate-400">
                <span>Evacuated Occupants:</span>
                <span className="font-bold text-emerald-400">{report.evacuated_count}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Trapped / Isolated:</span>
                <span className="font-bold text-red-400">{report.trapped_count}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Logged Incident Timeline */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-1">
            Incident Event Timeline Log
          </h3>
          <div className="space-y-2 text-xs">
            {report.incident_timeline.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-slate-950 p-2.5 rounded border border-slate-800"
              >
                <div className="flex items-center space-x-3">
                  <span className="font-mono text-cyan-400 font-bold shrink-0">{item.time}</span>
                  <span className="text-slate-200">{item.event}</span>
                </div>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                  {item.severity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Executive Recommendations */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-1">
            Infrastructure & Safety Recommendations
          </h3>
          <div className="space-y-2 text-xs">
            {report.executive_recommendations.map((rec, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
