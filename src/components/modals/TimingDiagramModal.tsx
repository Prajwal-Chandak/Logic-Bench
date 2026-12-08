import React, { useState, useEffect, useRef } from 'react';
import { ICInstance, LogicValue, Wire } from '../../types/circuit';
import { runSimulation } from '../../simulation/engine';
import { LineChart, X, Play, Pause, StepForward, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

interface TimingDiagramModalProps {
  isOpen: boolean;
  onClose: () => void;
  wires: Wire[];
  icBases: (ICInstance | null)[];
  powerOn: boolean;
  inputSwitches: boolean[];
}

interface WaveformPoint {
  time: number;
  clk: LogicValue;
  inputs: Record<number, LogicValue>;
  outputs: Record<number, LogicValue>;
}

export const TimingDiagramModal: React.FC<TimingDiagramModalProps> = ({
  isOpen,
  onClose,
  wires,
  icBases,
  powerOn,
  inputSwitches
}) => {
  const [history, setHistory] = useState<WaveformPoint[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [currentClk, setCurrentClk] = useState<LogicValue>('0');
  const simBasesRef = useRef<(ICInstance | null)[]>([]);
  const timeStepRef = useRef(0);

  // Initialize isolated simulation bases
  useEffect(() => {
    if (!isOpen) {
      setIsPlaying(false);
      return;
    }

    simBasesRef.current = icBases.map((ic) =>
      ic ? { ...ic, state: typeof ic.state === 'object' ? { ...ic.state } : ic.state } : null
    );

    // Initial snapshot
    timeStepRef.current = 0;
    const initialSim = runSimulation({
      powerOn: true,
      strictPowerRequired: false,
      inputSwitches,
      clockSignal: '0',
      manualPulseSignal: '0',
      icBases: simBasesRef.current,
      wires
    });

    const activeInputs: Record<number, LogicValue> = {};
    for (let i = 0; i < 8; i++) activeInputs[i] = inputSwitches[i] ? '1' : '0';

    const activeOutputs: Record<number, LogicValue> = {};
    for (let i = 0; i < 8; i++) activeOutputs[i] = initialSim.outputPortStates[i];

    setHistory([
      {
        time: 0,
        clk: '0',
        inputs: activeInputs,
        outputs: activeOutputs
      }
    ]);
  }, [isOpen, wires, icBases, inputSwitches]);

  // Advance single clock tick
  const stepClock = () => {
    const nextClk: LogicValue = currentClk === '0' ? '1' : '0';
    setCurrentClk(nextClk);
    timeStepRef.current += 1;

    const sim = runSimulation({
      powerOn: true,
      strictPowerRequired: false,
      inputSwitches,
      clockSignal: nextClk,
      manualPulseSignal: '0',
      icBases: simBasesRef.current,
      wires
    });

    const activeInputs: Record<number, LogicValue> = {};
    for (let i = 0; i < 8; i++) activeInputs[i] = inputSwitches[i] ? '1' : '0';

    const activeOutputs: Record<number, LogicValue> = {};
    for (let i = 0; i < 8; i++) activeOutputs[i] = sim.outputPortStates[i];

    setHistory((prev) => [
      ...prev.slice(-32), // Keep last 32 points
      {
        time: timeStepRef.current,
        clk: nextClk,
        inputs: activeInputs,
        outputs: activeOutputs
      }
    ]);
  };

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      stepClock();
    }, 400);
    return () => clearInterval(interval);
  }, [isPlaying, currentClk]);

  const handleReset = () => {
    setIsPlaying(false);
    timeStepRef.current = 0;
    setCurrentClk('0');
    setHistory([]);
  };

  if (!isOpen) return null;

  // Channels to plot: CLK, IN0..IN3, OUT0..OUT3
  const channels = [
    { name: 'CLK', color: '#eab308', getVal: (p: WaveformPoint) => p.clk },
    { name: 'IN 0', color: '#3b82f6', getVal: (p: WaveformPoint) => p.inputs[0] ?? '0' },
    { name: 'IN 1', color: '#3b82f6', getVal: (p: WaveformPoint) => p.inputs[1] ?? '0' },
    { name: 'OUT 0', color: '#ef4444', getVal: (p: WaveformPoint) => p.outputs[0] ?? '0' },
    { name: 'OUT 1', color: '#ef4444', getVal: (p: WaveformPoint) => p.outputs[1] ?? '0' },
    { name: 'OUT 2', color: '#ef4444', getVal: (p: WaveformPoint) => p.outputs[2] ?? '0' },
    { name: 'OUT 3', color: '#ef4444', getVal: (p: WaveformPoint) => p.outputs[3] ?? '0' },
  ];

  const colWidth = 28 * zoom;
  const channelHeight = 36;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-4xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <LineChart className="w-5 h-5 text-purple-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Logic Timing Diagram / Oscilloscope
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-slate-950/40 text-xs font-mono">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded font-bold transition-colors ${
                isPlaying ? 'bg-amber-600 text-white' : 'bg-emerald-600 text-white hover:bg-emerald-500'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Auto Clock'}</span>
            </button>

            <button
              type="button"
              onClick={stepClock}
              disabled={isPlaying}
              className="flex items-center space-x-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-50 transition-colors"
            >
              <StepForward className="w-3.5 h-3.5" />
              <span>Step Pulse</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-slate-400 font-bold">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Waveform Renderer */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-4 bg-slate-950 font-mono">
          <div className="min-w-fit flex">
            {/* Left Channel Names */}
            <div className="w-24 flex-shrink-0 border-r border-slate-800 pr-2 select-none">
              <div className="h-6 mb-2"></div>
              {channels.map((ch, idx) => (
                <div
                  key={idx}
                  className="h-9 flex items-center justify-between text-xs font-bold"
                  style={{ color: ch.color }}
                >
                  <span>{ch.name}</span>
                </div>
              ))}
            </div>

            {/* Waveform Canvas / SVG Tracks */}
            <div className="flex-1 pl-4 relative">
              {/* Time grid header */}
              <div className="h-6 mb-2 flex items-center text-[10px] text-slate-500 border-b border-slate-800">
                {history.map((pt, tIdx) => (
                  <div key={tIdx} style={{ width: colWidth }} className="text-center">
                    T{pt.time}
                  </div>
                ))}
              </div>

              {/* Channels Waveforms */}
              {channels.map((ch, chIdx) => {
                // Build SVG path
                let pathStr = '';
                history.forEach((pt, idx) => {
                  const val = ch.getVal(pt);
                  const isHigh = val === '1';
                  const x = idx * colWidth;
                  const y = isHigh ? 6 : 26; // High = 6, Low = 26

                  if (idx === 0) {
                    pathStr = `M ${x} ${y} L ${x + colWidth} ${y}`;
                  } else {
                    const prevVal = ch.getVal(history[idx - 1]);
                    const prevY = prevVal === '1' ? 6 : 26;
                    // Draw vertical transition then horizontal line
                    pathStr += ` L ${x} ${prevY} L ${x} ${y} L ${x + colWidth} ${y}`;
                  }
                });

                return (
                  <div key={chIdx} className="h-9 relative border-b border-slate-800/40">
                    <svg
                      className="w-full h-full overflow-visible"
                      style={{ height: channelHeight }}
                    >
                      {/* Grid background line for LOW (0) */}
                      <line
                        x1="0"
                        y1="26"
                        x2={history.length * colWidth}
                        y2="26"
                        stroke="#1e293b"
                        strokeDasharray="2 2"
                      />
                      {/* Digital Waveform Path */}
                      <path
                        d={pathStr}
                        fill="none"
                        stroke={ch.color}
                        strokeWidth="2"
                        strokeLinejoin="miter"
                      />
                    </svg>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
