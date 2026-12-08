import React, { useState } from 'react';
import { SEQUENTIAL_EXPERIMENTS } from '../../data/experiments';
import { CircuitExperiment } from '../../types/circuit';
import { Activity, Play, ChevronRight, Clock } from 'lucide-react';

interface SequentialViewProps {
  onLoadExperiment: (exp: CircuitExperiment) => void;
}

export const SequentialView: React.FC<SequentialViewProps> = ({
  onLoadExperiment
}) => {
  const [selectedExp, setSelectedExp] = useState<CircuitExperiment>(SEQUENTIAL_EXPERIMENTS[0]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
            <Activity className="w-6 h-6 text-purple-400" />
            <span>Sequential Circuit Experiments</span>
          </h1>
          <p className="font-mono text-xs text-slate-400 mt-1">
            Flip-flops (SR, JK, D, T), synchronous & asynchronous counters, shift registers, and clock waveform analysis.
          </p>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: List of Experiments */}
        <div className="space-y-2">
          {SEQUENTIAL_EXPERIMENTS.map((exp) => (
            <div
              key={exp.id}
              onClick={() => setSelectedExp(exp)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedExp.id === exp.id
                  ? 'bg-purple-950/40 border-purple-500 shadow-md ring-1 ring-purple-500'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold text-white line-clamp-1">
                  {exp.title}
                </h3>
                <ChevronRight className="w-4 h-4 text-slate-500 flex-shrink-0" />
              </div>
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-purple-300">
                  ICs: {exp.requiredICs.join(', ')}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {exp.procedure.length} Steps
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Active Experiment Detail */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
            <div>
              <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Sequential Laboratory Experiment</span>
              </span>
              <h2 className="font-display text-lg font-bold text-white mt-1">
                {selectedExp.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onLoadExperiment(selectedExp)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Load into Simulator</span>
            </button>
          </div>

          {/* Objective & Theory */}
          <div className="space-y-3">
            <div>
              <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Objective
              </h4>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {selectedExp.objective}
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                Circuit Theory & Clock Behavior
              </h4>
              <p className="text-xs text-slate-400 font-sans leading-relaxed">
                {selectedExp.theory}
              </p>
            </div>
          </div>

          {/* Pin Connections Guide */}
          <div>
            <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Trainer Kit Pin Connections
            </h4>
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left border-collapse font-mono text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th className="p-2.5">From Terminal</th>
                    <th className="p-2.5">To Terminal</th>
                    <th className="p-2.5">Function</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedExp.pinConnectionsGuide.map((conn, idx) => (
                    <tr key={idx} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                      <td className="p-2.5 text-purple-400 font-bold">{conn.from}</td>
                      <td className="p-2.5 text-emerald-400 font-bold">{conn.to}</td>
                      <td className="p-2.5 text-slate-400 font-sans">{conn.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Step-by-Step Procedure */}
          <div>
            <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Laboratory Procedure
            </h4>
            <ol className="space-y-1.5 font-sans text-xs text-slate-300 list-decimal list-inside bg-slate-950/40 p-4 rounded-xl border border-slate-800">
              {selectedExp.procedure.map((step, idx) => (
                <li key={idx} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {/* Expected State Table / Truth Table */}
          {selectedExp.expectedTruthTable && (
            <div>
              <h4 className="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Expected State Transition Table
              </h4>
              <div className="overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-center border-collapse font-mono text-xs">
                  <thead>
                    <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                      {selectedExp.expectedTruthTable.headers.map((h, i) => (
                        <th key={i} className="p-2 border-r border-slate-800 last:border-r-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedExp.expectedTruthTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-slate-800/60">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2 border-r border-slate-800 last:border-r-0 text-slate-300">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
