import {
  ConnectionPoint,
  DebugIssue,
  ICInstance,
  LogicValue,
  SimulationResult,
  Wire
} from '../types/circuit';
import { getICDefinition } from './icRegistry';
import { resolveNet } from './logic';

// Helper to create unique string key for any connection point
export const getPointKey = (pt: ConnectionPoint): string => {
  switch (pt.type) {
    case 'IC_PIN':
      return `IC:${pt.icBaseIndex ?? 0}:PIN:${pt.pinNumber ?? 1}`;
    case 'INPUT_PORT':
      return `IN_PORT:${pt.portIndex ?? 0}`;
    case 'OUTPUT_PORT':
      return `OUT_PORT:${pt.portIndex ?? 0}`;
    case 'VCC':
      return `VCC:${pt.terminalIndex ?? 0}`;
    case 'GND':
      return `GND:${pt.terminalIndex ?? 0}`;
    case 'CLOCK_GEN':
      return `CLK_GEN:${pt.terminalIndex ?? 0}`;
    case 'MANUAL_PULSE':
      return `PULSE:${pt.terminalIndex ?? 0}`;
    case 'CONST_HIGH':
      return `HIGH:${pt.terminalIndex ?? 0}`;
    case 'CONST_LOW':
      return `LOW:${pt.terminalIndex ?? 0}`;
    case 'SEVEN_SEG_PIN':
      return `7SEG:${pt.displayIndex ?? 0}:${pt.segment ?? 'A'}`;
    default:
      return JSON.stringify(pt);
  }
};

export const parsePointKey = (key: string): ConnectionPoint => {
  const parts = key.split(':');
  if (parts[0] === 'IC') {
    return { type: 'IC_PIN', icBaseIndex: parseInt(parts[1]), pinNumber: parseInt(parts[3]) };
  }
  if (parts[0] === 'IN_PORT') {
    return { type: 'INPUT_PORT', portIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'OUT_PORT') {
    return { type: 'OUTPUT_PORT', portIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'VCC') {
    return { type: 'VCC', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'GND') {
    return { type: 'GND', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'CLK_GEN') {
    return { type: 'CLOCK_GEN', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'PULSE') {
    return { type: 'MANUAL_PULSE', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'HIGH') {
    return { type: 'CONST_HIGH', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === 'LOW') {
    return { type: 'CONST_LOW', terminalIndex: parseInt(parts[1]) };
  }
  if (parts[0] === '7SEG') {
    return { type: 'SEVEN_SEG_PIN', displayIndex: parseInt(parts[1]), segment: parts[2] as any };
  }
  return { type: 'VCC' };
};

// Disjoint Set Union (Union-Find) for Netlist
class UnionFind {
  parent: Map<string, string> = new Map();

  find(item: string): string {
    if (!this.parent.has(item)) {
      this.parent.set(item, item);
      return item;
    }
    const p = this.parent.get(item)!;
    if (p === item) return item;
    const root = this.find(p);
    this.parent.set(item, root);
    return root;
  }

  union(a: string, b: string): void {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA !== rootB) {
      this.parent.set(rootB, rootA);
    }
  }
}

export interface EngineInput {
  powerOn: boolean;
  strictPowerRequired?: boolean; // If true, requires physical VCC & GND wires
  inputSwitches: boolean[]; // 16 values
  clockSignal: LogicValue;
  manualPulseSignal: LogicValue;
  icBases: (ICInstance | null)[];
  wires: Wire[];
  numSevenSegments?: number;
}

export const runSimulation = (input: EngineInput): SimulationResult => {
  const {
    powerOn,
    strictPowerRequired = false,
    inputSwitches,
    clockSignal,
    manualPulseSignal,
    icBases,
    wires,
    numSevenSegments = 2
  } = input;

  const diagnostics: DebugIssue[] = [];
  const icPowerStatus: Record<number, { vccConnected: boolean; gndConnected: boolean; powered: boolean }> = {};

  // If power is completely OFF, all outputs and signals are 'Z' or zero
  if (!powerOn) {
    return {
      icOutputs: {},
      outputPortStates: Array(16).fill('Z'),
      sevenSegmentStates: Array(numSevenSegments).fill({
        A: false, B: false, C: false, D: false, E: false, F: false, G: false, DP: false
      }),
      wireStates: {},
      pinVoltages: {},
      diagnostics: [
        {
          id: 'power-off',
          severity: 'info',
          title: 'Trainer Kit Power is OFF',
          message: 'Turn the Power ON using the switch on the top toolbar to enable the digital circuits.'
        }
      ],
      icPowerStatus: {}
    };
  }

  // 1. Build Disjoint Set Union from all Wires
  const uf = new UnionFind();
  for (const wire of wires) {
    const fromKey = getPointKey(wire.from);
    const toKey = getPointKey(wire.to);
    uf.union(fromKey, toKey);
  }

  // Group all connected points into Nets
  const netMembers = new Map<string, string[]>(); // netRoot -> [keys]
  const allKnownKeys = new Set<string>();

  // Add all wire points
  for (const wire of wires) {
    const k1 = getPointKey(wire.from);
    const k2 = getPointKey(wire.to);
    allKnownKeys.add(k1);
    allKnownKeys.add(k2);
  }

  // Add fixed sources so they exist as potential net drivers
  for (let i = 0; i < 16; i++) {
    allKnownKeys.add(getPointKey({ type: 'INPUT_PORT', portIndex: i }));
    allKnownKeys.add(getPointKey({ type: 'OUTPUT_PORT', portIndex: i }));
  }
  for (let i = 0; i < 4; i++) {
    allKnownKeys.add(getPointKey({ type: 'VCC', terminalIndex: i }));
    allKnownKeys.add(getPointKey({ type: 'GND', terminalIndex: i }));
  }
  allKnownKeys.add(getPointKey({ type: 'CLOCK_GEN' }));
  allKnownKeys.add(getPointKey({ type: 'MANUAL_PULSE' }));
  allKnownKeys.add(getPointKey({ type: 'CONST_HIGH' }));
  allKnownKeys.add(getPointKey({ type: 'CONST_LOW' }));

  // Add all IC pins
  icBases.forEach((ic, baseIdx) => {
    if (!ic) return;
    const def = getICDefinition(ic.icType);
    if (!def) return;
    for (const p of def.pins) {
      allKnownKeys.add(getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: p.pinNumber }));
    }
  });

  // Populate netMembers
  for (const key of allKnownKeys) {
    const root = uf.find(key);
    if (!netMembers.has(root)) {
      netMembers.set(root, []);
    }
    netMembers.get(root)!.push(key);
  }

  // 2. Determine VCC and GND connectivity for ICs
  // In physical labs, student must wire VCC and GND terminals.
  const vccRoots = new Set<string>();
  const gndRoots = new Set<string>();
  for (let i = 0; i < 4; i++) {
    vccRoots.add(uf.find(getPointKey({ type: 'VCC', terminalIndex: i })));
    gndRoots.add(uf.find(getPointKey({ type: 'GND', terminalIndex: i })));
  }
  vccRoots.add(uf.find(getPointKey({ type: 'CONST_HIGH' })));
  gndRoots.add(uf.find(getPointKey({ type: 'CONST_LOW' })));

  icBases.forEach((ic, baseIdx) => {
    if (!ic) return;
    const def = getICDefinition(ic.icType);
    if (!def) return;

    const vccPin = def.pins.find(p => p.type === 'VCC');
    const gndPin = def.pins.find(p => p.type === 'GND');

    let vccConnected = false;
    let gndConnected = false;

    if (vccPin) {
      const vccPinKey = getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: vccPin.pinNumber });
      const vccPinRoot = uf.find(vccPinKey);
      vccConnected = vccRoots.has(vccPinRoot);
    }
    if (gndPin) {
      const gndPinKey = getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: gndPin.pinNumber });
      const gndPinRoot = uf.find(gndPinKey);
      gndConnected = gndRoots.has(gndPinRoot);
    }

    // In non-strict mode, if student hasn't wired power, we allow simulation but add warning
    const isPowered = strictPowerRequired ? (vccConnected && gndConnected) : true;
    icPowerStatus[baseIdx] = { vccConnected, gndConnected, powered: isPowered };

    if (!vccConnected) {
      diagnostics.push({
        id: `ic-${baseIdx}-vcc`,
        severity: strictPowerRequired ? 'error' : 'warning',
        title: `IC ${def.id} in Base ${baseIdx + 1} VCC Unconnected`,
        message: `Pin ${vccPin?.pinNumber} (VCC) is not connected to +5V VCC supply.`,
        icBaseIndex: baseIdx,
        pinNumber: vccPin?.pinNumber,
      });
    }
    if (!gndConnected) {
      diagnostics.push({
        id: `ic-${baseIdx}-gnd`,
        severity: strictPowerRequired ? 'error' : 'warning',
        title: `IC ${def.id} in Base ${baseIdx + 1} GND Unconnected`,
        message: `Pin ${gndPin?.pinNumber} (GND) is not connected to GND terminal.`,
        icBaseIndex: baseIdx,
        pinNumber: gndPin?.pinNumber,
      });
    }
  });

  // 3. Iterative Multi-Pass Propagation
  // Pre-seed known outputs of all ICs from their current state so feedback and cascade nets don't glitch to 'Z'
  const icOutputs: Record<number, Record<number, LogicValue>> = {};
  const iterationInputs: Record<number, Record<number, LogicValue>> = {};

  icBases.forEach((ic, baseIdx) => {
    if (!ic) return;
    icOutputs[baseIdx] = {};
    iterationInputs[baseIdx] = { ...(ic.prevInputs ?? {}) };

    const def = getICDefinition(ic.icType);
    if (!def) return;
    const isPowered = icPowerStatus[baseIdx]?.powered ?? true;
    try {
      // Pass prevInputs as both curr and prev so no clock edges trigger during pre-seeding
      const initialEval = def.evaluate(ic.prevInputs ?? {}, ic.state, ic.prevInputs ?? {}, isPowered);
      icOutputs[baseIdx] = { ...initialEval.outputs };
    } catch {
      icOutputs[baseIdx] = {};
    }
  });

  // Track voltages at all points
  let pinVoltages: Record<string, LogicValue> = {};
  let netValues = new Map<string, LogicValue>();

  const MAX_ITERATIONS = 12;
  let hasChanged = true;
  let iteration = 0;

  while (hasChanged && iteration < MAX_ITERATIONS) {
    hasChanged = false;
    iteration++;

    // A. Compute net values based on all fixed drivers + current IC outputs
    netValues = new Map<string, LogicValue>();

    for (const [root, members] of netMembers.entries()) {
      const drivers: LogicValue[] = [];

      for (const key of members) {
        const pt = parsePointKey(key);

        if (pt.type === 'INPUT_PORT') {
          const val = inputSwitches[pt.portIndex ?? 0];
          drivers.push(val ? '1' : '0');
        } else if (pt.type === 'VCC' || pt.type === 'CONST_HIGH') {
          drivers.push('1');
        } else if (pt.type === 'GND' || pt.type === 'CONST_LOW') {
          drivers.push('0');
        } else if (pt.type === 'CLOCK_GEN') {
          drivers.push(clockSignal);
        } else if (pt.type === 'MANUAL_PULSE') {
          drivers.push(manualPulseSignal);
        } else if (pt.type === 'IC_PIN') {
          const baseIdx = pt.icBaseIndex ?? 0;
          const pinNum = pt.pinNumber ?? 1;
          const ic = icBases[baseIdx];
          if (ic) {
            const def = getICDefinition(ic.icType);
            const pinDef = def?.pins.find(p => p.pinNumber === pinNum);
            if (pinDef && pinDef.type === 'OUTPUT') {
              const outVal = icOutputs[baseIdx]?.[pinNum];
              if (outVal !== undefined && outVal !== 'Z') {
                drivers.push(outVal);
              }
            }
          }
        }
      }

      const resolved = resolveNet(drivers);
      netValues.set(root, resolved);
    }

    // B. Apply net values to all pins
    const nextPinVoltages: Record<string, LogicValue> = {};
    for (const key of allKnownKeys) {
      const root = uf.find(key);
      const val = netValues.get(root) ?? 'Z';
      nextPinVoltages[key] = val;
    }

    // C. Evaluate each IC with updated input pin values
    icBases.forEach((ic, baseIdx) => {
      if (!ic) return;
      const def = getICDefinition(ic.icType);
      if (!def) return;

      const isPowered = icPowerStatus[baseIdx]?.powered ?? true;

      // Collect inputs for this IC
      const currentInputs: Record<number, LogicValue> = {};
      for (const p of def.pins) {
        if (p.type === 'INPUT' || p.type === 'CLOCK' || p.type === 'ENABLE') {
          const pinKey = getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: p.pinNumber });
          currentInputs[p.pinNumber] = nextPinVoltages[pinKey] ?? 'Z';
        }
      }

      // For sequential evaluation, compare against inputs from the immediately preceding iteration
      const prevInputsForIC = iterationInputs[baseIdx] ?? {};

      // Evaluate IC
      const evalRes = def.evaluate(
        currentInputs,
        ic.state,
        prevInputsForIC,
        isPowered
      );

      // Record current inputs for next iteration
      iterationInputs[baseIdx] = currentInputs;

      // Check if any output changed
      for (const [pinStr, outVal] of Object.entries(evalRes.outputs)) {
        const pinNum = parseInt(pinStr);
        if (icOutputs[baseIdx][pinNum] !== outVal) {
          icOutputs[baseIdx][pinNum] = outVal;
          hasChanged = true;
        }
      }

      // Update IC instance state
      if (evalRes.nextState !== undefined) {
        ic.state = evalRes.nextState;
      }
    });

    pinVoltages = nextPinVoltages;
  }

  // Save converged inputs as prevInputs for next simulation tick
  icBases.forEach((ic, baseIdx) => {
    if (!ic) return;
    const def = getICDefinition(ic.icType);
    if (!def) return;
    const finalInputs: Record<number, LogicValue> = {};
    for (const p of def.pins) {
      const pinKey = getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: p.pinNumber });
      finalInputs[p.pinNumber] = pinVoltages[pinKey] ?? 'Z';
    }
    ic.prevInputs = finalInputs;
  });

  // 4. Compute Output Ports States
  const outputPortStates: LogicValue[] = Array(16).fill('0');
  for (let i = 0; i < 16; i++) {
    const key = getPointKey({ type: 'OUTPUT_PORT', portIndex: i });
    outputPortStates[i] = pinVoltages[key] ?? '0';
  }

  // 5. Compute Seven Segment Displays States
  const sevenSegmentStates = Array(numSevenSegments).fill(null).map((_, dispIdx) => {
    const getSeg = (seg: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'DP'): boolean => {
      const key = getPointKey({ type: 'SEVEN_SEG_PIN', displayIndex: dispIdx, segment: seg });
      const val = pinVoltages[key];
      return val === '1';
    };

    return {
      A: getSeg('A'),
      B: getSeg('B'),
      C: getSeg('C'),
      D: getSeg('D'),
      E: getSeg('E'),
      F: getSeg('F'),
      G: getSeg('G'),
      DP: getSeg('DP'),
    };
  });

  // 6. Compute Wire States
  const wireStates: Record<string, LogicValue> = {};
  for (const wire of wires) {
    const fromKey = getPointKey(wire.from);
    const toKey = getPointKey(wire.to);
    const v1 = pinVoltages[fromKey] ?? 'Z';
    const v2 = pinVoltages[toKey] ?? 'Z';
    wireStates[wire.id] = (v1 === '1' || v2 === '1') ? '1' : (v1 === '0' || v2 === '0') ? '0' : 'Z';
  }

  // 7. Check for Additional Circuit Diagnostics
  // Detect Output-to-Output short circuits / bus conflicts
  for (const [root, members] of netMembers.entries()) {
    const outputDrivers: { label: string; key: string }[] = [];
    for (const key of members) {
      const pt = parsePointKey(key);
      if (pt.type === 'IC_PIN') {
        const baseIdx = pt.icBaseIndex ?? 0;
        const pinNum = pt.pinNumber ?? 1;
        const ic = icBases[baseIdx];
        if (ic) {
          const def = getICDefinition(ic.icType);
          const pinDef = def?.pins.find(p => p.pinNumber === pinNum);
          if (pinDef && pinDef.type === 'OUTPUT') {
            outputDrivers.push({ label: `IC ${def?.id} (Base ${baseIdx + 1}) Pin ${pinNum}`, key });
          }
        }
      } else if (pt.type === 'INPUT_PORT' || pt.type === 'VCC' || pt.type === 'GND') {
        outputDrivers.push({ label: `${pt.type} driver`, key });
      }
    }

    if (outputDrivers.length > 1) {
      const resolved = netValues.get(root);
      if (resolved === 'X') {
        diagnostics.push({
          id: `conflict-${root}`,
          severity: 'error',
          title: 'Signal Conflict / Contention Detected',
          message: `Multiple drivers are directly connected: ${outputDrivers.map(d => d.label).join(' <-> ')}. This causes bus contention (state X).`,
        });
      }
    }
  }

  // Detect floating inputs on active ICs
  icBases.forEach((ic, baseIdx) => {
    if (!ic) return;
    const def = getICDefinition(ic.icType);
    if (!def) return;

    for (const p of def.pins) {
      if (p.type === 'INPUT' || p.type === 'CLOCK') {
        const pinKey = getPointKey({ type: 'IC_PIN', icBaseIndex: baseIdx, pinNumber: p.pinNumber });
        const val = pinVoltages[pinKey];
        const isWired = wires.some(w => getPointKey(w.from) === pinKey || getPointKey(w.to) === pinKey);

        if (!isWired || val === 'Z') {
          diagnostics.push({
            id: `floating-${baseIdx}-${p.pinNumber}`,
            severity: 'warning',
            title: `Floating Input Pin ${p.pinNumber} (${p.label}) on IC ${def.id}`,
            message: `Pin ${p.pinNumber} (${p.label}) on IC Base ${baseIdx + 1} is not connected to any valid signal source.`,
            icBaseIndex: baseIdx,
            pinNumber: p.pinNumber
          });
        }
      }
    }
  });

  return {
    icOutputs,
    outputPortStates,
    sevenSegmentStates,
    wireStates,
    pinVoltages,
    diagnostics,
    icPowerStatus
  };
};
