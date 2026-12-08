export type LogicValue = '0' | '1' | 'Z' | 'X';

export type PinType = 'INPUT' | 'OUTPUT' | 'VCC' | 'GND' | 'CLOCK' | 'ENABLE' | 'NC';

export interface PinDefinition {
  pinNumber: number;
  label: string;
  type: PinType;
  description?: string;
  inverted?: boolean; // e.g. active-low bar
}

export interface DatasheetInfo {
  icNumber: string;
  title: string;
  family: 'TTL 74LS' | 'CMOS 74HC' | 'Standard TTL';
  functionSummary: string;
  pinCount: 14 | 16 | 20;
  logicFamily: string;
  supplyVoltage: string;
  propagationDelay: string;
  truthTable: {
    headers: string[];
    rows: (string | number)[][];
    notes?: string;
  };
  pinDescriptions: {
    pin: number;
    symbol: string;
    description: string;
  }[];
  logicDiagram?: string; // ASCII or SVG representation
  operatingNotes: string[];
}

export interface ICDefinition {
  id: string;
  name: string;
  aliases?: string[];
  category: 'combinational' | 'sequential';
  pinCount: 14 | 16 | 20;
  pins: PinDefinition[];
  description: string;
  datasheet: DatasheetInfo;
  createInitialState?: () => any;
  evaluate: (
    inputs: Record<number, LogicValue>,
    state: any,
    prevInputs?: Record<number, LogicValue>,
    isPowered?: boolean
  ) => {
    outputs: Record<number, LogicValue>;
    nextState?: any;
    hasConflict?: boolean;
  };
}

export type ConnectionPointType = 
  | 'IC_PIN'
  | 'INPUT_PORT'
  | 'OUTPUT_PORT'
  | 'VCC'
  | 'GND'
  | 'CLOCK_GEN'
  | 'MANUAL_PULSE'
  | 'CONST_HIGH'
  | 'CONST_LOW'
  | 'SEVEN_SEG_PIN';

export interface ConnectionPoint {
  type: ConnectionPointType;
  icBaseIndex?: number;
  pinNumber?: number;
  portIndex?: number;
  terminalIndex?: number;
  displayIndex?: number;
  segment?: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'DP' | 'VCC' | 'GND';
}

export interface Wire {
  id: string;
  from: ConnectionPoint;
  to: ConnectionPoint;
  color: string;
  state?: LogicValue;
}

export interface ICInstance {
  id: string;
  baseIndex: number;
  icType: string; // matches ICDefinition.id
  state: any;
  prevInputs?: Record<number, LogicValue>;
}

export interface DebugIssue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  icBaseIndex?: number;
  pinNumber?: number;
  portIndex?: number;
  point?: ConnectionPoint;
}

export interface SimulationResult {
  icOutputs: Record<number, Record<number, LogicValue>>; // baseIndex -> pinNumber -> LogicValue
  outputPortStates: LogicValue[]; // 0..15
  sevenSegmentStates: {
    A: boolean;
    B: boolean;
    C: boolean;
    D: boolean;
    E: boolean;
    F: boolean;
    G: boolean;
    DP: boolean;
  }[];
  wireStates: Record<string, LogicValue>; // wire.id -> LogicValue
  pinVoltages: Record<string, LogicValue>; // string key of ConnectionPoint -> LogicValue
  diagnostics: DebugIssue[];
  icPowerStatus: Record<number, { vccConnected: boolean; gndConnected: boolean; powered: boolean }>;
}

export interface CircuitExperiment {
  id: string;
  category: 'combinational' | 'sequential';
  title: string;
  objective: string;
  requiredICs: string[];
  theory: string;
  procedure: string[];
  expectedTruthTable?: {
    headers: string[];
    rows: (string | number)[][];
  };
  expectedTimingDiagramNotes?: string;
  pinConnectionsGuide: {
    from: string;
    to: string;
    description: string;
  }[];
  prebuiltCircuit?: {
    icPlacements: { baseIndex: number; icType: string }[];
    wires: { from: ConnectionPoint; to: ConnectionPoint; color: string }[];
    initialInputs?: boolean[];
  };
}
