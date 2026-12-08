import React from 'react';
import { ConnectionPoint, LogicValue } from '../../types/circuit';
import { PinTerminal } from './PinTerminal';

interface OutputSectionProps {
  outputPortStates: LogicValue[]; // 16 values
  onSelectTerminal: (point: ConnectionPoint) => void;
  connectingSource: ConnectionPoint | null;
  registerCoord: (key: string, x: number, y: number) => void;
  unregisterCoord: (key: string) => void;
  connectedPoints: Set<string>;
  pinVoltages: Record<string, LogicValue>;
}

export const OutputSection: React.FC<OutputSectionProps> = ({
  outputPortStates,
  onSelectTerminal,
  connectingSource,
  registerCoord,
  unregisterCoord,
  connectedPoints,
}) => {
  return (
    <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700/60">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500 shadow-[0_0_8px_#ef4444]"></span>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
            Logic Output Indicators (Output-0 to Output-15)
          </h3>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          TTL LEVEL LOGIC MONITORS • HIGH (1) / LOW (0)
        </span>
      </div>

      {/* 16 Output Channels */}
      <div className="grid grid-cols-8 md:grid-cols-16 gap-1.5 items-center justify-items-center">
        {outputPortStates.map((state, idx) => {
          const point: ConnectionPoint = { type: 'OUTPUT_PORT', portIndex: idx };
          const isConnected = connectedPoints.has(`OUT_PORT:${idx}`);
          const isSource = connectingSource?.type === 'OUTPUT_PORT' && connectingSource.portIndex === idx;
          const isHigh = state === '1';

          return (
            <div 
              key={idx}
              className="flex flex-col items-center p-1 rounded bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors w-full"
            >
              {/* Output High-Intensity LED with Chrome Bezel */}
              <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-slate-600 flex items-center justify-center p-0.5 shadow-md mb-1.5">
                <div
                  className={`w-4 h-4 rounded-full transition-all duration-100 ${
                    isHigh
                      ? 'led-red-on'
                      : state === 'X'
                      ? 'led-amber-on'
                      : 'led-red-off'
                  }`}
                  title={`Output ${idx}: ${state === '1' ? 'HIGH' : state === '0' ? 'LOW' : state}`}
                />
              </div>

              {/* Logic State Text Indicator */}
              <span className={`text-[8px] font-mono font-bold leading-none mb-1 ${
                isHigh ? 'text-red-400' : state === 'X' ? 'text-amber-400' : 'text-slate-500'
              }`}>
                {state === '1' ? 'HIGH' : state === '0' ? 'LOW' : state === 'X' ? 'ERR' : '---'}
              </span>

              {/* Pin Terminal */}
              <PinTerminal
                point={point}
                label={`OUT${idx}`}
                signalState={state}
                isConnected={isConnected}
                isConnectingSource={isSource}
                onSelect={onSelectTerminal}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                terminalColor="green"
                size="sm"
                tooltip={`Output Port ${idx} Terminal`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
