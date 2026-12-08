import React, { useState, useMemo } from 'react';
import { 
  ConnectionPoint, 
  ICInstance, 
  LogicValue, 
  Wire 
} from '../../types/circuit';
import { getICDefinition } from '../../simulation/icRegistry';
import { getPointKey } from '../../simulation/engine';
import { WIRE_COLORS } from '../../simulation/wiring';
import { 
  ListOrdered, 
  X, 
  Search, 
  Copy, 
  Download, 
  Trash2, 
  Eye, 
  Check, 
  Layers, 
  Cpu, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Filter,
  ExternalLink,
  Radio,
  ToggleLeft
} from 'lucide-react';

interface ConnectionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  wires: Wire[];
  icBases: (ICInstance | null)[];
  inputSwitches: boolean[];
  pinVoltages: Record<string, LogicValue>;
  selectedWireId: string | null;
  onSelectWire: (wireId: string) => void;
  onDeleteWire: (wireId: string) => void;
  onClearAllWires: () => void;
  powerOn: boolean;
}

type ViewMode = 'flat' | 'by-ic' | 'by-net';
type CategoryFilter = 'all' | 'ic' | 'switch' | 'led' | 'power' | 'clock';

interface TerminalDetail {
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  category: 'ic' | 'switch' | 'led' | 'power' | 'clock' | 'display';
  iconType: 'chip' | 'switch' | 'led' | 'power' | 'clock' | 'display';
}

export const ConnectionsModal: React.FC<ConnectionsModalProps> = ({
  isOpen,
  onClose,
  wires,
  icBases,
  inputSwitches,
  pinVoltages,
  selectedWireId,
  onSelectWire,
  onDeleteWire,
  onClearAllWires,
  powerOn
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('flat');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [copySuccess, setCopySuccess] = useState(false);

  // Helper to resolve detailed terminal information
  const getTerminalDetail = (pt: ConnectionPoint): TerminalDetail => {
    switch (pt.type) {
      case 'IC_PIN': {
        const baseIdx = pt.icBaseIndex ?? 0;
        const pinNum = pt.pinNumber ?? 1;
        const ic = icBases[baseIdx];
        const def = ic ? getICDefinition(ic.icType) : null;
        const pinDef = def?.pins.find((p) => p.pinNumber === pinNum);

        const icLabel = ic
          ? `Base ${baseIdx + 1}: ${def?.name || ic.icType}`
          : `Base ${baseIdx + 1} (Empty)`;

        const pinDesc = pinDef
          ? `Pin ${pinNum} (${pinDef.label})${pinDef.description ? ` - ${pinDef.description}` : ''}`
          : `Pin ${pinNum}`;

        const isPower = pinDef?.type === 'VCC' || pinDef?.type === 'GND';
        const isOutput = pinDef?.type === 'OUTPUT';

        return {
          title: icLabel,
          subtitle: pinDesc,
          badge: pinDef?.type || 'PIN',
          badgeClass: isPower
            ? pinDef?.type === 'VCC'
              ? 'bg-red-950 text-red-300 border-red-800'
              : 'bg-slate-800 text-slate-300 border-slate-700'
            : isOutput
            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
            : 'bg-blue-950 text-blue-300 border-blue-800',
          category: 'ic',
          iconType: 'chip'
        };
      }

      case 'INPUT_PORT': {
        const idx = pt.portIndex ?? 0;
        const val = inputSwitches[idx];
        return {
          title: `Input Switch SW${idx}`,
          subtitle: `Toggle Switch ${idx} (${val ? '1 / HIGH' : '0 / LOW'})`,
          badge: 'INPUT',
          badgeClass: 'bg-blue-950 text-blue-300 border-blue-800',
          category: 'switch',
          iconType: 'switch'
        };
      }

      case 'OUTPUT_PORT': {
        const idx = pt.portIndex ?? 0;
        return {
          title: `Output LED OUT${idx}`,
          subtitle: `Digital Indicator LED ${idx}`,
          badge: 'OUTPUT',
          badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-800',
          category: 'led',
          iconType: 'led'
        };
      }

      case 'VCC': {
        const idx = (pt.terminalIndex ?? 0) + 1;
        return {
          title: `VCC Terminal ${idx}`,
          subtitle: `+5.0V Regulated DC Supply Rail`,
          badge: '+5V VCC',
          badgeClass: 'bg-red-950 text-red-300 border-red-800',
          category: 'power',
          iconType: 'power'
        };
      }

      case 'GND': {
        const idx = (pt.terminalIndex ?? 0) + 1;
        return {
          title: `GND Terminal ${idx}`,
          subtitle: `0.0V Ground Reference Rail`,
          badge: 'GND',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
          category: 'power',
          iconType: 'power'
        };
      }

      case 'CLOCK_GEN': {
        return {
          title: `Clock Generator Output (CLK)`,
          subtitle: `Square Wave Clock Signal`,
          badge: 'CLOCK',
          badgeClass: 'bg-purple-950 text-purple-300 border-purple-800',
          category: 'clock',
          iconType: 'clock'
        };
      }

      case 'MANUAL_PULSE': {
        return {
          title: `Manual Pulse Generator (PULSE)`,
          subtitle: `Debounced Pushbutton Single Pulse`,
          badge: 'PULSE',
          badgeClass: 'bg-amber-950 text-amber-300 border-amber-800',
          category: 'clock',
          iconType: 'clock'
        };
      }

      case 'CONST_HIGH': {
        return {
          title: `Constant HIGH (+5V Rail)`,
          subtitle: `Fixed Logic 1 Rail`,
          badge: '+5V HIGH',
          badgeClass: 'bg-red-950 text-red-300 border-red-800',
          category: 'power',
          iconType: 'power'
        };
      }

      case 'CONST_LOW': {
        return {
          title: `Constant LOW (0V Rail)`,
          subtitle: `Fixed Logic 0 Rail`,
          badge: '0V LOW',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
          category: 'power',
          iconType: 'power'
        };
      }

      case 'SEVEN_SEG_PIN': {
        const dispIdx = (pt.displayIndex ?? 0) + 1;
        return {
          title: `7-Segment Display ${dispIdx}`,
          subtitle: `Segment Input ${pt.segment}`,
          badge: `SEG-${pt.segment}`,
          badgeClass: 'bg-cyan-950 text-cyan-300 border-cyan-800',
          category: 'display',
          iconType: 'display'
        };
      }

      default:
        return {
          title: 'Unknown Terminal',
          subtitle: 'Unmapped Connection Point',
          badge: 'TERMINAL',
          badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
          category: 'switch',
          iconType: 'chip'
        };
    }
  };

  // Helper to get wire color name
  const getColorName = (hex: string) => {
    const match = WIRE_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase());
    return match ? match.name : 'Wire';
  };

  // Helper to get live signal value on a wire
  const getWireLogicValue = (wire: Wire): LogicValue => {
    if (!powerOn) return 'Z';
    const fromKey = getPointKey(wire.from);
    const toKey = getPointKey(wire.to);
    return pinVoltages[fromKey] ?? pinVoltages[toKey] ?? wire.state ?? 'Z';
  };

  // Filtered wires list
  const filteredWires = useMemo(() => {
    return wires.filter((wire, idx) => {
      const fromDetail = getTerminalDetail(wire.from);
      const toDetail = getTerminalDetail(wire.to);
      const colorName = getColorName(wire.color);
      const val = getWireLogicValue(wire);

      // Category filter
      if (categoryFilter !== 'all') {
        const hasCategory =
          fromDetail.category === categoryFilter || toDetail.category === categoryFilter;
        if (!hasCategory) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const wireIndexStr = `#${idx + 1}`;
        const match =
          wireIndexStr.includes(q) ||
          colorName.toLowerCase().includes(q) ||
          fromDetail.title.toLowerCase().includes(q) ||
          fromDetail.subtitle.toLowerCase().includes(q) ||
          toDetail.title.toLowerCase().includes(q) ||
          toDetail.subtitle.toLowerCase().includes(q) ||
          fromDetail.badge.toLowerCase().includes(q) ||
          toDetail.badge.toLowerCase().includes(q) ||
          (q === '1' && val === '1') ||
          (q === '0' && val === '0') ||
          (q === 'high' && val === '1') ||
          (q === 'low' && val === '0') ||
          (q === 'floating' && val === 'Z');

        if (!match) return false;
      }

      return true;
    });
  }, [wires, categoryFilter, searchQuery, icBases, inputSwitches, pinVoltages, powerOn]);

  // Electrical Nets Grouping
  const netGroups = useMemo(() => {
    // Group wires by connected components
    const adjacency = new Map<string, Set<string>>();
    const keyToPoint = new Map<string, ConnectionPoint>();
    const keyToWires = new Map<string, Set<Wire>>();

    wires.forEach((w) => {
      const fromKey = getPointKey(w.from);
      const toKey = getPointKey(w.to);

      keyToPoint.set(fromKey, w.from);
      keyToPoint.set(toKey, w.to);

      if (!adjacency.has(fromKey)) adjacency.set(fromKey, new Set());
      if (!adjacency.has(toKey)) adjacency.set(toKey, new Set());

      adjacency.get(fromKey)!.add(toKey);
      adjacency.get(toKey)!.add(fromKey);

      if (!keyToWires.has(fromKey)) keyToWires.set(fromKey, new Set());
      if (!keyToWires.has(toKey)) keyToWires.set(toKey, new Set());

      keyToWires.get(fromKey)!.add(w);
      keyToWires.get(toKey)!.add(w);
    });

    const visited = new Set<string>();
    const groups: {
      netId: string;
      netName: string;
      value: LogicValue;
      points: ConnectionPoint[];
      wires: Wire[];
    }[] = [];

    for (const startKey of adjacency.keys()) {
      if (visited.has(startKey)) continue;

      const queue = [startKey];
      visited.add(startKey);
      const memberKeys: string[] = [];
      const netWires = new Set<Wire>();

      while (queue.length > 0) {
        const curr = queue.shift()!;
        memberKeys.push(curr);

        const currWires = keyToWires.get(curr);
        if (currWires) {
          currWires.forEach((w) => netWires.add(w));
        }

        const neighbors = adjacency.get(curr);
        if (neighbors) {
          neighbors.forEach((nbr) => {
            if (!visited.has(nbr)) {
              visited.add(nbr);
              queue.push(nbr);
            }
          });
        }
      }

      const points = memberKeys.map((k) => keyToPoint.get(k)!).filter(Boolean);
      const netVal = pinVoltages[startKey] ?? 'Z';

      // Pick a descriptive name for the net
      let netName = `Net (${points.length} Nodes)`;
      const vccNode = points.find((p) => p.type === 'VCC' || p.type === 'CONST_HIGH');
      const gndNode = points.find((p) => p.type === 'GND' || p.type === 'CONST_LOW');
      const swNode = points.find((p) => p.type === 'INPUT_PORT');
      const clkNode = points.find((p) => p.type === 'CLOCK_GEN');
      const icOutNode = points.find((p) => {
        if (p.type !== 'IC_PIN') return false;
        const ic = icBases[p.icBaseIndex ?? 0];
        const def = ic ? getICDefinition(ic.icType) : null;
        return def?.pins.find((pin) => pin.pinNumber === p.pinNumber)?.type === 'OUTPUT';
      });

      if (vccNode) netName = 'VCC Power Rail (+5V)';
      else if (gndNode) netName = 'GND Ground Rail (0V)';
      else if (clkNode) netName = 'Clock Net (CLK)';
      else if (swNode) netName = `Input Switch SW${swNode.portIndex} Net`;
      else if (icOutNode) {
        const ic = icBases[icOutNode.icBaseIndex ?? 0];
        netName = `IC ${icOutNode.icBaseIndex! + 1} (${ic?.icType}) Output Pin ${icOutNode.pinNumber} Net`;
      }

      groups.push({
        netId: startKey,
        netName,
        value: netVal,
        points,
        wires: Array.from(netWires)
      });
    }

    return groups;
  }, [wires, icBases, pinVoltages]);

  // Export as text to clipboard
  const handleCopyList = () => {
    let text = `=====================================================\n`;
    text += `LOGICBENCH CIRCUIT CONNECTION LIST & NETLIST VERIFIER\n`;
    text += `Total Wires: ${wires.length} | Power Status: ${powerOn ? 'ON (5V Active)' : 'OFF'}\n`;
    text += `=====================================================\n\n`;

    wires.forEach((wire, idx) => {
      const from = getTerminalDetail(wire.from);
      const to = getTerminalDetail(wire.to);
      const color = getColorName(wire.color);
      const val = getWireLogicValue(wire);

      text += `[Wire #${idx + 1}] (${color})\n`;
      text += `  FROM: ${from.title} -> ${from.subtitle} [${from.badge}]\n`;
      text += `  TO:   ${to.title} -> ${to.subtitle} [${to.badge}]\n`;
      text += `  STATE: ${val === '1' ? 'HIGH (1)' : val === '0' ? 'LOW (0)' : val === 'Z' ? 'FLOATING (Z)' : 'CONFLICT (X)'}\n\n`;
    });

    navigator.clipboard.writeText(text);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Export as CSV file
  const handleExportCSV = () => {
    let csv = `Wire_ID,Color,From_Device,From_Pin,From_Type,To_Device,To_Pin,To_Type,Signal_State\n`;
    wires.forEach((wire, idx) => {
      const from = getTerminalDetail(wire.from);
      const to = getTerminalDetail(wire.to);
      const color = getColorName(wire.color);
      const val = getWireLogicValue(wire);

      csv += `"${idx + 1}","${color}","${from.title.replace(/"/g, '""')}","${from.subtitle.replace(/"/g, '""')}","${from.badge}","${to.title.replace(/"/g, '""')}","${to.subtitle.replace(/"/g, '""')}","${to.badge}","${val}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `circuit_connections_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-700/80 rounded-xl shadow-2xl max-w-4xl w-full flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-800/80 text-cyan-400">
              <ListOrdered className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-display text-base font-bold text-white tracking-wide">
                  Circuit Connection List & Netlist
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-mono font-semibold">
                  {wires.length} {wires.length === 1 ? 'Wire' : 'Wires'}
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono">
                  {netGroups.length} Nets
                </span>
              </div>
              <p className="font-mono text-xs text-slate-400">
                Detailed listing of all jumper wire connections, IC pin mappings, and live logic states
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleCopyList}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs transition-colors cursor-pointer"
              title="Copy connection list to clipboard"
            >
              {copySuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Copy List</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              disabled={wires.length === 0}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-mono text-xs transition-colors border cursor-pointer ${
                wires.length > 0
                  ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  : 'bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed opacity-50'
              }`}
              title="Export connections to CSV spreadsheet"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Toolbar & Filter Bar */}
        <div className="p-3.5 border-b border-slate-800 bg-slate-950/40 flex flex-wrap items-center justify-between gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('flat')}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                viewMode === 'flat'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Wire-by-Wire</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('by-ic')}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                viewMode === 'by-ic'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Group by IC</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('by-net')}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                viewMode === 'by-net'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Group by Net</span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by IC, pin, switch, LED, color..."
              className="w-full pl-8 pr-7 py-1.5 bg-slate-900 border border-slate-700 rounded-lg font-mono text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs"
              >
                ×
              </button>
            )}
          </div>

          {/* Quick Clear Button */}
          {wires.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Are you sure you want to disconnect and clear ALL jumper wires?')) {
                  onClearAllWires();
                }
              }}
              className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/80 font-mono text-xs font-semibold transition-colors cursor-pointer"
              title="Remove all jumper wires from the circuit"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear All</span>
            </button>
          )}
        </div>

        {/* Category Pills (for Wire-by-Wire view) */}
        {viewMode === 'flat' && (
          <div className="px-5 py-2 border-b border-slate-800/80 bg-slate-950/20 flex flex-wrap items-center gap-1.5 text-xs font-mono">
            <span className="text-slate-500 text-[11px] flex items-center mr-1">
              <Filter className="w-3 h-3 mr-1" /> Filter:
            </span>
            {[
              { id: 'all', label: `All (${wires.length})` },
              { id: 'ic', label: 'IC Pins' },
              { id: 'switch', label: 'Input Switches' },
              { id: 'led', label: 'Output LEDs' },
              { id: 'power', label: 'Power (VCC / GND)' },
              { id: 'clock', label: 'Clock / Pulse' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id as CategoryFilter)}
                className={`px-2.5 py-1 rounded-md text-[11px] transition-colors cursor-pointer border ${
                  categoryFilter === cat.id
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-700 font-semibold'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Modal Body: Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          
          {/* Empty State */}
          {wires.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
              <div className="p-4 rounded-full bg-slate-800/60 border border-slate-700/60 text-slate-500">
                <ListOrdered className="w-10 h-10 text-cyan-400/60" />
              </div>
              <h4 className="font-display text-sm font-bold text-slate-200">
                No Wires Connected Yet
              </h4>
              <p className="font-mono text-xs text-slate-400 max-w-md">
                Click on any terminal (Input Switch, IC Pin, Output LED, VCC, GND, or Clock) to connect jumper cables. All your connections will appear in this list for instant verification!
              </p>
            </div>
          ) : viewMode === 'flat' ? (
            /* FLAT WIRE-BY-WIRE VIEW */
            filteredWires.length === 0 ? (
              <div className="py-12 text-center text-slate-400 font-mono text-xs">
                No connections matched your filter criteria &quot;{searchQuery}&quot;.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredWires.map((wire, idx) => {
                  const from = getTerminalDetail(wire.from);
                  const to = getTerminalDetail(wire.to);
                  const colorName = getColorName(wire.color);
                  const val = getWireLogicValue(wire);
                  const isSelected = selectedWireId === wire.id;

                  return (
                    <div
                      key={wire.id}
                      className={`p-3 rounded-lg border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-cyan-950/40 border-cyan-500/80 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Left: Wire Index & Color */}
                      <div className="flex items-center space-x-2.5 min-w-[120px]">
                        <span className="font-mono text-xs font-bold text-slate-500">
                          #{idx + 1}
                        </span>

                        <div 
                          className="w-3.5 h-3.5 rounded-full border border-black/60 shadow-sm flex-shrink-0"
                          style={{ backgroundColor: wire.color }}
                          title={`Jumper Color: ${colorName} (${wire.color})`}
                        />

                        <div className="flex flex-col">
                          <span className="font-mono text-xs font-semibold text-slate-200">
                            {colorName}
                          </span>
                          <span className="font-mono text-[9px] text-slate-500">
                            Jumper Wire
                          </span>
                        </div>
                      </div>

                      {/* Middle: Connection Mapping (From -> State -> To) */}
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-9 items-center gap-2">
                        {/* FROM Terminal */}
                        <div className="sm:col-span-4 p-2 rounded-md bg-slate-900 border border-slate-800">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-mono text-[10px] text-slate-400 uppercase font-semibold">
                              FROM
                            </span>
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold border ${from.badgeClass}`}>
                              {from.badge}
                            </span>
                          </div>
                          <div className="font-mono text-xs font-bold text-slate-100 truncate">
                            {from.title}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 truncate">
                            {from.subtitle}
                          </div>
                        </div>

                        {/* Signal State & Arrow */}
                        <div className="sm:col-span-1 flex flex-col items-center justify-center py-1">
                          <ArrowRight className="w-4 h-4 text-cyan-400 hidden sm:block mb-1" />
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shadow-sm ${
                              val === '1'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                : val === '0'
                                ? 'bg-blue-950 text-blue-300 border-blue-700'
                                : val === 'Z'
                                ? 'bg-amber-950 text-amber-300 border-amber-700'
                                : 'bg-red-950 text-red-300 border-red-700'
                            }`}
                            title={`Live Logic Level: ${val}`}
                          >
                            {val === '1' ? 'HIGH (1)' : val === '0' ? 'LOW (0)' : val === 'Z' ? 'HIGH-Z' : 'CONFLICT'}
                          </span>
                        </div>

                        {/* TO Terminal */}
                        <div className="sm:col-span-4 p-2 rounded-md bg-slate-900 border border-slate-800">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-mono text-[10px] text-slate-400 uppercase font-semibold">
                              TO
                            </span>
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold border ${to.badgeClass}`}>
                              {to.badge}
                            </span>
                          </div>
                          <div className="font-mono text-xs font-bold text-slate-100 truncate">
                            {to.title}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 truncate">
                            {to.subtitle}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center space-x-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => onSelectWire(wire.id)}
                          className={`flex items-center space-x-1 px-2.5 py-1.5 rounded font-mono text-xs transition-colors border cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-600 text-white border-cyan-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                          }`}
                          title="Highlight this wire on the Trainer Kit"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span className="hidden lg:inline">
                            {isSelected ? 'Highlighted' : 'Highlight'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteWire(wire.id)}
                          className="p-1.5 rounded bg-slate-800 hover:bg-red-900 text-slate-400 hover:text-red-200 border border-slate-700 hover:border-red-700 transition-colors cursor-pointer"
                          title="Delete this wire"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : viewMode === 'by-ic' ? (
            /* GROUPED BY IC VIEW */
            <div className="space-y-4">
              {icBases.map((ic, baseIdx) => {
                if (!ic) {
                  return (
                    <div
                      key={baseIdx}
                      className="p-3.5 rounded-lg border border-slate-800/80 bg-slate-950/30 flex items-center justify-between text-slate-500 font-mono text-xs"
                    >
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4 h-4 text-slate-600" />
                        <span className="font-bold">IC Base {baseIdx + 1}: Empty Socket</span>
                      </div>
                      <span className="text-[11px] text-slate-600">No IC Installed</span>
                    </div>
                  );
                }

                const def = getICDefinition(ic.icType);
                if (!def) return null;

                // Find all wires connected to this IC
                const icWires = wires.filter((w) => {
                  return (
                    (w.from.type === 'IC_PIN' && w.from.icBaseIndex === baseIdx) ||
                    (w.to.type === 'IC_PIN' && w.to.icBaseIndex === baseIdx)
                  );
                });

                return (
                  <div
                    key={baseIdx}
                    className="rounded-lg border border-slate-700 bg-slate-950/60 overflow-hidden"
                  >
                    {/* IC Base Header */}
                    <div className="p-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className="p-1.5 rounded bg-blue-950 border border-blue-800 text-blue-400">
                          <Cpu className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-display text-sm font-bold text-white">
                              IC Base {baseIdx + 1}: {def.name}
                            </span>
                            <span className="px-2 py-0.2 rounded-full bg-blue-950 text-blue-300 border border-blue-800 text-[10px] font-mono uppercase">
                              {def.category}
                            </span>
                            <span className="px-2 py-0.2 rounded-full bg-slate-800 text-slate-300 border border-slate-700 text-[10px] font-mono">
                              DIP-{def.pinCount}
                            </span>
                          </div>
                          <p className="font-mono text-[11px] text-slate-400">
                            {def.description}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-xs text-slate-400">
                        {icWires.length} Connected {icWires.length === 1 ? 'Pin' : 'Pins'}
                      </span>
                    </div>

                    {/* Pin Mapping Grid / Table */}
                    <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                      {def.pins.map((pin) => {
                        // Find wire connected to this pin
                        const connectedWire = wires.find((w) => {
                          const isFrom =
                            w.from.type === 'IC_PIN' &&
                            w.from.icBaseIndex === baseIdx &&
                            w.from.pinNumber === pin.pinNumber;
                          const isTo =
                            w.to.type === 'IC_PIN' &&
                            w.to.icBaseIndex === baseIdx &&
                            w.to.pinNumber === pin.pinNumber;
                          return isFrom || isTo;
                        });

                        const otherEnd = connectedWire
                          ? connectedWire.from.type === 'IC_PIN' &&
                            connectedWire.from.icBaseIndex === baseIdx &&
                            connectedWire.from.pinNumber === pin.pinNumber
                            ? connectedWire.to
                            : connectedWire.from
                          : null;

                        const otherDetail = otherEnd ? getTerminalDetail(otherEnd) : null;
                        const pinKey = getPointKey({
                          type: 'IC_PIN',
                          icBaseIndex: baseIdx,
                          pinNumber: pin.pinNumber
                        });
                        const voltage = pinVoltages[pinKey] ?? 'Z';

                        const isPower = pin.type === 'VCC' || pin.type === 'GND';

                        return (
                          <div
                            key={pin.pinNumber}
                            className={`p-2 rounded border flex items-center justify-between gap-2 text-xs font-mono ${
                              connectedWire
                                ? 'bg-slate-900/90 border-slate-700'
                                : isPower
                                ? 'bg-amber-950/20 border-amber-900/40 text-slate-500'
                                : 'bg-slate-900/40 border-slate-800 text-slate-500'
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              <span className="w-5 text-center font-bold text-slate-400">
                                {pin.pinNumber}
                              </span>
                              <div>
                                <div className="font-bold text-slate-200">
                                  {pin.label}{' '}
                                  <span className="text-[10px] font-normal text-slate-400">
                                    ({pin.type})
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                                  {otherDetail ? `Connected to: ${otherDetail.title}` : 'Unconnected (Floating)'}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center space-x-1.5">
                              {connectedWire ? (
                                <>
                                  <div
                                    className="w-2.5 h-2.5 rounded-full border border-black/60 shadow-sm"
                                    style={{ backgroundColor: connectedWire.color }}
                                    title={getColorName(connectedWire.color)}
                                  />
                                  <span
                                    className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                                      voltage === '1'
                                        ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                                        : voltage === '0'
                                        ? 'bg-blue-950 text-blue-300 border-blue-700'
                                        : 'bg-amber-950 text-amber-300 border-amber-700'
                                    }`}
                                  >
                                    {voltage}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onDeleteWire(connectedWire.id)}
                                    className="p-1 rounded hover:bg-red-900 text-slate-400 hover:text-red-200"
                                    title="Disconnect pin wire"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </>
                              ) : (
                                <span className="text-[10px] text-slate-500 italic">
                                  Floating
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* GROUPED BY NET VIEW */
            <div className="space-y-3">
              {netGroups.map((net, idx) => {
                return (
                  <div
                    key={net.netId}
                    className="p-3.5 rounded-lg border border-slate-800 bg-slate-950/60 flex flex-col space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="p-1 rounded bg-cyan-950 border border-cyan-800 text-cyan-400">
                          <Layers className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-100">
                          {net.netName}
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                          {net.points.length} Terminals
                        </span>
                        <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 text-[10px] font-mono">
                          {net.wires.length} {net.wires.length === 1 ? 'Wire' : 'Wires'}
                        </span>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${
                          net.value === '1'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                            : net.value === '0'
                            ? 'bg-blue-950 text-blue-300 border-blue-700'
                            : net.value === 'Z'
                            ? 'bg-amber-950 text-amber-300 border-amber-700'
                            : 'bg-red-950 text-red-300 border-red-700'
                        }`}
                      >
                        Net Level: {net.value === '1' ? 'HIGH (1)' : net.value === '0' ? 'LOW (0)' : 'FLOATING (Z)'}
                      </span>
                    </div>

                    {/* Member Terminals Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {net.points.map((pt, pIdx) => {
                        const detail = getTerminalDetail(pt);
                        return (
                          <div
                            key={pIdx}
                            className="px-2 py-1 rounded bg-slate-900 border border-slate-800 flex items-center space-x-1.5 font-mono text-[11px]"
                          >
                            <span className="font-semibold text-slate-200">
                              {detail.title}
                            </span>
                            <span className="text-slate-400">
                              - {detail.subtitle}
                            </span>
                            <span className={`px-1 rounded text-[9px] border font-bold ${detail.badgeClass}`}>
                              {detail.badge}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400">
          <div className="flex items-center space-x-3">
            <span>
              Total Wires: <strong className="text-white">{wires.length}</strong>
            </span>
            <span>•</span>
            <span>
              Electrical Nets: <strong className="text-white">{netGroups.length}</strong>
            </span>
            <span>•</span>
            <span>
              Power Rails: <strong className={powerOn ? 'text-emerald-400' : 'text-red-400'}>{powerOn ? '5.0V ON' : 'OFF'}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
