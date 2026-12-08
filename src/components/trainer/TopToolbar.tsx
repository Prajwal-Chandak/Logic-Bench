import React from 'react';
import { 
  Power, PlusCircle, Trash2, Scissors, 
  Bug, FileText, Table, LineChart, 
  RotateCcw, RotateCw, Save, RefreshCw, 
  Palette, ListOrdered
} from 'lucide-react';
import { WIRE_COLORS } from '../../simulation/wiring';

interface TopToolbarProps {
  powerOn: boolean;
  onTogglePower: () => void;
  onAddIC: () => void;
  onRemoveSelectedIC: () => void;
  onDisconnectSelectedWire: () => void;
  selectedWireId: string | null;
  onShowConnections: () => void;
  wireCount: number;
  onDebugCircuit: () => void;
  issueCount: number;
  onShowDatasheets: () => void;
  onGenerateTruthTable: () => void;
  onGenerateTimingDiagram: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSaveCircuit: () => void;
  onResetCircuit: () => void;
  activeWireColor: string;
  onChangeWireColor: (colorHex: string) => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  powerOn,
  onTogglePower,
  onAddIC,
  onRemoveSelectedIC,
  onDisconnectSelectedWire,
  selectedWireId,
  onShowConnections,
  wireCount,
  onDebugCircuit,
  issueCount,
  onShowDatasheets,
  onGenerateTruthTable,
  onGenerateTimingDiagram,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSaveCircuit,
  onResetCircuit,
  activeWireColor,
  onChangeWireColor
}) => {
  return (
    <div className="trainer-panel p-2.5 rounded-lg border border-slate-700/80 shadow-lg flex flex-wrap items-center justify-between gap-2">
      {/* 1. Main Power Switch & Brand */}
      <div className="flex items-center space-x-3">
        {/* Realistic Power Rocker Switch */}
        <div className="flex items-center space-x-2 p-1.5 rounded-md bg-slate-900 border border-slate-800 shadow-inner">
          <button
            type="button"
            onClick={onTogglePower}
            className={`
              flex items-center space-x-1.5 px-3 py-1.5 rounded font-display text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md border
              ${powerOn
                ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'}
            `}
          >
            <Power className="w-4 h-4" />
            <span>{powerOn ? 'POWER ON' : 'POWER OFF'}</span>
          </button>

          {/* Power Status LED */}
          <span 
            className={`w-3 h-3 rounded-full border border-black transition-all ${
              powerOn ? 'led-green-on' : 'led-red-off'
            }`} 
            title={powerOn ? 'Trainer Kit 5V Rail Active' : 'Trainer Kit Powered Down'}
          />
        </div>

        {/* Brand Marking */}
        <div className="hidden sm:block">
          <h1 className="font-display text-sm font-black tracking-widest text-slate-100 flex items-center space-x-1">
            <span className="text-blue-500">LOGIC</span>
            <span>BENCH</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-950 text-blue-400 border border-blue-800 font-mono font-normal">
              PRO TRAINER KIT
            </span>
          </h1>
          <p className="font-mono text-[9px] text-slate-400">
            DIGITAL ELECTRONICS LABORATORY WORKSTATION
          </p>
        </div>
      </div>

      {/* 2. Primary Hardware Actions */}
      <div className="flex items-center space-x-1 sm:space-x-1.5">
        <button
          type="button"
          onClick={onAddIC}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-semibold shadow-sm transition-colors border border-blue-400/40 cursor-pointer"
          title="Place a new IC onto an IC Base"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Add IC</span>
        </button>

        <button
          type="button"
          onClick={onDisconnectSelectedWire}
          disabled={!selectedWireId}
          className={`flex items-center space-x-1 px-2.5 py-1.5 rounded font-mono text-xs font-semibold shadow-sm transition-colors border cursor-pointer ${
            selectedWireId
              ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400/40'
              : 'bg-slate-900 text-slate-500 border-slate-800 cursor-not-allowed opacity-60'
          }`}
          title="Disconnect currently selected wire (or press Delete key)"
        >
          <Scissors className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Disconnect Wire</span>
        </button>

        <button
          type="button"
          onClick={onShowConnections}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition-colors border border-slate-700 cursor-pointer"
          title="View all wire connections as a list for easy verification"
        >
          <ListOrdered className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden md:inline">Connections</span>
          {wireCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold text-[9px]">
              {wireCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onDebugCircuit}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition-colors border border-slate-700 cursor-pointer relative"
          title="Inspect Circuit Connections and Power Check"
        >
          <Bug className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">Debug</span>
          {issueCount > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold text-[9px]">
              {issueCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onShowDatasheets}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition-colors border border-slate-700 cursor-pointer"
          title="Open IC Datasheet & Pinouts Library"
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden md:inline">Datasheets</span>
        </button>

        <button
          type="button"
          onClick={onGenerateTruthTable}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition-colors border border-slate-700 cursor-pointer"
          title="Generate Truth Table from Active Circuit Inputs to Outputs"
        >
          <Table className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden md:inline">Truth Table</span>
        </button>

        <button
          type="button"
          onClick={onGenerateTimingDiagram}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-semibold transition-colors border border-slate-700 cursor-pointer"
          title="Generate Timing Diagram & Oscilloscope Waveforms"
        >
          <LineChart className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden md:inline">Waveforms</span>
        </button>
      </div>

      {/* 3. Wire Color Palette & Persistence Actions */}
      <div className="flex items-center space-x-1.5">
        {/* Wire Color Selector Chips */}
        <div className="flex items-center p-1 rounded bg-slate-900 border border-slate-800 space-x-1">
          <Palette className="w-3 h-3 text-slate-400 mr-0.5" />
          {WIRE_COLORS.slice(0, 6).map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => onChangeWireColor(c.hex)}
              className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                activeWireColor === c.hex ? 'scale-125 border-white ring-1 ring-blue-400' : 'border-slate-700'
              }`}
              style={{ backgroundColor: c.hex }}
              title={`Select ${c.name} Wire (${c.desc})`}
            />
          ))}
        </div>

        {/* Undo / Redo */}
        <div className="flex items-center space-x-0.5 bg-slate-900 p-0.5 rounded border border-slate-800">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-1.5 rounded hover:bg-slate-800 text-slate-300 transition-colors ${
              !canUndo ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            }`}
            title="Undo"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className={`p-1.5 rounded hover:bg-slate-800 text-slate-300 transition-colors ${
              !canRedo ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            }`}
            title="Redo"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Save Circuit */}
        <button
          type="button"
          onClick={onSaveCircuit}
          className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer transition-colors"
          title="Save or Export Circuit"
        >
          <Save className="w-3.5 h-3.5" />
        </button>

        {/* Reset All */}
        <button
          type="button"
          onClick={onResetCircuit}
          className="p-1.5 rounded bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-900 cursor-pointer transition-colors"
          title="Reset Circuit (Clear all wires & ICs)"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
