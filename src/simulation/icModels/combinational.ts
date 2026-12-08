import { ICDefinition, LogicValue } from '../../types/circuit';
import { 
  logicAnd, logicAndMultiple, 
  logicNand, logicNandMultiple, 
  logicNor, logicNorMultiple, 
  logicNot, logicOr, 
  logicXor 
} from '../logic';

// Helper to pull pin input or default to 'Z'
const getPin = (inputs: Record<number, LogicValue>, pin: number): LogicValue => {
  return inputs[pin] ?? 'Z';
};

// 7400: Quad 2-Input NAND Gate (14 pins)
// Pinout: 1=1A, 2=1B, 3=1Y, 4=2A, 5=2B, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=4Y, 12=4A, 13=4B, 14=VCC
export const ic7400: ICDefinition = {
  id: '7400',
  name: '74LS00 / 74HC00',
  aliases: ['7400', '74LS00', '74HC00', 'SN74LS00N'],
  category: 'combinational',
  pinCount: 14,
  description: 'Quad 2-Input NAND Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT', description: 'Gate 1 Input A' },
    { pinNumber: 2, label: '1B', type: 'INPUT', description: 'Gate 1 Input B' },
    { pinNumber: 3, label: '1Y', type: 'OUTPUT', description: 'Gate 1 Output Y' },
    { pinNumber: 4, label: '2A', type: 'INPUT', description: 'Gate 2 Input A' },
    { pinNumber: 5, label: '2B', type: 'INPUT', description: 'Gate 2 Input B' },
    { pinNumber: 6, label: '2Y', type: 'OUTPUT', description: 'Gate 2 Output Y' },
    { pinNumber: 7, label: 'GND', type: 'GND', description: 'Ground (0V)' },
    { pinNumber: 8, label: '3Y', type: 'OUTPUT', description: 'Gate 3 Output Y' },
    { pinNumber: 9, label: '3A', type: 'INPUT', description: 'Gate 3 Input A' },
    { pinNumber: 10, label: '3B', type: 'INPUT', description: 'Gate 3 Input B' },
    { pinNumber: 11, label: '4Y', type: 'OUTPUT', description: 'Gate 4 Output Y' },
    { pinNumber: 12, label: '4A', type: 'INPUT', description: 'Gate 4 Input A' },
    { pinNumber: 13, label: '4B', type: 'INPUT', description: 'Gate 4 Input B' },
    { pinNumber: 14, label: 'VCC', type: 'VCC', description: 'Positive Supply (+5V)' },
  ],
  datasheet: {
    icNumber: '7400',
    title: 'Quad 2-Input NAND Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains four independent 2-input positive-NAND gates. Performs Boolean equation Y = NOT (A AND B).',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS Low Power Schottky',
    supplyVoltage: '4.75V to 5.25V',
    propagationDelay: '9.0 ns (typical)',
    truthTable: {
      headers: ['A', 'B', 'Y'],
      rows: [
        ['0', '0', '1'],
        ['0', '1', '1'],
        ['1', '0', '1'],
        ['1', '1', '0'],
      ],
      notes: 'Active-high inputs produce active-low output when both are HIGH.'
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Input A, Gate 1' },
      { pin: 2, symbol: '1B', description: 'Input B, Gate 1' },
      { pin: 3, symbol: '1Y', description: 'Output Y, Gate 1' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'Supply Voltage (+5V)' },
    ],
    operatingNotes: [
      'Both VCC (pin 14) and GND (pin 7) must be connected.',
      'Unconnected TTL inputs float HIGH in real hardware, but simulator flags floating pins for laboratory safety.'
    ]
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 3: 'Z', 6: 'Z', 8: 'Z', 11: 'Z' } };
    return {
      outputs: {
        3: logicNand(getPin(inputs, 1), getPin(inputs, 2)),
        6: logicNand(getPin(inputs, 4), getPin(inputs, 5)),
        8: logicNand(getPin(inputs, 9), getPin(inputs, 10)),
        11: logicNand(getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7402: Quad 2-Input NOR Gate (14 pins)
// NOTE: 7402 pinout has outputs on pins 1, 4, 10, 13!
// 1=1Y, 2=1A, 3=1B, 4=2Y, 5=2A, 6=2B, 7=GND, 8=3A, 9=3B, 10=3Y, 11=4A, 12=4B, 13=4Y, 14=VCC
export const ic7402: ICDefinition = {
  id: '7402',
  name: '74LS02 / 74HC02',
  aliases: ['7402', '74LS02', '74HC02'],
  category: 'combinational',
  pinCount: 14,
  description: 'Quad 2-Input NOR Gates',
  pins: [
    { pinNumber: 1, label: '1Y', type: 'OUTPUT', description: 'Gate 1 Output Y' },
    { pinNumber: 2, label: '1A', type: 'INPUT', description: 'Gate 1 Input A' },
    { pinNumber: 3, label: '1B', type: 'INPUT', description: 'Gate 1 Input B' },
    { pinNumber: 4, label: '2Y', type: 'OUTPUT', description: 'Gate 2 Output Y' },
    { pinNumber: 5, label: '2A', type: 'INPUT', description: 'Gate 2 Input A' },
    { pinNumber: 6, label: '2B', type: 'INPUT', description: 'Gate 2 Input B' },
    { pinNumber: 7, label: 'GND', type: 'GND', description: 'Ground (0V)' },
    { pinNumber: 8, label: '3A', type: 'INPUT', description: 'Gate 3 Input A' },
    { pinNumber: 9, label: '3B', type: 'INPUT', description: 'Gate 3 Input B' },
    { pinNumber: 10, label: '3Y', type: 'OUTPUT', description: 'Gate 3 Output Y' },
    { pinNumber: 11, label: '4A', type: 'INPUT', description: 'Gate 4 Input A' },
    { pinNumber: 12, label: '4B', type: 'INPUT', description: 'Gate 4 Input B' },
    { pinNumber: 13, label: '4Y', type: 'OUTPUT', description: 'Gate 4 Output Y' },
    { pinNumber: 14, label: 'VCC', type: 'VCC', description: 'Positive Supply (+5V)' },
  ],
  datasheet: {
    icNumber: '7402',
    title: 'Quad 2-Input NOR Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains four independent 2-input NOR gates. Note the unique pinout where outputs are pins 1, 4, 10, 13.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '4.75V to 5.25V',
    propagationDelay: '10.0 ns',
    truthTable: {
      headers: ['A', 'B', 'Y'],
      rows: [
        ['0', '0', '1'],
        ['0', '1', '0'],
        ['1', '0', '0'],
        ['1', '1', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1Y', description: 'Output Y, Gate 1' },
      { pin: 2, symbol: '1A', description: 'Input A, Gate 1' },
      { pin: 3, symbol: '1B', description: 'Input B, Gate 1' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'Supply Voltage (+5V)' },
    ],
    operatingNotes: ['Watch out: unlike 7400/7408, 7402 outputs are pins 1, 4, 10, 13!']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 1: 'Z', 4: 'Z', 10: 'Z', 13: 'Z' } };
    return {
      outputs: {
        1: logicNor(getPin(inputs, 2), getPin(inputs, 3)),
        4: logicNor(getPin(inputs, 5), getPin(inputs, 6)),
        10: logicNor(getPin(inputs, 8), getPin(inputs, 9)),
        13: logicNor(getPin(inputs, 11), getPin(inputs, 12)),
      }
    };
  }
};

// 7404: Hex Inverter (14 pins)
// 1=1A, 2=1Y, 3=2A, 4=2Y, 5=3A, 6=3Y, 7=GND, 8=4Y, 9=4A, 10=5Y, 11=5A, 12=6Y, 13=6A, 14=VCC
export const ic7404: ICDefinition = {
  id: '7404',
  name: '74LS04 / 74HC04',
  aliases: ['7404', '74LS04', '74HC04'],
  category: 'combinational',
  pinCount: 14,
  description: 'Hex Inverters (NOT Gates)',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 3, label: '2A', type: 'INPUT' },
    { pinNumber: 4, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 5, label: '3A', type: 'INPUT' },
    { pinNumber: 6, label: '3Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '4Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '4A', type: 'INPUT' },
    { pinNumber: 10, label: '5Y', type: 'OUTPUT' },
    { pinNumber: 11, label: '5A', type: 'INPUT' },
    { pinNumber: 12, label: '6Y', type: 'OUTPUT' },
    { pinNumber: 13, label: '6A', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7404',
    title: 'Hex Inverter',
    family: 'TTL 74LS',
    functionSummary: 'Contains six independent inverters. Performs Y = NOT A.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '9.0 ns',
    truthTable: {
      headers: ['A', 'Y'],
      rows: [
        ['0', '1'],
        ['1', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Input 1' },
      { pin: 2, symbol: '1Y', description: 'Output 1' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC' }
    ],
    operatingNotes: ['Six independent inverting gates.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 2: 'Z', 4: 'Z', 6: 'Z', 8: 'Z', 10: 'Z', 12: 'Z' } };
    return {
      outputs: {
        2: logicNot(getPin(inputs, 1)),
        4: logicNot(getPin(inputs, 3)),
        6: logicNot(getPin(inputs, 5)),
        8: logicNot(getPin(inputs, 9)),
        10: logicNot(getPin(inputs, 11)),
        12: logicNot(getPin(inputs, 13)),
      }
    };
  }
};

// 7405: Hex Inverter with Open-Collector Outputs
export const ic7405: ICDefinition = {
  ...ic7404,
  id: '7405',
  name: '74LS05 / 7405',
  description: 'Hex Inverters with Open-Collector Outputs',
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 2: 'Z', 4: 'Z', 6: 'Z', 8: 'Z', 10: 'Z', 12: 'Z' } };
    // Open collector: pulls to 0 when active, or Z (high impedance) when inactive (needs pull-up)
    const oc = (val: LogicValue) => (val === '1' ? '0' : val === '0' ? '1' : 'X');
    return {
      outputs: {
        2: oc(getPin(inputs, 1)),
        4: oc(getPin(inputs, 3)),
        6: oc(getPin(inputs, 5)),
        8: oc(getPin(inputs, 9)),
        10: oc(getPin(inputs, 11)),
        12: oc(getPin(inputs, 13)),
      }
    };
  }
};

// 7408: Quad 2-Input AND Gate (14 pins)
// 1=1A, 2=1B, 3=1Y, 4=2A, 5=2B, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=4Y, 12=4A, 13=4B, 14=VCC
export const ic7408: ICDefinition = {
  id: '7408',
  name: '74LS08 / 74HC08',
  aliases: ['7408', '74LS08', '74HC08'],
  category: 'combinational',
  pinCount: 14,
  description: 'Quad 2-Input AND Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1B', type: 'INPUT' },
    { pinNumber: 3, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 4, label: '2A', type: 'INPUT' },
    { pinNumber: 5, label: '2B', type: 'INPUT' },
    { pinNumber: 6, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '3Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '3A', type: 'INPUT' },
    { pinNumber: 10, label: '3B', type: 'INPUT' },
    { pinNumber: 11, label: '4Y', type: 'OUTPUT' },
    { pinNumber: 12, label: '4A', type: 'INPUT' },
    { pinNumber: 13, label: '4B', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7408',
    title: 'Quad 2-Input AND Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains four independent 2-input positive-AND gates. Performs Y = A AND B.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '8.0 ns',
    truthTable: {
      headers: ['A', 'B', 'Y'],
      rows: [
        ['0', '0', '0'],
        ['0', '1', '0'],
        ['1', '0', '0'],
        ['1', '1', '1'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Gate 1 Input A' },
      { pin: 2, symbol: '1B', description: 'Gate 1 Input B' },
      { pin: 3, symbol: '1Y', description: 'Gate 1 Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC (+5V)' },
    ],
    operatingNotes: ['Standard AND gate. Output HIGH only when both inputs are HIGH.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 3: 'Z', 6: 'Z', 8: 'Z', 11: 'Z' } };
    return {
      outputs: {
        3: logicAnd(getPin(inputs, 1), getPin(inputs, 2)),
        6: logicAnd(getPin(inputs, 4), getPin(inputs, 5)),
        8: logicAnd(getPin(inputs, 9), getPin(inputs, 10)),
        11: logicAnd(getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7410: Triple 3-Input NAND Gate (14 pins)
// 1=1A, 2=1B, 3=2A, 4=2B, 5=2C, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=3C, 12=1Y, 13=1C, 14=VCC
export const ic7410: ICDefinition = {
  id: '7410',
  name: '74LS10 / 74HC10',
  category: 'combinational',
  pinCount: 14,
  description: 'Triple 3-Input NAND Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1B', type: 'INPUT' },
    { pinNumber: 3, label: '2A', type: 'INPUT' },
    { pinNumber: 4, label: '2B', type: 'INPUT' },
    { pinNumber: 5, label: '2C', type: 'INPUT' },
    { pinNumber: 6, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '3Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '3A', type: 'INPUT' },
    { pinNumber: 10, label: '3B', type: 'INPUT' },
    { pinNumber: 11, label: '3C', type: 'INPUT' },
    { pinNumber: 12, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 13, label: '1C', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7410',
    title: 'Triple 3-Input NAND Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains three independent 3-input NAND gates. Y = NOT(A AND B AND C).',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '9.0 ns',
    truthTable: {
      headers: ['A', 'B', 'C', 'Y'],
      rows: [
        ['0', 'X', 'X', '1'],
        ['X', '0', 'X', '1'],
        ['X', 'X', '0', '1'],
        ['1', '1', '1', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Gate 1 Input A' },
      { pin: 2, symbol: '1B', description: 'Gate 1 Input B' },
      { pin: 13, symbol: '1C', description: 'Gate 1 Input C' },
      { pin: 12, symbol: '1Y', description: 'Gate 1 Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC (+5V)' },
    ],
    operatingNotes: ['Note pin 13 is Gate 1 Input C, and pin 12 is Gate 1 Output Y.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 12: 'Z', 6: 'Z', 8: 'Z' } };
    return {
      outputs: {
        12: logicNandMultiple(getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 13)),
        6: logicNandMultiple(getPin(inputs, 3), getPin(inputs, 4), getPin(inputs, 5)),
        8: logicNandMultiple(getPin(inputs, 9), getPin(inputs, 10), getPin(inputs, 11)),
      }
    };
  }
};

// 7411: Triple 3-Input AND Gate (14 pins)
export const ic7411: ICDefinition = {
  ...ic7410,
  id: '7411',
  name: '74LS11 / 74HC11',
  description: 'Triple 3-Input AND Gates',
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 12: 'Z', 6: 'Z', 8: 'Z' } };
    return {
      outputs: {
        12: logicAndMultiple(getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 13)),
        6: logicAndMultiple(getPin(inputs, 3), getPin(inputs, 4), getPin(inputs, 5)),
        8: logicAndMultiple(getPin(inputs, 9), getPin(inputs, 10), getPin(inputs, 11)),
      }
    };
  }
};

// 7414: Hex Inverter with Schmitt Trigger Inputs (14 pins)
export const ic7414: ICDefinition = {
  ...ic7404,
  id: '7414',
  name: '74LS14 / 74HC14',
  description: 'Hex Inverters with Schmitt Trigger Inputs',
};

// 7420: Dual 4-Input NAND Gate (14 pins)
// 1=1A, 2=1B, 3=NC, 4=1C, 5=1D, 6=1Y, 7=GND, 8=2Y, 9=2A, 10=2B, 11=NC, 12=2C, 13=2D, 14=VCC
export const ic7420: ICDefinition = {
  id: '7420',
  name: '74LS20 / 74HC20',
  category: 'combinational',
  pinCount: 14,
  description: 'Dual 4-Input NAND Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1B', type: 'INPUT' },
    { pinNumber: 3, label: 'NC', type: 'NC' },
    { pinNumber: 4, label: '1C', type: 'INPUT' },
    { pinNumber: 5, label: '1D', type: 'INPUT' },
    { pinNumber: 6, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '2A', type: 'INPUT' },
    { pinNumber: 10, label: '2B', type: 'INPUT' },
    { pinNumber: 11, label: 'NC', type: 'NC' },
    { pinNumber: 12, label: '2C', type: 'INPUT' },
    { pinNumber: 13, label: '2D', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7420',
    title: 'Dual 4-Input NAND Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains two independent 4-input NAND gates. Y = NOT(A AND B AND C AND D).',
    pinCount: 14,
    logicFamily: 'Standard TTL',
    supplyVoltage: '5.0V',
    propagationDelay: '10.0 ns',
    truthTable: {
      headers: ['A', 'B', 'C', 'D', 'Y'],
      rows: [
        ['1', '1', '1', '1', '0'],
        ['Any', 'other', 'input', 'LOW', '1']
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Gate 1 Input A' },
      { pin: 2, symbol: '1B', description: 'Gate 1 Input B' },
      { pin: 4, symbol: '1C', description: 'Gate 1 Input C' },
      { pin: 5, symbol: '1D', description: 'Gate 1 Input D' },
      { pin: 6, symbol: '1Y', description: 'Gate 1 Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC (+5V)' },
    ],
    operatingNotes: ['Pins 3 and 11 are No Connection (NC).']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 6: 'Z', 8: 'Z' } };
    return {
      outputs: {
        6: logicNandMultiple(getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 4), getPin(inputs, 5)),
        8: logicNandMultiple(getPin(inputs, 9), getPin(inputs, 10), getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7421: Dual 4-Input AND Gate (14 pins)
export const ic7421: ICDefinition = {
  ...ic7420,
  id: '7421',
  name: '74LS21 / 74HC21',
  description: 'Dual 4-Input AND Gates',
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 6: 'Z', 8: 'Z' } };
    return {
      outputs: {
        6: logicAndMultiple(getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 4), getPin(inputs, 5)),
        8: logicAndMultiple(getPin(inputs, 9), getPin(inputs, 10), getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7427: Triple 3-Input NOR Gate (14 pins)
// 1=1A, 2=1B, 3=2A, 4=2B, 5=2C, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=3C, 12=1Y, 13=1C, 14=VCC
export const ic7427: ICDefinition = {
  ...ic7410,
  id: '7427',
  name: '74LS27 / 74HC27',
  description: 'Triple 3-Input NOR Gates',
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 12: 'Z', 6: 'Z', 8: 'Z' } };
    return {
      outputs: {
        12: logicNorMultiple(getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 13)),
        6: logicNorMultiple(getPin(inputs, 3), getPin(inputs, 4), getPin(inputs, 5)),
        8: logicNorMultiple(getPin(inputs, 9), getPin(inputs, 10), getPin(inputs, 11)),
      }
    };
  }
};

// 7430: 8-Input NAND Gate (14 pins)
// 1=A, 2=B, 3=C, 4=D, 5=E, 6=F, 7=GND, 8=Y, 9=NC, 10=NC, 11=G, 12=H, 13=NC, 14=VCC
export const ic7430: ICDefinition = {
  id: '7430',
  name: '74LS30 / 74HC30',
  category: 'combinational',
  pinCount: 14,
  description: '8-Input NAND Gate',
  pins: [
    { pinNumber: 1, label: 'A', type: 'INPUT' },
    { pinNumber: 2, label: 'B', type: 'INPUT' },
    { pinNumber: 3, label: 'C', type: 'INPUT' },
    { pinNumber: 4, label: 'D', type: 'INPUT' },
    { pinNumber: 5, label: 'E', type: 'INPUT' },
    { pinNumber: 6, label: 'F', type: 'INPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: 'Y', type: 'OUTPUT' },
    { pinNumber: 9, label: 'NC', type: 'NC' },
    { pinNumber: 10, label: 'NC', type: 'NC' },
    { pinNumber: 11, label: 'G', type: 'INPUT' },
    { pinNumber: 12, label: 'H', type: 'INPUT' },
    { pinNumber: 13, label: 'NC', type: 'NC' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7430',
    title: '8-Input NAND Gate',
    family: 'TTL 74LS',
    functionSummary: 'Single 8-input NAND gate. Output Y goes LOW only when all 8 inputs (A through H) are HIGH.',
    pinCount: 14,
    logicFamily: 'Standard TTL',
    supplyVoltage: '5.0V',
    propagationDelay: '12.0 ns',
    truthTable: {
      headers: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'Y'],
      rows: [
        ['1', '1', '1', '1', '1', '1', '1', '1', '0'],
        ['Any', 'input', 'is', 'LOW', '-', '-', '-', '-', '1']
      ]
    },
    pinDescriptions: [
      { pin: 8, symbol: 'Y', description: 'Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Pins 9, 10, 13 are NC.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 8: 'Z' } };
    const allInputs = [
      getPin(inputs, 1), getPin(inputs, 2), getPin(inputs, 3), getPin(inputs, 4),
      getPin(inputs, 5), getPin(inputs, 6), getPin(inputs, 11), getPin(inputs, 12)
    ];
    return {
      outputs: {
        8: logicNandMultiple(...allInputs)
      }
    };
  }
};

// 7432: Quad 2-Input OR Gate (14 pins)
// 1=1A, 2=1B, 3=1Y, 4=2A, 5=2B, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=4Y, 12=4A, 13=4B, 14=VCC
export const ic7432: ICDefinition = {
  id: '7432',
  name: '74LS32 / 74HC32',
  aliases: ['7432', '74LS32', '74HC32'],
  category: 'combinational',
  pinCount: 14,
  description: 'Quad 2-Input OR Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1B', type: 'INPUT' },
    { pinNumber: 3, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 4, label: '2A', type: 'INPUT' },
    { pinNumber: 5, label: '2B', type: 'INPUT' },
    { pinNumber: 6, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '3Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '3A', type: 'INPUT' },
    { pinNumber: 10, label: '3B', type: 'INPUT' },
    { pinNumber: 11, label: '4Y', type: 'OUTPUT' },
    { pinNumber: 12, label: '4A', type: 'INPUT' },
    { pinNumber: 13, label: '4B', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7432',
    title: 'Quad 2-Input OR Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains four independent 2-input OR gates. Y = A OR B.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '10.0 ns',
    truthTable: {
      headers: ['A', 'B', 'Y'],
      rows: [
        ['0', '0', '0'],
        ['0', '1', '1'],
        ['1', '0', '1'],
        ['1', '1', '1'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Gate 1 Input A' },
      { pin: 2, symbol: '1B', description: 'Gate 1 Input B' },
      { pin: 3, symbol: '1Y', description: 'Gate 1 Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Four standard OR gates.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 3: 'Z', 6: 'Z', 8: 'Z', 11: 'Z' } };
    return {
      outputs: {
        3: logicOr(getPin(inputs, 1), getPin(inputs, 2)),
        6: logicOr(getPin(inputs, 4), getPin(inputs, 5)),
        8: logicOr(getPin(inputs, 9), getPin(inputs, 10)),
        11: logicOr(getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7438: Quad 2-Input NAND Buffer with Open-Collector Outputs
export const ic7438: ICDefinition = {
  ...ic7400,
  id: '7438',
  name: '74LS38 / 7438',
  description: 'Quad 2-Input NAND Buffers (Open-Collector)',
};

// 7486: Quad 2-Input XOR Gate (14 pins)
// 1=1A, 2=1B, 3=1Y, 4=2A, 5=2B, 6=2Y, 7=GND, 8=3Y, 9=3A, 10=3B, 11=4Y, 12=4A, 13=4B, 14=VCC
export const ic7486: ICDefinition = {
  id: '7486',
  name: '74LS86 / 74HC86',
  aliases: ['7486', '74LS86', '74HC86'],
  category: 'combinational',
  pinCount: 14,
  description: 'Quad 2-Input Exclusive-OR (XOR) Gates',
  pins: [
    { pinNumber: 1, label: '1A', type: 'INPUT' },
    { pinNumber: 2, label: '1B', type: 'INPUT' },
    { pinNumber: 3, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 4, label: '2A', type: 'INPUT' },
    { pinNumber: 5, label: '2B', type: 'INPUT' },
    { pinNumber: 6, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 7, label: 'GND', type: 'GND' },
    { pinNumber: 8, label: '3Y', type: 'OUTPUT' },
    { pinNumber: 9, label: '3A', type: 'INPUT' },
    { pinNumber: 10, label: '3B', type: 'INPUT' },
    { pinNumber: 11, label: '4Y', type: 'OUTPUT' },
    { pinNumber: 12, label: '4A', type: 'INPUT' },
    { pinNumber: 13, label: '4B', type: 'INPUT' },
    { pinNumber: 14, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7486',
    title: 'Quad 2-Input Exclusive-OR (XOR) Gate',
    family: 'TTL 74LS',
    functionSummary: 'Contains four independent 2-input XOR gates. Y = A XOR B.',
    pinCount: 14,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '10.0 ns',
    truthTable: {
      headers: ['A', 'B', 'Y'],
      rows: [
        ['0', '0', '0'],
        ['0', '1', '1'],
        ['1', '0', '1'],
        ['1', '1', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1A', description: 'Gate 1 Input A' },
      { pin: 2, symbol: '1B', description: 'Gate 1 Input B' },
      { pin: 3, symbol: '1Y', description: 'Gate 1 Output Y' },
      { pin: 7, symbol: 'GND', description: 'Ground' },
      { pin: 14, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Fundamental building block for adders, subtractors, and parity checkers.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 3: 'Z', 6: 'Z', 8: 'Z', 11: 'Z' } };
    return {
      outputs: {
        3: logicXor(getPin(inputs, 1), getPin(inputs, 2)),
        6: logicXor(getPin(inputs, 4), getPin(inputs, 5)),
        8: logicXor(getPin(inputs, 9), getPin(inputs, 10)),
        11: logicXor(getPin(inputs, 12), getPin(inputs, 13)),
      }
    };
  }
};

// 7485: 4-Bit Magnitude Comparator (16 pins)
// Pins: 1=B3, 2=IA<B, 3=IA=B, 4=IA>B, 5=OA>B, 6=OA=B, 7=OA<B, 8=GND, 9=B0, 10=A0, 11=B1, 12=A1, 13=A2, 14=B2, 15=A3, 16=VCC
export const ic7485: ICDefinition = {
  id: '7485',
  name: '74LS85 / 74HC85',
  aliases: ['7485', '74LS85', '74HC85'],
  category: 'combinational',
  pinCount: 16,
  description: '4-Bit Magnitude Comparator',
  pins: [
    { pinNumber: 1, label: 'B3', type: 'INPUT' },
    { pinNumber: 2, label: 'I(A<B)', type: 'INPUT', description: 'Cascading Input A<B' },
    { pinNumber: 3, label: 'I(A=B)', type: 'INPUT', description: 'Cascading Input A=B' },
    { pinNumber: 4, label: 'I(A>B)', type: 'INPUT', description: 'Cascading Input A>B' },
    { pinNumber: 5, label: 'O(A>B)', type: 'OUTPUT', description: 'Output A>B' },
    { pinNumber: 6, label: 'O(A=B)', type: 'OUTPUT', description: 'Output A=B' },
    { pinNumber: 7, label: 'O(A<B)', type: 'OUTPUT', description: 'Output A<B' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'B0', type: 'INPUT' },
    { pinNumber: 10, label: 'A0', type: 'INPUT' },
    { pinNumber: 11, label: 'B1', type: 'INPUT' },
    { pinNumber: 12, label: 'A1', type: 'INPUT' },
    { pinNumber: 13, label: 'A2', type: 'INPUT' },
    { pinNumber: 14, label: 'B2', type: 'INPUT' },
    { pinNumber: 15, label: 'A3', type: 'INPUT' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7485',
    title: '4-Bit Magnitude Comparator',
    family: 'TTL 74LS',
    functionSummary: 'Compares two 4-bit binary or BCD words (A and B). Provides A>B, A=B, and A<B outputs with expansion inputs.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['Comparing Inputs', 'Cascading I(A>B)', 'Cascading I(A<B)', 'Cascading I(A=B)', 'O(A>B)', 'O(A<B)', 'O(A=B)'],
      rows: [
        ['A3 > B3', 'X', 'X', 'X', '1', '0', '0'],
        ['A3 < B3', 'X', 'X', 'X', '0', '1', '0'],
        ['A = B', '1', '0', '0', '1', '0', '0'],
        ['A = B', '0', '1', '0', '0', '1', '0'],
        ['A = B', '0', '0', '1', '0', '0', '1'],
      ]
    },
    pinDescriptions: [
      { pin: 5, symbol: 'O(A>B)', description: 'HIGH when Word A > Word B' },
      { pin: 6, symbol: 'O(A=B)', description: 'HIGH when Word A = Word B' },
      { pin: 7, symbol: 'O(A<B)', description: 'HIGH when Word A < Word B' },
      { pin: 3, symbol: 'I(A=B)', description: 'Tie HIGH for single 4-bit comparisons' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['For single-stage comparison, tie cascading input I(A=B) (pin 3) to HIGH, and I(A>B), I(A<B) to LOW.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 5: 'Z', 6: 'Z', 7: 'Z' } };
    
    const a0 = getPin(inputs, 10);
    const a1 = getPin(inputs, 12);
    const a2 = getPin(inputs, 13);
    const a3 = getPin(inputs, 15);

    const b0 = getPin(inputs, 9);
    const b1 = getPin(inputs, 11);
    const b2 = getPin(inputs, 14);
    const b3 = getPin(inputs, 1);

    const cGt = getPin(inputs, 4);
    const cLt = getPin(inputs, 2);
    const cEq = getPin(inputs, 3);

    // If any critical bit is unknown or floating
    const aBits = [a3, a2, a1, a0];
    const bBits = [b3, b2, b1, b0];

    let greater = false;
    let lesser = false;
    let equal = true;

    for (let i = 0; i < 4; i++) {
      const a = aBits[i];
      const b = bBits[i];
      if (a === 'X' || a === 'Z' || b === 'X' || b === 'Z') {
        return { outputs: { 5: 'X', 6: 'X', 7: 'X' } };
      }
      if (a === '1' && b === '0') {
        greater = true;
        equal = false;
        break;
      }
      if (a === '0' && b === '1') {
        lesser = true;
        equal = false;
        break;
      }
    }

    if (greater) return { outputs: { 5: '1', 6: '0', 7: '0' } };
    if (lesser) return { outputs: { 5: '0', 6: '0', 7: '1' } };

    // Equal: examine cascading inputs
    // If I(A=B) is HIGH and others LOW -> A=B output HIGH
    if (cEq === '1') return { outputs: { 5: '0', 6: '1', 7: '0' } };
    if (cGt === '1') return { outputs: { 5: '1', 6: '0', 7: '0' } };
    if (cLt === '1') return { outputs: { 5: '0', 6: '0', 7: '1' } };
    // Default cascading if unconnected/floating: assume equal if no external cascade
    return { outputs: { 5: '0', 6: '1', 7: '0' } };
  }
};

// 74138: 3-to-8 Line Decoder / Demultiplexer (16 pins)
// Pins: 1=A, 2=B, 3=C, 4=G2A(inv), 5=G2B(inv), 6=G1, 7=Y7(inv), 8=GND, 9=Y6(inv), 10=Y5(inv), 11=Y4(inv), 12=Y3(inv), 13=Y2(inv), 14=Y1(inv), 15=Y0(inv), 16=VCC
export const ic74138: ICDefinition = {
  id: '74138',
  name: '74LS138 / 74HC138',
  aliases: ['74138', '74LS138', '74HC138'],
  category: 'combinational',
  pinCount: 16,
  description: '3-to-8 Line Decoder / Demultiplexer (Active-LOW Outputs)',
  pins: [
    { pinNumber: 1, label: 'A', type: 'INPUT' },
    { pinNumber: 2, label: 'B', type: 'INPUT' },
    { pinNumber: 3, label: 'C', type: 'INPUT' },
    { pinNumber: 4, label: 'G2A', type: 'ENABLE', inverted: true },
    { pinNumber: 5, label: 'G2B', type: 'ENABLE', inverted: true },
    { pinNumber: 6, label: 'G1', type: 'ENABLE' },
    { pinNumber: 7, label: 'Y7', type: 'OUTPUT', inverted: true },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'Y6', type: 'OUTPUT', inverted: true },
    { pinNumber: 10, label: 'Y5', type: 'OUTPUT', inverted: true },
    { pinNumber: 11, label: 'Y4', type: 'OUTPUT', inverted: true },
    { pinNumber: 12, label: 'Y3', type: 'OUTPUT', inverted: true },
    { pinNumber: 13, label: 'Y2', type: 'OUTPUT', inverted: true },
    { pinNumber: 14, label: 'Y1', type: 'OUTPUT', inverted: true },
    { pinNumber: 15, label: 'Y0', type: 'OUTPUT', inverted: true },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74138',
    title: '3-to-8 Line Decoder / Demultiplexer',
    family: 'TTL 74LS',
    functionSummary: 'Decodes three binary select inputs (A, B, C) into one of eight active-LOW outputs (Y0 to Y7). Has 3 enable inputs (G1 active HIGH, G2A & G2B active LOW).',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '11.0 ns',
    truthTable: {
      headers: ['G1', 'G2A', 'G2B', 'C', 'B', 'A', 'Selected Output (LOW)'],
      rows: [
        ['0', 'X', 'X', 'X', 'X', 'X', 'None (All HIGH)'],
        ['X', '1', 'X', 'X', 'X', 'X', 'None (All HIGH)'],
        ['X', 'X', '1', 'X', 'X', 'X', 'None (All HIGH)'],
        ['1', '0', '0', '0', '0', '0', 'Y0 = 0'],
        ['1', '0', '0', '0', '0', '1', 'Y1 = 0'],
        ['1', '0', '0', '0', '1', '0', 'Y2 = 0'],
        ['1', '0', '0', '0', '1', '1', 'Y3 = 0'],
        ['1', '0', '0', '1', '0', '0', 'Y4 = 0'],
        ['1', '0', '0', '1', '0', '1', 'Y5 = 0'],
        ['1', '0', '0', '1', '1', '0', 'Y6 = 0'],
        ['1', '0', '0', '1', '1', '1', 'Y7 = 0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: 'A', description: 'Address bit 0 (LSB)' },
      { pin: 2, symbol: 'B', description: 'Address bit 1' },
      { pin: 3, symbol: 'C', description: 'Address bit 2 (MSB)' },
      { pin: 6, symbol: 'G1', description: 'Enable 1 (Active HIGH)' },
      { pin: 4, symbol: 'G2A', description: 'Enable 2A (Active LOW)' },
      { pin: 5, symbol: 'G2B', description: 'Enable 2B (Active LOW)' },
      { pin: 15, symbol: 'Y0', description: 'Output 0 (Active LOW)' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' }
    ],
    operatingNotes: ['Must connect G1 to HIGH and G2A, G2B to GND to enable the decoder!']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    const allHigh: Record<number, LogicValue> = { 15: '1', 14: '1', 13: '1', 12: '1', 11: '1', 10: '1', 9: '1', 7: '1' };
    if (!isPowered) return { outputs: { 15: 'Z', 14: 'Z', 13: 'Z', 12: 'Z', 11: 'Z', 10: 'Z', 9: 'Z', 7: 'Z' } };

    const g1 = getPin(inputs, 6);
    const g2a = getPin(inputs, 4);
    const g2b = getPin(inputs, 5);

    // Enabled when G1=1 AND G2A=0 AND G2B=0
    const enabled = (g1 === '1') && (g2a === '0') && (g2b === '0');
    if (!enabled) return { outputs: allHigh };

    const a = getPin(inputs, 1);
    const b = getPin(inputs, 2);
    const c = getPin(inputs, 3);

    if (a === 'X' || b === 'X' || c === 'X' || a === 'Z' || b === 'Z' || c === 'Z') {
      return { outputs: { 15: 'X', 14: 'X', 13: 'X', 12: 'X', 11: 'X', 10: 'X', 9: 'X', 7: 'X' } };
    }

    const addr = (c === '1' ? 4 : 0) + (b === '1' ? 2 : 0) + (a === '1' ? 1 : 0);
    const outPins = [15, 14, 13, 12, 11, 10, 9, 7]; // Y0 to Y7

    const outputs = { ...allHigh };
    outputs[outPins[addr]] = '0'; // Active low output
    return { outputs };
  }
};

// 74139: Dual 2-to-4 Line Decoder/Demultiplexer (16 pins)
// Pins: 1=1G(inv), 2=1A, 3=1B, 4=1Y0(inv), 5=1Y1(inv), 6=1Y2(inv), 7=1Y3(inv), 8=GND, 9=2Y3(inv), 10=2Y2(inv), 11=2Y1(inv), 12=2Y0(inv), 13=2B, 14=2A, 15=2G(inv), 16=VCC
export const ic74139: ICDefinition = {
  id: '74139',
  name: '74LS139 / 74HC139',
  category: 'combinational',
  pinCount: 16,
  description: 'Dual 2-to-4 Line Decoder / Demultiplexer',
  pins: [
    { pinNumber: 1, label: '1G', type: 'ENABLE', inverted: true },
    { pinNumber: 2, label: '1A', type: 'INPUT' },
    { pinNumber: 3, label: '1B', type: 'INPUT' },
    { pinNumber: 4, label: '1Y0', type: 'OUTPUT', inverted: true },
    { pinNumber: 5, label: '1Y1', type: 'OUTPUT', inverted: true },
    { pinNumber: 6, label: '1Y2', type: 'OUTPUT', inverted: true },
    { pinNumber: 7, label: '1Y3', type: 'OUTPUT', inverted: true },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: '2Y3', type: 'OUTPUT', inverted: true },
    { pinNumber: 10, label: '2Y2', type: 'OUTPUT', inverted: true },
    { pinNumber: 11, label: '2Y1', type: 'OUTPUT', inverted: true },
    { pinNumber: 12, label: '2Y0', type: 'OUTPUT', inverted: true },
    { pinNumber: 13, label: '2B', type: 'INPUT' },
    { pinNumber: 14, label: '2A', type: 'INPUT' },
    { pinNumber: 15, label: '2G', type: 'ENABLE', inverted: true },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74139',
    title: 'Dual 2-to-4 Line Decoder',
    family: 'TTL 74LS',
    functionSummary: 'Two individual 2-to-4 decoders with active-LOW enable (G) and active-LOW outputs.',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '12.0 ns',
    truthTable: {
      headers: ['G', 'B', 'A', 'Y0', 'Y1', 'Y2', 'Y3'],
      rows: [
        ['1', 'X', 'X', '1', '1', '1', '1'],
        ['0', '0', '0', '0', '1', '1', '1'],
        ['0', '0', '1', '1', '0', '1', '1'],
        ['0', '1', '0', '1', '1', '0', '1'],
        ['0', '1', '1', '1', '1', '1', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 1, symbol: '1G', description: 'Enable 1 (Active LOW)' },
      { pin: 2, symbol: '1A', description: 'Select A, Unit 1' },
      { pin: 3, symbol: '1B', description: 'Select B, Unit 1' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Each section operates independently with its own active-LOW enable.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 4: 'Z', 5: 'Z', 6: 'Z', 7: 'Z', 9: 'Z', 10: 'Z', 11: 'Z', 12: 'Z' } };
    
    // Unit 1
    const g1 = getPin(inputs, 1);
    let out1: Record<number, LogicValue> = { 4: '1', 5: '1', 6: '1', 7: '1' };
    if (g1 === '0') {
      const a1 = getPin(inputs, 2);
      const b1 = getPin(inputs, 3);
      if (a1 !== 'X' && a1 !== 'Z' && b1 !== 'X' && b1 !== 'Z') {
        const addr1 = (b1 === '1' ? 2 : 0) + (a1 === '1' ? 1 : 0);
        const map1 = [4, 5, 6, 7];
        out1[map1[addr1]] = '0';
      }
    }

    // Unit 2
    const g2 = getPin(inputs, 15);
    let out2: Record<number, LogicValue> = { 12: '1', 11: '1', 10: '1', 9: '1' };
    if (g2 === '0') {
      const a2 = getPin(inputs, 14);
      const b2 = getPin(inputs, 13);
      if (a2 !== 'X' && a2 !== 'Z' && b2 !== 'X' && b2 !== 'Z') {
        const addr2 = (b2 === '1' ? 2 : 0) + (a2 === '1' ? 1 : 0);
        const map2 = [12, 11, 10, 9];
        out2[map2[addr2]] = '0';
      }
    }

    return { outputs: { ...out1, ...out2 } };
  }
};

// 74151: 8-to-1 Multiplexer (16 pins)
// Pins: 1=D3, 2=D2, 3=D1, 4=D0, 5=Y, 6=W(inv), 7=G(inv), 8=GND, 9=C, 10=B, 11=A, 12=D7, 13=D6, 14=D5, 15=D4, 16=VCC
export const ic74151: ICDefinition = {
  id: '74151',
  name: '74LS151 / 74HC151',
  aliases: ['74151', '74LS151', '74HC151'],
  category: 'combinational',
  pinCount: 16,
  description: '8-to-1 Line Data Selector / Multiplexer',
  pins: [
    { pinNumber: 1, label: 'D3', type: 'INPUT' },
    { pinNumber: 2, label: 'D2', type: 'INPUT' },
    { pinNumber: 3, label: 'D1', type: 'INPUT' },
    { pinNumber: 4, label: 'D0', type: 'INPUT' },
    { pinNumber: 5, label: 'Y', type: 'OUTPUT' },
    { pinNumber: 6, label: 'W', type: 'OUTPUT', inverted: true },
    { pinNumber: 7, label: 'G', type: 'ENABLE', inverted: true },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'C', type: 'INPUT' },
    { pinNumber: 10, label: 'B', type: 'INPUT' },
    { pinNumber: 11, label: 'A', type: 'INPUT' },
    { pinNumber: 12, label: 'D7', type: 'INPUT' },
    { pinNumber: 13, label: 'D6', type: 'INPUT' },
    { pinNumber: 14, label: 'D5', type: 'INPUT' },
    { pinNumber: 15, label: 'D4', type: 'INPUT' },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74151',
    title: '8-to-1 Line Data Selector / Multiplexer',
    family: 'TTL 74LS',
    functionSummary: 'Selects one of eight data inputs (D0-D7) according to a 3-bit binary address (A, B, C). Provides complementary outputs Y and W (W = NOT Y).',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '15.0 ns',
    truthTable: {
      headers: ['C', 'B', 'A', 'Enable G', 'Y', 'W'],
      rows: [
        ['X', 'X', 'X', '1', '0', '1'],
        ['0', '0', '0', '0', 'D0', 'NOT D0'],
        ['0', '0', '1', '0', 'D1', 'NOT D1'],
        ['0', '1', '0', '0', 'D2', 'NOT D2'],
        ['0', '1', '1', '0', 'D3', 'NOT D3'],
        ['1', '0', '0', '0', 'D4', 'NOT D4'],
        ['1', '0', '1', '0', 'D5', 'NOT D5'],
        ['1', '1', '0', '0', 'D6', 'NOT D6'],
        ['1', '1', '1', '0', 'D7', 'NOT D7'],
      ]
    },
    pinDescriptions: [
      { pin: 7, symbol: 'G', description: 'Enable/Strobe (Active LOW)' },
      { pin: 11, symbol: 'A', description: 'Select Input A (LSB)' },
      { pin: 10, symbol: 'B', description: 'Select Input B' },
      { pin: 9, symbol: 'C', description: 'Select Input C (MSB)' },
      { pin: 5, symbol: 'Y', description: 'True Output' },
      { pin: 6, symbol: 'W', description: 'Inverted Output' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' }
    ],
    operatingNotes: ['Pin 7 (G) must be tied LOW for normal operation. When G is HIGH, Y=0 and W=1.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 5: 'Z', 6: 'Z' } };

    const strobe = getPin(inputs, 7);
    if (strobe === '1') {
      return { outputs: { 5: '0', 6: '1' } };
    }

    const a = getPin(inputs, 11);
    const b = getPin(inputs, 10);
    const c = getPin(inputs, 9);

    if (a === 'X' || b === 'X' || c === 'X' || a === 'Z' || b === 'Z' || c === 'Z') {
      return { outputs: { 5: 'X', 6: 'X' } };
    }

    const addr = (c === '1' ? 4 : 0) + (b === '1' ? 2 : 0) + (a === '1' ? 1 : 0);
    const dataPins = [4, 3, 2, 1, 15, 14, 13, 12]; // D0 to D7
    const selectedVal = getPin(inputs, dataPins[addr]);

    return {
      outputs: {
        5: selectedVal,
        6: logicNot(selectedVal)
      }
    };
  }
};

// 74153: Dual 4-to-1 Multiplexer (16 pins)
// Pins: 1=1G(inv), 2=B(S1), 3=1C3, 4=1C2, 5=1C1, 6=1C0, 7=1Y, 8=GND, 9=2Y, 10=2C0, 11=2C1, 12=2C2, 13=2C3, 14=A(S0), 15=2G(inv), 16=VCC
export const ic74153: ICDefinition = {
  id: '74153',
  name: '74LS153 / 74HC153',
  aliases: ['74153', '74LS153', '74HC153'],
  category: 'combinational',
  pinCount: 16,
  description: 'Dual 4-to-1 Line Data Selector / Multiplexer',
  pins: [
    { pinNumber: 1, label: '1G', type: 'ENABLE', inverted: true },
    { pinNumber: 2, label: 'B', type: 'INPUT', description: 'Select B (MSB)' },
    { pinNumber: 3, label: '1C3', type: 'INPUT' },
    { pinNumber: 4, label: '1C2', type: 'INPUT' },
    { pinNumber: 5, label: '1C1', type: 'INPUT' },
    { pinNumber: 6, label: '1C0', type: 'INPUT' },
    { pinNumber: 7, label: '1Y', type: 'OUTPUT' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: '2Y', type: 'OUTPUT' },
    { pinNumber: 10, label: '2C0', type: 'INPUT' },
    { pinNumber: 11, label: '2C1', type: 'INPUT' },
    { pinNumber: 12, label: '2C2', type: 'INPUT' },
    { pinNumber: 13, label: '2C3', type: 'INPUT' },
    { pinNumber: 14, label: 'A', type: 'INPUT', description: 'Select A (LSB)' },
    { pinNumber: 15, label: '2G', type: 'ENABLE', inverted: true },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '74153',
    title: 'Dual 4-to-1 Line Multiplexer',
    family: 'TTL 74LS',
    functionSummary: 'Contains two independent 4-to-1 multiplexers with common select inputs (A, B) and separate active-LOW enable strobes (1G, 2G).',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '14.0 ns',
    truthTable: {
      headers: ['B', 'A', '1G', '1Y', '2G', '2Y'],
      rows: [
        ['X', 'X', '1', '0', '1', '0'],
        ['0', '0', '0', '1C0', '0', '2C0'],
        ['0', '1', '0', '1C1', '0', '2C1'],
        ['1', '0', '0', '1C2', '0', '2C2'],
        ['1', '1', '0', '1C3', '0', '2C3'],
      ]
    },
    pinDescriptions: [
      { pin: 14, symbol: 'A', description: 'Select A (LSB)' },
      { pin: 2, symbol: 'B', description: 'Select B (MSB)' },
      { pin: 1, symbol: '1G', description: 'Strobe 1 (Active LOW)' },
      { pin: 7, symbol: '1Y', description: 'Output 1' },
      { pin: 9, symbol: '2Y', description: 'Output 2' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Shares select pins A (pin 14) and B (pin 2) across both multiplexers.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 7: 'Z', 9: 'Z' } };

    const a = getPin(inputs, 14);
    const b = getPin(inputs, 2);

    let y1: LogicValue = '0';
    let y2: LogicValue = '0';

    const g1 = getPin(inputs, 1);
    const g2 = getPin(inputs, 15);

    if (a !== 'X' && a !== 'Z' && b !== 'X' && b !== 'Z') {
      const addr = (b === '1' ? 2 : 0) + (a === '1' ? 1 : 0);
      
      const c1Pins = [6, 5, 4, 3]; // 1C0, 1C1, 1C2, 1C3
      const c2Pins = [10, 11, 12, 13]; // 2C0, 2C1, 2C2, 2C3

      if (g1 === '0') y1 = getPin(inputs, c1Pins[addr]);
      if (g2 === '0') y2 = getPin(inputs, c2Pins[addr]);
    }

    return { outputs: { 7: y1, 9: y2 } };
  }
};

// 7447: BCD to 7-Segment Decoder / Driver (16 pins)
// Pins: 1=B, 2=C, 3=LT(inv), 4=BI/RBO(inv), 5=RBI(inv), 6=D, 7=A, 8=GND, 9=e, 10=d, 11=c, 12=b, 13=a, 14=g, 15=f, 16=VCC
// Outputs: a..g (Active LOW for common anode 7-seg displays)
export const ic7447: ICDefinition = {
  id: '7447',
  name: '74LS47 / 7447',
  category: 'combinational',
  pinCount: 16,
  description: 'BCD to 7-Segment Decoder/Driver (Active-LOW Open Collector)',
  pins: [
    { pinNumber: 1, label: 'B', type: 'INPUT' },
    { pinNumber: 2, label: 'C', type: 'INPUT' },
    { pinNumber: 3, label: 'LT', type: 'INPUT', inverted: true, description: 'Lamp Test' },
    { pinNumber: 4, label: 'BI/RBO', type: 'INPUT', inverted: true, description: 'Blanking Input / Ripple Blanking Output' },
    { pinNumber: 5, label: 'RBI', type: 'INPUT', inverted: true, description: 'Ripple Blanking Input' },
    { pinNumber: 6, label: 'D', type: 'INPUT', description: 'BCD Input D (MSB)' },
    { pinNumber: 7, label: 'A', type: 'INPUT', description: 'BCD Input A (LSB)' },
    { pinNumber: 8, label: 'GND', type: 'GND' },
    { pinNumber: 9, label: 'e', type: 'OUTPUT', inverted: true },
    { pinNumber: 10, label: 'd', type: 'OUTPUT', inverted: true },
    { pinNumber: 11, label: 'c', type: 'OUTPUT', inverted: true },
    { pinNumber: 12, label: 'b', type: 'OUTPUT', inverted: true },
    { pinNumber: 13, label: 'a', type: 'OUTPUT', inverted: true },
    { pinNumber: 14, label: 'g', type: 'OUTPUT', inverted: true },
    { pinNumber: 15, label: 'f', type: 'OUTPUT', inverted: true },
    { pinNumber: 16, label: 'VCC', type: 'VCC' },
  ],
  datasheet: {
    icNumber: '7447',
    title: 'BCD to 7-Segment Decoder / Driver',
    family: 'TTL 74LS',
    functionSummary: 'Accepts 4-bit BCD input and decodes it to drive 7-segment displays. Outputs a through g are active-LOW.',
    pinCount: 16,
    logicFamily: 'Standard TTL',
    supplyVoltage: '5.0V',
    propagationDelay: '20.0 ns',
    truthTable: {
      headers: ['D', 'C', 'B', 'A', 'Digit', 'a', 'b', 'c', 'd', 'e', 'f', 'g'],
      rows: [
        ['0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '1'],
        ['0', '0', '0', '1', '1', '1', '0', '0', '1', '1', '1', '1'],
        ['0', '0', '1', '0', '2', '0', '0', '1', '0', '0', '1', '0'],
        ['0', '0', '1', '1', '3', '0', '0', '0', '0', '1', '1', '0'],
        ['0', '1', '0', '0', '4', '1', '0', '0', '1', '1', '0', '0'],
        ['0', '1', '0', '1', '5', '0', '1', '0', '0', '1', '0', '0'],
        ['0', '1', '1', '0', '6', '1', '1', '0', '0', '0', '0', '0'],
        ['0', '1', '1', '1', '7', '0', '0', '0', '1', '1', '1', '1'],
        ['1', '0', '0', '0', '8', '0', '0', '0', '0', '0', '0', '0'],
        ['1', '0', '0', '1', '9', '0', '0', '0', '1', '1', '0', '0'],
      ]
    },
    pinDescriptions: [
      { pin: 7, symbol: 'A', description: 'Input A (LSB)' },
      { pin: 1, symbol: 'B', description: 'Input B' },
      { pin: 2, symbol: 'C', description: 'Input C' },
      { pin: 6, symbol: 'D', description: 'Input D (MSB)' },
      { pin: 3, symbol: 'LT', description: 'Lamp Test (Active LOW)' },
      { pin: 13, symbol: 'a', description: 'Segment a output (Active LOW)' },
      { pin: 8, symbol: 'GND', description: 'Ground' },
      { pin: 16, symbol: 'VCC', description: 'VCC' },
    ],
    operatingNotes: ['Lamp Test (pin 3) tests all segments (sets all to 0). Connect LT to HIGH for normal decoding.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    const allOff: Record<number, LogicValue> = { 13: '1', 12: '1', 11: '1', 10: '1', 9: '1', 15: '1', 14: '1' };
    if (!isPowered) return { outputs: { 13: 'Z', 12: 'Z', 11: 'Z', 10: 'Z', 9: 'Z', 15: 'Z', 14: 'Z' } };

    const lt = getPin(inputs, 3);
    if (lt === '0') {
      // Lamp test active: all segments ON (active LOW = '0')
      return { outputs: { 13: '0', 12: '0', 11: '0', 10: '0', 9: '0', 15: '0', 14: '0' } };
    }

    const bi = getPin(inputs, 4);
    if (bi === '0') {
      // Blanking input: all segments OFF
      return { outputs: allOff };
    }

    const a = getPin(inputs, 7);
    const b = getPin(inputs, 1);
    const c = getPin(inputs, 2);
    const d = getPin(inputs, 6);

    const bcd = (d === '1' ? 8 : 0) + (c === '1' ? 4 : 0) + (b === '1' ? 2 : 0) + (a === '1' ? 1 : 0);

    // Standard 7447 active-low decoding patterns [a, b, c, d, e, f, g]
    const bcdTable: Record<number, LogicValue[]> = {
      0: ['0', '0', '0', '0', '0', '0', '1'],
      1: ['1', '0', '0', '1', '1', '1', '1'],
      2: ['0', '0', '1', '0', '0', '1', '0'],
      3: ['0', '0', '0', '0', '1', '1', '0'],
      4: ['1', '0', '0', '1', '1', '0', '0'],
      5: ['0', '1', '0', '0', '1', '0', '0'],
      6: ['1', '1', '0', '0', '0', '0', '0'],
      7: ['0', '0', '0', '1', '1', '1', '1'],
      8: ['0', '0', '0', '0', '0', '0', '0'],
      9: ['0', '0', '0', '0', '1', '0', '0'],
    };

    const pat = bcdTable[bcd] || ['1', '1', '1', '1', '1', '1', '1'];
    return {
      outputs: {
        13: pat[0], // a
        12: pat[1], // b
        11: pat[2], // c
        10: pat[3], // d
        9: pat[4],  // e
        15: pat[5], // f
        14: pat[6], // g
      }
    };
  }
};

// 7483: 4-Bit Binary Full Adder (16 pins)
// Pins: 1=A4, 2=S3, 3=A3, 4=B3, 5=VCC, 6=S2, 7=B2, 8=A2, 9=S1, 10=A1, 11=B1, 12=GND, 13=C0, 14=C4, 15=S4, 16=B4
export const ic7483: ICDefinition = {
  id: '7483',
  name: '74LS83 / 7483',
  aliases: ['7483', '74LS83', '74283'],
  category: 'combinational',
  pinCount: 16,
  description: '4-Bit Binary Full Adder with Fast Carry',
  pins: [
    { pinNumber: 1, label: 'A4', type: 'INPUT' },
    { pinNumber: 2, label: 'S3', type: 'OUTPUT' },
    { pinNumber: 3, label: 'A3', type: 'INPUT' },
    { pinNumber: 4, label: 'B3', type: 'INPUT' },
    { pinNumber: 5, label: 'VCC', type: 'VCC' },
    { pinNumber: 6, label: 'S2', type: 'OUTPUT' },
    { pinNumber: 7, label: 'B2', type: 'INPUT' },
    { pinNumber: 8, label: 'A2', type: 'INPUT' },
    { pinNumber: 9, label: 'S1', type: 'OUTPUT' },
    { pinNumber: 10, label: 'A1', type: 'INPUT' },
    { pinNumber: 11, label: 'B1', type: 'INPUT' },
    { pinNumber: 12, label: 'GND', type: 'GND' },
    { pinNumber: 13, label: 'C0', type: 'INPUT', description: 'Carry Input' },
    { pinNumber: 14, label: 'C4', type: 'OUTPUT', description: 'Carry Output' },
    { pinNumber: 15, label: 'S4', type: 'OUTPUT' },
    { pinNumber: 16, label: 'B4', type: 'INPUT' },
  ],
  datasheet: {
    icNumber: '7483',
    title: '4-Bit Binary Full Adder',
    family: 'TTL 74LS',
    functionSummary: 'Adds two 4-bit binary words (A1-A4 and B1-B4) plus carry-in (C0) to generate 4 sum bits (S1-S4) and carry-out (C4).',
    pinCount: 16,
    logicFamily: 'Standard TTL / 74LS',
    supplyVoltage: '5.0V',
    propagationDelay: '16.0 ns',
    truthTable: {
      headers: ['A', 'B', 'C0', 'Sum S', 'Carry C4'],
      rows: [
        ['A[4..1]', 'B[4..1]', 'C0', 'S = (A + B + C0) mod 16', 'C4 = (A + B + C0) >= 16 ? 1 : 0']
      ]
    },
    pinDescriptions: [
      { pin: 13, symbol: 'C0', description: 'Carry in' },
      { pin: 9, symbol: 'S1', description: 'Sum bit 1 (LSB)' },
      { pin: 6, symbol: 'S2', description: 'Sum bit 2' },
      { pin: 2, symbol: 'S3', description: 'Sum bit 3' },
      { pin: 15, symbol: 'S4', description: 'Sum bit 4 (MSB)' },
      { pin: 14, symbol: 'C4', description: 'Carry out' },
      { pin: 5, symbol: 'VCC', description: 'Power (+5V)' },
      { pin: 12, symbol: 'GND', description: 'Ground (0V)' },
    ],
    operatingNotes: ['Note that VCC is on pin 5 and GND is on pin 12 for the 7483 package.']
  },
  evaluate: (inputs, state, prevInputs, isPowered) => {
    if (!isPowered) return { outputs: { 9: 'Z', 6: 'Z', 2: 'Z', 15: 'Z', 14: 'Z' } };

    const toBit = (p: number) => (getPin(inputs, p) === '1' ? 1 : 0);
    const a1 = toBit(10), a2 = toBit(8), a3 = toBit(3), a4 = toBit(1);
    const b1 = toBit(11), b2 = toBit(7), b3 = toBit(4), b4 = toBit(16);
    const c0 = toBit(13);

    const aVal = a1 + (a2 << 1) + (a3 << 2) + (a4 << 3);
    const bVal = b1 + (b2 << 1) + (b3 << 2) + (b4 << 3);
    const sumTotal = aVal + bVal + c0;

    return {
      outputs: {
        9: (sumTotal & 1) ? '1' : '0',
        6: (sumTotal & 2) ? '1' : '0',
        2: (sumTotal & 4) ? '1' : '0',
        15: (sumTotal & 8) ? '1' : '0',
        14: (sumTotal >= 16) ? '1' : '0'
      }
    };
  }
};
