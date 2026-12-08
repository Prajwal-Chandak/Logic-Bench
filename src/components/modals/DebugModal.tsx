import React from 'react';
import { DebugIssue } from '../../types/circuit';
import { Bug, X, AlertTriangle, AlertCircle, CheckCircle2, ShieldCheck } from 'lucide-react';

interface DebugModalProps {
  isOpen: boolean;
  onClose: () => void;
  diagnostics: DebugIssue[];
  powerOn: boolean;
  activeWireCount: number;
  activeICCount: number;
}

export const DebugModal: React.FC<DebugModalProps> = ({
  isOpen,
  onClose,
  diagnostics,
  powerOn,
  activeWireCount,
  activeICCount
}) => {
  if (!isOpen) return null;

  const errors = diagnostics.filter((d) => d.severity === 'error');
  const warnings = diagnostics.filter((d) => d.severity === 'warning');
  const infos = diagnostics.filter((d) => d.severity === 'info');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Bug className="w-5 h-5 text-amber-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Circuit Debugger & Connection Validator
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Summary Bar */}
        <div className="grid grid-cols-4 gap-2 p-4 border-b border-slate-800 bg-slate-950/40 text-center">
          <div className="p-2 rounded bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Power Status</span>
            <span className={`text-xs font-mono font-bold ${powerOn ? 'text-emerald-400' : 'text-red-400'}`}>
              {powerOn ? '5V ACTIVE' : 'OFF'}
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Placed ICs</span>
            <span className="text-xs font-mono font-bold text-blue-400">
              {activeICCount}
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Jumper Wires</span>
            <span className="text-xs font-mono font-bold text-yellow-400">
              {activeWireCount}
            </span>
          </div>
          <div className="p-2 rounded bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-mono text-slate-400 block uppercase">Issues Found</span>
            <span className={`text-xs font-mono font-bold ${errors.length > 0 ? 'text-red-400' : warnings.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {errors.length} Err / {warnings.length} Warn
            </span>
          </div>
        </div>

        {/* Diagnostic Issues List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {diagnostics.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-3 text-center">
              <ShieldCheck className="w-12 h-12 text-emerald-400" />
              <h4 className="font-display text-sm font-bold text-white">
                All Checks Passed! Circuit is Valid.
              </h4>
              <p className="font-mono text-xs text-slate-400 max-w-md">
                No floating inputs, signal contentions, or unpowered ICs detected. The digital logic is operating correctly.
              </p>
            </div>
          ) : (
            diagnostics.map((diag) => {
              const isError = diag.severity === 'error';
              const isWarning = diag.severity === 'warning';

              return (
                <div
                  key={diag.id}
                  className={`p-3 rounded-lg border flex items-start space-x-3 transition-colors ${
                    isError
                      ? 'bg-red-950/40 border-red-800/80'
                      : isWarning
                      ? 'bg-amber-950/40 border-amber-800/80'
                      : 'bg-blue-950/40 border-blue-800/80'
                  }`}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {isError ? (
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    )}
                  </div>

                  <div className="flex-1">
                    <h5
                      className={`text-xs font-mono font-bold ${
                        isError ? 'text-red-300' : isWarning ? 'text-amber-300' : 'text-blue-300'
                      }`}
                    >
                      {diag.title}
                    </h5>
                    <p className="text-xs text-slate-300 font-sans mt-0.5">
                      {diag.message}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs font-semibold cursor-pointer transition-colors"
          >
            Close Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
