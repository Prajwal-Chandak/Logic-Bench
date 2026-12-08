import React from 'react';
import { ConnectionPoint } from '../../types/circuit';
import { PinTerminal } from './PinTerminal';

interface SevenSegmentSectionProps {
  displays: {
    A: boolean;
    B: boolean;
    C: boolean;
    D: boolean;
    E: boolean;
    F: boolean;
    G: boolean;
    DP: boolean;
  }[];
  onSelectTerminal: (point: ConnectionPoint) => void;
  connectingSource: ConnectionPoint | null;
  registerCoord: (key: string, x: number, y: number) => void;
  unregisterCoord: (key: string) => void;
  connectedPoints: Set<string>;
}

export const SevenSegmentSection: React.FC<SevenSegmentSectionProps> = ({
  displays,
  onSelectTerminal,
  connectingSource,
  registerCoord,
  unregisterCoord,
  connectedPoints
}) => {
  const segmentsList: ('A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'DP')[] = [
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'DP'
  ];

  return (
    <div className="trainer-panel p-3 rounded-lg border border-slate-700/80 shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-700/60">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 shadow-[0_0_8px_#f59e0b]"></span>
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-200">
            Seven-Segment Display Modules (DISP-1 & DISP-2)
          </h3>
        </div>
        <span className="font-mono text-[10px] text-slate-400">
          COMMON CATHODE • INDIVIDUAL SEGMENT INPUTS (A to G, DP)
        </span>
      </div>

      {/* Displays Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displays.map((disp, dispIdx) => {
          // Calculate decoded number or hex if standard segments are lit
          return (
            <div
              key={dispIdx}
              className="flex items-center space-x-4 p-2 rounded bg-slate-900/80 border border-slate-800"
            >
              {/* Photorealistic 7-Segment Digital Display Box */}
              <div className="relative w-24 h-36 bg-black rounded border-2 border-slate-700 p-2 shadow-inner flex items-center justify-center">
                <svg viewBox="0 0 100 150" className="w-full h-full filter drop-shadow">
                  {/* Segment a (top horizontal) */}
                  <polygon
                    points="20,15 80,15 72,25 28,25"
                    className={disp.A ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment b (top right vertical) */}
                  <polygon
                    points="82,18 82,68 74,62 74,26"
                    className={disp.B ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment c (bottom right vertical) */}
                  <polygon
                    points="82,78 82,128 74,120 74,84"
                    className={disp.C ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment d (bottom horizontal) */}
                  <polygon
                    points="20,131 80,131 72,121 28,121"
                    className={disp.D ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment e (bottom left vertical) */}
                  <polygon
                    points="18,78 26,84 26,120 18,128"
                    className={disp.E ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment f (top left vertical) */}
                  <polygon
                    points="18,18 26,26 26,62 18,68"
                    className={disp.F ? 'seg-on' : 'seg-off'}
                  />
                  {/* Segment g (middle horizontal) */}
                  <polygon
                    points="24,73 76,73 71,78 29,78 24,73"
                    className={disp.G ? 'seg-on' : 'seg-off'}
                  />
                  {/* DP (decimal point) */}
                  <circle
                    cx="90"
                    cy="126"
                    r="5"
                    className={disp.DP ? 'seg-on' : 'seg-off'}
                  />
                </svg>

                {/* Display Label Badge */}
                <span className="absolute bottom-1 left-2 font-mono text-[9px] text-slate-500 font-bold">
                  DISP-{dispIdx + 1}
                </span>
              </div>

              {/* Pin Terminal Connections for A, B, C, D, E, F, G, DP */}
              <div className="flex-1">
                <span className="text-[10px] font-mono text-slate-400 font-semibold mb-1 block">
                  Segment Terminals:
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {segmentsList.map((seg) => {
                    const point: ConnectionPoint = {
                      type: 'SEVEN_SEG_PIN',
                      displayIndex: dispIdx,
                      segment: seg
                    };
                    const isConnected = connectedPoints.has(`7SEG:${dispIdx}:${seg}`);
                    const isSource =
                      connectingSource?.type === 'SEVEN_SEG_PIN' &&
                      connectingSource.displayIndex === dispIdx &&
                      connectingSource.segment === seg;

                    return (
                      <div key={seg} className="flex flex-col items-center">
                        <PinTerminal
                          point={point}
                          label={seg}
                          signalState={disp[seg] ? '1' : '0'}
                          isConnected={isConnected}
                          isConnectingSource={isSource}
                          onSelect={onSelectTerminal}
                          registerCoord={registerCoord}
                          unregisterCoord={unregisterCoord}
                          terminalColor="yellow"
                          size="sm"
                          tooltip={`Display ${dispIdx + 1} Segment ${seg} Pin`}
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
