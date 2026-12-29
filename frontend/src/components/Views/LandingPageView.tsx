import React from 'react';
import {
  FileUp, Sparkles, ArrowRight, CheckCircle2, Navigation,
  Flame, Eye, Layers, ChevronDown, Bot
} from 'lucide-react';

interface LandingPageViewProps {
  onGetStarted: () => void;
  onExploreHowItWorks: () => void;
}

export const LandingPageView: React.FC<LandingPageViewProps> = ({
  onGetStarted,
}) => {
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full h-full bg-slate-950 text-slate-100 overflow-y-auto scroll-smooth select-none">
      {/* SECTION 1: HERO SECTION */}
      <section className="relative min-h-[90vh] flex flex-col justify-center items-center px-6 py-16 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800/80 overflow-hidden">
        {/* Glowing Background Radial Accents */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[400px] h-[300px] bg-orange-600/10 blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-950/80 border border-blue-800/80 text-blue-300 text-xs font-semibold tracking-wide shadow-inner">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>AI Computer Vision & Multi-Agent Emergency Platform</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            AI EMERGENCY RESPONSE <br />
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-amber-400 bg-clip-text text-transparent">
              & DISASTER SIMULATION PLATFORM
            </span>
          </h1>

          <p className="text-base md:text-xl text-slate-300 max-w-3xl mx-auto font-light leading-relaxed">
            "Upload a building blueprint. Let AI understand the building. Simulate emergencies. Generate intelligent evacuation plans."
          </p>

          <p className="text-xs md:text-sm text-slate-400 max-w-2xl mx-auto">
            Transform raw 2D floor-plan images or PDFs into interactive building graphs automatically with zero manual room entry. Analyze fire spread, toxic gas leaks, crowd bottlenecks, and dynamic safe routing in real time.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={onGetStarted}
              className="flex items-center space-x-2.5 px-7 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-xl shadow-blue-600/20 hover:shadow-blue-500/30 transition transform hover:-translate-y-0.5"
            >
              <FileUp className="w-4 h-4" />
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => scrollToSection('how-it-works')}
              className="flex items-center space-x-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700 rounded-xl font-bold text-sm transition"
            >
              <Eye className="w-4 h-4 text-slate-400" />
              <span>Explore Platform</span>
            </button>
          </div>
        </div>

        {/* Hero Interactive Visualization Showcase Mockup */}
        <div className="mt-12 w-full max-w-5xl bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl p-4 relative z-10 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 px-2">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs font-mono text-slate-400 ml-2">Live AI Simulation Mesh Preview</span>
            </div>
            <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400">
              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-800 rounded">AI Vision Ready</span>
              <span className="px-2 py-0.5 bg-purple-950 text-purple-300 border border-purple-800 rounded">NetworkX Active</span>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 h-64 bg-slate-950 rounded-xl p-4 relative overflow-hidden">
            {/* Visual Vector Grid Mockup */}
            <div className="col-span-8 border border-slate-800 rounded-lg p-3 relative flex items-center justify-center bg-slate-950">
              <div className="w-full h-full border border-blue-900/40 rounded bg-blue-950/20 relative p-4 flex flex-col justify-between">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span className="text-blue-400 font-bold">R001: Physics Lab (48.5 m²)</span>
                  <span className="text-orange-400 font-bold">R002: Chemistry Lab (42.0 m²)</span>
                  <span className="text-emerald-400 font-bold">R003: Lecture Hall (65.0 m²)</span>
                </div>
                <div className="relative my-auto flex items-center justify-center">
                  <div className="w-32 h-16 bg-red-950/60 border border-red-600/80 rounded-lg flex flex-col items-center justify-center animate-pulse">
                    <Flame className="w-5 h-5 text-red-500" />
                    <span className="text-[10px] font-bold text-red-300">🔥 Fire Hazard: 448°C</span>
                  </div>
                  <div className="h-0.5 w-24 bg-gradient-to-r from-red-500 to-emerald-500" />
                  <div className="w-28 h-14 bg-emerald-950/60 border border-emerald-600/80 rounded-lg flex flex-col items-center justify-center">
                    <Navigation className="w-4 h-4 text-emerald-400" />
                    <span className="text-[10px] font-bold text-emerald-300">Safest Exit E002</span>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-center text-slate-500">
                  Corridor C-101 (80.0 m²) • Dynamic Dijkstra Evacuation Mesh
                </div>
              </div>
            </div>

            <div className="col-span-4 flex flex-col justify-between space-y-2 text-xs">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">AUTOMATED EXTRACTION</span>
                <span className="font-bold text-blue-400">6 Rooms • 5 Doors • 2 Exits</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">RISK ASSESSMENT</span>
                <span className="font-bold text-amber-400">Safe: 5 | Danger: 1</span>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">EVACUATION RATE</span>
                <span className="font-bold text-emerald-400">155 Agents Evacuating</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-center animate-bounce">
          <button onClick={() => scrollToSection('how-it-works')} className="text-slate-400 hover:text-white transition">
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* SECTION 2: HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 px-6 max-w-6xl mx-auto border-b border-slate-800/80">
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold text-blue-400 uppercase tracking-widest bg-blue-950/60 border border-blue-800/80 px-3 py-1 rounded-full">
            Automated Workflow
          </span>
          <h2 className="text-3xl font-extrabold text-white">How The Platform Works</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            From raw 2D floor plans to live AI disaster simulation in 5 seamless steps with zero manual room entry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
          {[
            {
              step: 'STEP 01',
              title: 'Upload Blueprint',
              desc: 'Upload floor-plan PNG, JPG, JPEG, or PDF file.',
              icon: FileUp,
              color: 'text-blue-400',
            },
            {
              step: 'STEP 02',
              title: 'AI Vision Extraction',
              desc: 'Computer Vision detects walls, rooms, doors, stairs & exits.',
              icon: Bot,
              color: 'text-purple-400',
            },
            {
              step: 'STEP 03',
              title: 'Building Graph',
              desc: 'Generates structured JSON & NetworkX topological graph.',
              icon: Layers,
              color: 'text-cyan-400',
            },
            {
              step: 'STEP 04',
              title: 'Emergency Sim',
              desc: 'Ignite fires, gas leaks, earthquakes & crowd physics.',
              icon: Flame,
              color: 'text-orange-400',
            },
            {
              step: 'STEP 05',
              title: 'Dynamic Evacuation',
              desc: 'Computes real-time safest exit routes & AI alerts.',
              icon: Navigation,
              color: 'text-emerald-400',
            },
          ].map((s, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition group">
              <div>
                <span className="text-[10px] font-mono font-bold text-slate-500 block mb-2">{s.step}</span>
                <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition">
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{s.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Pipeline Bar */}
        <div className="mt-10 p-4 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between text-xs font-mono text-slate-300 overflow-x-auto gap-2">
          <span className="text-blue-400 font-bold shrink-0">Blueprint</span>
          <span>➔</span>
          <span className="text-purple-400 font-bold shrink-0">AI Vision</span>
          <span>➔</span>
          <span className="text-cyan-400 font-bold shrink-0">Building Graph</span>
          <span>➔</span>
          <span className="text-orange-400 font-bold shrink-0">Simulation</span>
          <span>➔</span>
          <span className="text-amber-400 font-bold shrink-0">Risk Analysis</span>
          <span>➔</span>
          <span className="text-emerald-400 font-bold shrink-0">Safe Evacuation</span>
        </div>
      </section>

      {/* SECTION 3: CORE CAPABILITIES SECTION */}
      <section id="capabilities" className="py-20 px-6 max-w-6xl mx-auto border-b border-slate-800/80">
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest bg-purple-950/60 border border-purple-800/80 px-3 py-1 rounded-full">
            Full-Stack Engine
          </span>
          <h2 className="text-3xl font-extrabold text-white">Core Platform Capabilities</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Comprehensive emergency response features engineered for disaster management authorities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              title: '🗺️ AI Blueprint Understanding',
              desc: 'Automatically extract building structure, rooms, corridors, doors, stairs, and exits from uploaded floor plans.',
            },
            {
              title: '🔥 Emergency Simulation',
              desc: 'Simulate fire spread physics, toxic gas dispersion, earthquake structural collapse, and crowd hazards.',
            },
            {
              title: '👥 Crowd Simulation',
              desc: 'Simulate synthetic evacuee movement, panic levels, stampede risks, and bottleneck bottlenecks.',
            },
            {
              title: '🚨 Risk Detection',
              desc: 'Identify dangerous high-heat zones, smoke-choked corridors, and blocked emergency exit shafts.',
            },
            {
              title: '🛣️ Dynamic Evacuation',
              desc: 'Continuously re-calculate safest evacuation paths using dynamic NetworkX A* / Dijkstra graph algorithms.',
            },
            {
              title: '🤖 AI Recommendations',
              desc: 'Provide intelligent PA announcements, voice synthesis alerts, and responder tactical guidance.',
            },
            {
              title: '🔮 What-If Simulation',
              desc: 'Test alternative emergency scenarios, structural modifications, and door blockages in a sandbox.',
            },
            {
              title: '📊 Real-Time Dashboard',
              desc: 'Monitor real-time environmental metrics, IoT sensor networks, drone surveillance, and TAC-HUD units.',
            },
          ].map((card, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-blue-600/50 transition flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white mb-2">{card.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 4: BLUEPRINT -> DIGITAL BUILDING SECTION */}
      <section className="py-20 px-6 max-w-6xl mx-auto border-b border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-950/60 border border-cyan-800/80 px-3 py-1 rounded-full">
              Zero Manual Entry
            </span>
            <h2 className="text-3xl font-extrabold text-white">From Blueprint to Digital Building</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Your floor-plan blueprint is the starting point. Our Computer Vision AI extracts the complete structural geometry automatically without manual room entry.
            </p>
            <blockquote className="p-3 bg-slate-900 border-l-4 border-cyan-500 rounded text-xs text-cyan-200 font-mono">
              "Your blueprint is the starting point. AI extracts the building structure automatically."
            </blockquote>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-center space-x-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <span>Extracts room boundaries & spatial coordinates</span></li>
              <li className="flex items-center space-x-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <span>Detects door openings & corridor connections</span></li>
              <li className="flex items-center space-x-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <span>Locates vertical staircases & exterior exits</span></li>
              <li className="flex items-center space-x-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> <span>Calculates AI detection confidence scores</span></li>
            </ul>
          </div>

          <div className="md:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-6 font-mono text-xs text-slate-300 space-y-3">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded text-center text-blue-400 font-bold">
              📄 BLUEPRINT IMAGE / PDF
            </div>
            <div className="text-center text-slate-500">↓</div>
            <div className="p-3 bg-purple-950/60 border border-purple-800/80 rounded text-center text-purple-300 font-bold">
              🤖 AI COMPUTER VISION EXTRACTION
            </div>
            <div className="text-center text-slate-500">↓</div>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">ROOMS</div>
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">DOORS</div>
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">WALLS</div>
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">CORRIDORS</div>
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">STAIRS</div>
              <div className="p-2 bg-slate-950 border border-slate-800 rounded text-slate-300">EXITS</div>
            </div>
            <div className="text-center text-slate-500">↓</div>
            <div className="p-3 bg-emerald-950/60 border border-emerald-800/80 rounded text-center text-emerald-300 font-bold">
              🗺️ DIGITAL BUILDING GRAPH MODEL
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: EMERGENCY SIMULATION SECTION */}
      <section className="py-20 px-6 max-w-6xl mx-auto border-b border-slate-800/80">
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold text-orange-400 uppercase tracking-widest bg-orange-950/60 border border-orange-800/80 px-3 py-1 rounded-full">
            Real-Time Hazard Physics
          </span>
          <h2 className="text-3xl font-extrabold text-white">Emergency Simulation Pipeline</h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto">
            Simulate realistic disaster scenarios and monitor immediate physical impact.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 font-mono text-xs">
          <div className="flex items-center space-x-2 text-red-400 font-bold mb-4 pb-2 border-b border-slate-800">
            <Flame className="w-5 h-5 text-red-500 animate-pulse" />
            <span>EXAMPLE HAZARD TRIGGER: 🔥 FIRE DETECTED in Room 103 (Lecture Hall)</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-center">
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">1. DETECTION</span>
              <span className="text-red-400 font-bold">Fire Detect</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">2. ZONES</span>
              <span className="text-orange-400 font-bold">Risk Zones</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">3. BLOCKAGE</span>
              <span className="text-amber-400 font-bold">Blocked Routes</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">4. CROWD</span>
              <span className="text-purple-400 font-bold">Crowd Predict</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">5. SAFEST EXIT</span>
              <span className="text-emerald-400 font-bold">Exit E002</span>
            </div>
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-[10px] text-slate-500 block">6. ACTION</span>
              <span className="text-blue-400 font-bold">Evacuate</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: DYNAMIC EVACUATION SECTION */}
      <section className="py-20 px-6 max-w-6xl mx-auto border-b border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/60 border border-emerald-800/80 px-3 py-1 rounded-full">
              Intelligent Routing
            </span>
            <h2 className="text-3xl font-extrabold text-white">Dynamic Evacuation Routing</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Standard evacuation maps recommend the shortest physical distance, which often leads evacuees directly into dangerous fire zones or stampede bottlenecks.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Our AI engine continuously re-calculates safety scores across all exit paths using dynamic risk weighting.
            </p>
          </div>

          <div className="md:col-span-6 space-y-3 font-mono text-xs">
            <div className="p-4 bg-red-950/40 border border-red-800/80 rounded-xl space-y-1">
              <div className="flex justify-between font-bold text-red-300">
                <span>ROUTE A (Direct Path)</span>
                <span>HIGH RISK 🚨</span>
              </div>
              <p className="text-[11px] text-slate-400">Shortest distance (45m), but passes through active fire hazard in Room 103.</p>
            </div>

            <div className="p-4 bg-emerald-950/40 border border-emerald-800/80 rounded-xl space-y-1">
              <div className="flex justify-between font-bold text-emerald-300">
                <span>ROUTE B (Bypass Path)</span>
                <span>LOW RISK ✓</span>
              </div>
              <p className="text-[11px] text-slate-400">Slightly longer distance (68m), completely avoids smoke and congested stairwells.</p>
            </div>

            <div className="p-4 bg-blue-950 border border-blue-800 rounded-xl text-blue-200">
              <span className="font-bold block mb-1 text-blue-400">🤖 AI RECOMMENDATION:</span>
              <p className="text-xs font-sans">
                "Use Route B because Route A passes through a high-risk and congested fire zone."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: FINAL CALL TO ACTION (CTA) */}
      <section className="py-24 px-6 text-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">
            Ready to Analyze Your Building?
          </h2>
          <p className="text-slate-300 text-sm md:text-base">
            Upload a blueprint and let AI build your emergency simulation environment automatically with zero manual room entry.
          </p>

          <div className="pt-4">
            <button
              onClick={onGetStarted}
              className="inline-flex items-center space-x-2.5 px-8 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-extrabold text-base rounded-2xl shadow-2xl shadow-blue-600/30 transition transform hover:-translate-y-1"
            >
              <FileUp className="w-5 h-5" />
              <span>Upload Building Blueprint</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 px-6 bg-slate-950 border-t border-slate-800/80 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-bold text-slate-300">AI Emergency Response Platform</span> — Computer Vision & Simulation Engine
          </div>
          <div className="flex items-center space-x-4 text-[11px]">
            <span>FastAPI Backend</span> • <span>OpenCV Vision</span> • <span>NetworkX Graph</span> • <span>React 18</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
