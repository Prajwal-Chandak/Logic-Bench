import React from 'react';
import { 
  Cpu, Zap, BookOpen, Layers, History, 
  HelpCircle, CheckCircle, ArrowRight, Activity 
} from 'lucide-react';
import { COMBINATIONAL_EXPERIMENTS, SEQUENTIAL_EXPERIMENTS } from '../../data/experiments';
import { NavTab } from '../Navbar';

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
  onLaunchExperiment: (expId: string, category: 'combinational' | 'sequential') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onLaunchExperiment
}) => {
  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950/40 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 font-mono text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            <span>ENGINEERING LAB INSTRUMENT • LOGICBENCH</span>
          </div>

          <h1 className="font-display text-2xl md:text-4xl font-black text-white tracking-wide">
            Virtual Digital Electronics <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              IC Trainer Kit Simulator
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 font-sans leading-relaxed">
            Perform physical-grade digital logic experiments virtually. Insert standard TTL 74LS/74HC integrated circuits, wire pin-to-pin connections with flexible jumper cables, drive interactive switches and clock generators, and analyze digital outputs in real time.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-display text-xs md:text-sm font-bold tracking-wider shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4" />
              <span>LAUNCH TRAINER KIT</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('combinational')}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs md:text-sm font-semibold transition-all border border-slate-700 cursor-pointer"
            >
              Browse Lab Experiments
            </button>
          </div>
        </div>

        {/* Decorative IC pinout background silhouette */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center">
          <Cpu className="w-96 h-96 text-blue-400" />
        </div>
      </div>

      {/* Quick Access Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div 
          onClick={() => onNavigate('combinational')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-blue-500/10 text-blue-400 group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5" />
            </span>
            <span className="font-mono text-xs text-slate-500">20+ Labs</span>
          </div>
          <h3 className="font-mono text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
            Combinational Labs
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Adders, Decoders, MUX, Comparators & Universal Gates.
          </p>
        </div>

        <div 
          onClick={() => onNavigate('sequential')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-purple-500/10 text-purple-400 group-hover:scale-110 transition-transform">
              <Activity className="w-5 h-5" />
            </span>
            <span className="font-mono text-xs text-slate-500">16+ Labs</span>
          </div>
          <h3 className="font-mono text-sm font-bold text-white group-hover:text-purple-400 transition-colors">
            Sequential Labs
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Flip-Flops, Counters, Shift Registers & Timing Waves.
          </p>
        </div>

        <div 
          onClick={() => onNavigate('ic-library')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
              <Layers className="w-5 h-5" />
            </span>
            <span className="font-mono text-xs text-slate-500">29 ICs</span>
          </div>
          <h3 className="font-mono text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
            Real IC Library
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Datasheets, accurate pinouts and functional models.
          </p>
        </div>

        <div 
          onClick={() => onNavigate('tutorials')}
          className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform">
              <BookOpen className="w-5 h-5" />
            </span>
            <span className="font-mono text-xs text-slate-500">Guided</span>
          </div>
          <h3 className="font-mono text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
            Lab Tutorials
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Step-by-step wiring guides and trainer kit walkthroughs.
          </p>
        </div>
      </div>

      {/* Featured Lab Experiments Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white tracking-wide flex items-center space-x-2">
            <span>Essential College Digital Laboratory Experiments</span>
          </h2>
          <button
            onClick={() => onNavigate('combinational')}
            className="text-xs font-mono text-blue-400 hover:underline flex items-center space-x-1"
          >
            <span>View All Experiments</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...COMBINATIONAL_EXPERIMENTS.slice(0, 3), ...SEQUENTIAL_EXPERIMENTS.slice(0, 3)].map((exp) => (
            <div
              key={exp.id}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between space-y-3 transition-all shadow-md group"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                    exp.category === 'sequential'
                      ? 'bg-purple-950 text-purple-300 border border-purple-800'
                      : 'bg-blue-950 text-blue-300 border border-blue-800'
                  }`}>
                    {exp.category}
                  </span>
                  <div className="flex space-x-1">
                    {exp.requiredICs.map((ic: string) => (
                      <span key={ic} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {ic}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 className="font-mono text-sm font-bold text-slate-100 group-hover:text-blue-400 transition-colors line-clamp-1">
                  {exp.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                  {exp.objective}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">
                  {exp.procedure.length} Lab Steps
                </span>
                <button
                  type="button"
                  onClick={() => onLaunchExperiment(exp.id, exp.category)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white font-mono text-xs font-semibold transition-all border border-blue-500/30 flex items-center space-x-1 cursor-pointer"
                >
                  <span>Load Circuit</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
