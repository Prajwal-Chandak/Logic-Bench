import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ConnectionPoint,
  ICInstance,
  LogicValue,
  SimulationResult,
  Wire
} from '../../types/circuit';
import { runSimulation } from '../../simulation/engine';
import { PointCoord, WIRE_COLORS } from '../../simulation/wiring';
import { TopToolbar } from './TopToolbar';
import { InputSection } from './InputSection';
import { OutputSection } from './OutputSection';
import { SevenSegmentSection } from './SevenSegmentSection';
import { PowerClockSection } from './PowerClockSection';
import { ICSocketArea } from './ICSocketArea';
import { WiringOverlay } from './WiringOverlay';
import { AddICModal } from '../modals/AddICModal';
import { DebugModal } from '../modals/DebugModal';
import { TruthTableModal } from '../modals/TruthTableModal';
import { TimingDiagramModal } from '../modals/TimingDiagramModal';
import { DatasheetModal } from '../modals/DatasheetModal';
import { SaveLoadModal, SavedCircuitItem } from '../modals/SaveLoadModal';
import { ConnectionsModal } from '../modals/ConnectionsModal';
import { getICDefinition } from '../../simulation/icRegistry';

interface TrainerKitProps {
  initialCircuit?: SavedCircuitItem | null;
  onClearInitialCircuit?: () => void;
}

export const TrainerKit: React.FC<TrainerKitProps> = ({
  initialCircuit,
  onClearInitialCircuit
}) => {
  // Container ref for SVG relative coordinate mapping
  const containerRef = useRef<HTMLDivElement>(null);

  // Hardware State
  const [powerOn, setPowerOn] = useState<boolean>(true);
  const [inputSwitches, setInputSwitches] = useState<boolean[]>(Array(16).fill(false));
  const [clockFrequency, setClockFrequency] = useState<number>(1);
  const [clockSignal, setClockSignal] = useState<LogicValue>('0');
  const [manualPulseSignal, setManualPulseSignal] = useState<LogicValue>('0');
  const [icBases, setIcBases] = useState<(ICInstance | null)[]>(Array(6).fill(null));
  const [wires, setWires] = useState<Wire[]>([]);
  const [activeWireColor, setActiveWireColor] = useState<string>(WIRE_COLORS[2].hex); // Blue default
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [connectingSource, setConnectingSource] = useState<ConnectionPoint | null>(null);

  // Undo / Redo Stacks
  const [undoStack, setUndoStack] = useState<{ icBases: (ICInstance | null)[]; wires: Wire[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ icBases: (ICInstance | null)[]; wires: Wire[] }[]>([]);

  // Modals state
  const [addICModalOpen, setAddICModalOpen] = useState(false);
  const [targetBaseIndex, setTargetBaseIndex] = useState(0);
  const [debugModalOpen, setDebugModalOpen] = useState(false);
  const [truthTableModalOpen, setTruthTableModalOpen] = useState(false);
  const [timingModalOpen, setTimingModalOpen] = useState(false);
  const [datasheetModalOpen, setDatasheetModalOpen] = useState(false);
  const [datasheetICId, setDatasheetICId] = useState('7408');
  const [saveLoadModalOpen, setSaveLoadModalOpen] = useState(false);
  const [connectionsModalOpen, setConnectionsModalOpen] = useState(false);

  // Coordinates Map for Terminal Sockets
  const coordsMapRef = useRef<Map<string, PointCoord>>(new Map());
  const [, setCoordUpdateTrigger] = useState(0);

  const registerCoord = useCallback((key: string, x: number, y: number) => {
    coordsMapRef.current.set(key, { x, y });
    setCoordUpdateTrigger((v) => v + 1);
  }, []);

  const unregisterCoord = useCallback((key: string) => {
    coordsMapRef.current.delete(key);
  }, []);

  // React to initialCircuit passed from experiments or saved circuits
  useEffect(() => {
    if (initialCircuit) {
      handleLoadCircuit(initialCircuit);
      if (onClearInitialCircuit) onClearInitialCircuit();
    }
  }, [initialCircuit]);

  // Save state snapshot for undo
  const pushUndoSnapshot = () => {
    setUndoStack((prev) => [
      ...prev.slice(-20),
      {
        icBases: JSON.parse(JSON.stringify(icBases)),
        wires: [...wires]
      }
    ]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      {
        icBases: JSON.parse(JSON.stringify(icBases)),
        wires: [...wires]
      }
    ]);
    setUndoStack((prev) => prev.slice(0, -1));
    setIcBases(last.icBases);
    setWires(last.wires);
    setSelectedWireId(null);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      {
        icBases: JSON.parse(JSON.stringify(icBases)),
        wires: [...wires]
      }
    ]);
    setRedoStack((prev) => prev.slice(0, -1));
    setIcBases(next.icBases);
    setWires(next.wires);
    setSelectedWireId(null);
  };

  // Run Real-Time Digital Simulation Engine
  const simulationResult: SimulationResult = runSimulation({
    powerOn,
    strictPowerRequired: false,
    inputSwitches,
    clockSignal,
    manualPulseSignal,
    icBases,
    wires,
    numSevenSegments: 2
  });

  // Automatic Clock Generator Timer
  useEffect(() => {
    if (!powerOn) return;
    // Period in ms = (1000 / freq) / 2 for half-period toggle
    const periodMs = Math.max((1000 / clockFrequency) / 2, 1);
    const interval = setInterval(() => {
      setClockSignal((prev) => (prev === '1' ? '0' : '1'));
    }, periodMs);
    return () => clearInterval(interval);
  }, [powerOn, clockFrequency]);

  // Terminal Pin Click Handler (Interactive Wiring System)
  const handleSelectTerminal = (point: ConnectionPoint) => {
    if (!connectingSource) {
      // Start connection
      setConnectingSource(point);
    } else {
      // Complete connection if valid and not the same terminal
      if (
        connectingSource.type === point.type &&
        connectingSource.icBaseIndex === point.icBaseIndex &&
        connectingSource.pinNumber === point.pinNumber &&
        connectingSource.portIndex === point.portIndex &&
        connectingSource.terminalIndex === point.terminalIndex &&
        connectingSource.segment === point.segment
      ) {
        setConnectingSource(null);
        return;
      }

      pushUndoSnapshot();

      const newWire: Wire = {
        id: `wire_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        from: connectingSource,
        to: point,
        color: activeWireColor
      };

      setWires((prev) => [...prev, newWire]);
      setConnectingSource(null);
    }
  };

  const handleDeleteWire = (wireId: string) => {
    pushUndoSnapshot();
    setWires((prev) => prev.filter((w) => w.id !== wireId));
    if (selectedWireId === wireId) setSelectedWireId(null);
  };

  const handleToggleInputSwitch = (index: number) => {
    setInputSwitches((prev) => {
      const copy = [...prev];
      copy[index] = !copy[index];
      return copy;
    });
  };

  const handleGenerateManualPulse = () => {
    setManualPulseSignal('1');
    setTimeout(() => {
      setManualPulseSignal('0');
    }, 150);
  };

  const handleInsertIC = (baseIndex: number, icId: string) => {
    pushUndoSnapshot();
    const def = getICDefinition(icId);
    if (!def) return;

    setIcBases((prev) => {
      const copy = [...prev];
      copy[baseIndex] = {
        id: `ic_instance_${Date.now()}`,
        baseIndex,
        icType: def.id,
        state: def.createInitialState ? def.createInitialState() : undefined
      };
      return copy;
    });
  };

  const handleRemoveIC = (baseIndex: number) => {
    pushUndoSnapshot();
    // Remove IC
    setIcBases((prev) => {
      const copy = [...prev];
      copy[baseIndex] = null;
      return copy;
    });
    // Clean up all wires connected to this IC
    setWires((prev) =>
      prev.filter(
        (w) =>
          !(w.from.type === 'IC_PIN' && w.from.icBaseIndex === baseIndex) &&
          !(w.to.type === 'IC_PIN' && w.to.icBaseIndex === baseIndex)
      )
    );
  };

  const handleResetCircuit = () => {
    if (window.confirm('Reset Trainer Kit? This will remove all placed ICs and jumper wires.')) {
      pushUndoSnapshot();
      setWires([]);
      setIcBases(Array(6).fill(null));
      setInputSwitches(Array(16).fill(false));
      setSelectedWireId(null);
      setConnectingSource(null);
    }
  };

  const handleLoadCircuit = (saved: SavedCircuitItem) => {
    pushUndoSnapshot();
    // Reconstruct IC bases
    const newBases: (ICInstance | null)[] = Array(6).fill(null);
    saved.icPlacements.forEach((p) => {
      const def = getICDefinition(p.icType);
      if (def) {
        newBases[p.baseIndex] = {
          id: `ic_instance_${Date.now()}_${p.baseIndex}`,
          baseIndex: p.baseIndex,
          icType: def.id,
          state: def.createInitialState ? def.createInitialState() : undefined
        };
      }
    });

    setIcBases(newBases);
    setWires(saved.wires);
    setInputSwitches(saved.inputSwitches || Array(16).fill(false));
    setClockFrequency(saved.clockFrequency || 1);
    setSelectedWireId(null);
    setConnectingSource(null);
  };

  // Connected points set for visual highlighting
  const connectedPoints = new Set<string>();
  wires.forEach((w) => {
    const fromKey = `${w.from.type}:${w.from.icBaseIndex ?? w.from.portIndex ?? w.from.terminalIndex ?? ''}`;
    const toKey = `${w.to.type}:${w.to.icBaseIndex ?? w.to.portIndex ?? w.to.terminalIndex ?? ''}`;
    connectedPoints.add(fromKey);
    connectedPoints.add(toKey);
  });

  return (
    <div className="flex flex-col space-y-4 max-w-7xl mx-auto pb-10">
      {/* Top Controls Toolbar */}
      <TopToolbar
        powerOn={powerOn}
        onTogglePower={() => setPowerOn(!powerOn)}
        onAddIC={() => {
          setTargetBaseIndex(0);
          setAddICModalOpen(true);
        }}
        onRemoveSelectedIC={() => {}}
        onDisconnectSelectedWire={() => {
          if (selectedWireId) handleDeleteWire(selectedWireId);
        }}
        selectedWireId={selectedWireId}
        onShowConnections={() => setConnectionsModalOpen(true)}
        wireCount={wires.length}
        onDebugCircuit={() => setDebugModalOpen(true)}
        issueCount={simulationResult.diagnostics.filter((d) => d.severity === 'error' || d.severity === 'warning').length}
        onShowDatasheets={() => {
          setDatasheetICId('7408');
          setDatasheetModalOpen(true);
        }}
        onGenerateTruthTable={() => setTruthTableModalOpen(true)}
        onGenerateTimingDiagram={() => setTimingModalOpen(true)}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSaveCircuit={() => setSaveLoadModalOpen(true)}
        onResetCircuit={handleResetCircuit}
        activeWireColor={activeWireColor}
        onChangeWireColor={setActiveWireColor}
      />

      {/* Main Trainer Kit Instrument Panel (Realistic Casing) */}
      <div
        ref={containerRef}
        className="trainer-chassis p-4 md:p-6 rounded-2xl border-4 border-slate-800 shadow-2xl relative select-none"
      >
        {/* Chassis Corner Screws */}
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full bg-slate-700 border border-slate-900 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-slate-900 rotate-45"></div>
        </div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-slate-700 border border-slate-900 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-slate-900 -rotate-45"></div>
        </div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full bg-slate-700 border border-slate-900 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-slate-900 -rotate-45"></div>
        </div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full bg-slate-700 border border-slate-900 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-slate-900 rotate-45"></div>
        </div>

        {/* SVG Wiring Canvas Overlay */}
        <WiringOverlay
          wires={wires}
          wireStates={simulationResult.wireStates}
          selectedWireId={selectedWireId}
          onSelectWire={setSelectedWireId}
          onDeleteWire={handleDeleteWire}
          connectingSource={connectingSource}
          onCancelConnecting={() => setConnectingSource(null)}
          coordsMap={coordsMapRef.current}
          containerRef={containerRef}
          activeWireColor={activeWireColor}
        />

        {/* Panel Workstation Subsections */}
        <div className="space-y-4">
          {/* Row 1: Output Port Section & Seven-Segment Displays */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <OutputSection
                outputPortStates={simulationResult.outputPortStates}
                onSelectTerminal={handleSelectTerminal}
                connectingSource={connectingSource}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                connectedPoints={connectedPoints}
                pinVoltages={simulationResult.pinVoltages}
              />
            </div>
            <div>
              <SevenSegmentSection
                displays={simulationResult.sevenSegmentStates}
                onSelectTerminal={handleSelectTerminal}
                connectingSource={connectingSource}
                registerCoord={registerCoord}
                unregisterCoord={unregisterCoord}
                connectedPoints={connectedPoints}
              />
            </div>
          </div>

          {/* Row 2: Central IC Socket Breadboard Area (6 IC bases) */}
          <ICSocketArea
            icBases={icBases}
            onInsertIC={(baseIdx) => {
              setTargetBaseIndex(baseIdx);
              setAddICModalOpen(true);
            }}
            onRemoveIC={handleRemoveIC}
            onViewDatasheet={(icId) => {
              setDatasheetICId(icId);
              setDatasheetModalOpen(true);
            }}
            onSelectTerminal={handleSelectTerminal}
            connectingSource={connectingSource}
            registerCoord={registerCoord}
            unregisterCoord={unregisterCoord}
            connectedPoints={connectedPoints}
            pinVoltages={simulationResult.pinVoltages}
            icPowerStatus={simulationResult.icPowerStatus}
          />

          {/* Row 3: Power Supply, Clock Generator & Manual Pulse */}
          <PowerClockSection
            clockSignal={clockSignal}
            clockFrequency={clockFrequency}
            onChangeClockFreq={setClockFrequency}
            manualPulseSignal={manualPulseSignal}
            onGenerateManualPulse={handleGenerateManualPulse}
            onToggleManualLevel={() => {}}
            onSelectTerminal={handleSelectTerminal}
            connectingSource={connectingSource}
            registerCoord={registerCoord}
            unregisterCoord={unregisterCoord}
            connectedPoints={connectedPoints}
          />

          {/* Row 4: Input Port Switches (Input 0 to Input 15) */}
          <InputSection
            inputSwitches={inputSwitches}
            onToggleSwitch={handleToggleInputSwitch}
            onSelectTerminal={handleSelectTerminal}
            connectingSource={connectingSource}
            registerCoord={registerCoord}
            unregisterCoord={unregisterCoord}
            connectedPoints={connectedPoints}
            pinVoltages={simulationResult.pinVoltages}
          />
        </div>
      </div>

      {/* Modals */}
      <AddICModal
        isOpen={addICModalOpen}
        onClose={() => setAddICModalOpen(false)}
        selectedBaseIndex={targetBaseIndex}
        onSelectBase={setTargetBaseIndex}
        onInsertIC={handleInsertIC}
        currentBases={icBases}
      />

      <DebugModal
        isOpen={debugModalOpen}
        onClose={() => setDebugModalOpen(false)}
        diagnostics={simulationResult.diagnostics}
        powerOn={powerOn}
        activeWireCount={wires.length}
        activeICCount={icBases.filter(Boolean).length}
      />

      <TruthTableModal
        isOpen={truthTableModalOpen}
        onClose={() => setTruthTableModalOpen(false)}
        wires={wires}
        icBases={icBases}
        powerOn={powerOn}
      />

      <TimingDiagramModal
        isOpen={timingModalOpen}
        onClose={() => setTimingModalOpen(false)}
        wires={wires}
        icBases={icBases}
        powerOn={powerOn}
        inputSwitches={inputSwitches}
      />

      <DatasheetModal
        isOpen={datasheetModalOpen}
        onClose={() => setDatasheetModalOpen(false)}
        initialICId={datasheetICId}
      />

      <SaveLoadModal
        isOpen={saveLoadModalOpen}
        onClose={() => setSaveLoadModalOpen(false)}
        currentCircuit={{
          icBases,
          wires,
          inputSwitches,
          clockFrequency
        }}
        onLoadCircuit={handleLoadCircuit}
      />

      <ConnectionsModal
        isOpen={connectionsModalOpen}
        onClose={() => setConnectionsModalOpen(false)}
        wires={wires}
        icBases={icBases}
        inputSwitches={inputSwitches}
        pinVoltages={simulationResult.pinVoltages}
        selectedWireId={selectedWireId}
        onSelectWire={(id) => {
          setSelectedWireId(id);
        }}
        onDeleteWire={(id) => {
          handleDeleteWire(id);
        }}
        onClearAllWires={() => {
          pushUndoSnapshot();
          setWires([]);
          setSelectedWireId(null);
        }}
        powerOn={powerOn}
      />
    </div>
  );
};
