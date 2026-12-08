import React from 'react';
import { Settings, ShieldCheck, Volume2, Sparkles, RefreshCcw } from 'lucide-react';

export const SettingsView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
          <Settings className="w-6 h-6 text-blue-400" />
          <span>Workstation Configuration & Settings</span>
        </h1>
        <p className="font-mono text-xs text-slate-400 mt-1">
          Customize simulation preferences, laboratory examination strictness, and visual fidelity.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Simulation Rules */}
        <div className="space-y-4">
          <h2 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Laboratory Exam Simulation Strictness</span>
          </h2>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-slate-200">
                  Strict Power Rail Connections Check
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  When enabled, ICs will remain unpowered unless explicit VCC and GND jumper wires are connected.
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked={true}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-slate-200">
                  Floating Pin Warning Indicators
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Flags unconnected inputs with visual warning badges to prevent undefined logic states.
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked={true}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Visual Settings */}
        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h2 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Visual Fidelity & Wire Physics</span>
          </h2>

          <div className="space-y-3">
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-slate-200">
                  Live Wire Logic Glow
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Glows jumper cables carrying logic HIGH (+5V) signals to easily trace signal propagation.
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked={true}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <h4 className="font-mono text-xs font-bold text-slate-200">
                  Catenary Wire Droop (Bézier Curves)
                </h4>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Simulates realistic physical sag on virtual laboratory patch cords.
                </p>
              </div>
              <input
                type="checkbox"
                defaultChecked={true}
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Audio */}
        <div className="space-y-4 pt-4 border-t border-slate-800">
          <h2 className="font-display text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-purple-400" />
            <span>Hardware Audio Effects</span>
          </h2>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <div>
              <h4 className="font-mono text-xs font-bold text-slate-200">
                Switch Toggle Sound Effects
              </h4>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Play subtle mechanical switch click sounds when toggling input switches.
              </p>
            </div>
            <input
              type="checkbox"
              defaultChecked={true}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 bg-slate-900 border-slate-700 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
