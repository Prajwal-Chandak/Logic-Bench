import React from 'react';
import { ConnectionPoint, LogicValue } from '../../types/circuit';
import { PinTerminal } from './PinTerminal';

interface InputSectionProps {
  inputSwitches: boolean[]; // 16 values
  onToggleSwitch: (index: number) => void;
  onSelectTerminal: (point: ConnectionPoint) => void;
  connectingSource: ConnectionPoint | null;
  registerCoord: (key: string, x: number, y: number) => void;
  unregisterCoord: (key: string) => void;
  connectedPoints: Set<string>;
  pinVoltages: Record<string, LogicValue>;
}

export const InputSection: React.FC<InputSectionProps> = ({
  inputSwitches,
  onToggleSwitch,
  onSelectTerminal,
  connectingSource,
  registerCoord,
  unregisterCoord,
  connectedPoints,
  pinVoltages
}) => {
  return (
    <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md">
      {/* Header bar */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700/60">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 shadow-[0_0_8px_#3b82f6]"></span>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
            Logic Input Switches (Input-0 to Input-15)
          </h3>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          SPDT DATA SWITCHES • 0 (GND) / 1 (+5V)
        </span>
      </div>

      {/* 16 Switches Grid */}
      <div className="grid grid-cols-8 md:grid-cols-16 gap-1.5 items-center justify-items-center">
        {inputSwitches.map((isHigh, idx) => {
          const point: ConnectionPoint = { type: 'INPUT_PORT', portIndex: idx };
          const isConnected = connectedPoints.has(`IN_PORT:${idx}`);
          const isSource = connectingSource?.type === 'INPUT_PORT' && connectingSource.portIndex === idx;

          return (
            <div 
              key={idx}
              className="flex flex-col items-center p-1 rounded bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors w-full"
            >
              {/* Terminal Hole */}
              <PinTerminal
                point={point}
                label={`IN${idx}`}
                subLabel={isHigh ? 'HIGH' : 'LOW'}
                signalState={isHigh ? '1' : '0'}
                isConnected={isConnected}
                isConnectingSource={isSource}
                onSelect={onSelectTerminal}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                terminalColor="blue"
                size="sm"
                tooltip={`Input Switch ${idx} (${isHigh ? 'Logic 1' : 'Logic 0'})`}
              />

              {/* Toggle Switch Control */}
              <button
                type="button"
                onClick={() => onToggleSwitch(idx)}
                className="mt-1 w-7 h-11 rounded-sm bg-slate-950 border-2 border-slate-700 flex flex-col items-center justify-between p-0.5 cursor-pointer hover:border-blue-400 transition-all shadow-inner group relative"
                title={`Click to toggle Input ${idx} (Current: ${isHigh ? '1' : '0'})`}
              >
                {/* 1 marking */}
                <span className={`text-[7px] font-mono font-bold leading-none ${isHigh ? 'text-red-400 font-extrabold' : 'text-slate-600'}`}>
                  1
                </span>

                {/* Switch lever rocker handle */}
                <div
                  className={`
                    w-5 h-5 rounded-sm shadow-md transition-all duration-150 flex items-center justify-center border border-slate-500/50
                    ${isHigh 
                      ? 'bg-gradient-to-b from-red-500 to-red-700 -translate-y-1' 
                      : 'bg-gradient-to-b from-slate-400 to-slate-600 translate-y-1'}
                  `}
                >
                  <div className="w-3 h-0.5 bg-white/40 rounded-full"></div>
                </div>

                {/* 0 marking */}
                <span className={`text-[7px] font-mono font-bold leading-none ${!isHigh ? 'text-emerald-400 font-extrabold' : 'text-slate-600'}`}>
                  0
                </span>
              </button>

              {/* Status LED */}
              <div className="mt-1 flex items-center justify-center">
                <span 
                  className={`w-2 h-2 rounded-full border border-black/60 transition-all duration-100 ${
                    isHigh ? 'led-red-on' : 'led-red-off'
                  }`} 
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
