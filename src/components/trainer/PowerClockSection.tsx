import React from 'react';
import { ConnectionPoint, LogicValue } from '../../types/circuit';
import { PinTerminal } from './PinTerminal';
import { Activity, Zap } from 'lucide-react';

interface PowerClockSectionProps {
  clockSignal: LogicValue;
  clockFrequency: number;
  onChangeClockFreq: (freq: number) => void;
  manualPulseSignal: LogicValue;
  onGenerateManualPulse: () => void;
  onToggleManualLevel: () => void;
  onSelectTerminal: (point: ConnectionPoint) => void;
  connectingSource: ConnectionPoint | null;
  registerCoord: (key: string, x: number, y: number) => void;
  unregisterCoord: (key: string) => void;
  connectedPoints: Set<string>;
}

export const PowerClockSection: React.FC<PowerClockSectionProps> = ({
  clockSignal,
  clockFrequency,
  onChangeClockFreq,
  manualPulseSignal,
  onGenerateManualPulse,
  onToggleManualLevel,
  onSelectTerminal,
  connectingSource,
  registerCoord,
  unregisterCoord,
  connectedPoints
}) => {
  const clockFrequencies = [0.5, 1, 10, 100, 200, 500, 1000];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
      {/* 1. Power Supply Terminals (VCC & GND) */}
      <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between pb-1 mb-2 border-b border-slate-700/60">
          <div className="flex items-center space-x-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              DC Power Supply
            </h4>
          </div>
          <span className="font-mono text-[9px] text-slate-400">REGULATED +5V</span>
        </div>

        <div className="grid grid-cols-2 gap-2 my-auto">
          {/* VCC Terminals (+5V) */}
          <div className="p-2 rounded bg-red-950/30 border border-red-900/60 flex flex-col items-center">
            <span className="font-mono text-[10px] font-bold text-red-400 mb-1">
              +5V VCC
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[0, 1, 2, 3].map((idx) => {
                const pt: ConnectionPoint = { type: 'VCC', terminalIndex: idx };
                return (
                  <PinTerminal
                    key={idx}
                    point={pt}
                    label={`VCC`}
                    signalState="1"
                    isConnected={connectedPoints.has(`VCC:${idx}`)}
                    isConnectingSource={connectingSource?.type === 'VCC' && connectingSource.terminalIndex === idx}
                    onSelect={onSelectTerminal}
                    registerCoord={registerCoord}
                    unregisterCoord={unregisterCoord}
                    terminalColor="red"
                    size="sm"
                    tooltip={`VCC (+5V) Supply Terminal ${idx + 1}`}
                  />
                );
              })}
            </div>
          </div>

          {/* GND Terminals (0V) */}
          <div className="p-2 rounded bg-slate-900/60 border border-slate-800 flex flex-col items-center">
            <span className="font-mono text-[10px] font-bold text-slate-400 mb-1">
              0V GND
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[0, 1, 2, 3].map((idx) => {
                const pt: ConnectionPoint = { type: 'GND', terminalIndex: idx };
                return (
                  <PinTerminal
                    key={idx}
                    point={pt}
                    label={`GND`}
                    signalState="0"
                    isConnected={connectedPoints.has(`GND:${idx}`)}
                    isConnectingSource={connectingSource?.type === 'GND' && connectingSource.terminalIndex === idx}
                    onSelect={onSelectTerminal}
                    registerCoord={registerCoord}
                    unregisterCoord={unregisterCoord}
                    terminalColor="black"
                    size="sm"
                    tooltip={`GND (0V) Terminal ${idx + 1}`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Automatic Clock Generator */}
      <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between pb-1 mb-2 border-b border-slate-700/60">
          <div className="flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-yellow-400" />
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              Clock Generator
            </h4>
          </div>
          <div className="flex items-center space-x-1">
            <span
              className={`w-2 h-2 rounded-full border border-black ${
                clockSignal === '1' ? 'led-amber-on' : 'led-amber-off'
              }`}
            />
            <span className="font-mono text-[9px] text-amber-400 font-bold">
              {clockFrequency >= 1 ? `${clockFrequency} Hz` : '0.5 Hz'}
            </span>
          </div>
        </div>

        {/* Frequency selector buttons */}
        <div className="flex flex-wrap gap-1 mb-2 justify-center">
          {clockFrequencies.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onChangeClockFreq(f)}
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold cursor-pointer transition-colors border ${
                clockFrequency === f
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_6px_#f59e0b]'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              {f >= 1 ? `${f}Hz` : '0.5Hz'}
            </button>
          ))}
        </div>

        {/* Clock Output Terminal */}
        <div className="flex items-center justify-around p-1.5 rounded bg-slate-900/60 border border-slate-800">
          <div className="flex flex-col items-center">
            <PinTerminal
              point={{ type: 'CLOCK_GEN', terminalIndex: 0 }}
              label="CLK OUT"
              subLabel={clockSignal === '1' ? 'HIGH' : 'LOW'}
              signalState={clockSignal}
              isConnected={connectedPoints.has('CLK_GEN:0')}
              isConnectingSource={connectingSource?.type === 'CLOCK_GEN'}
              onSelect={onSelectTerminal}
              registerCoord={registerCoord}
              unregisterCoord={unregisterCoord}
              terminalColor="yellow"
              size="md"
              tooltip="Automatic Clock Signal Output Terminal"
            />
          </div>

          <div className="text-[9px] font-mono text-slate-400 text-right">
            <div>50% Duty Cycle</div>
            <div className="text-yellow-400 font-bold">Square Wave</div>
          </div>
        </div>
      </div>

      {/* 3. Manual Pulse & Logic Levels */}
      <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md flex flex-col justify-between">
        <div className="flex items-center justify-between pb-1 mb-2 border-b border-slate-700/60">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-500 shadow-[0_0_8px_#a855f7]"></span>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
              Manual Pulse & Aux
            </h4>
          </div>
          <span className="font-mono text-[9px] text-slate-400">DEBOUNCED PULSE</span>
        </div>

        <div className="flex items-center justify-around gap-2">
          {/* Manual Pulse Button & Terminal */}
          <div className="flex flex-col items-center p-1.5 rounded bg-slate-900/60 border border-slate-800 flex-1">
            <button
              type="button"
              onClick={onGenerateManualPulse}
              className="px-2.5 py-1 mb-1 rounded bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-display text-[10px] font-bold tracking-wider shadow-md transition-all cursor-pointer border border-purple-400/50 flex items-center space-x-1"
            >
              <span>TRIGGER PULSE</span>
            </button>

            <PinTerminal
              point={{ type: 'MANUAL_PULSE', terminalIndex: 0 }}
              label="PULSE"
              subLabel={manualPulseSignal === '1' ? 'HIGH' : 'LOW'}
              signalState={manualPulseSignal}
              isConnected={connectedPoints.has('PULSE:0')}
              isConnectingSource={connectingSource?.type === 'MANUAL_PULSE'}
              onSelect={onSelectTerminal}
              registerCoord={registerCoord}
              unregisterCoord={unregisterCoord}
              terminalColor="yellow"
              size="sm"
              tooltip="Manual Single Pulse Output Terminal"
            />
          </div>

          {/* Auxiliary CONST HIGH & LOW */}
          <div className="flex flex-col items-center p-1.5 rounded bg-slate-900/60 border border-slate-800 flex-1">
            <span className="font-mono text-[9px] text-slate-400 mb-1">LOGIC SOURCES</span>
            <div className="flex space-x-2">
              <PinTerminal
                point={{ type: 'CONST_HIGH', terminalIndex: 0 }}
                label="HIGH"
                subLabel="1"
                signalState="1"
                isConnected={connectedPoints.has('HIGH:0')}
                isConnectingSource={connectingSource?.type === 'CONST_HIGH'}
                onSelect={onSelectTerminal}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                terminalColor="red"
                size="sm"
                tooltip="Constant Logic HIGH (+5V)"
              />
              <PinTerminal
                point={{ type: 'CONST_LOW', terminalIndex: 0 }}
                label="LOW"
                subLabel="0"
                signalState="0"
                isConnected={connectedPoints.has('LOW:0')}
                isConnectingSource={connectingSource?.type === 'CONST_LOW'}
                onSelect={onSelectTerminal}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                terminalColor="black"
                size="sm"
                tooltip="Constant Logic LOW (0V)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
