import { CircuitExperiment } from '../types/circuit';

export const COMBINATIONAL_EXPERIMENTS: CircuitExperiment[] = [
  {
    id: 'and-gate',
    category: 'combinational',
    title: 'Verification of AND Gate using IC 7408',
    objective: 'To study the operation of a 2-input AND gate and verify its truth table using IC 74LS08.',
    requiredICs: ['7408'],
    theory: 'The AND gate is a basic logic gate where the output is HIGH (1) only if all inputs are HIGH (1). The Boolean function is Y = A • B.',
    procedure: [
      'Insert IC 7408 into IC Base 1.',
      'Connect VCC (Pin 14) of IC 7408 to the +5V VCC supply.',
      'Connect GND (Pin 7) of IC 7408 to the 0V GND terminal.',
      'Connect Input Switch 0 (IN0) to Pin 1 (1A) of IC 7408.',
      'Connect Input Switch 1 (IN1) to Pin 2 (1B) of IC 7408.',
      'Connect Output LED 0 (OUT0) to Pin 3 (1Y) of IC 7408.',
      'Switch ON the Trainer Kit power and verify the truth table by toggling IN0 and IN1.'
    ],
    expectedTruthTable: {
      headers: ['Input A (IN0)', 'Input B (IN1)', 'Output Y (OUT0)'],
      rows: [
        ['0', '0', '0'],
        ['0', '1', '0'],
        ['1', '0', '0'],
        ['1', '1', '1'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC (+5V)', to: 'IC Base 1 Pin 14', description: 'Positive supply voltage' },
      { from: 'GND (0V)', to: 'IC Base 1 Pin 7', description: 'Ground' },
      { from: 'IN0', to: 'IC Base 1 Pin 1 (1A)', description: 'Input A' },
      { from: 'IN1', to: 'IC Base 1 Pin 2 (1B)', description: 'Input B' },
      { from: 'IC Base 1 Pin 3 (1Y)', to: 'OUT0', description: 'Output Y' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7408' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'nand-gate',
    category: 'combinational',
    title: 'Verification of NAND Gate (Universal Gate) using IC 7400',
    objective: 'To verify the truth table of the Quad 2-Input NAND gate (IC 74LS00).',
    requiredICs: ['7400'],
    theory: 'The NAND gate is a universal gate. Its output is LOW (0) only when all inputs are HIGH (1). Boolean expression: Y = (A • B)\'.',
    procedure: [
      'Insert IC 7400 into IC Base 1.',
      'Connect Pin 14 to +5V VCC and Pin 7 to GND.',
      'Connect IN0 to Pin 1 (1A) and IN1 to Pin 2 (1B).',
      'Connect Pin 3 (1Y) to OUT0.',
      'Verify that OUT0 lights up for all combinations except when both IN0 and IN1 are 1.'
    ],
    expectedTruthTable: {
      headers: ['Input A (IN0)', 'Input B (IN1)', 'Output Y (OUT0)'],
      rows: [
        ['0', '0', '1'],
        ['0', '1', '1'],
        ['1', '0', '1'],
        ['1', '1', '0'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'IC Base 1 Pin 14', description: 'VCC (+5V)' },
      { from: 'GND', to: 'IC Base 1 Pin 7', description: 'GND (0V)' },
      { from: 'IN0', to: 'IC Base 1 Pin 1', description: 'Input A' },
      { from: 'IN1', to: 'IC Base 1 Pin 2', description: 'Input B' },
      { from: 'IC Base 1 Pin 3', to: 'OUT0', description: 'Output Y' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7400' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'half-adder',
    category: 'combinational',
    title: 'Implementation of Half Adder using XOR (7486) & AND (7408)',
    objective: 'To design and construct a Half Adder circuit to add two single-bit binary inputs, generating Sum and Carry.',
    requiredICs: ['7486', '7408'],
    theory: 'A Half Adder adds two 1-bit binary inputs A and B. Sum = A ⊕ B (using XOR gate), Carry = A • B (using AND gate).',
    procedure: [
      'Insert IC 7486 into Base 1 and IC 7408 into Base 2.',
      'Wire VCC (Pin 14) and GND (Pin 7) for both ICs.',
      'Connect IN0 to Pin 1 of 7486 and Pin 1 of 7408 (Input A).',
      'Connect IN1 to Pin 2 of 7486 and Pin 2 of 7408 (Input B).',
      'Connect Pin 3 of 7486 (Sum) to OUT0.',
      'Connect Pin 3 of 7408 (Carry) to OUT1.',
      'Verify the adder truth table.'
    ],
    expectedTruthTable: {
      headers: ['A (IN0)', 'B (IN1)', 'Sum (OUT0)', 'Carry (OUT1)'],
      rows: [
        ['0', '0', '0', '0'],
        ['0', '1', '1', '0'],
        ['1', '0', '1', '0'],
        ['1', '1', '0', '1'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 14 & Base 2 Pin 14', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 7 & Base 2 Pin 7', description: 'Ground' },
      { from: 'IN0', to: 'Base 1 Pin 1 & Base 2 Pin 1', description: 'Input A bus' },
      { from: 'IN1', to: 'Base 1 Pin 2 & Base 2 Pin 2', description: 'Input B bus' },
      { from: 'Base 1 Pin 3 (7486 Sum)', to: 'OUT0', description: 'Sum Output' },
      { from: 'Base 2 Pin 3 (7408 Carry)', to: 'OUT1', description: 'Carry Output' },
    ],
    prebuiltCircuit: {
      icPlacements: [
        { baseIndex: 0, icType: '7486' },
        { baseIndex: 1, icType: '7408' }
      ],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 2 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#f97316' },
      ]
    }
  },
  {
    id: 'full-adder',
    category: 'combinational',
    title: 'Full Adder using IC 7486 (XOR), 7408 (AND) & 7432 (OR)',
    objective: 'To construct a 1-bit Full Adder that computes Sum and Carry-out from three inputs: A, B, and Cin.',
    requiredICs: ['7486', '7408', '7432'],
    theory: 'Sum = A ⊕ B ⊕ Cin. Carry = (A • B) + (Cin • (A ⊕ B)). Built by cascading two half adders and an OR gate.',
    procedure: [
      'Insert IC 7486 into Base 1, IC 7408 into Base 2, and IC 7432 into Base 3.',
      'Connect VCC (Pin 14) and GND (Pin 7) on all three IC bases.',
      'Wire Inputs A (IN0), B (IN1), and Cin (IN2).',
      'First XOR gate (7486 Pin 1, 2) produces A ⊕ B at Pin 3.',
      'Second XOR gate (7486 Pin 4, 5) combines (A ⊕ B) with Cin (IN2) to yield Sum at Pin 6 (connect to OUT0).',
      'Use 7408 gates for (A • B) and Cin • (A ⊕ B), then OR them with 7432 to get Carry at OUT1.'
    ],
    expectedTruthTable: {
      headers: ['A', 'B', 'Cin', 'Sum (OUT0)', 'Carry (OUT1)'],
      rows: [
        ['0', '0', '0', '0', '0'],
        ['0', '0', '1', '1', '0'],
        ['0', '1', '0', '1', '0'],
        ['0', '1', '1', '0', '1'],
        ['1', '0', '0', '1', '0'],
        ['1', '0', '1', '0', '1'],
        ['1', '1', '0', '0', '1'],
        ['1', '1', '1', '1', '1'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'IN0 (A)', to: 'Base 1 Pin 1 (7486) & Base 2 Pin 1 (7408)', description: 'Input A' },
      { from: 'IN1 (B)', to: 'Base 1 Pin 2 (7486) & Base 2 Pin 2 (7408)', description: 'Input B' },
      { from: 'Base 1 Pin 3 (A⊕B)', to: 'Base 1 Pin 4 (7486) & Base 2 Pin 4 (7408)', description: 'Intermediate Sum' },
      { from: 'IN2 (Cin)', to: 'Base 1 Pin 5 (7486) & Base 2 Pin 5 (7408)', description: 'Carry Input' },
      { from: 'Base 1 Pin 6 (Final Sum)', to: 'OUT0', description: 'Sum Output' },
      { from: 'Base 2 Pin 3 (A•B)', to: 'Base 3 Pin 1 (7432)', description: 'Carry product 1' },
      { from: 'Base 2 Pin 6 (Cin•(A⊕B))', to: 'Base 3 Pin 2 (7432)', description: 'Carry product 2' },
      { from: 'Base 3 Pin 3 (Final Carry)', to: 'OUT1', description: 'Carry Output' },
    ],
    prebuiltCircuit: {
      icPlacements: [
        { baseIndex: 0, icType: '7486' },
        { baseIndex: 1, icType: '7408' },
        { baseIndex: 2, icType: '7432' }
      ],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'VCC', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 7 }, color: '#1e293b' },
        // A, B to gate 1
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 2 }, color: '#3b82f6' },
        // Cin and intermediate sum
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#a855f7' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 4 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 5 }, color: '#a855f7' },
        // Outputs
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 3 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 1 }, color: '#f97316' },
        { from: { type: 'IC_PIN', icBaseIndex: 1, pinNumber: 6 }, to: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 2 }, color: '#f97316' },
        { from: { type: 'IC_PIN', icBaseIndex: 2, pinNumber: 3 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'mux-74151',
    category: 'combinational',
    title: '8-to-1 Multiplexer using IC 74151',
    objective: 'To study the multiplexing operation of IC 74LS151 and route 8 data lines using 3 select lines.',
    requiredICs: ['74151'],
    theory: 'IC 74151 selects 1 of 8 data inputs (D0-D7) according to a 3-bit binary address (A, B, C) and sends it to output Y.',
    procedure: [
      'Insert IC 74151 into Base 1.',
      'Connect VCC (Pin 16) and GND (Pin 8).',
      'Tie Strobe G (Pin 7) to GND (0V) to enable the multiplexer.',
      'Connect Select lines A, B, C to IN0, IN1, IN2.',
      'Connect Data inputs D0-D3 to IN3-IN6 and D4-D7 to +5V or GND.',
      'Connect Output Y (Pin 5) to OUT0.',
      'Change address inputs and verify that only the selected data bit routes to OUT0.'
    ],
    expectedTruthTable: {
      headers: ['C (IN2)', 'B (IN1)', 'A (IN0)', 'Selected Input', 'Output Y (OUT0)'],
      rows: [
        ['0', '0', '0', 'D0', 'D0'],
        ['0', '0', '1', 'D1', 'D1'],
        ['0', '1', '0', 'D2', 'D2'],
        ['0', '1', '1', 'D3', 'D3'],
        ['1', '0', '0', 'D4', 'D4'],
        ['1', '0', '1', 'D5', 'D5'],
        ['1', '1', '0', 'D6', 'D6'],
        ['1', '1', '1', 'D7', 'D7'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 16', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 8', description: 'Ground' },
      { from: 'GND', to: 'Base 1 Pin 7 (G)', description: 'Enable Strobe (Active LOW)' },
      { from: 'IN0', to: 'Base 1 Pin 11 (A)', description: 'Select Bit 0' },
      { from: 'IN1', to: 'Base 1 Pin 10 (B)', description: 'Select Bit 1' },
      { from: 'IN2', to: 'Base 1 Pin 9 (C)', description: 'Select Bit 2' },
      { from: 'IN3', to: 'Base 1 Pin 4 (D0)', description: 'Data Bit 0' },
      { from: 'IN4', to: 'Base 1 Pin 3 (D1)', description: 'Data Bit 1' },
      { from: 'Base 1 Pin 5 (Y)', to: 'OUT0', description: 'Multiplexer Output' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '74151' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 16 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 3 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 4 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'decoder-74138',
    category: 'combinational',
    title: '3-to-8 Line Decoder using IC 74138',
    objective: 'To implement a 3-to-8 binary decoder / demultiplexer with active-LOW outputs.',
    requiredICs: ['74138'],
    theory: 'The 74138 decodes 3 binary inputs (A, B, C) into one of eight mutually exclusive active-LOW outputs (Y0-Y7).',
    procedure: [
      'Insert IC 74138 into Base 1.',
      'Connect VCC (Pin 16) and GND (Pin 8).',
      'Tie G1 (Pin 6) to +5V VCC.',
      'Tie G2A (Pin 4) and G2B (Pin 5) to GND (0V) to enable decoding.',
      'Connect address lines A (Pin 1), B (Pin 2), C (Pin 3) to IN0, IN1, IN2.',
      'Connect outputs Y0 (Pin 15) to OUT0, Y1 (Pin 14) to OUT1, etc.',
      'Observe the active-LOW decoded output.'
    ],
    expectedTruthTable: {
      headers: ['C (IN2)', 'B (IN1)', 'A (IN0)', 'Active Output (LOW)'],
      rows: [
        ['0', '0', '0', 'Y0 = 0 (OUT0 = 0)'],
        ['0', '0', '1', 'Y1 = 0 (OUT1 = 0)'],
        ['0', '1', '0', 'Y2 = 0 (OUT2 = 0)'],
        ['0', '1', '1', 'Y3 = 0 (OUT3 = 0)'],
        ['1', '0', '0', 'Y4 = 0 (OUT4 = 0)'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 16', description: '+5V VCC' },
      { from: 'GND', to: 'Base 1 Pin 8', description: 'GND (0V)' },
      { from: 'VCC', to: 'Base 1 Pin 6 (G1)', description: 'Enable 1 (Active HIGH)' },
      { from: 'GND', to: 'Base 1 Pin 4 (G2A)', description: 'Enable 2A (Active LOW)' },
      { from: 'GND', to: 'Base 1 Pin 5 (G2B)', description: 'Enable 2B (Active LOW)' },
      { from: 'IN0', to: 'Base 1 Pin 1 (A)', description: 'Address A' },
      { from: 'IN1', to: 'Base 1 Pin 2 (B)', description: 'Address B' },
      { from: 'IN2', to: 'Base 1 Pin 3 (C)', description: 'Address C' },
      { from: 'Base 1 Pin 15 (Y0)', to: 'OUT0', description: 'Decoded Output 0' },
      { from: 'Base 1 Pin 14 (Y1)', to: 'OUT1', description: 'Decoded Output 1' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '74138' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 16 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: '#1e293b' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#3b82f6' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 15 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'comparator-7485',
    category: 'combinational',
    title: '4-Bit Magnitude Comparator using IC 7485',
    objective: 'To compare two 4-bit binary numbers A (A3-A0) and B (B3-B0) and determine whether A > B, A = B, or A < B.',
    requiredICs: ['7485'],
    theory: 'The 7485 compares two 4-bit binary words and activates one of three outputs: A>B (Pin 5), A=B (Pin 6), or A<B (Pin 7).',
    procedure: [
      'Insert IC 7485 into Base 1.',
      'Connect VCC (Pin 16) and GND (Pin 8).',
      'Tie cascading input I(A=B) (Pin 3) to +5V VCC, and I(A>B) (Pin 4), I(A<B) (Pin 2) to GND.',
      'Connect Word A bits (A0-A3) to IN0-IN3.',
      'Connect Word B bits (B0-B3) to IN4-IN7.',
      'Connect outputs A>B (Pin 5) to OUT0, A=B (Pin 6) to OUT1, and A<B (Pin 7) to OUT2.',
      'Test various 4-bit input combinations.'
    ],
    expectedTruthTable: {
      headers: ['Condition', 'A>B (OUT0)', 'A=B (OUT1)', 'A<B (OUT2)'],
      rows: [
        ['Word A > Word B', '1', '0', '0'],
        ['Word A = Word B', '0', '1', '0'],
        ['Word A < Word B', '0', '0', '1'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 16', description: 'VCC (+5V)' },
      { from: 'GND', to: 'Base 1 Pin 8', description: 'GND (0V)' },
      { from: 'VCC', to: 'Base 1 Pin 3 (I A=B)', description: 'Cascading Equality input' },
      { from: 'IN0..IN3', to: 'Base 1 Pins 10, 12, 13, 15 (A0-A3)', description: 'Word A' },
      { from: 'IN4..IN7', to: 'Base 1 Pins 9, 11, 14, 1 (B0-B3)', description: 'Word B' },
      { from: 'Base 1 Pin 5 (A>B)', to: 'OUT0', description: 'A > B indicator' },
      { from: 'Base 1 Pin 6 (A=B)', to: 'OUT1', description: 'A = B indicator' },
      { from: 'Base 1 Pin 7 (A<B)', to: 'OUT2', description: 'A < B indicator' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7485' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 16 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: '#1e293b' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#ef4444' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 4 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 5 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: '#10b981' },
      ]
    }
  }
];

export const SEQUENTIAL_EXPERIMENTS: CircuitExperiment[] = [
  {
    id: 'd-flipflop',
    category: 'sequential',
    title: 'Verification of D Flip-Flop using IC 7474',
    objective: 'To study the edge-triggered operation of the D Flip-Flop and observe state transitions on clock pulses.',
    requiredICs: ['7474'],
    theory: 'The D flip-flop stores 1 bit of data. On the rising edge of the clock (0->1), the state Q captures the logic level at D. Asynchronous PRE and CLR override the clock.',
    procedure: [
      'Insert IC 7474 into Base 1.',
      'Connect VCC (Pin 14) and GND (Pin 7).',
      'Tie 1PRE (Pin 4) and 1CLR (Pin 1) to +5V VCC (inactive high).',
      'Connect Data input D (Pin 2) to IN0.',
      'Connect Clock input 1CLK (Pin 3) to the Manual Pulse Generator output.',
      'Connect True Output 1Q (Pin 5) to OUT0, and Complement 1Q_BAR (Pin 6) to OUT1.',
      'Change IN0, press the MANUAL PULSE button, and observe Q latching the input state.'
    ],
    expectedTruthTable: {
      headers: ['Clock Pulse', 'Data (IN0)', 'Next Q (OUT0)', 'Next Q_BAR (OUT1)'],
      rows: [
        ['Rising Edge ↑', '0', '0', '1'],
        ['Rising Edge ↑', '1', '1', '0'],
        ['No Edge / 0 / 1', 'X', 'No Change', 'No Change'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 14', description: 'VCC (+5V)' },
      { from: 'GND', to: 'Base 1 Pin 7', description: 'GND (0V)' },
      { from: 'VCC', to: 'Base 1 Pin 4 (1PRE)', description: 'Preset held inactive HIGH' },
      { from: 'VCC', to: 'Base 1 Pin 1 (1CLR)', description: 'Clear held inactive HIGH' },
      { from: 'IN0', to: 'Base 1 Pin 2 (1D)', description: 'Data Input' },
      { from: 'MANUAL PULSE', to: 'Base 1 Pin 3 (1CLK)', description: 'Clock Trigger' },
      { from: 'Base 1 Pin 5 (1Q)', to: 'OUT0', description: 'Q Output' },
      { from: 'Base 1 Pin 6 (1Q_BAR)', to: 'OUT1', description: 'Q_BAR Output' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7474' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#ef4444' },
        { from: { type: 'VCC', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#ef4444' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'MANUAL_PULSE', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'jk-flipflop',
    category: 'sequential',
    title: 'Verification of J-K Flip-Flop using IC 7476',
    objective: 'To study the four operating modes of the J-K flip-flop: Hold, Reset, Set, and Toggle.',
    requiredICs: ['7476'],
    theory: 'The J-K flip-flop is a universal flip-flop that eliminates the invalid state of the S-R latch. When J=K=1, the output toggles on each falling clock edge.',
    procedure: [
      'Insert IC 7476 into Base 1.',
      'Connect VCC to Pin 5 and GND to Pin 13.',
      'Tie 1PRE (Pin 2) and 1CLR (Pin 3) to +5V VCC.',
      'Connect 1J (Pin 4) to IN0 and 1K (Pin 16) to IN1.',
      'Connect 1CLK (Pin 1) to MANUAL PULSE.',
      'Connect 1Q (Pin 15) to OUT0 and 1Q_BAR (Pin 14) to OUT1.',
      'Set J=1, K=1 and trigger clock pulses to observe toggling.'
    ],
    expectedTruthTable: {
      headers: ['Clock', 'J (IN0)', 'K (IN1)', 'Operation', 'Qn+1 (OUT0)'],
      rows: [
        ['Falling ↓', '0', '0', 'Hold (No change)', 'Qn'],
        ['Falling ↓', '0', '1', 'Reset', '0'],
        ['Falling ↓', '1', '0', 'Set', '1'],
        ['Falling ↓', '1', '1', 'Toggle', 'Qn\''],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 5', description: 'VCC (+5V)' },
      { from: 'GND', to: 'Base 1 Pin 13', description: 'GND (0V)' },
      { from: 'VCC', to: 'Base 1 Pin 2 (1PRE) & Pin 3 (1CLR)', description: 'Asynchronous controls inactive' },
      { from: 'IN0', to: 'Base 1 Pin 4 (1J)', description: 'J Input' },
      { from: 'IN1', to: 'Base 1 Pin 16 (1K)', description: 'K Input' },
      { from: 'MANUAL PULSE', to: 'Base 1 Pin 1 (1CLK)', description: 'Clock Input' },
      { from: 'Base 1 Pin 15 (1Q)', to: 'OUT0', description: 'True Output' },
      { from: 'Base 1 Pin 14 (1Q_BAR)', to: 'OUT1', description: 'Inverted Output' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7476' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 13 }, color: '#1e293b' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#ef4444' },
        { from: { type: 'VCC', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#ef4444' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 16 }, color: '#3b82f6' },
        { from: { type: 'MANUAL_PULSE', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 15 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'binary-counter-7493',
    category: 'sequential',
    title: '4-Bit Binary Ripple Counter using IC 7493',
    objective: 'To construct and test a 4-bit asynchronous binary counter that counts continuously from 0000 to 1111 (0 to 15).',
    requiredICs: ['7493'],
    theory: 'IC 7493 consists of a mod-2 and a mod-8 counter. By externally connecting the output QA (Pin 12) to the clock input CKB (Pin 1), a 4-bit binary ripple counter is created.',
    procedure: [
      'Insert IC 7493 into Base 1.',
      'Connect VCC (Pin 5) and GND (Pin 10).',
      'Ground the master reset pins R0(1) (Pin 2) and R0(2) (Pin 3) to allow counting.',
      'Connect Output QA (Pin 12) to Clock input CKB (Pin 1) with a jumper wire.',
      'Connect Clock Generator output (set to 1 Hz) to CKA (Pin 14).',
      'Connect outputs QA (Pin 12), QB (Pin 9), QC (Pin 8), QD (Pin 11) to OUT0, OUT1, OUT2, OUT3.',
      'Watch the binary count sequence advance automatically!'
    ],
    expectedTruthTable: {
      headers: ['Clock Cycle', 'QD (OUT3)', 'QC (OUT2)', 'QB (OUT1)', 'QA (OUT0)', 'Decimal Value'],
      rows: [
        ['0', '0', '0', '0', '0', '0'],
        ['1', '0', '0', '0', '1', '1'],
        ['2', '0', '0', '1', '0', '2'],
        ['3', '0', '0', '1', '1', '3'],
        ['...', '...', '...', '...', '...', '...'],
        ['15', '1', '1', '1', '1', '15'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 5', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 10', description: 'Ground' },
      { from: 'GND', to: 'Base 1 Pin 2 & Pin 3 (R0)', description: 'Reset inputs grounded' },
      { from: 'Base 1 Pin 12 (QA)', to: 'Base 1 Pin 1 (CKB)', description: 'Cascade Mod-2 to Mod-8' },
      { from: 'CLOCK GEN (1Hz)', to: 'Base 1 Pin 14 (CKA)', description: 'System Clock' },
      { from: 'Base 1 Pin 12 (QA)', to: 'OUT0', description: 'Bit 0 (LSB)' },
      { from: 'Base 1 Pin 9 (QB)', to: 'OUT1', description: 'Bit 1' },
      { from: 'Base 1 Pin 8 (QC)', to: 'OUT2', description: 'Bit 2' },
      { from: 'Base 1 Pin 11 (QD)', to: 'OUT3', description: 'Bit 3 (MSB)' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7493' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#1e293b' },
        // Cascade QA to CKB
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#a855f7' },
        // Clock input
        { from: { type: 'CLOCK_GEN', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#eab308' },
        // Outputs to LEDs
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'decade-counter-7490',
    category: 'sequential',
    title: 'BCD Decade Counter (0 to 9) using IC 7490',
    objective: 'To design a BCD Decade Counter counting from 0 to 9 using IC 7490.',
    requiredICs: ['7490'],
    theory: 'The 7490 contains a divide-by-2 and a divide-by-5 counter. Connecting QA (Pin 12) to CKB (Pin 1) creates a BCD (0-9) counter that automatically resets to 0000 on the 10th clock pulse.',
    procedure: [
      'Insert IC 7490 into Base 1.',
      'Connect VCC (Pin 5) and GND (Pin 10).',
      'Ground R0(1) (Pin 2), R0(2) (Pin 3), R9(1) (Pin 6), and R9(2) (Pin 7).',
      'Connect QA (Pin 12) to CKB (Pin 1).',
      'Connect CKA (Pin 14) to the Clock Generator (1 Hz).',
      'Connect outputs QA, QB, QC, QD to OUT0-OUT3.',
      'Verify that the count cycles through 0 to 9 and wraps back to 0.'
    ],
    expectedTruthTable: {
      headers: ['Clock Cycle', 'QD (OUT3)', 'QC (OUT2)', 'QB (OUT1)', 'QA (OUT0)', 'Decimal Value'],
      rows: [
        ['0', '0', '0', '0', '0', '0'],
        ['1', '0', '0', '0', '1', '1'],
        ['...', '...', '...', '...', '...', '...'],
        ['8', '1', '0', '0', '0', '8'],
        ['9', '1', '0', '0', '1', '9'],
        ['10', '0', '0', '0', '0', '0 (Resets)'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 5', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 10', description: 'Ground' },
      { from: 'GND', to: 'Base 1 Pins 2, 3, 6, 7', description: 'Reset inputs grounded' },
      { from: 'Base 1 Pin 12 (QA)', to: 'Base 1 Pin 1 (CKB)', description: 'Cascade to Mod-5' },
      { from: 'CLOCK GEN (1Hz)', to: 'Base 1 Pin 14 (CKA)', description: 'Clock Input' },
      { from: 'Base 1 Pins 12, 9, 8, 11', to: 'OUT0, OUT1, OUT2, OUT3', description: 'BCD Outputs' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7490' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#1e293b' },
        { from: { type: 'GND', terminalIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#1e293b' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#a855f7' },
        { from: { type: 'CLOCK_GEN', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#eab308' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'shift-register-74194',
    category: 'sequential',
    title: '4-Bit Bidirectional Universal Shift Register using IC 74194',
    objective: 'To demonstrate Parallel Load, Shift Right, Shift Left, and Hold operations using IC 74LS194.',
    requiredICs: ['74194'],
    theory: 'The 74194 supports four modes selected by S1 and S0: Hold (00), Shift Right (01), Shift Left (10), and Parallel Load (11).',
    procedure: [
      'Insert IC 74194 into Base 1.',
      'Connect VCC (Pin 16) and GND (Pin 8).',
      'Tie CLR (Pin 1) to +5V VCC.',
      'Connect Mode controls S0 (Pin 9) to IN0 and S1 (Pin 10) to IN1.',
      'Connect Shift Right Serial input SR_SER (Pin 2) to IN2.',
      'Connect Clock (Pin 11) to MANUAL PULSE.',
      'Connect Parallel outputs QA, QB, QC, QD (Pins 15, 14, 13, 12) to OUT0-OUT3.',
      'Set S1=0, S0=1 (Shift Right), toggle IN2, and generate clock pulses to watch bits shift across the LEDs!'
    ],
    expectedTruthTable: {
      headers: ['S1 (IN1)', 'S0 (IN0)', 'Clock Trigger', 'Operating Mode'],
      rows: [
        ['0', '0', 'Rising ↑', 'Hold State'],
        ['0', '1', 'Rising ↑', 'Shift Right (QA <- Serial, QA->QB->QC->QD)'],
        ['1', '0', 'Rising ↑', 'Shift Left (QD <- Serial, QD->QC->QB->QA)'],
        ['1', '1', 'Rising ↑', 'Parallel Load (A B C D)'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 16', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 8', description: 'Ground' },
      { from: 'VCC', to: 'Base 1 Pin 1 (CLR)', description: 'Master reset inactive' },
      { from: 'IN0', to: 'Base 1 Pin 9 (S0)', description: 'Mode Select Bit 0' },
      { from: 'IN1', to: 'Base 1 Pin 10 (S1)', description: 'Mode Select Bit 1' },
      { from: 'IN2', to: 'Base 1 Pin 2 (SR_SER)', description: 'Serial Data in' },
      { from: 'MANUAL PULSE', to: 'Base 1 Pin 11 (CLK)', description: 'Clock Input' },
      { from: 'Base 1 Pins 15, 14, 13, 12', to: 'OUT0, OUT1, OUT2, OUT3', description: 'Register Outputs QA-QD' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '74194' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 16 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: '#1e293b' },
        { from: { type: 'VCC', terminalIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#ef4444' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#eab308' },
        { from: { type: 'MANUAL_PULSE', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, color: '#a855f7' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 15 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 13 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: '#10b981' },
      ]
    }
  },
  {
    id: 'shift-register-7495',
    category: 'sequential',
    title: '4-Bit Parallel-Access Shift Register using IC 7495',
    objective: 'To verify Serial Shift Right (SIPO/SISO) and Parallel Load (PIPO/PISO) modes using IC 74LS95.',
    requiredICs: ['7495'],
    theory: 'IC 7495 is a 14-pin 4-bit shift register with a Mode Control (Pin 6) and two negative-edge triggered clocks: CLK1 (Pin 9) for Serial Right Shift when MODE=0, and CLK2 (Pin 8) for Parallel Load when MODE=1. Tying CLK1 and CLK2 together allows mode selection solely via Pin 6.',
    procedure: [
      'Insert IC 7495 into Base 1.',
      'Connect VCC (Pin 14) to +5V and GND (Pin 7) to GND.',
      'Connect MODE Control (Pin 6) to IN0 and Serial Input SER (Pin 1) to IN1.',
      'Connect Parallel Inputs A, B, C, D (Pins 2, 3, 4, 5) to IN2, IN3, IN4, IN5.',
      'Tie CLK1 (Pin 9) and CLK2 (Pin 8) to MANUAL PULSE.',
      'Connect Outputs QA, QB, QC, QD (Pins 13, 12, 11, 10) to OUT0, OUT1, OUT2, OUT3.',
      'To test Parallel Load: Set MODE (IN0) = 1, set parallel pattern on IN2-IN5, and click Generate Pulse.',
      'To test Shift Right: Set MODE (IN0) = 0, toggle SER (IN1), and click Generate Pulse to observe bits shifting QA -> QB -> QC -> QD.'
    ],
    expectedTruthTable: {
      headers: ['MODE (IN0)', 'CLK1 (Pin 9)', 'CLK2 (Pin 8)', 'Operating Mode'],
      rows: [
        ['1', 'X', 'Falling ↓', 'Parallel Load (QA-QD <- A-D)'],
        ['0', 'Falling ↓', 'X', 'Shift Right (QA <- SER, QA->QB->QC->QD)'],
        ['0 / 1', 'Steady', 'Steady', 'Hold Current Register State'],
      ]
    },
    pinConnectionsGuide: [
      { from: 'VCC', to: 'Base 1 Pin 14', description: '+5V Power' },
      { from: 'GND', to: 'Base 1 Pin 7', description: 'Ground' },
      { from: 'IN0', to: 'Base 1 Pin 6 (MODE)', description: 'Mode Control (0=Shift, 1=Load)' },
      { from: 'IN1', to: 'Base 1 Pin 1 (SER)', description: 'Serial Input Data' },
      { from: 'IN2 - IN5', to: 'Base 1 Pins 2 - 5 (A-D)', description: 'Parallel Data Inputs' },
      { from: 'MANUAL PULSE', to: 'Base 1 Pin 9 (CLK1) & Pin 8 (CLK2)', description: 'Negative-Edge Clock Trigger' },
      { from: 'Base 1 Pins 13, 12, 11, 10', to: 'OUT0, OUT1, OUT2, OUT3', description: 'Register Outputs QA-QD' },
    ],
    prebuiltCircuit: {
      icPlacements: [{ baseIndex: 0, icType: '7495' }],
      wires: [
        { from: { type: 'VCC', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 14 }, color: '#ef4444' },
        { from: { type: 'GND', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 7 }, color: '#1e293b' },
        { from: { type: 'INPUT_PORT', portIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 6 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 1 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 1 }, color: '#eab308' },
        { from: { type: 'INPUT_PORT', portIndex: 2 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 2 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 3 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 3 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 4 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 4 }, color: '#3b82f6' },
        { from: { type: 'INPUT_PORT', portIndex: 5 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 5 }, color: '#3b82f6' },
        { from: { type: 'MANUAL_PULSE', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 9 }, color: '#a855f7' },
        { from: { type: 'MANUAL_PULSE', terminalIndex: 0 }, to: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 8 }, color: '#a855f7' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 13 }, to: { type: 'OUTPUT_PORT', portIndex: 0 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 12 }, to: { type: 'OUTPUT_PORT', portIndex: 1 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 11 }, to: { type: 'OUTPUT_PORT', portIndex: 2 }, color: '#10b981' },
        { from: { type: 'IC_PIN', icBaseIndex: 0, pinNumber: 10 }, to: { type: 'OUTPUT_PORT', portIndex: 3 }, color: '#10b981' },
      ]
    }
  }
];
