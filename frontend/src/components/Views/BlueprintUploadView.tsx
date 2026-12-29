import React, { useState } from 'react';
import { BlueprintAnalysisResponse } from '../../types/blueprint';
import { uploadBlueprintFile, analyzeBlueprintCV, generateSimulationFromBlueprint } from '../../services/blueprintApi';
import { Upload, RefreshCw, ShieldCheck, Building, Sparkles, AlertTriangle, ArrowLeft, PenTool, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { ManualRoomItem } from '../../types/facility';

interface BlueprintUploadViewProps {
  onSimulationInitialized: () => void;
  onBackToLanding?: () => void;
}

export type RenderMode = 'original' | 'overlay' | 'model';
export type InputMode = 'ai' | 'manual';

export const BlueprintUploadView: React.FC<BlueprintUploadViewProps> = ({
  onSimulationInitialized,
  onBackToLanding,
}) => {
  const [inputMode, setInputMode] = useState<InputMode>('ai');

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [analysisData, setAnalysisData] = useState<BlueprintAnalysisResponse | null>(null);
  const [renderMode, setRenderMode] = useState<RenderMode>('overlay');
  const [initializingSim, setInitializingSim] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Manual Details Form State
  const [buildingName, setBuildingName] = useState<string>('City Care Central Facility');
  const [manualRooms, setManualRooms] = useState<ManualRoomItem[]>([
    { id: 'R001', name: 'Physics Laboratory', code: 'A-101', room_type: 'lab', capacity: 38, area_sqm: 60, floor: 1, doors_count: 2, is_exit_connected: true },
    { id: 'R002', name: 'Chemistry Laboratory', code: 'A-102', room_type: 'lab', capacity: 33, area_sqm: 55, floor: 1, doors_count: 2, is_exit_connected: false },
    { id: 'R003', name: 'Main Auditorium', code: 'C-101', room_type: 'auditorium', capacity: 52, area_sqm: 120, floor: 1, doors_count: 3, is_exit_connected: true },
    { id: 'R004', name: 'Central Corridor & Lounge', code: 'C-102', room_type: 'corridor', capacity: 64, area_sqm: 140, floor: 1, doors_count: 4, is_exit_connected: true },
    { id: 'R005', name: 'Gas Utility & Server Room', code: 'B-102', room_type: 'server_room', capacity: 20, area_sqm: 45, floor: 1, doors_count: 2, is_exit_connected: false },
    { id: 'R006', name: 'Faculty Conference Hall', code: 'B-103', room_type: 'office', capacity: 32, area_sqm: 70, floor: 1, doors_count: 2, is_exit_connected: false },
  ]);

  const handleAddManualRoom = () => {
    const nextIdx = manualRooms.length + 1;
    const newRoom: ManualRoomItem = {
      id: `R00${nextIdx}`,
      name: `New Specified Room ${nextIdx}`,
      code: `RM-0${nextIdx}`,
      room_type: 'office',
      capacity: 25,
      area_sqm: 50,
      floor: 1,
      doors_count: 2,
      is_exit_connected: false,
    };
    setManualRooms([...manualRooms, newRoom]);
  };

  const handleRemoveManualRoom = (id: string) => {
    setManualRooms(manualRooms.filter((r) => r.id !== id));
  };

  const handleSubmitManualBuilding = async () => {
    try {
      setInitializingSim(true);
      setErrorMsg(null);
      const resp = await fetch('http://127.0.0.1:8000/api/facility/manual-building', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          building_name: buildingName,
          total_floors: 2,
          rooms: manualRooms,
          total_exits: 2,
        }),
      });
      const data = await resp.json();
      setSuccessMsg(data.message);
      onSimulationInitialized();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to initialize simulation from manual building specification.');
    } finally {
      setInitializingSim(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setErrorMsg(null);
      if (selected.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(selected));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  const handleUploadAndAnalyze = async () => {
    try {
      setAnalyzing(true);
      setErrorMsg(null);

      if (file) {
        await uploadBlueprintFile(file);
      }

      const res = await analyzeBlueprintCV();
      setAnalysisData(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'AI Computer Vision analysis failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateSimulation = async () => {
    if (!analysisData) return;
    try {
      setInitializingSim(true);
      setErrorMsg(null);
      const res = await generateSimulationFromBlueprint(analysisData.building_model);
      setSuccessMsg(res.message);
      onSimulationInitialized();
    } catch (err: any) {
      setErrorMsg(err.message || 'Simulation graph generation failed.');
    } finally {
      setInitializingSim(false);
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 overflow-y-auto p-6 md:p-10 select-none">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* TOP BAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            {onBackToLanding && (
              <button
                onClick={onBackToLanding}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl transition"
                title="Back to Landing Page"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <span className="text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Step 2: Building Specification Workspace
              </span>
              <h1 className="text-2xl font-extrabold text-white">Specify Building Floor Plan & Geometry</h1>
            </div>
          </div>

          {/* DUAL MODE SELECTOR TABS */}
          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl font-mono text-xs">
            <button
              onClick={() => setInputMode('ai')}
              className={`px-4 py-2 rounded-lg font-bold transition flex items-center space-x-2 ${
                inputMode === 'ai'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>🤖 AI Computer Vision Extraction</span>
            </button>

            <button
              onClick={() => setInputMode('manual')}
              className={`px-4 py-2 rounded-lg font-bold transition flex items-center space-x-2 ${
                inputMode === 'manual'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4 text-purple-300" />
              <span>✍️ Manual Building Details</span>
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 bg-emerald-950/80 border border-emerald-800 text-emerald-200 rounded-xl text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-red-950/80 border border-red-800 text-red-200 rounded-xl text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MODE A: AUTOMATIC AI COMPUTER VISION EXTRACTION */}
        {inputMode === 'ai' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Upload className="w-5 h-5 text-blue-400" />
                  <span>Upload Floor Plan (PNG, JPG, PDF)</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Upload your blueprint or click analyze to process the default campus floorplan.
                </p>
              </div>

              <label className="border-2 border-dashed border-slate-700 hover:border-blue-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition bg-slate-950/50">
                <Upload className="w-8 h-8 text-blue-400 mb-2" />
                <span className="text-xs font-semibold text-slate-200">
                  {file ? file.name : 'Choose Blueprint File'}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 font-mono">PNG, JPG, JPEG, PDF up to 25MB</span>
                <input type="file" onChange={handleFileChange} accept=".png,.jpg,.jpeg,.pdf" className="hidden" />
              </label>

              <button
                onClick={handleUploadAndAnalyze}
                disabled={analyzing}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center justify-center space-x-2 transition disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Extracting Building Geometry...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-300" />
                    <span>Run AI Blueprint Extraction</span>
                  </>
                )}
              </button>

              {analysisData && (
                <button
                  onClick={handleGenerateSimulation}
                  disabled={initializingSim}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center justify-center space-x-2 transition disabled:opacity-50"
                >
                  {initializingSim ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      <span>Generating Building Graph...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-white" />
                      <span>Confirm & Launch Live Command Center</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* PREVIEW CANVAS */}
            <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[420px] relative shadow-xl">
              {analysisData ? (
                <div className="w-full h-full flex flex-col space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-300 font-mono">
                      Detected: {analysisData.building_model.rooms.length} Rooms • {analysisData.building_model.exits.length} Exits
                    </span>
                    <div className="flex items-center space-x-2 text-[10px] font-mono">
                      <button
                        onClick={() => setRenderMode('overlay')}
                        className={`px-2.5 py-1 rounded ${renderMode === 'overlay' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
                      >
                        AI Overlay
                      </button>
                      <button
                        onClick={() => setRenderMode('original')}
                        className={`px-2.5 py-1 rounded ${renderMode === 'original' ? 'bg-blue-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
                      >
                        Original
                      </button>
                    </div>
                  </div>

                  <div className="w-full h-80 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center relative">
                    <img
                      src={renderMode === 'overlay' ? analysisData.processed_overlay_url : previewUrl || 'http://127.0.0.1:8000/api/blueprint/file/sample_blueprint.png'}
                      alt="Blueprint Extract"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-2 p-8">
                  <Building className="w-12 h-12 text-slate-700 mx-auto" />
                  <p className="text-xs text-slate-500 font-mono">Blueprint visual extraction preview will render here.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE B: MANUAL BUILDING & ROOM SPECIFICATION */}
        {inputMode === 'manual' && (
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <PenTool className="w-5 h-5 text-purple-400" />
                  <span>Manual Building & Room Specification</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Manually define rooms, room codes, room types, occupant capacities, and emergency exit connections.
                </p>
              </div>

              <button
                onClick={handleAddManualRoom}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow flex items-center space-x-1.5 transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Room</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">Building Name</label>
                <input
                  type="text"
                  value={buildingName}
                  onChange={(e) => setBuildingName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:border-purple-500 outline-none"
                />
              </div>

              {/* ROOMS SPECIFICATION TABLE */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950 text-slate-400 font-mono border-b border-slate-800">
                      <th className="p-3">Code</th>
                      <th className="p-3">Room Name</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Capacity</th>
                      <th className="p-3">Exit Connection</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-mono">
                    {manualRooms.map((rm, idx) => (
                      <tr key={rm.id} className="hover:bg-slate-850/60">
                        <td className="p-3 text-cyan-300 font-bold">{rm.code}</td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={rm.name}
                            onChange={(e) => {
                              const updated = [...manualRooms];
                              updated[idx].name = e.target.value;
                              setManualRooms(updated);
                            }}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white w-full"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={rm.room_type}
                            onChange={(e) => {
                              const updated = [...manualRooms];
                              updated[idx].room_type = e.target.value;
                              setManualRooms(updated);
                            }}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                          >
                            <option value="lab">Laboratory</option>
                            <option value="auditorium">Auditorium / Hall</option>
                            <option value="corridor">Corridor / Lounge</option>
                            <option value="server_room">Server Room</option>
                            <option value="office">Office Room</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={rm.capacity}
                            onChange={(e) => {
                              const updated = [...manualRooms];
                              updated[idx].capacity = Number(e.target.value);
                              setManualRooms(updated);
                            }}
                            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white w-20"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={rm.is_exit_connected}
                            onChange={(e) => {
                              const updated = [...manualRooms];
                              updated[idx].is_exit_connected = e.target.checked;
                              setManualRooms(updated);
                            }}
                            className="w-4 h-4 accent-purple-500 cursor-pointer"
                          />
                        </td>
                        <td className="p-3 text-right">
                          <button
                            onClick={() => handleRemoveManualRoom(rm.id)}
                            className="p-1.5 bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-300 rounded transition"
                            title="Remove Room"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-800">
              <button
                onClick={handleSubmitManualBuilding}
                disabled={initializingSim}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-xl flex items-center space-x-2 transition disabled:opacity-50"
              >
                {initializingSim ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Generating Simulation Graph...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-white" />
                    <span>Submit & Launch Live Command Center</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
