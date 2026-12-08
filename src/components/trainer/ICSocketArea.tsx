import React from 'react';
import { ConnectionPoint, ICInstance, LogicValue, PinDefinition } from '../../types/circuit';
import { getICDefinition } from '../../simulation/icRegistry';
import { PinTerminal } from './PinTerminal';
import { Plus, Trash2, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ICSocketAreaProps {
  icBases: (ICInstance | null)[];
  onInsertIC: (baseIndex: number) => void;
  onRemoveIC: (baseIndex: number) => void;
  onViewDatasheet: (icId: string) => void;
  onSelectTerminal: (point: ConnectionPoint) => void;
  connectingSource: ConnectionPoint | null;
  registerCoord: (key: string, x: number, y: number) => void;
  unregisterCoord: (key: string) => void;
  connectedPoints: Set<string>;
  pinVoltages: Record<string, LogicValue>;
  icPowerStatus: Record<number, { vccConnected: boolean; gndConnected: boolean; powered: boolean }>;
}

export const ICSocketArea: React.FC<ICSocketAreaProps> = ({
  icBases,
  onInsertIC,
  onRemoveIC,
  onViewDatasheet,
  onSelectTerminal,
  connectingSource,
  registerCoord,
  unregisterCoord,
  connectedPoints,
  pinVoltages,
  icPowerStatus
}) => {
  return (
    <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-700/60">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
            IC Placement Area • Multi-Base DIP Sockets (Base 1 to Base 6)
          </h3>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          UNIVERSAL 14 / 16 / 20-PIN ZIF IC BASES • TTL 74LS / 74HC SERIES
        </span>
      </div>

      {/* 6 IC Bases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {icBases.map((ic, baseIdx) => {
          const def = ic ? getICDefinition(ic.icType) : undefined;
          const powerInfo = icPowerStatus[baseIdx];
          const pinCount = def ? def.pinCount : 14;
          const halfPins = pinCount / 2;

          // Pins on left: 1 to halfPins (e.g. 1..7 for 14-pin, 1..8 for 16-pin)
          // Pins on right: pinCount down to halfPins + 1 (e.g. 14..8 for 14-pin, 16..9 for 16-pin)
          const leftPins = def
            ? def.pins.slice(0, halfPins)
            : Array.from({ length: 7 }, (_, i) => ({ pinNumber: i + 1, label: `P${i + 1}`, type: 'INPUT' as const }));

          const rightPins = def
            ? def.pins.slice(halfPins).reverse()
            : Array.from({ length: 7 }, (_, i) => ({ pinNumber: 14 - i, label: `P${14 - i}`, type: 'INPUT' as const }));

          return (
            <div
              key={baseIdx}
              className={`
                flex flex-col rounded-md border p-2 transition-all relative
                ${ic 
                  ? 'bg-slate-900/90 border-slate-700 shadow-md' 
                  : 'bg-slate-950/50 border-dashed border-slate-800 hover:border-slate-700'}
              `}
            >
              {/* Socket Title Bar */}
              <div className="flex items-center justify-between pb-1 mb-2 border-b border-slate-800 text-[10px]">
                <div className="flex items-center space-x-1.5">
                  <span className="font-mono font-bold text-slate-400">
                    BASE {baseIdx + 1}
                  </span>
                  {def && (
                    <span className="font-mono px-1.5 py-0.5 rounded bg-blue-950/80 text-blue-300 font-bold border border-blue-800/80">
                      {def.id}
                    </span>
                  )}
                </div>

                {ic && def ? (
                  <div className="flex items-center space-x-1">
                    {/* Power status icon */}
                    {powerInfo?.powered ? (
                      <span title="IC Powered (VCC & GND connected)" className="text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span title="Power warning: VCC or GND missing" className="text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                      </span>
                    )}

                    {/* Datasheet button */}
                    <button
                      type="button"
                      onClick={() => onViewDatasheet(def.id)}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="View IC Datasheet"
                    >
                      <FileText className="w-3 h-3" />
                    </button>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => onRemoveIC(baseIdx)}
                      className="p-1 rounded bg-red-950/80 hover:bg-red-900 text-red-300 transition-colors"
                      title="Remove IC and connected wires"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onInsertIC(baseIdx)}
                    className="flex items-center space-x-1 px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-[9px] font-bold transition-all shadow-sm cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    <span>INSERT IC</span>
                  </button>
                )}
              </div>

              {/* Realistic DIP Socket & Pin Layout */}
              <div className="flex items-stretch justify-between my-auto py-1">
                {/* Left Pin Column (1 to 7/8) */}
                <div className="flex flex-col justify-between space-y-1">
                  {leftPins.map((p: PinDefinition) => {
                    const point: ConnectionPoint = {
                      type: 'IC_PIN',
                      icBaseIndex: baseIdx,
                      pinNumber: p.pinNumber
                    };
                    const isConnected = connectedPoints.has(`IC:${baseIdx}:PIN:${p.pinNumber}`);
                    const isSource =
                      connectingSource?.type === 'IC_PIN' &&
                      connectingSource.icBaseIndex === baseIdx &&
                      connectingSource.pinNumber === p.pinNumber;
                    const signal = pinVoltages[`IC:${baseIdx}:PIN:${p.pinNumber}`];

                    return (
                      <div key={p.pinNumber} className="flex items-center space-x-1">
                        <PinTerminal
                          point={point}
                          label={String(p.pinNumber)}
                          subLabel={p.label}
                          signalState={signal}
                          isConnected={isConnected}
                          isConnectingSource={isSource}
                          onSelect={onSelectTerminal}
                          registerCoord={registerCoord}
                          unregisterCoord={unregisterCoord}
                          terminalColor={p.type === 'VCC' ? 'red' : p.type === 'GND' ? 'black' : p.type === 'CLOCK' ? 'yellow' : 'default'}
                          size="sm"
                          tooltip={`Pin ${p.pinNumber} (${p.label}): ${p.description || p.type}`}
                          inverted={p.inverted}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Central DIP IC Package / Socket Well */}
                <div className="flex-1 mx-2 flex flex-col items-center justify-between rounded bg-slate-950 border-2 border-slate-700 relative p-1 shadow-inner select-none min-h-[160px]">
                  {/* Top Notch on DIP Package */}
                  <div className="w-5 h-2.5 rounded-b-full bg-slate-900 border-b border-x border-slate-600 mb-1"></div>

                  {/* Silkscreen Brand & Part Number */}
                  {ic && def ? (
                    <div className="flex flex-col items-center justify-center my-auto text-center px-1">
                      {/* Pin 1 orientation dot */}
                      <div className="absolute top-3 left-2 w-1.5 h-1.5 rounded-full bg-slate-700"></div>

                      <span className="font-mono text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                        TI / LOGICBENCH
                      </span>
                      <span className="font-mono text-xs font-extrabold text-slate-200 tracking-wider">
                        {def.aliases?.[3] || `SN74LS${def.id}N`}
                      </span>
                      <span className="font-mono text-[8px] text-slate-400 mt-0.5 line-clamp-2">
                        {def.description}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center my-auto text-center py-6">
                      <span className="font-mono text-[9px] text-slate-600 font-semibold mb-2">
                        EMPTY SOCKET
                      </span>
                      <button
                        type="button"
                        onClick={() => onInsertIC(baseIdx)}
                        className="px-2 py-1 rounded bg-slate-900 border border-slate-700 hover:border-blue-500 hover:text-blue-400 font-mono text-[9px] text-slate-400 transition-colors"
                      >
                        + Place IC
                      </button>
                    </div>
                  )}

                  {/* Bottom packaging text */}
                  <div className="font-mono text-[7px] text-slate-600 pb-0.5">
                    DIP-{pinCount}
                  </div>
                </div>

                {/* Right Pin Column (14/16 down to 8/9) */}
                <div className="flex flex-col justify-between space-y-1">
                  {rightPins.map((p: PinDefinition) => {
                    const point: ConnectionPoint = {
                      type: 'IC_PIN',
                      icBaseIndex: baseIdx,
                      pinNumber: p.pinNumber
                    };
                    const isConnected = connectedPoints.has(`IC:${baseIdx}:PIN:${p.pinNumber}`);
                    const isSource =
                      connectingSource?.type === 'IC_PIN' &&
                      connectingSource.icBaseIndex === baseIdx &&
                      connectingSource.pinNumber === p.pinNumber;
                    const signal = pinVoltages[`IC:${baseIdx}:PIN:${p.pinNumber}`];

                    return (
                      <div key={p.pinNumber} className="flex items-center space-x-1">
                        <PinTerminal
                          point={point}
                          label={String(p.pinNumber)}
                          subLabel={p.label}
                          signalState={signal}
                          isConnected={isConnected}
                          isConnectingSource={isSource}
                          onSelect={onSelectTerminal}
                          registerCoord={registerCoord}
                          unregisterCoord={unregisterCoord}
                          terminalColor={p.type === 'VCC' ? 'red' : p.type === 'GND' ? 'black' : p.type === 'CLOCK' ? 'yellow' : 'default'}
                          size="sm"
                          tooltip={`Pin ${p.pinNumber} (${p.label}): ${p.description || p.type}`}
                          inverted={p.inverted}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
